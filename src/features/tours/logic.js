// The feature tours' rules, kept pure (no DOM, no build defines) so they are
// unit tested in test/unit/tours-logic.test.mjs.
//
// A tour comes from the site (`GET /script/tours`): { id, title, summary, core,
// draft, section, revision, change_note_html, mode: new|changed|seen,
// state: null|{ status, revision_seen, step, snoozed_until }, steps: [...] }.
// The site has already picked the tours for this member's family, plan,
// permissions and script version; the script only decides what to show where.

// Stable names a step can point at ("Script element" in the site's editor).
// An element may also carry its own data-nfh-tour="name", which wins; these
// map the names to the parts the script already draws, so the features need
// no change. Keep the names: published tours use them.
export const TOUR_ANCHORS = {
  "profile-panel": "#nfh-profile-panel",
  "profile-panel-settings": '#nfh-profile-panel [data-pp="settings"]',
  "script-panel": ".nfh-script-panel",
  "script-panel-tours": '.nfh-script-panel [data-nfh-tour="script-panel-tours"]',
  "check-updates": "#nfh-check-updates-btn",
  "chain-watch": "#nfh-chain-watch",
  "faction-bank": "#nfh-faction-bank",
  retals: "#nfh-retals",
  "war-board": "#nfh-war-bar",
  "oc-assistant": "#nfh-oc-bar",
  "oc-spawn-plan": "#nfh-oc-plan",
  "oc-items": "#nfh-oc-items",
  "oc-hint": "#nfh-oc-hint",
  "oc-fines-banner": "#nfh-ocf-banner",
  "batch-pay": "#nfh-batch-pay",
  "mail-templates": "#nfh-mail-templates",
  "stock-signals": "#nfh-stock-bar",
  "recruiting-scores": "#nfh-rs-bar",
  "score-this-page": '#nfh-rs-bar [data-rs-bar="score"]',
  "tours-chip": "#nfh-tours-chip",
};

// The selectors to try for a "Script element" anchor, in order.
export function tourAnchorSelectors(name) {
  const own = `[data-nfh-tour="${String(name).replace(/["\\]/g, "")}"]`;
  return TOUR_ANCHORS[name] ? [own, TOUR_ANCHORS[name]] : [own];
}

