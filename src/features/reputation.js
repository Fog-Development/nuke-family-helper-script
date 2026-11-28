import { api } from "../core/api.js";
import { escapeHtml } from "../core/dom.js";
import { LogInfo } from "../core/log.js";
import { IsPage, PageType } from "../core/pages.js";
import { SettingsManager } from "../core/settings.js";
import { getPlayerId } from "../core/torn-page.js";
import {
  getOwnPermissions,
  onPermissionsRefreshed,
  onUserRoleRefreshed,
} from "../core/user.js";
import { setSection } from "./profile-panel/panel.js";

const REPUTATION_CACHE_PREFIX = "nfh_reputation_";
const REPUTATION_CACHE_TTL_MS = 60 * 60 * 1000; // 60 minutes

// Remove any cached reputation entries that have passed their TTL.
// Called on each reputation fetch so cleanup is naturally periodic.
function sweepStaleReputationCache() {
  const now = Date.now();
  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || !key.startsWith(REPUTATION_CACHE_PREFIX)) continue;
    try {
      const parsed = JSON.parse(localStorage.getItem(key));
      if (
        !parsed ||
        !parsed.timestamp ||
        now - parsed.timestamp >= REPUTATION_CACHE_TTL_MS
      ) {
        keysToRemove.push(key);
      }
    } catch (e) {
      keysToRemove.push(key); // corrupt entry
    }
  }
  keysToRemove.forEach((k) => localStorage.removeItem(k));
}

// Fetch reputation data for a player, using a per-player localStorage cache.
// Resolves with the data, or null when the fetch fails.
async function getReputationForPlayer(playerId) {
  sweepStaleReputationCache();

  const cacheKey = REPUTATION_CACHE_PREFIX + playerId;
  const cached = localStorage.getItem(cacheKey);
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (
        parsed &&
        parsed.timestamp &&
        Date.now() - parsed.timestamp < REPUTATION_CACHE_TTL_MS
      ) {
        LogInfo(`Reputation cache hit for player ${playerId}`);
        return parsed.data;
      }
    } catch (e) {
      // fall through to network fetch
    }
  }

  LogInfo(`Fetching reputation for player ${playerId}`);
  try {
    const data = await api("/reputation/" + playerId);
    localStorage.setItem(
      cacheKey,
      JSON.stringify({ data, timestamp: Date.now() }),
    );
    LogInfo(`Reputation fetched for player ${playerId}:`, data);
    return data;
  } catch (error) {
    console.error("Error fetching reputation:", error);
    return null;
  }
}

// Whether it shows depends on the member's faction and permissions, both
// fetched in the background, so look again when either arrives.
onUserRoleRefreshed(() => applyReputationSetting());
onPermissionsRefreshed(() => applyReputationSetting());

// Show or remove the reputation fact after the setting (or what decides it)
// changed.
export function applyReputationSetting() {
  if (SettingsManager.isReputationVisible()) {
    checkAndInsertReputation();
  } else {
    setSection("reputation", null);
  }
}

// The viewed player's paid revives, as a fact in the profile's Nuke Family
// panel (and a tag in its compact view).
export async function checkAndInsertReputation() {
  if (!IsPage(PageType.Profile)) {
    return;
  }

  // A stale or missing permission list could hide it from a member who may
  // check recruiting scores, so fetch it before deciding.
  if (!SettingsManager.isReputationVisible()) {
    await getOwnPermissions();
    if (!SettingsManager.isReputationVisible()) return;
  }

  const playerId = getPlayerId();
  if (!playerId) {
    return;
  }

  const data = await getReputationForPlayer(playerId);
  if (!data || playerId !== getPlayerId() || !SettingsManager.isReputationVisible()) {
    return;
  }

  const count = Number(data.paid_revives_90d) || 0;
  const revives = `<b>${escapeHtml(count.toLocaleString("en-US"))}</b> paid revive${count !== 1 ? "s" : ""}`;
  setSection("reputation", {
    order: 30,
    fact: { label: "Reputation", html: `${revives} <span class="nfh-muted">· ${escapeHtml(data.window_days)} days</span>` },
    compact: [{ html: revives }],
  });

  LogInfo(`Reputation shown for player ${playerId}: ${count} paid revives`);
}

export default {
  name: "reputation",
  pages: [PageType.Profile],
  init: checkAndInsertReputation,
};
