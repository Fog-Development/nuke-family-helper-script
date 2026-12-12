import { BRAND } from "#brand";
import { request } from "../../core/api.js";
import { getApiToken } from "../../core/auth.js";
import { ensureInjected } from "../../core/dom.js";
import { LogInfo } from "../../core/log.js";
import { isPda } from "../../core/pda-polyfill.js";
import { SettingsManager } from "../../core/settings.js";
import {
  fetchTour,
  keptTours,
  mayPreview,
  needsRefetch,
  recordProgress,
  reportMissingAnchor,
  resetProgress,
  setToursPrefs,
  toursPrefs,
  toursStore,
} from "./data.js";
import {
  autoStartTour,
  chipLabel,
  fullStepIndex,
  hashWithoutPreview,
  otherTours,
  pageMatches,
  pickedPage,
  pendingTours,
  placeCard,
  previewTourId,
  stepsFor,
  tornUrl,
  tourAnchorSelectors,
} from "./logic.js";
import { initPicker, picking } from "./picker.js";
import { awayHtml, cardHtml, chipHtml, listHtml } from "./view.js";

// Feature tours (IDEA-3XWZL6), driven entirely by the site: which tours a
// member gets, their steps and their progress all come from `/script/tours`
// (data.js). Not a registered feature: main.js calls initTours() on every page
// the script runs on and on navigation, like the "No OC" chip.
//
// - The first core tour the member has never opened starts by itself, once.
// - Anything else new or changed is counted in a row at the top of Torn's
//   sidebar, which opens the list (also behind "Tours" on the controls panel).
// - A tour in progress is kept in localStorage, so when its next step is on
//   another page "Take me there" goes there and the tour carries on, and a
//   member who wanders off gets a bar to go back or stop it.
// - A "Preview on Torn" link (#nfh-tour=12) starts that tour, drafts included
//   for those the site lets preview them.
// - A "Pick on Torn" link (#nfh-pick=TOKEN) from the site's tour editor turns
//   on the picker (picker.js) instead of tours.
//
// Nothing here watches Torn or asks Torn for anything; no sound, toast or
// title change.

const RUN_KEY = "nfhTourRun";
const HOST_ID = "nfh-tour";
const RING_ID = "nfh-tour-ring";
const CHIP_ID = "nfh-tours-chip";
const LIST_ID = "nfh-tours-list";
const CHIP_NEAR = "#nav-messages";
const SETTINGS_PAGE = "/factions.php?step=your#/tab=controls";
const ANCHOR_WAIT_MS = 4000;
const SNOOZE_HOURS = { card: 24, list: 72 };
// Below this the card is a sheet along the bottom of the screen (TornPDA, phones).
const SHEET_WIDTH = 600;

let listenersAdded = false;
let shown = null; // { key, anchor } of the card on the page
let positionFrame = 0;
let positionTimer = 0;
let refetching = null;
let lastFetchTry = 0;
// Tours the member closed or put off on this page: never opened again by
// themselves before the site's answer says they are done with.
const closedHere = new Set();
const FETCH_RETRY_MS = 60 * 1000;

const sectionOn = (key) => SettingsManager.isSectionOn(key);
const nowSec = () => Math.floor(Date.now() / 1000);
const context = () => ({ nowSec: nowSec(), pda: isPda, sectionOn });

// ---- The tour in progress ------------------------------------------------

function readRun() {
  try {
    const run = JSON.parse(localStorage.getItem(RUN_KEY) || "null");
    return run && run.tour && Array.isArray(run.tour.steps) ? run : null;
  } catch (e) {
    return null;
  }
}

function saveRun(run) {
  try {
    if (run) localStorage.setItem(RUN_KEY, JSON.stringify(run));
    else localStorage.removeItem(RUN_KEY);
  } catch (e) {
    // a full localStorage only loses the tour's place
  }
}

function startRun(tour, { auto = false } = {}) {
  const steps = stepsFor(tour, { pda: isPda });
  if (steps.length === 0) return;
  closeList();
  saveRun({ tour, index: 0, auto });
  recordProgress(tour, "seen", fullStepIndex(tour, 0, { pda: isPda }));
  showRun();
}

function endRun(status) {
  const run = readRun();
  saveRun(null);
  removeCard();
  if (run) closedHere.add(run.tour.id);
  if (run && status) {
    const hours = status === "snoozed" ? SNOOZE_HOURS.card : null;
    recordProgress(run.tour, status, fullStepIndex(run.tour, run.index, { pda: isPda }), hours).then(drawChip);
  }
}

