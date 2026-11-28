import { api, ApiError } from "../../core/api.js";
import { escapeHtml } from "../../core/dom.js";
import { LogInfo } from "../../core/log.js";
import { PageType } from "../../core/pages.js";
import { getItem, setItem } from "../../core/storage.js";
import { getOwnPermissions, RECRUITING_PERMISSION } from "../../core/user.js";
import { applyProgress, bulkPageKind, cachedResult, cacheResults, isFinished, lookupLeftBehind, PAGE_LISTS, progressText, pruneScoreCache, SCORE_CACHE_KEY, unscoredIds } from "./logic.js";
import { refreshTints } from "./tints.js";
import { clearAll, contentRoot, playerEntries, setDetail, upsertSlot } from "./view.js";

// "Score this page": recruiting score badges for a list of players a recruiter
// is looking at (the Hall of Fame's player lists, the player search, another
// faction's members, people abroad), for whoever may see recruiting scores.
//
// Nothing is asked for until the member presses the button, or turns on
// "Auto-score each page" while paging through a list. That switch is kept in
// this page's memory only: leaving the page (a reload, another Torn page)
// turns it off, so it can't be left running. Its first use says why.
//
// A press sends the player ids on the page to nuke.family, which answers the
// players it scored in the last few hours at once and works through the rest
// on its own (reading Torn's API on the opted-in key pool, at a pace it sets).
// The script asks every two seconds, while the tab is visible, for whatever
// finished since it last asked, and draws each badge as it arrives. Paging on
// cancels what the last page still owed; a page left or a tab hidden for half
// a minute is stopped by the site, since nobody asks about it any more.
//
// Scores are kept here for 12 hours (as the site keeps them), so paging back
// shows them at once without asking again.
//
// These lookups are kept apart from the site's logged checks, so a page scored
// here never enters the weekly snapshots or the model's training data.
// Only the page being viewed is read; nothing is requested from Torn.

const POLL_MS = 2000;
const MAX_PLAYERS = 100;
const CACHE_KEY = SCORE_CACHE_KEY;
const AUTO_WARNED_KEY = "nfhRsAutoWarned";

const state = {
  allowed: null,
  results: new Map(), // player id -> result (kept while the page is open, across its own list changes)
  pending: new Set(), // asked for, not answered yet
  lookup: null, // { id, status, total, done }
  cursor: 0,
  starting: false,
  error: null,
  open: new Set(),
  auto: false, // "Auto-score each page": this page's memory only
  autoKind: null,
  confirmingAuto: false,
};

let pollTimer = null;
let redrawTimer = null;
let observer = null;
let observed = null;

const kind = () => bulkPageKind(location.href);

// The page's list of players (the whole content column on pages not captured yet).
function listRoot() {
  const selector = PAGE_LISTS[kind()]?.list;
  return selector ? document.querySelector(selector) : contentRoot();
}

const entriesOnPage = () => playerEntries(listRoot());

// ---- the script's own copy of scores -----------------------------------------------

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || "{}") || {};
  } catch (error) {
    return {};
  }
}

function keepScores(results) {
  if (!results?.some((result) => result?.state === "scored")) return;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheResults(readCache(), results, Date.now())));
  } catch (error) {
    LogInfo("[recruiting-scores] couldn't keep scores", error);
  }
}

// Scores kept from the last 12 hours for players on the page not shown yet.
function fillFromCache(ids) {
  const missing = ids.filter((id) => !state.results.has(id) && !state.pending.has(id));
  if (!missing.length) return;
  const cache = readCache();
  const now = Date.now();
  for (const id of missing) {
    const result = cachedResult(cache, id, now);
    if (result) state.results.set(id, result);
  }
}

// ---- the button bar -----------------------------------------------------------

