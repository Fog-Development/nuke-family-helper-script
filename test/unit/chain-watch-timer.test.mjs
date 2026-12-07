import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  API_BACKOFF_MS,
  API_STALE_ALERT_MS,
  createTimerState,
  enterApiMode,
  evaluateApiStatus,
  exitApiMode,
  projectTimer,
  recordApiFailure,
  recordApiSuccess,
  recordDomReading,
  shouldPollApi,
  wantsApiMode,
} from "../../src/features/chain-watch/timer-logic.js";

describe("chain timer state & unfocused API fallback logic", () => {
  it("tracks DOM readings while in focus and resets API failure state", () => {
    const state = createTimerState();
    enterApiMode(state, 10_000);
    recordApiFailure(state, 11_000, { status: 503, hasWatch: true });
    assert.equal(state.apiFailing, true);

    recordDomReading(state, { active: true, seconds: 120, hits: 400 }, 12_000);
    assert.equal(state.mode, "dom");
    assert.equal(state.apiFailing, false);
    assert.equal(state.lastFreshAt, 12_000);
    assert.deepEqual(projectTimer(state, 15_000), { active: true, seconds: 120, hits: 400 });
  });

  it("keeps ticking down locally when API calls fail so low-timer alerts still trigger on time", () => {
    const state = createTimerState();
    // Focused page saw 35s left at t = 100s
    recordDomReading(state, { active: true, seconds: 35, hits: 500 }, 100_000);
    // User focuses another tab at t = 101s
    enterApiMode(state, 101_000);
    assert.equal(shouldPollApi(state, 101_000, { armed: true, hasToken: true }), true);

    // Site/Torn API fails at t = 101.2s
    recordApiFailure(state, 101_200, { status: 503 });
    assert.equal(state.apiFailing, true);
    assert.equal(shouldPollApi(state, 102_000, { armed: true, hasToken: true }), false);

    // 10s after the 35s reading (t = 110s): projected timer assumes no hit occurred -> 25s (< 30s threshold)
    const projected = projectTimer(state, 110_000);
    assert.deepEqual(projected, { active: true, seconds: 25, hits: 500 });

    // Before 20s since lastFreshAt (100s), staleAlert is still false
    assert.equal(evaluateApiStatus(state, 119_000, { armed: true }).staleAlert, false);

    // At 20s without an update (t = 120s), user is alerted that API responses are failing
    const status = evaluateApiStatus(state, 120_000, { armed: true });
    assert.equal(status.apiStale, true);
    assert.equal(status.staleAlert, true);
    assert.equal(status.staleSeconds, 20);
  });

  it("alerts on >= 20s failing API when checked in even if no chain had started yet", () => {
    const state = createTimerState();
    recordDomReading(state, { active: false, seconds: null, hits: 0 }, 50_000);
    enterApiMode(state, 51_000);
    recordApiFailure(state, 52_000, { status: 503, hasWatch: true });

    const notCheckedIn = evaluateApiStatus(state, 50_000 + API_STALE_ALERT_MS, {
      armed: true,
      checkedIn: false,
    });
    assert.equal(notCheckedIn.apiStale, true);
    assert.equal(notCheckedIn.staleAlert, false);

    const checkedIn = evaluateApiStatus(state, 50_000 + API_STALE_ALERT_MS, {
      armed: true,
      checkedIn: true,
    });
    assert.equal(checkedIn.staleAlert, true);
  });

  it("schedules next API poll from server next_poll_ms when active or watching, and exits API mode when idle without a watch", () => {
    const state = createTimerState();
    enterApiMode(state, 1_000);

    recordApiSuccess(
      state,
      { active: true, timeout: 90, hits: 120, cache_seconds: 10, next_poll_ms: 8_250 },
      1_200,
    );
    assert.equal(state.mode, "api");
    assert.equal(state.nextPollAt, 9_450);
    assert.deepEqual(projectTimer(state, 6_200), { active: true, seconds: 85, hits: 120 });

    recordApiSuccess(
      state,
      { active: false, timeout: 0, hits: 0, cache_seconds: 10, next_poll_ms: 10_250 },
      10_000,
      { hasWatch: true },
    );
    assert.equal(state.mode, "api");
    assert.equal(state.nextPollAt, 20_250);

    recordApiSuccess(
      state,
      { active: false, timeout: 0, hits: 0, cache_seconds: 10, next_poll_ms: 10_250 },
      21_000,
    );
    assert.equal(state.mode, "dom");
    assert.equal(wantsApiMode(state, { armed: true, hasWatch: false, hasToken: true }), false);
    assert.equal(shouldPollApi(state, 30_000, { armed: true, hasToken: true }), false);
  });

  it("only wants API mode when armed with a token and an active chain or active watch", () => {
    const state = createTimerState();
    assert.equal(wantsApiMode(state, { armed: true, hasWatch: false, hasToken: true }), false);

    recordDomReading(state, { active: false, seconds: null, hits: 0 }, 1_000);
    assert.equal(wantsApiMode(state, { armed: true, hasWatch: false, hasToken: true }), false);
    assert.equal(wantsApiMode(state, { armed: true, hasWatch: true, hasToken: true }), true);
    assert.equal(wantsApiMode(state, { armed: false, hasWatch: true, hasToken: true }), false);
    assert.equal(wantsApiMode(state, { armed: true, hasWatch: true, hasToken: false }), false);

    recordDomReading(state, { active: true, seconds: 60, hits: 50 }, 2_000);
    assert.equal(wantsApiMode(state, { armed: true, hasWatch: false, hasToken: true }), true);

    enterApiMode(state, 3_000);
    exitApiMode(state);
    assert.equal(state.mode, "dom");
    assert.equal(state.nextPollAt, 0);
  });

  it("backs off on permanent authorization/plan failures", () => {
    const state = createTimerState();
    enterApiMode(state, 1_000);
    recordApiFailure(state, 1_500, { status: 403, hasWatch: true });
    assert.equal(state.blockedUntil, 1_500 + API_BACKOFF_MS);
    assert.equal(shouldPollApi(state, 10_000, { armed: true, hasToken: true, hasWatch: true }), false);
  });
});
