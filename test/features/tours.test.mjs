import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { launch, openTornPage, respond, screenshot } from "../harness/torn.js";
import { measureContrast, THEMES } from "../harness/theme.js";

// Feature tours and what's new (features/tours/), all from the site's
// /script/tours. Nothing of a tour is in the script.

const CONTROLS = "/factions.php?step=your#/tab=controls";

const step = (id, extra = {}) => ({
  id,
  title: `Step ${id}`,
  body_html: `<p>About step <strong>${id}</strong>.</p><script>window.__bad = 1</script>`,
  page: null,
  anchor: { type: "none", value: null },
  placement: "auto",
  platform: "both",
  media: null,
  action: null,
  ...extra,
});

const tour = (id, extra = {}) => ({
  id,
  key: `tour-${id}`,
  title: `Tour ${id}`,
  summary: `What tour ${id} shows`,
  core: false,
  draft: false,
  section: null,
  revision: 1,
  change_note_html: null,
  mode: "new",
  state: null,
  steps: [step(1)],
  ...extra,
});

const toursAnswer = (tours, preview = false) => ({ revision: 1900000000, preview, tours });
const stateAnswer = (details) => {
  const body = JSON.parse(details.data);
  const snoozedUntil = body.status === "snoozed" ? Math.floor(Date.now() / 1000) + body.snooze_hours * 3600 : null;
  return { state: { status: body.status, revision_seen: 1, step: body.step ?? 0, snoozed_until: snoozedUntil } };
};
const posts = (apiCalls, id) =>
  apiCalls.filter((call) => call.method === "POST" && call.path === `/script/tours/${id}/state`).map((call) => JSON.parse(call.data));

let browser;
before(async () => {
  browser = await launch();
});
after(async () => {
  await browser.close();
});

