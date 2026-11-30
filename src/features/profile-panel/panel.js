import { BRAND } from "#brand";
import { waitForElm } from "../../core/dom.js";
import { balanceFlow } from "../../core/flow.js";
import { IsPage, PageType } from "../../core/pages.js";
import { onSettingsChanged, SettingsManager } from "../../core/settings.js";
import { getPlayerId } from "../../core/torn-page.js";

// The profile's one Nuke Family panel (STYLEGUIDE.md, Option A). Features do
// not draw their own boxes on a profile any more: each reports what it has for
// the viewed player with setSection(), and the panel lays it out:
//
// - message boxes at the top (family, shitlisted, a revive contract);
// - a fact row for sections with only a short fact to show ("Shitlist: Not
//   listed", "Reputation: 2 paid revives");
// - a block per section with more to show, flowing into two balanced columns;
// - a compact, read-only view (the member's choice in the settings; full by
//   default) of tags, messages marked keepInCompact and short lines.
//
// A section's spec (all parts optional):
//   order          where it goes (lower first)
//   message        { tone: "danger"|"info"|"success"|"warning", html, keepInCompact }
//   fact           { label, html, action: Element }
//   block          { title, meta, body: Element }  (body is kept, not redrawn)
//   compact        [{ tone, html }]  tags for the compact view
//   compactLine    html for one line under the compact tags
//   flagged        true when the profile needs attention (opens the "Compact
//                  unless flagged" view in full)
// Every html string must already be escaped.

export const PANEL_ID = "nfh-profile-panel";
const ANCHOR = ".profile-wrapper";

const sections = new Map();
const blocks = new Map();
let panel = null;
let panelPlayer = null;
let mounting = null;
let renderQueued = false;
let viewOverride = null;
let settingsOpener = null;

const ICONS = {
  danger: '<path d="M12 5v9"></path><path d="M12 19h.01"></path>',
  warning: '<path d="M12 5v9"></path><path d="M12 19h.01"></path>',
  info: '<path d="M12 5v14"></path><path d="M5 12h14"></path>',
  success: '<path d="M5 12.5l4.5 4.5L19 7.5"></path>',
};

const COG =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"></circle><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"></path></svg>';

onSettingsChanged(() => {
  if (panel && panel.root.isConnected) {
    placePanel(panel.root);
  }
  scheduleRender();
});

// Set (or with null, remove) what a section shows for the viewed player.
export function setSection(key, spec) {
  forgetOtherPlayer();
  if (spec) sections.set(key, spec);
  else sections.delete(key);
  scheduleRender();
}

// The settings window registers how it opens (settings.js).
export function registerSettings(open) {
  settingsOpener = open;
}

// Where the settings window goes, at the top of the panel's body.
export function settingsHost() {
  return panel ? panel.settings : null;
}

// Draw the panel again (the settings window calls this after a change).
export function refreshPanel() {
  scheduleRender();
}

// A profile reached without a reload starts with nothing on it.
function forgetOtherPlayer() {
  const playerId = String(getPlayerId() || "");
  if (panelPlayer !== null && panelPlayer !== playerId) {
    sections.clear();
    blocks.clear();
    viewOverride = null;
    if (panel) panel.root.remove();
    panel = null;
  }
  panelPlayer = playerId;
}

function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  queueMicrotask(async () => {
    renderQueued = false;
    if (!IsPage(PageType.Profile)) return;
    if (!hasContent()) {
      if (panel) panel.root.remove();
      return;
    }
    if (!(await ensurePanel())) return;
    render();
  });
}

function hasContent() {
  for (const spec of sections.values()) {
    if (spec.message || spec.fact || spec.block) return true;
  }
  return false;
}

async function ensurePanel() {
  if (panel && panel.root.isConnected) return true;
  if (panel && !panel.root.isConnected) {
    // Torn redrew the profile: put the same panel back.
    const anchor = document.querySelector(ANCHOR);
    if (anchor) {
      placePanel(panel.root);
      return true;
    }
  }
  if (!mounting) {
    mounting = waitForElm(ANCHOR).then(() => {
      mounting = null;
      if (!panel) panel = buildPanel();
      placePanel(panel.root);
    });
  }
  await mounting;
  return Boolean(panel);
}

