import { waitForElm } from "../../core/dom.js";
import { LogInfo } from "../../core/log.js";
import { IsPage, PageType } from "../../core/pages.js";
import { getUserscriptUsersPlayerId } from "../../core/torn-page.js";
import { ocConfigStore } from "./data.js";
import { crimeHoursLeft, hoursUntilTurn, limitsFor, probablyRun, slotFlags } from "./flags.js";
import { getStaffPrefs, getWeightsPref, parseOverride, setStaffPrefs, setWeightsPref } from "./prefs.js";
import { hintShown, markInOc, setHintShown } from "../oc-hint/index.js";
import { cachedSpawnPlan, isSpawnPlanElement, refreshSpawnPlan, renderSpawnPlan, SPAWNER_SELECTOR } from "./spawn-plan.js";
import { itemSettings, itemSettingsChanged, onItemSettingsChange } from "../oc-items/index.js";
import { allowed } from "../../core/capabilities.js";
import { FINE_PERMISSION, openFineModal } from "../oc-fines/index.js";
import { REASON_FOR_FLAG } from "../oc-fines/logic.js";
import { cachedPermissions, getOwnPermissions } from "../../core/user.js";
import { resetItemChoices, setItemChoice } from "../oc-items/prefs.js";
import { activeSubTab, CRIMES_ROOT_SELECTOR, joinState, JoinState, readCrimes, SubTab } from "./page.js";
import { cachedBoard, learnCprs, offPageCrimes, refreshBoard, requestSpawn, spawnAskedUntil } from "./remote.js";
import { canAskForCrime, memberFeatures, rateCrimes, spawnTierToRequest, weightsChoice } from "./scoring.js";
import {
  barHtml,
  clearAll,
  isOwnElement,
  removeBar,
  renderBar,
  renderFlags,
  IDLE_LIST_SELECTOR,
  renderIdleMembers,
  renderMinimum,
  renderSuggestions,
  settingsHtml,
  spawnHtml,
  staffHtml,
} from "./view.js";

// OC Assistant on your own faction's crimes page. Every slot shows the
// minimum CPR your faction asks for the role; on the Recruiting tab the slot
// where you are most useful is marked, using the faction's settings from
// nuke.family (see docs/oc-assistant-plan.md in the site's repository).
// The faction chooses how much of this its members get (`memberFeatures`):
// with all of it off members get nothing but role weights (if shown), while
// staff keep their flags and the viewer's CPRs are still sent to the site.
// Role weights are their own setting: the faction picks what members start
// with and each member can choose otherwise under the bar's Settings.
//
// Torn lazy-loads the crime list and re-renders it as members join, so the
// page is re-read whenever the list changes. The page is the truth for the
// crimes on it; the site's board (up to five minutes old, cached a minute
// here) only adds the recruiting crimes Torn has not loaded yet, so the best
// slot can be named before the member scrolls to it. Once such a crime loads,
// the page takes over and a slot that has gone is simply no longer suggested.

const RENDER_DEBOUNCE_MS = 150;
// A member is only told to move out of a bad slot while the crime still has
// more than this long to run; near the end it is not worth leaving.
const MOVE_WORTHWHILE_HOURS = 24;

let settingsOpen = false;
// The "ask staff for a crime" button: a request in flight, and its outcome.
const spawnState = { busy: false, message: null, error: false };

// The slot the viewer sits in, as { crime, index }, or null. The page is the
// truth for the crimes on it (a crime the member joined stays on Recruiting
// until it fills); the site's board, a few minutes old, is only asked about
// crimes that are not on the page, which is where a full crime has gone.
// A board crime past its ready time is taken to have run (`probablyRun`).
// Torn does not reliably disable the Join buttons of a member already in a
// crime, so this, not the buttons, is how one is recognised.
function findOwnSlot(pageCrimes, board) {
  const me = String(getUserscriptUsersPlayerId() || "");
  if (!me) return null;

  const onPage = new Set(pageCrimes.map((crime) => String(crime.id)));
  const boardCrimes = ((board && board.crimes) || [])
    .filter((crime) => !onPage.has(String(crime.id)))
    // Past its ready time Torn has run the crime, though the board may not
    // know yet: the member is free to join another.
    .filter((crime) => !probablyRun(crime.ready_at))
    .map((crime) => ({
      id: String(crime.id),
      name: crime.name,
      level: crime.level,
      slots: crime.slots.map((slot) => ({
        name: slot.role,
        occupied: slot.player_id !== null,
        playerId: slot.player_id === null ? null : String(slot.player_id),
        progress: slot.progress || 0,
        cpr: slot.cpr,
      })),
    }));

  for (const crime of [...pageCrimes, ...boardCrimes]) {
    const index = crime.slots.findIndex((slot) => slot.occupied && slot.playerId === me);
    if (index !== -1) return { crime, index };
  }
  return null;
}