function removeCard() {
  shown = null;
  cancelAnimationFrame(positionFrame);
  clearInterval(positionTimer);
  positionTimer = 0;
  for (const id of [HOST_ID, RING_ID]) {
    const element = document.getElementById(id);
    if (element) element.remove();
  }
}

function forwardKind(steps, index) {
  const next = steps[index + 1];
  if (!next) return "done";
  return next.page && !pageMatches(next.page, window.location) ? "go" : "next";
}

function findAnchor(anchor) {
  if (!anchor || !anchor.value || anchor.type === "none") return null;
  const selectors = anchor.type === "tour_id" ? tourAnchorSelectors(anchor.value) : [anchor.value];
  for (const selector of selectors) {
    let element = null;
    try {
      element = document.querySelector(selector);
    } catch (e) {
      continue; // a selector the browser can't read
    }
    if (element && element.getClientRects().length > 0) return element;
  }
  return null;
}

// Features draw their parts a moment after the page loads, so the step's
// element is waited for briefly before the card goes in the middle instead.
function waitForAnchor(anchor) {
  return new Promise((resolve) => {
    if (!anchor || anchor.type === "none" || !anchor.value) return resolve(null);
    const started = Date.now();
    const look = () => {
      const element = findAnchor(anchor);
      if (element || Date.now() - started > ANCHOR_WAIT_MS) resolve(element);
      else setTimeout(look, 250);
    };
    look();
  });
}

function host() {
  let element = document.getElementById(HOST_ID);
  if (!element) {
    element = document.createElement("div");
    element.id = HOST_ID;
    element.className = "nfh-floating nfh-tour-host";
    element.addEventListener("click", onCardClick);
    document.body.appendChild(element);
  }
  return element;
}

async function showRun() {
  const run = readRun();
  if (!run || picking()) return removeCard();
  const steps = stepsFor(run.tour, { pda: isPda });
  const index = Math.min(run.index, steps.length - 1);
  const step = steps[index];
  if (!step) return endRun(null);

  if (!pageMatches(step.page, window.location)) {
    const key = `away:${run.tour.id}:${index}`;
    if (shown && shown.key === key && document.getElementById(HOST_ID)) return;
    removeCard();
    const element = host();
    element.classList.add("nfh-tour-host--away");
    element.innerHTML = awayHtml({ tour: run.tour, index, count: steps.length });
    shown = { key, anchor: null };
    return;
  }

  const key = `card:${run.tour.id}:${index}:${window.location.href}`;
  if (shown && shown.key === key && document.getElementById(HOST_ID)) return;
  removeCard();
  shown = { key, anchor: null };

  const anchor = await waitForAnchor(step.anchor);
  if (!shown || shown.key !== key) return; // moved on while waiting
  if (step.anchor && step.anchor.type !== "none" && !anchor) {
    LogInfo("[tours] step element not found, showing the card in the middle", step.anchor);
    reportMissingAnchor(run.tour, step, pickedPage(window.location));
  }

  const element = host();
  element.classList.toggle("nfh-tour-host--sheet", window.innerWidth < SHEET_WIDTH);
  element.innerHTML = cardHtml({
    tour: run.tour,
    step,
    index,
    count: steps.length,
    nav: { back: index > 0, later: run.auto && index === 0, forward: forwardKind(steps, index) },
  });
  watchMedia(element);
  shown.anchor = anchor;
  if (anchor) {
    anchor.scrollIntoView({ block: "center", inline: "nearest" });
    const ring = document.createElement("div");
    ring.id = RING_ID;
    ring.className = "nfh-tour-ring";
    ring.setAttribute("aria-hidden", "true");
    document.body.appendChild(ring);
  }
  placement = step.placement || "auto";
  position();
  // Torn's pages shift as they load: check the spot twice a second too.
  positionTimer = setInterval(position, 500);
  const focus = element.querySelector(".torn-btn");
  if (focus) focus.focus({ preventScroll: true });
}

let placement = "auto";

function schedulePosition() {
  if (!shown) return;
  cancelAnimationFrame(positionFrame);
  positionFrame = requestAnimationFrame(position);
}

