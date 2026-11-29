import { api, ApiError } from "../core/api.js";
import { escapeHtml } from "../core/dom.js";
import { LogInfo } from "../core/log.js";
import { cachedResult, pruneScoreCache } from "./recruiting-scores/logic.js";

// A recruiting score's recent activity, under the score in its panel: time
// played and Xanax a day over the last 30 days, and the Xanax total (like the
// averages on Torn's personal stats graphs). nuke.family works it out with a
// back-dated personal stats read, so it is only asked for when a score is
// opened (a list's badge, or a profile's "Check score"); a score shown without
// a click offers it behind a link. Kept 12 hours, like the scores.

export const ACTIVITY_CACHE_KEY = "nfh_rs_activity";

const inflight = new Map(); // player id -> request
const failed = new Map(); // player id -> error text

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(ACTIVITY_CACHE_KEY) || "{}") || {};
  } catch (error) {
    return {};
  }
}

export function keptActivity(playerId) {
  return cachedResult(readCache(), Number(playerId), Date.now());
}

function keep(playerId, activity) {
  try {
    const now = Date.now();
    const cache = readCache();
    cache[Number(playerId)] = { t: now, r: activity };
    localStorage.setItem(ACTIVITY_CACHE_KEY, JSON.stringify(pruneScoreCache(cache, now)));
  } catch (error) {
    LogInfo("[recruiting-activity] couldn't keep it", error);
  }
}

function errorText(error) {
  if (error instanceof ApiError) {
    if (error.status === 403) return "You don't have permission to see this.";
    if (error.body?.error) return error.body.error;
  }
  return "Couldn't load the last 30 days.";
}

// Fetch a player's activity (once at a time), keep it, and fill every panel
// open on them. Resolves with the activity, or null when it couldn't be had.
export function loadRecentActivity(playerId) {
  const id = Number(playerId);
  const kept = keptActivity(id);
  if (kept) return Promise.resolve(kept);
  if (inflight.has(id)) return inflight.get(id);
  failed.delete(id);
  const request = api(`/candidate-score/${id}/activity`)
    .then((answer) => {
      keep(id, answer.data);
      return answer.data;
    })
    .catch((error) => {
      LogInfo("[recruiting-activity] load", error);
      failed.set(id, errorText(error));
      return null;
    })
    .finally(() => {
      inflight.delete(id);
      refresh(id);
    });
  inflight.set(id, request);
  refresh(id);
  return request;
}

const row = (label, value) =>
  `<div class="nfh-row"><span class="nfh-row__label">${label}</span><span class="nfh-row__value">${value}</span></div>`;

// The activity as label/value rows.
export function activityHtml(activity) {
  const minutes = Math.max(0, Math.round(Number(activity.time_played_minutes_daily) || 0));
  const hours = minutes >= 60 ? ` <span class="nfh-muted">(${Math.floor(minutes / 60)}h ${minutes % 60}m)</span>` : "";
  const daily = (Number(activity.xanax_daily) || 0).toFixed(2);
  const total = (Number(activity.xanax_total) || 0).toLocaleString("en-US");
  // From the start of the day 30 days back to the read: 30 and a bit, said as 30.
  const days = Math.max(1, Math.min(30, Math.floor(Number(activity.days) || 30)));
  const since = activity.since ? ` title="Since ${escapeHtml(activity.since)}"` : "";
  return (
    `<div class="nfh-rs-activity__head"${since}>Last ${days} days</div>` +
    row("Time played", `<b>${minutes}</b> min / day${hours}`) +
    row("Xanax", `<b>${daily}</b> / day · ${total} total`)
  );
}

function stateHtml(id, offer) {
  const kept = keptActivity(id);
  if (kept) return activityHtml(kept);
  if (inflight.has(id)) return '<div class="nfh-muted">Loading the last 30 days…</div>';
  const retry = '<button type="button" class="nfh-link-btn" data-rs-activity="load">Try again</button>';
  if (failed.has(id)) return `<div class="nfh-msg nfh-msg--danger"><span class="nfh-msg__text">${escapeHtml(failed.get(id))} ${retry}</span></div>`;
  return offer ? '<button type="button" class="nfh-link-btn" data-rs-activity="load">Show the last 30 days\' activity</button>' : "";
}

function refresh(id) {
  for (const element of document.querySelectorAll(`.nfh-rs-activity[data-player="${id}"]`)) {
    element.innerHTML = stateHtml(id, element.dataset.offer === "1");
  }
}

// Add the activity to a score panel (`container`): fetched now with `load`,
// else offered behind a link. Safe to call on every redraw.
export function showRecentActivity(container, playerId, { load = true } = {}) {
  const id = Number(playerId);
  if (!container || !id) return;
  let element = container.querySelector(":scope > .nfh-rs-activity");
  if (!element) {
    element = document.createElement("div");
    element.className = "nfh-rs-activity";
    element.dataset.player = String(id);
    element.addEventListener("click", (event) => {
      if (!event.target.closest('[data-rs-activity="load"]')) return;
      event.preventDefault();
      event.stopPropagation();
      loadRecentActivity(id);
    });
    container.appendChild(element);
  }
  element.dataset.offer = load ? "0" : "1";
  if (load && !keptActivity(id) && !inflight.has(id) && !failed.has(id)) loadRecentActivity(id);
  element.innerHTML = stateHtml(id, !load);
}
