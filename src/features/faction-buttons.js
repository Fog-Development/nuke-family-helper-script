import { BRAND } from "#brand";
import { clearCaches, refreshNote } from "#extras";
import { labelRequests } from "../core/api.js";
import { refreshAllCaches } from "../core/cache-sync.js";
import { capabilities, onCapabilitiesRefreshed } from "../core/capabilities.js";
import { CURRENT_VERSION } from "../core/config.js";
import { ensureInjected, escapeHtml } from "../core/dom.js";
import { LogInfo } from "../core/log.js";
import { PageType } from "../core/pages.js";
import { checkForUpdates } from "../core/update-checker.js";
import { optionalApiOptIn, onUserRoleRefreshed, refreshPermissions, refreshUserRole } from "../core/user.js";
import { enterKeyByHand } from "./connect.js";
import { collectDebugInfo, showDebugInfo } from "./debug-info.js";
import { openToursList } from "./tours/index.js";

// "Change Key", "Check Updates" and "Debug Info" buttons on the faction controls page.
// This is the script's only settings surface outside the profile-page cog. Connecting
// normally needs no key typed anywhere (see connect.js); changing the key by hand is
// the fallback when that does not work.
const CONTAINER_SELECTOR = "#faction-controls > hr";
const CHANGE_KEY_ID = "nfh-change-key-btn";
const CHECK_UPDATES_ID = "nfh-check-updates-btn";
const DEBUG_INFO_ID = "nfh-debug-info-btn";
const OPTIN_PROMPT_ID = "nfh-optin-prompt";
let listenersRegistered = false;

function buildChangeKeyButton() {
  const btn = document.createElement("button");
  btn.id = CHANGE_KEY_ID;
  btn.type = "button";
  btn.textContent = "Change key";
  btn.classList.add("nfh-link-btn");
  btn.addEventListener("click", async function () {
    if (await enterKeyByHand()) {
      refreshUserRole();
      refreshPermissions();
    }
  });
  return btn;
}

function buildCheckUpdatesButton() {
  const btn = document.createElement("button");
  btn.id = CHECK_UPDATES_ID;
  btn.type = "button";
  btn.textContent = "Check for updates";
  btn.classList.add("nfh-cw-btn");
  btn.addEventListener("click", async function () {
    btn.disabled = true;
    const originalLabel = btn.textContent;
    btn.textContent = "Refreshing…";

    // Force-refresh every cached resource (shitlist, categories, contracts,
    // role and permissions; the chain watch cache is just dropped) so this
    // button doubles as a "fix my stale data" escape hatch, then check for a
    // script update.
    try {
      clearCaches();
      await labelRequests("check-updates", refreshAllCaches);
      LogInfo("All caches force-refreshed from the update button");
    } catch (error) {
      console.error("Error refreshing caches:", error);
    }

    btn.disabled = false;
    btn.textContent = originalLabel;

    // Bypasses the 6h throttle and the update-nag grace period.
    checkForUpdates(true);
  });
  return btn;
}

// A report of what the script has stored and what nuke.family answers to this
// member's key, for them to copy to whoever is helping them.
function buildDebugInfoButton() {
  const btn = document.createElement("button");
  btn.id = DEBUG_INFO_ID;
  btn.type = "button";
  btn.textContent = "Debug report";
  btn.classList.add("nfh-link-btn");
  btn.addEventListener("click", async function () {
    btn.disabled = true;
    const originalLabel = btn.textContent;
    btn.textContent = "Collecting…";
    try {
      showDebugInfo(await collectDebugInfo());
    } catch (error) {
      console.error("Error collecting debug info:", error);
      showDebugInfo({ error: String(error) });
    }
    btn.disabled = false;
    btn.textContent = originalLabel;
  });
  return btn;
}

// The feature tours and what's new (features/tours/): replay any of them,
// switch them off, or start afresh.
function buildToursButton() {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "Tours";
  btn.classList.add("nfh-link-btn");
  btn.setAttribute("data-nfh-tour", "script-panel-tours");
  btn.addEventListener("click", () => openToursList());
  return btn;
}

function isOptedInValue() {
  if (BRAND.gated) {
    return capabilities().optionalApiOptIn;
  }
  return optionalApiOptIn();
}

function syncOptInPrompt() {
  const prompt = document.getElementById(OPTIN_PROMPT_ID);
  if (!prompt) return;
  const optedIn = isOptedInValue();
  prompt.hidden = optedIn !== false;
}

// One panel (STYLEGUIDE.md): Check for updates leads, the debug report and the
// key are links beside it, plus an opt-in badge when the user has not joined
// the optional API pool on the site yet.
function buildPanel() {
  const panel = document.createElement("section");
  panel.className = "nfh-panel nfh-script-panel";
  panel.setAttribute("data-nfh-tour", "script-panel");
  panel.setAttribute("aria-label", BRAND.scriptPanel);
  const optedIn = isOptedInValue();
  panel.innerHTML = `<div class="nfh-panel__title title-black top-round"><span>${BRAND.scriptPanel} <span class="nfh-script-panel__version">v${escapeHtml(CURRENT_VERSION)}</span></span></div>
    <div class="nfh-panel__body"><div class="nfh-facts">
      <div class="nfh-fact nfh-script-panel__update"><span class="nfh-muted">${escapeHtml(refreshNote())}</span></div>
      <div class="nfh-fact nfh-fact--action nfh-script-panel__links"></div>
    </div>
    <div id="${OPTIN_PROMPT_ID}" class="nfh-script-panel__optin"${optedIn !== false ? " hidden" : ""}>
      <span class="nfh-script-panel__optin-badge">API pool</span>
      <span class="nfh-script-panel__optin-text">Opt in on ${escapeHtml(BRAND.site)} to help power shared tools like the unfocused chain timer and Player Spy (public Torn data only).</span>
      <a class="nfh-script-panel__optin-link" href="${escapeHtml(BRAND.url)}/user" target="_blank" rel="noopener noreferrer">Open settings</a>
    </div></div>`;
  panel.querySelector(".nfh-script-panel__update").prepend(buildCheckUpdatesButton());
  panel.querySelector(".nfh-script-panel__links").append(buildToursButton(), buildDebugInfoButton(), ...(BRAND.manualKey ? [buildChangeKeyButton()] : []));
  return panel;
}

function init() {
  if (!listenersRegistered) {
    listenersRegistered = true;
    onUserRoleRefreshed(syncOptInPrompt);
    onCapabilitiesRefreshed(syncOptInPrompt);
  }
  // Guard on DOM presence rather than a module flag: Torn rebuilds the
  // controls panel when you navigate away and back, which removes our
  // buttons while a "already inserted" flag would stay set.
  ensureInjected({
    containerSelector: CONTAINER_SELECTOR,
    isPresent: () => !!document.getElementById(CHECK_UPDATES_ID),
    inject: (container) => {
      container.appendChild(buildPanel());
      syncOptInPrompt();
      LogInfo("Faction control buttons inserted");
    },
  });
}

export default {
  name: "faction-buttons",
  pages: [PageType.FactionControl],
  init,
};
