// Recruiting score badges: the pure rules (no DOM, no build defines), unit tested.

// The four sub-scores, in the order the profile check lists them. Kick safety
// is the one the badge highlights: the model's best signal on real joiners.
export const SUB_SCORES = [
  { key: "activity", label: "Activity", short: "A" },
  { key: "kick_safety", label: "Kick safety", short: "KS", highlight: true },
  { key: "retention", label: "Retention", short: "R" },
  { key: "combat", label: "Combat", short: "C" },
];

// The profile check's traffic light, as a tier name for CSS.
export function scoreTier(score) {
  if (score === null || score === undefined || score === "" || Number.isNaN(Number(score))) return null;
  const n = Number(score);
  if (n >= 67) return "good";
  if (n >= 34) return "mid";
  return "low";
}

export function scoreText(score) {
  if (score === null || score === undefined || score === "" || Number.isNaN(Number(score))) return "—";
  return String(Math.round(Number(score)));
}

// What a badge shows: the composite, then each sub-score.
export function badgeParts(data) {
  return {
    composite: { text: scoreText(data.composite), tier: scoreTier(data.composite) },
    subs: SUB_SCORES.map((sub) => ({ ...sub, text: scoreText(data[sub.key]), tier: scoreTier(data[sub.key]) })),
  };
}

export function badgeTitle(data) {
  const subs = SUB_SCORES.map((sub) => `${sub.label} ${scoreText(data[sub.key])}`).join(" · ");
  const model = data.feature_set === "full" ? "full model" : "public model";
  return `Recruiting score ${scoreText(data.composite)}/100 · ${subs} (${model}). Click for the reasons.`;
}

// The lists "Score this page" is offered on, by URL: the Hall of Fame's player
// lists, the player search, another faction's members, people abroad. Null
// anywhere else (Recruit Citizens is left out on purpose: no use for this).
export function bulkPageKind(href) {
  let url;
  try {
    url = new URL(href);
  } catch (error) {
    return null;
  }
  if (url.hostname !== "www.torn.com") return null;
  const path = url.pathname;
  const sid = url.searchParams.get("sid");
  if (path === "/page.php" && sid === "hof") return "halloffame";
  if (path === "/page.php" && sid === "UserList") return "search";
  if (path === "/factions.php" && url.searchParams.get("step") === "profile") return "faction-profile";
  if (path === "/index.php" && url.searchParams.get("page") === "people") return "abroad";
  return null;
}

// Where each page's list of players is, so other profile links on the page
// (a faction's description and leaders, the search form) get no badge:
// `list` holds the rows, `bar` is what the "Score this page" bar goes before.
// Null selectors mean the page isn't captured yet: the whole content column.
export const PAGE_LISTS = {
  search: { list: ".user-info-list-wrap", bar: ".userlist-wrapper" },
  "faction-profile": { list: ".faction-info-wrap .members-list .table-body", bar: ".faction-info-wrap .members-list" },
  halloffame: { list: null, bar: null },
  abroad: { list: null, bar: null },
};

export function playerIdFromHref(href) {
  if (!href) return null;
  const match = /profiles\.php\?(?:[^#]*&)?XID=(\d+)/i.exec(href);
  return match ? Number(match[1]) : null;
}

// The players of a bulk lookup that still need asking for: on the page, not
// answered yet (a failed one may be asked again).
export function unscoredIds(ids, results) {
  return [...new Set(ids)].filter((id) => {
    const result = results.get(id);
    return !result || result.state === "failed";
  });
}

// Fold one answer from the site into what is known so far. Returns the new
// cursor (the highest finished result seen), for the next poll's `after`.
export function applyProgress(results, answer, cursor = 0) {
  let next = cursor;
  for (const result of answer.results || []) {
    results.set(result.player_id, result);
    if (result.seq > next) next = result.seq;
  }
  return next;
}

export function isFinished(status) {
  return status === "completed" || status === "failed" || status === "cancelled";
}

// Whether a running lookup is for a page the member has left: none of the
// players it still owes is on the page now (Torn pages these lists in place).
export function lookupLeftBehind(pendingIds, pageIds) {
  if (!pendingIds.size) return false;
  const onPage = new Set(pageIds);
  return ![...pendingIds].some((id) => onPage.has(id));
}

// ---- the script's own copy of scores (12 hours, like the site's) ---------------------

// Where scores are kept in localStorage (lists and the profile panel share it).
export const SCORE_CACHE_KEY = "nfh_rs_scores";
export const SCORE_CACHE_TTL_MS = 12 * 60 * 60 * 1000;
export const SCORE_CACHE_MAX = 1500;

// Scored results worth keeping: a score, with when it was kept.
export function cacheResults(cache, results, now) {
  for (const result of results) {
    if (result?.state === "scored" && result.player_id) cache[result.player_id] = { t: now, r: result };
  }
  return pruneScoreCache(cache, now);
}

// The kept score for a player, while it is under 12 hours old.
export function cachedResult(cache, id, now) {
  const entry = cache?.[id];
  return entry && now - entry.t < SCORE_CACHE_TTL_MS ? entry.r : null;
}

// Drop scores past 12 hours, then the oldest past the cap.
export function pruneScoreCache(cache, now, max = SCORE_CACHE_MAX) {
  const fresh = Object.entries(cache || {}).filter(([, entry]) => entry && now - entry.t < SCORE_CACHE_TTL_MS);
  fresh.sort((a, b) => b[1].t - a[1].t);
  return Object.fromEntries(fresh.slice(0, max));
}

// ---- recruiting attempts on the lists --------------------------------------------------

// The lists whose rows are tinted for players someone tried to recruit lately.
export const TINTED_PAGES = new Set(["halloffame", "search"]);

// How strongly a row is tinted for the newest recruiting attempt on the player:
// stronger the more recent, nothing past six months.
export function attemptTint(days) {
  if (days === null || days === undefined || Number.isNaN(Number(days))) return null;
  const n = Number(days);
  if (n < 0 || n > 180) return null;
  if (n <= 7) return "week";
  if (n <= 30) return "month";
  if (n <= 90) return "quarter";
  return "half";
}

export function agoText(days) {
  const n = Math.max(0, Math.floor(Number(days)));
  if (n === 0) return "today";
  if (n < 31) return `${n}d ago`;
  return `${Math.floor(n / 30)}mo ago`;
}

// The row's tag, and its tooltip.
export function attemptTag(attempt) {
  const count = attempt.count > 1 ? `, ${attempt.count} attempts in 6 months` : "";
  const by = attempt.faction ? ` by ${attempt.faction}` : "";
  return {
    text: `Tried ${agoText(attempt.days)}`,
    title: `Someone tried to recruit them ${agoText(attempt.days)}${by}${count}. Check their profile's notes before trying again.`,
  };
}

// "Scoring 12 of 40…" / "Scored 40 players" / "Scored 38 of 40 (2 couldn't be read)"
export function progressText(lookup, results) {
  if (!lookup) return "";
  const failed = [...results.values()].filter((result) => result.state === "failed").length;
  if (!isFinished(lookup.status)) return `Scoring ${lookup.done} of ${lookup.total}…`;
  if (lookup.status === "failed") return `Stopped after ${lookup.done} of ${lookup.total}.`;
  if (lookup.status === "cancelled") return `Stopped after ${lookup.done} of ${lookup.total}.`;
  return failed ? `Scored ${lookup.total - failed} of ${lookup.total} (${failed} couldn't be read).` : `Scored ${lookup.total} ${lookup.total === 1 ? "player" : "players"}.`;
}
