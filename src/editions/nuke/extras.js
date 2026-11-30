// What the Nuke edition adds to modules every edition has. Imported as
// "#extras"; the public edition's is empty where it has nothing to add.
import { SettingsManager } from "../../core/settings.js";
import { cachedPermissions, RECRUITING_PERMISSION } from "../../core/user.js";
import { clearChainWatchCache } from "../../features/chain-watch/data.js";
import { applyActiveContractSetting } from "../../features/contracts.js";
import { applyReputationSetting } from "../../features/reputation.js";
import { categoriesStore } from "../../features/shitlist/data.js";

const REPUTATION_LOCKED =
  "Always on: you can check recruiting scores, and the score is in this panel.";
const CONTRACT_LOCKED = "Always on: your faction revives, and this says whether a revive is paid.";

// The faction controls panel's line beside "Check for updates", and what that
// button drops besides the caches every edition has.
export const refreshNote = () => "Also fetches the shitlist, contracts and your role again";
export const clearCaches = clearChainWatchCache;

// The profile panel's settings. `check` draws one tick box.
export const viewHint = "Compact is read-only; revive contracts still show";

export function panelSections(check) {
  const reputationLocked = SettingsManager.isReputationLocked();
  const contractLocked = SettingsManager.isActiveContractLocked();
  const sections = [
    check({ key: "section:shitlist", label: "Shitlist", hint: "Faction bans always show", checked: SettingsManager.isSectionOn("shitlist") }),
    check({
      key: "reputation",
      label: "Reputation",
      hint: reputationLocked ? REPUTATION_LOCKED : "",
      checked: SettingsManager.isReputationVisible(),
      locked: reputationLocked,
      className: "nfh-reputation-setting",
    }),
    check({
      key: "contract",
      label: "Revive contracts, here and in the hospital list",
      hint: contractLocked ? CONTRACT_LOCKED : "",
      checked: SettingsManager.isActiveContractVisible(),
      locked: contractLocked,
      className: "nfh-contract-setting",
    }),
  ];
  if ((cachedPermissions() || []).includes(RECRUITING_PERMISSION)) {
    sections.push(
      check({ key: "section:recruiting", label: "Recruiting score, attempts and staff notes", hint: "Staff only", checked: SettingsManager.isSectionOn("recruiting") }),
    );
  }
  return sections;
}

export const panelFamilySettings = (check) =>
  check({ key: "familyHospital", label: "Tint family members in the hospital list", checked: SettingsManager.isFamilyHospitalTint() });

export function panelExtraSettings(check) {
  const categories = Object.values(categoriesStore.data || {})
    .filter((category) => !category.isFriendly)
    .map((category) =>
      check({
        key: `category:${category.entryId}`,
        label: category.name,
        checked: SettingsManager.isCategoryVisible(category.entryId, category.isFactionBan),
        locked: category.isFactionBan,
        hint: category.isFactionBan ? "Always shown" : "",
      }),
    )
    .join("");
  return `<div class="nfh-pp-group">Shitlist categories</div>
    <div class="nfh-pp-categories">${categories || '<span class="nfh-pp-hint">Loading categories…</span>'}</div>
    <div class="nfh-pp-hint nfh-pp-note">There is no Friendly category any more: family members are marked by their faction.</div>`;
}

// A settings change the panel does not know itself; true when it was one.
export function onPanelSetting(key, on) {
  if (key === "familyHospital") SettingsManager.setFamilyHospitalTint(on);
  else if (key === "reputation") {
    SettingsManager.setReputationVisible(on);
    applyReputationSetting();
  } else if (key === "contract") {
    SettingsManager.setActiveContractVisible(on);
    applyActiveContractSetting();
  } else if (key.startsWith("category:")) SettingsManager.toggleCategory(key.slice(9), on);
  else return false;
  return true;
}
