import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { launch, openTornPage, screenshot } from "../harness/torn.js";
import { measureContrast, THEMES } from "../harness/theme.js";
import { block, fact, message, openPanelSettings, PANEL, putPlayerInFaction } from "../harness/profile.js";

// The profile's Nuke Family panel itself (src/features/profile-panel): where it
// goes, the family badge, the compact view, collapsing and its settings.

const FAMILY_ROLE = {
  "GET /user/get-own-roles": { role: "member", in_reviving_faction: true, family_factions: [{ id: 5678, name: "Test Faction" }] },
};

let browser;
before(async () => {
  browser = await launch();
});
after(async () => {
  await browser.close();
});

describe("profile panel", () => {
  for (const theme of THEMES) {
    it(`marks a family member by their faction (${theme})`, async () => {
      const { page, errors, close } = await openTornPage(browser, {
        page: "profiles",
        theme,
        api: { ...FAMILY_ROLE, "GET /shit-lists": { data: [] } },
        before: (p) => putPlayerInFaction(p, { days: 412 }),
      });
      try {
        await page.waitForSelector(message("family"));
        assert.match(await page.locator(message("family")).innerText(), /Nuke Family member[\s\S]*Test Faction · Doctor · 412 days in faction/);
        const { ratio } = await measureContrast(page, `${message("family")} .nfh-msg__text`);
        assert.ok(ratio >= 4.5, `family message contrast ${ratio.toFixed(2)} < 4.5`);
        assert.deepEqual(errors, []);
        await screenshot(page.locator(PANEL), `profile-panel-family-${theme}`);
      } finally {
        await close();
      }
    });
  }

  it("doesn't mark a player outside the family, or when the member turned it off", async () => {
    const other = await openTornPage(browser, { page: "profiles", api: FAMILY_ROLE, before: (p) => putPlayerInFaction(p, { id: 9999 }) });
    try {
      await other.page.waitForSelector(PANEL);
      await other.page.waitForTimeout(500);
      assert.equal(await other.page.locator(message("family")).count(), 0);
    } finally {
      await other.close();
    }
    const off = await openTornPage(browser, {
      page: "profiles",
      api: FAMILY_ROLE,
      localStorage: { nfhFamilyMark: "false" },
      before: (p) => putPlayerInFaction(p),
    });
    try {
      await off.page.waitForSelector(PANEL);
      await off.page.waitForTimeout(500);
      assert.equal(await off.page.locator(message("family")).count(), 0);
    } finally {
      await off.close();
    }
  });

  it("goes under Torn's user information by default, and above it when chosen", async () => {
    const { page, close } = await openTornPage(browser, { page: "profiles" });
    try {
      await page.waitForSelector(PANEL);
      const placed = () => page.evaluate((sel) => {
        const panel = document.querySelector(sel);
        const top = document.querySelector(".profile-wrapper");
        return panel.previousElementSibling === top ? "under" : panel.nextElementSibling === top ? "above" : "elsewhere";
      }, PANEL);
      assert.equal(await placed(), "under");
      await openPanelSettings(page);
      await page.selectOption('[data-pps="placement"]', "above");
      await page.waitForFunction(() => document.querySelector("#nfh-profile-panel").nextElementSibling === document.querySelector(".profile-wrapper"));
      assert.equal(await page.evaluate(() => localStorage.getItem("nfhPanelPlacement")), "above");
    } finally {
      await close();
    }
  });

  it("switches to a read-only compact view and back", async () => {
    const { page, errors, close } = await openTornPage(browser, { page: "profiles" });
    try {
      await page.waitForSelector(block("shitlist"));
      await page.click(`${PANEL} [data-pp="view"]`);
      await page.waitForSelector(`${PANEL}.nfh-panel--compact`);
      assert.equal(await page.locator(block("shitlist")).isVisible(), false);
      assert.equal(await page.locator(`${PANEL} .nfh-pp-compact button, ${PANEL} .nfh-pp-compact textarea`).count(), 0);
      assert.match(await page.locator(`${PANEL} .nfh-pp-compact`).innerText(), /Shitlisted\s*· Scammer[\s\S]*7\s*paid revives/);
      await screenshot(page.locator(PANEL), "profile-panel-compact-dark");
      assert.equal(await page.locator(`${PANEL} [data-pp="view"]`).innerText(), "Expand");
      await page.click(`${PANEL} [data-pp="view"]`);
      await page.waitForSelector(block("shitlist"), { state: "visible" });
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });

  it("opens compact unless flagged when the member chose that", async () => {
    const quiet = await openTornPage(browser, { page: "profiles", api: { "GET /shit-lists": { data: [] } }, localStorage: { nfhPanelView: "auto" } });
    try {
      await quiet.page.waitForSelector(`${PANEL}.nfh-panel--compact`);
    } finally {
      await quiet.close();
    }
    const flagged = await openTornPage(browser, { page: "profiles", localStorage: { nfhPanelView: "auto" } });
    try {
      await flagged.page.waitForSelector(block("shitlist"), { state: "visible" });
      assert.equal(await flagged.page.locator(`${PANEL}.nfh-panel--compact`).count(), 0);
    } finally {
      await flagged.close();
    }
  });

  it("remembers a collapsed section", async () => {
    const { page, close } = await openTornPage(browser, { page: "profiles" });
    try {
      await page.waitForSelector(block("shitlist"));
      await page.click(`${block("shitlist")} .nfh-block__head`);
      assert.equal(await page.locator(`${block("shitlist")} .nfh-block__head`).getAttribute("aria-expanded"), "false");
      assert.equal(await page.locator(`${block("shitlist")} .nfh-sl-entry`).first().isVisible(), false);
      assert.equal(await page.evaluate(() => localStorage.getItem("nfhPanelCollapsed")), '["shitlist"]');
    } finally {
      await close();
    }
    const again = await openTornPage(browser, { page: "profiles", localStorage: { nfhPanelCollapsed: '["shitlist"]' } });
    try {
      await again.page.waitForSelector(block("shitlist"));
      assert.equal(await again.page.locator(`${block("shitlist")} .nfh-block__head`).getAttribute("aria-expanded"), "false");
    } finally {
      await again.close();
    }
  });

  it("shows only faction bans with the Shitlist section switched off", async () => {
    const { page, close } = await openTornPage(browser, { page: "profiles", before: (p) => putPlayerInFaction(p) });
    try {
      await page.waitForFunction((sel) => document.querySelectorAll(`${sel} .nfh-sl-entry`).length === 3, block("shitlist"));
      await openPanelSettings(page);
      await page.locator('[data-pps="section:shitlist"]').uncheck();
      await page.waitForFunction((sel) => document.querySelectorAll(`${sel} .nfh-sl-entry`).length === 1, block("shitlist"));
      assert.match(await page.locator(block("shitlist")).innerText(), /Whole faction banned/);
    } finally {
      await close();
    }
  });

  it("lists the short facts in one row and nothing else when there is little to show", async () => {
    const { page, close } = await openTornPage(browser, { page: "profiles", api: { "GET /shit-lists": { data: [] } } });
    try {
      await page.waitForSelector(fact("reputation"));
      await page.waitForSelector(fact("contract"));
      assert.equal(await page.locator(`${PANEL} .nfh-pp-block`).count(), 0);
      await screenshot(page.locator(PANEL), "profile-panel-quiet-dark");
    } finally {
      await close();
    }
  });

  it("puts two blocks side by side rather than both in one column", async () => {
    const coverage = {
      coverage: [{ player_ids: [1234], contract: { rule_revive_chance_percentage: 50, rule_player_status: "HOSPITALIZED", rule_is_online: true, rule_is_away: true, rule_is_offline: false, is_premium: false, contract_start_date: "2026-10-04 08:00:08", contract_end_date: null } }],
    };
    const { page, close } = await openTornPage(browser, { page: "profiles", api: { "GET /contracts/active-coverage": coverage } });
    try {
      await page.waitForSelector(block("contract"));
      await page.waitForFunction((sel) => {
        const cols = document.querySelectorAll(`${sel} .nfh-pp-flow > .nfh-flow__col`);
        return cols.length === 2 && cols[0].childElementCount === 1 && cols[1].childElementCount === 1;
      }, PANEL);
      await screenshot(page.locator(PANEL), "profile-panel-two-blocks-dark");
    } finally {
      await close();
    }
  });

  it("fits the phone layout in one column", async () => {
    const { page, close } = await openTornPage(browser, {
      page: "profiles",
      api: { "GET /user/get-own-permissions": { permissions: ["recruiting.predict"] } },
    });
    try {
      await page.setViewportSize({ width: 400, height: 900 });
      await page.evaluate((sel) => {
        document.querySelector(sel).style.width = "386px";
      }, PANEL);
      await page.waitForSelector(block("notes"));
      await page.waitForFunction((sel) => {
        const cols = document.querySelectorAll(`${sel} .nfh-pp-flow > .nfh-flow__col`);
        return cols.length === 2 && cols[1].childElementCount === 0;
      }, PANEL);
      const order = await page.evaluate((sel) => [...document.querySelectorAll(`${sel} .nfh-pp-block`)].map((el) => el.dataset.section), PANEL);
      assert.deepEqual(order, ["shitlist", "score", "attempts", "notes"]);
      const overflow = await page.locator(PANEL).evaluate((el) => el.scrollWidth - el.clientWidth);
      assert.ok(overflow <= 0, `panel scrolls sideways by ${overflow}px`);
      await screenshot(page.locator(PANEL), "profile-panel-phone-dark");
    } finally {
      await close();
    }
  });
});
