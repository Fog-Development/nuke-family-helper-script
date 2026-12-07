import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { launch, loadPageFixture, openTornPage, respond, screenshot } from "../harness/torn.js";
import { THEMES } from "../harness/theme.js";

// Batch pay on the faction controls page: the site's payouts or a batch pay
// link, paid one click (one request to Torn) at a time, saved as it goes, then
// a mail template and marking the payouts paid.

const PANEL = "#nfh-batch-pay";
const CONTROLS = "https://www.torn.com/factions.php?step=your#/tab=controls";

let browser;
before(async () => {
  browser = await launch();
});
after(async () => {
  await browser.close();
});

const withToken = async (page) => {
  await page.context().addCookies([{ name: "rfc_v", value: "token123", url: "https://www.torn.com" }]);
};

// Members on the fixture's balance list: two still in the faction, one not.
function balanceList() {
  const html = loadPageFixture("factions-controls", 0);
  const list = html.slice(html.indexOf('class="userListWrap___'));
  const rows = list.split("<li").slice(1);
  const people = rows
    .map((row) => ({ id: Number(row.match(/profiles\.php\?XID=(\d+)/)?.[1]), inactive: /inactive___/.test(row) }))
    .filter((person) => person.id);
  return { members: people.filter((person) => !person.inactive).slice(0, 2).map((person) => person.id), gone: people.find((person) => person.inactive).id };
}

const { members: [ANN, BEN], gone: GONE } = balanceList();

function sources() {
  return {
    "GET /batch-pay": {
      faction_id: 5678,
      can_mail: true,
      sources: [
        { key: "oc:4", kind: "oc", title: "OC pay · November 2026", url: "https://site.test/oc/4", total: 3000000, members: [{ id: ANN, name: "Ann", amount: 2000000 }, { id: BEN, name: "Ben", amount: 1000000 }] },
        { key: "war:9", kind: "war", title: "Ranked war · Nov 28", url: "https://site.test/war/9", total: 500000, members: [{ id: BEN, name: "Ben", amount: 500000 }] },
        { key: "revive", kind: "revive", title: "Revive pay · 2 bills", url: "https://site.test/payout", total: 250000, payout_ids: [31, 32], note: "Xanax pay (2) isn't included: send it from the armoury.", members: [{ id: GONE, name: "Gone", amount: 250000 }] },
      ],
    },
    "POST /batch-pay/mark-paid": (details) => ({
      results: Object.fromEntries(JSON.parse(details.data).sources.map((source) => [source.key, { ok: true, message: "Marked paid and locked." }])),
    }),
    "POST /batch-pay/mail-template": respond(201, { id: 77, name: "Payout Dec 2, 14:05 TCT", url: "https://site.test/faction/mail/templates/77/edit" }),
  };
}

// Answers Torn's give-money requests and keeps what was sent.
async function tornAnswers(page, answer = () => ({ body: '{"success":true}' })) {
  const sent = [];
  await page.route("**/page.php?sid=factionsGive*", (route) => {
    sent.push({ url: route.request().url(), body: JSON.parse(route.request().postData()), type: route.request().headers()["content-type"] });
    const { contentType = "application/json", body } = answer(sent.length);
    route.fulfill({ contentType, body });
  });
  return sent;
}

// Opens the closed panel; the site is asked for payouts only then.
async function openPanel(page) {
  await page.locator(`${PANEL} [data-nfh-bp="toggle"]`).click();
}

async function payNext(page) {
  const button = page.locator(`${PANEL} [data-nfh-bp="pay"]`);
  await button.waitFor();
  await page.waitForFunction((selector) => !document.querySelector(selector)?.disabled, `${PANEL} [data-nfh-bp="pay"]`);
  await button.click();
}

