import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { launch, loadPageFixture, openTornPage, respond, screenshot } from "../harness/torn.js";
import { THEMES } from "../harness/theme.js";

// FHQ Assistant, the public edition, on Torn's pages: what the member's plan
// includes is on, nothing else, and it keeps to its own name, site and storage.

const ALL = ["oc.fines", "oc.assistant", "faction.monitor"];
const family = (status = "active", status_label = "Active") => ({ name: "The Customers", status, status_label });
const plan = (features, of = family()) => ({ "GET /capabilities": { family: of, features } });
const asked = (apiCalls, path) => apiCalls.filter((call) => call.path.split("?")[0] === path);
const TOKEN = `12|${"x".repeat(45)}`;

let browser;
before(async () => {
  browser = await launch();
});
after(async () => {
  await browser.close();
});

const open = (page, options = {}) => openTornPage(browser, { page, edition: "fhq", gmValues: { apiToken: TOKEN }, ...options });

function memberIds() {
  const html = loadPageFixture("controls-members", 0);
  const ids = [...html.slice(html.indexOf('id="option-members-root"')).matchAll(/class="honorWrap[^"]*"[^>]*><a[^>]*href="\/profiles\.php\?XID=(\d+)"/g)].map((match) => Number(match[1]));
  return [...new Set(ids)];
}

function members(ids) {
  const stat = (key, label, value, below) => ({ key, label, value, below_target: below, target: below ? value + 10 : null });
  return {
    faction_id: 1,
    monitor_url: "https://fhqapp.com/faction/1",
    has_targets: true,
    has_kick_risk: false,
    members: ids.map((id, n) => ({
      player_id: id, kick_risk: null, kick_risk_note: null, departure_risk: null, risk_delta: null, kick_reasons: [], departure_reasons: [], last_action_at: null, days_in_faction: 400, energy_change_pct: null,
      stats: [stat("avg_daily_energy_spend_7", "avgE7", 120, n === 0)],
      missed: n === 0 ? [stat("crimes_7", "crimes7", 4, true)] : [],
    })),
  };
}

describe("FHQ Assistant: the plan decides what is on", () => {
  it("turns on what the plan has and asks once", async () => {
    const { page, apiCalls, close } = await open("factions-crimes-recruiting", { api: plan(ALL) });
    try {
      await page.waitForFunction(() => document.querySelector(".nfh-oc-min, [class*='nfh-oc-']"));
      assert.equal(asked(apiCalls, "/capabilities").length, 1);
      assert.ok(asked(apiCalls, "/oc/config").length > 0);
      assert.ok(asked(apiCalls, "/oc/me").length + asked(apiCalls, "/oc/items").length > 0);
    } finally {
      await close();
    }
  });

  for (const [name, api] of [
    ["a plan with nothing here", plan([])],
    ["no family", plan([], null)],
    ["a locked family", plan([], family("locked", "Locked (unpaid)"))],
    ["a site that refuses", { "GET /capabilities": respond(423, { message: "locked" }) }],
  ]) {
    it(`leaves the crimes page alone with ${name}`, async () => {
      const { page, apiCalls, close } = await open("factions-crimes-recruiting", { api });
      try {
        await page.waitForTimeout(2500);
        assert.equal(asked(apiCalls, "/capabilities").length, 1);
        assert.equal(await page.locator("[class*='nfh-oc-'], .nfh-oci, .nfh-cw").count(), 0);
        for (const path of ["/oc/me", "/oc/items", "/oc/board", "/oc-fines/mine"]) assert.equal(asked(apiCalls, path).length, 0, path);
      } finally {
        await close();
      }
    });
  }

  it("keeps the answer a while, for this account only", async () => {
    const saved = (key, at = Date.now()) => ({ "fhq:nfhCapabilities": { key, at, family: family(), features: ALL } });
    for (const [localStorage, times] of [[saved("12"), 0], [saved("12", Date.now() - 16 * 60 * 1000), 1], [saved("99"), 1]]) {
      const { page, apiCalls, close } = await open("factions-crimes-recruiting", { api: plan(ALL), localStorage });
      try {
        await page.waitForFunction(() => document.querySelector("[class*='nfh-oc-']"));
        await page.waitForTimeout(500);
        assert.equal(asked(apiCalls, "/capabilities").length, times);
      } finally {
        await close();
      }
    }
  });

  it("turns a feature on when the plan gained it, and off on the next page when it lost it", async () => {
    const stale = (features) => ({ "fhq:nfhCapabilities": { key: "12", at: 0, family: family(), features } });
    const gained = await open("factions-crimes-recruiting", { api: plan(ALL), localStorage: stale([]) });
    try {
      await gained.page.waitForFunction(() => document.querySelector("[class*='nfh-oc-']"));
    } finally {
      await gained.close();
    }
    const lost = await open("profiles", { api: plan([]), localStorage: stale(ALL) });
    try {
      await lost.page.waitForFunction(() => JSON.parse(localStorage.getItem("fhq:nfhCapabilities")).features.length === 0);
    } finally {
      await lost.close();
    }
  });

  it("offers a fine only when the plan has fines", async () => {
    for (const [features, expected] of [[ALL, 1], [["oc.assistant"], 0]]) {
      const { page, apiCalls, close } = await open("factions-faction", { api: { ...plan(features), "GET /oc-fines/mine": { unpaid: [], links: {} } } });
      try {
        await page.waitForTimeout(1500);
        assert.equal(Math.min(1, asked(apiCalls, "/oc-fines/mine").length), expected);
      } finally {
        await close();
      }
    }
  });
});

describe("FHQ Assistant: its own name and place", () => {
  for (const theme of THEMES) {
    it(`asks to connect to FHQ, with no key to type (${theme})`, async () => {
      const { page, apiCalls, close } = await open("profiles", { theme, gmValues: {} });
      try {
        await page.waitForSelector("#nfh-connect-banner");
        const text = await page.locator("#nfh-connect-banner").innerText();
        assert.match(text, /FHQ Assistant is not connected to FHQ/);
        assert.doesNotMatch(text, /nuke/i);
        assert.equal(await page.locator("[data-nfh-connect]").first().textContent(), "Connect");
        assert.equal(await page.locator("[data-nfh-connect-manual]").count(), 0);
        assert.equal(asked(apiCalls, "/capabilities").length, 0);
        await screenshot(page.locator("#nfh-connect-banner"), `fhq-connect-${theme}`);
      } finally {
        await close();
      }
    });

    it(`has its panel on the controls page (${theme})`, async () => {
      const { page, close } = await open("factions-controls", { theme, api: plan(ALL) });
      try {
        await page.waitForSelector(".nfh-script-panel");
        const text = await page.locator(".nfh-script-panel").innerText();
        assert.match(text, /FHQ Assistant v/);
        assert.match(text, /Check for updates/);
        assert.match(text, /Debug report/);
        assert.doesNotMatch(text, /Change key|shitlist|Nuke/i);
        await screenshot(page.locator(".nfh-script-panel"), `fhq-controls-${theme}`);
      } finally {
        await close();
      }
    });
  }

  it("says why nothing is on", async () => {
    const saved = { "fhq:nfhCapabilities": { key: "12", at: Date.now(), family: family("locked", "Locked (unpaid)"), features: [] } };
    const { page, close } = await open("factions-controls", { localStorage: saved });
    try {
      await page.waitForSelector(".nfh-script-panel");
      assert.match(await page.locator(".nfh-script-panel").innerText(), /The Customers: Locked \(unpaid\)/);
    } finally {
      await close();
    }
  });

  it("neither reads nor writes the Nuke edition's storage", async () => {
    const theirs = { nfhOcConfig: { config: { secret: "NUKE" }, timestamp: Date.now() }, nfhUserRole: { role: "Admin" }, nfhUserPermissions: { permissions: ["oc_fine.issue"], timestamp: Date.now() } };
    const { page, apiCalls, close } = await open("factions-crimes-recruiting", { api: plan(ALL), localStorage: theirs });
    try {
      await page.waitForTimeout(2500);
      assert.ok(asked(apiCalls, "/oc/config").length > 0, "The other edition's copy is not used.");
      const keys = await page.evaluate(() => Object.keys(localStorage));
      const expected = Object.keys(theirs);
      assert.deepEqual(keys.filter((key) => /nfh/i.test(key) && !key.startsWith("fhq:")).sort(), expected.sort());
      assert.ok(keys.some((key) => key.startsWith("fhq:nfh")));
      assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("nfhOcConfig")).config.secret), "NUKE");
    } finally {
      await close();
    }
  });

  it("never asks for what is Nuke's", async () => {
    for (const fixture of ["profiles", "factions-faction", "controls-members"]) {
      const { page, apiCalls, close } = await open(fixture, { api: plan(ALL) });
      try {
        await page.waitForTimeout(1500);
        const wrong = apiCalls.map((call) => call.path).filter((path) => /shit-list|contracts|reputation|war\/|chain-watch|retals|mail-templates|stocks|candidate-score|recruiting/.test(path));
        assert.deepEqual(wrong, [], fixture);
      } finally {
        await close();
      }
    }
  });
});

