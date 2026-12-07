import { escapeHtml } from "../../core/dom.js";

// Render helpers for the compact Faction Bank bar and its inline confirm drawer.

function etaSummary(eta) {
  if (eta && eta.available && eta.label) {
    return eta.label;
  }
  return "No ETA history yet";
}

function etaTooltip(eta) {
  if (eta && eta.available) {
    return `${eta.window_utc || ""} (${eta.sample_count || 0} fulfilled)`;
  }
  return "Not enough fulfilled requests yet to estimate";
}

export function renderBar(state) {
  const { active, eta, confirmOpen, cancelNotice, busy } = state;
  const disabled = busy ? " disabled" : "";

  if (active) {
    const claimed = active.status === "claimed";
    const statusLabel = claimed
      ? `Claimed by ${escapeHtml(active.claimed_by || "a banker")}`
      : "Request open — waiting for banker";
    const meta = `${escapeHtml(active.amount)}${active.online_needed ? ", online only" : ", offline OK"}`;

    return (
      '<span class="nfh-fb-title">Faction Bank</span>' +
      `<span class="nfh-fb-status${claimed ? " is-claimed" : " is-pending"}">${statusLabel}</span>` +
      `<span class="nfh-fb-meta">(${meta})</span>` +
      '<span class="nfh-fb-actions">' +
      `<button type="button" class="nfh-btn" data-action="cancel-request"${disabled}>Cancel request</button>` +
      "</span>"
    );
  }

  let centerHtml = "";
  if (cancelNotice) {
    centerHtml =
      `<span class="nfh-fb-notice ${cancelNotice.claimed ? "is-warn" : "is-info"}">` +
      `<span class="nfh-fb-notice-text">${escapeHtml(cancelNotice.text)}</span>` +
      `<button type="button" class="nfh-fb-dismiss" data-action="dismiss-notice" aria-label="Dismiss">×</button>` +
      "</span>";
  } else if (eta && eta.available && eta.label && !confirmOpen) {
    centerHtml = `<span class="nfh-fb-muted" title="${escapeHtml(etaTooltip(eta))}">${escapeHtml(eta.label)}</span>`;
  } else if (state.error && !confirmOpen) {
    centerHtml = `<span class="nfh-fb-error">${escapeHtml(state.error)}</span>`;
  }

  const toggleLabel = confirmOpen ? "Close" : "Request bank";
  const toggleAction = confirmOpen ? "close-confirm" : "open-confirm";

  return (
    '<span class="nfh-fb-title">Faction Bank</span>' +
    `<span class="nfh-fb-middle">${centerHtml}</span>` +
    '<span class="nfh-fb-actions">' +
    `<button type="button" class="nfh-btn nfh-btn--primary" data-action="${toggleAction}"${disabled}>${toggleLabel}</button>` +
    "</span>"
  );
}

export function renderConfirm(state) {
  if (state.active || !state.confirmOpen) return "";

  const disabled = state.busy ? " disabled" : "";
  const checked = state.draftOfflineOk ? " checked" : "";
  const errHtml = state.error ? `<span class="nfh-fb-error">${escapeHtml(state.error)}</span>` : "";

  return (
    '<div class="nfh-fb-confirm-row">' +
    '<label class="nfh-fb-field">' +
    '<span class="nfh-fb-label">Amount</span>' +
    `<input type="text" class="nfh-fb-input" data-role="amount" maxlength="500" value="${escapeHtml(state.draftAmount)}" placeholder="all or amount (e.g. 50m)"${disabled} />` +
    "</label>" +
    '<label class="nfh-fb-check">' +
    `<input type="checkbox" data-role="offline-ok"${checked}${disabled} /> Can send while offline` +
    "</label>" +
    `<span class="nfh-fb-eta" title="${escapeHtml(etaTooltip(state.eta))}">${escapeHtml(etaSummary(state.eta))}</span>` +
    '<span class="nfh-fb-confirm-actions">' +
    `<button type="button" class="nfh-btn nfh-btn--primary" data-action="submit"${disabled}>Send request</button>` +
    `<button type="button" class="nfh-btn" data-action="close-confirm"${disabled}>Cancel</button>` +
    "</span>" +
    "</div>" +
    errHtml
  );
}
