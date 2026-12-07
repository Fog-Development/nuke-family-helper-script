import { ensureInjected } from "../../core/dom.js";
import { LogInfo } from "../../core/log.js";
import { PageType } from "../../core/pages.js";
import { postTornAction, TornActionTimeout } from "../../core/torn-action.js";
import { history, loadSources, makeMailTemplate, markPaid, remember, saveRun, savedRun, siteHasPayouts } from "./data.js";
import {
  ACTIONS,
  ASSETS,
  historyEntry,
  isFinished,
  markSources,
  matchesLink,
  nextItem,
  parseLink,
  readAnswer,
  runFromLink,
  runFromSources,
  settle,
  unmarked,
  waitLeft,
  withNames,
} from "./logic.js";
import { HOST_SELECTOR, readDepositors } from "./page.js";
import { renderBody, renderTitle } from "./view.js";

// Batch pay, on your own faction's controls page above Torn's "give to user"
// section: pays many members their faction balance (or money) one click at a
// time, from a batch pay link (the old Batch Balance script's `batbal_*`
// parameters) or from the payouts waiting on the site (monthly OC pay, war and
// chain pay, revive pay), combined per member.
//
// The panel is one closed line until the member opens it, and the site is
// asked for payouts only then: most visits to the controls page aren't to pay
// anyone. A batch pay link opens it at once, filled from the link.
//
// Torn's rules: each payment is one request to Torn made by the member's click
// on a button that names it ("Add $1,000,000 to Alice [1]'s balance"), through
// postTornAction(), at least 400ms after the last one. Nothing is sent on
// its own. The run is saved after every payment (storage.js), so a reload or a
// closed tab picks up where it left off, and an unclear answer from Torn is
// never retried without the member saying whether it went through.

const PANEL_ID = "nfh-batch-pay";

let state = null;
let waitTimer = null;
let listWatcher = null;

function freshState() {
  const link = parseLink(location.hash);
  const people = readDepositors();
  const run = withNames(savedRun(), people);
  return {
    link,
    linkMatches: matchesLink(run, link),
    run,
    history: history(),
    people,
    open: !!link,
    site: { asked: false, loading: false, sources: [], canMail: false },
    picked: new Set(),
    action: "add",
    paying: false,
    lastAt: 0,
    problem: null,
    confirm: null,
    marking: false,
    mailing: false,
    mailError: null,
    historyOpen: false,
  };
}

function panel() {
  return document.getElementById(PANEL_ID);
}

function render() {
  const host = document.querySelector(HOST_SELECTOR);
  if (!host || !state) return;
  state.people = readDepositors();
  state.siteAvailable = siteHasPayouts();
  let box = panel();
  if (!box) {
    box = document.createElement("section");
    box.id = PANEL_ID;
    box.className = "nfh-panel nfh-bp";
    box.setAttribute("aria-label", "Batch pay");
    box.addEventListener("click", onClick);
    box.addEventListener("change", onChange);
    host.before(box);
  }
  box.innerHTML = `<div class="nfh-panel__title title-black top-round">${renderTitle(state)}</div>${
    state.open ? `<div class="nfh-panel__body" id="${PANEL_ID}-body">${renderBody(state)}</div>` : ""
  }`;

  // Turn the pay button back on once the gap since the last payment is over.
  clearTimeout(waitTimer);
  const wait = waitLeft(state.lastAt, Date.now());
  if (wait) waitTimer = setTimeout(render, wait + 20);
}

function update(changes) {
  Object.assign(state, changes);
  if (changes.run !== undefined) saveRun(state.run);
  render();
  // A run resumed after a reload never asked the site: ask once it is paid, to offer the mail.
  if (needsSite()) loadSite();
}

// Whether the open panel needs the site's payouts: to pick from with no run
// and no link, or to know whether a finished run can make a mail.
function needsSite() {
  return state.open && !state.site.asked && (state.run ? isFinished(state.run) : !state.link);
}

async function loadSite() {
  if (!siteHasPayouts()) return;
  state.site = { ...state.site, asked: true, loading: true };
  render();
  const site = await loadSources();
  state.site = { asked: true, loading: false, sources: site.sources, canMail: site.canMail };
  state.picked = new Set(site.sources.map((source) => source.key));
  render();
}

// One payment: one request to Torn, made by this click.
async function pay() {
  const run = state.run;
  const entry = nextItem(run);
  if (!entry || state.paying || waitLeft(state.lastAt, Date.now())) return;
  update({ paying: true, problem: null });
  let result;
  try {
    const answer = await postTornAction(
      `page.php?sid=${ASSETS[run.asset].sid}`,
      { option: ACTIONS[run.action].option, receiver: entry.id, amount: entry.amount },
      { json: true },
    );
    result = readAnswer(answer);
  } catch (error) {
    result = { paid: false, unclear: error instanceof TornActionTimeout, message: error.message };
  }
  LogInfo(`[batch-pay] ${entry.id} ${entry.amount}: ${result.paid ? "paid" : result.message}`);
  const now = Date.now();
  if (result.paid) {
    update({ paying: false, lastAt: now, run: settle(run, entry.id, "paid", now) });
  } else {
    update({ paying: false, lastAt: now, problem: result });
  }
}

