import { BRAND } from "#brand";
import { escapeHtml } from "../../core/dom.js";
import { formatDateTime } from "../../core/time.js";
import { ACTIONS, ASSETS, combine, formatAmount, isFinished, nextItem, payLabel, summary, unmarked, waitLeft } from "./logic.js";

// Batch pay's HTML, from the controller's state. Buttons carry
// `data-nfh-bp="<what>"` and the controller acts on clicks by that.

const e = escapeHtml;

const MARKS = { danger: "!", warning: "!", info: "i", success: "✓" };

function msg(tone, html) {
  return `<div class="nfh-msg nfh-msg--${tone}"><span class="nfh-msg__mark" aria-hidden="true">${MARKS[tone]}</span><span class="nfh-msg__text"><span>${html}</span></span></div>`;
}

function block(title, meta, body, extra = "") {
  return `<div class="nfh-block nfh-bp-block ${extra}"><div class="nfh-block__head">${e(title)}${meta ? ` <span class="nfh-block__meta">${meta}</span>` : ""}</div>${body}</div>`;
}

function who(entry) {
  return `<a href="/profiles.php?XID=${e(entry.id)}" target="_blank" rel="noopener">${e(entry.name || "Player")}</a> <span class="nfh-muted">[${e(entry.id)}]</span>`;
}

function outsideTag(entry, people) {
  return people.get(entry.id)?.inFaction === false ? ' <span class="nfh-tag nfh-tag--danger">Not in faction</span>' : "";
}

function parts(entry) {
  if (!entry.parts || entry.parts.length < 2) return entry.parts?.[0] ? `<span class="nfh-muted">${e(entry.parts[0].title)}</span>` : "";
  return `<span class="nfh-muted">${entry.parts.map((part) => `${e(part.title)} ${e(formatAmount(part.amount))}`).join(" · ")}</span>`;
}

function memberTable(rows, run, people, statusCell) {
  const asset = run?.asset || "money";
  return `<div class="nfh-table nfh-bp-table" role="table">
    <div class="nfh-table__head" role="row"><span role="columnheader">Member</span><span role="columnheader" class="nfh-num">${asset === "points" ? "Points" : "Amount"}</span>${statusCell ? '<span role="columnheader">Status</span>' : ""}</div>
    ${rows
      .map(
        (entry) => `<div class="nfh-bp-row${statusCell && entry.status !== "pending" ? " nfh-bp-row--settled" : ""}" role="row">
        <span role="cell" class="nfh-bp-who">${who(entry)}${outsideTag(entry, people)}<br>${parts(entry)}</span>
        <span role="cell" class="nfh-num">${e(formatAmount(entry.amount, asset))}</span>
        ${statusCell ? `<span role="cell">${statusCell(entry)}</span>` : ""}
      </div>`,
      )
      .join("")}
  </div>`;
}

function statusTag(next) {
  return (entry) => {
    if (entry.status === "paid") return '<span class="nfh-tag nfh-tag--success">Paid</span>';
    if (entry.status === "skipped") return '<span class="nfh-tag nfh-tag--warning">Skipped</span>';
    return next && next.id === entry.id ? '<span class="nfh-tag nfh-tag--info">Next</span>' : '<span class="nfh-tag">Waiting</span>';
  };
}

function facts(run) {
  const totals = summary(run);
  return `<div class="nfh-facts">
    <div class="nfh-fact"><span class="nfh-fact__label">Action</span><span>${e(ACTIONS[run.action].label)} · ${e(ASSETS[run.asset].label)}</span></div>
    <div class="nfh-fact"><span class="nfh-fact__label">Paid</span><span><b>${totals.paidCount}</b> of ${totals.count} · ${e(formatAmount(totals.paidTotal, run.asset))} of ${e(formatAmount(totals.total, run.asset))}</span></div>
    ${totals.skippedCount ? `<div class="nfh-fact"><span class="nfh-fact__label">Skipped</span><span>${totals.skippedCount}</span></div>` : ""}
  </div>`;
}

