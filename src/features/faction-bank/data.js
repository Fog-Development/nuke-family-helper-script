import { BRAND } from "#brand";
import { api } from "../../core/api.js";
import { getApiToken } from "../../core/auth.js";

// The site's faction bank request API: check the current member's open
// request and time-of-day ETA, submit a request, or cancel an open one.

export async function fetchBankStatus() {
  if (!getApiToken()) return null;
  return api("/bank-request/status");
}

export function submitBankRequest({ amount, onlineNeeded }) {
  return api("/bank-request", {
    method: "POST",
    data: {
      amount,
      online_needed: Boolean(onlineNeeded),
    },
  });
}

export function cancelBankRequest(requestId) {
  return api(`/bank-request/${requestId}/cancel`, {
    method: "POST",
    data: {},
  });
}

export function errorMessage(error, fallback) {
  if (error && error.status === 401) {
    return `${BRAND.site} no longer accepts this device's key. Press Connect in the bar at the top of the page.`;
  }
  if (error && error.body && typeof error.body.message === "string" && error.body.message.trim()) {
    return error.body.message;
  }
  if (error && error.body && typeof error.body.error === "string" && error.body.error.trim()) {
    return error.body.error;
  }
  if (error && error.status === 403) {
    return "You don't have access to do that on faction bank requests.";
  }
  return fallback;
}
