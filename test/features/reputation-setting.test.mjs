import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { launch, openTornPage, screenshot } from "../harness/torn.js";
import { THEMES } from "../harness/theme.js";
import { fact, openPanelSettings, PANEL } from "../harness/profile.js";

// Reputation (paid revives) as a fact in the profile's Nuke Family panel, and
// its setting in the panel's settings.

const FACT = fact("reputation");
const SETTING = ".nfh-reputation-setting";
const NOTE = `${SETTING} .nfh-setting-note`;

let browser;
before(async () => {
  browser = await launch();
});
after(async () => {
  await browser.close();
});

function openProfile({ theme = "dark", reviving, permissions = [], localStorage = {} } = {}) {
  return openTornPage(browser, {
    page: "profiles",
    theme,
    localStorage,
    api: {
      "GET /user/get-own-roles": { role: "member", in_reviving_faction: reviving },
      "GET /user/get-own-permissions": { permissions },
    },
  });
}

describe("reputation in the profile panel", () => {
  for (const theme of THEMES) {
    it(`is locked on for a member who can check recruiting scores (${theme})`, async () => {
      const { page, errors, close } = await openProfile({
        theme,
        reviving: false,
        permissions: ["recruiting.predict"],
        localStorage: { nfhShowReputation: "false" },
      });
      try {
        await page.waitForSelector(FACT);
        assert.match(await page.locator(FACT).innerText(), /Reputation[\s\S]*7 paid revives/);
        await openPanelSettings(page);
        const box = page.locator(`${SETTING} input`);
        assert.equal(await box.isChecked(), true);
        assert.equal(await box.isDisabled(), true);
        assert.match(await page.locator(SETTING).getAttribute("title"), /recruiting scores/);
        assert.equal(await page.locator(NOTE).isVisible(), true);
        assert.deepEqual(errors, []);
        await screenshot(page.locator(`${PANEL} .nfh-pp-settings-block`), `panel-settings-${theme}`);
      } finally {
        await close();
      }
    });
  }

  it("is off by default outside a reviving faction, and turning it on shows it", async () => {
    const { page, errors, close } = await openProfile({ reviving: false });
    try {
      await openPanelSettings(page);
      // The member's faction arrives in the background on the first load.
      await page.waitForFunction((sel) => !document.querySelector(sel).checked, `${SETTING} input`);
      await page.waitForSelector(FACT, { state: "detached" });
      const box = page.locator(`${SETTING} input`);
      assert.equal(await box.isDisabled(), false);
      assert.equal(await page.locator(NOTE).count(), 0);

      await box.check();
      await page.waitForSelector(FACT);
      assert.equal(await page.evaluate(() => localStorage.getItem("nfhShowReputation")), "true");

      await box.uncheck();
      await page.waitForSelector(FACT, { state: "detached" });
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });

  it("keeps a non-reviver's own choice to show it", async () => {
    const { page, close } = await openProfile({
      reviving: false,
      localStorage: {
        nfhShowReputation: "true",
        nfhUserRole: { role: "member", reviving: false, timestamp: Date.now() },
      },
    });
    try {
      await page.waitForSelector(FACT);
    } finally {
      await close();
    }
  });

  it("shows by default in a reviving faction and can be turned off", async () => {
    const { page, close } = await openProfile({ reviving: true });
    try {
      await page.waitForSelector(FACT);
      await openPanelSettings(page);
      const box = page.locator(`${SETTING} input`);
      assert.equal(await box.isChecked(), true);
      assert.equal(await box.isDisabled(), false);
      await box.uncheck();
      await page.waitForSelector(FACT, { state: "detached" });
    } finally {
      await close();
    }
  });
});
