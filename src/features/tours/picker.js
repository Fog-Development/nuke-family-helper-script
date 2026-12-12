import { BRAND } from "#brand";
import { api, ApiError } from "../../core/api.js";
import { escapeHtml } from "../../core/dom.js";
import { LogInfo } from "../../core/log.js";
import { classSelector, hashWithoutPreview, pickedPage, pickToken, stableId, TOUR_ANCHORS } from "./logic.js";

// Picking a tour step's element on Torn, for the operator writing tours (phase 4
// of IDEA-3XWZL6). The site's tour editor sends them here with #nfh-pick=<token>
// ("Pick on Torn" for one step, "Record steps on Torn" for several); the site
// answers only for the operator who started it. While picking, the element under
// the pointer is ringed and a click is caught before Torn sees it: the page it
// was on and a way to find it again (a TOUR_ANCHORS name or data-nfh-tour on the
// script's own parts, else a selector) go to the site, which hands them to the
// editor. Nothing is asked of Torn; only the clicked element is read.

const SESSION_KEY = "nfhTourPick";
const BAR_ID = "nfh-tour-picker";
const RING_ID = "nfh-tour-pick-ring";
const TEXT_LIMIT = 60;

let session = null; // { token, mode, title, label, count, done, paused }
let hovered = null;
let listening = false;

function saveSession() {
  try {
    if (session && !session.done) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch (e) {
    // a recording then ends with the page
  }
}

function readSession() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
    return saved && saved.token ? saved : null;
  } catch (e) {
    return null;
  }
}

export function picking() {
  return !!(session && !session.done);
}

// ---- Which element, and how to find it again -------------------------------

// The element a click or hover means: the link, button or field holding an
// icon or label that was hit, rather than the icon itself.
const CONTROLS = 'a[href], button, [role="button"], [role="tab"], input, select, textarea, label';

function pickTarget(node) {
  const element = node && node.nodeType === 1 ? node : node && node.parentElement;
  if (!element) return null;
  const control = element.closest(CONTROLS);
  if (control) return control;
  const svg = element.closest("svg");
  return svg ? svg.parentElement || svg : element;
}

const ours = (node) => !!(node && node.closest && node.closest(`#${BAR_ID}, #${RING_ID}`));

// A name for the script's own parts: the element's own data-nfh-tour, or a
// TOUR_ANCHORS name, on it or the nearest part that holds it.
function namedAnchor(element) {
  for (let node = element; node && node !== document.body; node = node.parentElement) {
    if (node.dataset && node.dataset.nfhTour) return node.dataset.nfhTour;
    for (const [name, selector] of Object.entries(TOUR_ANCHORS)) {
      try {
        if (node.matches(selector)) return name;
      } catch (e) {
        // an odd selector never matches
      }
    }
  }
  return null;
}

function unique(selector) {
  try {
    return document.querySelectorAll(selector).length === 1;
  } catch (e) {
    return false;
  }
}

// A selector for one of Torn's elements: from the nearest steady id, or up to
// five levels of tags and classes (build hashes left out), numbered among their
// siblings only where needed. As short as still finds only this element.
export function selectorFor(element) {
  const parts = [];
  for (let node = element; node && node !== document.body && node !== document.documentElement && parts.length < 6; node = node.parentElement) {
    if (stableId(node.id)) {
      parts.unshift(`#${CSS.escape(node.id)}`);
      const selector = parts.join(" > ");
      if (unique(selector)) return selector;
      continue;
    }
    const classes = [...node.classList].map(classSelector).filter(Boolean).slice(0, 2).join("");
    let part = `${node.tagName.toLowerCase()}${classes}`;
    const parent = node.parentElement;
    if (parent) {
      const same = [...parent.children].filter((child) => {
        try {
          return child.matches(part);
        } catch (e) {
          return false;
        }
      });
      if (same.length > 1) {
        const ofType = [...parent.children].filter((child) => child.tagName === node.tagName);
        part = `${node.tagName.toLowerCase()}${classes}:nth-of-type(${ofType.indexOf(node) + 1})`;
      }
    }
    parts.unshift(part);
    const selector = parts.join(" > ");
    if (unique(selector)) return selector;
  }
  return parts.join(" > ");
}

