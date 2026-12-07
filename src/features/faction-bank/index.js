import { getApiToken } from "../../core/auth.js";
import { ensureInjected } from "../../core/dom.js";
import { LogInfo } from "../../core/log.js";
import { PageType } from "../../core/pages.js";
import { isOwnFactionMainTab } from "../../core/torn-page.js";
import { viewed } from "../../core/viewed.js";
import { cancelBankRequest, errorMessage, fetchBankStatus, submitBankRequest } from "./data.js";
import { renderBar, renderConfirm } from "./view.js";

const ROOT_ID = "nfh-faction-bank";
const ANCHOR_SELECTOR = "#faction_war_list_id";
const CHAIN_WATCH_ID = "nfh-chain-watch";
const POLL_MS = 15 * 1000;

let root = null;
let regions = null;
let pollTimer = null;
let visibilityBound = false;
let rendered = { bar: null, confirm: null };

const state = {
  available: false,
  eta: null,
  active: null,
  confirmOpen: false,
  draftAmount: "all",
  draftOfflineOk: true,
  cancelNotice: null,
  busy: false,
  error: null,
};

function clearPoll() {
  if (pollTimer !== null) {
    clearTimeout(pollTimer);
    pollTimer = null;
  }
}

function schedulePoll() {
  clearPoll();
  if (!state.active || !root || !root.isConnected || !isOwnFactionMainTab()) return;

  pollTimer = setTimeout(async () => {
    pollTimer = null;
    if (!state.active || !root || !root.isConnected || !isOwnFactionMainTab()) return;
    if (!viewed()) {
      schedulePoll();
      return;
    }
    await load({ silent: true });
    schedulePoll();
  }, POLL_MS);
}

function render() {
  if (!root || !regions) return;

  const visible = Boolean(state.available && getApiToken());
  root.hidden = !visible;
  if (!visible) return;

  root.classList.toggle("is-busy", state.busy);

  const barHtml = renderBar(state);
  if (barHtml !== rendered.bar) {
    regions.bar.innerHTML = barHtml;
    rendered.bar = barHtml;
  }

  const confirmHtml = renderConfirm(state);
  regions.confirm.hidden = confirmHtml === "";
  if (confirmHtml !== rendered.confirm) {
    if (
      state.confirmOpen &&
      !state.active &&
      !state.busy &&
      regions.confirm.contains(document.activeElement)
    ) {
      const etaEl = regions.confirm.querySelector(".nfh-fb-eta");
      if (etaEl) {
        etaEl.textContent = state.eta && state.eta.available && state.eta.label ? state.eta.label : "No ETA history yet";
        etaEl.title = state.eta && state.eta.available
          ? `${state.eta.window_utc || ""} (${state.eta.sample_count || 0} fulfilled)`
          : "Not enough fulfilled requests yet to estimate";
      }
      rendered.confirm = confirmHtml;
    } else {
      regions.confirm.innerHTML = confirmHtml;
      rendered.confirm = confirmHtml;
    }
  }
}

function applyServerStatus(payload) {
  if (!payload || !payload.available) {
    state.available = false;
    state.active = null;
    state.eta = null;
    state.confirmOpen = false;
    clearPoll();
    return;
  }

  state.available = true;
  state.eta = payload.eta || null;
  state.active = payload.active || null;
  if (state.active) {
    state.confirmOpen = false;
    state.cancelNotice = null;
  }
}

async function load({ silent = false } = {}) {
  if (!getApiToken()) {
    state.available = false;
    state.active = null;
    render();
    return;
  }

  try {
    const payload = await fetchBankStatus();
    applyServerStatus(payload);
    if (!silent) state.error = null;
  } catch (error) {
    if (!silent) {
      if (error && (error.status === 403 || error.status === 404)) {
        state.available = false;
      } else {
        state.error = errorMessage(error, "Could not load bank request status.");
      }
    }
  }

  render();
  schedulePoll();
}

