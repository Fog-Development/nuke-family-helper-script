import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { launch, openTornPage, screenshot } from "../harness/torn.js";
import { measureContrast, setTheme, THEMES } from "../harness/theme.js";
import { block, fact, message, PANEL, putPlayerInFaction } from "../harness/profile.js";

// The Shitlist part of the profile's Nuke Family panel.

const SECTION = block("shitlist");

let browser;
before(async () => {
  browser = await launch();
});
after(async () => {
  await browser.close();
});

async function openProfile(options = {}) {
  const session = await openTornPage(browser, { page: "profiles", ...options });
  await session.page.waitForSelector(`${SECTION} .nfh-sl-entry`);
  return session;
}

describe("shitlist in the profile panel", () => {
  for (const theme of THEMES) {
    describe(`${theme} theme`, () => {
      it("shows the player's entries in a block, with a message at the top", async () => {
        const { page, errors, close } = await openProfile({ theme });
        try {
          assert.equal(await page.locator(`${SECTION} .nfh-sl-entry`).count(), 2);
          assert.match(await page.locator(SECTION).innerText(), /Pending approval/);
          assert.match(await page.locator(message("shitlist")).innerText(), /On the Nuke shitlist[\s\S]*Scammer/);
          assert.equal(await page.locator(fact("shitlist")).count(), 0);
          assert.deepEqual(errors, []);
          await screenshot(page.locator(PANEL), `shitlist-profile-${theme}`);
          await screenshot(page, `shitlist-profile-page-${theme}`);
        } finally {
          await close();
        }
      });

      it("adds the faction's entries when the player is in a faction", async () => {
        const { page, close } = await openProfile({ theme, before: (p) => putPlayerInFaction(p) });
        try {
          await page.waitForFunction((sel) => document.querySelectorAll(`${sel} .nfh-sl-entry`).length === 3, SECTION);
          assert.match(await page.locator(SECTION).innerText(), /Whole faction banned[\s\S]*Whole faction/);
          await screenshot(page.locator(PANEL), `shitlist-profile-faction-${theme}`);
        } finally {
          await close();
        }
      });

      it("has readable text contrast", async () => {
        const { page, close } = await openProfile({ theme });
        try {
          for (const selector of [`${SECTION} .nfh-block__head`, `${SECTION} .nfh-row__label`, `${SECTION} .nfh-row__value`, `${PANEL} .nfh-msg__text`]) {
            const { ratio, fg, bgDark, bgLight } = await measureContrast(page, selector);
            assert.ok(ratio >= 4.5, `${selector} contrast ${ratio.toFixed(2)} < 4.5 (text rgb(${fg}) on rgb(${bgDark})..rgb(${bgLight}))`);
          }
        } finally {
          await close();
        }
      });
    });
  }

  it("says Not listed, with the add button, when there are no entries", async () => {
    const { page, errors, close } = await openTornPage(browser, { page: "profiles", api: { "GET /shit-lists": { data: [] } } });
    try {
      await page.waitForSelector(fact("shitlist"));
      assert.match(await page.locator(fact("shitlist")).innerText(), /Not listed/);
      assert.equal(await page.locator(SECTION).count(), 0);

      await page.click(`${PANEL} .nfh-add-to-shitlist`);
      await page.waitForSelector(".nfh-overlay .nfh-dialog");
      await screenshot(page.locator(".nfh-dialog"), "shitlist-warning-dark");
      await page.click('.nfh-overlay [data-sl="proceed"]');
      await page.waitForSelector(`${SECTION} #shitlist-add-container:not([hidden])`);
      assert.match(await page.locator(`${SECTION} .nfh-block__head`).innerText(), /Add to the shitlist/);
      // Friendly categories are retired, and faction bans aren't added here.
      const options = await page.locator("#shitlist-category-select option").allInnerTexts();
      assert.deepEqual(options, ["Scammer"]);
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });

  it("never shows friendly entries", async () => {
    const friendly = {
      id: 300, playerName: "x", playerId: 1234, factionId: null, factionName: null,
      isFactionBan: false, isApproved: true, shitListCategoryId: 2, reason: "Our ally",
      updated_at: "2026-10-01T00:00:00Z", shitListCategory: { name: "Ally", is_friendly: true },
    };
    const { page, close } = await openTornPage(browser, { page: "profiles", api: { "GET /shit-lists": { data: [friendly] } } });
    try {
      await page.waitForSelector(fact("shitlist"));
      assert.match(await page.locator(fact("shitlist")).innerText(), /Not listed/);
      assert.equal(await page.locator(message("shitlist")).count(), 0);
    } finally {
      await close();
    }
  });

  it("follows a live theme switch without drawing the panel again", async () => {
    const { page, close } = await openProfile({ theme: "light" });
    try {
      const bgOf = () => page.locator(`${SECTION} .nfh-row__label`).first().evaluate((el) => getComputedStyle(el).backgroundColor);
      const light = await bgOf();
      await setTheme(page, "dark");
      assert.notEqual(await bgOf(), light);
      assert.equal(await page.locator(PANEL).count(), 1);
    } finally {
      await close();
    }
  });

  it("puts the panel back after Torn wipes it and navigates", async () => {
    const { page, close } = await openProfile();
    try {
      await page.evaluate((sel) => {
        document.querySelector(sel).remove();
        history.pushState({}, "", "/profiles.php?XID=1234&x=1");
      }, PANEL);
      await page.waitForSelector(SECTION);
      assert.equal(await page.locator(PANEL).count(), 1);
    } finally {
      await close();
    }
  });

  it("escapes API-sourced text instead of rendering HTML", async () => {
    const entry = {
      id: 999, playerName: "x", playerId: 1234, factionId: 5678, factionName: "f",
      isFactionBan: false, isApproved: true, shitListCategoryId: 1,
      reason: "<img src=x onerror=\"window.__pwned=1\"><b>bold</b>",
      updated_at: "2026-10-01T00:00:00Z",
      shitListCategory: { name: "Scammer", is_friendly: false },
    };
    const { page, close } = await openProfile({ api: { "GET /shit-lists": { data: [entry] } } });
    try {
      const reason = `${SECTION} .nfh-sl-entry .nfh-row:first-child .nfh-row__value`;
      assert.equal(await page.locator(`${reason} img, ${reason} b`).count(), 0);
      assert.equal(await page.evaluate(() => window.__pwned), undefined);
      assert.match(await page.locator(SECTION).innerText(), /<img src=x/);
    } finally {
      await close();
    }
  });
});
