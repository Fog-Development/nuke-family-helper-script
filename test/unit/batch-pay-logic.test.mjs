import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  addToHistory,
  combine,
  formatAmount,
  HISTORY_LIMIT,
  historyEntry,
  isFinished,
  markSources,
  matchesLink,
  nextItem,
  parseLink,
  payLabel,
  readAnswer,
  runFromLink,
  runFromSources,
  settle,
  sourcePayload,
  summary,
  unmarked,
  waitLeft,
  withNames,
} from "../../src/features/batch-pay/logic.js";

const SOURCES = [
  { key: "oc:1", kind: "oc", title: "OC pay", url: "/oc/1", total: 5, members: [{ id: 1, name: "Ann", amount: 3 }, { id: 2, name: "Ben", amount: 2 }] },
  { key: "war:2", kind: "war", title: "War", url: "/war/2", total: 4, members: [{ id: 2, name: "Ben", amount: 4 }] },
  { key: "revive", kind: "revive", title: "Revives", url: "/payout", total: 1, payout_ids: [7, 8], members: [{ id: 3, name: null, amount: 1 }] },
];

describe("batch pay links", () => {
  it("reads the old Batch Balance parameters from the controls tab's hash", () => {
    assert.deepEqual(parseLink("#/tab=controls&batbal_uids=1,2,3&batbal_amounts=100,-5,0&batbal_action=give&batbal_asset=points"), {
      entries: [[1, 100], [2, -5]],
      action: "give",
      asset: "points",
    });
    assert.deepEqual(parseLink("#/tab=controls&batbal_uids=4&batbal_amounts=+9"), { entries: [[4, 9]], action: "add", asset: "money" });
  });

  it("ignores other tabs and pages without a list", () => {
    assert.equal(parseLink("#/tab=info&batbal_uids=1&batbal_amounts=1"), null);
    assert.equal(parseLink("#/tab=controls"), null);
    assert.equal(parseLink(""), null);
  });

  it("explains a broken link", () => {
    assert.match(parseLink("#/tab=controls&batbal_uids=1,2&batbal_amounts=1").error, /different lengths/);
    assert.match(parseLink("#/tab=controls&batbal_uids=1,x&batbal_amounts=1,2").error, /player IDs/);
    assert.match(parseLink("#/tab=controls&batbal_uids=1&batbal_amounts=1.5").error, /whole numbers/);
    assert.match(parseLink("#/tab=controls&batbal_uids=1&batbal_amounts=123456789012").error, /whole numbers/);
    assert.match(parseLink("#/tab=controls&batbal_uids=1&batbal_amounts=1&batbal_action=take").error, /add or give/);
    assert.match(parseLink("#/tab=controls&batbal_uids=1&batbal_amounts=1&batbal_asset=xanax").error, /money or points/);
    assert.match(parseLink("#/tab=controls&batbal_uids=1&batbal_amounts=0").error, /zero/);
  });

  it("knows whether a saved run is the link's list", () => {
    const link = parseLink("#/tab=controls&batbal_uids=1,2&batbal_amounts=10,20");
    const run = runFromLink(link, new Map([[1, { name: "Ann" }]]), 5);
    assert.deepEqual(run.items.map((entry) => [entry.id, entry.name, entry.amount, entry.status]), [[1, "Ann", 10, "pending"], [2, null, 20, "pending"]]);
    assert.equal(matchesLink(run, link), true);
    assert.equal(matchesLink(run, parseLink("#/tab=controls&batbal_uids=1,2&batbal_amounts=10,21")), false);
    assert.equal(matchesLink(run, { ...link, action: "give" }), false);
    assert.equal(matchesLink(runFromSources(SOURCES, ["oc:1"], "add", 5), link), false);
  });
});

describe("combining the site's payouts", () => {
  it("adds each member's pay across the chosen sources, biggest first", () => {
    const rows = combine(SOURCES, ["oc:1", "war:2"]);
    assert.deepEqual(rows.map((row) => [row.id, row.amount]), [[2, 6], [1, 3]]);
    assert.deepEqual(rows[0].parts.map((part) => part.key), ["oc:1", "war:2"]);
    assert.deepEqual(combine(SOURCES, ["war:2"]).map((row) => row.id), [2]);
    assert.deepEqual(combine(SOURCES, []), []);
  });

  it("makes a run that keeps what is needed to mark the sources paid", () => {
    const run = runFromSources(SOURCES, ["oc:1", "revive"], "give", 9);
    assert.equal(run.origin, "site");
    assert.equal(run.action, "give");
    assert.equal(run.asset, "money");
    assert.deepEqual(run.sources.map((source) => source.key), ["oc:1", "revive"]);
    assert.equal(run.sources[0].members, undefined);
    assert.deepEqual(sourcePayload(run.sources), [{ key: "oc:1" }, { key: "revive", payout_ids: [7, 8] }]);
  });
});

