import { BRAND } from "#brand";
import { api } from "./api.js";
import { getApiToken } from "./auth.js";
import { LogInfo } from "./log.js";

// What the member's plan lets the script turn on (`GET /capabilities`). Only a
// gated edition asks (the public one); in the Nuke edition every module is on
// and no request is made. This decides what is shown, nothing more: the site
// checks every call itself.

const CACHE_KEY = "nfhCapabilities";
const TTL_MS = 15 * 60 * 1000;
// Asked for again after this long when the last try got no answer.
const RETRY_MS = 60 * 1000;

const NOTHING = { known: false, family: null, features: [], optionalApiOptIn: null };
let current = NOTHING;
const capabilitiesListeners = [];

export function onCapabilitiesRefreshed(listener) {
  capabilitiesListeners.push(listener);
}

// Kept with the key's number, so one account's answer is never another's.
const keyId = () => (getApiToken() || "").split("|")[0];

function readCache() {
  try {
    const saved = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    return saved && saved.key === keyId() && Array.isArray(saved.features) ? saved : null;
  } catch (e) {
    return null;
  }
}

export function capabilities() {
  return current;
}

// Whether a feature (the site's key) is on. No feature asked for: always.
export function allowed(feature) {
  return !BRAND.gated || !feature || current.features.includes(feature);
}

// Ask the site now. Resolves true when the answer changed what is on.
export async function refreshCapabilities() {
  if (!BRAND.gated || !getApiToken()) return false;
  const key = keyId();
  try {
    const reply = await api("/capabilities");
    const features = Array.isArray(reply.features) ? reply.features : [];
    const optionalApiOptIn = typeof reply.optional_api_opt_in === "boolean" ? reply.optional_api_opt_in : null;
    const changed = !current.known || features.join() !== current.features.join();
    current = { known: true, family: reply.family || null, features, optionalApiOptIn };
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ key, at: Date.now(), family: current.family, features, optionalApiOptIn }));
    } catch (e) {
      // Storage full or blocked: asked again on the next page.
    }
    for (const listener of capabilitiesListeners) listener();
    return changed;
  } catch (error) {
    LogInfo("[capabilities]", error);
    return false;
  }
}

// Calls `ready` once what is on is known (at once when it is kept from an
// earlier page, or never gated), and again when an answer changes it.
export function initCapabilities(ready) {
  if (!BRAND.gated) {
    ready();
    return;
  }
  const saved = readCache();
  if (saved) {
    const optionalApiOptIn = typeof saved.optionalApiOptIn === "boolean" ? saved.optionalApiOptIn : null;
    current = { known: true, family: saved.family, features: saved.features, optionalApiOptIn };
  }
  ready();
  if (saved && Date.now() - saved.at < TTL_MS) return;

  const ask = async () => {
    if (await refreshCapabilities()) ready();
    else if (!current.known && getApiToken()) setTimeout(() => !document.hidden && ask(), RETRY_MS);
  };
  ask();
}
