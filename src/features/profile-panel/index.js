import { PageType } from "../../core/pages.js";
import { updateFamily } from "./family.js";
import "./settings.js";

// The profile's Nuke Family panel: the host is panel.js, which every profile
// feature reports to; this feature adds the family badge and the settings.
export default {
  name: "profile-panel",
  pages: [PageType.Profile],
  init: updateFamily,
};
