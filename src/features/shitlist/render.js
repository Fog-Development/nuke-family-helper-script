import { escapeHtml } from "../../core/dom.js";
import { SettingsManager } from "../../core/settings.js";
import { formatDateTime, timeSince } from "../../core/time.js";
import { categoriesStore, shitlistStore } from "./data.js";

// Friendly entries (the old way of marking family factions) are retired: the
// panel marks family members by faction, so these are never shown.
export function isFriendlyEntry(entry) {
  if (entry.shitListCategory && entry.shitListCategory.is_friendly) return true;
  const category = categoriesStore.data && categoriesStore.data[entry.shitListCategoryId];
  return Boolean(category && category.isFriendly);
}

// The entries for a player and their faction that the member sees, and how
// many their category settings hide. With the Shitlist section switched off
// only faction bans show.
export function entriesFor(playerId, factionId) {
  const shown = [];
  let hidden = 0;
  const sectionOn = SettingsManager.isSectionOn("shitlist");
  const prefixes = [];
  if (factionId) prefixes.push(`f${factionId}#`);
  if (playerId) prefixes.push(`p${playerId}#`);
  const entries = shitlistStore.data || {};
  for (const prefix of prefixes) {
    for (const key in entries) {
      if (!key.startsWith(prefix)) continue;
      const entry = entries[key];
      if (isFriendlyEntry(entry)) continue;
      if (!entry.isFactionBan && !sectionOn) continue;
      if (!SettingsManager.isCategoryVisible(entry.shitListCategoryId, entry.isFactionBan)) {
        hidden++;
        continue;
      }
      shown.push(entry);
    }
  }
  return { shown, hidden };
}

function categoryName(entry) {
  return (entry.shitListCategory && entry.shitListCategory.name) || "Shitlisted";
}

// "Faction hopper, Scammer" for the message box and the compact tag.
export function categoryNames(entries) {
  return [...new Set(entries.map(categoryName))].join(", ");
}

// One entry as label/value rows.
export function entryHtml(entry) {
  const tags = [];
  if (entry.isFactionBan) tags.push('<span class="nfh-tag nfh-tag--danger">Whole faction</span>');
  if (!entry.isApproved && !entry.isFactionBan) tags.push('<span class="nfh-tag nfh-tag--warning">Pending approval</span>');
  let updated = "";
  if (entry.updatedAt) {
    const date = new Date(entry.updatedAt);
    updated = `<div class="nfh-row"><span class="nfh-row__label">Updated</span><span class="nfh-row__value" title="${escapeHtml(`${formatDateTime(date)} TCT`)}">${escapeHtml(timeSince(date))}</span></div>`;
  }
  return `<div class="nfh-sl-entry">
    <div class="nfh-row"><span class="nfh-row__label">Reason</span><span class="nfh-row__value">${escapeHtml(entry.reason)}</span></div>
    <div class="nfh-row"><span class="nfh-row__label">Category</span><span class="nfh-row__value"><b class="nfh-low">${escapeHtml(categoryName(entry))}</b> ${tags.join(" ")}</span></div>
    ${updated}
  </div>`;
}
