import { api, ApiError } from "../core/api.js";
import { escapeHtml } from "../core/dom.js";
import { LogInfo } from "../core/log.js";
import { IsPage, PageType } from "../core/pages.js";
import { onSettingsChanged, SettingsManager } from "../core/settings.js";
import { getPlayerId, getPlayerName } from "../core/torn-page.js";
import { getOwnPermissions, onPermissionsRefreshed, RECRUITING_PERMISSION } from "../core/user.js";
import { setSection } from "./profile-panel/panel.js";
import { getRecruitingScoreForPlayer, renderRecruitingScore, scoreTone } from "./recruiting.js";
import { loadRecentActivity, showRecentActivity } from "./recruiting-activity.js";
import { attemptParts, daysSince, noteMeta, shortDate } from "./recruiting-notes-logic.js";
import { agoText, cachedResult, cacheResults, SCORE_CACHE_KEY } from "./recruiting-scores/logic.js";

// The recruiting part of the profile's Nuke Family panel, for those who may
// see recruiting scores (staff), in three blocks:
//
// - Recruiting score: the score as bars, straight away when the script kept
//   one in the last 12 hours (from a list or an earlier check), else after
//   "Check score" (each check is logged on nuke.family). Under it, the last
//   30 days' time played and Xanax: fetched with "Check score", offered
//   behind a link under a kept score (it costs nuke.family a Torn read).
// - Recruiting attempts: who tried to recruit this player, when, from which
//   faction and the score then; "Mark attempt" records the viewer's own, with
//   an optional note. Not offered on family members.
// - Staff notes: kept on anyone, family members included. Any staff member
//   adds or edits one; who wrote it deletes it.
//
// Everything is read from nuke.family when the profile opens; nothing is
// asked of Torn.

const SECTIONS = ["score", "attempts", "notes"];

let box = null;

onSettingsChanged(() => updateRecruiting());
onPermissionsRefreshed(() => updateRecruiting());

function errorText(error) {
  if (error instanceof ApiError) {
    if (error.status === 403) return "You don't have permission to do that.";
    if (error.body?.message) return error.body.message;
  }
  return "Couldn't reach nuke.family. Try again in a moment.";
}

function errorHtml(text) {
  return text ? `<div class="nfh-msg nfh-msg--danger nfh-rn-error"><span class="nfh-msg__text">${escapeHtml(text)}</span></div>` : "";
}

function newBox(playerId) {
  const element = (name) => {
    const body = document.createElement("div");
    body.className = `nfh-rn nfh-rn--${name}`;
    body.addEventListener("click", (event) => onClick(event));
    return body;
  };
  return {
    playerId,
    data: null,
    loading: false,
    mode: null,
    editing: null,
    confirming: null,
    busy: false,
    error: null,
    errorAt: null,
    // A score kept from a list or an earlier check (12 hours) shows straight away.
    score: keptScore(playerId),
    scoreBusy: false,
    scoreError: null,
    bodies: { score: element("score"), attempts: element("attempts"), notes: element("notes") },
  };
}

// Show or remove the recruiting blocks for the viewed player.
export async function updateRecruiting() {
  if (!IsPage(PageType.Profile)) return;
  const playerId = getPlayerId();
  if (!playerId) return;
  const permissions = await getOwnPermissions();
  if (!permissions.includes(RECRUITING_PERMISSION) || !SettingsManager.isSectionOn("recruiting")) {
    for (const key of SECTIONS) setSection(key, null);
    return;
  }
  if (playerId !== getPlayerId()) return;
  if (!box || box.playerId !== playerId) box = newBox(playerId);
  render();
  if (!box.data && !box.loading) load(box);
}

async function load(current) {
  current.loading = true;
  try {
    const answer = await api(`/recruiting/players/${current.playerId}`);
    current.data = answer.data;
  } catch (error) {
    LogInfo("[recruiting-notes] load", error);
    current.error = errorText(error);
    current.errorAt = "load";
  } finally {
    current.loading = false;
  }
  if (current === box) render();
}

