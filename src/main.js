// Entry point. The pda-polyfill import MUST stay first: it installs the GM_*
// APIs when running inside TornPDA, before any other module touches them.
import "./core/pda-polyfill.js";

import { BRAND } from "#brand";
import { features, initTokenCapture, stores } from "#edition";

import styles from "./styles.css";
import { initAuth } from "./core/auth.js";
import {
  checkCacheUpdates,
  registerSyncedStore,
} from "./core/cache-sync.js";
import { allowed, initCapabilities } from "./core/capabilities.js";
import { addStyle } from "./core/dom.js";
import { LogInfo } from "./core/log.js";
import { IsPage, onNavigate, PageType } from "./core/pages.js";
import { hasNativeStorage, initStorage } from "./core/storage.js";
import { checkForUpdates } from "./core/update-checker.js";

import { initConnect } from "./features/connect.js";
import { initOcHint } from "./features/oc-hint/index.js";
import { initTours } from "./features/tours/index.js";

// The modules themselves are the edition's (src/editions/<edition>/index.js):
// the Nuke edition has them all, the public one those open to customers.

function dispatchFeatures() {
  for (const feature of features) {
    if (allowed(feature.requires) && feature.pages.some((page) => IsPage(page))) {
      try {
        feature.init();
      } catch (error) {
        console.error(`[NFH] Feature "${feature.name}" failed:`, error);
      }
    }
  }
}

function main() {
  // On nuke.family's token-generation page the only job is capturing the
  // token. None of the Torn-side bootstrap belongs there: the first-run prompt
  // would fire on the very page it points to, and the update nag and cache
  // sync would run against nuke.family's own localStorage.
  //
  // TornPDA's own store is read first (never migrated from here: this is
  // nuke.family's localStorage), so a key captured here is saved where the
  // Torn side will find it.
  if (initTokenCapture && IsPage(PageType.TokenPage)) {
    if (hasNativeStorage()) initStorage({ migrate: false }).then(initTokenCapture);
    else initTokenCapture();
    return;
  }

  // In TornPDA the key and settings come from the app's own store, which can
  // only be read asynchronously: wait for it before anything reads them.
  // Everywhere else the script starts at once, as it always has.
  if (hasNativeStorage()) initStorage().then(start);
  else start();
}

function start() {
  addStyle(styles);
  LogInfo(`${BRAND.script} loaded`);

  checkForUpdates();

  // Load cached data from previous sessions. Registration must happen before
  // any feature runs, so a manual force-refresh covers every store.
  for (const store of stores) {
    store.load();
    registerSyncedStore(store);
  }

  // The nuke.family key, and the bar that says so (with a Connect button)
  // when there is none or it is not working.
  initAuth();
  initConnect();

  // Run what is on for this page: the quiet "No OC" chip in Torn's sidebar (on
  // every page the script runs on), the edition's features and the tours. Again on SPA
  // navigation (Torn's faction page switches tabs via the location hash), and
  // when the site says more is on than was known.
  const run = () => {
    if (allowed("oc.assistant")) initOcHint();
    dispatchFeatures();
    // Feature tours and what's new, from the site (features/tours/).
    initTours();
  };
  initCapabilities(run);
  onNavigate(run);

  // Refresh any stale caches (server-timestamp based, with time-based fallback)
  checkCacheUpdates();
}

main();