describe("FHQ Assistant: the faction monitor on the Members list", () => {
  for (const theme of THEMES) {
    it(`marks who is below target, with no kick risk (${theme})`, async () => {
      const ids = memberIds();
      const { page, close } = await open("controls-members", { theme, api: { ...plan(ALL), "GET /faction-monitor/members": members(ids) } });
      try {
        await page.waitForSelector(".nfh-kr-badge");
        assert.equal(await page.locator(".nfh-kr-badge--elevated").count(), 1);
        assert.equal(await page.locator(".nfh-kr-badge--elevated").innerText(), "2 below");
        assert.equal(await page.locator(".nfh-kr-badge--low").count(), ids.length - 1);
        await page.locator(".nfh-kr-badge--elevated").click();
        const text = await page.locator(".nfh-kr-detail").innerText();
        assert.match(text, /Faction monitor/);
        assert.match(text, /avgE7 120/);
        assert.doesNotMatch(text, /Kick risk/);
        await screenshot(page.locator(".nfh-kr-detail"), `fhq-monitor-${theme}`);
      } finally {
        await close();
      }
    });
  }

  it("needs the monitor in the plan", async () => {
    const { page, apiCalls, close } = await open("controls-members", { api: { ...plan(["oc.assistant"]), "GET /faction-monitor/members": members(memberIds()) } });
    try {
      await page.waitForTimeout(2000);
      assert.equal(asked(apiCalls, "/faction-monitor/members").length, 0);
      assert.equal(await page.locator(".nfh-kr-badge").count(), 0);
    } finally {
      await close();
    }
  });
});

