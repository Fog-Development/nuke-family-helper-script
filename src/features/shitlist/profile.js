import { escapeHtml, waitForElm } from "../../core/dom.js";
import { LogInfo } from "../../core/log.js";
import { IsPage, PageType } from "../../core/pages.js";
import { onSettingsChanged } from "../../core/settings.js";
import { getFactionId, getPlayerId } from "../../core/torn-page.js";
import { setSection } from "../profile-panel/panel.js";
import { categoriesStore, shitlistStore } from "./data.js";
import { activateShitListAddForm, buildHiddenShitListAddContainer, showShitlistWarningDialogue } from "./form.js";
import { categoryNames, entriesFor, entryHtml } from "./render.js";

// The Shitlist part of the profile's Nuke Family panel: the player's and their
// faction's entries in a block, with a red message at the top; with none, a
// "Not listed" fact and the Add to shitlist button.

const FACTION_LINK = ".basic-information .info-table a[href^='/factions.php?step=profile&ID=']";

let view = null;

// Fresh data, or a settings change, redraws the section (a no-op off profiles).
shitlistStore.subscribe(() => updateShitlist());
categoriesStore.subscribe(() => updateShitlist());
onSettingsChanged(() => updateShitlist());

// The section's elements for the viewed player, kept between redraws so an
// open form keeps what was typed.
function viewFor(playerId) {
  if (view && view.playerId === playerId) return view;
  const body = document.createElement("div");
  body.className = "nfh-sl";
  body.innerHTML = `<div class="nfh-sl-list"></div><div class="nfh-sl-done nfh-block__body" hidden><div class="nfh-msg nfh-msg--success"><span class="nfh-msg__text">Sent. It shows here once it is approved.</span></div></div><div class="nfh-block__actions nfh-sl-actions"></div>`;
  body.insertBefore(buildHiddenShitListAddContainer(), body.querySelector(".nfh-sl-done"));

  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.className = "torn-btn nfh-add-to-shitlist";
  addButton.textContent = "Add to shitlist";
  addButton.addEventListener("click", () => {
    showShitlistWarningDialogue(() => {
      view.formOpen = true;
      view.sent = false;
      updateShitlist();
      activateShitListAddForm(view.body.querySelector("#shitlist-add-container"), (submitted) => {
        view.formOpen = false;
        view.sent = submitted;
        updateShitlist();
      });
    });
  });

  view = { playerId, body, addButton, formOpen: false, sent: false };
  return view;
}

export function updateShitlist() {
  if (!IsPage(PageType.Profile)) return;
  const playerId = getPlayerId();
  if (!playerId) return;
  const current = viewFor(playerId);
  const { shown, hidden } = entriesFor(playerId, getFactionId());

  current.body.querySelector(".nfh-sl-list").innerHTML = shown.map(entryHtml).join("");
  current.body.querySelector(".nfh-sl-done").hidden = !current.sent;
  const actions = current.body.querySelector(".nfh-sl-actions");
  const hiddenNote = hidden ? `${hidden} hidden by your category settings` : "";

  const spec = { order: 10 };
  if (shown.length) {
    const names = escapeHtml(categoryNames(shown));
    spec.flagged = true;
    spec.message = { tone: "danger", html: `<b>On the Nuke shitlist</b><span>${names}</span>` };
    spec.compact = [{ tone: "danger", html: `<b>Shitlisted</b> · ${names}` }];
  }

  if (shown.length || current.formOpen || current.sent) {
    current.addButton.textContent = shown.length ? "Add another reason" : "Add to shitlist";
    if (current.formOpen || current.sent) actions.replaceChildren();
    else actions.replaceChildren(current.addButton);
    actions.hidden = actions.childElementCount === 0;
    const count = shown.length === 1 ? "1 entry" : `${shown.length} entries`;
    spec.block = {
      title: shown.length ? "Shitlist" : "Add to the shitlist",
      meta: [shown.length ? count : "", hiddenNote].filter(Boolean).join(" · "),
      body: current.body,
    };
  } else {
    current.addButton.textContent = "Add to shitlist";
    spec.fact = {
      label: "Shitlist",
      html: hiddenNote ? `Not listed <span class="nfh-muted">(${escapeHtml(hiddenNote)})</span>` : "Not listed",
      action: current.addButton,
    };
  }
  setSection("shitlist", spec);
}

function init() {
  LogInfo("Profile page detected");
  updateShitlist();
  // Faction entries need the faction link, which Torn draws after the page
  // loads (never, for a factionless player).
  waitForElm(FACTION_LINK).then(() => updateShitlist());
}

export default {
  name: "shitlist-profile",
  pages: [PageType.Profile],
  init,
};
