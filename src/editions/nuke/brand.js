// Everything the Nuke edition (Nuke Assistant) calls things. One of these per
// edition, imported as "#brand" (see build-options.mjs). Plain constants only:
// the modules an edition has are in its index.js and extras.js.
const local = typeof __DEBUG_SITE__ !== "undefined" && __DEBUG_SITE__;
const url = local ? "http://nuke.test" : "https://nuke.family";

export const BRAND = {
  key: "nuke",
  // The script, as it calls itself in its bar and panels.
  script: "Nuke Family Helper",
  scriptPanel: "Nuke Family helper",
  updateName: "Nuclear Family Helper script",
  // The site it talks to, as text and as an address.
  site: "nuke.family",
  url,
  tokenUrl: `${url}/auth/token-generation`,
  updateUrl: "https://github.com/Fog-Development/nuke-family-helper-script/raw/master/nuke-family-helper.user.js",
  // The profile panel's title, a family member's mark, and where a kicked
  // member may be welcome back.
  panel: "Nuke Family",
  member: "Nuke Family member",
  family: "Nuke",
  keyName: "Nuke Family key",
  // A key may be typed in by hand when connecting does not work.
  manualKey: true,
  // The chain timer alert goes on while another window or tab is in front.
  alertsUnfocused: true,
  // BSP and FF Scouter estimates are passed on to members who run neither.
  sharesEstimates: true,
  // Keeps the editions' readings of the chain feed apart on one page.
  feedSuffix: "",
  // Whether modules wait for /capabilities to say they are in the plan.
  gated: false,
  // Where else a "not connected" note goes (features/connect.js).
  noteHosts: [
    { selector: "#nfh-chain-watch", place: "afterend" },
    { selector: "#nfh-war-bar", place: "afterend" },
  ],
  // Settings only this edition has (kept in TornPDA's store with the rest).
  settingKeys: ["hiddenShitlistCategories", "nfhShowReputation", "nfhShowActiveContract", "nfhChainWatch", "nfhRetals", "nfhRankedWar", "nfhRsAutoWarned"],
};
