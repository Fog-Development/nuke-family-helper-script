import { BRAND } from "#brand";

// Torn allows neither alerts drawn from a page that isn't being viewed, nor
// sending on what was read there. `pageInUse()` is asked before either. The
// Nuke edition still answers yes always (`alertsUnfocused`).

export const viewed = () => document.visibilityState === "visible" && document.hasFocus();

export const pageInUse = () => BRAND.alertsUnfocused || viewed();