function barHtml(entries) {
  const ids = entries.map((entry) => entry.id);
  const todo = unscoredIds(ids, state.results).filter((id) => !state.pending.has(id));
  const running = state.lookup && !isFinished(state.lookup.status);
  const scoredHere = ids.filter((id) => state.results.get(id)?.state === "scored").length;
  // Torn's title bar, then the controls (or the first-use warning) in a block.
  const head = (status) =>
    `<div class="nfh-cw-bar"><span class="nfh-cw-toggle">Recruiting scores</span><span class="nfh-cw-status">${status}</span></div>`;
  if (state.confirmingAuto) {
    return `${head(`${ids.length} players on this page`)}<div class="nfh-rs-bar-body">
      <div class="nfh-msg nfh-msg--warning"><span class="nfh-msg__mark" aria-hidden="true">!</span><span class="nfh-msg__text nfh-rs-auto-warn"><b>Auto-score uses Torn API reads and nuke.family's work</b><span>It scores every page of this list as you open it, and turns itself off when you leave. Use it while you're actively recruiting.</span></span>
      <span class="nfh-rs-auto-end"><button type="button" class="nfh-link-btn" data-rs-bar="auto-no">Not now</button>
      <button type="button" class="nfh-cw-btn nfh-cw-btn--primary" data-rs-bar="auto-yes">Turn it on</button></span></div></div>`;
  }
  let label;
  if (!scoredHere && !state.pending.size) label = `Score this page (${Math.min(todo.length, MAX_PLAYERS)})`;
  else label = `Score ${Math.min(todo.length, MAX_PLAYERS)} more`;
  const button =
    todo.length && !running && !state.auto ? `<button type="button" class="nfh-cw-btn nfh-cw-btn--primary" data-rs-bar="score"${state.starting ? " disabled" : ""}>${escapeHtml(label)}</button>` : "";
  const auto = `<label class="nfh-rs-auto" title="Score each page of this list as it opens. Turns itself off when you leave this page."><input type="checkbox" data-rs-bar="auto"${state.auto ? " checked" : ""}> Auto-score each page</label>`;
  const status = state.error
    ? `<span class="nfh-cw-error">${escapeHtml(state.error)}</span>`
    : `<span class="nfh-cw-muted">${escapeHtml(state.lookup ? progressText(state.lookup, state.results) : "Click a badge for its reasons.")}</span>`;
  return `${head(`${ids.length} players on this page`)}<div class="nfh-rs-bar-body"><div class="nfh-cw-footer">${button}${auto}<span class="nfh-rs-bar-status">${status}</span></div></div>`;
}

function onBarClick(event) {
  const control = event.target.closest("[data-rs-bar]");
  if (!control || control.dataset.rsBar === "auto") return; // the checkbox's change does that one
  event.preventDefault();
  const action = control.dataset.rsBar;
  if (action === "score") start();
  if (action === "auto-yes") {
    try {
      setItem(AUTO_WARNED_KEY, "true");
    } catch (error) {
      // asked again next time
    }
    state.confirmingAuto = false;
    setAuto(true);
  }
  if (action === "auto-no") {
    state.confirmingAuto = false;
    schedule(0);
  }
}

function onBarChange(event) {
  const box = event.target.closest('[data-rs-bar="auto"]');
  if (!box) return;
  if (!box.checked) {
    setAuto(false);
    return;
  }
  let warned = null;
  try {
    warned = getItem(AUTO_WARNED_KEY);
  } catch (error) {
    // warn again
  }
  if (warned === "true") {
    setAuto(true);
  } else {
    box.checked = false;
    state.confirmingAuto = true;
    schedule(0);
  }
}

function setAuto(on) {
  state.auto = on;
  state.autoKind = on ? kind() : null;
  if (on) state.error = null;
  schedule(0);
}

