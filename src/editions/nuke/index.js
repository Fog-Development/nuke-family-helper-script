// The Nuke edition: every module. Imported as "#edition" by main.js.
import batchPay from "../../features/batch-pay/index.js";
import chainWatch from "../../features/chain-watch/index.js";
import contracts, { contractsStore } from "../../features/contracts.js";
import factionBank from "../../features/faction-bank/index.js";
import factionButtons from "../../features/faction-buttons.js";
import hospital from "../../features/hospital.js";
import kickRisk from "../../features/kick-risk/index.js";
import mailTemplates from "../../features/mail-templates/index.js";
import ocFines from "../../features/oc-fines/index.js";
import ocItems from "../../features/oc-items/index.js";
import organizedCrimes from "../../features/organized-crimes/index.js";
import { ocConfigStore } from "../../features/organized-crimes/data.js";
import profilePanel from "../../features/profile-panel/index.js";
import rankedWar from "../../features/ranked-war/index.js";
import recruitingApplications from "../../features/recruiting-scores/applications.js";
import recruitingBulk from "../../features/recruiting-scores/bulk.js";
import recruitingProfile from "../../features/recruiting-box/index.js";
import recruitingScore from "../../features/recruiting-scores/profile.js";
import reputation from "../../features/reputation.js";
import retals from "../../features/retals/index.js";
import { categoriesStore, shitlistStore } from "../../features/shitlist/data.js";
import shitlistProfile from "../../features/shitlist/profile.js";
import stocks from "../../features/stocks/index.js";
import { toursStore } from "../../features/tours/data.js";

export { initTokenCapture } from "../../features/token-capture.js";

// Every Torn page-scoped feature. A feature is { name, pages: [PageType],
// init() }; init() is called whenever its page matches (on load and on SPA
// navigation) and must therefore be idempotent. To add a new feature: create a
// module exporting such an object, list it here (and in ../fhq/index.js when
// the public edition has it too), and add a @match line to the edition's
// header if it targets a new URL.
export const features = [
  profilePanel,
  shitlistProfile,
  contracts,
  reputation,
  recruitingScore,
  recruitingProfile,
  ocFines,
  hospital,
  factionButtons,
  batchPay,
  chainWatch,
  factionBank,
  retals,
  rankedWar,
  organizedCrimes,
  mailTemplates,
  ocItems,
  kickRisk,
  recruitingApplications,
  recruitingBulk,
  stocks,
];

export const stores = [shitlistStore, categoriesStore, contractsStore, ocConfigStore, toursStore];