describe("a run", () => {
  it("pays one member at a time and knows when it is done", () => {
    let run = runFromSources(SOURCES, ["oc:1", "war:2", "revive"], "add", 1);
    assert.equal(nextItem(run).id, 2);
    run = settle(run, 2, "paid", 10);
    run = settle(run, 2, "skipped", 11);
    assert.equal(run.items[0].status, "paid");
    run = settle(run, nextItem(run).id, "skipped", 12);
    assert.equal(isFinished(run), false);
    run = settle(run, nextItem(run).id, "paid", 13);
    assert.equal(isFinished(run), true);
    assert.deepEqual(summary(run), { count: 3, total: 10, paidCount: 2, paidTotal: 7, skippedCount: 1, leftCount: 0 });
  });

  it("waits a moment between payments", () => {
    assert.equal(waitLeft(0, 5000), 0);
    assert.equal(waitLeft(5000, 5100), 300);
    assert.equal(waitLeft(5000, 5400), 0);
  });

  it("reads Torn's answer, and calls anything but its JSON unclear", () => {
    assert.deepEqual(readAnswer({ ok: true, status: 200, text: '{"success":true}' }), { paid: true });
    assert.deepEqual(readAnswer({ ok: true, status: 200, text: '{"success":false,"error":"Not <b>enough</b> money"}' }), {
      paid: false,
      unclear: false,
      message: "Not enough money",
    });
    assert.equal(readAnswer({ ok: true, status: 200, text: "<html>login</html>" }).unclear, true);
    assert.equal(readAnswer({ ok: false, status: 0, text: "" }).unclear, true);
    assert.equal(readAnswer({ ok: false, status: 500, text: "" }).unclear, false);
  });

  it("labels the button with exactly what one click does", () => {
    const entry = { id: 12, name: "Ann", amount: 1500000 };
    assert.equal(payLabel({ action: "add", asset: "money" }, entry), "Add $1,500,000 to Ann [12]'s balance");
    assert.equal(payLabel({ action: "give", asset: "points" }, { ...entry, amount: 25 }), "Give 25 points to Ann [12]");
    assert.equal(payLabel({ action: "add", asset: "money" }, { id: 3, name: null, amount: -5 }), "Add -$5 to Player [3]'s balance");
    assert.equal(formatAmount(-1234, "money"), "-$1,234");
  });

  it("records which sources were marked paid, and why one wasn't", () => {
    const run = markSources(runFromSources(SOURCES, ["oc:1", "war:2"], "add", 1), { "oc:1": { ok: true }, "war:2": { ok: false, message: "No" } }, 50);
    assert.equal(run.sources[0].marked, 50);
    assert.equal(run.sources[1].error, "No");
    assert.deepEqual(unmarked(run).map((source) => source.key), ["war:2"]);
  });

  it("keeps the last runs' totals in the history, newest first", () => {
    const run = settle(runFromSources(SOURCES, ["oc:1"], "add", 1), 1, "paid", 2);
    const entry = historyEntry(run, 99);
    assert.deepEqual([entry.count, entry.skipped, entry.total, entry.finished], [1, 0, 3, 99]);
    assert.deepEqual(entry.sources, [{ title: "OC pay", marked: false }]);
    assert.equal(entry.items, undefined);

    let list = [];
    for (let i = 0; i < HISTORY_LIMIT + 2; i++) list = addToHistory(list, { id: i });
    assert.equal(list.length, HISTORY_LIMIT);
    assert.equal(list[0].id, HISTORY_LIMIT + 1);
    assert.equal(addToHistory(list, { id: list[3].id }).length, HISTORY_LIMIT);
  });

  it("fills in only the names a run is missing", () => {
    const run = { items: [{ id: 1, name: null }, { id: 2, name: "Kept" }, { id: 3, name: null }] };
    const names = new Map([[1, { name: "Ann" }], [2, { name: "Other" }]]);
    assert.deepEqual(withNames(run, names).items.map((entry) => entry.name), ["Ann", "Kept", null]);
    assert.equal(withNames(run, new Map()), run, "the same run when nothing changes");
    assert.equal(withNames(null, names), null);
  });
});
