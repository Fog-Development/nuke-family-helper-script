import { findRole, keyFor } from "./catalog.js";

// Pure slot rating: no DOM, so it can be unit tested. Takes crimes as
// page.js reads them (only `name`, `level` and each slot's `name`, `cpr`,
// `occupied`, `progress` are used) and the faction's config.

// Torn plans one member at a time, in the order they joined, 24 hours each.
export const PLANNING_HOURS = 24;

export const SlotStatus = {
  Filled: "filled", // someone is in it
  Eligible: "eligible", // open, and the viewer meets the minimum
  Below: "below", // open, but the viewer's CPR is under the minimum
  Unrated: "unrated", // open, but the viewer's CPR for it is not known
};

export const Rank = { Best: "best", Good: "good" };

// How many "Good" slots are marked beside the best one.
const GOOD_SLOTS = 2;

// What the faction lets its members see. Staff flags are not among these: a
// staff member switches those on and off for themselves. A site too old to
// send a switch has everything on. Minimum CPRs cannot be hidden while slots
// are suggested or warned about, since those are judged by them; with the
// whole assistant off, a role shows its weight and nothing else.
export function memberFeatures(config) {
  const settings = (config && config.settings) || {};
  const enabled = settings.assistant_enabled !== false;
  const suggest = enabled && settings.suggest_slots !== false;
  const warn = enabled && settings.warn_poor_slot !== false;
  return {
    enabled,
    suggest,
    warn,
    minimums: enabled && (suggest || warn || settings.show_min_cpr !== false),
    spawn: enabled && Boolean(settings.spawn_requests_enabled),
  };
}

// Whether roles show their weight, which has nothing to do with whether the
// minimums show. The faction picks what its members start with (off on a site
// too old to say); a member's own choice, saved as { show, factionId }, wins
// while they stay in the faction they made it in. Returns { show, own,
// factionShows }, `own` saying whether the member's choice is the one used.
export function weightsChoice(config, saved) {
  const factionShows = Boolean(config && config.settings && config.settings.show_role_weights);
  const factionId = config ? config.faction_id : null;
  const own =
    Boolean(saved) &&
    typeof saved.show === "boolean" &&
    factionId !== null &&
    factionId !== undefined &&
    String(saved.factionId) === String(factionId);
  return { show: own ? saved.show : factionShows, own, factionShows };
}

const HIGHEST_LEVEL = 10;

// The lowest crime level at which the faction counts productive days (usually
// the lowest it pools pay for). Below it, how soon a member starts planning
// does not matter. A faction that never counts them gets a level no crime
// reaches; a site too old to say counted them everywhere.
export function productiveFromLevel(config) {
  const from = ((config && config.settings) || {}).productive_from_level;
  if (from === undefined) return 1;
  return from === null ? HIGHEST_LEVEL + 1 : from;
}

// A crime whose level is not known is taken to be a new, high one.
export function countsProductiveDays(crime, fromLevel) {
  return (crime.level ?? HIGHEST_LEVEL) >= fromLevel;
}

// Hours until a member joining now would start planning: the planning still
// owed by everyone already in the crime. Zero for an empty crime, and for
// one whose members have all finished and which is only waiting on a slot.
export function hoursUntilPlanning(crime) {
  return crime.slots
    .filter((slot) => slot.occupied)
    .reduce((hours, slot) => hours + (1 - (slot.progress || 0)) * PLANNING_HOURS, 0);
}

// Planning owed below this counts as none: the page's clock and the site's
// rounded progress can leave a few seconds on a finished member.
const STALL_SLACK_HOURS = 0.1;

// Whether a crime is stalled: everyone in it has finished planning and it is
// only waiting on its open slots, so it is going nowhere until someone joins.
export function isStalled(crime) {
  const occupied = crime.slots.filter((slot) => slot.occupied).length;
  return occupied > 0 && occupied < crime.slots.length && hoursUntilPlanning(crime) < STALL_SLACK_HOURS;
}

// The minimum to assume for a role of a crime the site has no entry for yet
// (one released so recently that no faction has spawned it): the site's
// per-level fallback. Null when even that is missing.
function fallbackMinimum(config, level) {
  const fallbacks = config && config.fallback_min_cpr;
  if (!fallbacks) return null;
  return fallbacks[level] ?? fallbacks.default ?? null;
}