describe("the Nuke edition", () => {
  it("never asks what is on, nor waits for it", async () => {
    const { page, apiCalls, close } = await openTornPage(browser, { page: "factions-crimes-recruiting", gmValues: { apiToken: TOKEN } });
    try {
      await page.waitForFunction(() => document.querySelector("[class*='nfh-oc-']"));
      assert.equal(asked(apiCalls, "/capabilities").length, 0);
      assert.ok(asked(apiCalls, "/oc/me").length > 0, "Everything is on, whatever nobody asked.");
      const keys = await page.evaluate(() => Object.keys(localStorage));
      assert.ok(keys.includes("nfhOcConfig") && !keys.some((key) => key.startsWith("fhq:")));
    } finally {
      await close();
    }
  });

  it("drops the mail bar's copy when a fine was just given", async () => {
    const { page, close } = await openTornPage(browser, { page: "profiles", localStorage: { nfhMailTemplateList: { at: 1 }, nfhMailTemplateBodies: { 1: "x" } } });
    try {
      await page.waitForSelector("#nfh-profile-panel");
      const listKey = await page.evaluate(() => {
        document.dispatchEvent(new CustomEvent("nfh:oc-fine-issued"));
        return Object.keys(localStorage).filter((key) => key.startsWith("nfhMailTemplate"));
      });
      assert.deepEqual(listKey, []);
    } finally {
      await close();
    }
  });
});

