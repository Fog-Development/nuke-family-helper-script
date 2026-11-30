// ==UserScript==
// @name         FHQ Assistant
// @namespace    https://fhqapp.com/
// @version      2.24.0
// @description  Your faction's FHQ tools on Torn's own pages. Needs an account on https://fhqapp.com, in a faction that uses FHQ.
// @author       FHQ
// @match        https://www.torn.com/factions.php*
// @match        https://www.torn.com/profiles.php*
// @run-at       document-end
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_info
// @grant        unsafeWindow
// @connect      fhqapp.com
// @connect      github.com
// @connect      raw.githubusercontent.com
// @updateURL    https://fhqapp.com/script/fhq-assistant.user.js
// @downloadURL  https://fhqapp.com/script/fhq-assistant.user.js
// ==/UserScript==
(() => {
  var PREFIX = "fhq:";
  var ourKeys = () => Object.keys(window.localStorage).filter((key) => key.startsWith(PREFIX));
  var __editionStorage = { getItem: (key) => window.localStorage.getItem(PREFIX + key), setItem: (key, value) => window.localStorage.setItem(PREFIX + key, value), removeItem: (key) => window.localStorage.removeItem(PREFIX + key), key: (index) => ourKeys()[index]?.slice(PREFIX.length) ?? null, get length() {
    return ourKeys().length;
  } };
  var isPda = (() => {
    try {
      const handler = (window.GM_info && window.GM_info.scriptHandler || "").toLowerCase();
      return /com\.manuito\.tornpda/i.test(navigator.userAgent || "") || handler.includes("tornpda") || handler.includes("gmforpda");
    } catch (e) {
      return false;
    }
  })();
  if (isPda && typeof window.GM_xmlhttpRequest === "undefined") {
    ((window2, Object2, DOMException2, AbortController2, Promise2, localStorage2) => {
      const version = 2.2;
      const __GM_info = { script: {}, scriptHandler: `GMforPDA version ${version}`, version };
      function __GM_getValue(key, defaultValue) {
        if (!key) throw new TypeError("No key supplied to GM_getValue");
        try {
          const r = localStorage2.getItem(key);
          if (typeof r !== "string") return defaultValue;
          if (r.startsWith("GMV2_")) return JSON.parse(r.slice(5)) ?? defaultValue;
          else return r ?? defaultValue;
        } catch (e) {
          console.error(e);
          return defaultValue;
        }
      }
      function __GM_setValue(key, value) {
        if (!key) throw new TypeError("No key supplied to GM_setValue");
        localStorage2.setItem(key, "GMV2_" + JSON.stringify(value));
      }
      function __GM_deleteValue(key) {
        if (!key) throw new TypeError("No key supplied to GM_deleteValue");
        localStorage2.removeItem(key);
      }
      function __GM_listValues() {
        return Object2.keys(localStorage2);
      }
      function __GM_addStyle(style) {
        if (!style || typeof style !== "string") return;
        const s = document.createElement("style");
        s.type = "text/css";
        s.innerHTML = style;
        document.head.appendChild(s);
      }
      function __GM_notification(...args) {
        if (typeof args[0] === "object") {
          const { text, title, onclick, ondone } = args[0];
          notify2(text, title, onclick, ondone);
        } else if (typeof args[0] === "string") {
          const [text, title, , onclick] = args;
          notify2(text, title, onclick);
        }
        return { remove: () => {
        } };
        function notify2(text, title, onclick, ondone) {
          if (!text) throw new TypeError("No notification text supplied to GM_notification");
          confirm(`${title ?? "No title specified"}
${text}`) && onclick?.();
          ondone?.();
        }
      }
      function __GM_setClipboard(text) {
        if (!text) throw new TypeError("No text supplied to GM_setClipboard");
        navigator.clipboard.writeText(text);
      }
      function __GM_xmlhttpRequest(details) {
        const { abortController } = ___coreXmlHttpRequest(details);
        if (!details || typeof details !== "object") throw new TypeError("Invalid details passed to GM_xmlHttpRequest");
        return { abort: () => abortController.abort() };
      }
      const GM = { version, info: __GM_info, addStyle: __GM_addStyle, deleteValue: async (key) => __GM_deleteValue(key), getValue: async (key, defaultValue) => __GM_getValue(key, defaultValue), listValues: async () => __GM_listValues(), notification: __GM_notification, setClipboard: __GM_setClipboard, setValue: async (key, value) => __GM_setValue(key, value), xmlHttpRequest: async (details) => {
        if (!details || typeof details !== "object") throw new TypeError("Invalid details passed to GM.xmlHttpRequest");
        const { abortController, prom } = ___coreXmlHttpRequest(details);
        prom.abort = () => abortController.abort();
        return prom;
      } };
      Object2.entries({ GM: Object2.freeze(GM), GM_info: Object2.freeze(__GM_info), GM_getValue: __GM_getValue, GM_setValue: __GM_setValue, GM_deleteValue: __GM_deleteValue, GM_listValues: __GM_listValues, GM_addStyle: __GM_addStyle, GM_notification: __GM_notification, GM_setClipboard: __GM_setClipboard, GM_xmlhttpRequest: __GM_xmlhttpRequest, unsafeWindow: window2 }).forEach(([key, value]) => {
        Object2.defineProperty(window2, key, { value, writable: false, enumerable: true, configurable: false });
      });
      function ___coreXmlHttpRequest(details) {
        const abortController = new AbortController2();
        const abortSignal = abortController.signal;
        const timeoutController = new AbortController2();
        const timeoutSignal = timeoutController.signal;
        const { url: url2, method, headers, timeout, data, onabort, onerror, onload, onloadend, onprogress, onreadystatechange, ontimeout } = details;
        setTimeout(() => timeoutController.abort(), timeout ?? 3e4);
        const prom = new Promise2(async (res, rej) => {
          try {
            if (!url2) rej("No URL supplied");
            abortSignal.addEventListener("abort", () => rej("Request aborted"));
            timeoutSignal.addEventListener("abort", () => rej("Request timed out"));
            if (!method || method.toLowerCase() !== "post") {
              PDA_httpGet(url2, headers ?? {}).then(res).catch(rej);
              onprogress?.();
            } else {
              PDA_httpPost(url2, headers ?? {}, data ?? "").then(res).catch(rej);
              onprogress?.();
            }
          } catch (e) {
            rej(e);
          }
        }).then((r) => {
          onload?.(r);
          onloadend?.(r);
          onreadystatechange?.(r);
          return r;
        }).catch((e) => {
          switch (true) {
            case e === "Request aborted":
              e = new DOMException2("Request aborted", "AbortError");
              if (onabort) return onabort(e);
              else if (onerror) return onerror(e);
              else throw e;
            case e === "Request timed out":
              e = new DOMException2("Request timed out", "TimeoutError");
              if (ontimeout) return ontimeout(e);
              else if (onerror) return onerror(e);
              else throw e;
            case e === "No URL supplied":
              e = new TypeError("Failed to fetch: No URL supplied");
              if (onerror) return onerror(e);
              else throw e;
            default:
              if (!e || !(e instanceof Error)) e = new Error(e ?? "Unknown Error");
              if (onerror) return onerror(e);
              else throw e;
          }
        });
        return { abortController, prom };
      }
    })(window, Object, DOMException, AbortController, Promise, __editionStorage);
  }
  var url = "https://fhqapp.com";
  var BRAND = { key: "fhq", script: "FHQ Assistant", scriptPanel: "FHQ Assistant", updateName: "FHQ Assistant", site: "FHQ", url, tokenUrl: null, updateUrl: `${url}/script/fhq-assistant.user.js`, panel: "FHQ", member: "Family member", family: "the family", keyName: "FHQ key", manualKey: false, alertsUnfocused: false, gated: true, noteHosts: [{ selector: "#nfh-chain-watch", place: "afterend" }], settingKeys: ["nfhChainWatch"] };
  function addStyle(styleString) {
    const style = document.createElement("style");
    style.textContent = styleString;
    document.head.append(style);
  }
  function waitForElm(selector) {
    return new Promise((resolve) => {
      if (document.querySelector(selector)) {
        return resolve(document.querySelector(selector));
      }
      const observer4 = new MutationObserver(() => {
        const elm = document.querySelector(selector);
        if (elm) {
          resolve(elm);
          observer4.disconnect();
        }
      });
      observer4.observe(document.body, { childList: true, subtree: true });
    });
  }
  function ensureInjected({ containerSelector, isPresent, inject, attempts = 12, intervalMs = 300 }) {
    waitForElm(containerSelector).then(() => {
      let remaining = attempts;
      const attempt = () => {
        const container = document.querySelector(containerSelector);
        if (container && !isPresent()) {
          inject(container);
        }
        if (--remaining > 0) {
          setTimeout(attempt, intervalMs);
        }
      };
      attempt();
    });
  }
  function escapeHtml(value) {
    if (value === null || value === void 0) return "";
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  var DEBUG = false;
  var DEBUG_SITE = false;
  var DEFAULT_VERSION = "2.24.0";
  var CURRENT_VERSION = typeof GM_info !== "undefined" && GM_info.script && GM_info.script.version ? GM_info.script.version : DEFAULT_VERSION;
  var API_URL = `${BRAND.url}/api`;
  var TOKEN_GENERATION_URL = BRAND.tokenUrl;
  var UPDATE_URL = BRAND.updateUrl;
  function LogInfo(...values) {
    if (!DEBUG) return;
    const now = /* @__PURE__ */ new Date();
    console.log(": [//* NFH *\\\\] " + now.toISOString(), ...values);
  }
  var PageType = { Profile: "Profile", RecruitCitizens: "Recruit Citizens", HallOfFame: "Hall Of Fame", Faction: "Faction", FactionArmouryDrug: "Faction Armoury Drugs", Company: "Company", Competition: "Competition", Bounty: "Bounty", Search: "Search", Hospital: "Hospital", Chain: "Chain", FactionControl: "Faction Control", FactionControlPayday: "Faction Control Per Day", FactionControlApplications: "Faction Control Applications", FactionCrimes: "Faction Crimes", Market: "Market", Forum: "Forum", ForumThread: "ForumThread", ForumSearch: "ForumSearch", Abroad: "Abroad", Enemies: "Enemies", Friends: "Friends", PointMarket: "Point Market", Properties: "Properties", War: "War", ChainReport: "ChainReport", RWReport: "RWReport", TokenPage: "TokenPage", Messages: "Messages", Stocks: "Stocks", FactionNewsletter: "Faction Newsletter", FactionControlMembers: "Faction Control Members", FactionArmoury: "Faction Armoury" };
  var mapPageTypeAddress = { [PageType.Profile]: "https://www.torn.com/profiles.php", [PageType.RecruitCitizens]: "https://www.torn.com/bringafriend.php", [PageType.HallOfFame]: "https://www.torn.com/page.php?sid=hof", [PageType.Faction]: "https://www.torn.com/factions.php", [PageType.Company]: "https://www.torn.com/joblist.php", [PageType.Competition]: "https://www.torn.com/competition.php", [PageType.Bounty]: "https://www.torn.com/bounties.php", [PageType.Search]: "https://www.torn.com/page.php", [PageType.Hospital]: "https://www.torn.com/hospitalview.php", [PageType.Chain]: "https://www.torn.com/factions.php?step=your#/war/chain", [PageType.Market]: "https://www.torn.com/imarket.php", [PageType.Forum]: "https://www.torn.com/forums.php", [PageType.ForumThread]: "https://www.torn.com/forums.php#/p=threads", [PageType.ForumSearch]: "https://www.torn.com/forums.php#/p=search", [PageType.Abroad]: "https://www.torn.com/index.php?page=people", [PageType.Enemies]: "https://www.torn.com/blacklist.php", [PageType.Friends]: "https://www.torn.com/friendlist.php", [PageType.PointMarket]: "https://www.torn.com/pmarket.php", [PageType.Properties]: "https://www.torn.com/properties.php", [PageType.War]: "https://www.torn.com/war.php", [PageType.ChainReport]: "https://www.torn.com/war.php?step=chainreport", [PageType.RWReport]: "https://www.torn.com/war.php?step=rankreport", [PageType.TokenPage]: TOKEN_GENERATION_URL, [PageType.Messages]: "https://www.torn.com/messages.php", [PageType.Stocks]: "https://www.torn.com/page.php?sid=stocks" };
  var mapPageAddressFragment = { [PageType.FactionControl]: "/tab=controls", [PageType.FactionArmouryDrug]: "tab=armoury&start=0&sub=drugs", [PageType.FactionControlPayday]: "tab=controls&option=pay-day", [PageType.FactionControlApplications]: "tab=controls&option=application", [PageType.FactionCrimes]: "tab=crimes", [PageType.FactionNewsletter]: "option=newsletter", [PageType.FactionControlMembers]: "option=members", [PageType.FactionArmoury]: "tab=armoury" };
  function IsPage(pageType) {
    const fragment = mapPageAddressFragment[pageType];
    if (fragment !== void 0) {
      return window.location.href.includes(fragment);
    }
    const prefix = mapPageTypeAddress[pageType];
    if (prefix) {
      return window.location.href.startsWith(prefix);
    }
    return false;
  }
  function onNavigate(callback) {
    let lastHref = window.location.href;
    const fireIfChanged = () => {
      if (window.location.href !== lastHref) {
        lastHref = window.location.href;
        callback();
      }
    };
    window.addEventListener("hashchange", fireIfChanged);
    window.addEventListener("popstate", fireIfChanged);
    for (const method of ["pushState", "replaceState"]) {
      const original = history[method].bind(history);
      history[method] = (...args) => {
        const result = original(...args);
        fireIfChanged();
        return result;
      };
    }
    setInterval(fireIfChanged, 500);
  }
  function getCookie(name) {
    const match = document.cookie.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]*)"));
    return match ? decodeURIComponent(match[1]) : null;
  }
  function getPlayerId() {
    const canonical = document.querySelector("link[rel='canonical']");
    if (canonical != void 0) {
      const urlParams = new URLSearchParams(canonical.href);
      return urlParams.get("https://www.torn.com/profiles.php?XID");
    } else {
      const urlParams = new URL(window.location).searchParams;
      return urlParams.get("XID");
    }
  }
  function getFactionId() {
    const factionUrl = document.querySelector(".basic-information .info-table a[href^='/factions.php?step=profile&ID=']");
    if (factionUrl != void 0) {
      const urlParams = new URLSearchParams(factionUrl.href);
      return urlParams.get("ID");
    }
    return null;
  }
  function getProfileFaction() {
    const link = document.querySelector(".basic-information .info-table a[href^='/factions.php?step=profile&ID=']");
    if (!link) return null;
    const id = new URLSearchParams(link.href.split("?")[1] || "").get("ID");
    const holder = link.parentElement;
    const before = [];
    for (const node of holder.childNodes) {
      if (node === link) break;
      before.push(node.textContent);
    }
    const position = before.join("").replace(/\s+of\s*$/i, "").trim();
    const value = link.closest(".user-info-value") || holder;
    const titled = value.querySelector("[title]");
    const days = (titled && titled.getAttribute("title") || "").match(/([\d,]+)\s+days?/i);
    return { id: id || null, name: link.textContent.trim() || null, position: position || null, days: days ? Number(days[1].replace(/,/g, "")) : null };
  }
  function getUserscriptUsersPlayerId() {
    try {
      return getCookie("uid");
    } catch (error) {
      console.error(error);
      return false;
    }
  }
  function isOwnFactionMainTab() {
    return window.location.search.includes("step=your") && !window.location.hash.includes("tab=");
  }
  var MANAGER_KEYS = ["apiToken", "apiTokenFirstTime", "nfhTokenReturnUrl", "nfhConnectPending"];
  var LOCAL_KEYS = [...BRAND.settingKeys, "nfhOcStaffPrefs", "nfhOcWeights", "nfhOcHint", "nfhOcItemShow", "nfhOcFinePanel", "nfhPanelPlacement", "nfhPanelView", "nfhPanelRemember", "nfhPanelCollapsed", "nfhPanelSectionsOff", "nfhFamilyMark", "nfhFamilyHospital"];
  var UNSAVED_KEY = "nfhNativeStorageUnsaved";
  var LOAD_TIMEOUT_MS = 3e3;
  var native = null;
  var mirror = {};
  var info = { backend: "default", present: false, migrated: [], restored: [], error: null, write_error: null };
  function nativeStore() {
    try {
      const store = typeof PDA_storage !== "undefined" ? PDA_storage : null;
      return store && typeof store.loadAll === "function" && typeof store.setMany === "function" ? store : null;
    } catch (e) {
      return null;
    }
  }
  function hasNativeStorage() {
    return nativeStore() !== null;
  }
  function isManagerKey(key) {
    return MANAGER_KEYS.includes(key);
  }
  function legacyRead(key) {
    try {
      if (isManagerKey(key)) return GM_getValue(key, void 0);
      const value = __editionStorage.getItem(key);
      return value === null ? void 0 : value;
    } catch (e) {
      return void 0;
    }
  }
  function legacyWrite(key, value) {
    try {
      if (isManagerKey(key)) GM_setValue(key, value);
      else __editionStorage.setItem(key, value);
    } catch (e) {
    }
  }
  function unsavedKeys() {
    try {
      const keys = JSON.parse(__editionStorage.getItem(UNSAVED_KEY) || "[]");
      return Array.isArray(keys) ? keys : [];
    } catch (e) {
      return [];
    }
  }
  function setUnsaved(keys) {
    try {
      if (keys.length === 0) __editionStorage.removeItem(UNSAVED_KEY);
      else __editionStorage.setItem(UNSAVED_KEY, JSON.stringify(keys));
    } catch (e) {
    }
  }
  function push(pairs) {
    const keys = Object.keys(pairs);
    if (!native || keys.length === 0) return Promise.resolve();
    setUnsaved([.../* @__PURE__ */ new Set([...unsavedKeys(), ...keys])]);
    return Promise.resolve().then(() => native.setMany(pairs)).then(() => {
      setUnsaved(unsavedKeys().filter((key) => !keys.includes(key)));
      info.write_error = null;
    }).catch((error) => {
      info.write_error = String(error && (error.code || error.message) || error);
    });
  }
  function withTimeout(promise, ms) {
    return new Promise((resolve, reject) => {
      const timer2 = setTimeout(() => reject(new Error("timed out")), ms);
      Promise.resolve(promise).then((value) => {
        clearTimeout(timer2);
        resolve(value);
      }, (error) => {
        clearTimeout(timer2);
        reject(error);
      });
    });
  }
  var same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  async function initStorage({ migrate = true } = {}) {
    const store = nativeStore();
    info.present = store !== null;
    if (!store) return;
    let stored;
    try {
      stored = await withTimeout(store.loadAll(), LOAD_TIMEOUT_MS) || {};
    } catch (error) {
      info.error = String(error && error.message || error);
      return;
    }
    native = store;
    mirror = {};
    info.backend = "pda_storage";
    const unsaved = migrate ? unsavedKeys() : [];
    const toPush = {};
    for (const key of [...MANAGER_KEYS, ...LOCAL_KEYS]) {
      const inApp = stored[key] !== void 0 && stored[key] !== null;
      const old = migrate ? legacyRead(key) : void 0;
      if (old !== void 0 && (!inApp || unsaved.includes(key))) {
        mirror[key] = old;
        if (!inApp || !same(stored[key], old)) {
          toPush[key] = old;
          info.migrated.push(key);
        }
      } else if (inApp) {
        mirror[key] = stored[key];
        if (migrate && !same(old, stored[key])) {
          legacyWrite(key, stored[key]);
          info.restored.push(key);
        }
      }
    }
    if (Object.keys(toPush).length > 0) await push(toPush);
    else if (unsaved.length > 0) setUnsaved([]);
  }
  function read(key, fallback) {
    if (native) return key in mirror ? mirror[key] : fallback;
    const value = legacyRead(key);
    return value === void 0 ? fallback : value;
  }
  function write(key, value) {
    legacyWrite(key, value);
    if (native) {
      mirror[key] = value;
      push({ [key]: value });
    }
  }
  function getValue(key, fallback) {
    return read(key, fallback);
  }
  function setValue(key, value) {
    write(key, value);
  }
  function getItem(key) {
    const value = read(key, null);
    return value === null || value === void 0 ? null : String(value);
  }
  function setItem(key, value) {
    write(key, String(value));
  }
  async function storageInfo() {
    const report = { ...info, keys: native ? Object.keys(mirror) : void 0, unsaved: info.present ? unsavedKeys() : void 0 };
    if (native && typeof native.usage === "function") {
      try {
        report.usage = await withTimeout(native.usage(), LOAD_TIMEOUT_MS);
      } catch (e) {
        report.usage = null;
      }
    }
    return report;
  }
  var STORAGE_KEY = "nfhChainWatch";
  var LEGACY_KEY = "chainWarcher";
  var AlertMode = { Always: "always", Watch: "watch", CheckedIn: "checkedin", Off: "off" };
  var PACES = { fast: 1e3, normal: 2e3, slow: 4e3 };
  var MAX_ALERT_SECONDS = 299;
  var DEFAULTS = { expanded: false, alertMode: AlertMode.Always, alertSeconds: 150, beep: false, volume: 0.5, color: "#ff0000", opacity: 0.2, pace: "normal", markWall: false, dmReminder: true };
  function clamp(value, min, max, fallback) {
    const number2 = Number(value);
    if (!Number.isFinite(number2)) return fallback;
    return Math.min(max, Math.max(min, number2));
  }
  function sanitize(raw) {
    const source = raw && typeof raw === "object" ? raw : {};
    return { expanded: source.expanded === true, alertMode: Object.values(AlertMode).includes(source.alertMode) ? source.alertMode : DEFAULTS.alertMode, alertSeconds: Math.round(clamp(source.alertSeconds, 1, MAX_ALERT_SECONDS, DEFAULTS.alertSeconds)), beep: source.beep === true, volume: clamp(source.volume, 0.01, 1, DEFAULTS.volume), color: /^#[0-9a-f]{6}$/i.test(source.color) ? source.color : DEFAULTS.color, opacity: clamp(source.opacity, 0.05, 1, DEFAULTS.opacity), pace: source.pace in PACES ? source.pace : DEFAULTS.pace, markWall: source.markWall === true, dmReminder: source.dmReminder !== false };
  }
  function importLegacy() {
    let legacy;
    try {
      legacy = JSON.parse(__editionStorage.getItem(LEGACY_KEY) || "null");
    } catch (e) {
      return null;
    }
    if (!legacy || typeof legacy !== "object") return null;
    const period = (Number(legacy.interval) || 1e3) * 2;
    return { alertMode: legacy.watchChain === false ? AlertMode.Off : AlertMode.Always, alertSeconds: (Number(legacy.minuteAlert) || 0) * 60 + (Number(legacy.secundeAlert) || 0), beep: legacy.beepAlert === true, volume: legacy.beepVolume, color: legacy.color, opacity: legacy.opacity, pace: period <= 1e3 ? "fast" : period <= 2e3 ? "normal" : "slow", markWall: legacy.markWallTargets !== false };
  }
  var prefs = null;
  function getPrefs() {
    if (prefs) return prefs;
    let stored = null;
    try {
      stored = JSON.parse(getItem(STORAGE_KEY) || "null");
    } catch (e) {
    }
    prefs = sanitize(stored || importLegacy());
    return prefs;
  }
  function setPrefs(patch) {
    prefs = sanitize({ ...getPrefs(), ...patch });
    setItem(STORAGE_KEY, JSON.stringify(prefs));
    return prefs;
  }
  function formatAlertTime(seconds) {
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  }
  function parseAlertTime(text) {
    const match = String(text).trim().match(/^(\d):([0-5]\d)$/);
    if (!match) return null;
    const seconds = Number(match[1]) * 60 + Number(match[2]);
    return seconds >= 1 && seconds <= MAX_ALERT_SECONDS ? seconds : null;
  }
  var FLASH_ID = "nfh-chain-flash";
  var BEEP_MS = 400;
  var BEEP_HZ = 440;
  var MIN_CHAIN_HITS = 25;
  function readChainTimer() {
    const box = document.querySelector(".chain-box");
    if (!box) return null;
    const title = box.querySelector(".chain-box-title");
    const timeLeft = box.querySelector(".chain-box-timeleft");
    const count = box.querySelector(".chain-box-center-stat");
    const match = timeLeft && timeLeft.textContent.trim().match(/^(\d+):(\d{2})$/);
    const hits = count ? count.textContent.replace(/[,\s]/g, "") : "";
    return { active: !!title && title.textContent.trim().toLowerCase() === "chain active", seconds: match ? Number(match[1]) * 60 + Number(match[2]) : null, hits: /^\d+$/.test(hits) ? Number(hits) : null };
  }
  function hexToRgba(hex, alpha) {
    const value = parseInt(hex.slice(1), 16);
    return `rgba(${value >> 16}, ${value >> 8 & 255}, ${value & 255}, ${alpha})`;
  }
  function setFlashing(on) {
    let flash = document.getElementById(FLASH_ID);
    if (!on) {
      if (flash) flash.remove();
      return;
    }
    const prefs2 = getPrefs();
    if (!flash) {
      flash = document.createElement("div");
      flash.id = FLASH_ID;
      document.body.appendChild(flash);
    }
    flash.style.backgroundColor = hexToRgba(prefs2.color, prefs2.opacity);
    flash.style.animationDuration = `${PACES[prefs2.pace]}ms`;
  }
  var audioContext = null;
  var lastBeepAt = 0;
  function beep(volume) {
    try {
      if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioContext.state === "suspended") {
        audioContext.resume();
      }
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = BEEP_HZ;
      gain.gain.value = volume;
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + BEEP_MS / 1e3);
    } catch (e) {
    }
  }
  var viewed = () => document.visibilityState === "visible" && document.hasFocus();
  function updateAlert({ timer: timer2, armed, test = false }) {
    const prefs2 = getPrefs();
    const low = armed && (BRAND.alertsUnfocused || viewed()) && !!timer2 && timer2.active && (timer2.hits === null || timer2.hits >= MIN_CHAIN_HITS) && timer2.seconds !== null && timer2.seconds > 0 && timer2.seconds < prefs2.alertSeconds;
    const alerting = low || test;
    setFlashing(alerting);
    if (alerting && prefs2.beep) {
      const now = Date.now();
      if (now - lastBeepAt >= PACES[prefs2.pace] - 100) {
        lastBeepAt = now;
        beep(prefs2.volume);
      }
    }
    return low;
  }
  function stopAlert() {
    setFlashing(false);
  }
  var apiToken = "";
  function initAuth() {
    apiToken = getValue("apiToken", "");
  }
  function getApiToken() {
    return apiToken;
  }
  function setApiToken(token) {
    apiToken = token;
    setValue("apiToken", token);
    rejected = false;
    noAnswers = 0;
    notify();
  }
  var Connection = { Connected: "connected", Missing: "missing", Rejected: "rejected", Unreachable: "unreachable" };
  var UNREACHABLE_AFTER = 2;
  var rejected = false;
  var answers = 0;
  var noAnswers = 0;
  var listeners = [];
  function connectionState() {
    if (!apiToken) return Connection.Missing;
    if (rejected) return Connection.Rejected;
    if (answers === 0 && noAnswers >= UNREACHABLE_AFTER) return Connection.Unreachable;
    return Connection.Connected;
  }
  function onConnectionChange(listener) {
    listeners.push(listener);
  }
  var lastState = null;
  function notify() {
    const state4 = connectionState();
    if (state4 === lastState) return;
    lastState = state4;
    for (const listener of listeners) {
      try {
        listener(state4);
      } catch (error) {
        console.error("[NFH] Connection listener failed:", error);
      }
    }
  }
  function noteAnswer() {
    answers += 1;
    notify();
  }
  function noteKeyRejected() {
    rejected = true;
    notify();
  }
  function noteNoAnswer() {
    noAnswers += 1;
    notify();
  }
  var SNIPPET_LENGTH = 200;
  function snippet(text) {
    return typeof text === "string" ? text.trim().slice(0, SNIPPET_LENGTH) : null;
  }
  var NoAnswerError = class extends Error {
    constructor(kind, detail = null, status = null) {
      super(`Request got no usable answer (${kind})`);
      this.name = "NoAnswerError";
      this.kind = kind;
      this.detail = detail;
      this.status = status;
    }
  };
  function failureDetail(failure2) {
    if (!failure2) return null;
    if (typeof failure2 === "string") return snippet(failure2);
    return snippet(failure2.error || failure2.message || failure2.statusText || "") || null;
  }
  function request(details) {
    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({ ...details, onload: resolve, onerror: (failure2) => reject(new NoAnswerError("network", failureDetail(failure2))), ontimeout: (failure2) => reject(new NoAnswerError("timeout", failureDetail(failure2))) });
    });
  }
  var ApiError = class extends Error {
    constructor(message, status, body, raw = null) {
      super(message);
      this.name = "ApiError";
      this.status = status;
      this.body = body;
      this.raw = raw;
    }
  };
  var FAILURES_KEY = "nfhUnansweredCalls";
  var requestLabel = null;
  function managerName() {
    try {
      const info2 = typeof GM_info !== "undefined" && GM_info ? GM_info : {};
      return info2.scriptHandler ? `${info2.scriptHandler} ${info2.version || ""}`.trim().slice(0, 60) : "";
    } catch (e) {
      return "";
    }
  }
  function unansweredCalls() {
    return parseInt(__editionStorage.getItem(FAILURES_KEY) || "0", 10) || 0;
  }
  function setUnansweredCalls(count) {
    try {
      if (count > 0) __editionStorage.setItem(FAILURES_KEY, String(Math.min(count, 9999)));
      else __editionStorage.removeItem(FAILURES_KEY);
    } catch (e) {
    }
  }
  async function labelRequests(label, work) {
    requestLabel = label;
    try {
      return await work();
    } finally {
      requestLabel = null;
    }
  }
  function scriptHeaders(feature) {
    const headers = { "X-NFH-Version": CURRENT_VERSION, "X-NFH-Client": isPda ? "TornPDA" : "browser" };
    const manager = managerName();
    if (manager) headers["X-NFH-Manager"] = manager;
    const label = feature || requestLabel;
    if (label) headers["X-NFH-Feature"] = label;
    return headers;
  }
  async function api(path, { method = "GET", data = void 0, token = void 0, feature = void 0 } = {}) {
    const stored = token === void 0;
    const key = stored ? getApiToken() : token;
    const headers = { Accept: "application/json", ...scriptHeaders(feature) };
    if (key) headers.Authorization = "Bearer " + key;
    if (data !== void 0) {
      headers["Content-Type"] = "application/json";
    }
    const failures = unansweredCalls();
    if (failures > 0) {
      headers["X-NFH-Failures"] = String(failures);
      setUnansweredCalls(0);
    }
    let response;
    try {
      response = await request({ method, url: API_URL + path, headers, data: data !== void 0 ? JSON.stringify(data) : void 0 });
    } catch (error) {
      setUnansweredCalls(unansweredCalls() + failures + 1);
      if (stored && key) noteNoAnswer();
      throw error;
    }
    if (!response || typeof response.status !== "number") {
      setUnansweredCalls(unansweredCalls() + failures + 1);
    }
    if (stored && key && response && typeof response.status === "number") {
      if (response.status === 401) noteKeyRejected();
      else noteAnswer();
    }
    return readReply(response, method, path);
  }
  async function publicApi(path, options2 = {}) {
    try {
      return await api(path, { ...options2, token: "" });
    } catch (error) {
      if (error instanceof ApiError) throw error;
      return pageRequest(path, options2);
    }
  }
  function readReply(response, method, path) {
    if (!response || typeof response.status !== "number") {
      throw new NoAnswerError("empty");
    }
    let body = null;
    let parsed = false;
    try {
      body = JSON.parse(response.responseText);
      parsed = true;
    } catch (e) {
    }
    if (response.status >= 200 && response.status < 300) {
      if (!parsed) throw new NoAnswerError("not_json", snippet(response.responseText), response.status);
      return body;
    }
    throw new ApiError(`API ${method} ${path} failed with status ${response.status}`, response.status, body, parsed ? null : snippet(response.responseText));
  }
  async function pageRequest(path, { method = "GET", data = void 0 } = {}) {
    let reply;
    try {
      reply = await fetch(API_URL + path, { method, headers: data !== void 0 ? { Accept: "application/json", "Content-Type": "application/json" } : void 0, body: data !== void 0 ? JSON.stringify(data) : void 0, credentials: "omit" });
    } catch (error) {
      throw new NoAnswerError("network", failureDetail(error));
    }
    return readReply({ status: reply.status, responseText: await reply.text() }, method, path);
  }
  function parseApiUtcDate(value) {
    if (!value) return null;
    return /* @__PURE__ */ new Date(value.replace(" ", "T") + "Z");
  }
  var LIST_KEY = "nfhChainWatchList";
  var BOARD_KEY = "nfhChainWatchBoard";
  var LIST_TTL_MS = 10 * 60 * 1e3;
  var LIST_RETRY_MS = 60 * 1e3;
  var BOARD_FRESH_MS = 45 * 1e3;
  var BOARD_MAX_AGE_MS = 15 * 60 * 1e3;
  function readJson(key) {
    try {
      return JSON.parse(__editionStorage.getItem(key) || "null");
    } catch (e) {
      return null;
    }
  }
  function toMs(value) {
    if (!value) return null;
    const date = value.includes("T") ? new Date(value) : parseApiUtcDate(value);
    return date.getTime();
  }
  function usable(watches, now = Date.now()) {
    return (Array.isArray(watches) ? watches : []).filter((watch3) => {
      const end = toMs(watch3.end_time);
      return end === null || end > now;
    }).sort((a, b) => toMs(a.start_time) - toMs(b.start_time));
  }
  function cachedWatches() {
    const cached = readJson(LIST_KEY);
    return cached ? usable(cached.watches) : [];
  }
  async function getActiveWatches({ force = false } = {}) {
    const cached = readJson(LIST_KEY);
    if (!force && cached && cached.timestamp && Date.now() - cached.timestamp < LIST_TTL_MS) {
      return usable(cached.watches);
    }
    if (!getApiToken()) {
      return [];
    }
    try {
      const watches = (await api("/chain-watch")).data || [];
      __editionStorage.setItem(LIST_KEY, JSON.stringify({ watches, timestamp: Date.now() }));
      return usable(watches);
    } catch (error) {
      LogInfo("Chain watch list fetch failed:", error);
      const watches = cached ? cached.watches : [];
      __editionStorage.setItem(LIST_KEY, JSON.stringify({ watches, timestamp: Date.now() - LIST_TTL_MS + LIST_RETRY_MS }));
      return usable(watches);
    }
  }
  function clearChainWatchCache() {
    __editionStorage.removeItem(LIST_KEY);
    __editionStorage.removeItem(BOARD_KEY);
  }
  function cachedBoard(watchId) {
    const cached = readJson(BOARD_KEY);
    if (!cached || !cached.board || cached.board.id !== watchId || Date.now() - cached.timestamp > BOARD_MAX_AGE_MS) {
      return null;
    }
    return cached;
  }
  function remember(board) {
    __editionStorage.setItem(BOARD_KEY, JSON.stringify({ board, timestamp: Date.now() }));
    return board;
  }
  async function boardCall(path, options2) {
    return remember((await api(path, options2)).data);
  }
  function fetchBoard(watchId) {
    return boardCall(`/chain-watch/${watchId}`);
  }
  function claimSlot(watchId, slotIso, wantDmReminder) {
    return boardCall(`/chain-watch/${watchId}/signups`, { method: "POST", data: { slot_start: slotIso, want_dm_reminder: wantDmReminder } });
  }
  function leaveSlot(watchId, slotIso) {
    return boardCall(`/chain-watch/${watchId}/signups?_method=DELETE`, { method: "POST", data: { slot_start: slotIso } });
  }
  function attendanceData(playerId) {
    return playerId ? { source: "userscript", player_id: playerId } : { source: "userscript" };
  }
  function checkIn(watchId, playerId) {
    return boardCall(`/chain-watch/${watchId}/checkin`, { method: "POST", data: attendanceData(playerId) });
  }
  function checkOut(watchId, playerId) {
    return boardCall(`/chain-watch/${watchId}/checkout`, { method: "POST", data: attendanceData(playerId) });
  }
  function respondToPrompt(watchId, checkinId, action) {
    return api(`/chain-watch/${watchId}/checkins/${checkinId}/respond`, { method: "POST", data: { action } });
  }
  async function searchMembers(watchId, query) {
    const result = await api(`/chain-watch/${watchId}/members?q=${encodeURIComponent(query)}`);
    return result.data || [];
  }
  function sendTestDm(watchId) {
    return api(`/chain-watch/${watchId}/test-notification`, { method: "POST", data: {} });
  }
  function errorMessage(error, fallback) {
    if (error && error.status === 401) {
      return `${BRAND.site} no longer accepts this device's key. Press Connect in the bar at the top of the page.`;
    }
    if (error && error.body && typeof error.body.error === "string") {
      return error.body.error;
    }
    if (error && error.status === 403) {
      return "You don't have access to do that on this chain watch.";
    }
    return fallback;
  }
  var HOUR_MS = 60 * 60 * 1e3;
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var ROSTER_SLOTS = 3;
  var SOON_MS = 10 * 60 * 1e3;
  var CHECKIN_STATUS = { scheduled: "Scheduled", unscheduled: "Unscheduled", past_slot: "Past slot, check if active" };
  var pad = (number2) => String(number2).padStart(2, "0");
  var slotStart = (slot) => Date.parse(slot.slot_start_iso);
  function hourLabel(ms) {
    return `${pad(new Date(ms).getUTCHours())}:00`;
  }
  function slotLabel(ms) {
    return `${DAYS[new Date(ms).getUTCDay()]} ${hourLabel(ms)}`;
  }
  function dayLabel(ms) {
    const date = new Date(ms);
    return `${DAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
  }
  function localTime(ms) {
    return new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  function duration(ms) {
    const minutes = Math.max(0, Math.round(ms / 6e4));
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    if (hours < 48) return minutes % 60 ? `${hours}h ${minutes % 60}m` : `${hours}h`;
    return `${Math.floor(hours / 24)}d ${hours % 24}h`;
  }
  function playerName(entry) {
    return entry.player_name || `Player ${entry.player_id}`;
  }
  function playerLink(entry, className = "") {
    const name = escapeHtml(playerName(entry));
    if (!entry.player_id) return `<span class="${className}">${name}</span>`;
    return `<a class="${className}" href="/profiles.php?XID=${escapeHtml(entry.player_id)}">${name}</a>`;
  }
  function button(action, label, { primary = false, data = {}, title = "" } = {}) {
    const attributes = Object.entries(data).map(([key, value]) => ` data-${key}="${escapeHtml(value)}"`).join("");
    return `<button type="button" class="nfh-cw-btn${primary ? " nfh-cw-btn--primary" : ""}" data-action="${action}"${attributes}${title ? ` title="${escapeHtml(title)}"` : ""}>${escapeHtml(label)}</button>`;
  }
  function summarize(board, now) {
    const slots = board.slots || [];
    const checkins = board.checkins || [];
    const current2 = slots.find((slot) => slotStart(slot) <= now && now < slotStart(slot) + HOUR_MS) || null;
    const mine = slots.filter((slot) => slot.signups.some((signup) => signup.is_me));
    return { slots, checkins, current: current2, mine, myCheckin: checkins.find((checkin) => checkin.is_me) || null, myCurrent: !!current2 && mine.includes(current2), myNext: mine.find((slot) => slotStart(slot) > now) || null, started: Date.parse(board.start_time) <= now, checkedInIds: new Set(checkins.map((checkin) => Number(checkin.player_id))) };
  }
  function barState(board, summary, now) {
    const { myCheckin, myNext, current: current2 } = summary;
    const checkInButton = (primary) => button("checkin", "Check in", { primary });
    if (myCheckin) {
      if (myCheckin.status === "past_slot") {
        return { tone: "attn", text: "Your slot ended. Still watching?", actions: button("stay", "Stay on", { primary: true, data: { checkin: myCheckin.id } }) + button("checkout", "Check out") };
      }
      const next = myNext ? ` · next slot ${slotLabel(slotStart(myNext))}` : "";
      return { tone: "in", text: `Checked in · ${duration(now - Date.parse(myCheckin.checked_in_at))}${next}`, actions: button("checkout", "Check out") };
    }
    if (summary.myCurrent) {
      return { tone: "attn", text: "Your slot is running", actions: checkInButton(true) };
    }
    if (myNext) {
      const wait2 = slotStart(myNext) - now;
      if (wait2 <= SOON_MS) {
        return { tone: "attn", text: `Your slot starts in ${duration(wait2)}`, actions: checkInButton(true) };
      }
      return { tone: "", text: `Your next slot: ${slotLabel(slotStart(myNext))} TCT · in ${duration(wait2)}`, actions: summary.started ? checkInButton(false) : "" };
    }
    if (!summary.started) {
      const start2 = Date.parse(board.start_time);
      return { tone: "", text: `Starts ${slotLabel(start2)} TCT · in ${duration(start2 - now)}`, actions: "" };
    }
    const watching = summary.checkins.length;
    const open = current2 ? Math.max(0, current2.cap - current2.paid_count) : 0;
    return { tone: "", text: `${watching} checked in` + (open > 0 ? ` · <span class="nfh-cw-need">${current2.rate > 0 ? `this hour has ${open} open paid spot${open === 1 ? "" : "s"}` : `this hour needs ${open} more watcher${open === 1 ? "" : "s"}`}</span>` : ""), actions: checkInButton(false) };
  }
  function alertChip(prefs2, armed) {
    let label = `Alert ${formatAlertTime(prefs2.alertSeconds)}`;
    let title = `Flashes the page when an active chain of at least ${MIN_CHAIN_HITS} hits drops below ${formatAlertTime(prefs2.alertSeconds)}. Click for settings.`;
    if (prefs2.alertMode === AlertMode.Off) {
      label = "Alert off";
      title = "Chain timer alert is off. Click for settings.";
    } else if (!armed) {
      title = prefs2.alertMode === AlertMode.Watch ? `Chain timer alert is waiting: your faction has no chain watch set up on ${BRAND.site}. Click for settings.` : "Chain timer alert is waiting: you are not checked in to a chain watch. Click for settings.";
    }
    return `<button type="button" class="nfh-cw-chip${armed ? " is-armed" : ""}" data-action="settings" title="${escapeHtml(title)}">${escapeHtml(label)}</button>`;
  }
  var hasDms = (board) => !board || board.discord !== false;
  function renderBar({ board, watches, prefs: prefs2, armed, chainActive, flash, busy, now }) {
    const summary = board ? summarize(board, now) : null;
    const state4 = summary ? barState(board, summary, now) : { tone: "", text: '<span class="nfh-cw-muted">No chain watch scheduled</span>', actions: "" };
    if (summary && summary.started && !summary.myCheckin && chainActive && armed && state4.tone !== "attn") {
      state4.text = '<span class="nfh-cw-need" title="Check in so your time watching is recorded on the chain watch sheet">Not checked in</span> · ' + state4.text;
      state4.actions = button("checkin", "Check in");
    }
    const title = board && board.title ? `<span class="nfh-cw-title">${escapeHtml(board.title)}</span>` : "";
    const status = flash ? `<span class="${flash.error ? "nfh-cw-error" : "nfh-cw-ok"}">${escapeHtml(flash.text)}</span>` : state4.text;
    const expandable = !!board;
    const expanded = expandable && prefs2.expanded;
    const picker = watches.length > 1 ? `<select class="nfh-cw-picker" data-role="watch-picker" title="Chain watch">${watches.map((watch3) => `<option value="${escapeHtml(watch3.id)}"${board && board.id === watch3.id ? " selected" : ""}>${escapeHtml(watch3.title || `Chain watch #${watch3.id}`)}</option>`).join("")}</select>` : title;
    return { tone: state4.tone, html: `<button type="button" class="nfh-cw-toggle" data-action="toggle"${expandable ? "" : " disabled"} aria-expanded="${expanded}"><span class="nfh-cw-caret">${expandable ? expanded ? "▾" : "▸" : "·"}</span>Chain Watch</button>` + picker + `<span class="nfh-cw-status"${expandable ? ' data-action="toggle"' : ""}>${status}</span><span class="nfh-cw-actions${busy ? " is-busy" : ""}">${state4.actions}</span>` + alertChip(prefs2, armed) };
  }
  function overCapNote(slot) {
    return ` <span class="nfh-cw-muted">(${slot.rate > 0 ? "unpaid" : "extra"})</span>`;
  }
  function fillText(slot) {
    return `${slot.paid_count}/${slot.cap} ${slot.rate > 0 ? "paid" : "filled"}`;
  }
  function rosterSection(summary, board, now) {
    const { slots } = summary;
    if (slots.length === 0) {
      return '<div class="nfh-cw-muted">No open slots in the current signup window.</div>';
    }
    const firstRunning = slotStart(slots[0]) <= now;
    const rows2 = slots.slice(0, ROSTER_SLOTS).map((slot, index) => {
      const running = slot === summary.current;
      const heading = running ? "Now" : index === (firstRunning ? 1 : 0) ? "Up next" : "Then";
      const names = slot.signups.map((signup) => {
        const present = summary.checkedInIds.has(Number(signup.player_id));
        const staffCheckIn = running && !present && board.can_manage_attendance && signup.player_id && !signup.is_me ? button("staff-in", "check in", { data: { player: signup.player_id }, title: `Check ${playerName(signup)} in` }) : "";
        return `<span class="nfh-cw-person${present ? " is-present" : ""}${signup.is_me ? " is-me" : ""}" title="${present ? "Checked in" : "Not checked in"}">` + playerLink(signup) + (signup.paid ? "" : overCapNote(slot)) + staffCheckIn + "</span>";
      });
      return `<div class="nfh-cw-roster-row${running ? " is-now" : ""}"><span class="nfh-cw-roster-when">${heading}</span><span class="nfh-cw-roster-time">${slotLabel(slotStart(slot))}</span><span class="nfh-cw-people">${names.length ? names.join("") : '<span class="nfh-cw-need">nobody signed up</span>'}</span></div>`;
    });
    return rows2.join("");
  }
  function checkinSection(summary, board, ui, now) {
    const rows2 = summary.checkins.map((checkin) => {
      const staffOut = board.can_manage_attendance && !checkin.is_me ? button("staff-out", "check out", { data: { player: checkin.player_id }, title: `Check ${playerName(checkin)} out` }) : "";
      return `<span class="nfh-cw-person is-present${checkin.is_me ? " is-me" : ""}">` + playerLink(checkin) + ` <span class="nfh-cw-tag nfh-cw-tag--${escapeHtml(checkin.status)}">${escapeHtml(CHECKIN_STATUS[checkin.status] || checkin.status)}</span> <span class="nfh-cw-muted">${duration(now - Date.parse(checkin.checked_in_at))}</span>` + staffOut + "</span>";
    });
    let staff = "";
    if (board.can_manage_attendance) {
      let results = "";
      if (ui.searchLoading) {
        results = '<div class="nfh-cw-muted">Searching…</div>';
      } else if (ui.searchResults) {
        results = ui.searchResults.length ? ui.searchResults.map((member) => `<span class="nfh-cw-person${member.checked_in ? " is-present" : ""}">` + playerLink(member) + ` <span class="nfh-cw-muted">[${escapeHtml(member.player_id)}]</span>` + button(member.checked_in ? "staff-out" : "staff-in", member.checked_in ? "check out" : "check in", { data: { player: member.player_id } }) + "</span>").join("") : '<div class="nfh-cw-muted">No member of this faction matches.</div>';
      }
      staff = `<div class="nfh-cw-staff"><input type="text" class="nfh-cw-input nfh-cw-search" data-role="member-search" maxlength="50" placeholder="Staff: check a member in or out (name or ID)" value="${escapeHtml(ui.searchQuery)}"><div class="nfh-cw-people">${results}</div></div>`;
    }
    return `<div class="nfh-cw-people">${rows2.length ? rows2.join("") : '<span class="nfh-cw-muted">Nobody is checked in right now.</span>'}</div>` + staff;
  }
  function slotFill(slot) {
    if (slot.total_count === 0) return "empty";
    return slot.paid_count < slot.cap ? "short" : "full";
  }
  function slotDetail(slot, busy) {
    const start2 = slotStart(slot);
    const isMine = slot.signups.some((signup) => signup.is_me);
    const waitlist = slot.total_count - slot.paid_count;
    const names = slot.signups.map((signup) => `<span class="nfh-cw-person nfh-cw-person--plain${signup.is_me ? " is-me" : ""}">${playerLink(signup)}${signup.paid ? "" : overCapNote(slot)}</span>`).join("");
    const paid = slot.rate > 0;
    const unpaidWarning = !isMine && slot.paid_count >= slot.cap ? paid ? '<span class="nfh-cw-need">Paid spots are full: you would be unpaid unless staff approve it.</span>' : '<span class="nfh-cw-muted">This hour is covered: extra watchers are welcome.</span>' : "";
    return `<div class="nfh-cw-detail"><div><strong>${slotLabel(start2)}–${hourLabel(start2 + HOUR_MS)} TCT</strong> <span class="nfh-cw-muted">(${escapeHtml(localTime(start2))} your time)</span>` + (paid ? ` · ${escapeHtml(slot.rate)} xanax/hr${slot.is_premium ? " ★" : ""}` : "") + (slot.range_label ? ` · ${escapeHtml(slot.range_label)}` : "") + ` · ${escapeHtml(fillText(slot))}` + (waitlist > 0 ? ` (+${waitlist} ${paid ? "unpaid" : "extra"})` : "") + `</div><div class="nfh-cw-people">${names || '<span class="nfh-cw-muted">Nobody signed up yet.</span>'}</div><div class="nfh-cw-detail-actions${busy ? " is-busy" : ""}">` + (isMine ? button("leave", "Leave this slot", { data: { slot: slot.slot_start_iso } }) : button("signup", "Sign up", { primary: true, data: { slot: slot.slot_start_iso } })) + unpaidWarning + "</div></div>";
  }
  function slotsSection(summary, ui, busy) {
    const { slots } = summary;
    if (slots.length === 0) return "";
    const days = [];
    for (const slot of slots) {
      const label = dayLabel(slotStart(slot));
      if (!days.length || days[days.length - 1].label !== label) {
        days.push({ label, slots: [] });
      }
      days[days.length - 1].slots.push(slot);
    }
    const grid = days.map((day) => `<div class="nfh-cw-day"><span class="nfh-cw-day-label">${day.label}</span><div class="nfh-cw-grid">` + day.slots.map((slot) => {
      const isMine = summary.mine.includes(slot);
      const classes = ["nfh-cw-slot", `nfh-cw-slot--${slotFill(slot)}`, isMine ? "is-mine" : "", slot === summary.current ? "is-now" : "", ui.selectedSlot === slot.slot_start_iso ? "is-selected" : ""];
      const tip = `${slotLabel(slotStart(slot))} TCT · ${slot.rate > 0 ? `${slot.rate} xanax/hr · ` : ""}${fillText(slot)}${isMine ? " · you are signed up" : ""}`;
      return `<button type="button" class="${classes.filter(Boolean).join(" ")}" data-action="slot" data-slot="${escapeHtml(slot.slot_start_iso)}" title="${escapeHtml(tip)}"><span class="nfh-cw-slot-hour">${pad(new Date(slotStart(slot)).getUTCHours())}${slot.is_premium ? "★" : ""}</span><span class="nfh-cw-slot-fill">${escapeHtml(slot.paid_count)}/${escapeHtml(slot.cap)}</span></button>`;
    }).join("") + "</div></div>").join("");
    const selected = slots.find((slot) => slot.slot_start_iso === ui.selectedSlot);
    const mine = summary.mine.length ? `Your slots: ${summary.mine.map((slot) => slotLabel(slotStart(slot))).join(", ")}` : "Pick an hour to see who is on it and sign up.";
    return `<div class="nfh-cw-muted nfh-cw-mine">${mine}</div>` + grid + (selected ? slotDetail(selected, busy) : "");
  }
  function section(title, body) {
    return `<div class="nfh-cw-section"><div class="nfh-cw-heading">${title}</div><div class="nfh-cw-section-body">${body}</div></div>`;
  }
  function renderPanel({ board, prefs: prefs2, ui, busy, now }) {
    const summary = summarize(board, now);
    const pays = board.pays !== false;
    const pay = (board.default_rate > 0 ? `${escapeHtml(board.default_rate)} xanax/hr · ${escapeHtml(board.default_slot_cap)} paid per slot` : `${escapeHtml(board.default_slot_cap)} watchers per slot`) + (pays ? " · ★ pays more" : "");
    return '<div class="nfh-cw-cols">' + section("On watch", rosterSection(summary, board, now)) + section(`Checked in <span class="nfh-cw-muted">${summary.checkins.length}</span>`, checkinSection(summary, board, ui, now)) + "</div>" + section(`Slots <span class="nfh-cw-muted">TCT · ${pay}</span>`, slotsSection(summary, ui, busy)) + '<div class="nfh-cw-footer">' + (hasDms(board) ? `<label title="Applies to slots you sign up for from here"><input type="checkbox" data-pref="dmReminder"${prefs2.dmReminder ? " checked" : ""}> Discord DM reminder before my slots</label>` + button("test-dm", "Test DM", { title: "Send yourself a test reminder on Discord" }) : "") + button("refresh", "Refresh") + (/^https?:\/\//.test(board.signup_url || "") ? `<a class="nfh-cw-link" href="${escapeHtml(board.signup_url)}" target="_blank" rel="noopener">Open on ${BRAND.site}</a>` : "") + "</div>";
  }
  var ALERT_MODE_HELP = { [AlertMode.Always]: `You are alerted whenever your faction has an active chain in Torn and its timer gets low, whether or not a chain watch exists on ${BRAND.site}.`, [AlertMode.Watch]: `You are alerted only when both are true: your faction has an active chain in Torn, and it has a chain watch set up on ${BRAND.site}. Other chains never alert.`, [AlertMode.CheckedIn]: `You are alerted only when all three are true: your faction has an active chain in Torn, it has a chain watch set up on ${BRAND.site}, and you are checked in to it.`, [AlertMode.Off]: "You are never alerted about the chain timer." };
  function renderSettings({ prefs: prefs2, legacyScript }) {
    const option = (value, label, current2) => `<option value="${value}"${value === current2 ? " selected" : ""}>${label}</option>`;
    return `<div class="nfh-cw-settings-row"><label>Chain timer alert <select data-pref="alertMode">` + option(AlertMode.Always, "Any active chain", prefs2.alertMode) + option(AlertMode.Watch, "Only chains with a chain watch", prefs2.alertMode) + option(AlertMode.CheckedIn, "Only while I'm checked in", prefs2.alertMode) + option(AlertMode.Off, "Off", prefs2.alertMode) + `</select></label><label>Alert below <input type="text" class="nfh-cw-input nfh-cw-time" data-pref="alertSeconds" value="${formatAlertTime(prefs2.alertSeconds)}" maxlength="4" title="m:ss, up to 4:59"></label><label>Pace <select data-pref="pace">` + option("fast", "Fast", prefs2.pace) + option("normal", "Normal", prefs2.pace) + option("slow", "Slow", prefs2.pace) + `</select></label><label>Colour <input type="color" data-pref="color" value="${escapeHtml(prefs2.color)}"></label><label>Strength <input type="range" data-pref="opacity" min="5" max="100" value="${Math.round(prefs2.opacity * 100)}"></label><label><input type="checkbox" data-pref="beep"${prefs2.beep ? " checked" : ""}> Beep</label><label>Volume <input type="range" data-pref="volume" min="1" max="100" value="${Math.round(prefs2.volume * 100)}"></label>` + button("test-alert", "Test", { title: "Preview the alert for a few seconds" }) + `<label title="On territory war walls: strike through your own members and highlight enemies"><input type="checkbox" data-pref="markWall"${prefs2.markWall ? " checked" : ""}> Mark wall targets</label></div><div class="nfh-cw-muted nfh-cw-help">${ALERT_MODE_HELP[prefs2.alertMode]}` + (prefs2.alertMode === AlertMode.Off ? "" : ` Chains under ${MIN_CHAIN_HITS} hits never alert.`) + "</div>" + (legacyScript ? '<div class="nfh-cw-need">The old "Chain watcher" script is still running. This replaces it, so you can remove it (otherwise both will alert).</div>' : "");
  }
  var ROOT_ID = "nfh-chain-watch";
  var ANCHOR_SELECTOR = "#faction_war_list_id";
  var HOUR_MS2 = 60 * 60 * 1e3;
  var POLL_EXPANDED_MS = 60 * 1e3;
  var POLL_ENGAGED_MS = 2 * 60 * 1e3;
  var POLL_IDLE_MS = 5 * 60 * 1e3;
  var LIST_RECHECK_MS = 60 * 1e3;
  var TEST_ALERT_MS = 5e3;
  var state = { watches: [], watchId: null, board: null, lastFetchAt: 0, lastListAt: 0, loading: false, busy: false, flash: null, settingsOpen: false, testUntil: 0, chainActive: false, ui: { selectedSlot: null, searchQuery: "", searchResults: null, searchLoading: false } };
  var root = null;
  var regions = {};
  var renderedHtml = {};
  var ticker = null;
  var tickCount = 0;
  var searchTimer = null;
  function applyWallMarking() {
    document.body.classList.toggle("nfh-mark-wall", getPrefs().markWall);
  }
  function isCheckedIn() {
    return !!state.board && (state.board.checkins || []).some((checkin) => checkin.is_me);
  }
  function isArmed() {
    switch (getPrefs().alertMode) {
      case AlertMode.Always:
        return true;
      case AlertMode.Watch:
        return !!state.board;
      case AlertMode.CheckedIn:
        return isCheckedIn();
      default:
        return false;
    }
  }
  function setBoard(board) {
    if (!board || board.is_finished || board.status !== "active") {
      clearChainWatchCache();
      state.board = null;
      state.watchId = null;
      state.watches = [];
      state.lastListAt = 0;
      return;
    }
    state.board = board;
    const selected = state.ui.selectedSlot;
    if (selected && !board.slots.some((slot) => slot.slot_start_iso === selected)) {
      state.ui.selectedSlot = null;
    }
  }
  function setFlash(text, error = false) {
    state.flash = { text, error, until: Date.now() + (error ? 7e3 : 4e3) };
  }
  function setRegion(name, html) {
    if (renderedHtml[name] === html) return;
    renderedHtml[name] = html;
    const region = regions[name];
    const active = document.activeElement;
    const typing = active && region.contains(active) && active.dataset.role === "member-search" ? [active.selectionStart, active.selectionEnd] : null;
    region.innerHTML = html;
    if (typing) {
      const input = region.querySelector('[data-role="member-search"]');
      if (input) {
        input.focus();
        input.setSelectionRange(typing[0], typing[1]);
      }
    }
  }
  function render() {
    if (!root || !root.isConnected) return;
    const now = Date.now();
    const prefs2 = getPrefs();
    const bar = renderBar({ board: state.board, watches: state.watches, prefs: prefs2, armed: isArmed(), chainActive: state.chainActive, flash: state.flash, busy: state.busy, now });
    setRegion("bar", bar.html);
    root.className = "nfh-cw" + (bar.tone ? ` nfh-cw--${bar.tone}` : "");
    const showPanel = !!state.board && prefs2.expanded;
    regions.panel.hidden = !showPanel;
    if (showPanel) {
      setRegion("panel", renderPanel({ board: state.board, prefs: prefs2, ui: state.ui, busy: state.busy, now }));
    }
    regions.settings.hidden = !state.settingsOpen;
  }
  function renderSettingsRegion() {
    regions.settings.innerHTML = renderSettings({ prefs: getPrefs(), legacyScript: !!document.getElementById("JoxDiv") });
  }
  async function refreshBoard() {
    if (state.loading || state.watchId === null) return;
    state.loading = true;
    state.lastFetchAt = Date.now();
    try {
      setBoard(await fetchBoard(state.watchId));
    } catch (error) {
      LogInfo("Chain watch board fetch failed:", error);
      if (error && (error.status === 403 || error.status === 404)) {
        setBoard(null);
      }
    } finally {
      state.loading = false;
      render();
    }
  }
  async function load({ force = false } = {}) {
    state.lastListAt = Date.now();
    state.watches = await getActiveWatches({ force });
    if (!state.watches.some((watch3) => watch3.id === state.watchId)) {
      state.watchId = state.watches.length ? state.watches[0].id : null;
      state.board = null;
    }
    if (state.watchId === null) {
      state.board = null;
      render();
      return;
    }
    const cached = cachedBoard(state.watchId);
    if (cached && cached.timestamp > state.lastFetchAt) {
      state.lastFetchAt = cached.timestamp;
      setBoard(cached.board);
    }
    render();
    if (state.watchId !== null && (force || Date.now() - state.lastFetchAt > BOARD_FRESH_MS)) {
      await refreshBoard();
    }
  }
  function pollDue(now) {
    if (document.hidden || root.offsetParent === null || state.loading || state.busy) {
      return false;
    }
    if (state.watchId === null) {
      return now - state.lastListAt > LIST_RECHECK_MS;
    }
    const sinceHour = now % HOUR_MS2;
    if (sinceHour > 2e4 && state.lastFetchAt < now - sinceHour) {
      return true;
    }
    let interval = POLL_IDLE_MS;
    if (getPrefs().expanded) {
      interval = POLL_EXPANDED_MS;
    } else if (isCheckedIn() || state.board && state.board.slots.some((slot) => slot.signups.some((signup) => signup.is_me))) {
      interval = POLL_ENGAGED_MS;
    }
    return now - state.lastFetchAt > interval;
  }
  function tick() {
    if (!root || !root.isConnected) {
      stop();
      return;
    }
    const now = Date.now();
    const timer2 = readChainTimer();
    updateAlert({ timer: timer2, armed: isArmed(), test: now < state.testUntil });
    const chainActive = !!timer2 && timer2.active;
    if (chainActive !== state.chainActive) {
      state.chainActive = chainActive;
      render();
    } else if (state.flash && now > state.flash.until) {
      state.flash = null;
      render();
    } else if (++tickCount % 15 === 0) {
      render();
    }
    if (pollDue(now)) {
      if (state.watchId === null) {
        load();
      } else {
        refreshBoard();
      }
    }
  }
  function stop() {
    clearInterval(ticker);
    ticker = null;
    root = null;
    stopAlert();
  }
  async function act(work, successText, failureText) {
    if (state.busy || state.watchId === null) return;
    state.busy = true;
    render();
    try {
      const board = await work(state.watchId);
      if (board) {
        state.lastFetchAt = Date.now();
        setBoard(board);
      }
      setFlash(successText);
    } catch (error) {
      LogInfo("Chain watch action failed:", error);
      setFlash(errorMessage(error, failureText), true);
    } finally {
      state.busy = false;
      render();
    }
  }
  function markSearchResult(playerId, checkedIn) {
    for (const member of state.ui.searchResults || []) {
      if (Number(member.player_id) === playerId) member.checked_in = checkedIn;
    }
  }
  function onClick(event) {
    const target = event.target.closest("[data-action]");
    if (!target || !root.contains(target)) return;
    const { action } = target.dataset;
    switch (action) {
      case "toggle":
        if (!state.board) return;
        setPrefs({ expanded: !getPrefs().expanded });
        render();
        if (getPrefs().expanded && Date.now() - state.lastFetchAt > BOARD_FRESH_MS) {
          refreshBoard();
        }
        break;
      case "settings":
        state.settingsOpen = !state.settingsOpen;
        if (state.settingsOpen) renderSettingsRegion();
        render();
        break;
      case "test-alert":
        state.testUntil = Date.now() + TEST_ALERT_MS;
        updateAlert({ timer: readChainTimer(), armed: isArmed(), test: true });
        break;
      case "refresh":
        load({ force: true });
        break;
      case "slot":
        state.ui.selectedSlot = state.ui.selectedSlot === target.dataset.slot ? null : target.dataset.slot;
        render();
        break;
      case "checkin":
        act((id) => checkIn(id), "You are checked in.", "Could not check you in.");
        break;
      case "checkout":
        act((id) => checkOut(id), "You are checked out. Thanks for watching!", "Could not check you out.");
        break;
      case "stay": {
        const checkinId = target.dataset.checkin;
        act(async (id) => {
          await respondToPrompt(id, checkinId, "stay");
          return fetchBoard(id);
        }, "Thanks, you stay checked in.", "Could not record your answer.");
        break;
      }
      case "staff-in":
      case "staff-out": {
        const playerId = Number(target.dataset.player);
        const checkingIn = action === "staff-in";
        act(async (id) => {
          const board = await (checkingIn ? checkIn(id, playerId) : checkOut(id, playerId));
          markSearchResult(playerId, checkingIn);
          return board;
        }, checkingIn ? "Member checked in." : "Member checked out.", "Could not update their check-in.");
        break;
      }
      case "signup": {
        const { slot } = target.dataset;
        act((id) => claimSlot(id, slot, getPrefs().dmReminder && hasDms(state.board)), `Signed up for ${slotLabel(Date.parse(slot))} TCT.`, "Could not sign you up.");
        break;
      }
      case "leave": {
        const { slot } = target.dataset;
        act((id) => leaveSlot(id, slot), `You left ${slotLabel(Date.parse(slot))} TCT.`, "Could not remove your signup.");
        break;
      }
      case "test-dm":
        act(async (id) => {
          await sendTestDm(id);
        }, "Test sent. Check your Discord DMs.", "Could not send a test notification.");
        break;
    }
  }
  function runSearch(query) {
    searchTimer = setTimeout(async () => {
      const watchId = state.watchId;
      state.ui.searchLoading = true;
      render();
      try {
        const results = await searchMembers(watchId, query);
        if (state.ui.searchQuery.trim() === query) {
          state.ui.searchResults = results;
        }
      } catch (error) {
        state.ui.searchResults = null;
        setFlash(errorMessage(error, "Could not search the faction members."), true);
      } finally {
        state.ui.searchLoading = false;
        render();
      }
    }, 350);
  }
  function onInput(event) {
    const target = event.target;
    if (target.dataset.role === "member-search") {
      state.ui.searchQuery = target.value;
      clearTimeout(searchTimer);
      const query = target.value.trim();
      if (query.length < 2) {
        if (state.ui.searchResults) {
          state.ui.searchResults = null;
          render();
        }
        return;
      }
      runSearch(query);
      return;
    }
    switch (target.dataset.pref) {
      case "opacity":
      case "volume":
        setPrefs({ [target.dataset.pref]: Number(target.value) / 100 });
        break;
      case "color":
        setPrefs({ color: target.value });
        break;
    }
  }
  function onChange(event) {
    const target = event.target;
    if (target.dataset.role === "watch-picker") {
      state.watchId = Number(target.value);
      state.board = null;
      state.lastFetchAt = 0;
      state.ui = { selectedSlot: null, searchQuery: "", searchResults: null, searchLoading: false };
      load();
      return;
    }
    switch (target.dataset.pref) {
      case "alertMode":
        setPrefs({ alertMode: target.value });
        renderSettingsRegion();
        regions.settings.querySelector('[data-pref="alertMode"]').focus();
        break;
      case "pace":
        setPrefs({ pace: target.value });
        break;
      case "alertSeconds": {
        const seconds = parseAlertTime(target.value);
        if (seconds !== null) setPrefs({ alertSeconds: seconds });
        target.value = formatAlertTime(getPrefs().alertSeconds);
        target.classList.toggle("is-invalid", seconds === null);
        break;
      }
      case "beep":
      case "markWall":
      case "dmReminder":
        setPrefs({ [target.dataset.pref]: target.checked });
        applyWallMarking();
        break;
      default:
        return;
    }
    render();
  }
  function mount(anchor) {
    root = document.createElement("div");
    root.id = ROOT_ID;
    root.className = "nfh-cw";
    root.innerHTML = '<div class="nfh-cw-bar"></div><div class="nfh-cw-settings" hidden></div><div class="nfh-cw-panel" hidden></div>';
    regions = { bar: root.querySelector(".nfh-cw-bar"), settings: root.querySelector(".nfh-cw-settings"), panel: root.querySelector(".nfh-cw-panel") };
    renderedHtml = {};
    state.settingsOpen = false;
    root.addEventListener("click", onClick);
    root.addEventListener("input", onInput);
    root.addEventListener("change", onChange);
    anchor.insertAdjacentElement("afterend", root);
    if (state.watchId === null) {
      state.watches = cachedWatches();
      state.watchId = state.watches.length ? state.watches[0].id : null;
    }
    if (state.watchId !== null && !state.board) {
      const cached = cachedBoard(state.watchId);
      if (cached) {
        state.lastFetchAt = cached.timestamp;
        setBoard(cached.board);
      }
    }
    render();
    if (!ticker) {
      ticker = setInterval(tick, 1e3);
    }
    load();
    LogInfo("Chain watch bar inserted");
  }
  function init() {
    applyWallMarking();
    if (!isOwnFactionMainTab()) return;
    ensureInjected({ containerSelector: ANCHOR_SELECTOR, isPresent: () => !!document.getElementById(ROOT_ID), inject: mount });
  }
  var chain_watch_default = { name: "chain-watch", pages: [PageType.Faction], init };
  var CACHE_KEY = "nfhCapabilities";
  var TTL_MS = 15 * 60 * 1e3;
  var RETRY_MS = 60 * 1e3;
  var NOTHING = { known: false, family: null, features: [] };
  var current = NOTHING;
  var keyId = () => (getApiToken() || "").split("|")[0];
  function readCache() {
    try {
      const saved2 = JSON.parse(__editionStorage.getItem(CACHE_KEY) || "null");
      return saved2 && saved2.key === keyId() && Array.isArray(saved2.features) ? saved2 : null;
    } catch (e) {
      return null;
    }
  }
  function capabilities() {
    return current;
  }
  function allowed(feature) {
    return !BRAND.gated || !feature || current.features.includes(feature);
  }
  async function refreshCapabilities() {
    if (!BRAND.gated || !getApiToken()) return false;
    const key = keyId();
    try {
      const reply = await api("/capabilities");
      const features2 = Array.isArray(reply.features) ? reply.features : [];
      const changed = !current.known || features2.join() !== current.features.join();
      current = { known: true, family: reply.family || null, features: features2 };
      try {
        __editionStorage.setItem(CACHE_KEY, JSON.stringify({ key, at: Date.now(), family: current.family, features: features2 }));
      } catch (e) {
      }
      return changed;
    } catch (error) {
      LogInfo("[capabilities]", error);
      return false;
    }
  }
  function initCapabilities(ready) {
    if (!BRAND.gated) {
      ready();
      return;
    }
    const saved2 = readCache();
    if (saved2) current = { known: true, family: saved2.family, features: saved2.features };
    ready();
    if (saved2 && Date.now() - saved2.at < TTL_MS) return;
    const ask = async () => {
      if (await refreshCapabilities()) ready();
      else if (!current.known && getApiToken()) setTimeout(() => !document.hidden && ask(), RETRY_MS);
    };
    ask();
  }
  var ON = ["active", "trial", "past_due"];
  function refreshNote() {
    const { known, family, features: features2 } = capabilities();
    if (!known) return "Also asks FHQ what your plan includes";
    if (!family) return "Your faction isn't on FHQ, so nothing is switched on";
    if (!ON.includes(family.status)) return `${family.name}: ${family.status_label}`;
    return features2.length === 0 ? `${family.name}: the plan has nothing for this script yet` : `${family.name}: also fetches your role and what your plan includes`;
  }
  var clearCaches = clearChainWatchCache;
  var viewHint = "Compact is read-only";
  var panelSections = () => [];
  var panelFamilySettings = () => "";
  var panelExtraSettings = () => "";
  var onPanelSetting = () => false;
  var ROLE_CACHE_KEY = "nfhUserRole";
  var PERMISSIONS_CACHE_KEY = "nfhUserPermissions";
  var PERMISSIONS_CACHE_TTL_MS = 12 * 60 * 60 * 1e3;
  function getUserRole() {
    try {
      const saved2 = JSON.parse(__editionStorage.getItem(ROLE_CACHE_KEY) || "null");
      return saved2 && saved2.role || "";
    } catch (e) {
      return "";
    }
  }
  async function refreshUserRole() {
    try {
      const result = await api("/user/get-own-roles");
      __editionStorage.setItem(ROLE_CACHE_KEY, JSON.stringify({ role: result["role"], reviving: typeof result["in_reviving_faction"] === "boolean" ? result["in_reviving_faction"] : null, family: Array.isArray(result["family_factions"]) ? result["family_factions"] : null, timestamp: Date.now() }));
      LogInfo("Updated users role in local storage");
      for (const listener of roleListeners) listener();
    } catch (error) {
      console.error("Error fetching user role:", error);
    }
  }
  var roleListeners = [];
  function onUserRoleRefreshed(listener) {
    roleListeners.push(listener);
  }
  var staleRefreshStarted = false;
  function familyFactions() {
    const saved2 = savedRole((role) => Array.isArray(role.family));
    return saved2 ? saved2.family : null;
  }
  function isFamilyFaction(factionId) {
    const family = familyFactions();
    if (!family) return null;
    if (factionId == null || factionId === "") return false;
    return family.some((faction) => String(faction.id) === String(factionId));
  }
  function savedRole(has) {
    let saved2 = null;
    try {
      saved2 = JSON.parse(__editionStorage.getItem(ROLE_CACHE_KEY) || "null");
    } catch (e) {
    }
    const known = Boolean(saved2 && has(saved2));
    const fresh = known && saved2.timestamp && Date.now() - saved2.timestamp < PERMISSIONS_CACHE_TTL_MS;
    if (!fresh && !staleRefreshStarted && getApiToken()) {
      staleRefreshStarted = true;
      refreshUserRole();
    }
    return known ? saved2 : null;
  }
  function cachedPermissions() {
    try {
      const cached = JSON.parse(__editionStorage.getItem(PERMISSIONS_CACHE_KEY));
      return cached && Array.isArray(cached.permissions) ? cached.permissions : null;
    } catch (e) {
      return null;
    }
  }
  var permissionListeners = [];
  function onPermissionsRefreshed(listener) {
    permissionListeners.push(listener);
  }
  async function getOwnPermissions() {
    try {
      const cached = JSON.parse(__editionStorage.getItem(PERMISSIONS_CACHE_KEY));
      if (cached && Array.isArray(cached.permissions) && cached.timestamp && Date.now() - cached.timestamp < PERMISSIONS_CACHE_TTL_MS) {
        return cached.permissions;
      }
    } catch (e) {
    }
    try {
      const result = await api("/user/get-own-permissions");
      const permissions = result["permissions"] || [];
      __editionStorage.setItem(PERMISSIONS_CACHE_KEY, JSON.stringify({ permissions, timestamp: Date.now() }));
      for (const listener of permissionListeners) listener();
      return permissions;
    } catch (error) {
      console.error("Error fetching permissions:", error);
      return [];
    }
  }
  async function refreshPermissions() {
    __editionStorage.removeItem(PERMISSIONS_CACHE_KEY);
    return getOwnPermissions();
  }
  var CACHE_CHECK_INTERVAL = 5 * 60 * 1e3;
  var stores = [];
  function registerSyncedStore(store) {
    stores.push(store);
  }
  function registeredStores() {
    return [...stores];
  }
  function performTimeBasedCacheCheck() {
    const now = Date.now();
    for (const store of stores) {
      if (store.isStale(now)) {
        LogInfo(`${store.serverField}: cache expired (time-based), fetching...`);
        store.refresh();
      }
    }
  }
  async function refreshAllCaches() {
    __editionStorage.removeItem("nfhLastApiCheckTime");
    LogInfo("Force-refreshing all caches...");
    await Promise.all([...stores.map((store) => store.refresh()), refreshUserRole(), refreshPermissions(), refreshCapabilities()]);
    LogInfo("Force refresh complete.");
  }
  async function checkCacheUpdates() {
    if (!getApiToken()) {
      LogInfo("API token not available, skipping cache check.");
      performTimeBasedCacheCheck();
      return;
    }
    const now = Date.now();
    const lastApiCheckTimestamp = parseInt(__editionStorage.getItem("nfhLastApiCheckTime") || "0");
    if (now - lastApiCheckTimestamp < CACHE_CHECK_INTERVAL) {
      LogInfo(`Skipping API cache check, last check was less than ${CACHE_CHECK_INTERVAL / 6e4} minutes ago. Running time-based checks instead.`);
      performTimeBasedCacheCheck();
      return;
    }
    LogInfo("Attempting API cache check (more than 5 minutes since last check).");
    try {
      const serverTimes = await api("/cache/last-updates");
      __editionStorage.setItem("nfhLastApiCheckTime", now.toString());
      LogInfo("Server timestamps:", serverTimes);
      for (const store of stores) {
        const serverTimestampSec = serverTimes[store.serverField];
        if (serverTimestampSec && serverTimestampSec * 1e3 > store.timestamp) {
          LogInfo(`${store.serverField}: data is outdated, fetching new data.`);
          store.refresh(serverTimestampSec);
        }
      }
      performTimeBasedCacheCheck();
    } catch (error) {
      console.error("Cache check API request failed:", error);
      LogInfo("Cache check API request failed. Using time-based fallback.");
      performTimeBasedCacheCheck();
    }
  }
  var CHECK_INTERVAL = 6 * 60 * 60 * 1e3;
  var UPDATE_NOTIFY_GRACE_PERIOD = 3 * 24 * 60 * 60 * 1e3;
  async function checkForUpdates(force = false) {
    const lastCheckTime = __editionStorage.getItem("nfhLastUpdateCheckTime");
    const currentTime = Date.now();
    if (!force && lastCheckTime && currentTime - lastCheckTime < CHECK_INTERVAL) {
      LogInfo("Skipping update check, not enough time has passed since the last check and force update button not pressed");
      return;
    }
    LogInfo("Checking for updates..." + lastCheckTime + " " + currentTime);
    __editionStorage.setItem("nfhLastUpdateCheckTime", currentTime);
    let response;
    try {
      response = await request({ method: "GET", url: UPDATE_URL });
    } catch (error) {
      LogInfo("Update check failed:", error);
      return;
    }
    const match = response.responseText.match(/@version\s+([\d.]+)/);
    if (!match) {
      return;
    }
    const githubVersion = match[1];
    const isNewer = isVersionNewer(githubVersion, CURRENT_VERSION);
    if (isNewer) {
      if (force || hasUpdateGracePeriodElapsed(githubVersion)) {
        if (confirm(`A new version of the ${BRAND.updateName} is available (v` + githubVersion + "). Do you want to update now?")) {
          window.location.href = UPDATE_URL;
        }
      } else {
        LogInfo("New version " + githubVersion + " seen but still within the " + UPDATE_NOTIFY_GRACE_PERIOD / (24 * 60 * 60 * 1e3) + "-day grace period; not prompting yet.");
      }
    } else {
      __editionStorage.removeItem("nfhPendingUpdate");
      if (force) {
        alert("No updates available. You are running version " + CURRENT_VERSION + ". And the latest published version is " + githubVersion + ".");
      }
    }
  }
  function hasUpdateGracePeriodElapsed(githubVersion) {
    const now = Date.now();
    let pending3 = null;
    try {
      pending3 = JSON.parse(__editionStorage.getItem("nfhPendingUpdate"));
    } catch (e) {
      pending3 = null;
    }
    if (!pending3 || pending3.version !== githubVersion) {
      __editionStorage.setItem("nfhPendingUpdate", JSON.stringify({ version: githubVersion, firstSeen: now }));
      return false;
    }
    return now - pending3.firstSeen >= UPDATE_NOTIFY_GRACE_PERIOD;
  }
  function isVersionNewer(v1, v2) {
    const v1Parts = v1.split(".").map(Number);
    const v2Parts = v2.split(".").map(Number);
    const len = Math.max(v1Parts.length, v2Parts.length);
    for (let i = 0; i < len; i++) {
      const v1Part = i < v1Parts.length ? v1Parts[i] : 0;
      const v2Part = i < v2Parts.length ? v2Parts[i] : 0;
      if (v1Part > v2Part) return true;
      if (v1Part < v2Part) return false;
    }
    return false;
  }
  var BANNER_ID = "nfh-connect-banner";
  var NOTE_CLASS = "nfh-connect-note";
  var PENDING_KEY = "nfhConnectPending";
  var HIDDEN_KEY = "nfhConnectBannerHidden";
  var HIDE_FOR_MS = 24 * 60 * 60 * 1e3;
  var POLL_MS = 4e3;
  var RELOAD_AFTER_MS = 1500;
  var NOTE_HOSTS = [{ selector: "#faction-crimes-root", place: "beforebegin" }, ...BRAND.noteHosts, { selector: "#nfh-profile-panel > .nfh-panel__body", place: "beforeend" }];
  var phase = null;
  var pollTimer = null;
  var STATE_TEXT = { [Connection.Missing]: `<strong>${BRAND.script} is not connected</strong> to ${BRAND.site}, so most of it is switched off.`, [Connection.Rejected]: `<strong>${BRAND.script} has been disconnected:</strong> ${BRAND.site} no longer accepts this device's key, so most of it is switched off.`, [Connection.Unreachable]: `<strong>${BRAND.script} cannot reach ${BRAND.site}</strong> right now, so what it shows may be missing or out of date.` };
  var NOTE_TEXT = { [Connection.Missing]: `${BRAND.script} is not connected to ${BRAND.site}, so this may be missing or out of date.`, [Connection.Rejected]: `${BRAND.script} has been disconnected from ${BRAND.site}, so this may be missing or out of date.`, [Connection.Unreachable]: `${BRAND.script} cannot reach ${BRAND.site} right now: this may be missing or out of date.` };
  var canConnect = (state4) => state4 === Connection.Missing || state4 === Connection.Rejected;
  function pending() {
    const saved2 = getValue(PENDING_KEY, null);
    if (!saved2 || typeof saved2 !== "object" || !saved2.secret || !saved2.url) return null;
    return saved2.expires > Date.now() ? saved2 : null;
  }
  function isHidden(state4) {
    try {
      const hidden = JSON.parse(__editionStorage.getItem(HIDDEN_KEY) || "null");
      return Boolean(hidden) && hidden.state === state4 && Date.now() - hidden.at < HIDE_FOR_MS;
    } catch (e) {
      return false;
    }
  }
  function bannerHtml(state4) {
    const button2 = (attribute, label) => `<button type="button" class="torn-btn" ${attribute}>${label}</button>`;
    const dismiss = '<button type="button" class="nfh-connect-dismiss" data-nfh-connect-dismiss aria-label="Hide" title="Hide for a day">&times;</button>';
    if (phase && phase.kind === "connected") {
      const who = phase.name ? ` as <strong>${escapeHtml(phase.name)}</strong>` : "";
      return `<span class="nfh-connect-text">${BRAND.script} is connected${who}. Reloading the page...</span>`;
    }
    if (phase && phase.kind === "starting") {
      return `<span class="nfh-connect-text">Asking ${BRAND.site} for a connection...</span>`;
    }
    if (phase && phase.kind === "waiting") {
      return `<span class="nfh-connect-text"><strong>Finish connecting on ${BRAND.site}.</strong> Approve there, then come back: this page picks it up by itself.</span><a class="torn-btn nfh-connect-link" href="${escapeHtml(phase.url)}" target="_blank" rel="noopener" data-nfh-connect-open>Open ${BRAND.site}</a>` + button2("data-nfh-connect-cancel", "Cancel");
    }
    const failed = phase && phase.kind === "failed" ? ` <span class="nfh-connect-error">${escapeHtml(phase.message)}</span>` : "";
    const actions = canConnect(state4) ? button2("data-nfh-connect", state4 === Connection.Rejected ? "Reconnect" : "Connect") + (BRAND.manualKey ? '<button type="button" class="nfh-connect-manual" data-nfh-connect-manual>Enter a key instead</button>' : "") : "";
    return `<span class="nfh-connect-text">${STATE_TEXT[state4]}${failed}</span>${actions}${dismiss}`;
  }
  function renderBanner() {
    const state4 = connectionState();
    const busy = phase !== null && phase.kind !== "failed";
    const show = busy || state4 !== Connection.Connected && !isHidden(state4);
    let banner = document.getElementById(BANNER_ID);
    if (!show) {
      if (banner) banner.remove();
      return;
    }
    if (!banner) {
      banner = document.createElement("div");
      banner.id = BANNER_ID;
      banner.className = "nfh-connect-banner";
      banner.setAttribute("role", "status");
      document.body.prepend(banner);
    }
    const html = bannerHtml(state4);
    if (banner.__nfhHtml !== html) {
      banner.innerHTML = html;
      banner.__nfhHtml = html;
    }
    banner.classList.toggle("nfh-connect-banner--ok", Boolean(phase && phase.kind === "connected"));
    banner.classList.toggle("nfh-connect-banner--danger", !busy && state4 === Connection.Rejected);
  }
  function renderNotes() {
    const state4 = connectionState();
    const text = NOTE_TEXT[state4];
    for (const host of NOTE_HOSTS) {
      const element = document.querySelector(host.selector);
      if (!element) continue;
      const sibling = host.place === "beforebegin" ? element.previousElementSibling : host.place === "afterend" ? element.nextElementSibling : null;
      let note = host.place === "beforeend" ? element.querySelector(`:scope > .${NOTE_CLASS}`) : sibling && sibling.classList.contains(NOTE_CLASS) ? sibling : null;
      if (!text) {
        if (note) note.remove();
        continue;
      }
      if (!note) {
        note = document.createElement("div");
        note.className = NOTE_CLASS;
        element.insertAdjacentElement(host.place, note);
      }
      const html = `<span>${text}</span>` + (canConnect(state4) ? ' <button type="button" class="nfh-connect-note-link" data-nfh-connect>Connect</button>' : "");
      if (note.__nfhHtml !== html) {
        note.innerHTML = html;
        note.__nfhHtml = html;
      }
    }
  }
  function render2() {
    renderBanner();
    renderNotes();
  }
  function renderSoon() {
    render2();
    for (const delay of [800, 2500, 6e3]) setTimeout(renderNotes, delay);
  }
  function stopPolling() {
    clearTimeout(pollTimer);
    pollTimer = null;
  }
  function fail(message) {
    stopPolling();
    setValue(PENDING_KEY, null);
    phase = { kind: "failed", message };
    render2();
  }
  function schedulePoll() {
    stopPolling();
    if (!document.hidden) pollTimer = setTimeout(poll, POLL_MS);
  }
  var polling = false;
  async function poll() {
    const waiting = pending();
    if (!waiting) {
      if (phase && phase.kind === "waiting") fail("That attempt ran out of time. Press Connect to try again.");
      return;
    }
    if (polling) return;
    polling = true;
    try {
      const reply = await publicApi("/script/connect/token", { method: "POST", data: { secret: waiting.secret } });
      if (reply && reply.status === "connected" && reply.token) {
        stopPolling();
        setValue(PENDING_KEY, null);
        phase = { kind: "connected", name: reply.player && reply.player.name };
        setApiToken(reply.token);
        render2();
        setTimeout(() => window.location.reload(), RELOAD_AFTER_MS);
        return;
      }
      schedulePoll();
    } catch (error) {
      if (error instanceof ApiError && (error.status === 404 || error.status === 410)) {
        fail(error.body && error.body.error || "That attempt can no longer be used. Press Connect to try again.");
      } else {
        schedulePoll();
      }
    } finally {
      polling = false;
    }
  }
  function wait(connection) {
    phase = { kind: "waiting", url: connection.url };
    render2();
    schedulePoll();
  }
  async function startConnect() {
    if (phase && (phase.kind === "starting" || phase.kind === "connected")) return;
    let tab = null;
    if (!isPda) {
      try {
        tab = window.open("", "_blank");
      } catch (e) {
        tab = null;
      }
    }
    phase = { kind: "starting" };
    render2();
    try {
      const playerId = Number(getUserscriptUsersPlayerId()) || null;
      const reply = await publicApi("/script/connect", { method: "POST", data: { client: isPda ? "TornPDA" : "browser", player_id: playerId } });
      if (!reply || !reply.secret || !reply.url) throw new Error("unexpected reply");
      const connection = { secret: reply.secret, url: reply.url, expires: Date.now() + (reply.expires_in || 900) * 1e3 };
      setValue(PENDING_KEY, connection);
      if (tab) tab.location.href = connection.url;
      wait(connection);
    } catch (error) {
      if (tab) tab.close();
      const busy = error instanceof ApiError && error.status === 429;
      fail(busy ? "Too many attempts from here. Wait a few minutes and try again." : `Could not reach ${BRAND.site} to start. Check your connection and try again.`);
    }
  }
  async function enterKeyByHand() {
    const typed = prompt(`Paste your ${BRAND.keyName} (about 50 characters, made on ${BRAND.site} under your user settings).

This is NOT your Torn API key.`);
    const key = (typed || "").trim();
    if (!key) return false;
    if (/^[A-Za-z0-9]{16}$/.test(key)) {
      alert(`That looks like a Torn API key. The script needs a ${BRAND.keyName} here, which is much longer.

The easy way: press Connect instead. ${BRAND.site} will ask for your Torn key there and connect the script for you.`);
      return false;
    }
    try {
      await api("/user/get-own-roles", { token: key, feature: "connect" });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        alert(`${BRAND.site} did not accept that key, so it was not saved. Check you copied all of it, or press Connect instead.`);
        return false;
      }
      alert(`${BRAND.site} could not be reached to check that key. It has been saved; if things still do not load, press Connect instead.`);
      setApiToken(key);
      return true;
    }
    setApiToken(key);
    alert(`${BRAND.keyName} saved. Reload the page to load everything with it.`);
    return true;
  }
  function onClick2(event) {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest("[data-nfh-connect]")) {
      event.preventDefault();
      startConnect();
    } else if (target.closest("[data-nfh-connect-manual]")) {
      enterKeyByHand().then((saved2) => {
        if (saved2) window.location.reload();
      });
    } else if (target.closest("[data-nfh-connect-cancel]")) {
      stopPolling();
      setValue(PENDING_KEY, null);
      phase = null;
      render2();
    } else if (target.closest("[data-nfh-connect-open]")) {
      setTimeout(poll, 1e3);
    } else if (target.closest("[data-nfh-connect-dismiss]")) {
      try {
        __editionStorage.setItem(HIDDEN_KEY, JSON.stringify({ state: connectionState(), at: Date.now() }));
      } catch (e) {
      }
      phase = null;
      render2();
    }
  }
  var started = false;
  function initConnect() {
    if (started || window.top !== window.self) return;
    started = true;
    document.addEventListener("click", onClick2);
    onConnectionChange(render2);
    onNavigate(renderSoon);
    const resume = () => {
      if (!document.hidden && pending() && connectionState() !== Connection.Connected) poll();
    };
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("focus", resume);
    const waiting = canConnect(connectionState()) ? pending() : null;
    if (waiting) {
      wait(waiting);
      poll();
    }
    renderSoon();
  }
  function createSyncedStore({ storageKey, dataField, emptyValue, serverField, fallbackTtlMs, fetcher, enabled = () => true }) {
    let data = emptyValue;
    let timestamp = 0;
    const listeners2 = [];
    const store = { storageKey, serverField, fallbackTtlMs, get data() {
      return data;
    }, get timestamp() {
      return timestamp;
    }, subscribe(listener) {
      listeners2.push(listener);
    }, load() {
      try {
        const saved2 = JSON.parse(__editionStorage.getItem(storageKey) || "null");
        if (saved2 && typeof saved2 === "object") {
          data = saved2[dataField] ?? emptyValue;
          timestamp = saved2.timestamp || 0;
        }
      } catch (error) {
        console.error(`Error loading cached ${storageKey}:`, error);
        __editionStorage.removeItem(storageKey);
      }
      LogInfo(`Loaded ${storageKey} from cache:`, data);
    }, isStale(now = Date.now()) {
      return !timestamp || now - timestamp > fallbackTtlMs;
    }, async refresh(serverTimestampSec = null) {
      if (!enabled()) {
        LogInfo(`${storageKey} not in use, not fetched`);
        return;
      }
      try {
        data = await fetcher();
        timestamp = serverTimestampSec ? serverTimestampSec * 1e3 : Date.now();
        __editionStorage.setItem(storageKey, JSON.stringify({ [dataField]: data, timestamp }));
        LogInfo(`${storageKey} updated and stored with timestamp:`, timestamp);
        for (const listener of listeners2) {
          try {
            listener(data);
          } catch (error) {
            console.error(`Listener for ${storageKey} failed:`, error);
          }
        }
      } catch (error) {
        console.error(`Error refreshing ${storageKey}:`, error);
      }
    } };
    return store;
  }
  var ocConfigStore = createSyncedStore({ storageKey: "nfhOcConfig", dataField: "config", emptyValue: null, serverField: "oc_config_cache_last_update", fallbackTtlMs: 6 * 60 * 60 * 1e3, fetcher: async () => {
    try {
      return (await api("/oc/config")).data || null;
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) return null;
      throw error;
    }
  } });
  function keyFor(name) {
    return String(name).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }
  function findRole(config, crimeName2, roleName) {
    if (!config || !Array.isArray(config.crimes)) return null;
    const crimeKey = keyFor(crimeName2);
    const crime = config.crimes.find((entry) => entry.key === crimeKey);
    if (!crime) return null;
    const roleKey = keyFor(roleName);
    return (crime.roles || []).find((role) => role.key === roleKey) || null;
  }
  var CPR_KEY = "nfhOcCprs";
  var BOARD_KEY2 = "nfhOcBoard";
  var UPLOAD_DELAY_MS = 4e3;
  var BOARD_FRESH_MS2 = 60 * 1e3;
  var BOARD_RETRY_MS = 30 * 1e3;
  function readJson2(key) {
    try {
      return JSON.parse(__editionStorage.getItem(key) || "null");
    } catch (e) {
      return null;
    }
  }
  function cprState() {
    const state4 = readJson2(CPR_KEY);
    return state4 && state4.known && state4.sent ? state4 : { known: {}, sent: {} };
  }
  var pending2 = /* @__PURE__ */ new Map();
  var uploadTimer = null;
  async function upload() {
    if (document.hidden) {
      document.addEventListener("visibilitychange", upload, { once: true });
      return;
    }
    uploadTimer = null;
    const batch = [...pending2.entries()];
    pending2 = /* @__PURE__ */ new Map();
    if (batch.length === 0) return;
    try {
      await api("/oc/cpr", { method: "POST", data: { cprs: batch.map(([, entry]) => entry) } });
      const state4 = cprState();
      for (const [key, entry] of batch) state4.sent[key] = entry.cpr;
      __editionStorage.setItem(CPR_KEY, JSON.stringify(state4));
      LogInfo(`OC Assistant sent ${batch.length} CPRs`);
    } catch (error) {
      console.error("[NFH] Could not send CPRs:", error);
    }
  }
  function learnCprs(crimes) {
    const state4 = cprState();
    let changed = false;
    for (const crime of crimes) {
      for (const slot of crime.slots) {
        if (slot.occupied || slot.cpr === null) continue;
        const key = `${keyFor(crime.name)}|${keyFor(slot.name)}`;
        if (state4.known[key] !== slot.cpr) {
          state4.known[key] = slot.cpr;
          changed = true;
        }
        if (state4.sent[key] !== slot.cpr) {
          pending2.set(key, { crime: crime.name, role: slot.name, cpr: slot.cpr });
        }
      }
    }
    if (changed) __editionStorage.setItem(CPR_KEY, JSON.stringify(state4));
    if (pending2.size > 0 && !uploadTimer) uploadTimer = setTimeout(upload, UPLOAD_DELAY_MS);
  }
  function knownCpr(board, crimeName2, roleName) {
    const crimeKey = keyFor(crimeName2);
    const roleKey = keyFor(roleName);
    const local = cprState().known[`${crimeKey}|${roleKey}`];
    const remote = board && board.me && board.me.cprs && board.me.cprs[crimeKey];
    const known = [local, remote ? remote[roleKey] : void 0].filter((cpr) => typeof cpr === "number");
    return known.length > 0 ? Math.max(...known) : null;
  }
  var SPAWN_KEY = "nfhOcSpawnAsked";
  function spawnAskedUntil() {
    const saved2 = readJson2(SPAWN_KEY);
    return saved2 && saved2.until > Date.now() ? saved2.until : 0;
  }
  async function requestSpawn() {
    try {
      const response = await api("/oc/spawn-request", { method: "POST", data: {} });
      const minutes = response.cooldown_minutes || 30;
      __editionStorage.setItem(SPAWN_KEY, JSON.stringify({ until: Date.now() + minutes * 60 * 1e3 }));
      return { ok: true, message: `Staff have been asked for a level ${response.tier} crime.` };
    } catch (error) {
      const reason = error && error.body && error.body.error;
      if (error && error.status === 429) {
        __editionStorage.setItem(SPAWN_KEY, JSON.stringify({ until: Date.now() + 30 * 60 * 1e3 }));
      }
      return { ok: false, message: reason || `Could not reach ${BRAND.site}. Try again in a minute.` };
    }
  }
  function cachedBoard2() {
    const cached = readJson2(BOARD_KEY2);
    return cached && cached.board ? cached : null;
  }
  var boardRequest = null;
  var lastBoardAttempt = 0;
  function refreshBoard2(force = false) {
    const cached = cachedBoard2();
    const now = Date.now();
    if (!force && cached && now - cached.fetchedAt < BOARD_FRESH_MS2) return Promise.resolve(false);
    if (boardRequest) return boardRequest;
    if (now - lastBoardAttempt < BOARD_RETRY_MS) return Promise.resolve(false);
    lastBoardAttempt = now;
    boardRequest = api("/oc/board").then((response) => {
      __editionStorage.setItem(BOARD_KEY2, JSON.stringify({ board: response.data, fetchedAt: Date.now() }));
      return true;
    }).catch((error) => {
      console.error("[NFH] Could not load the OC board:", error);
      return false;
    }).finally(() => {
      boardRequest = null;
    });
    return boardRequest;
  }
  function offPageCrimes(board, pageCrimes) {
    if (!board || !Array.isArray(board.crimes)) return [];
    const onPage = new Set(pageCrimes.map((crime) => String(crime.id)));
    return board.crimes.filter((crime) => crime.status === "Recruiting" && !onPage.has(String(crime.id))).filter((crime) => crime.slots.some((slot) => slot.player_id === null)).map((crime) => ({ id: String(crime.id), name: crime.name, level: crime.level, offPage: true, slots: crime.slots.map((slot) => ({ name: slot.role, occupied: slot.player_id !== null, progress: slot.progress || 0, cpr: slot.player_id !== null ? slot.cpr : knownCpr(board, crime.name, slot.role) })) }));
  }
  var PLANNING_HOURS = 24;
  var SlotStatus = { Filled: "filled", Eligible: "eligible", Below: "below", Unrated: "unrated" };
  var Rank = { Best: "best", Good: "good" };
  var GOOD_SLOTS = 2;
  function memberFeatures(config) {
    const settings = config && config.settings || {};
    const enabled = settings.assistant_enabled !== false;
    const suggest = enabled && settings.suggest_slots !== false;
    const warn = enabled && settings.warn_poor_slot !== false;
    return { enabled, suggest, warn, minimums: enabled && (suggest || warn || settings.show_min_cpr !== false), spawn: enabled && Boolean(settings.spawn_requests_enabled) };
  }
  function weightsChoice(config, saved2) {
    const factionShows = Boolean(config && config.settings && config.settings.show_role_weights);
    const factionId = config ? config.faction_id : null;
    const own = Boolean(saved2) && typeof saved2.show === "boolean" && factionId !== null && factionId !== void 0 && String(saved2.factionId) === String(factionId);
    return { show: own ? saved2.show : factionShows, own, factionShows };
  }
  var HIGHEST_LEVEL = 10;
  function productiveFromLevel(config) {
    const from = (config && config.settings || {}).productive_from_level;
    if (from === void 0) return 1;
    return from === null ? HIGHEST_LEVEL + 1 : from;
  }
  function countsProductiveDays(crime, fromLevel) {
    return (crime.level ?? HIGHEST_LEVEL) >= fromLevel;
  }
  function hoursUntilPlanning(crime) {
    return crime.slots.filter((slot) => slot.occupied).reduce((hours, slot) => hours + (1 - (slot.progress || 0)) * PLANNING_HOURS, 0);
  }
  var STALL_SLACK_HOURS = 0.1;
  function isStalled(crime) {
    const occupied = crime.slots.filter((slot) => slot.occupied).length;
    return occupied > 0 && occupied < crime.slots.length && hoursUntilPlanning(crime) < STALL_SLACK_HOURS;
  }
  function fallbackMinimum(config, level) {
    const fallbacks = config && config.fallback_min_cpr;
    if (!fallbacks) return null;
    return fallbacks[level] ?? fallbacks.default ?? null;
  }
  function rateSlot(slot, crime, config) {
    const role = findRole(config, crime.name, slot.name);
    const minCpr = role ? role.min_cpr : fallbackMinimum(config, crime.level);
    const weight = role && role.weight !== null && role.weight !== void 0 ? role.weight : null;
    let status;
    if (slot.occupied) status = SlotStatus.Filled;
    else if (minCpr === null || slot.cpr === null) status = SlotStatus.Unrated;
    else status = slot.cpr >= minCpr ? SlotStatus.Eligible : SlotStatus.Below;
    return { slot, minCpr, weight, status, assumed: !role && minCpr !== null };
  }
  function pickSlot(ratedSlots) {
    return ratedSlots.filter((rated) => rated.status === SlotStatus.Eligible).sort((a, b) => (b.weight ?? -1) - (a.weight ?? -1) || b.slot.cpr - a.slot.cpr)[0] || null;
  }
  var HIGHEST_SPAWNABLE_LEVEL = 8;
  function heldLevel(memberLevel) {
    if (memberLevel === null || memberLevel === void 0) return null;
    return Math.min(memberLevel, HIGHEST_SPAWNABLE_LEVEL);
  }
  function belowMemberLevel(crime, memberLevel, levelGap) {
    const held = heldLevel(memberLevel);
    if (held === null) return false;
    if (crime.level === null || crime.level === void 0) return false;
    return held - crime.level >= levelGap;
  }
  function belowOwnLevel(crime, memberLevel, config) {
    const held = heldLevel(memberLevel);
    if (held === null) return false;
    const settings = config && config.settings || {};
    const gap = held >= productiveFromLevel(config) ? 1 : settings.under_level_gap ?? 2;
    return belowMemberLevel(crime, memberLevel, gap);
  }
  function canAskForCrime(memberLevel, config) {
    const settings = config && config.settings || {};
    if (!memberFeatures(config).spawn) return false;
    if (memberLevel === null || memberLevel === void 0) return false;
    return memberLevel >= (settings.spawn_request_min_level ?? 6);
  }
  function rateCrimes(crimes, config, member = null) {
    const settings = config && config.settings || {};
    const threshold = settings.productive_threshold_hours ?? 12;
    const levelGap = settings.under_level_gap ?? 2;
    const fromLevel = productiveFromLevel(config);
    const memberLevel = member ? member.level : null;
    const holdBack = Boolean(member && member.canAsk);
    const rated = crimes.map((crime) => {
      const waitHours = hoursUntilPlanning(crime);
      const pooled = countsProductiveDays(crime, fromLevel);
      return { crime, waitHours, pooled, productive: !pooled || waitHours <= threshold, stalled: isStalled(crime), openSlots: crime.slots.filter((slot) => !slot.occupied).length, slots: crime.slots.map((slot) => rateSlot(slot, crime, config)) };
    });
    const qualifying = rated.map((entry) => ({ ...entry, pick: pickSlot(entry.slots), thresholdHours: threshold, memberLevel, belowLevel: belowOwnLevel(entry.crime, memberLevel, config), tooLow: belowMemberLevel(entry.crime, memberLevel, levelGap) })).filter((entry) => entry.pick);
    const withheld = holdBack ? qualifying.filter((entry) => entry.tooLow).length : 0;
    const unstalls = (entry) => entry.stalled && !entry.belowLevel;
    const candidates = qualifying.filter((entry) => !holdBack || !entry.tooLow).sort((a, b) => Number(unstalls(b)) - Number(unstalls(a)) || Number(b.productive) - Number(a.productive) || (b.crime.level ?? 0) - (a.crime.level ?? 0) || (unstalls(a) && unstalls(b) ? a.openSlots - b.openSlots : 0) || Number(b.pick.weight !== null) - Number(a.pick.weight !== null) || (a.pooled || b.pooled ? 0 : a.openSlots - b.openSlots) || a.waitHours - b.waitHours || (b.pick.weight ?? -1) - (a.pick.weight ?? -1));
    const ownLevelsSuit = memberLevel > HIGHEST_SPAWNABLE_LEVEL && candidates.some((entry) => entry.productive && (entry.crime.level ?? 0) > HIGHEST_SPAWNABLE_LEVEL);
    const suggestions = [];
    const best = candidates[0];
    if (best) {
      suggestions.push(suggestion(Rank.Best, best));
      const lowestGoodLevel = (best.crime.level ?? 0) - (levelGap - 1);
      for (const candidate of candidates.slice(1)) {
        if (suggestions.length > GOOD_SLOTS) break;
        if (candidate.belowLevel) continue;
        if (ownLevelsSuit && (candidate.crime.level ?? 0) <= HIGHEST_SPAWNABLE_LEVEL) continue;
        if (candidate.productive !== best.productive) continue;
        if ((candidate.crime.level ?? 0) < lowestGoodLevel) continue;
        suggestions.push(suggestion(Rank.Good, candidate));
      }
    }
    const hiddenStalled = rated.filter((entry) => entry.crime.offPage && entry.stalled && !belowOwnLevel(entry.crime, memberLevel, config) && !pickSlot(entry.slots) && entry.slots.some((slot) => slot.status === SlotStatus.Unrated)).length;
    return { crimes: rated, suggestions, withheld, hiddenStalled };
  }
  function suggestion(rank, candidate) {
    return { rank, crime: candidate.crime, rated: candidate.pick, waitHours: candidate.waitHours, pooled: candidate.pooled, productive: candidate.productive, stalled: candidate.stalled, thresholdHours: candidate.thresholdHours, belowLevel: candidate.belowLevel, memberLevel: candidate.memberLevel };
  }
  function tierFor(level) {
    if (level <= 2) return "1-2";
    if (level <= 4) return "3-4";
    if (level <= 6) return "5-6";
    return "7-8";
  }
  function spawnTierToRequest(suggestions, memberLevel, config) {
    if (!canAskForCrime(memberLevel, config)) return null;
    const best = suggestions[0];
    const decent = best && best.productive && !belowOwnLevel(best.crime, memberLevel, config);
    return decent ? null : tierFor(memberLevel);
  }
  function describeWait(hours) {
    if (hours < 0.5) return "now";
    if (hours < 36) {
      const rounded = Math.max(1, Math.round(hours));
      return `in about ${rounded} hour${rounded === 1 ? "" : "s"}`;
    }
    const days = Math.round(hours / 24);
    return `in about ${days} days`;
  }
  var DIALOG_ID = "nfh-debug-dialog";
  var iso = (ms) => ms ? new Date(ms).toISOString() : null;
  var NO_ANSWER = { network: "No answer: the request failed before any reply (offline, blocked, or the app could not make it)", timeout: "No answer: timed out", empty: "No answer: the userscript manager returned nothing", not_json: "A reply that is not from the site's API (a block or challenge page, usually)" };
  function failure(error) {
    if (error instanceof ApiError) {
      const reason = error.body && (error.body.error || error.body.message);
      const result = { status: error.status, error: reason || null };
      if (error.raw) result.reply_starts = error.raw;
      return result;
    }
    if (error instanceof NoAnswerError) {
      const result = { status: error.status, error: NO_ANSWER[error.kind] || error.kind, failure: error.kind };
      if (error.detail) result[error.kind === "not_json" ? "reply_starts" : "detail"] = error.detail;
      return result;
    }
    return { status: null, error: "The script could not read the reply", failure: "script", detail: String(error && error.message) };
  }
  async function probe(path, summarise = () => void 0) {
    try {
      const body = await api(path, { feature: "debug-info" });
      return { status: 200, ...summarise(body) };
    } catch (error) {
      return failure(error);
    }
  }
  async function probeFromPage() {
    try {
      await pageRequest("/cache/last-updates");
      return { reached: true, status: 200 };
    } catch (error) {
      const result = failure(error);
      return { reached: error instanceof ApiError, ...result };
    }
  }
  function ocConfigSummary(config) {
    if (!config) return { present: false };
    return { present: true, settings: config.settings || null, crimes: Array.isArray(config.crimes) ? config.crimes.length : null, weights_synced_at: config.weights_synced_at ?? null, member_features: memberFeatures(config) };
  }
  function boardSummary(board) {
    if (!board) return { present: false };
    return { present: true, synced_at: board.synced_at ?? null, crimes: Array.isArray(board.crimes) ? board.crimes.length : null, my_level: board.me ? board.me.level : null, my_known_cprs: board.me && board.me.cprs ? Object.keys(board.me.cprs).length : null, sees_staff_flags: Boolean(board.members) };
  }
  function storedKeys() {
    const keys = {};
    for (let index = 0; index < __editionStorage.length; index += 1) {
      const key = __editionStorage.key(index);
      if (/^nfh/i.test(key)) keys[key] = (__editionStorage.getItem(key) || "").length;
    }
    return keys;
  }
  function countOf(data) {
    if (Array.isArray(data)) return data.length;
    if (data && typeof data === "object") return Object.keys(data).length;
    return data === null || data === void 0 ? null : 1;
  }
  async function collectDebugInfo() {
    const token = getApiToken() || "";
    const info2 = typeof GM_info !== "undefined" && GM_info ? GM_info : {};
    const board = cachedBoard2();
    const [storage, fromPage, roles, permissions, lastUpdates, ocConfig, ocBoard] = await Promise.all([storageInfo(), probeFromPage(), probe("/user/get-own-roles", (body) => ({ role: body.role ?? null })), probe("/user/get-own-permissions", (body) => ({ permissions: body.permissions || [] })), probe("/cache/last-updates", (body) => ({ timestamps: body })), probe("/oc/config", (body) => ocConfigSummary(body.data || null)), probe("/oc/board", (body) => boardSummary(body.data || null))]);
    return { generated_at: (/* @__PURE__ */ new Date()).toISOString(), script: { edition: BRAND.key, version: CURRENT_VERSION, debug_build: DEBUG, debug_site: DEBUG_SITE, api_url: API_URL, manager: info2.scriptHandler ? `${info2.scriptHandler} ${info2.version || ""}`.trim() : null, torn_pda: isPda }, browser: { user_agent: navigator.userAgent, page: window.location.href }, torn_player_id: getUserscriptUsersPlayerId() || null, key: { stored: token.length > 0, length: token.length, accepted: roles.status === 200 }, site_now: { "/user/get-own-roles": roles, "/user/get-own-permissions": permissions, "/cache/last-updates": lastUpdates, "/oc/config": ocConfig, "/oc/board": ocBoard }, site_from_page: fromPage, storage, stored: { role: getUserRole() || null, capabilities: BRAND.gated ? capabilities() : void 0, stores: Object.fromEntries(registeredStores().map((store) => [store.storageKey, { fetched_at: iso(store.timestamp), entries: countOf(store.data), stale: store.isStale() }])), oc_config: ocConfigSummary(ocConfigStore.data), oc_board: board ? { fetched_at: iso(board.fetchedAt), ...boardSummary(board.board) } : { present: false }, keys: storedKeys() } };
  }
  async function copyText(text, field) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      field.select();
      try {
        return document.execCommand("copy");
      } catch (e) {
        return false;
      }
    }
  }
  async function sendDebugInfo(report) {
    const path = "/script/debug-report";
    let error;
    try {
      return { reference: (await api(path, { method: "POST", data: { report } })).reference };
    } catch (first) {
      error = first;
    }
    if (!(error instanceof ApiError)) {
      try {
        const data = { report: { ...report, sent_by: "page", send_failure: failure(error) } };
        return { reference: (await pageRequest(path, { method: "POST", data })).reference };
      } catch (second) {
        if (second instanceof ApiError) error = second;
      }
    }
    if (error instanceof ApiError) {
      if (error.status === 429) return { error: "Too many reports sent from here. Try again in a few minutes." };
      const reason = error.body && (error.body.error || error.body.message);
      return { error: reason || `${BRAND.site} refused it (status ${error.status}).` };
    }
    return { error: `Could not reach ${BRAND.site}.` };
  }
  function showDebugInfo(report) {
    const existing = document.getElementById(DIALOG_ID);
    if (existing) existing.remove();
    const text = JSON.stringify(report, null, 2);
    const overlay = document.createElement("div");
    overlay.id = DIALOG_ID;
    overlay.className = "nfh-overlay nfh-debug-overlay";
    overlay.innerHTML = '<section class="nfh-panel nfh-dialog nfh-debug-dialog" role="dialog" aria-modal="true" aria-labelledby="nfh-debug-title"><div class="nfh-panel__title title-black top-round"><span id="nfh-debug-title">Debug report</span><button type="button" class="nfh-icon-btn" data-nfh-debug-close aria-label="Close">✕</button></div><div class="nfh-panel__body"><div class="nfh-msg nfh-msg--info nfh-debug-note"><span class="nfh-msg__mark" aria-hidden="true">i</span><span class="nfh-msg__text">Send it to the developer and pass on the short reference you get back, or copy the whole report. It never contains your key.</span></div><textarea class="nfh-input nfh-debug-text" readonly spellcheck="false" aria-label="Debug report"></textarea><div class="nfh-msg nfh-msg--success nfh-debug-sent" hidden><span class="nfh-msg__mark" aria-hidden="true">✓</span><span class="nfh-msg__text"><b>Sent.</b> Your reference is <input type="text" class="nfh-input nfh-debug-reference" readonly aria-label="Reference"> <button type="button" class="nfh-link-btn" data-nfh-debug-copy-reference>Copy reference</button></span></div><div class="nfh-debug-actions"><span class="nfh-debug-status" role="status"></span><button type="button" class="nfh-link-btn" data-nfh-debug-copy>Copy report</button><button type="button" class="torn-btn" data-nfh-debug-send>Send to developer</button></div></div></section>';
    const textarea = overlay.querySelector("textarea");
    textarea.value = text;
    const status = overlay.querySelector(".nfh-debug-status");
    const sent = overlay.querySelector(".nfh-debug-sent");
    const reference = overlay.querySelector(".nfh-debug-reference");
    overlay.addEventListener("click", async (event) => {
      if (event.target === overlay || event.target.closest("[data-nfh-debug-close]")) {
        overlay.remove();
        return;
      }
      if (event.target.closest("[data-nfh-debug-copy]")) {
        status.textContent = await copyText(text, textarea) ? "Report copied." : "Could not copy: select the text and copy it yourself.";
        return;
      }
      if (event.target.closest("[data-nfh-debug-copy-reference]")) {
        status.textContent = await copyText(reference.value, reference) ? "Reference copied." : "Could not copy: type it out instead.";
        return;
      }
      const send = event.target.closest("[data-nfh-debug-send]");
      if (send && !send.disabled) {
        send.disabled = true;
        status.textContent = "Sending...";
        const outcome = await sendDebugInfo(report);
        if (outcome.reference) {
          reference.value = outcome.reference;
          sent.hidden = false;
          status.textContent = "";
          send.remove();
        } else {
          status.textContent = `${outcome.error} You can still copy the report.`;
          send.disabled = false;
        }
      }
    });
    const onKey = (event) => {
      if (event.key === "Escape") {
        overlay.remove();
        document.removeEventListener("keydown", onKey);
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.appendChild(overlay);
    textarea.focus();
    textarea.select();
    textarea.scrollTop = 0;
  }
  var CONTAINER_SELECTOR = "#faction-controls > hr";
  var CHANGE_KEY_ID = "nfh-change-key-btn";
  var CHECK_UPDATES_ID = "nfh-check-updates-btn";
  var DEBUG_INFO_ID = "nfh-debug-info-btn";
  function buildChangeKeyButton() {
    const btn = document.createElement("button");
    btn.id = CHANGE_KEY_ID;
    btn.type = "button";
    btn.textContent = "Change key";
    btn.classList.add("nfh-link-btn");
    btn.addEventListener("click", async function() {
      if (await enterKeyByHand()) {
        refreshUserRole();
        refreshPermissions();
      }
    });
    return btn;
  }
  function buildCheckUpdatesButton() {
    const btn = document.createElement("button");
    btn.id = CHECK_UPDATES_ID;
    btn.type = "button";
    btn.textContent = "Check for updates";
    btn.classList.add("nfh-cw-btn");
    btn.addEventListener("click", async function() {
      btn.disabled = true;
      const originalLabel = btn.textContent;
      btn.textContent = "Refreshing…";
      try {
        clearCaches();
        await labelRequests("check-updates", refreshAllCaches);
        LogInfo("All caches force-refreshed from the update button");
      } catch (error) {
        console.error("Error refreshing caches:", error);
      }
      btn.disabled = false;
      btn.textContent = originalLabel;
      checkForUpdates(true);
    });
    return btn;
  }
  function buildDebugInfoButton() {
    const btn = document.createElement("button");
    btn.id = DEBUG_INFO_ID;
    btn.type = "button";
    btn.textContent = "Debug report";
    btn.classList.add("nfh-link-btn");
    btn.addEventListener("click", async function() {
      btn.disabled = true;
      const originalLabel = btn.textContent;
      btn.textContent = "Collecting…";
      try {
        showDebugInfo(await collectDebugInfo());
      } catch (error) {
        console.error("Error collecting debug info:", error);
        showDebugInfo({ error: String(error) });
      }
      btn.disabled = false;
      btn.textContent = originalLabel;
    });
    return btn;
  }
  function buildPanel() {
    const panel2 = document.createElement("section");
    panel2.className = "nfh-panel nfh-script-panel";
    panel2.setAttribute("aria-label", BRAND.scriptPanel);
    panel2.innerHTML = `<div class="nfh-panel__title title-black top-round"><span>${BRAND.scriptPanel} <span class="nfh-script-panel__version">v${escapeHtml(CURRENT_VERSION)}</span></span></div>
    <div class="nfh-panel__body"><div class="nfh-facts">
      <div class="nfh-fact nfh-script-panel__update"><span class="nfh-muted">${escapeHtml(refreshNote())}</span></div>
      <div class="nfh-fact nfh-fact--action nfh-script-panel__links"></div>
    </div></div>`;
    panel2.querySelector(".nfh-script-panel__update").prepend(buildCheckUpdatesButton());
    panel2.querySelector(".nfh-script-panel__links").append(buildDebugInfoButton(), ...BRAND.manualKey ? [buildChangeKeyButton()] : []);
    return panel2;
  }
  function init2() {
    ensureInjected({ containerSelector: CONTAINER_SELECTOR, isPresent: () => !!document.getElementById(CHECK_UPDATES_ID), inject: (container) => {
      container.appendChild(buildPanel());
      LogInfo("Faction control buttons inserted");
    } });
  }
  var faction_buttons_default = { name: "faction-buttons", pages: [PageType.FactionControl], init: init2 };
  var nonce;
  function pageNonce() {
    if (nonce !== void 0) return nonce;
    nonce = null;
    for (const script of document.querySelectorAll("script")) {
      const value = script.nonce || script.getAttribute("nonce");
      if (value) {
        nonce = value;
        break;
      }
    }
    return nonce;
  }
  function runInPage(source) {
    const tag = document.createElement("script");
    const value = pageNonce();
    if (value) {
      tag.nonce = value;
      tag.setAttribute("nonce", value);
    }
    tag.textContent = source;
    (document.head || document.documentElement).appendChild(tag);
    tag.remove();
  }
  function setInputValue(input, value) {
    if (!input) return;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    setter.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }
  var CRIMES_ROOT_SELECTOR = "#faction-crimes-root";
  var SubTab = { Recruiting: "recruiting", Planning: "planning", Completed: "completed" };
  function activeSubTab(root2) {
    for (const name of root2.querySelectorAll('[class^="tabName___"]')) {
      const button2 = name.closest("button");
      if (button2 && /(^|\s)active___/.test(button2.className)) {
        return name.textContent.trim().toLowerCase();
      }
    }
    return null;
  }
  function planningProgress(slotEl) {
    const clock = slotEl.querySelector('[class^="slotIcon___"] [class^="planning___"]');
    if (!clock) return 0;
    const match = /conic-gradient\([^,]*?([\d.]+)deg/.exec(clock.getAttribute("style") || "");
    if (!match) return 0;
    return Math.min(1, Math.max(0, parseFloat(match[1]) / 360));
  }
  function readSlot(headerEl) {
    const titleEl = headerEl.querySelector('[class^="title___"]');
    if (!titleEl) return null;
    const el = headerEl.parentElement;
    const chanceEl = headerEl.querySelector('[class^="successChance___"]');
    const cpr = chanceEl ? parseFloat(chanceEl.textContent) : NaN;
    const occupied = !!el.querySelector('[class^="badge___"]');
    const joinButton = el.querySelector('button[class*="joinButton___"]');
    const profile = occupied ? el.querySelector('a[href*="profiles.php?XID="]') : null;
    const playerId = profile ? /XID=(\d+)/.exec(profile.getAttribute("href")) : null;
    return { el, headerEl, titleEl, name: titleEl.textContent.trim(), cpr: Number.isNaN(cpr) ? null : cpr, occupied, playerId: playerId ? playerId[1] : null, progress: occupied ? planningProgress(el) : 0, joinButton };
  }
  function crimeName(crimeEl) {
    const titleEl = crimeEl.querySelector('[class^="panelTitle___"]');
    if (!titleEl) return null;
    let name = "";
    for (const node of titleEl.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) name += node.textContent;
    }
    return name.trim() || null;
  }
  function readCrimes(root2) {
    const crimes = [];
    for (const el of root2.querySelectorAll("[data-oc-id]")) {
      const name = crimeName(el);
      if (!name) continue;
      const levelEl = el.querySelector('[class^="levelValue___"]');
      const slots = [];
      for (const headerEl of el.querySelectorAll('button[class^="slotHeader___"]')) {
        const slot = readSlot(headerEl);
        if (slot) slots.push(slot);
      }
      crimes.push({ id: el.getAttribute("data-oc-id"), el, name, level: levelEl ? parseInt(levelEl.textContent, 10) || null : null, slots });
    }
    return crimes;
  }
  var JoinState = { Open: "open", Blocked: "blocked", Full: "full" };
  function joinState(crimes) {
    const buttons = crimes.flatMap((crime) => crime.slots.map((slot) => slot.joinButton).filter(Boolean));
    if (buttons.length === 0) return JoinState.Full;
    return buttons.some((button2) => !button2.disabled) ? JoinState.Open : JoinState.Blocked;
  }
  function riskTier(kick) {
    if (kick === null || kick === void 0) return null;
    if (kick >= 35) return "high";
    if (kick >= 25) return "moderate";
    if (kick >= 15) return "elevated";
    return "low";
  }
  var REASON_LIMIT = 200;
  var NEW_MEMBER_DAYS = 100;
  var SHORT = { avg_daily_energy_spend_7: "avgE7", avg_daily_energy_spend_30: "avgE30", average_daily_xanax_taken_30_days: "xanDaily" };
  function number(value) {
    if (value === null || value === void 0) return null;
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    return Math.abs(n) >= 10 || Number.isInteger(n) ? String(Math.round(n)) : String(Math.round(n * 10) / 10);
  }
  function part(stat) {
    const label = SHORT[stat.key] || String(stat.label || stat.key).replace(/\s+/g, "");
    const value = number(stat.value) ?? (stat.shown ? String(stat.shown).replace(/\s+/g, " ").trim() : null);
    return value === null ? null : `${label}(${value})`;
  }
  function kickReason(member) {
    const lead = "Failing to meet faction standards - ";
    const always = (member.stats || []).map(part).filter(Boolean);
    const missed = (member.missed || []).map(part).filter(Boolean);
    const days = member.days_in_faction;
    let tail = days !== null && days !== void 0 && days < NEW_MEMBER_DAYS ? [`days(${Math.round(days)})`] : [];
    const text = () => lead + [...always, ...missed, ...tail].join(", ");
    while (missed.length && text().length > REASON_LIMIT) missed.pop();
    if (text().length > REASON_LIMIT) tail = [];
    return text().slice(0, REASON_LIMIT);
  }
  function changeText(percent) {
    if (percent === null || percent === void 0) return "";
    if (percent === 0) return "± 0%";
    return `${percent < 0 ? "↓" : "↑"} ${Math.abs(percent)}%`;
  }
  function formatStat(stat) {
    const value = number(stat.value);
    return value === null ? stat.shown || "—" : value;
  }
  function daysSince(iso2, now = Date.now()) {
    if (!iso2) return null;
    const at = Date.parse(iso2);
    if (Number.isNaN(at)) return null;
    return Math.max(0, Math.floor((now - at) / 864e5));
  }
  function lastOnlineText(days) {
    if (days === null || days === void 0) return "unknown";
    if (days === 0) return "today";
    if (days === 1) return "1 day ago";
    return `${days} days ago`;
  }
  var AWAY_DAYS = 3;
  var GONE_DAYS = 7;
  function awayTier(days) {
    if (days === null || days === void 0 || days < AWAY_DAYS) return null;
    return days >= GONE_DAYS ? "gone" : "away";
  }
  function reasonsText(reasons) {
    return (reasons || []).filter((reason) => reason && reason.label).map((reason) => {
      const value = number(reason.value);
      return value === null ? reason.label : `${reason.label} ${value}`;
    }).join(" · ");
  }
  function deltaText(delta) {
    if (delta === null || delta === void 0 || !Number.isFinite(Number(delta))) return "";
    const n = Math.round(Number(delta) * 10) / 10;
    if (n === 0) return "no change since last week";
    return `${n > 0 ? "↑" : "↓"} ${Math.abs(n)} since last week`;
  }
  var ROOT = "#option-members-root";
  var CACHE_KEY2 = "nfhKickRisk";
  var DENIED_KEY = "nfhKickRiskDenied";
  var RETURN_KEY = "nfhKickReturn";
  var CACHE_MS = 10 * 60 * 1e3;
  var DENIED_MS = 12 * 60 * 60 * 1e3;
  var KICK_WAIT_MS = 30 * 1e3;
  var state2 = { data: null, loading: null, open: /* @__PURE__ */ new Set(), pendingKick: null, offer: null };
  var observer = null;
  var observedRoot = null;
  var timer = null;
  function readJson3(storage, key) {
    try {
      return JSON.parse(storage.getItem(key) || "null");
    } catch (error) {
      return null;
    }
  }
  function writeJson(storage, key, value) {
    try {
      if (value === null) storage.removeItem(key);
      else storage.setItem(key, JSON.stringify(value));
    } catch (error) {
    }
  }
  async function load2() {
    if (state2.data) return state2.data;
    if (state2.loading) return state2.loading;
    const denied = readJson3(__editionStorage, DENIED_KEY);
    if (denied && Date.now() - denied < DENIED_MS) return null;
    const cached = readJson3(__editionStorage, CACHE_KEY2);
    if (cached && Date.now() - cached.at < CACHE_MS) {
      state2.data = cached.data;
      return state2.data;
    }
    state2.loading = api("/faction-monitor/members").then((data) => {
      state2.data = data;
      writeJson(__editionStorage, CACHE_KEY2, { at: Date.now(), data });
      return data;
    }).catch((error) => {
      if (error instanceof ApiError && (error.status === 403 || error.status === 404)) writeJson(__editionStorage, DENIED_KEY, Date.now());
      LogInfo("[kick-risk]", error);
      return null;
    }).finally(() => {
      state2.loading = null;
      schedule();
    });
    return state2.loading;
  }
  var memberById = (id) => (state2.data?.members || []).find((member) => member.player_id === Number(id)) || null;
  function rows(root2) {
    return [...root2.querySelectorAll('[class*="rowWrapper___"]')].map((element) => {
      const link = element.querySelector('[class*="member___"] a[href*="profiles.php?XID="]');
      const id = link ? Number(new URL(link.getAttribute("href"), location.origin).searchParams.get("XID")) : null;
      return { element, id, name: link ? link.textContent.trim() : null };
    });
  }
  var hasModel = () => state2.data?.has_kick_risk !== false;
  var belowTarget = (member) => [...member.stats, ...member.missed].filter((stat) => stat.below_target).length;
  function badgeHtml(member) {
    if (!hasModel()) {
      const below = belowTarget(member);
      return { tier: below > 0 ? "elevated" : "low", text: below > 0 ? `${below} below` : "", title: `${below > 0 ? `${below} below target` : "Nothing below target"} (faction monitor). Click for details.` };
    }
    const tier = riskTier(member.kick_risk);
    const percent = Math.round(member.kick_risk);
    const text = tier === "low" ? "" : tier === "elevated" ? `${percent}%` : `Kick ${percent}%`;
    return { tier, text, title: `Kick risk ${percent}% (faction monitor)${member.kick_risk_note ? ` · ${member.kick_risk_note}` : ""}. Click for details.` };
  }
  function decorateRow(row) {
    const member = row.id ? memberById(row.id) : null;
    const host = row.element.querySelector('[class*="userInfoBox___"]') || row.element.querySelector('[class*="member___"]');
    let badge = row.element.querySelector(".nfh-kr-badge");
    if (!member || member.kick_risk === null && hasModel() || !host) {
      badge?.remove();
    } else {
      const { tier, text, title } = badgeHtml(member);
      if (!badge) {
        badge = document.createElement("button");
        badge.type = "button";
        badge.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          state2.open.has(row.id) ? state2.open.delete(row.id) : state2.open.add(row.id);
          schedule(0);
        });
        host.appendChild(badge);
      }
      badge.dataset.player = row.id;
      const className = `nfh-kr-badge nfh-kr-badge--${tier}`;
      if (badge.className !== className) badge.className = className;
      if (badge.textContent !== text) badge.textContent = text;
      if (badge.title !== title) badge.title = title;
      badge.setAttribute("aria-label", title);
    }
    const days = member ? daysSince(member.last_action_at) : null;
    const away = awayTier(days);
    let chip = row.element.querySelector(".nfh-kr-away");
    if (!away || !host) {
      chip?.remove();
    } else {
      if (!chip) {
        chip = document.createElement("button");
        chip.type = "button";
        chip.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          state2.open.has(row.id) ? state2.open.delete(row.id) : state2.open.add(row.id);
          schedule(0);
        });
      }
      if (badge?.isConnected && badge.parentElement === host) {
        if (badge.nextElementSibling !== chip) badge.after(chip);
      } else if (chip.parentElement !== host) {
        host.appendChild(chip);
      }
      const className = `nfh-kr-away nfh-kr-away--${away}`;
      const text = `${days}d off`;
      const title = `Last online ${lastOnlineText(days)}. Click for details.`;
      if (chip.className !== className) chip.className = className;
      if (chip.textContent !== text) chip.textContent = text;
      if (chip.title !== title) chip.title = title;
      chip.setAttribute("aria-label", title);
    }
    let detail = row.element.querySelector(":scope > .nfh-kr-detail");
    if (member && state2.open.has(row.id)) {
      const html = detailHtml(member);
      if (!detail) {
        detail = document.createElement("div");
        detail.className = "nfh-cw nfh-kr-detail";
        detail.addEventListener("click", (event) => {
          if (event.target.closest('[data-kr="close"]')) {
            state2.open.delete(row.id);
            schedule(0);
          }
        });
        row.element.appendChild(detail);
      }
      if (detail.innerHTML !== html) detail.innerHTML = html;
    } else {
      detail?.remove();
    }
    decorateConfirm(row, member);
  }
  function statHtml(stat, change) {
    const extra = change !== void 0 && change !== null ? ` <span class="nfh-kr-change nfh-kr-change--${change < 0 ? "down" : "up"}">${escapeHtml(changeText(change))}</span>` : "";
    const target = stat.target !== null && stat.target !== void 0 ? ` <span class="nfh-cw-muted">target ${escapeHtml(formatStat({ value: stat.target }))}</span>` : "";
    return `<span class="nfh-kr-stat${stat.below_target ? " nfh-kr-stat--below" : ""}"><span class="nfh-cw-muted">${escapeHtml(stat.label)}</span> <strong>${escapeHtml(formatStat(stat))}</strong>${extra}${stat.below_target ? target : ""}</span>`;
  }
  function riskHtml(member) {
    const days = daysSince(member.last_action_at);
    const parts = [];
    if (member.departure_risk !== null && member.departure_risk !== void 0) {
      const delta = deltaText(member.risk_delta);
      parts.push(`<span class="nfh-kr-stat"><span class="nfh-cw-muted">Leave risk</span> <strong>${escapeHtml(Math.round(member.departure_risk))}%</strong>${delta ? ` <span class="nfh-cw-muted" title="Change in the member's overall risk since the run before">${escapeHtml(delta)}</span>` : ""}</span>`);
    }
    if (member.last_action_at !== void 0) {
      const at = member.last_action_at ? ` title="${escapeHtml(member.last_action_at.replace("T", " ").replace(/:\d\dZ$/, " TCT"))}"` : "";
      parts.push(`<span class="nfh-kr-stat${awayTier(days) ? " nfh-kr-stat--below" : ""}"${at}><span class="nfh-cw-muted">Last online</span> <strong>${escapeHtml(lastOnlineText(days))}</strong></span>`);
    }
    const why = (label, reasons) => reasons && reasons.length ? `<div class="nfh-kr-why"><span class="nfh-cw-muted">${label}:</span> ${escapeHtml(reasonsText(reasons))}</div>` : "";
    const line = parts.length ? `<div class="nfh-kr-stats">${parts.join("")}</div>` : "";
    return line + why("Kick risk raised by", member.kick_reasons) + why("Leave risk raised by", member.departure_reasons);
  }
  function detailHtml(member) {
    const stats = member.stats.map((stat) => statHtml(stat, stat.key === "avg_daily_energy_spend_7" ? member.energy_change_pct : void 0)).join("");
    const missed = member.missed.length ? `<div class="nfh-kr-missed"><span class="nfh-cw-muted">Below target:</span> ${member.missed.map((stat) => statHtml(stat)).join("")}</div>` : "";
    const monitor = state2.data?.monitor_url ? `<a href="${escapeHtml(state2.data.monitor_url)}" target="_blank" rel="noopener">Full monitor ↗</a>` : "";
    const kick = !hasModel() ? "Faction monitor" : member.kick_risk === null || member.kick_risk === void 0 ? "No kick risk score" : `Kick risk ${Math.round(member.kick_risk)}%`;
    return `<div class="nfh-cw-bar nfh-kr-detail-head"><span class="nfh-cw-toggle">${kick}</span>
      <span class="nfh-cw-status">${member.kick_risk_note && member.departure_risk === void 0 ? escapeHtml(member.kick_risk_note) : ""}</span>
      <span class="nfh-kr-detail-links">${monitor} <button type="button" class="nfh-cw-btn" data-kr="close" aria-label="Close">✕</button></span></div>
    <div class="nfh-kr-body"><div class="nfh-kr-block">${riskHtml(member)}<div class="nfh-kr-stats">${stats}</div>${missed}</div></div>`;
  }
  function decorateConfirm(row, member) {
    const confirm2 = row.element.querySelector('[class*="confirm___"]');
    let area = confirm2?.querySelector(".nfh-kr-kick");
    if (!confirm2) return;
    const inOc = !!confirm2.querySelector('[class*="kickError___"]') && /organi[sz]ed crime/i.test(confirm2.textContent);
    const reason = member ? kickReason(member) : null;
    let html;
    let tone = "info";
    if (inOc) {
      tone = "warning";
      html = `<span class="nfh-msg__mark" aria-hidden="true">!</span><span class="nfh-msg__text"><b>In an organized crime:</b> remove them from it, then come back.</span>
      <span class="nfh-kr-kick-end"><a class="nfh-cw-btn" href="#/tab=crimes" data-kr="to-crimes">Find their crime ›</a></span>`;
    } else if (reason) {
      html = `<span class="nfh-msg__mark" aria-hidden="true">i</span><span class="nfh-msg__text nfh-kr-reason"><b>Suggested reason:</b> ${escapeHtml(reason)}</span>
      <span class="nfh-kr-kick-end"><button type="button" class="nfh-cw-btn nfh-cw-btn--primary" data-kr="fill">Fill in</button>
      ${state2.data?.monitor_url ? `<a href="${escapeHtml(state2.data.monitor_url)}" target="_blank" rel="noopener" title="Targets are set on the faction monitor">${state2.data.has_targets ? "Targets" : "Set targets"} ↗</a>` : ""}</span>`;
    } else {
      area?.remove();
      return;
    }
    if (!area) {
      area = document.createElement("div");
      area.className = "nfh-msg nfh-kr-kick";
      area.addEventListener("click", (event) => {
        const action = event.target.closest("[data-kr]")?.dataset.kr;
        if (action === "fill") {
          event.preventDefault();
          const input = confirm2.querySelector('input[class*="reasonInput___"]');
          setInputValue(input, area.dataset.reason || "");
          input?.focus();
        } else if (action === "to-crimes") {
          writeJson(sessionStorage, RETURN_KEY, { id: row.id, name: row.name });
        }
      });
      confirm2.appendChild(area);
    }
    area.dataset.reason = reason || "";
    area.classList.toggle("nfh-msg--info", tone === "info");
    area.classList.toggle("nfh-msg--warning", tone === "warning");
    if (area.innerHTML !== html) area.innerHTML = html;
  }
  function watchKick(root2) {
    root2.addEventListener("click", (event) => {
      const button2 = event.target.closest('[class*="confirm___"] button');
      if (!event.isTrusted || !button2 || button2.disabled || button2.textContent.trim() !== "Yes") return;
      const element = button2.closest('[class*="rowWrapper___"]');
      const row = rows(root2).find((candidate) => candidate.element === element);
      if (!row?.id) return;
      const input = element.querySelector('input[class*="reasonInput___"]');
      const member = memberById(row.id);
      state2.pendingKick = { id: row.id, name: row.name, reason: input?.value.trim() || (member ? kickReason(member) : ""), at: Date.now() };
    }, true);
  }
  function checkKick(root2) {
    const pending3 = state2.pendingKick;
    if (!pending3) return;
    if (Date.now() - pending3.at > KICK_WAIT_MS) {
      state2.pendingKick = null;
      return;
    }
    if (rows(root2).some((row) => row.id === pending3.id)) return;
    state2.pendingKick = null;
    if (!allowed("faction.blacklist")) return;
    state2.offer = { id: pending3.id, name: pending3.name, reason: pending3.reason, welcome: false, busy: false, done: false, error: null };
  }
  function renderOffer(root2) {
    let panel2 = document.getElementById("nfh-kr-blacklist");
    const offer = state2.offer;
    if (!offer) {
      panel2?.remove();
      return;
    }
    if (!panel2) {
      panel2 = document.createElement("div");
      panel2.id = "nfh-kr-blacklist";
      panel2.className = "nfh-cw nfh-kr-offer";
      panel2.addEventListener("click", onOfferClick);
      panel2.addEventListener("input", (event) => {
        if (event.target.dataset.kr === "reason") offer.reason = event.target.value;
        if (event.target.dataset.kr === "welcome") offer.welcome = event.target.checked;
      });
      root2.parentElement.insertBefore(panel2, root2);
    }
    const name = escapeHtml(offer.name || `#${offer.id}`);
    if (offer.done) {
      panel2.innerHTML = `<div class="nfh-cw-bar"><span class="nfh-cw-toggle">Faction blacklist</span><span class="nfh-cw-status"></span>
      <button type="button" class="nfh-cw-btn" data-kr="dismiss" aria-label="Dismiss">✕</button></div>
      <div class="nfh-kr-body"><div class="nfh-msg nfh-msg--success"><span class="nfh-msg__mark" aria-hidden="true">✓</span><span class="nfh-msg__text nfh-cw-ok">Added ${name} to the faction blacklist.</span></div></div>`;
      return;
    }
    if (panel2.querySelector('[data-kr="reason"]') && !offer.error && !offer.refresh) return;
    offer.refresh = false;
    panel2.innerHTML = `<div class="nfh-cw-bar"><span class="nfh-cw-toggle">Faction blacklist</span><span class="nfh-cw-status">${name} was kicked</span>
      <button type="button" class="nfh-cw-btn" data-kr="dismiss" aria-label="Dismiss">✕</button></div>
    <div class="nfh-kr-body"><div class="nfh-kr-block nfh-kr-offer-body">
      <div><strong>${name} was kicked.</strong> Add them to the faction blacklist?</div>
      <label class="nfh-kr-field"><span>Reason</span><textarea class="nfh-cw-input" data-kr="reason" rows="2" maxlength="1000">${escapeHtml(offer.reason)}</textarea></label>
      <label><input type="checkbox" data-kr="welcome"${offer.welcome ? " checked" : ""}> Welcome back in ${BRAND.family} later</label>
      ${offer.error ? `<div class="nfh-cw-error">${escapeHtml(offer.error)}</div>` : ""}
      <div class="nfh-cw-actions"><button type="button" class="nfh-cw-btn nfh-cw-btn--primary" data-kr="blacklist"${offer.busy ? " disabled" : ""}>Add to blacklist</button>
      <button type="button" class="nfh-link-btn" data-kr="dismiss">No thanks</button></div>
    </div></div>`;
  }
  async function onOfferClick(event) {
    const action = event.target.closest("[data-kr]")?.dataset.kr;
    const offer = state2.offer;
    if (!offer) return;
    if (action === "dismiss") {
      state2.offer = null;
      schedule(0);
    } else if (action === "blacklist" && !offer.busy) {
      if (!offer.reason.trim()) {
        offer.error = "Give a reason.";
        schedule(0);
        return;
      }
      offer.busy = true;
      offer.error = null;
      offer.refresh = true;
      schedule(0);
      try {
        const data = { player_id: offer.id, reason: offer.reason.trim() };
        if (offer.welcome) data.is_welcome_to_rejoin = true;
        await api("/script/faction-blacklist", { method: "POST", data });
        offer.done = true;
      } catch (error) {
        offer.error = error instanceof ApiError && error.status === 403 ? "You can't add to the blacklist." : `${BRAND.site} could not be reached. Try again, or add it on the site.`;
      } finally {
        offer.busy = false;
        offer.refresh = true;
        schedule(0);
      }
    }
  }
  function redrawMembers() {
    const root2 = document.querySelector(ROOT);
    if (!root2) return;
    checkKick(root2);
    if (state2.data) for (const row of rows(root2)) decorateRow(row);
    renderOffer(root2);
  }
  function crimeOf(playerId) {
    const board = cachedBoard2()?.board;
    for (const crime of board?.crimes || []) {
      const slot = (crime.slots || []).find((candidate) => Number(candidate.player_id) === Number(playerId));
      if (slot) return { name: crime.name, status: crime.status, role: slot.role };
    }
    return null;
  }
  var findMessage = "";
  function renderReturn() {
    const target = readJson3(sessionStorage, RETURN_KEY);
    let chip = document.getElementById("nfh-kr-return");
    if (!target) {
      chip?.remove();
      return;
    }
    if (!chip) {
      chip = document.createElement("div");
      chip.id = "nfh-kr-return";
      chip.className = "nfh-msg nfh-msg--warning nfh-kr-return";
      chip.addEventListener("click", (event) => {
        const action = event.target.closest("[data-kr]")?.dataset.kr;
        if (action === "find") {
          const slot2 = findSlot(target.id);
          if (slot2) {
            findMessage = "";
            slot2.scrollIntoView({ block: "center", behavior: "smooth" });
            slot2.classList.add("nfh-kr-slot");
          } else {
            const crime2 = crimeOf(target.id);
            findMessage = crime2 && crime2.status && activeSubTab(document.querySelector(CRIMES_ROOT_SELECTOR) || document) !== crime2.status.toLowerCase() ? `Open the ${crime2.status} tab: their crime is there.` : "Not on the page yet: scroll down so Torn loads more crimes, then press Find again.";
          }
          renderReturn();
        } else if (action === "back" || action === "dismiss") {
          writeJson(sessionStorage, RETURN_KEY, null);
          findMessage = "";
          chip.remove();
        }
      });
      document.body.appendChild(chip);
      refreshBoard2().then(() => renderReturn());
    }
    const crime = crimeOf(target.id);
    const where = crime ? ` They're in <strong>${escapeHtml(crime.name)}</strong> (${escapeHtml(crime.status)}) as ${escapeHtml(crime.role)}.` : "";
    const html = `<span class="nfh-msg__mark" aria-hidden="true">!</span>
    <span class="nfh-msg__text"><span>Kicking <strong>${escapeHtml(target.name || `#${target.id}`)}</strong>: remove them from their crime first.${where}</span>
    ${findMessage ? `<span class="nfh-kr-find-note">${escapeHtml(findMessage)}</span>` : ""}</span>
    <span class="nfh-kr-kick-end"><button type="button" class="nfh-cw-btn" data-kr="find">Find them</button>
    <a class="nfh-cw-btn nfh-cw-btn--primary" href="#/tab=controls&option=members" data-kr="back">Back to Members</a>
    <button type="button" class="nfh-link-btn" data-kr="dismiss" aria-label="Dismiss">✕</button></span>`;
    if (chip.innerHTML !== html) chip.innerHTML = html;
    const slot = findSlot(target.id);
    document.querySelectorAll(".nfh-kr-slot").forEach((element) => element !== slot && element.classList.remove("nfh-kr-slot"));
    slot?.classList.add("nfh-kr-slot");
  }
  function findSlot(id) {
    const link = document.querySelector(`${CRIMES_ROOT_SELECTOR} a[href*="profiles.php?XID=${id}"]`);
    if (!link) return null;
    let element = link.parentElement;
    while (element && element.id !== "faction-crimes-root") {
      if (/(^|\s)wrapper___/.test(element.className) && element.querySelector('[class^="slotHeader___"]')) return element;
      element = element.parentElement;
    }
    return link;
  }
  function schedule(delay = 200) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (/option=members/.test(location.hash)) redrawMembers();
      if (/tab=crimes/.test(location.hash)) renderReturn();
    }, delay);
  }
  function observe(element) {
    if (observedRoot === element) return;
    observer?.disconnect();
    observedRoot = element;
    observer = new MutationObserver((records) => {
      const ours = records.every((record) => [...record.addedNodes, ...record.removedNodes].every((node) => node.nodeType !== 1 || /(^|\s)nfh-/.test(node.className || "") || node.closest?.('[class*="nfh-kr"]')));
      if (!ours) schedule();
    });
    observer.observe(element, { childList: true, subtree: true });
  }
  var kick_risk_default = { name: "Kick risk", pages: [PageType.FactionControlMembers, PageType.FactionCrimes, PageType.Faction], init() {
    if (!location.search.includes("step=your")) return;
    const onMembers = /tab=controls/.test(location.hash) && /option=members/.test(location.hash);
    const onCrimes = /tab=crimes/.test(location.hash);
    if (!onCrimes) {
      document.getElementById("nfh-kr-return")?.remove();
      document.querySelectorAll(".nfh-kr-slot").forEach((element) => element.classList.remove("nfh-kr-slot"));
      if (!onMembers) writeJson(sessionStorage, RETURN_KEY, null);
    }
    if (onMembers) writeJson(sessionStorage, RETURN_KEY, null);
    if (onCrimes) {
      if (!readJson3(sessionStorage, RETURN_KEY)) return;
      renderReturn();
      const root2 = document.querySelector("#faction-crimes-root");
      if (root2) observe(root2);
      return;
    }
    if (!onMembers) {
      observer?.disconnect();
      observedRoot = null;
      return;
    }
    let tries = 15;
    const attach = () => {
      const root2 = document.querySelector(ROOT);
      if (root2) {
        if (!root2.dataset.nfhKr) {
          root2.dataset.nfhKr = "1";
          watchKick(root2);
        }
        observe(root2.parentElement || root2);
        load2().then(() => schedule(0));
        schedule(0);
        return;
      }
      if (--tries > 0) setTimeout(attach, 400);
    };
    attach();
  } };
  var editionSettings = {};
  var SettingsManager = { ...editionSettings, getPanelPlacement: () => readString("nfhPanelPlacement") === "above" ? "above" : "under", setPanelPlacement: (placement) => setItem("nfhPanelPlacement", placement === "above" ? "above" : "under"), getPanelView: () => {
    const view2 = readString("nfhPanelView");
    return view2 === "compact" || view2 === "auto" ? view2 : "full";
  }, setPanelView: (view2) => setItem("nfhPanelView", view2 === "compact" || view2 === "auto" ? view2 : "full"), isRememberCollapsed: () => readString("nfhPanelRemember") !== "false", setRememberCollapsed: (remember2) => {
    setItem("nfhPanelRemember", String(remember2));
    if (!remember2) setItem("nfhPanelCollapsed", "[]");
  }, getCollapsedSections: () => readList("nfhPanelCollapsed"), setSectionCollapsed: (key, collapsed2) => {
    const keys = readList("nfhPanelCollapsed").filter((k) => k !== key);
    if (collapsed2) keys.push(key);
    setItem("nfhPanelCollapsed", JSON.stringify(keys));
  }, isSectionOn: (key) => !readList("nfhPanelSectionsOff").includes(key), setSectionOn: (key, on) => {
    const off = readList("nfhPanelSectionsOff").filter((k) => k !== key);
    if (!on) off.push(key);
    setItem("nfhPanelSectionsOff", JSON.stringify(off));
  }, isFamilyMarked: () => readString("nfhFamilyMark") !== "false", setFamilyMarked: (on) => setItem("nfhFamilyMark", String(on)), changed: () => {
    for (const listener of changeListeners) listener();
  } };
  var changeListeners = [];
  function onSettingsChanged(listener) {
    changeListeners.push(listener);
  }
  function readString(key) {
    try {
      return getItem(key);
    } catch (e) {
      return null;
    }
  }
  function readList(key) {
    try {
      const value = JSON.parse(getItem(key) || "[]");
      return Array.isArray(value) ? value.map(String) : [];
    } catch (e) {
      return [];
    }
  }
  var NARROW_PX = 600;
  function columns(flow) {
    let cols = flow.querySelectorAll(":scope > .nfh-flow__col");
    if (cols.length !== 2) {
      flow.replaceChildren();
      for (let i = 0; i < 2; i++) {
        const col = document.createElement("div");
        col.className = "nfh-flow__col";
        flow.appendChild(col);
      }
      cols = flow.querySelectorAll(":scope > .nfh-flow__col");
    }
    return [cols[0], cols[1]];
  }
  function balanceFlow(flow, blocks2) {
    const [left, right] = columns(flow);
    const wanted = new Set(blocks2);
    for (const col of [left, right]) {
      for (const child of [...col.children]) {
        if (!wanted.has(child)) child.remove();
      }
    }
    for (const block2 of blocks2) {
      if (!block2.parentElement || block2.parentElement !== left && block2.parentElement !== right) left.appendChild(block2);
    }
    const narrow = flow.clientWidth > 0 && flow.clientWidth < NARROW_PX;
    const focused = blocks2.find((block2) => block2.contains(document.activeElement));
    const target = [[], []];
    const height = [0, 0];
    for (const block2 of blocks2) {
      let side;
      if (narrow) side = 0;
      else if (block2 === focused) side = block2.parentElement === right ? 1 : 0;
      else side = height[1] < height[0] ? 1 : 0;
      target[side].push(block2);
      height[side] += block2.offsetHeight + 8;
    }
    for (const [index, col] of [left, right].entries()) {
      const current2 = [...col.children];
      const want = target[index];
      if (current2.length === want.length && current2.every((child, i) => child === want[i])) continue;
      for (const block2 of want) {
        if (block2 === focused && block2.parentElement === col) continue;
        col.appendChild(block2);
      }
    }
    flow.classList.toggle("nfh-flow--single", target[1].length === 0);
    flow.hidden = blocks2.length === 0;
  }
  var PANEL_ID = "nfh-profile-panel";
  var ANCHOR = ".profile-wrapper";
  var sections = /* @__PURE__ */ new Map();
  var blocks = /* @__PURE__ */ new Map();
  var panel = null;
  var panelPlayer = null;
  var mounting = null;
  var renderQueued = false;
  var viewOverride = null;
  var settingsOpener = null;
  var ICONS = { danger: '<path d="M12 5v9"></path><path d="M12 19h.01"></path>', warning: '<path d="M12 5v9"></path><path d="M12 19h.01"></path>', info: '<path d="M12 5v14"></path><path d="M5 12h14"></path>', success: '<path d="M5 12.5l4.5 4.5L19 7.5"></path>' };
  var COG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"></circle><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"></path></svg>';
  onSettingsChanged(() => {
    if (panel && panel.root.isConnected) {
      placePanel(panel.root);
    }
    scheduleRender();
  });
  function setSection(key, spec) {
    forgetOtherPlayer();
    if (spec) sections.set(key, spec);
    else sections.delete(key);
    scheduleRender();
  }
  function registerSettings(open) {
    settingsOpener = open;
  }
  function settingsHost() {
    return panel ? panel.settings : null;
  }
  function refreshPanel() {
    scheduleRender();
  }
  function forgetOtherPlayer() {
    const playerId = String(getPlayerId() || "");
    if (panelPlayer !== null && panelPlayer !== playerId) {
      sections.clear();
      blocks.clear();
      viewOverride = null;
      if (panel) panel.root.remove();
      panel = null;
    }
    panelPlayer = playerId;
  }
  function scheduleRender() {
    if (renderQueued) return;
    renderQueued = true;
    queueMicrotask(async () => {
      renderQueued = false;
      if (!IsPage(PageType.Profile)) return;
      if (!hasContent()) {
        if (panel) panel.root.remove();
        return;
      }
      if (!await ensurePanel()) return;
      render3();
    });
  }
  function hasContent() {
    for (const spec of sections.values()) {
      if (spec.message || spec.fact || spec.block) return true;
    }
    return false;
  }
  async function ensurePanel() {
    if (panel && panel.root.isConnected) return true;
    if (panel && !panel.root.isConnected) {
      const anchor = document.querySelector(ANCHOR);
      if (anchor) {
        placePanel(panel.root);
        return true;
      }
    }
    if (!mounting) {
      mounting = waitForElm(ANCHOR).then(() => {
        mounting = null;
        if (!panel) panel = buildPanel2();
        placePanel(panel.root);
      });
    }
    await mounting;
    return Boolean(panel);
  }
  function placePanel(root2) {
    const anchor = document.querySelector(ANCHOR);
    if (!anchor) return;
    if (SettingsManager.getPanelPlacement() === "above") {
      if (anchor.previousElementSibling !== root2) anchor.insertAdjacentElement("beforebegin", root2);
    } else if (anchor.nextElementSibling !== root2) {
      anchor.insertAdjacentElement("afterend", root2);
    }
  }
  function buildPanel2() {
    const root2 = document.createElement("section");
    root2.id = PANEL_ID;
    root2.className = "nfh-panel nfh-pp";
    root2.setAttribute("aria-label", BRAND.panel);
    root2.innerHTML = `
    <div class="nfh-panel__title title-black top-round">
      <span>${BRAND.panel}</span>
      <span class="nfh-panel__tools">
        <button type="button" class="nfh-icon-btn" data-pp="view" aria-pressed="false">Compact</button>
        <button type="button" class="nfh-icon-btn" data-pp="settings" aria-label="Panel settings" title="Panel settings">${COG}</button>
      </span>
    </div>
    <div class="nfh-panel__body">
      <div class="nfh-pp-settings" hidden></div>
      <div class="nfh-pp-messages"></div>
      <div class="nfh-pp-compact" hidden></div>
      <div class="nfh-facts nfh-pp-facts" hidden></div>
      <div class="nfh-flow nfh-pp-flow"></div>
    </div>`;
    const view2 = root2.querySelector('[data-pp="view"]');
    view2.addEventListener("click", () => {
      viewOverride = !root2.classList.contains("nfh-panel--compact");
      render3();
    });
    root2.querySelector('[data-pp="settings"]').addEventListener("click", () => {
      if (settingsOpener) settingsOpener();
    });
    if (typeof ResizeObserver === "function") {
      let width = 0;
      new ResizeObserver(() => {
        if (root2.clientWidth === width) return;
        width = root2.clientWidth;
        layoutBlocks();
      }).observe(root2);
    }
    return { root: root2, view: view2, settings: root2.querySelector(".nfh-pp-settings"), messages: root2.querySelector(".nfh-pp-messages"), compact: root2.querySelector(".nfh-pp-compact"), facts: root2.querySelector(".nfh-pp-facts"), flow: root2.querySelector(".nfh-pp-flow") };
  }
  function ordered() {
    return [...sections.entries()].sort((a, b) => (a[1].order ?? 50) - (b[1].order ?? 50));
  }
  function render3() {
    if (!panel) return;
    const list = ordered();
    panel.messages.replaceChildren(...list.filter(([, spec]) => spec.message).map(([key, spec]) => messageElement(key, spec.message)));
    const facts = list.filter(([, spec]) => spec.fact);
    panel.facts.hidden = facts.length === 0;
    panel.facts.replaceChildren(...facts.flatMap(([key, spec]) => factElements(key, spec.fact)));
    renderCompact(list);
    renderBlocks(list);
  }
  function messageElement(key, message) {
    const element = document.createElement("div");
    element.className = `nfh-msg nfh-msg--${message.tone} nfh-pp-msg${message.keepInCompact ? " nfh-pp-msg--keep" : ""}`;
    element.dataset.section = key;
    element.innerHTML = `<span class="nfh-msg__mark"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[message.tone] || ICONS.info}</svg></span><span class="nfh-msg__text">${message.html}</span>`;
    return element;
  }
  function factElements(key, fact) {
    const cell = document.createElement("div");
    cell.className = "nfh-fact";
    cell.dataset.section = key;
    cell.innerHTML = `<span class="nfh-fact__label"></span><span class="nfh-fact__value">${fact.html}</span>`;
    cell.querySelector(".nfh-fact__label").textContent = fact.label;
    if (!fact.action) return [cell];
    const action = document.createElement("div");
    action.className = "nfh-fact nfh-fact--action";
    action.dataset.section = key;
    action.appendChild(fact.action);
    return [cell, action];
  }
  function renderBlocks(list) {
    const wanted = list.filter(([, spec]) => spec.block);
    const keys = new Set(wanted.map(([key]) => key));
    for (const [key, block2] of blocks) {
      if (!keys.has(key)) {
        block2.element.remove();
        blocks.delete(key);
      }
    }
    for (const [key, spec] of wanted) {
      const block2 = blocks.get(key) || createBlock(key);
      block2.title.textContent = spec.block.title;
      block2.meta.textContent = spec.block.meta || "";
      if (block2.content !== spec.block.body) {
        block2.body.replaceChildren(spec.block.body);
        block2.content = spec.block.body;
      }
    }
    layoutBlocks();
  }
  function layoutBlocks() {
    if (!panel) return;
    const order = ordered().filter(([, spec]) => spec.block).map(([key]) => blocks.get(key)?.element).filter(Boolean);
    balanceFlow(panel.flow, order);
  }
  function createBlock(key) {
    const element = document.createElement("div");
    element.className = "nfh-block nfh-pp-block";
    element.dataset.section = key;
    const collapsed2 = SettingsManager.isRememberCollapsed() && SettingsManager.getCollapsedSections().includes(key);
    element.innerHTML = `
    <button type="button" class="nfh-block__head nfh-block__head--toggle" aria-expanded="${collapsed2 ? "false" : "true"}">
      <span class="nfh-pp-block-title"></span><span class="nfh-block__meta"></span>
    </button>
    <div class="nfh-pp-block-body"${collapsed2 ? " hidden" : ""}></div>`;
    const head = element.querySelector(".nfh-block__head");
    const body = element.querySelector(".nfh-pp-block-body");
    head.addEventListener("click", () => {
      const open = head.getAttribute("aria-expanded") !== "true";
      head.setAttribute("aria-expanded", String(open));
      body.hidden = !open;
      if (SettingsManager.isRememberCollapsed()) SettingsManager.setSectionCollapsed(key, !open);
      layoutBlocks();
    });
    const block2 = { element, title: element.querySelector(".nfh-pp-block-title"), meta: element.querySelector(".nfh-block__meta"), body, content: null };
    blocks.set(key, block2);
    return block2;
  }
  function isCompact(list) {
    if (viewOverride !== null) return viewOverride;
    const view2 = SettingsManager.getPanelView();
    if (view2 === "compact") return true;
    if (view2 === "auto") return !list.some(([, spec]) => spec.flagged);
    return false;
  }
  function renderCompact(list) {
    const compact = isCompact(list);
    panel.root.classList.toggle("nfh-panel--compact", compact);
    panel.view.textContent = compact ? "Expand" : "Compact";
    panel.view.setAttribute("aria-pressed", String(compact));
    panel.compact.hidden = !compact;
    if (!compact) return;
    const tags = list.flatMap(([, spec]) => spec.compact || []);
    const lines = list.map(([, spec]) => spec.compactLine).filter(Boolean);
    const kept = list.some(([, spec]) => spec.message && spec.message.keepInCompact);
    let html = "";
    if (tags.length) {
      html += `<div class="nfh-pp-tags">${tags.map((tag) => `<span class="nfh-tag${tag.tone ? ` nfh-tag--${tag.tone}` : ""}">${tag.html}</span>`).join("")}</div>`;
    } else if (!kept) {
      html += `<div class="nfh-pp-tags"><span class="nfh-tag">Nothing on record</span></div>`;
    }
    html += lines.map((line) => `<div class="nfh-pp-line">${line}</div>`).join("");
    panel.compact.innerHTML = html;
    panel.compact.hidden = html === "";
  }
  var REASON_FOR_FLAG = { unqualified: "cpr_too_low", unproductive: "unproductive", underlevel: "cpr_too_high" };
  function defaultCrimeFor(context, reasonKey, presetCrimeId = null) {
    const reason = (context.reasons || []).find((r) => r.key === reasonKey);
    if (!reason || reason.crime === "never") return null;
    const crimes = context.crimes || [];
    if (presetCrimeId !== null && presetCrimeId !== void 0) {
      return String(presetCrimeId);
    }
    if (reason.default_crime_id !== null && reason.default_crime_id !== void 0) {
      const known = crimes.some((c) => String(c.crime_id) === String(reason.default_crime_id));
      if (known) return String(reason.default_crime_id);
    }
    return null;
  }
  function crimeChoices(context, preset = null) {
    const choices = (context.crimes || []).map((c) => ({ id: String(c.crime_id), label: c.label }));
    if (preset && preset.id && !choices.some((c) => c.id === String(preset.id))) {
      choices.unshift({ id: String(preset.id), label: `On this page · ${preset.label || "crime " + preset.id}` });
    }
    return choices;
  }
  function quoteLine(context, reasonKey) {
    const reason = (context.reasons || []).find((r) => r.key === reasonKey);
    return reason && reason.quote ? reason.quote.summary : "";
  }
  function bannerText(mine) {
    const unpaid = mine && mine.unpaid || [];
    if (unpaid.length === 0) return null;
    const totals = {};
    for (const fine of unpaid) {
      totals[fine.currency] = (totals[fine.currency] || 0) + (fine.amount || 0);
    }
    const parts = Object.entries(totals).map(([currency, amount]) => currency === "cash" ? `$${amount.toLocaleString("en-US")}` : `${amount.toLocaleString("en-US")} points`);
    return `You owe ${parts.join(" and ")} in OC fines (${unpaid.length} unpaid).`;
  }
  var PANEL_MARGIN = 8;
  var PANEL_MIN_BODY = 120;
  function panelPosition(pos, { width, height }, { panelWidth, headHeight }) {
    if (!pos || !Number.isFinite(pos.left) || !Number.isFinite(pos.top)) return null;
    if (pos.left < 0 || pos.top < 0) return null;
    if (pos.left + panelWidth > width) return null;
    if (pos.top + headHeight + PANEL_MIN_BODY > height) return null;
    return { left: Math.round(pos.left), top: Math.round(pos.top) };
  }
  function clampPanel(left, top, { width, height }, { panelWidth, headHeight }) {
    const maxLeft = Math.max(0, width - panelWidth);
    const maxTop = Math.max(0, height - headHeight - PANEL_MIN_BODY);
    return { left: Math.round(Math.min(Math.max(left, 0), maxLeft)), top: Math.round(Math.min(Math.max(top, 0), maxTop)) };
  }
  function describeError(error, fallback) {
    if (error instanceof ApiError) {
      if (error.body && error.body.message) return error.body.message;
      if (error.status === 403) return "You can't give OC fines to this member.";
    }
    return fallback;
  }
  async function openFineForm(container, opts) {
    container.innerHTML = `<div class="nfh-ocf-form nfh-cw-muted">Loading…</div>`;
    let context;
    try {
      const params = new URLSearchParams({ player_id: String(opts.playerId) });
      if (opts.crime && opts.crime.id) params.set("crime_id", String(opts.crime.id));
      context = (await api(`/oc-fines/context?${params}`)).data;
    } catch (error) {
      container.innerHTML = `<div class="nfh-ocf-form nfh-ocf-error">${escapeHtml(describeError(error, `Couldn't reach ${BRAND.site}.`))}</div>`;
      return;
    }
    const state4 = { reason: opts.reason && context.reasons.some((r) => r.key === opts.reason) ? opts.reason : "", crime: null, note: "", busy: false, error: null, issued: null };
    state4.crime = state4.reason ? defaultCrimeFor(context, state4.reason, opts.crime ? opts.crime.id : null) : null;
    const render6 = () => {
      if (state4.issued) {
        const fine = state4.issued;
        container.innerHTML = `<div class="nfh-ocf-form nfh-ocf-done">
        ✅ ${fine.kind === "warning" ? "Warning" : "Fine"} #${escapeHtml(fine.id)}: ${escapeHtml(fine.reason_label)}, <strong>${escapeHtml(fine.penalty)}</strong>${fine.strike ? ` (strike ${escapeHtml(fine.strike)})` : ""}.
        <div class="nfh-ocf-actions">
          <a class="nfh-cw-btn nfh-cw-btn--primary" href="https://www.torn.com/messages.php#/p=compose&XID=${encodeURIComponent(fine.player_id)}">Write the mail</a>
          <a class="nfh-cw-btn" href="${escapeHtml(fine.url)}" target="_blank" rel="noopener">Open on ${BRAND.site}</a>
        </div>
        <div class="nfh-cw-muted">${allowed("faction.mail") ? "The mail is under &ldquo;Recent fines&rdquo; in the template bar on Torn's compose page." : "The mail to send is on the fine's own page."}</div>
      </div>`;
        return;
      }
      const reason = context.reasons.find((r) => r.key === state4.reason);
      const choices = crimeChoices(context, opts.crime);
      const crimeField = !reason || reason.crime === "never" ? reason ? `<div class="nfh-cw-muted">This reason is about not being in a crime, so it names none.</div>` : "" : `<label class="nfh-ocf-field"><span>Crime</span><select class="nfh-cw-input" data-ocf="crime">
            <option value="">None</option>
            ${choices.map((c) => `<option value="${escapeHtml(c.id)}"${c.id === state4.crime ? " selected" : ""}>${escapeHtml(c.label)}</option>`).join("")}
          </select></label>`;
      const quote = state4.reason ? quoteLine(context, state4.reason) : "";
      container.innerHTML = `<div class="nfh-ocf-form">
      <div class="nfh-cw-muted">Fining <strong>${escapeHtml(context.player.name || opts.playerId)}</strong> in ${escapeHtml(context.faction.name)}</div>
      <label class="nfh-ocf-field"><span>Reason</span><select class="nfh-cw-input" data-ocf="reason">
        <option value="">Choose a reason…</option>
        ${context.reasons.map((r) => `<option value="${escapeHtml(r.key)}"${r.key === state4.reason ? " selected" : ""} title="${escapeHtml(r.description)}">${escapeHtml(r.label)}</option>`).join("")}
      </select></label>
      ${crimeField}
      <label class="nfh-ocf-field"><span>Note${reason && reason.note_required ? " (required)" : ""}</span>
        <textarea class="nfh-cw-input" data-ocf="note" rows="2" maxlength="1000">${escapeHtml(state4.note)}</textarea></label>
      ${quote ? `<div class="nfh-ocf-quote">${escapeHtml(quote)}</div>` : ""}
      ${state4.error ? `<div class="nfh-ocf-error">${escapeHtml(state4.error)}</div>` : ""}
      <div class="nfh-ocf-actions">
        <button type="button" class="nfh-cw-btn nfh-cw-btn--primary" data-ocf-act="issue"${state4.busy || !state4.reason ? " disabled" : ""}>${state4.busy ? "Issuing…" : "Issue"}</button>
        <button type="button" class="nfh-cw-btn" data-ocf-act="close">Cancel</button>
      </div>
      ${(context.record || []).length ? recordHtml(context.record) : ""}
    </div>`;
    };
    const issue = async (force = false) => {
      state4.busy = true;
      state4.error = null;
      render6();
      try {
        const payload = { player_id: Number(opts.playerId), faction_id: context.faction.id, reason: state4.reason, via: "script", details: opts.details || {} };
        if (state4.crime) payload.crime_id = Number(state4.crime);
        if (state4.note.trim()) payload.note = state4.note.trim();
        if (force) payload.force = true;
        const result = await api("/oc-fines", { method: "POST", data: payload });
        state4.issued = result.data;
        document.dispatchEvent(new CustomEvent("nfh:oc-fine-issued"));
        LogInfo(`[oc-fines] issued fine ${result.data.id} to ${opts.playerId}`);
        if (opts.onIssued) opts.onIssued(result.data);
      } catch (error) {
        if (error instanceof ApiError && error.status === 409 && !force) {
          state4.error = `${describeError(error, "Already fined.")} Press Issue again to give another anyway.`;
          state4.forceNext = true;
        } else {
          state4.error = describeError(error, "Couldn't issue the fine. Try again.");
        }
      }
      state4.busy = false;
      render6();
    };
    container.onchange = (event) => {
      const field = event.target.getAttribute("data-ocf");
      if (field === "reason") {
        state4.reason = event.target.value;
        state4.crime = defaultCrimeFor(context, state4.reason, opts.crime ? opts.crime.id : null);
        state4.forceNext = false;
        render6();
      } else if (field === "crime") {
        state4.crime = event.target.value || null;
      }
    };
    container.oninput = (event) => {
      if (event.target.getAttribute("data-ocf") === "note") state4.note = event.target.value;
    };
    container.onclick = (event) => {
      const act2 = event.target.closest("[data-ocf-act]");
      if (!act2) return;
      if (act2.getAttribute("data-ocf-act") === "issue" && !state4.busy) {
        issue(Boolean(state4.forceNext));
      } else if (act2.getAttribute("data-ocf-act") === "close") {
        container.innerHTML = "";
        if (opts.onClose) opts.onClose();
      }
    };
    render6();
  }
  function recordHtml(record) {
    return `<details class="nfh-ocf-record"><summary>Their OC record (${record.length})</summary><ul>${record.map((fine) => `<li>${escapeHtml(new Date(fine.issued_at * 1e3).toISOString().slice(0, 10))} · ${escapeHtml(fine.reason_label)} · ${escapeHtml(fine.penalty)} · ${escapeHtml(fine.status_label)}</li>`).join("")}</ul></details>`;
  }
  var FINE_PERMISSION = "oc_fine.issue";
  var BOX_CLASS = "nfh-ocf-box";
  var BANNER_ID2 = "nfh-ocf-banner";
  var MINE_CACHE_KEY = "nfhOcFinesMine";
  var MINE_TTL_MS = 30 * 60 * 1e3;
  var BANNER_HIDDEN_KEY = "nfhOcFinesBannerHidden";
  var PROFILE_FACTION_LINK = ".basic-information .info-table a[href^='/factions.php?step=profile&ID=']";
  var PROFILE_INFO = ".basic-information .info-table li";
  var PROFILE_WAIT_MS = 15 * 1e3;
  function waitBriefly(selector, ms = PROFILE_WAIT_MS) {
    return Promise.race([waitForElm(selector), new Promise((resolve) => setTimeout(() => resolve(null), ms))]);
  }
  async function profileFaction() {
    if (!await waitBriefly(PROFILE_INFO)) return null;
    const link = await waitBriefly(PROFILE_FACTION_LINK, 2e3);
    return link ? getFactionId() : null;
  }
  async function ownFaction() {
    if (!(ocConfigStore.data && ocConfigStore.data.faction_id)) await ocConfigStore.refresh();
    return ocConfigStore.data && ocConfigStore.data.faction_id || null;
  }
  async function canFineProfile() {
    const permissions = await getOwnPermissions();
    if (!permissions.includes(FINE_PERMISSION)) return false;
    const [theirs, own] = await Promise.all([profileFaction(), ownFaction()]);
    return Boolean(theirs && own) && String(own) === String(theirs);
  }
  var profileBox = null;
  onSettingsChanged(() => {
    if (IsPage(PageType.Profile)) insertProfileBox();
  });
  async function insertProfileBox() {
    if (!IsPage(PageType.Profile) || !getApiToken()) return;
    const playerId = getPlayerId();
    if (!playerId || String(playerId) === String(getUserscriptUsersPlayerId())) return;
    if (!SettingsManager.isSectionOn("ocFines")) {
      setSection("ocFines", null);
      return;
    }
    if (!profileBox || profileBox.playerId !== playerId) {
      if (!await canFineProfile() || playerId !== getPlayerId()) return;
      profileBox = { playerId, body: buildProfileBox(playerId) };
    }
    setSection("ocFines", { order: 70, block: { title: "OC fines", meta: "your faction", body: profileBox.body } });
  }
  function buildProfileBox(playerId) {
    const box = document.createElement("div");
    box.className = BOX_CLASS;
    box.innerHTML = `<div class="nfh-block__actions"><button type="button" class="torn-btn nfh-ocf-open">Give OC fine</button></div><div class="nfh-ocf-slot"></div>`;
    const openButton = box.querySelector(".nfh-ocf-open");
    const slot = box.querySelector(".nfh-ocf-slot");
    openButton.addEventListener("click", () => {
      openButton.parentElement.hidden = true;
      openFineForm(slot, { playerId, onClose: () => {
        openButton.parentElement.hidden = false;
      } });
    });
    return box;
  }
  async function loadMine() {
    try {
      const cached = JSON.parse(__editionStorage.getItem(MINE_CACHE_KEY) || "null");
      if (cached && Date.now() - cached.at < MINE_TTL_MS) return cached.data;
    } catch (e) {
    }
    try {
      const data = await api("/oc-fines/mine");
      __editionStorage.setItem(MINE_CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
      return data;
    } catch (error) {
      return null;
    }
  }
  async function showBanner() {
    if (!getApiToken() || document.getElementById(BANNER_ID2)) return;
    if (sessionStorage.getItem(BANNER_HIDDEN_KEY)) return;
    if (!IsPage(PageType.Faction) || !window.location.search.includes("step=your")) return;
    const mine = await loadMine();
    const text = bannerText(mine);
    if (!text || document.getElementById(BANNER_ID2)) return;
    const banner = document.createElement("div");
    banner.id = BANNER_ID2;
    banner.className = "nfh-msg nfh-msg--warning nfh-ocf-banner";
    banner.setAttribute("role", "status");
    banner.innerHTML = `<span class="nfh-msg__mark" aria-hidden="true">!</span>
    <span class="nfh-msg__text"><b>${escapeHtml(text)}</b>${mine.deposit_instructions ? `<span class="nfh-ocf-banner__how">${escapeHtml(mine.deposit_instructions)}</span>` : ""}</span>
    <span class="nfh-ocf-banner__end"><a href="${escapeHtml(mine.links && mine.links.mine || `${BRAND.url}/my-oc-fines`)}" target="_blank" rel="noopener">My OC fines ↗</a>
    <button type="button" aria-label="Hide until next session">✕</button></span>`;
    banner.querySelector("button").addEventListener("click", () => {
      sessionStorage.setItem(BANNER_HIDDEN_KEY, "1");
      banner.remove();
    });
    const anchor = document.querySelector(".content-wrapper") || document.querySelector("#mainContainer");
    if (anchor) anchor.insertAdjacentElement("afterbegin", banner);
  }
  function init3() {
    insertProfileBox();
    showBanner();
  }
  var oc_fines_default = { name: "oc-fines", pages: [PageType.Profile, PageType.Faction], init: init3 };
  var MODAL_ID = "nfh-ocf-modal";
  function openFineModal(opts) {
    document.getElementById(MODAL_ID)?.remove();
    const modal = document.createElement("div");
    modal.id = MODAL_ID;
    modal.className = "nfh-ocf-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-label", "Give OC fine");
    modal.innerHTML = `<div class="nfh-ocf-modal__head" title="Drag to move · double-click to put back"><strong>Give OC fine</strong><button type="button" aria-label="Close">✕</button></div><div class="nfh-ocf-modal__body"></div>`;
    const head = modal.querySelector(".nfh-ocf-modal__head");
    const close = () => {
      window.removeEventListener("resize", onResize);
      modal.remove();
    };
    head.querySelector("button").addEventListener("click", close);
    document.body.appendChild(modal);
    const sizes = () => ({ panelWidth: modal.offsetWidth, headHeight: head.offsetHeight });
    const viewport = () => ({ width: window.innerWidth, height: window.innerHeight });
    const place2 = (pos) => {
      if (pos) {
        modal.classList.add("nfh-ocf-modal--placed");
        modal.style.left = `${pos.left}px`;
        modal.style.top = `${pos.top}px`;
        modal.style.maxHeight = `${window.innerHeight - pos.top - PANEL_MARGIN}px`;
      } else {
        modal.classList.remove("nfh-ocf-modal--placed");
        modal.style.left = modal.style.top = modal.style.maxHeight = "";
      }
    };
    place2(panelPosition(loadPanelPosition(), viewport(), sizes()));
    function onResize() {
      if (!modal.classList.contains("nfh-ocf-modal--placed")) return;
      const pos = { left: parseFloat(modal.style.left), top: parseFloat(modal.style.top) };
      if (!panelPosition(pos, viewport(), sizes())) place2(null);
    }
    window.addEventListener("resize", onResize);
    head.addEventListener("dblclick", (event) => {
      if (event.target.closest("button")) return;
      place2(null);
      savePanelPosition(null);
    });
    head.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || event.target.closest("button")) return;
      const rect = modal.getBoundingClientRect();
      const offsetX = event.clientX - rect.left;
      const offsetY = event.clientY - rect.top;
      let moved = null;
      head.setPointerCapture(event.pointerId);
      const onMove = (e) => {
        moved = clampPanel(e.clientX - offsetX, e.clientY - offsetY, viewport(), sizes());
        place2(moved);
      };
      const onUp = () => {
        head.removeEventListener("pointermove", onMove);
        head.removeEventListener("pointerup", onUp);
        head.removeEventListener("pointercancel", onUp);
        if (moved) savePanelPosition(moved);
      };
      head.addEventListener("pointermove", onMove);
      head.addEventListener("pointerup", onUp);
      head.addEventListener("pointercancel", onUp);
      event.preventDefault();
    });
    openFineForm(modal.querySelector(".nfh-ocf-modal__body"), { ...opts, onClose: close });
  }
  var PANEL_KEY = "nfhOcFinePanel";
  function loadPanelPosition() {
    try {
      return JSON.parse(getItem(PANEL_KEY) || "null");
    } catch {
      return null;
    }
  }
  function savePanelPosition(pos) {
    setItem(PANEL_KEY, pos ? JSON.stringify(pos) : null);
  }
  var REQUEST = "nfh:torn-action";
  var RESPONSE = "nfh:torn-action-done";
  var TIMEOUT_MS = 15e3;
  var installed = false;
  var nextId = 1;
  function pageBridge(requestEvent, responseEvent) {
    if (window.__nfhTornAction) return;
    window.__nfhTornAction = true;
    document.documentElement.setAttribute("data-nfh-torn-action", "1");
    document.addEventListener(requestEvent, (event) => {
      let request3;
      try {
        request3 = JSON.parse(event.detail);
      } catch (error) {
        return;
      }
      const answer = (payload) => document.dispatchEvent(new CustomEvent(responseEvent, { detail: JSON.stringify({ id: request3.id, ...payload }) }));
      fetch(request3.url, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8", "X-Requested-With": "XMLHttpRequest" }, body: request3.body }).then((response) => response.text().then((text) => answer({ ok: response.ok, status: response.status, text }))).catch((error) => answer({ ok: false, status: 0, text: String(error && error.message || error) }));
    });
  }
  function install() {
    if (installed) return;
    installed = true;
    runInPage(`(${pageBridge.toString()})(${JSON.stringify(REQUEST)}, ${JSON.stringify(RESPONSE)});`);
  }
  function postTornAction(page, fields) {
    const rfcv = getCookie("rfc_v");
    if (!rfcv) return Promise.reject(new Error("Torn's page token was not found. Reload the page and try again."));
    install();
    if (!document.documentElement.hasAttribute("data-nfh-torn-action")) {
      return Promise.reject(new Error("Torn's page blocked the script that sends it. Use the Loan box on the row instead."));
    }
    const id = nextId++;
    const url2 = `/${page}?rfcv=${encodeURIComponent(rfcv)}`;
    const body = new URLSearchParams(fields).toString();
    return new Promise((resolve, reject) => {
      const timer2 = setTimeout(() => {
        document.removeEventListener(RESPONSE, listener);
        reject(new Error("Torn did not answer in time (or the page blocked the request). Check the armoury before trying again."));
      }, TIMEOUT_MS);
      function listener(event) {
        let answer;
        try {
          answer = JSON.parse(event.detail);
        } catch (error) {
          return;
        }
        if (answer.id !== id) return;
        clearTimeout(timer2);
        document.removeEventListener(RESPONSE, listener);
        resolve(answer);
      }
      document.addEventListener(RESPONSE, listener);
      document.dispatchEvent(new CustomEvent(REQUEST, { detail: JSON.stringify({ id, url: url2, body }) }));
    });
  }
  var tabSelector = (tab) => `[id="tab=armoury&sub=${tab}"]`;
  function readArmoury(tabs) {
    const live = {};
    for (const tab of tabs) {
      const container = document.querySelector(tabSelector(tab));
      if (!container) continue;
      const rows2 = [...container.querySelectorAll("li .img-wrap[data-itemid]")].map((wrap) => readRow(wrap.closest("li"), wrap));
      const empty = !rows2.length && /no items in this category/i.test(container.textContent);
      if (rows2.length || empty) live[tab] = rows2;
    }
    return live;
  }
  function readRow(li, wrap) {
    const link = li.querySelector('.loaned a[href*="profiles.php?XID="]');
    const holder = link ? Number(new URL(link.getAttribute("href"), location.origin).searchParams.get("XID")) : null;
    const name = (li.querySelector(".name")?.childNodes[0]?.textContent || li.querySelector(".name")?.textContent || "").replace(/\s+x?\s*$/, "").trim();
    return { li, itemId: Number(wrap.dataset.itemid), armoryId: wrap.dataset.armoryid, name, type: (li.querySelector(".type")?.textContent || "").trim(), loanedTo: holder || null, loanedName: link ? link.textContent.trim() : null, canLoan: !!li.querySelector('.item-action a.loan.active, .item-action [data-role="loan"].active'), hasBonus: !!li.querySelector(".bonuses, .item-bonuses, [class*='bonus-attachment']") };
  }
  function openActionBox(tab) {
    const container = document.querySelector(tabSelector(tab));
    if (!container) return null;
    const li = container.querySelector("li.item-loan-act, li.item-give-act");
    if (!li) return null;
    const kind = li.classList.contains("item-loan-act") ? "loan" : "give";
    const box = li.querySelector(`.${kind}-cont.action-cont`);
    const input = box?.querySelector('input[name="user"]');
    if (!box || !input) return null;
    return { li, kind, box, input, itemId: Number(box.dataset.itemid || li.querySelector(".img-wrap")?.dataset.itemid) };
  }
  var KEY = "nfhOcItemShow";
  var ITEM_SHOW_KEYS = ["missing_panel", "missing_tags", "retrieve_panel", "retrieve_tags"];
  function saved() {
    try {
      const value = JSON.parse(getItem(KEY) || "null");
      return value && typeof value === "object" && value.choices ? value : null;
    } catch (error) {
      return null;
    }
  }
  function ownItemChoices(factionId) {
    const pref = saved();
    return pref && pref.factionId === factionId ? pref.choices : {};
  }
  function itemShow(staff, factionId) {
    const defaults = staff && staff.show || {};
    const kinds = staff && staff.kinds || {};
    const own = ownItemChoices(factionId);
    const result = {};
    for (const key of ITEM_SHOW_KEYS) {
      const kind = key.split("_")[0];
      if (kinds[kind] === false) {
        result[key] = false;
        continue;
      }
      result[key] = typeof own[key] === "boolean" ? own[key] : defaults[key] !== false;
    }
    return result;
  }
  function setItemChoice(factionId, key, value) {
    const choices = { ...ownItemChoices(factionId), [key]: !!value };
    setItem(KEY, JSON.stringify({ factionId, choices }));
  }
  function resetItemChoices() {
    setItem(KEY, "null");
  }
  var TAB_LABELS = { weapons: "Weapons", armour: "Armour", temporary: "Temporary", medical: "Medical", drugs: "Drugs", boosters: "Boosters", consumables: "Consumables", utilities: "Utilities" };
  var tabLabel = (tab) => TAB_LABELS[tab] || "Utilities";
  var armouryHash = (tab) => `#/tab=armoury&start=0&sub=${tab}`;
  function tabInHash(hash) {
    const match = String(hash || "").match(/tab=armoury.*?sub=(\w+)/);
    return match ? match[1] : null;
  }
  function currentLoans(siteLoans, live) {
    const liveTabs = new Set(Object.keys(live || {}));
    const loans = (siteLoans || []).filter((loan2) => !liveTabs.has(loan2.tab));
    for (const [tab, rows2] of Object.entries(live || {})) {
      for (const row of rows2) {
        if (!row.loanedTo) continue;
        loans.push({ item_id: row.itemId, item_name: row.name, tab, player_id: row.loanedTo, player_name: row.loanedName || "", live: true });
      }
    }
    return loans;
  }
  function unusedLoans(loans, needs, ocItemIds) {
    const oc = new Set((ocItemIds || []).map(Number));
    const seen = /* @__PURE__ */ new Set();
    const out = [];
    for (const loan2 of loans || []) {
      const itemId = Number(loan2.item_id);
      if (!oc.has(itemId)) continue;
      const needed = needs && needs[loan2.player_id] || null;
      if (needed && needed.map(Number).includes(itemId)) continue;
      const key = `${loan2.player_id}:${itemId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ ...loan2, reason: needed ? "their crime doesn't need it" : "not in a crime" });
    }
    return out.sort((a, b) => String(a.player_name).localeCompare(String(b.player_name)) || String(a.item_name).localeCompare(String(b.item_name)));
  }
  function stillMissing(missing, loanedNow) {
    return (missing || []).filter((entry) => !loanedNow.has(`${entry.player_id}:${entry.item_id}`));
  }
  function needersByItem(missing) {
    const byItem = /* @__PURE__ */ new Map();
    for (const entry of missing || []) {
      if (!byItem.has(entry.item_id)) byItem.set(entry.item_id, []);
      byItem.get(entry.item_id).push(entry);
    }
    return byItem;
  }
  function availableCopy(rows2, itemId) {
    const free = (rows2 || []).filter((row) => row.itemId === Number(itemId) && !row.loanedTo && row.canLoan);
    return free.find((row) => !row.hasBonus) || free[0] || null;
  }
  function readLoanAnswer(text) {
    const raw = String(text || "");
    try {
      const json = JSON.parse(raw);
      if (json && typeof json === "object") {
        const message2 = stripTags(json.message || json.msg || json.text || "");
        const ok = json.success === true || json.success === "true" || json.success === void 0 && /success/i.test(raw) && !json.error;
        return { ok, message: message2 || (json.error ? stripTags(String(json.error)) : "") };
      }
    } catch (error) {
    }
    const message = stripTags(raw).slice(0, 200);
    return { ok: /success|you loaned|loaned .* to/i.test(raw) && !/error|not allowed|cannot|can't/i.test(raw), message };
  }
  function stripTags(html) {
    return String(html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }
  var PANEL_ID2 = "nfh-oc-items";
  var WANTED_TAB_KEY = "nfhOcItemsTab";
  var FILL_CLASS = "nfh-oci-fill";
  var BADGE_CLASS = "nfh-oci-badge";
  var COLLAPSED_KEY = "nfhOcItemsCollapsed";
  var FRESH_MS = 60 * 1e3;
  var PLACES = { crimes: { container: "#faction-crimes-root", insert: (container) => container.parentElement.insertBefore(panelElement(), container) }, armoury: { container: "#faction-armoury-tabs", insert: (container) => container.parentElement.insertBefore(panelElement(), container) } };
  var state3 = { data: null, fetchedAt: 0, loading: null, error: null, message: null, busy: /* @__PURE__ */ new Set(), loanedNow: /* @__PURE__ */ new Set() };
  var observer2 = null;
  var observed = null;
  var redrawTimer = null;
  function place() {
    if (!location.search.includes("step=your")) return null;
    if (/tab=crimes/.test(location.hash)) return "crimes";
    if (/tab=armoury/.test(location.hash)) return "armoury";
    return null;
  }
  function collapsed() {
    try {
      return __editionStorage.getItem(COLLAPSED_KEY) === "1";
    } catch (error) {
      return false;
    }
  }
  function panelElement() {
    const panel2 = document.createElement("div");
    panel2.id = PANEL_ID2;
    panel2.className = "nfh-cw nfh-oci";
    panel2.addEventListener("click", onPanelClick);
    return panel2;
  }
  async function load3() {
    if (state3.loading) return state3.loading;
    if (state3.data && Date.now() - state3.fetchedAt < FRESH_MS) return state3.data;
    state3.loading = api("/oc/items").then((answer) => {
      state3.data = answer.data || answer;
      state3.fetchedAt = Date.now();
      state3.error = null;
      settingsListeners.forEach((listener) => listener());
      return state3.data;
    }).catch((error) => {
      state3.error = error instanceof ApiError && error.status === 403 ? null : `${BRAND.site} could not be reached for OC items.`;
      LogInfo("[oc-items]", error);
      return null;
    }).finally(() => {
      state3.loading = null;
      redraw();
    });
    return state3.loading;
  }
  function view() {
    const data = state3.data;
    if (!data || !data.enabled) return null;
    const where = place();
    const tab = where === "armoury" ? openArmouryTab() : null;
    const staff = data.staff;
    const live = where === "armoury" ? readArmoury(Object.keys(TAB_LABELS)) : {};
    const missing = staff ? stillMissing(staff.missing, state3.loanedNow) : [];
    const mine = (data.mine || []).filter((entry) => !state3.loanedNow.has(`${entry.player_id}:${entry.item_id}`));
    const unused = staff && where === "armoury" ? unusedLoans(currentLoans(staff.loans, live), staff.needs, staff.oc_item_ids) : [];
    return { where, tab, staff, live, missing, mine, unused, show: shown(staff) };
  }
  function shown(staff) {
    const show = itemShow(staff, state3.data?.faction_id);
    return { missingPanel: show.missing_panel, missingTags: show.missing_tags, retrievePanel: show.retrieve_panel, retrieveTags: show.retrieve_tags };
  }
  var settingsListeners = /* @__PURE__ */ new Set();
  function itemSettings() {
    const data = state3.data;
    if (!data || !data.enabled || !data.staff) return null;
    const own = ownItemChoices(data.faction_id);
    return { factionId: data.faction_id, show: itemShow(data.staff, data.faction_id), defaults: itemShow({ show: data.staff.show, kinds: data.staff.kinds }, null), kinds: { missing: data.staff.kinds?.missing !== false, retrieve: data.staff.kinds?.retrieve !== false }, changed: Object.keys(own).length > 0 };
  }
  function onItemSettingsChange(listener) {
    settingsListeners.add(listener);
    return () => settingsListeners.delete(listener);
  }
  function itemSettingsChanged() {
    redraw();
  }
  function tabLink(tab, label = `${tabLabel(tab)} ›`, className = "nfh-cw-btn") {
    return `<a class="${className}" href="${escapeHtml(armouryHash(tab))}" data-act="go-tab" data-tab="${escapeHtml(tab)}">${escapeHtml(label)}</a>`;
  }
  function openArmouryTab() {
    const active = document.querySelector('#faction-armoury-tabs li.ui-tabs-active[aria-controls^="tab=armoury&sub="]');
    return active ? active.getAttribute("aria-controls").split("sub=")[1] : tabInHash(location.hash);
  }
  var tornTabAnchor = (tab) => document.querySelector(`#faction-armoury-tabs a.ui-tabs-anchor[href="#tab=armoury&sub=${tab}"]`);
  function wantedTab() {
    try {
      return sessionStorage.getItem(WANTED_TAB_KEY);
    } catch (error) {
      return null;
    }
  }
  function setWantedTab(tab) {
    try {
      if (tab) sessionStorage.setItem(WANTED_TAB_KEY, tab);
      else sessionStorage.removeItem(WANTED_TAB_KEY);
    } catch (error) {
    }
  }
  function wantedTabHint(v) {
    const tab = wantedTab();
    document.querySelectorAll(".nfh-oci-tab-hint").forEach((element) => {
      if (element !== tornTabAnchor(tab)) element.classList.remove("nfh-oci-tab-hint");
    });
    if (!tab || v?.where !== "armoury") return "";
    if (v.tab === tab) {
      setWantedTab(null);
      tornTabAnchor(tab)?.classList.remove("nfh-oci-tab-hint");
      return "";
    }
    const anchor = tornTabAnchor(tab);
    if (!anchor) return "";
    anchor.classList.add("nfh-oci-tab-hint");
    return `<div class="nfh-msg nfh-msg--info nfh-oci-message nfh-oci-message--ok"><span class="nfh-msg__mark" aria-hidden="true">i</span><span class="nfh-msg__text">The ${escapeHtml(tabLabel(tab))} tab is highlighted below. ${tabLink(tab, `Open ${tabLabel(tab)}`)}</span></div>`;
  }
  function renderMine(mine, where) {
    return mine.map((entry) => {
      const how = entry.reusable ? "It isn't used up, so it can be loaned." : "The crime uses it up.";
      const go = where === "armoury" && entry.tab ? "" : ` ${tabLink(entry.tab, `${tabLabel(entry.tab)} armoury ›`, "")}`;
      return `<div class="nfh-msg nfh-msg--warning nfh-oci-mine"><span class="nfh-msg__mark" aria-hidden="true">!</span><span class="nfh-msg__text"><strong>Your slot needs ${escapeHtml(entry.item_name || `item ${entry.item_id}`)}, which you don't have</strong>
        <span>${escapeHtml(entry.position)} in ${escapeHtml(entry.crime)}. ${how}</span>${go}</span></div>`;
    }).join("");
  }
  function missingAction(entry, v) {
    const tab = entry.tab;
    if (v.where !== "armoury" || v.tab !== tab) {
      return `${tabLink(tab)}`;
    }
    if (!entry.reusable) return `<span class="nfh-cw-muted">Used up by the crime: give one (row marked Need)</span>`;
    const copy = availableCopy(v.live[tab], entry.item_id);
    if (!copy) return `<span class="nfh-cw-muted">None free in the armoury</span>`;
    const key = `${entry.player_id}:${entry.item_id}`;
    const name = entry.player_name || `#${entry.player_id}`;
    return `<button type="button" class="nfh-cw-btn nfh-cw-btn--primary" data-act="loan" data-key="${escapeHtml(key)}"${state3.busy.has(key) ? " disabled" : ""}
    title="Sends Torn one loan request now, as if you used the Loan box">${state3.busy.has(key) ? "Loaning…" : `Loan to ${escapeHtml(name)}`}</button>`;
  }
  function block(title, count, rows2) {
    return `<div class="nfh-cw-section nfh-oci-section"><div class="nfh-cw-heading nfh-oci-heading">${title}${count ? ` <span class="nfh-cw-muted">${count}</span>` : ""}</div>${rows2.join("")}</div>`;
  }
  function renderMissing(v) {
    const parts = [];
    if (!v.missing.length) parts.push(`<div class="nfh-oci-row nfh-cw-muted">Everyone in a crime has their item.</div>`);
    for (const entry of v.missing) {
      parts.push(`<div class="nfh-oci-row">
      <span class="nfh-oci-who"><a href="/profiles.php?XID=${entry.player_id}">${escapeHtml(entry.player_name || `#${entry.player_id}`)}</a></span>
      <span class="nfh-oci-what"><strong>${escapeHtml(entry.item_name || `Item ${entry.item_id}`)}</strong>
        <span class="nfh-cw-muted">${escapeHtml(entry.position)} · ${escapeHtml(entry.crime)}</span></span>
      <span class="nfh-cw-actions">${missingAction(entry, v)}</span></div>`);
    }
    return [block("Missing items", v.missing.length, parts)];
  }
  function renderStaff(v) {
    const parts = [];
    if (v.show.missingPanel) parts.push(...renderMissing(v));
    if (v.where === "armoury" && v.show.retrievePanel) {
      const rows2 = [];
      if (!v.unused.length) rows2.push(`<div class="nfh-oci-row nfh-cw-muted">No OC items are out with members who don't need them.</div>`);
      for (const loan2 of v.unused) {
        const action = v.tab === loan2.tab ? `<span class="nfh-cw-muted">${v.show.retrieveTags ? "Retrieve it on the marked row" : "Retrieve it on this tab"}</span>` : `${tabLink(loan2.tab)}`;
        rows2.push(`<div class="nfh-oci-row">
        <span class="nfh-oci-who"><a href="/profiles.php?XID=${loan2.player_id}">${escapeHtml(loan2.player_name || `#${loan2.player_id}`)}</a></span>
        <span class="nfh-oci-what"><strong>${escapeHtml(loan2.item_name)}</strong> <span class="nfh-cw-muted">${escapeHtml(loan2.reason)}</span></span>
        <span class="nfh-cw-actions">${action}</span></div>`);
      }
      const staff = v.staff;
      const when = staff.loans_at ? new Date(staff.loans_at * 1e3).toISOString().slice(11, 16) : null;
      rows2.push(`<div class="nfh-cw-muted nfh-oci-foot">${staff.loans_error ? escapeHtml(staff.loans_error) + " Open each armoury tab to check it here." : `Loans from Torn's armoury list${when ? ` at ${when} TCT` : ""} (Torn updates it up to hourly). Tabs you open here are read live.`}</div>`);
      parts.push(block("Loaned, not needed", v.unused.length, rows2));
    }
    return parts.join("");
  }
  function render4(v) {
    const panel2 = document.getElementById(PANEL_ID2);
    if (!panel2) return;
    const staffPanel = v?.staff && (v.show.missingPanel || v.where === "armoury" && v.show.retrievePanel);
    const show = v && (v.mine.length || staffPanel);
    panel2.hidden = !show && !state3.error;
    if (!show) {
      panel2.innerHTML = state3.error ? `<div class="nfh-cw-bar"><span class="nfh-cw-error">${escapeHtml(state3.error)}</span></div>` : "";
      return;
    }
    const counts = [];
    if (v.mine.length) counts.push("your slot needs an item");
    const missingShown = v.staff && v.show.missingPanel;
    const retrieveShown = v.staff && v.where === "armoury" && v.show.retrievePanel;
    if (missingShown) counts.push(`${v.missing.length} missing`);
    if (retrieveShown) counts.push(`${v.unused.length} to retrieve`);
    const attention = v.mine.length || missingShown && v.missing.length || retrieveShown && v.unused.length;
    panel2.classList.toggle("nfh-cw--attn", !!attention);
    const isCollapsed = collapsed();
    const tone = state3.message && state3.message.tone === "ok" ? "success" : "danger";
    const message = state3.message ? `<div class="nfh-msg nfh-msg--${tone} nfh-oci-message nfh-oci-message--${state3.message.tone}" role="status"><span class="nfh-msg__mark" aria-hidden="true">${tone === "success" ? "✓" : "!"}</span><span class="nfh-msg__text">${escapeHtml(state3.message.text)}</span></div>` : "";
    const hint = wantedTabHint(v);
    const html = `<div class="nfh-cw-bar">
      <button type="button" class="nfh-cw-toggle" data-act="toggle" aria-expanded="${!isCollapsed}"><span class="nfh-cw-caret">${isCollapsed ? "▸" : "▾"}</span> OC items</button>
      <span class="nfh-cw-status">${escapeHtml(counts.join(" · "))}</span>
    </div>${isCollapsed ? "" : `<div class="nfh-oci-body">${hint}${message}${renderMine(v.mine, v.where)}${staffPanel ? renderStaff(v) : ""}</div>`}`;
    if (panel2.innerHTML !== html) panel2.innerHTML = html;
  }
  function decorate(v) {
    if (!v || !v.staff || v.where !== "armoury" || !v.tab) return;
    const rows2 = v.live[v.tab] || [];
    const needers = needersByItem(v.missing.filter((entry) => entry.tab === v.tab));
    const retrieve = new Map(v.unused.filter((loan2) => loan2.tab === v.tab).map((loan2) => [`${loan2.player_id}:${loan2.item_id}`, loan2]));
    for (const row of rows2) {
      let badge = null;
      if (!row.loanedTo && v.show.missingTags && needers.has(row.itemId)) {
        const who = needers.get(row.itemId);
        badge = { kind: "need", text: `Need ×${who.length}`, title: `Needed by ${who.map((entry) => `${entry.player_name || entry.player_id} (${entry.position}, ${entry.crime})`).join(", ")}` };
      } else if (row.loanedTo && v.show.retrieveTags && retrieve.has(`${row.loanedTo}:${row.itemId}`)) {
        const loan2 = retrieve.get(`${row.loanedTo}:${row.itemId}`);
        badge = { kind: "retrieve", text: "Retrieve", title: `${loan2.player_name || loan2.player_id}: ${loan2.reason}` };
      }
      setBadge(row.li, badge);
    }
    const box = openActionBox(v.tab);
    document.querySelectorAll(`.${FILL_CLASS}`).forEach((fill) => {
      if (!box || !box.box.contains(fill)) fill.remove();
    });
    if (box && needers.has(box.itemId)) {
      const who = needers.get(box.itemId);
      const html = `<span class="nfh-cw-muted">Fill in:</span> ${who.map((entry) => `<button type="button" class="nfh-cw-chip" data-fill="${escapeHtml(`${entry.player_name} [${entry.player_id}]`)}">${escapeHtml(entry.player_name || entry.player_id)}</button>`).join(" ")}`;
      let fill = box.box.querySelector(`.${FILL_CLASS}`);
      if (!fill) {
        fill = document.createElement("div");
        fill.className = `nfh-cw ${FILL_CLASS}`;
        fill.addEventListener("click", (event) => {
          const chip = event.target.closest("[data-fill]");
          if (!chip) return;
          event.preventDefault();
          setInputValue(box.input, chip.dataset.fill);
          box.input.focus();
        });
        box.box.appendChild(fill);
      }
      if (fill.innerHTML !== html) fill.innerHTML = html;
    }
  }
  function setBadge(li, badge) {
    const name = li.querySelector(".name") || li;
    const existing = name.querySelector(`.${BADGE_CLASS}`);
    li.classList.toggle("nfh-oci-row--need", badge?.kind === "need");
    li.classList.toggle("nfh-oci-row--retrieve", badge?.kind === "retrieve");
    if (!badge) {
      existing?.remove();
      return;
    }
    if (existing && existing.textContent === badge.text && existing.title === badge.title) return;
    const element = existing || document.createElement("span");
    element.className = `${BADGE_CLASS} ${BADGE_CLASS}--${badge.kind}`;
    element.textContent = badge.text;
    element.title = badge.title;
    if (!existing) name.prepend(element);
  }
  function redraw() {
    const v = view();
    render4(v);
    decorate(v);
  }
  function scheduleRedraw() {
    clearTimeout(redrawTimer);
    redrawTimer = setTimeout(redraw, 250);
  }
  var ourNode = (node) => node.nodeType !== 1 || node.id === PANEL_ID2 || node.classList.contains(BADGE_CLASS) || node.classList.contains(FILL_CLASS) || !!node.closest?.(`#${PANEL_ID2}`);
  function isOurs(record) {
    if (record.type === "attributes") {
      const before = new Set(String(record.oldValue || "").split(/\s+/).filter((name) => name && !name.startsWith("nfh-")));
      const after = new Set([...record.target.classList].filter((name) => !name.startsWith("nfh-")));
      return before.size === after.size && [...before].every((name) => after.has(name));
    }
    if (ourNode(record.target)) return true;
    return [...record.addedNodes, ...record.removedNodes].every(ourNode);
  }
  function watch(container) {
    if (observed === container) return;
    observer2?.disconnect();
    observed = container;
    observer2 = new MutationObserver((records) => {
      if (!records.every(isOurs)) scheduleRedraw();
    });
    observer2.observe(container, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true });
  }
  async function loan(key) {
    const v = view();
    const entry = v?.missing.find((candidate) => `${candidate.player_id}:${candidate.item_id}` === key);
    if (!entry || state3.busy.has(key)) return;
    const copy = availableCopy(v.live[entry.tab], entry.item_id);
    if (!copy) return;
    state3.busy.add(key);
    state3.message = null;
    redraw();
    try {
      const answer = await postTornAction("factions.php", { ajax: "true", step: "armouryActionItem", role: "loan", item: copy.armoryId, itemID: String(entry.item_id), type: copy.type, user: `${entry.player_name} [${entry.player_id}]`, quantity: "1" });
      const result = readLoanAnswer(answer.text);
      if (answer.ok && result.ok) {
        state3.loanedNow.add(key);
        state3.message = { tone: "ok", text: result.message || `Loaned ${entry.item_name} to ${entry.player_name}. The armoury list updates when Torn redraws it.` };
      } else {
        state3.message = { tone: "error", text: `Torn did not loan it${result.message ? `: ${result.message}` : ` (status ${answer.status})`}. Use the Loan box on the row instead.` };
      }
    } catch (error) {
      state3.message = { tone: "error", text: error.message };
    } finally {
      state3.busy.delete(key);
      redraw();
    }
  }
  function onPanelClick(event) {
    const target = event.target.closest("[data-act]");
    if (!target || target.disabled) return;
    if (target.dataset.act === "toggle") {
      try {
        __editionStorage.setItem(COLLAPSED_KEY, collapsed() ? "0" : "1");
      } catch (error) {
      }
      redraw();
    } else if (target.dataset.act === "loan") {
      loan(target.dataset.key);
    } else if (target.dataset.act === "go-tab") {
      const tab = target.dataset.tab;
      const anchor = tornTabAnchor(tab);
      if (anchor) {
        event.preventDefault();
        setWantedTab(null);
        anchor.click();
      } else {
        setWantedTab(tab);
      }
    }
  }
  var oc_items_default = { name: "OC items", pages: [PageType.FactionCrimes, PageType.FactionArmoury], init() {
    const where = place();
    if (!where) {
      document.getElementById(PANEL_ID2)?.remove();
      observer2?.disconnect();
      observed = null;
      return;
    }
    const settle = (container2) => {
      if (!document.getElementById(PANEL_ID2)) PLACES[where].insert(container2);
      watch(where === "armoury" ? document.getElementById("faction-armoury") || container2 : container2.parentElement || container2);
      redraw();
      load3();
    };
    const container = document.querySelector(PLACES[where].container);
    if (container) settle(container);
    let tries = 10;
    const again = () => {
      const now = document.querySelector(PLACES[where].container);
      if (now && (!document.getElementById(PANEL_ID2) || document.getElementById(PANEL_ID2).nextElementSibling !== now)) {
        document.getElementById(PANEL_ID2)?.remove();
        settle(now);
      }
      if (--tries > 0 && place() === where) setTimeout(again, 400);
    };
    setTimeout(again, 400);
  } };
  var Flag = { Unqualified: "unqualified", Unproductive: "unproductive", UnderLevel: "underlevel" };
  var FLAG_LABELS = { [Flag.Unqualified]: "Unqualified", [Flag.Unproductive]: "Not productive", [Flag.UnderLevel]: "Under-levelled" };
  function hoursUntilTurn(crime, index) {
    return crime.slots.slice(0, index).filter((slot) => slot.occupied).reduce((hours, slot) => hours + (1 - (slot.progress || 0)) * PLANNING_HOURS, 0);
  }
  function crimeHoursLeft(crime) {
    return crime.slots.reduce((hours, slot) => hours + (slot.occupied ? 1 - (slot.progress || 0) : 1) * PLANNING_HOURS, 0);
  }
  var ASSUME_RUN_HOURS = 1;
  function probablyRun(readyAt, nowMs = Date.now()) {
    if (typeof readyAt !== "number") return false;
    const sinceHours = (nowMs - readyAt * 1e3) / 36e5;
    return sinceHours >= 0 && sinceHours < ASSUME_RUN_HOURS;
  }
  function slotFlags(crime, index, rated, memberLevel, limits) {
    const slot = crime.slots[index];
    if (!slot || !slot.occupied) return [];
    const flags = [];
    if (rated.minCpr !== null && slot.cpr !== null && slot.cpr < rated.minCpr) {
      flags.push({ flag: Flag.Unqualified, text: `CPR ${slot.cpr} < ${rated.minCpr}`, title: `CPR ${slot.cpr} is below the faction's minimum of ${rated.minCpr} for this role.` });
    }
    const wait2 = hoursUntilTurn(crime, index);
    if (countsProductiveDays(crime, limits.productiveFromLevel ?? 1) && wait2 > limits.thresholdHours) {
      flags.push({ flag: Flag.Unproductive, text: `Idle ${Math.round(wait2)}h`, title: `Planning for this slot starts ${describeWait(wait2)}, later than the ${limits.thresholdHours} hour threshold.` });
    }
    if (belowMemberLevel(crime, memberLevel, limits.levelGap)) {
      flags.push({ flag: Flag.UnderLevel, text: `Level ${memberLevel} member`, title: `This member qualifies for level ${memberLevel} crimes; this one is level ${crime.level}.` });
    }
    return flags;
  }
  function limitsFor(config, prefs2 = null) {
    const settings = config && config.settings || {};
    return { thresholdHours: (prefs2 && prefs2.thresholdHours) ?? settings.productive_threshold_hours ?? 12, levelGap: (prefs2 && prefs2.levelGap) ?? settings.under_level_gap ?? 2, productiveFromLevel: productiveFromLevel(config) };
  }
  var IDLE_WARN_HOURS = 24;
  var IDLE_ALERT_HOURS = 72;
  function describeIdle(seconds) {
    const hours = Math.floor(Math.max(0, seconds) / 3600);
    if (hours < 1) return "<1h";
    if (hours < 48) return `${hours}h`;
    return `${Math.floor(hours / 24)}d`;
  }
  function idleBadge(member, nowMs = Date.now()) {
    if (!member) return null;
    const level = typeof member.level === "number" ? member.level : null;
    const since = typeof member.not_in_oc_since === "number" ? member.not_in_oc_since : null;
    const seconds = since === null ? null : Math.max(0, nowMs / 1e3 - since);
    const hours = seconds === null ? 0 : seconds / 3600;
    return { level: level === null ? "L?" : `L${level}`, levelTitle: level === null ? `OC level not known yet: ${BRAND.site} has too few of their CPRs.` : `OC level ${level} on ${BRAND.site}: the highest crime level where enough of their known CPRs meet your faction's minimums.`, idle: seconds === null ? null : describeIdle(seconds), idleTitle: seconds === null ? null : `About ${describeIdle(seconds)} since their last OC.`, tone: hours >= IDLE_ALERT_HOURS ? "alert" : hours >= IDLE_WARN_HOURS ? "warn" : "ok" };
  }
  var KEY2 = "nfhOcStaffPrefs";
  var DEFAULTS2 = { show: { [Flag.Unqualified]: true, [Flag.Unproductive]: true, [Flag.UnderLevel]: true }, thresholdHours: null, levelGap: null, spawnPlan: true };
  function getStaffPrefs() {
    let saved2 = null;
    try {
      saved2 = JSON.parse(getItem(KEY2) || "null");
    } catch (e) {
      saved2 = null;
    }
    return { ...DEFAULTS2, ...saved2 || {}, show: { ...DEFAULTS2.show, ...saved2 && saved2.show || {} } };
  }
  function setStaffPrefs(changes) {
    const next = { ...getStaffPrefs(), ...changes };
    setItem(KEY2, JSON.stringify(next));
    return next;
  }
  var WEIGHTS_KEY = "nfhOcWeights";
  function getWeightsPref() {
    try {
      return JSON.parse(getItem(WEIGHTS_KEY) || "null");
    } catch (e) {
      return null;
    }
  }
  function setWeightsPref(pref) {
    setItem(WEIGHTS_KEY, pref === null ? "null" : JSON.stringify(pref));
  }
  function parseOverride(value, min, max) {
    const number2 = parseInt(value, 10);
    if (Number.isNaN(number2)) return null;
    return Math.min(max, Math.max(min, number2));
  }
  var QUIET_SECONDS = 60 * 60;
  function idleLabel(seconds) {
    const minutes = Math.max(0, Math.floor(seconds / 60));
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    if (hours < 48) return `${hours}h`;
    return `${Math.floor(hours / 24)}d`;
  }
  function hintFor(status, nowSeconds) {
    if (!status || status.enabled === false || status.state !== "idle" || !status.idle_since) return null;
    const idle = Math.max(0, nowSeconds - status.idle_since);
    const label = idleLabel(idle);
    return { tone: idle < QUIET_SECONDS ? "quiet" : "warn", text: `No OC · ${label}`, age: label, title: `You haven't been in an organized crime for ${label}. Open your faction's crimes to join one.` };
  }
  var CHIP_ID = "nfh-oc-hint";
  var DOT_ID = "nfh-oc-hint-dot";
  var SIDEBAR = "#nav-faction";
  var MENU_BUTTON = "#fly-out-menu-button";
  var CRIMES_URL = "/factions.php?step=your#/tab=crimes";
  var CACHE_KEY3 = "nfhOcMe";
  var TTL_MS2 = 5 * 60 * 1e3;
  var REFUSED_TTL_MS = 12 * 60 * 60 * 1e3;
  var PREF_KEY = "nfhOcHint";
  function hintShown() {
    return getItem(PREF_KEY) !== "off";
  }
  function setHintShown(shown2) {
    setItem(PREF_KEY, shown2 ? "on" : "off");
    if (shown2) initOcHint();
    else removeChip();
  }
  function readCache2() {
    try {
      const cached = JSON.parse(__editionStorage.getItem(CACHE_KEY3) || "null");
      if (cached && Date.now() - cached.at < (cached.refused ? REFUSED_TTL_MS : TTL_MS2)) return cached;
    } catch (e) {
    }
    return null;
  }
  function writeCache(entry) {
    try {
      __editionStorage.setItem(CACHE_KEY3, JSON.stringify({ at: Date.now(), ...entry }));
    } catch (e) {
    }
  }
  async function loadStatus() {
    const cached = readCache2();
    if (cached) return cached.refused ? null : cached.data;
    try {
      const answer = await api("/oc/me");
      writeCache({ data: answer.data });
      return answer.data;
    } catch (error) {
      if (error instanceof ApiError && (error.status === 403 || error.status === 404)) {
        writeCache({ refused: true });
      }
      LogInfo("[oc-hint] no status", error);
      return null;
    }
  }
  function removeChip() {
    for (const id of [CHIP_ID, DOT_ID]) {
      const element = document.getElementById(id);
      if (element) element.remove();
    }
  }
  function markInOc() {
    const cached = readCache2();
    if (cached && cached.data && cached.data.state === "in_oc") return;
    writeCache({ data: { enabled: true, state: "in_oc", idle_since: null } });
    removeChip();
  }
  async function initOcHint() {
    if (!getApiToken() || !hintShown()) return;
    const hint = hintFor(await loadStatus(), Math.floor(Date.now() / 1e3));
    if (!hint) {
      removeChip();
      return;
    }
    ensureInjected({ containerSelector: SIDEBAR, isPresent: () => document.getElementById(CHIP_ID) !== null, inject: (area) => {
      const row = area.querySelector('[class*="areaRow"]') || area;
      const chip = document.createElement("a");
      chip.id = CHIP_ID;
      chip.href = CRIMES_URL;
      chip.className = `nfh-oc-hint nfh-oc-hint--${hint.tone}`;
      chip.title = hint.title;
      chip.setAttribute("aria-label", hint.title);
      chip.innerHTML = `No OC<span class="nfh-oc-hint__age"> · ${escapeHtml(hint.age)}</span>`;
      row.appendChild(chip);
    } });
    if (hint.tone === "warn" && document.querySelector(MENU_BUTTON)) {
      ensureInjected({ containerSelector: MENU_BUTTON, isPresent: () => document.getElementById(DOT_ID) !== null, inject: (button2) => {
        const dot = document.createElement("span");
        dot.id = DOT_ID;
        dot.className = "nfh-oc-hint-dot";
        dot.title = hint.title;
        button2.appendChild(dot);
      } });
    }
  }
  var TIERS = ["lambda", "sigma", "phi", "psi", "omega"];
  var SYMBOLS = { lambda: "Λ", sigma: "Σ", phi: "Φ", psi: "Ψ", omega: "Ω" };
  var plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;
  function spawnBadges(plan) {
    const badges = {};
    if (!plan || !plan.enabled || !Array.isArray(plan.tiers)) return badges;
    for (const tier of plan.tiers) {
      if (tier.spawn > 0) {
        badges[tier.tier] = { text: `+${tier.spawn}`, tone: tier.below_productive ? "quiet" : "spawn", title: `Spawn ${tier.spawn}: ${(tier.reasons || []).join("; ")}` };
      } else if (tier.waiting > 0) {
        badges[tier.tier] = { text: "wait", tone: "quiet", title: `${tier.waiting} waiting: ${(tier.reasons || []).join("; ")}` };
      } else if (tier.seeking > 0 || tier.back_later > 0) {
        badges[tier.tier] = { text: "✓", tone: "ok", title: `Enough open: ${(tier.reasons || []).join("; ")}` };
      }
    }
    return badges;
  }
  function forLevels(tier) {
    if (!Array.isArray(tier.for_levels) || !tier.for_levels.length || !(tier.suits < 0.95)) return "";
    return ` <span class="nfh-oc-plan__for">for L${tier.for_levels.map((level) => escapeHtml(level)).join("/")}</span>`;
  }
  function levelsHtml(tier) {
    const levels = escapeHtml((tier.levels || []).join("–"));
    const later = Array.isArray(tier.later_stage_levels) ? tier.later_stage_levels : [];
    if (!later.length || !Array.isArray(tier.gives) || !tier.gives.length) return levels;
    const title = `A press gives a level ${tier.gives.join("–")} first stage; its level ${later.join("–")} stages open only as the stage before succeeds.`;
    return `<span title="${escapeHtml(title)}">${escapeHtml(tier.gives.join("–"))} → ${escapeHtml(later.join("–"))}</span>`;
  }
  function tierHtml(tier) {
    const free = (tier.seeking || 0) + (tier.back_later || 0);
    const verdict = tier.spawn > 0 ? `<span class="nfh-oc-plan__verdict nfh-oc-plan__verdict--spawn">Spawn ${tier.spawn}${forLevels(tier)}</span><span class="nfh-oc-plan__muted">${tier.spawn * tier.scope_cost} scope</span>` : tier.waiting > 0 ? `<span class="nfh-oc-plan__verdict nfh-oc-plan__verdict--wait">${escapeHtml(tier.waiting)} wait</span>` : '<span class="nfh-oc-plan__verdict nfh-oc-plan__verdict--ok">Enough open</span>';
    const quiet = tier.below_productive || tier.below_minimum;
    const summary = [plural(free, "member free soon", "members free soon"), plural(tier.open_slots_taken || 0, "open slot fits", "open slots fit")];
    const why = (tier.reasons || []).map((reason) => `<li>${escapeHtml(reason)}</li>`).join("");
    return `<details class="nfh-oc-plan__row${quiet ? " nfh-oc-plan__row--quiet" : ""}" data-nfh-key="tier-${escapeHtml(tier.tier)}"><summary><span class="nfh-oc-plan__symbol" aria-hidden="true">${SYMBOLS[tier.tier] || ""}</span><span class="nfh-oc-plan__name">${escapeHtml(tier.label)} <span class="nfh-oc-plan__muted">${levelsHtml(tier)}</span></span>` + verdict + `<span class="nfh-oc-plan__summary">${summary.join(" · ")}</span></summary><ul class="nfh-oc-plan__why">${why}</ul></details>`;
  }
  function risksHtml(risks) {
    if (!risks.length) return "";
    const items = risks.map((risk) => `<li>${escapeHtml(risk.crime_name)} <span class="nfh-oc-plan__muted">L${escapeHtml(risk.level)}</span>: ${plural(risk.open_slots, "open role", "open roles")}${risk.stalled ? ", stalled" : ""}</li>`).join("");
    return `<details class="nfh-oc-plan__row nfh-oc-plan__risks" data-nfh-key="risks"><summary><span class="nfh-oc-plan__symbol" aria-hidden="true">!</span><span>${plural(risks.length, "started crime has", "started crimes have")} open roles nobody is due to take in the next two days</span></summary><ul class="nfh-oc-plan__why">${items}</ul></details>`;
  }
  function gradingHtml(grading) {
    if (!grading || !grading.suggestions) return "";
    const waiting = (value) => value === null || value === void 0 ? "–" : String(value);
    return `<div class="nfh-oc-plan__grading">Last 14 days: ${plural(grading.suggestions, "suggestion", "suggestions")}, ${grading.followed === null ? "–" : `${Math.round(grading.followed * 100)}%`} followed; members still waiting 6h later: ${waiting(grading.waiting_when_followed)} when followed, ${waiting(grading.waiting_when_not)} when not.</div>`;
  }
  function spawnPanelHtml(plan) {
    if (!plan || !plan.enabled || !Array.isArray(plan.tiers)) return "";
    const tiers = [...plan.tiers].sort((a, b) => TIERS.indexOf(b.tier) - TIERS.indexOf(a.tier));
    const idle = plan.idle_without_slot ? `<div class="nfh-msg nfh-msg--warning nfh-oc-plan__alert"><span class="nfh-msg__mark" aria-hidden="true">!</span><span class="nfh-msg__text"><b>${plural(plan.idle_without_slot, "member", "members")} in no crime with nothing open</b></span></div>` : "";
    const body = tiers.length ? tiers.map(tierHtml).join("") : '<div class="nfh-oc-plan__empty nfh-oc-plan__muted">Nobody is due to look for a crime in the next day.</div>';
    return `<div class="nfh-oc-plan__head"><strong>Spawn plan</strong><span class="nfh-oc-plan__muted">next ${plan.horizon_hours || 24}h · click a line for why</span></div><div class="nfh-oc-plan__body">` + idle + `<div class="nfh-oc-plan__list">${body}${risksHtml(plan.stall_risks || [])}</div>` + gradingHtml(plan.grading) + "</div>";
  }
  var PLAN_KEY = "nfhOcSpawnPlan";
  var FRESH_MS2 = 5 * 60 * 1e3;
  var REFUSED_MS = 12 * 60 * 60 * 1e3;
  var SPAWNER_SELECTOR = '[class*="manualSpawnerContainer"]';
  var PANEL_ID3 = "nfh-oc-plan";
  var BADGE_CLASS2 = "nfh-oc-plan-badge";
  function readCache3() {
    try {
      return JSON.parse(__editionStorage.getItem(PLAN_KEY) || "null");
    } catch (e) {
      return null;
    }
  }
  function cachedSpawnPlan() {
    const cached = readCache3();
    if (!cached) return null;
    const age = Date.now() - cached.fetchedAt;
    if (cached.refused) return age < REFUSED_MS ? cached : null;
    return cached;
  }
  var request2 = null;
  function refreshSpawnPlan() {
    const cached = cachedSpawnPlan();
    if (cached && Date.now() - cached.fetchedAt < (cached.refused ? REFUSED_MS : FRESH_MS2)) return Promise.resolve(false);
    if (request2) return request2;
    request2 = api("/oc/spawn-plan").then((response) => {
      __editionStorage.setItem(PLAN_KEY, JSON.stringify({ plan: response.data, fetchedAt: Date.now() }));
      return true;
    }).catch((error) => {
      if (error instanceof ApiError && (error.status === 403 || error.status === 404)) {
        __editionStorage.setItem(PLAN_KEY, JSON.stringify({ refused: true, fetchedAt: Date.now() }));
      }
      return false;
    }).finally(() => {
      request2 = null;
    });
    return request2;
  }
  function isSpawnPlanElement(node) {
    const element = node && node.nodeType === Node.ELEMENT_NODE ? node : node && node.parentElement;
    return Boolean(element && element.closest && element.closest(`#${PANEL_ID3}, .${BADGE_CLASS2}`));
  }
  function renderSpawnPlan(root2, plan) {
    const spawner = root2.querySelector(SPAWNER_SELECTOR);
    const badges = spawner && plan ? spawnBadges(plan) : {};
    if (spawner) {
      for (const button2 of spawner.querySelectorAll('button[class*="spawnDifficulty___"]')) {
        const tier = TIERS.find((name) => [...button2.classList].some((cls2) => cls2.startsWith(`${name}___`)));
        const badge = tier ? badges[tier] : null;
        let el = button2.querySelector(`.${BADGE_CLASS2}`);
        if (!badge) {
          if (el) el.remove();
          continue;
        }
        if (!el) {
          el = document.createElement("span");
          el.className = BADGE_CLASS2;
          button2.appendChild(el);
        }
        const cls = `${BADGE_CLASS2} ${BADGE_CLASS2}--${badge.tone}`;
        if (el.className !== cls) el.className = cls;
        if (el.textContent !== badge.text) el.textContent = badge.text;
        if (el.title !== badge.title) el.title = badge.title;
      }
    }
    let panel2 = document.getElementById(PANEL_ID3);
    const html = spawner && plan ? spawnPanelHtml(plan) : "";
    if (!html) {
      if (panel2) panel2.remove();
      return;
    }
    if (!panel2) {
      panel2 = document.createElement("div");
      panel2.id = PANEL_ID3;
      panel2.className = "nfh-oc-plan";
    }
    if (panel2.previousElementSibling !== spawner) spawner.after(panel2);
    if (panel2.dataset.nfhHtml !== html) {
      const open = new Set([...panel2.querySelectorAll("details[open]")].map((el) => el.dataset.nfhKey));
      panel2.dataset.nfhHtml = html;
      panel2.innerHTML = html;
      for (const el of panel2.querySelectorAll("details[data-nfh-key]")) {
        if (open.has(el.dataset.nfhKey)) el.open = true;
      }
    }
  }
  var BAR_ID = "nfh-oc-bar";
  var CHIP_CLASS = "nfh-oc-min";
  var TAG_CLASS = "nfh-oc-tag";
  var PICK_CLASS = "nfh-oc-pick";
  var FLAGS_CLASS = "nfh-oc-flags";
  var IDLE_CLASS = "nfh-oc-idle";
  var FLAG_SYMBOLS = { [Flag.Unqualified]: "✖", [Flag.Unproductive]: "⏳", [Flag.UnderLevel]: "⬇" };
  var CHIP_STATES = ["ok", "below", "filled", "weight"];
  function chipFor(rated) {
    const { slot, minCpr, weight, status, assumed } = rated;
    if (minCpr === null) return null;
    const weightNote = (weight === null ? " How much this role matters is not known yet." : ` This role carries ${weight.toFixed(1)}% of the crime's outcome.`) + (assumed ? " Your faction has not set a minimum for it, so this is the usual one for the crime's level." : "");
    switch (status) {
      case SlotStatus.Eligible:
        return { state: "ok", title: `Your CPR of ${slot.cpr} meets your faction's minimum of ${minCpr} for this role.${weightNote}` };
      case SlotStatus.Below:
        return { state: "below", title: `Your CPR of ${slot.cpr} is below your faction's minimum of ${minCpr} for this role.${weightNote}` };
      case SlotStatus.Filled:
        return { state: "filled", title: `Your faction's minimum CPR for this role is ${minCpr}.${weightNote}` };
      default:
        return null;
    }
  }
  function weightChipFor(rated) {
    if (rated.weight === null) return null;
    const weight = `${rated.weight.toFixed(1)}%`;
    return { state: "weight", html: `Weight ${weight}`, title: `This role carries ${weight} of the crime's outcome.` };
  }
  function renderMinimum(rated, showMinimum = true, showWeight = false) {
    const { slot, minCpr, weight } = rated;
    const existing = slot.el.querySelector(`:scope > .${CHIP_CLASS}`);
    let chip = null;
    if (showMinimum) {
      chip = chipFor(rated);
      if (chip) {
        chip.html = `Min CPR ${escapeHtml(minCpr)}`;
        if (showWeight && weight !== null) {
          chip.html += ` <span class="${CHIP_CLASS}-weight">&middot; ${weight.toFixed(1)}%</span>`;
        }
      }
    } else if (showWeight) {
      chip = weightChipFor(rated);
    }
    if (!chip) {
      if (existing) existing.remove();
      return;
    }
    const element = existing || document.createElement("div");
    if (element.dataset.nfhHtml !== chip.html) {
      element.dataset.nfhHtml = chip.html;
      element.innerHTML = chip.html;
    }
    if (element.title !== chip.title) element.title = chip.title;
    element.classList.add(CHIP_CLASS);
    for (const state4 of CHIP_STATES) {
      element.classList.toggle(`${CHIP_CLASS}--${state4}`, state4 === chip.state);
    }
    if (!existing) slot.headerEl.insertAdjacentElement("afterend", element);
  }
  function renderFlags(slot, flags, fineOffer2 = null) {
    const existing = slot.el.querySelector(`:scope > .${FLAGS_CLASS}`);
    if (flags.length === 0) {
      if (existing) existing.remove();
      return;
    }
    const html = flags.map((flag) => `<span class="nfh-oc-flag nfh-oc-flag--${flag.flag}" title="${escapeHtml(`${FLAG_LABELS[flag.flag]}: ${flag.title}`)}"><span aria-hidden="true">${FLAG_SYMBOLS[flag.flag]}</span> ${escapeHtml(flag.text)}</span>`).join("") + (fineOffer2 ? `<button type="button" class="nfh-oc-flag nfh-ocf-flag-btn" data-nfh-ocf="${escapeHtml(JSON.stringify(fineOffer2))}" title="Give this member an OC fine">⚖ Fine</button>` : "");
    const element = existing || document.createElement("div");
    if (element.dataset.nfhHtml !== html) {
      element.dataset.nfhHtml = html;
      element.innerHTML = html;
    }
    if (!existing) {
      element.className = FLAGS_CLASS;
      const anchor = slot.el.querySelector(`:scope > .${CHIP_CLASS}`) || slot.headerEl;
      anchor.insertAdjacentElement("afterend", element);
    }
  }
  var FLAG_KINDS = [Flag.Unqualified, Flag.Unproductive, Flag.UnderLevel];
  function staffHtml(staff, after = "") {
    const shown2 = FLAG_KINDS.filter((kind) => staff.prefs.show[kind]);
    const summary = shown2.length === 0 ? "all hidden" : shown2.map((kind) => `${staff.counts[kind] || 0} ${FLAG_LABELS[kind].toLowerCase()}`).join(", ");
    return `<span class="nfh-oc-staff"><span class="nfh-oc-bar-muted">Staff flags on this page:</span> ${escapeHtml(summary)} ${after}</span>`;
  }
  function staffSettingsHtml(staff) {
    const toggles = FLAG_KINDS.map((kind) => `<label class="nfh-oc-staff-option"><input type="checkbox" data-nfh-oc-flag="${kind}"${staff.prefs.show[kind] ? " checked" : ""}> <span class="nfh-oc-flag nfh-oc-flag--${kind}"><span aria-hidden="true">${FLAG_SYMBOLS[kind]}</span> ${FLAG_LABELS[kind]}</span></label>`).join("");
    const override = (name, label, value, fallback) => `<label class="nfh-oc-staff-option">${label} <input type="number" min="1" class="nfh-oc-staff-number" data-nfh-oc-limit="${name}" value="${escapeHtml(value ?? "")}" placeholder="${escapeHtml(fallback)}"></label>`;
    return '<div class="nfh-oc-settings-group"><span class="nfh-oc-settings-heading">Staff flags</span>' + toggles + override("thresholdHours", "Not productive after (hours)", staff.prefs.thresholdHours, staff.factionLimits.thresholdHours) + override("levelGap", "Under-levelled from (levels below)", staff.prefs.levelGap, staff.factionLimits.levelGap) + `<span class="nfh-oc-bar-muted">Leave a number blank to use your faction's. These choices are yours alone.</span></div>`;
  }
  var ITEM_OPTIONS = [["missing", "Missing items", [["missing_panel", "In the OC Items panel"], ["missing_tags", "Tagged Need on the armoury"]]], ["retrieve", "Loaned, not needed", [["retrieve_panel", "In the OC Items panel"], ["retrieve_tags", "Tagged Retrieve on the armoury"]]]];
  function itemSettingsHtml(items) {
    const on = (value) => value ? "on" : "off";
    const groups = ITEM_OPTIONS.filter(([kind]) => items.kinds[kind]).map(([, title, options2]) => `<span class="nfh-oc-bar-muted">${title}:</span>` + options2.map(([key, label]) => `<label class="nfh-oc-staff-option" title="Your faction's default: ${on(items.defaults[key])}"><input type="checkbox" data-nfh-oc-item="${key}"${items.show[key] ? " checked" : ""}> ${label}</label>`).join("")).join("");
    if (!groups) return "";
    const note = items.changed ? `You changed these; your faction's defaults are shown on hover. <button type="button" class="nfh-oc-link-button" data-nfh-oc-items-reset>Use your faction's choices</button>` : "Your faction's defaults. Changes are yours alone, in this browser.";
    return `<div class="nfh-oc-settings-group"><span class="nfh-oc-settings-heading">OC items</span>${groups}<span class="nfh-oc-bar-muted">${note}</span></div>`;
  }
  function settingsHtml({ open, weights, staff, items = null, hint = null, spawnPlan = null }) {
    const button2 = `<button type="button" class="nfh-oc-bar-button" data-nfh-oc-settings-toggle aria-expanded="${open ? "true" : "false"}">Settings</button>`;
    if (!open) return { button: button2, panel: "" };
    const faction = `Your faction ${weights.factionShows ? "shows" : "hides"} them by default.`;
    const note = weights.own ? `You changed this. ${faction} <button type="button" class="nfh-oc-link-button" data-nfh-oc-weights-reset>Use your faction's choice</button>` : faction;
    const weightsGroup = `<div class="nfh-oc-settings-group"><label class="nfh-oc-staff-option"><input type="checkbox" data-nfh-oc-weights${weights.show ? " checked" : ""}> Show role weights</label><span class="nfh-oc-bar-muted">${note}</span></div>`;
    const hintGroup = hint === null ? "" : `<div class="nfh-oc-settings-group"><label class="nfh-oc-staff-option"><input type="checkbox" data-nfh-oc-hint${hint ? " checked" : ""}> Show "No OC" in the sidebar</label><span class="nfh-oc-bar-muted">A small reminder beside My Faction while you're not in a crime. In this browser only.</span></div>`;
    const planGroup = spawnPlan === null ? "" : `<div class="nfh-oc-settings-group"><span class="nfh-oc-settings-heading">Spawn plan</span><label class="nfh-oc-staff-option"><input type="checkbox" data-nfh-oc-spawn-plan${spawnPlan ? " checked" : ""}> Show the spawn plan</label><span class="nfh-oc-bar-muted">What to spawn under Torn's spawn buttons, and the badges on them. Your choice alone, in this browser.</span></div>`;
    return { button: button2, panel: `<div class="nfh-oc-staff-panel">${weightsGroup}${hintGroup}${planGroup}${staff ? staffSettingsHtml(staff) : ""}${items ? itemSettingsHtml(items) : ""}</div>` };
  }
  var TAG_TEXT = { [Rank.Best]: "Best for you", [Rank.Good]: "Good for you" };
  var TAG_TEXT_FLAWED = { [Rank.Best]: "Best available", [Rank.Good]: "Also available" };
  function suggestionCaveats(suggestion2) {
    const caveats = [];
    if (!suggestion2.productive) {
      caveats.push({ flag: Flag.Unproductive, text: `${Math.round(suggestion2.waitHours)}h wait`, title: `Your planning would start ${describeWait(suggestion2.waitHours)}, later than the ${suggestion2.thresholdHours} hours that count as productive.` });
    }
    if (suggestion2.belowLevel) {
      caveats.push({ flag: Flag.UnderLevel, text: "Below your level", title: `This crime is below your level (${suggestion2.memberLevel}).` });
    }
    return caveats;
  }
  function waitSentence(suggestion2) {
    if (suggestion2.stalled) {
      return "Everyone in it has finished planning, so it is stalled until its open slots are filled. Your planning would start now.";
    }
    return `Your planning would start ${describeWait(suggestion2.waitHours)}.`;
  }
  function tagTitle(suggestion2) {
    const caveats = suggestionCaveats(suggestion2);
    if (caveats.length > 0) return caveats.map((caveat) => caveat.title).join(" ");
    if (suggestion2.stalled) return waitSentence(suggestion2);
    return suggestion2.pooled === false ? "Productive days do not count at this level, so this goes on your CPR and how close the crime is to full." : waitSentence(suggestion2);
  }
  function renderSuggestions(root2, suggestions) {
    const wanted = new Map(suggestions.filter((suggestion2) => suggestion2.rated.slot.el).map((suggestion2) => [suggestion2.rated.slot.el, suggestion2]));
    for (const marked of root2.querySelectorAll(`.${PICK_CLASS}`)) {
      if (wanted.has(marked)) continue;
      marked.classList.remove(PICK_CLASS, `${PICK_CLASS}--best`, `${PICK_CLASS}--good`);
      const tag = marked.querySelector(`:scope > .${TAG_CLASS}`);
      if (tag) tag.remove();
    }
    for (const [slotEl, suggestion2] of wanted) {
      slotEl.classList.add(PICK_CLASS);
      slotEl.classList.toggle(`${PICK_CLASS}--best`, suggestion2.rank === Rank.Best);
      slotEl.classList.toggle(`${PICK_CLASS}--good`, suggestion2.rank === Rank.Good);
      let tag = slotEl.querySelector(`:scope > .${TAG_CLASS}`);
      if (!tag) {
        tag = document.createElement("div");
        tag.className = TAG_CLASS;
        slotEl.prepend(tag);
      }
      const caveats = suggestionCaveats(suggestion2);
      const html = escapeHtml((caveats.length > 0 ? TAG_TEXT_FLAWED : TAG_TEXT)[suggestion2.rank]) + caveats.map((caveat) => `<span class="nfh-oc-flag nfh-oc-flag--${caveat.flag}"><span aria-hidden="true">${FLAG_SYMBOLS[caveat.flag]}</span> ${escapeHtml(caveat.text)}</span>`).join("");
      if (tag.dataset.nfhHtml !== html) {
        tag.dataset.nfhHtml = html;
        tag.innerHTML = html;
      }
      const title = tagTitle(suggestion2);
      if (tag.title !== title) tag.title = title;
    }
  }
  function spawnHtml(spawn) {
    if (spawn.message) {
      return `<span class="nfh-oc-spawn${spawn.error ? " nfh-oc-bar-warning" : ""}">${escapeHtml(spawn.message)}</span>`;
    }
    if (spawn.asked) {
      return '<span class="nfh-oc-spawn nfh-oc-bar-muted">You have asked staff for a crime. You can ask again later.</span>';
    }
    return `<span class="nfh-oc-spawn">${spawn.quiet ? "" : '<span class="nfh-oc-bar-muted">Nothing decent is open at your level.</span> '}<button type="button" class="nfh-oc-bar-button" data-nfh-oc-spawn${spawn.busy ? " disabled" : ""}>${spawn.busy ? "Asking..." : `Ask staff for a level ${escapeHtml(spawn.tier)} crime`}</button></span>`;
  }
  function stalledHint(count) {
    if (!count) return "";
    const crimes = count === 1 ? "1 stalled crime further down the list has" : `${count} stalled crimes further down the list have`;
    return ` <span class="nfh-oc-bar-muted" data-nfh-oc-stalled-hint>${escapeHtml(crimes)} an open slot your CPR is not known for yet. Scroll down to check it.</span>`;
  }
  function barHtml(state4) {
    const label = '<span class="nfh-oc-bar-label">OC Assistant</span>';
    if (state4.kind === "best") {
      const [best, ...rest] = state4.suggestions;
      const { slot, minCpr } = best.rated;
      const others = rest.filter((suggestion2) => !suggestion2.crime.offPage);
      const flawed = suggestionCaveats(best).length > 0;
      const more = others.length > 0 ? ` <span class="nfh-oc-bar-muted">${others.length} other ${flawed ? "" : "good "}slot${others.length === 1 ? " is" : "s are"} marked below.</span>` : "";
      const unweighted = best.rated.weight === null ? ' <span class="nfh-oc-bar-muted">This crime is too new to have role weights, so this goes on your CPR and its level alone.</span>' : "";
      const offPage = best.crime.offPage ? ' <span class="nfh-oc-bar-muted">It is further down the list and may have been taken in the last few minutes.</span>' : "";
      const late = best.productive ? "" : ` <strong class="nfh-oc-bar-warning">That is later than the ${escapeHtml(best.thresholdHours)} hours that count as productive,</strong> <span class="nfh-oc-bar-muted">but nothing open would start you sooner.</span>`;
      const belowLevel = best.belowLevel ? ` <strong class="nfh-oc-bar-warning">This crime is below your level (${escapeHtml(best.memberLevel)}).</strong>` : "";
      let lead = flawed ? "Best slot available: " : "Best slot for you: ";
      if (state4.warning) {
        lead = `<strong class="nfh-oc-bar-warning">${escapeHtml(state4.warning)}</strong> ${flawed ? "The best slot available: " : "A better slot: "}`;
      }
      return `${label}<span class="nfh-oc-bar-text">${lead}<strong>${escapeHtml(best.crime.name)}</strong> (level ${escapeHtml(best.crime.level ?? "?")}), <strong>${escapeHtml(slot.name)}</strong>. Your CPR is ${escapeHtml(slot.cpr)} and the minimum is ${escapeHtml(minCpr)}. ${best.pooled === false && !best.stalled ? "" : escapeHtml(waitSentence(best))}${late}${belowLevel}${unweighted}${offPage}${more}${stalledHint(state4.hiddenStalled)}</span><button type="button" class="nfh-oc-bar-button" data-nfh-oc-show>${best.crime.offPage ? "Scroll down" : "Show me"}</button>`;
    }
    if (state4.kind === "joined") {
      return `${label}<span class="nfh-oc-bar-text">You are in <strong>${escapeHtml(state4.crime)}</strong> (level ${escapeHtml(state4.level ?? "?")}) as <strong>${escapeHtml(state4.role)}</strong>, so no other slot is suggested.</span>`;
    }
    if (state4.kind === "warning") {
      return `${label}<span class="nfh-oc-bar-text"><strong class="nfh-oc-bar-warning">${escapeHtml(state4.warning)}</strong></span>`;
    }
    const messages = { none: "None of the open slots loaded so far meets your faction's minimum CPR for you. Scroll down to load more crimes.", blocked: "Torn is not letting you join a crime right now (you are probably already in one), so no slot is suggested.", full: "No open slot is loaded yet. Scroll down to load more crimes.", low: "The open slots you qualify for are all in crimes below your level, so none is suggested." };
    const hint = state4.kind === "blocked" ? "" : stalledHint(state4.hiddenStalled);
    return `${label}<span class="nfh-oc-bar-text">${messages[state4.kind]}${hint}</span>`;
  }
  function renderBar2(root2, html) {
    let bar = document.getElementById(BAR_ID);
    if (!bar) {
      bar = document.createElement("div");
      bar.id = BAR_ID;
      bar.className = "nfh-oc-bar";
      root2.parentElement.insertBefore(bar, root2);
    }
    if (bar.dataset.nfhHtml !== html) {
      bar.dataset.nfhHtml = html;
      bar.innerHTML = html;
    }
    return bar;
  }
  function removeBar() {
    const bar = document.getElementById(BAR_ID);
    if (bar) bar.remove();
  }
  function clearAll(root2) {
    removeBar();
    renderSuggestions(root2, []);
    for (const ours of root2.querySelectorAll(`.${CHIP_CLASS}, .${FLAGS_CLASS}, .${IDLE_CLASS}`)) ours.remove();
  }
  var IDLE_LIST_SELECTOR = '[class^="notInvolvedMembers___"]';
  function idleHtml(badge) {
    let html = `<span class="${IDLE_CLASS}-level" title="${escapeHtml(badge.levelTitle)}">${escapeHtml(badge.level)}</span>`;
    if (badge.idle) {
      html += `<span class="${IDLE_CLASS}-time ${IDLE_CLASS}-time--${badge.tone}" title="${escapeHtml(badge.idleTitle)}">${escapeHtml(badge.idle)}</span>`;
    }
    return html;
  }
  function renderIdleMembers(root2, members, nowMs = Date.now()) {
    const list = root2.querySelector(IDLE_LIST_SELECTOR);
    if (!list) return;
    for (const link of list.querySelectorAll('a[href*="XID="]')) {
      const match = /XID=(\d+)/.exec(link.getAttribute("href") || "");
      const badge = members && match ? idleBadge(members[match[1]], nowMs) : null;
      let el = link.nextElementSibling && link.nextElementSibling.classList.contains(IDLE_CLASS) ? link.nextElementSibling : null;
      if (!badge) {
        if (el) el.remove();
        continue;
      }
      const html = idleHtml(badge);
      if (!el) {
        el = document.createElement("span");
        el.className = IDLE_CLASS;
        link.after(el);
      }
      if (el.dataset.nfhHtml !== html) {
        el.dataset.nfhHtml = html;
        el.innerHTML = html;
      }
    }
  }
  function isOwnElement(node) {
    return node.nodeType === Node.ELEMENT_NODE && (node.classList.contains(CHIP_CLASS) || node.classList.contains(TAG_CLASS) || node.classList.contains(FLAGS_CLASS) || node.classList.contains(IDLE_CLASS) || node.id === BAR_ID);
  }
  var RENDER_DEBOUNCE_MS = 150;
  var MOVE_WORTHWHILE_HOURS = 24;
  var settingsOpen = false;
  var spawnState = { busy: false, message: null, error: false };
  function findOwnSlot(pageCrimes, board) {
    const me = String(getUserscriptUsersPlayerId() || "");
    if (!me) return null;
    const onPage = new Set(pageCrimes.map((crime) => String(crime.id)));
    const boardCrimes = (board && board.crimes || []).filter((crime) => !onPage.has(String(crime.id))).filter((crime) => !probablyRun(crime.ready_at)).map((crime) => ({ id: String(crime.id), name: crime.name, level: crime.level, slots: crime.slots.map((slot) => ({ name: slot.role, occupied: slot.player_id !== null, playerId: slot.player_id === null ? null : String(slot.player_id), progress: slot.progress || 0, cpr: slot.cpr })) }));
    for (const crime of [...pageCrimes, ...boardCrimes]) {
      const index = crime.slots.findIndex((slot) => slot.occupied && slot.playerId === me);
      if (index !== -1) return { crime, index };
    }
    return null;
  }
  function ownSlotWarning(own, board, config, rate) {
    if (!own) return null;
    const { crime, index } = own;
    if (crimeHoursLeft(crime) <= MOVE_WORTHWHILE_HOURS) return null;
    const rated = rate([crime], config).crimes[0].slots[index];
    const level = board && board.me ? board.me.level : null;
    const flags = slotFlags(crime, index, rated, level, limitsFor(config));
    if (flags.length === 0) return null;
    return `You are in ${crime.name} as ${crime.slots[index].name}, but: ${flags.map((flag) => flag.title).join(" ")}`;
  }
  function boardIsBehind(cached) {
    const me = String(getUserscriptUsersPlayerId() || "");
    if (!cached || !me) return false;
    return (cached.board.crimes || []).some((crime) => typeof crime.ready_at === "number" && crime.ready_at * 1e3 <= Date.now() && cached.fetchedAt <= crime.ready_at * 1e3 && crime.slots.some((slot) => String(slot.player_id) === me));
  }
  var readyTimer = null;
  function watchReadyTime(board) {
    if (readyTimer) clearTimeout(readyTimer);
    readyTimer = null;
    const me = String(getUserscriptUsersPlayerId() || "");
    if (!board || !me) return;
    const upcoming = (board.crimes || []).filter((crime) => typeof crime.ready_at === "number" && crime.slots.some((slot) => String(slot.player_id) === me)).map((crime) => crime.ready_at * 1e3 - Date.now()).filter((wait2) => wait2 > 0 && wait2 < 24 * 3600 * 1e3);
    if (upcoming.length === 0) return;
    readyTimer = setTimeout(scheduleRender2, Math.min(...upcoming) + 2e3);
  }
  var observer3 = null;
  var observedRoot2 = null;
  var renderTimer = null;
  var subscribed = false;
  function isOwnFactionCrimesTab() {
    return window.location.search.includes("step=your") && IsPage(PageType.FactionCrimes);
  }
  var permissionsAsked = false;
  function render5() {
    const root2 = document.querySelector(CRIMES_ROOT_SELECTOR);
    if (!root2 || !isOwnFactionCrimesTab()) return;
    const config = ocConfigStore.data;
    if (!config) {
      clearAll(root2);
      return;
    }
    const crimes = readCrimes(root2);
    const tab = activeSubTab(root2);
    const recruiting = tab === SubTab.Recruiting;
    const active = (recruiting || tab === SubTab.Planning) && crimes.length > 0;
    const joining = joinState(crimes);
    if (recruiting) learnCprs(crimes);
    const idleList = recruiting && root2.querySelector(IDLE_LIST_SELECTOR) !== null;
    const wantsBoard = active || idleList;
    const cachedNow = wantsBoard ? cachedBoard2() : null;
    if (wantsBoard) {
      refreshBoard2(boardIsBehind(cachedNow)).then((fresh) => {
        if (fresh) scheduleRender2();
      });
    }
    const cached = wantsBoard ? cachedBoard2() : null;
    const board = cached ? cached.board : null;
    watchReadyTime(board);
    const features2 = memberFeatures(config);
    const weights = weightsChoice(config, getWeightsPref());
    if (!weights.own && getWeightsPref() !== null && config.faction_id) {
      setWeightsPref(null);
    }
    const own = recruiting ? findOwnSlot(crimes, board) : null;
    const inCrime = own !== null || joining === JoinState.Blocked;
    if (inCrime) markInOc();
    const warning = features2.warn && recruiting ? ownSlotWarning(own, board, config, rateCrimes) : null;
    const ranking = features2.enabled && recruiting && crimes.length > 0 && (warning !== null || !inCrime && (joining === JoinState.Open || joining === JoinState.Full));
    const suggesting = ranking && features2.suggest;
    const elsewhere = ranking && board ? offPageCrimes(board, crimes) : [];
    const myLevel = board && board.me ? board.me.level : null;
    const result = rateCrimes([...crimes, ...elsewhere], config, { level: myLevel, canAsk: canAskForCrime(myLevel, config) });
    const members = board && board.members ? board.members : null;
    const prefs2 = members ? getStaffPrefs() : null;
    const limits = limitsFor(config, prefs2);
    const counts = {};
    const permissions = cachedPermissions();
    if (members && permissions === null && !permissionsAsked) {
      permissionsAsked = true;
      getOwnPermissions().then(() => scheduleRender2());
    }
    const canFine = Boolean(members) && (permissions || []).includes(FINE_PERMISSION) && allowed("oc.fines");
    for (const crime of result.crimes) {
      if (crime.crime.offPage) continue;
      crime.slots.forEach((rated, index) => {
        renderMinimum(rated, features2.minimums, weights.show);
        let flags = [];
        if (members && active && rated.slot.occupied) {
          const member = members[rated.slot.playerId];
          flags = slotFlags(crime.crime, index, rated, member ? member.level : null, limits).filter((flag) => prefs2.show[flag.flag]);
          for (const flag of flags) counts[flag.flag] = (counts[flag.flag] || 0) + 1;
        }
        renderFlags(rated.slot, flags, canFine && flags.length ? fineOffer(crime.crime, index, rated, flags) : null);
      });
    }
    const suggestions = suggesting ? result.suggestions : [];
    renderSuggestions(root2, suggestions);
    renderIdleMembers(root2, idleList ? members : null);
    const spawner = recruiting && members !== null && root2.querySelector(SPAWNER_SELECTOR) !== null;
    const planning = spawner && prefs2.spawnPlan;
    if (planning) {
      refreshSpawnPlan().then((fresh) => {
        if (fresh) scheduleRender2();
      });
    }
    const spawnPlan = planning ? cachedSpawnPlan() : null;
    renderSpawnPlan(root2, spawnPlan && !spawnPlan.refused ? spawnPlan.plan : null);
    const planChoice = spawner && !cachedSpawnPlan()?.refused ? prefs2.spawnPlan : null;
    const staff = members && active ? { counts, prefs: prefs2, factionLimits: limitsFor(config) } : null;
    const settings = settingsHtml({ open: settingsOpen, weights, staff, items: itemSettings(), hint: hintShown(), spawnPlan: planChoice });
    const staffPart = staff ? staffHtml(staff) : "";
    const label = '<span class="nfh-oc-bar-label">OC Assistant</span>';
    let memberPart = "";
    if (features2.enabled && recruiting && crimes.length > 0) {
      if (features2.suggest) {
        let state4;
        const hiddenStalled = result.hiddenStalled;
        if (suggestions.length > 0) state4 = { kind: "best", suggestions, warning, hiddenStalled };
        else if (warning) state4 = { kind: "warning", warning };
        else if (own) state4 = { kind: "joined", crime: own.crime.name, level: own.crime.level, role: own.crime.slots[own.index].name };
        else if (joining === JoinState.Blocked) state4 = { kind: "blocked" };
        else if (joining === JoinState.Open && result.withheld > 0) state4 = { kind: "low", hiddenStalled };
        else if (joining === JoinState.Full) state4 = { kind: "full", hiddenStalled };
        else state4 = { kind: "none", hiddenStalled };
        memberPart = barHtml(state4);
      } else if (warning) {
        memberPart = barHtml({ kind: "warning", warning });
      }
      const tier = !inCrime && joining === JoinState.Open && board && board.me ? spawnTierToRequest(result.suggestions, board.me.level, config) : null;
      if (tier || spawnState.message) {
        const quiet = features2.suggest && suggestions.length === 0 && result.withheld > 0;
        memberPart = (memberPart || label) + spawnHtml({ tier, asked: spawnAskedUntil() > 0, quiet, ...spawnState });
      }
    }
    if (!memberPart && (staffPart || crimes.length > 0)) memberPart = label;
    if (!memberPart) {
      removeBar();
      return;
    }
    const bar = renderBar2(root2, memberPart + settings.button + staffPart + settings.panel);
    if (!bar.dataset.nfhBound) {
      bar.dataset.nfhBound = "1";
      bar.addEventListener("change", (event) => {
        const flag = event.target.getAttribute("data-nfh-oc-flag");
        const limit = event.target.getAttribute("data-nfh-oc-limit");
        const item = event.target.getAttribute("data-nfh-oc-item");
        if (item) {
          const items = itemSettings();
          if (!items) return;
          setItemChoice(items.factionId, item, event.target.checked);
          itemSettingsChanged();
        } else if (event.target.hasAttribute("data-nfh-oc-spawn-plan")) {
          setStaffPrefs({ spawnPlan: event.target.checked });
        } else if (event.target.hasAttribute("data-nfh-oc-hint")) {
          setHintShown(event.target.checked);
        } else if (event.target.hasAttribute("data-nfh-oc-weights")) {
          const current2 = ocConfigStore.data;
          if (!current2 || !current2.faction_id) return;
          setWeightsPref({ show: event.target.checked, factionId: current2.faction_id });
        } else if (flag) {
          setStaffPrefs({ show: { ...getStaffPrefs().show, [flag]: event.target.checked } });
        } else if (limit) {
          setStaffPrefs({ [limit]: parseOverride(event.target.value, 1, limit === "levelGap" ? 9 : 168) });
        } else {
          return;
        }
        scheduleRender2();
      });
      bar.addEventListener("click", (event) => {
        if (event.target.closest("[data-nfh-oc-settings-toggle]")) {
          settingsOpen = !settingsOpen;
          scheduleRender2();
          return;
        }
        if (event.target.closest("[data-nfh-oc-items-reset]")) {
          resetItemChoices();
          itemSettingsChanged();
          scheduleRender2();
          return;
        }
        if (event.target.closest("[data-nfh-oc-weights-reset]")) {
          setWeightsPref(null);
          scheduleRender2();
          return;
        }
        if (event.target.closest("[data-nfh-oc-spawn]")) {
          if (spawnState.busy) return;
          spawnState.busy = true;
          scheduleRender2();
          requestSpawn().then((outcome) => {
            spawnState.busy = false;
            spawnState.message = outcome.message;
            spawnState.error = !outcome.ok;
            scheduleRender2();
          });
          return;
        }
        if (!event.target.closest("[data-nfh-oc-show]")) return;
        const best = document.querySelector(`${CRIMES_ROOT_SELECTOR} .nfh-oc-pick--best`);
        if (best) {
          best.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
        const list = document.querySelector(CRIMES_ROOT_SELECTOR);
        if (list) list.scrollIntoView({ behavior: "smooth", block: "end" });
      });
    }
  }
  function fineOffer(crime, index, rated, flags) {
    const slot = rated.slot;
    const details = { role: slot.name };
    if (slot.cpr !== null && slot.cpr !== void 0) details.cpr = Math.round(slot.cpr);
    if (rated.minCpr !== null && rated.minCpr !== void 0) details.required_cpr = Math.round(rated.minCpr);
    details.hours_until_role = Math.round(hoursUntilTurn(crime, index) * 10) / 10;
    return { playerId: slot.playerId, reason: REASON_FOR_FLAG[flags[0].flag] || "", crime: { id: crime.id, label: `${crime.name} L${crime.level || "?"} · ${slot.name}` }, details };
  }
  function scheduleRender2() {
    if (renderTimer) clearTimeout(renderTimer);
    renderTimer = setTimeout(() => {
      renderTimer = null;
      try {
        render5();
      } catch (error) {
        console.error("[NFH] OC Assistant failed to render:", error);
      }
    }, RENDER_DEBOUNCE_MS);
  }
  function isOwnMutation(mutation) {
    if (isSpawnPlanElement(mutation.target)) return true;
    const nodes = [...mutation.addedNodes, ...mutation.removedNodes];
    return nodes.length > 0 && nodes.every((node) => isOwnElement(node) || isSpawnPlanElement(node));
  }
  function watch2(root2) {
    if (observedRoot2 === root2 && root2.isConnected) return;
    if (observer3) observer3.disconnect();
    observedRoot2 = root2;
    if (!root2.dataset.nfhOcfBound) {
      root2.dataset.nfhOcfBound = "1";
      root2.addEventListener("click", (event) => {
        const button2 = event.target.closest("[data-nfh-ocf]");
        if (!button2) return;
        event.preventDefault();
        event.stopPropagation();
        try {
          openFineModal(JSON.parse(button2.getAttribute("data-nfh-ocf")));
        } catch (error) {
          console.error("[NFH] Could not open the OC fine form:", error);
        }
      });
    }
    observer3 = new MutationObserver((mutations) => {
      if (!isOwnFactionCrimesTab()) return;
      if (mutations.every(isOwnMutation)) return;
      scheduleRender2();
    });
    observer3.observe(root2, { childList: true, subtree: true });
    LogInfo("OC Assistant watching the crimes list");
  }
  function init4() {
    if (!isOwnFactionCrimesTab()) return;
    if (!subscribed) {
      subscribed = true;
      ocConfigStore.subscribe(() => scheduleRender2());
      onItemSettingsChange(() => scheduleRender2());
    }
    waitForElm(CRIMES_ROOT_SELECTOR).then((root2) => {
      watch2(root2);
      scheduleRender2();
    });
  }
  var organized_crimes_default = { name: "organized-crimes", pages: [PageType.FactionCrimes], init: init4 };
  var INFO_ROWS = ".basic-information .info-table li";
  var FACTION_LINK = ".basic-information .info-table a[href^='/factions.php?step=profile&ID=']";
  function waitBriefly2(selector, ms) {
    return Promise.race([waitForElm(selector), new Promise((resolve) => setTimeout(() => resolve(null), ms))]);
  }
  async function profileFaction2() {
    if (!await waitBriefly2(INFO_ROWS, 15e3)) return null;
    if (!await waitBriefly2(FACTION_LINK, 2e3)) return null;
    return getProfileFaction();
  }
  function familyDetail(faction) {
    return [faction.name, faction.position, faction.days ? `${faction.days.toLocaleString("en-US")} days in faction` : null].filter(Boolean).map(escapeHtml).join(" · ");
  }
  async function updateFamily() {
    if (!IsPage(PageType.Profile)) return;
    const playerId = getPlayerId();
    const faction = await profileFaction2();
    if (playerId !== getPlayerId()) return;
    if (!faction || !SettingsManager.isFamilyMarked() || isFamilyFaction(faction.id) !== true) {
      setSection("family", null);
      return;
    }
    const detail = familyDetail(faction);
    setSection("family", { order: 0, flagged: true, message: { tone: "success", html: `<b>${BRAND.member}</b>${detail ? `<span>${detail}</span>` : ""}`, keepInCompact: true } });
  }
  onUserRoleRefreshed(() => updateFamily());
  onSettingsChanged(() => updateFamily());
  var PLACEMENTS = [["under", "Under the user information"], ["above", "Above the user information"]];
  var VIEWS = [["full", "Full"], ["compact", "Compact"], ["auto", "Compact unless flagged"]];
  registerSettings(toggleSettings);
  function redrawIfOpen() {
    const host = settingsHost();
    if (host && !host.hidden) host.innerHTML = settingsHtml2();
  }
  onUserRoleRefreshed(redrawIfOpen);
  onPermissionsRefreshed(redrawIfOpen);
  function toggleSettings() {
    const host = settingsHost();
    if (!host) return;
    if (!host.hidden) {
      host.hidden = true;
      host.replaceChildren();
      return;
    }
    host.innerHTML = settingsHtml2();
    host.hidden = false;
    host.querySelector("select, input")?.focus();
  }
  function options(list, chosen) {
    return list.map(([value, label]) => `<option value="${value}"${value === chosen ? " selected" : ""}>${escapeHtml(label)}</option>`).join("");
  }
  function check({ key, label, hint, checked, locked, className = "" }) {
    return `<label class="nfh-pp-check ${className}"${locked ? ` title="${escapeHtml(hint)}"` : ""}>
    <input type="checkbox" data-pps="${key}"${checked ? " checked" : ""}${locked ? " disabled" : ""}>
    <span><span class="nfh-pp-check__label">${escapeHtml(label)}</span>${hint ? `<span class="nfh-pp-hint${locked ? " nfh-setting-note" : ""}">${escapeHtml(hint)}</span>` : ""}</span>
  </label>`;
  }
  function settingsHtml2() {
    const permissions = cachedPermissions() || [];
    const sections2 = panelSections(check);
    if (permissions.includes(FINE_PERMISSION) && allowed("oc.fines")) {
      sections2.push(check({ key: "section:ocFines", label: "OC fines", hint: "On your own faction's members", checked: SettingsManager.isSectionOn("ocFines") }));
    }
    return `<div class="nfh-block nfh-pp-settings-block" role="group" aria-label="Panel settings">
    <div class="nfh-block__head">Panel settings</div>
    <div class="nfh-pp-group">Panel</div>
    <label class="nfh-pp-setting"><span>Where it goes</span><select class="nfh-input" data-pps="placement">${options(PLACEMENTS, SettingsManager.getPanelPlacement())}</select></label>
    <label class="nfh-pp-setting"><span><span class="nfh-pp-check__label">Open the panel as</span><span class="nfh-pp-hint">${escapeHtml(viewHint)}</span></span><select class="nfh-input" data-pps="view">${options(VIEWS, SettingsManager.getPanelView())}</select></label>
    ${check({ key: "remember", label: "Remember which sections I collapse", checked: SettingsManager.isRememberCollapsed() })}
    ${sections2.length ? `<div class="nfh-pp-group">Sections</div>${sections2.join("")}` : ""}
    <div class="nfh-pp-group">Family</div>
    ${check({ key: "familyMark", label: "Mark family members on their profile", checked: SettingsManager.isFamilyMarked() })}
    ${panelFamilySettings(check)}
    ${panelExtraSettings(check)}
    <div class="nfh-block__actions"><button type="button" class="torn-btn" data-pps="done">Done</button></div>
  </div>`;
  }
  function onChange2(event) {
    const control = event.target.closest("[data-pps]");
    if (!control) return;
    const key = control.dataset.pps;
    const on = control.checked;
    if (key === "placement") SettingsManager.setPanelPlacement(control.value);
    else if (key === "view") SettingsManager.setPanelView(control.value);
    else if (key === "remember") SettingsManager.setRememberCollapsed(on);
    else if (key === "familyMark") SettingsManager.setFamilyMarked(on);
    else if (key.startsWith("section:")) SettingsManager.setSectionOn(key.slice(8), on);
    else if (!onPanelSetting(key, on)) return;
    SettingsManager.changed();
    refreshPanel();
  }
  document.addEventListener("change", (event) => {
    if (event.target.closest(".nfh-pp-settings")) onChange2(event);
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest('.nfh-pp-settings [data-pps="done"]')) return;
    const host = settingsHost();
    if (host) {
      host.hidden = true;
      host.replaceChildren();
    }
  });
  var profile_panel_default = { name: "profile-panel", pages: [PageType.Profile], init: updateFamily };
  var initTokenCapture = null;
  var features = [profile_panel_default, faction_buttons_default, { ...chain_watch_default, requires: "chain.watch" }, { ...oc_fines_default, requires: "oc.fines" }, { ...organized_crimes_default, requires: "oc.assistant" }, { ...oc_items_default, requires: "oc.assistant" }, { ...kick_risk_default, requires: "faction.monitor" }];
  var stores2 = [ocConfigStore];
  var styles_default = ':root {\n    --nfh-bg: #1a1a1a;\n    --nfh-text: #ffffff;\n    --nfh-section-bg: #2a2a2a;\n    --nfh-container-bg: #222;\n    --nfh-btn-bg: #333;\n    --nfh-btn-hover: #444;\n    --nfh-border: #444;\n    --nfh-list-key: #b0b0b0;\n    --nfh-hidden-count: #999;\n\n        --nfh-gutter: #1c1c1c;\n    --nfh-block-border: #0e0e0e;\n    --nfh-row-bg: #333;\n    --nfh-row-alt-bg: #2d2d2d;\n    --nfh-label-bg: #2a2a2a;\n    --nfh-sep: #222;\n    --nfh-sub-bg: linear-gradient(180deg, #454545 0%, #393939 100%);\n    --nfh-sub-fg: #e2e2e2;\n    --nfh-fg: #ddd;\n    --nfh-muted: #a8a8a8;\n    --nfh-link: #8cc4e8;\n    --nfh-input-bg: #262626;\n    --nfh-input-border: #4a4a4a;\n    --nfh-good: #93c947;\n    --nfh-mid: #e3a92c;\n    --nfh-low: #f07f6c;\n    --nfh-track: #1b1b1b;\n    --nfh-track-border: #0d0d0d;\n    --nfh-stripes: repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.13) 0 4px, rgba(255, 255, 255, 0) 4px 8px);\n    --nfh-fill-good: var(--nfh-stripes), linear-gradient(180deg, #a9d95e 0%, #679b1d 100%);\n    --nfh-fill-mid: var(--nfh-stripes), linear-gradient(180deg, #f3c552 0%, #c48510 100%);\n    --nfh-fill-low: var(--nfh-stripes), linear-gradient(180deg, #f08a76 0%, #b83a2c 100%);\n    --nfh-msg-border: #151515;\n    --nfh-danger-bg: #3b2523;\n    --nfh-danger-mark: #b83a2c;\n    --nfh-danger-fg: #f4c1b8;\n    --nfh-info-bg: #1c3332;\n    --nfh-info-mark: #1d8a85;\n    --nfh-info-fg: #aee5e1;\n    --nfh-success-bg: #263519;\n    --nfh-success-mark: #5c8c14;\n    --nfh-success-fg: #d3eaa9;\n    --nfh-warning-bg: #3a2f14;\n    --nfh-warning-mark: #b07d0a;\n    --nfh-warning-fg: #f3d58a;\n    --nfh-btn-bg-grad: linear-gradient(180deg, #111 0%, #555 25%, #333 60%, #333 78%, #111 100%);\n    --nfh-btn-fg: #eee;\n    --nfh-btn-border: #111;\n    --nfh-btn-shadow: 0 0 5px #000;\n    --nfh-tried-bg: #2e2338;\n    --nfh-tried-mark: #8a5cc2;\n    --nfh-tried-fg: #dcc8f4;\n}\n\nbody:not(.dark-mode) {\n    --nfh-bg: #f5f5f5;\n    --nfh-text: #333333;\n    --nfh-section-bg: #ffffff;\n    --nfh-container-bg: #eaeaea;\n    --nfh-btn-bg: #dddddd;\n    --nfh-btn-hover: #cccccc;\n    --nfh-border: #cccccc;\n    --nfh-list-key: #666666;\n    --nfh-hidden-count: #666666;\n\n        --nfh-gutter: #dedede;\n    --nfh-block-border: #c2c2c2;\n    --nfh-row-bg: #fff;\n    --nfh-row-alt-bg: #f6f6f6;\n    --nfh-label-bg: #f2f2f2;\n    --nfh-sep: #dcdcdc;\n    --nfh-sub-bg: linear-gradient(180deg, #fdfdfd 0%, #e3e3e3 100%);\n    --nfh-sub-fg: #333;\n    --nfh-fg: #333;\n    --nfh-muted: #666;\n    --nfh-link: #006699;\n    --nfh-input-bg: #fff;\n    --nfh-input-border: #c4c4c4;\n    --nfh-good: #3b7600;\n    --nfh-mid: #946300;\n    --nfh-low: #b8321f;\n    --nfh-track: #e4e4e4;\n    --nfh-track-border: #b9b9b9;\n    --nfh-stripes: repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.18) 0 4px, rgba(255, 255, 255, 0) 4px 8px);\n    --nfh-fill-good: var(--nfh-stripes), linear-gradient(180deg, #9ccd4f 0%, #5c8c14 100%);\n    --nfh-fill-mid: var(--nfh-stripes), linear-gradient(180deg, #f0bd45 0%, #b97a0a 100%);\n    --nfh-fill-low: var(--nfh-stripes), linear-gradient(180deg, #ee8270 0%, #b3301f 100%);\n    --nfh-msg-border: #d2d2d2;\n    --nfh-danger-bg: #fcebe8;\n    --nfh-danger-mark: #b83a2c;\n    --nfh-danger-fg: #76200f;\n    --nfh-info-bg: #e2f3f2;\n    --nfh-info-mark: #1d8a85;\n    --nfh-info-fg: #0d5350;\n    --nfh-success-bg: #eef6de;\n    --nfh-success-mark: #5c8c14;\n    --nfh-success-fg: #35520a;\n    --nfh-warning-bg: #fdf3d7;\n    --nfh-warning-mark: #b07d0a;\n    --nfh-warning-fg: #5c4300;\n    --nfh-btn-bg-grad: linear-gradient(180deg, #dedede 0%, #f7f7f7 25%, #cfcfcf 60%, #e7e7e7 78%, #d9d9d9 100%);\n    --nfh-btn-fg: #555;\n    --nfh-btn-border: #aaa;\n    --nfh-btn-shadow: 0 1px 0 #fff;\n    --nfh-tried-bg: #f0e6fa;\n    --nfh-tried-mark: #7b4bb5;\n    --nfh-tried-fg: #4a2a73;\n}\n\n\n.nfh-panel {\n    container-type: inline-size;\n    margin-top: 10px;\n    border-radius: 5px;\n    overflow: hidden;\n    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);\n    color: var(--nfh-fg);\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-panel__title {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: 8px;\n    padding-right: 0 !important;\n}\n\n.nfh-panel__tools {\n    display: flex;\n    align-items: center;\n    font-weight: normal;\n}\n\n.nfh-panel__body {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    padding: 8px;\n    background: var(--nfh-gutter);\n}\n\n.nfh-icon-btn {\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    min-width: 34px;\n    height: 30px;\n    padding: 0 8px;\n    border: 0;\n    background: transparent;\n    color: #e0e0e0;\n    font: inherit;\n    cursor: pointer;\n}\n\n.nfh-icon-btn:hover,\n.nfh-icon-btn:focus-visible {\n    color: #fff;\n    background: rgba(255, 255, 255, 0.08);\n}\n\n.nfh-flow {\n    display: grid;\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    gap: 8px;\n    align-items: start;\n}\n\n.nfh-flow--single {\n    grid-template-columns: minmax(0, 1fr);\n}\n\n.nfh-flow__col {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    min-width: 0;\n}\n\n.nfh-flow__col:empty {\n    display: none;\n}\n\n@container (max-width: 600px) {\n    .nfh-flow {\n        grid-template-columns: minmax(0, 1fr);\n    }\n}\n\n.nfh-block {\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    overflow: hidden;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-block__head {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: 8px;\n    box-sizing: border-box;\n    width: 100%;\n    min-height: 30px;\n    padding: 0 10px;\n    border: 0;\n    border-bottom: 1px solid var(--nfh-sep);\n    background: var(--nfh-sub-bg);\n    color: var(--nfh-sub-fg);\n    font: bold 13px Arial, Helvetica, sans-serif;\n    text-align: left;\n}\n\n.nfh-block__head--toggle {\n    min-height: 34px;\n    cursor: pointer;\n}\n\n.nfh-block__head--toggle::after {\n    content: "";\n    width: 7px;\n    height: 7px;\n    margin: 0 2px 3px 6px;\n    border-right: 2px solid currentColor;\n    border-bottom: 2px solid currentColor;\n    transform: rotate(45deg);\n}\n\n.nfh-block__head--toggle[aria-expanded="false"]::after {\n    margin-bottom: 0;\n    transform: rotate(-45deg);\n}\n\n.nfh-block__head--toggle[aria-expanded="false"] {\n    border-bottom: 0;\n}\n\n.nfh-block__meta {\n    margin-left: auto;\n    font-size: 12px;\n    font-weight: normal;\n    color: var(--nfh-muted);\n}\n\n.nfh-block__body {\n    padding: 8px 10px;\n}\n\n.nfh-block__actions {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 10px;\n    padding: 8px 10px;\n}\n\n.nfh-row {\n    display: grid;\n    grid-template-columns: 104px minmax(0, 1fr);\n    border-bottom: 1px solid var(--nfh-sep);\n}\n\n.nfh-row--wide-label {\n    grid-template-columns: 150px minmax(0, 1fr);\n}\n\n.nfh-row__label {\n    padding: 6px 10px;\n    background: var(--nfh-label-bg);\n    color: var(--nfh-muted);\n    font-weight: bold;\n}\n\n.nfh-row__value {\n    padding: 6px 10px;\n    min-width: 0;\n    overflow-wrap: anywhere;\n}\n\n.nfh-table {\n    display: grid;\n}\n\n.nfh-table > * {\n    display: contents;\n}\n\n.nfh-table > * > * {\n    padding: 6px 8px;\n    border-bottom: 1px solid var(--nfh-sep);\n    min-width: 0;\n}\n\n.nfh-table__head > * {\n    padding-top: 5px;\n    padding-bottom: 5px;\n    background: var(--nfh-label-bg);\n    color: var(--nfh-muted);\n    font-weight: bold;\n}\n\n.nfh-num {\n    text-align: right;\n    font-variant-numeric: tabular-nums;\n}\n\n.nfh-facts {\n    display: flex;\n    flex-wrap: wrap;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    overflow: hidden;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-fact {\n    display: flex;\n    flex: 1 1 120px;\n    flex-direction: column;\n    padding: 7px 10px;\n    border-right: 1px solid var(--nfh-sep);\n}\n\n.nfh-fact:last-child {\n    border-right: 0;\n}\n\n.nfh-fact__label {\n    font-size: 11px;\n    font-weight: bold;\n    color: var(--nfh-muted);\n}\n\n.nfh-fact--action {\n    flex: 0 0 auto;\n    flex-direction: row;\n    align-items: center;\n}\n\n.nfh-msg {\n    display: flex;\n    border: 1px solid var(--nfh-msg-border);\n    border-radius: 5px;\n    overflow: hidden;\n}\n\n.nfh-msg__mark {\n    display: flex;\n    flex: none;\n    align-items: center;\n    justify-content: center;\n    width: 30px;\n    color: #fff;\n}\n\n.nfh-msg__text {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 2px 12px;\n    padding: 7px 10px;\n}\n\n.nfh-msg--danger { background: var(--nfh-danger-bg); color: var(--nfh-danger-fg); }\n.nfh-msg--danger .nfh-msg__mark { background: var(--nfh-danger-mark); }\n.nfh-msg--info { background: var(--nfh-info-bg); color: var(--nfh-info-fg); }\n.nfh-msg--info .nfh-msg__mark { background: var(--nfh-info-mark); }\n.nfh-msg--success { background: var(--nfh-success-bg); color: var(--nfh-success-fg); }\n.nfh-msg--success .nfh-msg__mark { background: var(--nfh-success-mark); }\n.nfh-msg--warning { background: var(--nfh-warning-bg); color: var(--nfh-warning-fg); }\n.nfh-msg--warning .nfh-msg__mark { background: var(--nfh-warning-mark); }\n\n.nfh-tag {\n    display: inline-flex;\n    align-items: center;\n    gap: 4px;\n    padding: 2px 7px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 4px;\n    background: var(--nfh-row-bg);\n    color: var(--nfh-fg);\n    font-size: 11px;\n    line-height: 14px;\n    white-space: nowrap;\n}\n\n.nfh-tag--danger { background: var(--nfh-danger-bg); color: var(--nfh-danger-fg); border-color: var(--nfh-danger-mark); }\n.nfh-tag--info { background: var(--nfh-info-bg); color: var(--nfh-info-fg); border-color: var(--nfh-info-mark); }\n.nfh-tag--success { background: var(--nfh-success-bg); color: var(--nfh-success-fg); border-color: var(--nfh-success-mark); }\n.nfh-tag--warning { background: var(--nfh-warning-bg); color: var(--nfh-warning-fg); border-color: var(--nfh-warning-mark); }\n\n.nfh-good { color: var(--nfh-good); }\n.nfh-mid { color: var(--nfh-mid); }\n.nfh-low { color: var(--nfh-low); }\n.nfh-muted { color: var(--nfh-muted); }\n\n.nfh-meters {\n    display: flex;\n    flex-direction: column;\n    gap: 7px;\n    padding: 8px 10px;\n    border: 1px solid var(--nfh-sep);\n    border-radius: 5px;\n    background: var(--nfh-label-bg);\n}\n\n.nfh-meter {\n    display: grid;\n    grid-template-columns: 78px minmax(0, 1fr) 26px;\n    align-items: center;\n    gap: 8px;\n}\n\n.nfh-meter__label {\n    color: var(--nfh-muted);\n    font-weight: bold;\n}\n\n.nfh-meter__track {\n    display: block;\n    height: 10px;\n    border: 1px solid var(--nfh-track-border);\n    border-radius: 3px;\n    background: var(--nfh-track);\n    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.45);\n    overflow: hidden;\n}\n\n.nfh-meter__fill {\n    display: block;\n    height: 100%;\n    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);\n}\n\n.nfh-meter__fill--good { background: var(--nfh-fill-good); }\n.nfh-meter__fill--mid { background: var(--nfh-fill-mid); }\n.nfh-meter__fill--low { background: var(--nfh-fill-low); }\n\n.nfh-meter__value {\n    text-align: right;\n    font-variant-numeric: tabular-nums;\n}\n\n.nfh-field {\n    display: flex;\n    flex-direction: column;\n    gap: 4px;\n}\n\n.nfh-field__label {\n    color: var(--nfh-muted);\n}\n\n.nfh-input {\n    box-sizing: border-box;\n    width: 100%;\n    min-height: 30px;\n    padding: 5px 7px;\n    border: 1px solid var(--nfh-input-border);\n    border-radius: 4px;\n    background: var(--nfh-input-bg);\n    color: var(--nfh-fg);\n    font: 12px Arial, Helvetica, sans-serif;\n}\n\ntextarea.nfh-input {\n    resize: vertical;\n}\n\n.nfh-link-btn {\n    padding: 0;\n    border: 0;\n    background: none;\n    color: var(--nfh-link);\n    font: inherit;\n    cursor: pointer;\n}\n\n.nfh-link-btn:hover,\n.nfh-link-btn:focus-visible {\n    text-decoration: underline;\n}\n\n.nfh-msg .nfh-link-btn,\n.nfh-msg a:not(.nfh-cw-btn) {\n    color: inherit;\n    text-decoration: underline;\n    white-space: nowrap;\n}\n\n.nfh-link {\n    color: var(--nfh-link);\n}\n\n.nfh-sr-only {\n    position: absolute;\n    width: 1px;\n    height: 1px;\n    margin: -1px;\n    padding: 0;\n    overflow: hidden;\n    clip: rect(0 0 0 0);\n    white-space: nowrap;\n    border: 0;\n}\n\n.nfh-floating {\n    position: fixed;\n    z-index: 100000;\n    max-width: min(420px, calc(100vw - 16px));\n    max-height: calc(100vh - 16px);\n    overflow: auto;\n}\n\n\n.nfh-pp {\n    clear: both;\n}\n\n.nfh-pp [hidden],\n.nfh-overlay [hidden] {\n    display: none !important;\n}\n\n.nfh-pp-messages {\n    display: grid;\n    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));\n    gap: 8px;\n}\n\n.nfh-pp-messages:empty {\n    display: none;\n}\n\n.nfh-panel--compact .nfh-pp-facts,\n.nfh-panel--compact .nfh-pp-flow,\n.nfh-panel--compact .nfh-pp-msg:not(.nfh-pp-msg--keep) {\n    display: none !important;\n}\n\n.nfh-pp-compact {\n    display: flex;\n    flex-direction: column;\n    gap: 6px;\n}\n\n.nfh-pp-tags {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 6px;\n}\n\n.nfh-pp-tags .nfh-tag {\n    padding: 3px 8px;\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-pp-line {\n    padding: 6px 10px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 4px;\n    background: var(--nfh-row-bg);\n    white-space: nowrap;\n    overflow: hidden;\n    text-overflow: ellipsis;\n}\n\n.nfh-pp .nfh-block__head--toggle {\n    min-height: 34px;\n}\n\n.nfh-pp-group {\n    display: flex;\n    align-items: center;\n    min-height: 28px;\n    padding: 0 10px;\n    border-top: 6px solid var(--nfh-gutter);\n    border-bottom: 1px solid var(--nfh-sep);\n    background: var(--nfh-sub-bg);\n    color: var(--nfh-sub-fg);\n    font-size: 13px;\n    font-weight: bold;\n}\n\n.nfh-pp-setting {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: 10px;\n    padding: 8px 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n}\n\n.nfh-pp-setting .nfh-input {\n    width: auto;\n    max-width: 60%;\n}\n\n.nfh-pp-check {\n    display: flex;\n    align-items: flex-start;\n    gap: 8px;\n    padding: 8px 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n    cursor: pointer;\n}\n\n.nfh-pp-check input {\n    flex: none;\n    width: 16px;\n    height: 16px;\n    margin: 0;\n}\n\n.nfh-pp-check__label {\n    display: block;\n}\n\n.nfh-pp-hint {\n    display: block;\n    font-size: 11px;\n    color: var(--nfh-muted);\n}\n\n.nfh-pp-categories {\n    display: grid;\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n}\n\n.nfh-pp-categories .nfh-pp-check {\n    border-bottom: 0;\n}\n\n.nfh-pp-note {\n    padding: 8px 10px;\n    border-top: 1px solid var(--nfh-sep);\n}\n\n\n.nfh-overlay {\n    position: fixed;\n    inset: 0;\n    z-index: 100000;\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    padding: 16px;\n    background: rgba(0, 0, 0, 0.6);\n}\n\n.nfh-dialog {\n    width: min(480px, 100%);\n    margin-top: 0;\n}\n\n.nfh-dialog__text p {\n    margin: 0 0 8px;\n}\n\n.nfh-dialog__list {\n    margin: 0;\n    padding-left: 18px;\n}\n\n.nfh-dialog__list li {\n    display: list-item;\n    margin-bottom: 4px;\n    list-style: disc;\n}\n\n.nfh-dialog__actions {\n    justify-content: flex-end;\n}\n\n@container (max-width: 600px) {\n    .nfh-pp-categories {\n        grid-template-columns: minmax(0, 1fr);\n    }\n\n    .nfh-pp-setting {\n        flex-direction: column;\n        align-items: stretch;\n    }\n\n    .nfh-pp-setting .nfh-input {\n        max-width: none;\n    }\n\n    .nfh-pp .nfh-block__head--toggle {\n        min-height: 38px;\n    }\n\n    .nfh-rn-attempts {\n        grid-template-columns: 84px minmax(0, 1fr) 34px auto;\n    }\n\n    .nfh-rn-attempt > :nth-child(3) {\n        display: none;\n    }\n\n    .nfh-rs-drivers {\n        margin-left: 0;\n    }\n}\n\n\n.nfh-cw {\n    --nfh-cw-accent: var(--nfh-good);\n    --nfh-cw-warn: var(--nfh-mid);\n    --nfh-cw-muted: var(--nfh-muted);\n    --nfh-cw-empty: var(--nfh-low);\n    container-type: inline-size;\n    clear: both;\n    margin-top: 10px;\n    border-radius: 5px;\n    overflow: hidden;\n    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);\n    background: var(--nfh-gutter);\n    color: var(--nfh-fg);\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-cw [hidden] {\n    display: none !important;\n}\n\n.nfh-cw a {\n    color: var(--nfh-link);\n    text-decoration: none;\n}\n\n.nfh-cw a:hover {\n    text-decoration: underline;\n}\n\n.nfh-cw-bar {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 4px 8px;\n    min-height: 30px;\n    padding: 0 6px 0 10px;\n    background: linear-gradient(180deg, #555 0%, #333 100%);\n    color: #e6e6e6;\n}\n\n.nfh-cw-bar a {\n    color: #e6e6e6;\n}\n\n.nfh-cw-toggle {\n    display: flex;\n    align-items: center;\n    gap: 6px;\n    padding: 0;\n    border: 0;\n    background: none;\n    color: #fff;\n    font: bold 12px Arial, Helvetica, sans-serif;\n    text-shadow: 0 0 2px rgba(0, 0, 0, 0.65);\n    white-space: nowrap;\n    cursor: pointer;\n}\n\n.nfh-cw-toggle:disabled {\n    cursor: default;\n}\n\n.nfh-cw-caret {\n    display: inline-block;\n    width: 10px;\n    color: #ccc;\n}\n\n.nfh-cw-title,\n.nfh-cw-muted {\n    color: var(--nfh-muted);\n}\n\n.nfh-cw-bar .nfh-cw-title,\n.nfh-cw-bar .nfh-cw-muted {\n    color: #c8c8c8;\n}\n\n.nfh-cw-title {\n    font-weight: normal;\n    white-space: nowrap;\n}\n\n.nfh-cw-status {\n    flex: 1;\n    min-width: 0;\n    color: #e6e6e6;\n}\n\n.nfh-cw-status[data-action] {\n    cursor: pointer;\n}\n\n.nfh-cw--attn .nfh-cw-status {\n    color: #f3d58a;\n    font-weight: bold;\n}\n\n.nfh-cw--in .nfh-cw-status {\n    color: #c5e88f;\n}\n\n.nfh-cw-need,\n.nfh-cw-error {\n    color: var(--nfh-low);\n}\n\n.nfh-cw-ok {\n    color: var(--nfh-good);\n}\n\n.nfh-cw-bar .nfh-cw-need,\n.nfh-cw-bar .nfh-cw-error {\n    color: #ffb4a6;\n}\n\n.nfh-cw-bar .nfh-cw-ok {\n    color: #c5e88f;\n}\n\n.nfh-cw-actions,\n.nfh-cw-detail-actions {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px 10px;\n}\n\n.nfh-cw .is-busy {\n    opacity: 0.6;\n    pointer-events: none;\n}\n\n.nfh-cw-btn,\n.nfh-btn {\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    box-sizing: border-box;\n    height: 24px;\n    padding: 0 9px;\n    border: 1px solid var(--nfh-btn-border);\n    border-radius: 5px;\n    background: var(--nfh-btn-bg-grad);\n    color: var(--nfh-btn-fg);\n    text-shadow: var(--nfh-btn-shadow);\n    font: 13px "Fjalla One", Arial, sans-serif;\n    letter-spacing: 0.02em;\n    white-space: nowrap;\n    text-decoration: none;\n    cursor: pointer;\n}\n\n.nfh-cw-btn:hover,\n.nfh-cw-btn:focus-visible,\n.nfh-btn:hover,\n.nfh-btn:focus-visible {\n    filter: brightness(1.12);\n    text-decoration: none;\n}\n\n.nfh-cw-btn:disabled,\n.nfh-btn:disabled {\n    opacity: 0.55;\n    cursor: default;\n    filter: none;\n}\n\n.nfh-cw-bar .nfh-cw-btn,\n.nfh-panel__title .nfh-btn {\n    border-color: #111;\n    background: linear-gradient(180deg, #111 0%, #555 25%, #333 60%, #333 78%, #111 100%);\n    color: #eee;\n    text-shadow: 0 0 5px #000;\n}\n\n.nfh-cw-btn--primary,\n.nfh-btn--primary {\n    box-shadow: inset 0 0 0 1px var(--nfh-success-mark);\n}\n\n.nfh-cw a.nfh-cw-btn {\n    color: var(--nfh-btn-fg);\n}\n\n.nfh-cw-bar a.nfh-cw-btn {\n    color: #eee;\n}\n\n.nfh-cw-chip {\n    display: inline-flex;\n    align-items: center;\n    height: 22px;\n    padding: 0 8px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 4px;\n    background: var(--nfh-row-bg);\n    color: var(--nfh-fg);\n    font: 11px Arial, Helvetica, sans-serif;\n    white-space: nowrap;\n    cursor: pointer;\n}\n\n.nfh-cw-bar .nfh-cw-chip {\n    border-color: #666;\n    background: rgba(255, 255, 255, 0.08);\n    color: #e6e6e6;\n}\n\n.nfh-cw-chip.is-armed,\n.nfh-cw-bar .nfh-cw-chip.is-armed {\n    border-color: #5c8c14;\n    background: #263519;\n    color: #d3eaa9;\n}\n\n.nfh-cw-chip:hover {\n    filter: brightness(1.15);\n}\n\n.nfh-cw-picker,\n.nfh-cw-settings select,\n.nfh-cw-bar select,\n.nfh-cw-input {\n    box-sizing: border-box;\n    height: 26px;\n    padding: 0 6px;\n    border: 1px solid var(--nfh-input-border);\n    border-radius: 4px;\n    background: var(--nfh-input-bg);\n    color: var(--nfh-fg);\n    font: 12px Arial, Helvetica, sans-serif;\n}\n\n.nfh-cw-bar select,\n.nfh-cw-bar .nfh-cw-picker {\n    max-width: 180px;\n    border-color: #111;\n    background: #2a2a2a;\n    color: #eee;\n}\n\n.nfh-cw-settings,\n.nfh-cw-panel {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    padding: 8px;\n    background: var(--nfh-gutter);\n}\n\n.nfh-cw-cols {\n    display: grid;\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    gap: 8px;\n    align-items: start;\n}\n\n@container (max-width: 600px) {\n    .nfh-cw-cols {\n        grid-template-columns: minmax(0, 1fr);\n    }\n}\n\n.nfh-cw-settings-row,\n.nfh-cw-footer {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 8px 14px;\n    padding: 8px 10px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-cw-settings label,\n.nfh-cw-footer label {\n    display: inline-flex;\n    align-items: center;\n    gap: 6px;\n    white-space: nowrap;\n}\n\n.nfh-cw-settings input[type="range"] {\n    width: 80px;\n}\n\n.nfh-cw-settings input[type="color"] {\n    width: 30px;\n    height: 22px;\n    padding: 0;\n    border: 1px solid var(--nfh-input-border);\n    background: none;\n}\n\n.nfh-cw-time {\n    width: 52px;\n    text-align: center;\n}\n\n.nfh-cw-input.is-invalid {\n    border-color: var(--nfh-low);\n}\n\n.nfh-cw-settings .nfh-cw-need,\n.nfh-cw-help {\n    padding: 7px 10px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-cw-help {\n    color: var(--nfh-muted);\n}\n\n.nfh-cw-section {\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    overflow: hidden;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-cw-heading {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: 8px;\n    min-height: 30px;\n    padding: 0 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n    background: var(--nfh-sub-bg);\n    color: var(--nfh-sub-fg);\n    font: bold 13px Arial, Helvetica, sans-serif;\n}\n\n.nfh-cw-heading .nfh-cw-muted {\n    font: 12px Arial, Helvetica, sans-serif;\n    color: var(--nfh-muted);\n}\n\n.nfh-cw-section-body {\n    padding: 8px 10px;\n}\n\n.nfh-cw-roster-row {\n    display: grid;\n    grid-template-columns: 64px 74px minmax(0, 1fr);\n    align-items: baseline;\n    gap: 8px;\n    margin: 0 -10px;\n    padding: 6px 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n}\n\n.nfh-cw-roster-row:first-child {\n    margin-top: -8px;\n}\n\n.nfh-cw-roster-row:last-child {\n    margin-bottom: -8px;\n    border-bottom: 0;\n}\n\n.nfh-cw-roster-when {\n    color: var(--nfh-muted);\n    font-weight: bold;\n}\n\n.nfh-cw-roster-row.is-now .nfh-cw-roster-when {\n    color: var(--nfh-good);\n}\n\n.nfh-cw-roster-time {\n    font-weight: bold;\n    font-variant-numeric: tabular-nums;\n}\n\n.nfh-cw-people {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px 14px;\n}\n\n.nfh-cw-person {\n    display: inline-flex;\n    align-items: center;\n    gap: 6px;\n}\n\n.nfh-cw-person::before {\n    content: "";\n    flex: none;\n    width: 7px;\n    height: 7px;\n    border: 1.5px solid var(--nfh-muted);\n    border-radius: 50%;\n}\n\n.nfh-cw-person--plain::before {\n    display: none;\n}\n\n.nfh-cw-person.is-present::before {\n    border-color: var(--nfh-good);\n    background: var(--nfh-good);\n}\n\n.nfh-cw-person.is-me > a,\n.nfh-cw-person.is-me > span:first-child {\n    font-weight: bold;\n}\n\n.nfh-cw-person .nfh-cw-btn {\n    height: 20px;\n    padding: 0 6px;\n    font-size: 11px;\n}\n\n.nfh-cw-tag {\n    display: inline-flex;\n    align-items: center;\n    padding: 1px 6px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 4px;\n    background: var(--nfh-row-bg);\n    font-size: 11px;\n    line-height: 14px;\n    white-space: nowrap;\n}\n\n.nfh-cw-tag--scheduled {\n    border-color: var(--nfh-success-mark);\n    background: var(--nfh-success-bg);\n    color: var(--nfh-success-fg);\n}\n\n.nfh-cw-tag--past_slot {\n    border-color: var(--nfh-warning-mark);\n    background: var(--nfh-warning-bg);\n    color: var(--nfh-warning-fg);\n}\n\n.nfh-cw-staff {\n    display: flex;\n    flex-direction: column;\n    gap: 6px;\n    margin-top: 8px;\n}\n\n.nfh-cw-search {\n    width: 100%;\n    height: 30px;\n}\n\n.nfh-cw-mine,\n.nfh-cw-day {\n    margin-bottom: 6px;\n}\n\n.nfh-cw-day-label {\n    display: block;\n    margin-bottom: 4px;\n    color: var(--nfh-muted);\n    font-weight: bold;\n}\n\n.nfh-cw-grid {\n    display: grid;\n    grid-template-columns: repeat(auto-fill, minmax(46px, 1fr));\n    gap: 4px;\n}\n\n.nfh-cw-slot {\n    display: flex;\n    flex-direction: column;\n    align-items: center;\n    padding: 3px 0;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 4px;\n    background: var(--nfh-label-bg);\n    color: var(--nfh-fg);\n    font: bold 12px Arial, Helvetica, sans-serif;\n    line-height: 14px;\n    cursor: pointer;\n}\n\n.nfh-cw-slot-fill {\n    font-size: 11px;\n    font-weight: normal;\n    color: var(--nfh-muted);\n}\n\n.nfh-cw-slot--empty .nfh-cw-slot-fill,\n.nfh-cw-slot--short .nfh-cw-slot-fill {\n    color: var(--nfh-mid);\n    font-weight: bold;\n}\n\n.nfh-cw-slot--full {\n    opacity: 0.8;\n}\n\n.nfh-cw-slot.is-now {\n    box-shadow: inset 0 0 0 2px var(--nfh-info-mark);\n}\n\n.nfh-cw-slot.is-mine {\n    border-color: var(--nfh-success-mark);\n    background: var(--nfh-success-bg);\n    color: var(--nfh-success-fg);\n    opacity: 1;\n}\n\n.nfh-cw-slot.is-mine .nfh-cw-slot-fill {\n    color: var(--nfh-success-fg);\n}\n\n.nfh-cw-slot.is-selected {\n    box-shadow: inset 0 0 0 2px var(--nfh-fg);\n}\n\n.nfh-cw-slot:hover {\n    filter: brightness(1.1);\n}\n\n.nfh-cw-detail {\n    display: flex;\n    flex-direction: column;\n    gap: 6px;\n    margin: 8px -10px -8px;\n    padding: 8px 10px;\n    border-top: 1px solid var(--nfh-sep);\n    background: var(--nfh-row-alt-bg);\n}\n\n.nfh-cw-link {\n    color: var(--nfh-link);\n}\n\n#nfh-chain-flash {\n    position: fixed;\n    inset: 0;\n    z-index: 99999;\n    pointer-events: none;\n    animation: nfh-chain-flash 2s steps(1, end) infinite;\n}\n\n@keyframes nfh-chain-flash {\n    0% { opacity: 1; }\n    50% { opacity: 0; }\n}\n\nbody.nfh-mark-wall .faction-war .members-list .your .user.name {\n    text-decoration: line-through !important;\n    cursor: not-allowed !important;\n}\n\nbody.nfh-mark-wall .faction-war .members-list .enemy .user.name {\n    color: #e53935 !important;\n}\n\nbody.nfh-mark-wall .faction-war .members-list .enemy .attack a {\n    display: inline-block;\n    animation: nfh-wall-ring 4s 0.7s ease-in-out infinite;\n}\n\n@keyframes nfh-wall-ring {\n    0%, 39%, 100% { transform: rotate(0); }\n    2% { transform: rotate(15deg); }\n    6% { transform: rotate(-15deg); color: #e53935; }\n    10% { transform: rotate(13deg); }\n    14% { transform: rotate(-12deg); }\n    18% { transform: rotate(10deg); }\n    22% { transform: rotate(-8deg); }\n    26% { transform: rotate(6deg); }\n    30% { transform: rotate(-4deg); }\n    34% { transform: rotate(2deg); }\n}\n\n@media (prefers-reduced-motion: reduce) {\n    body.nfh-mark-wall .faction-war .members-list .enemy .attack a {\n        animation: none;\n    }\n}\n\n\n\n.nfh-oc-bar {\n    container-type: inline-size;\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 8px 6px;\n    margin-bottom: 10px;\n    padding: 0 0 8px;\n    border-radius: 5px;\n    overflow: hidden;\n    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);\n    background:\n        linear-gradient(180deg, #555 0%, #333 100%) top / 100% 30px no-repeat,\n        var(--nfh-gutter);\n    color: var(--nfh-fg);\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-oc-bar-label {\n    order: 0;\n    flex: 1 1 auto;\n    display: flex;\n    align-items: center;\n    height: 30px;\n    padding-left: 10px;\n    color: #fff;\n    font-weight: bold;\n    text-shadow: 0 0 2px rgba(0, 0, 0, 0.65);\n}\n\n.nfh-oc-bar > .nfh-oc-bar-button {\n    order: 1;\n    margin-top: 0;\n}\n\n.nfh-oc-bar > .nfh-oc-bar-button:last-of-type {\n    margin-right: 6px;\n}\n\n.nfh-oc-bar > :where(:not(.nfh-oc-bar-label):not(.nfh-oc-bar-button)) {\n    order: 2;\n    flex: 1 1 100%;\n    box-sizing: border-box;\n    margin: 0 8px;\n    padding: 7px 10px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-oc-bar-text {\n    font-size: 13px;\n    line-height: 18px;\n}\n\n.nfh-oc-bar-muted {\n    color: var(--nfh-muted);\n}\n\n.nfh-oc-bar-button {\n    flex: none;\n    box-sizing: border-box;\n    height: 24px;\n    padding: 0 9px;\n    border: 1px solid #111;\n    border-radius: 5px;\n    background: linear-gradient(180deg, #111 0%, #555 25%, #333 60%, #333 78%, #111 100%);\n    color: #eee;\n    text-shadow: 0 0 5px #000;\n    font: 13px "Fjalla One", Arial, sans-serif;\n    letter-spacing: 0.02em;\n    white-space: nowrap;\n    cursor: pointer;\n}\n\n.nfh-oc-bar > :where(:not(.nfh-oc-bar-button)) .nfh-oc-bar-button {\n    border-color: var(--nfh-btn-border);\n    background: var(--nfh-btn-bg-grad);\n    color: var(--nfh-btn-fg);\n    text-shadow: var(--nfh-btn-shadow);\n}\n\n.nfh-oc-bar-button:hover {\n    filter: brightness(1.12);\n}\n\n.nfh-oc-min {\n    padding: 0 4px;\n    color: #ffffff;\n    font-size: 10px;\n    font-weight: 700;\n    line-height: 14px;\n    text-align: center;\n    white-space: nowrap;\n}\n\n.nfh-oc-min--ok {\n    background-color: #2e7d32;\n}\n\n.nfh-oc-min--below {\n    background-color: #c62828;\n}\n\n.nfh-oc-min--filled,\n.nfh-oc-min--weight {\n    background-color: #5f6368;\n}\n\n.nfh-oc-min-weight {\n    font-weight: 400;\n    opacity: 0.85;\n}\n\n.nfh-oc-pick {\n    position: relative;\n    border-radius: 5px;\n}\n\n.nfh-oc-pick--best {\n    box-shadow: 0 0 0 2px #9c4dcc;\n}\n\n.nfh-oc-pick--good {\n    box-shadow: 0 0 0 2px #1976d2;\n}\n\n.nfh-oc-tag {\n    padding: 2px 6px;\n    border-radius: 3px 3px 0 0;\n    color: #ffffff;\n    font-size: 11px;\n    font-weight: 700;\n    line-height: 15px;\n    text-align: center;\n}\n\n.nfh-oc-pick--best > .nfh-oc-tag {\n    background-color: #6a1b9a;\n}\n\n.nfh-oc-pick--good > .nfh-oc-tag {\n    background-color: #1565c0;\n}\n\n.nfh-script-panel {\n    margin: 10px 0;\n}\n\n.nfh-script-panel__version {\n    margin-left: 6px;\n    color: #c8c8c8;\n    font-weight: normal;\n    text-shadow: none;\n}\n\n.nfh-script-panel__update {\n    flex-direction: row;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px 10px;\n}\n\n.nfh-script-panel__links {\n    gap: 14px;\n}\n\n.nfh-debug-dialog {\n    width: min(640px, 100%);\n}\n\n.nfh-debug-text {\n    height: 280px;\n    font: 11px/15px Consolas, Menlo, monospace;\n    white-space: pre;\n}\n\n.nfh-debug-reference {\n    display: inline-block;\n    width: 90px;\n    min-height: 24px;\n    padding: 2px 6px;\n    font-weight: bold;\n    letter-spacing: 0.08em;\n    color: var(--nfh-fg) !important;\n    -webkit-text-fill-color: var(--nfh-fg);\n}\n\n.nfh-debug-actions {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    justify-content: flex-end;\n    gap: 10px 14px;\n}\n\n.nfh-debug-status {\n    flex: 1 1 auto;\n    color: var(--nfh-fg);\n}\n\n.nfh-oc-tag > .nfh-oc-flag {\n    margin: 2px -6px -2px;\n}\n\n.nfh-oc-flags {\n    display: flex;\n    flex-direction: column;\n}\n\n.nfh-oc-flag {\n    display: block;\n    padding: 0 4px;\n    color: #ffffff;\n    font-size: 10px;\n    font-weight: 700;\n    line-height: 14px;\n    text-align: center;\n    white-space: nowrap;\n}\n\n.nfh-oc-flag--unqualified {\n    background-color: #b71c1c;\n}\n\n.nfh-oc-flag--unproductive {\n    background-color: #8a5300;\n}\n\n.nfh-oc-flag--underlevel {\n    background-color: #1565c0;\n}\n\n.nfh-oc-bar-warning {\n    color: var(--nfh-low);\n}\n\n.nfh-oc-staff {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px;\n}\n\n.nfh-oc-bar > .nfh-oc-staff-panel {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    padding: 0;\n    border: 0;\n    background: none;\n}\n\n.nfh-oc-settings-group {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 8px 14px;\n    padding: 0 10px 8px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-oc-settings-heading {\n    flex: 1 1 100%;\n    display: flex;\n    align-items: center;\n    min-height: 30px;\n    margin: 0 -10px;\n    padding: 0 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n    background: var(--nfh-sub-bg);\n    color: var(--nfh-sub-fg);\n    font: bold 13px Arial, Helvetica, sans-serif;\n}\n\n.nfh-oc-settings-group > :first-child:not(.nfh-oc-settings-heading) {\n    margin-top: 8px;\n}\n\n.nfh-oc-link-button {\n    padding: 0;\n    border: none;\n    background: none;\n    color: var(--nfh-link);\n    font: inherit;\n    cursor: pointer;\n}\n\n.nfh-oc-link-button:hover {\n    text-decoration: underline;\n}\n\n.nfh-oc-staff-option {\n    display: inline-flex;\n    align-items: center;\n    gap: 5px;\n}\n\n.nfh-oc-staff-option .nfh-oc-flag {\n    border-radius: 3px;\n}\n\n.nfh-oc-staff-number {\n    width: 56px;\n    height: 26px;\n    box-sizing: border-box;\n    padding: 0 6px;\n    border: 1px solid var(--nfh-input-border);\n    border-radius: 4px;\n    background: var(--nfh-input-bg);\n    color: var(--nfh-fg);\n    font: inherit;\n}\n\n.nfh-oc-spawn {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px;\n}\n\n.nfh-oc-bar-button:disabled {\n    opacity: 0.6;\n    cursor: default;\n}\n\n.nfh-connect-banner,\n.nfh-connect-note {\n    --nfh-connect-bg: var(--nfh-warning-bg);\n    --nfh-connect-mark: var(--nfh-warning-mark);\n    --nfh-connect-fg: var(--nfh-warning-fg);\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px 12px;\n    background: var(--nfh-connect-bg);\n    color: var(--nfh-connect-fg);\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-connect-banner::before,\n.nfh-connect-note::before {\n    content: "!";\n    align-self: stretch;\n    display: flex;\n    flex: none;\n    align-items: center;\n    justify-content: center;\n    width: 34px;\n    background: var(--nfh-connect-mark);\n    color: #fff;\n    font-weight: bold;\n}\n\n.nfh-connect-banner {\n    position: relative;\n    z-index: 99999;\n    min-height: 40px;\n    padding: 0 40px 0 0;\n    border-bottom: 1px solid var(--nfh-connect-mark);\n    font-size: 13px;\n}\n\n.nfh-connect-banner--danger {\n    --nfh-connect-bg: var(--nfh-danger-bg);\n    --nfh-connect-mark: var(--nfh-danger-mark);\n    --nfh-connect-fg: var(--nfh-danger-fg);\n}\n\n.nfh-connect-banner--ok {\n    --nfh-connect-bg: var(--nfh-success-bg);\n    --nfh-connect-mark: var(--nfh-success-mark);\n    --nfh-connect-fg: var(--nfh-success-fg);\n}\n\n.nfh-connect-banner--ok::before {\n    content: "✓";\n}\n\n.nfh-connect-text {\n    flex: 0 1 auto;\n    padding: 8px 0;\n}\n\n.nfh-connect-error {\n    display: block;\n    font-weight: bold;\n}\n\n.nfh-connect-banner .torn-btn,\n.nfh-connect-banner a.torn-btn {\n    flex: 0 0 auto;\n    text-decoration: none;\n}\n\n.nfh-connect-manual,\n.nfh-connect-note-link {\n    padding: 0;\n    border: 0;\n    background: none;\n    color: inherit;\n    font: inherit;\n    text-decoration: underline;\n    white-space: nowrap;\n    cursor: pointer;\n}\n\n.nfh-connect-dismiss {\n    position: absolute;\n    top: 50%;\n    right: 8px;\n    transform: translateY(-50%);\n    padding: 4px;\n    border: 0;\n    background: none;\n    color: inherit;\n    font-size: 20px;\n    line-height: 1;\n    cursor: pointer;\n}\n\n.nfh-connect-note {\n    margin: 6px 0;\n    padding-right: 10px;\n    border: 1px solid var(--nfh-connect-mark);\n    border-radius: 5px;\n    overflow: hidden;\n}\n\n.nfh-connect-note > span {\n    padding: 7px 0;\n}\n\n\n.nfh-oci {\n    margin: 0 0 10px;\n}\n\n.nfh-oci-body {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    padding: 8px;\n}\n\n.nfh-oci-mine a,\n.nfh-oci-message a {\n    color: inherit;\n    text-decoration: underline;\n}\n\n.nfh-oci-row {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 4px 10px;\n    min-height: 24px;\n    padding: 6px 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n}\n\n.nfh-oci-row:last-child {\n    border-bottom: 0;\n}\n\n.nfh-oci-who {\n    flex: 0 0 120px;\n    min-width: 0;\n    overflow: hidden;\n    text-overflow: ellipsis;\n    white-space: nowrap;\n}\n\n.nfh-oci-what {\n    flex: 1 1 180px;\n    min-width: 0;\n}\n\n.nfh-oci-foot {\n    padding: 6px 10px;\n    background: var(--nfh-row-alt-bg);\n    font-size: 11px;\n}\n\nli.nfh-oci-row--need {\n    box-shadow: inset 4px 0 0 var(--nfh-warning-mark);\n}\n\nli.nfh-oci-row--retrieve {\n    box-shadow: inset 4px 0 0 var(--nfh-danger-mark);\n}\n\n.nfh-oci-badge {\n    display: inline-block;\n    margin-right: 5px;\n    padding: 0 6px;\n    border: 1px solid;\n    border-radius: 4px;\n    font-size: 11px;\n    font-weight: bold;\n    line-height: 16px;\n    vertical-align: middle;\n}\n\n.nfh-oci-badge--need {\n    border-color: var(--nfh-warning-mark);\n    background: var(--nfh-warning-bg);\n    color: var(--nfh-warning-fg);\n}\n\n.nfh-oci-badge--retrieve {\n    border-color: var(--nfh-danger-mark);\n    background: var(--nfh-danger-bg);\n    color: var(--nfh-danger-fg);\n}\n\n.nfh-oci-fill {\n    clear: both;\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 4px;\n    margin: 6px 0 0;\n    padding: 4px 6px;\n    border-left: none;\n}\n\n.nfh-kr-badge {\n    margin-left: 6px;\n    padding: 0 6px;\n    border: 1px solid transparent;\n    border-radius: 9px;\n    background: none;\n    font: 700 11px/16px Arial, Helvetica, sans-serif;\n    white-space: nowrap;\n    cursor: pointer;\n}\n\n.nfh-kr-badge--low {\n    width: 8px;\n    height: 8px;\n    padding: 0;\n    border-radius: 50%;\n    background-color: #7a7a7a;\n    vertical-align: middle;\n}\n\n.nfh-kr-badge--elevated {\n    border-color: #4a90c2;\n    color: #2b6f9e;\n}\n\nbody.dark-mode .nfh-kr-badge--elevated {\n    color: #8cc4ec;\n}\n\n.nfh-kr-badge--moderate {\n    background-color: #b26a00;\n    color: #fff;\n}\n\n.nfh-kr-badge--high {\n    background-color: #c0392b;\n    color: #fff;\n}\n\n.nfh-kr-away {\n    margin-left: 4px;\n    padding: 0 5px;\n    border: 1px solid var(--nfh-border);\n    border-radius: 9px;\n    background: none;\n    color: var(--nfh-list-key);\n    font: 700 10px/14px Arial, Helvetica, sans-serif;\n    white-space: nowrap;\n    cursor: pointer;\n}\n\n.nfh-kr-away--gone {\n    border-color: #b26a00;\n    color: #8a5300;\n}\n\nbody.dark-mode .nfh-kr-away--gone {\n    color: #f0b44c;\n}\n\n.nfh-kr-detail {\n    margin: 4px 8px 8px;\n}\n\n.nfh-kr-detail-links {\n    display: inline-flex;\n    align-items: center;\n    gap: 8px;\n    margin-left: auto;\n}\n\n.nfh-kr-body {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    padding: 8px;\n}\n\n.nfh-kr-block {\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    overflow: hidden;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-kr-block > * {\n    margin: 0;\n    padding: 6px 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n}\n\n.nfh-kr-block > :last-child {\n    border-bottom: 0;\n}\n\n.nfh-kr-stats,\n.nfh-kr-missed {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 4px 16px;\n}\n\n.nfh-kr-stat--below strong {\n    color: var(--nfh-mid);\n}\n\n.nfh-kr-change--down {\n    color: var(--nfh-mid);\n    font-weight: bold;\n}\n\n.nfh-kr-change--up {\n    color: var(--nfh-good);\n    font-weight: bold;\n}\n\n.nfh-kr-kick {\n    margin: 4px 8px 8px;\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-kr-kick-end {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 8px 12px;\n    padding: 6px 10px;\n}\n\n.nfh-kr-kick-end a:not(.nfh-cw-btn) {\n    color: inherit;\n    text-decoration: underline;\n    white-space: nowrap;\n}\n\n.nfh-kr-kick .nfh-kr-reason {\n    display: block;\n    flex: 1 1 260px;\n    min-width: 0;\n}\n\n.nfh-kr-offer {\n    margin: 0 0 10px;\n}\n\n.nfh-kr-offer-body {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    padding: 8px 10px;\n}\n\n.nfh-kr-offer-body > * {\n    padding: 0;\n    border: 0;\n}\n\n.nfh-kr-field {\n    display: flex;\n    flex-direction: column;\n    gap: 4px;\n}\n\n.nfh-kr-field > span {\n    color: var(--nfh-muted);\n}\n\n.nfh-kr-offer-body textarea {\n    width: 100%;\n    height: auto;\n    box-sizing: border-box;\n    padding: 5px 7px;\n    resize: vertical;\n}\n\n.nfh-kr-return {\n    position: fixed;\n    top: 12px;\n    left: 50%;\n    transform: translateX(-50%);\n    z-index: 999998;\n    max-width: calc(100vw - 32px);\n    margin: 0;\n    font-size: 12px;\n    line-height: 16px;\n    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);\n}\n\n.nfh-kr-slot {\n    outline: 3px solid var(--nfh-warning-mark);\n    outline-offset: 2px;\n    box-shadow: 0 0 12px rgba(176, 125, 10, 0.8);\n}\n\n.nfh-kr-find-note {\n    flex-basis: 100%;\n    font-weight: bold;\n}\n\n\na.ui-tabs-anchor.nfh-oci-tab-hint {\n    outline: 2px solid #4caf50;\n    outline-offset: -2px;\n    animation: nfh-oci-pulse 1.2s ease-in-out 3;\n}\n\n@keyframes nfh-oci-pulse {\n    50% {\n        outline-color: transparent;\n    }\n}\n\n.nfh-ocf-form {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    padding: 8px 10px;\n    font-size: 12px;\n    line-height: 16px;\n    color: var(--nfh-fg);\n}\n\n.nfh-ocf-field {\n    display: flex;\n    flex-direction: column;\n    gap: 4px;\n}\n\n.nfh-ocf-field > span {\n    color: var(--nfh-muted);\n}\n\n.nfh-ocf-field select,\n.nfh-ocf-field textarea {\n    width: 100%;\n    box-sizing: border-box;\n}\n\n.nfh-ocf-field textarea {\n    height: auto;\n    min-height: 50px;\n    padding: 5px 7px;\n}\n\n.nfh-ocf-quote {\n    padding: 7px 10px;\n    border: 1px solid var(--nfh-info-mark);\n    border-radius: 5px;\n    background: var(--nfh-info-bg);\n    color: var(--nfh-info-fg);\n}\n\n.nfh-ocf-error {\n    padding: 7px 10px;\n    border: 1px solid var(--nfh-danger-mark);\n    border-radius: 5px;\n    background: var(--nfh-danger-bg);\n    color: var(--nfh-danger-fg);\n}\n\n.nfh-ocf-actions {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 8px;\n}\n\n.nfh-ocf-record ul {\n    margin: 4px 0 0;\n    padding-left: 16px;\n    list-style: disc;\n}\n\n.nfh-ocf-flag-btn {\n    padding: 0;\n    border: 0;\n    background: none;\n    color: var(--nfh-link);\n    font: inherit;\n    font-size: 11px;\n    cursor: pointer;\n}\n\n.nfh-ocf-flag-btn:hover {\n    text-decoration: underline;\n}\n\n.nfh-ocf-modal {\n    position: fixed;\n    right: 16px;\n    top: 50%;\n    transform: translateY(-50%);\n    z-index: 100000;\n    width: min(380px, calc(100vw - 32px));\n    max-height: calc(100vh - 32px);\n    overflow-y: auto;\n    border-radius: 5px;\n    background: var(--nfh-gutter);\n    color: var(--nfh-fg);\n    box-shadow: 0 6px 24px rgba(0, 0, 0, 0.45);\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-ocf-modal--placed {\n    right: auto;\n    transform: none;\n}\n\n.nfh-ocf-modal__head {\n    position: sticky;\n    top: 0;\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    min-height: 30px;\n    padding: 0 0 0 10px;\n    background: linear-gradient(180deg, #555 0%, #333 100%);\n    color: #fff;\n    text-shadow: 0 0 2px rgba(0, 0, 0, 0.65);\n    cursor: move;\n    touch-action: none;\n    user-select: none;\n}\n\n.nfh-ocf-modal__head button {\n    width: 34px;\n    height: 30px;\n    border: 0;\n    background: transparent;\n    color: #e0e0e0;\n    font-size: 14px;\n    cursor: pointer;\n}\n\n.nfh-ocf-modal__body {\n    padding: 8px;\n}\n\n.nfh-ocf-modal__body > .nfh-ocf-form {\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-ocf-banner {\n    margin: 0 0 8px;\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-ocf-banner__how {\n    white-space: pre-line;\n}\n\n.nfh-ocf-banner__end {\n    display: flex;\n    align-items: center;\n    gap: 12px;\n    padding: 0 10px;\n}\n\n.nfh-ocf-banner__end a {\n    color: inherit;\n    text-decoration: underline;\n    white-space: nowrap;\n}\n\n.nfh-ocf-banner__end button {\n    padding: 4px;\n    border: 0;\n    background: transparent;\n    color: inherit;\n    font-size: 14px;\n    cursor: pointer;\n}\n\n.nfh-mt-fines {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px;\n    padding: 7px 10px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-mt-fines .nfh-mt-heading {\n    min-height: 0;\n    padding: 0 4px 0 0;\n    border: 0;\n    background: none;\n    font-size: 12px;\n}\n\n.nfh-mt-chip--fine {\n    border-color: var(--nfh-danger-mark);\n}\n\n.nfh-mt-chip--match {\n    font-weight: bold;\n}\n\n.nfh-oc-idle {\n    display: flex;\n    justify-content: center;\n    gap: 3px;\n    margin-top: 4px;\n    font-size: 10px;\n    font-weight: 700;\n    line-height: 14px;\n    white-space: nowrap;\n}\n\n.nfh-oc-idle-level,\n.nfh-oc-idle-time {\n    padding: 0 4px;\n    border-radius: 3px;\n    color: #ffffff;\n    cursor: help;\n}\n\n.nfh-oc-idle-level {\n    background-color: #6a3d9a;\n}\n\n.nfh-oc-idle-time--ok {\n    background-color: #5f6368;\n}\n\n.nfh-oc-idle-time--warn {\n    background-color: #8a5300;\n}\n\n.nfh-oc-idle-time--alert {\n    background-color: #b71c1c;\n}\n\n\n#nav-faction [class*="areaRow"]:has(> .nfh-oc-hint) {\n    position: relative;\n}\n\n.nfh-oc-hint {\n    position: absolute;\n    top: 50%;\n    right: 6px;\n    transform: translateY(-50%);\n    padding: 1px 6px;\n    border: 1px solid currentColor;\n    border-radius: 9px;\n    font-size: 10px;\n    line-height: 14px;\n    font-weight: 600;\n    white-space: nowrap;\n    text-decoration: none;\n    pointer-events: auto;\n}\n\n.nfh-oc-hint:hover {\n    text-decoration: none;\n    filter: brightness(1.1);\n}\n\n.nfh-oc-hint--quiet {\n    color: var(--nfh-list-key);\n    border-color: var(--nfh-border);\n}\n\n.nfh-oc-hint--warn {\n    color: #8a5200;\n    background-color: #fff3d6;\n    border-color: #e0a030;\n}\n\nbody.dark-mode .nfh-oc-hint--warn {\n    color: #ffc966;\n    background-color: rgba(224, 160, 48, 0.15);\n    border-color: #b07a1c;\n}\n\n#fly-out-menu-button:has(> .nfh-oc-hint-dot) {\n    position: relative;\n}\n\n.nfh-oc-hint-dot {\n    position: absolute;\n    top: 4px;\n    right: 4px;\n    width: 8px;\n    height: 8px;\n    border-radius: 50%;\n    background-color: #e0a030;\n    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35);\n    pointer-events: none;\n}\n\n[class*="area-mobile"] .nfh-oc-hint__age {\n    display: none;\n}\n\n[class*="spawnDifficulty___"]:has(> .nfh-oc-plan-badge) {\n    position: relative;\n}\n\n.nfh-oc-plan-badge {\n    position: absolute;\n    top: -6px;\n    right: -6px;\n    min-width: 16px;\n    height: 16px;\n    padding: 0 4px;\n    border-radius: 8px;\n    font: 700 10px/16px Arial, Helvetica, sans-serif;\n    text-align: center;\n    color: #fff;\n    pointer-events: none;\n    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.4);\n}\n\n.nfh-oc-plan-badge--spawn {\n    background-color: #d9822b;\n}\n\n.nfh-oc-plan-badge--quiet {\n    background-color: #8a8a8a;\n}\n\n.nfh-oc-plan-badge--ok {\n    background-color: #3c8d40;\n}\n\n.nfh-oc-plan {\n    margin: 8px 0 6px;\n    border-radius: 5px;\n    overflow: hidden;\n    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);\n    background: var(--nfh-gutter);\n    color: var(--nfh-fg);\n    font: 12px/16px Arial, Helvetica, sans-serif;\n}\n\n.nfh-oc-plan__head {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 2px 10px;\n    min-height: 30px;\n    padding: 0 10px;\n    background: linear-gradient(180deg, #555 0%, #333 100%);\n    color: #fff;\n}\n\n.nfh-oc-plan__head strong {\n    text-shadow: 0 0 2px rgba(0, 0, 0, 0.65);\n}\n\n.nfh-oc-plan__head .nfh-oc-plan__muted {\n    color: #c8c8c8;\n}\n\n.nfh-oc-plan__body {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    padding: 8px;\n}\n\n.nfh-oc-plan__list {\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    overflow: hidden;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-oc-plan__muted {\n    color: var(--nfh-muted);\n    font-weight: normal;\n}\n\n.nfh-oc-plan__empty {\n    padding: 7px 10px;\n}\n\n.nfh-oc-plan__row + .nfh-oc-plan__row {\n    border-top: 1px solid var(--nfh-sep);\n}\n\n.nfh-oc-plan__row > summary {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: baseline;\n    gap: 2px 10px;\n    padding: 7px 10px;\n    cursor: pointer;\n    list-style: none;\n}\n\n.nfh-oc-plan__row > summary::-webkit-details-marker {\n    display: none;\n}\n\n.nfh-oc-plan__row > summary::after {\n    content: "▸";\n    margin-left: auto;\n    color: var(--nfh-muted);\n}\n\n.nfh-oc-plan__row[open] > summary::after {\n    content: "▾";\n}\n\n.nfh-oc-plan__symbol {\n    width: 14px;\n    text-align: center;\n    font-weight: bold;\n    color: var(--nfh-muted);\n}\n\n.nfh-oc-plan__name {\n    min-width: 78px;\n    font-weight: bold;\n}\n\n.nfh-oc-plan__verdict {\n    display: inline-flex;\n    align-items: center;\n    padding: 1px 7px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 4px;\n    background: var(--nfh-row-bg);\n    font-size: 11px;\n    font-weight: bold;\n    line-height: 14px;\n}\n\n.nfh-oc-plan__verdict--spawn {\n    border-color: var(--nfh-warning-mark);\n    background: var(--nfh-warning-bg);\n    color: var(--nfh-warning-fg);\n}\n\n.nfh-oc-plan__verdict--ok {\n    border-color: var(--nfh-success-mark);\n    background: var(--nfh-success-bg);\n    color: var(--nfh-success-fg);\n}\n\n.nfh-oc-plan__verdict--wait,\n.nfh-oc-plan__row--quiet .nfh-oc-plan__verdict {\n    color: var(--nfh-muted);\n}\n\n.nfh-oc-plan__summary {\n    color: var(--nfh-muted);\n}\n\n.nfh-oc-plan__why {\n    margin: 0;\n    padding: 6px 10px 8px 34px;\n    border-top: 1px solid var(--nfh-sep);\n    background: var(--nfh-row-alt-bg);\n    color: var(--nfh-muted);\n    list-style: disc;\n}\n\n.nfh-oc-plan__why li {\n    display: list-item;\n    margin: 2px 0;\n}\n\n.nfh-oc-plan__risks > summary {\n    color: var(--nfh-fg);\n}\n\n.nfh-oc-plan__grading {\n    padding: 7px 10px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    background: var(--nfh-row-bg);\n    color: var(--nfh-muted);\n    font-size: 11px;\n}\n\n.nfh-oc-plan__for {\n    margin-left: 0.3em;\n    font-weight: normal;\n    font-size: 11px;\n}\n';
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
    if (initTokenCapture && IsPage(PageType.TokenPage)) {
      if (hasNativeStorage()) initStorage({ migrate: false }).then(initTokenCapture);
      else initTokenCapture();
      return;
    }
    if (hasNativeStorage()) initStorage().then(start);
    else start();
  }
  function start() {
    addStyle(styles_default);
    LogInfo(`${BRAND.script} loaded`);
    checkForUpdates();
    for (const store of stores2) {
      store.load();
      registerSyncedStore(store);
    }
    initAuth();
    initConnect();
    const run = () => {
      if (allowed("oc.assistant")) initOcHint();
      dispatchFeatures();
    };
    initCapabilities(run);
    onNavigate(run);
    checkCacheUpdates();
  }
  main();
})();