// What is wrong with the slot the viewer sits in, judged by the faction's own
// thresholds (never a staff member's), or null.
function ownSlotWarning(own, board, config, rate) {
  if (!own) return null;
  const { crime, index } = own;
  if (crimeHoursLeft(crime) <= MOVE_WORTHWHILE_HOURS) return null;

  const rated = rate([crime], config).crimes[0].slots[index];
  const level = board && board.me ? board.me.level : null;
  const flags = slotFlags(crime, index, rated, level, limitsFor(config));
  if (flags.length === 0) return null;
  return `You are in ${crime.name} as ${crime.slots[index].name}, but: ${flags.map((flag) => flag.title).join(" ")}`;
}

// Whether the cached board was fetched before one of the viewer's crimes
// reached its ready time, and that time has now passed: the copy still has the
// crime running, so it is fetched again without waiting out the minute.
function boardIsBehind(cached) {
  const me = String(getUserscriptUsersPlayerId() || "");
  if (!cached || !me) return false;
  return (cached.board.crimes || []).some(
    (crime) =>
      typeof crime.ready_at === "number" &&
      crime.ready_at * 1000 <= Date.now() &&
      cached.fetchedAt <= crime.ready_at * 1000 &&
      crime.slots.some((slot) => String(slot.player_id) === me),
  );
}

// The page is re-read when the viewer's crime reaches its ready time, so the
// bar moves on without a reload.
let readyTimer = null;
function watchReadyTime(board) {
  if (readyTimer) clearTimeout(readyTimer);
  readyTimer = null;
  const me = String(getUserscriptUsersPlayerId() || "");
  if (!board || !me) return;

  const upcoming = (board.crimes || [])
    .filter((crime) => typeof crime.ready_at === "number" && crime.slots.some((slot) => String(slot.player_id) === me))
    .map((crime) => crime.ready_at * 1000 - Date.now())
    .filter((wait) => wait > 0 && wait < 24 * 3600 * 1000);
  if (upcoming.length === 0) return;
  readyTimer = setTimeout(scheduleRender, Math.min(...upcoming) + 2000);
}

let observer = null;
let observedRoot = null;
let renderTimer = null;
let subscribed = false;

function isOwnFactionCrimesTab() {
  return window.location.search.includes("step=your") && IsPage(PageType.FactionCrimes);
}

let permissionsAsked = false;

