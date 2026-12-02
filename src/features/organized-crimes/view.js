import { escapeHtml } from "../../core/dom.js";
import { Flag, FLAG_LABELS, idleBadge } from "./flags.js";
import { describeWait, Rank, SlotStatus } from "./scoring.js";

// Everything the feature draws on the crimes page: a minimum-CPR line under
// each slot's header (the header itself is too narrow: anything added there
// truncates the role name), a tag and outline on the suggested slots, and a summary bar
// above the list. Every function here is an upsert that only touches the DOM
// when something changed: Torn's list re-renders often, and our own writes
// must not feed the observer that watches it.

export const BAR_ID = "nfh-oc-bar";
const CHIP_CLASS = "nfh-oc-min";
const TAG_CLASS = "nfh-oc-tag";
const PICK_CLASS = "nfh-oc-pick";
const FLAGS_CLASS = "nfh-oc-flags";
const IDLE_CLASS = "nfh-oc-idle";

// Each kind of flag gets its own symbol as well as its own colour, so they
// can be told apart without relying on colour.
const FLAG_SYMBOLS = { [Flag.Unqualified]: "\u2716", [Flag.Unproductive]: "\u23F3", [Flag.UnderLevel]: "\u2B07" };

const CHIP_STATES = ["ok", "below", "filled", "weight"];

function chipFor(rated) {
  const { slot, minCpr, weight, status, assumed } = rated;
  if (minCpr === null) return null;

  const weightNote =
    (weight === null
      ? " How much this role matters is not known yet."
      : ` This role carries ${weight.toFixed(1)}% of the crime's outcome.`) +
    (assumed ? " Your faction has not set a minimum for it, so this is the usual one for the crime's level." : "");
  switch (status) {
    case SlotStatus.Eligible:
      return {
        state: "ok",
        title: `Your CPR of ${slot.cpr} meets your faction's minimum of ${minCpr} for this role.${weightNote}`,
      };
    case SlotStatus.Below:
      return {
        state: "below",
        title: `Your CPR of ${slot.cpr} is below your faction's minimum of ${minCpr} for this role.${weightNote}`,
      };
    case SlotStatus.Filled:
      return { state: "filled", title: `Your faction's minimum CPR for this role is ${minCpr}.${weightNote}` };
    default:
      return null;
  }
}

// The weight on its own, for a role whose minimum is hidden.
function weightChipFor(rated) {
  if (rated.weight === null) return null;
  const weight = `${rated.weight.toFixed(1)}%`;
  return { state: "weight", html: `Weight ${weight}`, title: `This role carries ${weight} of the crime's outcome.` };
}

// The line under a slot's header: "Min CPR 63", "Min CPR 63 · 13.5%" with
// weights on, "Weight 13.5%" with only weights, or nothing.
export function renderMinimum(rated, showMinimum = true, showWeight = false) {
  const { slot, minCpr, weight } = rated;
  const existing = slot.el.querySelector(`:scope > .${CHIP_CLASS}`);
  let chip = null;
  if (showMinimum) {
    chip = chipFor(rated);
    if (chip) {
      chip.html = `Min CPR ${escapeHtml(minCpr)}`;
      if (showWeight && weight !== null) {
        chip.html += ` <span class="${CHIP_CLASS}-weight">&middot; ${weight.toFixed(1)}%</span>`;
      }
    }
  } else if (showWeight) {
    chip = weightChipFor(rated);
  }

  if (!chip) {
    if (existing) existing.remove();
    return;
  }

  const element = existing || document.createElement("div");
  if (element.dataset.nfhHtml !== chip.html) {
    element.dataset.nfhHtml = chip.html;
    element.innerHTML = chip.html;
  }
  if (element.title !== chip.title) element.title = chip.title;
  element.classList.add(CHIP_CLASS);
  for (const state of CHIP_STATES) {
    element.classList.toggle(`${CHIP_CLASS}--${state}`, state === chip.state);
  }
  if (!existing) slot.headerEl.insertAdjacentElement("afterend", element);
}

