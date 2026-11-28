import { api } from "../../core/api.js";
import { LogInfo } from "../../core/log.js";
import {
  getPlayerId,
  getPlayerName,
  getUserscriptUsersPlayerId,
  getUserscriptUsersPlayerName,
} from "../../core/torn-page.js";
import { categoriesStore, shitlistStore } from "./data.js";

// The add-to-shitlist flow on a profile: a warning first, then the form in
// the panel's Shitlist block (STYLEGUIDE.md: shared panel, fields, buttons).

// Modal warning shown before the add-to-shitlist form is revealed.
export function showShitlistWarningDialogue(onConfirm) {
  const overlay = document.createElement("div");
  overlay.className = "nfh-overlay";
  overlay.innerHTML = `
    <section class="nfh-panel nfh-dialog" role="dialog" aria-modal="true" aria-labelledby="nfh-sl-warning-title">
      <div class="nfh-panel__title title-black top-round"><span id="nfh-sl-warning-title">Before you add to the shitlist</span></div>
      <div class="nfh-panel__body">
        <div class="nfh-block nfh-block__body nfh-dialog__text">
          <p><b>Give a clear, detailed reason.</b> Vague or incomplete reasons are rejected.</p>
          <ul class="nfh-dialog__list">
            <li>For "buy mugging" reports, include a log showing both the buy and the attack, or the report is rejected.</li>
            <li>Check what you wrote before you send it.</li>
          </ul>
        </div>
        <div class="nfh-dialog__actions">
          <button type="button" class="nfh-link-btn" data-sl="cancel">Cancel</button>
          <button type="button" class="torn-btn" data-sl="proceed">I understand, continue</button>
        </div>
      </div>
    </section>`;

  const close = () => {
    overlay.remove();
    document.removeEventListener("keydown", onKey);
  };
  const onKey = (event) => {
    if (event.key === "Escape") close();
  };
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay || event.target.closest('[data-sl="cancel"]')) close();
    if (event.target.closest('[data-sl="proceed"]')) {
      close();
      onConfirm();
    }
  });
  document.addEventListener("keydown", onKey);
  document.body.appendChild(overlay);
  overlay.querySelector('[data-sl="proceed"]').focus();
}

function setShitListCategoryDescription(container, categoryId) {
  const category = categoriesStore.data[categoryId];
  const description = container.querySelector("#shitlist-category-description");
  if (description) description.textContent = category ? category.description || "" : "";
}

// Build the add-to-shitlist form, hidden until activateShitListAddForm().
export function buildHiddenShitListAddContainer() {
  const container = document.createElement("div");
  container.id = "shitlist-add-container";
  container.className = "nfh-shitlist-add-container nfh-block__body";
  container.hidden = true;
  container.innerHTML = `
    <form class="nfh-shitlist-add-form">
      <label class="nfh-field">
        <span class="nfh-field__label">Category</span>
        <select id="shitlist-category-select" class="nfh-input nfh-shitlist-add-select"></select>
      </label>
      <p id="shitlist-category-description" class="nfh-muted nfh-shitlist-add-description"></p>
      <label class="nfh-field">
        <span class="nfh-field__label">Reason</span>
        <textarea id="shitlist-category-reason" class="nfh-input nfh-shitlist-add-reason" rows="3" placeholder="What happened, with logs where you have them"></textarea>
      </label>
      <div id="shitlist-add-error" class="nfh-msg nfh-msg--danger nfh-shitlist-add-error" hidden><span class="nfh-msg__text"></span></div>
      <div class="nfh-shitlist-add-actions">
        <button type="button" id="shitlist-add-submit" class="torn-btn nfh-shitlist-add-submit">Submit to shitlist</button>
        <button type="button" class="nfh-link-btn" data-sl="cancel-form">Cancel</button>
      </div>
    </form>`;
  return container;
}

// Fill in and show the form built by buildHiddenShitListAddContainer() (after
// the warning). `onDone(submitted)` is told when it is sent or cancelled.
export function activateShitListAddForm(container, onDone = () => {}) {
  const select = container.querySelector("#shitlist-category-select");
  select.innerHTML = "";

  const categories = categoriesStore.data;
  for (const key in categories) {
    const category = categories[key];
    // Faction bans aren't added from a profile, and friendly entries are
    // retired (family is marked by faction).
    if (category.isFactionBan || category.isFriendly) continue;
    const option = document.createElement("option");
    option.value = category.entryId;
    option.text = category.name;
    select.appendChild(option);
  }
  setShitListCategoryDescription(container, select.value);
  select.onchange = () => setShitListCategoryDescription(container, select.value);

  const submit = container.querySelector("#shitlist-add-submit");
  submit.onclick = () => submitShitlistEntry(container, submit, onDone);
  container.querySelector('[data-sl="cancel-form"]').onclick = () => {
    container.hidden = true;
    onDone(false);
  };

  container.hidden = false;
  container.querySelector("#shitlist-category-reason").focus();
}

function showError(container, text) {
  const error = container.querySelector("#shitlist-add-error");
  error.hidden = !text;
  error.querySelector(".nfh-msg__text").textContent = text || "";
}

async function submitShitlistEntry(container, submit, onDone) {
  // Prevent double-click submissions
  if (submit.disabled) return;
  submit.disabled = true;
  submit.textContent = "Submitting…";

  const resetButton = () => {
    submit.disabled = false;
    submit.textContent = "Submit to shitlist";
  };

  const selectedCategoryId = container.querySelector("#shitlist-category-select").value;
  const reason = container.querySelector("#shitlist-category-reason").value;

  if (!selectedCategoryId || !reason || reason.trim() === "") {
    showError(container, "Choose a category and say what happened.");
    resetButton();
    return;
  }
  showError(container, "");

  try {
    await api("/shit-lists", {
      method: "POST",
      data: {
        playerName: getPlayerName(),
        playerId: getPlayerId(),
        reporterPlayerName: getUserscriptUsersPlayerName(),
        reporterPlayerId: getUserscriptUsersPlayerId(),
        shitListCategoryId: selectedCategoryId,
        reason: reason,
      },
    });

    LogInfo("Shitlist entry successfully submitted.");
    container.hidden = true;
    resetButton();
    onDone(true);
    // Fetch the shitlist again so the new entry shows
    shitlistStore.refresh();
  } catch (error) {
    const serverMessage = (error && error.body && error.body.message) || "";
    LogInfo("Failed to submit shitlist entry: " + serverMessage);
    showError(
      container,
      `Your entry wasn't saved. Try again, or ask Fogest if it keeps happening.${serverMessage ? ` (${serverMessage})` : ""}`,
    );
    resetButton();
  }
}
