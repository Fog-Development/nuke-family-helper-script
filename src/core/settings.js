import { editionSettings } from "#settings";
import { getItem, setItem } from "./storage.js";

// Settings manager for user preferences, with the edition's own (#settings). Stored in localStorage, or
// TornPDA's own store (see storage.js).
export const SettingsManager = {
  ...editionSettings,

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