function linkBlock(state) {
  const { link } = state;
  if (!link) return "";
  if (link.error) return msg("danger", `<b>This batch pay link can't be used.</b> ${e(link.error)}`);
  const total = link.entries.reduce((sum, [, amount]) => sum + amount, 0);
  const rows = link.entries.map(([id, amount]) => ({ id, amount, name: state.people.get(id)?.name, parts: [] }));
  return block(
    "From the link",
    `${link.entries.length} ${link.entries.length === 1 ? "member" : "members"} · ${e(formatAmount(total, link.asset))}`,
    `<div class="nfh-bp-pad">
      <div class="nfh-row"><span class="nfh-row__label">Action</span><span class="nfh-row__value">${e(ACTIONS[link.action].label)} · ${e(ASSETS[link.asset].label)}</span></div>
    </div>
    ${memberTable(rows, link, state.people)}
    <div class="nfh-bp-actions"><button type="button" class="torn-btn" data-nfh-bp="start-link">Pay this list</button></div>`,
  );
}

function sourcesBlock(state) {
  const site = state.site;
  if (site.loading) return block("Payouts waiting", "", '<div class="nfh-bp-pad nfh-muted">Loading…</div>');
  if (!site.asked) {
    // With a link open the site is only asked when the member wants it.
    if (state.link && state.siteAvailable) {
      return `<div class="nfh-bp-actions nfh-bp-actions--bare"><button type="button" class="nfh-btn" data-nfh-bp="load-site">Show payouts waiting on ${e(BRAND.site)}</button></div>`;
    }
    return state.link ? "" : msg("info", "Open a batch pay link to pay a list of members here.");
  }
  if (!site.sources.length) return msg("info", `No payouts waiting on ${e(BRAND.site)}.`);
  const rows = combine(site.sources, [...state.picked]);
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  const choices = site.sources
    .map(
      (source) => `<label class="nfh-bp-source">
        <input type="checkbox" data-nfh-bp-source="${e(source.key)}"${state.picked.has(source.key) ? " checked" : ""}>
        <span><b>${e(source.title)}</b> · ${e(formatAmount(source.total))} · ${source.members.length} ${source.members.length === 1 ? "member" : "members"}
        <a href="${e(source.url)}" target="_blank" rel="noopener">Report</a>${source.note ? `<br><span class="nfh-muted">${e(source.note)}</span>` : ""}</span>
      </label>`,
    )
    .join("");
  const action = Object.entries(ACTIONS)
    .map(
      ([key, spec]) => `<label class="nfh-bp-choice"><input type="radio" name="nfh-bp-action" value="${key}" data-nfh-bp-action${state.action === key ? " checked" : ""}> ${e(spec.label)}</label>`,
    )
    .join("");
  return block(
    "Payouts waiting",
    `${site.sources.length} on ${e(BRAND.site)}`,
    `<div class="nfh-bp-pad">
      <div class="nfh-bp-links"><button type="button" class="nfh-link-btn" data-nfh-bp="pick-all">Select all</button> <button type="button" class="nfh-link-btn" data-nfh-bp="pick-none">Select none</button></div>
      ${choices}
      <div class="nfh-bp-choices" role="radiogroup" aria-label="How to pay">${action}</div>
    </div>
    ${rows.length ? memberTable(rows, null, state.people) : '<div class="nfh-bp-pad nfh-muted">Pick at least one payout.</div>'}
    <div class="nfh-bp-actions"><button type="button" class="torn-btn" data-nfh-bp="start-site"${rows.length ? "" : " disabled"}>Pay ${rows.length} ${rows.length === 1 ? "member" : "members"} · ${e(formatAmount(total))}</button></div>`,
  );
}

function payButton(state, run) {
  const entry = nextItem(run);
  if (!entry) return "";
  const problem = state.problem;
  if (problem && problem.unclear) {
    return `${msg("warning", `<b>Torn didn't give a clear answer for ${e(entry.name || entry.id)}.</b> ${e(problem.message)} Check their balance in Torn's list before going on.`)}
      <div class="nfh-bp-actions"><button type="button" class="torn-btn" data-nfh-bp="was-paid">It was paid</button> <button type="button" class="nfh-link-btn" data-nfh-bp="not-paid">It wasn't: try again</button></div>`;
  }
  const wait = waitLeft(state.lastAt, Date.now());
  const label = state.paying ? "Sending…" : payLabel(run, entry);
  return `${problem ? msg("danger", `<b>Not paid.</b> ${e(problem.message)}`) : ""}
    <div class="nfh-bp-actions">
      <button type="button" class="torn-btn nfh-bp-pay" data-nfh-bp="pay"${state.paying || wait ? " disabled" : ""}>${e(label)}</button>
      <button type="button" class="nfh-link-btn" data-nfh-bp="skip"${state.paying ? " disabled" : ""}>Skip ${e(entry.name || "this member")}</button>
    </div>
    <p class="nfh-bp-hint nfh-muted">One payment per click. Your progress is saved after each one, so you can leave and come back.</p>`;
}

