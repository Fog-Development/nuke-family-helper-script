import { api } from "../../core/api.js";
import { escapeHtml } from "../../core/dom.js";
import { LogInfo } from "../../core/log.js";
import { attemptTag, attemptTint, TINTED_PAGES } from "./logic.js";

// Rows of the Hall of Fame and the player search are tinted for players
// someone in the family tried to recruit in the last six months: stronger the
// more recent, with a small "Tried 3d ago" tag after the name (its tooltip
// says by which faction). Unlike scores this costs no Torn read (it is a look
// at nuke.family's own records), so it is asked for as each page of the list
// opens, once per player for a few minutes.

const KEEP_MS = 5 * 60 * 1000;
const TINT_CLASSES = ["nfh-rs-tried-row", "nfh-rs-tried-row--week", "nfh-rs-tried-row--month", "nfh-rs-tried-row--quarter", "nfh-rs-tried-row--half"];

const known = new Map(); // player id -> { at: when asked, attempt: {...} | null }
const asking = new Set();

async function ask(ids) {
  ids.forEach((id) => asking.add(id));
  try {
    const answer = await api("/recruiting/attempts/recent", {
      method: "POST",
      data: { player_ids: ids },
    });
    const now = Date.now();
    for (const id of ids) known.set(id, { at: now, attempt: answer.attempts?.[id] || null });
    return true;
  } catch (error) {
    LogInfo("[recruiting-scores] recent attempts", error);
    // Not asked again until they go stale, so a failing site isn't asked on every redraw.
    const now = Date.now();
    for (const id of ids) if (!known.has(id)) known.set(id, { at: now, attempt: null });
    return false;
  } finally {
    ids.forEach((id) => asking.delete(id));
  }
}

function paint(entry) {
  const attempt = known.get(entry.id)?.attempt;
  const tint = attempt ? attemptTint(attempt.days) : null;
  const row = entry.row;
  if (row) {
    const wanted = tint ? ["nfh-rs-tried-row", `nfh-rs-tried-row--${tint}`] : [];
    for (const name of TINT_CLASSES) row.classList.toggle(name, wanted.includes(name));
  }
  const container = entry.host.parentElement;
  let tag = container?.querySelector(`:scope > .nfh-rs-tried[data-player="${entry.id}"]`);
  if (!tint) {
    tag?.remove();
    return;
  }
  const { text, title } = attemptTag(attempt);
  if (!tag) {
    tag = document.createElement("span");
    tag.className = "nfh-rs-tried";
    tag.dataset.player = String(entry.id);
    const slot = entry.host.nextElementSibling?.classList.contains("nfh-rs-slot") ? entry.host.nextElementSibling : entry.host;
    slot.insertAdjacentElement("afterend", tag);
  }
  const html = escapeHtml(text);
  if (tag.innerHTML !== html) tag.innerHTML = html;
  tag.title = title;
  tag.className = `nfh-rs-tried nfh-rs-tried--${tint}`;
}

// Tint the rows on the page, asking for players not known (or known too long ago).
export function refreshTints(kind, entries) {
  if (!TINTED_PAGES.has(kind)) return;
  entries.forEach(paint);
  const now = Date.now();
  const missing = entries.map((entry) => entry.id).filter((id) => !asking.has(id) && !(known.has(id) && now - known.get(id).at < KEEP_MS));
  if (!missing.length) return;
  ask(missing.slice(0, 100)).then(() => entries.forEach(paint));
}
