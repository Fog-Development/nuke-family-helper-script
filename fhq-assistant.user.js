// ==UserScript==
// @name         FHQ Assistant
// @namespace    https://fhqapp.com/
// @version      2.27.0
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
    } catch (e2) {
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
        } catch (e2) {
          console.error(e2);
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
          } catch (e2) {
            rej(e2);
          }
        }).then((r) => {
          onload?.(r);
          onloadend?.(r);
          onreadystatechange?.(r);
          return r;
        }).catch((e2) => {
          switch (true) {
            case e2 === "Request aborted":
              e2 = new DOMException2("Request aborted", "AbortError");
              if (onabort) return onabort(e2);
              else if (onerror) return onerror(e2);
              else throw e2;
            case e2 === "Request timed out":
              e2 = new DOMException2("Request timed out", "TimeoutError");
              if (ontimeout) return ontimeout(e2);
              else if (onerror) return onerror(e2);
              else throw e2;
            case e2 === "No URL supplied":
              e2 = new TypeError("Failed to fetch: No URL supplied");
              if (onerror) return onerror(e2);
              else throw e2;
            default:
              if (!e2 || !(e2 instanceof Error)) e2 = new Error(e2 ?? "Unknown Error");
              if (onerror) return onerror(e2);
              else throw e2;
          }
        });
        return { abortController, prom };
      }
    })(window, Object, DOMException, AbortController, Promise, __editionStorage);
  }
  var url = "https://fhqapp.com";
  var BRAND = { key: "fhq", script: "FHQ Assistant", scriptPanel: "FHQ Assistant", updateName: "FHQ Assistant", site: "FHQ", url, tokenUrl: null, updateUrl: `${url}/script/fhq-assistant.user.js`, panel: "FHQ", member: "Family member", family: "the family", keyName: "FHQ key", manualKey: false, alertsUnfocused: false, sharesEstimates: false, feedSuffix: "-fhq", gated: true, noteHosts: [{ selector: "#nfh-chain-watch", place: "afterend" }, { selector: "#nfh-war-bar", place: "afterend" }], settingKeys: ["nfhChainWatch", "nfhRetals", "nfhRankedWar"] };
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
      const observer5 = new MutationObserver(() => {
        const elm = document.querySelector(selector);
        if (elm) {
          resolve(elm);
          observer5.disconnect();
        }
      });
      observer5.observe(document.body, { childList: true, subtree: true });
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
  var DEFAULT_VERSION = "2.27.0";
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
  function pageWindow() {
    try {
      if (typeof unsafeWindow !== "undefined" && unsafeWindow) return unsafeWindow;
    } catch (error) {
    }
    return window;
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
  function getPlayerName() {
    const nameElement = document.querySelector(".info-table > li:first-child > div.user-info-value > span");
    if (nameElement != void 0) {
      const nameMatch = nameElement.innerText.match(/^(.*?)\s*\[/);
      if (nameMatch && nameMatch[1]) {
        return nameMatch[1];
      }
    }
    return null;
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
    const position2 = before.join("").replace(/\s+of\s*$/i, "").trim();
    const value = link.closest(".user-info-value") || holder;
    const titled = value.querySelector("[title]");
    const days = (titled && titled.getAttribute("title") || "").match(/([\d,]+)\s+days?/i);
    return { id: id || null, name: link.textContent.trim() || null, position: position2 || null, days: days ? Number(days[1].replace(/,/g, "")) : null };
  }
  function getUserscriptUsersPlayerId() {
    try {
      return getCookie("uid");
    } catch (error) {
      console.error(error);
      return false;
    }
  }
  function getUserscriptUsersPlayerName() {
    const id = getUserscriptUsersPlayerId();
    const data = JSON.parse(sessionStorage.getItem("sidebarData" + id));
    if (data && data.user) {
      return data.user.name;
    }
  }
  function isOwnFactionMainTab() {
    return window.location.search.includes("step=your") && !window.location.hash.includes("tab=");
  }
  var REQUEST = "nfh:torn-action";
  var RESPONSE = "nfh:torn-action-done";
  var TIMEOUT_MS = 15e3;
  var TornActionTimeout = class extends Error {
    constructor() {
      super("Torn did not answer in time (or the page blocked the request). Check Torn before trying again.");
      this.name = "TornActionTimeout";
    }
  };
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
      const type = request3.json ? "application/json" : "application/x-www-form-urlencoded; charset=UTF-8";
      fetch(request3.url, { method: "POST", credentials: "same-origin", headers: { "Content-Type": type, "X-Requested-With": "XMLHttpRequest" }, body: request3.body }).then((response) => response.text().then((text) => answer({ ok: response.ok, status: response.status, text }))).catch((error) => answer({ ok: false, status: 0, text: String(error && error.message || error) }));
    });
  }
  function install() {
    if (installed) return;
    installed = true;
    runInPage(`(${pageBridge.toString()})(${JSON.stringify(REQUEST)}, ${JSON.stringify(RESPONSE)});`);
  }
  function postTornAction(page, fields, { json = false } = {}) {
    const rfcv = getCookie("rfc_v");
    if (!rfcv) return Promise.reject(new Error("Torn's page token was not found. Reload the page and try again."));
    install();
    if (!document.documentElement.hasAttribute("data-nfh-torn-action")) {
      return Promise.reject(new Error("Torn's page blocked the script that sends it. Use the Loan box on the row instead."));
    }
    const id = nextId++;
    const url2 = `/${page}${page.includes("?") ? "&" : "?"}rfcv=${encodeURIComponent(rfcv)}`;
    const body = json ? JSON.stringify(fields) : new URLSearchParams(fields).toString();
    return new Promise((resolve, reject) => {
      const timer3 = setTimeout(() => {
        document.removeEventListener(RESPONSE, listener);
        reject(new TornActionTimeout());
      }, TIMEOUT_MS);
      function listener(event) {
        let answer;
        try {
          answer = JSON.parse(event.detail);
        } catch (error) {
          return;
        }
        if (answer.id !== id) return;
        clearTimeout(timer3);
        document.removeEventListener(RESPONSE, listener);
        resolve(answer);
      }
      document.addEventListener(RESPONSE, listener);
      document.dispatchEvent(new CustomEvent(REQUEST, { detail: JSON.stringify({ id, url: url2, body, json }) }));
    });
  }
  var MANAGER_KEYS = ["apiToken", "apiTokenFirstTime", "nfhTokenReturnUrl", "nfhConnectPending"];
  var LOCAL_KEYS = [...BRAND.settingKeys, "nfhBatchPay", "nfhBatchPayHistory", "nfhMailTemplateOptions", "nfhOcStaffPrefs", "nfhOcWeights", "nfhOcHint", "nfhOcItemShow", "nfhOcFinePanel", "nfhPanelPlacement", "nfhPanelView", "nfhPanelRemember", "nfhPanelCollapsed", "nfhPanelSectionsOff", "nfhFamilyMark", "nfhFamilyHospital", "nfhTours"];
  var UNSAVED_KEY = "nfhNativeStorageUnsaved";
  var LOAD_TIMEOUT_MS = 3e3;
  var native = null;
  var mirror = {};
  var info = { backend: "default", present: false, migrated: [], restored: [], error: null, write_error: null };
  function nativeStore() {
    try {
      const store = typeof PDA_storage !== "undefined" ? PDA_storage : null;
      return store && typeof store.loadAll === "function" && typeof store.setMany === "function" ? store : null;
    } catch (e2) {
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
    } catch (e2) {
      return void 0;
    }
  }
  function legacyWrite(key, value) {
    try {
      if (isManagerKey(key)) GM_setValue(key, value);
      else __editionStorage.setItem(key, value);
    } catch (e2) {
    }
  }
  function unsavedKeys() {
    try {
      const keys = JSON.parse(__editionStorage.getItem(UNSAVED_KEY) || "[]");
      return Array.isArray(keys) ? keys : [];
    } catch (e2) {
      return [];
    }
  }
  function setUnsaved(keys) {
    try {
      if (keys.length === 0) __editionStorage.removeItem(UNSAVED_KEY);
      else __editionStorage.setItem(UNSAVED_KEY, JSON.stringify(keys));
    } catch (e2) {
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
      const timer3 = setTimeout(() => reject(new Error("timed out")), ms);
      Promise.resolve(promise).then((value) => {
        clearTimeout(timer3);
        resolve(value);
      }, (error) => {
        clearTimeout(timer3);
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
    const report2 = { ...info, keys: native ? Object.keys(mirror) : void 0, unsaved: info.present ? unsavedKeys() : void 0 };
    if (native && typeof native.usage === "function") {
      try {
        report2.usage = await withTimeout(native.usage(), LOAD_TIMEOUT_MS);
      } catch (e2) {
        report2.usage = null;
      }
    }
    return report2;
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
    const state10 = connectionState();
    if (state10 === lastState) return;
    lastState = state10;
    for (const listener of listeners) {
      try {
        listener(state10);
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
    } catch (e2) {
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
    } catch (e2) {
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
    } catch (e2) {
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
  var CACHE_KEY = "nfhCapabilities";
  var TTL_MS = 15 * 60 * 1e3;
  var RETRY_MS = 60 * 1e3;
  var NOTHING = { known: false, family: null, features: [], optionalApiOptIn: null };
  var current = NOTHING;
  var capabilitiesListeners = [];
  function onCapabilitiesRefreshed(listener) {
    capabilitiesListeners.push(listener);
  }
  var keyId = () => (getApiToken() || "").split("|")[0];
  function readCache() {
    try {
      const saved2 = JSON.parse(__editionStorage.getItem(CACHE_KEY) || "null");
      return saved2 && saved2.key === keyId() && Array.isArray(saved2.features) ? saved2 : null;
    } catch (e2) {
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
      const optionalApiOptIn2 = typeof reply.optional_api_opt_in === "boolean" ? reply.optional_api_opt_in : null;
      const changed = !current.known || features2.join() !== current.features.join();
      current = { known: true, family: reply.family || null, features: features2, optionalApiOptIn: optionalApiOptIn2 };
      try {
        __editionStorage.setItem(CACHE_KEY, JSON.stringify({ key, at: Date.now(), family: current.family, features: features2, optionalApiOptIn: optionalApiOptIn2 }));
      } catch (e2) {
      }
      for (const listener of capabilitiesListeners) listener();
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
    if (saved2) {
      const optionalApiOptIn2 = typeof saved2.optionalApiOptIn === "boolean" ? saved2.optionalApiOptIn : null;
      current = { known: true, family: saved2.family, features: saved2.features, optionalApiOptIn: optionalApiOptIn2 };
    }
    ready();
    if (saved2 && Date.now() - saved2.at < TTL_MS) return;
    const ask2 = async () => {
      if (await refreshCapabilities()) ready();
      else if (!current.known && getApiToken()) setTimeout(() => !document.hidden && ask2(), RETRY_MS);
    };
    ask2();
  }
  var ACTIONS = { add: { option: "addToBalance", verb: "Add", label: "Add to balance" }, give: { option: "giveMoney", verb: "Give", label: "Give" } };
  var ASSETS = { money: { sid: "factionsGiveMoney", label: "Money" }, points: { sid: "factionsGivePoints", label: "Points" } };
  var MIN_GAP_MS = 400;
  var HISTORY_LIMIT = 10;
  function parseLink(hash) {
    const params = new URLSearchParams(String(hash || "").replace(/^#/, ""));
    if (params.get("/tab") !== "controls") return null;
    const uids = params.get("batbal_uids");
    const amounts = params.get("batbal_amounts");
    if (uids === null || amounts === null) return null;
    const ids = uids.split(",");
    const values = amounts.split(",").map((value) => value.trim());
    if (ids.length !== values.length) return { error: "The link's player list and amounts are different lengths." };
    if (ids.some((id) => !/^\d+$/.test(id))) return { error: "The link's player list isn't a list of player IDs." };
    if (values.some((value) => !/^[+-]?\d{1,11}$/.test(value))) return { error: "The link's amounts aren't whole numbers." };
    const action = params.get("batbal_action") ?? "add";
    if (!ACTIONS[action]) return { error: "The link's action must be add or give." };
    const asset = params.get("batbal_asset") ?? "money";
    if (!ASSETS[asset]) return { error: "The link's asset must be money or points." };
    const entries = ids.map((id, i) => [Number(id), parseInt(values[i], 10)]).filter(([, amount]) => amount !== 0);
    if (entries.length === 0) return { error: "Every amount in the link is zero." };
    return { entries, action, asset };
  }
  function combine(sources, keys) {
    const chosen = new Set(keys);
    const byId = /* @__PURE__ */ new Map();
    for (const source of sources) {
      if (!chosen.has(source.key)) continue;
      for (const member of source.members || []) {
        const row2 = byId.get(member.id) || { id: member.id, name: member.name || null, amount: 0, parts: [] };
        row2.name = row2.name || member.name || null;
        row2.amount += member.amount;
        row2.parts.push({ key: source.key, title: source.title, amount: member.amount });
        byId.set(member.id, row2);
      }
    }
    return [...byId.values()].filter((row2) => row2.amount !== 0).sort((a, b) => b.amount - a.amount || a.id - b.id);
  }
  function item(row2) {
    return { id: row2.id, name: row2.name || null, amount: row2.amount, parts: row2.parts || [], status: "pending" };
  }
  function withNames(run, names) {
    if (!run || !run.items.some((entry) => !entry.name && names.get(entry.id)?.name)) return run;
    return { ...run, items: run.items.map((entry) => entry.name || !names.get(entry.id)?.name ? entry : { ...entry, name: names.get(entry.id).name }) };
  }
  function runFromLink(link, names, now) {
    return { id: now, created: now, origin: "link", action: link.action, asset: link.asset, sources: [], items: link.entries.map(([id, amount]) => item({ id, amount, name: names.get(id)?.name })) };
  }
  function runFromSources(sources, keys, action, now) {
    const chosen = new Set(keys);
    return { id: now, created: now, origin: "site", action, asset: "money", sources: sources.filter((source) => chosen.has(source.key)).map(({ key, kind, title, url: url2, total, payout_ids, note }) => ({ key, kind, title, url: url2, total, payout_ids, note })), items: combine(sources, keys).map(item) };
  }
  function matchesLink(run, link) {
    if (!run || !link || run.origin !== "link") return false;
    if (run.action !== link.action || run.asset !== link.asset || run.items.length !== link.entries.length) return false;
    return link.entries.every(([id, amount], i) => run.items[i].id === id && run.items[i].amount === amount);
  }
  function nextItem(run) {
    return run?.items.find((entry) => entry.status === "pending") || null;
  }
  function isFinished(run) {
    return !!run && !nextItem(run);
  }
  function summary(run) {
    const total = run.items.reduce((sum, entry) => sum + entry.amount, 0);
    const paid = run.items.filter((entry) => entry.status === "paid");
    const skipped = run.items.filter((entry) => entry.status === "skipped");
    return { count: run.items.length, total, paidCount: paid.length, paidTotal: paid.reduce((sum, entry) => sum + entry.amount, 0), skippedCount: skipped.length, leftCount: run.items.length - paid.length - skipped.length };
  }
  function settle(run, id, status, now) {
    return { ...run, items: run.items.map((entry) => entry.id === id && entry.status === "pending" ? { ...entry, status, at: now } : entry) };
  }
  function waitLeft(lastAt, now) {
    return lastAt ? Math.max(0, lastAt + MIN_GAP_MS - now) : 0;
  }
  function readAnswer(answer) {
    if (!answer || !answer.ok) {
      return { paid: false, unclear: !answer || !answer.status, message: `Torn refused it (${answer?.status || "no reply"}).` };
    }
    let data;
    try {
      data = JSON.parse(answer.text);
    } catch (error) {
      return { paid: false, unclear: true, message: "Torn's answer wasn't what was expected." };
    }
    if (data && data.success === true) return { paid: true };
    const reason = data && (data.error || data.message || data.text) || "Torn said no.";
    return { paid: false, unclear: false, message: String(reason).replace(/<[^>]*>/g, "").slice(0, 200) };
  }
  function payLabel(run, entry, formatter = formatAmount) {
    const verb = ACTIONS[run.action].verb;
    const who2 = `${entry.name || "Player"} [${entry.id}]`;
    const amount = formatter(entry.amount, run.asset);
    return run.action === "add" ? `${verb} ${amount} to ${who2}'s balance` : `${verb} ${amount} to ${who2}`;
  }
  function formatAmount(amount, asset = "money") {
    const sign = amount < 0 ? "-" : "";
    const digits = Math.abs(amount).toLocaleString("en-US");
    return asset === "points" ? `${sign}${digits} points` : `${sign}$${digits}`;
  }
  function unmarked(run) {
    return (run?.sources || []).filter((source) => !source.marked);
  }
  function markSources(run, results, now) {
    return { ...run, sources: run.sources.map((source) => results[source.key]?.ok ? { ...source, marked: now } : { ...source, error: results[source.key]?.message || source.error }) };
  }
  function sourcePayload(sources) {
    return sources.map((source) => source.payout_ids ? { key: source.key, payout_ids: source.payout_ids } : { key: source.key });
  }
  function historyEntry(run, now) {
    const totals = summary(run);
    return { id: run.id, finished: now, origin: run.origin, action: run.action, asset: run.asset, count: totals.paidCount, skipped: totals.skippedCount, total: totals.paidTotal, sources: run.sources.map((source) => ({ title: source.title, marked: !!source.marked })) };
  }
  function addToHistory(history3, entry) {
    return [entry, ...(history3 || []).filter((old) => old.id !== entry.id)].slice(0, HISTORY_LIMIT);
  }
  var RUN_KEY = "nfhBatchPay";
  var HISTORY_KEY = "nfhBatchPayHistory";
  function read2(key, fallback) {
    try {
      return JSON.parse(getItem(key)) ?? fallback;
    } catch (error) {
      return fallback;
    }
  }
  function savedRun() {
    const run = read2(RUN_KEY, null);
    return run && Array.isArray(run.items) ? run : null;
  }
  function saveRun(run) {
    setItem(RUN_KEY, run ? JSON.stringify(run) : "");
  }
  function history2() {
    const list = read2(HISTORY_KEY, []);
    return Array.isArray(list) ? list : [];
  }
  function remember(entry) {
    setItem(HISTORY_KEY, JSON.stringify(addToHistory(history2(), entry)));
  }
  function siteHasPayouts() {
    return allowed("oc.assistant") || allowed("war.reports");
  }
  async function loadSources() {
    try {
      const reply = await api("/batch-pay");
      return { sources: Array.isArray(reply?.sources) ? reply.sources : [], canMail: !!reply?.can_mail };
    } catch (error) {
      return { sources: [], canMail: false, error };
    }
  }
  function markPaid(sources) {
    return api("/batch-pay/mark-paid", { method: "POST", data: { sources: sourcePayload(sources) } });
  }
  function makeMailTemplate(sources) {
    return api("/batch-pay/mail-template", { method: "POST", data: { sources: sourcePayload(sources) } });
  }
  var HOST_SELECTOR = "#faction-give-to-user-root";
  function readDepositors(root4 = document) {
    const people = /* @__PURE__ */ new Map();
    const list = root4.querySelector(`${HOST_SELECTOR} [class*="userListWrap___"]`);
    if (!list) return people;
    for (const row2 of list.querySelectorAll("li")) {
      const link = row2.querySelector('a[href*="profiles.php?XID="]');
      const id = Number(link?.getAttribute("href")?.match(/XID=(\d+)/)?.[1]);
      if (!id) continue;
      const name = (link.textContent || "").trim() || (link.getAttribute("aria-label") || "").replace(/^View profile of /, "").trim() || null;
      const inactive = !!row2.querySelector('[class*="inactive___"]');
      people.set(id, { name, inFaction: !inactive });
    }
    return people;
  }
  function formatDateTime(dateObj) {
    const year = dateObj.getUTCFullYear();
    const month = String(dateObj.getUTCMonth() + 1).padStart(2, "0");
    const day = String(dateObj.getUTCDate()).padStart(2, "0");
    const hours = String(dateObj.getUTCHours()).padStart(2, "0");
    const minutes = String(dateObj.getUTCMinutes()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  }
  function parseApiUtcDate(value) {
    if (!value) return null;
    return /* @__PURE__ */ new Date(value.replace(" ", "T") + "Z");
  }
  var e = escapeHtml;
  var MARKS = { danger: "!", warning: "!", info: "i", success: "✓" };
  function msg(tone, html) {
    return `<div class="nfh-msg nfh-msg--${tone}"><span class="nfh-msg__mark" aria-hidden="true">${MARKS[tone]}</span><span class="nfh-msg__text"><span>${html}</span></span></div>`;
  }
  function block(title, meta, body, extra = "") {
    return `<div class="nfh-block nfh-bp-block ${extra}"><div class="nfh-block__head">${e(title)}${meta ? ` <span class="nfh-block__meta">${meta}</span>` : ""}</div>${body}</div>`;
  }
  function who(entry) {
    return `<a href="/profiles.php?XID=${e(entry.id)}" target="_blank" rel="noopener">${e(entry.name || "Player")}</a> <span class="nfh-muted">[${e(entry.id)}]</span>`;
  }
  function outsideTag(entry, people) {
    return people.get(entry.id)?.inFaction === false ? ' <span class="nfh-tag nfh-tag--danger">Not in faction</span>' : "";
  }
  function parts(entry) {
    if (!entry.parts || entry.parts.length < 2) return entry.parts?.[0] ? `<span class="nfh-muted">${e(entry.parts[0].title)}</span>` : "";
    return `<span class="nfh-muted">${entry.parts.map((part2) => `${e(part2.title)} ${e(formatAmount(part2.amount))}`).join(" · ")}</span>`;
  }
  function memberTable(rows2, run, people, statusCell) {
    const asset = run?.asset || "money";
    return `<div class="nfh-table nfh-bp-table" role="table">
    <div class="nfh-table__head" role="row"><span role="columnheader">Member</span><span role="columnheader" class="nfh-num">${asset === "points" ? "Points" : "Amount"}</span>${statusCell ? '<span role="columnheader">Status</span>' : ""}</div>
    ${rows2.map((entry) => `<div class="nfh-bp-row${statusCell && entry.status !== "pending" ? " nfh-bp-row--settled" : ""}" role="row">
        <span role="cell" class="nfh-bp-who">${who(entry)}${outsideTag(entry, people)}<br>${parts(entry)}</span>
        <span role="cell" class="nfh-num">${e(formatAmount(entry.amount, asset))}</span>
        ${statusCell ? `<span role="cell">${statusCell(entry)}</span>` : ""}
      </div>`).join("")}
  </div>`;
  }
  function statusTag(next) {
    return (entry) => {
      if (entry.status === "paid") return '<span class="nfh-tag nfh-tag--success">Paid</span>';
      if (entry.status === "skipped") return '<span class="nfh-tag nfh-tag--warning">Skipped</span>';
      return next && next.id === entry.id ? '<span class="nfh-tag nfh-tag--info">Next</span>' : '<span class="nfh-tag">Waiting</span>';
    };
  }
  function facts(run) {
    const totals = summary(run);
    return `<div class="nfh-facts">
    <div class="nfh-fact"><span class="nfh-fact__label">Action</span><span>${e(ACTIONS[run.action].label)} · ${e(ASSETS[run.asset].label)}</span></div>
    <div class="nfh-fact"><span class="nfh-fact__label">Paid</span><span><b>${totals.paidCount}</b> of ${totals.count} · ${e(formatAmount(totals.paidTotal, run.asset))} of ${e(formatAmount(totals.total, run.asset))}</span></div>
    ${totals.skippedCount ? `<div class="nfh-fact"><span class="nfh-fact__label">Skipped</span><span>${totals.skippedCount}</span></div>` : ""}
  </div>`;
  }
  function linkBlock(state10) {
    const { link } = state10;
    if (!link) return "";
    if (link.error) return msg("danger", `<b>This batch pay link can't be used.</b> ${e(link.error)}`);
    const total = link.entries.reduce((sum, [, amount]) => sum + amount, 0);
    const rows2 = link.entries.map(([id, amount]) => ({ id, amount, name: state10.people.get(id)?.name, parts: [] }));
    return block("From the link", `${link.entries.length} ${link.entries.length === 1 ? "member" : "members"} · ${e(formatAmount(total, link.asset))}`, `<div class="nfh-bp-pad">
      <div class="nfh-row"><span class="nfh-row__label">Action</span><span class="nfh-row__value">${e(ACTIONS[link.action].label)} · ${e(ASSETS[link.asset].label)}</span></div>
    </div>
    <div class="nfh-bp-actions"><button type="button" class="torn-btn" data-nfh-bp="start-link">Pay this list</button></div>
    ${memberTable(rows2, link, state10.people)}`);
  }
  function sourcesBlock(state10) {
    const site = state10.site;
    if (site.loading) return block("Payouts waiting", "", '<div class="nfh-bp-pad nfh-muted">Loading…</div>');
    if (!site.asked) {
      if (state10.link && state10.siteAvailable) {
        return `<div class="nfh-bp-actions nfh-bp-actions--bare"><button type="button" class="nfh-btn" data-nfh-bp="load-site">Show payouts waiting on ${e(BRAND.site)}</button></div>`;
      }
      return state10.link ? "" : msg("info", "Open a batch pay link to pay a list of members here.");
    }
    if (!site.sources.length) return msg("info", `No payouts waiting on ${e(BRAND.site)}.`);
    const rows2 = combine(site.sources, [...state10.picked]);
    const total = rows2.reduce((sum, row2) => sum + row2.amount, 0);
    const choices = site.sources.map((source) => `<label class="nfh-bp-source">
        <input type="checkbox" data-nfh-bp-source="${e(source.key)}"${state10.picked.has(source.key) ? " checked" : ""}>
        <span><b>${e(source.title)}</b> · ${e(formatAmount(source.total))} · ${source.members.length} ${source.members.length === 1 ? "member" : "members"}
        <a href="${e(source.url)}" target="_blank" rel="noopener">Report</a>${source.note ? `<br><span class="nfh-muted">${e(source.note)}</span>` : ""}</span>
      </label>`).join("");
    const action = Object.entries(ACTIONS).map(([key, spec]) => `<label class="nfh-bp-choice"><input type="radio" name="nfh-bp-action" value="${key}" data-nfh-bp-action${state10.action === key ? " checked" : ""}> ${e(spec.label)}</label>`).join("");
    return block("Payouts waiting", `${site.sources.length} on ${e(BRAND.site)}`, `<div class="nfh-bp-pad">
      <div class="nfh-bp-links"><button type="button" class="nfh-link-btn" data-nfh-bp="pick-all">Select all</button> <button type="button" class="nfh-link-btn" data-nfh-bp="pick-none">Select none</button></div>
      ${choices}
      <div class="nfh-bp-choices" role="radiogroup" aria-label="How to pay">${action}</div>
    </div>
    <div class="nfh-bp-actions"><button type="button" class="torn-btn" data-nfh-bp="start-site"${rows2.length ? "" : " disabled"}>Pay ${rows2.length} ${rows2.length === 1 ? "member" : "members"} · ${e(formatAmount(total))}</button></div>
    ${rows2.length ? memberTable(rows2, null, state10.people) : '<div class="nfh-bp-pad nfh-muted">Pick at least one payout.</div>'}`);
  }
  function payButton(state10, run) {
    const entry = nextItem(run);
    if (!entry) return "";
    const problem = state10.problem;
    if (problem && problem.unclear) {
      return `${msg("warning", `<b>Torn didn't give a clear answer for ${e(entry.name || entry.id)}.</b> ${e(problem.message)} Check their balance in Torn's list before going on.`)}
      <div class="nfh-bp-actions"><button type="button" class="torn-btn" data-nfh-bp="was-paid">It was paid</button> <button type="button" class="nfh-link-btn" data-nfh-bp="not-paid">It wasn't: try again</button></div>`;
    }
    const wait2 = waitLeft(state10.lastAt, Date.now());
    const label = state10.paying ? "Sending…" : payLabel(run, entry);
    return `${problem ? msg("danger", `<b>Not paid.</b> ${e(problem.message)}`) : ""}
    <div class="nfh-bp-actions">
      <button type="button" class="torn-btn nfh-bp-pay" data-nfh-bp="pay"${state10.paying || wait2 ? " disabled" : ""}>${e(label)}</button>
      <button type="button" class="nfh-link-btn" data-nfh-bp="skip"${state10.paying ? " disabled" : ""}>Skip ${e(entry.name || "this member")}</button>
    </div>
    <p class="nfh-bp-hint nfh-muted">One payment per click. Your progress is saved after each one, so you can leave and come back.</p>`;
  }
  function discardControl(state10, label) {
    return state10.confirm === "discard" ? `<span class="nfh-bp-confirm">Throw away this run? Payments already sent stay sent. <button type="button" class="nfh-link-btn" data-nfh-bp="discard-yes">Discard</button> · <button type="button" class="nfh-link-btn" data-nfh-bp="confirm-no">Keep</button></span>` : `<button type="button" class="nfh-link-btn" data-nfh-bp="discard">${e(label)}</button>`;
  }
  function runBlock(state10, run) {
    return block("Paying", `started ${e(formatDateTime(new Date(run.created)))} TCT`, `${facts(run)}
    <div class="nfh-bp-pad">${payButton(state10, run)}</div>
    ${memberTable(run.items, run, state10.people, statusTag(nextItem(run)))}
    <div class="nfh-bp-actions">${discardControl(state10, "Discard this run")}</div>`);
  }
  function mailSection(state10, run) {
    if (!run.sources.length) return "";
    if (!state10.site.canMail) return "";
    const mail = run.mail;
    const body = mail ? msg("success", `<b>Template saved: ${e(mail.name)}.</b> Pick it in the mail bar on the faction newsletter, or <a href="${e(mail.url)}" target="_blank" rel="noopener">open it on ${e(BRAND.site)}</a>.`) : `${state10.mailError ? msg("danger", e(state10.mailError)) : ""}<p class="nfh-bp-hint">A faction mail with a section for each payout, ready to send from the newsletter.</p>
       <div class="nfh-bp-actions"><button type="button" class="torn-btn" data-nfh-bp="mail"${state10.mailing ? " disabled" : ""}>${state10.mailing ? "Saving…" : "Make a mail template"}</button></div>`;
    return block("Faction mail", "", `<div class="nfh-bp-pad">${body}</div>`);
  }
  function markRow(state10, source) {
    const status = source.marked ? '<span class="nfh-tag nfh-tag--success">Marked paid</span>' : `<span class="nfh-tag">Not marked</span>${source.error ? ` <span class="nfh-bp-error">${e(source.error)}</span>` : ""}`;
    const confirm2 = state10.confirm === `mark:${source.key}`;
    const action = source.marked ? "" : confirm2 ? `<span class="nfh-bp-confirm">Have you sent the revive pay mail? Marking it paid empties the payout list and ${e(BRAND.site)} keeps no copy of it. <button type="button" class="nfh-link-btn" data-nfh-bp="mark-yes" data-nfh-bp-key="${e(source.key)}">Yes, mark paid</button> · <button type="button" class="nfh-link-btn" data-nfh-bp="confirm-no">Not yet</button></span>` : `<button type="button" class="nfh-btn" data-nfh-bp="mark" data-nfh-bp-key="${e(source.key)}"${state10.marking ? " disabled" : ""}>Mark paid</button>`;
    return `<div class="nfh-bp-mark"><span><b>${e(source.title)}</b> · ${e(formatAmount(source.total))} <a href="${e(source.url)}" target="_blank" rel="noopener">Report</a><br>${status}</span><span>${action}</span></div>`;
  }
  function markSection(state10, run) {
    if (!run.sources.length) return "";
    const left = unmarked(run);
    const all = left.length > 1 ? state10.confirm === "mark-all" ? `<span class="nfh-bp-confirm">This includes revive pay. Have you sent the revive pay mail? Marking it paid empties the payout list and ${e(BRAND.site)} keeps no copy of it. <button type="button" class="nfh-link-btn" data-nfh-bp="mark-all-yes">Yes, mark all paid</button> · <button type="button" class="nfh-link-btn" data-nfh-bp="confirm-no">Not yet</button></span>` : `<button type="button" class="torn-btn" data-nfh-bp="mark-all"${state10.marking ? " disabled" : ""}>${state10.marking ? "Marking…" : "Mark all paid"}</button>` : "";
    return block(`Mark paid on ${BRAND.site}`, left.length ? `${left.length} left` : "All marked", `<div class="nfh-bp-pad">
      ${left.length ? `<p class="nfh-bp-hint">Marking a report paid locks it and tells its members. This run stays saved in the script, so you can send the mail first and come back here to mark it.</p>` : ""}
      ${run.sources.map((source) => markRow(state10, source)).join("")}
      ${all ? `<div class="nfh-bp-actions">${all}</div>` : ""}
    </div>`);
  }
  function doneBlocks(state10, run) {
    const totals = summary(run);
    const finish2 = state10.confirm === "finish" ? `<span class="nfh-bp-confirm">Finish without marking ${unmarked(run).length} paid? <button type="button" class="nfh-link-btn" data-nfh-bp="finish-yes">Finish</button> · <button type="button" class="nfh-link-btn" data-nfh-bp="confirm-no">Keep</button></span>` : `<button type="button" class="torn-btn" data-nfh-bp="finish">Finish</button>`;
    return [msg("success", `<b>Paid ${totals.paidCount} ${totals.paidCount === 1 ? "member" : "members"} · ${e(formatAmount(totals.paidTotal, run.asset))}.</b>${totals.skippedCount ? ` ${totals.skippedCount} skipped.` : ""}`), totals.skippedCount ? msg("warning", `<b>${totals.skippedCount} skipped.</b> Pay them by hand before marking anything paid.`) : "", mailSection(state10, run), markSection(state10, run), block("This run", "", `${facts(run)}${memberTable(run.items, run, state10.people, statusTag(null))}<div class="nfh-bp-actions">${finish2}</div>`)].join("");
  }
  function historyBlock(state10) {
    if (!state10.history.length) return "";
    const open = state10.historyOpen;
    return `<div class="nfh-block nfh-bp-block">
    <button type="button" class="nfh-block__head nfh-block__head--toggle" aria-expanded="${open}" data-nfh-bp="history">Recent runs <span class="nfh-block__meta">${state10.history.length}</span></button>
    ${open ? state10.history.map((entry) => `<div class="nfh-row nfh-row--wide-label"><span class="nfh-row__label">${e(formatDateTime(new Date(entry.finished)))} TCT</span><span class="nfh-row__value">${entry.count} paid · ${e(formatAmount(entry.total, entry.asset))}${entry.skipped ? ` · ${entry.skipped} skipped` : ""}${entry.sources.length ? `<br><span class="nfh-muted">${entry.sources.map((source) => `${e(source.title)}${source.marked ? "" : " (not marked)"}`).join(" · ")}</span>` : ""}</span></div>`).join("") : ""}
  </div>`;
  }
  function titleStatus(state10) {
    const run = state10.run;
    if (!run) return "";
    const totals = summary(run);
    if (!isFinished(run)) return `Paying: ${totals.paidCount} of ${totals.count} paid`;
    const left = unmarked(run).length;
    return left ? `${left} still to mark paid` : "Done: finish the run";
  }
  function renderTitle(state10) {
    const status = state10.open ? "" : titleStatus(state10);
    return `<span class="nfh-bp-title">Batch pay${status ? ` <span class="nfh-bp-status">· ${e(status)}</span>` : ""}</span>
    <span class="nfh-panel__tools"><button type="button" class="nfh-btn" data-nfh-bp="toggle" aria-expanded="${state10.open}" aria-controls="nfh-batch-pay-body">${state10.open ? "Hide" : "Show"}</button></span>`;
  }
  function renderBody(state10) {
    const run = state10.run;
    const sections2 = [];
    if (run) {
      if (state10.link && !state10.link.error && !state10.linkMatches) {
        sections2.push(msg("warning", "<b>This link has a different list from your unfinished run.</b> Finish or discard the run below first, then open the link again."));
      }
      sections2.push(isFinished(run) ? doneBlocks(state10, run) : runBlock(state10, run));
    } else {
      sections2.push(linkBlock(state10), sourcesBlock(state10));
    }
    sections2.push(historyBlock(state10));
    return sections2.filter(Boolean).join("");
  }
  var PANEL_ID = "nfh-batch-pay";
  var state = null;
  var waitTimer = null;
  var listWatcher = null;
  function freshState() {
    const link = parseLink(location.hash);
    const people = readDepositors();
    const run = withNames(savedRun(), people);
    return { link, linkMatches: matchesLink(run, link), run, history: history2(), people, open: !!link, site: { asked: false, loading: false, sources: [], canMail: false }, picked: /* @__PURE__ */ new Set(), action: "add", paying: false, lastAt: 0, problem: null, confirm: null, marking: false, mailing: false, mailError: null, historyOpen: false };
  }
  function panel() {
    return document.getElementById(PANEL_ID);
  }
  function render() {
    const host2 = document.querySelector(HOST_SELECTOR);
    if (!host2 || !state) return;
    state.people = readDepositors();
    state.siteAvailable = siteHasPayouts();
    let box2 = panel();
    if (!box2) {
      box2 = document.createElement("section");
      box2.id = PANEL_ID;
      box2.className = "nfh-panel nfh-bp";
      box2.setAttribute("aria-label", "Batch pay");
      box2.addEventListener("click", onClick);
      box2.addEventListener("change", onChange);
      host2.before(box2);
    }
    box2.innerHTML = `<div class="nfh-panel__title title-black top-round">${renderTitle(state)}</div>${state.open ? `<div class="nfh-panel__body" id="${PANEL_ID}-body">${renderBody(state)}</div>` : ""}`;
    clearTimeout(waitTimer);
    const wait2 = waitLeft(state.lastAt, Date.now());
    if (wait2) waitTimer = setTimeout(render, wait2 + 20);
  }
  function update(changes) {
    Object.assign(state, changes);
    if (changes.run !== void 0) saveRun(state.run);
    render();
    if (needsSite()) loadSite();
  }
  function needsSite() {
    return state.open && !state.site.asked && (state.run ? isFinished(state.run) : !state.link);
  }
  async function loadSite() {
    if (!siteHasPayouts()) return;
    state.site = { ...state.site, asked: true, loading: true };
    render();
    const site = await loadSources();
    state.site = { asked: true, loading: false, sources: site.sources, canMail: site.canMail };
    state.picked = new Set(site.sources.map((source) => source.key));
    render();
  }
  async function pay() {
    const run = state.run;
    const entry = nextItem(run);
    if (!entry || state.paying || waitLeft(state.lastAt, Date.now())) return;
    update({ paying: true, problem: null });
    let result;
    try {
      const answer = await postTornAction(`page.php?sid=${ASSETS[run.asset].sid}`, { option: ACTIONS[run.action].option, receiver: entry.id, amount: entry.amount }, { json: true });
      result = readAnswer(answer);
    } catch (error) {
      result = { paid: false, unclear: error instanceof TornActionTimeout, message: error.message };
    }
    LogInfo(`[batch-pay] ${entry.id} ${entry.amount}: ${result.paid ? "paid" : result.message}`);
    const now = Date.now();
    if (result.paid) {
      update({ paying: false, lastAt: now, run: settle(run, entry.id, "paid", now) });
    } else {
      update({ paying: false, lastAt: now, problem: result });
    }
  }
  async function mark(keys) {
    const sources = state.run.sources.filter((source) => keys.includes(source.key) && !source.marked);
    if (!sources.length) return;
    update({ marking: true, confirm: null });
    try {
      const reply = await markPaid(sources);
      update({ marking: false, run: markSources(state.run, reply?.results || {}, Date.now()) });
    } catch (error) {
      const message = error?.body?.message || "Couldn't reach the site. Try again in a minute.";
      update({ marking: false, run: markSources(state.run, Object.fromEntries(sources.map((source) => [source.key, { ok: false, message }])), Date.now()) });
    }
  }
  async function makeMail() {
    update({ mailing: true, mailError: null });
    try {
      const reply = await makeMailTemplate(state.run.sources);
      update({ mailing: false, run: { ...state.run, mail: { id: reply.id, name: reply.name, url: reply.url } } });
    } catch (error) {
      update({ mailing: false, mailError: error?.body?.message || "Couldn't save the template. Try again in a minute." });
    }
  }
  function finish() {
    if (state.run.items.some((entry) => entry.status === "paid")) remember(historyEntry(state.run, Date.now()));
    update({ run: null, confirm: null, problem: null, history: history2(), linkMatches: false, site: { asked: false, loading: false, sources: [], canMail: false } });
    if (needsSite()) loadSite();
  }
  function needsReviveCheck(keys) {
    return state.run.sources.some((source) => keys.includes(source.key) && source.kind === "revive" && !source.marked);
  }
  function onClick(event) {
    const button3 = event.target.closest("[data-nfh-bp]");
    if (!button3 || !state) return;
    const what = button3.dataset.nfhBp;
    const key = button3.dataset.nfhBpKey;
    const now = Date.now();
    switch (what) {
      case "toggle":
        update({ open: !state.open });
        if (needsSite()) loadSite();
        break;
      case "load-site":
        loadSite();
        break;
      case "pay":
        pay();
        break;
      case "skip":
        update({ problem: null, run: settle(state.run, nextItem(state.run).id, "skipped", now) });
        break;
      case "was-paid":
        update({ problem: null, run: settle(state.run, nextItem(state.run).id, "paid", now) });
        break;
      case "not-paid":
        update({ problem: null });
        break;
      case "start-link":
        update({ run: runFromLink(state.link, state.people, now), linkMatches: true });
        break;
      case "start-site":
        update({ run: runFromSources(state.site.sources, [...state.picked], state.action, now) });
        break;
      case "pick-all":
        update({ picked: new Set(state.site.sources.map((source) => source.key)) });
        break;
      case "pick-none":
        update({ picked: /* @__PURE__ */ new Set() });
        break;
      case "discard":
      case "finish":
        if (what === "finish" && !unmarked(state.run).length) finish();
        else update({ confirm: what });
        break;
      case "discard-yes":
      case "finish-yes":
        finish();
        break;
      case "confirm-no":
        update({ confirm: null });
        break;
      case "mark":
        if (needsReviveCheck([key])) update({ confirm: `mark:${key}` });
        else mark([key]);
        break;
      case "mark-yes":
        mark([key]);
        break;
      case "mark-all": {
        const keys = unmarked(state.run).map((source) => source.key);
        if (needsReviveCheck(keys)) update({ confirm: "mark-all" });
        else mark(keys);
        break;
      }
      case "mark-all-yes":
        mark(unmarked(state.run).map((source) => source.key));
        break;
      case "mail":
        makeMail();
        break;
      case "history":
        update({ historyOpen: !state.historyOpen });
        break;
    }
  }
  function onChange(event) {
    const target = event.target;
    if (target.matches("[data-nfh-bp-source]")) {
      const picked = new Set(state.picked);
      if (target.checked) picked.add(target.dataset.nfhBpSource);
      else picked.delete(target.dataset.nfhBpSource);
      update({ picked });
    } else if (target.matches("[data-nfh-bp-action]")) {
      update({ action: target.value });
    }
  }
  function namesKey(people) {
    return [...people].map(([id, person]) => `${id}:${person.name}:${person.inFaction}`).join("|");
  }
  function watchNames(host2) {
    listWatcher?.disconnect();
    let timer3 = null;
    listWatcher = new MutationObserver(() => {
      clearTimeout(timer3);
      timer3 = setTimeout(() => {
        if (!state) return;
        const people = readDepositors();
        if (namesKey(people) === namesKey(state.people)) return;
        state.people = people;
        const run = withNames(state.run, people);
        if (run !== state.run) update({ run });
        else render();
      }, 150);
    });
    listWatcher.observe(host2, { childList: true, subtree: true });
  }
  function init() {
    if (state && document.querySelector(HOST_SELECTOR)?.hasAttribute("data-nfh-bp")) {
      if (needsSite()) loadSite();
      else if (state.siteAvailable !== siteHasPayouts()) render();
    }
    ensureInjected({ containerSelector: HOST_SELECTOR, isPresent: () => !!document.querySelector(HOST_SELECTOR)?.hasAttribute("data-nfh-bp"), inject: (host2) => {
      host2.setAttribute("data-nfh-bp", "1");
      watchNames(host2);
      if (panel()) {
        render();
        return;
      }
      state = freshState();
      render();
    } });
  }
  var batch_pay_default = { name: "Batch pay", pages: [PageType.FactionControl], init };
  var viewed = () => document.visibilityState === "visible" && document.hasFocus();
  var pageInUse = () => BRAND.alertsUnfocused || viewed();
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
    } catch (e2) {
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
    } catch (e2) {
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
    const box2 = document.querySelector(".chain-box");
    if (!box2) return null;
    const title = box2.querySelector(".chain-box-title");
    const timeLeft = box2.querySelector(".chain-box-timeleft");
    const count = box2.querySelector(".chain-box-center-stat");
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
    const prefs4 = getPrefs();
    if (!flash) {
      flash = document.createElement("div");
      flash.id = FLASH_ID;
      document.body.appendChild(flash);
    }
    flash.style.backgroundColor = hexToRgba(prefs4.color, prefs4.opacity);
    flash.style.animationDuration = `${PACES[prefs4.pace]}ms`;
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
    } catch (e2) {
    }
  }
  function updateAlert({ timer: timer3, armed, staleAlert = false, test = false }) {
    const prefs4 = getPrefs();
    const low = armed && !!timer3 && timer3.active && (timer3.hits === null || timer3.hits >= MIN_CHAIN_HITS) && timer3.seconds !== null && timer3.seconds > 0 && timer3.seconds < prefs4.alertSeconds;
    const alerting = low || staleAlert || test;
    setFlashing(alerting);
    if (alerting && prefs4.beep) {
      const now = Date.now();
      if (now - lastBeepAt >= PACES[prefs4.pace] - 100) {
        lastBeepAt = now;
        beep(prefs4.volume);
      }
    }
    return low;
  }
  function stopAlert() {
    setFlashing(false);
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
    } catch (e2) {
      return null;
    }
  }
  function toMs(value) {
    if (!value) return null;
    const date = value.includes("T") ? new Date(value) : parseApiUtcDate(value);
    return date.getTime();
  }
  function usable(watches, now = Date.now()) {
    return (Array.isArray(watches) ? watches : []).filter((watch5) => {
      const end2 = toMs(watch5.end_time);
      return end2 === null || end2 > now;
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
  function remember2(board) {
    __editionStorage.setItem(BOARD_KEY, JSON.stringify({ board, timestamp: Date.now() }));
    return board;
  }
  async function boardCall(path, options2) {
    return remember2((await api(path, options2)).data);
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
  async function fetchChainTimer() {
    return (await api("/chain-watch/chain-timer")).data;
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
  var API_CACHE_SECONDS = 10;
  var API_STALE_ALERT_MS = 2e4;
  var API_RETRY_MS = 5e3;
  var API_BACKOFF_MS = 5 * 6e4;
  var MIN_POLL_MS = 1500;
  var MAX_POLL_MS = 15e3;
  function createTimerState() {
    return { anchor: null, lastFreshAt: 0, mode: "dom", apiFailing: false, firstFailAt: 0, nextPollAt: 0, inFlight: false, cacheSeconds: API_CACHE_SECONDS, blockedUntil: 0 };
  }
  function recordDomReading(state10, domTimer, now) {
    state10.mode = "dom";
    state10.apiFailing = false;
    state10.firstFailAt = 0;
    state10.nextPollAt = 0;
    if (domTimer !== null) {
      state10.anchor = { active: !!domTimer.active, seconds: domTimer.seconds, hits: domTimer.hits, capturedAt: now };
      state10.lastFreshAt = now;
    }
    return state10;
  }
  function wantsApiMode(state10, { armed, hasWatch = false, hasToken = true } = {}) {
    return !!armed && !!hasToken && (!!hasWatch || !!state10.anchor?.active);
  }
  function enterApiMode(state10, now) {
    if (state10.mode !== "api") {
      state10.mode = "api";
      state10.nextPollAt = 0;
      if (state10.lastFreshAt === 0) {
        state10.lastFreshAt = now;
      }
    }
    return state10;
  }
  function exitApiMode(state10) {
    if (state10.mode !== "dom") {
      state10.mode = "dom";
      state10.apiFailing = false;
      state10.firstFailAt = 0;
      state10.nextPollAt = 0;
    }
    return state10;
  }
  function clampDelay(ms) {
    const value = Number(ms);
    if (!Number.isFinite(value)) return API_CACHE_SECONDS * 1e3;
    return Math.min(MAX_POLL_MS, Math.max(MIN_POLL_MS, value));
  }
  function recordApiSuccess(state10, payload, now, { hasWatch = false } = {}) {
    state10.inFlight = false;
    state10.apiFailing = false;
    state10.firstFailAt = 0;
    state10.lastFreshAt = now;
    const data = payload && typeof payload === "object" ? payload : {};
    const cacheSeconds = Number(data.cache_seconds);
    if (Number.isFinite(cacheSeconds) && cacheSeconds > 0) {
      state10.cacheSeconds = cacheSeconds;
    }
    const timeout = Number(data.timeout);
    const hits = Number(data.hits);
    const active = !!data.active;
    state10.anchor = { active, seconds: Number.isFinite(timeout) ? Math.max(0, Math.floor(timeout)) : null, hits: Number.isFinite(hits) ? hits : null, capturedAt: now };
    if (active || hasWatch) {
      state10.nextPollAt = now + clampDelay(data.next_poll_ms);
    } else {
      exitApiMode(state10);
    }
    return state10;
  }
  function recordApiFailure(state10, now, { status = 0, hasWatch = false } = {}) {
    state10.inFlight = false;
    state10.apiFailing = true;
    if (!state10.firstFailAt) {
      state10.firstFailAt = now;
    }
    if (status === 401 || status === 403 || status === 404 || status === 423) {
      state10.blockedUntil = now + API_BACKOFF_MS;
      state10.nextPollAt = state10.blockedUntil;
      return state10;
    }
    const active = !!state10.anchor?.active;
    if (!active && !hasWatch) {
      exitApiMode(state10);
      return state10;
    }
    state10.nextPollAt = now + API_RETRY_MS;
    return state10;
  }
  function projectTimer(state10, now) {
    if (!state10.anchor) return null;
    if (state10.mode === "dom") {
      return { active: state10.anchor.active, seconds: state10.anchor.seconds, hits: state10.anchor.hits };
    }
    if (!state10.anchor.active) {
      return { active: false, seconds: 0, hits: state10.anchor.hits };
    }
    if (state10.anchor.seconds === null) {
      return { active: true, seconds: null, hits: state10.anchor.hits };
    }
    const elapsed = Math.max(0, Math.floor((now - state10.anchor.capturedAt) / 1e3));
    const seconds = Math.max(0, state10.anchor.seconds - elapsed);
    return { active: seconds > 0, seconds, hits: state10.anchor.hits };
  }
  function shouldPollApi(state10, now, { armed, hasToken, hasWatch = false }) {
    return state10.mode === "api" && wantsApiMode(state10, { armed, hasWatch, hasToken }) && !state10.inFlight && now >= state10.blockedUntil && now >= state10.nextPollAt;
  }
  function evaluateApiStatus(state10, now, { armed, checkedIn = false, minChainHits = 25 }) {
    const staleMs = state10.lastFreshAt > 0 ? Math.max(0, now - state10.lastFreshAt) : 0;
    const staleSeconds = Math.floor(staleMs / 1e3);
    const apiStale = state10.mode === "api" && state10.apiFailing && staleMs >= API_STALE_ALERT_MS;
    const eligibleChain = !!state10.anchor && state10.anchor.active && (state10.anchor.hits === null || state10.anchor.hits >= minChainHits);
    const staleAlert = !!armed && apiStale && (eligibleChain || !!checkedIn);
    return { mode: state10.mode, cacheSeconds: state10.cacheSeconds, apiFailing: state10.apiFailing, apiStale, staleSeconds, staleAlert };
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
  function barState(board, summary2, now) {
    const { myCheckin, myNext, current: current2 } = summary2;
    const checkInButton = (primary) => button("checkin", "Check in", { primary });
    if (myCheckin) {
      if (myCheckin.status === "past_slot") {
        return { tone: "attn", text: "Your slot ended. Still watching?", actions: button("stay", "Stay on", { primary: true, data: { checkin: myCheckin.id } }) + button("checkout", "Check out") };
      }
      const next = myNext ? ` · next slot ${slotLabel(slotStart(myNext))}` : "";
      return { tone: "in", text: `Checked in · ${duration(now - Date.parse(myCheckin.checked_in_at))}${next}`, actions: button("checkout", "Check out") };
    }
    if (summary2.myCurrent) {
      return { tone: "attn", text: "Your slot is running", actions: checkInButton(true) };
    }
    if (myNext) {
      const wait2 = slotStart(myNext) - now;
      if (wait2 <= SOON_MS) {
        return { tone: "attn", text: `Your slot starts in ${duration(wait2)}`, actions: checkInButton(true) };
      }
      return { tone: "", text: `Your next slot: ${slotLabel(slotStart(myNext))} TCT · in ${duration(wait2)}`, actions: summary2.started ? checkInButton(false) : "" };
    }
    if (!summary2.started) {
      const start3 = Date.parse(board.start_time);
      return { tone: "", text: `Starts ${slotLabel(start3)} TCT · in ${duration(start3 - now)}`, actions: "" };
    }
    const watching = summary2.checkins.length;
    const open = current2 ? Math.max(0, current2.cap - current2.paid_count) : 0;
    return { tone: "", text: `${watching} checked in` + (open > 0 ? ` · <span class="nfh-cw-need">${current2.rate > 0 ? `this hour has ${open} open paid spot${open === 1 ? "" : "s"}` : `this hour needs ${open} more watcher${open === 1 ? "" : "s"}`}</span>` : ""), actions: checkInButton(false) };
  }
  function alertChip(prefs4, armed) {
    let label = `Alert ${formatAlertTime(prefs4.alertSeconds)}`;
    let title = `Flashes the page when an active chain of at least ${MIN_CHAIN_HITS} hits drops below ${formatAlertTime(prefs4.alertSeconds)}. Click for settings.`;
    if (prefs4.alertMode === AlertMode.Off) {
      label = "Alert off";
      title = "Chain timer alert is off. Click for settings.";
    } else if (!armed) {
      title = prefs4.alertMode === AlertMode.Watch ? `Chain timer alert is waiting: your faction has no chain watch set up on ${BRAND.site}. Click for settings.` : "Chain timer alert is waiting: you are not checked in to a chain watch. Click for settings.";
    }
    return `<button type="button" class="nfh-cw-chip${armed ? " is-armed" : ""}" data-action="settings" title="${escapeHtml(title)}">${escapeHtml(label)}</button>`;
  }
  var hasDms = (board) => !board || board.discord !== false;
  function modeBadge(timerStatus2, armed) {
    if (!armed || !timerStatus2 || timerStatus2.mode !== "api") {
      return "";
    }
    if (timerStatus2.apiStale) {
      return `<span class="nfh-cw-mode is-error" title="Chain timer updates from ${BRAND.site} are failing — counting down locally from the last reading">API failed · ${timerStatus2.staleSeconds}s</span>`;
    }
    return `<span class="nfh-cw-mode" title="Tab is unfocused — checking the chain timer through ${BRAND.site} (${timerStatus2.cacheSeconds}s cache)">API mode · ${timerStatus2.cacheSeconds}s</span>`;
  }
  function renderBar({ board, watches, prefs: prefs4, armed, chainActive, timerStatus: timerStatus2 = null, flash, busy: busy2, now }) {
    const summary2 = board ? summarize(board, now) : null;
    const state10 = summary2 ? barState(board, summary2, now) : { tone: "", text: '<span class="nfh-cw-muted">No chain watch scheduled</span>', actions: "" };
    if (summary2 && summary2.started && !summary2.myCheckin && chainActive && armed && state10.tone !== "attn") {
      state10.text = '<span class="nfh-cw-need" title="Check in so your time watching is recorded on the chain watch sheet">Not checked in</span> · ' + state10.text;
      state10.actions = button("checkin", "Check in");
    }
    let effectiveText = state10.text;
    let effectiveTone = state10.tone;
    if (armed && timerStatus2 && timerStatus2.apiStale) {
      effectiveTone = "attn";
      effectiveText = `<span class="nfh-cw-error">Chain timer API offline (${timerStatus2.staleSeconds}s) — counting down locally</span>`;
    }
    const title = board && board.title ? `<span class="nfh-cw-title">${escapeHtml(board.title)}</span>` : "";
    const status = flash ? `<span class="${flash.error ? "nfh-cw-error" : "nfh-cw-ok"}">${escapeHtml(flash.text)}</span>` : effectiveText;
    const expandable = !!board;
    const expanded = expandable && prefs4.expanded;
    const picker = watches.length > 1 ? `<select class="nfh-cw-picker" data-role="watch-picker" title="Chain watch">${watches.map((watch5) => `<option value="${escapeHtml(watch5.id)}"${board && board.id === watch5.id ? " selected" : ""}>${escapeHtml(watch5.title || `Chain watch #${watch5.id}`)}</option>`).join("")}</select>` : title;
    return { tone: effectiveTone, html: `<button type="button" class="nfh-cw-toggle" data-action="toggle"${expandable ? "" : " disabled"} aria-expanded="${expanded}"><span class="nfh-cw-caret">${expandable ? expanded ? "▾" : "▸" : "·"}</span>Chain Watch</button>` + picker + `<span class="nfh-cw-status"${expandable ? ' data-action="toggle"' : ""}>${status}</span><span class="nfh-cw-actions${busy2 ? " is-busy" : ""}">${state10.actions}</span>` + modeBadge(timerStatus2, armed) + alertChip(prefs4, armed) };
  }
  function overCapNote(slot) {
    return ` <span class="nfh-cw-muted">(${slot.rate > 0 ? "unpaid" : "extra"})</span>`;
  }
  function fillText(slot) {
    return `${slot.paid_count}/${slot.cap} ${slot.rate > 0 ? "paid" : "filled"}`;
  }
  function rosterSection(summary2, board, now) {
    const { slots } = summary2;
    if (slots.length === 0) {
      return '<div class="nfh-cw-muted">No open slots in the current signup window.</div>';
    }
    const firstRunning = slotStart(slots[0]) <= now;
    const rows2 = slots.slice(0, ROSTER_SLOTS).map((slot, index) => {
      const running = slot === summary2.current;
      const heading = running ? "Now" : index === (firstRunning ? 1 : 0) ? "Up next" : "Then";
      const names = slot.signups.map((signup) => {
        const present = summary2.checkedInIds.has(Number(signup.player_id));
        const staffCheckIn = running && !present && board.can_manage_attendance && signup.player_id && !signup.is_me ? button("staff-in", "check in", { data: { player: signup.player_id }, title: `Check ${playerName(signup)} in` }) : "";
        return `<span class="nfh-cw-person${present ? " is-present" : ""}${signup.is_me ? " is-me" : ""}" title="${present ? "Checked in" : "Not checked in"}">` + playerLink(signup) + (signup.paid ? "" : overCapNote(slot)) + staffCheckIn + "</span>";
      });
      return `<div class="nfh-cw-roster-row${running ? " is-now" : ""}"><span class="nfh-cw-roster-when">${heading}</span><span class="nfh-cw-roster-time">${slotLabel(slotStart(slot))}</span><span class="nfh-cw-people">${names.length ? names.join("") : '<span class="nfh-cw-need">nobody signed up</span>'}</span></div>`;
    });
    return rows2.join("");
  }
  function checkinSection(summary2, board, ui, now) {
    const rows2 = summary2.checkins.map((checkin) => {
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
  function slotDetail(slot, busy2) {
    const start3 = slotStart(slot);
    const isMine = slot.signups.some((signup) => signup.is_me);
    const waitlist = slot.total_count - slot.paid_count;
    const names = slot.signups.map((signup) => `<span class="nfh-cw-person nfh-cw-person--plain${signup.is_me ? " is-me" : ""}">${playerLink(signup)}${signup.paid ? "" : overCapNote(slot)}</span>`).join("");
    const paid = slot.rate > 0;
    const unpaidWarning = !isMine && slot.paid_count >= slot.cap ? paid ? '<span class="nfh-cw-need">Paid spots are full: you would be unpaid unless staff approve it.</span>' : '<span class="nfh-cw-muted">This hour is covered: extra watchers are welcome.</span>' : "";
    return `<div class="nfh-cw-detail"><div><strong>${slotLabel(start3)}–${hourLabel(start3 + HOUR_MS)} TCT</strong> <span class="nfh-cw-muted">(${escapeHtml(localTime(start3))} your time)</span>` + (paid ? ` · ${escapeHtml(slot.rate)} xanax/hr${slot.is_premium ? " ★" : ""}` : "") + (slot.range_label ? ` · ${escapeHtml(slot.range_label)}` : "") + ` · ${escapeHtml(fillText(slot))}` + (waitlist > 0 ? ` (+${waitlist} ${paid ? "unpaid" : "extra"})` : "") + `</div><div class="nfh-cw-people">${names || '<span class="nfh-cw-muted">Nobody signed up yet.</span>'}</div><div class="nfh-cw-detail-actions${busy2 ? " is-busy" : ""}">` + (isMine ? button("leave", "Leave this slot", { data: { slot: slot.slot_start_iso } }) : button("signup", "Sign up", { primary: true, data: { slot: slot.slot_start_iso } })) + unpaidWarning + "</div></div>";
  }
  function slotsSection(summary2, ui, busy2) {
    const { slots } = summary2;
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
      const isMine = summary2.mine.includes(slot);
      const classes = ["nfh-cw-slot", `nfh-cw-slot--${slotFill(slot)}`, isMine ? "is-mine" : "", slot === summary2.current ? "is-now" : "", ui.selectedSlot === slot.slot_start_iso ? "is-selected" : ""];
      const tip = `${slotLabel(slotStart(slot))} TCT · ${slot.rate > 0 ? `${slot.rate} xanax/hr · ` : ""}${fillText(slot)}${isMine ? " · you are signed up" : ""}`;
      return `<button type="button" class="${classes.filter(Boolean).join(" ")}" data-action="slot" data-slot="${escapeHtml(slot.slot_start_iso)}" title="${escapeHtml(tip)}"><span class="nfh-cw-slot-hour">${pad(new Date(slotStart(slot)).getUTCHours())}${slot.is_premium ? "★" : ""}</span><span class="nfh-cw-slot-fill">${escapeHtml(slot.paid_count)}/${escapeHtml(slot.cap)}</span></button>`;
    }).join("") + "</div></div>").join("");
    const selected = slots.find((slot) => slot.slot_start_iso === ui.selectedSlot);
    const mine = summary2.mine.length ? `Your slots: ${summary2.mine.map((slot) => slotLabel(slotStart(slot))).join(", ")}` : "Pick an hour to see who is on it and sign up.";
    return `<div class="nfh-cw-muted nfh-cw-mine">${mine}</div>` + grid + (selected ? slotDetail(selected, busy2) : "");
  }
  function section(title, body) {
    return `<div class="nfh-cw-section"><div class="nfh-cw-heading">${title}</div><div class="nfh-cw-section-body">${body}</div></div>`;
  }
  function renderPanel({ board, prefs: prefs4, ui, busy: busy2, now }) {
    const summary2 = summarize(board, now);
    const pays = board.pays !== false;
    const pay2 = (board.default_rate > 0 ? `${escapeHtml(board.default_rate)} xanax/hr · ${escapeHtml(board.default_slot_cap)} paid per slot` : `${escapeHtml(board.default_slot_cap)} watchers per slot`) + (pays ? " · ★ pays more" : "");
    return '<div class="nfh-cw-cols">' + section("On watch", rosterSection(summary2, board, now)) + section(`Checked in <span class="nfh-cw-muted">${summary2.checkins.length}</span>`, checkinSection(summary2, board, ui, now)) + "</div>" + section(`Slots <span class="nfh-cw-muted">TCT · ${pay2}</span>`, slotsSection(summary2, ui, busy2)) + '<div class="nfh-cw-footer">' + (hasDms(board) ? `<label title="Applies to slots you sign up for from here"><input type="checkbox" data-pref="dmReminder"${prefs4.dmReminder ? " checked" : ""}> Discord DM reminder before my slots</label>` + button("test-dm", "Test DM", { title: "Send yourself a test reminder on Discord" }) : "") + button("refresh", "Refresh") + (/^https?:\/\//.test(board.signup_url || "") ? `<a class="nfh-cw-link" href="${escapeHtml(board.signup_url)}" target="_blank" rel="noopener">Open on ${BRAND.site}</a>` : "") + "</div>";
  }
  var ALERT_MODE_HELP = { [AlertMode.Always]: `You are alerted whenever your faction has an active chain in Torn and its timer gets low, whether or not a chain watch exists on ${BRAND.site}.`, [AlertMode.Watch]: `You are alerted only when both are true: your faction has an active chain in Torn, and it has a chain watch set up on ${BRAND.site}. Other chains never alert.`, [AlertMode.CheckedIn]: `You are alerted only when all three are true: your faction has an active chain in Torn, it has a chain watch set up on ${BRAND.site}, and you are checked in to it.`, [AlertMode.Off]: "You are never alerted about the chain timer." };
  function renderSettings({ prefs: prefs4, legacyScript }) {
    const option = (value, label, current2) => `<option value="${value}"${value === current2 ? " selected" : ""}>${label}</option>`;
    return `<div class="nfh-cw-settings-row"><label>Chain timer alert <select data-pref="alertMode">` + option(AlertMode.Always, "Any active chain", prefs4.alertMode) + option(AlertMode.Watch, "Only chains with a chain watch", prefs4.alertMode) + option(AlertMode.CheckedIn, "Only while I'm checked in", prefs4.alertMode) + option(AlertMode.Off, "Off", prefs4.alertMode) + `</select></label><label>Alert below <input type="text" class="nfh-cw-input nfh-cw-time" data-pref="alertSeconds" value="${formatAlertTime(prefs4.alertSeconds)}" maxlength="4" title="m:ss, up to 4:59"></label><label>Pace <select data-pref="pace">` + option("fast", "Fast", prefs4.pace) + option("normal", "Normal", prefs4.pace) + option("slow", "Slow", prefs4.pace) + `</select></label><label>Colour <input type="color" data-pref="color" value="${escapeHtml(prefs4.color)}"></label><label>Strength <input type="range" data-pref="opacity" min="5" max="100" value="${Math.round(prefs4.opacity * 100)}"></label><label><input type="checkbox" data-pref="beep"${prefs4.beep ? " checked" : ""}> Beep</label><label>Volume <input type="range" data-pref="volume" min="1" max="100" value="${Math.round(prefs4.volume * 100)}"></label>` + button("test-alert", "Test", { title: "Preview the alert for a few seconds" }) + `<label title="On territory war walls: strike through your own members and highlight enemies"><input type="checkbox" data-pref="markWall"${prefs4.markWall ? " checked" : ""}> Mark wall targets</label></div><div class="nfh-cw-muted nfh-cw-help">${ALERT_MODE_HELP[prefs4.alertMode]}` + (prefs4.alertMode === AlertMode.Off ? "" : ` Chains under ${MIN_CHAIN_HITS} hits never alert.`) + "</div>" + (legacyScript ? '<div class="nfh-cw-need">The old "Chain watcher" script is still running. This replaces it, so you can remove it (otherwise both will alert).</div>' : "");
  }
  var ROOT_ID = "nfh-chain-watch";
  var ANCHOR_SELECTOR = "#faction_war_list_id";
  var HOUR_MS2 = 60 * 60 * 1e3;
  var POLL_EXPANDED_MS = 60 * 1e3;
  var POLL_ENGAGED_MS = 2 * 60 * 1e3;
  var POLL_IDLE_MS = 5 * 60 * 1e3;
  var LIST_RECHECK_MS = 60 * 1e3;
  var TEST_ALERT_MS = 5e3;
  var state2 = { watches: [], watchId: null, board: null, lastFetchAt: 0, lastListAt: 0, loading: false, busy: false, flash: null, settingsOpen: false, testUntil: 0, chainActive: false, ui: { selectedSlot: null, searchQuery: "", searchResults: null, searchLoading: false } };
  var root = null;
  var regions = {};
  var renderedHtml = {};
  var ticker = null;
  var tickCount = 0;
  var searchTimer = null;
  var timerState = createTimerState();
  var timerStatus = evaluateApiStatus(timerState, Date.now(), { armed: false, checkedIn: false, minChainHits: MIN_CHAIN_HITS });
  function applyWallMarking() {
    document.body.classList.toggle("nfh-mark-wall", getPrefs().markWall);
  }
  function isCheckedIn() {
    return !!state2.board && (state2.board.checkins || []).some((checkin) => checkin.is_me);
  }
  function isArmed() {
    switch (getPrefs().alertMode) {
      case AlertMode.Always:
        return true;
      case AlertMode.Watch:
        return !!state2.board;
      case AlertMode.CheckedIn:
        return isCheckedIn();
      default:
        return false;
    }
  }
  function setBoard(board) {
    if (!board || board.is_finished || board.status !== "active") {
      clearChainWatchCache();
      state2.board = null;
      state2.watchId = null;
      state2.watches = [];
      state2.lastListAt = 0;
      return;
    }
    state2.board = board;
    const selected = state2.ui.selectedSlot;
    if (selected && !board.slots.some((slot) => slot.slot_start_iso === selected)) {
      state2.ui.selectedSlot = null;
    }
  }
  function setFlash(text, error = false) {
    state2.flash = { text, error, until: Date.now() + (error ? 7e3 : 4e3) };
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
  function render2() {
    if (!root || !root.isConnected) return;
    const now = Date.now();
    const prefs4 = getPrefs();
    const bar2 = renderBar({ board: state2.board, watches: state2.watches, prefs: prefs4, armed: isArmed(), chainActive: state2.chainActive, timerStatus, flash: state2.flash, busy: state2.busy, now });
    setRegion("bar", bar2.html);
    root.className = "nfh-cw" + (bar2.tone ? ` nfh-cw--${bar2.tone}` : "");
    const showPanel = !!state2.board && prefs4.expanded;
    regions.panel.hidden = !showPanel;
    if (showPanel) {
      setRegion("panel", renderPanel({ board: state2.board, prefs: prefs4, ui: state2.ui, busy: state2.busy, now }));
    }
    regions.settings.hidden = !state2.settingsOpen;
  }
  function renderSettingsRegion() {
    regions.settings.innerHTML = renderSettings({ prefs: getPrefs(), legacyScript: !!document.getElementById("JoxDiv") });
  }
  async function refreshBoard() {
    if (state2.loading || state2.watchId === null) return;
    state2.loading = true;
    state2.lastFetchAt = Date.now();
    try {
      setBoard(await fetchBoard(state2.watchId));
    } catch (error) {
      LogInfo("Chain watch board fetch failed:", error);
      if (error && (error.status === 403 || error.status === 404)) {
        setBoard(null);
      }
    } finally {
      state2.loading = false;
      render2();
    }
  }
  async function load({ force = false } = {}) {
    state2.lastListAt = Date.now();
    state2.watches = await getActiveWatches({ force });
    if (!state2.watches.some((watch5) => watch5.id === state2.watchId)) {
      state2.watchId = state2.watches.length ? state2.watches[0].id : null;
      state2.board = null;
    }
    if (state2.watchId === null) {
      state2.board = null;
      render2();
      return;
    }
    const cached = cachedBoard(state2.watchId);
    if (cached && cached.timestamp > state2.lastFetchAt) {
      state2.lastFetchAt = cached.timestamp;
      setBoard(cached.board);
    }
    render2();
    if (state2.watchId !== null && (force || Date.now() - state2.lastFetchAt > BOARD_FRESH_MS)) {
      await refreshBoard();
    }
  }
  function pollDue(now) {
    if (document.hidden || root.offsetParent === null || state2.loading || state2.busy) {
      return false;
    }
    if (state2.watchId === null) {
      return now - state2.lastListAt > LIST_RECHECK_MS;
    }
    const sinceHour = now % HOUR_MS2;
    if (sinceHour > 2e4 && state2.lastFetchAt < now - sinceHour) {
      return true;
    }
    let interval = POLL_IDLE_MS;
    if (getPrefs().expanded) {
      interval = POLL_EXPANDED_MS;
    } else if (isCheckedIn() || state2.board && state2.board.slots.some((slot) => slot.signups.some((signup) => signup.is_me))) {
      interval = POLL_ENGAGED_MS;
    }
    return now - state2.lastFetchAt > interval;
  }
  function statusChanged(a, b) {
    return a.mode !== b.mode || a.apiStale !== b.apiStale || a.apiStale && a.staleSeconds !== b.staleSeconds || a.cacheSeconds !== b.cacheSeconds;
  }
  async function pollChainTimer() {
    timerState.inFlight = true;
    try {
      const data = await fetchChainTimer();
      if (timerState.mode !== "api") {
        timerState.inFlight = false;
        return;
      }
      recordApiSuccess(timerState, data, Date.now(), { hasWatch: !!state2.board });
    } catch (error) {
      if (timerState.mode !== "api") {
        timerState.inFlight = false;
        return;
      }
      LogInfo("Chain timer API fallback failed:", error);
      recordApiFailure(timerState, Date.now(), { status: error && typeof error.status === "number" ? error.status : 0, hasWatch: !!state2.board });
    }
    if (root && root.isConnected) {
      evaluateAndPaint(Date.now());
    }
  }
  function evaluateAndPaint(now) {
    const armed = isArmed();
    const timer3 = viewed() || timerState.mode === "api" ? projectTimer(timerState, now) : null;
    const nextStatus = evaluateApiStatus(timerState, now, { armed, checkedIn: isCheckedIn(), minChainHits: MIN_CHAIN_HITS });
    updateAlert({ timer: timer3, armed, staleAlert: nextStatus.staleAlert, test: now < state2.testUntil });
    const chainActive = !!timer3 && timer3.active;
    const needRender = chainActive !== state2.chainActive || statusChanged(timerStatus, nextStatus) || state2.flash && now > state2.flash.until;
    state2.chainActive = chainActive;
    timerStatus = nextStatus;
    if (state2.flash && now > state2.flash.until) {
      state2.flash = null;
    }
    if (needRender) {
      render2();
    } else if (++tickCount % 15 === 0) {
      render2();
    }
  }
  function tick() {
    if (!root || !root.isConnected) {
      stop();
      return;
    }
    const now = Date.now();
    const armed = isArmed();
    const hasWatch = !!state2.board;
    const hasToken = !!getApiToken();
    if (viewed()) {
      recordDomReading(timerState, readChainTimer(), now);
    } else if (wantsApiMode(timerState, { armed, hasWatch, hasToken })) {
      enterApiMode(timerState, now);
      if (shouldPollApi(timerState, now, { armed, hasWatch, hasToken })) {
        pollChainTimer();
      }
    } else {
      exitApiMode(timerState);
    }
    evaluateAndPaint(now);
    if (pollDue(now)) {
      if (state2.watchId === null) {
        load();
      } else {
        refreshBoard();
      }
    }
  }
  function onFocusChange() {
    if (root && root.isConnected) {
      tick();
    }
  }
  function stop() {
    clearInterval(ticker);
    ticker = null;
    window.removeEventListener("focus", onFocusChange);
    window.removeEventListener("blur", onFocusChange);
    document.removeEventListener("visibilitychange", onFocusChange);
    root = null;
    stopAlert();
  }
  async function act(work, successText, failureText) {
    if (state2.busy || state2.watchId === null) return;
    state2.busy = true;
    render2();
    try {
      const board = await work(state2.watchId);
      if (board) {
        state2.lastFetchAt = Date.now();
        setBoard(board);
      }
      setFlash(successText);
    } catch (error) {
      LogInfo("Chain watch action failed:", error);
      setFlash(errorMessage(error, failureText), true);
    } finally {
      state2.busy = false;
      render2();
    }
  }
  function markSearchResult(playerId, checkedIn) {
    for (const member of state2.ui.searchResults || []) {
      if (Number(member.player_id) === playerId) member.checked_in = checkedIn;
    }
  }
  function onClick2(event) {
    const target = event.target.closest("[data-action]");
    if (!target || !root.contains(target)) return;
    const { action } = target.dataset;
    switch (action) {
      case "toggle":
        if (!state2.board) return;
        setPrefs({ expanded: !getPrefs().expanded });
        render2();
        if (getPrefs().expanded && Date.now() - state2.lastFetchAt > BOARD_FRESH_MS) {
          refreshBoard();
        }
        break;
      case "settings":
        state2.settingsOpen = !state2.settingsOpen;
        if (state2.settingsOpen) renderSettingsRegion();
        render2();
        break;
      case "test-alert":
        state2.testUntil = Date.now() + TEST_ALERT_MS;
        updateAlert({ timer: projectTimer(timerState, Date.now()), armed: isArmed(), staleAlert: timerStatus.staleAlert, test: true });
        break;
      case "refresh":
        load({ force: true });
        break;
      case "slot":
        state2.ui.selectedSlot = state2.ui.selectedSlot === target.dataset.slot ? null : target.dataset.slot;
        render2();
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
        act((id) => claimSlot(id, slot, getPrefs().dmReminder && hasDms(state2.board)), `Signed up for ${slotLabel(Date.parse(slot))} TCT.`, "Could not sign you up.");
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
      const watchId = state2.watchId;
      state2.ui.searchLoading = true;
      render2();
      try {
        const results = await searchMembers(watchId, query);
        if (state2.ui.searchQuery.trim() === query) {
          state2.ui.searchResults = results;
        }
      } catch (error) {
        state2.ui.searchResults = null;
        setFlash(errorMessage(error, "Could not search the faction members."), true);
      } finally {
        state2.ui.searchLoading = false;
        render2();
      }
    }, 350);
  }
  function onInput(event) {
    const target = event.target;
    if (target.dataset.role === "member-search") {
      state2.ui.searchQuery = target.value;
      clearTimeout(searchTimer);
      const query = target.value.trim();
      if (query.length < 2) {
        if (state2.ui.searchResults) {
          state2.ui.searchResults = null;
          render2();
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
  function onChange2(event) {
    const target = event.target;
    if (target.dataset.role === "watch-picker") {
      state2.watchId = Number(target.value);
      state2.board = null;
      state2.lastFetchAt = 0;
      state2.ui = { selectedSlot: null, searchQuery: "", searchResults: null, searchLoading: false };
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
    render2();
  }
  function mount(anchor) {
    root = document.createElement("div");
    root.id = ROOT_ID;
    root.className = "nfh-cw";
    root.innerHTML = '<div class="nfh-cw-bar"></div><div class="nfh-cw-settings" hidden></div><div class="nfh-cw-panel" hidden></div>';
    regions = { bar: root.querySelector(".nfh-cw-bar"), settings: root.querySelector(".nfh-cw-settings"), panel: root.querySelector(".nfh-cw-panel") };
    renderedHtml = {};
    state2.settingsOpen = false;
    root.addEventListener("click", onClick2);
    root.addEventListener("input", onInput);
    root.addEventListener("change", onChange2);
    anchor.insertAdjacentElement("afterend", root);
    if (state2.watchId === null) {
      state2.watches = cachedWatches();
      state2.watchId = state2.watches.length ? state2.watches[0].id : null;
    }
    if (state2.watchId !== null && !state2.board) {
      const cached = cachedBoard(state2.watchId);
      if (cached) {
        state2.lastFetchAt = cached.timestamp;
        setBoard(cached.board);
      }
    }
    timerState = createTimerState();
    timerStatus = evaluateApiStatus(timerState, Date.now(), { armed: isArmed(), checkedIn: isCheckedIn(), minChainHits: MIN_CHAIN_HITS });
    render2();
    window.addEventListener("focus", onFocusChange);
    window.addEventListener("blur", onFocusChange);
    document.addEventListener("visibilitychange", onFocusChange);
    if (!ticker) {
      ticker = setInterval(tick, 1e3);
    }
    load();
    tick();
    LogInfo("Chain watch bar inserted");
  }
  function init2() {
    applyWallMarking();
    if (!isOwnFactionMainTab()) return;
    ensureInjected({ containerSelector: ANCHOR_SELECTOR, isPresent: () => !!document.getElementById(ROOT_ID), inject: mount });
  }
  var chain_watch_default = { name: "chain-watch", pages: [PageType.Faction], init: init2 };
  async function fetchBankStatus() {
    if (!getApiToken()) return null;
    return api("/bank-request/status");
  }
  function submitBankRequest({ amount, onlineNeeded }) {
    return api("/bank-request", { method: "POST", data: { amount, online_needed: Boolean(onlineNeeded) } });
  }
  function cancelBankRequest(requestId) {
    return api(`/bank-request/${requestId}/cancel`, { method: "POST", data: {} });
  }
  function errorMessage2(error, fallback) {
    if (error && error.status === 401) {
      return `${BRAND.site} no longer accepts this device's key. Press Connect in the bar at the top of the page.`;
    }
    if (error && error.body && typeof error.body.message === "string" && error.body.message.trim()) {
      return error.body.message;
    }
    if (error && error.body && typeof error.body.error === "string" && error.body.error.trim()) {
      return error.body.error;
    }
    if (error && error.status === 403) {
      return "You don't have access to do that on faction bank requests.";
    }
    return fallback;
  }
  function etaSummary(eta) {
    if (eta && eta.available && eta.label) {
      return eta.label;
    }
    return "No ETA history yet";
  }
  function etaTooltip(eta) {
    if (eta && eta.available) {
      return `${eta.window_utc || ""} (${eta.sample_count || 0} fulfilled)`;
    }
    return "Not enough fulfilled requests yet to estimate";
  }
  function renderBar2(state10) {
    const { active, eta, confirmOpen, cancelNotice, busy: busy2 } = state10;
    const disabled = busy2 ? " disabled" : "";
    if (active) {
      const claimed = active.status === "claimed";
      const statusLabel = claimed ? `Claimed by ${escapeHtml(active.claimed_by || "a banker")}` : "Request open — waiting for banker";
      const meta = `${escapeHtml(active.amount)}${active.online_needed ? ", online only" : ", offline OK"}`;
      return `<span class="nfh-fb-title">Faction Bank</span><span class="nfh-fb-status${claimed ? " is-claimed" : " is-pending"}">${statusLabel}</span><span class="nfh-fb-meta">(${meta})</span><span class="nfh-fb-actions"><button type="button" class="nfh-btn" data-action="cancel-request"${disabled}>Cancel request</button></span>`;
    }
    let centerHtml = "";
    if (cancelNotice) {
      centerHtml = `<span class="nfh-fb-notice ${cancelNotice.claimed ? "is-warn" : "is-info"}"><span class="nfh-fb-notice-text">${escapeHtml(cancelNotice.text)}</span><button type="button" class="nfh-fb-dismiss" data-action="dismiss-notice" aria-label="Dismiss">×</button></span>`;
    } else if (eta && eta.available && eta.label && !confirmOpen) {
      centerHtml = `<span class="nfh-fb-muted" title="${escapeHtml(etaTooltip(eta))}">${escapeHtml(eta.label)}</span>`;
    } else if (state10.error && !confirmOpen) {
      centerHtml = `<span class="nfh-fb-error">${escapeHtml(state10.error)}</span>`;
    }
    const toggleLabel = confirmOpen ? "Close" : "Request bank";
    const toggleAction = confirmOpen ? "close-confirm" : "open-confirm";
    return `<span class="nfh-fb-title">Faction Bank</span><span class="nfh-fb-middle">${centerHtml}</span><span class="nfh-fb-actions"><button type="button" class="nfh-btn nfh-btn--primary" data-action="${toggleAction}"${disabled}>${toggleLabel}</button></span>`;
  }
  function renderConfirm(state10) {
    if (state10.active || !state10.confirmOpen) return "";
    const disabled = state10.busy ? " disabled" : "";
    const checked = state10.draftOfflineOk ? " checked" : "";
    const errHtml = state10.error ? `<span class="nfh-fb-error">${escapeHtml(state10.error)}</span>` : "";
    return `<div class="nfh-fb-confirm-row"><label class="nfh-fb-field"><span class="nfh-fb-label">Amount</span><input type="text" class="nfh-fb-input" data-role="amount" maxlength="500" value="${escapeHtml(state10.draftAmount)}" placeholder="all or amount (e.g. 50m)"${disabled} /></label><label class="nfh-fb-check"><input type="checkbox" data-role="offline-ok"${checked}${disabled} /> Can send while offline</label><span class="nfh-fb-eta" title="${escapeHtml(etaTooltip(state10.eta))}">${escapeHtml(etaSummary(state10.eta))}</span><span class="nfh-fb-confirm-actions"><button type="button" class="nfh-btn nfh-btn--primary" data-action="submit"${disabled}>Send request</button><button type="button" class="nfh-btn" data-action="close-confirm"${disabled}>Cancel</button></span></div>` + errHtml;
  }
  var ROOT_ID2 = "nfh-faction-bank";
  var ANCHOR_SELECTOR2 = "#faction_war_list_id";
  var CHAIN_WATCH_ID = "nfh-chain-watch";
  var POLL_MS = 15 * 1e3;
  var root2 = null;
  var regions2 = null;
  var pollTimer = null;
  var visibilityBound = false;
  var rendered = { bar: null, confirm: null };
  var state3 = { available: false, eta: null, active: null, confirmOpen: false, draftAmount: "all", draftOfflineOk: true, cancelNotice: null, busy: false, error: null };
  function clearPoll() {
    if (pollTimer !== null) {
      clearTimeout(pollTimer);
      pollTimer = null;
    }
  }
  function schedulePoll() {
    clearPoll();
    if (!state3.active || !root2 || !root2.isConnected || !isOwnFactionMainTab()) return;
    pollTimer = setTimeout(async () => {
      pollTimer = null;
      if (!state3.active || !root2 || !root2.isConnected || !isOwnFactionMainTab()) return;
      if (!viewed()) {
        schedulePoll();
        return;
      }
      await load2({ silent: true });
      schedulePoll();
    }, POLL_MS);
  }
  function render3() {
    if (!root2 || !regions2) return;
    const visible = Boolean(state3.available && getApiToken());
    root2.hidden = !visible;
    if (!visible) return;
    root2.classList.toggle("is-busy", state3.busy);
    const barHtml4 = renderBar2(state3);
    if (barHtml4 !== rendered.bar) {
      regions2.bar.innerHTML = barHtml4;
      rendered.bar = barHtml4;
    }
    const confirmHtml2 = renderConfirm(state3);
    regions2.confirm.hidden = confirmHtml2 === "";
    if (confirmHtml2 !== rendered.confirm) {
      if (state3.confirmOpen && !state3.active && !state3.busy && regions2.confirm.contains(document.activeElement)) {
        const etaEl = regions2.confirm.querySelector(".nfh-fb-eta");
        if (etaEl) {
          etaEl.textContent = state3.eta && state3.eta.available && state3.eta.label ? state3.eta.label : "No ETA history yet";
          etaEl.title = state3.eta && state3.eta.available ? `${state3.eta.window_utc || ""} (${state3.eta.sample_count || 0} fulfilled)` : "Not enough fulfilled requests yet to estimate";
        }
        rendered.confirm = confirmHtml2;
      } else {
        regions2.confirm.innerHTML = confirmHtml2;
        rendered.confirm = confirmHtml2;
      }
    }
  }
  function applyServerStatus(payload) {
    if (!payload || !payload.available) {
      state3.available = false;
      state3.active = null;
      state3.eta = null;
      state3.confirmOpen = false;
      clearPoll();
      return;
    }
    state3.available = true;
    state3.eta = payload.eta || null;
    state3.active = payload.active || null;
    if (state3.active) {
      state3.confirmOpen = false;
      state3.cancelNotice = null;
    }
  }
  async function load2({ silent = false } = {}) {
    if (!getApiToken()) {
      state3.available = false;
      state3.active = null;
      render3();
      return;
    }
    try {
      const payload = await fetchBankStatus();
      applyServerStatus(payload);
      if (!silent) state3.error = null;
    } catch (error) {
      if (!silent) {
        if (error && (error.status === 403 || error.status === 404)) {
          state3.available = false;
        } else {
          state3.error = errorMessage2(error, "Could not load bank request status.");
        }
      }
    }
    render3();
    schedulePoll();
  }
  async function handleSubmit() {
    if (state3.busy) return;
    const amount = state3.draftAmount.trim() || "all";
    const onlineNeeded = !state3.draftOfflineOk;
    state3.busy = true;
    state3.error = null;
    render3();
    try {
      const response = await submitBankRequest({ amount, onlineNeeded });
      state3.active = response.active || response.request || null;
      state3.eta = response.eta || state3.eta;
      state3.confirmOpen = false;
      state3.cancelNotice = null;
    } catch (error) {
      if (error && error.status === 409 && error.body && error.body.active) {
        state3.active = error.body.active;
        state3.eta = error.body.eta || state3.eta;
        state3.confirmOpen = false;
        state3.error = null;
      } else {
        state3.error = errorMessage2(error, "Could not submit bank request.");
      }
    } finally {
      state3.busy = false;
      render3();
      schedulePoll();
    }
  }
  async function handleCancelRequest() {
    if (state3.busy || !state3.active) return;
    const current2 = state3.active;
    state3.busy = true;
    state3.error = null;
    render3();
    try {
      const response = await cancelBankRequest(current2.id);
      const claimedBy = response.claimed_by || current2.claimed_by;
      const wasClaimed = Boolean(response.was_claimed);
      state3.active = null;
      state3.confirmOpen = false;
      clearPoll();
      state3.cancelNotice = wasClaimed ? { claimed: true, text: `Bank request cancelled — ${claimedBy || "a banker"} already claimed it, so they may still send it if they don't see it was cancelled.` } : { claimed: false, text: "Bank request cancelled." };
    } catch (error) {
      const code = error?.body?.code;
      if (code === "already_sent" || code === "already_cancelled") {
        state3.busy = false;
        await load2({ silent: true });
        return;
      }
      state3.error = errorMessage2(error, "Could not cancel bank request.");
    } finally {
      state3.busy = false;
      render3();
    }
  }
  function onClick3(event) {
    const trigger = event.target.closest("[data-action]");
    if (!trigger || state3.busy) return;
    switch (trigger.dataset.action) {
      case "open-confirm":
        state3.confirmOpen = true;
        state3.cancelNotice = null;
        state3.error = null;
        state3.draftAmount = "all";
        state3.draftOfflineOk = true;
        render3();
        load2({ silent: true });
        break;
      case "close-confirm":
        state3.confirmOpen = false;
        state3.error = null;
        render3();
        break;
      case "submit":
        handleSubmit();
        break;
      case "cancel-request":
        handleCancelRequest();
        break;
      case "dismiss-notice":
        state3.cancelNotice = null;
        render3();
        break;
    }
  }
  function onInput2(event) {
    if (event.target.dataset.role === "amount") {
      state3.draftAmount = event.target.value;
    }
  }
  function onChange3(event) {
    if (event.target.dataset.role === "offline-ok") {
      state3.draftOfflineOk = event.target.checked;
    }
  }
  function mount2(anchor) {
    const existing = document.getElementById(ROOT_ID2);
    if (existing) return;
    root2 = document.createElement("div");
    root2.id = ROOT_ID2;
    root2.className = "nfh-fb";
    root2.hidden = true;
    root2.innerHTML = '<div class="nfh-fb-bar"></div><div class="nfh-fb-confirm" hidden></div>';
    regions2 = { bar: root2.querySelector(".nfh-fb-bar"), confirm: root2.querySelector(".nfh-fb-confirm") };
    rendered = { bar: null, confirm: null };
    root2.addEventListener("click", onClick3);
    root2.addEventListener("input", onInput2);
    root2.addEventListener("change", onChange3);
    if (!visibilityBound) {
      visibilityBound = true;
      document.addEventListener("visibilitychange", () => {
        if (state3.active && viewed() && root2 && root2.isConnected && isOwnFactionMainTab()) {
          load2({ silent: true });
        }
      });
    }
    const chainWatchEl = document.getElementById(CHAIN_WATCH_ID);
    const insertAfter = chainWatchEl && chainWatchEl.parentNode === anchor.parentNode ? chainWatchEl : anchor;
    insertAfter.after(root2);
    load2();
    LogInfo("Faction bank bar mounted");
  }
  function init3() {
    if (!isOwnFactionMainTab()) return;
    ensureInjected({ containerSelector: ANCHOR_SELECTOR2, isPresent: () => !!document.getElementById(ROOT_ID2), inject: mount2 });
  }
  var faction_bank_default = { name: "faction-bank", pages: [PageType.Faction], init: init3 };
  var editionSettings = {};
  var SettingsManager = { ...editionSettings, getPanelPlacement: () => readString("nfhPanelPlacement") === "above" ? "above" : "under", setPanelPlacement: (placement2) => setItem("nfhPanelPlacement", placement2 === "above" ? "above" : "under"), getPanelView: () => {
    const view2 = readString("nfhPanelView");
    return view2 === "compact" || view2 === "auto" ? view2 : "full";
  }, setPanelView: (view2) => setItem("nfhPanelView", view2 === "compact" || view2 === "auto" ? view2 : "full"), isRememberCollapsed: () => readString("nfhPanelRemember") !== "false", setRememberCollapsed: (remember3) => {
    setItem("nfhPanelRemember", String(remember3));
    if (!remember3) setItem("nfhPanelCollapsed", "[]");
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
    } catch (e2) {
      return null;
    }
  }
  function readList(key) {
    try {
      const value = JSON.parse(getItem(key) || "[]");
      return Array.isArray(value) ? value.map(String) : [];
    } catch (e2) {
      return [];
    }
  }
  var ROLE_CACHE_KEY = "nfhUserRole";
  var PERMISSIONS_CACHE_KEY = "nfhUserPermissions";
  var PERMISSIONS_CACHE_TTL_MS = 12 * 60 * 60 * 1e3;
  function getUserRole() {
    try {
      const saved2 = JSON.parse(__editionStorage.getItem(ROLE_CACHE_KEY) || "null");
      return saved2 && saved2.role || "";
    } catch (e2) {
      return "";
    }
  }
  async function refreshUserRole() {
    try {
      const result = await api("/user/get-own-roles");
      __editionStorage.setItem(ROLE_CACHE_KEY, JSON.stringify({ role: result["role"], reviving: typeof result["in_reviving_faction"] === "boolean" ? result["in_reviving_faction"] : null, family: Array.isArray(result["family_factions"]) ? result["family_factions"] : null, optionalApiOptIn: typeof result["optional_api_opt_in"] === "boolean" ? result["optional_api_opt_in"] : null, timestamp: Date.now() }));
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
  function optionalApiOptIn() {
    const saved2 = savedRole((role) => typeof role.optionalApiOptIn === "boolean");
    return saved2 ? saved2.optionalApiOptIn : null;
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
    } catch (e2) {
    }
    const known = Boolean(saved2 && has(saved2));
    const fresh2 = known && saved2.timestamp && Date.now() - saved2.timestamp < PERMISSIONS_CACHE_TTL_MS;
    if (!fresh2 && !staleRefreshStarted && getApiToken()) {
      staleRefreshStarted = true;
      refreshUserRole();
    }
    return known ? saved2 : null;
  }
  var RECRUITING_PERMISSION = "recruiting.predict";
  function cachedPermissions() {
    try {
      const cached = JSON.parse(__editionStorage.getItem(PERMISSIONS_CACHE_KEY));
      return cached && Array.isArray(cached.permissions) ? cached.permissions : null;
    } catch (e2) {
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
    } catch (e2) {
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
  function panelSections(check3) {
    const sections2 = [];
    if (allowed("recruiting") && (cachedPermissions() || []).includes(RECRUITING_PERMISSION)) {
      sections2.push(check3({ key: "section:recruiting", label: "Recruiting attempts and staff notes", hint: "Staff only", checked: SettingsManager.isSectionOn("recruiting") }));
    }
    return sections2;
  }
  var panelFamilySettings = () => "";
  var panelExtraSettings = () => "";
  var onPanelSetting = () => false;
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
    let pending4 = null;
    try {
      pending4 = JSON.parse(__editionStorage.getItem("nfhPendingUpdate"));
    } catch (e2) {
      pending4 = null;
    }
    if (!pending4 || pending4.version !== githubVersion) {
      __editionStorage.setItem("nfhPendingUpdate", JSON.stringify({ version: githubVersion, firstSeen: now }));
      return false;
    }
    return now - pending4.firstSeen >= UPDATE_NOTIFY_GRACE_PERIOD;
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
  var POLL_MS2 = 4e3;
  var RELOAD_AFTER_MS = 1500;
  var NOTE_HOSTS = [{ selector: "#faction-crimes-root", place: "beforebegin" }, ...BRAND.noteHosts, { selector: "#nfh-profile-panel > .nfh-panel__body", place: "beforeend" }];
  var phase = null;
  var pollTimer2 = null;
  var STATE_TEXT = { [Connection.Missing]: `<strong>${BRAND.script} is not connected</strong> to ${BRAND.site}, so most of it is switched off.`, [Connection.Rejected]: `<strong>${BRAND.script} has been disconnected:</strong> ${BRAND.site} no longer accepts this device's key, so most of it is switched off.`, [Connection.Unreachable]: `<strong>${BRAND.script} cannot reach ${BRAND.site}</strong> right now, so what it shows may be missing or out of date.` };
  var NOTE_TEXT = { [Connection.Missing]: `${BRAND.script} is not connected to ${BRAND.site}, so this may be missing or out of date.`, [Connection.Rejected]: `${BRAND.script} has been disconnected from ${BRAND.site}, so this may be missing or out of date.`, [Connection.Unreachable]: `${BRAND.script} cannot reach ${BRAND.site} right now: this may be missing or out of date.` };
  var canConnect = (state10) => state10 === Connection.Missing || state10 === Connection.Rejected;
  function pending() {
    const saved2 = getValue(PENDING_KEY, null);
    if (!saved2 || typeof saved2 !== "object" || !saved2.secret || !saved2.url) return null;
    return saved2.expires > Date.now() ? saved2 : null;
  }
  function isHidden(state10) {
    try {
      const hidden = JSON.parse(__editionStorage.getItem(HIDDEN_KEY) || "null");
      return Boolean(hidden) && hidden.state === state10 && Date.now() - hidden.at < HIDE_FOR_MS;
    } catch (e2) {
      return false;
    }
  }
  function bannerHtml(state10) {
    const button3 = (attribute, label) => `<button type="button" class="torn-btn" ${attribute}>${label}</button>`;
    const dismiss = '<button type="button" class="nfh-connect-dismiss" data-nfh-connect-dismiss aria-label="Hide" title="Hide for a day">&times;</button>';
    if (phase && phase.kind === "connected") {
      const who2 = phase.name ? ` as <strong>${escapeHtml(phase.name)}</strong>` : "";
      return `<span class="nfh-connect-text">${BRAND.script} is connected${who2}. Reloading the page...</span>`;
    }
    if (phase && phase.kind === "starting") {
      return `<span class="nfh-connect-text">Asking ${BRAND.site} for a connection...</span>`;
    }
    if (phase && phase.kind === "waiting") {
      return `<span class="nfh-connect-text"><strong>Finish connecting on ${BRAND.site}.</strong> Approve there, then come back: this page picks it up by itself.</span><a class="torn-btn nfh-connect-link" href="${escapeHtml(phase.url)}" target="_blank" rel="noopener" data-nfh-connect-open>Open ${BRAND.site}</a>` + button3("data-nfh-connect-cancel", "Cancel");
    }
    const failed = phase && phase.kind === "failed" ? ` <span class="nfh-connect-error">${escapeHtml(phase.message)}</span>` : "";
    const actions = canConnect(state10) ? button3("data-nfh-connect", state10 === Connection.Rejected ? "Reconnect" : "Connect") + (BRAND.manualKey ? '<button type="button" class="nfh-connect-manual" data-nfh-connect-manual>Enter a key instead</button>' : "") : "";
    return `<span class="nfh-connect-text">${STATE_TEXT[state10]}${failed}</span>${actions}${dismiss}`;
  }
  function renderBanner() {
    const state10 = connectionState();
    const busy2 = phase !== null && phase.kind !== "failed";
    const show = busy2 || state10 !== Connection.Connected && !isHidden(state10);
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
    const html = bannerHtml(state10);
    if (banner.__nfhHtml !== html) {
      banner.innerHTML = html;
      banner.__nfhHtml = html;
    }
    banner.classList.toggle("nfh-connect-banner--ok", Boolean(phase && phase.kind === "connected"));
    banner.classList.toggle("nfh-connect-banner--danger", !busy2 && state10 === Connection.Rejected);
  }
  function renderNotes() {
    const state10 = connectionState();
    const text = NOTE_TEXT[state10];
    for (const host2 of NOTE_HOSTS) {
      const element = document.querySelector(host2.selector);
      if (!element) continue;
      const sibling = host2.place === "beforebegin" ? element.previousElementSibling : host2.place === "afterend" ? element.nextElementSibling : null;
      let note = host2.place === "beforeend" ? element.querySelector(`:scope > .${NOTE_CLASS}`) : sibling && sibling.classList.contains(NOTE_CLASS) ? sibling : null;
      if (!text) {
        if (note) note.remove();
        continue;
      }
      if (!note) {
        note = document.createElement("div");
        note.className = NOTE_CLASS;
        element.insertAdjacentElement(host2.place, note);
      }
      const html = `<span>${text}</span>` + (canConnect(state10) ? ' <button type="button" class="nfh-connect-note-link" data-nfh-connect>Connect</button>' : "");
      if (note.__nfhHtml !== html) {
        note.innerHTML = html;
        note.__nfhHtml = html;
      }
    }
  }
  function render4() {
    renderBanner();
    renderNotes();
  }
  function renderSoon() {
    render4();
    for (const delay of [800, 2500, 6e3]) setTimeout(renderNotes, delay);
  }
  function stopPolling() {
    clearTimeout(pollTimer2);
    pollTimer2 = null;
  }
  function fail(message) {
    stopPolling();
    setValue(PENDING_KEY, null);
    phase = { kind: "failed", message };
    render4();
  }
  function schedulePoll2() {
    stopPolling();
    if (!document.hidden) pollTimer2 = setTimeout(poll, POLL_MS2);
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
        render4();
        setTimeout(() => window.location.reload(), RELOAD_AFTER_MS);
        return;
      }
      schedulePoll2();
    } catch (error) {
      if (error instanceof ApiError && (error.status === 404 || error.status === 410)) {
        fail(error.body && error.body.error || "That attempt can no longer be used. Press Connect to try again.");
      } else {
        schedulePoll2();
      }
    } finally {
      polling = false;
    }
  }
  function wait(connection) {
    phase = { kind: "waiting", url: connection.url };
    render4();
    schedulePoll2();
  }
  async function startConnect() {
    if (phase && (phase.kind === "starting" || phase.kind === "connected")) return;
    let tab = null;
    if (!isPda) {
      try {
        tab = window.open("", "_blank");
      } catch (e2) {
        tab = null;
      }
    }
    phase = { kind: "starting" };
    render4();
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
      const busy2 = error instanceof ApiError && error.status === 429;
      fail(busy2 ? "Too many attempts from here. Wait a few minutes and try again." : `Could not reach ${BRAND.site} to start. Check your connection and try again.`);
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
  function onClick4(event) {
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
      render4();
    } else if (target.closest("[data-nfh-connect-open]")) {
      setTimeout(poll, 1e3);
    } else if (target.closest("[data-nfh-connect-dismiss]")) {
      try {
        __editionStorage.setItem(HIDDEN_KEY, JSON.stringify({ state: connectionState(), at: Date.now() }));
      } catch (e2) {
      }
      phase = null;
      render4();
    }
  }
  var started = false;
  function initConnect() {
    if (started || window.top !== window.self) return;
    started = true;
    document.addEventListener("click", onClick4);
    onConnectionChange(render4);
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
    }, update(change) {
      data = change(data);
      try {
        __editionStorage.setItem(storageKey, JSON.stringify({ [dataField]: data, timestamp }));
      } catch (error) {
        console.error(`Error saving ${storageKey}:`, error);
      }
      for (const listener of listeners2) {
        try {
          listener(data);
        } catch (error) {
          console.error(`Listener for ${storageKey} failed:`, error);
        }
      }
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
    } catch (e2) {
      return null;
    }
  }
  function cprState() {
    const state10 = readJson2(CPR_KEY);
    return state10 && state10.known && state10.sent ? state10 : { known: {}, sent: {} };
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
      const state10 = cprState();
      for (const [key, entry] of batch) state10.sent[key] = entry.cpr;
      __editionStorage.setItem(CPR_KEY, JSON.stringify(state10));
      LogInfo(`OC Assistant sent ${batch.length} CPRs`);
    } catch (error) {
      console.error("[NFH] Could not send CPRs:", error);
    }
  }
  function learnCprs(crimes) {
    const state10 = cprState();
    let changed = false;
    for (const crime of crimes) {
      for (const slot of crime.slots) {
        if (slot.occupied || slot.cpr === null) continue;
        const key = `${keyFor(crime.name)}|${keyFor(slot.name)}`;
        if (state10.known[key] !== slot.cpr) {
          state10.known[key] = slot.cpr;
          changed = true;
        }
        if (state10.sent[key] !== slot.cpr) {
          pending2.set(key, { crime: crime.name, role: slot.name, cpr: slot.cpr });
        }
      }
    }
    if (changed) __editionStorage.setItem(CPR_KEY, JSON.stringify(state10));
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
  function pickFillSlot(ratedSlots, fill2) {
    const roles = new Set(fill2.roles || []);
    return pickSlot(ratedSlots.filter((rated) => roles.has(keyFor(rated.slot.name))));
  }
  function rateCrimes(crimes, config, member = null) {
    const settings = config && config.settings || {};
    const threshold = settings.productive_threshold_hours ?? 12;
    const levelGap = settings.under_level_gap ?? 2;
    const fromLevel = productiveFromLevel(config);
    const memberLevel = member ? member.level : null;
    const holdBack = Boolean(member && member.canAsk);
    const fills = new Map((member && Array.isArray(member.stallFill) ? member.stallFill : []).map((fill2) => [String(fill2.crime_id), fill2]));
    const rated = crimes.map((crime) => {
      const waitHours = hoursUntilPlanning(crime);
      const pooled = countsProductiveDays(crime, fromLevel);
      return { crime, waitHours, pooled, productive: !pooled || waitHours <= threshold, stalled: isStalled(crime), openSlots: crime.slots.filter((slot) => !slot.occupied).length, slots: crime.slots.map((slot) => rateSlot(slot, crime, config)) };
    });
    const qualifying = rated.map((entry) => {
      const fill2 = fills.get(String(entry.crime.id));
      const fillPick = fill2 ? pickFillSlot(entry.slots, fill2) : null;
      return { ...entry, pick: fillPick || pickSlot(entry.slots), thresholdHours: threshold, memberLevel, fillsStall: Boolean(fillPick), fillBelow: Boolean(fillPick && fill2.below_level), belowLevel: !fillPick && belowOwnLevel(entry.crime, memberLevel, config), tooLow: !fillPick && belowMemberLevel(entry.crime, memberLevel, levelGap) };
    }).filter((entry) => entry.pick);
    const withheld = holdBack ? qualifying.filter((entry) => entry.tooLow).length : 0;
    const unstalls = (entry) => entry.fillsStall || entry.stalled && !entry.belowLevel;
    const candidates = qualifying.filter((entry) => !holdBack || !entry.tooLow).sort((a, b) => Number(unstalls(b)) - Number(unstalls(a)) || Number(b.productive) - Number(a.productive) || (b.crime.level ?? 0) - (a.crime.level ?? 0) || (unstalls(a) && unstalls(b) ? Number(b.stalled) - Number(a.stalled) || a.openSlots - b.openSlots : 0) || Number(b.pick.weight !== null) - Number(a.pick.weight !== null) || (a.pooled || b.pooled ? 0 : a.openSlots - b.openSlots) || a.waitHours - b.waitHours || (b.pick.weight ?? -1) - (a.pick.weight ?? -1));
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
    const hiddenStalled = rated.filter((entry) => {
      if (!entry.crime.offPage) return false;
      const fill2 = fills.get(String(entry.crime.id));
      if (fill2) {
        const roles = new Set(fill2.roles || []);
        return !pickFillSlot(entry.slots, fill2) && entry.slots.some((slot) => slot.status === SlotStatus.Unrated && roles.has(keyFor(slot.slot.name)));
      }
      return entry.stalled && !belowOwnLevel(entry.crime, memberLevel, config) && !pickSlot(entry.slots) && entry.slots.some((slot) => slot.status === SlotStatus.Unrated);
    }).length;
    return { crimes: rated, suggestions, withheld, hiddenStalled };
  }
  function suggestion(rank, candidate) {
    return { rank, crime: candidate.crime, rated: candidate.pick, waitHours: candidate.waitHours, pooled: candidate.pooled, productive: candidate.productive, stalled: candidate.stalled, fillsStall: candidate.fillsStall, fillsBelow: candidate.fillsStall && candidate.fillBelow, thresholdHours: candidate.thresholdHours, belowLevel: candidate.belowLevel, memberLevel: candidate.memberLevel };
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
    const decent = best && best.productive && (best.fillsStall || !belowOwnLevel(best.crime, memberLevel, config));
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
      } catch (e2) {
        return false;
      }
    }
  }
  async function sendDebugInfo(report2) {
    const path = "/script/debug-report";
    let error;
    try {
      return { reference: (await api(path, { method: "POST", data: { report: report2 } })).reference };
    } catch (first) {
      error = first;
    }
    if (!(error instanceof ApiError)) {
      try {
        const data = { report: { ...report2, sent_by: "page", send_failure: failure(error) } };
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
  function showDebugInfo(report2) {
    const existing = document.getElementById(DIALOG_ID);
    if (existing) existing.remove();
    const text = JSON.stringify(report2, null, 2);
    const overlay = document.createElement("div");
    overlay.id = DIALOG_ID;
    overlay.className = "nfh-overlay nfh-debug-overlay";
    overlay.innerHTML = '<section class="nfh-panel nfh-dialog nfh-debug-dialog" role="dialog" aria-modal="true" aria-labelledby="nfh-debug-title"><div class="nfh-panel__title title-black top-round"><span id="nfh-debug-title">Debug report</span><button type="button" class="nfh-icon-btn" data-nfh-debug-close aria-label="Close">✕</button></div><div class="nfh-panel__body"><div class="nfh-msg nfh-msg--info nfh-debug-note"><span class="nfh-msg__mark" aria-hidden="true">i</span><span class="nfh-msg__text">Send it to the developer and pass on the short reference you get back, or copy the whole report. It never contains your key.</span></div><textarea class="nfh-input nfh-debug-text" readonly spellcheck="false" aria-label="Debug report"></textarea><div class="nfh-msg nfh-msg--success nfh-debug-sent" hidden><span class="nfh-msg__mark" aria-hidden="true">✓</span><span class="nfh-msg__text"><b>Sent.</b> Your reference is <input type="text" class="nfh-input nfh-debug-reference" readonly aria-label="Reference"> <button type="button" class="nfh-link-btn" data-nfh-debug-copy-reference>Copy reference</button></span></div><div class="nfh-debug-actions"><span class="nfh-debug-status" role="status"></span><button type="button" class="nfh-link-btn" data-nfh-debug-copy>Copy report</button><button type="button" class="torn-btn" data-nfh-debug-send>Send to developer</button></div></div></section>';
    const textarea = overlay.querySelector("textarea");
    textarea.value = text;
    const status = overlay.querySelector(".nfh-debug-status");
    const sent2 = overlay.querySelector(".nfh-debug-sent");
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
      const send3 = event.target.closest("[data-nfh-debug-send]");
      if (send3 && !send3.disabled) {
        send3.disabled = true;
        status.textContent = "Sending...";
        const outcome = await sendDebugInfo(report2);
        if (outcome.reference) {
          reference.value = outcome.reference;
          sent2.hidden = false;
          status.textContent = "";
          send3.remove();
        } else {
          status.textContent = `${outcome.error} You can still copy the report.`;
          send3.disabled = false;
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
  var TOUR_ANCHORS = { "profile-panel": "#nfh-profile-panel", "profile-panel-settings": '#nfh-profile-panel [data-pp="settings"]', "script-panel": ".nfh-script-panel", "script-panel-tours": '.nfh-script-panel [data-nfh-tour="script-panel-tours"]', "check-updates": "#nfh-check-updates-btn", "chain-watch": "#nfh-chain-watch", "faction-bank": "#nfh-faction-bank", retals: "#nfh-retals", "war-board": "#nfh-war-bar", "oc-assistant": "#nfh-oc-bar", "oc-spawn-plan": "#nfh-oc-plan", "oc-items": "#nfh-oc-items", "oc-hint": "#nfh-oc-hint", "oc-fines-banner": "#nfh-ocf-banner", "batch-pay": "#nfh-batch-pay", "mail-templates": "#nfh-mail-templates", "stock-signals": "#nfh-stock-bar", "recruiting-scores": "#nfh-rs-bar", "score-this-page": '#nfh-rs-bar [data-rs-bar="score"]', "tours-chip": "#nfh-tours-chip" };
  function tourAnchorSelectors(name) {
    const own = `[data-nfh-tour="${String(name).replace(/["\\]/g, "")}"]`;
    return TOUR_ANCHORS[name] ? [own, TOUR_ANCHORS[name]] : [own];
  }
  var PREVIEW_PATTERN = /(?:^#|[#&])nfh-tour=(\d+)/;
  var PICK_PATTERN = /(?:^#|[#&])nfh-pick=([A-Za-z0-9]{40})/;
  var MARKERS = /[#&]nfh-(?:tour=\d+|pick=[A-Za-z0-9]{40})/g;
  function previewTourId(hash) {
    const match = PREVIEW_PATTERN.exec(hash || "");
    return match ? Number(match[1]) : null;
  }
  function pickToken(hash) {
    const match = PICK_PATTERN.exec(hash || "");
    return match ? match[1] : null;
  }
  function hashWithoutPreview(hash) {
    const cleaned = (hash || "").replace(MARKERS, "");
    if (cleaned === "" || cleaned === "#") return "";
    return cleaned.startsWith("#") ? cleaned : `#${cleaned.replace(/^&/, "")}`;
  }
  function pageMatches(stepPage, location2) {
    if (!stepPage) return true;
    let want;
    try {
      want = new URL(stepPage, "https://www.torn.com");
    } catch (e2) {
      return false;
    }
    if (want.pathname !== location2.pathname) return false;
    const have = new URLSearchParams(location2.search || "");
    for (const [key, value] of want.searchParams) {
      if (have.get(key) !== value) return false;
    }
    const hash = (location2.hash || "").replace(MARKERS, "");
    return !want.hash || hash.startsWith(want.hash);
  }
  var PAGE_PARAMS = ["sid", "step", "page", "p"];
  function pickedPage(location2) {
    const have = new URLSearchParams(location2.search || "");
    const query = new URLSearchParams();
    for (const key of PAGE_PARAMS) if (have.has(key)) query.set(key, have.get(key));
    const hash = (location2.hash || "").replace(MARKERS, "").split("&")[0];
    const search = query.toString();
    return `${location2.pathname}${search ? `?${search}` : ""}${hash && hash !== "#" ? hash : ""}`;
  }
  function classSelector(name) {
    const hashed = /^(.+?___)[A-Za-z0-9_-]{3,}$/.exec(name);
    if (hashed) return `[class*="${hashed[1]}"]`;
    if (!/^[A-Za-z][\w-]*$/.test(name) || /^(active|selected|hover|focus|open|opened|show|hidden|disabled|nfh-tour)/i.test(name)) return null;
    return `.${name}`;
  }
  function stableId(id) {
    return !!id && /^[A-Za-z][\w-]*$/.test(id) && !/\d{3,}/.test(id) && !id.startsWith("nfh-tour");
  }
  function stepsFor(tour, { pda }) {
    const steps = tour && tour.steps || [];
    return steps.filter((step) => !step.platform || step.platform === "both" || step.platform === (pda ? "pda" : "desktop"));
  }
  function tourShown(tour, { pda, sectionOn: sectionOn2 }) {
    if (stepsFor(tour, { pda }).length === 0) return false;
    const section2 = tour.section || "";
    if (section2.startsWith("section:") && !sectionOn2(section2.slice(8))) return false;
    return true;
  }
  function isSnoozed(tour, nowSec2) {
    const state10 = tour.state;
    return !!(state10 && state10.status === "snoozed" && state10.snoozed_until && state10.snoozed_until > nowSec2);
  }
  function isPending(tour, nowSec2) {
    return (tour.mode === "new" || tour.mode === "changed") && !isSnoozed(tour, nowSec2);
  }
  function autoStartTour(tours, { nowSec: nowSec2, pda, sectionOn: sectionOn2 }) {
    return (tours || []).find((tour) => tour.core && tour.mode === "new" && isPending(tour, nowSec2) && tourShown(tour, { pda, sectionOn: sectionOn2 })) || null;
  }
  function pendingTours(tours, { nowSec: nowSec2, pda, sectionOn: sectionOn2 }) {
    return (tours || []).filter((tour) => isPending(tour, nowSec2) && tourShown(tour, { pda, sectionOn: sectionOn2 }));
  }
  function otherTours(tours, { nowSec: nowSec2, pda, sectionOn: sectionOn2 }) {
    return (tours || []).filter((tour) => !isPending(tour, nowSec2) && tourShown(tour, { pda, sectionOn: sectionOn2 }));
  }
  function withState(tour, state10) {
    const opened = state10.status !== "snoozed";
    return { ...tour, state: state10, mode: opened ? "seen" : tour.mode, change_note_html: opened ? null : tour.change_note_html };
  }
  function chipLabel(count) {
    return count === 1 ? "1 new" : `${count} new`;
  }
  function tornUrl(page) {
    if (!page) return null;
    try {
      const url2 = new URL(page, "https://www.torn.com");
      return url2.origin === "https://www.torn.com" ? url2.href : null;
    } catch (e2) {
      return null;
    }
  }
  function placeCard(rect, card, view2, placement2 = "auto", gap = 12) {
    const fits = { bottom: rect.bottom + gap + card.height <= view2.height, top: rect.top - gap - card.height >= 0, right: rect.right + gap + card.width <= view2.width, left: rect.left - gap - card.width >= 0 };
    let side = placement2;
    if (side === "auto" || !fits[side]) {
      side = ["bottom", "top", "right", "left"].find((s) => fits[s]) || "bottom";
    }
    let top;
    let left;
    if (side === "bottom" || side === "top") {
      top = side === "bottom" ? rect.bottom + gap : rect.top - gap - card.height;
      left = rect.left + rect.width / 2 - card.width / 2;
    } else {
      left = side === "right" ? rect.right + gap : rect.left - gap - card.width;
      top = rect.top + rect.height / 2 - card.height / 2;
    }
    const clamp3 = (value, max) => Math.max(8, Math.min(value, max - 8));
    return { side, top: clamp3(top, view2.height - card.height), left: clamp3(left, view2.width - card.width) };
  }
  function fullStepIndex(tour, index, { pda = false } = {}) {
    const step = stepsFor(tour, { pda })[index];
    const at = step ? tour.steps.indexOf(step) : -1;
    return at === -1 ? index : at;
  }
  var PREFS_KEY = "nfhTours";
  function toursPrefs() {
    try {
      const saved2 = JSON.parse(getItem(PREFS_KEY) || "null");
      return { on: true, drafts: false, ...saved2 && typeof saved2 === "object" ? saved2 : {} };
    } catch (e2) {
      return { on: true, drafts: false };
    }
  }
  function setToursPrefs(change) {
    setItem(PREFS_KEY, JSON.stringify({ ...toursPrefs(), ...change }));
  }
  var toursStore = createSyncedStore({ storageKey: "nfhToursCache", dataField: "tours", emptyValue: null, serverField: "script_tours_last_update", fallbackTtlMs: 24 * 60 * 60 * 1e3, enabled: () => !!getApiToken(), fetcher: async () => {
    const drafts = toursPrefs().drafts ? "?drafts=1" : "";
    const answer = await api(`/script/tours${drafts}`);
    return { version: CURRENT_VERSION, drafts: !!drafts, preview: !!answer.preview, tours: Array.isArray(answer.tours) ? answer.tours : [] };
  } });
  function keptTours() {
    const data = toursStore.data;
    if (!data) return null;
    return data.tours;
  }
  function needsRefetch() {
    const data = toursStore.data;
    return !data || data.version !== CURRENT_VERSION || data.drafts !== toursPrefs().drafts;
  }
  function mayPreview() {
    return !!(toursStore.data && toursStore.data.preview);
  }
  async function fetchTour(id) {
    const answer = await api(`/script/tours/${encodeURIComponent(id)}`);
    return answer.tour;
  }
  async function recordProgress(tour, status, step = 0, snoozeHours = null) {
    const data = { status, step };
    if (snoozeHours) data.snooze_hours = snoozeHours;
    try {
      const answer = await api(`/script/tours/${tour.id}/state`, { method: "POST", data });
      if (answer && answer.state) {
        toursStore.update((kept) => kept ? { ...kept, tours: kept.tours.map((t) => t.id === tour.id ? withState(t, answer.state) : t) } : kept);
      }
      return answer && answer.state;
    } catch (error) {
      LogInfo("[tours] progress not saved", error);
      return null;
    }
  }
  var reportedSteps = /* @__PURE__ */ new Set();
  function reportMissingAnchor(tour, step, page) {
    const key = `${tour.id}:${step.id}`;
    if (!step.id || reportedSteps.has(key)) return;
    reportedSteps.add(key);
    api(`/script/tours/${tour.id}/steps/${step.id}/missing`, { method: "POST", data: { page } }).catch((error) => LogInfo("[tours] missing element not reported", error));
  }
  async function resetProgress(tourId = null) {
    await api("/script/tours/reset", { method: "POST", data: tourId ? { tour: tourId } : {} });
    await toursStore.refresh();
  }
  var SESSION_KEY = "nfhTourPick";
  var BAR_ID = "nfh-tour-picker";
  var RING_ID = "nfh-tour-pick-ring";
  var TEXT_LIMIT = 60;
  var session = null;
  var hovered = null;
  var listening = false;
  function saveSession() {
    try {
      if (session && !session.done) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else sessionStorage.removeItem(SESSION_KEY);
    } catch (e2) {
    }
  }
  function readSession() {
    try {
      const saved2 = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
      return saved2 && saved2.token ? saved2 : null;
    } catch (e2) {
      return null;
    }
  }
  function picking() {
    return !!(session && !session.done);
  }
  var CONTROLS = 'a[href], button, [role="button"], [role="tab"], input, select, textarea, label';
  function pickTarget(node) {
    const element = node && node.nodeType === 1 ? node : node && node.parentElement;
    if (!element) return null;
    const control = element.closest(CONTROLS);
    if (control) return control;
    const svg = element.closest("svg");
    return svg ? svg.parentElement || svg : element;
  }
  var ours = (node) => !!(node && node.closest && node.closest(`#${BAR_ID}, #${RING_ID}`));
  function namedAnchor(element) {
    for (let node = element; node && node !== document.body; node = node.parentElement) {
      if (node.dataset && node.dataset.nfhTour) return node.dataset.nfhTour;
      for (const [name, selector] of Object.entries(TOUR_ANCHORS)) {
        try {
          if (node.matches(selector)) return name;
        } catch (e2) {
        }
      }
    }
    return null;
  }
  function unique(selector) {
    try {
      return document.querySelectorAll(selector).length === 1;
    } catch (e2) {
      return false;
    }
  }
  function selectorFor(element) {
    const parts2 = [];
    for (let node = element; node && node !== document.body && node !== document.documentElement && parts2.length < 6; node = node.parentElement) {
      if (stableId(node.id)) {
        parts2.unshift(`#${CSS.escape(node.id)}`);
        const selector2 = parts2.join(" > ");
        if (unique(selector2)) return selector2;
        continue;
      }
      const classes = [...node.classList].map(classSelector).filter(Boolean).slice(0, 2).join("");
      let part2 = `${node.tagName.toLowerCase()}${classes}`;
      const parent = node.parentElement;
      if (parent) {
        const same2 = [...parent.children].filter((child) => {
          try {
            return child.matches(part2);
          } catch (e2) {
            return false;
          }
        });
        if (same2.length > 1) {
          const ofType = [...parent.children].filter((child) => child.tagName === node.tagName);
          part2 = `${node.tagName.toLowerCase()}${classes}:nth-of-type(${ofType.indexOf(node) + 1})`;
        }
      }
      parts2.unshift(part2);
      const selector = parts2.join(" > ");
      if (unique(selector)) return selector;
    }
    return parts2.join(" > ");
  }
  function anchorFor(element) {
    const name = namedAnchor(element);
    if (name) return { anchor_type: "tour_id", anchor: name };
    return { anchor_type: "selector", anchor: selectorFor(element).slice(0, 255) };
  }
  function textOf(element) {
    const text = (element.getAttribute("aria-label") || element.textContent || "").replace(/\s+/g, " ").trim();
    return text.length > TEXT_LIMIT ? `${text.slice(0, TEXT_LIMIT - 1)}…` : text;
  }
  function barHtml(note = "") {
    const record = session.mode === "record";
    const what = record ? `Recording steps for <b>${escapeHtml(session.title)}</b>` : `Picking the element for <b>${escapeHtml(session.title)}</b> · ${escapeHtml(session.label || "")}`;
    const how = session.paused ? "Paused: Torn's page works as usual. Resume to pick again." : record ? "Click each element in order; each one becomes a step. Pause to move to another page." : "Click the element this step is about.";
    const button3 = (act3, label, cls = "nfh-btn") => `<button type="button" class="${cls}" data-nfh-pick="${act3}">${label}</button>`;
    const actions = session.done ? button3("close", "Close") : [record ? button3("pause", session.paused ? "Resume" : "Pause") : button3("none", "No element"), button3("done", record ? `Done (${session.count})` : "Cancel", "nfh-btn nfh-btn--primary")].join("");
    return `<div class="nfh-panel__title title-black top-round"><span>${escapeHtml(BRAND.script)} · tour editor</span></div><div class="nfh-panel__body"><div class="nfh-msg nfh-msg--${session.done ? "success" : "info"}"><span class="nfh-msg__mark" aria-hidden="true">${session.done ? "✓" : "i"}</span><span class="nfh-msg__text"><span>${note || `${what}. ${how}`}</span></span></div><div class="nfh-tour-picker__actions"><span class="nfh-tour-picker__hover" aria-live="polite"></span>${actions}</div></div>`;
  }
  function drawBar(note) {
    let bar2 = document.getElementById(BAR_ID);
    if (!bar2) {
      bar2 = document.createElement("section");
      bar2.id = BAR_ID;
      bar2.className = "nfh-panel nfh-floating nfh-tour-picker";
      bar2.setAttribute("aria-label", "Pick an element for a tour");
      bar2.addEventListener("click", onBarClick);
      document.body.appendChild(bar2);
    }
    bar2.innerHTML = barHtml(note);
  }
  function ring(element) {
    let box2 = document.getElementById(RING_ID);
    if (!element) {
      if (box2) box2.remove();
      return;
    }
    if (!box2) {
      box2 = document.createElement("div");
      box2.id = RING_ID;
      box2.className = "nfh-tour-ring nfh-tour-ring--pick";
      box2.setAttribute("aria-hidden", "true");
      document.body.appendChild(box2);
    }
    const rect = element.getBoundingClientRect();
    Object.assign(box2.style, { top: `${rect.top - 2}px`, left: `${rect.left - 2}px`, width: `${rect.width + 4}px`, height: `${rect.height + 4}px` });
    const hint = document.querySelector(`#${BAR_ID} .nfh-tour-picker__hover`);
    if (hint) {
      const anchor = anchorFor(element);
      hint.textContent = anchor.anchor_type === "tour_id" ? `Script element: ${anchor.anchor}` : anchor.anchor;
    }
  }
  function end(note) {
    session.done = true;
    saveSession();
    ring(null);
    drawBar(note);
  }
  async function send(pick) {
    const bar2 = document.getElementById(BAR_ID);
    if (bar2) bar2.querySelectorAll("button").forEach((button3) => button3.disabled = true);
    try {
      const answer = await api(`/script/tours/picks/${session.token}`, { method: "POST", data: pick });
      session.count = answer.pick.count;
      if (answer.pick.done) {
        return end(session.mode === "record" ? `Sent ${session.count} steps to the tour editor. You can close this tab.` : "Sent to the tour editor. You can close this tab.");
      }
      saveSession();
      drawBar(`Step ${session.count} sent${pick.anchor ? `: ${escapeHtml(pick.anchor)}` : ""}. Click the next element, or Pause to move to another page.`);
    } catch (error) {
      LogInfo("[tours] pick not sent", error);
      if (error instanceof ApiError && (error.status === 404 || error.status === 409)) {
        return end("This pick has run out. Start another from the tour editor.");
      }
      drawBar(`Couldn't reach ${escapeHtml(BRAND.site)}. Click the element again.`);
    }
  }
  function onBarClick(event) {
    const button3 = event.target.closest("[data-nfh-pick]");
    if (!button3 || !session) return;
    const what = button3.dataset.nfhPick;
    if (what === "close") {
      button3.closest(`#${BAR_ID}`).remove();
      session = null;
      return;
    }
    if (what === "pause") {
      session.paused = !session.paused;
      saveSession();
      ring(null);
      return drawBar();
    }
    if (what === "none") return send({ page: pickedPage(window.location), anchor_type: "none" });
    if (what === "done") {
      api(`/script/tours/picks/${session.token}/done`, { method: "POST" }).catch(() => {
      });
      return end(session.count ? `Sent ${session.count} ${session.count === 1 ? "step" : "steps"} to the tour editor. You can close this tab.` : "Stopped picking.");
    }
  }
  function catchEvent(event) {
    if (!picking() || session.paused || ours(event.target)) return;
    if (event.type === "pointerdown" && event.pointerType === "touch") return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.type === "click") {
      const element = pickTarget(event.target);
      send({ page: pickedPage(window.location), ...anchorFor(element), text: textOf(element) || null });
    }
  }
  function onMove(event) {
    if (!picking() || session.paused) return;
    const element = pickTarget(event.target);
    if (!element || ours(element) || element === hovered) return;
    hovered = element;
    ring(element);
  }
  function listen() {
    if (listening) return;
    listening = true;
    for (const type of ["pointerdown", "mousedown", "mouseup", "click"]) document.addEventListener(type, catchEvent, true);
    document.addEventListener("mouseover", onMove, true);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && picking() && session.mode === "record") {
        session.paused = !session.paused;
        saveSession();
        ring(null);
        drawBar();
      }
    });
  }
  async function initPicker() {
    const token = pickToken(window.location.hash);
    if (token) {
      history.replaceState(history.state, "", `${window.location.pathname}${window.location.search}${hashWithoutPreview(window.location.hash)}`);
      try {
        const answer = await api(`/script/tours/picks/${token}`);
        session = { token, ...answer.pick, paused: false };
      } catch (error) {
        LogInfo("[tours] pick not available", error);
        if (error instanceof ApiError && error.status === 404) {
          session = { token, mode: "step", title: "", label: "", count: 0, done: true };
          drawBar("This pick has run out. Start another from the tour editor.");
        }
        return false;
      }
    } else if (!session) {
      session = readSession();
    }
    if (!picking()) return false;
    saveSession();
    listen();
    if (!document.getElementById(BAR_ID)) drawBar();
    return true;
  }
  var ALLOWED_TAGS = /* @__PURE__ */ new Set(["P", "BR", "STRONG", "B", "EM", "I", "CODE", "UL", "OL", "LI", "A", "BLOCKQUOTE", "H3", "H4", "HR", "DEL", "S"]);
  function cleanHtml(html) {
    const template = document.createElement("template");
    template.innerHTML = html || "";
    const walk = (node) => {
      for (const child of [...node.children]) {
        if (!ALLOWED_TAGS.has(child.tagName)) {
          child.replaceWith(document.createTextNode(child.textContent));
          continue;
        }
        for (const attribute of [...child.attributes]) {
          const keep = child.tagName === "A" && attribute.name === "href" && /^https?:\/\//i.test(attribute.value);
          if (!keep) child.removeAttribute(attribute.name);
        }
        if (child.tagName === "A") {
          child.setAttribute("target", "_blank");
          child.setAttribute("rel", "noopener noreferrer");
        }
        walk(child);
      }
    };
    walk(template.content);
    return template.innerHTML;
  }
  var act2 = (name, label, className, extra = "") => `<button type="button" class="${className}" data-nfh-tour-act="${name}"${extra}>${escapeHtml(label)}</button>`;
  function mediaHtml(media) {
    if (!media || !media.url) return "";
    const size = media.width && media.height ? ` width="${Number(media.width)}" height="${Number(media.height)}"` : "";
    if (media.kind === "video") {
      return `<video class="nfh-tour__media" src="${escapeHtml(media.url)}"${size} autoplay loop muted playsinline aria-hidden="true"></video>`;
    }
    return `<img class="nfh-tour__media" src="${escapeHtml(media.url)}"${size} alt="">`;
  }
  function cardHtml({ tour, step, index, count, nav }) {
    const draft = tour.draft ? ' <span class="nfh-tag nfh-tag--warning">Draft</span>' : "";
    const note = index === 0 && tour.change_note_html ? `<div class="nfh-msg nfh-msg--info nfh-tour__changed"><span class="nfh-msg__mark" aria-hidden="true">i</span><div class="nfh-msg__text"><b>What changed</b>${cleanHtml(tour.change_note_html)}</div></div>` : "";
    const action = step.action && step.action.label ? `<div class="nfh-tour__action">${act2("action", step.action.label, "nfh-btn")}</div>` : "";
    const forward = { next: "Next", done: "Done", go: "Take me there" }[nav.forward];
    const goHint = nav.forward === "go" ? '<span class="nfh-tour__hint">The next step is on another page.</span>' : "";
    return `<section class="nfh-panel nfh-tour" role="dialog" aria-labelledby="nfh-tour-title" data-nfh-tour-card><div class="nfh-panel__title title-black top-round"><span id="nfh-tour-title">${escapeHtml(tour.title)}${draft}</span><span class="nfh-panel__tools"><span class="nfh-tour__count">${index + 1} of ${count}</span><button type="button" class="nfh-icon-btn" data-nfh-tour-act="close" aria-label="Close the tour">✕</button></span></div><div class="nfh-panel__body"><div class="nfh-block nfh-tour__block">` + note + mediaHtml(step.media) + (step.title ? `<div class="nfh-block__head nfh-tour__step-title">${escapeHtml(step.title)}</div>` : "") + `<div class="nfh-tour__text">${cleanHtml(step.body_html)}</div>` + action + `</div><div class="nfh-tour__nav">` + (nav.back ? act2("back", "Back", "nfh-link-btn") : "") + (nav.later ? act2("later", "Not now", "nfh-link-btn") : "") + goHint + act2(nav.forward, forward, "torn-btn") + `</div></div></section>`;
  }
  function awayHtml({ tour, index, count }) {
    return `<div class="nfh-msg nfh-msg--info nfh-tour-away" role="status"><span class="nfh-msg__mark" aria-hidden="true">i</span><span class="nfh-msg__text"><b>${escapeHtml(tour.title)}</b> · step ${index + 1} of ${count} is on another page. ` + act2("go", "Take me there", "nfh-link-btn") + " · " + act2("close", "Stop the tour", "nfh-link-btn") + `</span></div>`;
  }
  function chipHtml(label) {
    return `<button type="button" class="nfh-tours-chip" data-nfh-tour-act="list"><span class="nfh-tours-chip__name">${escapeHtml(BRAND.script)}</span><span class="nfh-tours-chip__count">${escapeHtml(label)}</span></button>`;
  }
  function tourRow(tour, pending4) {
    const changed = tour.mode === "changed";
    const tag = tour.draft ? '<span class="nfh-tag nfh-tag--warning">Draft</span>' : pending4 ? `<span class="nfh-tag nfh-tag--info">${changed ? "Changed" : "New"}</span>` : "";
    const note = pending4 && changed && tour.change_note_html ? `<div class="nfh-tours-list__note">${cleanHtml(tour.change_note_html)}</div>` : "";
    const actions = pending4 ? act2("start", "Show me", "nfh-btn nfh-btn--primary", ` data-tour="${tour.id}"`) + act2("snooze", "Not now", "nfh-link-btn", ` data-tour="${tour.id}"`) + act2("dismiss", "Don't show", "nfh-link-btn", ` data-tour="${tour.id}"`) : act2("start", "Replay", "nfh-btn", ` data-tour="${tour.id}"`);
    return `<li class="nfh-tours-list__item"><div class="nfh-tours-list__head"><b>${escapeHtml(tour.title)}</b> ${tag}</div>` + (tour.summary ? `<div class="nfh-tours-list__summary">${escapeHtml(tour.summary)}</div>` : "") + note + `<div class="nfh-tours-list__actions">${actions}</div></li>`;
  }
  function listHtml({ pending: pending4, others, prefs: prefs4, preview, loading, error }) {
    let body;
    if (loading) {
      body = '<div class="nfh-block"><div class="nfh-row"><span class="nfh-row__value nfh-muted">Loading…</span></div></div>';
    } else if (error) {
      body = `<div class="nfh-msg nfh-msg--danger"><span class="nfh-msg__mark" aria-hidden="true">!</span><span class="nfh-msg__text">Couldn't load the tours from ${escapeHtml(BRAND.site)}. ${act2("retry", "Try again", "nfh-link-btn")}</span></div>`;
    } else {
      const section2 = (title, tours, isPending2) => tours.length ? `<div class="nfh-block"><div class="nfh-block__head">${title}</div><ul class="nfh-tours-list">${tours.map((t) => tourRow(t, isPending2)).join("")}</ul></div>` : "";
      body = section2("New for you", pending4, true) + section2("Tours", others, false) + (pending4.length + others.length === 0 ? '<div class="nfh-block"><div class="nfh-row"><span class="nfh-row__value">No tours for you yet.</span></div></div>' : "");
    }
    const settings = `<div class="nfh-block nfh-tours-settings"><div class="nfh-block__head">Settings</div><label class="nfh-tours-settings__row"><input type="checkbox" data-nfh-tour-pref="on"${prefs4.on ? " checked" : ""}> Show tours and what's new on Torn's pages</label>` + (preview ? `<label class="nfh-tours-settings__row"><input type="checkbox" data-nfh-tour-pref="drafts"${prefs4.drafts ? " checked" : ""}> Preview draft tours</label>` : "") + `<div class="nfh-tours-settings__row">${act2("reset", "Start every tour afresh", "nfh-link-btn")}<span class="nfh-tours-settings__status" role="status"></span></div></div>`;
    return `<section class="nfh-panel nfh-dialog nfh-tours-dialog" role="dialog" aria-modal="true" aria-labelledby="nfh-tours-title"><div class="nfh-panel__title title-black top-round"><span id="nfh-tours-title">What's new in ${escapeHtml(BRAND.script)}</span><button type="button" class="nfh-icon-btn" data-nfh-tour-act="list-close" aria-label="Close">✕</button></div><div class="nfh-panel__body">${body}${settings}</div></section>`;
  }
  var RUN_KEY2 = "nfhTourRun";
  var HOST_ID = "nfh-tour";
  var RING_ID2 = "nfh-tour-ring";
  var CHIP_ID = "nfh-tours-chip";
  var LIST_ID = "nfh-tours-list";
  var CHIP_NEAR = "#nav-messages";
  var SETTINGS_PAGE = "/factions.php?step=your#/tab=controls";
  var ANCHOR_WAIT_MS = 4e3;
  var SNOOZE_HOURS = { card: 24, list: 72 };
  var SHEET_WIDTH = 600;
  var listenersAdded = false;
  var shown = null;
  var positionFrame = 0;
  var positionTimer = 0;
  var refetching = null;
  var lastFetchTry = 0;
  var closedHere = /* @__PURE__ */ new Set();
  var FETCH_RETRY_MS = 60 * 1e3;
  var sectionOn = (key) => SettingsManager.isSectionOn(key);
  var nowSec = () => Math.floor(Date.now() / 1e3);
  var context = () => ({ nowSec: nowSec(), pda: isPda, sectionOn });
  function readRun() {
    try {
      const run = JSON.parse(__editionStorage.getItem(RUN_KEY2) || "null");
      return run && run.tour && Array.isArray(run.tour.steps) ? run : null;
    } catch (e2) {
      return null;
    }
  }
  function saveRun2(run) {
    try {
      if (run) __editionStorage.setItem(RUN_KEY2, JSON.stringify(run));
      else __editionStorage.removeItem(RUN_KEY2);
    } catch (e2) {
    }
  }
  function startRun(tour, { auto = false } = {}) {
    const steps = stepsFor(tour, { pda: isPda });
    if (steps.length === 0) return;
    closeList();
    saveRun2({ tour, index: 0, auto });
    recordProgress(tour, "seen", fullStepIndex(tour, 0, { pda: isPda }));
    showRun();
  }
  function endRun(status) {
    const run = readRun();
    saveRun2(null);
    removeCard();
    if (run) closedHere.add(run.tour.id);
    if (run && status) {
      const hours = status === "snoozed" ? SNOOZE_HOURS.card : null;
      recordProgress(run.tour, status, fullStepIndex(run.tour, run.index, { pda: isPda }), hours).then(drawChip);
    }
  }
  function removeCard() {
    shown = null;
    cancelAnimationFrame(positionFrame);
    clearInterval(positionTimer);
    positionTimer = 0;
    for (const id of [HOST_ID, RING_ID2]) {
      const element = document.getElementById(id);
      if (element) element.remove();
    }
  }
  function forwardKind(steps, index) {
    const next = steps[index + 1];
    if (!next) return "done";
    return next.page && !pageMatches(next.page, window.location) ? "go" : "next";
  }
  function findAnchor(anchor) {
    if (!anchor || !anchor.value || anchor.type === "none") return null;
    const selectors = anchor.type === "tour_id" ? tourAnchorSelectors(anchor.value) : [anchor.value];
    for (const selector of selectors) {
      let element = null;
      try {
        element = document.querySelector(selector);
      } catch (e2) {
        continue;
      }
      if (element && element.getClientRects().length > 0) return element;
    }
    return null;
  }
  function waitForAnchor(anchor) {
    return new Promise((resolve) => {
      if (!anchor || anchor.type === "none" || !anchor.value) return resolve(null);
      const started3 = Date.now();
      const look = () => {
        const element = findAnchor(anchor);
        if (element || Date.now() - started3 > ANCHOR_WAIT_MS) resolve(element);
        else setTimeout(look, 250);
      };
      look();
    });
  }
  function host() {
    let element = document.getElementById(HOST_ID);
    if (!element) {
      element = document.createElement("div");
      element.id = HOST_ID;
      element.className = "nfh-floating nfh-tour-host";
      element.addEventListener("click", onCardClick);
      document.body.appendChild(element);
    }
    return element;
  }
  async function showRun() {
    const run = readRun();
    if (!run || picking()) return removeCard();
    const steps = stepsFor(run.tour, { pda: isPda });
    const index = Math.min(run.index, steps.length - 1);
    const step = steps[index];
    if (!step) return endRun(null);
    if (!pageMatches(step.page, window.location)) {
      const key2 = `away:${run.tour.id}:${index}`;
      if (shown && shown.key === key2 && document.getElementById(HOST_ID)) return;
      removeCard();
      const element2 = host();
      element2.classList.add("nfh-tour-host--away");
      element2.innerHTML = awayHtml({ tour: run.tour, index, count: steps.length });
      shown = { key: key2, anchor: null };
      return;
    }
    const key = `card:${run.tour.id}:${index}:${window.location.href}`;
    if (shown && shown.key === key && document.getElementById(HOST_ID)) return;
    removeCard();
    shown = { key, anchor: null };
    const anchor = await waitForAnchor(step.anchor);
    if (!shown || shown.key !== key) return;
    if (step.anchor && step.anchor.type !== "none" && !anchor) {
      LogInfo("[tours] step element not found, showing the card in the middle", step.anchor);
      reportMissingAnchor(run.tour, step, pickedPage(window.location));
    }
    const element = host();
    element.classList.toggle("nfh-tour-host--sheet", window.innerWidth < SHEET_WIDTH);
    element.innerHTML = cardHtml({ tour: run.tour, step, index, count: steps.length, nav: { back: index > 0, later: run.auto && index === 0, forward: forwardKind(steps, index) } });
    watchMedia(element);
    shown.anchor = anchor;
    if (anchor) {
      anchor.scrollIntoView({ block: "center", inline: "nearest" });
      const ring2 = document.createElement("div");
      ring2.id = RING_ID2;
      ring2.className = "nfh-tour-ring";
      ring2.setAttribute("aria-hidden", "true");
      document.body.appendChild(ring2);
    }
    placement = step.placement || "auto";
    position();
    positionTimer = setInterval(position, 500);
    const focus = element.querySelector(".torn-btn");
    if (focus) focus.focus({ preventScroll: true });
  }
  var placement = "auto";
  function schedulePosition() {
    if (!shown) return;
    cancelAnimationFrame(positionFrame);
    positionFrame = requestAnimationFrame(position);
  }
  function position() {
    const element = document.getElementById(HOST_ID);
    if (!element || !shown) return;
    const card = element.firstElementChild;
    const anchor = shown.anchor;
    const ring2 = document.getElementById(RING_ID2);
    const sheet = window.innerWidth < SHEET_WIDTH;
    element.classList.toggle("nfh-tour-host--sheet", sheet);
    if (anchor && anchor.isConnected && ring2) {
      const rect = anchor.getBoundingClientRect();
      Object.assign(ring2.style, { top: `${rect.top - 4}px`, left: `${rect.left - 4}px`, width: `${rect.width + 8}px`, height: `${rect.height + 8}px` });
      if (!sheet && card) {
        const spot = placeCard(rect, { width: card.offsetWidth, height: card.offsetHeight }, { width: window.innerWidth, height: window.innerHeight }, placement);
        Object.assign(element.style, { top: `${spot.top}px`, left: `${spot.left}px`, transform: "" });
      }
    } else if (!sheet) {
      Object.assign(element.style, { top: "50%", left: "50%", transform: "translate(-50%, -50%)" });
    }
    if (sheet) Object.assign(element.style, { top: "", left: "", transform: "" });
  }
  function watchMedia(element) {
    for (const media of element.querySelectorAll(".nfh-tour__media")) {
      media.addEventListener("error", async () => {
        try {
          const response = await request({ method: "GET", url: media.getAttribute("src"), responseType: "blob" });
          if (response.response instanceof Blob) media.src = URL.createObjectURL(response.response);
        } catch (e2) {
          media.remove();
        }
      }, { once: true });
    }
  }
  function goTo(page) {
    const url2 = tornUrl(page);
    if (url2) window.location.href = url2;
  }
  function onCardClick(event) {
    const button3 = event.target.closest("[data-nfh-tour-act]");
    const run = readRun();
    if (!button3 || !run) return;
    const steps = stepsFor(run.tour, { pda: isPda });
    const index = Math.min(run.index, steps.length - 1);
    const what = button3.dataset.nfhTourAct;
    if (what === "close") return endRun("dismissed");
    if (what === "later") return endRun("snoozed");
    if (what === "done") return endRun("completed");
    if (what === "back") {
      saveRun2({ ...run, index: Math.max(0, index - 1) });
      return showRun();
    }
    if (what === "next" || what === "go") {
      const target = what === "go" && !pageMatches(steps[index].page, window.location) ? index : index + 1;
      saveRun2({ ...run, index: target });
      if (target !== index) recordProgress(run.tour, "seen", fullStepIndex(run.tour, target, { pda: isPda }));
      if (!pageMatches(steps[target].page, window.location)) return goTo(steps[target].page);
      return showRun();
    }
    if (what === "action") {
      const action = steps[index].action || {};
      if (action.type === "open_page") goTo(action.value);
      else if (action.type === "open_site") window.open(`${BRAND.url}/${String(action.value || "").replace(/^\/+/, "")}`, "_blank", "noopener");
      else if (action.type === "open_settings") goTo(SETTINGS_PAGE);
      else if (action.type === "click_anchor" && shown && shown.anchor) shown.anchor.click();
    }
  }
  function drawChip() {
    const tours = keptTours();
    const count = toursPrefs().on && tours ? pendingTours(tours, context()).length : 0;
    const existing = document.getElementById(CHIP_ID);
    if (count === 0) {
      if (existing) existing.remove();
      return;
    }
    if (existing) {
      existing.innerHTML = chipHtml(chipLabel(count));
      return;
    }
    ensureInjected({ containerSelector: CHIP_NEAR, isPresent: () => document.getElementById(CHIP_ID) !== null, inject: (before) => {
      const row2 = document.createElement("div");
      row2.id = CHIP_ID;
      row2.className = "nfh-tours-row";
      row2.innerHTML = chipHtml(chipLabel(count));
      row2.addEventListener("click", (event) => {
        if (event.target.closest("[data-nfh-tour-act='list']")) openToursList();
      });
      const icons = before.closest('[class*="accountLinksWrap"]');
      if (icons) icons.after(row2);
      else before.parentElement.insertBefore(row2, before);
    } });
  }
  function closeList() {
    const list = document.getElementById(LIST_ID);
    if (list) list.remove();
  }
  function drawList(overlay, { loading = false, error = false } = {}) {
    const tours = keptTours() || [];
    overlay.innerHTML = listHtml({ pending: pendingTours(tours, context()), others: otherTours(tours, context()), prefs: toursPrefs(), preview: mayPreview(), loading, error });
  }
  async function loadList(overlay) {
    drawList(overlay, { loading: true });
    await toursStore.refresh();
    if (overlay.isConnected) drawList(overlay, { error: !toursStore.data });
  }
  function openToursList() {
    closeList();
    const overlay = document.createElement("div");
    overlay.id = LIST_ID;
    overlay.className = "nfh-overlay nfh-tours-overlay";
    document.body.appendChild(overlay);
    if (keptTours() && !needsRefetch()) drawList(overlay);
    else loadList(overlay);
    overlay.addEventListener("click", async (event) => {
      if (event.target === overlay) return closeList();
      const button3 = event.target.closest("[data-nfh-tour-act]");
      if (!button3) return;
      const what = button3.dataset.nfhTourAct;
      const tour = (keptTours() || []).find((t) => String(t.id) === button3.dataset.tour);
      if (what === "list-close") return closeList();
      if (what === "retry") return loadList(overlay);
      if (what === "start" && tour) return startRun(tour);
      if ((what === "snooze" || what === "dismiss") && tour) {
        button3.disabled = true;
        await recordProgress(tour, what === "snooze" ? "snoozed" : "dismissed", 0, what === "snooze" ? SNOOZE_HOURS.list : null);
        drawList(overlay);
        return drawChip();
      }
      if (what === "reset") {
        button3.parentElement.innerHTML = 'Start every tour afresh? <button type="button" class="nfh-link-btn" data-nfh-tour-act="reset-yes">Start afresh</button> · <button type="button" class="nfh-link-btn" data-nfh-tour-act="reset-no">Keep my progress</button>';
        return;
      }
      if (what === "reset-no") return drawList(overlay);
      if (what === "reset-yes") {
        button3.disabled = true;
        button3.textContent = "Starting afresh…";
        try {
          await resetProgress();
          drawList(overlay);
          drawChip();
        } catch (error) {
          drawList(overlay);
          const status = overlay.querySelector(".nfh-tours-settings__status");
          if (status) status.textContent = `Couldn't reach ${BRAND.site}. Try again in a minute.`;
        }
      }
    });
    overlay.addEventListener("change", (event) => {
      const pref = event.target.dataset && event.target.dataset.nfhTourPref;
      if (!pref) return;
      setToursPrefs({ [pref]: event.target.checked });
      if (pref === "drafts") loadList(overlay);
      else drawChip();
    });
  }
  async function startPreview(id) {
    const hash = hashWithoutPreview(window.location.hash);
    history.replaceState(history.state, "", `${window.location.pathname}${window.location.search}${hash}`);
    try {
      const tour = await fetchTour(id);
      if (tour) startRun(tour);
    } catch (error) {
      LogInfo("[tours] preview not available", error);
    }
  }
  function maybeAutoStart() {
    if (readRun() || !toursPrefs().on || picking()) return;
    const tour = autoStartTour((keptTours() || []).filter((t) => !closedHere.has(t.id)), context());
    if (!tour) return;
    if (document.visibilityState === "visible") startRun(tour, { auto: true });
    else document.addEventListener("visibilitychange", maybeAutoStart, { once: true });
  }
  function addListeners() {
    if (listenersAdded) return;
    listenersAdded = true;
    toursStore.subscribe(() => {
      drawChip();
      maybeAutoStart();
    });
    window.addEventListener("scroll", schedulePosition, { capture: true, passive: true });
    window.addEventListener("resize", schedulePosition, { passive: true });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (document.getElementById(LIST_ID)) closeList();
      else if (shown && document.getElementById(HOST_ID)) endRun("dismissed");
    });
  }
  async function initTours() {
    if (!getApiToken()) return;
    addListeners();
    if (await initPicker()) {
      removeCard();
      return;
    }
    const previewId = previewTourId(window.location.hash);
    if (previewId) await startPreview(previewId);
    showRun();
    if (needsRefetch() && !refetching && Date.now() - lastFetchTry > FETCH_RETRY_MS) {
      lastFetchTry = Date.now();
      refetching = toursStore.refresh().finally(() => {
        refetching = null;
      });
      return;
    }
    drawChip();
    maybeAutoStart();
  }
  var CONTAINER_SELECTOR = "#faction-controls > hr";
  var CHANGE_KEY_ID = "nfh-change-key-btn";
  var CHECK_UPDATES_ID = "nfh-check-updates-btn";
  var DEBUG_INFO_ID = "nfh-debug-info-btn";
  var OPTIN_PROMPT_ID = "nfh-optin-prompt";
  var listenersRegistered = false;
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
  function buildToursButton() {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Tours";
    btn.classList.add("nfh-link-btn");
    btn.setAttribute("data-nfh-tour", "script-panel-tours");
    btn.addEventListener("click", () => openToursList());
    return btn;
  }
  function isOptedInValue() {
    if (BRAND.gated) {
      return capabilities().optionalApiOptIn;
    }
    return optionalApiOptIn();
  }
  function syncOptInPrompt() {
    const prompt2 = document.getElementById(OPTIN_PROMPT_ID);
    if (!prompt2) return;
    const optedIn = isOptedInValue();
    prompt2.hidden = optedIn !== false;
  }
  function buildPanel() {
    const panel3 = document.createElement("section");
    panel3.className = "nfh-panel nfh-script-panel";
    panel3.setAttribute("data-nfh-tour", "script-panel");
    panel3.setAttribute("aria-label", BRAND.scriptPanel);
    const optedIn = isOptedInValue();
    panel3.innerHTML = `<div class="nfh-panel__title title-black top-round"><span>${BRAND.scriptPanel} <span class="nfh-script-panel__version">v${escapeHtml(CURRENT_VERSION)}</span></span></div>
    <div class="nfh-panel__body"><div class="nfh-facts">
      <div class="nfh-fact nfh-script-panel__update"><span class="nfh-muted">${escapeHtml(refreshNote())}</span></div>
      <div class="nfh-fact nfh-fact--action nfh-script-panel__links"></div>
    </div>
    <div id="${OPTIN_PROMPT_ID}" class="nfh-script-panel__optin"${optedIn !== false ? " hidden" : ""}>
      <span class="nfh-script-panel__optin-badge">API pool</span>
      <span class="nfh-script-panel__optin-text">Opt in on ${escapeHtml(BRAND.site)} to help power shared tools like the unfocused chain timer and Player Spy (public Torn data only).</span>
      <a class="nfh-script-panel__optin-link" href="${escapeHtml(BRAND.url)}/user" target="_blank" rel="noopener noreferrer">Open settings</a>
    </div></div>`;
    panel3.querySelector(".nfh-script-panel__update").prepend(buildCheckUpdatesButton());
    panel3.querySelector(".nfh-script-panel__links").append(buildToursButton(), buildDebugInfoButton(), ...BRAND.manualKey ? [buildChangeKeyButton()] : []);
    return panel3;
  }
  function init4() {
    if (!listenersRegistered) {
      listenersRegistered = true;
      onUserRoleRefreshed(syncOptInPrompt);
      onCapabilitiesRefreshed(syncOptInPrompt);
    }
    ensureInjected({ containerSelector: CONTAINER_SELECTOR, isPresent: () => !!document.getElementById(CHECK_UPDATES_ID), inject: (container) => {
      container.appendChild(buildPanel());
      syncOptInPrompt();
      LogInfo("Faction control buttons inserted");
    } });
  }
  var faction_buttons_default = { name: "faction-buttons", pages: [PageType.FactionControl], init: init4 };
  var REQUEST2 = "nfh:editor-request";
  var RESPONSE2 = "nfh:editor-response";
  var TIMEOUT_MS2 = 1500;
  var bridgeInstalled = false;
  var nextId2 = 1;
  function pageBridge2(requestEvent, responseEvent) {
    if (window.__nfhEditorBridge) return;
    window.__nfhEditorBridge = true;
    document.documentElement.setAttribute("data-nfh-editor-bridge", "1");
    document.addEventListener(requestEvent, (event) => {
      let request3;
      try {
        request3 = JSON.parse(event.detail);
      } catch (error) {
        return;
      }
      const element = document.getElementById(request3.elementId);
      const mce = window.tinymce;
      let editor = null;
      try {
        editor = mce ? mce.get(request3.elementId) || (mce.activeEditor && mce.activeEditor.getElement() === element ? mce.activeEditor : null) : null;
      } catch (error) {
        editor = null;
      }
      let answer = { id: request3.id, ok: true, via: editor ? "tinymce" : "element" };
      try {
        if (request3.op === "get") {
          answer.html = editor ? editor.getContent() : element ? element.innerHTML : "";
        } else if (request3.op === "set") {
          if (editor) {
            editor.focus();
            if (editor.undoManager) editor.undoManager.transact(() => editor.setContent(request3.html));
            else editor.setContent(request3.html);
            editor.fire("change");
            editor.fire("input");
            if (editor.nodeChanged) editor.nodeChanged();
          } else if (element) {
            element.innerHTML = request3.html;
            element.dispatchEvent(new Event("input", { bubbles: true }));
          } else {
            answer = { id: request3.id, ok: false, error: "The editor was not found." };
          }
        }
      } catch (error) {
        answer = { id: request3.id, ok: false, error: String(error && error.message || error) };
      }
      document.dispatchEvent(new CustomEvent(responseEvent, { detail: JSON.stringify(answer) }));
    });
  }
  function installBridge() {
    if (bridgeInstalled) return;
    bridgeInstalled = true;
    try {
      runInPage(`(${pageBridge2.toString()})(${JSON.stringify(REQUEST2)}, ${JSON.stringify(RESPONSE2)});`);
    } catch (error) {
    }
  }
  function directEditor(element) {
    try {
      const mce = pageWindow().tinymce;
      if (!mce || !element.id) return null;
      const editor = mce.get(element.id);
      if (editor) return editor;
      const active = mce.activeEditor;
      return active && active.getElement && active.getElement() === element ? active : null;
    } catch (error) {
      return null;
    }
  }
  function setElement(element, html) {
    element.innerHTML = html;
    element.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function ask(elementId, op, html) {
    installBridge();
    if (!document.documentElement.hasAttribute("data-nfh-editor-bridge")) return Promise.reject(new Error("The page script did not run."));
    const id = nextId2++;
    return new Promise((resolve, reject) => {
      const timer3 = setTimeout(() => {
        document.removeEventListener(RESPONSE2, listener);
        reject(new Error("The editor did not answer."));
      }, TIMEOUT_MS2);
      function listener(event) {
        let answer;
        try {
          answer = JSON.parse(event.detail);
        } catch (error) {
          return;
        }
        if (answer.id !== id) return;
        clearTimeout(timer3);
        document.removeEventListener(RESPONSE2, listener);
        if (answer.ok) resolve(answer);
        else reject(new Error(answer.error || "The editor refused."));
      }
      document.addEventListener(RESPONSE2, listener);
      document.dispatchEvent(new CustomEvent(REQUEST2, { detail: JSON.stringify({ id, op, elementId, html }) }));
    });
  }
  function findEditor(root4) {
    return root4 ? root4.querySelector('.mce-content-body[contenteditable="true"], [contenteditable="true"]') : null;
  }
  async function getEditorHtml(element) {
    if (!element) throw new Error("The editor was not found.");
    const editor = directEditor(element);
    if (editor) {
      try {
        return String(editor.getContent());
      } catch (error) {
      }
    }
    if (element.id) {
      try {
        return (await ask(element.id, "get")).html ?? element.innerHTML;
      } catch (error) {
      }
    }
    return element.innerHTML;
  }
  async function setEditorHtml(element, html) {
    if (!element) throw new Error("The editor was not found.");
    const editor = directEditor(element);
    if (editor) {
      try {
        editor.focus();
        if (editor.undoManager) editor.undoManager.add();
        editor.setContent(html);
        if (editor.undoManager) editor.undoManager.add();
        editor.fire("change");
        editor.fire("input");
        if (editor.nodeChanged) editor.nodeChanged();
        return;
      } catch (error) {
      }
    }
    if (element.id) {
      try {
        await ask(element.id, "set", html);
        return;
      } catch (error) {
      }
    }
    setElement(element, html);
  }
  function editorHasContent(element) {
    if (!element) return false;
    return element.textContent.trim() !== "" || element.querySelector("img") !== null;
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
  function activeSubTab(root4) {
    for (const name of root4.querySelectorAll('[class^="tabName___"]')) {
      const button3 = name.closest("button");
      if (button3 && /(^|\s)active___/.test(button3.className)) {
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
  function readCrimes(root4) {
    const crimes = [];
    for (const el of root4.querySelectorAll("[data-oc-id]")) {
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
    const buttons2 = crimes.flatMap((crime) => crime.slots.map((slot) => slot.joinButton).filter(Boolean));
    if (buttons2.length === 0) return JoinState.Full;
    return buttons2.some((button3) => !button3.disabled) ? JoinState.Open : JoinState.Blocked;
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
  function formatTarget(stat) {
    if (stat?.target_shown) return String(stat.target_shown);
    return formatStat({ value: stat?.target });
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
  var state4 = { data: null, loading: null, open: /* @__PURE__ */ new Set(), pendingKick: null, offer: null };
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
  async function load3() {
    if (state4.data) return state4.data;
    if (state4.loading) return state4.loading;
    const denied = readJson3(__editionStorage, DENIED_KEY);
    if (denied && Date.now() - denied < DENIED_MS) return null;
    const cached = readJson3(__editionStorage, CACHE_KEY2);
    if (cached && Date.now() - cached.at < CACHE_MS) {
      state4.data = cached.data;
      return state4.data;
    }
    state4.loading = api("/faction-monitor/members").then((data) => {
      state4.data = data;
      writeJson(__editionStorage, CACHE_KEY2, { at: Date.now(), data });
      return data;
    }).catch((error) => {
      if (error instanceof ApiError && (error.status === 403 || error.status === 404)) writeJson(__editionStorage, DENIED_KEY, Date.now());
      LogInfo("[kick-risk]", error);
      return null;
    }).finally(() => {
      state4.loading = null;
      schedule();
    });
    return state4.loading;
  }
  var memberById = (id) => (state4.data?.members || []).find((member) => member.player_id === Number(id)) || null;
  function rows(root4) {
    return [...root4.querySelectorAll('[class*="rowWrapper___"]')].map((element) => {
      const link = element.querySelector('[class*="member___"] a[href*="profiles.php?XID="]');
      const id = link ? Number(new URL(link.getAttribute("href"), location.origin).searchParams.get("XID")) : null;
      return { element, id, name: link ? link.textContent.trim() : null };
    });
  }
  var hasModel = () => state4.data?.has_kick_risk !== false;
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
  function decorateRow(row2) {
    const member = row2.id ? memberById(row2.id) : null;
    const host2 = row2.element.querySelector('[class*="userInfoBox___"]') || row2.element.querySelector('[class*="member___"]');
    let badge = row2.element.querySelector(".nfh-kr-badge");
    if (!member || member.kick_risk === null && hasModel() || !host2) {
      badge?.remove();
    } else {
      const { tier, text, title } = badgeHtml(member);
      if (!badge) {
        badge = document.createElement("button");
        badge.type = "button";
        badge.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          state4.open.has(row2.id) ? state4.open.delete(row2.id) : state4.open.add(row2.id);
          schedule(0);
        });
        host2.appendChild(badge);
      }
      badge.dataset.player = row2.id;
      const className = `nfh-kr-badge nfh-kr-badge--${tier}`;
      if (badge.className !== className) badge.className = className;
      if (badge.textContent !== text) badge.textContent = text;
      if (badge.title !== title) badge.title = title;
      badge.setAttribute("aria-label", title);
    }
    const days = member ? daysSince(member.last_action_at) : null;
    const away = awayTier(days);
    let chip = row2.element.querySelector(".nfh-kr-away");
    if (!away || !host2) {
      chip?.remove();
    } else {
      if (!chip) {
        chip = document.createElement("button");
        chip.type = "button";
        chip.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          state4.open.has(row2.id) ? state4.open.delete(row2.id) : state4.open.add(row2.id);
          schedule(0);
        });
      }
      if (badge?.isConnected && badge.parentElement === host2) {
        if (badge.nextElementSibling !== chip) badge.after(chip);
      } else if (chip.parentElement !== host2) {
        host2.appendChild(chip);
      }
      const className = `nfh-kr-away nfh-kr-away--${away}`;
      const text = `${days}d off`;
      const title = `Last online ${lastOnlineText(days)}. Click for details.`;
      if (chip.className !== className) chip.className = className;
      if (chip.textContent !== text) chip.textContent = text;
      if (chip.title !== title) chip.title = title;
      chip.setAttribute("aria-label", title);
    }
    let detail = row2.element.querySelector(":scope > .nfh-kr-detail");
    if (member && state4.open.has(row2.id)) {
      const html = detailHtml(member);
      if (!detail) {
        detail = document.createElement("div");
        detail.className = "nfh-cw nfh-kr-detail";
        detail.addEventListener("click", (event) => {
          if (event.target.closest('[data-kr="close"]')) {
            state4.open.delete(row2.id);
            schedule(0);
          }
        });
        row2.element.appendChild(detail);
      }
      if (detail.innerHTML !== html) detail.innerHTML = html;
    } else {
      detail?.remove();
    }
    decorateConfirm(row2, member);
  }
  function statHtml(stat, change) {
    const extra = change !== void 0 && change !== null ? ` <span class="nfh-kr-change nfh-kr-change--${change < 0 ? "down" : "up"}">${escapeHtml(changeText(change))}</span>` : "";
    const target = stat.target !== null && stat.target !== void 0 ? ` <span class="nfh-cw-muted">target ${escapeHtml(formatTarget(stat))}</span>` : "";
    return `<span class="nfh-kr-stat${stat.below_target ? " nfh-kr-stat--below" : ""}"><span class="nfh-cw-muted">${escapeHtml(stat.label)}</span> <strong>${escapeHtml(formatStat(stat))}</strong>${extra}${stat.below_target ? target : ""}</span>`;
  }
  function riskHtml(member) {
    const days = daysSince(member.last_action_at);
    const parts2 = [];
    if (member.departure_risk !== null && member.departure_risk !== void 0) {
      const delta = deltaText(member.risk_delta);
      parts2.push(`<span class="nfh-kr-stat"><span class="nfh-cw-muted">Leave risk</span> <strong>${escapeHtml(Math.round(member.departure_risk))}%</strong>${delta ? ` <span class="nfh-cw-muted" title="Change in the member's overall risk since the run before">${escapeHtml(delta)}</span>` : ""}</span>`);
    }
    if (member.last_action_at !== void 0) {
      const at = member.last_action_at ? ` title="${escapeHtml(member.last_action_at.replace("T", " ").replace(/:\d\dZ$/, " TCT"))}"` : "";
      parts2.push(`<span class="nfh-kr-stat${awayTier(days) ? " nfh-kr-stat--below" : ""}"${at}><span class="nfh-cw-muted">Last online</span> <strong>${escapeHtml(lastOnlineText(days))}</strong></span>`);
    }
    const why = (label, reasons) => reasons && reasons.length ? `<div class="nfh-kr-why"><span class="nfh-cw-muted">${label}:</span> ${escapeHtml(reasonsText(reasons))}</div>` : "";
    const line = parts2.length ? `<div class="nfh-kr-stats">${parts2.join("")}</div>` : "";
    return line + why("Kick risk raised by", member.kick_reasons) + why("Leave risk raised by", member.departure_reasons);
  }
  function detailHtml(member) {
    const stats = member.stats.map((stat) => statHtml(stat, stat.key === "avg_daily_energy_spend_7" ? member.energy_change_pct : void 0)).join("");
    const missed = member.missed.length ? `<div class="nfh-kr-missed"><span class="nfh-cw-muted">Below target:</span> ${member.missed.map((stat) => statHtml(stat)).join("")}</div>` : "";
    const monitor = state4.data?.monitor_url ? `<a href="${escapeHtml(state4.data.monitor_url)}" target="_blank" rel="noopener">Full monitor ↗</a>` : "";
    const kick = !hasModel() ? "Faction monitor" : member.kick_risk === null || member.kick_risk === void 0 ? "No kick risk score" : `Kick risk ${Math.round(member.kick_risk)}%`;
    return `<div class="nfh-cw-bar nfh-kr-detail-head"><span class="nfh-cw-toggle">${kick}</span>
      <span class="nfh-cw-status">${member.kick_risk_note && member.departure_risk === void 0 ? escapeHtml(member.kick_risk_note) : ""}</span>
      <span class="nfh-kr-detail-links">${monitor} <button type="button" class="nfh-cw-btn" data-kr="close" aria-label="Close">✕</button></span></div>
    <div class="nfh-kr-body"><div class="nfh-kr-block">${riskHtml(member)}<div class="nfh-kr-stats">${stats}</div>${missed}</div></div>`;
  }
  function decorateConfirm(row2, member) {
    const confirm2 = row2.element.querySelector('[class*="confirm___"]');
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
      ${state4.data?.monitor_url ? `<a href="${escapeHtml(state4.data.monitor_url)}" target="_blank" rel="noopener" title="Targets are set on the faction monitor">${state4.data.has_targets ? "Targets" : "Set targets"} ↗</a>` : ""}</span>`;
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
          writeJson(sessionStorage, RETURN_KEY, { id: row2.id, name: row2.name });
        }
      });
      confirm2.appendChild(area);
    }
    area.dataset.reason = reason || "";
    area.classList.toggle("nfh-msg--info", tone === "info");
    area.classList.toggle("nfh-msg--warning", tone === "warning");
    if (area.innerHTML !== html) area.innerHTML = html;
  }
  function watchKick(root4) {
    root4.addEventListener("click", (event) => {
      const button3 = event.target.closest('[class*="confirm___"] button');
      if (!event.isTrusted || !button3 || button3.disabled || button3.textContent.trim() !== "Yes") return;
      const element = button3.closest('[class*="rowWrapper___"]');
      const row2 = rows(root4).find((candidate) => candidate.element === element);
      if (!row2?.id) return;
      const input = element.querySelector('input[class*="reasonInput___"]');
      const member = memberById(row2.id);
      state4.pendingKick = { id: row2.id, name: row2.name, reason: input?.value.trim() || (member ? kickReason(member) : ""), at: Date.now() };
    }, true);
  }
  function checkKick(root4) {
    const pending4 = state4.pendingKick;
    if (!pending4) return;
    if (Date.now() - pending4.at > KICK_WAIT_MS) {
      state4.pendingKick = null;
      return;
    }
    if (rows(root4).some((row2) => row2.id === pending4.id)) return;
    state4.pendingKick = null;
    if (!allowed("faction.blacklist")) return;
    state4.offer = { id: pending4.id, name: pending4.name, reason: pending4.reason, welcome: false, busy: false, done: false, error: null };
  }
  function renderOffer(root4) {
    let panel3 = document.getElementById("nfh-kr-blacklist");
    const offer = state4.offer;
    if (!offer) {
      panel3?.remove();
      return;
    }
    if (!panel3) {
      panel3 = document.createElement("div");
      panel3.id = "nfh-kr-blacklist";
      panel3.className = "nfh-cw nfh-kr-offer";
      panel3.addEventListener("click", onOfferClick);
      panel3.addEventListener("input", (event) => {
        if (event.target.dataset.kr === "reason") offer.reason = event.target.value;
        if (event.target.dataset.kr === "welcome") offer.welcome = event.target.checked;
      });
      root4.parentElement.insertBefore(panel3, root4);
    }
    const name = escapeHtml(offer.name || `#${offer.id}`);
    if (offer.done) {
      panel3.innerHTML = `<div class="nfh-cw-bar"><span class="nfh-cw-toggle">Faction blacklist</span><span class="nfh-cw-status"></span>
      <button type="button" class="nfh-cw-btn" data-kr="dismiss" aria-label="Dismiss">✕</button></div>
      <div class="nfh-kr-body"><div class="nfh-msg nfh-msg--success"><span class="nfh-msg__mark" aria-hidden="true">✓</span><span class="nfh-msg__text nfh-cw-ok">Added ${name} to the faction blacklist.</span></div></div>`;
      return;
    }
    if (panel3.querySelector('[data-kr="reason"]') && !offer.error && !offer.refresh) return;
    offer.refresh = false;
    panel3.innerHTML = `<div class="nfh-cw-bar"><span class="nfh-cw-toggle">Faction blacklist</span><span class="nfh-cw-status">${name} was kicked</span>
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
    const offer = state4.offer;
    if (!offer) return;
    if (action === "dismiss") {
      state4.offer = null;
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
    const root4 = document.querySelector(ROOT);
    if (!root4) return;
    checkKick(root4);
    if (state4.data) for (const row2 of rows(root4)) decorateRow(row2);
    renderOffer(root4);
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
      const ours2 = records.every((record) => [...record.addedNodes, ...record.removedNodes].every((node) => node.nodeType !== 1 || /(^|\s)nfh-/.test(node.className || "") || node.closest?.('[class*="nfh-kr"]')));
      if (!ours2) schedule();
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
      const root4 = document.querySelector("#faction-crimes-root");
      if (root4) observe(root4);
      return;
    }
    if (!onMembers) {
      observer?.disconnect();
      observedRoot = null;
      return;
    }
    let tries = 15;
    const attach = () => {
      const root4 = document.querySelector(ROOT);
      if (root4) {
        if (!root4.dataset.nfhKr) {
          root4.dataset.nfhKr = "1";
          watchKick(root4);
        }
        observe(root4.parentElement || root4);
        load3().then(() => schedule(0));
        schedule(0);
        return;
      }
      if (--tries > 0) setTimeout(attach, 400);
    };
    attach();
  } };
  var TTL_MS2 = 5 * 60 * 1e3;
  var LIST_KEY2 = "nfhMailTemplateList";
  var BODY_KEY = "nfhMailTemplateBodies";
  var memory = { list: {}, bodies: {} };
  function readStore(key) {
    try {
      return JSON.parse(__editionStorage.getItem(key) || "{}") || {};
    } catch (error) {
      return {};
    }
  }
  function writeStore(key, value) {
    try {
      __editionStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
    }
  }
  var fresh = (entry, maxAgeMs = TTL_MS2) => entry && Date.now() - entry.at < maxAgeMs;
  function forgetCaches() {
    memory.list = {};
    memory.bodies = {};
    try {
      __editionStorage.removeItem(LIST_KEY2);
      __editionStorage.removeItem(BODY_KEY);
    } catch (error) {
    }
  }
  async function listTemplates(page, { force = false, maxAgeMs = TTL_MS2 } = {}) {
    if (!force) {
      const cached = memory.list[page] || readStore(LIST_KEY2)[page];
      if (fresh(cached, maxAgeMs)) {
        memory.list[page] = cached;
        return cached.data;
      }
    }
    const data = await api(`/mail-templates?page=${encodeURIComponent(page)}`);
    const entry = { at: Date.now(), data };
    memory.list[page] = entry;
    const stored = readStore(LIST_KEY2);
    stored[page] = entry;
    writeStore(LIST_KEY2, stored);
    return data;
  }
  var withQuery = (path, query) => query ? `${path}${path.includes("?") ? "&" : "?"}${query}` : path;
  async function personalBody(id, query = "") {
    if (query) return api(withQuery(`/mail-templates/personal/${id}`, query));
    const cached = memory.bodies[id] || readStore(BODY_KEY)[id];
    if (fresh(cached)) return cached.data;
    const data = await api(`/mail-templates/personal/${id}`);
    const entry = { at: Date.now(), data };
    memory.bodies[id] = entry;
    const stored = Object.fromEntries(Object.entries(readStore(BODY_KEY)).filter(([, value]) => fresh(value)));
    stored[id] = entry;
    writeStore(BODY_KEY, stored);
    return data;
  }
  async function savePersonal(fields) {
    const result = await api("/mail-templates/personal", { method: "POST", data: fields });
    forgetCaches();
    return result;
  }
  async function updatePersonal(id, fields) {
    const result = await api(`/mail-templates/personal/${id}`, { method: "POST", data: fields });
    forgetCaches();
    return result;
  }
  async function deletePersonal(id) {
    const result = await api(`/mail-templates/personal/${id}/delete`, { method: "POST" });
    forgetCaches();
    return result;
  }
  var renderFaction = (id, query = "") => api(withQuery(`/mail-templates/faction/${id}`, query));
  var factionMessage = (uuid, query = "") => api(withQuery(`/mail-templates/messages/${encodeURIComponent(uuid)}`, query));
  var markSent = (fields) => api("/mail-templates/sent", { method: "POST", data: fields });
  async function pinFaction(id, pinned) {
    const result = await api(`/mail-templates/faction/${id}/pin`, { method: "POST", data: { pinned } });
    forgetCaches();
    return result;
  }
  var fineMail = (id) => api(`/oc-fines/${id}/mail`);
  async function markFineMailed(id) {
    const result = await api(`/oc-fines/${id}/mailed`, { method: "POST", data: { mailed: true, via: "script" } });
    forgetCaches();
    return result;
  }
  if (typeof document !== "undefined") document.addEventListener("nfh:oc-fine-issued", () => forgetCaches());
  var REASON_FOR_FLAG = { unqualified: "cpr_too_low", unproductive: "unproductive", underlevel: "cpr_too_high" };
  function defaultCrimeFor(context2, reasonKey, presetCrimeId = null) {
    const reason = (context2.reasons || []).find((r) => r.key === reasonKey);
    if (!reason || reason.crime === "never") return null;
    const crimes = context2.crimes || [];
    if (presetCrimeId !== null && presetCrimeId !== void 0) {
      return String(presetCrimeId);
    }
    if (reason.default_crime_id !== null && reason.default_crime_id !== void 0) {
      const known = crimes.some((c) => String(c.crime_id) === String(reason.default_crime_id));
      if (known) return String(reason.default_crime_id);
    }
    return null;
  }
  function crimeChoices(context2, preset = null) {
    const choices = (context2.crimes || []).map((c) => ({ id: String(c.crime_id), label: c.label }));
    if (preset && preset.id && !choices.some((c) => c.id === String(preset.id))) {
      choices.unshift({ id: String(preset.id), label: `On this page · ${preset.label || "crime " + preset.id}` });
    }
    return choices;
  }
  function quoteLine(context2, reasonKey) {
    const reason = (context2.reasons || []).find((r) => r.key === reasonKey);
    return reason && reason.quote ? reason.quote.summary : "";
  }
  function bannerText(mine) {
    const unpaid = mine && mine.unpaid || [];
    if (unpaid.length === 0) return null;
    const totals = {};
    for (const fine of unpaid) {
      totals[fine.currency] = (totals[fine.currency] || 0) + (fine.amount || 0);
    }
    const parts2 = Object.entries(totals).map(([currency, amount]) => currency === "cash" ? `$${amount.toLocaleString("en-US")}` : `${amount.toLocaleString("en-US")} points`);
    return `You owe ${parts2.join(" and ")} in OC fines (${unpaid.length} unpaid).`;
  }
  function fineChipLabel(fine) {
    return [fine.player_name || `[${fine.player_id}]`, fine.penalty, fine.reason].filter(Boolean).join(" · ");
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
  function recipientFor(fine) {
    return fine.player_name ? `${fine.player_name} [${fine.player_id}]` : String(fine.player_id);
  }
  var PLACEHOLDERS = [{ key: "name", label: "the recipient's name", where: "messages" }, { key: "id", label: "the recipient's player ID", where: "messages" }, { key: "me", label: "your name" }, { key: "myid", label: "your player ID" }, { key: "date", label: "today's date in Torn time, e.g. 13/11/26" }, { key: "time", label: "the Torn time now, e.g. 18:05" }];
  var KNOWN = new Set(PLACEHOLDERS.map((placeholder) => placeholder.key));
  var PATTERN = /\{(\w+)\}/g;
  var escapeHtml2 = (value) => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function tornDate(now = /* @__PURE__ */ new Date()) {
    const two = (n) => String(n).padStart(2, "0");
    return { date: `${two(now.getUTCDate())}/${two(now.getUTCMonth() + 1)}/${two(now.getUTCFullYear() % 100)}`, time: `${two(now.getUTCHours())}:${two(now.getUTCMinutes())}` };
  }
  function parseRecipient(value) {
    const text = String(value || "").trim();
    const match = text.match(/^(.*?)\s*\[(\d+)\]\s*$/);
    if (match) return { name: match[1].trim() || null, id: match[2] };
    if (/^\d+$/.test(text)) return { name: null, id: text };
    return { name: text || null, id: null };
  }
  function fill(text, values, { html = false } = {}) {
    const missing = /* @__PURE__ */ new Set();
    const out = String(text ?? "").replace(PATTERN, (whole, key) => {
      const lower = key.toLowerCase();
      if (!KNOWN.has(lower)) return whole;
      const value = values[lower];
      if (value === null || value === void 0 || value === "") {
        missing.add(lower);
        return whole;
      }
      return html ? escapeHtml2(value) : String(value);
    });
    return { text: out, missing: [...missing] };
  }
  var SCOPE_LABELS = { messages: "Messages", newsletter: "Newsletter", both: "Both" };
  var button2 = (act3, label, { primary = false, id = "", kind = "", title = "", disabled = false, extra = "" } = {}) => `<button type="button" class="nfh-cw-btn${primary ? " nfh-cw-btn--primary" : ""}" data-act="${act3}"${id !== "" ? ` data-id="${escapeHtml(id)}"` : ""}${kind ? ` data-kind="${kind}"` : ""}${title ? ` title="${escapeHtml(title)}"` : ""}${disabled ? " disabled" : ""}${extra}>${label}</button>`;
  var star = (pinned) => pinned ? "★" : "☆";
  function pinnedChips(list) {
    const chips = [];
    for (const template of list.personal || []) {
      if (template.pinned) chips.push(chipFor("personal", template.id, template.name, "Your template"));
    }
    for (const template of list.faction || []) {
      if (template.pinned) chips.push(chipFor("faction", template.id, template.name, `Faction template · ${template.audience}`));
    }
    return chips.join("");
  }
  var chipFor = (kind, id, name, title) => `<button type="button" class="nfh-cw-chip nfh-mt-chip nfh-mt-chip--${kind}" data-act="use" data-kind="${kind}" data-id="${escapeHtml(id)}" title="${escapeHtml(`${title}: put it in the editor`)}">${kind === "faction" ? '<span class="nfh-mt-badge" aria-label="Faction">F</span>' : ""}${escapeHtml(name)}</button>`;
  function scopeSelect(field, selected) {
    return `<select class="nfh-cw-input" data-field="${field}" aria-label="Where it shows">${Object.entries(SCOPE_LABELS).map(([value, label]) => `<option value="${value}"${value === selected ? " selected" : ""}>${label}</option>`).join("")}</select>`;
  }
  function formHtml(state10) {
    const form = state10.form;
    if (!form) return "";
    if (form.mode === "save") {
      return `<div class="nfh-mt-form">
      <input type="text" class="nfh-cw-input" data-field="name" maxlength="80" placeholder="Template name" value="${escapeHtml(form.name)}">
      <label class="nfh-cw-muted">Show in ${scopeSelect("scope", form.scope)}</label>
      ${button2("save-confirm", state10.busy ? "Saving…" : "Save template", { primary: true, disabled: state10.busy })}${button2("form-cancel", "Cancel")}
      <div class="nfh-cw-muted nfh-mt-note">Saves the message as it is in the editor${state10.hasSubject ? ", and the subject" : ""}. Only you can see your templates.</div>
    </div>`;
    }
    return `<div class="nfh-mt-form">
    <input type="text" class="nfh-cw-input" data-field="name" maxlength="80" value="${escapeHtml(form.name)}" aria-label="Template name">
    <label class="nfh-cw-muted">Show in ${scopeSelect("scope", form.scope)}</label>
    ${button2("rename-confirm", "Save", { primary: true, id: form.id, disabled: state10.busy })}${button2("form-cancel", "Cancel")}
  </div>`;
  }
  function confirmHtml(state10) {
    const confirm2 = state10.confirm;
    if (!confirm2) return "";
    return `<div class="nfh-mt-confirm"><span>${escapeHtml(confirm2.text)}</span>
    ${button2("confirm-yes", escapeHtml(confirm2.yes), { primary: true, disabled: state10.busy })}${button2("confirm-no", "Cancel")}</div>`;
  }
  function helpHtml(state10) {
    if (!state10.help) return "";
    const rows2 = PLACEHOLDERS.filter((placeholder) => !placeholder.where || placeholder.where === state10.page).map((placeholder) => `<li><code>{${placeholder.key}}</code> ${escapeHtml(placeholder.label)}</li>`).join("");
    const recipient = state10.page === "messages" ? " Pick the recipient before you use a template with <code>{name}</code> or <code>{id}</code>." : "";
    return `<div class="nfh-mt-help">
    <div>Write these in a template (in the message or the subject) and they are filled in when you use it:</div>
    <ul>${rows2}</ul>
    <div class="nfh-cw-muted">Anything that can't be filled in yet is left as it is, and you are told.${recipient}</div>
  </div>`;
  }
  var matches = (query, ...texts) => !query || texts.some((text) => String(text || "").toLowerCase().includes(query));
  function allHtml(state10) {
    if (!state10.open || !state10.list) return "";
    const list = state10.list;
    const query = state10.query.trim().toLowerCase();
    const sections2 = [];
    const personal = (list.personal || []).filter((template) => matches(query, template.name, template.subject));
    sections2.push(`<div class="nfh-mt-section"><div class="nfh-mt-heading">Your templates</div>${personal.length ? personal.map((template) => `<div class="nfh-mt-row">
              <span class="nfh-mt-name" title="${escapeHtml(template.subject || "")}">${escapeHtml(template.name)}</span>
              <span class="nfh-cw-muted nfh-mt-scope">${SCOPE_LABELS[template.scope] || ""}</span>
              <span class="nfh-cw-actions">
                ${button2("use", "Use", { primary: true, id: template.id, kind: "personal" })}
                ${button2("pin", star(template.pinned), { id: template.id, kind: "personal", title: template.pinned ? "Unpin" : "Pin to the bar" })}
                ${button2("rename", "Rename", { id: template.id })}
                ${button2("overwrite", "Update", { id: template.id, title: "Replace it with what is in the editor now" })}
                ${button2("delete", "Delete", { id: template.id })}
              </span></div>`).join("") : `<div class="nfh-cw-muted">${query ? "None match." : "None yet: write a message and press Save."}</div>`}</div>`);
    if (list.faction) {
      const faction = list.faction.filter((template) => matches(query, template.name, template.audience));
      sections2.push(`<div class="nfh-mt-section"><div class="nfh-mt-heading">Faction templates</div>${faction.length ? faction.map((template) => `<div class="nfh-mt-row">
                <span class="nfh-mt-name">${escapeHtml(template.name)}</span>
                <span class="nfh-cw-muted nfh-mt-scope">${escapeHtml(template.audience)}</span>
                <span class="nfh-cw-actions">
                  ${button2("use", "Use", { primary: true, id: template.id, kind: "faction", title: `Rendered now by ${BRAND.site}, with today's figures` })}
                  ${button2("pin", star(template.pinned), { id: template.id, kind: "faction", title: template.pinned ? "Unpin" : "Pin to the bar" })}
                  ${template.edit_url ? `<a class="nfh-cw-btn" href="${escapeHtml(template.edit_url)}" target="_blank" rel="noopener">Edit ↗</a>` : ""}
                </span></div>`).join("") : `<div class="nfh-cw-muted">${query ? "None match." : "None."}</div>`}</div>`);
    }
    if (list.messages && list.messages.length) {
      const messages = list.messages.filter((message) => matches(query, message.subject, message.author));
      if (messages.length) {
        sections2.push(`<div class="nfh-mt-section"><div class="nfh-mt-heading">Recent faction mail</div>${messages.map((message) => `<div class="nfh-mt-row">
            <span class="nfh-mt-name">${escapeHtml(message.subject || "(no subject)")}</span>
            <span class="nfh-cw-muted nfh-mt-scope">${message.status === "draft" ? "Your draft" : `Sent${message.author ? ` by ${escapeHtml(message.author)}` : ""}`}</span>
            <span class="nfh-cw-actions">
              ${button2("use", "Use", { primary: true, id: message.id, kind: "message" })}
              <a class="nfh-cw-btn" href="${escapeHtml(message.url)}" target="_blank" rel="noopener">Open ↗</a>
            </span></div>`).join("")}</div>`);
      }
    }
    const siteLink = list.links && list.links.faction_mail ? `<a href="${escapeHtml(list.links.faction_mail)}" target="_blank" rel="noopener">Faction mail on ${escapeHtml(BRAND.site)} ↗</a>` : "";
    return `<div class="nfh-mt-all">
    <input type="search" class="nfh-cw-input nfh-mt-search" data-field="query" placeholder="Search templates" value="${escapeHtml(state10.query)}">
    ${sections2.join("")}
    ${siteLink ? `<div class="nfh-mt-foot">${siteLink}</div>` : ""}
  </div>`;
  }
  function finesHtml(state10) {
    const fines = state10.list && state10.list.fines || [];
    if (state10.page !== "messages" || fines.length === 0) return "";
    const to = state10.recipientId ? String(state10.recipientId) : null;
    const sorted = [...fines].sort((a, b) => (String(b.player_id) === to) - (String(a.player_id) === to));
    return `<div class="nfh-mt-fines"><span class="nfh-mt-heading">Recent fines</span>${sorted.slice(0, 8).map((fine) => `<button type="button" class="nfh-cw-chip nfh-mt-chip nfh-mt-chip--fine${String(fine.player_id) === to ? " nfh-mt-chip--match" : ""}" data-act="use" data-kind="fine" data-id="${escapeHtml(fine.id)}" title="Put this fine's mail in the editor, addressed to them">${escapeHtml(fineChipLabel(fine))}</button>`).join("")}</div>`;
  }
  var OPTION_LABELS = [["short_links", "Short links", "Use short links for links in the template"], ["torn_links", "Torn links too", "Also shorten links to torn.com"], ["signature", "Signature", "Sign the mail with your name"]];
  function optionsHtml(state10) {
    const offered = state10.list && state10.list.options;
    if (!offered || !state10.optionsOpen) return "";
    const boxes = OPTION_LABELS.filter(([key]) => offered[key]).map(([key, label, title]) => {
      const disabled = key === "torn_links" && !state10.options.short_links;
      return `<label class="nfh-cw-muted nfh-mt-option" title="${escapeHtml(title)}"><input type="checkbox" data-field="option:${key}"${state10.options[key] ? " checked" : ""}${disabled ? " disabled" : ""}> ${escapeHtml(label)}</label>`;
    }).join(" ");
    return `<div class="nfh-mt-options">${boxes}</div>`;
  }
  function renderBar3(state10) {
    const list = state10.list;
    const total = list ? (list.personal || []).length + (list.faction || []).length : 0;
    const pins = list ? pinnedChips(list) : "";
    const status = state10.loading ? `<span class="nfh-cw-muted">Loading…</span>` : state10.error && !list ? `<span class="nfh-cw-error">${escapeHtml(state10.error)}</span>` : pins || `<span class="nfh-cw-muted">${total ? "Pin templates (☆ in All) to show them here." : "Save a message to use it again later."}</span>`;
    const message = state10.message ? `<div class="nfh-mt-message nfh-mt-message--${state10.message.tone}" role="status">${escapeHtml(state10.message.text)}${state10.sentFine ? ` ${button2("fine-mailed", "I sent it: mark mailed", { primary: true, id: state10.sentFine.id, disabled: state10.busy })}${button2("fine-dismiss", "Not yet")}` : ""}</div>` : "";
    return `<div class="nfh-cw-bar nfh-mt-bar">
      <span class="nfh-mt-title">Templates</span>
      <span class="nfh-mt-pins">${status}</span>
      <span class="nfh-cw-actions nfh-mt-buttons">
        ${button2("toggle-all", `All${total ? ` (${total})` : ""} ${state10.open ? "▴" : "▾"}`, { disabled: !list })}
        ${button2("save", state10.form?.mode === "save" ? "Save template" : "Save", { disabled: state10.busy || !list, primary: state10.form?.mode === "save" })}
        ${list && list.options ? button2("options", `Options ${state10.optionsOpen ? "▴" : "▾"}`, { title: "Template options" }) : ""}
        ${button2("help", "?", { title: "Placeholders you can use", extra: ' aria-label="Placeholders"' })}
      </span>
    </div>
    ${optionsHtml(state10)}${finesHtml(state10)}${message}${confirmHtml(state10)}${formHtml(state10)}${helpHtml(state10)}${allHtml(state10)}`;
  }
  var BAR_ID2 = "nfh-mail-templates";
  var PAGES = { messages: { container: "#editor-form", anchor: (container) => container.closest(".mailbox-container") || container, root: () => document.getElementById("editor-form"), subject: (root4) => root4 && root4.querySelector('input[name="subject"]'), recipient: (root4) => root4 && root4.querySelector('input[name="sendto"]') }, newsletter: { container: "#react-root-faction-newsletter", anchor: (container) => container, root: () => document.getElementById("react-root-faction-newsletter"), subject: (root4) => root4 && root4.querySelector('input[class*="titleField"]'), recipient: () => null } };
  var OPTIONS_KEY = "nfhMailTemplateOptions";
  var OPTION_KEYS = ["short_links", "torn_links", "signature"];
  var state5 = freshState2(null);
  function freshState2(page) {
    return { page, list: null, loading: false, error: null, open: false, query: "", form: null, confirm: null, help: false, message: null, busy: false, hasSubject: false, sentFine: null, options: readOptions(), optionsOpen: false, draft: null };
  }
  function readOptions() {
    let saved2 = {};
    try {
      saved2 = JSON.parse(getItem(OPTIONS_KEY) || "{}") || {};
    } catch (error) {
    }
    return Object.fromEntries(OPTION_KEYS.map((key) => [key, saved2[key] === true]));
  }
  function optionsQuery() {
    const offered = state5.list?.options;
    if (!offered) return "";
    const params = new URLSearchParams({ page: state5.page });
    let any = false;
    for (const key of OPTION_KEYS) {
      if (offered[key] && state5.options[key]) {
        params.set(key, "1");
        any = true;
      }
    }
    return any ? params.toString() : "";
  }
  function currentPage() {
    const { pathname, hash } = window.location;
    if (pathname === "/messages.php" && /p=compose/.test(hash)) return "messages";
    if (pathname === "/factions.php" && /option=newsletter/.test(hash)) return "newsletter";
    return null;
  }
  function bar() {
    return document.getElementById(BAR_ID2);
  }
  function render5() {
    const element = bar();
    if (!element) return;
    const focused = document.activeElement && element.contains(document.activeElement) ? document.activeElement.dataset.field : null;
    const caret = focused && document.activeElement.selectionStart;
    const page = PAGES[state5.page];
    const subject = page && page.subject(page.root());
    state5.hasSubject = !!(subject && subject.value.trim());
    const recipient = page && page.recipient(page.root());
    state5.recipientId = parseRecipient(recipient?.value).id || (/[?&]XID=(\d+)/.exec(window.location.hash) || [])[1] || null;
    element.innerHTML = renderBar3(state5);
    if (focused) {
      const input = element.querySelector(`[data-field="${focused}"]`);
      if (input) {
        input.focus();
        if (typeof caret === "number" && input.setSelectionRange) input.setSelectionRange(caret, caret);
      }
    }
  }
  function say(tone, text) {
    state5.message = { tone, text };
    render5();
  }
  function describeError(error) {
    if (error instanceof ApiError) {
      if (error.status === 401) return `${BRAND.site} did not accept your key. Reconnect the script.`;
      if (error.status === 403) return "You don't have access to that template.";
      if (error.status === 404) return "That template is gone. The list has been refreshed.";
      const reason = error.body && (error.body.error || error.body.message);
      if (reason) return reason;
    }
    return `${BRAND.site} could not be reached. Try again in a moment.`;
  }
  async function load4(force = false) {
    if (connectionState() === "missing") {
      state5.error = `Connect the script to ${BRAND.site} to use templates.`;
      render5();
      return;
    }
    state5.loading = !state5.list;
    render5();
    try {
      state5.list = await listTemplates(state5.page, { force });
      state5.error = null;
    } catch (error) {
      state5.error = describeError(error);
    } finally {
      state5.loading = false;
      render5();
    }
    if (!force && state5.list) {
      try {
        const latest = await listTemplates(state5.page, { maxAgeMs: RECHECK_MS });
        if (latest !== state5.list) {
          state5.list = latest;
          render5();
        }
      } catch (error) {
      }
    }
  }
  var RECHECK_MS = 30 * 1e3;
  function placeholderValues() {
    const page = PAGES[state5.page];
    const recipient = parseRecipient(page.recipient(page.root())?.value);
    const { date, time } = tornDate();
    return { name: recipient.name, id: recipient.id, me: getUserscriptUsersPlayerName() || null, myid: getUserscriptUsersPlayerId() || null, date, time };
  }
  async function fetchContent(kind, id) {
    const query = optionsQuery();
    if (kind === "personal") {
      const template = await personalBody(id, query);
      return { name: template.name, subject: template.subject, html: template.body, draft: template.draft || null };
    }
    if (kind === "faction") {
      const template = await renderFaction(id, query);
      return { name: template.name, subject: template.subject, html: template.html, draft: template.draft || null };
    }
    if (kind === "fine") {
      const mail = (await fineMail(id)).data;
      return { name: `the mail for fine #${id}`, subject: mail.subject, html: mail.html, fine: mail.fine };
    }
    const message = await factionMessage(id, query);
    return { name: message.subject || "the mail", subject: message.subject, html: message.html, draft: message.draft || null };
  }
  async function insert(content) {
    const page = PAGES[state5.page];
    const root4 = page.root();
    const editor = findEditor(root4);
    if (!editor) throw new Error("Torn's editor was not found on the page.");
    if (content.fine && page.recipient(root4)) {
      setInputValue(page.recipient(root4), recipientFor(content.fine));
    }
    const values = placeholderValues();
    const body = fill(content.html, values, { html: true });
    await setEditorHtml(editor, body.text);
    state5.draft = content.draft || null;
    const missing = new Set(body.missing);
    if (content.subject) {
      const subject = fill(content.subject, values);
      subject.missing.forEach((key) => missing.add(key));
      setInputValue(page.subject(root4), subject.text);
    }
    if (content.fine) {
      state5.sentFine = content.fine;
      say("ok", `Put the mail for fine #${content.fine.id} in the editor, addressed to ${content.fine.player_name || content.fine.player_id}. Send it, then mark it as mailed.`);
      return;
    }
    if (missing.size) {
      const keys = [...missing].map((key) => `{${key}}`).join(", ");
      const recipientNote = missing.has("name") || missing.has("id") ? " Pick the recipient, then use it again." : "";
      say("warn", `Put "${content.name}" in the editor. ${keys} left as is.${recipientNote}`);
    } else {
      say("ok", `Put "${content.name}" in the editor. Check it, then send it yourself.`);
    }
  }
  async function use(kind, id, { replace = false } = {}) {
    const editor = findEditor(PAGES[state5.page].root());
    if (!replace && editorHasContent(editor)) {
      state5.confirm = { action: "use", kind, id, text: "Replace what is in the editor now?", yes: "Replace" };
      render5();
      return;
    }
    await busy(async () => {
      const content = await fetchContent(kind, id);
      await insert(content);
    });
  }
  async function busy(work) {
    if (state5.busy) return;
    state5.busy = true;
    state5.confirm = null;
    render5();
    try {
      await work();
    } catch (error) {
      LogInfo("[mail-templates]", error);
      say("error", error instanceof ApiError || !error?.message ? describeError(error) : error.message);
      if (error instanceof ApiError && error.status === 404) load4(true);
    } finally {
      state5.busy = false;
      render5();
    }
  }
  async function editorContents() {
    const page = PAGES[state5.page];
    const root4 = page.root();
    const editor = findEditor(root4);
    if (!editorHasContent(editor)) throw new Error("The editor is empty: write the message first.");
    const html = await getEditorHtml(editor);
    const subject = page.subject(root4)?.value.trim() || null;
    return { body: html, subject };
  }
  function findPersonal(id) {
    return (state5.list?.personal || []).find((template) => String(template.id) === String(id));
  }
  async function onClick5(event) {
    const target = event.target.closest("[data-act]");
    if (!target || target.disabled) return;
    const { act: act3, id, kind } = target.dataset;
    switch (act3) {
      case "toggle-all":
        state5.open = !state5.open;
        if (state5.open) load4();
        render5();
        return;
      case "help":
        state5.help = !state5.help;
        render5();
        return;
      case "save":
        if (state5.form?.mode === "save") return bar()?.querySelector('[data-act="save-confirm"]')?.click();
        state5.form = { mode: "save", name: "", scope: state5.page };
        state5.confirm = null;
        render5();
        bar()?.querySelector('[data-field="name"]')?.focus();
        return;
      case "form-cancel":
      case "confirm-no":
        state5.form = null;
        state5.confirm = null;
        render5();
        return;
      case "save-confirm":
        if (!state5.form.name.trim()) return say("error", "Give the template a name.");
        return busy(async () => {
          const contents = await editorContents();
          await savePersonal({ name: state5.form.name.trim(), scope: state5.form.scope, ...contents });
          const name = state5.form.name.trim();
          state5.form = null;
          await load4(true);
          say("ok", `Saved "${name}". Pin it with ☆ under All to keep it on the bar.`);
        });
      case "rename": {
        const template = findPersonal(id);
        if (!template) return;
        state5.form = { mode: "rename", id, name: template.name, scope: template.scope };
        render5();
        return;
      }
      case "rename-confirm":
        if (!state5.form.name.trim()) return say("error", "Give the template a name.");
        return busy(async () => {
          await updatePersonal(id, { name: state5.form.name.trim(), scope: state5.form.scope });
          state5.form = null;
          await load4(true);
          say("ok", "Saved.");
        });
      case "overwrite": {
        const template = findPersonal(id);
        if (!template) return;
        state5.confirm = { action: "overwrite", id, text: `Replace "${template.name}" with what is in the editor now?`, yes: "Update" };
        render5();
        return;
      }
      case "delete": {
        const template = findPersonal(id);
        if (!template) return;
        state5.confirm = { action: "delete", id, text: `Delete "${template.name}"? This can't be undone.`, yes: "Delete" };
        render5();
        return;
      }
      case "confirm-yes":
        return confirmed();
      case "pin":
        return busy(async () => {
          if (kind === "faction") {
            const template = (state5.list?.faction || []).find((entry) => String(entry.id) === String(id));
            await pinFaction(id, !template?.pinned);
          } else {
            await updatePersonal(id, { pinned: !findPersonal(id)?.pinned });
          }
          await load4(true);
        });
      case "use":
        return use(kind, id);
      case "options":
        state5.optionsOpen = !state5.optionsOpen;
        render5();
        return;
      case "fine-mailed":
        return busy(async () => {
          await markFineMailed(id);
          state5.sentFine = null;
          await load4(true);
          say("ok", `Fine #${id} marked as mailed.`);
        });
      case "fine-dismiss":
        state5.sentFine = null;
        state5.message = null;
        render5();
        return;
      default:
    }
  }
  async function confirmed() {
    const confirm2 = state5.confirm;
    if (!confirm2) return;
    if (confirm2.action === "use") return use(confirm2.kind, confirm2.id, { replace: true });
    if (confirm2.action === "overwrite") {
      return busy(async () => {
        const contents = await editorContents();
        await updatePersonal(confirm2.id, contents);
        await load4(true);
        say("ok", "Updated with what is in the editor.");
      });
    }
    if (confirm2.action === "delete") {
      return busy(async () => {
        await deletePersonal(confirm2.id);
        await load4(true);
        say("ok", "Deleted.");
      });
    }
  }
  function onInput3(event) {
    const field = event.target.dataset.field;
    if (!field) return;
    if (field.startsWith("option:")) {
      state5.options = { ...state5.options, [field.slice(7)]: event.target.checked };
      setItem(OPTIONS_KEY, JSON.stringify(state5.options));
      render5();
      return;
    }
    if (field === "query") {
      state5.query = event.target.value;
      render5();
    } else if (state5.form && (field === "name" || field === "scope")) {
      state5.form[field] = event.target.value;
    }
  }
  function onKeydown(event) {
    if (event.key !== "Enter" || !state5.form || event.target.dataset.field !== "name") return;
    event.preventDefault();
    bar()?.querySelector(state5.form.mode === "save" ? '[data-act="save-confirm"]' : '[data-act="rename-confirm"]')?.click();
  }
  function onSendPress(event) {
    if (!state5.draft || !state5.page) return;
    const button3 = event.target.closest && event.target.closest("button");
    const page = PAGES[state5.page];
    const root4 = page && page.root();
    if (!button3 || !root4 || !root4.contains(button3) || button3.textContent.trim().toLowerCase() !== "send") return;
    const draft = state5.draft;
    state5.draft = null;
    const recipient = parseRecipient(page.recipient(root4)?.value);
    const subject = page.subject(root4)?.value.trim() || null;
    markSent({ draft, recipient_id: recipient.id ? Number(recipient.id) : null, recipient_name: recipient.name || null, subject }).catch((error) => LogInfo("[mail-templates] history", error));
  }
  var listening2 = false;
  function mount3(container) {
    if (!listening2) {
      document.addEventListener("click", onSendPress, true);
      listening2 = true;
    }
    const page = PAGES[state5.page];
    const element = document.createElement("div");
    element.id = BAR_ID2;
    element.className = "nfh-cw nfh-mt";
    element.dataset.page = state5.page;
    element.addEventListener("click", onClick5);
    element.addEventListener("input", onInput3);
    element.addEventListener("change", onInput3);
    element.addEventListener("keydown", onKeydown);
    const anchor = page.anchor(container);
    anchor.parentNode.insertBefore(element, anchor);
    render5();
    if (!state5.list) load4();
  }
  var mail_templates_default = { name: "Mail templates", pages: [PageType.Messages, PageType.FactionNewsletter], init() {
    const page = currentPage();
    if (!page) {
      bar()?.remove();
      return;
    }
    if (state5.page !== page) Object.assign(state5, freshState2(page));
    ensureInjected({ containerSelector: PAGES[page].container, isPresent: () => bar()?.dataset.page === page, inject: (container) => {
      bar()?.remove();
      mount3(container);
    } });
  } };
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
    for (const block3 of blocks2) {
      if (!block3.parentElement || block3.parentElement !== left && block3.parentElement !== right) left.appendChild(block3);
    }
    const narrow = flow.clientWidth > 0 && flow.clientWidth < NARROW_PX;
    const focused = blocks2.find((block3) => block3.contains(document.activeElement));
    const target = [[], []];
    const height = [0, 0];
    for (const block3 of blocks2) {
      let side;
      if (narrow) side = 0;
      else if (block3 === focused) side = block3.parentElement === right ? 1 : 0;
      else side = height[1] < height[0] ? 1 : 0;
      target[side].push(block3);
      height[side] += block3.offsetHeight + 8;
    }
    for (const [index, col] of [left, right].entries()) {
      const current2 = [...col.children];
      const want = target[index];
      if (current2.length === want.length && current2.every((child, i) => child === want[i])) continue;
      for (const block3 of want) {
        if (block3 === focused && block3.parentElement === col) continue;
        col.appendChild(block3);
      }
    }
    flow.classList.toggle("nfh-flow--single", target[1].length === 0);
    flow.hidden = blocks2.length === 0;
  }
  var PANEL_ID2 = "nfh-profile-panel";
  var ANCHOR = ".profile-wrapper";
  var sections = /* @__PURE__ */ new Map();
  var blocks = /* @__PURE__ */ new Map();
  var panel2 = null;
  var panelPlayer = null;
  var mounting = null;
  var renderQueued = false;
  var viewOverride = null;
  var settingsOpener = null;
  var ICONS = { danger: '<path d="M12 5v9"></path><path d="M12 19h.01"></path>', warning: '<path d="M12 5v9"></path><path d="M12 19h.01"></path>', info: '<path d="M12 5v14"></path><path d="M5 12h14"></path>', success: '<path d="M5 12.5l4.5 4.5L19 7.5"></path>' };
  var COG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"></circle><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"></path></svg>';
  onSettingsChanged(() => {
    if (panel2 && panel2.root.isConnected) {
      placePanel(panel2.root);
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
    return panel2 ? panel2.settings : null;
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
      if (panel2) panel2.root.remove();
      panel2 = null;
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
        if (panel2) panel2.root.remove();
        return;
      }
      if (!await ensurePanel()) return;
      render6();
    });
  }
  function hasContent() {
    for (const spec of sections.values()) {
      if (spec.message || spec.fact || spec.block) return true;
    }
    return false;
  }
  async function ensurePanel() {
    if (panel2 && panel2.root.isConnected) return true;
    if (panel2 && !panel2.root.isConnected) {
      const anchor = document.querySelector(ANCHOR);
      if (anchor) {
        placePanel(panel2.root);
        return true;
      }
    }
    if (!mounting) {
      mounting = waitForElm(ANCHOR).then(() => {
        mounting = null;
        if (!panel2) panel2 = buildPanel2();
        placePanel(panel2.root);
      });
    }
    await mounting;
    return Boolean(panel2);
  }
  function placePanel(root4) {
    const anchor = document.querySelector(ANCHOR);
    if (!anchor) return;
    if (SettingsManager.getPanelPlacement() === "above") {
      if (anchor.previousElementSibling !== root4) anchor.insertAdjacentElement("beforebegin", root4);
    } else if (anchor.nextElementSibling !== root4) {
      anchor.insertAdjacentElement("afterend", root4);
    }
  }
  function buildPanel2() {
    const root4 = document.createElement("section");
    root4.id = PANEL_ID2;
    root4.className = "nfh-panel nfh-pp";
    root4.setAttribute("aria-label", BRAND.panel);
    root4.innerHTML = `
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
    const view2 = root4.querySelector('[data-pp="view"]');
    view2.addEventListener("click", () => {
      viewOverride = !root4.classList.contains("nfh-panel--compact");
      render6();
    });
    root4.querySelector('[data-pp="settings"]').addEventListener("click", () => {
      if (settingsOpener) settingsOpener();
    });
    if (typeof ResizeObserver === "function") {
      let width = 0;
      new ResizeObserver(() => {
        if (root4.clientWidth === width) return;
        width = root4.clientWidth;
        layoutBlocks();
      }).observe(root4);
    }
    return { root: root4, view: view2, settings: root4.querySelector(".nfh-pp-settings"), messages: root4.querySelector(".nfh-pp-messages"), compact: root4.querySelector(".nfh-pp-compact"), facts: root4.querySelector(".nfh-pp-facts"), flow: root4.querySelector(".nfh-pp-flow") };
  }
  function ordered() {
    return [...sections.entries()].sort((a, b) => (a[1].order ?? 50) - (b[1].order ?? 50));
  }
  function render6() {
    if (!panel2) return;
    const list = ordered();
    panel2.messages.replaceChildren(...list.filter(([, spec]) => spec.message).map(([key, spec]) => messageElement(key, spec.message)));
    const facts2 = list.filter(([, spec]) => spec.fact);
    panel2.facts.hidden = facts2.length === 0;
    panel2.facts.replaceChildren(...facts2.flatMap(([key, spec]) => factElements(key, spec.fact)));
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
    for (const [key, block3] of blocks) {
      if (!keys.has(key)) {
        block3.element.remove();
        blocks.delete(key);
      }
    }
    for (const [key, spec] of wanted) {
      const block3 = blocks.get(key) || createBlock(key);
      block3.title.textContent = spec.block.title;
      block3.meta.textContent = spec.block.meta || "";
      if (block3.content !== spec.block.body) {
        block3.body.replaceChildren(spec.block.body);
        block3.content = spec.block.body;
      }
    }
    layoutBlocks();
  }
  function layoutBlocks() {
    if (!panel2) return;
    const order = ordered().filter(([, spec]) => spec.block).map(([key]) => blocks.get(key)?.element).filter(Boolean);
    balanceFlow(panel2.flow, order);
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
    const block3 = { element, title: element.querySelector(".nfh-pp-block-title"), meta: element.querySelector(".nfh-block__meta"), body, content: null };
    blocks.set(key, block3);
    return block3;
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
    panel2.root.classList.toggle("nfh-panel--compact", compact);
    panel2.view.textContent = compact ? "Expand" : "Compact";
    panel2.view.setAttribute("aria-pressed", String(compact));
    panel2.compact.hidden = !compact;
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
    panel2.compact.innerHTML = html;
    panel2.compact.hidden = html === "";
  }
  function describeError2(error, fallback) {
    if (error instanceof ApiError) {
      if (error.body && error.body.message) return error.body.message;
      if (error.status === 403) return "You can't give OC fines to this member.";
    }
    return fallback;
  }
  async function openFineForm(container, opts) {
    container.innerHTML = `<div class="nfh-ocf-form nfh-cw-muted">Loading…</div>`;
    let context2;
    try {
      const params = new URLSearchParams({ player_id: String(opts.playerId) });
      if (opts.crime && opts.crime.id) params.set("crime_id", String(opts.crime.id));
      context2 = (await api(`/oc-fines/context?${params}`)).data;
    } catch (error) {
      container.innerHTML = `<div class="nfh-ocf-form nfh-ocf-error">${escapeHtml(describeError2(error, `Couldn't reach ${BRAND.site}.`))}</div>`;
      return;
    }
    const state10 = { reason: opts.reason && context2.reasons.some((r) => r.key === opts.reason) ? opts.reason : "", crime: null, note: "", busy: false, error: null, issued: null };
    state10.crime = state10.reason ? defaultCrimeFor(context2, state10.reason, opts.crime ? opts.crime.id : null) : null;
    const render11 = () => {
      if (state10.issued) {
        const fine = state10.issued;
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
      const reason = context2.reasons.find((r) => r.key === state10.reason);
      const choices = crimeChoices(context2, opts.crime);
      const crimeField = !reason || reason.crime === "never" ? reason ? `<div class="nfh-cw-muted">This reason is about not being in a crime, so it names none.</div>` : "" : `<label class="nfh-ocf-field"><span>Crime</span><select class="nfh-cw-input" data-ocf="crime">
            <option value="">None</option>
            ${choices.map((c) => `<option value="${escapeHtml(c.id)}"${c.id === state10.crime ? " selected" : ""}>${escapeHtml(c.label)}</option>`).join("")}
          </select></label>`;
      const quote = state10.reason ? quoteLine(context2, state10.reason) : "";
      container.innerHTML = `<div class="nfh-ocf-form">
      <div class="nfh-cw-muted">Fining <strong>${escapeHtml(context2.player.name || opts.playerId)}</strong> in ${escapeHtml(context2.faction.name)}</div>
      <label class="nfh-ocf-field"><span>Reason</span><select class="nfh-cw-input" data-ocf="reason">
        <option value="">Choose a reason…</option>
        ${context2.reasons.map((r) => `<option value="${escapeHtml(r.key)}"${r.key === state10.reason ? " selected" : ""} title="${escapeHtml(r.description)}">${escapeHtml(r.label)}</option>`).join("")}
      </select></label>
      ${crimeField}
      <label class="nfh-ocf-field"><span>Note${reason && reason.note_required ? " (required)" : ""}</span>
        <textarea class="nfh-cw-input" data-ocf="note" rows="2" maxlength="1000">${escapeHtml(state10.note)}</textarea></label>
      ${quote ? `<div class="nfh-ocf-quote">${escapeHtml(quote)}</div>` : ""}
      ${state10.error ? `<div class="nfh-ocf-error">${escapeHtml(state10.error)}</div>` : ""}
      <div class="nfh-ocf-actions">
        <button type="button" class="nfh-cw-btn nfh-cw-btn--primary" data-ocf-act="issue"${state10.busy || !state10.reason ? " disabled" : ""}>${state10.busy ? "Issuing…" : "Issue"}</button>
        <button type="button" class="nfh-cw-btn" data-ocf-act="close">Cancel</button>
      </div>
      ${(context2.record || []).length ? recordHtml(context2.record) : ""}
    </div>`;
    };
    const issue = async (force = false) => {
      state10.busy = true;
      state10.error = null;
      render11();
      try {
        const payload = { player_id: Number(opts.playerId), faction_id: context2.faction.id, reason: state10.reason, via: "script", details: opts.details || {} };
        if (state10.crime) payload.crime_id = Number(state10.crime);
        if (state10.note.trim()) payload.note = state10.note.trim();
        if (force) payload.force = true;
        const result = await api("/oc-fines", { method: "POST", data: payload });
        state10.issued = result.data;
        document.dispatchEvent(new CustomEvent("nfh:oc-fine-issued"));
        LogInfo(`[oc-fines] issued fine ${result.data.id} to ${opts.playerId}`);
        if (opts.onIssued) opts.onIssued(result.data);
      } catch (error) {
        if (error instanceof ApiError && error.status === 409 && !force) {
          state10.error = `${describeError2(error, "Already fined.")} Press Issue again to give another anyway.`;
          state10.forceNext = true;
        } else {
          state10.error = describeError2(error, "Couldn't issue the fine. Try again.");
        }
      }
      state10.busy = false;
      render11();
    };
    container.onchange = (event) => {
      const field = event.target.getAttribute("data-ocf");
      if (field === "reason") {
        state10.reason = event.target.value;
        state10.crime = defaultCrimeFor(context2, state10.reason, opts.crime ? opts.crime.id : null);
        state10.forceNext = false;
        render11();
      } else if (field === "crime") {
        state10.crime = event.target.value || null;
      }
    };
    container.oninput = (event) => {
      if (event.target.getAttribute("data-ocf") === "note") state10.note = event.target.value;
    };
    container.onclick = (event) => {
      const act3 = event.target.closest("[data-ocf-act]");
      if (!act3) return;
      if (act3.getAttribute("data-ocf-act") === "issue" && !state10.busy) {
        issue(Boolean(state10.forceNext));
      } else if (act3.getAttribute("data-ocf-act") === "close") {
        container.innerHTML = "";
        if (opts.onClose) opts.onClose();
      }
    };
    render11();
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
    const box2 = document.createElement("div");
    box2.className = BOX_CLASS;
    box2.innerHTML = `<div class="nfh-block__actions"><button type="button" class="torn-btn nfh-ocf-open">Give OC fine</button></div><div class="nfh-ocf-slot"></div>`;
    const openButton = box2.querySelector(".nfh-ocf-open");
    const slot = box2.querySelector(".nfh-ocf-slot");
    openButton.addEventListener("click", () => {
      openButton.parentElement.hidden = true;
      openFineForm(slot, { playerId, onClose: () => {
        openButton.parentElement.hidden = false;
      } });
    });
    return box2;
  }
  async function loadMine() {
    try {
      const cached = JSON.parse(__editionStorage.getItem(MINE_CACHE_KEY) || "null");
      if (cached && Date.now() - cached.at < MINE_TTL_MS) return cached.data;
    } catch (e2) {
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
  function init5() {
    insertProfileBox();
    showBanner();
  }
  var oc_fines_default = { name: "oc-fines", pages: [PageType.Profile, PageType.Faction], init: init5 };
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
      const onMove2 = (e2) => {
        moved = clampPanel(e2.clientX - offsetX, e2.clientY - offsetY, viewport(), sizes());
        place2(moved);
      };
      const onUp = () => {
        head.removeEventListener("pointermove", onMove2);
        head.removeEventListener("pointerup", onUp);
        head.removeEventListener("pointercancel", onUp);
        if (moved) savePanelPosition(moved);
      };
      head.addEventListener("pointermove", onMove2);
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
    const box2 = li.querySelector(`.${kind}-cont.action-cont`);
    const input = box2?.querySelector('input[name="user"]');
    if (!box2 || !input) return null;
    return { li, kind, box: box2, input, itemId: Number(box2.dataset.itemid || li.querySelector(".img-wrap")?.dataset.itemid) };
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
      for (const row2 of rows2) {
        if (!row2.loanedTo) continue;
        loans.push({ item_id: row2.itemId, item_name: row2.name, tab, player_id: row2.loanedTo, player_name: row2.loanedName || "", live: true });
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
    const free = (rows2 || []).filter((row2) => row2.itemId === Number(itemId) && !row2.loanedTo && row2.canLoan);
    return free.find((row2) => !row2.hasBonus) || free[0] || null;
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
  var PANEL_ID3 = "nfh-oc-items";
  var WANTED_TAB_KEY = "nfhOcItemsTab";
  var FILL_CLASS = "nfh-oci-fill";
  var BADGE_CLASS = "nfh-oci-badge";
  var COLLAPSED_KEY = "nfhOcItemsCollapsed";
  var FRESH_MS = 60 * 1e3;
  var PLACES = { crimes: { container: "#faction-crimes-root", insert: (container) => container.parentElement.insertBefore(panelElement(), container) }, armoury: { container: "#faction-armoury-tabs", insert: (container) => container.parentElement.insertBefore(panelElement(), container) } };
  var state6 = { data: null, fetchedAt: 0, loading: null, error: null, message: null, busy: /* @__PURE__ */ new Set(), loanedNow: /* @__PURE__ */ new Set() };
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
    const panel3 = document.createElement("div");
    panel3.id = PANEL_ID3;
    panel3.className = "nfh-cw nfh-oci";
    panel3.addEventListener("click", onPanelClick);
    return panel3;
  }
  async function load5() {
    if (state6.loading) return state6.loading;
    if (state6.data && Date.now() - state6.fetchedAt < FRESH_MS) return state6.data;
    state6.loading = api("/oc/items").then((answer) => {
      state6.data = answer.data || answer;
      state6.fetchedAt = Date.now();
      state6.error = null;
      settingsListeners.forEach((listener) => listener());
      return state6.data;
    }).catch((error) => {
      state6.error = error instanceof ApiError && error.status === 403 ? null : `${BRAND.site} could not be reached for OC items.`;
      LogInfo("[oc-items]", error);
      return null;
    }).finally(() => {
      state6.loading = null;
      redraw();
    });
    return state6.loading;
  }
  function view() {
    const data = state6.data;
    if (!data || !data.enabled) return null;
    const where = place();
    const tab = where === "armoury" ? openArmouryTab() : null;
    const staff = data.staff;
    const live = where === "armoury" ? readArmoury(Object.keys(TAB_LABELS)) : {};
    const missing = staff ? stillMissing(staff.missing, state6.loanedNow) : [];
    const mine = (data.mine || []).filter((entry) => !state6.loanedNow.has(`${entry.player_id}:${entry.item_id}`));
    const unused = staff && where === "armoury" ? unusedLoans(currentLoans(staff.loans, live), staff.needs, staff.oc_item_ids) : [];
    return { where, tab, staff, live, missing, mine, unused, show: shown2(staff) };
  }
  function shown2(staff) {
    const show = itemShow(staff, state6.data?.faction_id);
    return { missingPanel: show.missing_panel, missingTags: show.missing_tags, retrievePanel: show.retrieve_panel, retrieveTags: show.retrieve_tags };
  }
  var settingsListeners = /* @__PURE__ */ new Set();
  function itemSettings() {
    const data = state6.data;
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
    return `<button type="button" class="nfh-cw-btn nfh-cw-btn--primary" data-act="loan" data-key="${escapeHtml(key)}"${state6.busy.has(key) ? " disabled" : ""}
    title="Sends Torn one loan request now, as if you used the Loan box">${state6.busy.has(key) ? "Loaning…" : `Loan to ${escapeHtml(name)}`}</button>`;
  }
  function block2(title, count, rows2) {
    return `<div class="nfh-cw-section nfh-oci-section"><div class="nfh-cw-heading nfh-oci-heading">${title}${count ? ` <span class="nfh-cw-muted">${count}</span>` : ""}</div>${rows2.join("")}</div>`;
  }
  function renderMissing(v) {
    const parts2 = [];
    if (!v.missing.length) parts2.push(`<div class="nfh-oci-row nfh-cw-muted">Everyone in a crime has their item.</div>`);
    for (const entry of v.missing) {
      parts2.push(`<div class="nfh-oci-row">
      <span class="nfh-oci-who"><a href="/profiles.php?XID=${entry.player_id}">${escapeHtml(entry.player_name || `#${entry.player_id}`)}</a></span>
      <span class="nfh-oci-what"><strong>${escapeHtml(entry.item_name || `Item ${entry.item_id}`)}</strong>
        <span class="nfh-cw-muted">${escapeHtml(entry.position)} · ${escapeHtml(entry.crime)}</span></span>
      <span class="nfh-cw-actions">${missingAction(entry, v)}</span></div>`);
    }
    return [block2("Missing items", v.missing.length, parts2)];
  }
  function renderStaff(v) {
    const parts2 = [];
    if (v.show.missingPanel) parts2.push(...renderMissing(v));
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
      parts2.push(block2("Loaned, not needed", v.unused.length, rows2));
    }
    return parts2.join("");
  }
  function render7(v) {
    const panel3 = document.getElementById(PANEL_ID3);
    if (!panel3) return;
    const staffPanel = v?.staff && (v.show.missingPanel || v.where === "armoury" && v.show.retrievePanel);
    const show = v && (v.mine.length || staffPanel);
    panel3.hidden = !show && !state6.error;
    if (!show) {
      panel3.innerHTML = state6.error ? `<div class="nfh-cw-bar"><span class="nfh-cw-error">${escapeHtml(state6.error)}</span></div>` : "";
      return;
    }
    const counts = [];
    if (v.mine.length) counts.push("your slot needs an item");
    const missingShown = v.staff && v.show.missingPanel;
    const retrieveShown = v.staff && v.where === "armoury" && v.show.retrievePanel;
    if (missingShown) counts.push(`${v.missing.length} missing`);
    if (retrieveShown) counts.push(`${v.unused.length} to retrieve`);
    const attention = v.mine.length || missingShown && v.missing.length || retrieveShown && v.unused.length;
    panel3.classList.toggle("nfh-cw--attn", !!attention);
    const isCollapsed = collapsed();
    const tone = state6.message && state6.message.tone === "ok" ? "success" : "danger";
    const message = state6.message ? `<div class="nfh-msg nfh-msg--${tone} nfh-oci-message nfh-oci-message--${state6.message.tone}" role="status"><span class="nfh-msg__mark" aria-hidden="true">${tone === "success" ? "✓" : "!"}</span><span class="nfh-msg__text">${escapeHtml(state6.message.text)}</span></div>` : "";
    const hint = wantedTabHint(v);
    const html = `<div class="nfh-cw-bar">
      <button type="button" class="nfh-cw-toggle" data-act="toggle" aria-expanded="${!isCollapsed}"><span class="nfh-cw-caret">${isCollapsed ? "▸" : "▾"}</span> OC items</button>
      <span class="nfh-cw-status">${escapeHtml(counts.join(" · "))}</span>
    </div>${isCollapsed ? "" : `<div class="nfh-oci-body">${hint}${message}${renderMine(v.mine, v.where)}${staffPanel ? renderStaff(v) : ""}</div>`}`;
    if (panel3.innerHTML !== html) panel3.innerHTML = html;
  }
  function decorate(v) {
    if (!v || !v.staff || v.where !== "armoury" || !v.tab) return;
    const rows2 = v.live[v.tab] || [];
    const needers = needersByItem(v.missing.filter((entry) => entry.tab === v.tab));
    const retrieve = new Map(v.unused.filter((loan2) => loan2.tab === v.tab).map((loan2) => [`${loan2.player_id}:${loan2.item_id}`, loan2]));
    for (const row2 of rows2) {
      let badge = null;
      if (!row2.loanedTo && v.show.missingTags && needers.has(row2.itemId)) {
        const who2 = needers.get(row2.itemId);
        badge = { kind: "need", text: `Need ×${who2.length}`, title: `Needed by ${who2.map((entry) => `${entry.player_name || entry.player_id} (${entry.position}, ${entry.crime})`).join(", ")}` };
      } else if (row2.loanedTo && v.show.retrieveTags && retrieve.has(`${row2.loanedTo}:${row2.itemId}`)) {
        const loan2 = retrieve.get(`${row2.loanedTo}:${row2.itemId}`);
        badge = { kind: "retrieve", text: "Retrieve", title: `${loan2.player_name || loan2.player_id}: ${loan2.reason}` };
      }
      setBadge(row2.li, badge);
    }
    const box2 = openActionBox(v.tab);
    document.querySelectorAll(`.${FILL_CLASS}`).forEach((fill2) => {
      if (!box2 || !box2.box.contains(fill2)) fill2.remove();
    });
    if (box2 && needers.has(box2.itemId)) {
      const who2 = needers.get(box2.itemId);
      const html = `<span class="nfh-cw-muted">Fill in:</span> ${who2.map((entry) => `<button type="button" class="nfh-cw-chip" data-fill="${escapeHtml(`${entry.player_name} [${entry.player_id}]`)}">${escapeHtml(entry.player_name || entry.player_id)}</button>`).join(" ")}`;
      let fill2 = box2.box.querySelector(`.${FILL_CLASS}`);
      if (!fill2) {
        fill2 = document.createElement("div");
        fill2.className = `nfh-cw ${FILL_CLASS}`;
        fill2.addEventListener("click", (event) => {
          const chip = event.target.closest("[data-fill]");
          if (!chip) return;
          event.preventDefault();
          setInputValue(box2.input, chip.dataset.fill);
          box2.input.focus();
        });
        box2.box.appendChild(fill2);
      }
      if (fill2.innerHTML !== html) fill2.innerHTML = html;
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
    render7(v);
    decorate(v);
  }
  function scheduleRedraw() {
    clearTimeout(redrawTimer);
    redrawTimer = setTimeout(redraw, 250);
  }
  var ourNode = (node) => node.nodeType !== 1 || node.id === PANEL_ID3 || node.classList.contains(BADGE_CLASS) || node.classList.contains(FILL_CLASS) || !!node.closest?.(`#${PANEL_ID3}`);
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
    if (!entry || state6.busy.has(key)) return;
    const copy = availableCopy(v.live[entry.tab], entry.item_id);
    if (!copy) return;
    state6.busy.add(key);
    state6.message = null;
    redraw();
    try {
      const answer = await postTornAction("factions.php", { ajax: "true", step: "armouryActionItem", role: "loan", item: copy.armoryId, itemID: String(entry.item_id), type: copy.type, user: `${entry.player_name} [${entry.player_id}]`, quantity: "1" });
      const result = readLoanAnswer(answer.text);
      if (answer.ok && result.ok) {
        state6.loanedNow.add(key);
        state6.message = { tone: "ok", text: result.message || `Loaned ${entry.item_name} to ${entry.player_name}. The armoury list updates when Torn redraws it.` };
      } else {
        state6.message = { tone: "error", text: `Torn did not loan it${result.message ? `: ${result.message}` : ` (status ${answer.status})`}. Use the Loan box on the row instead.` };
      }
    } catch (error) {
      state6.message = { tone: "error", text: error.message };
    } finally {
      state6.busy.delete(key);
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
      document.getElementById(PANEL_ID3)?.remove();
      observer2?.disconnect();
      observed = null;
      return;
    }
    const settle2 = (container2) => {
      if (!document.getElementById(PANEL_ID3)) PLACES[where].insert(container2);
      watch(where === "armoury" ? document.getElementById("faction-armoury") || container2 : container2.parentElement || container2);
      redraw();
      load5();
    };
    const container = document.querySelector(PLACES[where].container);
    if (container) settle2(container);
    let tries = 10;
    const again = () => {
      const now = document.querySelector(PLACES[where].container);
      if (now && (!document.getElementById(PANEL_ID3) || document.getElementById(PANEL_ID3).nextElementSibling !== now)) {
        document.getElementById(PANEL_ID3)?.remove();
        settle2(now);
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
  function limitsFor(config, prefs4 = null) {
    const settings = config && config.settings || {};
    return { thresholdHours: (prefs4 && prefs4.thresholdHours) ?? settings.productive_threshold_hours ?? 12, levelGap: (prefs4 && prefs4.levelGap) ?? settings.under_level_gap ?? 2, productiveFromLevel: productiveFromLevel(config) };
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
    } catch (e2) {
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
    } catch (e2) {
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
  var CHIP_ID2 = "nfh-oc-hint";
  var DOT_ID = "nfh-oc-hint-dot";
  var SIDEBAR = "#nav-faction";
  var MENU_BUTTON = "#fly-out-menu-button";
  var CRIMES_URL = "/factions.php?step=your#/tab=crimes";
  var CACHE_KEY3 = "nfhOcMe";
  var TTL_MS3 = 5 * 60 * 1e3;
  var REFUSED_TTL_MS = 12 * 60 * 60 * 1e3;
  var PREF_KEY = "nfhOcHint";
  function hintShown() {
    return getItem(PREF_KEY) !== "off";
  }
  function setHintShown(shown3) {
    setItem(PREF_KEY, shown3 ? "on" : "off");
    if (shown3) initOcHint();
    else removeChip();
  }
  function readCache2() {
    try {
      const cached = JSON.parse(__editionStorage.getItem(CACHE_KEY3) || "null");
      if (cached && Date.now() - cached.at < (cached.refused ? REFUSED_TTL_MS : TTL_MS3)) return cached;
    } catch (e2) {
    }
    return null;
  }
  function writeCache(entry) {
    try {
      __editionStorage.setItem(CACHE_KEY3, JSON.stringify({ at: Date.now(), ...entry }));
    } catch (e2) {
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
    for (const id of [CHIP_ID2, DOT_ID]) {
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
    ensureInjected({ containerSelector: SIDEBAR, isPresent: () => document.getElementById(CHIP_ID2) !== null, inject: (area) => {
      const row2 = area.querySelector('[class*="areaRow"]') || area;
      const chip = document.createElement("a");
      chip.id = CHIP_ID2;
      chip.href = CRIMES_URL;
      chip.className = `nfh-oc-hint nfh-oc-hint--${hint.tone}`;
      chip.title = hint.title;
      chip.setAttribute("aria-label", hint.title);
      chip.innerHTML = `No OC<span class="nfh-oc-hint__age"> · ${escapeHtml(hint.age)}</span>`;
      row2.appendChild(chip);
    } });
    if (hint.tone === "warn" && document.querySelector(MENU_BUTTON)) {
      ensureInjected({ containerSelector: MENU_BUTTON, isPresent: () => document.getElementById(DOT_ID) !== null, inject: (button3) => {
        const dot = document.createElement("span");
        dot.id = DOT_ID;
        dot.className = "nfh-oc-hint-dot";
        dot.title = hint.title;
        button3.appendChild(dot);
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
    const summary2 = [plural(free, "member free soon", "members free soon"), plural(tier.open_slots_taken || 0, "open slot fits", "open slots fit")];
    const why = (tier.reasons || []).map((reason) => `<li>${escapeHtml(reason)}</li>`).join("");
    return `<details class="nfh-oc-plan__row${quiet ? " nfh-oc-plan__row--quiet" : ""}" data-nfh-key="tier-${escapeHtml(tier.tier)}"><summary><span class="nfh-oc-plan__symbol" aria-hidden="true">${SYMBOLS[tier.tier] || ""}</span><span class="nfh-oc-plan__name">${escapeHtml(tier.label)} <span class="nfh-oc-plan__muted">${levelsHtml(tier)}</span></span>` + verdict + `<span class="nfh-oc-plan__summary">${summary2.join(" · ")}</span></summary><ul class="nfh-oc-plan__why">${why}</ul></details>`;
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
  var PANEL_ID4 = "nfh-oc-plan";
  var BADGE_CLASS2 = "nfh-oc-plan-badge";
  function readCache3() {
    try {
      return JSON.parse(__editionStorage.getItem(PLAN_KEY) || "null");
    } catch (e2) {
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
    return Boolean(element && element.closest && element.closest(`#${PANEL_ID4}, .${BADGE_CLASS2}`));
  }
  function renderSpawnPlan(root4, plan) {
    const spawner = root4.querySelector(SPAWNER_SELECTOR);
    const badges = spawner && plan ? spawnBadges(plan) : {};
    if (spawner) {
      for (const button3 of spawner.querySelectorAll('button[class*="spawnDifficulty___"]')) {
        const tier = TIERS.find((name) => [...button3.classList].some((cls2) => cls2.startsWith(`${name}___`)));
        const badge = tier ? badges[tier] : null;
        let el = button3.querySelector(`.${BADGE_CLASS2}`);
        if (!badge) {
          if (el) el.remove();
          continue;
        }
        if (!el) {
          el = document.createElement("span");
          el.className = BADGE_CLASS2;
          button3.appendChild(el);
        }
        const cls = `${BADGE_CLASS2} ${BADGE_CLASS2}--${badge.tone}`;
        if (el.className !== cls) el.className = cls;
        if (el.textContent !== badge.text) el.textContent = badge.text;
        if (el.title !== badge.title) el.title = badge.title;
      }
    }
    let panel3 = document.getElementById(PANEL_ID4);
    const html = spawner && plan ? spawnPanelHtml(plan) : "";
    if (!html) {
      if (panel3) panel3.remove();
      return;
    }
    if (!panel3) {
      panel3 = document.createElement("div");
      panel3.id = PANEL_ID4;
      panel3.className = "nfh-oc-plan";
    }
    if (panel3.previousElementSibling !== spawner) spawner.after(panel3);
    if (panel3.dataset.nfhHtml !== html) {
      const open = new Set([...panel3.querySelectorAll("details[open]")].map((el) => el.dataset.nfhKey));
      panel3.dataset.nfhHtml = html;
      panel3.innerHTML = html;
      for (const el of panel3.querySelectorAll("details[data-nfh-key]")) {
        if (open.has(el.dataset.nfhKey)) el.open = true;
      }
    }
  }
  var BAR_ID3 = "nfh-oc-bar";
  var CHIP_CLASS = "nfh-oc-min";
  var TAG_CLASS = "nfh-oc-tag";
  var PICK_CLASS = "nfh-oc-pick";
  var FLAGS_CLASS = "nfh-oc-flags";
  var IDLE_CLASS = "nfh-oc-idle";
  var FLAG_SYMBOLS = { [Flag.Unqualified]: "✖", [Flag.Unproductive]: "⏳", [Flag.UnderLevel]: "⬇" };
  var CHIP_STATES = ["ok", "below", "filled", "weight"];
  function chipFor2(rated) {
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
      chip = chipFor2(rated);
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
    for (const state10 of CHIP_STATES) {
      element.classList.toggle(`${CHIP_CLASS}--${state10}`, state10 === chip.state);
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
    const shown3 = FLAG_KINDS.filter((kind) => staff.prefs.show[kind]);
    const summary2 = shown3.length === 0 ? "all hidden" : shown3.map((kind) => `${staff.counts[kind] || 0} ${FLAG_LABELS[kind].toLowerCase()}`).join(", ");
    return `<span class="nfh-oc-staff"><span class="nfh-oc-bar-muted">Staff flags on this page:</span> ${escapeHtml(summary2)} ${after}</span>`;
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
    const button3 = `<button type="button" class="nfh-oc-bar-button" data-nfh-oc-settings-toggle aria-expanded="${open ? "true" : "false"}">Settings</button>`;
    if (!open) return { button: button3, panel: "" };
    const faction = `Your faction ${weights.factionShows ? "shows" : "hides"} them by default.`;
    const note = weights.own ? `You changed this. ${faction} <button type="button" class="nfh-oc-link-button" data-nfh-oc-weights-reset>Use your faction's choice</button>` : faction;
    const weightsGroup = `<div class="nfh-oc-settings-group"><label class="nfh-oc-staff-option"><input type="checkbox" data-nfh-oc-weights${weights.show ? " checked" : ""}> Show role weights</label><span class="nfh-oc-bar-muted">${note}</span></div>`;
    const hintGroup = hint === null ? "" : `<div class="nfh-oc-settings-group"><label class="nfh-oc-staff-option"><input type="checkbox" data-nfh-oc-hint${hint ? " checked" : ""}> Show "No OC" in the sidebar</label><span class="nfh-oc-bar-muted">A small reminder beside My Faction while you're not in a crime. In this browser only.</span></div>`;
    const planGroup = spawnPlan === null ? "" : `<div class="nfh-oc-settings-group"><span class="nfh-oc-settings-heading">Spawn plan</span><label class="nfh-oc-staff-option"><input type="checkbox" data-nfh-oc-spawn-plan${spawnPlan ? " checked" : ""}> Show the spawn plan</label><span class="nfh-oc-bar-muted">What to spawn under Torn's spawn buttons, and the badges on them. Your choice alone, in this browser.</span></div>`;
    return { button: button3, panel: `<div class="nfh-oc-staff-panel">${weightsGroup}${hintGroup}${planGroup}${staff ? staffSettingsHtml(staff) : ""}${items ? itemSettingsHtml(items) : ""}</div>` };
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
    if (suggestion2.fillsStall) {
      return `It stalls ${describeWait(suggestion2.waitHours)} unless someone joins, and your planning would start then.`;
    }
    return `Your planning would start ${describeWait(suggestion2.waitHours)}.`;
  }
  var FILL_BELOW_TEXT = "It is below your level, but your faction would rather you fill it than leave it stalled: nobody at its level is expected to be free soon.";
  function tagTitle(suggestion2) {
    const caveats = suggestionCaveats(suggestion2);
    if (caveats.length > 0) return caveats.map((caveat) => caveat.title).join(" ");
    if (suggestion2.fillsBelow) return `${waitSentence(suggestion2)} ${FILL_BELOW_TEXT}`;
    if (suggestion2.stalled || suggestion2.fillsStall) return waitSentence(suggestion2);
    return suggestion2.pooled === false ? "Productive days do not count at this level, so this goes on your CPR and how close the crime is to full." : waitSentence(suggestion2);
  }
  function renderSuggestions(root4, suggestions) {
    const wanted = new Map(suggestions.filter((suggestion2) => suggestion2.rated.slot.el).map((suggestion2) => [suggestion2.rated.slot.el, suggestion2]));
    for (const marked of root4.querySelectorAll(`.${PICK_CLASS}`)) {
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
  function barHtml2(state10) {
    const label = '<span class="nfh-oc-bar-label">OC Assistant</span>';
    if (state10.kind === "best") {
      const [best, ...rest] = state10.suggestions;
      const { slot, minCpr } = best.rated;
      const others = rest.filter((suggestion2) => !suggestion2.crime.offPage);
      const flawed = suggestionCaveats(best).length > 0;
      const more = others.length > 0 ? ` <span class="nfh-oc-bar-muted">${others.length} other ${flawed ? "" : "good "}slot${others.length === 1 ? " is" : "s are"} marked below.</span>` : "";
      const unweighted = best.rated.weight === null ? ' <span class="nfh-oc-bar-muted">This crime is too new to have role weights, so this goes on your CPR and its level alone.</span>' : "";
      const offPage = best.crime.offPage ? ' <span class="nfh-oc-bar-muted">It is further down the list and may have been taken in the last few minutes.</span>' : "";
      const late = best.productive ? "" : ` <strong class="nfh-oc-bar-warning">That is later than the ${escapeHtml(best.thresholdHours)} hours that count as productive,</strong> <span class="nfh-oc-bar-muted">but nothing open would start you sooner.</span>`;
      let belowLevel = best.belowLevel ? ` <strong class="nfh-oc-bar-warning">This crime is below your level (${escapeHtml(best.memberLevel)}).</strong>` : "";
      if (best.fillsBelow) belowLevel = ` <span class="nfh-oc-bar-muted" data-nfh-oc-fill-below>${escapeHtml(FILL_BELOW_TEXT)}</span>`;
      let lead = flawed ? "Best slot available: " : "Best slot for you: ";
      if (state10.warning) {
        lead = `<strong class="nfh-oc-bar-warning">${escapeHtml(state10.warning)}</strong> ${flawed ? "The best slot available: " : "A better slot: "}`;
      }
      return `${label}<span class="nfh-oc-bar-text">${lead}<strong>${escapeHtml(best.crime.name)}</strong> (level ${escapeHtml(best.crime.level ?? "?")}), <strong>${escapeHtml(slot.name)}</strong>. Your CPR is ${escapeHtml(slot.cpr)} and the minimum is ${escapeHtml(minCpr)}. ${best.pooled === false && !best.stalled && !best.fillsStall ? "" : escapeHtml(waitSentence(best))}${late}${belowLevel}${unweighted}${offPage}${more}${stalledHint(state10.hiddenStalled)}</span><button type="button" class="nfh-oc-bar-button" data-nfh-oc-show>${best.crime.offPage ? "Scroll down" : "Show me"}</button>`;
    }
    if (state10.kind === "joined") {
      return `${label}<span class="nfh-oc-bar-text">You are in <strong>${escapeHtml(state10.crime)}</strong> (level ${escapeHtml(state10.level ?? "?")}) as <strong>${escapeHtml(state10.role)}</strong>, so no other slot is suggested.</span>`;
    }
    if (state10.kind === "warning") {
      return `${label}<span class="nfh-oc-bar-text"><strong class="nfh-oc-bar-warning">${escapeHtml(state10.warning)}</strong></span>`;
    }
    const messages = { none: "None of the open slots loaded so far meets your faction's minimum CPR for you. Scroll down to load more crimes.", blocked: "Torn is not letting you join a crime right now (you are probably already in one), so no slot is suggested.", full: "No open slot is loaded yet. Scroll down to load more crimes.", low: "The open slots you qualify for are all in crimes below your level, so none is suggested." };
    const hint = state10.kind === "blocked" ? "" : stalledHint(state10.hiddenStalled);
    return `${label}<span class="nfh-oc-bar-text">${messages[state10.kind]}${hint}</span>`;
  }
  function renderBar4(root4, html) {
    let bar2 = document.getElementById(BAR_ID3);
    if (!bar2) {
      bar2 = document.createElement("div");
      bar2.id = BAR_ID3;
      bar2.className = "nfh-oc-bar";
      root4.parentElement.insertBefore(bar2, root4);
    }
    if (bar2.dataset.nfhHtml !== html) {
      bar2.dataset.nfhHtml = html;
      bar2.innerHTML = html;
    }
    return bar2;
  }
  function removeBar() {
    const bar2 = document.getElementById(BAR_ID3);
    if (bar2) bar2.remove();
  }
  function clearAll(root4) {
    removeBar();
    renderSuggestions(root4, []);
    for (const ours2 of root4.querySelectorAll(`.${CHIP_CLASS}, .${FLAGS_CLASS}, .${IDLE_CLASS}`)) ours2.remove();
  }
  var IDLE_LIST_SELECTOR = '[class^="notInvolvedMembers___"]';
  function idleHtml(badge) {
    let html = `<span class="${IDLE_CLASS}-level" title="${escapeHtml(badge.levelTitle)}">${escapeHtml(badge.level)}</span>`;
    if (badge.idle) {
      html += `<span class="${IDLE_CLASS}-time ${IDLE_CLASS}-time--${badge.tone}" title="${escapeHtml(badge.idleTitle)}">${escapeHtml(badge.idle)}</span>`;
    }
    return html;
  }
  function renderIdleMembers(root4, members, nowMs = Date.now()) {
    const list = root4.querySelector(IDLE_LIST_SELECTOR);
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
    return node.nodeType === Node.ELEMENT_NODE && (node.classList.contains(CHIP_CLASS) || node.classList.contains(TAG_CLASS) || node.classList.contains(FLAGS_CLASS) || node.classList.contains(IDLE_CLASS) || node.id === BAR_ID3);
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
  function render8() {
    const root4 = document.querySelector(CRIMES_ROOT_SELECTOR);
    if (!root4 || !isOwnFactionCrimesTab()) return;
    const config = ocConfigStore.data;
    if (!config) {
      clearAll(root4);
      return;
    }
    const crimes = readCrimes(root4);
    const tab = activeSubTab(root4);
    const recruiting = tab === SubTab.Recruiting;
    const active = (recruiting || tab === SubTab.Planning) && crimes.length > 0;
    const joining = joinState(crimes);
    if (recruiting) learnCprs(crimes);
    const idleList = recruiting && root4.querySelector(IDLE_LIST_SELECTOR) !== null;
    const wantsBoard = active || idleList;
    const cachedNow = wantsBoard ? cachedBoard2() : null;
    if (wantsBoard) {
      refreshBoard2(boardIsBehind(cachedNow)).then((fresh2) => {
        if (fresh2) scheduleRender2();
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
    const result = rateCrimes([...crimes, ...elsewhere], config, { level: myLevel, canAsk: canAskForCrime(myLevel, config), stallFill: board && board.me ? board.me.stall_fill : null });
    const members = board && board.members ? board.members : null;
    const prefs4 = members ? getStaffPrefs() : null;
    const limits = limitsFor(config, prefs4);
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
          flags = slotFlags(crime.crime, index, rated, member ? member.level : null, limits).filter((flag) => prefs4.show[flag.flag]);
          for (const flag of flags) counts[flag.flag] = (counts[flag.flag] || 0) + 1;
        }
        renderFlags(rated.slot, flags, canFine && flags.length ? fineOffer(crime.crime, index, rated, flags) : null);
      });
    }
    const suggestions = suggesting ? result.suggestions : [];
    renderSuggestions(root4, suggestions);
    renderIdleMembers(root4, idleList ? members : null);
    const spawner = recruiting && members !== null && root4.querySelector(SPAWNER_SELECTOR) !== null;
    const planning = spawner && prefs4.spawnPlan;
    if (planning) {
      refreshSpawnPlan().then((fresh2) => {
        if (fresh2) scheduleRender2();
      });
    }
    const spawnPlan = planning ? cachedSpawnPlan() : null;
    renderSpawnPlan(root4, spawnPlan && !spawnPlan.refused ? spawnPlan.plan : null);
    const planChoice = spawner && !cachedSpawnPlan()?.refused ? prefs4.spawnPlan : null;
    const staff = members && active ? { counts, prefs: prefs4, factionLimits: limitsFor(config) } : null;
    const settings = settingsHtml({ open: settingsOpen, weights, staff, items: itemSettings(), hint: hintShown(), spawnPlan: planChoice });
    const staffPart = staff ? staffHtml(staff) : "";
    const label = '<span class="nfh-oc-bar-label">OC Assistant</span>';
    let memberPart = "";
    if (features2.enabled && recruiting && crimes.length > 0) {
      if (features2.suggest) {
        let state10;
        const hiddenStalled = result.hiddenStalled;
        if (suggestions.length > 0) state10 = { kind: "best", suggestions, warning, hiddenStalled };
        else if (warning) state10 = { kind: "warning", warning };
        else if (own) state10 = { kind: "joined", crime: own.crime.name, level: own.crime.level, role: own.crime.slots[own.index].name };
        else if (joining === JoinState.Blocked) state10 = { kind: "blocked" };
        else if (joining === JoinState.Open && result.withheld > 0) state10 = { kind: "low", hiddenStalled };
        else if (joining === JoinState.Full) state10 = { kind: "full", hiddenStalled };
        else state10 = { kind: "none", hiddenStalled };
        memberPart = barHtml2(state10);
      } else if (warning) {
        memberPart = barHtml2({ kind: "warning", warning });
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
    const bar2 = renderBar4(root4, memberPart + settings.button + staffPart + settings.panel);
    if (!bar2.dataset.nfhBound) {
      bar2.dataset.nfhBound = "1";
      bar2.addEventListener("change", (event) => {
        const flag = event.target.getAttribute("data-nfh-oc-flag");
        const limit = event.target.getAttribute("data-nfh-oc-limit");
        const item2 = event.target.getAttribute("data-nfh-oc-item");
        if (item2) {
          const items = itemSettings();
          if (!items) return;
          setItemChoice(items.factionId, item2, event.target.checked);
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
      bar2.addEventListener("click", (event) => {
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
        render8();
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
  function watch2(root4) {
    if (observedRoot2 === root4 && root4.isConnected) return;
    if (observer3) observer3.disconnect();
    observedRoot2 = root4;
    if (!root4.dataset.nfhOcfBound) {
      root4.dataset.nfhOcfBound = "1";
      root4.addEventListener("click", (event) => {
        const button3 = event.target.closest("[data-nfh-ocf]");
        if (!button3) return;
        event.preventDefault();
        event.stopPropagation();
        try {
          openFineModal(JSON.parse(button3.getAttribute("data-nfh-ocf")));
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
    observer3.observe(root4, { childList: true, subtree: true });
    LogInfo("OC Assistant watching the crimes list");
  }
  function init6() {
    if (!isOwnFactionCrimesTab()) return;
    if (!subscribed) {
      subscribed = true;
      ocConfigStore.subscribe(() => scheduleRender2());
      onItemSettingsChange(() => scheduleRender2());
    }
    waitForElm(CRIMES_ROOT_SELECTOR).then((root4) => {
      watch2(root4);
      scheduleRender2();
    });
  }
  var organized_crimes_default = { name: "organized-crimes", pages: [PageType.FactionCrimes], init: init6 };
  var Group = { Out: 0, Okay: 1, Hospital: 2, Incoming: 3, Abroad: 4, Outgoing: 5, Traveling: 6, Away: 7 };
  var SortMode = { Off: "off", Status: "status", StatsAsc: "stats-asc", StatsDesc: "stats-desc" };
  var Then = { StatsAsc: "stats-asc", StatsDesc: "stats-desc", ScoreDesc: "score-desc", ScoreAsc: "score-asc", Recent: "recent" };
  var SOON_SECONDS = 300;
  var OUT_HIGHLIGHT_MS = 1e4;
  var EXPIRY_TOLERANCE_SECONDS = 2;
  var PLACE_CODES = { mexico: "MX", "cayman islands": "CI", canada: "CA", hawaii: "HI", "united kingdom": "UK", argentina: "AR", switzerland: "SW", japan: "JP", china: "CN", uae: "UAE", "south africa": "SA", torn: "TC" };
  function placeCode(place2) {
    const name = String(place2).trim();
    return PLACE_CODES[name.toLowerCase()] || name;
  }
  function parseRoute(description) {
    const text = String(description || "");
    let match = text.match(/^Traveling from (.+) to (.+)$/);
    if (match) return { from: placeCode(match[1]), to: placeCode(match[2]) };
    match = text.match(/^Returning to Torn from (.+)$/);
    if (match) return { from: placeCode(match[1]), to: "TC" };
    match = text.match(/^Traveling to (.+)$/);
    if (match) return { from: "TC", to: placeCode(match[1]) };
    return null;
  }
  function formatCountdown(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor(total % 3600 / 60);
    const rest = String(total % 60).padStart(2, "0");
    return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`;
  }
  function formatStats(total) {
    const units = [[1e12, "t"], [1e9, "b"], [1e6, "m"], [1e3, "k"]];
    for (const [size, suffix] of units) {
      if (total >= size) {
        const value = total / size;
        return `${value >= 100 ? Math.round(value) : Math.round(value * 10) / 10}${suffix}`;
      }
    }
    return String(Math.round(total));
  }
  function parseStatText(text) {
    const match = String(text || "").trim().match(/^([\d.,]+)\s*([kmbtq])?$/i);
    if (!match) return null;
    const scale = { k: 1e3, m: 1e6, b: 1e9, t: 1e12, q: 1e15 }[(match[2] || "").toLowerCase()] || 1;
    const value = Number(match[1].replace(/,/g, "")) * scale;
    return Number.isFinite(value) && value > 0 ? Math.round(value) : null;
  }
  var Source = { Bsp: "bsp", FfScouter: "ffscouter" };
  var SOURCES = [Source.Bsp, Source.FfScouter];
  function pickEstimate(onPage, held, preferred) {
    const order = [preferred, ...SOURCES.filter((source) => source !== preferred)];
    for (const [values, fromPage] of [[onPage, true], [held, false]]) {
      for (const source of order) {
        if (values && values[source] > 0) return { total: values[source], source, fromPage };
      }
    }
    return { total: 0, source: null, fromPage: false };
  }
  function classify(member, pageKind, nowMs, memo = {}) {
    const base = { label: null, until: 0, soon: false, out: false };
    const carried = { outSince: memo.outSince || 0, okaySince: memo.okaySince || 0 };
    const settled = { outSince: 0, okaySince: 0 };
    const okay = (next) => ({ ...base, group: next.outSince ? Group.Out : Group.Okay, out: !!next.outSince && nowMs - next.outSince < OUT_HIGHLIGHT_MS, memo: next });
    if (!member) {
      if (pageKind === "hospital") return { ...base, group: Group.Hospital, memo: settled };
      if (pageKind === "travel") return { ...base, group: Group.Traveling, memo: settled };
      return okay(carried);
    }
    if (member.s === "Hospital" || member.s === "Jail") {
      const remaining = member.u - nowMs / 1e3;
      if (pageKind === "hospital") {
        return { ...base, group: Group.Hospital, label: remaining > 0 ? formatCountdown(remaining) : null, until: member.u, soon: remaining > 0 && remaining < SOON_SECONDS, memo: settled };
      }
      if (pageKind === "okay" && remaining > EXPIRY_TOLERANCE_SECONDS) {
        return okay({ outSince: carried.outSince || nowMs, okaySince: carried.okaySince || nowMs });
      }
      return okay({ outSince: 0, okaySince: carried.okaySince || member.u * 1e3 });
    }
    if (member.s === "Traveling" || member.s === "Abroad") {
      if (pageKind === "okay") {
        return okay({ outSince: carried.outSince || nowMs, okaySince: carried.okaySince || nowMs });
      }
      if (pageKind !== "travel") return okay(carried);
      const abroad = String(member.d || "").match(/^In (.+)$/);
      if (abroad) {
        return { ...base, group: Group.Abroad, label: placeCode(abroad[1]), memo: settled };
      }
      const route = parseRoute(member.d);
      if (route && route.to === "TC") {
        return { ...base, group: Group.Incoming, label: `◄ ${route.from}`, memo: settled };
      }
      if (route) {
        return { ...base, group: Group.Outgoing, label: `► ${route.to}`, memo: settled };
      }
      return { ...base, group: Group.Traveling, memo: settled };
    }
    if (member.s !== "Okay") {
      return { ...base, group: Group.Away, memo: settled };
    }
    if (pageKind === "hospital") return { ...base, group: Group.Hospital, memo: settled };
    if (pageKind === "travel") return { ...base, group: Group.Traveling, memo: settled };
    return okay({ outSince: 0, okaySince: carried.okaySince });
  }
  function compareThen(a, b, then) {
    switch (then) {
      case Then.StatsAsc:
        return (a.stats || Infinity) - (b.stats || Infinity);
      case Then.StatsDesc:
        return (b.stats || 0) - (a.stats || 0);
      case Then.ScoreDesc:
        return (b.score || 0) - (a.score || 0);
      case Then.ScoreAsc:
        return (a.score || 0) - (b.score || 0);
      default:
        return (b.memo.okaySince || 0) - (a.memo.okaySince || 0);
    }
  }
  function compareStatus(a, b, then = Then.ScoreDesc) {
    if (a.group !== b.group) return a.group - b.group;
    let order = 0;
    switch (a.group) {
      case Group.Out:
        order = b.memo.outSince - a.memo.outSince;
        break;
      case Group.Okay:
        break;
      case Group.Hospital:
        order = (a.until || Infinity) - (b.until || Infinity);
        break;
      default:
        order = String(a.label || "").localeCompare(String(b.label || ""));
    }
    return order || compareThen(a, b, then) || 0;
  }
  function comparatorFor(mode, then = Then.ScoreDesc) {
    const byStatus = (a, b) => compareStatus(a, b, then);
    if (mode === SortMode.Status) return byStatus;
    if (mode !== SortMode.StatsAsc && mode !== SortMode.StatsDesc) return null;
    const direction = mode === SortMode.StatsAsc ? 1 : -1;
    return (a, b) => {
      if (a.stats && b.stats) {
        return a.stats === b.stats ? byStatus(a, b) : direction * (a.stats - b.stats);
      }
      if (a.stats || b.stats) return a.stats ? -1 : 1;
      return byStatus(a, b);
    };
  }
  var STORAGE_KEY2 = "nfhRankedWar";
  var DEFAULTS3 = { sort: SortMode.Status, then: Then.ScoreDesc, showStats: true, source: Source.Bsp };
  function sanitize2(raw) {
    const source = raw && typeof raw === "object" ? raw : {};
    return { sort: Object.values(SortMode).includes(source.sort) ? source.sort : DEFAULTS3.sort, then: Object.values(Then).includes(source.then) ? source.then : DEFAULTS3.then, showStats: source.showStats !== false, source: SOURCES.includes(source.source) ? source.source : DEFAULTS3.source };
  }
  var prefs2 = null;
  function getPrefs2() {
    if (prefs2) return prefs2;
    let stored = null;
    try {
      stored = JSON.parse(getItem(STORAGE_KEY2) || "null");
    } catch (e2) {
    }
    prefs2 = sanitize2(stored);
    return prefs2;
  }
  function setPrefs2(patch) {
    prefs2 = sanitize2({ ...getPrefs2(), ...patch });
    setItem(STORAGE_KEY2, JSON.stringify(prefs2));
    return prefs2;
  }
  var BAR_ID4 = "nfh-war-bar";
  var ANCHOR_SELECTOR3 = "#faction_war_list_id";
  var LIST_SELECTOR = "#faction_war_list_id .faction-war ul.members-list";
  var STATUS_ATTR = "data-nfh-war";
  var TONE_ATTR = "data-nfh-war-tone";
  var ROW_ATTR = "data-nfh-war-row";
  var STATS_ATTR = "data-nfh-war-stats";
  var BSP_BOX_SELECTOR = ".iconStats, .iconStatsAttack";
  var FF_BUSY_SELECTOR = "[data-ffscouter-active-filter]";
  var DEFAULT_POLL_MS = 5e3;
  var ERROR_RETRY_MS = 30 * 1e3;
  var STATS_REFRESH_MS = 10 * 60 * 1e3;
  var UPLOAD_DELAY_MS2 = 4e3;
  var UPLOAD_RETRY_MS = 5 * 60 * 1e3;
  var UPLOAD_MAX = 300;
  var STALE_MS = 60 * 1e3;
  var state7 = { target: null, war: void 0, members: {}, held: { bsp: {}, ffscouter: {} }, fresh: { bsp: /* @__PURE__ */ new Set(), ffscouter: /* @__PURE__ */ new Set() }, statsAt: 0, anyStats: false, heldShown: false, sources: /* @__PURE__ */ new Set(), uploadAfter: 0, fetchedAt: 0, clockOffset: 0, nextPollAt: 0, loading: false, error: false };
  var memos = /* @__PURE__ */ new Map();
  var written = /* @__PURE__ */ new WeakMap();
  var pending3 = { bsp: /* @__PURE__ */ new Map(), ffscouter: /* @__PURE__ */ new Map() };
  var ticker2 = null;
  var uploadTimer2 = null;
  var barHtml3 = "";
  function viewedWar() {
    if (!window.location.hash.startsWith("#/war/rank")) return null;
    const params = new URLSearchParams(window.location.search);
    if (params.get("step") === "your") return "";
    const id = params.get("step") === "profile" && params.get("ID");
    return id && /^\d+$/.test(id) ? id : null;
  }
  function watch3(target) {
    if (state7.target === target) return;
    state7.target = target;
    state7.war = void 0;
    state7.members = {};
    for (const source of SOURCES) {
      state7.held[source] = {};
      state7.fresh[source] = /* @__PURE__ */ new Set();
      pending3[source].clear();
    }
    state7.statsAt = 0;
    state7.uploadAfter = 0;
    state7.fetchedAt = 0;
    state7.nextPollAt = 0;
    state7.error = false;
    memos.clear();
  }
  function setAttr(element, name, value) {
    let cache = written.get(element);
    if (!cache) {
      cache = {};
      written.set(element, cache);
    }
    if (cache[name] === value) return;
    cache[name] = value;
    if (value === null) {
      element.removeAttribute(name);
    } else {
      element.setAttribute(name, value);
    }
  }
  function playerIdOf(row2) {
    const link = row2.querySelector("a[href*='profiles.php?XID=']");
    const match = link && link.getAttribute("href").match(/XID=(\d+)/);
    return match ? match[1] : null;
  }
  function cellOf(row2, name) {
    return row2.querySelector(`.${name}`) || row2.querySelector(`[class*="${name}___"]`);
  }
  function pageKindOf(statusCell) {
    if (!statusCell) return "other";
    const classes = statusCell.classList;
    const text = statusCell.textContent.trim();
    if (classes.contains("hospital") || classes.contains("jail") || /^(Hospital|Jail)$/.test(text)) {
      return "hospital";
    }
    if (classes.contains("traveling") || classes.contains("abroad") || /^(Traveling|Abroad)$/.test(text)) {
      return "travel";
    }
    return text === "Okay" ? "okay" : "other";
  }
  function pageEstimatesOf(row2) {
    const found = {};
    const scouter = Number(row2.dataset.estValue);
    if (scouter > 0) found[Source.FfScouter] = Math.round(scouter);
    const box2 = row2.querySelector(BSP_BOX_SELECTOR);
    const predicted = box2 && (Math.round(Number(box2.dataset.bspStats)) || parseStatText(box2.textContent));
    if (predicted > 0) found[Source.Bsp] = predicted;
    return found;
  }
  function scoreOf(row2) {
    const cell = cellOf(row2, "points");
    return cell && Number(cell.textContent.replace(/,/g, "")) || 0;
  }
  function noteForUpload(id, onPage) {
    if (!BRAND.sharesEstimates || state7.statsAt === 0 || Date.now() < state7.uploadAfter) return;
    for (const source of SOURCES) {
      if (!onPage[source] || state7.fresh[source].has(id) || pending3[source].has(id)) continue;
      pending3[source].set(id, onPage[source]);
      clearTimeout(uploadTimer2);
      uploadTimer2 = setTimeout(upload2, UPLOAD_DELAY_MS2);
    }
  }
  async function upload2() {
    uploadTimer2 = null;
    const target = state7.target;
    for (const source of SOURCES) {
      const batch = [...pending3[source].entries()].slice(0, UPLOAD_MAX);
      if (batch.length === 0) continue;
      pending3[source].clear();
      try {
        await api("/war/estimates", { method: "POST", data: { source, ...target ? { faction_id: Number(target) } : {}, estimates: batch.map(([id, total]) => ({ id: Number(id), total })) } });
        if (state7.target !== target) return;
        for (const [id] of batch) state7.fresh[source].add(id);
        LogInfo(`War board sent ${batch.length} ${source} estimates`);
      } catch (error) {
        state7.uploadAfter = Date.now() + UPLOAD_RETRY_MS;
        console.error(`[NFH] Could not send stat estimates to ${BRAND.site}:`, error);
      }
    }
  }
  function clearRow(row2) {
    setAttr(row2, ROW_ATTR, null);
    const statusCell = cellOf(row2, "status");
    if (statusCell) {
      setAttr(statusCell, STATUS_ATTR, null);
      setAttr(statusCell, TONE_ATTR, null);
    }
    const memberCell = cellOf(row2, "member");
    if (memberCell) setAttr(memberCell, STATS_ATTR, null);
  }
  function clearAll2() {
    for (const element of document.querySelectorAll(`[${STATUS_ATTR}], [${ROW_ATTR}], [${STATS_ATTR}]`)) {
      element.removeAttribute(STATUS_ATTR);
      element.removeAttribute(TONE_ATTR);
      element.removeAttribute(ROW_ATTR);
      element.removeAttribute(STATS_ATTR);
    }
    written = /* @__PURE__ */ new WeakMap();
  }
  function hasData() {
    return !!state7.war && Date.now() - state7.fetchedAt < STALE_MS;
  }
  function decorate2(lists) {
    const prefs4 = getPrefs2();
    const live = hasData();
    const now = Date.now() + state7.clockOffset;
    const compare = live ? comparatorFor(prefs4.sort, prefs4.then) : null;
    let anyStats = false;
    let heldShown = false;
    const sources = /* @__PURE__ */ new Set();
    for (const list of lists) {
      const entries = [];
      for (const row2 of list.children) {
        const id = playerIdOf(row2);
        if (!id || !live) {
          clearRow(row2);
          continue;
        }
        const statusCell = cellOf(row2, "status");
        const pageKind = pageKindOf(statusCell);
        const entry = classify(state7.members[id], pageKind, now, memos.get(id));
        memos.set(id, entry.memo);
        const onPage = pageEstimatesOf(row2);
        const held = { bsp: state7.held.bsp[id], ffscouter: state7.held.ffscouter[id] };
        const estimate = pickEstimate(onPage, held, prefs4.source);
        noteForUpload(id, onPage);
        for (const source of SOURCES) {
          if (onPage[source] || held[source]) sources.add(source);
        }
        entry.stats = estimate.total;
        entry.score = scoreOf(row2);
        const badge = estimate.total > 0 && !estimate.fromPage;
        anyStats = anyStats || estimate.total > 0;
        heldShown = heldShown || badge;
        entry.row = row2;
        entries.push(entry);
        if (statusCell) {
          setAttr(statusCell, STATUS_ATTR, entry.label);
          setAttr(statusCell, TONE_ATTR, entry.label !== null && pageKind === "travel" ? "travel" : null);
        }
        setAttr(row2, ROW_ATTR, entry.out ? "out" : entry.soon ? "soon" : null);
        const memberCell = cellOf(row2, "member");
        if (memberCell) {
          setAttr(memberCell, STATS_ATTR, prefs4.showStats && badge ? formatStats(entry.stats) : null);
        }
      }
      if (compare && !list.closest(FF_BUSY_SELECTOR)) reorder(list, entries, compare);
    }
    state7.anyStats = anyStats;
    state7.heldShown = heldShown;
    state7.sources = sources;
  }
  function reorder(list, entries, compare) {
    const sorted = [...entries].sort(compare);
    if (sorted.every((entry, index) => entry === entries[index])) return;
    const fragment = document.createDocumentFragment();
    for (const entry of sorted) fragment.appendChild(entry.row);
    list.insertBefore(fragment, list.firstChild);
  }
  function statusText() {
    if (state7.war === null) {
      return state7.target ? `${BRAND.site} found no ranked war on for this faction.` : `${BRAND.site} has no ranked war on for your faction yet.`;
    }
    if (state7.error && !hasData()) return `Could not reach ${BRAND.site}. Trying again shortly.`;
    if (!hasData()) return "Loading statuses…";
    const age = Math.round((Date.now() - state7.fetchedAt) / 1e3);
    return age < 15 ? "Live" : `Updated ${age}s ago`;
  }
  function thenSelect(prefs4) {
    const options2 = [...state7.anyStats ? [[Then.StatsAsc, "lowest stats"], [Then.StatsDesc, "highest stats"]] : [], [Then.ScoreDesc, "highest score"], [Then.ScoreAsc, "lowest score"], [Then.Recent, "latest out of hospital"]];
    const chosen = options2.some(([value]) => value === prefs4.then) ? prefs4.then : "";
    return '<label title="How members with the same status are ordered">then <select data-pref="then">' + (chosen === "" ? `<option value="" selected>Torn's order</option>` : "") + options2.map(([value, label]) => `<option value="${value}"${value === chosen ? " selected" : ""}>${label}</option>`).join("") + "</select></label>";
  }
  function renderBar5() {
    const prefs4 = getPrefs2();
    const chip = (mode, label, title) => `<button type="button" class="nfh-cw-chip${prefs4.sort === mode ? " is-armed" : ""}" data-sort="${mode}" title="${title}">${label}</button>`;
    return '<div class="nfh-cw-bar"><strong>War board</strong>' + (state7.war ? '<span class="nfh-cw-muted">Sort</span>' + chip(SortMode.Status, "Hospital", "Who can be hit now, then who leaves hospital next") + (state7.anyStats ? chip(SortMode.StatsAsc, "Stats ▲", "Lowest battle stat estimate first") + chip(SortMode.StatsDesc, "Stats ▼", "Highest battle stat estimate first") : "") + chip(SortMode.Off, "Torn's order", "Leave the lists as Torn sorts them (or BSP / FF Scouter, if you sort with theirs)") + (prefs4.sort === SortMode.Status ? thenSelect(prefs4) : "") + (state7.sources.size > 1 ? `<label title="Whose estimate to use when both are known">Estimates <select data-pref="source"><option value="${Source.Bsp}"${prefs4.source === Source.Bsp ? " selected" : ""}>BSP</option><option value="${Source.FfScouter}"${prefs4.source === Source.FfScouter ? " selected" : ""}>FF Scouter</option></select></label>` : "") + (state7.heldShown || state7.anyStats && !prefs4.showStats ? `<label title="Show the estimates other members' BSP or FF Scouter passed on to ${BRAND.site}, where yours shows none"><input type="checkbox" data-pref="showStats"${prefs4.showStats ? " checked" : ""}> Show stats</label>` : "") : "") + `<span class="nfh-cw-status nfh-cw-muted">${statusText()}</span></div>`;
  }
  function ensureBar() {
    let bar2 = document.getElementById(BAR_ID4);
    if (!bar2) {
      const anchor = document.querySelector(ANCHOR_SELECTOR3);
      if (!anchor) return;
      bar2 = document.createElement("div");
      bar2.id = BAR_ID4;
      bar2.className = "nfh-cw nfh-war-bar";
      bar2.addEventListener("click", onClick6);
      bar2.addEventListener("change", onChange4);
      anchor.insertAdjacentElement("beforebegin", bar2);
      barHtml3 = "";
    }
    const html = renderBar5();
    if (html !== barHtml3) {
      barHtml3 = html;
      bar2.innerHTML = html;
    }
  }
  function onClick6(event) {
    const button3 = event.target.closest("[data-sort]");
    if (!button3) return;
    setPrefs2({ sort: button3.dataset.sort });
    refresh();
  }
  function onChange4(event) {
    const pref = event.target.dataset.pref;
    if (pref === "showStats") {
      setPrefs2({ showStats: event.target.checked });
    } else if (pref === "source") {
      setPrefs2({ source: event.target.value });
    } else if (pref === "then") {
      if (!event.target.value) return;
      setPrefs2({ then: event.target.value });
    } else {
      return;
    }
    refresh();
  }
  function refresh() {
    const lists = document.querySelectorAll(LIST_SELECTOR);
    if (lists.length > 0) {
      decorate2(lists);
      ensureBar();
    }
  }
  async function poll2() {
    const wantStats = BRAND.sharesEstimates && Date.now() - state7.statsAt > STATS_REFRESH_MS;
    const target = state7.target;
    const query = [target ? `faction_id=${target}` : "", wantStats ? "stats=1" : ""].filter(Boolean).join("&");
    state7.loading = true;
    try {
      const response = await api("/war/board" + (query ? `?${query}` : ""));
      if (state7.target !== target) return;
      const data = response.data || {};
      state7.error = false;
      if (!data.war) {
        state7.war = null;
        state7.nextPollAt = Date.now() + (data.recheck_seconds || 600) * 1e3;
        return;
      }
      state7.war = data.war;
      state7.members = data.members || {};
      state7.fetchedAt = Date.now();
      state7.clockOffset = data.server_time * 1e3 - Date.now();
      state7.nextPollAt = Date.now() + (data.poll_seconds * 1e3 || DEFAULT_POLL_MS);
      if (data.estimates) {
        for (const source of SOURCES) {
          state7.held[source] = data.estimates[source] || {};
          state7.fresh[source] = new Set(((data.estimates_fresh || {})[source] || []).map(String));
        }
        state7.statsAt = Date.now();
      }
    } catch (error) {
      if (state7.target !== target) return;
      state7.error = true;
      state7.nextPollAt = Date.now() + ERROR_RETRY_MS;
      console.error(`[NFH] Could not load the war board from ${BRAND.site}:`, error);
    } finally {
      state7.loading = false;
      refresh();
    }
  }
  function tick2() {
    const target = viewedWar();
    if (target === null) {
      stop2();
      return;
    }
    watch3(target);
    if (document.hidden) return;
    const lists = document.querySelectorAll(LIST_SELECTOR);
    if (lists.length === 0) return;
    decorate2(lists);
    ensureBar();
    if (!state7.loading && Date.now() >= state7.nextPollAt) {
      poll2();
    }
  }
  function stop2() {
    clearInterval(ticker2);
    ticker2 = null;
    const bar2 = document.getElementById(BAR_ID4);
    if (bar2) bar2.remove();
    clearAll2();
    memos.clear();
    clearTimeout(uploadTimer2);
    uploadTimer2 = null;
    for (const source of SOURCES) pending3[source].clear();
    LogInfo("War board stopped");
  }
  function init7() {
    if (viewedWar() === null) {
      if (ticker2) stop2();
      return;
    }
    if (ticker2) return;
    ticker2 = setInterval(tick2, 1e3);
    tick2();
    LogInfo("War board started");
  }
  var ranked_war_default = { name: "ranked-war", pages: [PageType.Faction], init: init7 };
  var EVENT = `nfh:chain-feed${BRAND.feedSuffix}`;
  var FLAG = `__nfhChainFeedTap${BRAND.feedSuffix}`;
  var started2 = false;
  function pageTap(eventName, flag, onlyViewed) {
    if (window[flag]) return;
    window[flag] = true;
    const mayRead = () => !onlyViewed || document.visibilityState === "visible" && document.hasFocus();
    const pick = (feed, factionId) => {
      const attacks = feed.recentAttacks;
      const users = {};
      const all = feed.users || {};
      for (const attack2 of attacks) {
        for (const id of [attack2.attackerID, attack2.defenderID, attack2.firstUserID]) {
          if (id && all[id]) users[id] = all[id];
        }
      }
      return { recentAttacks: attacks, users, userFactionID: factionId ?? feed.userFactionID ?? null };
    };
    const send3 = (source, detail) => {
      try {
        document.dispatchEvent(new CustomEvent(eventName, { detail: JSON.stringify({ source, ...detail }) }));
      } catch (e2) {
      }
    };
    const findFeed = (value, depth) => {
      if (!value || typeof value !== "object" || Array.isArray(value) || depth > 4) return null;
      if (Array.isArray(value.recentAttacks)) return value;
      for (const key of Object.keys(value)) {
        const found = findFeed(value[key], depth + 1);
        if (found) return found;
      }
      return null;
    };
    const fromBody = (source, body) => {
      if (!mayRead()) return;
      try {
        if (typeof body === "string") body = JSON.parse(body);
        const feed = findFeed(body, 0);
        if (feed) send3(source, { feed: pick(feed, body && body.userFactionID), keys: Object.keys(body || {}).slice(0, 20) });
        else send3(source, { feed: null, keys: Object.keys(body || {}).slice(0, 20) });
      } catch (e2) {
        send3(source, { feed: null, error: "not_json" });
      }
    };
    const isChainFeed = (url2) => /faction_wars\.php/.test(url2) && /step=getwardata/.test(url2) && /wardescid=chain/.test(url2);
    try {
      const open = XMLHttpRequest.prototype.open;
      const sendRequest = XMLHttpRequest.prototype.send;
      XMLHttpRequest.prototype.open = function(method, url2) {
        this.__nfhChainFeed = isChainFeed(String(url2));
        return open.apply(this, arguments);
      };
      XMLHttpRequest.prototype.send = function() {
        if (this.__nfhChainFeed) {
          this.addEventListener("load", () => {
            if (this.responseType === "json") fromBody("xhr", this.response);
            else if (this.responseType === "" || this.responseType === "text") fromBody("xhr", this.responseText);
          });
        }
        return sendRequest.apply(this, arguments);
      };
    } catch (e2) {
      send3("xhr", { feed: null, error: "wrap_failed" });
    }
    try {
      const pageFetch = window.fetch;
      if (pageFetch) {
        window.fetch = function(input) {
          const answer = pageFetch.apply(this, arguments);
          try {
            const url2 = typeof input === "string" ? input : input && input.url;
            if (url2 && isChainFeed(String(url2))) {
              answer.then((response) => response.clone().text()).then((text) => fromBody("fetch", text)).catch(() => {
              });
            }
          } catch (e2) {
          }
          return answer;
        };
      }
    } catch (e2) {
      send3("fetch", { feed: null, error: "wrap_failed" });
    }
    let lastSeen = "";
    let lastList = null;
    setInterval(() => {
      if (document.hidden || !mayRead()) return;
      const list = document.querySelector(".chain-attacks-list.recent-attacks");
      if (!list) return;
      if (list !== lastList) {
        lastList = list;
        lastSeen = "";
      }
      const key = Object.keys(list).find((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$"));
      if (!key) return;
      let fiber = list[key];
      for (let i = 0; fiber && i < 40; i++, fiber = fiber.return) {
        const props = fiber.memoizedProps;
        if (props && props.warDesc && Array.isArray(props.warDesc.recentAttacks)) {
          const seen = props.warDesc.recentAttacks.map((attack2) => [attack2.publicID, attack2.respect, attack2.result, attack2.retal].join(":")).join(",");
          if (seen !== lastSeen) {
            lastSeen = seen;
            send3("react", { feed: pick(props.warDesc, props.userFactionID) });
          }
          return;
        }
      }
    }, 2e3);
    send3("ready", { ready: true });
  }
  var ATTACK_FIELDS = ["publicID", "attackerID", "defenderID", "firstUserID", "secondUserID", "respect", "finishTimestamp", "result", "stealthAttack", "retal"];
  var USER_FIELDS = ["userID", "factionID", "playername", "factiontag"];
  function pageSide(value) {
    return value && value.wrappedJSObject ? value.wrappedJSObject : value;
  }
  function copyFields(source, fields) {
    const copy = {};
    for (const field of fields) {
      const value = source[field];
      if (value === null || ["string", "number", "boolean"].includes(typeof value)) copy[field] = value;
    }
    return copy;
  }
  var localReport = null;
  function noteLocal(reason) {
    if (localReport === reason) return;
    localReport = reason;
    LogInfo(`[retals] reading React data from the script: ${reason}`);
  }
  function readHere() {
    const list = document.querySelector(".chain-attacks-list.recent-attacks");
    if (!list) return null;
    const element = pageSide(list);
    let key;
    try {
      key = Object.keys(element).find((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$"));
    } catch (e2) {
      noteLocal(`cannot look at the list (${e2.message})`);
      return null;
    }
    if (!key) {
      noteLocal("no React data on the list from here");
      return null;
    }
    let fiber = pageSide(element[key]);
    for (let i = 0; fiber && i < 40; i++, fiber = pageSide(fiber.return)) {
      const props = pageSide(fiber.memoizedProps);
      const warDesc = props && pageSide(props.warDesc);
      const attacks = warDesc && pageSide(warDesc.recentAttacks);
      if (!attacks || typeof attacks.length !== "number") continue;
      const recentAttacks = [];
      const users = {};
      const allUsers = pageSide(warDesc.users) || {};
      for (let n = 0; n < attacks.length; n++) {
        const attack2 = copyFields(pageSide(attacks[n]), ATTACK_FIELDS);
        recentAttacks.push(attack2);
        for (const id of [attack2.attackerID, attack2.defenderID, attack2.firstUserID]) {
          const user = id && pageSide(allUsers[id]);
          if (user) users[id] = copyFields(user, USER_FIELDS);
        }
      }
      noteLocal(`found ${recentAttacks.length} attacks`);
      return { recentAttacks, users, userFactionID: Number(props.userFactionID) || null };
    }
    noteLocal("React data found, but no recent attacks in it");
    return null;
  }
  function startCapture(onFeed2) {
    if (started2) return;
    started2 = true;
    let pageTapRan = false;
    document.addEventListener(EVENT, (event) => {
      let detail;
      try {
        detail = JSON.parse(event.detail);
      } catch (e2) {
        return;
      }
      if (detail.ready) {
        pageTapRan = true;
        LogInfo("[retals] page script running");
        return;
      }
      if (!detail.feed) {
        LogInfo("[retals] chain feed answer without attacks", detail);
        return;
      }
      onFeed2(detail.feed, detail.source, detail.keys);
    });
    try {
      runInPage(`(${pageTap.toString()})(${JSON.stringify(EVENT)}, ${JSON.stringify(FLAG)}, true);`);
    } catch (e2) {
      LogInfo("[retals] could not add the page script", e2);
    }
    setTimeout(() => {
      if (!pageTapRan) LogInfo("[retals] page script did not run (the page may block added scripts); reading from the script only");
    }, 3e3);
    let lastSeen = "";
    let lastList = null;
    setInterval(() => {
      if (document.hidden || !viewed()) return;
      const list = document.querySelector(".chain-attacks-list.recent-attacks");
      if (list !== lastList) {
        lastList = list;
        lastSeen = "";
      }
      const feed = readHere();
      if (!feed) return;
      const seen = feed.recentAttacks.map((attack2) => [attack2.publicID, attack2.respect, attack2.result, attack2.retal].join(":")).join(",");
      if (seen === lastSeen) return;
      lastSeen = seen;
      onFeed2(feed, "react-here");
    }, 2e3);
  }
  var WINDOW_SECONDS = 300;
  function feedFactionId(feed) {
    const stated = Number(feed && feed.userFactionID);
    if (stated > 0) return stated;
    const attacks = feed && feed.recentAttacks || [];
    const users = feed && feed.users || {};
    for (const attack2 of attacks) {
      const ours2 = users[attack2.firstUserID];
      if (ours2 && Number(ours2.factionID) > 0) return Number(ours2.factionID);
    }
    return null;
  }
  function idOrNull(value) {
    const id = Number(value);
    return id > 0 ? id : null;
  }
  function textOrNull(value) {
    return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
  }
  function normalizeAttack(attack2, users = {}) {
    const attackerId = idOrNull(attack2.attackerID);
    const attacker = attackerId && users[attackerId] || {};
    const defender = users[attack2.defenderID] || {};
    return { id: String(attack2.publicID), attacker_id: attackerId, attacker_name: textOrNull(attacker.playername), attacker_faction_id: idOrNull(attacker.factionID), attacker_faction_tag: textOrNull(attacker.factiontag), defender_id: Number(attack2.defenderID), defender_name: textOrNull(defender.playername), defender_faction_id: idOrNull(defender.factionID), finished_at: Math.floor(Number(attack2.finishTimestamp) / 1e3), respect: Number(attack2.respect) || 0, result: textOrNull(attack2.result), stealth: Number(attack2.stealthAttack) !== 0 || attackerId === null, retal: Number(attack2.retal) > 0 };
  }
  function matters(attack2, factionId) {
    const incoming = attack2.defender_faction_id === factionId && attack2.attacker_faction_id !== factionId && !attack2.stealth && attack2.respect < 0;
    const retalDone = attack2.attacker_faction_id === factionId && attack2.retal;
    return incoming || retalDone;
  }
  function attacksToReport(feed, factionId, sent2, nowSeconds) {
    const users = feed && feed.users || {};
    return (feed && feed.recentAttacks || []).filter((attack2) => attack2 && attack2.publicID && !sent2.has(String(attack2.publicID))).map((attack2) => normalizeAttack(attack2, users)).filter((attack2) => attack2.finished_at > nowSeconds - WINDOW_SECONDS).filter((attack2) => matters(attack2, factionId));
  }
  function formatLeft(seconds) {
    const left = Math.max(0, Math.floor(seconds));
    return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  }
  function retalState(retal, nowSeconds) {
    if (retal.done_at) return "done";
    if (!retal.claimed_by || !(retal.claimed_until > nowSeconds)) return "free";
    return retal.claimed_by_me ? "mine" : "taken";
  }
  var DONE_LINGER_SECONDS = 120;
  function visibleRetals(retals, nowSeconds) {
    return (retals || []).filter((retal) => retal.done_at ? retal.done_at + DONE_LINGER_SECONDS > nowSeconds : retal.expires_at > nowSeconds);
  }
  function noticeKey(retal) {
    return `${retal.enemy_id}:${retal.first_hit_at}`;
  }
  function retalsToAnnounce(retals, announced, nowSeconds, minSeconds) {
    return visibleRetals(retals, nowSeconds).filter((retal) => {
      const state10 = retalState(retal, nowSeconds);
      return (state10 === "free" || state10 === "mine") && retal.expires_at - nowSeconds >= minSeconds && !announced.has(noticeKey(retal));
    });
  }
  var SENT_KEY = "nfhRetalsSent";
  var SENT_KEEP_SECONDS = WINDOW_SECONDS * 2;
  var sent = null;
  function load6() {
    if (sent) return sent;
    sent = /* @__PURE__ */ new Map();
    try {
      const stored = JSON.parse(__editionStorage.getItem(SENT_KEY) || "{}");
      for (const [id, at] of Object.entries(stored)) sent.set(id, Number(at));
    } catch (e2) {
    }
    return sent;
  }
  function save() {
    const oldest = Math.floor(Date.now() / 1e3) - SENT_KEEP_SECONDS;
    for (const [id, at] of sent) if (at < oldest) sent.delete(id);
    try {
      __editionStorage.setItem(SENT_KEY, JSON.stringify(Object.fromEntries(sent)));
    } catch (e2) {
    }
  }
  function sentIds() {
    return new Set(load6().keys());
  }
  function markSent2(attacks) {
    const list = load6();
    for (const attack2 of attacks) {
      const id = String(attack2.id ?? attack2.publicID);
      const at = attack2.finished_at ?? Math.floor(Number(attack2.finishTimestamp) / 1e3);
      list.set(id, at);
    }
    save();
  }
  function report(factionId, attacks) {
    return api("/retals/report", { method: "POST", data: { faction_id: factionId, attacks } });
  }
  function fetchRetals({ pageFeed = false } = {}) {
    return api(pageFeed ? "/retals?page_feed=1" : "/retals");
  }
  function claimRetal(enemyId) {
    return api(`/retals/${enemyId}/claim`, { method: "POST" });
  }
  function unclaimRetal(enemyId) {
    return api(`/retals/${enemyId}/unclaim`, { method: "POST" });
  }
  var STORAGE_KEY3 = "nfhRetals";
  var DEFAULTS4 = { show: true, notify: true, sound: false, volume: 0.5, desktop: false, minSeconds: 30, position: "bottom-left" };
  var POSITIONS = { "bottom-left": "Bottom left", "bottom-center": "Bottom middle", "bottom-right": "Bottom right", "middle-left": "Middle left", "middle-right": "Middle right", "top-left": "Top left", "top-center": "Top middle", "top-right": "Top right" };
  var MAX_MIN_SECONDS = 240;
  function clamp2(value, min, max, fallback) {
    const number2 = Number(value);
    if (!Number.isFinite(number2)) return fallback;
    return Math.min(max, Math.max(min, number2));
  }
  function sanitize3(raw) {
    const source = raw && typeof raw === "object" ? raw : {};
    return { show: source.show !== false, notify: source.notify !== false, sound: source.sound === true, volume: clamp2(source.volume, 0.05, 1, DEFAULTS4.volume), desktop: source.desktop === true, minSeconds: Math.round(clamp2(source.minSeconds, 0, MAX_MIN_SECONDS, DEFAULTS4.minSeconds)), position: Object.hasOwn(POSITIONS, source.position) ? source.position : DEFAULTS4.position };
  }
  var prefs3 = null;
  function getPrefs3() {
    if (prefs3) return prefs3;
    let stored = null;
    try {
      stored = JSON.parse(getItem(STORAGE_KEY3) || "null");
    } catch (e2) {
    }
    prefs3 = sanitize3(stored);
    return prefs3;
  }
  function setPrefs3(patch) {
    prefs3 = sanitize3({ ...getPrefs3(), ...patch });
    setItem(STORAGE_KEY3, JSON.stringify(prefs3));
    return prefs3;
  }
  var TOAST_ID = "nfh-retal-toast";
  var TOAST_MS = 12 * 1e3;
  var ANNOUNCED_KEY = "nfhRetalsAnnounced";
  var KEEP_SECONDS = 15 * 60;
  var toastTimer = null;
  var audioContext2 = null;
  function toastBar(title) {
    return `<div class="nfh-cw-bar"><span class="nfh-cw-toggle">${escapeHtml(title)}</span><span class="nfh-cw-status"></span><button type="button" class="nfh-cw-btn" data-toast="close" aria-label="Dismiss">✕</button></div>`;
  }
  function loadAnnounced() {
    try {
      return JSON.parse(__editionStorage.getItem(ANNOUNCED_KEY) || "{}") || {};
    } catch (e2) {
      return {};
    }
  }
  function saveAnnounced(list, nowSeconds) {
    for (const [key, at] of Object.entries(list)) if (at < nowSeconds - KEEP_SECONDS) delete list[key];
    try {
      __editionStorage.setItem(ANNOUNCED_KEY, JSON.stringify(list));
    } catch (e2) {
    }
  }
  function desktopSupported() {
    return BRAND.alertsUnfocused && !isPda && typeof window.Notification === "function";
  }
  function desktopPermission() {
    return desktopSupported() ? window.Notification.permission : "unsupported";
  }
  async function askDesktopPermission() {
    if (!desktopSupported()) return "unsupported";
    if (window.Notification.permission !== "default") return window.Notification.permission;
    try {
      return await window.Notification.requestPermission();
    } catch (e2) {
      return "denied";
    }
  }
  function chime(volume) {
    try {
      if (!audioContext2) audioContext2 = new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext2.state === "suspended") audioContext2.resume();
      const start3 = audioContext2.currentTime;
      [660, 880].forEach((hz, index) => {
        const oscillator = audioContext2.createOscillator();
        const gain = audioContext2.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = hz;
        const at = start3 + index * 0.16;
        gain.gain.setValueAtTime(volume, at);
        gain.gain.exponentialRampToValueAtTime(1e-3, at + 0.15);
        oscillator.connect(gain);
        gain.connect(audioContext2.destination);
        oscillator.start(at);
        oscillator.stop(at + 0.16);
      });
    } catch (e2) {
    }
  }
  function describe(retal, nowSeconds) {
    const victim = retal.victims && retal.victims[0] ? ` hit ${retal.victims[0].name || "one of us"}` : "";
    return `${victim} · ${formatLeft(retal.expires_at - nowSeconds)} left`;
  }
  function hideToast() {
    const toast = document.getElementById(TOAST_ID);
    if (toast) toast.remove();
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = null;
  }
  function showToast(retals, nowSeconds, onAttack) {
    hideToast();
    const toast = document.createElement("div");
    toast.id = TOAST_ID;
    toast.className = `nfh-cw nfh-rt-toast nfh-rt-toast--${getPrefs3().position}`;
    toast.setAttribute("role", "status");
    if (retals.length === 1) {
      const retal = retals[0];
      const tag = retal.enemy_faction_tag ? ` <span class="nfh-rt-tag">${escapeHtml(retal.enemy_faction_tag)}</span>` : "";
      toast.innerHTML = `${toastBar("Retal")}<div class="nfh-rt-toast-body">
      <div class="nfh-msg nfh-msg--danger"><span class="nfh-msg__mark" aria-hidden="true">!</span><span class="nfh-msg__text nfh-rt-toast-text"><b>${escapeHtml(retal.enemy_name || `#${retal.enemy_id}`)}</b>${tag}<span>${escapeHtml(describe(retal, nowSeconds))}</span></span></div>
      <span class="nfh-rt-actions"><button type="button" class="nfh-cw-btn nfh-cw-btn--primary" data-toast="attack">Attack</button></span></div>`;
    } else {
      const names = retals.map((retal) => escapeHtml(retal.enemy_name || `#${retal.enemy_id}`)).join(", ");
      toast.innerHTML = `${toastBar(`${retals.length} new retals`)}<div class="nfh-rt-toast-body">
      <div class="nfh-msg nfh-msg--danger"><span class="nfh-msg__mark" aria-hidden="true">!</span><span class="nfh-msg__text nfh-rt-toast-text">${names}</span></div></div>`;
    }
    toast.addEventListener("click", (event) => {
      const button3 = event.target.closest("[data-toast]");
      if (!button3) return;
      if (button3.dataset.toast === "attack") onAttack(retals[0].enemy_id);
      hideToast();
    });
    document.body.appendChild(toast);
    toastTimer = setTimeout(hideToast, TOAST_MS);
  }
  function showDesktop(retals, nowSeconds) {
    if (desktopPermission() !== "granted") return;
    try {
      const first = retals[0];
      const title = retals.length === 1 ? `Retal: ${first.enemy_name || `#${first.enemy_id}`}` : `${retals.length} new retals`;
      const body = retals.length === 1 ? describe(first, nowSeconds).replace(/^ /, "") : retals.map((retal) => retal.enemy_name || `#${retal.enemy_id}`).join(", ");
      const notice = new window.Notification(title, { body, tag: `nfh-retal-${noticeKey(first)}` });
      notice.onclick = () => {
        window.focus();
        notice.close();
      };
    } catch (e2) {
    }
  }
  function announce(retals, nowSeconds, onAttack) {
    const prefs4 = getPrefs3();
    const announced = loadAnnounced();
    const fresh2 = retalsToAnnounce(retals, new Set(Object.keys(announced)), nowSeconds, prefs4.minSeconds);
    if (!fresh2.length) return;
    for (const retal of fresh2) announced[noticeKey(retal)] = nowSeconds;
    saveAnnounced(announced, nowSeconds);
    if (!prefs4.notify) return;
    showToast(fresh2, nowSeconds, onAttack);
    if (prefs4.sound) chime(prefs4.volume);
    if (prefs4.desktop) showDesktop(fresh2, nowSeconds);
  }
  function previewPosition() {
    hideToast();
    const toast = document.createElement("div");
    toast.id = TOAST_ID;
    toast.className = `nfh-cw nfh-rt-toast nfh-rt-toast--${getPrefs3().position}`;
    toast.setAttribute("role", "status");
    toast.innerHTML = `${toastBar("Retal notices")}<div class="nfh-rt-toast-body"><div class="nfh-msg nfh-msg--info"><span class="nfh-msg__mark" aria-hidden="true">i</span><span class="nfh-msg__text nfh-rt-toast-text">Notices show here</span></div></div>`;
    toast.addEventListener("click", (event) => {
      if (event.target.closest("[data-toast]")) hideToast();
    });
    document.body.appendChild(toast);
    toastTimer = setTimeout(hideToast, 3e3);
  }
  var BSP_TAG = ".iconStats, .iconStatsAttack";
  var FFS_GAUGE = "ffscouter-gauge";
  var FFS_MARKER = ".ffscouter-marker-wrapper";
  var copied = /* @__PURE__ */ new Map();
  function tornNameBox(enemyId) {
    const links = document.querySelectorAll(`.chain-attacks-list a[href*="XID=${enemyId}"]`);
    for (const link of links) {
      if (new URL(link.href, location.href).searchParams.get("XID") !== String(enemyId)) continue;
      const box2 = link.closest('[class*="userInfoBox"]');
      if (box2 && !box2.closest("#nfh-retals")) return box2;
    }
    return null;
  }
  function captureTags(retals) {
    for (const retal of retals) {
      const id = retal.enemy_id;
      const box2 = tornNameBox(id);
      if (!box2) continue;
      const had = copied.get(id) || { bsp: null, ffs: null };
      const bsp = box2.querySelector(BSP_TAG);
      const ffs = box2.classList.contains(FFS_GAUGE) ? { percent: box2.style.getPropertyValue("--band-percent"), side: box2.dataset.ffscouterBandSide || "", mode: box2.dataset.ffscouterAttachMode || "", marker: box2.querySelector(FFS_MARKER) } : null;
      copied.set(id, { bsp: bsp ? bsp.cloneNode(true) : had.bsp, ffs: ffs ? { ...ffs, marker: ffs.marker ? ffs.marker.cloneNode(true) : null } : had.ffs });
    }
  }
  function bspCached(enemyId) {
    try {
      const stored = JSON.parse(window.localStorage.getItem(`tdup.battleStatsPredictor.cache.prediction.${enemyId}`) || "null");
      const total = Number(stored && stored.TBS);
      return total > 0 ? total : null;
    } catch (e2) {
      return null;
    }
  }
  function applyTags(root4) {
    for (const wrapper of root4.querySelectorAll("[data-nfh-tag]")) {
      const id = Number(wrapper.dataset.nfhTag);
      const tags = copied.get(id);
      if (tags && tags.bsp) {
        wrapper.prepend(tags.bsp.cloneNode(true));
      } else {
        const total = bspCached(id);
        if (total) {
          const tag = document.createElement("span");
          tag.className = "nfh-rt-bsp";
          tag.title = "Battle Stats Predictor estimate";
          tag.textContent = formatStats(total);
          wrapper.prepend(tag);
        }
      }
      if (tags && tags.ffs) {
        wrapper.classList.add(FFS_GAUGE);
        if (tags.ffs.percent) wrapper.style.setProperty("--band-percent", tags.ffs.percent);
        if (tags.ffs.side) wrapper.dataset.ffscouterBandSide = tags.ffs.side;
        if (tags.ffs.mode) wrapper.dataset.ffscouterAttachMode = tags.ffs.mode;
        if (tags.ffs.marker) wrapper.append(tags.ffs.marker.cloneNode(true));
      }
    }
  }
  function forgetTags(retals) {
    const keep = new Set(retals.map((retal) => retal.enemy_id));
    for (const id of copied.keys()) if (!keep.has(id)) copied.delete(id);
  }
  function profileUrl(playerId) {
    return `/profiles.php?XID=${encodeURIComponent(playerId)}`;
  }
  function attackUrl(playerId) {
    return `/page.php?sid=attack&user2ID=${encodeURIComponent(playerId)}`;
  }
  function enemyName(retal) {
    const name = escapeHtml(retal.enemy_name || `#${retal.enemy_id}`);
    const tag = retal.enemy_faction_tag ? ` <span class="nfh-rt-tag">${escapeHtml(retal.enemy_faction_tag)}</span>` : "";
    return `<span class="nfh-rt-who" data-nfh-tag="${escapeHtml(retal.enemy_id)}"><a class="nfh-rt-name" href="${profileUrl(retal.enemy_id)}">${name}</a></span>${tag}`;
  }
  function victims(retal) {
    const list = retal.victims || [];
    if (!list.length) return "";
    const first = escapeHtml(list[0].name || `#${list[0].id}`);
    const more = list.length > 1 ? ` +${list.length - 1}` : "";
    return `<span class="nfh-rt-muted">hit ${first}${more}</span>`;
  }
  function buttons(retal, state10, ui) {
    const busy2 = ui.busy === retal.enemy_id ? " disabled" : "";
    const id = escapeHtml(retal.enemy_id);
    const claim = state10 === "mine" ? `<button type="button" class="nfh-cw-btn" data-action="unclaim" data-enemy="${id}"${busy2}>Unclaim</button>` : state10 === "free" ? `<button type="button" class="nfh-cw-btn" data-action="claim" data-enemy="${id}"${busy2}>Claim</button>` : "";
    const attack2 = `<a class="nfh-cw-btn nfh-cw-btn--primary nfh-rt-attack" href="${attackUrl(retal.enemy_id)}" data-action="attack" data-enemy="${id}">Attack</a>`;
    return `<span class="nfh-rt-actions">${claim}${attack2}</span>`;
  }
  function row(retal, now, ui) {
    const state10 = retalState(retal, now);
    const id = escapeHtml(retal.enemy_id);
    if (state10 === "done") {
      const by = retal.done_by && retal.done_by.name ? ` by ${escapeHtml(retal.done_by.name)}` : "";
      return `<li class="nfh-rt-row is-done" data-enemy="${id}"><span class="nfh-rt-main">${enemyName(retal)} <span class="nfh-rt-muted">retal done${by}</span></span></li>`;
    }
    const left = retal.expires_at - now;
    const hold = state10 === "mine" ? `<span class="nfh-rt-held is-mine">Claimed by you</span>` : state10 === "taken" ? `<span class="nfh-rt-held">Claimed by ${escapeHtml(retal.claimed_by.name || "someone")}</span>` : "";
    const warning = ui.warn && ui.warn.enemyId === retal.enemy_id ? `<div class="nfh-rt-warn" role="alert">${escapeHtml(ui.warn.name || "Someone")} has claimed this retal.
          <a class="nfh-cw-btn" href="${attackUrl(retal.enemy_id)}" data-action="attack-anyway" data-enemy="${id}">Attack anyway</a>
          <button type="button" class="nfh-cw-btn" data-action="dismiss" data-enemy="${id}">Cancel</button></div>` : "";
    return `<li class="nfh-rt-row is-${state10}${left <= 60 ? " is-ending" : ""}" data-enemy="${id}">
    <span class="nfh-rt-main">${enemyName(retal)} ${victims(retal)}</span>
    <span class="nfh-rt-left" title="Time left to retaliate">${formatLeft(left)}</span>
    ${hold}
    ${buttons(retal, state10, ui)}
    ${warning}
  </li>`;
  }
  function renderHead(retals, now, prefs4, ui = {}) {
    const open = prefs4.show ? visibleRetals(retals, now).filter((retal) => !retal.done_at).length : 0;
    const summary2 = !prefs4.show ? "off" : open ? `${open} open` : "none open";
    return `<div class="nfh-rt-head">
    <span><span class="nfh-rt-title">Retals</span> <span class="nfh-rt-muted">${summary2}</span></span>
    <button type="button" class="nfh-cw-chip${ui.settingsOpen ? " is-armed" : ""}" data-action="settings" aria-expanded="${ui.settingsOpen ? "true" : "false"}">Settings</button>
  </div>`;
  }
  function renderList(retals, now, ui = {}) {
    const shown3 = visibleRetals(retals, now);
    const error = ui.error ? `<div class="nfh-rt-error">${escapeHtml(ui.error)}</div>` : "";
    if (!shown3.length) return error;
    return `<ul class="nfh-rt-list">${shown3.map((retal) => row(retal, now, ui)).join("")}</ul>${error}`;
  }
  var MIN_CHOICES = [0, 15, 30, 60, 90, 120, MAX_MIN_SECONDS];
  function check(pref, on, label, title = "", disabled = false) {
    return `<label${title ? ` title="${escapeHtml(title)}"` : ""}><input type="checkbox" data-pref="${pref}"${on ? " checked" : ""}${disabled ? " disabled" : ""}> <span>${label}</span></label>`;
  }
  function renderSettings2(prefs4, desktop) {
    const off = !prefs4.show;
    const quiet = off || !prefs4.notify;
    const minutes = MIN_CHOICES.map((seconds) => `<option value="${seconds}"${seconds === prefs4.minSeconds ? " selected" : ""}>${seconds ? formatLeft(seconds) : "any"}</option>`).join("");
    const desktopRow = desktop === "unsupported" ? "" : `<div class="nfh-cw-settings-row">${check("desktop", prefs4.desktop && desktop === "granted", "Desktop notification", "Also show a notification outside the page", quiet || desktop === "denied")}${desktop === "denied" ? ` <span class="nfh-rt-muted">Blocked by the browser for torn.com</span>` : ""}</div>`;
    return `<div class="nfh-cw-settings nfh-rt-settings">
    <div class="nfh-cw-settings-row">${check("show", prefs4.show, "Show retals", `List who can be hit back here, and pass on what your page sees to ${BRAND.site}`)}</div>
    <div class="nfh-cw-settings-row">${check("notify", prefs4.notify, "Notify me of new retals", "A short notice on the page, once per retal", off)}
      <label>with at least <select data-pref="minSeconds"${quiet ? " disabled" : ""}>${minutes}</select> left</label></div>
    <div class="nfh-cw-settings-row">${check("sound", prefs4.sound, "Sound", "One short chime with the notice", quiet)}
      <input type="range" min="0.05" max="1" step="0.05" value="${prefs4.volume}" data-pref="volume" aria-label="Volume"${quiet || !prefs4.sound ? " disabled" : ""}>
      <button type="button" class="nfh-cw-btn" data-action="test-sound"${quiet || !prefs4.sound ? " disabled" : ""}>Test</button></div>
    ${desktopRow}
    <div class="nfh-cw-settings-row"><label>Notice position <select data-pref="position"${quiet ? " disabled" : ""}>${Object.entries(POSITIONS).map(([key, label]) => `<option value="${key}"${key === prefs4.position ? " selected" : ""}>${label}</option>`).join("")}</select></label></div>
  </div>`;
  }
  var ROOT_ID3 = "nfh-retals";
  var ANCHOR_SELECTOR4 = ".chain-attacks-list.recent-attacks";
  var POLL_OPEN_MS = 5 * 1e3;
  var POLL_CLOSED_MS = 10 * 1e3;
  var POLL_UNFOCUSED_MS = 15 * 1e3;
  var ERROR_MS = 6e3;
  var state8 = { retals: [], offset: 0, lastAnswerAt: 0, polling: false, refused: false, ui: { busy: null, warn: null, error: null, settingsOpen: false }, errorUntil: 0 };
  var sourcesSeen = /* @__PURE__ */ new Set();
  var sending = false;
  var queued = false;
  var latestFeed = null;
  var root3 = null;
  var regions3 = null;
  var rendered2 = {};
  var ticker3 = null;
  var serverNow = () => Math.floor(Date.now() / 1e3) + state8.offset;
  function take(answer) {
    if (!answer || !Array.isArray(answer.retals)) return;
    state8.retals = answer.retals;
    if (answer.server_now) state8.offset = answer.server_now - Math.floor(Date.now() / 1e3);
    state8.lastAnswerAt = Date.now();
    forgetTags(state8.retals);
    if (getPrefs3().show && pageInUse()) announce(state8.retals, serverNow(), attack);
    render9();
  }
  function isRefusal(error) {
    return error instanceof ApiError && (error.status === 403 || error.status === 423 || error.status === 404 && !(error.body && error.body.retals));
  }
  function showError(text) {
    state8.ui.error = text;
    state8.errorUntil = Date.now() + ERROR_MS;
    render9();
  }
  function unmount() {
    if (root3) root3.remove();
    root3 = null;
    regions3 = null;
    rendered2 = {};
  }
  function stop3() {
    state8.refused = true;
    if (ticker3) clearInterval(ticker3);
    ticker3 = null;
    unmount();
  }
  function onFeed(feed, source, keys) {
    if (!isOwnFactionMainTab() || state8.refused) return;
    if (!sourcesSeen.has(source)) {
      sourcesSeen.add(source);
      LogInfo(`[retals] first chain feed from ${source}`, { answer_keys: keys, sample: feed.recentAttacks[0] });
    }
    const stealthed = feed.recentAttacks.find((attack2) => Number(attack2.stealthAttack) !== 0);
    if (stealthed && !sourcesSeen.has("stealth")) {
      sourcesSeen.add("stealth");
      LogInfo("[retals] a stealthed attack as Torn gives it", stealthed, feed.users[stealthed.attackerID] || null);
    }
    start();
    if (!getPrefs3().show) return;
    latestFeed = feed;
    flush();
  }
  async function flush() {
    if (sending) {
      queued = true;
      return;
    }
    const feed = latestFeed;
    if (!feed || !getApiToken()) return;
    const factionId = feedFactionId(feed);
    if (!factionId) {
      LogInfo("[retals] could not tell the faction from the feed", feed);
      return;
    }
    const attacks = attacksToReport(feed, factionId, sentIds(), Math.floor(Date.now() / 1e3));
    if (!attacks.length) return;
    LogInfo(`[retals] reporting for faction ${factionId}`, attacks);
    sending = true;
    try {
      take(await report(factionId, attacks));
      markSent2(attacks);
    } catch (error) {
      if (isRefusal(error)) stop3();
      LogInfo("[retals] report failed", error.status ?? error.kind, error.body ?? error.message);
    } finally {
      sending = false;
      if (queued) {
        queued = false;
        flush();
      }
    }
  }
  function setRegion2(name, html) {
    if (rendered2[name] === html) return false;
    rendered2[name] = html;
    regions3[name].innerHTML = html;
    regions3[name].hidden = html === "";
    return true;
  }
  function render9() {
    if (!root3) return;
    if (state8.ui.error && Date.now() > state8.errorUntil) state8.ui.error = null;
    const prefs4 = getPrefs3();
    const now = serverNow();
    setRegion2("head", renderHead(state8.retals, now, prefs4, state8.ui));
    setRegion2("settings", state8.ui.settingsOpen ? renderSettings2(prefs4, desktopPermission()) : "");
    if (setRegion2("list", prefs4.show ? renderList(state8.retals, now, state8.ui) : "")) applyTags(regions3.list);
  }
  function mount4() {
    const anchor = document.querySelector(ANCHOR_SELECTOR4);
    if (!anchor) {
      unmount();
      return false;
    }
    if (!root3 || !root3.isConnected || root3.previousElementSibling !== anchor) {
      unmount();
      root3 = document.createElement("div");
      root3.id = ROOT_ID3;
      root3.className = "nfh-cw nfh-rt";
      regions3 = {};
      for (const name of ["head", "settings", "list"]) {
        regions3[name] = document.createElement("div");
        regions3[name].dataset.region = name;
        root3.appendChild(regions3[name]);
      }
      root3.addEventListener("click", onClick7);
      root3.addEventListener("change", onChange5);
      root3.addEventListener("input", onChange5);
      anchor.insertAdjacentElement("afterend", root3);
    }
    render9();
    return true;
  }
  function start() {
    if (state8.refused || !getApiToken() || !isOwnFactionMainTab()) return;
    mount4();
    if (!ticker3) ticker3 = setInterval(tick3, 1e3);
  }
  function tick3() {
    if (state8.refused || !isOwnFactionMainTab()) {
      clearInterval(ticker3);
      ticker3 = null;
      unmount();
      return;
    }
    const prefs4 = getPrefs3();
    if (viewed()) {
      const open = mount4();
      if (open) captureTags(state8.retals);
      const every = open ? POLL_OPEN_MS : POLL_CLOSED_MS;
      if (prefs4.show && !state8.polling && Date.now() - state8.lastAnswerAt >= every) poll3(open);
      return;
    }
    if (!document.hidden) {
      const open = mount4();
      if (open) captureTags(state8.retals);
    }
    const wantUnfocusedAlerts = BRAND.alertsUnfocused && prefs4.show && (prefs4.sound || prefs4.desktop);
    if (wantUnfocusedAlerts && !state8.polling && Date.now() - state8.lastAnswerAt >= POLL_UNFOCUSED_MS) poll3(false);
  }
  async function poll3(pageFeed = false) {
    state8.polling = true;
    try {
      take(await fetchRetals({ pageFeed }));
    } catch (error) {
      if (isRefusal(error)) stop3();
      state8.lastAnswerAt = Date.now();
    } finally {
      state8.polling = false;
    }
  }
  function find(enemyId) {
    return state8.retals.find((retal) => retal.enemy_id === enemyId);
  }
  async function changeClaim(enemyId, change) {
    state8.ui.busy = enemyId;
    render9();
    try {
      take(await change(enemyId));
      return { ok: true };
    } catch (error) {
      if (error instanceof ApiError && error.body && error.body.retals) take(error.body);
      if (error instanceof ApiError && error.status === 409) return { ok: false, takenBy: error.body.claimed_by };
      if (error instanceof ApiError && error.status === 404) return { ok: false, gone: true };
      if (isRefusal(error)) stop3();
      return { ok: false, failed: true };
    } finally {
      state8.ui.busy = null;
      render9();
    }
  }
  function openAttack(enemyId, tab = null) {
    const url2 = attackUrl(enemyId);
    if (isPda) {
      window.location.href = url2;
      return;
    }
    if (tab) tab.location.href = url2;
    else if (!window.open(url2, "_blank")) window.location.href = url2;
  }
  function openBlankTab() {
    if (isPda) return null;
    try {
      return window.open("", "_blank");
    } catch (e2) {
      return null;
    }
  }
  async function attack(enemyId) {
    const retal = find(enemyId);
    const now = serverNow();
    const current2 = retal ? retalState(retal, now) : "free";
    if (current2 === "taken") {
      state8.ui.warn = { enemyId, name: retal.claimed_by.name };
      render9();
      return;
    }
    if (current2 === "mine" || current2 === "done") {
      openAttack(enemyId);
      if (current2 === "mine") changeClaim(enemyId, claimRetal);
      return;
    }
    const tab = openBlankTab();
    const result = await changeClaim(enemyId, claimRetal);
    if (result.takenBy) {
      if (tab) tab.close();
      state8.ui.warn = { enemyId, name: result.takenBy.name };
      render9();
      return;
    }
    if (result.failed) showError(`Could not claim it on ${BRAND.site}; attacking anyway.`);
    openAttack(enemyId, tab);
  }
  function onClick7(event) {
    const target = event.target.closest("[data-action]");
    if (!target || !root3.contains(target)) return;
    const enemyId = Number(target.dataset.enemy);
    const action = target.dataset.action;
    if (target.tagName === "A" && (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey)) return;
    event.preventDefault();
    if (action === "claim") {
      changeClaim(enemyId, claimRetal).then((result) => {
        if (result.takenBy) {
          state8.ui.warn = { enemyId, name: result.takenBy.name };
          render9();
        } else if (result.failed) showError(`Could not reach ${BRAND.site} to claim it.`);
      });
    } else if (action === "unclaim") {
      changeClaim(enemyId, unclaimRetal).then((result) => {
        if (result.failed) showError(`Could not reach ${BRAND.site} to unclaim it.`);
      });
    } else if (action === "attack") {
      attack(enemyId);
    } else if (action === "attack-anyway") {
      state8.ui.warn = null;
      render9();
      openAttack(enemyId);
    } else if (action === "dismiss") {
      state8.ui.warn = null;
      render9();
    } else if (action === "settings") {
      state8.ui.settingsOpen = !state8.ui.settingsOpen;
      render9();
    } else if (action === "test-sound") {
      chime(getPrefs3().volume);
    }
  }
  async function onChange5(event) {
    const input = event.target.closest("[data-pref]");
    if (!input || !root3 || !root3.contains(input)) return;
    const pref = input.dataset.pref;
    if (event.type === "input" && pref !== "volume") return;
    if (input.type === "checkbox") {
      if (pref === "desktop" && input.checked) {
        const answer = await askDesktopPermission();
        setPrefs3({ desktop: answer === "granted" });
      } else {
        setPrefs3({ [pref]: input.checked });
      }
    } else if (pref === "position") {
      setPrefs3({ position: input.value });
      previewPosition();
    } else {
      setPrefs3({ [pref]: Number(input.value) });
    }
    if (pref === "show" && input.checked) state8.lastAnswerAt = 0;
    if (pref !== "volume") render9();
  }
  var retals_default = { name: "retals", pages: [PageType.Faction], init() {
    if (!isOwnFactionMainTab() || state8.refused) return;
    startCapture(onFeed);
    start();
  } };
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
    const host2 = settingsHost();
    if (host2 && !host2.hidden) host2.innerHTML = settingsHtml2();
  }
  onUserRoleRefreshed(redrawIfOpen);
  onPermissionsRefreshed(redrawIfOpen);
  function toggleSettings() {
    const host2 = settingsHost();
    if (!host2) return;
    if (!host2.hidden) {
      host2.hidden = true;
      host2.replaceChildren();
      return;
    }
    host2.innerHTML = settingsHtml2();
    host2.hidden = false;
    host2.querySelector("select, input")?.focus();
  }
  function options(list, chosen) {
    return list.map(([value, label]) => `<option value="${value}"${value === chosen ? " selected" : ""}>${escapeHtml(label)}</option>`).join("");
  }
  function check2({ key, label, hint, checked, locked, className = "" }) {
    return `<label class="nfh-pp-check ${className}"${locked ? ` title="${escapeHtml(hint)}"` : ""}>
    <input type="checkbox" data-pps="${key}"${checked ? " checked" : ""}${locked ? " disabled" : ""}>
    <span><span class="nfh-pp-check__label">${escapeHtml(label)}</span>${hint ? `<span class="nfh-pp-hint${locked ? " nfh-setting-note" : ""}">${escapeHtml(hint)}</span>` : ""}</span>
  </label>`;
  }
  function settingsHtml2() {
    const permissions = cachedPermissions() || [];
    const sections2 = panelSections(check2);
    if (permissions.includes(FINE_PERMISSION) && allowed("oc.fines")) {
      sections2.push(check2({ key: "section:ocFines", label: "OC fines", hint: "On your own faction's members", checked: SettingsManager.isSectionOn("ocFines") }));
    }
    return `<div class="nfh-block nfh-pp-settings-block" role="group" aria-label="Panel settings">
    <div class="nfh-block__head">Panel settings</div>
    <div class="nfh-pp-group">Panel</div>
    <label class="nfh-pp-setting"><span>Where it goes</span><select class="nfh-input" data-pps="placement">${options(PLACEMENTS, SettingsManager.getPanelPlacement())}</select></label>
    <label class="nfh-pp-setting"><span><span class="nfh-pp-check__label">Open the panel as</span><span class="nfh-pp-hint">${escapeHtml(viewHint)}</span></span><select class="nfh-input" data-pps="view">${options(VIEWS, SettingsManager.getPanelView())}</select></label>
    ${check2({ key: "remember", label: "Remember which sections I collapse", checked: SettingsManager.isRememberCollapsed() })}
    ${sections2.length ? `<div class="nfh-pp-group">Sections</div>${sections2.join("")}` : ""}
    <div class="nfh-pp-group">Family</div>
    ${check2({ key: "familyMark", label: "Mark family members on their profile", checked: SettingsManager.isFamilyMarked() })}
    ${panelFamilySettings(check2)}
    ${panelExtraSettings(check2)}
    <div class="nfh-block__actions"><button type="button" class="torn-btn" data-pps="done">Done</button></div>
  </div>`;
  }
  function onChange6(event) {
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
    if (event.target.closest(".nfh-pp-settings")) onChange6(event);
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest('.nfh-pp-settings [data-pps="done"]')) return;
    const host2 = settingsHost();
    if (host2) {
      host2.hidden = true;
      host2.replaceChildren();
    }
  });
  var profile_panel_default = { name: "profile-panel", pages: [PageType.Profile], init: updateFamily };
  var DAY_MS = 24 * 60 * 60 * 1e3;
  function agoText(days) {
    const n = Math.max(0, Math.floor(Number(days)));
    if (n === 0) return "today";
    if (n < 31) return `${n}d ago`;
    return `${Math.floor(n / 30)}mo ago`;
  }
  function shortDate(iso2) {
    const date = new Date(iso2);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  }
  function daysSince2(iso2, now) {
    const at = new Date(iso2).getTime();
    if (Number.isNaN(at)) return null;
    return Math.max(0, Math.floor((now - at) / DAY_MS));
  }
  function whenText(iso2, now) {
    const days = daysSince2(iso2, now);
    return days === null ? "" : `${shortDate(iso2)} (${agoText(days)})`;
  }
  function attemptParts(attempt, now) {
    const who2 = attempt.recruiter?.name || (attempt.recruiter?.id ? `Player ${attempt.recruiter.id}` : "Someone");
    return { when: whenText(attempt.at, now), who: who2, faction: attempt.faction?.name || null, score: attempt.composite === null || attempt.composite === void 0 ? null : String(Math.round(Number(attempt.composite))) };
  }
  function noteMeta(note, attempts = []) {
    const author = note.author?.name || "Someone";
    const parts2 = [note.author?.faction ? `${author} (${note.author.faction})` : author];
    if (note.at) parts2.push(shortDate(note.at));
    const attempt = note.attempt_id ? attempts.find((candidate) => candidate.id === note.attempt_id) : null;
    if (attempt) parts2.push(`with the attempt of ${shortDate(attempt.at)}`);
    if (note.edited) parts2.push(`edited by ${note.edited.name || "someone"}, ${shortDate(note.edited.at)}`);
    return parts2.join(" · ");
  }
  var FEATURE = "recruiting";
  var SCORES = "recruiting.scores";
  var SECTIONS = ["attempts", "notes"];
  var box = null;
  onSettingsChanged(() => updateRecruiting());
  onPermissionsRefreshed(() => updateRecruiting());
  function errorText(error) {
    if (error instanceof ApiError) {
      if (error.status === 403) return "You don't have permission to do that.";
      if (error.body?.message) return error.body.message;
    }
    return `Couldn't reach ${BRAND.site}. Try again in a moment.`;
  }
  function errorHtml(text) {
    return text ? `<div class="nfh-msg nfh-msg--danger nfh-rn-error"><span class="nfh-msg__text">${escapeHtml(text)}</span></div>` : "";
  }
  function newBox(playerId) {
    const element = (name) => {
      const body = document.createElement("div");
      body.className = `nfh-rn nfh-rn--${name}`;
      body.addEventListener("click", (event) => onClick8(event));
      return body;
    };
    return { playerId, data: null, loading: false, mode: null, editing: null, confirming: null, busy: false, error: null, errorAt: null, bodies: { attempts: element("attempts"), notes: element("notes") } };
  }
  async function updateRecruiting() {
    if (!IsPage(PageType.Profile)) return;
    const playerId = getPlayerId();
    if (!playerId) return;
    const permissions = await getOwnPermissions();
    if (!allowed(FEATURE) || !permissions.includes(RECRUITING_PERMISSION) || !SettingsManager.isSectionOn("recruiting")) {
      for (const key of SECTIONS) setSection(key, null);
      return;
    }
    if (playerId !== getPlayerId()) return;
    if (!box || box.playerId !== playerId) box = newBox(playerId);
    render10();
    if (!box.data && !box.loading) load7(box);
  }
  async function load7(current2) {
    current2.loading = true;
    try {
      const answer = await api(`/recruiting/players/${current2.playerId}`);
      current2.data = answer.data;
    } catch (error) {
      LogInfo("[recruiting-box] load", error);
      current2.error = errorText(error);
      current2.errorAt = "load";
    } finally {
      current2.loading = false;
    }
    if (current2 === box) render10();
  }
  function render10() {
    if (!box) return;
    renderAttempts();
    renderNotes2();
  }
  function attemptRow(attempt, now) {
    const parts2 = attemptParts(attempt, now);
    const days = daysSince2(attempt.at, now);
    const remove = box.confirming && box.confirming.kind === "attempt" && box.confirming.id === attempt.id ? `<span class="nfh-rn-confirm">Take it back? <button type="button" class="nfh-link-btn" data-rn="remove-attempt" data-id="${attempt.id}">Yes</button> <button type="button" class="nfh-link-btn" data-rn="cancel">No</button></span>` : attempt.can_remove ? `<button type="button" class="nfh-link-btn" data-rn="confirm-attempt" data-id="${attempt.id}">Take back</button>` : "";
    return `<div class="nfh-rn-attempt">
    <span title="${escapeHtml(days === null ? "" : agoText(days))}">${escapeHtml(shortDate(attempt.at))}</span>
    <span>${escapeHtml(parts2.who)}</span>
    <span class="nfh-muted">${escapeHtml(parts2.faction || "")}</span>
    ${allowed(SCORES) ? `<span class="nfh-num">${escapeHtml(parts2.score || "–")}</span>` : ""}
    <span class="nfh-num">${remove}</span>
  </div>`;
  }
  function textForm(kind, placeholder, saveLabel) {
    return `<div class="nfh-block__body nfh-rn-form">
    <label class="nfh-field"><span class="nfh-field__label">${escapeHtml(placeholder)}</span>
      <textarea class="nfh-input" rows="3" data-rn-field="${kind}" maxlength="${box.data?.note_max || 2e3}"></textarea></label>
    <div class="nfh-rn-actions">
      <button type="button" class="torn-btn" data-rn="save-${kind}"${box.busy ? " disabled" : ""}>${box.busy ? "Saving…" : saveLabel}</button>
      <button type="button" class="nfh-link-btn" data-rn="cancel">Cancel</button>
    </div>
  </div>`;
  }
  function renderAttempts() {
    const body = box.bodies.attempts;
    const data = box.data;
    if (!data) {
      body.innerHTML = box.errorAt === "load" ? `<div class="nfh-block__body">${errorHtml(box.error)}</div>` : `<div class="nfh-block__body nfh-muted">Loading…</div>`;
      setSection("attempts", { order: 50, block: { title: "Recruiting attempts", meta: "", body } });
      return;
    }
    if (data.family_member && !data.attempts.length) {
      setSection("attempts", null);
      return;
    }
    const now = Date.now();
    let html = "";
    if (data.attempts.length) {
      const scored = allowed(SCORES);
      html += `<div class="nfh-rn-attempts${scored ? "" : " nfh-rn-attempts--unscored"}">
      <div class="nfh-rn-attempt nfh-rn-attempt--head"><span>Date</span><span>Recruiter</span><span>Faction</span>${scored ? '<span class="nfh-num">Score</span>' : ""}<span></span></div>
      ${data.attempts.map((attempt) => attemptRow(attempt, now)).join("")}
    </div>`;
    }
    if (data.can_mark) {
      html += box.mode === "attempt" ? textForm("attempt", "Note for other recruiters (optional)", "Save attempt") : `<div class="nfh-block__actions"><button type="button" class="torn-btn" data-rn="mark">Mark attempt</button><span class="nfh-muted">Saved with your faction${allowed(SCORES) ? " and today's score" : ""}</span></div>`;
    }
    if (box.errorAt === "attempts") html += `<div class="nfh-block__body">${errorHtml(box.error)}</div>`;
    body.innerHTML = html;
    focusField(body);
    const latest = data.attempts[0];
    const compact = [];
    if (latest) {
      const days = daysSince2(latest.at, now);
      compact.push({ html: `Tried <b>${escapeHtml(days === null ? "" : agoText(days))}</b> by ${escapeHtml(attemptParts(latest, now).who)}` });
    }
    const count = data.attempts.length;
    setSection("attempts", { order: 50, block: { title: "Recruiting attempts", meta: count ? `${count} attempt${count === 1 ? "" : "s"}` : "none yet", body }, compact });
  }
  function noteHtml(note) {
    if (box.editing === note.id) {
      return `<div class="nfh-rn-note nfh-rn-note--editing">
      <label class="nfh-field"><span class="nfh-sr-only">Edit note</span><textarea class="nfh-input" rows="3" data-rn-field="edit" maxlength="${box.data.note_max || 2e3}">${escapeHtml(note.body)}</textarea></label>
      <div class="nfh-rn-actions">
        <button type="button" class="torn-btn" data-rn="save-edit" data-id="${note.id}"${box.busy ? " disabled" : ""}>${box.busy ? "Saving…" : "Save"}</button>
        <button type="button" class="nfh-link-btn" data-rn="cancel">Cancel</button>
      </div>
    </div>`;
    }
    const confirming = box.confirming && box.confirming.kind === "note" && box.confirming.id === note.id;
    const remove = confirming ? ` · <span class="nfh-rn-confirm">Delete for everyone? <button type="button" class="nfh-link-btn" data-rn="delete-note" data-id="${note.id}">Delete</button> <button type="button" class="nfh-link-btn" data-rn="cancel">Keep</button></span>` : note.can_delete ? ` · <button type="button" class="nfh-link-btn" data-rn="confirm-note" data-id="${note.id}">Delete</button>` : "";
    return `<div class="nfh-rn-note">
    <div class="nfh-rn-note-body">${escapeHtml(note.body)}</div>
    <div class="nfh-rn-meta">${escapeHtml(noteMeta(note, box.data.attempts))} · <button type="button" class="nfh-link-btn" data-rn="edit" data-id="${note.id}">Edit</button>${remove}</div>
  </div>`;
  }
  function renderNotes2() {
    const body = box.bodies.notes;
    const data = box.data;
    if (!data) {
      body.innerHTML = `<div class="nfh-block__body nfh-muted">${box.errorAt === "load" ? "" : "Loading…"}</div>`;
      setSection("notes", box.errorAt === "load" ? null : { order: 60, block: { title: "Staff notes", meta: "", body } });
      return;
    }
    let html = data.notes.map(noteHtml).join("");
    html += box.mode === "note" ? textForm("note", "A note for other staff", "Save note") : `<div class="nfh-block__actions"><button type="button" class="torn-btn" data-rn="add-note">Add note</button>${data.family_member ? '<span class="nfh-muted">Family: notes only</span>' : ""}</div>`;
    if (box.errorAt === "notes") html += `<div class="nfh-block__body">${errorHtml(box.error)}</div>`;
    body.innerHTML = html;
    focusField(body);
    const count = data.notes.length;
    const latest = data.notes[0];
    setSection("notes", { order: 60, block: { title: "Staff notes", meta: count ? `${count} note${count === 1 ? "" : "s"}` : "none yet", body }, compact: count ? [{ html: `<b>${count}</b> staff note${count === 1 ? "" : "s"}` }] : [], compactLine: latest ? `<span class="nfh-muted">Latest note:</span> ${escapeHtml(latest.body)} <span class="nfh-muted">· ${escapeHtml(latest.author?.name || "Someone")}</span>` : null });
  }
  function focusField(body) {
    if (!box.focus) return;
    const field = body.querySelector("[data-rn-field]");
    if (field) {
      field.focus();
      box.focus = false;
    }
  }
  async function send2(path, data, where) {
    box.busy = true;
    box.error = null;
    box.errorAt = null;
    render10();
    try {
      const answer = await api(path, { method: "POST", data });
      box.data = answer.data;
      box.mode = null;
      box.editing = null;
      box.confirming = null;
    } catch (error) {
      LogInfo("[recruiting-box]", error);
      box.error = errorText(error);
      box.errorAt = where;
    } finally {
      box.busy = false;
      render10();
    }
  }
  function onClick8(event) {
    const control = event.target.closest("[data-rn]");
    if (!control || !box || box.busy) return;
    event.preventDefault();
    const id = Number(control.dataset.id);
    const text = (field) => control.closest(".nfh-rn")?.querySelector(`[data-rn-field="${field}"]`)?.value ?? "";
    const reset = () => {
      box.error = null;
      box.errorAt = null;
    };
    switch (control.dataset.rn) {
      case "mark":
      case "add-note":
        box.mode = control.dataset.rn === "mark" ? "attempt" : "note";
        box.editing = null;
        box.confirming = null;
        box.focus = true;
        reset();
        render10();
        break;
      case "edit":
        box.editing = id;
        box.mode = null;
        box.confirming = null;
        box.focus = true;
        reset();
        render10();
        break;
      case "confirm-attempt":
      case "confirm-note":
        box.confirming = { kind: control.dataset.rn === "confirm-note" ? "note" : "attempt", id };
        render10();
        break;
      case "cancel":
        box.mode = null;
        box.editing = null;
        box.confirming = null;
        reset();
        render10();
        break;
      case "save-attempt":
        send2(`/recruiting/players/${box.playerId}/attempts`, { name: getPlayerName() || void 0, note: text("attempt") || void 0 }, "attempts");
        break;
      case "save-note":
        send2(`/recruiting/players/${box.playerId}/notes`, { body: text("note") }, "notes");
        break;
      case "save-edit":
        send2(`/recruiting/notes/${id}`, { body: text("edit") }, "notes");
        break;
      case "delete-note":
        send2(`/recruiting/notes/${id}/delete`, void 0, "notes");
        break;
      case "remove-attempt":
        send2(`/recruiting/attempts/${id}/delete`, void 0, "attempts");
        break;
    }
  }
  var recruiting_box_default = { name: "recruiting-profile", pages: [PageType.Profile], init: updateRecruiting };
  var BUCKET_LABELS = { personal: "Personal", faction: "Faction" };
  var money = (value) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return "";
    if (n >= 1e9) return `$${(n / 1e9).toFixed(n >= 1e10 ? 0 : 1)}b`;
    if (n >= 1e6) return `$${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}m`;
    if (n >= 1e3) return `$${Math.round(n / 1e3)}k`;
    return `$${Math.round(n)}`;
  };
  var shares = (n) => Number(n || 0).toLocaleString("en-US");
  function parseNumber(text) {
    const n = Number(String(text || "").replace(/[^0-9.\-]/g, ""));
    return Number.isFinite(n) ? n : null;
  }
  function signalsFor(data, stockId) {
    const out = [];
    for (const portfolio of data?.portfolios || []) {
      const row2 = portfolio.stocks?.[stockId] ?? portfolio.stocks?.[String(stockId)];
      if (row2 && row2.action) out.push({ bucket: portfolio.bucket, ...row2 });
    }
    return out;
  }
  function rowTags(signals) {
    return signals.filter((signal) => ["BUY", "SELL", "HOLD"].includes(signal.action)).map((signal) => ({ bucket: signal.bucket, action: signal.action, loud: signal.action !== "HOLD" }));
  }
  function matchTransactions(rows2, lots) {
    const left = [...lots || []];
    return rows2.map((row2) => {
      const index = left.findIndex((lot) => Number(lot.shares) === row2.shares && Math.abs(Number(lot.price) - row2.price) < 0.015);
      return index === -1 ? null : left.splice(index, 1)[0];
    });
  }
  function lotLabel(lot, multiplePortfolios) {
    if (!lot) return null;
    const owner = multiplePortfolios || lot.bucket === "faction" ? `${BUCKET_LABELS[lot.bucket] || lot.bucket} · ` : "";
    if (!lot.trading) return { kind: "other", text: `${owner}${lot.category}` };
    if (lot.signal === "SELL") return { kind: "sell", text: `${owner}SELL` };
    if (lot.signal === "HOLD") return { kind: "hold", text: `${owner}Hold → $${Number(lot.sell_at).toFixed(2)}` };
    return { kind: "other", text: `${owner}${lot.category}` };
  }
  var ROOT2 = "#stockmarketroot";
  var BAR_ID5 = "nfh-stock-bar";
  var CACHE_KEY4 = "nfhStockSignals";
  var DENIED_KEY2 = "nfhStockSignalsDenied";
  var CACHE_MS2 = 2 * 60 * 1e3;
  var DENIED_MS2 = 12 * 60 * 60 * 1e3;
  var state9 = { data: null, loading: null };
  var observer4 = null;
  var observedRoot3 = null;
  var timer2 = null;
  function readJson4(key) {
    try {
      return JSON.parse(__editionStorage.getItem(key) || "null");
    } catch (error) {
      return null;
    }
  }
  function writeJson2(key, value) {
    try {
      __editionStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
    }
  }
  async function load8() {
    if (state9.data) return state9.data;
    if (state9.loading) return state9.loading;
    const denied = readJson4(DENIED_KEY2);
    if (denied && Date.now() - denied < DENIED_MS2) return null;
    const cached = readJson4(CACHE_KEY4);
    if (cached && Date.now() - cached.at < CACHE_MS2) {
      state9.data = cached.data;
      return state9.data;
    }
    state9.loading = api("/stocks/signals").then((data) => {
      state9.data = data;
      writeJson2(CACHE_KEY4, { at: Date.now(), data });
      return data;
    }).catch((error) => {
      if (error instanceof ApiError && error.status === 403) writeJson2(DENIED_KEY2, Date.now());
      LogInfo("[stocks]", error);
      return null;
    }).finally(() => {
      state9.loading = null;
      schedule2(0);
    });
    return state9.loading;
  }
  var both = () => (state9.data?.portfolios || []).length > 1;
  var hasAnything = () => (state9.data?.portfolios || []).length > 0 || (state9.data?.lots || []).length > 0;
  function renderBar6(root4) {
    let bar2 = document.getElementById(BAR_ID5);
    if (!hasAnything()) {
      bar2?.remove();
      return;
    }
    const market = root4.querySelector('[class*="stockMarket___"]');
    if (!market) return;
    if (!bar2) {
      bar2 = document.createElement("div");
      bar2.id = BAR_ID5;
      bar2.className = "nfh-cw nfh-st-bar";
      market.parentElement.insertBefore(bar2, market);
    }
    const lines = (state9.data.portfolios || []).map((portfolio) => `<div><strong>${escapeHtml(BUCKET_LABELS[portfolio.bucket] || portfolio.bucket)}:</strong> ${escapeHtml(portfolio.summary)}</div>`);
    if (!lines.length) lines.push(`<div class="nfh-cw-muted">Signals are off: your blocks are labelled, but nothing says buy or sell.</div>`);
    const html = `<div class="nfh-cw-bar"><span class="nfh-cw-toggle">Stock tracker</span><span class="nfh-cw-status"></span>
    <a class="nfh-cw-btn" href="${escapeHtml(state9.data.tracker_url)}" target="_blank" rel="noopener">Open the tracker ↗</a></div>
    <div class="nfh-st-body"><div class="nfh-st-lines">${lines.join("")}</div></div>`;
    if (bar2.innerHTML !== html) bar2.innerHTML = html;
  }
  function tagRows(root4) {
    for (const row2 of root4.querySelectorAll('ul[id][class*="stock___"]')) {
      const stockId = Number(row2.id);
      const tags = rowTags(signalsFor(state9.data, stockId));
      const host2 = row2.querySelector('[class*="nameContainer___"]') || row2.querySelector('[class*="stockName___"]');
      if (!host2) continue;
      let element = host2.querySelector(".nfh-st-tags");
      if (!tags.length) {
        element?.remove();
        continue;
      }
      const html = tags.map((tag) => `<span class="nfh-st-tag nfh-st-tag--${tag.action.toLowerCase()}">${both() || tag.bucket === "faction" ? `${escapeHtml(BUCKET_LABELS[tag.bucket])} ` : ""}${tag.action === "HOLD" ? "Hold" : tag.action}</span>`).join("");
      if (!element) {
        element = document.createElement("span");
        element.className = "nfh-st-tags";
        host2.appendChild(element);
      }
      if (element.innerHTML !== html) element.innerHTML = html;
    }
  }
  function decoratePanel(root4) {
    const panel3 = root4.querySelector("#panel-ownedTab");
    if (!panel3) return;
    const stockRow = panel3.previousElementSibling?.matches('ul[id][class*="stock___"]') ? panel3.previousElementSibling : panel3.closest("[id]")?.previousElementSibling;
    const stockId = Number(stockRow?.id || panel3.parentElement?.querySelector('ul[id][class*="stock___"]')?.id);
    if (!stockId) return;
    const signals = signalsFor(state9.data, stockId);
    const lots = (state9.data.lots || []).filter((lot) => lot.stock_id === stockId);
    const lines = [];
    for (const signal of signals) {
      const who2 = both() || signal.bucket === "faction" ? `${BUCKET_LABELS[signal.bucket]}: ` : "";
      if (signal.action === "BUY") lines.push(`<div class="nfh-st-buy">${escapeHtml(who2)}<strong>Buy ~${escapeHtml(shares(signal.buy_shares))} shares</strong> (${escapeHtml(money(signal.buy_amount))}).</div>`);
      else if (signal.action === "SELL") lines.push(`<div class="nfh-st-sell">${escapeHtml(who2)}<strong>Sell the blocks marked SELL</strong>${signal.note ? ` <span class="nfh-cw-muted">${escapeHtml(signal.note)}</span>` : ""}</div>`);
      else if (signal.action === "HOLD") lines.push(`<div>${escapeHtml(who2)}Hold${signal.note ? ` <span class="nfh-cw-muted">${escapeHtml(signal.note)}</span>` : ""}</div>`);
      else if (signal.note) lines.push(`<div class="nfh-cw-muted">${escapeHtml(who2)}${escapeHtml(signal.note)}</div>`);
    }
    const anchor = panel3.querySelector('[class*="transactionsContainer___"]') || panel3.querySelector('[class*="manageTab___"]');
    let box2 = panel3.querySelector(".nfh-st-advice");
    if (lines.length && anchor) {
      if (!box2) {
        box2 = document.createElement("div");
        box2.className = "nfh-cw nfh-st-advice";
        anchor.parentElement.insertBefore(box2, anchor);
      }
      const html = lines.join("");
      if (box2.innerHTML !== html) box2.innerHTML = html;
    } else {
      box2?.remove();
    }
    const rows2 = [...panel3.querySelectorAll('ul[class*="transaction___"]')];
    const read3 = rows2.map((row2) => ({ shares: parseNumber(row2.querySelector('[class*="shares___"]')?.textContent), price: parseNumber(row2.querySelector('[class*="bought___"]')?.textContent) }));
    const matched = matchTransactions(read3, lots);
    rows2.forEach((row2, index) => {
      const label = lotLabel(matched[index], both());
      const next = row2.nextElementSibling;
      let line = next?.classList.contains("nfh-st-lotline") ? next : null;
      row2.classList.toggle("nfh-st-row--sell", label?.kind === "sell");
      if (!label) {
        line?.remove();
        return;
      }
      if (!line) {
        line = document.createElement("div");
        line.className = "nfh-st-lotline";
        line.innerHTML = '<span class="nfh-st-lot"></span>';
        row2.after(line);
      }
      const tag = line.firstElementChild;
      const className = `nfh-st-lot nfh-st-lot--${label.kind}`;
      if (tag.className !== className) tag.className = className;
      if (tag.textContent !== label.text) tag.textContent = label.text;
    });
  }
  function redraw2() {
    const root4 = document.querySelector(ROOT2);
    if (!root4 || !state9.data) return;
    renderBar6(root4);
    tagRows(root4);
    decoratePanel(root4);
  }
  function schedule2(delay = 200) {
    clearTimeout(timer2);
    timer2 = setTimeout(redraw2, delay);
  }
  function watch4(root4) {
    if (observedRoot3 === root4) return;
    observer4?.disconnect();
    observedRoot3 = root4;
    observer4 = new MutationObserver((records) => {
      const ours2 = records.every((record) => [...record.addedNodes, ...record.removedNodes].every((node) => node.nodeType !== 1 || /(^|\s)nfh-/.test(node.className || "") || node.id === BAR_ID5));
      if (!ours2) schedule2();
    });
    observer4.observe(root4, { childList: true, subtree: true });
  }
  var stocks_default = { name: "Stock signals", pages: [PageType.Stocks], init() {
    if (!/[?&]sid=stocks\b/.test(location.search)) return;
    let tries = 20;
    const attach = () => {
      const root4 = document.querySelector(ROOT2);
      if (root4 && root4.querySelector('[class*="stockMarket___"]')) {
        watch4(root4);
        load8().then(() => schedule2(0));
        return;
      }
      if (--tries > 0) setTimeout(attach, 400);
    };
    attach();
  } };
  var initTokenCapture = null;
  var features = [profile_panel_default, faction_buttons_default, batch_pay_default, { ...chain_watch_default, requires: "chain.watch" }, { ...faction_bank_default, requires: "faction.bank" }, { ...retals_default, requires: "war.reports" }, { ...ranked_war_default, requires: "war.reports" }, { ...oc_fines_default, requires: "oc.fines" }, { ...organized_crimes_default, requires: "oc.assistant" }, { ...oc_items_default, requires: "oc.assistant" }, { ...kick_risk_default, requires: "faction.monitor" }, { ...mail_templates_default, requires: "faction.mail" }, { ...recruiting_box_default, requires: "recruiting" }, { ...stocks_default, requires: "stocks" }];
  var stores2 = [ocConfigStore, toursStore];
  var styles_default = ':root {\n    --nfh-bg: #1a1a1a;\n    --nfh-text: #ffffff;\n    --nfh-section-bg: #2a2a2a;\n    --nfh-container-bg: #222;\n    --nfh-btn-bg: #333;\n    --nfh-btn-hover: #444;\n    --nfh-border: #444;\n    --nfh-list-key: #b0b0b0;\n    --nfh-hidden-count: #999;\n\n        --nfh-gutter: #1c1c1c;\n    --nfh-block-border: #0e0e0e;\n    --nfh-row-bg: #333;\n    --nfh-row-alt-bg: #2d2d2d;\n    --nfh-label-bg: #2a2a2a;\n    --nfh-sep: #222;\n    --nfh-sub-bg: linear-gradient(180deg, #454545 0%, #393939 100%);\n    --nfh-sub-fg: #e2e2e2;\n    --nfh-fg: #ddd;\n    --nfh-muted: #a8a8a8;\n    --nfh-link: #8cc4e8;\n    --nfh-input-bg: #262626;\n    --nfh-input-border: #4a4a4a;\n    --nfh-good: #93c947;\n    --nfh-mid: #e3a92c;\n    --nfh-low: #f07f6c;\n    --nfh-track: #1b1b1b;\n    --nfh-track-border: #0d0d0d;\n    --nfh-stripes: repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.13) 0 4px, rgba(255, 255, 255, 0) 4px 8px);\n    --nfh-fill-good: var(--nfh-stripes), linear-gradient(180deg, #a9d95e 0%, #679b1d 100%);\n    --nfh-fill-mid: var(--nfh-stripes), linear-gradient(180deg, #f3c552 0%, #c48510 100%);\n    --nfh-fill-low: var(--nfh-stripes), linear-gradient(180deg, #f08a76 0%, #b83a2c 100%);\n    --nfh-msg-border: #151515;\n    --nfh-danger-bg: #3b2523;\n    --nfh-danger-mark: #b83a2c;\n    --nfh-danger-fg: #f4c1b8;\n    --nfh-info-bg: #1c3332;\n    --nfh-info-mark: #1d8a85;\n    --nfh-info-fg: #aee5e1;\n    --nfh-success-bg: #263519;\n    --nfh-success-mark: #5c8c14;\n    --nfh-success-fg: #d3eaa9;\n    --nfh-warning-bg: #3a2f14;\n    --nfh-warning-mark: #b07d0a;\n    --nfh-warning-fg: #f3d58a;\n    --nfh-btn-bg-grad: linear-gradient(180deg, #111 0%, #555 25%, #333 60%, #333 78%, #111 100%);\n    --nfh-btn-fg: #eee;\n    --nfh-btn-border: #111;\n    --nfh-btn-shadow: 0 0 5px #000;\n    --nfh-tried-bg: #2e2338;\n    --nfh-tried-mark: #8a5cc2;\n    --nfh-tried-fg: #dcc8f4;\n}\n\nbody:not(.dark-mode) {\n    --nfh-bg: #f5f5f5;\n    --nfh-text: #333333;\n    --nfh-section-bg: #ffffff;\n    --nfh-container-bg: #eaeaea;\n    --nfh-btn-bg: #dddddd;\n    --nfh-btn-hover: #cccccc;\n    --nfh-border: #cccccc;\n    --nfh-list-key: #666666;\n    --nfh-hidden-count: #666666;\n\n        --nfh-gutter: #dedede;\n    --nfh-block-border: #c2c2c2;\n    --nfh-row-bg: #fff;\n    --nfh-row-alt-bg: #f6f6f6;\n    --nfh-label-bg: #f2f2f2;\n    --nfh-sep: #dcdcdc;\n    --nfh-sub-bg: linear-gradient(180deg, #fdfdfd 0%, #e3e3e3 100%);\n    --nfh-sub-fg: #333;\n    --nfh-fg: #333;\n    --nfh-muted: #666;\n    --nfh-link: #006699;\n    --nfh-input-bg: #fff;\n    --nfh-input-border: #c4c4c4;\n    --nfh-good: #3b7600;\n    --nfh-mid: #946300;\n    --nfh-low: #b8321f;\n    --nfh-track: #e4e4e4;\n    --nfh-track-border: #b9b9b9;\n    --nfh-stripes: repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.18) 0 4px, rgba(255, 255, 255, 0) 4px 8px);\n    --nfh-fill-good: var(--nfh-stripes), linear-gradient(180deg, #9ccd4f 0%, #5c8c14 100%);\n    --nfh-fill-mid: var(--nfh-stripes), linear-gradient(180deg, #f0bd45 0%, #b97a0a 100%);\n    --nfh-fill-low: var(--nfh-stripes), linear-gradient(180deg, #ee8270 0%, #b3301f 100%);\n    --nfh-msg-border: #d2d2d2;\n    --nfh-danger-bg: #fcebe8;\n    --nfh-danger-mark: #b83a2c;\n    --nfh-danger-fg: #76200f;\n    --nfh-info-bg: #e2f3f2;\n    --nfh-info-mark: #1d8a85;\n    --nfh-info-fg: #0d5350;\n    --nfh-success-bg: #eef6de;\n    --nfh-success-mark: #5c8c14;\n    --nfh-success-fg: #35520a;\n    --nfh-warning-bg: #fdf3d7;\n    --nfh-warning-mark: #b07d0a;\n    --nfh-warning-fg: #5c4300;\n    --nfh-btn-bg-grad: linear-gradient(180deg, #dedede 0%, #f7f7f7 25%, #cfcfcf 60%, #e7e7e7 78%, #d9d9d9 100%);\n    --nfh-btn-fg: #555;\n    --nfh-btn-border: #aaa;\n    --nfh-btn-shadow: 0 1px 0 #fff;\n    --nfh-tried-bg: #f0e6fa;\n    --nfh-tried-mark: #7b4bb5;\n    --nfh-tried-fg: #4a2a73;\n}\n\n\n.nfh-panel {\n    container-type: inline-size;\n    margin-top: 10px;\n    border-radius: 5px;\n    overflow: hidden;\n    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);\n    color: var(--nfh-fg);\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-panel__title {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: 8px;\n    padding-right: 0 !important;\n}\n\n.nfh-panel__tools {\n    display: flex;\n    align-items: center;\n    font-weight: normal;\n}\n\n.nfh-panel__body {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    padding: 8px;\n    background: var(--nfh-gutter);\n}\n\n.nfh-icon-btn {\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    min-width: 34px;\n    height: 30px;\n    padding: 0 8px;\n    border: 0;\n    background: transparent;\n    color: #e0e0e0;\n    font: inherit;\n    cursor: pointer;\n}\n\n.nfh-icon-btn:hover,\n.nfh-icon-btn:focus-visible {\n    color: #fff;\n    background: rgba(255, 255, 255, 0.08);\n}\n\n.nfh-flow {\n    display: grid;\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    gap: 8px;\n    align-items: start;\n}\n\n.nfh-flow--single {\n    grid-template-columns: minmax(0, 1fr);\n}\n\n.nfh-flow__col {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    min-width: 0;\n}\n\n.nfh-flow__col:empty {\n    display: none;\n}\n\n@container (max-width: 600px) {\n    .nfh-flow {\n        grid-template-columns: minmax(0, 1fr);\n    }\n}\n\n.nfh-block {\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    overflow: hidden;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-block__head {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: 8px;\n    box-sizing: border-box;\n    width: 100%;\n    min-height: 30px;\n    padding: 0 10px;\n    border: 0;\n    border-bottom: 1px solid var(--nfh-sep);\n    background: var(--nfh-sub-bg);\n    color: var(--nfh-sub-fg);\n    font: bold 13px Arial, Helvetica, sans-serif;\n    text-align: left;\n}\n\n.nfh-block__head--toggle {\n    min-height: 34px;\n    cursor: pointer;\n}\n\n.nfh-block__head--toggle::after {\n    content: "";\n    width: 7px;\n    height: 7px;\n    margin: 0 2px 3px 6px;\n    border-right: 2px solid currentColor;\n    border-bottom: 2px solid currentColor;\n    transform: rotate(45deg);\n}\n\n.nfh-block__head--toggle[aria-expanded="false"]::after {\n    margin-bottom: 0;\n    transform: rotate(-45deg);\n}\n\n.nfh-block__head--toggle[aria-expanded="false"] {\n    border-bottom: 0;\n}\n\n.nfh-block__meta {\n    margin-left: auto;\n    font-size: 12px;\n    font-weight: normal;\n    color: var(--nfh-muted);\n}\n\n.nfh-block__body {\n    padding: 8px 10px;\n}\n\n.nfh-block__actions {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 10px;\n    padding: 8px 10px;\n}\n\n.nfh-row {\n    display: grid;\n    grid-template-columns: 104px minmax(0, 1fr);\n    border-bottom: 1px solid var(--nfh-sep);\n}\n\n.nfh-row--wide-label {\n    grid-template-columns: 150px minmax(0, 1fr);\n}\n\n.nfh-row__label {\n    padding: 6px 10px;\n    background: var(--nfh-label-bg);\n    color: var(--nfh-muted);\n    font-weight: bold;\n}\n\n.nfh-row__value {\n    padding: 6px 10px;\n    min-width: 0;\n    overflow-wrap: anywhere;\n}\n\n.nfh-table {\n    display: grid;\n}\n\n.nfh-table > * {\n    display: contents;\n}\n\n.nfh-table > * > * {\n    padding: 6px 8px;\n    border-bottom: 1px solid var(--nfh-sep);\n    min-width: 0;\n}\n\n.nfh-table__head > * {\n    padding-top: 5px;\n    padding-bottom: 5px;\n    background: var(--nfh-label-bg);\n    color: var(--nfh-muted);\n    font-weight: bold;\n}\n\n.nfh-num {\n    text-align: right;\n    font-variant-numeric: tabular-nums;\n}\n\n.nfh-facts {\n    display: flex;\n    flex-wrap: wrap;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    overflow: hidden;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-fact {\n    display: flex;\n    flex: 1 1 120px;\n    flex-direction: column;\n    padding: 7px 10px;\n    border-right: 1px solid var(--nfh-sep);\n}\n\n.nfh-fact:last-child {\n    border-right: 0;\n}\n\n.nfh-fact__label {\n    font-size: 11px;\n    font-weight: bold;\n    color: var(--nfh-muted);\n}\n\n.nfh-fact--action {\n    flex: 0 0 auto;\n    flex-direction: row;\n    align-items: center;\n}\n\n.nfh-msg {\n    display: flex;\n    border: 1px solid var(--nfh-msg-border);\n    border-radius: 5px;\n    overflow: hidden;\n}\n\n.nfh-msg__mark {\n    display: flex;\n    flex: none;\n    align-items: center;\n    justify-content: center;\n    width: 30px;\n    color: #fff;\n}\n\n.nfh-msg__text {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 2px 12px;\n    padding: 7px 10px;\n}\n\n.nfh-msg--danger { background: var(--nfh-danger-bg); color: var(--nfh-danger-fg); }\n.nfh-msg--danger .nfh-msg__mark { background: var(--nfh-danger-mark); }\n.nfh-msg--info { background: var(--nfh-info-bg); color: var(--nfh-info-fg); }\n.nfh-msg--info .nfh-msg__mark { background: var(--nfh-info-mark); }\n.nfh-msg--success { background: var(--nfh-success-bg); color: var(--nfh-success-fg); }\n.nfh-msg--success .nfh-msg__mark { background: var(--nfh-success-mark); }\n.nfh-msg--warning { background: var(--nfh-warning-bg); color: var(--nfh-warning-fg); }\n.nfh-msg--warning .nfh-msg__mark { background: var(--nfh-warning-mark); }\n\n.nfh-tag {\n    display: inline-flex;\n    align-items: center;\n    gap: 4px;\n    padding: 2px 7px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 4px;\n    background: var(--nfh-row-bg);\n    color: var(--nfh-fg);\n    font-size: 11px;\n    line-height: 14px;\n    white-space: nowrap;\n}\n\n.nfh-tag--danger { background: var(--nfh-danger-bg); color: var(--nfh-danger-fg); border-color: var(--nfh-danger-mark); }\n.nfh-tag--info { background: var(--nfh-info-bg); color: var(--nfh-info-fg); border-color: var(--nfh-info-mark); }\n.nfh-tag--success { background: var(--nfh-success-bg); color: var(--nfh-success-fg); border-color: var(--nfh-success-mark); }\n.nfh-tag--warning { background: var(--nfh-warning-bg); color: var(--nfh-warning-fg); border-color: var(--nfh-warning-mark); }\n\n.nfh-good { color: var(--nfh-good); }\n.nfh-mid { color: var(--nfh-mid); }\n.nfh-low { color: var(--nfh-low); }\n.nfh-muted { color: var(--nfh-muted); }\n\n.nfh-meters {\n    display: flex;\n    flex-direction: column;\n    gap: 7px;\n    padding: 8px 10px;\n    border: 1px solid var(--nfh-sep);\n    border-radius: 5px;\n    background: var(--nfh-label-bg);\n}\n\n.nfh-meter {\n    display: grid;\n    grid-template-columns: 78px minmax(0, 1fr) 26px;\n    align-items: center;\n    gap: 8px;\n}\n\n.nfh-meter__label {\n    color: var(--nfh-muted);\n    font-weight: bold;\n}\n\n.nfh-meter__track {\n    display: block;\n    height: 10px;\n    border: 1px solid var(--nfh-track-border);\n    border-radius: 3px;\n    background: var(--nfh-track);\n    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.45);\n    overflow: hidden;\n}\n\n.nfh-meter__fill {\n    display: block;\n    height: 100%;\n    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);\n}\n\n.nfh-meter__fill--good { background: var(--nfh-fill-good); }\n.nfh-meter__fill--mid { background: var(--nfh-fill-mid); }\n.nfh-meter__fill--low { background: var(--nfh-fill-low); }\n\n.nfh-meter__value {\n    text-align: right;\n    font-variant-numeric: tabular-nums;\n}\n\n.nfh-field {\n    display: flex;\n    flex-direction: column;\n    gap: 4px;\n}\n\n.nfh-field__label {\n    color: var(--nfh-muted);\n}\n\n.nfh-input {\n    box-sizing: border-box;\n    width: 100%;\n    min-height: 30px;\n    padding: 5px 7px;\n    border: 1px solid var(--nfh-input-border);\n    border-radius: 4px;\n    background: var(--nfh-input-bg);\n    color: var(--nfh-fg);\n    font: 12px Arial, Helvetica, sans-serif;\n}\n\ntextarea.nfh-input {\n    resize: vertical;\n}\n\n.nfh-link-btn {\n    padding: 0;\n    border: 0;\n    background: none;\n    color: var(--nfh-link);\n    font: inherit;\n    cursor: pointer;\n}\n\n.nfh-link-btn:hover,\n.nfh-link-btn:focus-visible {\n    text-decoration: underline;\n}\n\n.nfh-msg .nfh-link-btn,\n.nfh-msg a:not(.nfh-cw-btn) {\n    color: inherit;\n    text-decoration: underline;\n    white-space: nowrap;\n}\n\n.nfh-link {\n    color: var(--nfh-link);\n}\n\n.nfh-sr-only {\n    position: absolute;\n    width: 1px;\n    height: 1px;\n    margin: -1px;\n    padding: 0;\n    overflow: hidden;\n    clip: rect(0 0 0 0);\n    white-space: nowrap;\n    border: 0;\n}\n\n.nfh-floating {\n    position: fixed;\n    z-index: 100000;\n    max-width: min(420px, calc(100vw - 16px));\n    max-height: calc(100vh - 16px);\n    overflow: auto;\n}\n\n\n.nfh-pp {\n    clear: both;\n}\n\n.nfh-pp [hidden],\n.nfh-overlay [hidden] {\n    display: none !important;\n}\n\n.nfh-pp-messages {\n    display: grid;\n    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));\n    gap: 8px;\n}\n\n.nfh-pp-messages:empty {\n    display: none;\n}\n\n.nfh-panel--compact .nfh-pp-facts,\n.nfh-panel--compact .nfh-pp-flow,\n.nfh-panel--compact .nfh-pp-msg:not(.nfh-pp-msg--keep) {\n    display: none !important;\n}\n\n.nfh-pp-compact {\n    display: flex;\n    flex-direction: column;\n    gap: 6px;\n}\n\n.nfh-pp-tags {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 6px;\n}\n\n.nfh-pp-tags .nfh-tag {\n    padding: 3px 8px;\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-pp-line {\n    padding: 6px 10px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 4px;\n    background: var(--nfh-row-bg);\n    white-space: nowrap;\n    overflow: hidden;\n    text-overflow: ellipsis;\n}\n\n.nfh-pp .nfh-block__head--toggle {\n    min-height: 34px;\n}\n\n.nfh-pp-group {\n    display: flex;\n    align-items: center;\n    min-height: 28px;\n    padding: 0 10px;\n    border-top: 6px solid var(--nfh-gutter);\n    border-bottom: 1px solid var(--nfh-sep);\n    background: var(--nfh-sub-bg);\n    color: var(--nfh-sub-fg);\n    font-size: 13px;\n    font-weight: bold;\n}\n\n.nfh-pp-setting {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: 10px;\n    padding: 8px 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n}\n\n.nfh-pp-setting .nfh-input {\n    width: auto;\n    max-width: 60%;\n}\n\n.nfh-pp-check {\n    display: flex;\n    align-items: flex-start;\n    gap: 8px;\n    padding: 8px 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n    cursor: pointer;\n}\n\n.nfh-pp-check input {\n    flex: none;\n    width: 16px;\n    height: 16px;\n    margin: 0;\n}\n\n.nfh-pp-check__label {\n    display: block;\n}\n\n.nfh-pp-hint {\n    display: block;\n    font-size: 11px;\n    color: var(--nfh-muted);\n}\n\n.nfh-pp-categories {\n    display: grid;\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n}\n\n.nfh-pp-categories .nfh-pp-check {\n    border-bottom: 0;\n}\n\n.nfh-pp-note {\n    padding: 8px 10px;\n    border-top: 1px solid var(--nfh-sep);\n}\n\n\n.nfh-rn-attempts {\n    display: grid;\n    grid-template-columns: 92px minmax(0, 1fr) minmax(0, 1.2fr) 40px auto;\n}\n\n.nfh-rn-attempts--unscored {\n    grid-template-columns: 92px minmax(0, 1fr) minmax(0, 1.2fr) auto;\n}\n\n.nfh-rn-attempt {\n    display: contents;\n}\n\n.nfh-rn-attempt > * {\n    min-width: 0;\n    padding: 6px 8px;\n    border-bottom: 1px solid var(--nfh-sep);\n}\n\n.nfh-rn-attempt--head > * {\n    padding-top: 5px;\n    padding-bottom: 5px;\n    background: var(--nfh-label-bg);\n    color: var(--nfh-muted);\n    font-weight: bold;\n}\n\n.nfh-rn-note {\n    padding: 7px 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n}\n\n.nfh-rn-note:nth-child(even) {\n    background: var(--nfh-row-alt-bg);\n}\n\n.nfh-rn-note-body {\n    white-space: pre-wrap;\n    overflow-wrap: anywhere;\n}\n\n.nfh-rn-meta {\n    margin-top: 3px;\n    font-size: 11px;\n    color: var(--nfh-muted);\n}\n\n.nfh-rn-actions {\n    display: flex;\n    align-items: center;\n    gap: 14px;\n}\n\n.nfh-rn-note .nfh-rn-actions,\n.nfh-rn-form .nfh-rn-actions {\n    margin-top: 8px;\n}\n\n.nfh-rn-confirm {\n    white-space: nowrap;\n}\n\n.nfh-overlay {\n    position: fixed;\n    inset: 0;\n    z-index: 100000;\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    padding: 16px;\n    background: rgba(0, 0, 0, 0.6);\n}\n\n.nfh-dialog {\n    width: min(480px, 100%);\n    margin-top: 0;\n}\n\n.nfh-dialog__text p {\n    margin: 0 0 8px;\n}\n\n.nfh-dialog__list {\n    margin: 0;\n    padding-left: 18px;\n}\n\n.nfh-dialog__list li {\n    display: list-item;\n    margin-bottom: 4px;\n    list-style: disc;\n}\n\n.nfh-dialog__actions {\n    justify-content: flex-end;\n}\n\n@container (max-width: 600px) {\n    .nfh-pp-categories {\n        grid-template-columns: minmax(0, 1fr);\n    }\n\n    .nfh-pp-setting {\n        flex-direction: column;\n        align-items: stretch;\n    }\n\n    .nfh-pp-setting .nfh-input {\n        max-width: none;\n    }\n\n    .nfh-pp .nfh-block__head--toggle {\n        min-height: 38px;\n    }\n\n    .nfh-rn-attempts {\n        grid-template-columns: 84px minmax(0, 1fr) 34px auto;\n    }\n\n    .nfh-rn-attempts--unscored {\n        grid-template-columns: 84px minmax(0, 1fr) auto;\n    }\n\n    .nfh-rn-attempt > :nth-child(3) {\n        display: none;\n    }\n\n    .nfh-rs-drivers {\n        margin-left: 0;\n    }\n}\n\n\n.nfh-cw {\n    --nfh-cw-accent: var(--nfh-good);\n    --nfh-cw-warn: var(--nfh-mid);\n    --nfh-cw-muted: var(--nfh-muted);\n    --nfh-cw-empty: var(--nfh-low);\n    container-type: inline-size;\n    clear: both;\n    margin-top: 10px;\n    border-radius: 5px;\n    overflow: hidden;\n    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);\n    background: var(--nfh-gutter);\n    color: var(--nfh-fg);\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-cw [hidden] {\n    display: none !important;\n}\n\n.nfh-cw a {\n    color: var(--nfh-link);\n    text-decoration: none;\n}\n\n.nfh-cw a:hover {\n    text-decoration: underline;\n}\n\n.nfh-cw-bar {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 4px 8px;\n    min-height: 30px;\n    padding: 0 6px 0 10px;\n    background: linear-gradient(180deg, #555 0%, #333 100%);\n    color: #e6e6e6;\n}\n\n.nfh-cw-bar a {\n    color: #e6e6e6;\n}\n\n.nfh-cw-toggle {\n    display: flex;\n    align-items: center;\n    gap: 6px;\n    padding: 0;\n    border: 0;\n    background: none;\n    color: #fff;\n    font: bold 12px Arial, Helvetica, sans-serif;\n    text-shadow: 0 0 2px rgba(0, 0, 0, 0.65);\n    white-space: nowrap;\n    cursor: pointer;\n}\n\n.nfh-cw-toggle:disabled {\n    cursor: default;\n}\n\n.nfh-cw-caret {\n    display: inline-block;\n    width: 10px;\n    color: #ccc;\n}\n\n.nfh-cw-title,\n.nfh-cw-muted {\n    color: var(--nfh-muted);\n}\n\n.nfh-cw-bar .nfh-cw-title,\n.nfh-cw-bar .nfh-cw-muted {\n    color: #c8c8c8;\n}\n\n.nfh-cw-title {\n    font-weight: normal;\n    white-space: nowrap;\n}\n\n.nfh-cw-status {\n    flex: 1;\n    min-width: 0;\n    color: #e6e6e6;\n}\n\n.nfh-cw-status[data-action] {\n    cursor: pointer;\n}\n\n.nfh-cw--attn .nfh-cw-status {\n    color: #f3d58a;\n    font-weight: bold;\n}\n\n.nfh-cw--in .nfh-cw-status {\n    color: #c5e88f;\n}\n\n.nfh-cw-need,\n.nfh-cw-error {\n    color: var(--nfh-low);\n}\n\n.nfh-cw-ok {\n    color: var(--nfh-good);\n}\n\n.nfh-cw-bar .nfh-cw-need,\n.nfh-cw-bar .nfh-cw-error {\n    color: #ffb4a6;\n}\n\n.nfh-cw-bar .nfh-cw-ok {\n    color: #c5e88f;\n}\n\n.nfh-cw-actions,\n.nfh-cw-detail-actions {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px 10px;\n}\n\n.nfh-cw .is-busy {\n    opacity: 0.6;\n    pointer-events: none;\n}\n\n.nfh-cw-btn,\n.nfh-btn {\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    box-sizing: border-box;\n    height: 24px;\n    padding: 0 9px;\n    border: 1px solid var(--nfh-btn-border);\n    border-radius: 5px;\n    background: var(--nfh-btn-bg-grad);\n    color: var(--nfh-btn-fg);\n    text-shadow: var(--nfh-btn-shadow);\n    font: 13px "Fjalla One", Arial, sans-serif;\n    letter-spacing: 0.02em;\n    white-space: nowrap;\n    text-decoration: none;\n    cursor: pointer;\n}\n\n.nfh-cw-btn:hover,\n.nfh-cw-btn:focus-visible,\n.nfh-btn:hover,\n.nfh-btn:focus-visible {\n    filter: brightness(1.12);\n    text-decoration: none;\n}\n\n.nfh-cw-btn:disabled,\n.nfh-btn:disabled {\n    opacity: 0.55;\n    cursor: default;\n    filter: none;\n}\n\n.nfh-cw-bar .nfh-cw-btn,\n.nfh-panel__title .nfh-btn {\n    border-color: #111;\n    background: linear-gradient(180deg, #111 0%, #555 25%, #333 60%, #333 78%, #111 100%);\n    color: #eee;\n    text-shadow: 0 0 5px #000;\n}\n\n.nfh-cw-btn--primary,\n.nfh-btn--primary {\n    box-shadow: inset 0 0 0 1px var(--nfh-success-mark);\n}\n\n.nfh-cw a.nfh-cw-btn {\n    color: var(--nfh-btn-fg);\n}\n\n.nfh-cw-bar a.nfh-cw-btn {\n    color: #eee;\n}\n\n.nfh-cw-chip {\n    display: inline-flex;\n    align-items: center;\n    height: 22px;\n    padding: 0 8px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 4px;\n    background: var(--nfh-row-bg);\n    color: var(--nfh-fg);\n    font: 11px Arial, Helvetica, sans-serif;\n    white-space: nowrap;\n    cursor: pointer;\n}\n\n.nfh-cw-bar .nfh-cw-chip {\n    border-color: #666;\n    background: rgba(255, 255, 255, 0.08);\n    color: #e6e6e6;\n}\n\n.nfh-cw-chip.is-armed,\n.nfh-cw-bar .nfh-cw-chip.is-armed {\n    border-color: #5c8c14;\n    background: #263519;\n    color: #d3eaa9;\n}\n\n.nfh-cw-chip:hover {\n    filter: brightness(1.15);\n}\n\n.nfh-fb {\n    container-type: inline-size;\n    clear: both;\n    margin-top: 6px;\n    border-radius: 5px;\n    overflow: hidden;\n    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);\n    background: var(--nfh-gutter);\n    color: var(--nfh-fg);\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-fb[hidden],\n.nfh-fb [hidden] {\n    display: none !important;\n}\n\n.nfh-fb.is-busy {\n    opacity: 0.65;\n    pointer-events: none;\n}\n\n.nfh-fb-bar {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 4px 8px;\n    min-height: 30px;\n    padding: 3px 6px 3px 10px;\n    background: linear-gradient(180deg, #555 0%, #333 100%);\n    color: #e6e6e6;\n}\n\n.nfh-fb-title {\n    font: bold 12px Arial, Helvetica, sans-serif;\n    color: #fff;\n    text-shadow: 0 0 2px rgba(0, 0, 0, 0.65);\n    white-space: nowrap;\n}\n\n.nfh-fb-middle {\n    flex: 1 1 auto;\n    min-width: 0;\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 4px 8px;\n}\n\n.nfh-fb-muted,\n.nfh-fb-meta {\n    color: #c8c8c8;\n}\n\n.nfh-fb-status {\n    font-weight: bold;\n    color: #e6e6e6;\n}\n\n.nfh-fb-status.is-claimed {\n    color: #c5e88f;\n}\n\n.nfh-fb-status.is-pending {\n    color: #f3d58a;\n}\n\n.nfh-fb-notice {\n    display: inline-flex;\n    align-items: center;\n    gap: 6px;\n    padding: 2px 7px;\n    border-radius: 4px;\n    font-size: 11px;\n    line-height: 15px;\n}\n\n.nfh-fb-notice.is-info {\n    background: rgba(255, 255, 255, 0.12);\n    color: #e6e6e6;\n}\n\n.nfh-fb-notice.is-warn {\n    border: 1px solid #d49b38;\n    background: #3d2c10;\n    color: #ffe3a3;\n}\n\n.nfh-fb-dismiss {\n    border: 0;\n    background: none;\n    color: inherit;\n    font: bold 13px Arial, Helvetica, sans-serif;\n    line-height: 1;\n    padding: 0 2px;\n    cursor: pointer;\n}\n\n.nfh-fb-actions,\n.nfh-fb-confirm-actions {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px;\n}\n\n.nfh-fb-bar .nfh-btn,\n.nfh-fb-confirm .nfh-btn {\n    border-color: #111;\n    background: linear-gradient(180deg, #111 0%, #555 25%, #333 60%, #333 78%, #111 100%);\n    color: #eee;\n    text-shadow: 0 0 5px #000;\n}\n\n.nfh-fb-confirm {\n    padding: 8px 10px;\n    background: var(--nfh-row-bg);\n    border-top: 1px solid var(--nfh-block-border);\n    color: var(--nfh-fg);\n}\n\n.nfh-fb-confirm-row {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 8px 12px;\n}\n\n.nfh-fb-field,\n.nfh-fb-check {\n    display: inline-flex;\n    align-items: center;\n    gap: 6px;\n    white-space: nowrap;\n}\n\n.nfh-fb-label {\n    color: var(--nfh-muted);\n    font-weight: bold;\n}\n\n.nfh-fb-input {\n    box-sizing: border-box;\n    width: 170px;\n    max-width: 100%;\n    height: 26px;\n    padding: 0 7px;\n    border: 1px solid var(--nfh-input-border);\n    border-radius: 4px;\n    background: var(--nfh-input-bg);\n    color: var(--nfh-fg);\n    font: 12px Arial, Helvetica, sans-serif;\n}\n\n.nfh-fb-eta {\n    color: var(--nfh-muted);\n    font-size: 11px;\n}\n\n.nfh-fb-bar .nfh-fb-error {\n    color: #ffb4a6;\n}\n\n.nfh-fb-confirm .nfh-fb-error {\n    display: block;\n    margin-top: 6px;\n    color: var(--nfh-low);\n}\n\n@container (max-width: 440px) {\n    .nfh-fb-field {\n        flex: 1 1 100%;\n    }\n    .nfh-fb-input {\n        flex: 1 1 auto;\n        width: auto;\n    }\n}\n\n.nfh-cw-mode {\n    display: inline-flex;\n    align-items: center;\n    height: 22px;\n    padding: 0 7px;\n    border: 1px solid #4d7fa8;\n    border-radius: 4px;\n    background: #1e354a;\n    color: #d6ebff;\n    font: 11px Arial, Helvetica, sans-serif;\n    white-space: nowrap;\n}\n\n.nfh-cw-mode.is-error {\n    border-color: #c25547;\n    background: #4e1e18;\n    color: #ffd8d1;\n}\n\n.nfh-cw-picker,\n.nfh-cw-settings select,\n.nfh-cw-bar select,\n.nfh-cw-input {\n    box-sizing: border-box;\n    height: 26px;\n    padding: 0 6px;\n    border: 1px solid var(--nfh-input-border);\n    border-radius: 4px;\n    background: var(--nfh-input-bg);\n    color: var(--nfh-fg);\n    font: 12px Arial, Helvetica, sans-serif;\n}\n\n.nfh-cw-bar select,\n.nfh-cw-bar .nfh-cw-picker {\n    max-width: 180px;\n    border-color: #111;\n    background: #2a2a2a;\n    color: #eee;\n}\n\n.nfh-cw-settings,\n.nfh-cw-panel {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    padding: 8px;\n    background: var(--nfh-gutter);\n}\n\n.nfh-cw-cols {\n    display: grid;\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    gap: 8px;\n    align-items: start;\n}\n\n@container (max-width: 600px) {\n    .nfh-cw-cols {\n        grid-template-columns: minmax(0, 1fr);\n    }\n}\n\n.nfh-cw-settings-row,\n.nfh-cw-footer {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 8px 14px;\n    padding: 8px 10px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-cw-settings label,\n.nfh-cw-footer label {\n    display: inline-flex;\n    align-items: center;\n    gap: 6px;\n    white-space: nowrap;\n}\n\n.nfh-cw-settings input[type="range"] {\n    width: 80px;\n}\n\n.nfh-cw-settings input[type="color"] {\n    width: 30px;\n    height: 22px;\n    padding: 0;\n    border: 1px solid var(--nfh-input-border);\n    background: none;\n}\n\n.nfh-cw-time {\n    width: 52px;\n    text-align: center;\n}\n\n.nfh-cw-input.is-invalid {\n    border-color: var(--nfh-low);\n}\n\n.nfh-cw-settings .nfh-cw-need,\n.nfh-cw-help {\n    padding: 7px 10px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-cw-help {\n    color: var(--nfh-muted);\n}\n\n.nfh-cw-section {\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    overflow: hidden;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-cw-heading {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: 8px;\n    min-height: 30px;\n    padding: 0 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n    background: var(--nfh-sub-bg);\n    color: var(--nfh-sub-fg);\n    font: bold 13px Arial, Helvetica, sans-serif;\n}\n\n.nfh-cw-heading .nfh-cw-muted {\n    font: 12px Arial, Helvetica, sans-serif;\n    color: var(--nfh-muted);\n}\n\n.nfh-cw-section-body {\n    padding: 8px 10px;\n}\n\n.nfh-cw-roster-row {\n    display: grid;\n    grid-template-columns: 64px 74px minmax(0, 1fr);\n    align-items: baseline;\n    gap: 8px;\n    margin: 0 -10px;\n    padding: 6px 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n}\n\n.nfh-cw-roster-row:first-child {\n    margin-top: -8px;\n}\n\n.nfh-cw-roster-row:last-child {\n    margin-bottom: -8px;\n    border-bottom: 0;\n}\n\n.nfh-cw-roster-when {\n    color: var(--nfh-muted);\n    font-weight: bold;\n}\n\n.nfh-cw-roster-row.is-now .nfh-cw-roster-when {\n    color: var(--nfh-good);\n}\n\n.nfh-cw-roster-time {\n    font-weight: bold;\n    font-variant-numeric: tabular-nums;\n}\n\n.nfh-cw-people {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px 14px;\n}\n\n.nfh-cw-person {\n    display: inline-flex;\n    align-items: center;\n    gap: 6px;\n}\n\n.nfh-cw-person::before {\n    content: "";\n    flex: none;\n    width: 7px;\n    height: 7px;\n    border: 1.5px solid var(--nfh-muted);\n    border-radius: 50%;\n}\n\n.nfh-cw-person--plain::before {\n    display: none;\n}\n\n.nfh-cw-person.is-present::before {\n    border-color: var(--nfh-good);\n    background: var(--nfh-good);\n}\n\n.nfh-cw-person.is-me > a,\n.nfh-cw-person.is-me > span:first-child {\n    font-weight: bold;\n}\n\n.nfh-cw-person .nfh-cw-btn {\n    height: 20px;\n    padding: 0 6px;\n    font-size: 11px;\n}\n\n.nfh-cw-tag {\n    display: inline-flex;\n    align-items: center;\n    padding: 1px 6px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 4px;\n    background: var(--nfh-row-bg);\n    font-size: 11px;\n    line-height: 14px;\n    white-space: nowrap;\n}\n\n.nfh-cw-tag--scheduled {\n    border-color: var(--nfh-success-mark);\n    background: var(--nfh-success-bg);\n    color: var(--nfh-success-fg);\n}\n\n.nfh-cw-tag--past_slot {\n    border-color: var(--nfh-warning-mark);\n    background: var(--nfh-warning-bg);\n    color: var(--nfh-warning-fg);\n}\n\n.nfh-cw-staff {\n    display: flex;\n    flex-direction: column;\n    gap: 6px;\n    margin-top: 8px;\n}\n\n.nfh-cw-search {\n    width: 100%;\n    height: 30px;\n}\n\n.nfh-cw-mine,\n.nfh-cw-day {\n    margin-bottom: 6px;\n}\n\n.nfh-cw-day-label {\n    display: block;\n    margin-bottom: 4px;\n    color: var(--nfh-muted);\n    font-weight: bold;\n}\n\n.nfh-cw-grid {\n    display: grid;\n    grid-template-columns: repeat(auto-fill, minmax(46px, 1fr));\n    gap: 4px;\n}\n\n.nfh-cw-slot {\n    display: flex;\n    flex-direction: column;\n    align-items: center;\n    padding: 3px 0;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 4px;\n    background: var(--nfh-label-bg);\n    color: var(--nfh-fg);\n    font: bold 12px Arial, Helvetica, sans-serif;\n    line-height: 14px;\n    cursor: pointer;\n}\n\n.nfh-cw-slot-fill {\n    font-size: 11px;\n    font-weight: normal;\n    color: var(--nfh-muted);\n}\n\n.nfh-cw-slot--empty .nfh-cw-slot-fill,\n.nfh-cw-slot--short .nfh-cw-slot-fill {\n    color: var(--nfh-mid);\n    font-weight: bold;\n}\n\n.nfh-cw-slot--full {\n    opacity: 0.8;\n}\n\n.nfh-cw-slot.is-now {\n    box-shadow: inset 0 0 0 2px var(--nfh-info-mark);\n}\n\n.nfh-cw-slot.is-mine {\n    border-color: var(--nfh-success-mark);\n    background: var(--nfh-success-bg);\n    color: var(--nfh-success-fg);\n    opacity: 1;\n}\n\n.nfh-cw-slot.is-mine .nfh-cw-slot-fill {\n    color: var(--nfh-success-fg);\n}\n\n.nfh-cw-slot.is-selected {\n    box-shadow: inset 0 0 0 2px var(--nfh-fg);\n}\n\n.nfh-cw-slot:hover {\n    filter: brightness(1.1);\n}\n\n.nfh-cw-detail {\n    display: flex;\n    flex-direction: column;\n    gap: 6px;\n    margin: 8px -10px -8px;\n    padding: 8px 10px;\n    border-top: 1px solid var(--nfh-sep);\n    background: var(--nfh-row-alt-bg);\n}\n\n.nfh-cw-link {\n    color: var(--nfh-link);\n}\n\n#nfh-chain-flash {\n    position: fixed;\n    inset: 0;\n    z-index: 99999;\n    pointer-events: none;\n    animation: nfh-chain-flash 2s steps(1, end) infinite;\n}\n\n@keyframes nfh-chain-flash {\n    0% { opacity: 1; }\n    50% { opacity: 0; }\n}\n\nbody.nfh-mark-wall .faction-war .members-list .your .user.name {\n    text-decoration: line-through !important;\n    cursor: not-allowed !important;\n}\n\nbody.nfh-mark-wall .faction-war .members-list .enemy .user.name {\n    color: #e53935 !important;\n}\n\nbody.nfh-mark-wall .faction-war .members-list .enemy .attack a {\n    display: inline-block;\n    animation: nfh-wall-ring 4s 0.7s ease-in-out infinite;\n}\n\n@keyframes nfh-wall-ring {\n    0%, 39%, 100% { transform: rotate(0); }\n    2% { transform: rotate(15deg); }\n    6% { transform: rotate(-15deg); color: #e53935; }\n    10% { transform: rotate(13deg); }\n    14% { transform: rotate(-12deg); }\n    18% { transform: rotate(10deg); }\n    22% { transform: rotate(-8deg); }\n    26% { transform: rotate(6deg); }\n    30% { transform: rotate(-4deg); }\n    34% { transform: rotate(2deg); }\n}\n\n@media (prefers-reduced-motion: reduce) {\n    body.nfh-mark-wall .faction-war .members-list .enemy .attack a {\n        animation: none;\n    }\n}\n\n\n.nfh-war-bar {\n    margin-top: 0;\n    margin-bottom: 10px;\n}\n\n.nfh-war-bar .nfh-cw-bar {\n    flex-wrap: wrap;\n    padding-top: 4px;\n    padding-bottom: 4px;\n}\n\n.nfh-war-bar label {\n    display: inline-flex;\n    align-items: center;\n    gap: 4px;\n    cursor: pointer;\n}\n\n.nfh-war-bar .nfh-cw-status {\n    text-align: right;\n}\n\n.faction-war .members-list [data-nfh-war] {\n    position: relative !important;\n    color: transparent !important;\n}\n\n.faction-war .members-list [data-nfh-war]::after {\n    content: attr(data-nfh-war);\n    position: absolute;\n    top: 0;\n    left: 0;\n    width: calc(100% - 10px);\n    height: 100%;\n    display: flex;\n    align-items: center;\n    justify-content: flex-end;\n    white-space: nowrap;\n    font-variant-numeric: tabular-nums;\n    color: var(--user-status-red-color, #d83500);\n}\n\n.faction-war .members-list [data-nfh-war][data-nfh-war-tone="travel"]::after {\n    color: var(--user-status-blue-color, #2f7fb5);\n}\n\n.faction-war .members-list li[data-nfh-war-row="soon"] {\n    background-color: rgba(76, 175, 80, 0.3) !important;\n}\n\n.faction-war .members-list li[data-nfh-war-row="out"] {\n    background-color: rgba(255, 152, 0, 0.32) !important;\n}\n\n.faction-war .members-list [data-nfh-war-stats] {\n    position: relative !important;\n}\n\n.faction-war .members-list [data-nfh-war-stats]::after {\n    content: attr(data-nfh-war-stats);\n    position: absolute;\n    right: 6px;\n    top: 50%;\n    transform: translateY(-50%);\n    padding: 0 4px;\n    border-radius: 3px;\n    background-color: rgba(0, 0, 0, 0.45);\n    color: #fff;\n    font-size: 10px;\n    line-height: 15px;\n    pointer-events: none;\n}\n\n\n.nfh-oc-bar {\n    container-type: inline-size;\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 8px 6px;\n    margin-bottom: 10px;\n    padding: 0 0 8px;\n    border-radius: 5px;\n    overflow: hidden;\n    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);\n    background:\n        linear-gradient(180deg, #555 0%, #333 100%) top / 100% 30px no-repeat,\n        var(--nfh-gutter);\n    color: var(--nfh-fg);\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-oc-bar-label {\n    order: 0;\n    flex: 1 1 auto;\n    display: flex;\n    align-items: center;\n    height: 30px;\n    padding-left: 10px;\n    color: #fff;\n    font-weight: bold;\n    text-shadow: 0 0 2px rgba(0, 0, 0, 0.65);\n}\n\n.nfh-oc-bar > .nfh-oc-bar-button {\n    order: 1;\n    margin-top: 0;\n}\n\n.nfh-oc-bar > .nfh-oc-bar-button:last-of-type {\n    margin-right: 6px;\n}\n\n.nfh-oc-bar > :where(:not(.nfh-oc-bar-label):not(.nfh-oc-bar-button)) {\n    order: 2;\n    flex: 1 1 100%;\n    box-sizing: border-box;\n    margin: 0 8px;\n    padding: 7px 10px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-oc-bar-text {\n    font-size: 13px;\n    line-height: 18px;\n}\n\n.nfh-oc-bar-muted {\n    color: var(--nfh-muted);\n}\n\n.nfh-oc-bar-button {\n    flex: none;\n    box-sizing: border-box;\n    height: 24px;\n    padding: 0 9px;\n    border: 1px solid #111;\n    border-radius: 5px;\n    background: linear-gradient(180deg, #111 0%, #555 25%, #333 60%, #333 78%, #111 100%);\n    color: #eee;\n    text-shadow: 0 0 5px #000;\n    font: 13px "Fjalla One", Arial, sans-serif;\n    letter-spacing: 0.02em;\n    white-space: nowrap;\n    cursor: pointer;\n}\n\n.nfh-oc-bar > :where(:not(.nfh-oc-bar-button)) .nfh-oc-bar-button {\n    border-color: var(--nfh-btn-border);\n    background: var(--nfh-btn-bg-grad);\n    color: var(--nfh-btn-fg);\n    text-shadow: var(--nfh-btn-shadow);\n}\n\n.nfh-oc-bar-button:hover {\n    filter: brightness(1.12);\n}\n\n.nfh-oc-min {\n    padding: 0 4px;\n    color: #ffffff;\n    font-size: 10px;\n    font-weight: 700;\n    line-height: 14px;\n    text-align: center;\n    white-space: nowrap;\n}\n\n.nfh-oc-min--ok {\n    background-color: #2e7d32;\n}\n\n.nfh-oc-min--below {\n    background-color: #c62828;\n}\n\n.nfh-oc-min--filled,\n.nfh-oc-min--weight {\n    background-color: #5f6368;\n}\n\n.nfh-oc-min-weight {\n    font-weight: 400;\n    opacity: 0.85;\n}\n\n.nfh-oc-pick {\n    position: relative;\n    border-radius: 5px;\n}\n\n.nfh-oc-pick--best {\n    box-shadow: 0 0 0 2px #9c4dcc;\n}\n\n.nfh-oc-pick--good {\n    box-shadow: 0 0 0 2px #1976d2;\n}\n\n.nfh-oc-tag {\n    padding: 2px 6px;\n    border-radius: 3px 3px 0 0;\n    color: #ffffff;\n    font-size: 11px;\n    font-weight: 700;\n    line-height: 15px;\n    text-align: center;\n}\n\n.nfh-oc-pick--best > .nfh-oc-tag {\n    background-color: #6a1b9a;\n}\n\n.nfh-oc-pick--good > .nfh-oc-tag {\n    background-color: #1565c0;\n}\n\n.nfh-bp {\n    margin: 10px 0;\n}\n\n.nfh-bp a {\n    color: var(--nfh-link);\n}\n\n.nfh-bp-title {\n    min-width: 0;\n    overflow: hidden;\n    white-space: nowrap;\n    text-overflow: ellipsis;\n}\n\n.nfh-bp-status {\n    font-weight: normal;\n}\n\n.nfh-bp-actions--bare {\n    padding: 0;\n}\n\n.nfh-bp-pad {\n    padding: 8px 10px;\n}\n\n.nfh-bp-table {\n    grid-template-columns: minmax(0, 1fr) auto;\n}\n\n.nfh-bp-block .nfh-facts + .nfh-bp-pad,\n.nfh-bp-block > .nfh-facts {\n    margin: 8px 10px 0;\n}\n\n.nfh-bp-row--settled > * {\n    color: var(--nfh-muted);\n}\n\n.nfh-bp-table:has(.nfh-table__head > :nth-child(3)) {\n    grid-template-columns: minmax(0, 1fr) auto auto;\n}\n\n.nfh-bp-who {\n    line-height: 16px;\n}\n\n.nfh-bp-source,\n.nfh-bp-choice {\n    display: flex;\n    gap: 8px;\n    align-items: flex-start;\n    padding: 6px 0;\n    border-bottom: 1px solid var(--nfh-sep);\n    line-height: 16px;\n    cursor: pointer;\n}\n\n.nfh-bp-source input,\n.nfh-bp-choice input {\n    margin-top: 2px;\n}\n\n.nfh-bp-choices {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 0 18px;\n}\n\n.nfh-bp-choices .nfh-bp-choice {\n    border-bottom: 0;\n}\n\n.nfh-bp-links {\n    display: flex;\n    gap: 14px;\n    padding-bottom: 4px;\n}\n\n.nfh-bp-actions {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 8px 14px;\n    align-items: center;\n    padding: 8px 10px;\n}\n\n.nfh-bp-pad .nfh-bp-actions {\n    padding: 8px 0 0;\n}\n\n.nfh-bp-hint {\n    margin: 6px 0 0;\n    line-height: 16px;\n}\n\n.nfh-bp-mark {\n    display: flex;\n    flex-wrap: wrap;\n    justify-content: space-between;\n    gap: 6px 12px;\n    align-items: center;\n    padding: 8px 0;\n    border-bottom: 1px solid var(--nfh-sep);\n    line-height: 18px;\n}\n\n.nfh-bp-confirm {\n    line-height: 18px;\n}\n\n.nfh-bp-error {\n    color: var(--nfh-danger-fg);\n}\n\n@media (max-width: 600px) {\n    .nfh-bp .torn-btn,\n    .nfh-bp .nfh-btn {\n        min-height: 34px;\n    }\n}\n\n.nfh-script-panel {\n    margin: 10px 0;\n}\n\n.nfh-script-panel__version {\n    margin-left: 6px;\n    color: #c8c8c8;\n    font-weight: normal;\n    text-shadow: none;\n}\n\n.nfh-script-panel__update {\n    flex-direction: row;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px 10px;\n}\n\n.nfh-script-panel__links {\n    gap: 14px;\n}\n\n.nfh-script-panel__optin {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px 10px;\n    margin-top: 8px;\n    padding: 7px 10px;\n    border: 1px solid var(--nfh-info-mark);\n    border-radius: 5px;\n    background: var(--nfh-row-bg);\n    color: var(--nfh-fg);\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-script-panel__optin[hidden] {\n    display: none;\n}\n\n.nfh-script-panel__optin-badge {\n    display: inline-block;\n    padding: 1px 7px;\n    border: 1px solid var(--nfh-info-mark);\n    border-radius: 999px;\n    background: var(--nfh-info-bg);\n    color: var(--nfh-info-fg);\n    font-size: 11px;\n    font-weight: bold;\n    white-space: nowrap;\n}\n\n.nfh-script-panel__optin-text {\n    flex: 1 1 220px;\n}\n\n.nfh-script-panel__optin-link {\n    color: var(--nfh-link);\n    font-weight: bold;\n    text-decoration: none;\n    white-space: nowrap;\n}\n\n.nfh-script-panel__optin-link:hover,\n.nfh-script-panel__optin-link:focus-visible {\n    text-decoration: underline;\n}\n\n.nfh-debug-dialog {\n    width: min(640px, 100%);\n}\n\n.nfh-debug-text {\n    height: 280px;\n    font: 11px/15px Consolas, Menlo, monospace;\n    white-space: pre;\n}\n\n.nfh-debug-reference {\n    display: inline-block;\n    width: 90px;\n    min-height: 24px;\n    padding: 2px 6px;\n    font-weight: bold;\n    letter-spacing: 0.08em;\n    color: var(--nfh-fg) !important;\n    -webkit-text-fill-color: var(--nfh-fg);\n}\n\n.nfh-debug-actions {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    justify-content: flex-end;\n    gap: 10px 14px;\n}\n\n.nfh-debug-status {\n    flex: 1 1 auto;\n    color: var(--nfh-fg);\n}\n\n.nfh-oc-tag > .nfh-oc-flag {\n    margin: 2px -6px -2px;\n}\n\n.nfh-oc-flags {\n    display: flex;\n    flex-direction: column;\n}\n\n.nfh-oc-flag {\n    display: block;\n    padding: 0 4px;\n    color: #ffffff;\n    font-size: 10px;\n    font-weight: 700;\n    line-height: 14px;\n    text-align: center;\n    white-space: nowrap;\n}\n\n.nfh-oc-flag--unqualified {\n    background-color: #b71c1c;\n}\n\n.nfh-oc-flag--unproductive {\n    background-color: #8a5300;\n}\n\n.nfh-oc-flag--underlevel {\n    background-color: #1565c0;\n}\n\n.nfh-oc-bar-warning {\n    color: var(--nfh-low);\n}\n\n.nfh-oc-staff {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px;\n}\n\n.nfh-oc-bar > .nfh-oc-staff-panel {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    padding: 0;\n    border: 0;\n    background: none;\n}\n\n.nfh-oc-settings-group {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 8px 14px;\n    padding: 0 10px 8px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-oc-settings-heading {\n    flex: 1 1 100%;\n    display: flex;\n    align-items: center;\n    min-height: 30px;\n    margin: 0 -10px;\n    padding: 0 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n    background: var(--nfh-sub-bg);\n    color: var(--nfh-sub-fg);\n    font: bold 13px Arial, Helvetica, sans-serif;\n}\n\n.nfh-oc-settings-group > :first-child:not(.nfh-oc-settings-heading) {\n    margin-top: 8px;\n}\n\n.nfh-oc-link-button {\n    padding: 0;\n    border: none;\n    background: none;\n    color: var(--nfh-link);\n    font: inherit;\n    cursor: pointer;\n}\n\n.nfh-oc-link-button:hover {\n    text-decoration: underline;\n}\n\n.nfh-oc-staff-option {\n    display: inline-flex;\n    align-items: center;\n    gap: 5px;\n}\n\n.nfh-oc-staff-option .nfh-oc-flag {\n    border-radius: 3px;\n}\n\n.nfh-oc-staff-number {\n    width: 56px;\n    height: 26px;\n    box-sizing: border-box;\n    padding: 0 6px;\n    border: 1px solid var(--nfh-input-border);\n    border-radius: 4px;\n    background: var(--nfh-input-bg);\n    color: var(--nfh-fg);\n    font: inherit;\n}\n\n.nfh-oc-spawn {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px;\n}\n\n.nfh-oc-bar-button:disabled {\n    opacity: 0.6;\n    cursor: default;\n}\n\n.nfh-connect-banner,\n.nfh-connect-note {\n    --nfh-connect-bg: var(--nfh-warning-bg);\n    --nfh-connect-mark: var(--nfh-warning-mark);\n    --nfh-connect-fg: var(--nfh-warning-fg);\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px 12px;\n    background: var(--nfh-connect-bg);\n    color: var(--nfh-connect-fg);\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-connect-banner::before,\n.nfh-connect-note::before {\n    content: "!";\n    align-self: stretch;\n    display: flex;\n    flex: none;\n    align-items: center;\n    justify-content: center;\n    width: 34px;\n    background: var(--nfh-connect-mark);\n    color: #fff;\n    font-weight: bold;\n}\n\n.nfh-connect-banner {\n    position: relative;\n    z-index: 99999;\n    min-height: 40px;\n    padding: 0 40px 0 0;\n    border-bottom: 1px solid var(--nfh-connect-mark);\n    font-size: 13px;\n}\n\n.nfh-connect-banner--danger {\n    --nfh-connect-bg: var(--nfh-danger-bg);\n    --nfh-connect-mark: var(--nfh-danger-mark);\n    --nfh-connect-fg: var(--nfh-danger-fg);\n}\n\n.nfh-connect-banner--ok {\n    --nfh-connect-bg: var(--nfh-success-bg);\n    --nfh-connect-mark: var(--nfh-success-mark);\n    --nfh-connect-fg: var(--nfh-success-fg);\n}\n\n.nfh-connect-banner--ok::before {\n    content: "✓";\n}\n\n.nfh-connect-text {\n    flex: 0 1 auto;\n    padding: 8px 0;\n}\n\n.nfh-connect-error {\n    display: block;\n    font-weight: bold;\n}\n\n.nfh-connect-banner .torn-btn,\n.nfh-connect-banner a.torn-btn {\n    flex: 0 0 auto;\n    text-decoration: none;\n}\n\n.nfh-connect-manual,\n.nfh-connect-note-link {\n    padding: 0;\n    border: 0;\n    background: none;\n    color: inherit;\n    font: inherit;\n    text-decoration: underline;\n    white-space: nowrap;\n    cursor: pointer;\n}\n\n.nfh-connect-dismiss {\n    position: absolute;\n    top: 50%;\n    right: 8px;\n    transform: translateY(-50%);\n    padding: 4px;\n    border: 0;\n    background: none;\n    color: inherit;\n    font-size: 20px;\n    line-height: 1;\n    cursor: pointer;\n}\n\n.nfh-connect-note {\n    margin: 6px 0;\n    padding-right: 10px;\n    border: 1px solid var(--nfh-connect-mark);\n    border-radius: 5px;\n    overflow: hidden;\n}\n\n.nfh-connect-note > span {\n    padding: 7px 0;\n}\n\n.nfh-rt {\n    margin-top: 6px;\n        font-family: Arial, Helvetica, sans-serif;\n}\n\n.nfh-rt[hidden] {\n    display: none;\n}\n\n.nfh-rt-head {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: 8px;\n    min-height: 30px;\n    padding: 0 6px 0 10px;\n    background: linear-gradient(180deg, #555 0%, #333 100%);\n    color: #fff;\n}\n\n.nfh-rt-head .nfh-rt-muted {\n    color: #c8c8c8;\n}\n\n.nfh-rt-head .nfh-cw-chip {\n    border-color: #666;\n    background: rgba(255, 255, 255, 0.08);\n    color: #e6e6e6;\n}\n\n.nfh-rt-head .nfh-cw-chip.is-armed {\n    border-color: #5c8c14;\n    background: #263519;\n    color: #d3eaa9;\n}\n\n.nfh-rt [data-region="list"]:not(:empty) {\n    padding: 8px;\n}\n\n.nfh-rt [data-region][hidden] {\n    display: none;\n}\n\n\n\n.nfh-rt-settings input[type="range"] {\n    width: 90px;\n    vertical-align: middle;\n}\n\n.nfh-rt-who {\n    display: inline-flex;\n    align-items: center;\n    gap: 4px;\n    position: relative;\n}\n\n.nfh-rt-bsp {\n    padding: 0 4px;\n    border: 1px solid var(--nfh-border);\n    border-radius: 3px;\n    color: var(--nfh-text);\n    font-size: 11px;\n    line-height: 1.4;\n}\n\n.nfh-rt-toast {\n    font-family: Arial, Helvetica, sans-serif;\n    position: fixed;\n    left: 16px;\n    bottom: 16px;\n    z-index: 999999;\n    width: min(360px, calc(100vw - 32px));\n    margin: 0;\n    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);\n}\n\n.nfh-rt-toast-body {\n    display: flex;\n    flex-direction: column;\n    align-items: stretch;\n    gap: 8px;\n    padding: 8px;\n}\n\n.nfh-rt-toast-body .nfh-rt-actions {\n    justify-content: flex-end;\n}\n\n.nfh-rt-toast--bottom-right,\n.nfh-rt-toast--middle-right,\n.nfh-rt-toast--top-right {\n    left: auto;\n    right: 16px;\n}\n\n.nfh-rt-toast--top-left,\n.nfh-rt-toast--top-center,\n.nfh-rt-toast--top-right {\n    bottom: auto;\n    top: 16px;\n}\n\n.nfh-rt-toast--middle-left,\n.nfh-rt-toast--middle-right {\n    bottom: auto;\n    top: 50%;\n    transform: translateY(-50%);\n}\n\n.nfh-rt-toast--bottom-center,\n.nfh-rt-toast--top-center {\n    left: 50%;\n    transform: translateX(-50%);\n}\n\n.nfh-rt-toast-text {\n    min-width: 0;\n}\n\n.nfh-rt-title {\n    font-weight: 700;\n}\n\n.nfh-rt-muted,\n.nfh-rt-held {\n    color: var(--nfh-cw-muted);\n}\n\n.nfh-rt-held.is-mine {\n    color: var(--nfh-cw-accent);\n    font-weight: 700;\n}\n\n.nfh-rt-list {\n    margin: 0;\n    padding: 0;\n    list-style: none;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    overflow: hidden;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-rt-row {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 4px 12px;\n    min-height: 26px;\n    padding: 6px 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n}\n\n.nfh-rt-row:last-child {\n    border-bottom: 0;\n}\n\n.nfh-rt-main {\n    flex: 1 1 160px;\n    min-width: 0;\n}\n\n.nfh-rt .nfh-rt-name {\n    font-weight: 700;\n}\n\n.nfh-rt-tag {\n    color: var(--nfh-cw-muted);\n    font-size: 11px;\n}\n\n.nfh-rt-left {\n    font-variant-numeric: tabular-nums;\n    font-weight: 700;\n}\n\n.nfh-rt-row.is-ending .nfh-rt-left {\n    color: var(--nfh-cw-warn);\n}\n\n.nfh-rt-actions {\n    display: inline-flex;\n    gap: 6px;\n}\n\n.nfh-rt .nfh-rt-attack,\n.nfh-rt .nfh-rt-attack:hover {\n    color: var(--nfh-btn-fg);\n    text-decoration: none;\n}\n\n.nfh-rt-row.is-done {\n    background: var(--nfh-row-alt-bg);\n    color: var(--nfh-muted);\n}\n\n.nfh-rt-row.is-taken .nfh-rt-attack {\n    box-shadow: none;\n}\n\n.nfh-rt-warn,\n.nfh-rt-error {\n    flex-basis: 100%;\n    padding: 6px 10px;\n    border: 1px solid var(--nfh-warning-mark);\n    border-radius: 5px;\n    background: var(--nfh-warning-bg);\n    color: var(--nfh-warning-fg);\n}\n\n.nfh-rt-error {\n    margin-top: 8px;\n}\n\n.nfh-rt-warn .nfh-cw-btn {\n    margin-left: 6px;\n    text-decoration: none;\n}\n\n.nfh-rt-settings .nfh-cw-settings-row + .nfh-cw-settings-row {\n    margin-top: 6px;\n}\n\n.nfh-mt {\n    margin: 0 0 10px;\n}\n\n.nfh-mt > :not(.nfh-cw-bar) {\n    margin: 8px 8px 0;\n}\n\n.nfh-mt > :not(.nfh-cw-bar):last-child {\n    margin-bottom: 8px;\n}\n\n.nfh-mt-bar {\n    padding: 3px 6px 3px 10px;\n}\n\n.nfh-mt-title {\n    color: #fff;\n    font-weight: bold;\n    text-shadow: 0 0 2px rgba(0, 0, 0, 0.65);\n}\n\n.nfh-mt-pins {\n    display: flex;\n    flex: 1 1 200px;\n    flex-wrap: wrap;\n    gap: 4px;\n    min-width: 0;\n}\n\n.nfh-mt-chip {\n    max-width: 180px;\n    overflow: hidden;\n    text-overflow: ellipsis;\n}\n\n.nfh-mt-badge {\n    display: inline-block;\n    margin-right: 4px;\n    padding: 0 4px;\n    border: 1px solid var(--nfh-info-mark);\n    border-radius: 3px;\n    background: var(--nfh-info-bg);\n    color: var(--nfh-info-fg);\n    font-size: 10px;\n    font-weight: bold;\n}\n\n.nfh-mt-confirm,\n.nfh-mt-form,\n.nfh-mt-help {\n    padding: 8px 10px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-mt-confirm,\n.nfh-mt-form {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 8px;\n}\n\n.nfh-mt-form input[type="text"] {\n    flex: 1 1 160px;\n    min-width: 0;\n}\n\n.nfh-mt-note {\n    flex-basis: 100%;\n}\n\n.nfh-mt-message {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px 10px;\n    padding: 7px 10px;\n    border: 1px solid var(--nfh-success-mark);\n    border-radius: 5px;\n    background: var(--nfh-success-bg);\n    color: var(--nfh-success-fg);\n}\n\n.nfh-mt-message--warn {\n    border-color: var(--nfh-warning-mark);\n    background: var(--nfh-warning-bg);\n    color: var(--nfh-warning-fg);\n    font-weight: bold;\n}\n\n.nfh-mt-message--error {\n    border-color: var(--nfh-danger-mark);\n    background: var(--nfh-danger-bg);\n    color: var(--nfh-danger-fg);\n    font-weight: bold;\n}\n\n.nfh-mt-help ul {\n    margin: 4px 0 4px 18px;\n    padding: 0;\n    list-style: disc;\n}\n\n.nfh-mt-help li {\n    display: list-item;\n}\n\n.nfh-mt-help code,\n.nfh-mt-help li code {\n    font-family: Consolas, monospace;\n    font-weight: bold;\n}\n\n.nfh-mt-all {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n}\n\n.nfh-mt-search {\n    width: 100%;\n    height: 30px;\n    box-sizing: border-box;\n}\n\n.nfh-mt-section {\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    overflow: hidden;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-mt-section > .nfh-cw-muted {\n    padding: 7px 10px;\n}\n\n.nfh-mt-heading {\n    display: flex;\n    align-items: center;\n    min-height: 30px;\n    padding: 0 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n    background: var(--nfh-sub-bg);\n    color: var(--nfh-sub-fg);\n    font: bold 13px Arial, Helvetica, sans-serif;\n}\n\n.nfh-mt-row {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px 10px;\n    padding: 6px 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n}\n\n.nfh-mt-row:last-child {\n    border-bottom: 0;\n}\n\n.nfh-mt-name {\n    flex: 1 1 140px;\n    min-width: 0;\n    overflow: hidden;\n    font-weight: bold;\n    text-overflow: ellipsis;\n    white-space: nowrap;\n}\n\n.nfh-mt-scope {\n    white-space: nowrap;\n}\n\n.nfh-mt-foot {\n    text-align: right;\n}\n\n.nfh-oci {\n    margin: 0 0 10px;\n}\n\n.nfh-oci-body {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    padding: 8px;\n}\n\n.nfh-oci-mine a,\n.nfh-oci-message a {\n    color: inherit;\n    text-decoration: underline;\n}\n\n.nfh-oci-row {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 4px 10px;\n    min-height: 24px;\n    padding: 6px 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n}\n\n.nfh-oci-row:last-child {\n    border-bottom: 0;\n}\n\n.nfh-oci-who {\n    flex: 0 0 120px;\n    min-width: 0;\n    overflow: hidden;\n    text-overflow: ellipsis;\n    white-space: nowrap;\n}\n\n.nfh-oci-what {\n    flex: 1 1 180px;\n    min-width: 0;\n}\n\n.nfh-oci-foot {\n    padding: 6px 10px;\n    background: var(--nfh-row-alt-bg);\n    font-size: 11px;\n}\n\nli.nfh-oci-row--need {\n    box-shadow: inset 4px 0 0 var(--nfh-warning-mark);\n}\n\nli.nfh-oci-row--retrieve {\n    box-shadow: inset 4px 0 0 var(--nfh-danger-mark);\n}\n\n.nfh-oci-badge {\n    display: inline-block;\n    margin-right: 5px;\n    padding: 0 6px;\n    border: 1px solid;\n    border-radius: 4px;\n    font-size: 11px;\n    font-weight: bold;\n    line-height: 16px;\n    vertical-align: middle;\n}\n\n.nfh-oci-badge--need {\n    border-color: var(--nfh-warning-mark);\n    background: var(--nfh-warning-bg);\n    color: var(--nfh-warning-fg);\n}\n\n.nfh-oci-badge--retrieve {\n    border-color: var(--nfh-danger-mark);\n    background: var(--nfh-danger-bg);\n    color: var(--nfh-danger-fg);\n}\n\n.nfh-oci-fill {\n    clear: both;\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 4px;\n    margin: 6px 0 0;\n    padding: 4px 6px;\n    border-left: none;\n}\n\n.nfh-kr-badge {\n    margin-left: 6px;\n    padding: 0 6px;\n    border: 1px solid transparent;\n    border-radius: 9px;\n    background: none;\n    font: 700 11px/16px Arial, Helvetica, sans-serif;\n    white-space: nowrap;\n    cursor: pointer;\n}\n\n.nfh-kr-badge--low {\n    width: 8px;\n    height: 8px;\n    padding: 0;\n    border-radius: 50%;\n    background-color: #7a7a7a;\n    vertical-align: middle;\n}\n\n.nfh-kr-badge--elevated {\n    border-color: #4a90c2;\n    color: #2b6f9e;\n}\n\nbody.dark-mode .nfh-kr-badge--elevated {\n    color: #8cc4ec;\n}\n\n.nfh-kr-badge--moderate {\n    background-color: #b26a00;\n    color: #fff;\n}\n\n.nfh-kr-badge--high {\n    background-color: #c0392b;\n    color: #fff;\n}\n\n.nfh-kr-away {\n    margin-left: 4px;\n    padding: 0 5px;\n    border: 1px solid var(--nfh-border);\n    border-radius: 9px;\n    background: none;\n    color: var(--nfh-list-key);\n    font: 700 10px/14px Arial, Helvetica, sans-serif;\n    white-space: nowrap;\n    cursor: pointer;\n}\n\n.nfh-kr-away--gone {\n    border-color: #b26a00;\n    color: #8a5300;\n}\n\nbody.dark-mode .nfh-kr-away--gone {\n    color: #f0b44c;\n}\n\n.nfh-kr-detail {\n    margin: 4px 8px 8px;\n}\n\n.nfh-kr-detail-links {\n    display: inline-flex;\n    align-items: center;\n    gap: 8px;\n    margin-left: auto;\n}\n\n.nfh-kr-body {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    padding: 8px;\n}\n\n.nfh-kr-block {\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    overflow: hidden;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-kr-block > * {\n    margin: 0;\n    padding: 6px 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n}\n\n.nfh-kr-block > :last-child {\n    border-bottom: 0;\n}\n\n.nfh-kr-stats,\n.nfh-kr-missed {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 4px 16px;\n}\n\n.nfh-kr-stat--below strong {\n    color: var(--nfh-mid);\n}\n\n.nfh-kr-change--down {\n    color: var(--nfh-mid);\n    font-weight: bold;\n}\n\n.nfh-kr-change--up {\n    color: var(--nfh-good);\n    font-weight: bold;\n}\n\n.nfh-kr-kick {\n    margin: 4px 8px 8px;\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-kr-kick-end {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 8px 12px;\n    padding: 6px 10px;\n}\n\n.nfh-kr-kick-end a:not(.nfh-cw-btn) {\n    color: inherit;\n    text-decoration: underline;\n    white-space: nowrap;\n}\n\n.nfh-kr-kick .nfh-kr-reason {\n    display: block;\n    flex: 1 1 260px;\n    min-width: 0;\n}\n\n.nfh-kr-offer {\n    margin: 0 0 10px;\n}\n\n.nfh-kr-offer-body {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    padding: 8px 10px;\n}\n\n.nfh-kr-offer-body > * {\n    padding: 0;\n    border: 0;\n}\n\n.nfh-kr-field {\n    display: flex;\n    flex-direction: column;\n    gap: 4px;\n}\n\n.nfh-kr-field > span {\n    color: var(--nfh-muted);\n}\n\n.nfh-kr-offer-body textarea {\n    width: 100%;\n    height: auto;\n    box-sizing: border-box;\n    padding: 5px 7px;\n    resize: vertical;\n}\n\n.nfh-kr-return {\n    position: fixed;\n    top: 12px;\n    left: 50%;\n    transform: translateX(-50%);\n    z-index: 999998;\n    max-width: calc(100vw - 32px);\n    margin: 0;\n    font-size: 12px;\n    line-height: 16px;\n    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);\n}\n\n.nfh-kr-slot {\n    outline: 3px solid var(--nfh-warning-mark);\n    outline-offset: 2px;\n    box-shadow: 0 0 12px rgba(176, 125, 10, 0.8);\n}\n\n.nfh-kr-find-note {\n    flex-basis: 100%;\n    font-weight: bold;\n}\n\n.nfh-st-bar {\n    margin: 0 0 8px;\n}\n\n.nfh-st-body {\n    padding: 8px;\n}\n\n.nfh-st-lines {\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    overflow: hidden;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-st-lines > div {\n    padding: 6px 10px;\n    border-bottom: 1px solid var(--nfh-sep);\n}\n\n.nfh-st-lines > div:last-child {\n    border-bottom: 0;\n}\n\n.nfh-st-tags {\n    display: inline-flex;\n    flex-wrap: wrap;\n    gap: 3px;\n    margin-left: 6px;\n    vertical-align: middle;\n}\n\n.nfh-st-tag,\n.nfh-st-lot {\n    display: inline-block;\n    padding: 0 6px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 4px;\n    background: var(--nfh-row-bg);\n    color: var(--nfh-fg);\n    font: bold 11px/16px Arial, Helvetica, sans-serif;\n    white-space: nowrap;\n}\n\n.nfh-st-tag--buy {\n    border-color: var(--nfh-success-mark);\n    background: var(--nfh-success-bg);\n    color: var(--nfh-success-fg);\n}\n\n.nfh-st-tag--sell,\n.nfh-st-lot--sell {\n    border-color: var(--nfh-danger-mark);\n    background: var(--nfh-danger-bg);\n    color: var(--nfh-danger-fg);\n}\n\n.nfh-st-tag--hold,\n.nfh-st-lot--hold,\n.nfh-st-lot--other {\n    font-weight: normal;\n}\n\n.nfh-st-lotline {\n    padding: 2px 8px 4px;\n    line-height: 16px;\n}\n\n.nfh-cw.nfh-st-advice {\n    margin: 6px 8px;\n    padding: 7px 10px;\n    border: 1px solid var(--nfh-block-border);\n    background: var(--nfh-row-bg);\n    box-shadow: none;\n}\n\n.nfh-st-buy strong {\n    color: var(--nfh-good);\n}\n\n.nfh-st-sell strong {\n    color: var(--nfh-low);\n}\n\nul.nfh-st-row--sell,\nul.nfh-st-row--sell + .nfh-st-lotline {\n    box-shadow: inset 4px 0 0 var(--nfh-danger-mark);\n}\n\na.ui-tabs-anchor.nfh-oci-tab-hint {\n    outline: 2px solid #4caf50;\n    outline-offset: -2px;\n    animation: nfh-oci-pulse 1.2s ease-in-out 3;\n}\n\n@keyframes nfh-oci-pulse {\n    50% {\n        outline-color: transparent;\n    }\n}\n\n.nfh-ocf-form {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    padding: 8px 10px;\n    font-size: 12px;\n    line-height: 16px;\n    color: var(--nfh-fg);\n}\n\n.nfh-ocf-field {\n    display: flex;\n    flex-direction: column;\n    gap: 4px;\n}\n\n.nfh-ocf-field > span {\n    color: var(--nfh-muted);\n}\n\n.nfh-ocf-field select,\n.nfh-ocf-field textarea {\n    width: 100%;\n    box-sizing: border-box;\n}\n\n.nfh-ocf-field textarea {\n    height: auto;\n    min-height: 50px;\n    padding: 5px 7px;\n}\n\n.nfh-ocf-quote {\n    padding: 7px 10px;\n    border: 1px solid var(--nfh-info-mark);\n    border-radius: 5px;\n    background: var(--nfh-info-bg);\n    color: var(--nfh-info-fg);\n}\n\n.nfh-ocf-error {\n    padding: 7px 10px;\n    border: 1px solid var(--nfh-danger-mark);\n    border-radius: 5px;\n    background: var(--nfh-danger-bg);\n    color: var(--nfh-danger-fg);\n}\n\n.nfh-ocf-actions {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 8px;\n}\n\n.nfh-ocf-record ul {\n    margin: 4px 0 0;\n    padding-left: 16px;\n    list-style: disc;\n}\n\n.nfh-ocf-flag-btn {\n    padding: 0;\n    border: 0;\n    background: none;\n    color: var(--nfh-link);\n    font: inherit;\n    font-size: 11px;\n    cursor: pointer;\n}\n\n.nfh-ocf-flag-btn:hover {\n    text-decoration: underline;\n}\n\n.nfh-ocf-modal {\n    position: fixed;\n    right: 16px;\n    top: 50%;\n    transform: translateY(-50%);\n    z-index: 100000;\n    width: min(380px, calc(100vw - 32px));\n    max-height: calc(100vh - 32px);\n    overflow-y: auto;\n    border-radius: 5px;\n    background: var(--nfh-gutter);\n    color: var(--nfh-fg);\n    box-shadow: 0 6px 24px rgba(0, 0, 0, 0.45);\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-ocf-modal--placed {\n    right: auto;\n    transform: none;\n}\n\n.nfh-ocf-modal__head {\n    position: sticky;\n    top: 0;\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    min-height: 30px;\n    padding: 0 0 0 10px;\n    background: linear-gradient(180deg, #555 0%, #333 100%);\n    color: #fff;\n    text-shadow: 0 0 2px rgba(0, 0, 0, 0.65);\n    cursor: move;\n    touch-action: none;\n    user-select: none;\n}\n\n.nfh-ocf-modal__head button {\n    width: 34px;\n    height: 30px;\n    border: 0;\n    background: transparent;\n    color: #e0e0e0;\n    font-size: 14px;\n    cursor: pointer;\n}\n\n.nfh-ocf-modal__body {\n    padding: 8px;\n}\n\n.nfh-ocf-modal__body > .nfh-ocf-form {\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-ocf-banner {\n    margin: 0 0 8px;\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-ocf-banner__how {\n    white-space: pre-line;\n}\n\n.nfh-ocf-banner__end {\n    display: flex;\n    align-items: center;\n    gap: 12px;\n    padding: 0 10px;\n}\n\n.nfh-ocf-banner__end a {\n    color: inherit;\n    text-decoration: underline;\n    white-space: nowrap;\n}\n\n.nfh-ocf-banner__end button {\n    padding: 4px;\n    border: 0;\n    background: transparent;\n    color: inherit;\n    font-size: 14px;\n    cursor: pointer;\n}\n\n.nfh-mt-options {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px 14px;\n    padding: 7px 10px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-mt-option {\n    display: inline-flex;\n    align-items: center;\n    gap: 4px;\n    cursor: pointer;\n}\n\n.nfh-mt-fines {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px;\n    padding: 7px 10px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-mt-fines .nfh-mt-heading {\n    min-height: 0;\n    padding: 0 4px 0 0;\n    border: 0;\n    background: none;\n    font-size: 12px;\n}\n\n.nfh-mt-chip--fine {\n    border-color: var(--nfh-danger-mark);\n}\n\n.nfh-mt-chip--match {\n    font-weight: bold;\n}\n\n.nfh-oc-idle {\n    display: flex;\n    justify-content: center;\n    gap: 3px;\n    margin-top: 4px;\n    font-size: 10px;\n    font-weight: 700;\n    line-height: 14px;\n    white-space: nowrap;\n}\n\n.nfh-oc-idle-level,\n.nfh-oc-idle-time {\n    padding: 0 4px;\n    border-radius: 3px;\n    color: #ffffff;\n    cursor: help;\n}\n\n.nfh-oc-idle-level {\n    background-color: #6a3d9a;\n}\n\n.nfh-oc-idle-time--ok {\n    background-color: #5f6368;\n}\n\n.nfh-oc-idle-time--warn {\n    background-color: #8a5300;\n}\n\n.nfh-oc-idle-time--alert {\n    background-color: #b71c1c;\n}\n\n\n#nav-faction [class*="areaRow"]:has(> .nfh-oc-hint) {\n    position: relative;\n}\n\n.nfh-oc-hint {\n    position: absolute;\n    top: 50%;\n    right: 6px;\n    transform: translateY(-50%);\n    padding: 1px 6px;\n    border: 1px solid currentColor;\n    border-radius: 9px;\n    font-size: 10px;\n    line-height: 14px;\n    font-weight: 600;\n    white-space: nowrap;\n    text-decoration: none;\n    pointer-events: auto;\n}\n\n.nfh-oc-hint:hover {\n    text-decoration: none;\n    filter: brightness(1.1);\n}\n\n.nfh-oc-hint--quiet {\n    color: var(--nfh-list-key);\n    border-color: var(--nfh-border);\n}\n\n.nfh-oc-hint--warn {\n    color: #8a5200;\n    background-color: #fff3d6;\n    border-color: #e0a030;\n}\n\nbody.dark-mode .nfh-oc-hint--warn {\n    color: #ffc966;\n    background-color: rgba(224, 160, 48, 0.15);\n    border-color: #b07a1c;\n}\n\n#fly-out-menu-button:has(> .nfh-oc-hint-dot) {\n    position: relative;\n}\n\n.nfh-oc-hint-dot {\n    position: absolute;\n    top: 4px;\n    right: 4px;\n    width: 8px;\n    height: 8px;\n    border-radius: 50%;\n    background-color: #e0a030;\n    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35);\n    pointer-events: none;\n}\n\n[class*="area-mobile"] .nfh-oc-hint__age {\n    display: none;\n}\n\n[class*="spawnDifficulty___"]:has(> .nfh-oc-plan-badge) {\n    position: relative;\n}\n\n.nfh-oc-plan-badge {\n    position: absolute;\n    top: -6px;\n    right: -6px;\n    min-width: 16px;\n    height: 16px;\n    padding: 0 4px;\n    border-radius: 8px;\n    font: 700 10px/16px Arial, Helvetica, sans-serif;\n    text-align: center;\n    color: #fff;\n    pointer-events: none;\n    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.4);\n}\n\n.nfh-oc-plan-badge--spawn {\n    background-color: #d9822b;\n}\n\n.nfh-oc-plan-badge--quiet {\n    background-color: #8a8a8a;\n}\n\n.nfh-oc-plan-badge--ok {\n    background-color: #3c8d40;\n}\n\n.nfh-oc-plan {\n    margin: 8px 0 6px;\n    border-radius: 5px;\n    overflow: hidden;\n    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);\n    background: var(--nfh-gutter);\n    color: var(--nfh-fg);\n    font: 12px/16px Arial, Helvetica, sans-serif;\n}\n\n.nfh-oc-plan__head {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 2px 10px;\n    min-height: 30px;\n    padding: 0 10px;\n    background: linear-gradient(180deg, #555 0%, #333 100%);\n    color: #fff;\n}\n\n.nfh-oc-plan__head strong {\n    text-shadow: 0 0 2px rgba(0, 0, 0, 0.65);\n}\n\n.nfh-oc-plan__head .nfh-oc-plan__muted {\n    color: #c8c8c8;\n}\n\n.nfh-oc-plan__body {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    padding: 8px;\n}\n\n.nfh-oc-plan__list {\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    overflow: hidden;\n    background: var(--nfh-row-bg);\n}\n\n.nfh-oc-plan__muted {\n    color: var(--nfh-muted);\n    font-weight: normal;\n}\n\n.nfh-oc-plan__empty {\n    padding: 7px 10px;\n}\n\n.nfh-oc-plan__row + .nfh-oc-plan__row {\n    border-top: 1px solid var(--nfh-sep);\n}\n\n.nfh-oc-plan__row > summary {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: baseline;\n    gap: 2px 10px;\n    padding: 7px 10px;\n    cursor: pointer;\n    list-style: none;\n}\n\n.nfh-oc-plan__row > summary::-webkit-details-marker {\n    display: none;\n}\n\n.nfh-oc-plan__row > summary::after {\n    content: "▸";\n    margin-left: auto;\n    color: var(--nfh-muted);\n}\n\n.nfh-oc-plan__row[open] > summary::after {\n    content: "▾";\n}\n\n.nfh-oc-plan__symbol {\n    width: 14px;\n    text-align: center;\n    font-weight: bold;\n    color: var(--nfh-muted);\n}\n\n.nfh-oc-plan__name {\n    min-width: 78px;\n    font-weight: bold;\n}\n\n.nfh-oc-plan__verdict {\n    display: inline-flex;\n    align-items: center;\n    padding: 1px 7px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 4px;\n    background: var(--nfh-row-bg);\n    font-size: 11px;\n    font-weight: bold;\n    line-height: 14px;\n}\n\n.nfh-oc-plan__verdict--spawn {\n    border-color: var(--nfh-warning-mark);\n    background: var(--nfh-warning-bg);\n    color: var(--nfh-warning-fg);\n}\n\n.nfh-oc-plan__verdict--ok {\n    border-color: var(--nfh-success-mark);\n    background: var(--nfh-success-bg);\n    color: var(--nfh-success-fg);\n}\n\n.nfh-oc-plan__verdict--wait,\n.nfh-oc-plan__row--quiet .nfh-oc-plan__verdict {\n    color: var(--nfh-muted);\n}\n\n.nfh-oc-plan__summary {\n    color: var(--nfh-muted);\n}\n\n.nfh-oc-plan__why {\n    margin: 0;\n    padding: 6px 10px 8px 34px;\n    border-top: 1px solid var(--nfh-sep);\n    background: var(--nfh-row-alt-bg);\n    color: var(--nfh-muted);\n    list-style: disc;\n}\n\n.nfh-oc-plan__why li {\n    display: list-item;\n    margin: 2px 0;\n}\n\n.nfh-oc-plan__risks > summary {\n    color: var(--nfh-fg);\n}\n\n.nfh-oc-plan__grading {\n    padding: 7px 10px;\n    border: 1px solid var(--nfh-block-border);\n    border-radius: 5px;\n    background: var(--nfh-row-bg);\n    color: var(--nfh-muted);\n    font-size: 11px;\n}\n\n.nfh-oc-plan__for {\n    margin-left: 0.3em;\n    font-weight: normal;\n    font-size: 11px;\n}\n\n\n.nfh-tour-host {\n    z-index: 100001;\n    width: min(340px, calc(100vw - 16px));\n    overflow: visible;\n}\n\n.nfh-tour-host .nfh-tour {\n    margin: 0;\n    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.45);\n}\n\n.nfh-tour-host .nfh-panel__title {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: 8px;\n}\n\n.nfh-tour-host .nfh-panel__tools {\n    display: inline-flex;\n    align-items: center;\n    gap: 4px;\n    white-space: nowrap;\n}\n\n.nfh-tour__count {\n    font-size: 11px;\n    font-weight: normal;\n    color: #e0e0e0;\n}\n\n.nfh-tour__block {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n    padding-bottom: 8px;\n    color: var(--nfh-fg);\n    background: var(--nfh-row-bg);\n    font-size: 12px;\n    line-height: 17px;\n}\n\n.nfh-tour__block > :not(.nfh-block__head):not(.nfh-tour__media) {\n    margin: 0 8px;\n}\n\n.nfh-tour__text p {\n    margin: 0 0 6px;\n}\n\n.nfh-tour__text p:last-child {\n    margin-bottom: 0;\n}\n\n.nfh-tour__text ul,\n.nfh-tour__text ol {\n    margin: 0 0 6px;\n    padding-left: 18px;\n}\n\n.nfh-tour__text li {\n    display: list-item;\n    list-style: disc;\n}\n\n.nfh-tour__text ol li {\n    list-style: decimal;\n}\n\n.nfh-tour__text a {\n    color: var(--nfh-link);\n}\n\n.nfh-tour__media {\n    display: block;\n    width: 100%;\n    height: auto;\n    max-height: 220px;\n    object-fit: contain;\n    background: var(--nfh-label-bg);\n}\n\n.nfh-tour__changed {\n    margin: 8px 8px 0;\n}\n\n.nfh-tour__changed p {\n    margin: 4px 0 0;\n}\n\n.nfh-tour__nav {\n    display: flex;\n    align-items: center;\n    justify-content: flex-end;\n    flex-wrap: wrap;\n    gap: 8px;\n}\n\n.nfh-tour__nav .torn-btn {\n    margin-left: auto;\n}\n\n.nfh-tour__hint {\n    font-size: 11px;\n    color: var(--nfh-muted);\n}\n\n.nfh-tour-ring {\n    position: fixed;\n    z-index: 100000;\n    border: 2px solid var(--nfh-info-mark);\n    border-radius: 6px;\n    box-shadow: 0 0 0 4px rgba(29, 138, 133, 0.25);\n    pointer-events: none;\n}\n\n.nfh-tour-host--sheet {\n    left: 8px !important;\n    right: 8px;\n        bottom: 52px;\n    top: auto !important;\n    width: auto;\n    max-height: 60vh;\n    overflow: auto;\n}\n\n.nfh-tour-host--away {\n    left: 8px;\n    bottom: 8px;\n    width: min(420px, calc(100vw - 16px));\n}\n\n.nfh-tour-host--away .nfh-msg {\n    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);\n}\n\n.nfh-tours-row {\n    margin: 4px 0;\n}\n\n.nfh-tours-chip {\n    display: flex;\n    width: 100%;\n    align-items: center;\n    justify-content: space-between;\n    gap: 6px;\n    min-height: 24px;\n    padding: 2px 8px;\n    border: 1px solid var(--nfh-info-mark);\n    border-radius: 5px;\n    background: var(--nfh-info-bg);\n    color: var(--nfh-info-fg);\n    font: inherit;\n    font-size: 11px;\n    line-height: 16px;\n    text-align: left;\n    cursor: pointer;\n}\n\n.nfh-tours-chip:hover,\n.nfh-tours-chip:focus-visible {\n    filter: brightness(1.08);\n}\n\n.nfh-tours-chip__name {\n    overflow: hidden;\n    text-overflow: ellipsis;\n    white-space: nowrap;\n}\n\n.nfh-tours-chip__count {\n    font-weight: bold;\n    white-space: nowrap;\n}\n\n.nfh-tours-dialog {\n    width: min(520px, 100%);\n    max-height: calc(100vh - 32px);\n    overflow: auto;\n}\n\n.nfh-tours-dialog .nfh-panel__title {\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n}\n\n.nfh-tours-list {\n    margin: 0;\n    padding: 0;\n    list-style: none;\n}\n\n.nfh-tours-list__item {\n    display: flex;\n    flex-direction: column;\n    gap: 4px;\n    padding: 8px;\n    background: var(--nfh-row-bg);\n    color: var(--nfh-fg);\n    border-top: 1px solid var(--nfh-sep);\n    font-size: 12px;\n    line-height: 16px;\n}\n\n.nfh-tours-list__item:first-child {\n    border-top: 0;\n}\n\n.nfh-tours-list__summary,\n.nfh-tours-list__note {\n    color: var(--nfh-fg);\n}\n\n.nfh-tours-list__note p {\n    margin: 0;\n}\n\n.nfh-tours-list__actions {\n    display: flex;\n    align-items: center;\n    flex-wrap: wrap;\n    gap: 10px;\n}\n\n.nfh-tours-settings__row {\n    display: flex;\n    align-items: center;\n    flex-wrap: wrap;\n    gap: 6px;\n    min-height: 30px;\n    padding: 2px 8px;\n    background: var(--nfh-row-bg);\n    color: var(--nfh-fg);\n    font-size: 12px;\n    border-top: 1px solid var(--nfh-sep);\n}\n\n.nfh-tours-settings__status {\n    color: var(--nfh-muted);\n}\n\n.nfh-tour-picker {\n    top: 8px;\n    left: 50%;\n    z-index: 100002;\n    width: min(560px, calc(100vw - 16px));\n    margin: 0;\n    transform: translateX(-50%);\n    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.45);\n}\n\n.nfh-tour-picker__actions {\n    display: flex;\n    align-items: center;\n    justify-content: flex-end;\n    flex-wrap: wrap;\n    gap: 8px;\n}\n\n.nfh-tour-picker__hover {\n    flex: 1 1 200px;\n    min-width: 0;\n    overflow: hidden;\n    color: var(--nfh-fg);\n    font-family: monospace;\n    font-size: 11px;\n    text-overflow: ellipsis;\n    white-space: nowrap;\n}\n\n.nfh-tour-ring--pick {\n    z-index: 100001;\n    border-style: dashed;\n    border-color: var(--nfh-warning-mark);\n    box-shadow: 0 0 0 3px rgba(176, 125, 10, 0.25);\n}\n';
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
    if (hasNativeStorage()) initStorage().then(start2);
    else start2();
  }
  function start2() {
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
      initTours();
    };
    initCapabilities(run);
    onNavigate(run);
    checkCacheUpdates();
  }
  main();
})();