// The markers the site's links carry after the page's own hash: "Preview on
// Torn" (#nfh-tour=12) and "Pick on Torn" (#nfh-pick=<40 letters and digits>).
const PREVIEW_PATTERN = /(?:^#|[#&])nfh-tour=(\d+)/;
const PICK_PATTERN = /(?:^#|[#&])nfh-pick=([A-Za-z0-9]{40})/;
const MARKERS = /[#&]nfh-(?:tour=\d+|pick=[A-Za-z0-9]{40})/g;

export function previewTourId(hash) {
  const match = PREVIEW_PATTERN.exec(hash || "");
  return match ? Number(match[1]) : null;
}

export function pickToken(hash) {
  const match = PICK_PATTERN.exec(hash || "");
  return match ? match[1] : null;
}

// The hash without the site's markers, to put back in the address bar.
export function hashWithoutPreview(hash) {
  const cleaned = (hash || "").replace(MARKERS, "");
  if (cleaned === "" || cleaned === "#") return "";
  return cleaned.startsWith("#") ? cleaned : `#${cleaned.replace(/^&/, "")}`;
}

// Whether the page in the address bar is a step's page: the same path, every
// query value the step names (others may be there too), and the step's hash
// as the start of the page's. A step with no page shows anywhere.
export function pageMatches(stepPage, location) {
  if (!stepPage) return true;
  let want;
  try {
    want = new URL(stepPage, "https://www.torn.com");
  } catch (e) {
    return false;
  }
  if (want.pathname !== location.pathname) return false;
  const have = new URLSearchParams(location.search || "");
  for (const [key, value] of want.searchParams) {
    if (have.get(key) !== value) return false;
  }
  const hash = (location.hash || "").replace(MARKERS, "");
  return !want.hash || hash.startsWith(want.hash);
}

// Torn's query values that choose a page (the rest pick a player, a faction or
// a list position, which a tour step shouldn't be tied to).
const PAGE_PARAMS = ["sid", "step", "page", "p"];

// The page a pick was made on, as a step's page: the path, the query values
// that choose the page, and the hash's route up to its first "&".
export function pickedPage(location) {
  const have = new URLSearchParams(location.search || "");
  const query = new URLSearchParams();
  for (const key of PAGE_PARAMS) if (have.has(key)) query.set(key, have.get(key));
  const hash = (location.hash || "").replace(MARKERS, "").split("&")[0];
  const search = query.toString();
  return `${location.pathname}${search ? `?${search}` : ""}${hash && hash !== "#" ? hash : ""}`;
}

// One class name as a selector part: Torn's build-hashed classes
// ("title___x7Fq2") by their stable start, others as they are; nothing for
// state classes or our picker's own.
export function classSelector(name) {
  const hashed = /^(.+?___)[A-Za-z0-9_-]{3,}$/.exec(name);
  if (hashed) return `[class*="${hashed[1]}"]`;
  if (!/^[A-Za-z][\w-]*$/.test(name) || /^(active|selected|hover|focus|open|opened|show|hidden|disabled|nfh-tour)/i.test(name)) return null;
  return `.${name}`;
}

// An id worth pointing at: not one Torn numbers per player or item.
export function stableId(id) {
  return !!id && /^[A-Za-z][\w-]*$/.test(id) && !/\d{3,}/.test(id) && !id.startsWith("nfh-tour");
}

// The steps for this device: TornPDA gets the "both" and "pda" ones, a browser
// the "both" and "desktop" ones.
export function stepsFor(tour, { pda }) {
  const steps = (tour && tour.steps) || [];
  return steps.filter((step) => !step.platform || step.platform === "both" || step.platform === (pda ? "pda" : "desktop"));
}

// A tour tied to a script section ("section:recruiting") is left out while the
// member has that section switched off.
export function tourShown(tour, { pda, sectionOn }) {
  if (stepsFor(tour, { pda }).length === 0) return false;
  const section = tour.section || "";
  if (section.startsWith("section:") && !sectionOn(section.slice(8))) return false;
  return true;
}

export function isSnoozed(tour, nowSec) {
  const state = tour.state;
  return !!(state && state.status === "snoozed" && state.snoozed_until && state.snoozed_until > nowSec);
}

// New to the member (never opened) or changed since they saw it, and not put
// off for now.
export function isPending(tour, nowSec) {
  return (tour.mode === "new" || tour.mode === "changed") && !isSnoozed(tour, nowSec);
}

// The core tour that opens by itself: the first core tour the member has never
// opened. Only one, and only once: opening, closing or "Not now" all tell the
// site, after which it is no longer new (a snoozed one comes back when the
// snooze ends). Changed tours never open by themselves; they go in the list.
export function autoStartTour(tours, { nowSec, pda, sectionOn }) {
  return (
    (tours || []).find(
      (tour) => tour.core && tour.mode === "new" && isPending(tour, nowSec) && tourShown(tour, { pda, sectionOn }),
    ) || null
  );
}

// What the "New" chip counts and the list puts first.
export function pendingTours(tours, { nowSec, pda, sectionOn }) {
  return (tours || []).filter((tour) => isPending(tour, nowSec) && tourShown(tour, { pda, sectionOn }));
}

// Everything else the member can replay.
export function otherTours(tours, { nowSec, pda, sectionOn }) {
  return (tours || []).filter((tour) => !isPending(tour, nowSec) && tourShown(tour, { pda, sectionOn }));
}

// The tour's copy after the member's own progress, so the list is right
// before the next fetch (the site's timestamp only follows edits).
export function withState(tour, state) {
  const opened = state.status !== "snoozed";
  return { ...tour, state, mode: opened ? "seen" : tour.mode, change_note_html: opened ? null : tour.change_note_html };
}

export function chipLabel(count) {
  return count === 1 ? "1 new" : `${count} new`;
}

// The page a "Take me there" goes to: a path on Torn.
export function tornUrl(page) {
  if (!page) return null;
  try {
    const url = new URL(page, "https://www.torn.com");
    return url.origin === "https://www.torn.com" ? url.href : null;
  } catch (e) {
    return null;
  }
}

// Where the card goes beside its element, in viewport pixels. `rect` is the
// element's box, `card` the card's size, `view` the window's. "auto" picks
// below, then above, then the side with room. Kept on screen.
export function placeCard(rect, card, view, placement = "auto", gap = 12) {
  const fits = {
    bottom: rect.bottom + gap + card.height <= view.height,
    top: rect.top - gap - card.height >= 0,
    right: rect.right + gap + card.width <= view.width,
    left: rect.left - gap - card.width >= 0,
  };
  let side = placement;
  if (side === "auto" || !fits[side]) {
    side = ["bottom", "top", "right", "left"].find((s) => fits[s]) || "bottom";
  }
  let top;
  let left;
  if (side === "bottom" || side === "top") {
    top = side === "bottom" ? rect.bottom + gap : rect.top - gap - card.height;
    left = rect.left + rect.width / 2 - card.width / 2;
  } else {
    left = side === "right" ? rect.right + gap : rect.left - gap - card.width;
    top = rect.top + rect.height / 2 - card.height / 2;
  }
  const clamp = (value, max) => Math.max(8, Math.min(value, max - 8));
  return { side, top: clamp(top, view.height - card.height), left: clamp(left, view.width - card.width) };
}

// A step's place in the whole tour, from its place among this device's steps:
// what the site counts progress and its "reached it" figures by, so desktop
// and PDA progress line up.
export function fullStepIndex(tour, index, { pda = false } = {}) {
  const step = stepsFor(tour, { pda })[index];
  const at = step ? tour.steps.indexOf(step) : -1;
  return at === -1 ? index : at;
}
