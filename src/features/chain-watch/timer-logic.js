// Pure state and timer rules for the chain timer alert (focused DOM reading +
// unfocused site-proxy fallback + local countdown on API failure). No DOM or
// build defines here so Node unit tests can import this directly.

export const API_CACHE_SECONDS = 10;
export const API_STALE_ALERT_MS = 20_000;
export const API_RETRY_MS = 5_000;
export const API_BACKOFF_MS = 5 * 60_000;
export const MIN_POLL_MS = 1_500;
export const MAX_POLL_MS = 15_000;

export function createTimerState() {
  return {
    anchor: null,
    lastFreshAt: 0,
    mode: "dom",
    apiFailing: false,
    firstFailAt: 0,
    nextPollAt: 0,
    inFlight: false,
    cacheSeconds: API_CACHE_SECONDS,
    blockedUntil: 0,
  };
}

export function recordDomReading(state, domTimer, now) {
  state.mode = "dom";
  state.apiFailing = false;
  state.firstFailAt = 0;
  state.nextPollAt = 0;

  if (domTimer !== null) {
    state.anchor = {
      active: !!domTimer.active,
      seconds: domTimer.seconds,
      hits: domTimer.hits,
      capturedAt: now,
    };
    state.lastFreshAt = now;
  }

  return state;
}

export function wantsApiMode(state, { armed, hasWatch = false, hasToken = true } = {}) {
  return !!armed && !!hasToken && (!!hasWatch || !!state.anchor?.active);
}

export function enterApiMode(state, now) {
  if (state.mode !== "api") {
    state.mode = "api";
    state.nextPollAt = 0;
    if (state.lastFreshAt === 0) {
      state.lastFreshAt = now;
    }
  }
  return state;
}

export function exitApiMode(state) {
  if (state.mode !== "dom") {
    state.mode = "dom";
    state.apiFailing = false;
    state.firstFailAt = 0;
    state.nextPollAt = 0;
  }
  return state;
}

function clampDelay(ms) {
  const value = Number(ms);
  if (!Number.isFinite(value)) return API_CACHE_SECONDS * 1000;
  return Math.min(MAX_POLL_MS, Math.max(MIN_POLL_MS, value));
}

export function recordApiSuccess(state, payload, now, { hasWatch = false } = {}) {
  state.inFlight = false;
  state.apiFailing = false;
  state.firstFailAt = 0;
  state.lastFreshAt = now;

  const data = payload && typeof payload === "object" ? payload : {};
  const cacheSeconds = Number(data.cache_seconds);
  if (Number.isFinite(cacheSeconds) && cacheSeconds > 0) {
    state.cacheSeconds = cacheSeconds;
  }

  const timeout = Number(data.timeout);
  const hits = Number(data.hits);
  const active = !!data.active;

  state.anchor = {
    active,
    seconds: Number.isFinite(timeout) ? Math.max(0, Math.floor(timeout)) : null,
    hits: Number.isFinite(hits) ? hits : null,
    capturedAt: now,
  };

  if (active || hasWatch) {
    state.nextPollAt = now + clampDelay(data.next_poll_ms);
  } else {
    exitApiMode(state);
  }
  return state;
}

export function recordApiFailure(state, now, { status = 0, hasWatch = false } = {}) {
  state.inFlight = false;
  state.apiFailing = true;
  if (!state.firstFailAt) {
    state.firstFailAt = now;
  }

  if (status === 401 || status === 403 || status === 404 || status === 423) {
    state.blockedUntil = now + API_BACKOFF_MS;
    state.nextPollAt = state.blockedUntil;
    return state;
  }

  const active = !!state.anchor?.active;
  if (!active && !hasWatch) {
    exitApiMode(state);
    return state;
  }

  state.nextPollAt = now + API_RETRY_MS;
  return state;
}

// Project the current { active, seconds, hits } reading at `now`. While in API
// mode, the timer keeps ticking down locally from the last confirmed reading so
// transient API outages still fire low-timer alerts on time.
export function projectTimer(state, now) {
  if (!state.anchor) return null;
  if (state.mode === "dom") {
    return {
      active: state.anchor.active,
      seconds: state.anchor.seconds,
      hits: state.anchor.hits,
    };
  }
  if (!state.anchor.active) {
    return { active: false, seconds: 0, hits: state.anchor.hits };
  }
  if (state.anchor.seconds === null) {
    return { active: true, seconds: null, hits: state.anchor.hits };
  }

  const elapsed = Math.max(0, Math.floor((now - state.anchor.capturedAt) / 1000));
  const seconds = Math.max(0, state.anchor.seconds - elapsed);
  return {
    active: seconds > 0,
    seconds,
    hits: state.anchor.hits,
  };
}

export function shouldPollApi(state, now, { armed, hasToken, hasWatch = false }) {
  return (
    state.mode === "api" &&
    wantsApiMode(state, { armed, hasWatch, hasToken }) &&
    !state.inFlight &&
    now >= state.blockedUntil &&
    now >= state.nextPollAt
  );
}

export function evaluateApiStatus(state, now, { armed, checkedIn = false, minChainHits = 25 }) {
  const staleMs = state.lastFreshAt > 0 ? Math.max(0, now - state.lastFreshAt) : 0;
  const staleSeconds = Math.floor(staleMs / 1000);
  const apiStale = state.mode === "api" && state.apiFailing && staleMs >= API_STALE_ALERT_MS;
  const eligibleChain =
    !!state.anchor &&
    state.anchor.active &&
    (state.anchor.hits === null || state.anchor.hits >= minChainHits);
  const staleAlert = !!armed && apiStale && (eligibleChain || !!checkedIn);

  return {
    mode: state.mode,
    cacheSeconds: state.cacheSeconds,
    apiFailing: state.apiFailing,
    apiStale,
    staleSeconds,
    staleAlert,
  };
}
