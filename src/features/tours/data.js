import { api } from "../../core/api.js";
import { getApiToken } from "../../core/auth.js";
import { CURRENT_VERSION } from "../../core/config.js";
import { LogInfo } from "../../core/log.js";
import { getItem, setItem } from "../../core/storage.js";
import { createSyncedStore } from "../../core/synced-store.js";
import { withState } from "./logic.js";

// The member's feature tours, kept in localStorage and fetched only when the
// site's `script_tours_last_update` (in /cache/last-updates, checked every 5
// minutes) moves past the kept copy, once a day at most otherwise, and after a
// script update (the site picks tours by script version). Nothing of a tour
// is in the script itself.

const PREFS_KEY = "nfhTours";

// This browser's choices: tours on (the default) or off, and for those who may
// preview them, whether drafts come with the tours.
export function toursPrefs() {
  try {
    const saved = JSON.parse(getItem(PREFS_KEY) || "null");
    return { on: true, drafts: false, ...(saved && typeof saved === "object" ? saved : {}) };
  } catch (e) {
    return { on: true, drafts: false };
  }
}

export function setToursPrefs(change) {
  setItem(PREFS_KEY, JSON.stringify({ ...toursPrefs(), ...change }));
}

export const toursStore = createSyncedStore({
  storageKey: "nfhToursCache",
  dataField: "tours",
  emptyValue: null,
  serverField: "script_tours_last_update",
  fallbackTtlMs: 24 * 60 * 60 * 1000,
  enabled: () => !!getApiToken(),
  fetcher: async () => {
    const drafts = toursPrefs().drafts ? "?drafts=1" : "";
    const answer = await api(`/script/tours${drafts}`);
    return {
      version: CURRENT_VERSION,
      drafts: !!drafts,
      preview: !!answer.preview,
      tours: Array.isArray(answer.tours) ? answer.tours : [],
    };
  },
});

// The kept tours, or null before the first fetch. A copy made by another
// script version, or with drafts when the member no longer wants them (or the
// other way round), is fetched again.
export function keptTours() {
  const data = toursStore.data;
  if (!data) return null;
  return data.tours;
}

export function needsRefetch() {
  const data = toursStore.data;
  return !data || data.version !== CURRENT_VERSION || data.drafts !== toursPrefs().drafts;
}

export function mayPreview() {
  return !!(toursStore.data && toursStore.data.preview);
}

// One tour by id, for a "Preview on Torn" link (a draft for previewers).
export async function fetchTour(id) {
  const answer = await api(`/script/tours/${encodeURIComponent(id)}`);
  return answer.tour;
}

// Tells the site how far the member got, and keeps the answer in the local copy
// so the list is right at once. Never throws: progress is not worth an error.
export async function recordProgress(tour, status, step = 0, snoozeHours = null) {
  const data = { status, step };
  if (snoozeHours) data.snooze_hours = snoozeHours;
  try {
    const answer = await api(`/script/tours/${tour.id}/state`, { method: "POST", data });
    if (answer && answer.state) {
      toursStore.update((kept) =>
        kept ? { ...kept, tours: kept.tours.map((t) => (t.id === tour.id ? withState(t, answer.state) : t)) } : kept,
      );
    }
    return answer && answer.state;
  } catch (error) {
    LogInfo("[tours] progress not saved", error);
    return null;
  }
}

// A step's element wasn't on the page, so its card went in the middle: tells
// the site's tour editor, once per step and page load. Never shown to the
// member and never retried.
const reportedSteps = new Set();
export function reportMissingAnchor(tour, step, page) {
  const key = `${tour.id}:${step.id}`;
  if (!step.id || reportedSteps.has(key)) return;
  reportedSteps.add(key);
  api(`/script/tours/${tour.id}/steps/${step.id}/missing`, { method: "POST", data: { page } }).catch((error) =>
    LogInfo("[tours] missing element not reported", error),
  );
}

// Forgets the member's progress (one tour, or all), then fetches the tours
// again so they show as new.
export async function resetProgress(tourId = null) {
  await api("/script/tours/reset", { method: "POST", data: tourId ? { tour: tourId } : {} });
  await toursStore.refresh();
}
