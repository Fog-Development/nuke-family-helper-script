import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { launch, openTornPage, respond, screenshot } from "../harness/torn.js";
import { measureContrast, THEMES } from "../harness/theme.js";
import { block, PANEL } from "../harness/profile.js";

// The recruiting blocks in the profile's Nuke Family panel: score, attempts
// and staff notes. Names and factions are made up.

const PERMITTED = { "GET /user/get-own-permissions": { permissions: ["recruiting.predict"] } };
const ROWS = `${block("attempts")} .nfh-rn-attempt:not(.nfh-rn-attempt--head)`;

let browser;
before(async () => {
  browser = await launch();
});
after(async () => {
  await browser.close();
});

function box(overrides = {}) {
  return { player_id: 1234, family_member: false, can_mark: true, attempts: [], notes: [], note_max: 2000, ...overrides };
}

const ATTEMPT = { id: 5, at: "2026-11-20T10:00:00Z", recruiter: { id: 77, name: "Recruiter One" }, faction: { id: 9, name: "Nuclear Blast" }, composite: 63.2, can_remove: false };
const NOTE = {
  id: 8,
  body: "Wants a faction with more chains.\nAsk again in December.",
  attempt_id: 5,
  author: { id: 77, name: "Recruiter One", faction: "Nuclear Blast" },
  at: "2026-11-20T10:00:00Z",
  edited: null,
  can_delete: false,
};

const ACTIVITY = { data: { since: "2026-10-30", as_of: 1900000000, days: 30.5, time_played_minutes_daily: 143, xanax_total: 1500, xanax_daily: 1.97 } };
const ACTIVITY_ROWS = `${block("score")} .nfh-rs-activity .nfh-row`;

const SCORE = {
  composite: 72,
  activity: 81,
  kick_safety: 64,
  retention: 70,
  combat: 28,
  feature_set: "full",
  explanation: { activity: { up: [{ label: "Daily Xanax", value: 1.2 }], down: [] } },
};

