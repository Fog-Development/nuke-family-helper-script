import { BRAND } from "#brand";
import { escapeHtml, waitForElm } from "../../core/dom.js";
import { IsPage, PageType } from "../../core/pages.js";
import { onSettingsChanged, SettingsManager } from "../../core/settings.js";
import { getPlayerId, getProfileFaction } from "../../core/torn-page.js";
import { isFamilyFaction, onUserRoleRefreshed } from "../../core/user.js";
import { setSection } from "./panel.js";

// "Nuke Family member" at the top of a family member's profile: anyone whose
// faction (as the profile shows it) is one of the family's factions, as
// nuke.family lists them with the member's role. This replaced marking
// family factions with "friendly" shitlist entries.

const INFO_ROWS = ".basic-information .info-table li";
const FACTION_LINK = ".basic-information .info-table a[href^='/factions.php?step=profile&ID=']";

// Resolves with the element, or null when it has not appeared in time.
function waitBriefly(selector, ms) {
  return Promise.race([waitForElm(selector), new Promise((resolve) => setTimeout(() => resolve(null), ms))]);
}

// The viewed profile's faction once Torn has drawn Basic Information; null for
// a factionless player.
export async function profileFaction() {
  if (!(await waitBriefly(INFO_ROWS, 15000))) return null;
  // The rows come together; give the faction link a moment to follow.
  if (!(await waitBriefly(FACTION_LINK, 2000))) return null;
  return getProfileFaction();
}

// "Nuclear Clinic · Doctor · 412 days", leaving out what the profile doesn't show.
export function familyDetail(faction) {
  return [faction.name, faction.position, faction.days ? `${faction.days.toLocaleString("en-US")} days in faction` : null]
    .filter(Boolean)
    .map(escapeHtml)
    .join(" · ");
}

export async function updateFamily() {
  if (!IsPage(PageType.Profile)) return;
  const playerId = getPlayerId();
  const faction = await profileFaction();
  if (playerId !== getPlayerId()) return;
  if (!faction || !SettingsManager.isFamilyMarked() || isFamilyFaction(faction.id) !== true) {
    setSection("family", null);
    return;
  }
  const detail = familyDetail(faction);
  setSection("family", {
    order: 0,
    flagged: true,
    message: {
      tone: "success",
      html: `<b>${BRAND.member}</b>${detail ? `<span>${detail}</span>` : ""}`,
      keepInCompact: true,
    },
  });
}

// The family's factions may arrive after the profile was drawn.
onUserRoleRefreshed(() => updateFamily());
onSettingsChanged(() => updateFamily());
