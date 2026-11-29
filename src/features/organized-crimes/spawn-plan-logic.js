import { escapeHtml } from "../../core/dom.js";

// The spawn plan's badges and panel as text (pure, unit tested): see spawn-plan.js.

// Torn's button for each tier carries the tier's name as a (build-hashed) class.
export const TIERS = ["lambda", "sigma", "phi", "psi", "omega"];

// The letter on each of Torn's buttons, so a row of the plan reads like the button it's about.
const SYMBOLS = { lambda: "Λ", sigma: "Σ", phi: "Φ", psi: "Ψ", omega: "Ω" };

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

// The badge for each tier's button (pure): `{ text, tone, title }`, or nothing
// for a tier nobody is looking at.
export function spawnBadges(plan) {
  const badges = {};
  if (!plan || !plan.enabled || !Array.isArray(plan.tiers)) return badges;
  for (const tier of plan.tiers) {
    if (tier.spawn > 0) {
      badges[tier.tier] = {
        text: `+${tier.spawn}`,
        tone: tier.below_productive ? "quiet" : "spawn",
        title: `Spawn ${tier.spawn}: ${(tier.reasons || []).join("; ")}`,
      };
    } else if (tier.waiting > 0) {
      // Left waiting on purpose: too few to fill a crime, or below the faction's lowest spawn level.
      badges[tier.tier] = { text: "wait", tone: "quiet", title: `${tier.waiting} waiting: ${(tier.reasons || []).join("; ")}` };
    } else if (tier.seeking > 0 || tier.back_later > 0) {
      badges[tier.tier] = { text: "✓", tone: "ok", title: `Enough open: ${(tier.reasons || []).join("; ")}` };
    }
  }
  return badges;
}

// "for L8" when the button can give a level the members waiting won't join
// (a level 8 won't drop to a 7), so the count allows for spawns that miss.
function forLevels(tier) {
  if (!Array.isArray(tier.for_levels) || !tier.for_levels.length || !(tier.suits < 0.95)) return "";
  return ` <span class="nfh-oc-plan__for">for L${tier.for_levels.map((level) => escapeHtml(level)).join("/")}</span>`;
}

// The levels beside a tier's name. Omega's press gives a level 8 first stage and its 9 and 10 come only as later
// stages of the chain, so it reads "8 → 9–10" (a site that doesn't say so gets "9–10").
function levelsHtml(tier) {
  const levels = escapeHtml((tier.levels || []).join("–"));
  const later = Array.isArray(tier.later_stage_levels) ? tier.later_stage_levels : [];
  if (!later.length || !Array.isArray(tier.gives) || !tier.gives.length) return levels;
  const title = `A press gives a level ${tier.gives.join("–")} first stage; its level ${later.join("–")} stages open only as the stage before succeeds.`;
  return `<span title="${escapeHtml(title)}">${escapeHtml(tier.gives.join("–"))} → ${escapeHtml(later.join("–"))}</span>`;
}

function tierHtml(tier) {
  const free = (tier.seeking || 0) + (tier.back_later || 0);
  const verdict =
    tier.spawn > 0
      ? `<span class="nfh-oc-plan__verdict nfh-oc-plan__verdict--spawn">Spawn ${tier.spawn}${forLevels(tier)}</span>` +
        `<span class="nfh-oc-plan__muted">${tier.spawn * tier.scope_cost} scope</span>`
      : tier.waiting > 0
        ? `<span class="nfh-oc-plan__verdict nfh-oc-plan__verdict--wait">${escapeHtml(tier.waiting)} wait</span>`
        : '<span class="nfh-oc-plan__verdict nfh-oc-plan__verdict--ok">Enough open</span>';
  const quiet = tier.below_productive || tier.below_minimum;
  const summary = [plural(free, "member free soon", "members free soon"), plural(tier.open_slots_taken || 0, "open slot fits", "open slots fit")];
  const why = (tier.reasons || []).map((reason) => `<li>${escapeHtml(reason)}</li>`).join("");
  return (
    `<details class="nfh-oc-plan__row${quiet ? " nfh-oc-plan__row--quiet" : ""}" data-nfh-key="tier-${escapeHtml(tier.tier)}">` +
    "<summary>" +
    `<span class="nfh-oc-plan__symbol" aria-hidden="true">${SYMBOLS[tier.tier] || ""}</span>` +
    `<span class="nfh-oc-plan__name">${escapeHtml(tier.label)} <span class="nfh-oc-plan__muted">${levelsHtml(tier)}</span></span>` +
    verdict +
    `<span class="nfh-oc-plan__summary">${summary.join(" · ")}</span>` +
    "</summary>" +
    `<ul class="nfh-oc-plan__why">${why}</ul>` +
    "</details>"
  );
}