// Keeps the card beside its element while the page scrolls or resizes.
function position() {
  const element = document.getElementById(HOST_ID);
  if (!element || !shown) return;
  const card = element.firstElementChild;
  const anchor = shown.anchor;
  const ring = document.getElementById(RING_ID);
  const sheet = window.innerWidth < SHEET_WIDTH;
  element.classList.toggle("nfh-tour-host--sheet", sheet);

  if (anchor && anchor.isConnected && ring) {
    const rect = anchor.getBoundingClientRect();
    Object.assign(ring.style, {
      top: `${rect.top - 4}px`,
      left: `${rect.left - 4}px`,
      width: `${rect.width + 8}px`,
      height: `${rect.height + 8}px`,
    });
    if (!sheet && card) {
      const spot = placeCard(rect, { width: card.offsetWidth, height: card.offsetHeight }, { width: window.innerWidth, height: window.innerHeight }, placement);
      Object.assign(element.style, { top: `${spot.top}px`, left: `${spot.left}px`, transform: "" });
    }
  } else if (!sheet) {
    Object.assign(element.style, { top: "50%", left: "50%", transform: "translate(-50%, -50%)" });
  }
  if (sheet) Object.assign(element.style, { top: "", left: "", transform: "" });
}

// A picture or clip the page won't load straight from the site (a strict page
// policy) is fetched through the userscript manager instead.
function watchMedia(element) {
  for (const media of element.querySelectorAll(".nfh-tour__media")) {
    media.addEventListener(
      "error",
      async () => {
        try {
          const response = await request({ method: "GET", url: media.getAttribute("src"), responseType: "blob" });
          if (response.response instanceof Blob) media.src = URL.createObjectURL(response.response);
        } catch (e) {
          media.remove();
        }
      },
      { once: true },
    );
  }
}

function goTo(page) {
  const url = tornUrl(page);
  if (url) window.location.href = url;
}

function onCardClick(event) {
  const button = event.target.closest("[data-nfh-tour-act]");
  const run = readRun();
  if (!button || !run) return;
  const steps = stepsFor(run.tour, { pda: isPda });
  const index = Math.min(run.index, steps.length - 1);
  const what = button.dataset.nfhTourAct;

  if (what === "close") return endRun("dismissed");
  if (what === "later") return endRun("snoozed");
  if (what === "done") return endRun("completed");
  if (what === "back") {
    saveRun({ ...run, index: Math.max(0, index - 1) });
    return showRun();
  }
  if (what === "next" || what === "go") {
    // From the bar "Take me there" goes to the step the tour is on; from a
    // card, to the next one.
    const target = what === "go" && !pageMatches(steps[index].page, window.location) ? index : index + 1;
    saveRun({ ...run, index: target });
    if (target !== index) recordProgress(run.tour, "seen", fullStepIndex(run.tour, target, { pda: isPda }));
    if (!pageMatches(steps[target].page, window.location)) return goTo(steps[target].page);
    return showRun();
  }
  if (what === "action") {
    const action = steps[index].action || {};
    if (action.type === "open_page") goTo(action.value);
    else if (action.type === "open_site") window.open(`${BRAND.url}/${String(action.value || "").replace(/^\/+/, "")}`, "_blank", "noopener");
    else if (action.type === "open_settings") goTo(SETTINGS_PAGE);
    else if (action.type === "click_anchor" && shown && shown.anchor) shown.anchor.click();
  }
}

// ---- The sidebar row and the list ----------------------------------------

function drawChip() {
  const tours = keptTours();
  const count = toursPrefs().on && tours ? pendingTours(tours, context()).length : 0;
  const existing = document.getElementById(CHIP_ID);
  if (count === 0) {
    if (existing) existing.remove();
    return;
  }
  if (existing) {
    existing.innerHTML = chipHtml(chipLabel(count));
    return;
  }
  ensureInjected({
    containerSelector: CHIP_NEAR,
    isPresent: () => document.getElementById(CHIP_ID) !== null,
    inject: (before) => {
      const row = document.createElement("div");
      row.id = CHIP_ID;
      row.className = "nfh-tours-row";
      row.innerHTML = chipHtml(chipLabel(count));
      row.addEventListener("click", (event) => {
        if (event.target.closest("[data-nfh-tour-act='list']")) openToursList();
      });
      // Under the row of message/event icons, above Areas; beside the icon
      // itself if Torn ever drops that row.
      const icons = before.closest('[class*="accountLinksWrap"]');
      if (icons) icons.after(row);
      else before.parentElement.insertBefore(row, before);
    },
  });
}

function closeList() {
  const list = document.getElementById(LIST_ID);
  if (list) list.remove();
}

function drawList(overlay, { loading = false, error = false } = {}) {
  const tours = keptTours() || [];
  overlay.innerHTML = listHtml({
    pending: pendingTours(tours, context()),
    others: otherTours(tours, context()),
    prefs: toursPrefs(),
    preview: mayPreview(),
    loading,
    error,
  });
}