async function handleSubmit() {
  if (state.busy) return;
  const amount = state.draftAmount.trim() || "all";
  const onlineNeeded = !state.draftOfflineOk;

  state.busy = true;
  state.error = null;
  render();

  try {
    const response = await submitBankRequest({ amount, onlineNeeded });
    state.active = response.active || response.request || null;
    state.eta = response.eta || state.eta;
    state.confirmOpen = false;
    state.cancelNotice = null;
  } catch (error) {
    if (error && error.status === 409 && error.body && error.body.active) {
      state.active = error.body.active;
      state.eta = error.body.eta || state.eta;
      state.confirmOpen = false;
      state.error = null;
    } else {
      state.error = errorMessage(error, "Could not submit bank request.");
    }
  } finally {
    state.busy = false;
    render();
    schedulePoll();
  }
}

async function handleCancelRequest() {
  if (state.busy || !state.active) return;

  const current = state.active;
  state.busy = true;
  state.error = null;
  render();

  try {
    const response = await cancelBankRequest(current.id);
    const claimedBy = response.claimed_by || current.claimed_by;
    const wasClaimed = Boolean(response.was_claimed);

    state.active = null;
    state.confirmOpen = false;
    clearPoll();
    state.cancelNotice = wasClaimed
      ? {
          claimed: true,
          text: `Bank request cancelled — ${claimedBy || "a banker"} already claimed it, so they may still send it if they don't see it was cancelled.`,
        }
      : {
          claimed: false,
          text: "Bank request cancelled.",
        };
  } catch (error) {
    const code = error?.body?.code;
    if (code === "already_sent" || code === "already_cancelled") {
      state.busy = false;
      await load({ silent: true });
      return;
    }
    state.error = errorMessage(error, "Could not cancel bank request.");
  } finally {
    state.busy = false;
    render();
  }
}

function onClick(event) {
  const trigger = event.target.closest("[data-action]");
  if (!trigger || state.busy) return;

  switch (trigger.dataset.action) {
    case "open-confirm":
      state.confirmOpen = true;
      state.cancelNotice = null;
      state.error = null;
      state.draftAmount = "all";
      state.draftOfflineOk = true;
      render();
      load({ silent: true });
      break;
    case "close-confirm":
      state.confirmOpen = false;
      state.error = null;
      render();
      break;
    case "submit":
      handleSubmit();
      break;
    case "cancel-request":
      handleCancelRequest();
      break;
    case "dismiss-notice":
      state.cancelNotice = null;
      render();
      break;
  }
}

function onInput(event) {
  if (event.target.dataset.role === "amount") {
    state.draftAmount = event.target.value;
  }
}

function onChange(event) {
  if (event.target.dataset.role === "offline-ok") {
    state.draftOfflineOk = event.target.checked;
  }
}

function mount(anchor) {
  const existing = document.getElementById(ROOT_ID);
  if (existing) return;

  root = document.createElement("div");
  root.id = ROOT_ID;
  root.className = "nfh-fb";
  root.hidden = true;
  root.innerHTML = '<div class="nfh-fb-bar"></div><div class="nfh-fb-confirm" hidden></div>';

  regions = {
    bar: root.querySelector(".nfh-fb-bar"),
    confirm: root.querySelector(".nfh-fb-confirm"),
  };
  rendered = { bar: null, confirm: null };

  root.addEventListener("click", onClick);
  root.addEventListener("input", onInput);
  root.addEventListener("change", onChange);

  if (!visibilityBound) {
    visibilityBound = true;
    document.addEventListener("visibilitychange", () => {
      if (state.active && viewed() && root && root.isConnected && isOwnFactionMainTab()) {
        load({ silent: true });
      }
    });
  }

  const chainWatchEl = document.getElementById(CHAIN_WATCH_ID);
  const insertAfter = chainWatchEl && chainWatchEl.parentNode === anchor.parentNode ? chainWatchEl : anchor;
  insertAfter.after(root);

  load();
  LogInfo("Faction bank bar mounted");
}

function init() {
  if (!isOwnFactionMainTab()) return;

  ensureInjected({
    containerSelector: ANCHOR_SELECTOR,
    isPresent: () => !!document.getElementById(ROOT_ID),
    inject: mount,
  });
}

export default {
  name: "faction-bank",
  pages: [PageType.Faction],
  init,
};