// The flags under a filled slot (staff only). An empty list removes them.
// `fineOffer`, for staff who may give OC fines, adds a "Fine" button that
// opens the fine form with the flag's reason and the slot's figures filled in.
export function renderFlags(slot, flags, fineOffer = null) {
  const existing = slot.el.querySelector(`:scope > .${FLAGS_CLASS}`);
  if (flags.length === 0) {
    if (existing) existing.remove();
    return;
  }

  const html = flags
    .map(
      (flag) =>
        `<span class="nfh-oc-flag nfh-oc-flag--${flag.flag}" title="${escapeHtml(`${FLAG_LABELS[flag.flag]}: ${flag.title}`)}">` +
        `<span aria-hidden="true">${FLAG_SYMBOLS[flag.flag]}</span> ${escapeHtml(flag.text)}</span>`,
    )
    .join("") +
    (fineOffer
      ? `<button type="button" class="nfh-oc-flag nfh-ocf-flag-btn" data-nfh-ocf="${escapeHtml(JSON.stringify(fineOffer))}" title="Give this member an OC fine">⚖ Fine</button>`
      : "");

  const element = existing || document.createElement("div");
  if (element.dataset.nfhHtml !== html) {
    element.dataset.nfhHtml = html;
    element.innerHTML = html;
  }
  if (!existing) {
    element.className = FLAGS_CLASS;
    const anchor = slot.el.querySelector(`:scope > .${CHIP_CLASS}`) || slot.headerEl;
    anchor.insertAdjacentElement("afterend", element);
  }
}

const FLAG_KINDS = [Flag.Unqualified, Flag.Unproductive, Flag.UnderLevel];

// The staff part of the bar: how many of each flag are on the page, then
// `after` (the Settings button) on the same line.
// `staff` is { counts, prefs, factionLimits }.
export function staffHtml(staff, after = "") {
  const shown = FLAG_KINDS.filter((kind) => staff.prefs.show[kind]);
  const summary =
    shown.length === 0
      ? "all hidden"
      : shown.map((kind) => `${staff.counts[kind] || 0} ${FLAG_LABELS[kind].toLowerCase()}`).join(", ");
  return `<span class="nfh-oc-staff"><span class="nfh-oc-bar-muted">Staff flags on this page:</span> ${escapeHtml(summary)} ${after}</span>`;
}

// Which flags to show and the staff member's own thresholds.
function staffSettingsHtml(staff) {
  const toggles = FLAG_KINDS.map(
    (kind) =>
      `<label class="nfh-oc-staff-option"><input type="checkbox" data-nfh-oc-flag="${kind}"${staff.prefs.show[kind] ? " checked" : ""}> ` +
      `<span class="nfh-oc-flag nfh-oc-flag--${kind}"><span aria-hidden="true">${FLAG_SYMBOLS[kind]}</span> ${FLAG_LABELS[kind]}</span></label>`,
  ).join("");
  const override = (name, label, value, fallback) =>
    `<label class="nfh-oc-staff-option">${label} ` +
    `<input type="number" min="1" class="nfh-oc-staff-number" data-nfh-oc-limit="${name}" value="${escapeHtml(value ?? "")}" placeholder="${escapeHtml(fallback)}"></label>`;
  return (
    '<div class="nfh-oc-settings-group"><span class="nfh-oc-settings-heading">Staff flags</span>' +
    toggles +
    override("thresholdHours", "Not productive after (hours)", staff.prefs.thresholdHours, staff.factionLimits.thresholdHours) +
    override("levelGap", "Under-levelled from (levels below)", staff.prefs.levelGap, staff.factionLimits.levelGap) +
    '<span class="nfh-oc-bar-muted">Leave a number blank to use your faction\'s. These choices are yours alone.</span></div>'
  );
}

const ITEM_OPTIONS = [
  ["missing", "Missing items", [["missing_panel", "In the OC Items panel"], ["missing_tags", "Tagged Need on the armoury"]]],
  ["retrieve", "Loaned, not needed", [["retrieve_panel", "In the OC Items panel"], ["retrieve_tags", "Tagged Retrieve on the armoury"]]],
];

