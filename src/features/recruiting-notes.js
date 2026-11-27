import { api, ApiError } from "../core/api.js";
import { escapeHtml } from "../core/dom.js";
import { LogInfo } from "../core/log.js";
import { getPlayerName } from "../core/torn-page.js";
import { getOwnPermissions, RECRUITING_PERMISSION } from "../core/user.js";
import { attemptParts, noteMeta } from "./recruiting-notes-logic.js";

// Recruiting attempts and staff notes in the profile's Nuke Family Reputation
// box, for those who may see recruiting scores (staff).
//
// - "Mark recruiting attempt" records that the viewer tried to recruit this
//   player (nuke.family keeps who, their faction, when, and the recruiting
//   score then), with an optional note. Not offered on family members.
// - Staff notes are kept on anyone, family members included: any staff member
//   adds one or edits one; who wrote it deletes it.
//
// Everything is read from nuke.family when the profile opens; nothing is
// asked of Torn.

function errorText(error) {
  if (error instanceof ApiError) {
    if (error.status === 403) return "You don't have permission to do that.";
    if (error.body?.message) return error.body.message;
  }
  return "Couldn't reach nuke.family. Try again in a moment.";
}

function attemptHtml(attempt, now) {
  const parts = attemptParts(attempt, now);
  const faction = parts.faction ? ` <span class="nfh-rn-muted">(${escapeHtml(parts.faction)})</span>` : "";
  const score = parts.score ? ` · score <strong>${escapeHtml(parts.score)}</strong>` : "";
  const remove = attempt.can_remove ? ` <button type="button" class="nfh-rn-link" data-rn="remove-attempt" data-id="${attempt.id}">Take back</button>` : "";
  return `<li>${escapeHtml(parts.when)} · ${escapeHtml(parts.who)}${faction}${score}${remove}</li>`;
}

function noteHtml(note, box) {
  if (box.editing === note.id) {
    return `<div class="nfh-rn-note">
      <textarea class="nfh-rn-text" data-rn-field="edit" maxlength="${box.data.note_max || 2000}">${escapeHtml(note.body)}</textarea>
      <div class="nfh-rn-actions">
        <button type="button" class="nfh-rn-btn nfh-rn-btn--primary" data-rn="save-edit" data-id="${note.id}"${box.busy ? " disabled" : ""}>Save</button>
        <button type="button" class="nfh-rn-btn" data-rn="cancel">Cancel</button>
      </div>
    </div>`;
  }
  const remove = note.can_delete ? ` · <button type="button" class="nfh-rn-link" data-rn="delete-note" data-id="${note.id}">Delete</button>` : "";
  return `<div class="nfh-rn-note">
    <div class="nfh-rn-note-body">${escapeHtml(note.body)}</div>
    <div class="nfh-rn-muted">${escapeHtml(noteMeta(note, box.data.attempts))} · <button type="button" class="nfh-rn-link" data-rn="edit" data-id="${note.id}">Edit</button>${remove}</div>
  </div>`;
}

function formHtml(box, kind) {
  const marking = kind === "mark";
  return `<div class="nfh-rn-form">
    <textarea class="nfh-rn-text" data-rn-field="${kind}" maxlength="${box.data.note_max || 2000}" placeholder="${marking ? "Notes on this attempt (optional): what you offered, what they said" : "A note for other staff"}"></textarea>
    <div class="nfh-rn-actions">
      <button type="button" class="nfh-rn-btn nfh-rn-btn--primary" data-rn="${marking ? "save-attempt" : "save-note"}"${box.busy ? " disabled" : ""}>${marking ? "Save attempt" : "Save note"}</button>
      <button type="button" class="nfh-rn-btn" data-rn="cancel">Cancel</button>
    </div>
  </div>`;
}

