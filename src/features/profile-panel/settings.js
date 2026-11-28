import { escapeHtml } from "../../core/dom.js";
import { SettingsManager } from "../../core/settings.js";
import { cachedPermissions, onPermissionsRefreshed, onUserRoleRefreshed, RECRUITING_PERMISSION } from "../../core/user.js";
import { applyActiveContractSetting } from "../contracts.js";
import { FINE_PERMISSION } from "../oc-fines/index.js";
import { applyReputationSetting } from "../reputation.js";
import { categoriesStore } from "../shitlist/data.js";
import { refreshPanel, registerSettings, settingsHost } from "./panel.js";

// The panel's settings, opened from the cog in its title bar. Drawn afresh
// each time it opens: the member's faction and permissions are fetched in the
// background and may have arrived since.

const REPUTATION_LOCKED =
  "Always on: you can check recruiting scores, and the score is in this panel.";
const CONTRACT_LOCKED = "Always on: your faction revives, and this says whether a revive is paid.";

const PLACEMENTS = [
  ["under", "Under the user information"],
  ["above", "Above the user information"],
];
const VIEWS = [
  ["full", "Full"],
  ["compact", "Compact"],
  ["auto", "Compact unless flagged"],
];

registerSettings(toggleSettings);

// The member's faction and permissions decide what is locked or offered;
// draw an open window again when they arrive.
function redrawIfOpen() {
  const host = settingsHost();
  if (host && !host.hidden) host.innerHTML = settingsHtml();
}
onUserRoleRefreshed(redrawIfOpen);
onPermissionsRefreshed(redrawIfOpen);

function toggleSettings() {
  const host = settingsHost();
  if (!host) return;
  if (!host.hidden) {
    host.hidden = true;
    host.replaceChildren();
    return;
  }
  host.innerHTML = settingsHtml();
  host.hidden = false;
  host.querySelector("select, input")?.focus();
}

function options(list, chosen) {
  return list
    .map(([value, label]) => `<option value="${value}"${value === chosen ? " selected" : ""}>${escapeHtml(label)}</option>`)
    .join("");
}

function check({ key, label, hint, checked, locked, className = "" }) {
  return `<label class="nfh-pp-check ${className}"${locked ? ` title="${escapeHtml(hint)}"` : ""}>
    <input type="checkbox" data-pps="${key}"${checked ? " checked" : ""}${locked ? " disabled" : ""}>
    <span><span class="nfh-pp-check__label">${escapeHtml(label)}</span>${hint ? `<span class="nfh-pp-hint${locked ? " nfh-setting-note" : ""}">${escapeHtml(hint)}</span>` : ""}</span>
  </label>`;
}

function settingsHtml() {
  const permissions = cachedPermissions() || [];
  const reputationLocked = SettingsManager.isReputationLocked();
  const contractLocked = SettingsManager.isActiveContractLocked();

  const sections = [
    check({ key: "section:shitlist", label: "Shitlist", hint: "Faction bans always show", checked: SettingsManager.isSectionOn("shitlist") }),
    check({
      key: "reputation",
      label: "Reputation",
      hint: reputationLocked ? REPUTATION_LOCKED : "",
      checked: SettingsManager.isReputationVisible(),
      locked: reputationLocked,
      className: "nfh-reputation-setting",
    }),
    check({
      key: "contract",
      label: "Revive contracts, here and in the hospital list",
      hint: contractLocked ? CONTRACT_LOCKED : "",
      checked: SettingsManager.isActiveContractVisible(),
      locked: contractLocked,
      className: "nfh-contract-setting",
    }),
  ];
  if (permissions.includes(RECRUITING_PERMISSION)) {
    sections.push(
      check({ key: "section:recruiting", label: "Recruiting score, attempts and staff notes", hint: "Staff only", checked: SettingsManager.isSectionOn("recruiting") }),
    );
  }
  if (permissions.includes(FINE_PERMISSION)) {
    sections.push(
      check({ key: "section:ocFines", label: "OC fines", hint: "On your own faction's members", checked: SettingsManager.isSectionOn("ocFines") }),
    );
  }

  const categories = Object.values(categoriesStore.data || {})
    .filter((category) => !category.isFriendly)
    .map((category) =>
      check({
        key: `category:${category.entryId}`,
        label: category.name,
        checked: SettingsManager.isCategoryVisible(category.entryId, category.isFactionBan),
        locked: category.isFactionBan,
        hint: category.isFactionBan ? "Always shown" : "",
      }),
    )
    .join("");

  return `<div class="nfh-block nfh-pp-settings-block" role="group" aria-label="Panel settings">
    <div class="nfh-block__head">Panel settings</div>
    <div class="nfh-pp-group">Panel</div>
    <label class="nfh-pp-setting"><span>Where it goes</span><select class="nfh-input" data-pps="placement">${options(PLACEMENTS, SettingsManager.getPanelPlacement())}</select></label>
    <label class="nfh-pp-setting"><span><span class="nfh-pp-check__label">Open the panel as</span><span class="nfh-pp-hint">Compact is read-only; revive contracts still show</span></span><select class="nfh-input" data-pps="view">${options(VIEWS, SettingsManager.getPanelView())}</select></label>
    ${check({ key: "remember", label: "Remember which sections I collapse", checked: SettingsManager.isRememberCollapsed() })}
    <div class="nfh-pp-group">Sections</div>
    ${sections.join("")}
    <div class="nfh-pp-group">Family</div>
    ${check({ key: "familyMark", label: "Mark family members on their profile", checked: SettingsManager.isFamilyMarked() })}
    ${check({ key: "familyHospital", label: "Tint family members in the hospital list", checked: SettingsManager.isFamilyHospitalTint() })}
    <div class="nfh-pp-group">Shitlist categories</div>
    <div class="nfh-pp-categories">${categories || '<span class="nfh-pp-hint">Loading categories…</span>'}</div>
    <div class="nfh-pp-hint nfh-pp-note">There is no Friendly category any more: family members are marked by their faction.</div>
    <div class="nfh-block__actions"><button type="button" class="torn-btn" data-pps="done">Done</button></div>
  </div>`;
}

function onChange(event) {
  const control = event.target.closest("[data-pps]");
  if (!control) return;
  const key = control.dataset.pps;
  const on = control.checked;
  if (key === "placement") SettingsManager.setPanelPlacement(control.value);
  else if (key === "view") SettingsManager.setPanelView(control.value);
  else if (key === "remember") SettingsManager.setRememberCollapsed(on);
  else if (key === "familyMark") SettingsManager.setFamilyMarked(on);
  else if (key === "familyHospital") SettingsManager.setFamilyHospitalTint(on);
  else if (key === "reputation") {
    SettingsManager.setReputationVisible(on);
    applyReputationSetting();
  } else if (key === "contract") {
    SettingsManager.setActiveContractVisible(on);
    applyActiveContractSetting();
  } else if (key.startsWith("section:")) SettingsManager.setSectionOn(key.slice(8), on);
  else if (key.startsWith("category:")) SettingsManager.toggleCategory(key.slice(9), on);
  else return;
  SettingsManager.changed();
  refreshPanel();
}

document.addEventListener("change", (event) => {
  if (event.target.closest(".nfh-pp-settings")) onChange(event);
});

document.addEventListener("click", (event) => {
  if (!event.target.closest('.nfh-pp-settings [data-pps="done"]')) return;
  const host = settingsHost();
  if (host) {
    host.hidden = true;
    host.replaceChildren();
  }
});