function risksHtml(risks) {
  if (!risks.length) return "";
  const items = risks
    .map(
      (risk) =>
        `<li>${escapeHtml(risk.crime_name)} <span class="nfh-oc-plan__muted">L${escapeHtml(risk.level)}</span>: ` +
        `${plural(risk.open_slots, "open role", "open roles")}${risk.stalled ? ", stalled" : ""}</li>`,
    )
    .join("");
  return (
    '<details class="nfh-oc-plan__row nfh-oc-plan__risks" data-nfh-key="risks"><summary>' +
    '<span class="nfh-oc-plan__symbol" aria-hidden="true">!</span>' +
    `<span>${plural(risks.length, "started crime has", "started crimes have")} open roles nobody is due to take in the next two days</span>` +
    `</summary><ul class="nfh-oc-plan__why">${items}</ul></details>`
  );
}

function gradingHtml(grading) {
  if (!grading || !grading.suggestions) return "";
  const waiting = (value) => (value === null || value === undefined ? "–" : String(value));
  return (
    '<div class="nfh-oc-plan__grading">' +
    `Last 14 days: ${plural(grading.suggestions, "suggestion", "suggestions")}, ` +
    `${grading.followed === null ? "–" : `${Math.round(grading.followed * 100)}%`} followed; ` +
    `members still waiting 6h later: ${waiting(grading.waiting_when_followed)} when followed, ${waiting(grading.waiting_when_not)} when not.` +
    "</div>"
  );
}

// The panel under the spawner (pure HTML), or "" when there is nothing to say.
// One line per tier, highest first; the reasons and the crimes to fill first
// fold open on a click.
export function spawnPanelHtml(plan) {
  if (!plan || !plan.enabled || !Array.isArray(plan.tiers)) return "";
  const tiers = [...plan.tiers].sort((a, b) => TIERS.indexOf(b.tier) - TIERS.indexOf(a.tier));
  const idle = plan.idle_without_slot
    ? `<div class="nfh-msg nfh-msg--warning nfh-oc-plan__alert"><span class="nfh-msg__mark" aria-hidden="true">!</span><span class="nfh-msg__text"><b>${plural(plan.idle_without_slot, "member", "members")} in no crime with nothing open</b></span></div>`
    : "";
  const body = tiers.length
    ? tiers.map(tierHtml).join("")
    : '<div class="nfh-oc-plan__empty nfh-oc-plan__muted">Nobody is due to look for a crime in the next day.</div>';

  // Torn's title bar, then blocks (STYLEGUIDE.md): the warning, the tiers and
  // crimes at risk, and how the last suggestions went.
  return (
    '<div class="nfh-oc-plan__head"><strong>Spawn plan</strong>' +
    `<span class="nfh-oc-plan__muted">next ${plan.horizon_hours || 24}h · click a line for why</span></div>` +
    '<div class="nfh-oc-plan__body">' +
    idle +
    `<div class="nfh-oc-plan__list">${body}${risksHtml(plan.stall_risks || [])}</div>` +
    gradingHtml(plan.grading) +
    "</div>"
  );
}