async function loadList(overlay) {
  drawList(overlay, { loading: true });
  await toursStore.refresh();
  if (overlay.isConnected) drawList(overlay, { error: !toursStore.data });
}

// The list of tours: from the sidebar row, or "Tours" on the controls panel.
export function openToursList() {
  closeList();
  const overlay = document.createElement("div");
  overlay.id = LIST_ID;
  overlay.className = "nfh-overlay nfh-tours-overlay";
  document.body.appendChild(overlay);
  if (keptTours() && !needsRefetch()) drawList(overlay);
  else loadList(overlay);

  overlay.addEventListener("click", async (event) => {
    if (event.target === overlay) return closeList();
    const button = event.target.closest("[data-nfh-tour-act]");
    if (!button) return;
    const what = button.dataset.nfhTourAct;
    const tour = (keptTours() || []).find((t) => String(t.id) === button.dataset.tour);

    if (what === "list-close") return closeList();
    if (what === "retry") return loadList(overlay);
    if (what === "start" && tour) return startRun(tour);
    if ((what === "snooze" || what === "dismiss") && tour) {
      button.disabled = true;
      await recordProgress(tour, what === "snooze" ? "snoozed" : "dismissed", 0, what === "snooze" ? SNOOZE_HOURS.list : null);
      drawList(overlay);
      return drawChip();
    }
    if (what === "reset") {
      // Asked in place (STYLEGUIDE.md: no confirm()).
      button.parentElement.innerHTML =
        'Start every tour afresh? <button type="button" class="nfh-link-btn" data-nfh-tour-act="reset-yes">Start afresh</button> · <button type="button" class="nfh-link-btn" data-nfh-tour-act="reset-no">Keep my progress</button>';
      return;
    }
    if (what === "reset-no") return drawList(overlay);
    if (what === "reset-yes") {
      button.disabled = true;
      button.textContent = "Starting afresh…";
      try {
        await resetProgress();
        drawList(overlay);
        drawChip();
      } catch (error) {
        drawList(overlay);
        const status = overlay.querySelector(".nfh-tours-settings__status");
        if (status) status.textContent = `Couldn't reach ${BRAND.site}. Try again in a minute.`;
      }
    }
  });

  overlay.addEventListener("change", (event) => {
    const pref = event.target.dataset && event.target.dataset.nfhTourPref;
    if (!pref) return;
    setToursPrefs({ [pref]: event.target.checked });
    if (pref === "drafts") loadList(overlay);
    else drawChip();
  });
}

// ---- Starting up ---------------------------------------------------------

// A "Preview on Torn" link: take the marker out of the address and start that
// tour (the site decides whether this member may see it).
async function startPreview(id) {
  const hash = hashWithoutPreview(window.location.hash);
  history.replaceState(history.state, "", `${window.location.pathname}${window.location.search}${hash}`);
  try {
    const tour = await fetchTour(id);
    if (tour) startRun(tour);
  } catch (error) {
    LogInfo("[tours] preview not available", error);
  }
}

function maybeAutoStart() {
  if (readRun() || !toursPrefs().on || picking()) return;
  const tour = autoStartTour((keptTours() || []).filter((t) => !closedHere.has(t.id)), context());
  if (!tour) return;
  // Only on a page the member is looking at: starting it counts as seeing it.
  if (document.visibilityState === "visible") startRun(tour, { auto: true });
  else document.addEventListener("visibilitychange", maybeAutoStart, { once: true });
}

function addListeners() {
  if (listenersAdded) return;
  listenersAdded = true;
  toursStore.subscribe(() => {
    drawChip();
    maybeAutoStart();
  });
  window.addEventListener("scroll", schedulePosition, { capture: true, passive: true });
  window.addEventListener("resize", schedulePosition, { passive: true });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (document.getElementById(LIST_ID)) closeList();
    else if (shown && document.getElementById(HOST_ID)) endRun("dismissed");
  });
}

export async function initTours() {
  if (!getApiToken()) return;
  addListeners();

  // Picking elements for the tour editor: no tours meanwhile.
  if (await initPicker()) {
    removeCard();
    return;
  }

  const previewId = previewTourId(window.location.hash);
  if (previewId) await startPreview(previewId);

  showRun();
  if (needsRefetch() && !refetching && Date.now() - lastFetchTry > FETCH_RETRY_MS) {
    lastFetchTry = Date.now();
    refetching = toursStore.refresh().finally(() => {
      refetching = null;
    });
    return; // the store's listener draws the rest when it arrives
  }
  drawChip();
  maybeAutoStart();
}