function render(box) {
  const { data } = box;
  const now = Date.now();
  let html = "";
  if (!data) {
    html = box.error ? `<div class="nfh-rn-error">${escapeHtml(box.error)}</div>` : `<div class="nfh-rn-muted">Loading recruiting notes…</div>`;
    box.element.innerHTML = html;
    return;
  }

  if (!data.family_member || data.attempts.length) {
    html += `<div class="nfh-rn-head">Recruiting attempts</div>`;
    html += data.attempts.length
      ? `<ul class="nfh-rn-list">${data.attempts.map((attempt) => attemptHtml(attempt, now)).join("")}</ul>`
      : `<div class="nfh-rn-muted">No one has marked an attempt to recruit them.</div>`;
    if (data.can_mark) {
      html += box.mode === "mark" ? formHtml(box, "mark") : `<button type="button" class="nfh-rn-btn" data-rn="mark">Mark recruiting attempt</button>`;
    }
  }

  html += `<div class="nfh-rn-head">Staff notes</div>`;
  html += data.notes.length ? data.notes.map((note) => noteHtml(note, box)).join("") : `<div class="nfh-rn-muted">No notes yet.</div>`;
  html += box.mode === "note" ? formHtml(box, "note") : `<button type="button" class="nfh-rn-btn" data-rn="add-note">Add note</button>`;
  if (box.error) html += `<div class="nfh-rn-error">${escapeHtml(box.error)}</div>`;

  box.element.innerHTML = html;
  const field = box.element.querySelector("[data-rn-field]");
  if (field && box.focus) {
    field.focus();
    box.focus = false;
  }
}

async function send(box, path, data) {
  box.busy = true;
  box.error = null;
  render(box);
  try {
    const answer = await api(path, { method: "POST", data });
    box.data = answer.data;
    box.mode = null;
    box.editing = null;
  } catch (error) {
    LogInfo("[recruiting-notes]", error);
    box.error = errorText(error);
  } finally {
    box.busy = false;
    render(box);
  }
}

function onClick(box, event) {
  const control = event.target.closest("[data-rn]");
  if (!control || box.busy) return;
  event.preventDefault();
  const id = Number(control.dataset.id);
  const text = (field) => box.element.querySelector(`[data-rn-field="${field}"]`)?.value ?? "";
  switch (control.dataset.rn) {
    case "mark":
    case "add-note":
      box.mode = control.dataset.rn === "mark" ? "mark" : "note";
      box.editing = null;
      box.focus = true;
      box.error = null;
      render(box);
      break;
    case "edit":
      box.editing = id;
      box.mode = null;
      box.focus = true;
      box.error = null;
      render(box);
      break;
    case "cancel":
      box.mode = null;
      box.editing = null;
      box.error = null;
      render(box);
      break;
    case "save-attempt":
      send(box, `/recruiting/players/${box.playerId}/attempts`, {
        name: getPlayerName() || undefined,
        note: text("mark") || undefined,
      });
      break;
    case "save-note":
      send(box, `/recruiting/players/${box.playerId}/notes`, {
        body: text("note"),
      });
      break;
    case "save-edit":
      send(box, `/recruiting/notes/${id}`, { body: text("edit") });
      break;
    case "delete-note":
      if (window.confirm("Delete this note for everyone?")) send(box, `/recruiting/notes/${id}/delete`);
      break;
    case "remove-attempt":
      if (window.confirm("Take back this recruiting attempt?")) send(box, `/recruiting/attempts/${id}/delete`);
      break;
  }
}

// Add the attempts and notes to the recruiting part of the reputation box,
// for staff only.
export async function maybeAddRecruitingNotes(container, playerId) {
  const permissions = await getOwnPermissions();
  if (!permissions.includes(RECRUITING_PERMISSION)) return;
  if (container.querySelector(".nfh-rn")) return;

  const element = document.createElement("div");
  element.className = "nfh-rn";
  container.appendChild(element);
  const box = {
    element,
    playerId,
    data: null,
    mode: null,
    editing: null,
    busy: false,
    error: null,
    focus: false,
  };
  element.addEventListener("click", (event) => onClick(box, event));
  render(box);

  try {
    const answer = await api(`/recruiting/players/${playerId}`);
    box.data = answer.data;
  } catch (error) {
    LogInfo("[recruiting-notes] load", error);
    box.error = errorText(error);
  }
  render(box);
}
