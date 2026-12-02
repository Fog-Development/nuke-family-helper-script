import { escapeHtml } from "../../core/dom.js";
import { LogInfo } from "../../core/log.js";
import { IsPage, PageType } from "../../core/pages.js";
import { onSettingsChanged, SettingsManager } from "../../core/settings.js";
import { getPlayerId } from "../../core/torn-page.js";
import { getOwnPermissions, onPermissionsRefreshed, RECRUITING_PERMISSION } from "../../core/user.js";
import { setSection } from "../profile-panel/panel.js";
import { getRecruitingScoreForPlayer, renderRecruitingScore, scoreTone } from "../recruiting.js";
import { loadRecentActivity, showRecentActivity } from "../recruiting-activity.js";
import { cachedResult, cacheResults, SCORE_CACHE_KEY } from "./logic.js";

// The profile panel's Recruiting score block (Nuke edition), beside the
// recruiting box's attempts and notes (recruiting-box/), for those who may see
// recruiting scores: straight away when the script kept one in the last 12
// hours (from a list or an earlier check), else after "Check score" (each
// check is logged on nuke.family). Under it, the last 30 days' time played
// and Xanax: fetched with "Check score", offered behind a link under a kept
// score (it costs nuke.family a Torn read).

let box = null;

onSettingsChanged(() => updateScore());
onPermissionsRefreshed(() => updateScore());

function errorHtml(text) {
  return text ? `<div class="nfh-msg nfh-msg--danger nfh-rn-error"><span class="nfh-msg__text">${escapeHtml(text)}</span></div>` : "";
}

function newBox(playerId) {
  const body = document.createElement("div");
  body.className = "nfh-rn nfh-rn--score";
  body.addEventListener("click", (event) => {
    if (!event.target.closest('[data-rn="score"]') || !box || box.busy) return;
    event.preventDefault();
    checkScore();
  });
  // A score kept from a list or an earlier check (12 hours) shows straight away.
  return { playerId, score: keptScore(playerId), busy: false, error: null, body };
}

export async function updateScore() {
  if (!IsPage(PageType.Profile)) return;
  const playerId = getPlayerId();
  if (!playerId) return;
  const permissions = await getOwnPermissions();
  if (!permissions.includes(RECRUITING_PERMISSION) || !SettingsManager.isSectionOn("recruiting")) {
    setSection("score", null);
    return;
  }
  if (playerId !== getPlayerId()) return;
  if (!box || box.playerId !== playerId) box = newBox(playerId);
  render();
}

function render() {
  const body = box.body;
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
    body.innerHTML = `${errorHtml(box.error)}<div class="nfh-block__actions">
      <button type="button" class="torn-btn" data-rn="score"${box.busy ? " disabled" : ""}>${box.busy ? "Checking…" : "Check score"}</button>
    </div>`;
  }
  setSection("score", { order: 40, block: { title: "Recruiting score", meta, body }, compact });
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
    LogInfo("[recruiting-score] couldn't keep the score", error);
  }
}

async function checkScore() {
  box.busy = true;
  box.error = null;
  render();
  const current = box;
  try {
    current.score = await getRecruitingScoreForPlayer(current.playerId);
    keepScore(current.playerId, current.score);
    // After the score, so nuke.family reuses the score's own read of the player.
    loadRecentActivity(current.playerId);
    LogInfo(`Recruiting score for player ${current.playerId}: ${current.score.composite}`);
  } catch (error) {
    current.error = error.message;
  } finally {
    current.busy = false;
    if (current === box) render();
  }
}

export default {
  name: "recruiting-score",
  pages: [PageType.Profile],
  init: updateScore,
};
