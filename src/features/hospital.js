import { waitForElm } from "../core/dom.js";
import { LogInfo } from "../core/log.js";
import { PageType } from "../core/pages.js";
import { onSettingsChanged, SettingsManager } from "../core/settings.js";
import { familyFactions, isFamilyFaction, onUserRoleRefreshed } from "../core/user.js";
import {
  contractsStore,
  findActiveContract,
  onActiveContractSettingChanged,
} from "./contracts.js";
import { shitlistStore } from "./shitlist/data.js";
import { entriesFor } from "./shitlist/render.js";

// Colour-codes hospital rows: teal for players under an active revive
// contract, green for family members (by faction, a setting), red for
// shitlisted players/factions.

// Extract player ID and faction ID from a hospital row <li>.
function getPlayerAndFactionFromHospitalRow(li) {
  let playerId = null;
  let factionId = null;

  try {
    // <a class="user name" href="/profiles.php?XID=XXXXX">
    const playerLink = li.querySelector('a.user.name[href*="profiles.php"]');
    if (playerLink && playerLink.href) {
      const playerMatch = playerLink.href.match(/XID=(\d+)/);
      if (playerMatch) {
        playerId = playerMatch[1];
      }
    }

    // <a class="user faction" href="/factions.php?step=profile&ID=XXXXX">
    const factionLink = li.querySelector('a.user.faction[href*="factions.php"]');
    if (factionLink && factionLink.href) {
      const factionMatch = factionLink.href.match(/ID=(\d+)/);
      if (factionMatch) {
        factionId = factionMatch[1];
      }
    }
  } catch (error) {
    LogInfo("Error parsing hospital row: " + error.message);
  }

  return { playerId, factionId };
}

// "shitlist" when a shitlist entry the member sees covers the player or
// their faction, else null. Friendly entries are retired (family is decided
// by faction) and never count.
function checkShitlistStatus(playerId, factionId) {
  return entriesFor(playerId, factionId).shown.length ? "shitlist" : null;
}

// "friendly" for a family member, while the member wants family tinted.
function checkFamilyStatus(factionId) {
  if (!factionId || !SettingsManager.isFamilyHospitalTint()) return null;
  return isFamilyFaction(factionId) === true ? "friendly" : null;
}

// What each colour means, as a word beside the name too (STYLEGUIDE.md: never
// colour alone): status -> [tag tone, text].
const ROW_TAGS = {
  contract: ["info", "Contract"],
  friendly: ["success", "Family"],
  shitlist: ["danger", "Shitlisted"],
};

function applyHospitalRowColor(li, status) {
  li.classList.remove(
    "nfh-hospital-contract",
    "nfh-hospital-friendly",
    "nfh-hospital-shitlist",
  );
  li.querySelectorAll(".nfh-hospital-tag").forEach((tag) => tag.remove());

  if (status === "contract") {
    li.classList.add("nfh-hospital-contract");
  } else if (status === "friendly") {
    li.classList.add("nfh-hospital-friendly");
  } else if (status === "shitlist") {
    li.classList.add("nfh-hospital-shitlist");
  }

  const tag = ROW_TAGS[status];
  const name = li.querySelector('a.user.name[href*="profiles.php"]');
  if (tag && name) {
    const element = document.createElement("span");
    element.className = `nfh-tag nfh-tag--${tag[0]} nfh-hospital-tag`;
    element.textContent = tag[1];
    name.insertAdjacentElement("afterend", element);
  }
}

// Re-colour every row from scratch. Used when cached data changes: rows
// processed before the data arrived (or with only part of it, e.g. the
// shitlist before the contracts) would otherwise keep a stale colour.
function reprocessHospitalRows() {
  document
    .querySelectorAll(".user-info-list-wrap .nfh-hospital-processed")
    .forEach((li) => li.classList.remove("nfh-hospital-processed"));
  processHospitalRows();
}

// Fresh data can land after the rows were first processed (cold cache), and
// the DOM observer only reacts to Torn changing the list, so listen to the
// stores too. No-op when the hospital list isn't on the page.
shitlistStore.subscribe(reprocessHospitalRows);
contractsStore.subscribe(reprocessHospitalRows);
onActiveContractSettingChanged(reprocessHospitalRows);
onSettingsChanged(reprocessHospitalRows);
onUserRoleRefreshed(reprocessHospitalRows);

function processHospitalRows() {
  LogInfo("Processing hospital rows...");

  // Contract colours follow the profile's Active Contract setting: a member
  // who does not revive has no use for them.
  const showContracts = SettingsManager.isActiveContractVisible();

  if (
    !(showContracts && contractsStore.data.length) &&
    !Object.keys(shitlistStore.data).length &&
    !(familyFactions() || []).length
  ) {
    LogInfo("No contracts or shitlist data available");
    return;
  }

  const userInfoList = document.querySelector(".user-info-list-wrap");
  if (!userInfoList) {
    LogInfo("Hospital list not found");
    return;
  }

  // Direct rows only: each row also contains a nested status-icon <li>.
  const listItems = userInfoList.querySelectorAll(":scope > li");
  LogInfo(`Found ${listItems.length} hospital rows`);

  listItems.forEach((li) => {
    // Skip if already processed
    if (li.classList.contains("nfh-hospital-processed")) {
      return;
    }

    const { playerId, factionId } = getPlayerAndFactionFromHospitalRow(li);

    if (!playerId) {
      LogInfo("Could not extract player ID from row");
      return;
    }

    LogInfo(`Processing player ${playerId}, faction ${factionId || "none"}`);

    // Priority 1: active contract (highest priority)
    if (showContracts && findActiveContract(factionId, playerId)) {
      LogInfo(`Player ${playerId} has active contract - applying teal`);
      applyHospitalRowColor(li, "contract");
      li.classList.add("nfh-hospital-processed");
      return;
    }

    // Priority 2 & 3: family, then the shitlist
    const shitlistStatus = checkFamilyStatus(factionId) || checkShitlistStatus(playerId, factionId);
    if (shitlistStatus) {
      LogInfo(`Player ${playerId} has shitlist status: ${shitlistStatus}`);
      applyHospitalRowColor(li, shitlistStatus);
      li.classList.add("nfh-hospital-processed");
      return;
    }

    // Mark as processed even if no status found, dropping a colour it had
    // before (e.g. a contract colour after the setting was turned off)
    applyHospitalRowColor(li, null);
    li.classList.add("nfh-hospital-processed");
  });
}

let isHospitalObserverSetup = false;

function init() {
  if (isHospitalObserverSetup) return;
  isHospitalObserverSetup = true;
  LogInfo("Setting up hospital observer...");

  waitForElm(".user-info-list-wrap").then((userInfoList) => {
    LogInfo("Hospital list found, processing initial rows...");

    processHospitalRows();

    // Reprocess when Torn swaps in new rows (pagination, auto-refresh)
    const observer = new MutationObserver(() => {
      LogInfo("Hospital list changed, reprocessing rows...");
      processHospitalRows();
    });

    observer.observe(userInfoList, {
      childList: true,
      subtree: true,
    });

    LogInfo("Hospital observer active");
  });
}

export default {
  name: "hospital",
  pages: [PageType.Hospital],
  init,
};