function rateSlot(slot, crime, config) {
  const role = findRole(config, crime.name, slot.name);
  const minCpr = role ? role.min_cpr : fallbackMinimum(config, crime.level);
  const weight = role && role.weight !== null && role.weight !== undefined ? role.weight : null;

  let status;
  if (slot.occupied) status = SlotStatus.Filled;
  else if (minCpr === null || slot.cpr === null) status = SlotStatus.Unrated;
  else status = slot.cpr >= minCpr ? SlotStatus.Eligible : SlotStatus.Below;

  // `assumed`: nobody has set this minimum; it is only the level's fallback.
  return { slot, minCpr, weight, status, assumed: !role && minCpr !== null };
}

// The one slot of a crime worth recommending: the heaviest role the member
// qualifies for. Role minimums rise with weight, so this leaves the light
// roles for members who cannot fill the heavy ones. A crime too new to have
// weights falls back on the role the member is best at.
function pickSlot(ratedSlots) {
  return ratedSlots
    .filter((rated) => rated.status === SlotStatus.Eligible)
    .sort((a, b) => (b.weight ?? -1) - (a.weight ?? -1) || b.slot.cpr - a.slot.cpr)[0] || null;
}

// The highest level a crime can be spawned at. Level 9 and 10 crimes are not
// spawned directly: they are the later stages of a chain that starts lower,
// so there is not always one to join, and none can be asked for.
export const HIGHEST_SPAWNABLE_LEVEL = 8;

// The level a member is held to by the "below your level" rules. A level 9 or
// 10 member is held to level 8: with no crime of their own level to join, a
// level 8 one is where they belong, not a step down.
export function heldLevel(memberLevel) {
  if (memberLevel === null || memberLevel === undefined) return null;
  return Math.min(memberLevel, HIGHEST_SPAWNABLE_LEVEL);
}

// Whether a crime is so far below a member's level that staff would flag them
// for sitting in it (the same rule as the under-levelled flag). Never, when
// either level is not known.
export function belowMemberLevel(crime, memberLevel, levelGap) {
  const held = heldLevel(memberLevel);
  if (held === null) return false;
  if (crime.level === null || crime.level === undefined) return false;
  return held - crime.level >= levelGap;
}

// Whether a crime is below what the member should be joining. A member whose
// own level is one the faction counts productive days at is held to that
// level exactly: anything under it costs the faction, so it is only ever a
// last resort. Below that level the looser under-level gap applies.
//
// The level in question is the one the member is held to (`heldLevel`), so a
// level 9 or 10 member is not below their level in a level 8 crime.
export function belowOwnLevel(crime, memberLevel, config) {
  const held = heldLevel(memberLevel);
  if (held === null) return false;
  const settings = (config && config.settings) || {};
  const gap = held >= productiveFromLevel(config) ? 1 : settings.under_level_gap ?? 2;
  return belowMemberLevel(crime, memberLevel, gap);
}

// Whether the member may ask staff for a crime at all: their faction allows it
// (and has the assistant on) and they are at or above its minimum level.
export function canAskForCrime(memberLevel, config) {
  const settings = (config && config.settings) || {};
  if (!memberFeatures(config).spawn) return false;
  if (memberLevel === null || memberLevel === undefined) return false;
  return memberLevel >= (settings.spawn_request_min_level ?? 6);
}

// The slot to suggest in a crime the faction wants saved from stalling: the
// heaviest of the roles the site listed that the member qualifies for.
function pickFillSlot(ratedSlots, fill) {
  const roles = new Set(fill.roles || []);
  return pickSlot(ratedSlots.filter((rated) => roles.has(keyFor(rated.slot.name))));
}