function render() {
  if (!box) return;
  renderScore();
  renderAttempts();
  renderNotes();
}

function renderScore() {
  const body = box.bodies.score;
  let meta = "staff only";
  const compact = [];
  if (box.score) {
    renderRecruitingScore(body, box.score);
    showRecentActivity(body, box.playerId, { load: false });
    body.classList.add("nfh-block__body");
    meta = box.score.feature_set === "public" ? "public model" : "full model";
    const tone = scoreTone(box.score.composite);
    compact.push({ html: `Score <b${tone ? ` class="nfh-${tone}"` : ""}>${escapeHtml(box.score.composite)}</b>` });
  } else {
    body.classList.remove("nfh-block__body");
    body.innerHTML = `${errorHtml(box.scoreError)}<div class="nfh-block__actions">
      <button type="button" class="torn-btn" data-rn="score"${box.scoreBusy ? " disabled" : ""}>${box.scoreBusy ? "Checking…" : "Check score"}</button>
    </div>`;
  }
  setSection("score", { order: 40, block: { title: "Recruiting score", meta, body }, compact });
}

function attemptRow(attempt, now) {
  const parts = attemptParts(attempt, now);
  const days = daysSince(attempt.at, now);
  const remove =
    box.confirming && box.confirming.kind === "attempt" && box.confirming.id === attempt.id
      ? `<span class="nfh-rn-confirm">Take it back? <button type="button" class="nfh-link-btn" data-rn="remove-attempt" data-id="${attempt.id}">Yes</button> <button type="button" class="nfh-link-btn" data-rn="cancel">No</button></span>`
      : attempt.can_remove
        ? `<button type="button" class="nfh-link-btn" data-rn="confirm-attempt" data-id="${attempt.id}">Take back</button>`
        : "";
  return `<div class="nfh-rn-attempt">
    <span title="${escapeHtml(days === null ? "" : agoText(days))}">${escapeHtml(shortDate(attempt.at))}</span>
    <span>${escapeHtml(parts.who)}</span>
    <span class="nfh-muted">${escapeHtml(parts.faction || "")}</span>
    <span class="nfh-num">${escapeHtml(parts.score || "–")}</span>
    <span class="nfh-num">${remove}</span>
  </div>`;
}

function textForm(kind, placeholder, saveLabel) {
  return `<div class="nfh-block__body nfh-rn-form">
    <label class="nfh-field"><span class="nfh-field__label">${escapeHtml(placeholder)}</span>
      <textarea class="nfh-input" rows="3" data-rn-field="${kind}" maxlength="${box.data?.note_max || 2000}"></textarea></label>
    <div class="nfh-rn-actions">
      <button type="button" class="torn-btn" data-rn="save-${kind}"${box.busy ? " disabled" : ""}>${box.busy ? "Saving…" : saveLabel}</button>
      <button type="button" class="nfh-link-btn" data-rn="cancel">Cancel</button>
    </div>
  </div>`;
}

function renderAttempts() {
  const body = box.bodies.attempts;
  const data = box.data;
  if (!data) {
    body.innerHTML = box.errorAt === "load" ? `<div class="nfh-block__body">${errorHtml(box.error)}</div>` : `<div class="nfh-block__body nfh-muted">Loading…</div>`;
    setSection("attempts", { order: 50, block: { title: "Recruiting attempts", meta: "", body } });
    return;
  }
  if (data.family_member && !data.attempts.length) {
    setSection("attempts", null);
    return;
  }
  const now = Date.now();
  let html = "";
  if (data.attempts.length) {
    html += `<div class="nfh-rn-attempts">
      <div class="nfh-rn-attempt nfh-rn-attempt--head"><span>Date</span><span>Recruiter</span><span>Faction</span><span class="nfh-num">Score</span><span></span></div>
      ${data.attempts.map((attempt) => attemptRow(attempt, now)).join("")}
    </div>`;
  }
  if (data.can_mark) {
    html +=
      box.mode === "attempt"
        ? textForm("attempt", "Note for other recruiters (optional)", "Save attempt")
        : `<div class="nfh-block__actions"><button type="button" class="torn-btn" data-rn="mark">Mark attempt</button><span class="nfh-muted">Saved with your faction and today's score</span></div>`;
  }
  if (box.errorAt === "attempts") html += `<div class="nfh-block__body">${errorHtml(box.error)}</div>`;
  body.innerHTML = html;
  focusField(body);

  const latest = data.attempts[0];
  const compact = [];
  if (latest) {
    const days = daysSince(latest.at, now);
    compact.push({ html: `Tried <b>${escapeHtml(days === null ? "" : agoText(days))}</b> by ${escapeHtml(attemptParts(latest, now).who)}` });
  }
  const count = data.attempts.length;
  setSection("attempts", {
    order: 50,
    block: { title: "Recruiting attempts", meta: count ? `${count} attempt${count === 1 ? "" : "s"}` : "none yet", body },
    compact,
  });
}