describe("feature tours", () => {
  for (const theme of THEMES) {
    it(`opens the welcome tour by itself and walks through it (${theme})`, async () => {
      const welcome = tour(3, {
        core: true,
        steps: [
          step(1, { anchor: { type: "tour_id", value: "check-updates" }, page: CONTROLS }),
          step(2, { anchor: { type: "selector", value: ".nfh-script-panel" }, action: { type: "open_settings", label: "Open it", value: null } }),
        ],
      });
      const { page, apiCalls, errors, close } = await openTornPage(browser, {
        page: "factions-controls",
        theme,
        api: { "GET /script/tours": toursAnswer([tour(1), welcome]), "POST /script/tours/3/state": stateAnswer },
      });
      try {
        const card = page.locator("#nfh-tour .nfh-tour");
        await card.waitFor();
        assert.match(await card.textContent(), /Tour 3.*1 of 2.*Step 1.*About step 1/s);
        assert.equal(await page.evaluate(() => window.__bad), undefined, "step HTML is cleaned");
        assert.equal(await page.locator("#nfh-tour script").count(), 0);
        assert.ok(await page.locator("#nfh-tour-ring").isVisible(), "the element is ringed");
        assert.ok(await page.locator("#nfh-tour [data-nfh-tour-act='later']").isVisible(), "an auto-started tour can be put off");
        const { ratio } = await measureContrast(page, "#nfh-tour .nfh-tour__text p");
        assert.ok(ratio >= 4.5, `step text contrast ${ratio}`);
        await screenshot(page, `tours-card-${theme}`);

        await page.click("#nfh-tour [data-nfh-tour-act='next']");
        await page.waitForFunction(() => /2 of 2/.test(document.querySelector("#nfh-tour")?.textContent || ""));
        assert.ok(await page.locator("#nfh-tour [data-nfh-tour-act='action']").isVisible());
        await page.click("#nfh-tour [data-nfh-tour-act='done']");
        await page.waitForSelector("#nfh-tour", { state: "detached" });
        await page.waitForFunction(() => !localStorage.getItem("nfhTourRun"));

        await page.waitForTimeout(200);
        assert.deepEqual(posts(apiCalls, 3), [
          { status: "seen", step: 0 },
          { status: "seen", step: 1 },
          { status: "completed", step: 1 },
        ]);
        // The other tour is new too: it waits behind the sidebar row.
        assert.match(await page.locator("#nfh-tours-chip").textContent(), /1 new/);
        assert.deepEqual(errors, []);
      } finally {
        await close();
      }
    });
  }

  it("puts off the welcome tour with Not now", async () => {
    const { page, apiCalls, close } = await openTornPage(browser, {
      page: "factions-controls",
      api: { "GET /script/tours": toursAnswer([tour(3, { core: true })]), "POST /script/tours/3/state": stateAnswer },
    });
    try {
      await page.click("#nfh-tour [data-nfh-tour-act='later']");
      await page.waitForSelector("#nfh-tour", { state: "detached" });
      await page.waitForTimeout(200);
      assert.deepEqual(posts(apiCalls, 3).at(-1), { status: "snoozed", step: 0, snooze_hours: 24 });
    } finally {
      await close();
    }
  });

  for (const theme of THEMES) {
    it(`counts what's new in the sidebar and lists it (${theme})`, async () => {
      const changed = tour(2, { mode: "changed", change_note_html: "<p>Now with <strong>filters</strong>.</p>" });
      const { page, apiCalls, errors, close } = await openTornPage(browser, {
        page: "profiles",
        theme,
        api: {
          "GET /script/tours": toursAnswer([tour(1), changed, tour(4, { mode: "seen" })]),
          "POST /script/tours/1/state": stateAnswer,
        },
      });
      try {
        const chip = page.locator("#nfh-tours-chip");
        await chip.waitFor();
        assert.match(await chip.textContent(), /2 new/);
        assert.ok(await page.$eval("#nfh-tours-chip", (el) => /accountLinksWrap/.test(el.previousElementSibling?.className || "")), "under the sidebar's icons");
        await screenshot(page.locator("#nfh-tours-chip"), `tours-chip-${theme}`);

        await chip.locator("button").click();
        const dialog = page.locator("#nfh-tours-list .nfh-tours-dialog");
        await dialog.waitFor();
        const text = await dialog.textContent();
        assert.match(text, /New for you.*Tour 1.*Tour 2.*Changed.*filters.*Tours.*Tour 4.*Replay/s);
        assert.equal(await page.locator("[data-nfh-tour-pref='drafts']").count(), 0, "drafts only for previewers");
        await screenshot(dialog, `tours-list-${theme}`);

        await page.click("#nfh-tours-list [data-nfh-tour-act='snooze'][data-tour='1']");
        await page.waitForFunction(() => /1 new/.test(document.querySelector("#nfh-tours-chip")?.textContent || ""));
        assert.deepEqual(posts(apiCalls, 1), [{ status: "snoozed", step: 0, snooze_hours: 72 }]);
        assert.deepEqual(errors, []);
      } finally {
        await close();
      }
    });
  }

  it("shows nothing on the page once tours are switched off, and still lists them", async () => {
    const { page, close } = await openTornPage(browser, {
      page: "factions-controls",
      localStorage: { nfhTours: { on: false } },
      api: { "GET /script/tours": toursAnswer([tour(1), tour(3, { core: true })]) },
    });
    try {
      await page.waitForSelector(".nfh-script-panel");
      await page.waitForTimeout(800);
      assert.equal(await page.locator("#nfh-tours-chip").count(), 0);
      assert.equal(await page.locator("#nfh-tour").count(), 0);
      await page.click(".nfh-script-panel [data-nfh-tour='script-panel-tours']");
      await page.waitForSelector("#nfh-tours-list .nfh-tours-dialog");
      assert.equal(await page.isChecked("[data-nfh-tour-pref='on']"), false);
      await page.check("[data-nfh-tour-pref='on']");
      await page.waitForSelector("#nfh-tours-chip");
    } finally {
      await close();
    }
  });

  it("offers to go back to a tour's step on another page, or stop it", async () => {
    const elsewhere = tour(5, { steps: [step(1, { page: "/hospitalview.php" })] });
    const { page, apiCalls, close } = await openTornPage(browser, {
      page: "profiles",
      localStorage: { nfhTourRun: { tour: elsewhere, index: 0, auto: false } },
      api: { "POST /script/tours/5/state": stateAnswer },
    });
    try {
      const bar = page.locator("#nfh-tour .nfh-tour-away");
      await bar.waitFor();
      assert.match(await bar.textContent(), /Tour 5.*step 1 of 1 is on another page/);
      await screenshot(bar, "tours-away");
      await page.click("#nfh-tour [data-nfh-tour-act='close']");
      await page.waitForSelector("#nfh-tour", { state: "detached" });
      await page.waitForTimeout(200);
      assert.deepEqual(posts(apiCalls, 5), [{ status: "dismissed", step: 0 }]);
    } finally {
      await close();
    }
  });

  it("starts a draft from a Preview on Torn link", async () => {
    const draft = tour(9, { draft: true, steps: [step(1), step(2, { platform: "pda" })] });
    const { page, apiCalls, close } = await openTornPage(browser, {
      page: "factions-controls",
      url: "https://www.torn.com/factions.php?step=your#/tab=controls&nfh-tour=9",
      api: { "GET /script/tours/9": { tour: draft }, "POST /script/tours/9/state": stateAnswer },
    });
    try {
      const card = page.locator("#nfh-tour .nfh-tour");
      await card.waitFor();
      assert.match(await card.textContent(), /Tour 9.*Draft.*1 of 1/s, "the TornPDA-only step is left out in a browser");
      assert.equal(await page.evaluate(() => window.location.hash), "#/tab=controls");
      assert.ok(apiCalls.some((call) => call.path === "/script/tours/9"));
    } finally {
      await close();
    }
  });

  it("is a sheet along the bottom at phone width", async () => {
    const { page, close } = await openTornPage(browser, {
      page: "controls-applications-mobile",
      api: { "GET /script/tours": toursAnswer([tour(3, { core: true })]) , "POST /script/tours/3/state": stateAnswer },
    });
    try {
      await page.waitForSelector("#nfh-tour .nfh-tour");
      assert.match(await page.getAttribute("#nfh-tour", "class"), /nfh-tour-host--sheet/);
      const box = await page.locator("#nfh-tour").boundingBox();
      const width = await page.evaluate(() => window.innerWidth);
      assert.ok(box.x <= 8 && box.x + box.width >= width - 8, "full width");
      await screenshot(page, "tours-sheet-mobile");
    } finally {
      await close();
    }
  });
});