function renderBar(container, entries) {
  let bar = document.getElementById("nfh-rs-bar");
  if (!entries.length && !state.lookup) {
    bar?.remove();
    return;
  }
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "nfh-rs-bar";
    bar.className = "nfh-cw nfh-rs-bar";
    bar.addEventListener("click", onBarClick);
    bar.addEventListener("change", onBarChange);
  }
  // Right above the list where the page is known, else under the page's
  // title, else at the top of the content.
  const before = PAGE_LISTS[kind()]?.bar ? document.querySelector(PAGE_LISTS[kind()].bar) : null;
  const title = container.querySelector(":scope > .content-title");
  if (before) {
    if (before.previousElementSibling !== bar) before.insertAdjacentElement("beforebegin", bar);
  } else if (title) {
    if (title.nextElementSibling !== bar) title.insertAdjacentElement("afterend", bar);
  } else if (container.firstElementChild !== bar) {
    container.prepend(bar);
  }
  // Compared with what was last drawn, so the checkbox isn't redrawn under the pointer.
  const html = barHtml(entries);
  if (bar.dataset.rendered !== html) {
    bar.innerHTML = html;
    bar.dataset.rendered = html;
  }
}

// ---- scoring --------------------------------------------------------------------

async function start() {
  if (state.starting || (state.lookup && !isFinished(state.lookup.status))) return;
  const ids = unscoredIds(
    entriesOnPage().map((entry) => entry.id),
    state.results,
  ).slice(0, MAX_PLAYERS);
  if (!ids.length) return;
  state.starting = true;
  state.error = null;
  schedule(0);
  try {
    const answer = await api("/candidate-score/bulk", {
      method: "POST",
      data: { player_ids: ids, page: kind() },
    });
    ids.forEach((id) => {
      state.results.delete(id);
      state.pending.add(id);
    });
    track(answer, 0);
  } catch (error) {
    LogInfo("[recruiting-scores] bulk", error);
    state.error = errorText(error);
    // Never keep retrying on every redraw: auto-score stops, with the reason.
    if (state.auto) {
      state.auto = false;
      state.error = `Auto-score turned off. ${state.error}`;
    }
  } finally {
    state.starting = false;
    schedule(0);
  }
}

// The member paged on (or left): the site stops scoring what the lookup still owed.
async function cancelLookup() {
  const lookup = state.lookup;
  if (!lookup || isFinished(lookup.status)) return;
  clearTimeout(pollTimer);
  pollTimer = null;
  state.lookup = { ...lookup, status: "cancelled" };
  state.pending.clear();
  try {
    const answer = await api(`/candidate-score/bulk/${lookup.id}/cancel?after=${state.cursor}`, { method: "POST" });
    if (state.lookup?.id === lookup.id) {
      state.lookup = {
        id: answer.id,
        status: answer.status,
        total: answer.total,
        done: answer.done,
      };
      state.cursor = applyProgress(state.results, answer, state.cursor);
      keepScores(answer.results);
    }
  } catch (error) {
    LogInfo("[recruiting-scores] cancel", error);
  }
  schedule(0);
}

function errorText(error) {
  if (error instanceof ApiError) {
    if (error.status === 403) return "You don't have permission to use recruiting scores.";
    if (error.status === 429 || error.status === 422) return error.body?.error || error.body?.message || "nuke.family turned that down.";
    if (error.body?.error) return error.body.error;
  }
  return "Couldn't reach nuke.family. Try again in a moment.";
}

function track(answer, cursor) {
  state.lookup = {
    id: answer.id,
    status: answer.status,
    total: answer.total,
    done: answer.done,
  };
  state.cursor = applyProgress(state.results, answer, cursor);
  keepScores(answer.results);
  for (const result of answer.results || []) state.pending.delete(result.player_id);
  if (isFinished(answer.status)) {
    state.pending.clear();
    return;
  }
  clearTimeout(pollTimer);
  pollTimer = setTimeout(poll, POLL_MS);
}

async function poll() {
  pollTimer = null;
  const lookup = state.lookup;
  if (!lookup || isFinished(lookup.status) || !kind()) return;
  // Only while the member can see the page; picked up again when they come back
  // (the site stops a lookup nobody has asked about for half a minute).
  if (document.visibilityState !== "visible") return;
  try {
    const answer = await api(`/candidate-score/bulk/${lookup.id}?after=${state.cursor}`);
    if (state.lookup?.id !== lookup.id) return;
    track(answer, state.cursor);
    state.error = null;
  } catch (error) {
    LogInfo("[recruiting-scores] poll", error);
    if (error instanceof ApiError && error.status === 404) {
      state.lookup = null;
      state.pending.clear();
    } else {
      state.error = "Lost touch with nuke.family; still trying.";
      pollTimer = setTimeout(poll, POLL_MS * 3);
    }
  }
  schedule(0);
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && !pollTimer && state.lookup && !isFinished(state.lookup.status) && kind()) poll();
});