// Rate every slot and choose what to suggest.
//
// `member` is the viewer, when the site has said: { level, canAsk, stallFill }.
// `stallFill` is the site's `board.me.stall_fill`: crimes the faction wants
// this member to keep from stalling (its "Prefer filling stalled crimes even
// if lower level" setting), each { crime_id, roles, below_level }. Such a crime
// is suggested in one of those roles before everything else, as a stalled one
// is, even below the member's level (`fillsStall`). A crime
// below their level (`belowOwnLevel`) is never "good for them": it may still
// come first, marked `belowLevel`, as the best there is. One so far below
// that staff would flag them in it is not suggested at all to a member who
// can ask staff for a crime instead (`withheld` counts those).
//
// Returns { crimes: [{ crime, waitHours, pooled, productive, stalled, slots: [rated] }],
//           suggestions: [{ rank, crime, rated, waitHours, pooled, productive, stalled,
//                           thresholdHours, belowLevel, memberLevel }],
//           withheld, hiddenStalled }
// with `suggestions` best first. A candidate is one slot per crime. A stalled
// crime (`isStalled`) not below the member's level comes before everything
// else: its members are idle until it fills, while a fresh crime costs nobody
// anything by waiting. Stalled crimes go highest level first, then fewest open
// slots (the one closest to running), then the order below. The rest are
// ordered by: planning starts within the faction's productive threshold,
// then crime level (highest first), then crimes whose role weights are known
// before crimes too new to have any (those are judged on CPR and level
// alone, so they are still suggested, just after an equal crime we know more
// about), then the wait (shortest first), then role weight (heaviest first).
//
// `pooled` is whether productive days count at the crime's level. Where they
// do not, no wait is too long (`productive` is always true) and, in place of
// the shortest wait, the crime closest to full comes first: nothing is lost
// by waiting there, and it gets crimes finished rather than several left
// half filled.
export function rateCrimes(crimes, config, member = null) {
  const settings = (config && config.settings) || {};
  const threshold = settings.productive_threshold_hours ?? 12;
  const levelGap = settings.under_level_gap ?? 2;
  const fromLevel = productiveFromLevel(config);
  const memberLevel = member ? member.level : null;
  const holdBack = Boolean(member && member.canAsk);
  const fills = new Map(
    (member && Array.isArray(member.stallFill) ? member.stallFill : []).map((fill) => [String(fill.crime_id), fill]),
  );

  const rated = crimes.map((crime) => {
    const waitHours = hoursUntilPlanning(crime);
    const pooled = countsProductiveDays(crime, fromLevel);
    return {
      crime,
      waitHours,
      pooled,
      productive: !pooled || waitHours <= threshold,
      stalled: isStalled(crime),
      openSlots: crime.slots.filter((slot) => !slot.occupied).length,
      slots: crime.slots.map((slot) => rateSlot(slot, crime, config)),
    };
  });

  const qualifying = rated
    .map((entry) => {
      const fill = fills.get(String(entry.crime.id));
      const fillPick = fill ? pickFillSlot(entry.slots, fill) : null;
      return {
        ...entry,
        pick: fillPick || pickSlot(entry.slots),
        thresholdHours: threshold,
        memberLevel,
        fillsStall: Boolean(fillPick),
        fillBelow: Boolean(fillPick && fill.below_level),
        // The faction has waived the member's level to keep this crime going.
        belowLevel: !fillPick && belowOwnLevel(entry.crime, memberLevel, config),
        tooLow: !fillPick && belowMemberLevel(entry.crime, memberLevel, levelGap),
      };
    })
    .filter((entry) => entry.pick);
  const withheld = holdBack ? qualifying.filter((entry) => entry.tooLow).length : 0;

  const unstalls = (entry) => entry.fillsStall || (entry.stalled && !entry.belowLevel);
  const candidates = qualifying
    .filter((entry) => !holdBack || !entry.tooLow)
    .sort(
      (a, b) =>
        Number(unstalls(b)) - Number(unstalls(a)) ||
        Number(b.productive) - Number(a.productive) ||
        (b.crime.level ?? 0) - (a.crime.level ?? 0) ||
        (unstalls(a) && unstalls(b) ? Number(b.stalled) - Number(a.stalled) || a.openSlots - b.openSlots : 0) ||
        Number(b.pick.weight !== null) - Number(a.pick.weight !== null) ||
        (a.pooled || b.pooled ? 0 : a.openSlots - b.openSlots) ||
        a.waitHours - b.waitHours ||
        (b.pick.weight ?? -1) - (a.pick.weight ?? -1),
    );

  // A level 9 or 10 member drops to a level 8 crime only when no crime of
  // their own levels suits them: with one that does, a level 8 is not also
  // offered as a good alternative.
  const ownLevelsSuit =
    memberLevel > HIGHEST_SPAWNABLE_LEVEL &&
    candidates.some((entry) => entry.productive && (entry.crime.level ?? 0) > HIGHEST_SPAWNABLE_LEVEL);

  const suggestions = [];
  const best = candidates[0];
  if (best) {
    suggestions.push(suggestion(Rank.Best, best));
    // "Good" means nearly as good: as productive as the best, and not so far
    // below its level that staff would call the crime too easy.
    const lowestGoodLevel = (best.crime.level ?? 0) - (levelGap - 1);
    for (const candidate of candidates.slice(1)) {
      if (suggestions.length > GOOD_SLOTS) break;
      if (candidate.belowLevel) continue;
      if (ownLevelsSuit && (candidate.crime.level ?? 0) <= HIGHEST_SPAWNABLE_LEVEL) continue;
      if (candidate.productive !== best.productive) continue;
      if ((candidate.crime.level ?? 0) < lowestGoodLevel) continue;
      suggestions.push(suggestion(Rank.Good, candidate));
    }
  }

  // Stalled crimes Torn has not loaded that might suit the member, but whose
  // open slots we cannot rate because their CPR for the role is not known:
  // worth scrolling down for, since the page will show it.
  const hiddenStalled = rated.filter((entry) => {
    if (!entry.crime.offPage) return false;
    const fill = fills.get(String(entry.crime.id));
    if (fill) {
      const roles = new Set(fill.roles || []);
      return (
        !pickFillSlot(entry.slots, fill) &&
        entry.slots.some((slot) => slot.status === SlotStatus.Unrated && roles.has(keyFor(slot.slot.name)))
      );
    }
    return (
      entry.stalled &&
      !belowOwnLevel(entry.crime, memberLevel, config) &&
      !pickSlot(entry.slots) &&
      entry.slots.some((slot) => slot.status === SlotStatus.Unrated)
    );
  }).length;

  return { crimes: rated, suggestions, withheld, hiddenStalled };
}