// For OC staff: where the required items help shows each kind (`items` is
// itemSettings() from oc-items). A kind the faction switched off isn't offered.
function itemSettingsHtml(items) {
  const on = (value) => (value ? "on" : "off");
  const groups = ITEM_OPTIONS.filter(([kind]) => items.kinds[kind])
    .map(
      ([, title, options]) =>
        `<span class="nfh-oc-bar-muted">${title}:</span>` +
        options
          .map(
            ([key, label]) =>
              `<label class="nfh-oc-staff-option" title="Your faction's default: ${on(items.defaults[key])}"><input type="checkbox" data-nfh-oc-item="${key}"${items.show[key] ? " checked" : ""}> ${label}</label>`,
          )
          .join(""),
    )
    .join("");
  if (!groups) return "";
  const note = items.changed
    ? `You changed these; your faction's defaults are shown on hover. <button type="button" class="nfh-oc-link-button" data-nfh-oc-items-reset>Use your faction's choices</button>`
    : "Your faction's defaults. Changes are yours alone, in this browser.";
  return `<div class="nfh-oc-settings-group"><span class="nfh-oc-settings-heading">OC items</span>${groups}<span class="nfh-oc-bar-muted">${note}</span></div>`;
}

// The Settings button, and its panel when open: the role weights choice
// (`weights` is weightsChoice()'s answer) and, for staff, the flag settings
// and where OC items show (`items`, or null). `hint` is whether the sidebar's
// "No OC" chip is on (null leaves the choice out), and `spawnPlan` whether the
// spawn plan is on (null leaves it out).
// Returns { button, panel }.
export function settingsHtml({ open, weights, staff, items = null, hint = null, spawnPlan = null }) {
  const button =
    `<button type="button" class="nfh-oc-bar-button" data-nfh-oc-settings-toggle ` +
    `aria-expanded="${open ? "true" : "false"}">Settings</button>`;
  if (!open) return { button, panel: "" };

  const faction = `Your faction ${weights.factionShows ? "shows" : "hides"} them by default.`;
  const note = weights.own
    ? `You changed this. ${faction} <button type="button" class="nfh-oc-link-button" data-nfh-oc-weights-reset>Use your faction's choice</button>`
    : faction;
  const weightsGroup =
    '<div class="nfh-oc-settings-group">' +
    `<label class="nfh-oc-staff-option"><input type="checkbox" data-nfh-oc-weights${weights.show ? " checked" : ""}> Show role weights</label>` +
    `<span class="nfh-oc-bar-muted">${note}</span></div>`;
  const hintGroup =
    hint === null
      ? ""
      : '<div class="nfh-oc-settings-group">' +
        `<label class="nfh-oc-staff-option"><input type="checkbox" data-nfh-oc-hint${hint ? " checked" : ""}> Show "No OC" in the sidebar</label>` +
        `<span class="nfh-oc-bar-muted">A small reminder beside My Faction while you're not in a crime. In this browser only.</span></div>`;

  const planGroup =
    spawnPlan === null
      ? ""
      : '<div class="nfh-oc-settings-group"><span class="nfh-oc-settings-heading">Spawn plan</span>' +
        `<label class="nfh-oc-staff-option"><input type="checkbox" data-nfh-oc-spawn-plan${spawnPlan ? " checked" : ""}> Show the spawn plan</label>` +
        `<span class="nfh-oc-bar-muted">What to spawn under Torn's spawn buttons, and the badges on them. Your choice alone, in this browser.</span></div>`;

  return {
    button,
    panel: `<div class="nfh-oc-staff-panel">${weightsGroup}${hintGroup}${planGroup}${staff ? staffSettingsHtml(staff) : ""}${items ? itemSettingsHtml(items) : ""}</div>`,
  };
}

const TAG_TEXT = { [Rank.Best]: "Best for you", [Rank.Good]: "Good for you" };
// A slot with something wrong with it is the best there is, not a good one.
const TAG_TEXT_FLAWED = { [Rank.Best]: "Best available", [Rank.Good]: "Also available" };

// What is wrong with a suggested slot, as the flags staff would put on a
// member who took it: [{ flag, text, title }]. Empty for a slot with nothing
// against it.
export function suggestionCaveats(suggestion) {
  const caveats = [];
  if (!suggestion.productive) {
    caveats.push({
      flag: Flag.Unproductive,
      text: `${Math.round(suggestion.waitHours)}h wait`,
      title:
        `Your planning would start ${describeWait(suggestion.waitHours)}, later than the ` +
        `${suggestion.thresholdHours} hours that count as productive.`,
    });
  }
  if (suggestion.belowLevel) {
    caveats.push({
      flag: Flag.UnderLevel,
      text: "Below your level",
      title: `This crime is below your level (${suggestion.memberLevel}).`,
    });
  }
  return caveats;
}