for (const edition of ["nuke", "fhq"]) {
  describe(`sending the member's own CPRs (${edition})`, () => {
    it("waits until the page is being looked at", async () => {
      const visibility = (page, hidden) =>
        page.evaluate((value) => {
          Object.defineProperty(document, "hidden", { configurable: true, get: () => value });
          document.dispatchEvent(new Event("visibilitychange"));
        }, hidden);
      const { page, apiCalls, close } = await openTornPage(browser, {
        page: "factions-crimes-recruiting",
        edition,
        gmValues: { apiToken: TOKEN },
        api: plan(ALL),
        before: (p) => visibility(p, true),
      });
      try {
        await page.waitForTimeout(6500);
        assert.equal(asked(apiCalls, "/oc/cpr").length, 0, "Nothing is sent from a tab in the background.");
        await visibility(page, false);
        await page.waitForTimeout(800);
        assert.equal(asked(apiCalls, "/oc/cpr").length, 1);
      } finally {
        await close();
      }
    });
  });
}

describe("FHQ Assistant: parts the plan may lack", () => {
  it("offers the faction blacklist after a kick only with the blacklist", async () => {
    const html = loadPageFixture("controls-members-kick", 3);
    const ids = [...new Set([...html.slice(html.indexOf('id="option-members-root"')).matchAll(/profiles\.php\?XID=(\d+)/g)].map((match) => Number(match[1])))];
    for (const [features, offered] of [[ALL, 0], [[...ALL, "faction.blacklist"], 1]]) {
      const { page, close } = await open("controls-members-kick", { step: 3, api: { ...plan(features), "GET /faction-monitor/members": members(ids) } });
      try {
        await page.waitForSelector(".nfh-kr-kick");
        await page.locator('[class*="confirm___"] button', { hasText: "Yes" }).click();
        await page.evaluate(() => document.querySelector('[class*="confirm___"]').closest('[class*="rowWrapper___"]').remove());
        await page.waitForTimeout(1200);
        assert.equal(await page.locator("#nfh-kr-blacklist").count(), offered);
        if (offered) assert.match(await page.locator("#nfh-kr-blacklist").innerText(), /Welcome back in the family later/);
      } finally {
        await close();
      }
    }
  });

  it("puts a Fine button beside staff flags only with fines", async () => {
    const board = { data: { synced_at: 1900000000, crimes: [], me: { player_id: 1, level: 8, cprs: {} }, members: { 100124: { name: "A", level: 8 }, 100012: { name: "B", level: 6 } } } };
    const permissions = { permissions: ["oc_fine.issue"] };
    for (const [features, buttons] of [[ALL, true], [["oc.assistant"], false]]) {
      const { page, close } = await open("factions-crimes-recruiting", {
        api: { ...plan(features), "GET /oc/board": board, "GET /user/get-own-permissions": permissions },
        localStorage: { "fhq:nfhUserPermissions": { ...permissions, timestamp: Date.now() } },
      });
      try {
        await page.waitForSelector(".nfh-oc-flag");
        await page.waitForTimeout(600);
        assert.equal((await page.locator(".nfh-ocf-flag-btn").count()) > 0, buttons);
      } finally {
        await close();
      }
    }
  });
});