function noteHtml(note) {
  if (box.editing === note.id) {
    return `<div class="nfh-rn-note nfh-rn-note--editing">
      <label class="nfh-field"><span class="nfh-sr-only">Edit note</span><textarea class="nfh-input" rows="3" data-rn-field="edit" maxlength="${box.data.note_max || 2000}">${escapeHtml(note.body)}</textarea></label>
      <div class="nfh-rn-actions">
        <button type="button" class="torn-btn" data-rn="save-edit" data-id="${note.id}"${box.busy ? " disabled" : ""}>${box.busy ? "Saving…" : "Save"}</button>
        <button type="button" class="nfh-link-btn" data-rn="cancel">Cancel</button>
      </div>
    </div>`;
  }
  const confirming = box.confirming && box.confirming.kind === "note" && box.confirming.id === note.id;
  const remove = confirming
    ? ` · <span class="nfh-rn-confirm">Delete for everyone? <button type="button" class="nfh-link-btn" data-rn="delete-note" data-id="${note.id}">Delete</button> <button type="button" class="nfh-link-btn" data-rn="cancel">Keep</button></span>`
    : note.can_delete
      ? ` · <button type="button" class="nfh-link-btn" data-rn="confirm-note" data-id="${note.id}">Delete</button>`
      : "";
  return `<div class="nfh-rn-note">
    <div class="nfh-rn-note-body">${escapeHtml(note.body)}</div>
    <div class="nfh-rn-meta">${escapeHtml(noteMeta(note, box.data.attempts))} · <button type="button" class="nfh-link-btn" data-rn="edit" data-id="${note.id}">Edit</button>${remove}</div>
  </div>`;
}

function renderNotes() {
  const body = box.bodies.notes;
  const data = box.data;
  if (!data) {
    body.innerHTML = `<div class="nfh-block__body nfh-muted">${box.errorAt === "load" ? "" : "Loading…"}</div>`;
    setSection("notes", box.errorAt === "load" ? null : { order: 60, block: { title: "Staff notes", meta: "", body } });
    return;
  }
  let html = data.notes.map(noteHtml).join("");
  html +=
    box.mode === "note"
      ? textForm("note", "A note for other staff", "Save note")
      : `<div class="nfh-block__actions"><button type="button" class="torn-btn" data-rn="add-note">Add note</button>${data.family_member ? '<span class="nfh-muted">Family: notes only</span>' : ""}</div>`;
  if (box.errorAt === "notes") html += `<div class="nfh-block__body">${errorHtml(box.error)}</div>`;
  body.innerHTML = html;
  focusField(body);

  const count = data.notes.length;
  const latest = data.notes[0];
  setSection("notes", {
    order: 60,
    block: { title: "Staff notes", meta: count ? `${count} note${count === 1 ? "" : "s"}` : "none yet", body },
    compact: count ? [{ html: `<b>${count}</b> staff note${count === 1 ? "" : "s"}` }] : [],
    compactLine: latest
      ? `<span class="nfh-muted">Latest note:</span> ${escapeHtml(latest.body)} <span class="nfh-muted">· ${escapeHtml(latest.author?.name || "Someone")}</span>`
      : null,
  });
}