function waitSentence(suggestion) {
  if (suggestion.stalled) {
    return "Everyone in it has finished planning, so it is stalled until its open slots are filled. Your planning would start now.";
  }
  if (suggestion.fillsStall) {
    return `It stalls ${describeWait(suggestion.waitHours)} unless someone joins, and your planning would start then.`;
  }
  return `Your planning would start ${describeWait(suggestion.waitHours)}.`;
}

// Why a crime below the member's level is suggested anyway (the faction's
// "Prefer filling stalled crimes even if lower level" setting).
const FILL_BELOW_TEXT =
  "It is below your level, but your faction would rather you fill it than leave it stalled: nobody at its level is expected to be free soon.";

// Why a slot is tagged. Where productive days do not count, the wait is
// beside the point.
function tagTitle(suggestion) {
  const caveats = suggestionCaveats(suggestion);
  if (caveats.length > 0) return caveats.map((caveat) => caveat.title).join(" ");
  if (suggestion.fillsBelow) return `${waitSentence(suggestion)} ${FILL_BELOW_TEXT}`;
  if (suggestion.stalled || suggestion.fillsStall) return waitSentence(suggestion);
  return suggestion.pooled === false
    ? "Productive days do not count at this level, so this goes on your CPR and how close the crime is to full."
    : waitSentence(suggestion);
}

// Outline and tag the suggested slots, and clear the marks from any slot that
// is no longer suggested.
export function renderSuggestions(root, suggestions) {
  // A suggestion for a crime Torn has not loaded yet has no element to mark.
  const wanted = new Map(
    suggestions
      .filter((suggestion) => suggestion.rated.slot.el)
      .map((suggestion) => [suggestion.rated.slot.el, suggestion]),
  );

  for (const marked of root.querySelectorAll(`.${PICK_CLASS}`)) {
    if (wanted.has(marked)) continue;
    marked.classList.remove(PICK_CLASS, `${PICK_CLASS}--best`, `${PICK_CLASS}--good`);
    const tag = marked.querySelector(`:scope > .${TAG_CLASS}`);
    if (tag) tag.remove();
  }

  for (const [slotEl, suggestion] of wanted) {
    slotEl.classList.add(PICK_CLASS);
    slotEl.classList.toggle(`${PICK_CLASS}--best`, suggestion.rank === Rank.Best);
    slotEl.classList.toggle(`${PICK_CLASS}--good`, suggestion.rank === Rank.Good);

    let tag = slotEl.querySelector(`:scope > .${TAG_CLASS}`);
    if (!tag) {
      tag = document.createElement("div");
      tag.className = TAG_CLASS;
      slotEl.prepend(tag);
    }
    const caveats = suggestionCaveats(suggestion);
    const html =
      escapeHtml((caveats.length > 0 ? TAG_TEXT_FLAWED : TAG_TEXT)[suggestion.rank]) +
      caveats
        .map(
          (caveat) =>
            `<span class="nfh-oc-flag nfh-oc-flag--${caveat.flag}"><span aria-hidden="true">${FLAG_SYMBOLS[caveat.flag]}</span> ${escapeHtml(caveat.text)}</span>`,
        )
        .join("");
    if (tag.dataset.nfhHtml !== html) {
      tag.dataset.nfhHtml = html;
      tag.innerHTML = html;
    }
    const title = tagTitle(suggestion);
    if (tag.title !== title) tag.title = title;
  }
}

// The "ask staff for a crime" part of the bar. `spawn` is
// { tier, asked, busy, message, error, quiet }; `quiet` leaves out the reason,
// for when the bar has just given it.
export function spawnHtml(spawn) {
  if (spawn.message) {
    return `<span class="nfh-oc-spawn${spawn.error ? " nfh-oc-bar-warning" : ""}">${escapeHtml(spawn.message)}</span>`;
  }
  if (spawn.asked) {
    return '<span class="nfh-oc-spawn nfh-oc-bar-muted">You have asked staff for a crime. You can ask again later.</span>';
  }
  return (
    `<span class="nfh-oc-spawn">${spawn.quiet ? "" : '<span class="nfh-oc-bar-muted">Nothing decent is open at your level.</span> '}` +
    `<button type="button" class="nfh-oc-bar-button" data-nfh-oc-spawn${spawn.busy ? " disabled" : ""}>` +
    `${spawn.busy ? "Asking..." : `Ask staff for a level ${escapeHtml(spawn.tier)} crime`}</button></span>`
  );
}

