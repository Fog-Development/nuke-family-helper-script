import { onPanelSetting, panelExtraSettings, panelFamilySettings, panelSections, viewHint } from "#extras";
import { allowed } from "../../core/capabilities.js";
import { escapeHtml } from "../../core/dom.js";
import { SettingsManager } from "../../core/settings.js";
import { cachedPermissions, onPermissionsRefreshed, onUserRoleRefreshed } from "../../core/user.js";
import { FINE_PERMISSION } from "../oc-fines/index.js";
import { refreshPanel, registerSettings, settingsHost } from "./panel.js";

// The panel's settings, opened from the cog in its title bar. Drawn afresh
// each time it opens: the member's faction and permissions are fetched in the
// background and may have arrived since.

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

  const sections = panelSections(check);
  if (permissions.includes(FINE_PERMISSION) && allowed("oc.fines")) {
    sections.push(
      check({ key: "section:ocFines", label: "OC fines", hint: "On your own faction's members", checked: SettingsManager.isSectionOn("ocFines") }),
    );
  }

  return `<div class="nfh-block nfh-pp-settings-block" role="group" aria-label="Panel settings">
    <div class="nfh-block__head">Panel settings</div>
    <div class="nfh-pp-group">Panel</div>
    <label class="nfh-pp-setting"><span>Where it goes</span><select class="nfh-input" data-pps="placement">${options(PLACEMENTS, SettingsManager.getPanelPlacement())}</select></label>
    <label class="nfh-pp-setting"><span><span class="nfh-pp-check__label">Open the panel as</span><span class="nfh-pp-hint">${escapeHtml(viewHint)}</span></span><select class="nfh-input" data-pps="view">${options(VIEWS, SettingsManager.getPanelView())}</select></label>
    ${check({ key: "remember", label: "Remember which sections I collapse", checked: SettingsManager.isRememberCollapsed() })}
    ${sections.length ? `<div class="nfh-pp-group">Sections</div>${sections.join("")}` : ""}
    <div class="nfh-pp-group">Family</div>
    ${check({ key: "familyMark", label: "Mark family members on their profile", checked: SettingsManager.isFamilyMarked() })}
    ${panelFamilySettings(check)}
    ${panelExtraSettings(check)}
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
  else if (key.startsWith("section:")) SettingsManager.setSectionOn(key.slice(8), on);
  else if (!onPanelSetting(key, on)) return;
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