function discardControl(state, label) {
  return state.confirm === "discard"
    ? `<span class="nfh-bp-confirm">Throw away this run? Payments already sent stay sent. <button type="button" class="nfh-link-btn" data-nfh-bp="discard-yes">Discard</button> · <button type="button" class="nfh-link-btn" data-nfh-bp="confirm-no">Keep</button></span>`
    : `<button type="button" class="nfh-link-btn" data-nfh-bp="discard">${e(label)}</button>`;
}

function runBlock(state, run) {
  return block(
    "Paying",
    `started ${e(formatDateTime(new Date(run.created)))} TCT`,
    `${facts(run)}
    <div class="nfh-bp-pad">${payButton(state, run)}</div>
    ${memberTable(run.items, run, state.people, statusTag(nextItem(run)))}
    <div class="nfh-bp-actions">${discardControl(state, "Discard this run")}</div>`,
  );
}

function mailSection(state, run) {
  if (!run.sources.length) return "";
  if (!state.site.canMail) return "";
  const mail = run.mail;
  const body = mail
    ? msg("success", `<b>Template saved: ${e(mail.name)}.</b> Pick it in the mail bar on the faction newsletter, or <a href="${e(mail.url)}" target="_blank" rel="noopener">open it on ${e(BRAND.site)}</a>.`)
    : `${state.mailError ? msg("danger", e(state.mailError)) : ""}<p class="nfh-bp-hint">A faction mail with a section for each payout, ready to send from the newsletter.</p>
       <div class="nfh-bp-actions"><button type="button" class="torn-btn" data-nfh-bp="mail"${state.mailing ? " disabled" : ""}>${state.mailing ? "Saving…" : "Make a mail template"}</button></div>`;
  return block("Faction mail", "", `<div class="nfh-bp-pad">${body}</div>`);
}

function markRow(state, source) {
  const status = source.marked
    ? '<span class="nfh-tag nfh-tag--success">Marked paid</span>'
    : `<span class="nfh-tag">Not marked</span>${source.error ? ` <span class="nfh-bp-error">${e(source.error)}</span>` : ""}`;
  const confirm = state.confirm === `mark:${source.key}`;
  const action = source.marked
    ? ""
    : confirm
      ? `<span class="nfh-bp-confirm">Have you sent the revive pay mail? Marking it paid empties the payout list and ${e(BRAND.site)} keeps no copy of it. <button type="button" class="nfh-link-btn" data-nfh-bp="mark-yes" data-nfh-bp-key="${e(source.key)}">Yes, mark paid</button> · <button type="button" class="nfh-link-btn" data-nfh-bp="confirm-no">Not yet</button></span>`
      : `<button type="button" class="nfh-btn" data-nfh-bp="mark" data-nfh-bp-key="${e(source.key)}"${state.marking ? " disabled" : ""}>Mark paid</button>`;
  return `<div class="nfh-bp-mark"><span><b>${e(source.title)}</b> · ${e(formatAmount(source.total))} <a href="${e(source.url)}" target="_blank" rel="noopener">Report</a><br>${status}</span><span>${action}</span></div>`;
}

function markSection(state, run) {
  if (!run.sources.length) return "";
  const left = unmarked(run);
  const all =
    left.length > 1
      ? state.confirm === "mark-all"
        ? `<span class="nfh-bp-confirm">This includes revive pay. Have you sent the revive pay mail? Marking it paid empties the payout list and ${e(BRAND.site)} keeps no copy of it. <button type="button" class="nfh-link-btn" data-nfh-bp="mark-all-yes">Yes, mark all paid</button> · <button type="button" class="nfh-link-btn" data-nfh-bp="confirm-no">Not yet</button></span>`
        : `<button type="button" class="torn-btn" data-nfh-bp="mark-all"${state.marking ? " disabled" : ""}>${state.marking ? "Marking…" : "Mark all paid"}</button>`
      : "";
  return block(
    `Mark paid on ${BRAND.site}`,
    left.length ? `${left.length} left` : "All marked",
    `<div class="nfh-bp-pad">
      ${left.length ? `<p class="nfh-bp-hint">Marking a report paid locks it and tells its members. This run stays saved in the script, so you can send the mail first and come back here to mark it.</p>` : ""}
      ${run.sources.map((source) => markRow(state, source)).join("")}
      ${all ? `<div class="nfh-bp-actions">${all}</div>` : ""}
    </div>`,
  );
}

