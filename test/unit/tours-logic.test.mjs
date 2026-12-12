import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  autoStartTour,
  classSelector,
  fullStepIndex,
  pickedPage,
  pickToken,
  stableId,
  hashWithoutPreview,
  isPending,
  otherTours,
  pageMatches,
  pendingTours,
  placeCard,
  previewTourId,
  stepsFor,
  tornUrl,
  tourAnchorSelectors,
  tourShown,
  withState,
} from "../../src/features/tours/logic.js";

const NOW = 1_800_000_000;
const step = (extra = {}) => ({ id: 1, title: "", body_html: "<p>Hi</p>", page: null, platform: "both", ...extra });
const tour = (extra = {}) => ({ id: 1, title: "T", core: false, mode: "new", state: null, section: null, steps: [step()], ...extra });
const ctx = { nowSec: NOW, pda: false, sectionOn: () => true };
const loc = (href) => {
  const url = new URL(href, "https://www.torn.com");
  return { pathname: url.pathname, search: url.search, hash: url.hash };
};

describe("feature tours: pages", () => {
  it("matches the path, the step's query values and the start of its hash", () => {
    assert.equal(pageMatches(null, loc("/profiles.php?XID=1")), true);
    assert.equal(pageMatches("/profiles.php", loc("/profiles.php?XID=1")), true);
    assert.equal(pageMatches("/factions.php?step=your", loc("/factions.php?step=your#/tab=crimes")), true);
    assert.equal(pageMatches("/factions.php?step=your#/tab=crimes", loc("/factions.php?step=your#/tab=crimes&sub=planning")), true);
    assert.equal(pageMatches("/factions.php?step=your#/tab=crimes", loc("/factions.php?step=your#/tab=controls")), false);
    assert.equal(pageMatches("/factions.php?step=your", loc("/factions.php?step=profile&ID=5")), false);
    assert.equal(pageMatches("/hospitalview.php", loc("/profiles.php")), false);
  });

  it("ignores its own preview marker in the hash", () => {
    assert.equal(pageMatches("/factions.php?step=your#/tab=crimes", loc("/factions.php?step=your#/tab=crimes&nfh-tour=4")), true);
  });

  it("reads and drops a preview link's marker", () => {
    assert.equal(previewTourId("#nfh-tour=12"), 12);
    assert.equal(previewTourId("#/tab=crimes&nfh-tour=7"), 7);
    assert.equal(previewTourId("#/tab=crimes"), null);
    assert.equal(hashWithoutPreview("#nfh-tour=12"), "");
    assert.equal(hashWithoutPreview("#/tab=crimes&nfh-tour=7"), "#/tab=crimes");
  });

  it("only goes to pages on Torn", () => {
    assert.equal(tornUrl("/factions.php?step=your#/tab=controls"), "https://www.torn.com/factions.php?step=your#/tab=controls");
    assert.equal(tornUrl("https://evil.example/x"), null);
    assert.equal(tornUrl(""), null);
  });
});

describe("feature tours: who sees what", () => {
  it("keeps the steps for this device", () => {
    const t = tour({ steps: [step({ id: 1 }), step({ id: 2, platform: "desktop" }), step({ id: 3, platform: "pda" })] });
    assert.deepEqual(stepsFor(t, { pda: false }).map((s) => s.id), [1, 2]);
    assert.deepEqual(stepsFor(t, { pda: true }).map((s) => s.id), [1, 3]);
    assert.equal(tourShown(tour({ steps: [step({ platform: "pda" })] }), { pda: false, sectionOn: () => true }), false);
  });

  it("leaves out a tour whose script section is switched off", () => {
    const t = tour({ section: "section:recruiting" });
    assert.equal(tourShown(t, { pda: false, sectionOn: (key) => key !== "recruiting" }), false);
    assert.equal(tourShown(t, { pda: false, sectionOn: () => true }), true);
  });

  it("opens the first never-opened core tour by itself, and nothing else", () => {
    const tours = [
      tour({ id: 1, core: false }),
      tour({ id: 2, core: true, mode: "changed" }),
      tour({ id: 3, core: true }),
      tour({ id: 4, core: true }),
    ];
    assert.equal(autoStartTour(tours, ctx).id, 3);
    assert.equal(autoStartTour([tour({ id: 1 })], ctx), null);
  });

  it("puts snoozed tours aside until the snooze ends", () => {
    const snoozed = tour({ state: { status: "snoozed", snoozed_until: NOW + 60 } });
    assert.equal(isPending(snoozed, NOW), false);
    assert.equal(isPending(snoozed, NOW + 61), true);
    assert.equal(autoStartTour([{ ...snoozed, core: true }], ctx), null);
  });

  it("lists new and changed tours apart from the rest", () => {
    const tours = [tour({ id: 1 }), tour({ id: 2, mode: "seen" }), tour({ id: 3, mode: "changed" })];
    assert.deepEqual(pendingTours(tours, ctx).map((t) => t.id), [1, 3]);
    assert.deepEqual(otherTours(tours, ctx).map((t) => t.id), [2]);
  });

  it("counts a tour as seen once opened, not once put off", () => {
    const changed = tour({ mode: "changed", change_note_html: "<p>x</p>" });
    assert.equal(withState(changed, { status: "seen" }).mode, "seen");
    assert.equal(withState(changed, { status: "seen" }).change_note_html, null);
    assert.equal(withState(changed, { status: "snoozed", snoozed_until: NOW + 10 }).mode, "changed");
  });
});