function focusField(body) {
  if (!box.focus) return;
  const field = body.querySelector("[data-rn-field]");
  if (field) {
    field.focus();
    box.focus = false;
  }
}

async function send(path, data, where) {
  box.busy = true;
  box.error = null;
  box.errorAt = null;
  render();
  try {
    const answer = await api(path, { method: "POST", data });
    box.data = answer.data;
    box.mode = null;
    box.editing = null;
    box.confirming = null;
  } catch (error) {
    LogInfo("[recruiting-notes]", error);
    box.error = errorText(error);
    box.errorAt = where;
  } finally {
    box.busy = false;
    render();
  }
}

function readScoreCache() {
  try {
    return JSON.parse(localStorage.getItem(SCORE_CACHE_KEY) || "{}") || {};
  } catch (error) {
    return {};
  }
}

function keptScore(playerId) {
  return cachedResult(readScoreCache(), playerId, Date.now());
}

// Keep a profile check with the lists' scores, so the lists show it too.
function keepScore(playerId, score) {
  try {
    const result = { ...score, state: "scored", player_id: Number(playerId) };
    localStorage.setItem(SCORE_CACHE_KEY, JSON.stringify(cacheResults(readScoreCache(), [result], Date.now())));
  } catch (error) {
    LogInfo("[recruiting-notes] couldn't keep the score", error);
  }
}

async function checkScore() {
  box.scoreBusy = true;
  box.scoreError = null;
  render();
  const current = box;
  try {
    current.score = await getRecruitingScoreForPlayer(current.playerId);
    keepScore(current.playerId, current.score);
    // After the score, so nuke.family reuses the score's own read of the player.
    loadRecentActivity(current.playerId);
    LogInfo(`Recruiting score for player ${current.playerId}: ${current.score.composite}`);
  } catch (error) {
    current.scoreError = error.message;
  } finally {
    current.scoreBusy = false;
    if (current === box) render();
  }
}

function onClick(event) {
  const control = event.target.closest("[data-rn]");
  if (!control || !box || box.busy) return;
  event.preventDefault();
  const id = Number(control.dataset.id);
  const text = (field) => control.closest(".nfh-rn")?.querySelector(`[data-rn-field="${field}"]`)?.value ?? "";
  const reset = () => {
    box.error = null;
    box.errorAt = null;
  };
  switch (control.dataset.rn) {
    case "score":
      if (!box.scoreBusy) checkScore();
      break;
    case "mark":
    case "add-note":
      box.mode = control.dataset.rn === "mark" ? "attempt" : "note";
      box.editing = null;
      box.confirming = null;
      box.focus = true;
      reset();
      render();
      break;
    case "edit":
      box.editing = id;
      box.mode = null;
      box.confirming = null;
      box.focus = true;
      reset();
      render();
      break;
    case "confirm-attempt":
    case "confirm-note":
      box.confirming = { kind: control.dataset.rn === "confirm-note" ? "note" : "attempt", id };
      render();
      break;
    case "cancel":
      box.mode = null;
      box.editing = null;
      box.confirming = null;
      reset();
      render();
      break;
    case "save-attempt":
      send(`/recruiting/players/${box.playerId}/attempts`, { name: getPlayerName() || undefined, note: text("attempt") || undefined }, "attempts");
      break;
    case "save-note":
      send(`/recruiting/players/${box.playerId}/notes`, { body: text("note") }, "notes");
      break;
    case "save-edit":
      send(`/recruiting/notes/${id}`, { body: text("edit") }, "notes");
      break;
    case "delete-note":
      send(`/recruiting/notes/${id}/delete`, undefined, "notes");
      break;
    case "remove-attempt":
      send(`/recruiting/attempts/${id}/delete`, undefined, "attempts");
      break;
  }
}

export default {
  name: "recruiting-profile",
  pages: [PageType.Profile],
  init: updateRecruiting,
};