function doneBlocks(state, run) {
  const totals = summary(run);
  const finish =
    state.confirm === "finish"
      ? `<span class="nfh-bp-confirm">Finish without marking ${unmarked(run).length} paid? <button type="button" class="nfh-link-btn" data-nfh-bp="finish-yes">Finish</button> · <button type="button" class="nfh-link-btn" data-nfh-bp="confirm-no">Keep</button></span>`
      : `<button type="button" class="torn-btn" data-nfh-bp="finish">Finish</button>`;
  return [
    msg(
      "success",
      `<b>Paid ${totals.paidCount} ${totals.paidCount === 1 ? "member" : "members"} · ${e(formatAmount(totals.paidTotal, run.asset))}.</b>${totals.skippedCount ? ` ${totals.skippedCount} skipped.` : ""}`,
    ),
    totals.skippedCount ? msg("warning", `<b>${totals.skippedCount} skipped.</b> Pay them by hand before marking anything paid.`) : "",
    mailSection(state, run),
    markSection(state, run),
    block("This run", "", `${facts(run)}${memberTable(run.items, run, state.people, statusTag(null))}<div class="nfh-bp-actions">${finish}</div>`),
  ].join("");
}

function historyBlock(state) {
  if (!state.history.length) return "";
  const open = state.historyOpen;
  return `<div class="nfh-block nfh-bp-block">
    <button type="button" class="nfh-block__head nfh-block__head--toggle" aria-expanded="${open}" data-nfh-bp="history">Recent runs <span class="nfh-block__meta">${state.history.length}</span></button>
    ${
      open
        ? state.history
            .map(
              (entry) => `<div class="nfh-row nfh-row--wide-label"><span class="nfh-row__label">${e(formatDateTime(new Date(entry.finished)))} TCT</span><span class="nfh-row__value">${entry.count} paid · ${e(formatAmount(entry.total, entry.asset))}${entry.skipped ? ` · ${entry.skipped} skipped` : ""}${
                entry.sources.length ? `<br><span class="nfh-muted">${entry.sources.map((source) => `${e(source.title)}${source.marked ? "" : " (not marked)"}`).join(" · ")}</span>` : ""
              }</span></div>`,
            )
            .join("")
        : ""
    }
  </div>`;
}

// The few words beside the title while the panel is closed, so a run in
// progress or a payout still to mark paid isn't forgotten.
export function titleStatus(state) {
  const run = state.run;
  if (!run) return "";
  const totals = summary(run);
  if (!isFinished(run)) return `Paying: ${totals.paidCount} of ${totals.count} paid`;
  const left = unmarked(run).length;
  return left ? `${left} still to mark paid` : "Done: finish the run";
}

// The title bar: one line, and the panel's only line until it is opened.
export function renderTitle(state) {
  const status = state.open ? "" : titleStatus(state);
  return `<span class="nfh-bp-title">Batch pay${status ? ` <span class="nfh-bp-status">· ${e(status)}</span>` : ""}</span>
    <span class="nfh-panel__tools"><button type="button" class="nfh-btn" data-nfh-bp="toggle" aria-expanded="${state.open}" aria-controls="nfh-batch-pay-body">${state.open ? "Hide" : "Show"}</button></span>`;
}

// The panel's body, while it is open.
export function renderBody(state) {
  const run = state.run;
  const sections = [];
  if (run) {
    if (state.link && !state.link.error && !state.linkMatches) {
      sections.push(msg("warning", "<b>This link has a different list from your unfinished run.</b> Finish or discard the run below first, then open the link again."));
    }
    sections.push(isFinished(run) ? doneBlocks(state, run) : runBlock(state, run));
  } else {
    sections.push(linkBlock(state), sourcesBlock(state));
  }
  sections.push(historyBlock(state));
  return sections.filter(Boolean).join("");
}