describe("picking elements for the tour editor", () => {
  const TOKEN = "Pk".repeat(20);
  const pickRoutes = (mode, extra = {}) => {
    let count = 0;
    return {
      [`GET /script/tours/picks/${TOKEN}`]: { pick: { mode, title: "Chain watch", label: mode === "step" ? "Step 1" : null, count: 0, done: false } },
      [`POST /script/tours/picks/${TOKEN}`]: () => {
        count += 1;
        return { pick: { mode, title: "Chain watch", label: null, count, done: mode === "step" } };
      },
      [`POST /script/tours/picks/${TOKEN}/done`]: { pick: { mode, title: "Chain watch", label: null, count, done: true } },
      ...extra,
    };
  };
  const pickPosts = (apiCalls) =>
    apiCalls.filter((call) => call.method === "POST" && call.path === `/script/tours/picks/${TOKEN}`).map((call) => JSON.parse(call.data));

  for (const theme of THEMES) {
    it(`sends the script element clicked, without Torn's page seeing the click (${theme})`, async () => {
      const { page, apiCalls, errors, close } = await openTornPage(browser, {
        page: "factions-controls",
        theme,
        url: `https://www.torn.com/factions.php?step=your#/tab=controls&nfh-pick=${TOKEN}`,
        api: pickRoutes("step", { "GET /script/tours": toursAnswer([tour(3, { core: true })]) }),
      });
      try {
        const bar = page.locator("#nfh-tour-picker");
        await bar.waitFor();
        assert.match(await bar.textContent(), /Picking the element for Chain watch · Step 1/);
        assert.equal(await page.evaluate(() => window.location.hash), "#/tab=controls");
        await page.waitForTimeout(600);
        assert.equal(await page.locator("#nfh-tour .nfh-tour").count(), 0, "no tours while picking");

        await page.hover("#nfh-check-updates-btn");
        await page.waitForSelector("#nfh-tour-pick-ring");
        assert.match(await bar.locator(".nfh-tour-picker__hover").textContent(), /Script element: check-updates/);
        await screenshot(page, `tours-picker-${theme}`);

        await page.click("#nfh-check-updates-btn");
        await page.waitForFunction(() => /Sent to the tour editor/.test(document.querySelector("#nfh-tour-picker")?.textContent || ""));
        assert.deepEqual(pickPosts(apiCalls), [
          { page: "/factions.php?step=your#/tab=controls", anchor_type: "tour_id", anchor: "check-updates", text: "Check for updates" },
        ]);
        assert.equal(await page.textContent("#nfh-check-updates-btn"), "Check for updates", "the button's own click never ran");
        assert.equal(await page.evaluate(() => sessionStorage.getItem("nfhTourPick")), null);
        assert.deepEqual(errors, []);
      } finally {
        await close();
      }
    });
  }

  it("records several of Torn's own elements as selectors, then stops", async () => {
    const { page, apiCalls, close } = await openTornPage(browser, {
      page: "profiles",
      url: `https://www.torn.com/profiles.php?XID=1#nfh-pick=${TOKEN}`,
      api: pickRoutes("record"),
    });
    try {
      await page.waitForSelector("#nfh-tour-picker");
      await page.click("#nav-faction a");
      await page.waitForFunction(() => /Step 1 sent/.test(document.querySelector("#nfh-tour-picker")?.textContent || ""));
      const [first] = pickPosts(apiCalls);
      assert.equal(first.page, "/profiles.php");
      assert.equal(first.anchor_type, "selector");
      assert.equal(await page.evaluate((selector) => document.querySelectorAll(selector).length, first.anchor), 1, `${first.anchor} finds one element`);
      assert.ok(await page.evaluate((selector) => document.querySelector(selector) === document.querySelector("#nav-faction a"), first.anchor));
      assert.ok(await page.evaluate(() => JSON.parse(sessionStorage.getItem("nfhTourPick")).count === 1), "a recording carries on in this tab");

      // Paused, clicks reach the page again.
      await page.click("#nfh-tour-picker [data-nfh-pick='pause']");
      await page.mouse.click(600, 600);
      await page.waitForTimeout(200);
      assert.equal(pickPosts(apiCalls).length, 1);

      await page.click("#nfh-tour-picker [data-nfh-pick='done']");
      await page.waitForFunction(() => /Sent 1 step to the tour editor/.test(document.querySelector("#nfh-tour-picker")?.textContent || ""));
      assert.ok(apiCalls.some((call) => call.path === `/script/tours/picks/${TOKEN}/done`));
    } finally {
      await close();
    }
  });

  it("says so when the pick has run out", async () => {
    const { page, close } = await openTornPage(browser, {
      page: "profiles",
      url: `https://www.torn.com/profiles.php?XID=1#nfh-pick=${TOKEN}`,
      api: { [`GET /script/tours/picks/${TOKEN}`]: respond(404, { message: "gone" }) },
    });
    try {
      await page.waitForSelector("#nfh-tour-picker");
      assert.match(await page.textContent("#nfh-tour-picker"), /This pick has run out/);
    } finally {
      await close();
    }
  });
});

describe("feature tours: telling the editor about missing elements", () => {
  it("reports a step whose element isn't on the page, once", async () => {
    const lost = tour(5, { core: true, steps: [step(9, { anchor: { type: "selector", value: "#nfh-not-here" }, page: CONTROLS }), step(10)] });
    const { page, apiCalls, close } = await openTornPage(browser, {
      page: "factions-controls",
      api: {
        "GET /script/tours": toursAnswer([lost]),
        "POST /script/tours/5/state": stateAnswer,
        "POST /script/tours/5/steps/9/missing": { times: 1 },
      },
    });
    try {
      await page.locator("#nfh-tour .nfh-tour").waitFor();
      const reports = () => apiCalls.filter((call) => call.method === "POST" && call.path === "/script/tours/5/steps/9/missing");
      for (let i = 0; i < 40 && reports().length === 0; i++) await page.waitForTimeout(100);
      assert.equal(reports().length, 1);
      assert.deepEqual(JSON.parse(reports()[0].data), { page: "/factions.php?step=your#/tab=controls" });
    } finally {
      await close();
    }
  });
});
