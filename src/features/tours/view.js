import { BRAND } from "#brand";
import { escapeHtml } from "../../core/dom.js";

// The feature tours' markup: the step card, the bar shown while a tour's next
// step is on another page, the sidebar row and the list of tours. HTML only;
// index.js puts it on the page and answers the clicks (data-nfh-tour-act).

// Step text is Markdown the site turned into HTML with raw HTML dropped and
// only safe links kept. Cleaned again here before it goes on Torn's page:
// only plain formatting tags and http(s) links survive.
const ALLOWED_TAGS = new Set(["P", "BR", "STRONG", "B", "EM", "I", "CODE", "UL", "OL", "LI", "A", "BLOCKQUOTE", "H3", "H4", "HR", "DEL", "S"]);

export function cleanHtml(html) {
  const template = document.createElement("template");
  template.innerHTML = html || "";
  const walk = (node) => {
    for (const child of [...node.children]) {
      if (!ALLOWED_TAGS.has(child.tagName)) {
        // Keep the text of a tag we don't allow, never its markup.
        child.replaceWith(document.createTextNode(child.textContent));
        continue;
      }
      for (const attribute of [...child.attributes]) {
        const keep = child.tagName === "A" && attribute.name === "href" && /^https?:\/\//i.test(attribute.value);
        if (!keep) child.removeAttribute(attribute.name);
      }
      if (child.tagName === "A") {
        child.setAttribute("target", "_blank");
        child.setAttribute("rel", "noopener noreferrer");
      }
      walk(child);
    }
  };
  walk(template.content);
  return template.innerHTML;
}

const act = (name, label, className, extra = "") =>
  `<button type="button" class="${className}" data-nfh-tour-act="${name}"${extra}>${escapeHtml(label)}</button>`;

function mediaHtml(media) {
  if (!media || !media.url) return "";
  const size = media.width && media.height ? ` width="${Number(media.width)}" height="${Number(media.height)}"` : "";
  if (media.kind === "video") {
    return `<video class="nfh-tour__media" src="${escapeHtml(media.url)}"${size} autoplay loop muted playsinline aria-hidden="true"></video>`;
  }
  return `<img class="nfh-tour__media" src="${escapeHtml(media.url)}"${size} alt="">`;
}

// One step's card. `nav` says which buttons it gets: back, the forward button's
// kind (next, done, go: "Take me there") and whether "Not now" is offered.
export function cardHtml({ tour, step, index, count, nav }) {
  const draft = tour.draft ? ' <span class="nfh-tag nfh-tag--warning">Draft</span>' : "";
  const note =
    index === 0 && tour.change_note_html
      ? `<div class="nfh-msg nfh-msg--info nfh-tour__changed"><span class="nfh-msg__mark" aria-hidden="true">i</span><div class="nfh-msg__text"><b>What changed</b>${cleanHtml(tour.change_note_html)}</div></div>`
      : "";
  const action = step.action && step.action.label ? `<div class="nfh-tour__action">${act("action", step.action.label, "nfh-btn")}</div>` : "";
  const forward = { next: "Next", done: "Done", go: "Take me there" }[nav.forward];
  const goHint = nav.forward === "go" ? '<span class="nfh-tour__hint">The next step is on another page.</span>' : "";
  return (
    `<section class="nfh-panel nfh-tour" role="dialog" aria-labelledby="nfh-tour-title" data-nfh-tour-card>` +
    `<div class="nfh-panel__title title-black top-round"><span id="nfh-tour-title">${escapeHtml(tour.title)}${draft}</span>` +
    `<span class="nfh-panel__tools"><span class="nfh-tour__count">${index + 1} of ${count}</span>` +
    `<button type="button" class="nfh-icon-btn" data-nfh-tour-act="close" aria-label="Close the tour">✕</button></span></div>` +
    `<div class="nfh-panel__body"><div class="nfh-block nfh-tour__block">` +
    note +
    mediaHtml(step.media) +
    (step.title ? `<div class="nfh-block__head nfh-tour__step-title">${escapeHtml(step.title)}</div>` : "") +
    `<div class="nfh-tour__text">${cleanHtml(step.body_html)}</div>` +
    action +
    `</div><div class="nfh-tour__nav">` +
    (nav.back ? act("back", "Back", "nfh-link-btn") : "") +
    (nav.later ? act("later", "Not now", "nfh-link-btn") : "") +
    goHint +
    act(nav.forward, forward, "torn-btn") +
    `</div></div></section>`
  );
}

