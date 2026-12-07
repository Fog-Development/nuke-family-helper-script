// Batch pay's rules, kept free of the browser so they can be unit tested
// (test/unit/batch-pay-logic.test.mjs).
//
// A run is the list being paid, saved after every payment so it survives a
// reload, a crash or the member walking away halfway:
//
//   { id, created, origin: "link" | "site", action: "add" | "give",
//     asset: "money" | "points",
//     sources: [{ key, kind, title, url, total, payout_ids?, note?, marked? }],
//     items: [{ id, name, amount, parts: [{ key, title, amount }],
//               status: "pending" | "paid" | "skipped", at? }],
//     mail?: { id, name, url } }

export const ACTIONS = {
  add: { option: "addToBalance", verb: "Add", label: "Add to balance" },
  give: { option: "giveMoney", verb: "Give", label: "Give" },
};

export const ASSETS = {
  money: { sid: "factionsGiveMoney", label: "Money" },
  points: { sid: "factionsGivePoints", label: "Points" },
};

// A short pause after each payment, so a double click (or a doubled tap on a
// phone) can't pay the next member before their name is on the button.
export const MIN_GAP_MS = 400;

// Completed runs remembered for the history list.
export const HISTORY_LIMIT = 10;

// The list in a batch pay link (`#/tab=controls&batbal_uids=1,2&batbal_amounts=5,6`,
// with optional `batbal_action=add|give` and `batbal_asset=money|points`): the
// old Batch Balance script's parameters, read the same way. Null when the page
// has none, `{ error }` when they are wrong.
export function parseLink(hash) {
  const params = new URLSearchParams(String(hash || "").replace(/^#/, ""));
  if (params.get("/tab") !== "controls") return null;
  const uids = params.get("batbal_uids");
  const amounts = params.get("batbal_amounts");
  if (uids === null || amounts === null) return null;

  const ids = uids.split(",");
  // URLSearchParams reads a "+" as a space, so a "+5" arrives as " 5".
  const values = amounts.split(",").map((value) => value.trim());
  if (ids.length !== values.length) return { error: "The link's player list and amounts are different lengths." };
  if (ids.some((id) => !/^\d+$/.test(id))) return { error: "The link's player list isn't a list of player IDs." };
  if (values.some((value) => !/^[+-]?\d{1,11}$/.test(value))) return { error: "The link's amounts aren't whole numbers." };
  const action = params.get("batbal_action") ?? "add";
  if (!ACTIONS[action]) return { error: "The link's action must be add or give." };
  const asset = params.get("batbal_asset") ?? "money";
  if (!ASSETS[asset]) return { error: "The link's asset must be money or points." };

  const entries = ids.map((id, i) => [Number(id), parseInt(values[i], 10)]).filter(([, amount]) => amount !== 0);
  if (entries.length === 0) return { error: "Every amount in the link is zero." };
  return { entries, action, asset };
}

// Members' totals across the chosen sources, biggest first. Each keeps what
// it is made of, so the member can see why they get what they get.
export function combine(sources, keys) {
  const chosen = new Set(keys);
  const byId = new Map();
  for (const source of sources) {
    if (!chosen.has(source.key)) continue;
    for (const member of source.members || []) {
      const row = byId.get(member.id) || { id: member.id, name: member.name || null, amount: 0, parts: [] };
      row.name = row.name || member.name || null;
      row.amount += member.amount;
      row.parts.push({ key: source.key, title: source.title, amount: member.amount });
      byId.set(member.id, row);
    }
  }
  return [...byId.values()].filter((row) => row.amount !== 0).sort((a, b) => b.amount - a.amount || a.id - b.id);
}

function item(row) {
  return { id: row.id, name: row.name || null, amount: row.amount, parts: row.parts || [], status: "pending" };
}

// Fills in names the run doesn't have yet from the balance list (which Torn
// may draw after the run was started); the same run when nothing changes.
export function withNames(run, names) {
  if (!run || !run.items.some((entry) => !entry.name && names.get(entry.id)?.name)) return run;
  return { ...run, items: run.items.map((entry) => (entry.name || !names.get(entry.id)?.name ? entry : { ...entry, name: names.get(entry.id).name })) };
}

export function runFromLink(link, names, now) {
  return {
    id: now,
    created: now,
    origin: "link",
    action: link.action,
    asset: link.asset,
    sources: [],
    items: link.entries.map(([id, amount]) => item({ id, amount, name: names.get(id)?.name })),
  };
}

export function runFromSources(sources, keys, action, now) {
  const chosen = new Set(keys);
  return {
    id: now,
    created: now,
    origin: "site",
    action,
    asset: "money",
    sources: sources
      .filter((source) => chosen.has(source.key))
      .map(({ key, kind, title, url, total, payout_ids, note }) => ({ key, kind, title, url, total, payout_ids, note })),
    items: combine(sources, keys).map(item),
  };
}

// Whether a saved run is the link's list (same people, amounts, action and asset).
export function matchesLink(run, link) {
  if (!run || !link || run.origin !== "link") return false;
  if (run.action !== link.action || run.asset !== link.asset || run.items.length !== link.entries.length) return false;
  return link.entries.every(([id, amount], i) => run.items[i].id === id && run.items[i].amount === amount);
}

export function nextItem(run) {
  return run?.items.find((entry) => entry.status === "pending") || null;
}

export function isFinished(run) {
  return !!run && !nextItem(run);
}

export function summary(run) {
  const total = run.items.reduce((sum, entry) => sum + entry.amount, 0);
  const paid = run.items.filter((entry) => entry.status === "paid");
  const skipped = run.items.filter((entry) => entry.status === "skipped");
  return {
    count: run.items.length,
    total,
    paidCount: paid.length,
    paidTotal: paid.reduce((sum, entry) => sum + entry.amount, 0),
    skippedCount: skipped.length,
    leftCount: run.items.length - paid.length - skipped.length,
  };
}

// A new run with one member's payment settled.
export function settle(run, id, status, now) {
  return { ...run, items: run.items.map((entry) => (entry.id === id && entry.status === "pending" ? { ...entry, status, at: now } : entry)) };
}

// How long until the next payment may be sent.
export function waitLeft(lastAt, now) {
  return lastAt ? Math.max(0, lastAt + MIN_GAP_MS - now) : 0;
}

// What Torn's answer to a payment means. `{ paid: true }`, or `{ paid: false,
// message }` for a refusal Torn explained. A reply that isn't Torn's JSON
// (a login page, an error page) is `unclear`: the member checks before
// trying again.
export function readAnswer(answer) {
  if (!answer || !answer.ok) {
    return { paid: false, unclear: !answer || !answer.status, message: `Torn refused it (${answer?.status || "no reply"}).` };
  }
  let data;
  try {
    data = JSON.parse(answer.text);
  } catch (error) {
    return { paid: false, unclear: true, message: "Torn's answer wasn't what was expected." };
  }
  if (data && data.success === true) return { paid: true };
  const reason = (data && (data.error || data.message || data.text)) || "Torn said no.";
  return { paid: false, unclear: false, message: String(reason).replace(/<[^>]*>/g, "").slice(0, 200) };
}

// The button's words, which say exactly what one click does.
export function payLabel(run, entry, formatter = formatAmount) {
  const verb = ACTIONS[run.action].verb;
  const who = `${entry.name || "Player"} [${entry.id}]`;
  const amount = formatter(entry.amount, run.asset);
  return run.action === "add" ? `${verb} ${amount} to ${who}'s balance` : `${verb} ${amount} to ${who}`;
}

export function formatAmount(amount, asset = "money") {
  const sign = amount < 0 ? "-" : "";
  const digits = Math.abs(amount).toLocaleString("en-US");
  return asset === "points" ? `${sign}${digits} points` : `${sign}$${digits}`;
}

// The sources still to mark paid, and whether one is revive pay (which needs
// the mail sent first: marking it paid empties the site's list).
export function unmarked(run) {
  return (run?.sources || []).filter((source) => !source.marked);
}

export function markSources(run, results, now) {
  return {
    ...run,
    sources: run.sources.map((source) => (results[source.key]?.ok ? { ...source, marked: now } : { ...source, error: results[source.key]?.message || source.error })),
  };
}

// The site's sources payload, as the API sends it for a request.
export function sourcePayload(sources) {
  return sources.map((source) => (source.payout_ids ? { key: source.key, payout_ids: source.payout_ids } : { key: source.key }));
}

// The finished run as kept in the history: totals only, no member list.
export function historyEntry(run, now) {
  const totals = summary(run);
  return {
    id: run.id,
    finished: now,
    origin: run.origin,
    action: run.action,
    asset: run.asset,
    count: totals.paidCount,
    skipped: totals.skippedCount,
    total: totals.paidTotal,
    sources: run.sources.map((source) => ({ title: source.title, marked: !!source.marked })),
  };
}

export function addToHistory(history, entry) {
  return [entry, ...(history || []).filter((old) => old.id !== entry.id)].slice(0, HISTORY_LIMIT);
}
