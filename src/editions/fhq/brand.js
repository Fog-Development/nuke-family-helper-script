// What FHQ Assistant, the public edition, calls things (see ../nuke/brand.js).
const url = __SITE__;

export const BRAND = {
  key: "fhq",
  script: "FHQ Assistant",
  scriptPanel: "FHQ Assistant",
  updateName: "FHQ Assistant",
  site: "FHQ",
  url,
  tokenUrl: null,
  updateUrl: `${url}/script/fhq-assistant.user.js`,
  panel: "FHQ",
  member: "Family member",
  family: "the family",
  keyName: "FHQ key",
  manualKey: false,
  alertsUnfocused: false,
  sharesEstimates: false,
  feedSuffix: "-fhq",
  gated: true,
  noteHosts: [
    { selector: "#nfh-chain-watch", place: "afterend" },
    { selector: "#nfh-war-bar", place: "afterend" },
  ],
  settingKeys: ["nfhChainWatch", "nfhRetals", "nfhRankedWar"],
};