// The bar for a tour whose next step is on another page.
export function awayHtml({ tour, index, count }) {
  return (
    `<div class="nfh-msg nfh-msg--info nfh-tour-away" role="status">` +
    `<span class="nfh-msg__mark" aria-hidden="true">i</span>` +
    `<span class="nfh-msg__text"><b>${escapeHtml(tour.title)}</b> · step ${index + 1} of ${count} is on another page. ` +
    act("go", "Take me there", "nfh-link-btn") +
    " · " +
    act("close", "Stop the tour", "nfh-link-btn") +
    `</span></div>`
  );
}

// The row at the top of Torn's sidebar while something is new.
export function chipHtml(label) {
  return `<button type="button" class="nfh-tours-chip" data-nfh-tour-act="list"><span class="nfh-tours-chip__name">${escapeHtml(BRAND.script)}</span><span class="nfh-tours-chip__count">${escapeHtml(label)}</span></button>`;
}

function tourRow(tour, pending) {
  const changed = tour.mode === "changed";
  const tag = tour.draft
    ? '<span class="nfh-tag nfh-tag--warning">Draft</span>'
    : pending
      ? `<span class="nfh-tag nfh-tag--info">${changed ? "Changed" : "New"}</span>`
      : "";
  const note = pending && changed && tour.change_note_html ? `<div class="nfh-tours-list__note">${cleanHtml(tour.change_note_html)}</div>` : "";
  const actions = pending
    ? act("start", "Show me", "nfh-btn nfh-btn--primary", ` data-tour="${tour.id}"`) +
      act("snooze", "Not now", "nfh-link-btn", ` data-tour="${tour.id}"`) +
      act("dismiss", "Don't show", "nfh-link-btn", ` data-tour="${tour.id}"`)
    : act("start", "Replay", "nfh-btn", ` data-tour="${tour.id}"`);
  return (
    `<li class="nfh-tours-list__item">` +
    `<div class="nfh-tours-list__head"><b>${escapeHtml(tour.title)}</b> ${tag}</div>` +
    (tour.summary ? `<div class="nfh-tours-list__summary">${escapeHtml(tour.summary)}</div>` : "") +
    note +
    `<div class="nfh-tours-list__actions">${actions}</div></li>`
  );
}

// The list behind the sidebar row and the controls panel's "Tours" link: new
// and changed tours first, the rest to replay, then this browser's settings.
export function listHtml({ pending, others, prefs, preview, loading, error }) {
  let body;
  if (loading) {
    body = '<div class="nfh-block"><div class="nfh-row"><span class="nfh-row__value nfh-muted">Loading…</span></div></div>';
  } else if (error) {
    body = `<div class="nfh-msg nfh-msg--danger"><span class="nfh-msg__mark" aria-hidden="true">!</span><span class="nfh-msg__text">Couldn't load the tours from ${escapeHtml(BRAND.site)}. ${act("retry", "Try again", "nfh-link-btn")}</span></div>`;
  } else {
    const section = (title, tours, isPending) =>
      tours.length
        ? `<div class="nfh-block"><div class="nfh-block__head">${title}</div><ul class="nfh-tours-list">${tours.map((t) => tourRow(t, isPending)).join("")}</ul></div>`
        : "";
    body =
      section("New for you", pending, true) +
      section("Tours", others, false) +
      (pending.length + others.length === 0
        ? '<div class="nfh-block"><div class="nfh-row"><span class="nfh-row__value">No tours for you yet.</span></div></div>'
        : "");
  }
  const settings =
    `<div class="nfh-block nfh-tours-settings"><div class="nfh-block__head">Settings</div>` +
    `<label class="nfh-tours-settings__row"><input type="checkbox" data-nfh-tour-pref="on"${prefs.on ? " checked" : ""}> Show tours and what's new on Torn's pages</label>` +
    (preview
      ? `<label class="nfh-tours-settings__row"><input type="checkbox" data-nfh-tour-pref="drafts"${prefs.drafts ? " checked" : ""}> Preview draft tours</label>`
      : "") +
    `<div class="nfh-tours-settings__row">${act("reset", "Start every tour afresh", "nfh-link-btn")}<span class="nfh-tours-settings__status" role="status"></span></div>` +
    `</div>`;
  return (
    `<section class="nfh-panel nfh-dialog nfh-tours-dialog" role="dialog" aria-modal="true" aria-labelledby="nfh-tours-title">` +
    `<div class="nfh-panel__title title-black top-round"><span id="nfh-tours-title">What's new in ${escapeHtml(BRAND.script)}</span>` +
    `<button type="button" class="nfh-icon-btn" data-nfh-tour-act="list-close" aria-label="Close">✕</button></div>` +
    `<div class="nfh-panel__body">${body}${settings}</div></section>`
  );
}