async function mark(keys) {
  const sources = state.run.sources.filter((source) => keys.includes(source.key) && !source.marked);
  if (!sources.length) return;
  update({ marking: true, confirm: null });
  try {
    const reply = await markPaid(sources);
    update({ marking: false, run: markSources(state.run, reply?.results || {}, Date.now()) });
  } catch (error) {
    const message = error?.body?.message || "Couldn't reach the site. Try again in a minute.";
    update({ marking: false, run: markSources(state.run, Object.fromEntries(sources.map((source) => [source.key, { ok: false, message }])), Date.now()) });
  }
}

async function makeMail() {
  update({ mailing: true, mailError: null });
  try {
    const reply = await makeMailTemplate(state.run.sources);
    update({ mailing: false, run: { ...state.run, mail: { id: reply.id, name: reply.name, url: reply.url } } });
  } catch (error) {
    update({ mailing: false, mailError: error?.body?.message || "Couldn't save the template. Try again in a minute." });
  }
}

function finish() {
  if (state.run.items.some((entry) => entry.status === "paid")) remember(historyEntry(state.run, Date.now()));
  update({ run: null, confirm: null, problem: null, history: history(), linkMatches: false, site: { asked: false, loading: false, sources: [], canMail: false } });
  if (needsSite()) loadSite();
}

function needsReviveCheck(keys) {
  return state.run.sources.some((source) => keys.includes(source.key) && source.kind === "revive" && !source.marked);
}

function onClick(event) {
  const button = event.target.closest("[data-nfh-bp]");
  if (!button || !state) return;
  const what = button.dataset.nfhBp;
  const key = button.dataset.nfhBpKey;
  const now = Date.now();
  switch (what) {
    case "toggle":
      update({ open: !state.open });
      if (needsSite()) loadSite();
      break;
    case "load-site":
      loadSite();
      break;
    case "pay":
      pay();
      break;
    case "skip":
      update({ problem: null, run: settle(state.run, nextItem(state.run).id, "skipped", now) });
      break;
    case "was-paid":
      update({ problem: null, run: settle(state.run, nextItem(state.run).id, "paid", now) });
      break;
    case "not-paid":
      update({ problem: null });
      break;
    case "start-link":
      update({ run: runFromLink(state.link, state.people, now), linkMatches: true });
      break;
    case "start-site":
      update({ run: runFromSources(state.site.sources, [...state.picked], state.action, now) });
      break;
    case "pick-all":
      update({ picked: new Set(state.site.sources.map((source) => source.key)) });
      break;
    case "pick-none":
      update({ picked: new Set() });
      break;
    case "discard":
    case "finish":
      if (what === "finish" && !unmarked(state.run).length) finish();
      else update({ confirm: what });
      break;
    case "discard-yes":
    case "finish-yes":
      finish();
      break;
    case "confirm-no":
      update({ confirm: null });
      break;
    case "mark":
      if (needsReviveCheck([key])) update({ confirm: `mark:${key}` });
      else mark([key]);
      break;
    case "mark-yes":
      mark([key]);
      break;
    case "mark-all": {
      const keys = unmarked(state.run).map((source) => source.key);
      if (needsReviveCheck(keys)) update({ confirm: "mark-all" });
      else mark(keys);
      break;
    }
    case "mark-all-yes":
      mark(unmarked(state.run).map((source) => source.key));
      break;
    case "mail":
      makeMail();
      break;
    case "history":
      update({ historyOpen: !state.historyOpen });
      break;
  }
}

function onChange(event) {
  const target = event.target;
  if (target.matches("[data-nfh-bp-source]")) {
    const picked = new Set(state.picked);
    if (target.checked) picked.add(target.dataset.nfhBpSource);
    else picked.delete(target.dataset.nfhBpSource);
    update({ picked });
  } else if (target.matches("[data-nfh-bp-action]")) {
    update({ action: target.value });
  }
}

// Torn draws the balance list (the members' names) after its section, often
// after the panel: draw again when the names it has change.
function namesKey(people) {
  return [...people].map(([id, person]) => `${id}:${person.name}:${person.inFaction}`).join("|");
}

function watchNames(host) {
  listWatcher?.disconnect();
  let timer = null;
  listWatcher = new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!state) return;
      const people = readDepositors();
      if (namesKey(people) === namesKey(state.people)) return;
      state.people = people;
      const run = withNames(state.run, people);
      if (run !== state.run) update({ run });
      else render();
    }, 150);
  });
  listWatcher.observe(host, { childList: true, subtree: true });
}

function init() {
  // Run again when the public edition learns the member's plan: ask the site now if the open panel is waiting on it.
  if (state && document.querySelector(HOST_SELECTOR)?.hasAttribute("data-nfh-bp")) {
    if (needsSite()) loadSite();
    else if (state.siteAvailable !== siteHasPayouts()) render();
  }
  // The section Torn draws is marked once it has been set up.
  ensureInjected({
    containerSelector: HOST_SELECTOR,
    isPresent: () => !!document.querySelector(HOST_SELECTOR)?.hasAttribute("data-nfh-bp"),
    inject: (host) => {
      host.setAttribute("data-nfh-bp", "1");
      watchNames(host);
      if (panel()) {
        render();
        return;
      }
      state = freshState();
      render();
    },
  });
}

export default {
  name: "Batch pay",
  pages: [PageType.FactionControl],
  init,
};
