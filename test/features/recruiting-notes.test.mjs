import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { launch, openTornPage, respond, screenshot } from "../harness/torn.js";
import { measureContrast, THEMES } from "../harness/theme.js";

// Recruiting attempts and staff notes in the profile's Nuke Family Reputation
// box, and where that box sits (under the Nuke Family Shitlist box, in the
// right-hand column). Names and factions are made up.

const PERMITTED = { "GET /user/get-own-permissions": { permissions: ["recruiting.predict"] } };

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

describe("recruiting attempts and staff notes on a profile", () => {
  it("sits under the shitlist box in the right-hand column, leaving the left to the active contract", async () => {
    const { page, errors, close } = await openTornPage(browser, { page: "profiles", api: { ...PERMITTED, "GET /recruiting/players/1234": { data: box() } } });
    try {
      await page.waitForSelector(".nfh-reputation .nfh-rn-head");
      await page.waitForSelector(".nfh-shitlist-profile");
      const placement = await page.evaluate(() => {
        const reputation = document.querySelector(".nfh-reputation");
        return {
          afterShitlist: reputation.previousElementSibling?.classList.contains("nfh-shitlist-profile"),
          rightColumn: !!reputation.closest(".profile-right-wrapper") || !reputation.closest(".profile-left-wrapper"),
        };
      });
      assert.deepEqual(placement, { afterShitlist: true, rightColumn: true });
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
        await page.waitForSelector(".nfh-rn-list li");
        const line = await page.locator(".nfh-rn-list li").first().innerText();
        assert.match(line, /20 Nov 2026 \(\d+(d|mo) ago\) · Recruiter One \(Nuclear Blast\) · score 63/);
        assert.match(await page.locator(".nfh-rn-note").first().innerText(), /Ask again in December[\s\S]*Recruiter One \(Nuclear Blast\) · 20 Nov 2026 · with the attempt of 20 Nov 2026/);
        assert.equal(await page.locator('[data-rn="delete-note"]').count(), 0, "only the author deletes a note");
        await screenshot(page.locator(".nfh-reputation"), `recruiting-notes-${theme}`);

        await page.click('[data-rn="mark"]');
        await page.fill('[data-rn-field="mark"]', "Offered a spot, will think about it");
        await page.click('[data-rn="save-attempt"]');
        await page.waitForSelector('[data-rn="remove-attempt"]');
        assert.equal(marked.note, "Offered a spot, will think about it");
        assert.equal(await page.locator(".nfh-rn-list li").count(), 2);
        assert.match(await page.locator(".nfh-rn-note").first().innerText(), /Offered a spot/);

        const { ratio } = await measureContrast(page, ".nfh-rn-muted");
        assert.ok(ratio >= 4.5, `muted text contrast ${ratio.toFixed(2)} < 4.5`);
        assert.deepEqual(errors, []);
      } finally {
        await close();
      }
    });
  }

  it("offers only notes on a family member", async () => {
    const api = { ...PERMITTED, "GET /recruiting/players/1234": { data: box({ family_member: true, can_mark: false }) } };
    const { page, close } = await openTornPage(browser, { page: "profiles", api });
    try {
      await page.waitForSelector('[data-rn="add-note"]');
      assert.equal(await page.locator('[data-rn="mark"]').count(), 0);
      assert.equal(await page.locator(".nfh-rn-head").count(), 1, "no attempts heading");
      assert.equal(await page.locator(".nfh-rn-head").innerText(), "Staff notes");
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

  it("isn't shown without the recruiting permission", async () => {
    const { page, apiCalls, close } = await openTornPage(browser, { page: "profiles", api: { "GET /user/get-own-roles": { role: "member", in_reviving_faction: true } } });
    try {
      await page.waitForSelector(".nfh-reputation");
      await page.waitForTimeout(800);
      assert.equal(await page.locator(".nfh-rn").count(), 0);
      assert.ok(!apiCalls.some((call) => call.path.startsWith("/recruiting/")));
    } finally {
      await close();
    }
  });
});
