// FHQ Assistant's additions to the shared modules (see ../nuke/extras.js).
import { capabilities } from "../../core/capabilities.js";
import { clearChainWatchCache } from "../../features/chain-watch/data.js";

const ON = ["active", "trial", "past_due"];

// Says what is on, or why nothing is: the one place a member can see it.
export function refreshNote() {
  const { known, family, features } = capabilities();
  if (!known) return "Also asks FHQ what your plan includes";
  if (!family) return "Your faction isn't on FHQ, so nothing is switched on";
  if (!ON.includes(family.status)) return `${family.name}: ${family.status_label}`;
  return features.length === 0 ? `${family.name}: the plan has nothing for this script yet` : `${family.name}: also fetches your role and what your plan includes`;
}

export const clearCaches = clearChainWatchCache;
export const viewHint = "Compact is read-only";
export const panelSections = () => [];
export const panelFamilySettings = () => "";
export const panelExtraSettings = () => "";
export const onPanelSetting = () => false;
