import { api } from "../core/api.js";
import { escapeHtml, waitForElm } from "../core/dom.js";
import { LogInfo } from "../core/log.js";
import { IsPage, PageType } from "../core/pages.js";
import { SettingsManager } from "../core/settings.js";
import { createSyncedStore } from "../core/synced-store.js";
import { formatDateTime, parseApiUtcDate } from "../core/time.js";
import { getFactionId, getPlayerId, getProfileFaction } from "../core/torn-page.js";
import { onUserRoleRefreshed } from "../core/user.js";
import { setSection } from "./profile-panel/panel.js";

// Who is covered by an active contract. Each entry names a faction and/or a
// list of players; the site decides the shape, so new kinds of coverage
// (player or group contracts) work without a script update. New storage key:
// the old "contractsList" cache held a different shape.
export const contractsStore = createSyncedStore({
  storageKey: "contractCoverage",
  dataField: "coverage",
  emptyValue: [],
  serverField: "contract_cache_last_update",
  fallbackTtlMs: 6 * 60 * 60 * 1000, // 6 hours
  fetcher: async () => (await api("/contracts/active-coverage")).coverage || [],
  // The profile box and the hospital colours are the only uses, and the
  // setting turns both off.
  enabled: () => SettingsManager.isActiveContractVisible(),
});

// Insert the section (again) whenever fresh contract data arrives; the
// insertion is a no-op off profile pages or when the section already exists.
// The same when the member's faction is fetched again, since that decides
// whether the box shows at all.
contractsStore.subscribe(() => maybeInsertActiveContract());
onUserRoleRefreshed(() => applyActiveContractSetting());

const settingListeners = [];

// Called after the setting (or what decides it) changed, e.g. to recolour
// hospital rows.
export function onActiveContractSettingChanged(listener) {
  settingListeners.push(listener);
}

// Show or remove the section after the setting (or what decides it) changed,
// fetching the contracts first if they went unfetched while it was off.
export function applyActiveContractSetting() {
  if (SettingsManager.isActiveContractVisible()) {
    if (contractsStore.isStale()) contractsStore.refresh();
    maybeInsertActiveContract();
  } else {
    setSection("contract", null);
  }
  for (const listener of settingListeners) listener();
}

// Find the active contract (if any) covering a player, who may have no
// faction. A coverage entry with a faction_id only covers that faction's
// members; one with player_ids only covers those players. API dates are UTC
// "YYYY-MM-DD HH:MM:SS" strings.
export function findActiveContract(factionId, playerId) {
  const coverage = contractsStore.data;
  if (!Array.isArray(coverage) || coverage.length === 0) {
    return null;
  }

  const now = new Date();

  const match = coverage.find((entry) => {
    const contract = entry.contract || {};

    const factionMatches =
      entry.faction_id == null || (factionId && entry.faction_id == factionId);

    const playerMatches =
      !Array.isArray(entry.player_ids) ||
      entry.player_ids.some((id) => String(id) === String(playerId));

    const startDate = parseApiUtcDate(contract.contract_start_date);
    const endDate = parseApiUtcDate(contract.contract_end_date);
    const dateValid = startDate <= now && (!endDate || endDate > now);

    return factionMatches && playerMatches && dateValid;
  });

  return match ? match.contract : null;
}

// On a profile page: the viewed player's active contract (if any) in the Nuke
// Family panel: a teal message that stays in the compact view, and a block
// with the contract's rules. With none, a "Revive contract: None" fact.
export function maybeInsertActiveContract() {
  if (!IsPage(PageType.Profile)) {
    return;
  }
  if (!SettingsManager.isActiveContractVisible()) {
    setSection("contract", null);
    return;
  }

  waitForElm(PROFILE_INFO).then(() => {
    if (!SettingsManager.isActiveContractVisible()) return;
    const contract = findActiveContract(getFactionId(), getPlayerId());
    LogInfo("Active contract:", contract);
    setSection("contract", contract ? contractSection(contract) : noContractSection());
  });
}

const PROFILE_INFO = "div.basic-information.profile-left-wrapper.left > div > div.cont.bottom-round > div > ul";

function noContractSection() {
  return { order: 20, fact: { label: "Revive contract", html: "None" } };
}

function titleCase(text) {
  return String(text || "")
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (l) => l.toUpperCase());
}

// Who may be revived for pay, in words: one line per rule.
export function contractRuleLines(contract) {
  const rules = Array.isArray(contract.rules) ? contract.rules : [];
  if (rules.length > 1) return rules.map(String);
  const online = [contract.rule_is_online ? "online" : null, contract.rule_is_away ? "idle" : null, contract.rule_is_offline ? "offline" : null].filter(Boolean);
  return [
    `${contract.rule_revive_chance_percentage}% chance or higher`,
    titleCase(contract.rule_player_status),
    online.length ? `When ${online.join(" or ")}` : "",
  ].filter(Boolean);
}

function contractSection(contract) {
  const factionName = getProfileFaction()?.name;
  const who = factionName ? ` · ${escapeHtml(factionName)}` : "";
  const started = `${formatDateTime(parseApiUtcDate(contract.contract_start_date))} TCT`;
  const summary = [...contractRuleLines(contract), contract.is_premium ? "Premium" : "", `Since ${started}`]
    .filter(Boolean)
    .map((part) => `<span>${escapeHtml(part)}</span>`)
    .join("");

  const rules = Array.isArray(contract.rules) ? contract.rules : [];
  const items =
    rules.length > 1
      ? rules.map((rule, index) => [`Rule ${index + 1}`, rule])
      : [
          ["Revive chance", `${contract.rule_revive_chance_percentage}% or higher`],
          ["Player status", titleCase(contract.rule_player_status)],
          ["Online", contract.rule_is_online ? "Yes" : "No"],
          ["Idle", contract.rule_is_away ? "Yes" : "No"],
          ["Offline", contract.rule_is_offline ? "Yes" : "No"],
        ];
  items.push(["Premium", contract.is_premium ? "Yes" : "No"], ["Started", started]);
  if (contract.note) items.push(["Note", contract.note]);

  const body = document.createElement("div");
  body.className = "nfh-active-contract";
  body.innerHTML = items
    .map(([key, value]) => `<div class="nfh-row"><span class="nfh-row__label">${escapeHtml(key)}</span><span class="nfh-row__value">${escapeHtml(value)}</span></div>`)
    .join("");

  return {
    order: 20,
    flagged: true,
    message: { tone: "info", html: `<b>Revive contract${who}</b>${summary}`, keepInCompact: true },
    block: { title: "Revive contract", meta: "Active", body },
  };
}

export default {
  name: "contracts",
  pages: [PageType.Profile],
  init: maybeInsertActiveContract,
};