function render() {
  const root = document.querySelector(CRIMES_ROOT_SELECTOR);
  if (!root || !isOwnFactionCrimesTab()) return;

  const config = ocConfigStore.data;
  if (!config) {
    clearAll(root);
    return;
  }

  const crimes = readCrimes(root);
  const tab = activeSubTab(root);
  const recruiting = tab === SubTab.Recruiting;
  const active = (recruiting || tab === SubTab.Planning) && crimes.length > 0;
  const joining = joinState(crimes);

  if (recruiting) learnCprs(crimes);
  // Torn's list of members in no crime, at the foot of Recruiting: staff get
  // each one's OC level and time since their last crime from the board.
  const idleList = recruiting && root.querySelector(IDLE_LIST_SELECTOR) !== null;
  // The board serves the crimes Torn has not loaded, the viewer's own slot
  // and (for staff) every member's level. Cached a minute.
  const wantsBoard = active || idleList;
  const cachedNow = wantsBoard ? cachedBoard() : null;
  if (wantsBoard) {
    refreshBoard(boardIsBehind(cachedNow)).then((fresh) => {
      if (fresh) scheduleRender();
    });
  }
  const cached = wantsBoard ? cachedBoard() : null;
  const board = cached ? cached.board : null;
  watchReadyTime(board);

  // In a slot staff would flag, with long enough left to be worth moving:
  // the member is warned and shown better slots even though Torn has the
  // Join buttons disabled until they leave.
  const features = memberFeatures(config);
  const weights = weightsChoice(config, getWeightsPref());
  // A choice made in another faction is dropped: the new faction's applies.
  if (!weights.own && getWeightsPref() !== null && config.faction_id) {
    setWeightsPref(null);
  }
  const own = recruiting ? findOwnSlot(crimes, board) : null;
  const inCrime = own !== null || joining === JoinState.Blocked;
  if (inCrime) markInOc();
  const warning = features.warn && recruiting ? ownSlotWarning(own, board, config, rateCrimes) : null;
  // Slots are ranked whenever the member could act on it: free to join (with
  // an open slot loaded, or none loaded yet but perhaps some further down), or
  // in a slot worth leaving. Whether the ranking is shown is the faction's
  // choice, and the crime request needs it either way.
  const ranking =
    features.enabled &&
    recruiting &&
    crimes.length > 0 &&
    (warning !== null || (!inCrime && (joining === JoinState.Open || joining === JoinState.Full)));
  const suggesting = ranking && features.suggest;

  const elsewhere = ranking && board ? offPageCrimes(board, crimes) : [];
  // The viewer's level, once the board has said: it keeps crimes too far below
  // them from being suggested.
  const myLevel = board && board.me ? board.me.level : null;
  const result = rateCrimes([...crimes, ...elsewhere], config, {
    level: myLevel,
    canAsk: canAskForCrime(myLevel, config),
    stallFill: board && board.me ? board.me.stall_fill : null,
  });

  // Staff are whoever the site sends every member's level to.
  const members = board && board.members ? board.members : null;
  const prefs = members ? getStaffPrefs() : null;
  const limits = limitsFor(config, prefs);
  const counts = {};
  const permissions = cachedPermissions();
  // Staff who have not had their permissions fetched yet (no profile visited
  // since installing): fetch them once, then draw the Fine buttons.
  if (members && permissions === null && !permissionsAsked) {
    permissionsAsked = true;
    getOwnPermissions().then(() => scheduleRender());
  }
  const canFine = Boolean(members) && (permissions || []).includes(FINE_PERMISSION) && allowed("oc.fines");

  for (const crime of result.crimes) {
    if (crime.crime.offPage) continue;
    crime.slots.forEach((rated, index) => {
      renderMinimum(rated, features.minimums, weights.show);
      let flags = [];
      if (members && active && rated.slot.occupied) {
        const member = members[rated.slot.playerId];
        flags = slotFlags(crime.crime, index, rated, member ? member.level : null, limits).filter(
          (flag) => prefs.show[flag.flag],
        );
        for (const flag of flags) counts[flag.flag] = (counts[flag.flag] || 0) + 1;
      }
      renderFlags(rated.slot, flags, canFine && flags.length ? fineOffer(crime.crime, index, rated, flags) : null);
    });
  }

  const suggestions = suggesting ? result.suggestions : [];
  renderSuggestions(root, suggestions);
  renderIdleMembers(root, idleList ? members : null);

  // Staff on the Recruiting sub-tab get the spawn plan beside Torn's spawn
  // buttons (only shown to whoever Torn gives the buttons to), unless they
  // turned it off in Settings: then it is neither fetched nor drawn.
  const spawner = recruiting && members !== null && root.querySelector(SPAWNER_SELECTOR) !== null;
  const planning = spawner && prefs.spawnPlan;
  if (planning) {
    refreshSpawnPlan().then((fresh) => {
      if (fresh) scheduleRender();
    });
  }
  const spawnPlan = planning ? cachedSpawnPlan() : null;
  renderSpawnPlan(root, spawnPlan && !spawnPlan.refused ? spawnPlan.plan : null);
  // The choice is offered beside the spawner, unless the site refused this member the plan.
  const planChoice = spawner && !cachedSpawnPlan()?.refused ? prefs.spawnPlan : null;

  const staff = members && active ? { counts, prefs, factionLimits: limitsFor(config) } : null;
  const settings = settingsHtml({ open: settingsOpen, weights, staff, items: itemSettings(), hint: hintShown(), spawnPlan: planChoice });
  const staffPart = staff ? staffHtml(staff) : "";

  const label = '<span class="nfh-oc-bar-label">OC Assistant</span>';
  let memberPart = "";
  if (features.enabled && recruiting && crimes.length > 0) {
    if (features.suggest) {
      let state;
      // Only worth saying to a member free to join (`elsewhere` is empty otherwise).
      const hiddenStalled = result.hiddenStalled;
      if (suggestions.length > 0) state = { kind: "best", suggestions, warning, hiddenStalled };
      else if (warning) state = { kind: "warning", warning };
      else if (own) state = { kind: "joined", crime: own.crime.name, level: own.crime.level, role: own.crime.slots[own.index].name };
      else if (joining === JoinState.Blocked) state = { kind: "blocked" };
      else if (joining === JoinState.Open && result.withheld > 0) state = { kind: "low", hiddenStalled };
      else if (joining === JoinState.Full) state = { kind: "full", hiddenStalled };
      else state = { kind: "none", hiddenStalled };
      memberPart = barHtml(state);
    } else if (warning) {
      memberPart = barHtml({ kind: "warning", warning });
    }

    // Free to join, but nothing decent at their level anywhere: offer to ask
    // staff for a crime (only if the faction has that switched on).
    const tier =
      !inCrime && joining === JoinState.Open && board && board.me
        ? spawnTierToRequest(result.suggestions, board.me.level, config)
        : null;
    if (tier || spawnState.message) {
      const quiet = features.suggest && suggestions.length === 0 && result.withheld > 0;
      memberPart = (memberPart || label) + spawnHtml({ tier, asked: spawnAskedUntil() > 0, quiet, ...spawnState });
    }
  }
  // With crimes on the page there is always a bar, if only for the Settings
  // button (role weights).
  if (!memberPart && (staffPart || crimes.length > 0)) memberPart = label;

  if (!memberPart) {
    removeBar();
    return;
  }

  // The Settings button goes in the title bar, beside Show me.
  const bar = renderBar(root, memberPart + settings.button + staffPart + settings.panel);
  if (!bar.dataset.nfhBound) {
    bar.dataset.nfhBound = "1";
    bar.addEventListener("change", (event) => {
      const flag = event.target.getAttribute("data-nfh-oc-flag");
      const limit = event.target.getAttribute("data-nfh-oc-limit");
      const item = event.target.getAttribute("data-nfh-oc-item");
      if (item) {
        const items = itemSettings();
        if (!items) return;
        setItemChoice(items.factionId, item, event.target.checked);
        itemSettingsChanged();
      } else if (event.target.hasAttribute("data-nfh-oc-spawn-plan")) {
        setStaffPrefs({ spawnPlan: event.target.checked });
      } else if (event.target.hasAttribute("data-nfh-oc-hint")) {
        setHintShown(event.target.checked);
      } else if (event.target.hasAttribute("data-nfh-oc-weights")) {
        const current = ocConfigStore.data;
        if (!current || !current.faction_id) return;
        setWeightsPref({ show: event.target.checked, factionId: current.faction_id });
      } else if (flag) {
        setStaffPrefs({ show: { ...getStaffPrefs().show, [flag]: event.target.checked } });
      } else if (limit) {
        setStaffPrefs({ [limit]: parseOverride(event.target.value, 1, limit === "levelGap" ? 9 : 168) });
      } else {
        return;
      }
      scheduleRender();
    });
    bar.addEventListener("click", (event) => {
      if (event.target.closest("[data-nfh-oc-settings-toggle]")) {
        settingsOpen = !settingsOpen;
        scheduleRender();
        return;
      }
      if (event.target.closest("[data-nfh-oc-items-reset]")) {
        resetItemChoices();
        itemSettingsChanged();
        scheduleRender();
        return;
      }
      if (event.target.closest("[data-nfh-oc-weights-reset]")) {
        setWeightsPref(null);
        scheduleRender();
        return;
      }
      if (event.target.closest("[data-nfh-oc-spawn]")) {
        if (spawnState.busy) return;
        spawnState.busy = true;
        scheduleRender();
        requestSpawn().then((outcome) => {
          spawnState.busy = false;
          spawnState.message = outcome.message;
          spawnState.error = !outcome.ok;
          scheduleRender();
        });
        return;
      }
      if (!event.target.closest("[data-nfh-oc-show]")) return;
      const best = document.querySelector(`${CRIMES_ROOT_SELECTOR} .nfh-oc-pick--best`);
      if (best) {
        best.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      // The best slot is in a crime Torn has not loaded: go to the end of
      // the list, which is what makes Torn load more.
      const list = document.querySelector(CRIMES_ROOT_SELECTOR);
      if (list) list.scrollIntoView({ behavior: "smooth", block: "end" });
    });
  }
}

// What the "Fine" button on a flagged slot fills into the fine form: the
// flag's reason, this crime, and the figures the page shows right now (the
// site's copy can be minutes old, or gone once the member is removed).
function fineOffer(crime, index, rated, flags) {
  const slot = rated.slot;
  const details = { role: slot.name };
  if (slot.cpr !== null && slot.cpr !== undefined) details.cpr = Math.round(slot.cpr);
  if (rated.minCpr !== null && rated.minCpr !== undefined) details.required_cpr = Math.round(rated.minCpr);
  details.hours_until_role = Math.round(hoursUntilTurn(crime, index) * 10) / 10;
  return {
    playerId: slot.playerId,
    reason: REASON_FOR_FLAG[flags[0].flag] || "",
    crime: { id: crime.id, label: `${crime.name} L${crime.level || "?"} · ${slot.name}` },
    details,
  };
}

function scheduleRender() {
  if (renderTimer) clearTimeout(renderTimer);
  renderTimer = setTimeout(() => {
    renderTimer = null;
    try {
      render();
    } catch (error) {
      console.error("[NFH] OC Assistant failed to render:", error);
    }
  }, RENDER_DEBOUNCE_MS);
}

// Our own chips and tags land inside the list being watched; a mutation made
// only of those must not trigger another render.
function isOwnMutation(mutation) {
  if (isSpawnPlanElement(mutation.target)) return true;
  const nodes = [...mutation.addedNodes, ...mutation.removedNodes];
  return nodes.length > 0 && nodes.every((node) => isOwnElement(node) || isSpawnPlanElement(node));
}

function watch(root) {
  if (observedRoot === root && root.isConnected) return;
  if (observer) observer.disconnect();

  observedRoot = root;
  if (!root.dataset.nfhOcfBound) {
    root.dataset.nfhOcfBound = "1";
    root.addEventListener("click", (event) => {
      const button = event.target.closest("[data-nfh-ocf]");
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      try {
        openFineModal(JSON.parse(button.getAttribute("data-nfh-ocf")));
      } catch (error) {
        console.error("[NFH] Could not open the OC fine form:", error);
      }
    });
  }
  observer = new MutationObserver((mutations) => {
    if (!isOwnFactionCrimesTab()) return;
    if (mutations.every(isOwnMutation)) return;
    scheduleRender();
  });
  observer.observe(root, { childList: true, subtree: true });
  LogInfo("OC Assistant watching the crimes list");
}

function init() {
  if (!isOwnFactionCrimesTab()) return;

  // A store subscription is not page state, so a flag is safe here; the DOM
  // side below is re-checked on every call.
  if (!subscribed) {
    subscribed = true;
    ocConfigStore.subscribe(() => scheduleRender());
    // The OC items choices appear in Settings once /oc/items has answered.
    onItemSettingsChange(() => scheduleRender());
  }

  waitForElm(CRIMES_ROOT_SELECTOR).then((root) => {
    watch(root);
    scheduleRender();
  });
}

export default {
  name: "organized-crimes",
  pages: [PageType.FactionCrimes],
  init,
};
