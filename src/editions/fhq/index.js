// FHQ Assistant: the modules whose feature has been opened to customers on the
// site (`families.ported`), and nothing else. What is not imported from here is
// not in the public file; test/unit/editions.test.mjs holds the list to that.
// `requires` is the site's feature key: a module stays off until the member's
// plan has it (core/capabilities.js).
import batchPay from "../../features/batch-pay/index.js";
import chainWatch from "../../features/chain-watch/index.js";
import factionBank from "../../features/faction-bank/index.js";
import factionButtons from "../../features/faction-buttons.js";
import kickRisk from "../../features/kick-risk/index.js";
import mailTemplates from "../../features/mail-templates/index.js";
import ocFines from "../../features/oc-fines/index.js";
import ocItems from "../../features/oc-items/index.js";
import organizedCrimes from "../../features/organized-crimes/index.js";
import { ocConfigStore } from "../../features/organized-crimes/data.js";
import rankedWar from "../../features/ranked-war/index.js";
import retals from "../../features/retals/index.js";
import profilePanel from "../../features/profile-panel/index.js";
import recruitingBox from "../../features/recruiting-box/index.js";
import stocks from "../../features/stocks/index.js";
import { toursStore } from "../../features/tours/data.js";

// No token page of its own: the script connects through the site.
export const initTokenCapture = null;

export const features = [
  profilePanel,
  factionButtons,
  // A batch pay link works for anyone; the site's payouts are asked for only with OC or war reports.
  batchPay,
  { ...chainWatch, requires: "chain.watch" },
  { ...factionBank, requires: "faction.bank" },
  { ...retals, requires: "war.reports" },
  { ...rankedWar, requires: "war.reports" },
  { ...ocFines, requires: "oc.fines" },
  { ...organizedCrimes, requires: "oc.assistant" },
  { ...ocItems, requires: "oc.assistant" },
  { ...kickRisk, requires: "faction.monitor" },
  { ...mailTemplates, requires: "faction.mail" },
  { ...recruitingBox, requires: "recruiting" },
  { ...stocks, requires: "stocks" },
];

export const stores = [ocConfigStore, toursStore];
