import { api } from "../core/api.js";
import { escapeHtml } from "../core/dom.js";

// Fetch a player's ML recruiting score. Deliberately NOT cached client-side:
// every click is an intentional check that the server logs for audit, and the
// server already caches the underlying computation so re-checks stay cheap.
export async function getRecruitingScoreForPlayer(playerId) {
  try {
    return await api("/candidate-score/" + playerId);
  } catch (error) {
    if (error instanceof SyntaxError) {
      // 2xx response with a malformed JSON body
      throw new Error("Bad response from server.");
    }
    if (error.name === "ApiError") {
      if (error.status === 403) {
        throw new Error("You don't have permission to use recruiting scores.");
      }
      if (error.body && error.body.error) {
        throw new Error(error.body.error);
      }
      throw new Error("Failed to fetch recruiting score.");
    }
    throw new Error("Network error fetching recruiting score.");
  }
}

// A 0–100 score's tone (high = good): "good" from 67, "mid" from 34, else
// "low"; null when there is no score.
export function scoreTone(score) {
  if (score === null || score === undefined || score === "" || isNaN(score)) return null;
  if (score >= 67) return "good";
  if (score >= 34) return "mid";
  return "low";
}

// Render the recruiting score and its sub-scores as Torn-style bars
// (STYLEGUIDE.md: meter), with each sub-score's drivers under it. Used by the
// profile panel and the reasons panel a score badge opens.
export function renderRecruitingScore(container, data) {
  const subs = [
    ["Activity", data.activity, "activity"],
    ["Kick safety", data.kick_safety, "kick_safety"],
    ["Retention", data.retention, "retention"],
    ["Combat", data.combat, "combat"],
  ];
  const explanation = data.explanation || {};

  // Up to 3 drivers each way; each label's raw value on hover.
  function driverLine(items, marker, tone) {
    if (!items || !items.length) return "";
    const parts = items.slice(0, 3).map(function (d) {
      const tip = d.value === null || d.value === undefined ? d.label : `${d.label} = ${d.value}`;
      return `<span title="${escapeHtml(tip)}">${escapeHtml(d.label)}</span>`;
    });
    return `<div class="nfh-rs-driver nfh-${tone}">${marker} ${parts.join(" · ")}</div>`;
  }

  const compositeTone = scoreTone(data.composite);
  let html = `<div class="nfh-rs-total"><b class="nfh-rs-total__value${compositeTone ? ` nfh-${compositeTone}` : ""}">${escapeHtml(data.composite ?? "–")}</b><span class="nfh-muted">/ 100${data.feature_set === "public" ? " · public model, no battle stats" : ""}</span></div>`;

  html += `<div class="nfh-meters">`;
  for (const [name, value, key] of subs) {
    const tone = scoreTone(value);
    const width = tone ? Math.max(0, Math.min(100, Number(value))) : 0;
    const drivers = explanation[key] || {};
    const lines = driverLine(drivers.up, "▲", "good") + driverLine(drivers.down, "▼", "low");
    html += `<div class="nfh-meter">
      <span class="nfh-meter__label">${name}</span>
      <span class="nfh-meter__track"><span class="nfh-meter__fill${tone ? ` nfh-meter__fill--${tone}` : ""}" style="width: ${width}%"></span></span>
      <b class="nfh-meter__value${tone ? ` nfh-${tone}` : ""}">${escapeHtml(value ?? "–")}</b>
    </div>${lines ? `<div class="nfh-rs-drivers">${lines}</div>` : ""}`;
  }
  html += `</div>`;

  container.innerHTML = html;
}