// Under Torn's user information and actions, or above them.
function placePanel(root) {
  const anchor = document.querySelector(ANCHOR);
  if (!anchor) return;
  if (SettingsManager.getPanelPlacement() === "above") {
    if (anchor.previousElementSibling !== root) anchor.insertAdjacentElement("beforebegin", root);
  } else if (anchor.nextElementSibling !== root) {
    anchor.insertAdjacentElement("afterend", root);
  }
}

function buildPanel() {
  const root = document.createElement("section");
  root.id = PANEL_ID;
  root.className = "nfh-panel nfh-pp";
  root.setAttribute("aria-label", BRAND.panel);
  root.innerHTML = `
    <div class="nfh-panel__title title-black top-round">
      <span>${BRAND.panel}</span>
      <span class="nfh-panel__tools">
        <button type="button" class="nfh-icon-btn" data-pp="view" aria-pressed="false">Compact</button>
        <button type="button" class="nfh-icon-btn" data-pp="settings" aria-label="Panel settings" title="Panel settings">${COG}</button>
      </span>
    </div>
    <div class="nfh-panel__body">
      <div class="nfh-pp-settings" hidden></div>
      <div class="nfh-pp-messages"></div>
      <div class="nfh-pp-compact" hidden></div>
      <div class="nfh-facts nfh-pp-facts" hidden></div>
      <div class="nfh-flow nfh-pp-flow"></div>
    </div>`;
  const view = root.querySelector('[data-pp="view"]');
  view.addEventListener("click", () => {
    viewOverride = !root.classList.contains("nfh-panel--compact");
    render();
  });
  root.querySelector('[data-pp="settings"]').addEventListener("click", () => {
    if (settingsOpener) settingsOpener();
  });
  // Torn's three page widths: crossing into the phone layout changes the
  // number of columns.
  if (typeof ResizeObserver === "function") {
    let width = 0;
    new ResizeObserver(() => {
      if (root.clientWidth === width) return;
      width = root.clientWidth;
      layoutBlocks();
    }).observe(root);
  }
  return {
    root,
    view,
    settings: root.querySelector(".nfh-pp-settings"),
    messages: root.querySelector(".nfh-pp-messages"),
    compact: root.querySelector(".nfh-pp-compact"),
    facts: root.querySelector(".nfh-pp-facts"),
    flow: root.querySelector(".nfh-pp-flow"),
  };
}

function ordered() {
  return [...sections.entries()].sort((a, b) => (a[1].order ?? 50) - (b[1].order ?? 50));
}

function render() {
  if (!panel) return;
  const list = ordered();

  panel.messages.replaceChildren(
    ...list.filter(([, spec]) => spec.message).map(([key, spec]) => messageElement(key, spec.message)),
  );

  const facts = list.filter(([, spec]) => spec.fact);
  panel.facts.hidden = facts.length === 0;
  panel.facts.replaceChildren(...facts.flatMap(([key, spec]) => factElements(key, spec.fact)));

  // Compact first: the blocks are measured to balance the columns, and a
  // hidden flow measures nothing.
  renderCompact(list);
  renderBlocks(list);
}

function messageElement(key, message) {
  const element = document.createElement("div");
  element.className = `nfh-msg nfh-msg--${message.tone} nfh-pp-msg${message.keepInCompact ? " nfh-pp-msg--keep" : ""}`;
  element.dataset.section = key;
  element.innerHTML = `<span class="nfh-msg__mark"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[message.tone] || ICONS.info}</svg></span><span class="nfh-msg__text">${message.html}</span>`;
  return element;
}