// Stalled crimes further down that might suit the member, though we do not
// know their CPR for the open roles yet (`hiddenStalled` from rateCrimes).
function stalledHint(count) {
  if (!count) return "";
  const crimes = count === 1 ? "1 stalled crime further down the list has" : `${count} stalled crimes further down the list have`;
  return (
    ` <span class="nfh-oc-bar-muted" data-nfh-oc-stalled-hint>${escapeHtml(crimes)} an open slot your CPR is not known for yet. ` +
    "Scroll down to check it.</span>"
  );
}

// One line above the crime list saying where to go. `state` is one of:
//   { kind: "best", suggestions, warning }  there is a slot to recommend;
//                                  `warning` (optional) is what is wrong with
//                                  the slot the member already sits in
//   { kind: "warning", warning }   what is wrong with the member's own slot, for
//                                  a faction that warns but does not suggest
//   { kind: "none" }               open slots, but none the member qualifies for
//   { kind: "low" }                the member qualifies only for slots in crimes
//                                  below their level, and can ask staff for one
//   { kind: "joined", crime, level, role }  the member is in a crime already,
//                                  in a slot there is nothing wrong with
//   { kind: "blocked" }            Torn is not letting the member join anything
//   { kind: "full" }               no open slot is loaded
// "best", "none", "low" and "full" may carry `hiddenStalled` (stalledHint).
export function barHtml(state) {
  const label = '<span class="nfh-oc-bar-label">OC Assistant</span>';

  if (state.kind === "best") {
    const [best, ...rest] = state.suggestions;
    const { slot, minCpr } = best.rated;
    const others = rest.filter((suggestion) => !suggestion.crime.offPage);
    const flawed = suggestionCaveats(best).length > 0;
    const more =
      others.length > 0
        ? ` <span class="nfh-oc-bar-muted">${others.length} other ${flawed ? "" : "good "}slot${others.length === 1 ? " is" : "s are"} marked below.</span>`
        : "";
    const unweighted =
      best.rated.weight === null
        ? ' <span class="nfh-oc-bar-muted">This crime is too new to have role weights, so this goes on your CPR and its level alone.</span>'
        : "";
    const offPage = best.crime.offPage
      ? ' <span class="nfh-oc-bar-muted">It is further down the list and may have been taken in the last few minutes.</span>'
      : "";
    const late = best.productive
      ? ""
      : ` <strong class="nfh-oc-bar-warning">That is later than the ${escapeHtml(best.thresholdHours)} hours that count as productive,</strong>` +
        ' <span class="nfh-oc-bar-muted">but nothing open would start you sooner.</span>';
    let belowLevel = best.belowLevel
      ? ` <strong class="nfh-oc-bar-warning">This crime is below your level (${escapeHtml(best.memberLevel)}).</strong>`
      : "";
    if (best.fillsBelow) belowLevel = ` <span class="nfh-oc-bar-muted" data-nfh-oc-fill-below>${escapeHtml(FILL_BELOW_TEXT)}</span>`;
    let lead = flawed ? "Best slot available: " : "Best slot for you: ";
    if (state.warning) {
      lead = `<strong class="nfh-oc-bar-warning">${escapeHtml(state.warning)}</strong> ${flawed ? "The best slot available: " : "A better slot: "}`;
    }
    return (
      `${label}<span class="nfh-oc-bar-text">${lead}` +
      `<strong>${escapeHtml(best.crime.name)}</strong> (level ${escapeHtml(best.crime.level ?? "?")}), ` +
      `<strong>${escapeHtml(slot.name)}</strong>. ` +
      `Your CPR is ${escapeHtml(slot.cpr)} and the minimum is ${escapeHtml(minCpr)}. ` +
      `${best.pooled === false && !best.stalled && !best.fillsStall ? "" : escapeHtml(waitSentence(best))}${late}${belowLevel}${unweighted}${offPage}${more}${stalledHint(state.hiddenStalled)}</span>` +
      `<button type="button" class="nfh-oc-bar-button" data-nfh-oc-show>${best.crime.offPage ? "Scroll down" : "Show me"}</button>`
    );
  }

  if (state.kind === "joined") {
    return (
      `${label}<span class="nfh-oc-bar-text">You are in <strong>${escapeHtml(state.crime)}</strong> ` +
      `(level ${escapeHtml(state.level ?? "?")}) as <strong>${escapeHtml(state.role)}</strong>, so no other slot is suggested.</span>`
    );
  }

  if (state.kind === "warning") {
    return `${label}<span class="nfh-oc-bar-text"><strong class="nfh-oc-bar-warning">${escapeHtml(state.warning)}</strong></span>`;
  }

  const messages = {
    none:
      "None of the open slots loaded so far meets your faction's minimum CPR for you. " +
      "Scroll down to load more crimes.",
    blocked:
      "Torn is not letting you join a crime right now (you are probably already in one), " +
      "so no slot is suggested.",
    full: "No open slot is loaded yet. Scroll down to load more crimes.",
    low: "The open slots you qualify for are all in crimes below your level, so none is suggested.",
  };
  const hint = state.kind === "blocked" ? "" : stalledHint(state.hiddenStalled);
  return `${label}<span class="nfh-oc-bar-text">${messages[state.kind]}${hint}</span>`;
}