describe("FHQ Assistant: chain watch", () => {
  const WATCH = ["chain.watch"];
  const HOUR = 3600 * 1000;
  const iso = (ms) => new Date(ms).toISOString().replace(/\.\d+Z$/, "Z");
  const now = Math.floor(Date.now() / HOUR) * HOUR;
  const slot = { slot_start_iso: iso(now), hour: new Date(now).getUTCHours(), rate: 1, cap: 2, is_premium: false, range_label: null, signups: [], paid_count: 0, total_count: 0 };
  const board = {
    id: 7, title: "Weekend chain", faction_id: 1, status: "active", is_finished: false, start_time: iso(now - HOUR), end_time: null, signup_horizon_hours: 24,
    default_rate: 1, default_slot_cap: 2, pays: true, discord: false, window: { from: iso(now), to: iso(now) }, ranges: [], slots: [slot],
    signup_url: "https://fhqapp.com/chain-watch/7", attendance_url: "https://fhqapp.com/chain-watch/7/attendance", checkins: [], can_manage_attendance: false,
  };
  const api = (features, more = {}) => ({ ...plan(features), "GET /chain-watch": { data: [{ id: 7, title: "Weekend chain", start_time: iso(now - HOUR).replace("T", " ").replace("Z", ""), end_time: null }] }, "GET /chain-watch/7": { data: { ...board, ...more } }, "POST /chain-watch/7/signups": { data: board } });
  const lowChain = (page) =>
    page.evaluate(() => {
      document.querySelector(".chain-box-title").textContent = "Chain active";
      document.querySelector(".chain-box-timeleft").textContent = "01:10";
      document.querySelector(".chain-box-center-stat").textContent = "1,250";
    });

  it("is on only with the plan", async () => {
    const { page, apiCalls, close } = await open("factions-faction", { api: api(ALL) });
    try {
      await page.waitForTimeout(2000);
      assert.equal(await page.locator("#nfh-chain-watch").count(), 0);
      assert.equal(asked(apiCalls, "/chain-watch").length, 0);
    } finally {
      await close();
    }
  });

  it("names its own site and offers no Discord reminders the site can't send", async () => {
    for (const [discord, offered] of [[false, 0], [true, 1]]) {
      const { page, apiCalls, close } = await open("factions-faction", { api: api(WATCH, { discord }), localStorage: { "fhq:nfhChainWatch": { expanded: true } } });
      try {
        await page.waitForSelector("#nfh-chain-watch .nfh-cw-footer");
        assert.equal(await page.locator('[data-pref="dmReminder"]').count(), offered);
        assert.equal(await page.locator('[data-action="test-dm"]').count(), offered);
        await page.click('#nfh-chain-watch [data-action="settings"]');
        const text = await page.locator("#nfh-chain-watch").innerText();
        assert.match(text, /Open on FHQ/);
        assert.doesNotMatch(text, /nuke/i);
        await page.click('#nfh-chain-watch [data-action="slot"]');
        await page.click('#nfh-chain-watch [data-action="signup"]');
        await page.waitForTimeout(400);
        assert.equal(JSON.parse(asked(apiCalls, "/chain-watch/7/signups")[0].data).want_dm_reminder, discord);
      } finally {
        await close();
      }
    }
  });

  it("alerts only while the page is being viewed", async () => {
    const { page, close } = await open("factions-faction", { api: api(WATCH) });
    try {
      await page.waitForSelector("#nfh-chain-watch .nfh-cw-status");
      const set = (what, value) => page.evaluate(([name, answer]) => {
        Object.defineProperty(document, name, { configurable: true, ...(name === "hasFocus" ? { value: () => answer } : { get: () => answer }) });
      }, [what, value]);
      const flash = (state) => page.waitForSelector("#nfh-chain-flash", { state });
      await set("hasFocus", true);
      await set("visibilityState", "visible");
      await lowChain(page);
      await flash("attached");
      await set("hasFocus", false);
      await flash("detached");
      await set("hasFocus", true);
      await flash("attached");
      await set("visibilityState", "hidden");
      await flash("detached");
      await page.waitForTimeout(1500);
      assert.equal(await page.locator("#nfh-chain-flash").count(), 0);
    } finally {
      await close();
    }
  });
});
