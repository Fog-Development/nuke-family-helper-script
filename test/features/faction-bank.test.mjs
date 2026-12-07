import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { launch, openTornPage } from "../harness/torn.js";
import { THEMES } from "../harness/theme.js";

const ROOT = "#nfh-faction-bank";
const CHAIN_WATCH = "#nfh-chain-watch";

let browser;
before(async () => {
  browser = await launch();
});
after(async () => {
  await browser.close();
});

const etaSample = {
  available: true,
  sample_count: 12,
  median_seconds: 180,
  p25_seconds: 120,
  p75_seconds: 300,
  scope: "time_of_day",
  label: "Usually ~2m-5m around this hour",
  window_utc: "12:00-17:00 UTC",
};

const statusPayload = (over = {}) => ({
  available: true,
  reason: null,
  faction_id: 5678,
  faction_name: "Test Faction",
  active: null,
  eta: etaSample,
  ...over,
});

async function openFactionBank(options = {}) {
  const session = await openTornPage(browser, { page: "factions-faction", ...options });
  await session.page.waitForSelector(`${ROOT}:not([hidden]) .nfh-fb-bar`);
  return session;
}

describe("faction bank bar", () => {
  for (const theme of THEMES) {
    it(`renders compact bar below chain watch with ETA in ${theme} theme and at 375px`, async () => {
      const { page, errors, close } = await openFactionBank({ theme });
      try {
        await page.waitForSelector(CHAIN_WATCH);
        const order = await page.evaluate(() => {
          const cw = document.querySelector("#nfh-chain-watch");
          const fb = document.querySelector("#nfh-faction-bank");
          return cw && fb && cw.nextElementSibling === fb;
        });
        assert.equal(order, true, "faction bank bar should sit directly after chain watch");
        assert.match(await page.locator(`${ROOT} .nfh-fb-bar`).innerText(), /Usually ~2m-5m/);

        await page.setViewportSize({ width: 375, height: 800 });
        const fits = await page.evaluate(() => {
          const el = document.querySelector("#nfh-faction-bank");
          return el ? el.scrollWidth <= window.innerWidth + 1 : false;
        });
        assert.equal(fits, true, "bar should fit inside 375px viewport without horizontal overflow");
        assert.deepEqual(errors, []);
      } finally {
        await close();
      }
    });
  }

  it("opens pre-filled confirm drawer, submits request, shows pending, and clears on unclaimed cancel", async () => {
    let active = null;
    const { page, apiCalls, errors, close } = await openFactionBank({
      api: {
        "GET /bank-request/status": () => statusPayload({ active }),
        "POST /bank-request": ({ data }) => {
          const parsed = JSON.parse(data);
          active = {
            id: 42,
            amount: parsed.amount,
            online_needed: parsed.online_needed,
            status: "pending",
            claimed_by: null,
          };
          return { request: active, active, eta: etaSample };
        },
        "POST /bank-request/42/cancel": () => {
          active = null;
          return { request: { id: 42, status: "cancelled" }, was_claimed: false, claimed_by: null };
        },
      },
    });
    try {
      await page.click(`${ROOT} [data-action="open-confirm"]`);
      await page.waitForSelector(`${ROOT} .nfh-fb-confirm:not([hidden])`);

      assert.equal(await page.inputValue(`${ROOT} [data-role="amount"]`), "all");
      assert.equal(await page.isChecked(`${ROOT} [data-role="offline-ok"]`), true);
      assert.match(await page.locator(`${ROOT} .nfh-fb-eta`).innerText(), /Usually ~2m-5m/);

      await page.click(`${ROOT} [data-action="submit"]`);
      await page.waitForSelector(`${ROOT} .nfh-fb-status.is-pending`);
      assert.match(await page.locator(`${ROOT} .nfh-fb-bar`).innerText(), /Request open/);

      const submitted = apiCalls.find((c) => c.method === "POST" && c.path === "/bank-request");
      assert.deepEqual(JSON.parse(submitted.data), { amount: "all", online_needed: false });

      await page.click(`${ROOT} [data-action="cancel-request"]`);
      await page.waitForSelector(`${ROOT} .nfh-fb-notice.is-info`);
      assert.match(await page.locator(`${ROOT} .nfh-fb-notice`).innerText(), /Bank request cancelled\./);
      assert.equal(await page.locator(`${ROOT} .nfh-fb-status`).count(), 0);
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });

  it("shows claimed banker, warns when cancelling an already-claimed request, and hides when fulfilled", async () => {
    let active = {
      id: 77,
      amount: "100m",
      online_needed: true,
      status: "claimed",
      claimed_by: "BankerBob",
    };

    const { page, errors, close } = await openFactionBank({
      api: {
        "GET /bank-request/status": () => statusPayload({ active }),
        "POST /bank-request/77/cancel": () => {
          active = null;
          return {
            request: { id: 77, status: "cancelled" },
            was_claimed: true,
            claimed_by: "BankerBob",
          };
        },
      },
    });
    try {
      await page.waitForSelector(`${ROOT} .nfh-fb-status.is-claimed`);
      assert.match(await page.locator(`${ROOT} .nfh-fb-bar`).innerText(), /Claimed by BankerBob/);

      await page.click(`${ROOT} [data-action="cancel-request"]`);
      await page.waitForSelector(`${ROOT} .nfh-fb-notice.is-warn`);
      const warnText = await page.locator(`${ROOT} .nfh-fb-notice`).innerText();
      assert.match(warnText, /BankerBob/);
      assert.match(warnText, /may still send it/i);
      assert.equal(await page.locator(`${ROOT} .nfh-fb-status`).count(), 0);
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }

    // Fulfilled externally: visibility refresh receives active: null and hides open status
    let secondActive = { id: 88, amount: "all", online_needed: false, status: "pending", claimed_by: null };
    const second = await openFactionBank({
      api: {
        "GET /bank-request/status": () => statusPayload({ active: secondActive }),
      },
    });
    try {
      await second.page.waitForSelector(`${ROOT} .nfh-fb-status.is-pending`);
      secondActive = null;
      await second.page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
      await second.page.waitForFunction(() => !document.querySelector("#nfh-faction-bank .nfh-fb-status"));
      assert.match(await second.page.locator(`${ROOT} [data-action="open-confirm"]`).innerText(), /Request bank/);
      assert.deepEqual(second.errors, []);
    } finally {
      await second.close();
    }
  });

  it("respects FHQ capability gating for faction.bank", async () => {
    const TOKEN = `12|${"x".repeat(45)}`;
    const withoutFeature = await openTornPage(browser, {
      page: "factions-faction",
      edition: "fhq",
      gmValues: { apiToken: TOKEN },
      api: {
        "GET /capabilities": { family: { name: "Allies", status: "active", status_label: "Active" }, features: [] },
      },
    });
    try {
      await withoutFeature.page.waitForTimeout(1500);
      assert.equal(await withoutFeature.page.locator(ROOT).count(), 0);
      assert.equal(withoutFeature.apiCalls.filter((c) => c.path === "/bank-request/status").length, 0);
    } finally {
      await withoutFeature.close();
    }

    const withFeature = await openFactionBank({
      edition: "fhq",
      gmValues: { apiToken: TOKEN },
      api: {
        "GET /capabilities": {
          family: { name: "Allies", status: "active", status_label: "Active" },
          features: ["faction.bank"],
        },
      },
    });
    try {
      assert.equal(await withFeature.page.locator(`${ROOT}:not([hidden])`).count(), 1);
    } finally {
      await withFeature.close();
    }
  });
});
