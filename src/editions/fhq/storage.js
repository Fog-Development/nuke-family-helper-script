// FHQ Assistant's own corner of the page's localStorage. Both editions run on
// torn.com, where localStorage is shared: someone who had Nuke Assistant must
// not have its cached data read as FHQ's, nor the other way round. The build
// puts this in place of every bare `localStorage` (build-options.mjs), so no
// module has to know. Another script's keys are read with window.localStorage.
const PREFIX = "fhq:";
const ourKeys = () => Object.keys(window.localStorage).filter((key) => key.startsWith(PREFIX));

export const __editionStorage = {
  getItem: (key) => window.localStorage.getItem(PREFIX + key),
  setItem: (key, value) => window.localStorage.setItem(PREFIX + key, value),
  removeItem: (key) => window.localStorage.removeItem(PREFIX + key),
  key: (index) => ourKeys()[index]?.slice(PREFIX.length) ?? null,
  get length() {
    return ourKeys().length;
  },
};