export function anchorFor(element) {
  const name = namedAnchor(element);
  if (name) return { anchor_type: "tour_id", anchor: name };
  return { anchor_type: "selector", anchor: selectorFor(element).slice(0, 255) };
}

function textOf(element) {
  const text = (element.getAttribute("aria-label") || element.textContent || "").replace(/\s+/g, " ").trim();
  return text.length > TEXT_LIMIT ? `${text.slice(0, TEXT_LIMIT - 1)}…` : text;
}

// ---- The bar and the ring ---------------------------------------------------

function barHtml(note = "") {
  const record = session.mode === "record";
  const what = record ? `Recording steps for <b>${escapeHtml(session.title)}</b>` : `Picking the element for <b>${escapeHtml(session.title)}</b> · ${escapeHtml(session.label || "")}`;
  const how = session.paused
    ? "Paused: Torn's page works as usual. Resume to pick again."
    : record
      ? "Click each element in order; each one becomes a step. Pause to move to another page."
      : "Click the element this step is about.";
  const button = (act, label, cls = "nfh-btn") => `<button type="button" class="${cls}" data-nfh-pick="${act}">${label}</button>`;
  const actions = session.done
    ? button("close", "Close")
    : [
        record ? button("pause", session.paused ? "Resume" : "Pause") : button("none", "No element"),
        button("done", record ? `Done (${session.count})` : "Cancel", "nfh-btn nfh-btn--primary"),
      ].join("");
  return (
    `<div class="nfh-panel__title title-black top-round"><span>${escapeHtml(BRAND.script)} · tour editor</span></div>` +
    `<div class="nfh-panel__body"><div class="nfh-msg nfh-msg--${session.done ? "success" : "info"}"><span class="nfh-msg__mark" aria-hidden="true">${session.done ? "✓" : "i"}</span>` +
    `<span class="nfh-msg__text"><span>${note || `${what}. ${how}`}</span></span></div>` +
    `<div class="nfh-tour-picker__actions"><span class="nfh-tour-picker__hover" aria-live="polite"></span>${actions}</div></div>`
  );
}

function drawBar(note) {
  let bar = document.getElementById(BAR_ID);
  if (!bar) {
    bar = document.createElement("section");
    bar.id = BAR_ID;
    bar.className = "nfh-panel nfh-floating nfh-tour-picker";
    bar.setAttribute("aria-label", "Pick an element for a tour");
    bar.addEventListener("click", onBarClick);
    document.body.appendChild(bar);
  }
  bar.innerHTML = barHtml(note);
}

function ring(element) {
  let box = document.getElementById(RING_ID);
  if (!element) {
    if (box) box.remove();
    return;
  }
  if (!box) {
    box = document.createElement("div");
    box.id = RING_ID;
    box.className = "nfh-tour-ring nfh-tour-ring--pick";
    box.setAttribute("aria-hidden", "true");
    document.body.appendChild(box);
  }
  const rect = element.getBoundingClientRect();
  Object.assign(box.style, { top: `${rect.top - 2}px`, left: `${rect.left - 2}px`, width: `${rect.width + 4}px`, height: `${rect.height + 4}px` });
  const hint = document.querySelector(`#${BAR_ID} .nfh-tour-picker__hover`);
  if (hint) {
    const anchor = anchorFor(element);
    hint.textContent = anchor.anchor_type === "tour_id" ? `Script element: ${anchor.anchor}` : anchor.anchor;
  }
}

function end(note) {
  session.done = true;
  saveSession();
  ring(null);
  drawBar(note);
}

