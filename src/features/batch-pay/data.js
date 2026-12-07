import { api } from "../../core/api.js";
import { allowed } from "../../core/capabilities.js";
import { getItem, setItem } from "../../core/storage.js";
import { addToHistory, sourcePayload } from "./logic.js";

// Batch pay's saved state (through storage.js, so TornPDA keeps it too) and
// its calls to the site.

const RUN_KEY = "nfhBatchPay";
const HISTORY_KEY = "nfhBatchPayHistory";

function read(key, fallback) {
  try {
    return JSON.parse(getItem(key)) ?? fallback;
  } catch (error) {
    return fallback;
  }
}

export function savedRun() {
  const run = read(RUN_KEY, null);
  return run && Array.isArray(run.items) ? run : null;
}

export function saveRun(run) {
  setItem(RUN_KEY, run ? JSON.stringify(run) : "");
}

export function history() {
  const list = read(HISTORY_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function remember(entry) {
  setItem(HISTORY_KEY, JSON.stringify(addToHistory(history(), entry)));
}

// Whether the site may have payouts for this member at all. The public
// edition asks only with a plan that has OC or war reports.
export function siteHasPayouts() {
  return allowed("oc.assistant") || allowed("war.reports");
}

// `{ sources, can_mail }`; nothing when the site refuses or isn't reached.
export async function loadSources() {
  try {
    const reply = await api("/batch-pay");
    return { sources: Array.isArray(reply?.sources) ? reply.sources : [], canMail: !!reply?.can_mail };
  } catch (error) {
    return { sources: [], canMail: false, error };
  }
}

export function markPaid(sources) {
  return api("/batch-pay/mark-paid", { method: "POST", data: { sources: sourcePayload(sources) } });
}

export function makeMailTemplate(sources) {
  return api("/batch-pay/mail-template", { method: "POST", data: { sources: sourcePayload(sources) } });
}