describe("recruiting blocks in the profile panel", () => {
  it("shows the score, attempts and notes blocks in that order", async () => {
    const { page, errors, close } = await openTornPage(browser, { page: "profiles", api: { ...PERMITTED, "GET /recruiting/players/1234": { data: box() } } });
    try {
      await page.waitForSelector(`${block("notes")} [data-rn="add-note"]`);
      const order = await page.evaluate((panel) => [...document.querySelectorAll(`${panel} .nfh-pp-block`)].map((el) => el.dataset.section), PANEL);
      assert.deepEqual(order.filter((key) => ["score", "attempts", "notes"].includes(key)), ["score", "attempts", "notes"]);
      assert.match(await page.locator(`${block("attempts")} .nfh-block__head`).innerText(), /none yet/);
      assert.deepEqual(errors, []);
    } finally {
      await close();
    }
  });

  for (const theme of THEMES) {
    it(`lists attempts with the recruiter's faction and date, and marks a new one with a note (${theme})`, async () => {
      let marked = null;
      const api = {
        ...PERMITTED,
        "GET /recruiting/players/1234": { data: box({ attempts: [ATTEMPT], notes: [NOTE] }) },
        "POST /recruiting/players/1234/attempts": (details) => {
          marked = JSON.parse(details.data);
          return respond(201, {
            data: box({
              attempts: [{ ...ATTEMPT, id: 6, at: new Date().toISOString(), recruiter: { id: 1, name: "Me" }, can_remove: true }, ATTEMPT],
              notes: [{ ...NOTE, id: 9, body: marked.note, attempt_id: 6, author: { id: 1, name: "Me", faction: "Home" }, can_delete: true }, NOTE],
            }),
          });
        },
      };
      const { page, errors, close } = await openTornPage(browser, { page: "profiles", theme, api });
      try {
        await page.waitForSelector(ROWS);
        assert.match(await page.locator(ROWS).first().innerText(), /20 Nov 2026\s+Recruiter One\s+Nuclear Blast\s+63/);
        assert.match(await page.locator(".nfh-rn-note").first().innerText(), /Ask again in December[\s\S]*Recruiter One \(Nuclear Blast\) · 20 Nov 2026 · with the attempt of 20 Nov 2026/);
        assert.equal(await page.locator('[data-rn="confirm-note"]').count(), 0, "only the author deletes a note");
        await screenshot(page.locator(PANEL), `recruiting-notes-${theme}`);

        await page.click('[data-rn="mark"]');
        await page.fill('[data-rn-field="attempt"]', "Offered a spot, will think about it");
        await page.click('[data-rn="save-attempt"]');
        await page.waitForSelector('[data-rn="confirm-attempt"]');
        assert.equal(marked.note, "Offered a spot, will think about it");
        assert.equal(await page.locator(ROWS).count(), 2);
        assert.match(await page.locator(".nfh-rn-note").first().innerText(), /Offered a spot/);

        const { ratio } = await measureContrast(page, ".nfh-rn-meta");
        assert.ok(ratio >= 4.5, `note meta contrast ${ratio.toFixed(2)} < 4.5`);
        assert.deepEqual(errors, []);
      } finally {
        await close();
      }
    });

    it(`checks the score and shows it as bars (${theme})`, async () => {
      const api = { ...PERMITTED, "GET /recruiting/players/1234": { data: box() }, "GET /candidate-score/1234": SCORE, "GET /candidate-score/1234/activity": ACTIVITY };
      const { page, apiCalls, errors, close } = await openTornPage(browser, { page: "profiles", theme, api });
      try {
        await page.click(`${block("score")} [data-rn="score"]`);
        await page.waitForSelector(`${block("score")} .nfh-meter`);
        // The last 30 days come with the check, asked for after the score.
        await page.waitForSelector(ACTIVITY_ROWS);
        assert.deepEqual(
          (await page.locator(ACTIVITY_ROWS).allInnerTexts()).map((text) => text.replace(/\s+/g, " ").trim()),
          ["Time played 143 min / day (2h 23m)", "Xanax 1.97 / day · 1,500 total"],
        );
        const paths = apiCalls.map((call) => call.path).filter((path) => path.startsWith("/candidate-score/"));
        assert.deepEqual(paths, ["/candidate-score/1234", "/candidate-score/1234/activity"]);
        const { ratio } = await measureContrast(page, `${ACTIVITY_ROWS} .nfh-row__value`);
        assert.ok(ratio >= 4.5, `activity contrast ${ratio.toFixed(2)} in ${theme}`);
        assert.equal(await page.locator(`${block("score")} .nfh-meter`).count(), 4);
        assert.match(await page.locator(`${block("score")} .nfh-rs-total`).innerText(), /72/);
        assert.equal(await page.locator(`${block("score")} .nfh-meter__fill--low`).count(), 1);
        await screenshot(page.locator(block("score")), `recruiting-score-${theme}`);
        const kept = await page.evaluate(() => JSON.parse(localStorage.getItem("nfh_rs_scores"))["1234"]?.r?.composite);
        assert.equal(kept, 72, "the check is kept with the lists' scores");
        assert.deepEqual(errors, []);
      } finally {
        await close();
      }
    });

    it(`shows a score the script kept without asking again (${theme})`, async () => {
      const api = { ...PERMITTED, "GET /recruiting/players/1234": { data: box() }, "GET /candidate-score/1234/activity": ACTIVITY };
      const { page, apiCalls, close } = await openTornPage(browser, {
        page: "profiles",
        theme,
        api,
        localStorage: { nfh_rs_scores: { 1234: { t: Date.now() - 60000, r: { ...SCORE, state: "scored", player_id: 1234 } } } },
      });
      try {
        await page.waitForSelector(`${block("score")} .nfh-meter`);
        assert.equal(await page.locator(`${block("score")} [data-rn="score"]`).count(), 0);
        assert.ok(!apiCalls.some((call) => call.path.startsWith("/candidate-score/")));
        // The last 30 days cost a Torn read, so a kept score only offers them.
        await page.click(`${block("score")} [data-rs-activity="load"]`);
        await page.waitForSelector(ACTIVITY_ROWS);
        assert.deepEqual(apiCalls.filter((call) => call.path.startsWith("/candidate-score/")).map((call) => call.path), ["/candidate-score/1234/activity"]);
        const kept = await page.evaluate(() => JSON.parse(localStorage.getItem("nfh_rs_activity"))["1234"]?.r?.xanax_total);
        assert.equal(kept, 1500, "kept 12 hours, like the score");
      } finally {
        await close();
      }
    });
  }

  it("asks before taking back an attempt", async () => {
    let removed = false;
    const api = {
      ...PERMITTED,
      "GET /recruiting/players/1234": { data: box({ attempts: [{ ...ATTEMPT, can_remove: true }] }) },
      "POST /recruiting/attempts/5/delete": () => {
        removed = true;
        return { data: box() };
      },
    };
    const { page, close } = await openTornPage(browser, { page: "profiles", api });
    try {
      await page.click('[data-rn="confirm-attempt"]');
      await page.click('[data-rn="remove-attempt"]');
      await page.waitForSelector(ROWS, { state: "detached" });
      assert.equal(removed, true);
    } finally {
      await close();
    }
  });

  it("offers only notes on a family member", async () => {
    const api = { ...PERMITTED, "GET /recruiting/players/1234": { data: box({ family_member: true, can_mark: false }) } };
    const { page, close } = await openTornPage(browser, { page: "profiles", api });
    try {
      await page.waitForSelector('[data-rn="add-note"]');
      await page.waitForSelector(block("attempts"), { state: "detached" });
      assert.equal(await page.locator('[data-rn="mark"]').count(), 0);
      assert.match(await page.locator(block("notes")).innerText(), /Family: notes only/);
    } finally {
      await close();
    }
  });

  it("lets staff edit someone else's note", async () => {
    let edited = null;
    const api = {
      ...PERMITTED,
      "GET /recruiting/players/1234": { data: box({ notes: [NOTE] }) },
      "POST /recruiting/notes/8": (details) => {
        edited = JSON.parse(details.data);
        return { data: box({ notes: [{ ...NOTE, body: edited.body, edited: { name: "Me", at: "2026-11-27T10:00:00Z" } }] }) };
      },
    };
    const { page, close } = await openTornPage(browser, { page: "profiles", api });
    try {
      await page.click('[data-rn="edit"]');
      assert.equal(await page.inputValue('[data-rn-field="edit"]'), NOTE.body);
      await page.fill('[data-rn-field="edit"]', "Joined another faction.");
      await page.click('[data-rn="save-edit"]');
      await page.waitForFunction(() => /edited by Me, 27 Nov 2026/.test(document.querySelector(".nfh-rn-note")?.innerText || ""));
      assert.deepEqual(edited, { body: "Joined another faction." });
    } finally {
      await close();
    }
  });

  it("says why a save was turned down", async () => {
    const api = {
      ...PERMITTED,
      "GET /recruiting/players/1234": { data: box() },
      "POST /recruiting/players/1234/notes": respond(422, { message: "Write something first.", code: "empty" }),
    };
    const { page, close } = await openTornPage(browser, { page: "profiles", api });
    try {
      await page.click('[data-rn="add-note"]');
      await page.click('[data-rn="save-note"]');
      await page.waitForSelector(".nfh-rn-error");
      assert.equal(await page.locator(".nfh-rn-error").innerText(), "Write something first.");
    } finally {
      await close();
    }
  });

  it("can be switched off in the panel's settings", async () => {
    const { page, close } = await openTornPage(browser, {
      page: "profiles",
      localStorage: { nfhPanelSectionsOff: '["recruiting"]' },
      api: { ...PERMITTED, "GET /recruiting/players/1234": { data: box() } },
    });
    try {
      await page.waitForSelector(PANEL);
      await page.waitForTimeout(800);
      assert.equal(await page.locator(".nfh-rn").count(), 0);
    } finally {
      await close();
    }
  });

  it("isn't shown without the recruiting permission", async () => {
    const { page, apiCalls, close } = await openTornPage(browser, { page: "profiles", api: { "GET /user/get-own-roles": { role: "member", in_reviving_faction: true } } });
    try {
      await page.waitForSelector(PANEL);
      await page.waitForTimeout(800);
      assert.equal(await page.locator(".nfh-rn").count(), 0);
      assert.ok(!apiCalls.some((call) => call.path.startsWith("/recruiting/")));
    } finally {
      await close();
    }
  });
});
