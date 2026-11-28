// Helpers for tests of the profile's Nuke Family panel
// (src/features/profile-panel).

export const PANEL = "#nfh-profile-panel";

// A section's block, fact cell or message in the panel.
export const block = (key) => `${PANEL} .nfh-pp-block[data-section="${key}"]`;
export const fact = (key) => `${PANEL} .nfh-fact[data-section="${key}"]:not(.nfh-fact--action)`;
export const message = (key) => `${PANEL} .nfh-pp-msg[data-section="${key}"]`;

// The captured profile belongs to a player with no faction. Real Torn shows a
// faction member's faction as "Position of <link>" in the Faction row of Basic
// Information, so this swaps that row's value for one.
export async function putPlayerInFaction(page, { id = 5678, name = "Test Faction", position = "Doctor", days = null } = {}) {
  await page.evaluate(
    ({ id, name, position, days }) => {
      const row = [...document.querySelectorAll(".basic-information .info-table li")].find(
        (li) => li.querySelector(".user-information-section")?.textContent.trim() === "Faction",
      );
      const title = days ? ` title="${position} of ${name} for ${days} days"` : "";
      row.querySelector(".user-info-value").innerHTML =
        `<span${title}>${position} of <a class="t-blue" href="/factions.php?step=profile&ID=${id}">${name}</a></span>`;
    },
    { id, name, position, days },
  );
}

export async function openPanelSettings(page) {
  await page.waitForSelector(`${PANEL} [data-pp="settings"]`);
  await page.click(`${PANEL} [data-pp="settings"]`);
  await page.waitForSelector(`${PANEL} .nfh-pp-settings-block`, { state: "visible" });
}
