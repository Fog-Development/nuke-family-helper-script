import { LogInfo } from "./log.js";
import { getItem, setItem } from "./storage.js";
import {
  cachedPermissions,
  inRevivingFaction,
  RECRUITING_PERMISSION,
} from "./user.js";

// Settings manager for user preferences (shitlist category visibility,
// reputation and active contract box visibility). Stored in localStorage, or
// TornPDA's own store (see storage.js).
export const SettingsManager = {
  getHiddenCategories: () => {
    try {
      return JSON.parse(
        getItem("hiddenShitlistCategories") || "[]",
      );
    } catch (e) {
      console.error("Error parsing hidden categories:", e);
      return [];
    }
  },

  setHiddenCategories: (hiddenIds) => {
    setItem("hiddenShitlistCategories", JSON.stringify(hiddenIds));
  },

  isCategoryVisible: (categoryId, isFaction) => {
    // Faction categories are always visible
    if (isFaction) return true;

    return !SettingsManager.getHiddenCategories().includes(String(categoryId));
  },

  toggleCategory: (categoryId, isVisible) => {
    const hidden = SettingsManager.getHiddenCategories();
    LogInfo("Hidden categories before toggle:", hidden);
    let updated;

    if (isVisible) {
      // Remove from hidden list
      updated = hidden.filter((id) => id !== categoryId);
    } else {
      // Add to hidden list if not already there
      if (!hidden.includes(String(categoryId))) {
        updated = [...hidden, String(categoryId)];
      } else {
        updated = hidden;
      }
    }

    SettingsManager.setHiddenCategories(updated);
    return updated;
  },

  // The "Nuke Family Reputation" box on profiles. It holds the "Check
  // Recruiting Score" button, so a member who may use that always gets it.
  // Anyone else chooses; until they do, it shows unless their faction is known
  // not to revive.
  isReputationLocked: () =>
    cachedPermissions()?.includes(RECRUITING_PERMISSION) === true,

  isReputationVisible: () => {
    if (SettingsManager.isReputationLocked()) return true;
    let stored = null;
    try {
      stored = getItem("nfhShowReputation");
    } catch (e) {
      // fall back to the default
    }
    if (stored !== null) return stored === "true";
    return inRevivingFaction() !== false;
  },

  setReputationVisible: (isVisible) => {
    setItem("nfhShowReputation", String(isVisible));
  },

  // The "Active Contract" box on profiles. A reviver needs it, so a member of a
  // reviving faction always gets it; anyone else gets it only if they turned
  // it on. Until the site has said which they are, it shows.
  isActiveContractLocked: () => inRevivingFaction() === true,

  isActiveContractVisible: () => {
    const reviving = inRevivingFaction();
    if (reviving !== false) return true;
    try {
      return getItem("nfhShowActiveContract") === "true";
    } catch (e) {
      return false;
    }
  },

  setActiveContractVisible: (isVisible) => {
    setItem("nfhShowActiveContract", String(isVisible));
  },

  // The profile's Nuke Family panel (features/profile-panel).

  // Where the panel goes: "under" Torn's user information and actions (the
  // default), or "above" them.
  getPanelPlacement: () => (readString("nfhPanelPlacement") === "above" ? "above" : "under"),
  setPanelPlacement: (placement) => setItem("nfhPanelPlacement", placement === "above" ? "above" : "under"),

  // How the panel opens: "full" (the default), "compact" (read-only summary),
  // or "auto" (compact unless something on the profile is flagged).
  getPanelView: () => {
    const view = readString("nfhPanelView");
    return view === "compact" || view === "auto" ? view : "full";
  },
  setPanelView: (view) => setItem("nfhPanelView", view === "compact" || view === "auto" ? view : "full"),

  // Whether sections the member collapsed stay collapsed on the next profile.
  isRememberCollapsed: () => readString("nfhPanelRemember") !== "false",
  setRememberCollapsed: (remember) => {
    setItem("nfhPanelRemember", String(remember));
    if (!remember) setItem("nfhPanelCollapsed", "[]");
  },
  getCollapsedSections: () => readList("nfhPanelCollapsed"),
  setSectionCollapsed: (key, collapsed) => {
    const keys = readList("nfhPanelCollapsed").filter((k) => k !== key);
    if (collapsed) keys.push(key);
    setItem("nfhPanelCollapsed", JSON.stringify(keys));
  },

  // Sections the member can switch off in the panel's settings ("shitlist",
  // "recruiting", "ocFines"); reputation and the contract keep their own
  // settings above. All on by default.
  isSectionOn: (key) => !readList("nfhPanelSectionsOff").includes(key),
  setSectionOn: (key, on) => {
    const off = readList("nfhPanelSectionsOff").filter((k) => k !== key);
    if (!on) off.push(key);
    setItem("nfhPanelSectionsOff", JSON.stringify(off));
  },

  // Family members (players in a family faction) are marked on their profile
  // and tinted in the hospital list; both on by default.
  isFamilyMarked: () => readString("nfhFamilyMark") !== "false",
  setFamilyMarked: (on) => setItem("nfhFamilyMark", String(on)),
  isFamilyHospitalTint: () => readString("nfhFamilyHospital") !== "false",
  setFamilyHospitalTint: (on) => setItem("nfhFamilyHospital", String(on)),

  // Tell whoever draws something these settings decide that one changed.
  changed: () => {
    for (const listener of changeListeners) listener();
  },
};

const changeListeners = [];

// Called after any setting in the profile panel's settings changed.
export function onSettingsChanged(listener) {
  changeListeners.push(listener);
}

function readString(key) {
  try {
    return getItem(key);
  } catch (e) {
    return null;
  }
}

function readList(key) {
  try {
    const value = JSON.parse(getItem(key) || "[]");
    return Array.isArray(value) ? value.map(String) : [];
  } catch (e) {
    return [];
  }
}