// ---- Sending picks ----------------------------------------------------------

async function send(pick) {
  const bar = document.getElementById(BAR_ID);
  if (bar) bar.querySelectorAll("button").forEach((button) => (button.disabled = true));
  try {
    const answer = await api(`/script/tours/picks/${session.token}`, { method: "POST", data: pick });
    session.count = answer.pick.count;
    if (answer.pick.done) {
      return end(session.mode === "record" ? `Sent ${session.count} steps to the tour editor. You can close this tab.` : "Sent to the tour editor. You can close this tab.");
    }
    saveSession();
    drawBar(`Step ${session.count} sent${pick.anchor ? `: ${escapeHtml(pick.anchor)}` : ""}. Click the next element, or Pause to move to another page.`);
  } catch (error) {
    LogInfo("[tours] pick not sent", error);
    if (error instanceof ApiError && (error.status === 404 || error.status === 409)) {
      return end("This pick has run out. Start another from the tour editor.");
    }
    drawBar(`Couldn't reach ${escapeHtml(BRAND.site)}. Click the element again.`);
  }
}

function onBarClick(event) {
  const button = event.target.closest("[data-nfh-pick]");
  if (!button || !session) return;
  const what = button.dataset.nfhPick;
  if (what === "close") {
    button.closest(`#${BAR_ID}`).remove();
    session = null;
    return;
  }
  if (what === "pause") {
    session.paused = !session.paused;
    saveSession();
    ring(null);
    return drawBar();
  }
  if (what === "none") return send({ page: pickedPage(window.location), anchor_type: "none" });
  if (what === "done") {
    api(`/script/tours/picks/${session.token}/done`, { method: "POST" }).catch(() => {});
    return end(session.count ? `Sent ${session.count} ${session.count === 1 ? "step" : "steps"} to the tour editor. You can close this tab.` : "Stopped picking.");
  }
}

// The page's own handlers never see a click while picking, so nothing on
// Torn is pressed by mistake.
function catchEvent(event) {
  if (!picking() || session.paused || ours(event.target)) return;
  if (event.type === "pointerdown" && event.pointerType === "touch") return; // let the page scroll
  event.preventDefault();
  event.stopImmediatePropagation();
  if (event.type === "click") {
    const element = pickTarget(event.target);
    send({ page: pickedPage(window.location), ...anchorFor(element), text: textOf(element) || null });
  }
}

function onMove(event) {
  if (!picking() || session.paused) return;
  const element = pickTarget(event.target);
  if (!element || ours(element) || element === hovered) return;
  hovered = element;
  ring(element);
}

function listen() {
  if (listening) return;
  listening = true;
  for (const type of ["pointerdown", "mousedown", "mouseup", "click"]) document.addEventListener(type, catchEvent, true);
  document.addEventListener("mouseover", onMove, true);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && picking() && session.mode === "record") {
      session.paused = !session.paused;
      saveSession();
      ring(null);
      drawBar();
    }
  });
}

// Called on every page: a #nfh-pick link starts picking, and a recording
// carries on across the pages of this tab. Returns whether picking is on.
export async function initPicker() {
  const token = pickToken(window.location.hash);
  if (token) {
    history.replaceState(history.state, "", `${window.location.pathname}${window.location.search}${hashWithoutPreview(window.location.hash)}`);
    try {
      const answer = await api(`/script/tours/picks/${token}`);
      session = { token, ...answer.pick, paused: false };
    } catch (error) {
      LogInfo("[tours] pick not available", error);
      if (error instanceof ApiError && error.status === 404) {
        session = { token, mode: "step", title: "", label: "", count: 0, done: true };
        drawBar("This pick has run out. Start another from the tour editor.");
      }
      return false;
    }
  } else if (!session) {
    session = readSession();
  }
  if (!picking()) return false;
  saveSession();
  listen();
  if (!document.getElementById(BAR_ID)) drawBar();
  return true;
}