function suggestion(rank, candidate) {
  return {
    rank,
    crime: candidate.crime,
    rated: candidate.pick,
    waitHours: candidate.waitHours,
    pooled: candidate.pooled,
    productive: candidate.productive,
    stalled: candidate.stalled,
    fillsStall: candidate.fillsStall,
    // Below the member's level, suggested only because the faction would rather it ran.
    fillsBelow: candidate.fillsStall && candidate.fillBelow,
    thresholdHours: candidate.thresholdHours,
    belowLevel: candidate.belowLevel,
    memberLevel: candidate.memberLevel,
  };
}

// Torn spawns crimes in pairs of levels; staff pick the pair. There is no
// asking for "9-10" (see HIGHEST_SPAWNABLE_LEVEL): a level 9 or 10 member with
// nothing to join asks for a 7-8.
export function tierFor(level) {
  if (level <= 2) return "1-2";
  if (level <= 4) return "3-4";
  if (level <= 6) return "5-6";
  return "7-8";
}

// Whether to offer the member a "ask staff for a crime" button: their faction
// allows it (and has the assistant on), they are at or above its minimum level, and the best slot on
// offer (anywhere, loaded or not) is not a decent one for them. Decent means
// it starts within the productive threshold and is not below what they
// should be joining (`belowOwnLevel`). Returns the tier to ask for, or null.
export function spawnTierToRequest(suggestions, memberLevel, config) {
  if (!canAskForCrime(memberLevel, config)) return null;

  const best = suggestions[0];
  const decent = best && best.productive && (best.fillsStall || !belowOwnLevel(best.crime, memberLevel, config));
  return decent ? null : tierFor(memberLevel);
}

// "now", "in about 3 hours", "in about 2 days".
export function describeWait(hours) {
  if (hours < 0.5) return "now";
  if (hours < 36) {
    const rounded = Math.max(1, Math.round(hours));
    return `in about ${rounded} hour${rounded === 1 ? "" : "s"}`;
  }
  const days = Math.round(hours / 24);
  return `in about ${days} days`;
}