describe("feature tours: anchors and placement", () => {
  it("looks for an element's own name first, then the script's known parts", () => {
    assert.deepEqual(tourAnchorSelectors("chain-watch"), ['[data-nfh-tour="chain-watch"]', "#nfh-chain-watch"]);
    assert.deepEqual(tourAnchorSelectors('odd"name'), ['[data-nfh-tour="oddname"]']);
  });

  it("puts the card below, above, or beside its element, on screen", () => {
    const view = { width: 1000, height: 800 };
    const card = { width: 300, height: 200 };
    assert.equal(placeCard({ top: 100, bottom: 140, left: 400, right: 600, width: 200, height: 40 }, card, view).side, "bottom");
    assert.equal(placeCard({ top: 700, bottom: 740, left: 400, right: 600, width: 200, height: 40 }, card, view).side, "top");
    const spot = placeCard({ top: 100, bottom: 140, left: 0, right: 40, width: 40, height: 40 }, card, view);
    assert.equal(spot.left, 8);
    assert.equal(placeCard({ top: 300, bottom: 340, left: 100, right: 200, width: 100, height: 40 }, card, view, "right").side, "right");
  });
});

describe("feature tours: picking on Torn", () => {
  const TOKEN = "a".repeat(20) + "B1".repeat(10);

  it("reads a pick link's token and drops it from the hash", () => {
    assert.equal(pickToken(`#nfh-pick=${TOKEN}`), TOKEN);
    assert.equal(pickToken(`#/tab=controls&nfh-pick=${TOKEN}`), TOKEN);
    assert.equal(pickToken("#nfh-pick=short"), null);
    assert.equal(hashWithoutPreview(`#/tab=controls&nfh-pick=${TOKEN}`), "#/tab=controls");
    assert.equal(pageMatches("/factions.php?step=your#/tab=controls", loc(`/factions.php?step=your#/tab=controls&nfh-pick=${TOKEN}`)), true);
  });

  it("keeps the parts of the address that choose the page", () => {
    assert.equal(pickedPage(loc("/profiles.php?XID=2633")), "/profiles.php");
    assert.equal(pickedPage(loc("/factions.php?step=profile&ID=9100#/war/rank")), "/factions.php?step=profile#/war/rank");
    assert.equal(pickedPage(loc("/factions.php?step=your#/tab=crimes&sub=planning")), "/factions.php?step=your#/tab=crimes");
    assert.equal(pickedPage(loc(`/page.php?sid=hof&start=50#nfh-pick=${TOKEN}`)), "/page.php?sid=hof");
  });

  it("turns Torn's build-hashed classes into steady selector parts", () => {
    assert.equal(classSelector("title___x7Fq2"), '[class*="title___"]');
    assert.equal(classSelector("members-list"), ".members-list");
    assert.equal(classSelector("active"), null);
    assert.equal(classSelector("nfh-tour-ring"), null);
  });

  it("only points at ids Torn doesn't number per player", () => {
    assert.equal(stableId("faction-crimes-root"), true);
    assert.equal(stableId("item-2633123"), false);
    assert.equal(stableId(""), false);
  });
});

describe("feature tours: progress by the whole tour's steps", () => {
  it("counts a device's step by its place in the whole tour", () => {
    const tour = { steps: [{ id: 1, platform: "both" }, { id: 2, platform: "pda" }, { id: 3, platform: "desktop" }, { id: 4, platform: "both" }] };
    assert.equal(fullStepIndex(tour, 1, { pda: false }), 2);
    assert.equal(fullStepIndex(tour, 2, { pda: false }), 3);
    assert.equal(fullStepIndex(tour, 1, { pda: true }), 1);
    assert.equal(fullStepIndex(tour, 9, { pda: true }), 9);
  });
});