function factElements(key, fact) {
  const cell = document.createElement("div");
  cell.className = "nfh-fact";
  cell.dataset.section = key;
  cell.innerHTML = `<span class="nfh-fact__label"></span><span class="nfh-fact__value">${fact.html}</span>`;
  cell.querySelector(".nfh-fact__label").textContent = fact.label;
  if (!fact.action) return [cell];
  const action = document.createElement("div");
  action.className = "nfh-fact nfh-fact--action";
  action.dataset.section = key;
  action.appendChild(fact.action);
  return [cell, action];
}

function renderBlocks(list) {
  const wanted = list.filter(([, spec]) => spec.block);
  const keys = new Set(wanted.map(([key]) => key));
  for (const [key, block] of blocks) {
    if (!keys.has(key)) {
      block.element.remove();
      blocks.delete(key);
    }
  }
  for (const [key, spec] of wanted) {
    const block = blocks.get(key) || createBlock(key);
    block.title.textContent = spec.block.title;
    block.meta.textContent = spec.block.meta || "";
    if (block.content !== spec.block.body) {
      block.body.replaceChildren(spec.block.body);
      block.content = spec.block.body;
    }
  }
  layoutBlocks();
}

// Deal the blocks out into two balanced columns (one on a phone).
function layoutBlocks() {
  if (!panel) return;
  const order = ordered()
    .filter(([, spec]) => spec.block)
    .map(([key]) => blocks.get(key)?.element)
    .filter(Boolean);
  balanceFlow(panel.flow, order);
}

function createBlock(key) {
  const element = document.createElement("div");
  element.className = "nfh-block nfh-pp-block";
  element.dataset.section = key;
  const collapsed = SettingsManager.isRememberCollapsed() && SettingsManager.getCollapsedSections().includes(key);
  element.innerHTML = `
    <button type="button" class="nfh-block__head nfh-block__head--toggle" aria-expanded="${collapsed ? "false" : "true"}">
      <span class="nfh-pp-block-title"></span><span class="nfh-block__meta"></span>
    </button>
    <div class="nfh-pp-block-body"${collapsed ? " hidden" : ""}></div>`;
  const head = element.querySelector(".nfh-block__head");
  const body = element.querySelector(".nfh-pp-block-body");
  head.addEventListener("click", () => {
    const open = head.getAttribute("aria-expanded") !== "true";
    head.setAttribute("aria-expanded", String(open));
    body.hidden = !open;
    if (SettingsManager.isRememberCollapsed()) SettingsManager.setSectionCollapsed(key, !open);
    layoutBlocks();
  });
  const block = {
    element,
    title: element.querySelector(".nfh-pp-block-title"),
    meta: element.querySelector(".nfh-block__meta"),
    body,
    content: null,
  };
  blocks.set(key, block);
  return block;
}

function isCompact(list) {
  if (viewOverride !== null) return viewOverride;
  const view = SettingsManager.getPanelView();
  if (view === "compact") return true;
  if (view === "auto") return !list.some(([, spec]) => spec.flagged);
  return false;
}

function renderCompact(list) {
  const compact = isCompact(list);
  panel.root.classList.toggle("nfh-panel--compact", compact);
  panel.view.textContent = compact ? "Expand" : "Compact";
  panel.view.setAttribute("aria-pressed", String(compact));
  panel.compact.hidden = !compact;
  if (!compact) return;

  const tags = list.flatMap(([, spec]) => spec.compact || []);
  const lines = list.map(([, spec]) => spec.compactLine).filter(Boolean);
  const kept = list.some(([, spec]) => spec.message && spec.message.keepInCompact);
  let html = "";
  if (tags.length) {
    html += `<div class="nfh-pp-tags">${tags.map((tag) => `<span class="nfh-tag${tag.tone ? ` nfh-tag--${tag.tone}` : ""}">${tag.html}</span>`).join("")}</div>`;
  } else if (!kept) {
    html += `<div class="nfh-pp-tags"><span class="nfh-tag">Nothing on record</span></div>`;
  }
  html += lines.map((line) => `<div class="nfh-pp-line">${line}</div>`).join("");
  panel.compact.innerHTML = html;
  panel.compact.hidden = html === "";
}