describe("batch pay", () => {
  for (const theme of THEMES) {
    it(`pays the site's payouts combined per member, one request per click (${theme})`, async () => {
      const { page, apiCalls, errors, close } = await openTornPage(browser, { page: "factions-controls", theme, api: sources(), before: withToken });
      try {
        const sent = await tornAnswers(page);
        // Closed, the panel is one line and the site hasn't been asked.
        await page.locator(`${PANEL} [data-nfh-bp="toggle"][aria-expanded="false"]`).waitFor();
        assert.equal(await page.locator(`${PANEL} .nfh-panel__body`).count(), 0);
        assert.ok((await page.locator(PANEL).boundingBox()).height < 40);
        assert.equal(apiCalls.filter((call) => call.path === "/batch-pay").length, 0);
        await screenshot(page.locator(PANEL), `batch-pay-closed-${theme}`);
        await openPanel(page);
        await page.waitForSelector(`${PANEL} [data-nfh-bp="start-site"]`);
        // Above Torn's own give-to-user section.
        assert.ok(await page.evaluate((selector) => document.querySelector(selector).nextElementSibling.id === "faction-give-to-user-root", PANEL));
        assert.match(await page.locator(`${PANEL} [data-nfh-bp="start-site"]`).innerText(), /Pay 3 members · \$3,750,000/i);
        // The button that starts paying sits above the list of members, not under it.
        assert.ok(await page.evaluate((selector) => {
          const start = document.querySelector(`${selector} [data-nfh-bp="start-site"]`);
          return !!(start.compareDocumentPosition(document.querySelector(`${selector} .nfh-bp-table`)) & Node.DOCUMENT_POSITION_FOLLOWING);
        }, PANEL));
        assert.match(await page.locator(PANEL).innerText(), /Not in faction/);
        assert.match(await page.locator(PANEL).innerText(), /Xanax pay \(2\) isn't included/);
        await screenshot(page.locator(PANEL), `batch-pay-pick-${theme}`);

        // Just the OC report: Ben's war pay drops out.
        await page.locator(`${PANEL} [data-nfh-bp-source="war:9"]`).uncheck();
        await page.locator(`${PANEL} [data-nfh-bp-source="revive"]`).uncheck();
        assert.match(await page.locator(`${PANEL} [data-nfh-bp="start-site"]`).innerText(), /Pay 2 members · \$3,000,000/i);
        await page.locator(`${PANEL} [data-nfh-bp="pick-all"]`).click();
        await page.locator(`${PANEL} [data-nfh-bp="start-site"]`).click();

        // Ben's two payouts are one payment, and the button says exactly what it does.
        assert.match(await page.locator(PANEL).innerText(), /\$1,500,000\s/);
        assert.match(await page.locator(PANEL).innerText(), /OC pay · November 2026 \$1,000,000 · Ranked war · Nov 28 \$500,000/);
        assert.equal(await page.locator(`${PANEL} [data-nfh-bp="pay"]`).innerText(), `Add $2,000,000 to Ann [${ANN}]'s balance`.toUpperCase());
        assert.equal(sent.length, 0, "nothing is sent before a click");
        await payNext(page);
        await page.locator(`${PANEL} .nfh-tag--success`).first().waitFor();
        assert.equal(sent.length, 1);
        assert.match(sent[0].url, /\/page\.php\?sid=factionsGiveMoney&rfcv=token123$/);
        assert.equal(sent[0].type, "application/json");
        assert.deepEqual(sent[0].body, { option: "addToBalance", receiver: ANN, amount: 2000000 });
        // Saved after the payment, so a reload carries on from here.
        const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("nfhBatchPay")));
        assert.deepEqual(saved.items.map((entry) => entry.status), ["paid", "pending", "pending"]);
        await screenshot(page.locator(PANEL), `batch-pay-run-${theme}`);

        await payNext(page);
        await payNext(page);
        await page.locator(`${PANEL} [data-nfh-bp="mark-all"]`).waitFor();
        assert.equal(sent.length, 3);
        assert.match(await page.locator(PANEL).innerText(), /Paid 3 members · \$3,750,000/i);

        // The mail template has each payout's section.
        await page.locator(`${PANEL} [data-nfh-bp="mail"]`).click();
        await page.locator(`${PANEL} a[href="https://site.test/faction/mail/templates/77/edit"]`).waitFor();
        const mail = apiCalls.find((call) => call.path === "/batch-pay/mail-template");
        assert.deepEqual(JSON.parse(mail.data).sources, [{ key: "oc:4" }, { key: "war:9" }, { key: "revive", payout_ids: [31, 32] }]);

        // Revive pay waits for the member to say the mail went out.
        await page.locator(`${PANEL} [data-nfh-bp="mark-all"]`).click();
        assert.match(await page.locator(PANEL).innerText(), /Have you sent the revive pay mail\?/);
        assert.equal(apiCalls.filter((call) => call.path === "/batch-pay/mark-paid").length, 0);
        await screenshot(page.locator(PANEL), `batch-pay-done-${theme}`);
        await page.locator(`${PANEL} [data-nfh-bp="mark-all-yes"]`).click();
        await page.locator(`${PANEL} [data-nfh-bp="finish"]`).waitFor();
        await page.waitForFunction((selector) => !document.querySelector(`${selector} [data-nfh-bp="mark"]`), PANEL);
        assert.match(await page.locator(PANEL).innerText(), /All marked/i);

        await page.locator(`${PANEL} [data-nfh-bp="finish"]`).click();
        await page.locator(`${PANEL} [data-nfh-bp="history"]`).waitFor();
        const history = await page.evaluate(() => JSON.parse(localStorage.getItem("nfhBatchPayHistory")));
        assert.deepEqual([history.length, history[0].count, history[0].total], [1, 3, 3750000]);
        assert.equal(await page.evaluate(() => localStorage.getItem("nfhBatchPay")), "");
        assert.deepEqual(errors, []);
      } finally {
        await close();
      }
    });
  }

  it("marks one source paid without asking, but asks first for revive pay", async () => {
    const run = {
      id: 1, created: 1, origin: "site", action: "add", asset: "money",
      sources: [{ key: "oc:4", kind: "oc", title: "OC pay", url: "https://site.test/oc/4", total: 5 }, { key: "revive", kind: "revive", title: "Revive pay", url: "https://site.test/payout", total: 1, payout_ids: [31] }],
      items: [{ id: ANN, name: "Ann", amount: 6, parts: [], status: "paid", at: 2 }],
    };
    const { page, apiCalls, close } = await openTornPage(browser, { page: "factions-controls", api: sources(), localStorage: { nfhBatchPay: run } });
    try {
      // Closed, the title still says what's left.
      await page.locator(`${PANEL} [data-nfh-bp="toggle"]`).waitFor();
      assert.match(await page.locator(PANEL).innerText(), /2 still to mark paid/);
      await openPanel(page);
      await page.locator(`${PANEL} [data-nfh-bp="mark"][data-nfh-bp-key="oc:4"]`).click();
      await page.waitForFunction((selector) => !document.querySelector(`${selector} [data-nfh-bp-key="oc:4"]`), PANEL);
      assert.deepEqual(JSON.parse(apiCalls.find((call) => call.path === "/batch-pay/mark-paid").data).sources, [{ key: "oc:4" }]);

      await page.locator(`${PANEL} [data-nfh-bp="mark"][data-nfh-bp-key="revive"]`).click();
      await page.locator(`${PANEL} [data-nfh-bp="confirm-no"]`).click();
      assert.equal(apiCalls.filter((call) => call.path === "/batch-pay/mark-paid").length, 1);
      await page.locator(`${PANEL} [data-nfh-bp="mark"][data-nfh-bp-key="revive"]`).click();
      await page.locator(`${PANEL} [data-nfh-bp="mark-yes"]`).click();
      await page.waitForFunction((selector) => !document.querySelector(`${selector} [data-nfh-bp-key="revive"]`), PANEL);
      assert.deepEqual(JSON.parse(apiCalls.filter((call) => call.path === "/batch-pay/mark-paid")[1].data).sources, [{ key: "revive", payout_ids: [31] }]);
    } finally {
      await close();
    }
  });

  it("offers the mail when a run resumed after a reload is paid", async () => {
    const run = {
      id: 1, created: 1, origin: "site", action: "add", asset: "money",
      sources: [{ key: "oc:4", kind: "oc", title: "OC pay", url: "https://site.test/oc/4", total: 5 }],
      items: [{ id: ANN, name: "Ann", amount: 5, parts: [], status: "pending" }],
    };
    const { page, apiCalls, close } = await openTornPage(browser, { page: "factions-controls", api: sources(), localStorage: { nfhBatchPay: run }, before: withToken });
    try {
      await tornAnswers(page);
      await openPanel(page);
      assert.equal(apiCalls.filter((call) => call.path === "/batch-pay").length, 0, "not needed while paying");
      await payNext(page);
      await page.locator(`${PANEL} [data-nfh-bp="mail"]`).waitFor();
      assert.equal(apiCalls.filter((call) => call.path === "/batch-pay").length, 1);
    } finally {
      await close();
    }
  });

  it("pays a batch pay link, and never resends an unclear payment on its own", async () => {
    const link = `${CONTROLS}&batbal_uids=${ANN},${BEN}&batbal_amounts=25,40&batbal_action=give&batbal_asset=points`;
    const { page, apiCalls, errors, close } = await openTornPage(browser, { page: "factions-controls", url: link, before: withToken });
    try {
      const sent = await tornAnswers(page, (n) => (n === 1 ? { contentType: "text/html", body: "<html>Please log in</html>" } : { body: '{"success":true}' }));
      // A link opens the panel, filled from the link.
      assert.equal(await page.locator(`${PANEL} [data-nfh-bp="toggle"]`).getAttribute("aria-expanded"), "true");
      await page.locator(`${PANEL} [data-nfh-bp="start-link"]`).click();
      assert.match(await page.locator(`${PANEL} [data-nfh-bp="pay"]`).innerText(), new RegExp(`Give 25 points to .* \\[${ANN}\\]`, "i"));
      await payNext(page);
      await page.locator(`${PANEL} [data-nfh-bp="was-paid"]`).waitFor();
      assert.match(await page.locator(PANEL).innerText(), /didn't give a clear answer/);
      assert.equal(await page.locator(`${PANEL} [data-nfh-bp="pay"]`).count(), 0, "no pay button until the member says");

      await page.locator(`${PANEL} [data-nfh-bp="not-paid"]`).click();
      await payNext(page);
      await page.waitForFunction(() => JSON.parse(localStorage.getItem("nfhBatchPay")).items[0].status === "paid");
      assert.equal(sent.length, 2);
      assert.match(sent[1].url, /sid=factionsGivePoints&rfcv=/);
      assert.deepEqual(sent[1].body, { option: "giveMoney", receiver: ANN, amount: 25 });

      await page.locator(`${PANEL} [data-nfh-bp="skip"]`).click();
      await page.locator(`${PANEL} [data-nfh-bp="finish"]`).waitFor();
      assert.match(await page.locator(PANEL).innerText(), /1 skipped/);
      // A link run has nothing to mark on the site, and the site is never asked for payouts in it.
      assert.equal(await page.locator(`${PANEL} [data-nfh-bp="mark-all"]`).count(), 0);
      assert.equal(sent.length, 2);
      assert.deepEqual(errors, []);
      assert.ok(apiCalls.every((call) => !call.path.startsWith("/batch-pay/")));
    } finally {
      await close();
    }
  });

  it("keeps an unfinished run over a link with a different list", async () => {
    const run = { id: 1, created: 1, origin: "link", action: "add", asset: "money", sources: [], items: [{ id: ANN, name: "Ann", amount: 5, parts: [], status: "pending" }] };
    const link = `${CONTROLS}&batbal_uids=${BEN}&batbal_amounts=9`;
    const { page, close } = await openTornPage(browser, { page: "factions-controls", url: link, localStorage: { nfhBatchPay: run } });
    try {
      await page.locator(`${PANEL} [data-nfh-bp="pay"]`).waitFor();
      assert.match(await page.locator(PANEL).innerText(), /different list from your unfinished run/);
      assert.equal(await page.locator(`${PANEL} [data-nfh-bp="start-link"]`).count(), 0);

      await page.locator(`${PANEL} [data-nfh-bp="discard"]`).click();
      await page.locator(`${PANEL} [data-nfh-bp="discard-yes"]`).click();
      await page.locator(`${PANEL} [data-nfh-bp="start-link"]`).waitFor();
    } finally {
      await close();
    }
  });

  it("fills in names when Torn draws the balance list after the panel", async () => {
    const link = `${CONTROLS}&batbal_uids=${ANN},${BEN}&batbal_amounts=25,40`;
    const { page, close } = await openTornPage(browser, { page: "factions-controls", url: link });
    try {
      await page.locator(`${PANEL} [data-nfh-bp="start-link"]`).waitFor();
      const name = await page.evaluate((id) => document.querySelector(`[class*="userListWrap___"] a[href*="XID=${id}"]`).textContent.trim(), ANN);
      // Take the list away, as before Torn has drawn it, then bring it back.
      await page.evaluate(() => {
        const list = document.querySelector('[class*="userListWrap___"] ul');
        window.__list = list.innerHTML;
        list.innerHTML = "";
      });
      await page.waitForFunction((selector) => !document.querySelector(selector).innerText.includes("Not in faction") && /Player \[/.test(document.querySelector(selector).innerText), PANEL);
      await page.locator(`${PANEL} [data-nfh-bp="start-link"]`).click();
      assert.ok((await page.locator(`${PANEL} [data-nfh-bp="pay"]`).innerText()).toUpperCase().includes(`PLAYER [${ANN}]`));
      await page.evaluate(() => {
        document.querySelector('[class*="userListWrap___"] ul').innerHTML = window.__list;
      });
      // The run started without names picks them up, and keeps them saved.
      await page.waitForFunction((who) => document.querySelector('[data-nfh-bp="pay"]')?.innerText.toUpperCase().includes(who), `${name} [${ANN}]`.toUpperCase());
      assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("nfhBatchPay")).items[0].name), name);
    } finally {
      await close();
    }
  });

  it("explains a broken link", async () => {
    const { page, close } = await openTornPage(browser, { page: "factions-controls", url: `${CONTROLS}&batbal_uids=1,2&batbal_amounts=5` });
    try {
      await page.locator(`${PANEL} .nfh-msg--danger`).waitFor();
      assert.match(await page.locator(PANEL).innerText(), /different lengths/);
    } finally {
      await close();
    }
  });

  it("asks the site only once opened, and says when nothing is waiting", async () => {
    const { page, apiCalls, close } = await openTornPage(browser, { page: "factions-controls", api: { "GET /batch-pay": { sources: [], can_mail: false } } });
    try {
      await page.locator(`${PANEL} [data-nfh-bp="toggle"]`).waitFor();
      await page.waitForTimeout(500);
      assert.equal(apiCalls.filter((call) => call.path === "/batch-pay").length, 0);
      await openPanel(page);
      await page.locator(`${PANEL} .nfh-msg--info`).waitFor();
      assert.match(await page.locator(PANEL).innerText(), /No payouts waiting/);
      await openPanel(page);
      await openPanel(page);
      assert.equal(apiCalls.filter((call) => call.path === "/batch-pay").length, 1, "asked once");
    } finally {
      await close();
    }
  });

  it("with a link open, shows the site's payouts only when asked", async () => {
    const link = `${CONTROLS}&batbal_uids=${ANN}&batbal_amounts=25`;
    const { page, apiCalls, close } = await openTornPage(browser, { page: "factions-controls", url: link, api: sources() });
    try {
      await page.locator(`${PANEL} [data-nfh-bp="load-site"]`).click();
      await page.locator(`${PANEL} [data-nfh-bp="start-site"]`).waitFor();
      await page.locator(`${PANEL} [data-nfh-bp="start-link"]`).waitFor();
      assert.equal(apiCalls.filter((call) => call.path === "/batch-pay").length, 1);
    } finally {
      await close();
    }
  });

  it("in FHQ Assistant, asks the site only with OC or war reports in the plan", async () => {
    const plan = (features) => ({ "GET /capabilities": { family: { name: "The Customers", status: "active", status_label: "Active" }, features } });
    for (const [features, asks] of [[[], 0], [["war.reports"], 1]]) {
      const { page, apiCalls, close } = await openTornPage(browser, {
        page: "factions-controls",
        edition: "fhq",
        gmValues: { apiToken: `12|${"x".repeat(45)}` },
        api: { ...plan(features), ...sources() },
      });
      try {
        await page.waitForSelector(".nfh-script-panel");
        await openPanel(page);
        if (asks) await page.locator(`${PANEL} [data-nfh-bp="start-site"]`).waitFor();
        else await page.waitForTimeout(800);
        assert.equal(apiCalls.filter((call) => call.path === "/batch-pay").length, asks, features.join() || "no features");
      } finally {
        await close();
      }
    }
  });
});
