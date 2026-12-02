// The recruiting box's attempts and staff notes: the pure wording (no DOM),
// unit tested.

const DAY_MS = 24 * 60 * 60 * 1000;

// "today", "3d ago", "5mo ago".
export function agoText(days) {
  const n = Math.max(0, Math.floor(Number(days)));
  if (n === 0) return "today";
  if (n < 31) return `${n}d ago`;
  return `${Math.floor(n / 30)}mo ago`;
}

// "12 Nov 2026", in Torn's own time (UTC).
export function shortDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function daysSince(iso, now) {
  const at = new Date(iso).getTime();
  if (Number.isNaN(at)) return null;
  return Math.max(0, Math.floor((now - at) / DAY_MS));
}

// "12 Nov 2026 (3d ago)"
export function whenText(iso, now) {
  const days = daysSince(iso, now);
  return days === null ? "" : `${shortDate(iso)} (${agoText(days)})`;
}

// The parts of an attempt's line: when, who and their faction then, and the
// recruiting score at the time.
export function attemptParts(attempt, now) {
  const who = attempt.recruiter?.name || (attempt.recruiter?.id ? `Player ${attempt.recruiter.id}` : "Someone");
  return {
    when: whenText(attempt.at, now),
    who,
    faction: attempt.faction?.name || null,
    score: attempt.composite === null || attempt.composite === undefined ? null : String(Math.round(Number(attempt.composite))),
  };
}

// "Fog (Blast Radius) · 12 Nov 2026 · edited by Ash, 13 Nov 2026"
export function noteMeta(note, attempts = []) {
  const author = note.author?.name || "Someone";
  const parts = [note.author?.faction ? `${author} (${note.author.faction})` : author];
  if (note.at) parts.push(shortDate(note.at));
  const attempt = note.attempt_id ? attempts.find((candidate) => candidate.id === note.attempt_id) : null;
  if (attempt) parts.push(`with the attempt of ${shortDate(attempt.at)}`);
  if (note.edited) parts.push(`edited by ${note.edited.name || "someone"}, ${shortDate(note.edited.at)}`);
  return parts.join(" · ");
}
