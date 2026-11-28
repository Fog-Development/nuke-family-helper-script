# UI style guide

How everything the script draws on Torn should look and behave. Read this before adding or changing any UI. The shared pieces described here live in `src/styles.css` under "Shared UI components"; use them instead of writing new one-off styles.

## The look

The script's UI should look like it belongs on Torn and still be recognisable as ours.

- **Belongs on Torn.** Use Torn's own title bars, buttons, fonts and grey rows. Reuse Torn's classes where they exist (`title-black` for title bars, `torn-btn` for buttons) so they follow Torn's theme and any change Torn makes.
- **Recognisably ours.** Title bars say **Nuke Family** (or the feature's name, like "OC Assistant"). Never copy Torn's own wording in a way that could pass for Torn's UI.
- **Easy to read for everyone.** Members with dyslexia found that sections running into each other were the hardest thing to read. Every distinct piece of information gets its own bordered block, with a visible gap between blocks.

## Readability rules

These come before anything else in this guide.

1. **Separate sections visibly.** Each section is an `nfh-block`: its own border, rounded corners, and an 8px gap from the next one on a darker background (`nfh-panel__body`). Don't separate sections with a single hairline.
2. **Headers look like headers.** Section headers are 13px bold on Torn's grey header gradient (`nfh-block__head`). Body text is 12px. Secondary details (who, when) are 11px and never smaller.
3. **Label, then value.** Facts go in label/value rows (`nfh-row`): a fixed-width bold label cell on a tinted background, then the value. Don't run several facts together in one sentence.
4. **Never rely on colour alone.** A coloured state always has words too ("Shitlisted", "Active", "72"). Colours that must be told apart also differ in lightness.
5. **Contrast.** Text is at least 4.5:1 against its background in both themes, small grey text included. Use the tokens; they were chosen to pass.
6. **Keep text short and left-aligned.** No italics for body text, no centred paragraphs, no sentences in capitals. Line height at least 16px.
7. **Bars over bare numbers** for scores out of 100 (`nfh-meter`), with the number beside the bar.

## Themes

Torn puts `dark-mode` on `<body>` in dark mode. Every colour comes from a `--nfh-*` token defined for both themes at the top of `src/styles.css`; never write a colour in JavaScript or in a feature's own CSS. Check new UI in both themes: Playwright tests loop over `THEMES`.

| Token | Use |
| --- | --- |
| `--nfh-gutter` | Background between blocks inside a panel |
| `--nfh-block-border` | A block's border |
| `--nfh-row-bg`, `--nfh-row-alt-bg` | Row backgrounds (alternate rows may use the second) |
| `--nfh-label-bg` | The label cell of a row, the inside of a meter box |
| `--nfh-sep` | Lines between rows inside a block |
| `--nfh-sub-bg`, `--nfh-sub-fg` | Section header gradient and its text |
| `--nfh-fg`, `--nfh-muted`, `--nfh-link` | Text, secondary text, links |
| `--nfh-input-bg`, `--nfh-input-border` | Text inputs, textareas, selects |
| `--nfh-good`, `--nfh-mid`, `--nfh-low` | Score text (67+, 34–66, under 34) |
| `--nfh-fill-good`, `--nfh-fill-mid`, `--nfh-fill-low` | Meter fills (Torn's striped bar look) |
| `--nfh-track`, `--nfh-track-border` | The empty part of a meter |
| `--nfh-{danger,info,success,warning}-bg` / `-mark` / `-fg` | Message boxes and tags: background, the coloured mark, text |
| `--nfh-tried-bg` / `-mark` / `-fg` | Recruiting attempts: the tint on list rows and the "Tried 3d ago" tag |
| `--nfh-btn-bg-grad`, `--nfh-btn-fg`, `--nfh-btn-border`, `--nfh-btn-shadow` | Torn's button look, for the small buttons (`nfh-btn`) |

Tones mean the same thing everywhere:

- **danger** (red): shitlisted, refused, overdue, an error the member must act on.
- **info** (teal): a revive contract, something paid or covered.
- **success** (green): family member, done, in an OC.
- **warning** (amber): needs attention soon, partly met.
- **tried** (purple): someone tried to recruit the player. Only for that, so it never clashes with the four above.

## Page widths

Torn has three fixed content widths: 976, 784 and 386px (TornPDA and phones). See the `torn:torn-city` skill's `page-layout.md`.

- A panel takes the full width of the area it sits in.
- Two-column content uses `nfh-flow`, laid out by `balanceFlow(flow, blocks)` (`src/core/flow.js`): each block, in order, goes to whichever column is shorter, and below 600px everything is one column in order. Never pin sections to a fixed left or right column: most profiles have nothing for some sections, and fixed columns leave one side empty. (CSS columns were tried and leave the right side empty with only two blocks.)
- At 386px, controls are at least 34px tall and collapsible headers 34px or more, so they can be tapped.

## Components

All class names start with `nfh-`. Build markup from these; add a modifier (`nfh-block--wide`) rather than a new component when something only differs a little.

### Panel

The frame for a feature's area. Title bar, then a body of blocks.

The feature bars built before the panel component (chain watch, retals, the war board, OC items, mail templates, stocks, the recruiting scores bar) follow the same shape with their own classes: an `nfh-cw` container whose `nfh-cw-bar` is the title bar (`nfh-cw-toggle` for its name, `nfh-cw-status` for a line of status, small buttons and `nfh-cw-chip` tags on the right), then `nfh-cw-section` blocks with an `nfh-cw-heading`. Text never sits straight on the gutter: put it in a block, a fact row or a message box (light-theme grey text on the gutter fails contrast).

```html
<section class="nfh-panel" aria-label="Nuke Family">
  <div class="nfh-panel__title title-black top-round">
    <span>Nuke Family</span>
    <span class="nfh-panel__tools"><!-- Compact / settings buttons --></span>
  </div>
  <div class="nfh-panel__body">
    <!-- nfh-facts, nfh-msg, nfh-flow / nfh-block … -->
  </div>
</section>
```

- Tool buttons in the title bar are `nfh-icon-btn` (an inline SVG and an `aria-label`, or a short word such as "Compact").
- A panel that would show nothing at all is not drawn.
- The profile's panel is built this way by `src/features/profile-panel/panel.js`: features never draw their own boxes on a profile, they call `setSection(key, spec)` with a message, a fact, a block, compact tags and whether the profile is flagged, and the panel lays them out. Follow the same pattern for any page that gathers several features in one place.

### Block and section header

```html
<div class="nfh-block">
  <div class="nfh-block__head">Revive contract <span class="nfh-block__meta">Active</span></div>
  <!-- rows, a form, a list … -->
</div>
```

A block that can collapse uses a real button for its header, with `aria-expanded`, and a chevron:

```html
<button type="button" class="nfh-block__head nfh-block__head--toggle" aria-expanded="true">
  Staff notes <span class="nfh-block__meta">1 note</span>
</button>
```

Remember a member's collapsed sections when the feature has a setting for it.

### Rows

```html
<div class="nfh-row"><span class="nfh-row__label">Revive chance</span><span class="nfh-row__value">50% or higher</span></div>
```

Use `nfh-row--wide-label` for longer labels. Lists with several columns (dates, names, scores) use `nfh-table`: a header row with `nfh-table__head` and right-aligned number columns (`nfh-num`).

### Fact row

Short facts that would otherwise each need a nearly empty block ("Shitlist: Not listed", "Revive contract: None", "Reputation: 2 paid revives") go in one bordered row of cells:

```html
<div class="nfh-facts">
  <div class="nfh-fact"><span class="nfh-fact__label">Shitlist</span><span>Not listed</span></div>
  <div class="nfh-fact"><span class="nfh-fact__label">Reputation</span><span><b>2</b> paid revives</span></div>
  <div class="nfh-fact nfh-fact--action"><button type="button" class="torn-btn">Add to shitlist</button></div>
</div>
```

A section moves into the fact row when it has nothing to list, and gets its own block as soon as it has.

### Message box

Torn-style notice with a coloured mark on the left. One sentence, the important part in bold.

```html
<div class="nfh-msg nfh-msg--danger">
  <span class="nfh-msg__mark"><!-- small white SVG --></span>
  <span class="nfh-msg__text"><b>On the Nuke shitlist</b> · Faction hopper</span>
</div>
```

The family badge on a profile is `nfh-msg--success` ("Nuke Family member · Nuclear Clinic · Doctor"). Family is decided by faction, never by shitlist entries.

### Buttons

- A block's main action uses Torn's `torn-btn` (full size, Torn capitalises it).
- In title bars, rows and other tight spots, use the small button: `nfh-btn` (the feature bars' `nfh-cw-btn` is the same look). It has Torn's gradient and font, 24px tall, in sentence case: all-capital labels are harder to read. Add `--primary` for the one button a row or bar leads with. A small button in a title bar always takes the dark look.
- Small secondary actions ("Edit", "Delete", "Not now") are links styled `nfh-link-btn` (a `<button>`, not an `<a>`). Inside a message box, links and link buttons take the box's colour, underlined.
- Say what happens: "Mark attempt", "Give OC fine", not "Submit" or "OK".
- A button that changes something on nuke.family shows a busy state ("Saving…") and is disabled until the answer comes back.

### Forms

`nfh-field` wraps a label and its control; inputs, textareas and selects get `nfh-input`. Labels sit above the control, in `--nfh-muted`. Every control has a label (visually hidden with `nfh-sr-only` only when the block's header already names it).

### Meter

A score out of 100 as a Torn-style bar. The fill width is the one inline style allowed.

```html
<div class="nfh-meters">
  <div class="nfh-meter">
    <span class="nfh-meter__label">Activity</span>
    <span class="nfh-meter__track"><span class="nfh-meter__fill nfh-meter__fill--good" style="width: 81%"></span></span>
    <b class="nfh-meter__value nfh-good">81</b>
  </div>
</div>
```

The tone is good at 67 and over, mid from 34, low under 34 (`recruitingScoreColor()`'s bands).

### Tag

A short label on a Torn row or in a compact summary: `nfh-tag` plus a tone (`nfh-tag--danger`, `--info`, `--success`, `--warning`, or none for neutral). Inline badges on Torn's own rows must not change the row's height; Torn often fixes it.

### Compact mode

A panel may offer a compact, read-only view (a member's setting; full is the default):

- Only the title bar and one line of tags (`nfh-tag`), no buttons, inputs or forms. An Expand button brings the full panel back.
- Information a member needs before acting stays visible in compact. A revive contract always shows its rules on one line (`nfh-msg--info`) for anyone who sees contracts.

### Dialogs and floating panels

- A modal is a panel (`nfh-panel nfh-dialog`) inside an `nfh-overlay`, with its actions in `nfh-dialog__actions` (the safe choice first as a link button, the action as `torn-btn`). It closes on Escape, on its cancel button and on a click outside it.
- A floating panel that stays open beside the page goes in a fixed container (`nfh-floating`), clear of Torn's chat in the bottom right.
- Never `alert()`, `confirm()` or `prompt()`. A small "are you sure" (deleting a note) is asked in place: the link becomes "Delete for everyone? Delete · Keep".

### Toasts

Only for things that just happened or need acting on now (a retal). Follow Torn's alert rules in `CLAUDE.md`: never from data watched on an unfocused page.

## States

- **Loading:** a muted "Loading…" row in the block. Don't draw an empty block and fill it in later.
- **Empty:** say so in a few words, or move the section into the fact row. Don't show a block whose only content is "None".
- **Error:** an `nfh-msg--danger` saying what failed and what to do ("Couldn't reach nuke.family. Try again in a minute."), with a retry button when retrying makes sense.
- **Not allowed:** content a member may not use is not drawn at all. Keep the existing permission checks; never show a disabled teaser.

## Writing

- Sentence case for headers and buttons ("Recruiting attempts", "Add note"). Torn's `torn-btn` capitalises button text itself.
- Short and plain: "Not on the shitlist", not "This player currently has no shitlist entries recorded".
- Times in TCT (`formatDateTime()`), relative times ("15 days ago") with the exact time on hover.
- Numbers with thousands separators. Money with `$`.

## Code rules

- Markup is built from these classes. No `style="…"` or `element.style` in features, except values that are only known at run time (a meter's width, a floating panel's position).
- Every string from the API or the page that goes into `innerHTML` goes through `escapeHtml()`.
- Icons are small inline SVGs using `currentColor`, with `aria-hidden="true"`; an icon-only button has an `aria-label`. No emoji in UI.
- Real elements: `<button>` for actions, `<a href>` for navigation, `<label>` for every control.
- Feature-specific styles go in their own section of `src/styles.css`, scoped under the feature's prefix (`nfh-rt-`, `nfh-oc-`), built on the tokens.
- Add or update a Playwright test in `test/features/` that renders the UI in both themes, and read its screenshots.

## Checklist for new or changed UI

- [ ] Built from the shared components; any new component is added to this guide.
- [ ] Each section has its own block; headers are 13px bold.
- [ ] Both themes checked in screenshots; no colours outside the tokens.
- [ ] Works at 976, 784 and 386px; nothing scrolls sideways.
- [ ] States covered: loading, empty, error, not allowed.
- [ ] No colour-only meaning; text contrast passes.
- [ ] Buttons say what they do; a click that calls the site shows it is busy.