// Put the bar just above Torn's crimes app, outside the part Torn re-renders.
export function renderBar(root, html) {
  let bar = document.getElementById(BAR_ID);
  if (!bar) {
    bar = document.createElement("div");
    bar.id = BAR_ID;
    bar.className = "nfh-oc-bar";
    root.parentElement.insertBefore(bar, root);
  }
  if (bar.dataset.nfhHtml !== html) {
    bar.dataset.nfhHtml = html;
    bar.innerHTML = html;
  }
  return bar;
}

export function removeBar() {
  const bar = document.getElementById(BAR_ID);
  if (bar) bar.remove();
}

// Take everything this feature drew back off the page.
export function clearAll(root) {
  removeBar();
  renderSuggestions(root, []);
  for (const ours of root.querySelectorAll(`.${CHIP_CLASS}, .${FLAGS_CLASS}, .${IDLE_CLASS}`)) ours.remove();
}

// Torn's "There are N faction members who are not currently participating in
// any scenarios" box at the foot of the list.
export const IDLE_LIST_SELECTOR = '[class^="notInvolvedMembers___"]';

function idleHtml(badge) {
  let html = `<span class="${IDLE_CLASS}-level" title="${escapeHtml(badge.levelTitle)}">${escapeHtml(badge.level)}</span>`;
  if (badge.idle) {
    html += `<span class="${IDLE_CLASS}-time ${IDLE_CLASS}-time--${badge.tone}" title="${escapeHtml(badge.idleTitle)}">${escapeHtml(badge.idle)}</span>`;
  }
  return html;
}

// A small "L6 · 2d" line under each name in that box: the member's OC level
// and how long since their last crime, from the site's board (staff only).
// `members` null takes them all away. Rewritten only when the text changed.
export function renderIdleMembers(root, members, nowMs = Date.now()) {
  const list = root.querySelector(IDLE_LIST_SELECTOR);
  if (!list) return;
  for (const link of list.querySelectorAll('a[href*="XID="]')) {
    const match = /XID=(\d+)/.exec(link.getAttribute("href") || "");
    const badge = members && match ? idleBadge(members[match[1]], nowMs) : null;
    let el = link.nextElementSibling && link.nextElementSibling.classList.contains(IDLE_CLASS) ? link.nextElementSibling : null;
    if (!badge) {
      if (el) el.remove();
      continue;
    }
    const html = idleHtml(badge);
    if (!el) {
      el = document.createElement("span");
      el.className = IDLE_CLASS;
      link.after(el);
    }
    if (el.dataset.nfhHtml !== html) {
      el.dataset.nfhHtml = html;
      el.innerHTML = html;
    }
  }
}

// True for an element this feature injected.
export function isOwnElement(node) {
  return (
    node.nodeType === Node.ELEMENT_NODE &&
    (node.classList.contains(CHIP_CLASS) ||
      node.classList.contains(TAG_CLASS) ||
      node.classList.contains(FLAGS_CLASS) ||
      node.classList.contains(IDLE_CLASS) ||
      node.id === BAR_ID)
  );
}