// ---- the list ---------------------------------------------------------------------

function slotState(id) {
  const result = state.results.get(id);
  if (result?.state === "scored") return { kind: "score", data: result };
  if (result?.state === "failed")
    return {
      kind: "note",
      text: "?",
      title: result.error || "Couldn't be scored.",
    };
  if (state.pending.has(id)) return { kind: "busy" };
  return null;
}

function onAction(id, action) {
  if (action !== "toggle") return;
  state.open.has(id) ? state.open.delete(id) : state.open.add(id);
  schedule(0);
}

function redraw() {
  const container = contentRoot();
  if (!kind() || !container || state.allowed !== true) return;
  observe(container);
  const entries = entriesOnPage();
  const ids = entries.map((entry) => entry.id);
  fillFromCache(ids);

  // Paged on while the last page was still scoring: stop that, and with
  // auto-score on, start on this page. Players that failed are left to the
  // button, so auto-score never asks for them again by itself.
  if (state.lookup && !isFinished(state.lookup.status) && lookupLeftBehind(state.pending, ids)) cancelLookup();
  if (state.auto && state.autoKind !== kind()) state.auto = false;
  if (state.auto && !state.starting && !(state.lookup && !isFinished(state.lookup.status))) {
    const todo = unscoredIds(ids, state.results).filter((id) => !state.pending.has(id) && !state.results.has(id));
    if (todo.length) start();
  }

  renderBar(container, entries);
  for (const entry of entries) {
    upsertSlot(entry, slotState(entry.id), onAction, { compact: true });
    const result = state.results.get(entry.id);
    setDetail(entry, state.open.has(entry.id) && result?.state === "scored" ? result : null, (id) => {
      state.open.delete(id);
      schedule(0);
    });
  }
  refreshTints(kind(), entries);
}

function schedule(delay = 250) {
  clearTimeout(redrawTimer);
  redrawTimer = setTimeout(redraw, delay);
}

// Torn loads and pages these lists in place: redraw when the list changes
// (never for our own badges and tags).
function observe(container) {
  if (observed === container) return;
  observer?.disconnect();
  observed = container;
  observer = new MutationObserver((records) => {
    const ours = records.every((record) =>
      [...record.addedNodes, ...record.removedNodes].every(
        (node) => node.nodeType !== 1 || node.closest?.(".nfh-rs-slot, .nfh-rs-detail, .nfh-rs-tried, #nfh-rs-bar") || /(^|\s)nfh-rs/.test(node.className || "") || node.id === "nfh-rs-bar",
      ),
    );
    if (!ours) schedule();
  });
  observer.observe(container, { childList: true, subtree: true });
}

export default {
  name: "Recruiting scores: score this page",
  pages: [PageType.Search, PageType.Faction, PageType.Abroad],
  async init() {
    if (!kind()) {
      observer?.disconnect();
      observed = null;
      state.auto = false;
      if (state.lookup && !isFinished(state.lookup.status)) cancelLookup();
      document.getElementById("nfh-rs-bar")?.remove();
      return;
    }
    if (state.allowed === null) {
      const permissions = await getOwnPermissions();
      state.allowed = permissions.includes(RECRUITING_PERMISSION);
      if (state.allowed) {
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify(pruneScoreCache(readCache(), Date.now())));
        } catch (error) {
          // nothing kept yet
        }
      }
    }
    if (!state.allowed) {
      clearAll();
      return;
    }
    let tries = 12;
    const attach = () => {
      redraw();
      if (--tries > 0 && kind()) setTimeout(attach, 500);
    };
    attach();
  },
};
