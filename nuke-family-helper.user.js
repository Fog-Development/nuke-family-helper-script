// ==UserScript==
// @name         Nuke Assistant
// @namespace    https://nuke.family/
// @version      2.27.0
// @description  Making things easier for the Nuke Family. This application will only function properly if you are a Nuke Member who has a site API key generated from https://nuke.family/user
// @author       Fogest <nuke@jhvisser.com>
// @match        https://www.torn.com/factions.php*
// @match        https://www.torn.com/profiles.php*
// @match        https://www.torn.com/hospitalview.php*
// @match        https://www.torn.com/messages.php*
// @match        https://www.torn.com/page.php?sid=stocks*
// @match        https://www.torn.com/page.php?sid=UserList*
// @match        https://www.torn.com/page.php?sid=hof*
// @match        https://www.torn.com/index.php?page=people*
// @match        https://nuke.family/auth/token-generation*
// @icon         data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAAsVBMVEUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAADAgEIBwIJCAILCQMODAQUEQUYFQcaFgcfGgggGwklIAotJgwyKg46MhA8MxBKPxRQRBZgUhthUhthUxt1ZCB9aiOEcCSIdCaQeyihiSyiiS21mjLBpDXFpzbGqDfHqTfIqjjTszrXtzzZuTzlw0DmxEDnxEDpxkHuy0LxzUNZTIHlAAAAD3RSTlMAAh4tMVtig4WRlqvq8v4ZRfBIAAABcElEQVQ4y4VT2ZKCMBBEReTSVhEX8T5BFMVb8/8ftokhJB5b2w9U9VFkMpnRNImSbpiWZRp6SfuGiu0ih2tXPuyy04CChlN+9at1vKFeVf0aVX5Um5Hai+8np470O6fEVxJVIDgQspKBFSGHAMhPKdfhU5/ce8Lv3Sk9+KjzSh0gIQwbEdg8aQI4z/s3MCEcY+6PczpBg/XDRjPLlV2L+a1dTrMmbNpfFyMisGCBRUFHcEuaDsSFsmeBfUFjQNcMIBXCOehHUT84C54ChmYCNyHM+xdCLv254DfA1Cx4xS/DiH2jsBA8WDSggAdUxWJHSPAjVMVkRaoJWuSLYLBrSnRnYTjrqorOGiWxZjWsFYE2ira6wODBAo+BVGz+WAJbfrmtHM1K/twcU3H9qVAcMTBPtI8icGzng1suRo5hWTSQLLlSVYcawVUGrgE+xhrDTAay4avPF6c5ilP6sLc0HjXfF0eunud9X73/l/fP9f8FWPxZz4MGj9YAAAAASUVORK5CYII=
// @run-at       document-end
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_info
// @grant        unsafeWindow
// @connect      nuke.family
// @connect      nuke.test
// @connect      github.com
// @connect      raw.githubusercontent.com
// ==/UserScript==

(() => {
  // src/core/pda-polyfill.js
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
      const __GM_info = {
        script: {},
        scriptHandler: `GMforPDA version ${version}`,
        version
      };
      function __GM_getValue(key, defaultValue) {
        if (!key) throw new TypeError("No key supplied to GM_getValue");
        try {
          const r = localStorage2.getItem(key);
          if (typeof r !== "string") return defaultValue;
          if (r.startsWith("GMV2_"))
            return JSON.parse(r.slice(5)) ?? defaultValue;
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
          if (!text)
            throw new TypeError(
              "No notification text supplied to GM_notification"
            );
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
        if (!details || typeof details !== "object")
          throw new TypeError("Invalid details passed to GM_xmlHttpRequest");
        return { abort: () => abortController.abort() };
      }
      const GM = {
        version,
        info: __GM_info,
        addStyle: __GM_addStyle,
        deleteValue: async (key) => __GM_deleteValue(key),
        getValue: async (key, defaultValue) => __GM_getValue(key, defaultValue),
        listValues: async () => __GM_listValues(),
        notification: __GM_notification,
        setClipboard: __GM_setClipboard,
        setValue: async (key, value) => __GM_setValue(key, value),
        xmlHttpRequest: async (details) => {
          if (!details || typeof details !== "object")
            throw new TypeError("Invalid details passed to GM.xmlHttpRequest");
          const { abortController, prom } = ___coreXmlHttpRequest(details);
          prom.abort = () => abortController.abort();
          return prom;
        }
      };
      Object2.entries({
        GM: Object2.freeze(GM),
        GM_info: Object2.freeze(__GM_info),
        GM_getValue: __GM_getValue,
        GM_setValue: __GM_setValue,
        GM_deleteValue: __GM_deleteValue,
        GM_listValues: __GM_listValues,
        GM_addStyle: __GM_addStyle,
        GM_notification: __GM_notification,
        GM_setClipboard: __GM_setClipboard,
        GM_xmlhttpRequest: __GM_xmlhttpRequest,
        unsafeWindow: window2
      }).forEach(([key, value]) => {
        Object2.defineProperty(window2, key, {
          value,
          writable: false,
          enumerable: true,
          configurable: false
        });
      });
      function ___coreXmlHttpRequest(details) {
        const abortController = new AbortController2();
        const abortSignal = abortController.signal;
        const timeoutController = new AbortController2();
        const timeoutSignal = timeoutController.signal;
        const {
          url: url2,
          method,
          headers,
          timeout,
          data,
          onabort,
          onerror,
          onload,
          onloadend,
          onprogress,
          onreadystatechange,
          ontimeout
        } = details;
        setTimeout(() => timeoutController.abort(), timeout ?? 3e4);
        const prom = new Promise2(async (res, rej) => {
          try {
            if (!url2) rej("No URL supplied");
            abortSignal.addEventListener("abort", () => rej("Request aborted"));
            timeoutSignal.addEventListener(
              "abort",
              () => rej("Request timed out")
            );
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
              if (!e2 || !(e2 instanceof Error))
                e2 = new Error(e2 ?? "Unknown Error");
              if (onerror) return onerror(e2);
              else throw e2;
          }
        });
        return { abortController, prom };
      }
    })(window, Object, DOMException, AbortController, Promise, localStorage);
  }

  // src/editions/nuke/brand.js
  var local = false;
  var url = local ? "http://nuke.test" : "https://nuke.family";
  var BRAND = {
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
      { selector: "#nfh-war-bar", place: "afterend" }
    ],
    // Settings only this edition has (kept in TornPDA's store with the rest).
    settingKeys: ["hiddenShitlistCategories", "nfhShowReputation", "nfhShowActiveContract", "nfhChainWatch", "nfhRetals", "nfhRankedWar", "nfhRsAutoWarned"]
  };

  // src/core/dom.js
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
      const observer7 = new MutationObserver(() => {
        const elm = document.querySelector(selector);
        if (elm) {
          resolve(elm);
          observer7.disconnect();
        }
      });
      observer7.observe(document.body, {
        childList: true,
        subtree: true
      });
    });
  }
  function ensureInjected({
    containerSelector,
    isPresent,
    inject,
    attempts = 12,
    intervalMs = 300
  }) {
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

  // src/core/config.js
  var DEBUG = false;
  var DEBUG_SITE = false;
  var DEFAULT_VERSION = "2.27.0";
  var CURRENT_VERSION = typeof GM_info !== "undefined" && GM_info.script && GM_info.script.version ? GM_info.script.version : DEFAULT_VERSION;
  var API_URL = `${BRAND.url}/api`;
  var TOKEN_GENERATION_URL = BRAND.tokenUrl;
  var UPDATE_URL = BRAND.updateUrl;

  // src/core/log.js
  function LogInfo(...values) {
    if (!DEBUG) return;
    const now = /* @__PURE__ */ new Date();
    console.log(": [//* NFH *\\\\] " + now.toISOString(), ...values);
  }

  // src/core/pages.js
  var PageType = {
    Profile: "Profile",
    RecruitCitizens: "Recruit Citizens",
    HallOfFame: "Hall Of Fame",
    Faction: "Faction",
    FactionArmouryDrug: "Faction Armoury Drugs",
    Company: "Company",
    Competition: "Competition",
    Bounty: "Bounty",
    Search: "Search",
    Hospital: "Hospital",
    Chain: "Chain",
    FactionControl: "Faction Control",
    FactionControlPayday: "Faction Control Per Day",
    FactionControlApplications: "Faction Control Applications",
    FactionCrimes: "Faction Crimes",
    Market: "Market",
    Forum: "Forum",
    ForumThread: "ForumThread",
    ForumSearch: "ForumSearch",
    Abroad: "Abroad",
    Enemies: "Enemies",
    Friends: "Friends",
    PointMarket: "Point Market",
    Properties: "Properties",
    War: "War",
    ChainReport: "ChainReport",
    RWReport: "RWReport",
    TokenPage: "TokenPage",
    Messages: "Messages",
    Stocks: "Stocks",
    FactionNewsletter: "Faction Newsletter",
    FactionControlMembers: "Faction Control Members",
    FactionArmoury: "Faction Armoury"
  };
  var mapPageTypeAddress = {
    [PageType.Profile]: "https://www.torn.com/profiles.php",
    [PageType.RecruitCitizens]: "https://www.torn.com/bringafriend.php",
    [PageType.HallOfFame]: "https://www.torn.com/page.php?sid=hof",
    [PageType.Faction]: "https://www.torn.com/factions.php",
    [PageType.Company]: "https://www.torn.com/joblist.php",
    [PageType.Competition]: "https://www.torn.com/competition.php",
    [PageType.Bounty]: "https://www.torn.com/bounties.php",
    [PageType.Search]: "https://www.torn.com/page.php",
    [PageType.Hospital]: "https://www.torn.com/hospitalview.php",
    [PageType.Chain]: "https://www.torn.com/factions.php?step=your#/war/chain",
    [PageType.Market]: "https://www.torn.com/imarket.php",
    [PageType.Forum]: "https://www.torn.com/forums.php",
    [PageType.ForumThread]: "https://www.torn.com/forums.php#/p=threads",
    [PageType.ForumSearch]: "https://www.torn.com/forums.php#/p=search",
    [PageType.Abroad]: "https://www.torn.com/index.php?page=people",
    [PageType.Enemies]: "https://www.torn.com/blacklist.php",
    [PageType.Friends]: "https://www.torn.com/friendlist.php",
    [PageType.PointMarket]: "https://www.torn.com/pmarket.php",
    [PageType.Properties]: "https://www.torn.com/properties.php",
    [PageType.War]: "https://www.torn.com/war.php",
    [PageType.ChainReport]: "https://www.torn.com/war.php?step=chainreport",
    [PageType.RWReport]: "https://www.torn.com/war.php?step=rankreport",
    [PageType.TokenPage]: TOKEN_GENERATION_URL,
    [PageType.Messages]: "https://www.torn.com/messages.php",
    [PageType.Stocks]: "https://www.torn.com/page.php?sid=stocks"
  };
  var mapPageAddressFragment = {
    [PageType.FactionControl]: "/tab=controls",
    [PageType.FactionArmouryDrug]: "tab=armoury&start=0&sub=drugs",
    [PageType.FactionControlPayday]: "tab=controls&option=pay-day",
    [PageType.FactionControlApplications]: "tab=controls&option=application",
    [PageType.FactionCrimes]: "tab=crimes",
    [PageType.FactionNewsletter]: "option=newsletter",
    [PageType.FactionControlMembers]: "option=members",
    [PageType.FactionArmoury]: "tab=armoury"
  };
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

  // src/core/page-script.js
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

  // src/core/torn-page.js
  function getCookie(name) {
    const match = document.cookie.match(
      new RegExp("(?:^|;\\s*)" + name + "=([^;]*)")
    );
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
    const nameElement = document.querySelector(
      ".info-table > li:first-child > div.user-info-value > span"
    );
    if (nameElement != void 0) {
      const nameMatch = nameElement.innerText.match(/^(.*?)\s*\[/);
      if (nameMatch && nameMatch[1]) {
        return nameMatch[1];
      }
    }
    return null;
  }
  function getFactionId() {
    const factionUrl = document.querySelector(
      ".basic-information .info-table a[href^='/factions.php?step=profile&ID=']"
    );
    if (factionUrl != void 0) {
      const urlParams = new URLSearchParams(factionUrl.href);
      return urlParams.get("ID");
    }
    return null;
  }
  function getProfileFaction() {
    const link = document.querySelector(
      ".basic-information .info-table a[href^='/factions.php?step=profile&ID=']"
    );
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
    return {
      id: id || null,
      name: link.textContent.trim() || null,
      position: position2 || null,
      days: days ? Number(days[1].replace(/,/g, "")) : null
    };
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

  // src/core/torn-action.js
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
      fetch(request3.url, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": type, "X-Requested-With": "XMLHttpRequest" },
        body: request3.body
      }).then((response) => response.text().then((text) => answer({ ok: response.ok, status: response.status, text }))).catch((error) => answer({ ok: false, status: 0, text: String(error && error.message || error) }));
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
      const timer4 = setTimeout(() => {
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
        clearTimeout(timer4);
        document.removeEventListener(RESPONSE, listener);
        resolve(answer);
      }
      document.addEventListener(RESPONSE, listener);
      document.dispatchEvent(new CustomEvent(REQUEST, { detail: JSON.stringify({ id, url: url2, body, json }) }));
    });
  }

  // src/core/storage.js
  var MANAGER_KEYS = ["apiToken", "apiTokenFirstTime", "nfhTokenReturnUrl", "nfhConnectPending"];
  var LOCAL_KEYS = [
    ...BRAND.settingKeys,
    "nfhBatchPay",
    "nfhBatchPayHistory",
    "nfhMailTemplateOptions",
    "nfhOcStaffPrefs",
    "nfhOcWeights",
    "nfhOcHint",
    "nfhOcItemShow",
    "nfhOcFinePanel",
    "nfhPanelPlacement",
    "nfhPanelView",
    "nfhPanelRemember",
    "nfhPanelCollapsed",
    "nfhPanelSectionsOff",
    "nfhFamilyMark",
    "nfhFamilyHospital",
    "nfhTours"
  ];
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
      const value = localStorage.getItem(key);
      return value === null ? void 0 : value;
    } catch (e2) {
      return void 0;
    }
  }
  function legacyWrite(key, value) {
    try {
      if (isManagerKey(key)) GM_setValue(key, value);
      else localStorage.setItem(key, value);
    } catch (e2) {
    }
  }
  function unsavedKeys() {
    try {
      const keys = JSON.parse(localStorage.getItem(UNSAVED_KEY) || "[]");
      return Array.isArray(keys) ? keys : [];
    } catch (e2) {
      return [];
    }
  }
  function setUnsaved(keys) {
    try {
      if (keys.length === 0) localStorage.removeItem(UNSAVED_KEY);
      else localStorage.setItem(UNSAVED_KEY, JSON.stringify(keys));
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
      const timer4 = setTimeout(() => reject(new Error("timed out")), ms);
      Promise.resolve(promise).then(
        (value) => {
          clearTimeout(timer4);
          resolve(value);
        },
        (error) => {
          clearTimeout(timer4);
          reject(error);
        }
      );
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
    const report2 = {
      ...info,
      keys: native ? Object.keys(mirror) : void 0,
      unsaved: info.present ? unsavedKeys() : void 0
    };
    if (native && typeof native.usage === "function") {
      try {
        report2.usage = await withTimeout(native.usage(), LOAD_TIMEOUT_MS);
      } catch (e2) {
        report2.usage = null;
      }
    }
    return report2;
  }

  // src/core/auth.js
  var apiToken = "";
  var RETURN_URL_KEY = "nfhTokenReturnUrl";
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
  var Connection = {
    Connected: "connected",
    // No key stored: never connected, or storage was wiped.
    Missing: "missing",
    // nuke.family answered a call made with the key with "not logged in".
    Rejected: "rejected",
    // Calls are getting no answer at all, and none has got through.
    Unreachable: "unreachable"
  };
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
    const state12 = connectionState();
    if (state12 === lastState) return;
    lastState = state12;
    for (const listener of listeners) {
      try {
        listener(state12);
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
  function takeTokenReturnUrl() {
    const url2 = getValue(RETURN_URL_KEY, "");
    if (!url2) return null;
    setValue(RETURN_URL_KEY, "");
    return url2.startsWith("https://www.torn.com/") ? url2 : null;
  }

  // src/core/api.js
  var SNIPPET_LENGTH = 200;
  function snippet(text) {
    return typeof text === "string" ? text.trim().slice(0, SNIPPET_LENGTH) : null;
  }
  var NoAnswerError = class extends Error {
    constructor(kind2, detail = null, status = null) {
      super(`Request got no usable answer (${kind2})`);
      this.name = "NoAnswerError";
      this.kind = kind2;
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
      GM_xmlhttpRequest({
        ...details,
        onload: resolve,
        onerror: (failure2) => reject(new NoAnswerError("network", failureDetail(failure2))),
        ontimeout: (failure2) => reject(new NoAnswerError("timeout", failureDetail(failure2)))
      });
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
    return parseInt(localStorage.getItem(FAILURES_KEY) || "0", 10) || 0;
  }
  function setUnansweredCalls(count) {
    try {
      if (count > 0) localStorage.setItem(FAILURES_KEY, String(Math.min(count, 9999)));
      else localStorage.removeItem(FAILURES_KEY);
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
    const headers = {
      "X-NFH-Version": CURRENT_VERSION,
      "X-NFH-Client": isPda ? "TornPDA" : "browser"
    };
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
      response = await request({
        method,
        url: API_URL + path,
        headers,
        data: data !== void 0 ? JSON.stringify(data) : void 0
      });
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
    throw new ApiError(
      `API ${method} ${path} failed with status ${response.status}`,
      response.status,
      body,
      parsed ? null : snippet(response.responseText)
    );
  }
  async function pageRequest(path, { method = "GET", data = void 0 } = {}) {
    let reply;
    try {
      reply = await fetch(API_URL + path, {
        method,
        headers: data !== void 0 ? { Accept: "application/json", "Content-Type": "application/json" } : void 0,
        body: data !== void 0 ? JSON.stringify(data) : void 0,
        credentials: "omit"
      });
    } catch (error) {
      throw new NoAnswerError("network", failureDetail(error));
    }
    return readReply({ status: reply.status, responseText: await reply.text() }, method, path);
  }

  // src/core/capabilities.js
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
      const saved2 = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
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
        localStorage.setItem(CACHE_KEY, JSON.stringify({ key, at: Date.now(), family: current.family, features: features2, optionalApiOptIn: optionalApiOptIn2 }));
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
    const ask3 = async () => {
      if (await refreshCapabilities()) ready();
      else if (!current.known && getApiToken()) setTimeout(() => !document.hidden && ask3(), RETRY_MS);
    };
    ask3();
  }

  // src/features/batch-pay/logic.js
  var ACTIONS = {
    add: { option: "addToBalance", verb: "Add", label: "Add to balance" },
    give: { option: "giveMoney", verb: "Give", label: "Give" }
  };
  var ASSETS = {
    money: { sid: "factionsGiveMoney", label: "Money" },
    points: { sid: "factionsGivePoints", label: "Points" }
  };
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
        const row3 = byId.get(member.id) || { id: member.id, name: member.name || null, amount: 0, parts: [] };
        row3.name = row3.name || member.name || null;
        row3.amount += member.amount;
        row3.parts.push({ key: source.key, title: source.title, amount: member.amount });
        byId.set(member.id, row3);
      }
    }
    return [...byId.values()].filter((row3) => row3.amount !== 0).sort((a, b) => b.amount - a.amount || a.id - b.id);
  }
  function item(row3) {
    return { id: row3.id, name: row3.name || null, amount: row3.amount, parts: row3.parts || [], status: "pending" };
  }
  function withNames(run, names) {
    if (!run || !run.items.some((entry) => !entry.name && names.get(entry.id)?.name)) return run;
    return { ...run, items: run.items.map((entry) => entry.name || !names.get(entry.id)?.name ? entry : { ...entry, name: names.get(entry.id).name }) };
  }
  function runFromLink(link, names, now) {
    return {
      id: now,
      created: now,
      origin: "link",
      action: link.action,
      asset: link.asset,
      sources: [],
      items: link.entries.map(([id, amount]) => item({ id, amount, name: names.get(id)?.name }))
    };
  }
  function runFromSources(sources, keys, action, now) {
    const chosen = new Set(keys);
    return {
      id: now,
      created: now,
      origin: "site",
      action,
      asset: "money",
      sources: sources.filter((source) => chosen.has(source.key)).map(({ key, kind: kind2, title, url: url2, total, payout_ids, note }) => ({ key, kind: kind2, title, url: url2, total, payout_ids, note })),
      items: combine(sources, keys).map(item)
    };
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
    return {
      count: run.items.length,
      total,
      paidCount: paid.length,
      paidTotal: paid.reduce((sum, entry) => sum + entry.amount, 0),
      skippedCount: skipped.length,
      leftCount: run.items.length - paid.length - skipped.length
    };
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
    return {
      ...run,
      sources: run.sources.map((source) => results[source.key]?.ok ? { ...source, marked: now } : { ...source, error: results[source.key]?.message || source.error })
    };
  }
  function sourcePayload(sources) {
    return sources.map((source) => source.payout_ids ? { key: source.key, payout_ids: source.payout_ids } : { key: source.key });
  }
  function historyEntry(run, now) {
    const totals = summary(run);
    return {
      id: run.id,
      finished: now,
      origin: run.origin,
      action: run.action,
      asset: run.asset,
      count: totals.paidCount,
      skipped: totals.skippedCount,
      total: totals.paidTotal,
      sources: run.sources.map((source) => ({ title: source.title, marked: !!source.marked }))
    };
  }
  function addToHistory(history3, entry) {
    return [entry, ...(history3 || []).filter((old) => old.id !== entry.id)].slice(0, HISTORY_LIMIT);
  }

  // src/features/batch-pay/data.js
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

  // src/features/batch-pay/page.js
  var HOST_SELECTOR = "#faction-give-to-user-root";
  function readDepositors(root5 = document) {
    const people = /* @__PURE__ */ new Map();
    const list = root5.querySelector(`${HOST_SELECTOR} [class*="userListWrap___"]`);
    if (!list) return people;
    for (const row3 of list.querySelectorAll("li")) {
      const link = row3.querySelector('a[href*="profiles.php?XID="]');
      const id = Number(link?.getAttribute("href")?.match(/XID=(\d+)/)?.[1]);
      if (!id) continue;
      const name = (link.textContent || "").trim() || (link.getAttribute("aria-label") || "").replace(/^View profile of /, "").trim() || null;
      const inactive = !!row3.querySelector('[class*="inactive___"]');
      people.set(id, { name, inFaction: !inactive });
    }
    return people;
  }

  // src/core/time.js
  function formatDateTime(dateObj) {
    const year = dateObj.getUTCFullYear();
    const month = String(dateObj.getUTCMonth() + 1).padStart(2, "0");
    const day = String(dateObj.getUTCDate()).padStart(2, "0");
    const hours = String(dateObj.getUTCHours()).padStart(2, "0");
    const minutes = String(dateObj.getUTCMinutes()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  }
  function timeSince(dateObj) {
    const seconds = Math.floor((Date.now() - dateObj.getTime()) / 1e3);
    if (seconds < 60) {
      return "just now";
    }
    const intervals = [
      { label: "year", secs: 31536e3 },
      { label: "month", secs: 2592e3 },
      { label: "day", secs: 86400 },
      { label: "hour", secs: 3600 },
      { label: "minute", secs: 60 }
    ];
    for (const interval of intervals) {
      const count = Math.floor(seconds / interval.secs);
      if (count >= 1) {
        return count === 1 ? `${count} ${interval.label} ago` : `${count} ${interval.label}s ago`;
      }
    }
    return "just now";
  }
  function parseApiUtcDate(value) {
    if (!value) return null;
    return /* @__PURE__ */ new Date(value.replace(" ", "T") + "Z");
  }

  // src/features/batch-pay/view.js
  var e = escapeHtml;
  var MARKS = { danger: "!", warning: "!", info: "i", success: "\u2713" };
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
    return `<span class="nfh-muted">${entry.parts.map((part2) => `${e(part2.title)} ${e(formatAmount(part2.amount))}`).join(" \xB7 ")}</span>`;
  }
  function memberTable(rows2, run, people, statusCell) {
    const asset = run?.asset || "money";
    return `<div class="nfh-table nfh-bp-table" role="table">
    <div class="nfh-table__head" role="row"><span role="columnheader">Member</span><span role="columnheader" class="nfh-num">${asset === "points" ? "Points" : "Amount"}</span>${statusCell ? '<span role="columnheader">Status</span>' : ""}</div>
    ${rows2.map(
      (entry) => `<div class="nfh-bp-row${statusCell && entry.status !== "pending" ? " nfh-bp-row--settled" : ""}" role="row">
        <span role="cell" class="nfh-bp-who">${who(entry)}${outsideTag(entry, people)}<br>${parts(entry)}</span>
        <span role="cell" class="nfh-num">${e(formatAmount(entry.amount, asset))}</span>
        ${statusCell ? `<span role="cell">${statusCell(entry)}</span>` : ""}
      </div>`
    ).join("")}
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
    <div class="nfh-fact"><span class="nfh-fact__label">Action</span><span>${e(ACTIONS[run.action].label)} \xB7 ${e(ASSETS[run.asset].label)}</span></div>
    <div class="nfh-fact"><span class="nfh-fact__label">Paid</span><span><b>${totals.paidCount}</b> of ${totals.count} \xB7 ${e(formatAmount(totals.paidTotal, run.asset))} of ${e(formatAmount(totals.total, run.asset))}</span></div>
    ${totals.skippedCount ? `<div class="nfh-fact"><span class="nfh-fact__label">Skipped</span><span>${totals.skippedCount}</span></div>` : ""}
  </div>`;
  }
  function linkBlock(state12) {
    const { link } = state12;
    if (!link) return "";
    if (link.error) return msg("danger", `<b>This batch pay link can't be used.</b> ${e(link.error)}`);
    const total = link.entries.reduce((sum, [, amount]) => sum + amount, 0);
    const rows2 = link.entries.map(([id, amount]) => ({ id, amount, name: state12.people.get(id)?.name, parts: [] }));
    return block(
      "From the link",
      `${link.entries.length} ${link.entries.length === 1 ? "member" : "members"} \xB7 ${e(formatAmount(total, link.asset))}`,
      `<div class="nfh-bp-pad">
      <div class="nfh-row"><span class="nfh-row__label">Action</span><span class="nfh-row__value">${e(ACTIONS[link.action].label)} \xB7 ${e(ASSETS[link.asset].label)}</span></div>
    </div>
    <div class="nfh-bp-actions"><button type="button" class="torn-btn" data-nfh-bp="start-link">Pay this list</button></div>
    ${memberTable(rows2, link, state12.people)}`
    );
  }
  function sourcesBlock(state12) {
    const site = state12.site;
    if (site.loading) return block("Payouts waiting", "", '<div class="nfh-bp-pad nfh-muted">Loading\u2026</div>');
    if (!site.asked) {
      if (state12.link && state12.siteAvailable) {
        return `<div class="nfh-bp-actions nfh-bp-actions--bare"><button type="button" class="nfh-btn" data-nfh-bp="load-site">Show payouts waiting on ${e(BRAND.site)}</button></div>`;
      }
      return state12.link ? "" : msg("info", "Open a batch pay link to pay a list of members here.");
    }
    if (!site.sources.length) return msg("info", `No payouts waiting on ${e(BRAND.site)}.`);
    const rows2 = combine(site.sources, [...state12.picked]);
    const total = rows2.reduce((sum, row3) => sum + row3.amount, 0);
    const choices = site.sources.map(
      (source) => `<label class="nfh-bp-source">
        <input type="checkbox" data-nfh-bp-source="${e(source.key)}"${state12.picked.has(source.key) ? " checked" : ""}>
        <span><b>${e(source.title)}</b> \xB7 ${e(formatAmount(source.total))} \xB7 ${source.members.length} ${source.members.length === 1 ? "member" : "members"}
        <a href="${e(source.url)}" target="_blank" rel="noopener">Report</a>${source.note ? `<br><span class="nfh-muted">${e(source.note)}</span>` : ""}</span>
      </label>`
    ).join("");
    const action = Object.entries(ACTIONS).map(
      ([key, spec]) => `<label class="nfh-bp-choice"><input type="radio" name="nfh-bp-action" value="${key}" data-nfh-bp-action${state12.action === key ? " checked" : ""}> ${e(spec.label)}</label>`
    ).join("");
    return block(
      "Payouts waiting",
      `${site.sources.length} on ${e(BRAND.site)}`,
      `<div class="nfh-bp-pad">
      <div class="nfh-bp-links"><button type="button" class="nfh-link-btn" data-nfh-bp="pick-all">Select all</button> <button type="button" class="nfh-link-btn" data-nfh-bp="pick-none">Select none</button></div>
      ${choices}
      <div class="nfh-bp-choices" role="radiogroup" aria-label="How to pay">${action}</div>
    </div>
    <div class="nfh-bp-actions"><button type="button" class="torn-btn" data-nfh-bp="start-site"${rows2.length ? "" : " disabled"}>Pay ${rows2.length} ${rows2.length === 1 ? "member" : "members"} \xB7 ${e(formatAmount(total))}</button></div>
    ${rows2.length ? memberTable(rows2, null, state12.people) : '<div class="nfh-bp-pad nfh-muted">Pick at least one payout.</div>'}`
    );
  }
  function payButton(state12, run) {
    const entry = nextItem(run);
    if (!entry) return "";
    const problem = state12.problem;
    if (problem && problem.unclear) {
      return `${msg("warning", `<b>Torn didn't give a clear answer for ${e(entry.name || entry.id)}.</b> ${e(problem.message)} Check their balance in Torn's list before going on.`)}
      <div class="nfh-bp-actions"><button type="button" class="torn-btn" data-nfh-bp="was-paid">It was paid</button> <button type="button" class="nfh-link-btn" data-nfh-bp="not-paid">It wasn't: try again</button></div>`;
    }
    const wait2 = waitLeft(state12.lastAt, Date.now());
    const label = state12.paying ? "Sending\u2026" : payLabel(run, entry);
    return `${problem ? msg("danger", `<b>Not paid.</b> ${e(problem.message)}`) : ""}
    <div class="nfh-bp-actions">
      <button type="button" class="torn-btn nfh-bp-pay" data-nfh-bp="pay"${state12.paying || wait2 ? " disabled" : ""}>${e(label)}</button>
      <button type="button" class="nfh-link-btn" data-nfh-bp="skip"${state12.paying ? " disabled" : ""}>Skip ${e(entry.name || "this member")}</button>
    </div>
    <p class="nfh-bp-hint nfh-muted">One payment per click. Your progress is saved after each one, so you can leave and come back.</p>`;
  }
  function discardControl(state12, label) {
    return state12.confirm === "discard" ? `<span class="nfh-bp-confirm">Throw away this run? Payments already sent stay sent. <button type="button" class="nfh-link-btn" data-nfh-bp="discard-yes">Discard</button> \xB7 <button type="button" class="nfh-link-btn" data-nfh-bp="confirm-no">Keep</button></span>` : `<button type="button" class="nfh-link-btn" data-nfh-bp="discard">${e(label)}</button>`;
  }
  function runBlock(state12, run) {
    return block(
      "Paying",
      `started ${e(formatDateTime(new Date(run.created)))} TCT`,
      `${facts(run)}
    <div class="nfh-bp-pad">${payButton(state12, run)}</div>
    ${memberTable(run.items, run, state12.people, statusTag(nextItem(run)))}
    <div class="nfh-bp-actions">${discardControl(state12, "Discard this run")}</div>`
    );
  }
  function mailSection(state12, run) {
    if (!run.sources.length) return "";
    if (!state12.site.canMail) return "";
    const mail = run.mail;
    const body = mail ? msg("success", `<b>Template saved: ${e(mail.name)}.</b> Pick it in the mail bar on the faction newsletter, or <a href="${e(mail.url)}" target="_blank" rel="noopener">open it on ${e(BRAND.site)}</a>.`) : `${state12.mailError ? msg("danger", e(state12.mailError)) : ""}<p class="nfh-bp-hint">A faction mail with a section for each payout, ready to send from the newsletter.</p>
       <div class="nfh-bp-actions"><button type="button" class="torn-btn" data-nfh-bp="mail"${state12.mailing ? " disabled" : ""}>${state12.mailing ? "Saving\u2026" : "Make a mail template"}</button></div>`;
    return block("Faction mail", "", `<div class="nfh-bp-pad">${body}</div>`);
  }
  function markRow(state12, source) {
    const status = source.marked ? '<span class="nfh-tag nfh-tag--success">Marked paid</span>' : `<span class="nfh-tag">Not marked</span>${source.error ? ` <span class="nfh-bp-error">${e(source.error)}</span>` : ""}`;
    const confirm2 = state12.confirm === `mark:${source.key}`;
    const action = source.marked ? "" : confirm2 ? `<span class="nfh-bp-confirm">Have you sent the revive pay mail? Marking it paid empties the payout list and ${e(BRAND.site)} keeps no copy of it. <button type="button" class="nfh-link-btn" data-nfh-bp="mark-yes" data-nfh-bp-key="${e(source.key)}">Yes, mark paid</button> \xB7 <button type="button" class="nfh-link-btn" data-nfh-bp="confirm-no">Not yet</button></span>` : `<button type="button" class="nfh-btn" data-nfh-bp="mark" data-nfh-bp-key="${e(source.key)}"${state12.marking ? " disabled" : ""}>Mark paid</button>`;
    return `<div class="nfh-bp-mark"><span><b>${e(source.title)}</b> \xB7 ${e(formatAmount(source.total))} <a href="${e(source.url)}" target="_blank" rel="noopener">Report</a><br>${status}</span><span>${action}</span></div>`;
  }
  function markSection(state12, run) {
    if (!run.sources.length) return "";
    const left = unmarked(run);
    const all = left.length > 1 ? state12.confirm === "mark-all" ? `<span class="nfh-bp-confirm">This includes revive pay. Have you sent the revive pay mail? Marking it paid empties the payout list and ${e(BRAND.site)} keeps no copy of it. <button type="button" class="nfh-link-btn" data-nfh-bp="mark-all-yes">Yes, mark all paid</button> \xB7 <button type="button" class="nfh-link-btn" data-nfh-bp="confirm-no">Not yet</button></span>` : `<button type="button" class="torn-btn" data-nfh-bp="mark-all"${state12.marking ? " disabled" : ""}>${state12.marking ? "Marking\u2026" : "Mark all paid"}</button>` : "";
    return block(
      `Mark paid on ${BRAND.site}`,
      left.length ? `${left.length} left` : "All marked",
      `<div class="nfh-bp-pad">
      ${left.length ? `<p class="nfh-bp-hint">Marking a report paid locks it and tells its members. This run stays saved in the script, so you can send the mail first and come back here to mark it.</p>` : ""}
      ${run.sources.map((source) => markRow(state12, source)).join("")}
      ${all ? `<div class="nfh-bp-actions">${all}</div>` : ""}
    </div>`
    );
  }
  function doneBlocks(state12, run) {
    const totals = summary(run);
    const finish2 = state12.confirm === "finish" ? `<span class="nfh-bp-confirm">Finish without marking ${unmarked(run).length} paid? <button type="button" class="nfh-link-btn" data-nfh-bp="finish-yes">Finish</button> \xB7 <button type="button" class="nfh-link-btn" data-nfh-bp="confirm-no">Keep</button></span>` : `<button type="button" class="torn-btn" data-nfh-bp="finish">Finish</button>`;
    return [
      msg(
        "success",
        `<b>Paid ${totals.paidCount} ${totals.paidCount === 1 ? "member" : "members"} \xB7 ${e(formatAmount(totals.paidTotal, run.asset))}.</b>${totals.skippedCount ? ` ${totals.skippedCount} skipped.` : ""}`
      ),
      totals.skippedCount ? msg("warning", `<b>${totals.skippedCount} skipped.</b> Pay them by hand before marking anything paid.`) : "",
      mailSection(state12, run),
      markSection(state12, run),
      block("This run", "", `${facts(run)}${memberTable(run.items, run, state12.people, statusTag(null))}<div class="nfh-bp-actions">${finish2}</div>`)
    ].join("");
  }
  function historyBlock(state12) {
    if (!state12.history.length) return "";
    const open = state12.historyOpen;
    return `<div class="nfh-block nfh-bp-block">
    <button type="button" class="nfh-block__head nfh-block__head--toggle" aria-expanded="${open}" data-nfh-bp="history">Recent runs <span class="nfh-block__meta">${state12.history.length}</span></button>
    ${open ? state12.history.map(
      (entry) => `<div class="nfh-row nfh-row--wide-label"><span class="nfh-row__label">${e(formatDateTime(new Date(entry.finished)))} TCT</span><span class="nfh-row__value">${entry.count} paid \xB7 ${e(formatAmount(entry.total, entry.asset))}${entry.skipped ? ` \xB7 ${entry.skipped} skipped` : ""}${entry.sources.length ? `<br><span class="nfh-muted">${entry.sources.map((source) => `${e(source.title)}${source.marked ? "" : " (not marked)"}`).join(" \xB7 ")}</span>` : ""}</span></div>`
    ).join("") : ""}
  </div>`;
  }
  function titleStatus(state12) {
    const run = state12.run;
    if (!run) return "";
    const totals = summary(run);
    if (!isFinished(run)) return `Paying: ${totals.paidCount} of ${totals.count} paid`;
    const left = unmarked(run).length;
    return left ? `${left} still to mark paid` : "Done: finish the run";
  }
  function renderTitle(state12) {
    const status = state12.open ? "" : titleStatus(state12);
    return `<span class="nfh-bp-title">Batch pay${status ? ` <span class="nfh-bp-status">\xB7 ${e(status)}</span>` : ""}</span>
    <span class="nfh-panel__tools"><button type="button" class="nfh-btn" data-nfh-bp="toggle" aria-expanded="${state12.open}" aria-controls="nfh-batch-pay-body">${state12.open ? "Hide" : "Show"}</button></span>`;
  }
  function renderBody(state12) {
    const run = state12.run;
    const sections2 = [];
    if (run) {
      if (state12.link && !state12.link.error && !state12.linkMatches) {
        sections2.push(msg("warning", "<b>This link has a different list from your unfinished run.</b> Finish or discard the run below first, then open the link again."));
      }
      sections2.push(isFinished(run) ? doneBlocks(state12, run) : runBlock(state12, run));
    } else {
      sections2.push(linkBlock(state12), sourcesBlock(state12));
    }
    sections2.push(historyBlock(state12));
    return sections2.filter(Boolean).join("");
  }

  // src/features/batch-pay/index.js
  var PANEL_ID = "nfh-batch-pay";
  var state = null;
  var waitTimer = null;
  var listWatcher = null;
  function freshState() {
    const link = parseLink(location.hash);
    const people = readDepositors();
    const run = withNames(savedRun(), people);
    return {
      link,
      linkMatches: matchesLink(run, link),
      run,
      history: history2(),
      people,
      open: !!link,
      site: { asked: false, loading: false, sources: [], canMail: false },
      picked: /* @__PURE__ */ new Set(),
      action: "add",
      paying: false,
      lastAt: 0,
      problem: null,
      confirm: null,
      marking: false,
      mailing: false,
      mailError: null,
      historyOpen: false
    };
  }
  function panel() {
    return document.getElementById(PANEL_ID);
  }
  function render() {
    const host2 = document.querySelector(HOST_SELECTOR);
    if (!host2 || !state) return;
    state.people = readDepositors();
    state.siteAvailable = siteHasPayouts();
    let box3 = panel();
    if (!box3) {
      box3 = document.createElement("section");
      box3.id = PANEL_ID;
      box3.className = "nfh-panel nfh-bp";
      box3.setAttribute("aria-label", "Batch pay");
      box3.addEventListener("click", onClick);
      box3.addEventListener("change", onChange);
      host2.before(box3);
    }
    box3.innerHTML = `<div class="nfh-panel__title title-black top-round">${renderTitle(state)}</div>${state.open ? `<div class="nfh-panel__body" id="${PANEL_ID}-body">${renderBody(state)}</div>` : ""}`;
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
      const answer = await postTornAction(
        `page.php?sid=${ASSETS[run.asset].sid}`,
        { option: ACTIONS[run.action].option, receiver: entry.id, amount: entry.amount },
        { json: true }
      );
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
    let timer4 = null;
    listWatcher = new MutationObserver(() => {
      clearTimeout(timer4);
      timer4 = setTimeout(() => {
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
    ensureInjected({
      containerSelector: HOST_SELECTOR,
      isPresent: () => !!document.querySelector(HOST_SELECTOR)?.hasAttribute("data-nfh-bp"),
      inject: (host2) => {
        host2.setAttribute("data-nfh-bp", "1");
        watchNames(host2);
        if (panel()) {
          render();
          return;
        }
        state = freshState();
        render();
      }
    });
  }
  var batch_pay_default = {
    name: "Batch pay",
    pages: [PageType.FactionControl],
    init
  };

  // src/core/viewed.js
  var viewed = () => document.visibilityState === "visible" && document.hasFocus();
  var pageInUse = () => BRAND.alertsUnfocused || viewed();

  // src/features/chain-watch/prefs.js
  var STORAGE_KEY = "nfhChainWatch";
  var LEGACY_KEY = "chainWarcher";
  var AlertMode = {
    Always: "always",
    // any active chain
    Watch: "watch",
    // only while the faction has a chain watch set up
    CheckedIn: "checkedin",
    // as Watch, and only once checked in to it
    Off: "off"
  };
  var PACES = { fast: 1e3, normal: 2e3, slow: 4e3 };
  var MAX_ALERT_SECONDS = 299;
  var DEFAULTS = {
    expanded: false,
    alertMode: AlertMode.Always,
    alertSeconds: 150,
    beep: false,
    volume: 0.5,
    color: "#ff0000",
    opacity: 0.2,
    pace: "normal",
    markWall: false,
    dmReminder: true
  };
  function clamp(value, min, max, fallback) {
    const number2 = Number(value);
    if (!Number.isFinite(number2)) return fallback;
    return Math.min(max, Math.max(min, number2));
  }
  function sanitize(raw) {
    const source = raw && typeof raw === "object" ? raw : {};
    return {
      expanded: source.expanded === true,
      alertMode: Object.values(AlertMode).includes(source.alertMode) ? source.alertMode : DEFAULTS.alertMode,
      alertSeconds: Math.round(
        clamp(source.alertSeconds, 1, MAX_ALERT_SECONDS, DEFAULTS.alertSeconds)
      ),
      beep: source.beep === true,
      volume: clamp(source.volume, 0.01, 1, DEFAULTS.volume),
      color: /^#[0-9a-f]{6}$/i.test(source.color) ? source.color : DEFAULTS.color,
      opacity: clamp(source.opacity, 0.05, 1, DEFAULTS.opacity),
      pace: source.pace in PACES ? source.pace : DEFAULTS.pace,
      markWall: source.markWall === true,
      dmReminder: source.dmReminder !== false
    };
  }
  function importLegacy() {
    let legacy;
    try {
      legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || "null");
    } catch (e2) {
      return null;
    }
    if (!legacy || typeof legacy !== "object") return null;
    const period = (Number(legacy.interval) || 1e3) * 2;
    return {
      alertMode: legacy.watchChain === false ? AlertMode.Off : AlertMode.Always,
      alertSeconds: (Number(legacy.minuteAlert) || 0) * 60 + (Number(legacy.secundeAlert) || 0),
      beep: legacy.beepAlert === true,
      volume: legacy.beepVolume,
      color: legacy.color,
      opacity: legacy.opacity,
      pace: period <= 1e3 ? "fast" : period <= 2e3 ? "normal" : "slow",
      markWall: legacy.markWallTargets !== false
    };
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

  // src/features/chain-watch/alert.js
  var FLASH_ID = "nfh-chain-flash";
  var BEEP_MS = 400;
  var BEEP_HZ = 440;
  var MIN_CHAIN_HITS = 25;
  function readChainTimer() {
    const box3 = document.querySelector(".chain-box");
    if (!box3) return null;
    const title = box3.querySelector(".chain-box-title");
    const timeLeft = box3.querySelector(".chain-box-timeleft");
    const count = box3.querySelector(".chain-box-center-stat");
    const match = timeLeft && timeLeft.textContent.trim().match(/^(\d+):(\d{2})$/);
    const hits = count ? count.textContent.replace(/[,\s]/g, "") : "";
    return {
      active: !!title && title.textContent.trim().toLowerCase() === "chain active",
      seconds: match ? Number(match[1]) * 60 + Number(match[2]) : null,
      hits: /^\d+$/.test(hits) ? Number(hits) : null
    };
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
  function updateAlert({ timer: timer4, armed, staleAlert = false, test = false }) {
    const prefs4 = getPrefs();
    const low = armed && !!timer4 && timer4.active && // An unreadable hit count must not silence the alert.
    (timer4.hits === null || timer4.hits >= MIN_CHAIN_HITS) && timer4.seconds !== null && timer4.seconds > 0 && timer4.seconds < prefs4.alertSeconds;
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

  // src/features/chain-watch/data.js
  var LIST_KEY = "nfhChainWatchList";
  var BOARD_KEY = "nfhChainWatchBoard";
  var LIST_TTL_MS = 10 * 60 * 1e3;
  var LIST_RETRY_MS = 60 * 1e3;
  var BOARD_FRESH_MS = 45 * 1e3;
  var BOARD_MAX_AGE_MS = 15 * 60 * 1e3;
  function readJson(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "null");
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
      localStorage.setItem(
        LIST_KEY,
        JSON.stringify({ watches, timestamp: Date.now() })
      );
      return usable(watches);
    } catch (error) {
      LogInfo("Chain watch list fetch failed:", error);
      const watches = cached ? cached.watches : [];
      localStorage.setItem(
        LIST_KEY,
        JSON.stringify({
          watches,
          timestamp: Date.now() - LIST_TTL_MS + LIST_RETRY_MS
        })
      );
      return usable(watches);
    }
  }
  function clearChainWatchCache() {
    localStorage.removeItem(LIST_KEY);
    localStorage.removeItem(BOARD_KEY);
  }
  function cachedBoard(watchId) {
    const cached = readJson(BOARD_KEY);
    if (!cached || !cached.board || cached.board.id !== watchId || Date.now() - cached.timestamp > BOARD_MAX_AGE_MS) {
      return null;
    }
    return cached;
  }
  function remember2(board) {
    localStorage.setItem(
      BOARD_KEY,
      JSON.stringify({ board, timestamp: Date.now() })
    );
    return board;
  }
  async function boardCall(path, options2) {
    return remember2((await api(path, options2)).data);
  }
  function fetchBoard(watchId) {
    return boardCall(`/chain-watch/${watchId}`);
  }
  function claimSlot(watchId, slotIso, wantDmReminder) {
    return boardCall(`/chain-watch/${watchId}/signups`, {
      method: "POST",
      data: { slot_start: slotIso, want_dm_reminder: wantDmReminder }
    });
  }
  function leaveSlot(watchId, slotIso) {
    return boardCall(`/chain-watch/${watchId}/signups?_method=DELETE`, {
      method: "POST",
      data: { slot_start: slotIso }
    });
  }
  function attendanceData(playerId) {
    return playerId ? { source: "userscript", player_id: playerId } : { source: "userscript" };
  }
  function checkIn(watchId, playerId) {
    return boardCall(`/chain-watch/${watchId}/checkin`, {
      method: "POST",
      data: attendanceData(playerId)
    });
  }
  function checkOut(watchId, playerId) {
    return boardCall(`/chain-watch/${watchId}/checkout`, {
      method: "POST",
      data: attendanceData(playerId)
    });
  }
  function respondToPrompt(watchId, checkinId, action) {
    return api(`/chain-watch/${watchId}/checkins/${checkinId}/respond`, {
      method: "POST",
      data: { action }
    });
  }
  async function searchMembers(watchId, query) {
    const result = await api(
      `/chain-watch/${watchId}/members?q=${encodeURIComponent(query)}`
    );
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

  // src/features/chain-watch/timer-logic.js
  var API_CACHE_SECONDS = 10;
  var API_STALE_ALERT_MS = 2e4;
  var API_RETRY_MS = 5e3;
  var API_BACKOFF_MS = 5 * 6e4;
  var MIN_POLL_MS = 1500;
  var MAX_POLL_MS = 15e3;
  function createTimerState() {
    return {
      anchor: null,
      lastFreshAt: 0,
      mode: "dom",
      apiFailing: false,
      firstFailAt: 0,
      nextPollAt: 0,
      inFlight: false,
      cacheSeconds: API_CACHE_SECONDS,
      blockedUntil: 0
    };
  }
  function recordDomReading(state12, domTimer, now) {
    state12.mode = "dom";
    state12.apiFailing = false;
    state12.firstFailAt = 0;
    state12.nextPollAt = 0;
    if (domTimer !== null) {
      state12.anchor = {
        active: !!domTimer.active,
        seconds: domTimer.seconds,
        hits: domTimer.hits,
        capturedAt: now
      };
      state12.lastFreshAt = now;
    }
    return state12;
  }
  function wantsApiMode(state12, { armed, hasWatch = false, hasToken = true } = {}) {
    return !!armed && !!hasToken && (!!hasWatch || !!state12.anchor?.active);
  }
  function enterApiMode(state12, now) {
    if (state12.mode !== "api") {
      state12.mode = "api";
      state12.nextPollAt = 0;
      if (state12.lastFreshAt === 0) {
        state12.lastFreshAt = now;
      }
    }
    return state12;
  }
  function exitApiMode(state12) {
    if (state12.mode !== "dom") {
      state12.mode = "dom";
      state12.apiFailing = false;
      state12.firstFailAt = 0;
      state12.nextPollAt = 0;
    }
    return state12;
  }
  function clampDelay(ms) {
    const value = Number(ms);
    if (!Number.isFinite(value)) return API_CACHE_SECONDS * 1e3;
    return Math.min(MAX_POLL_MS, Math.max(MIN_POLL_MS, value));
  }
  function recordApiSuccess(state12, payload, now, { hasWatch = false } = {}) {
    state12.inFlight = false;
    state12.apiFailing = false;
    state12.firstFailAt = 0;
    state12.lastFreshAt = now;
    const data = payload && typeof payload === "object" ? payload : {};
    const cacheSeconds = Number(data.cache_seconds);
    if (Number.isFinite(cacheSeconds) && cacheSeconds > 0) {
      state12.cacheSeconds = cacheSeconds;
    }
    const timeout = Number(data.timeout);
    const hits = Number(data.hits);
    const active = !!data.active;
    state12.anchor = {
      active,
      seconds: Number.isFinite(timeout) ? Math.max(0, Math.floor(timeout)) : null,
      hits: Number.isFinite(hits) ? hits : null,
      capturedAt: now
    };
    if (active || hasWatch) {
      state12.nextPollAt = now + clampDelay(data.next_poll_ms);
    } else {
      exitApiMode(state12);
    }
    return state12;
  }
  function recordApiFailure(state12, now, { status = 0, hasWatch = false } = {}) {
    state12.inFlight = false;
    state12.apiFailing = true;
    if (!state12.firstFailAt) {
      state12.firstFailAt = now;
    }
    if (status === 401 || status === 403 || status === 404 || status === 423) {
      state12.blockedUntil = now + API_BACKOFF_MS;
      state12.nextPollAt = state12.blockedUntil;
      return state12;
    }
    const active = !!state12.anchor?.active;
    if (!active && !hasWatch) {
      exitApiMode(state12);
      return state12;
    }
    state12.nextPollAt = now + API_RETRY_MS;
    return state12;
  }
  function projectTimer(state12, now) {
    if (!state12.anchor) return null;
    if (state12.mode === "dom") {
      return {
        active: state12.anchor.active,
        seconds: state12.anchor.seconds,
        hits: state12.anchor.hits
      };
    }
    if (!state12.anchor.active) {
      return { active: false, seconds: 0, hits: state12.anchor.hits };
    }
    if (state12.anchor.seconds === null) {
      return { active: true, seconds: null, hits: state12.anchor.hits };
    }
    const elapsed = Math.max(0, Math.floor((now - state12.anchor.capturedAt) / 1e3));
    const seconds = Math.max(0, state12.anchor.seconds - elapsed);
    return {
      active: seconds > 0,
      seconds,
      hits: state12.anchor.hits
    };
  }
  function shouldPollApi(state12, now, { armed, hasToken, hasWatch = false }) {
    return state12.mode === "api" && wantsApiMode(state12, { armed, hasWatch, hasToken }) && !state12.inFlight && now >= state12.blockedUntil && now >= state12.nextPollAt;
  }
  function evaluateApiStatus(state12, now, { armed, checkedIn = false, minChainHits = 25 }) {
    const staleMs = state12.lastFreshAt > 0 ? Math.max(0, now - state12.lastFreshAt) : 0;
    const staleSeconds = Math.floor(staleMs / 1e3);
    const apiStale = state12.mode === "api" && state12.apiFailing && staleMs >= API_STALE_ALERT_MS;
    const eligibleChain = !!state12.anchor && state12.anchor.active && (state12.anchor.hits === null || state12.anchor.hits >= minChainHits);
    const staleAlert = !!armed && apiStale && (eligibleChain || !!checkedIn);
    return {
      mode: state12.mode,
      cacheSeconds: state12.cacheSeconds,
      apiFailing: state12.apiFailing,
      apiStale,
      staleSeconds,
      staleAlert
    };
  }

  // src/features/chain-watch/view.js
  var HOUR_MS = 60 * 60 * 1e3;
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MONTHS = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec"
  ];
  var ROSTER_SLOTS = 3;
  var SOON_MS = 10 * 60 * 1e3;
  var CHECKIN_STATUS = {
    scheduled: "Scheduled",
    unscheduled: "Unscheduled",
    past_slot: "Past slot, check if active"
  };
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
    return {
      slots,
      checkins,
      current: current2,
      mine,
      myCheckin: checkins.find((checkin) => checkin.is_me) || null,
      myCurrent: !!current2 && mine.includes(current2),
      myNext: mine.find((slot) => slotStart(slot) > now) || null,
      started: Date.parse(board.start_time) <= now,
      checkedInIds: new Set(checkins.map((checkin) => Number(checkin.player_id)))
    };
  }
  function barState(board, summary2, now) {
    const { myCheckin, myNext, current: current2 } = summary2;
    const checkInButton = (primary) => button("checkin", "Check in", { primary });
    if (myCheckin) {
      if (myCheckin.status === "past_slot") {
        return {
          tone: "attn",
          text: "Your slot ended. Still watching?",
          actions: button("stay", "Stay on", { primary: true, data: { checkin: myCheckin.id } }) + button("checkout", "Check out")
        };
      }
      const next = myNext ? ` \xB7 next slot ${slotLabel(slotStart(myNext))}` : "";
      return {
        tone: "in",
        text: `Checked in \xB7 ${duration(now - Date.parse(myCheckin.checked_in_at))}${next}`,
        actions: button("checkout", "Check out")
      };
    }
    if (summary2.myCurrent) {
      return {
        tone: "attn",
        text: "Your slot is running",
        actions: checkInButton(true)
      };
    }
    if (myNext) {
      const wait2 = slotStart(myNext) - now;
      if (wait2 <= SOON_MS) {
        return {
          tone: "attn",
          text: `Your slot starts in ${duration(wait2)}`,
          actions: checkInButton(true)
        };
      }
      return {
        tone: "",
        text: `Your next slot: ${slotLabel(slotStart(myNext))} TCT \xB7 in ${duration(wait2)}`,
        actions: summary2.started ? checkInButton(false) : ""
      };
    }
    if (!summary2.started) {
      const start4 = Date.parse(board.start_time);
      return {
        tone: "",
        text: `Starts ${slotLabel(start4)} TCT \xB7 in ${duration(start4 - now)}`,
        actions: ""
      };
    }
    const watching = summary2.checkins.length;
    const open = current2 ? Math.max(0, current2.cap - current2.paid_count) : 0;
    return {
      tone: "",
      text: `${watching} checked in` + (open > 0 ? ` \xB7 <span class="nfh-cw-need">${current2.rate > 0 ? `this hour has ${open} open paid spot${open === 1 ? "" : "s"}` : `this hour needs ${open} more watcher${open === 1 ? "" : "s"}`}</span>` : ""),
      actions: checkInButton(false)
    };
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
      return `<span class="nfh-cw-mode is-error" title="Chain timer updates from ${BRAND.site} are failing \u2014 counting down locally from the last reading">API failed \xB7 ${timerStatus2.staleSeconds}s</span>`;
    }
    return `<span class="nfh-cw-mode" title="Tab is unfocused \u2014 checking the chain timer through ${BRAND.site} (${timerStatus2.cacheSeconds}s cache)">API mode \xB7 ${timerStatus2.cacheSeconds}s</span>`;
  }
  function renderBar({ board, watches, prefs: prefs4, armed, chainActive, timerStatus: timerStatus2 = null, flash, busy: busy2, now }) {
    const summary2 = board ? summarize(board, now) : null;
    const state12 = summary2 ? barState(board, summary2, now) : { tone: "", text: '<span class="nfh-cw-muted">No chain watch scheduled</span>', actions: "" };
    if (summary2 && summary2.started && !summary2.myCheckin && chainActive && armed && state12.tone !== "attn") {
      state12.text = '<span class="nfh-cw-need" title="Check in so your time watching is recorded on the chain watch sheet">Not checked in</span> \xB7 ' + state12.text;
      state12.actions = button("checkin", "Check in");
    }
    let effectiveText = state12.text;
    let effectiveTone = state12.tone;
    if (armed && timerStatus2 && timerStatus2.apiStale) {
      effectiveTone = "attn";
      effectiveText = `<span class="nfh-cw-error">Chain timer API offline (${timerStatus2.staleSeconds}s) \u2014 counting down locally</span>`;
    }
    const title = board && board.title ? `<span class="nfh-cw-title">${escapeHtml(board.title)}</span>` : "";
    const status = flash ? `<span class="${flash.error ? "nfh-cw-error" : "nfh-cw-ok"}">${escapeHtml(flash.text)}</span>` : effectiveText;
    const expandable = !!board;
    const expanded = expandable && prefs4.expanded;
    const picker = watches.length > 1 ? `<select class="nfh-cw-picker" data-role="watch-picker" title="Chain watch">${watches.map(
      (watch5) => `<option value="${escapeHtml(watch5.id)}"${board && board.id === watch5.id ? " selected" : ""}>${escapeHtml(watch5.title || `Chain watch #${watch5.id}`)}</option>`
    ).join("")}</select>` : title;
    return {
      tone: effectiveTone,
      html: `<button type="button" class="nfh-cw-toggle" data-action="toggle"${expandable ? "" : " disabled"} aria-expanded="${expanded}"><span class="nfh-cw-caret">${expandable ? expanded ? "\u25BE" : "\u25B8" : "\xB7"}</span>Chain Watch</button>` + picker + `<span class="nfh-cw-status"${expandable ? ' data-action="toggle"' : ""}>${status}</span><span class="nfh-cw-actions${busy2 ? " is-busy" : ""}">${state12.actions}</span>` + modeBadge(timerStatus2, armed) + alertChip(prefs4, armed)
    };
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
        const staffCheckIn = running && !present && board.can_manage_attendance && signup.player_id && !signup.is_me ? button("staff-in", "check in", {
          data: { player: signup.player_id },
          title: `Check ${playerName(signup)} in`
        }) : "";
        return `<span class="nfh-cw-person${present ? " is-present" : ""}${signup.is_me ? " is-me" : ""}" title="${present ? "Checked in" : "Not checked in"}">` + playerLink(signup) + (signup.paid ? "" : overCapNote(slot)) + staffCheckIn + "</span>";
      });
      return `<div class="nfh-cw-roster-row${running ? " is-now" : ""}"><span class="nfh-cw-roster-when">${heading}</span><span class="nfh-cw-roster-time">${slotLabel(slotStart(slot))}</span><span class="nfh-cw-people">${names.length ? names.join("") : '<span class="nfh-cw-need">nobody signed up</span>'}</span></div>`;
    });
    return rows2.join("");
  }
  function checkinSection(summary2, board, ui, now) {
    const rows2 = summary2.checkins.map((checkin) => {
      const staffOut = board.can_manage_attendance && !checkin.is_me ? button("staff-out", "check out", {
        data: { player: checkin.player_id },
        title: `Check ${playerName(checkin)} out`
      }) : "";
      return `<span class="nfh-cw-person is-present${checkin.is_me ? " is-me" : ""}">` + playerLink(checkin) + ` <span class="nfh-cw-tag nfh-cw-tag--${escapeHtml(checkin.status)}">${escapeHtml(CHECKIN_STATUS[checkin.status] || checkin.status)}</span> <span class="nfh-cw-muted">${duration(now - Date.parse(checkin.checked_in_at))}</span>` + staffOut + "</span>";
    });
    let staff = "";
    if (board.can_manage_attendance) {
      let results = "";
      if (ui.searchLoading) {
        results = '<div class="nfh-cw-muted">Searching\u2026</div>';
      } else if (ui.searchResults) {
        results = ui.searchResults.length ? ui.searchResults.map(
          (member) => `<span class="nfh-cw-person${member.checked_in ? " is-present" : ""}">` + playerLink(member) + ` <span class="nfh-cw-muted">[${escapeHtml(member.player_id)}]</span>` + button(
            member.checked_in ? "staff-out" : "staff-in",
            member.checked_in ? "check out" : "check in",
            { data: { player: member.player_id } }
          ) + "</span>"
        ).join("") : '<div class="nfh-cw-muted">No member of this faction matches.</div>';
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
    const start4 = slotStart(slot);
    const isMine = slot.signups.some((signup) => signup.is_me);
    const waitlist = slot.total_count - slot.paid_count;
    const names = slot.signups.map(
      (signup) => `<span class="nfh-cw-person nfh-cw-person--plain${signup.is_me ? " is-me" : ""}">${playerLink(signup)}${signup.paid ? "" : overCapNote(slot)}</span>`
    ).join("");
    const paid = slot.rate > 0;
    const unpaidWarning = !isMine && slot.paid_count >= slot.cap ? paid ? '<span class="nfh-cw-need">Paid spots are full: you would be unpaid unless staff approve it.</span>' : '<span class="nfh-cw-muted">This hour is covered: extra watchers are welcome.</span>' : "";
    return `<div class="nfh-cw-detail"><div><strong>${slotLabel(start4)}\u2013${hourLabel(start4 + HOUR_MS)} TCT</strong> <span class="nfh-cw-muted">(${escapeHtml(localTime(start4))} your time)</span>` + (paid ? ` \xB7 ${escapeHtml(slot.rate)} xanax/hr${slot.is_premium ? " \u2605" : ""}` : "") + (slot.range_label ? ` \xB7 ${escapeHtml(slot.range_label)}` : "") + ` \xB7 ${escapeHtml(fillText(slot))}` + (waitlist > 0 ? ` (+${waitlist} ${paid ? "unpaid" : "extra"})` : "") + `</div><div class="nfh-cw-people">${names || '<span class="nfh-cw-muted">Nobody signed up yet.</span>'}</div><div class="nfh-cw-detail-actions${busy2 ? " is-busy" : ""}">` + (isMine ? button("leave", "Leave this slot", { data: { slot: slot.slot_start_iso } }) : button("signup", "Sign up", { primary: true, data: { slot: slot.slot_start_iso } })) + unpaidWarning + "</div></div>";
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
    const grid = days.map(
      (day) => `<div class="nfh-cw-day"><span class="nfh-cw-day-label">${day.label}</span><div class="nfh-cw-grid">` + day.slots.map((slot) => {
        const isMine = summary2.mine.includes(slot);
        const classes = [
          "nfh-cw-slot",
          `nfh-cw-slot--${slotFill(slot)}`,
          isMine ? "is-mine" : "",
          slot === summary2.current ? "is-now" : "",
          ui.selectedSlot === slot.slot_start_iso ? "is-selected" : ""
        ];
        const tip = `${slotLabel(slotStart(slot))} TCT \xB7 ${slot.rate > 0 ? `${slot.rate} xanax/hr \xB7 ` : ""}${fillText(slot)}${isMine ? " \xB7 you are signed up" : ""}`;
        return `<button type="button" class="${classes.filter(Boolean).join(" ")}" data-action="slot" data-slot="${escapeHtml(slot.slot_start_iso)}" title="${escapeHtml(tip)}"><span class="nfh-cw-slot-hour">${pad(new Date(slotStart(slot)).getUTCHours())}${slot.is_premium ? "\u2605" : ""}</span><span class="nfh-cw-slot-fill">${escapeHtml(slot.paid_count)}/${escapeHtml(slot.cap)}</span></button>`;
      }).join("") + "</div></div>"
    ).join("");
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
    const pay2 = (board.default_rate > 0 ? `${escapeHtml(board.default_rate)} xanax/hr \xB7 ${escapeHtml(board.default_slot_cap)} paid per slot` : `${escapeHtml(board.default_slot_cap)} watchers per slot`) + (pays ? " \xB7 \u2605 pays more" : "");
    return '<div class="nfh-cw-cols">' + section("On watch", rosterSection(summary2, board, now)) + section(`Checked in <span class="nfh-cw-muted">${summary2.checkins.length}</span>`, checkinSection(summary2, board, ui, now)) + "</div>" + section(
      `Slots <span class="nfh-cw-muted">TCT \xB7 ${pay2}</span>`,
      slotsSection(summary2, ui, busy2)
    ) + '<div class="nfh-cw-footer">' + (hasDms(board) ? `<label title="Applies to slots you sign up for from here"><input type="checkbox" data-pref="dmReminder"${prefs4.dmReminder ? " checked" : ""}> Discord DM reminder before my slots</label>` + button("test-dm", "Test DM", { title: "Send yourself a test reminder on Discord" }) : "") + button("refresh", "Refresh") + (/^https?:\/\//.test(board.signup_url || "") ? `<a class="nfh-cw-link" href="${escapeHtml(board.signup_url)}" target="_blank" rel="noopener">Open on ${BRAND.site}</a>` : "") + "</div>";
  }
  var ALERT_MODE_HELP = {
    [AlertMode.Always]: `You are alerted whenever your faction has an active chain in Torn and its timer gets low, whether or not a chain watch exists on ${BRAND.site}.`,
    [AlertMode.Watch]: `You are alerted only when both are true: your faction has an active chain in Torn, and it has a chain watch set up on ${BRAND.site}. Other chains never alert.`,
    [AlertMode.CheckedIn]: `You are alerted only when all three are true: your faction has an active chain in Torn, it has a chain watch set up on ${BRAND.site}, and you are checked in to it.`,
    [AlertMode.Off]: "You are never alerted about the chain timer."
  };
  function renderSettings({ prefs: prefs4, legacyScript }) {
    const option = (value, label, current2) => `<option value="${value}"${value === current2 ? " selected" : ""}>${label}</option>`;
    return `<div class="nfh-cw-settings-row"><label>Chain timer alert <select data-pref="alertMode">` + option(AlertMode.Always, "Any active chain", prefs4.alertMode) + option(AlertMode.Watch, "Only chains with a chain watch", prefs4.alertMode) + option(AlertMode.CheckedIn, "Only while I'm checked in", prefs4.alertMode) + option(AlertMode.Off, "Off", prefs4.alertMode) + `</select></label><label>Alert below <input type="text" class="nfh-cw-input nfh-cw-time" data-pref="alertSeconds" value="${formatAlertTime(prefs4.alertSeconds)}" maxlength="4" title="m:ss, up to 4:59"></label><label>Pace <select data-pref="pace">` + option("fast", "Fast", prefs4.pace) + option("normal", "Normal", prefs4.pace) + option("slow", "Slow", prefs4.pace) + `</select></label><label>Colour <input type="color" data-pref="color" value="${escapeHtml(prefs4.color)}"></label><label>Strength <input type="range" data-pref="opacity" min="5" max="100" value="${Math.round(prefs4.opacity * 100)}"></label><label><input type="checkbox" data-pref="beep"${prefs4.beep ? " checked" : ""}> Beep</label><label>Volume <input type="range" data-pref="volume" min="1" max="100" value="${Math.round(prefs4.volume * 100)}"></label>` + button("test-alert", "Test", { title: "Preview the alert for a few seconds" }) + `<label title="On territory war walls: strike through your own members and highlight enemies"><input type="checkbox" data-pref="markWall"${prefs4.markWall ? " checked" : ""}> Mark wall targets</label></div><div class="nfh-cw-muted nfh-cw-help">${ALERT_MODE_HELP[prefs4.alertMode]}` + (prefs4.alertMode === AlertMode.Off ? "" : ` Chains under ${MIN_CHAIN_HITS} hits never alert.`) + "</div>" + (legacyScript ? '<div class="nfh-cw-need">The old "Chain watcher" script is still running. This replaces it, so you can remove it (otherwise both will alert).</div>' : "");
  }

  // src/features/chain-watch/index.js
  var ROOT_ID = "nfh-chain-watch";
  var ANCHOR_SELECTOR = "#faction_war_list_id";
  var HOUR_MS2 = 60 * 60 * 1e3;
  var POLL_EXPANDED_MS = 60 * 1e3;
  var POLL_ENGAGED_MS = 2 * 60 * 1e3;
  var POLL_IDLE_MS = 5 * 60 * 1e3;
  var LIST_RECHECK_MS = 60 * 1e3;
  var TEST_ALERT_MS = 5e3;
  var state2 = {
    watches: [],
    watchId: null,
    board: null,
    lastFetchAt: 0,
    // when the board was last fetched (or tried)
    lastListAt: 0,
    loading: false,
    busy: false,
    // an action (sign up, check in, ...) is in flight
    flash: null,
    // transient { text, error, until } shown in the bar
    settingsOpen: false,
    testUntil: 0,
    chainActive: false,
    // Torn's chain box currently says "Chain active"
    ui: {
      selectedSlot: null,
      searchQuery: "",
      searchResults: null,
      searchLoading: false
    }
  };
  var root = null;
  var regions = {};
  var renderedHtml = {};
  var ticker = null;
  var tickCount = 0;
  var searchTimer = null;
  var timerState = createTimerState();
  var timerStatus = evaluateApiStatus(timerState, Date.now(), {
    armed: false,
    checkedIn: false,
    minChainHits: MIN_CHAIN_HITS
  });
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
    const bar2 = renderBar({
      board: state2.board,
      watches: state2.watches,
      prefs: prefs4,
      armed: isArmed(),
      chainActive: state2.chainActive,
      timerStatus,
      flash: state2.flash,
      busy: state2.busy,
      now
    });
    setRegion("bar", bar2.html);
    root.className = "nfh-cw" + (bar2.tone ? ` nfh-cw--${bar2.tone}` : "");
    const showPanel = !!state2.board && prefs4.expanded;
    regions.panel.hidden = !showPanel;
    if (showPanel) {
      setRegion(
        "panel",
        renderPanel({ board: state2.board, prefs: prefs4, ui: state2.ui, busy: state2.busy, now })
      );
    }
    regions.settings.hidden = !state2.settingsOpen;
  }
  function renderSettingsRegion() {
    regions.settings.innerHTML = renderSettings({
      prefs: getPrefs(),
      legacyScript: !!document.getElementById("JoxDiv")
    });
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
      recordApiFailure(timerState, Date.now(), {
        status: error && typeof error.status === "number" ? error.status : 0,
        hasWatch: !!state2.board
      });
    }
    if (root && root.isConnected) {
      evaluateAndPaint(Date.now());
    }
  }
  function evaluateAndPaint(now) {
    const armed = isArmed();
    const timer4 = viewed() || timerState.mode === "api" ? projectTimer(timerState, now) : null;
    const nextStatus = evaluateApiStatus(timerState, now, {
      armed,
      checkedIn: isCheckedIn(),
      minChainHits: MIN_CHAIN_HITS
    });
    updateAlert({
      timer: timer4,
      armed,
      staleAlert: nextStatus.staleAlert,
      test: now < state2.testUntil
    });
    const chainActive = !!timer4 && timer4.active;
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
        updateAlert({
          timer: projectTimer(timerState, Date.now()),
          armed: isArmed(),
          staleAlert: timerStatus.staleAlert,
          test: true
        });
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
        act(
          (id) => checkOut(id),
          "You are checked out. Thanks for watching!",
          "Could not check you out."
        );
        break;
      case "stay": {
        const checkinId = target.dataset.checkin;
        act(
          async (id) => {
            await respondToPrompt(id, checkinId, "stay");
            return fetchBoard(id);
          },
          "Thanks, you stay checked in.",
          "Could not record your answer."
        );
        break;
      }
      case "staff-in":
      case "staff-out": {
        const playerId = Number(target.dataset.player);
        const checkingIn = action === "staff-in";
        act(
          async (id) => {
            const board = await (checkingIn ? checkIn(id, playerId) : checkOut(id, playerId));
            markSearchResult(playerId, checkingIn);
            return board;
          },
          checkingIn ? "Member checked in." : "Member checked out.",
          "Could not update their check-in."
        );
        break;
      }
      case "signup": {
        const { slot } = target.dataset;
        act(
          (id) => claimSlot(id, slot, getPrefs().dmReminder && hasDms(state2.board)),
          `Signed up for ${slotLabel(Date.parse(slot))} TCT.`,
          "Could not sign you up."
        );
        break;
      }
      case "leave": {
        const { slot } = target.dataset;
        act(
          (id) => leaveSlot(id, slot),
          `You left ${slotLabel(Date.parse(slot))} TCT.`,
          "Could not remove your signup."
        );
        break;
      }
      case "test-dm":
        act(
          async (id) => {
            await sendTestDm(id);
          },
          "Test sent. Check your Discord DMs.",
          "Could not send a test notification."
        );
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
    regions = {
      bar: root.querySelector(".nfh-cw-bar"),
      settings: root.querySelector(".nfh-cw-settings"),
      panel: root.querySelector(".nfh-cw-panel")
    };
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
    timerStatus = evaluateApiStatus(timerState, Date.now(), {
      armed: isArmed(),
      checkedIn: isCheckedIn(),
      minChainHits: MIN_CHAIN_HITS
    });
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
    ensureInjected({
      containerSelector: ANCHOR_SELECTOR,
      isPresent: () => !!document.getElementById(ROOT_ID),
      inject: mount
    });
  }
  var chain_watch_default = {
    name: "chain-watch",
    pages: [PageType.Faction],
    init: init2
  };

  // src/core/user.js
  var ROLE_CACHE_KEY = "nfhUserRole";
  var PERMISSIONS_CACHE_KEY = "nfhUserPermissions";
  var PERMISSIONS_CACHE_TTL_MS = 12 * 60 * 60 * 1e3;
  function getUserRole() {
    try {
      const saved2 = JSON.parse(localStorage.getItem(ROLE_CACHE_KEY) || "null");
      return saved2 && saved2.role || "";
    } catch (e2) {
      return "";
    }
  }
  async function refreshUserRole() {
    try {
      const result = await api("/user/get-own-roles");
      localStorage.setItem(
        ROLE_CACHE_KEY,
        JSON.stringify({
          role: result["role"],
          // Absent from an older site: unknown, not "no".
          reviving: typeof result["in_reviving_faction"] === "boolean" ? result["in_reviving_faction"] : null,
          // The family's factions ({ id, name }); null from an older site.
          family: Array.isArray(result["family_factions"]) ? result["family_factions"] : null,
          // Whether the user opted in to shared pool reads on the site settings page.
          optionalApiOptIn: typeof result["optional_api_opt_in"] === "boolean" ? result["optional_api_opt_in"] : null,
          timestamp: Date.now()
        })
      );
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
  function inRevivingFaction() {
    const saved2 = savedRole((role) => typeof role.reviving === "boolean");
    return saved2 ? saved2.reviving : null;
  }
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
      saved2 = JSON.parse(localStorage.getItem(ROLE_CACHE_KEY) || "null");
    } catch (e2) {
    }
    const known2 = Boolean(saved2 && has(saved2));
    const fresh2 = known2 && saved2.timestamp && Date.now() - saved2.timestamp < PERMISSIONS_CACHE_TTL_MS;
    if (!fresh2 && !staleRefreshStarted && getApiToken()) {
      staleRefreshStarted = true;
      refreshUserRole();
    }
    return known2 ? saved2 : null;
  }
  var RECRUITING_PERMISSION = "recruiting.predict";
  function cachedPermissions() {
    try {
      const cached = JSON.parse(localStorage.getItem(PERMISSIONS_CACHE_KEY));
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
      const cached = JSON.parse(localStorage.getItem(PERMISSIONS_CACHE_KEY));
      if (cached && Array.isArray(cached.permissions) && cached.timestamp && Date.now() - cached.timestamp < PERMISSIONS_CACHE_TTL_MS) {
        return cached.permissions;
      }
    } catch (e2) {
    }
    try {
      const result = await api("/user/get-own-permissions");
      const permissions = result["permissions"] || [];
      localStorage.setItem(
        PERMISSIONS_CACHE_KEY,
        JSON.stringify({ permissions, timestamp: Date.now() })
      );
      for (const listener of permissionListeners) listener();
      return permissions;
    } catch (error) {
      console.error("Error fetching permissions:", error);
      return [];
    }
  }
  async function refreshPermissions() {
    localStorage.removeItem(PERMISSIONS_CACHE_KEY);
    return getOwnPermissions();
  }

  // src/editions/nuke/settings.js
  var editionSettings = {
    getHiddenCategories: () => {
      try {
        return JSON.parse(
          getItem("hiddenShitlistCategories") || "[]"
        );
      } catch (e2) {
        console.error("Error parsing hidden categories:", e2);
        return [];
      }
    },
    setHiddenCategories: (hiddenIds) => {
      setItem("hiddenShitlistCategories", JSON.stringify(hiddenIds));
    },
    isCategoryVisible: (categoryId, isFaction) => {
      if (isFaction) return true;
      return !SettingsManager.getHiddenCategories().includes(String(categoryId));
    },
    toggleCategory: (categoryId, isVisible) => {
      const hidden = SettingsManager.getHiddenCategories();
      LogInfo("Hidden categories before toggle:", hidden);
      let updated;
      if (isVisible) {
        updated = hidden.filter((id) => id !== categoryId);
      } else {
        if (!hidden.includes(String(categoryId))) {
          updated = [...hidden, String(categoryId)];
        } else {
          updated = hidden;
        }
      }
      SettingsManager.setHiddenCategories(updated);
      return updated;
    },
    // The "Nuke Family Reputation" box on profiles. It holds the "Check
    // Recruiting Score" button, so a member who may use that always gets it.
    // Anyone else chooses; until they do, it shows unless their faction is known
    // not to revive.
    isReputationLocked: () => cachedPermissions()?.includes(RECRUITING_PERMISSION) === true,
    isReputationVisible: () => {
      if (SettingsManager.isReputationLocked()) return true;
      let stored = null;
      try {
        stored = getItem("nfhShowReputation");
      } catch (e2) {
      }
      if (stored !== null) return stored === "true";
      return inRevivingFaction() !== false;
    },
    setReputationVisible: (isVisible) => {
      setItem("nfhShowReputation", String(isVisible));
    },
    // The "Active Contract" box on profiles. A reviver needs it, so a member of a
    // reviving faction always gets it; anyone else gets it only if they turned
    // it on. Until the site has said which they are, it shows.
    isActiveContractLocked: () => inRevivingFaction() === true,
    isActiveContractVisible: () => {
      const reviving = inRevivingFaction();
      if (reviving !== false) return true;
      try {
        return getItem("nfhShowActiveContract") === "true";
      } catch (e2) {
        return false;
      }
    },
    setActiveContractVisible: (isVisible) => {
      setItem("nfhShowActiveContract", String(isVisible));
    },
    // Family members tinted in the hospital list; on by default.
    isFamilyHospitalTint: () => getItem("nfhFamilyHospital") !== "false",
    setFamilyHospitalTint: (on) => setItem("nfhFamilyHospital", String(on))
  };

  // src/core/settings.js
  var SettingsManager = {
    ...editionSettings,
    // The profile's Nuke Family panel (features/profile-panel).
    // Where the panel goes: "under" Torn's user information and actions (the
    // default), or "above" them.
    getPanelPlacement: () => readString("nfhPanelPlacement") === "above" ? "above" : "under",
    setPanelPlacement: (placement2) => setItem("nfhPanelPlacement", placement2 === "above" ? "above" : "under"),
    // How the panel opens: "full" (the default), "compact" (read-only summary),
    // or "auto" (compact unless something on the profile is flagged).
    getPanelView: () => {
      const view3 = readString("nfhPanelView");
      return view3 === "compact" || view3 === "auto" ? view3 : "full";
    },
    setPanelView: (view3) => setItem("nfhPanelView", view3 === "compact" || view3 === "auto" ? view3 : "full"),
    // Whether sections the member collapsed stay collapsed on the next profile.
    isRememberCollapsed: () => readString("nfhPanelRemember") !== "false",
    setRememberCollapsed: (remember3) => {
      setItem("nfhPanelRemember", String(remember3));
      if (!remember3) setItem("nfhPanelCollapsed", "[]");
    },
    getCollapsedSections: () => readList("nfhPanelCollapsed"),
    setSectionCollapsed: (key, collapsed2) => {
      const keys = readList("nfhPanelCollapsed").filter((k) => k !== key);
      if (collapsed2) keys.push(key);
      setItem("nfhPanelCollapsed", JSON.stringify(keys));
    },
    // Sections the member can switch off in the panel's settings ("shitlist",
    // "recruiting", "ocFines"); reputation and the contract keep their own
    // settings above. All on by default.
    isSectionOn: (key) => !readList("nfhPanelSectionsOff").includes(key),
    setSectionOn: (key, on) => {
      const off = readList("nfhPanelSectionsOff").filter((k) => k !== key);
      if (!on) off.push(key);
      setItem("nfhPanelSectionsOff", JSON.stringify(off));
    },
    // Family members (players in a family faction) are marked on their profile
    // and tinted in the hospital list; both on by default.
    isFamilyMarked: () => readString("nfhFamilyMark") !== "false",
    setFamilyMarked: (on) => setItem("nfhFamilyMark", String(on)),
    // Tell whoever draws something these settings decide that one changed.
    changed: () => {
      for (const listener of changeListeners) listener();
    }
  };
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

  // src/core/synced-store.js
  function createSyncedStore({
    storageKey,
    dataField,
    emptyValue,
    serverField,
    fallbackTtlMs,
    fetcher,
    // Whether anything uses the store right now. While false it is never
    // fetched; its old copy goes stale, so it is fetched once it is wanted again.
    enabled = () => true
  }) {
    let data = emptyValue;
    let timestamp = 0;
    const listeners2 = [];
    const store = {
      storageKey,
      serverField,
      fallbackTtlMs,
      get data() {
        return data;
      },
      get timestamp() {
        return timestamp;
      },
      // Register a callback invoked with the fresh data after every successful
      // refresh. Several features can listen to one store (e.g. the profile
      // page and hospital rows both render the shitlist); registering after
      // construction avoids circular imports between data and UI modules.
      subscribe(listener) {
        listeners2.push(listener);
      },
      // Load previously cached data from localStorage. Corrupt entries are
      // discarded (the next refresh repopulates them) instead of alerting.
      load() {
        try {
          const saved2 = JSON.parse(localStorage.getItem(storageKey) || "null");
          if (saved2 && typeof saved2 === "object") {
            data = saved2[dataField] ?? emptyValue;
            timestamp = saved2.timestamp || 0;
          }
        } catch (error) {
          console.error(`Error loading cached ${storageKey}:`, error);
          localStorage.removeItem(storageKey);
        }
        LogInfo(`Loaded ${storageKey} from cache:`, data);
      },
      // Change the kept copy in place (a member's own progress, which the
      // server's timestamp doesn't follow), keeping its timestamp.
      update(change) {
        data = change(data);
        try {
          localStorage.setItem(storageKey, JSON.stringify({ [dataField]: data, timestamp }));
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
      },
      isStale(now = Date.now()) {
        return !timestamp || now - timestamp > fallbackTtlMs;
      },
      // Fetch fresh data. When triggered by a server timestamp mismatch the
      // server's timestamp (seconds) is stored so future comparisons line up;
      // otherwise the current time is used (time-based fallback).
      async refresh(serverTimestampSec = null) {
        if (!enabled()) {
          LogInfo(`${storageKey} not in use, not fetched`);
          return;
        }
        try {
          data = await fetcher();
          timestamp = serverTimestampSec ? serverTimestampSec * 1e3 : Date.now();
          localStorage.setItem(
            storageKey,
            JSON.stringify({ [dataField]: data, timestamp })
          );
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
      }
    };
    return store;
  }

  // src/core/flow.js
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

  // src/features/profile-panel/panel.js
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
  var ICONS = {
    danger: '<path d="M12 5v9"></path><path d="M12 19h.01"></path>',
    warning: '<path d="M12 5v9"></path><path d="M12 19h.01"></path>',
    info: '<path d="M12 5v14"></path><path d="M5 12h14"></path>',
    success: '<path d="M5 12.5l4.5 4.5L19 7.5"></path>'
  };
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
        if (!panel2) panel2 = buildPanel();
        placePanel(panel2.root);
      });
    }
    await mounting;
    return Boolean(panel2);
  }
  function placePanel(root5) {
    const anchor = document.querySelector(ANCHOR);
    if (!anchor) return;
    if (SettingsManager.getPanelPlacement() === "above") {
      if (anchor.previousElementSibling !== root5) anchor.insertAdjacentElement("beforebegin", root5);
    } else if (anchor.nextElementSibling !== root5) {
      anchor.insertAdjacentElement("afterend", root5);
    }
  }
  function buildPanel() {
    const root5 = document.createElement("section");
    root5.id = PANEL_ID2;
    root5.className = "nfh-panel nfh-pp";
    root5.setAttribute("aria-label", BRAND.panel);
    root5.innerHTML = `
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
    const view3 = root5.querySelector('[data-pp="view"]');
    view3.addEventListener("click", () => {
      viewOverride = !root5.classList.contains("nfh-panel--compact");
      render3();
    });
    root5.querySelector('[data-pp="settings"]').addEventListener("click", () => {
      if (settingsOpener) settingsOpener();
    });
    if (typeof ResizeObserver === "function") {
      let width = 0;
      new ResizeObserver(() => {
        if (root5.clientWidth === width) return;
        width = root5.clientWidth;
        layoutBlocks();
      }).observe(root5);
    }
    return {
      root: root5,
      view: view3,
      settings: root5.querySelector(".nfh-pp-settings"),
      messages: root5.querySelector(".nfh-pp-messages"),
      compact: root5.querySelector(".nfh-pp-compact"),
      facts: root5.querySelector(".nfh-pp-facts"),
      flow: root5.querySelector(".nfh-pp-flow")
    };
  }
  function ordered() {
    return [...sections.entries()].sort((a, b) => (a[1].order ?? 50) - (b[1].order ?? 50));
  }
  function render3() {
    if (!panel2) return;
    const list = ordered();
    panel2.messages.replaceChildren(
      ...list.filter(([, spec]) => spec.message).map(([key, spec]) => messageElement(key, spec.message))
    );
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
    const block3 = {
      element,
      title: element.querySelector(".nfh-pp-block-title"),
      meta: element.querySelector(".nfh-block__meta"),
      body,
      content: null
    };
    blocks.set(key, block3);
    return block3;
  }
  function isCompact(list) {
    if (viewOverride !== null) return viewOverride;
    const view3 = SettingsManager.getPanelView();
    if (view3 === "compact") return true;
    if (view3 === "auto") return !list.some(([, spec]) => spec.flagged);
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

  // src/features/contracts.js
  var contractsStore = createSyncedStore({
    storageKey: "contractCoverage",
    dataField: "coverage",
    emptyValue: [],
    serverField: "contract_cache_last_update",
    fallbackTtlMs: 6 * 60 * 60 * 1e3,
    // 6 hours
    fetcher: async () => (await api("/contracts/active-coverage")).coverage || [],
    // The profile box and the hospital colours are the only uses, and the
    // setting turns both off.
    enabled: () => SettingsManager.isActiveContractVisible()
  });
  contractsStore.subscribe(() => maybeInsertActiveContract());
  onUserRoleRefreshed(() => applyActiveContractSetting());
  var settingListeners = [];
  function onActiveContractSettingChanged(listener) {
    settingListeners.push(listener);
  }
  function applyActiveContractSetting() {
    if (SettingsManager.isActiveContractVisible()) {
      if (contractsStore.isStale()) contractsStore.refresh();
      maybeInsertActiveContract();
    } else {
      setSection("contract", null);
    }
    for (const listener of settingListeners) listener();
  }
  function findActiveContract(factionId, playerId) {
    const coverage = contractsStore.data;
    if (!Array.isArray(coverage) || coverage.length === 0) {
      return null;
    }
    const now = /* @__PURE__ */ new Date();
    const match = coverage.find((entry) => {
      const contract = entry.contract || {};
      const factionMatches = entry.faction_id == null || factionId && entry.faction_id == factionId;
      const playerMatches = !Array.isArray(entry.player_ids) || entry.player_ids.some((id) => String(id) === String(playerId));
      const startDate = parseApiUtcDate(contract.contract_start_date);
      const endDate = parseApiUtcDate(contract.contract_end_date);
      const dateValid = startDate <= now && (!endDate || endDate > now);
      return factionMatches && playerMatches && dateValid;
    });
    return match ? match.contract : null;
  }
  function maybeInsertActiveContract() {
    if (!IsPage(PageType.Profile)) {
      return;
    }
    if (!SettingsManager.isActiveContractVisible()) {
      setSection("contract", null);
      return;
    }
    waitForElm(PROFILE_INFO).then(() => {
      if (!SettingsManager.isActiveContractVisible()) return;
      const contract = findActiveContract(getFactionId(), getPlayerId());
      LogInfo("Active contract:", contract);
      setSection("contract", contract ? contractSection(contract) : noContractSection());
    });
  }
  var PROFILE_INFO = "div.basic-information.profile-left-wrapper.left > div > div.cont.bottom-round > div > ul";
  function noContractSection() {
    return { order: 20, fact: { label: "Revive contract", html: "None" } };
  }
  function titleCase(text) {
    return String(text || "").replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase());
  }
  function contractRuleLines(contract) {
    const rules = Array.isArray(contract.rules) ? contract.rules : [];
    if (rules.length > 1) return rules.map(String);
    const online = [contract.rule_is_online ? "online" : null, contract.rule_is_away ? "idle" : null, contract.rule_is_offline ? "offline" : null].filter(Boolean);
    return [
      `${contract.rule_revive_chance_percentage}% chance or higher`,
      titleCase(contract.rule_player_status),
      online.length ? `When ${online.join(" or ")}` : ""
    ].filter(Boolean);
  }
  function contractSection(contract) {
    const factionName = getProfileFaction()?.name;
    const who2 = factionName ? ` \xB7 ${escapeHtml(factionName)}` : "";
    const started3 = `${formatDateTime(parseApiUtcDate(contract.contract_start_date))} TCT`;
    const summary2 = [...contractRuleLines(contract), contract.is_premium ? "Premium" : "", `Since ${started3}`].filter(Boolean).map((part2) => `<span>${escapeHtml(part2)}</span>`).join("");
    const rules = Array.isArray(contract.rules) ? contract.rules : [];
    const items = rules.length > 1 ? rules.map((rule, index) => [`Rule ${index + 1}`, rule]) : [
      ["Revive chance", `${contract.rule_revive_chance_percentage}% or higher`],
      ["Player status", titleCase(contract.rule_player_status)],
      ["Online", contract.rule_is_online ? "Yes" : "No"],
      ["Idle", contract.rule_is_away ? "Yes" : "No"],
      ["Offline", contract.rule_is_offline ? "Yes" : "No"]
    ];
    items.push(["Premium", contract.is_premium ? "Yes" : "No"], ["Started", started3]);
    if (contract.note) items.push(["Note", contract.note]);
    const body = document.createElement("div");
    body.className = "nfh-active-contract";
    body.innerHTML = items.map(([key, value]) => `<div class="nfh-row"><span class="nfh-row__label">${escapeHtml(key)}</span><span class="nfh-row__value">${escapeHtml(value)}</span></div>`).join("");
    return {
      order: 20,
      flagged: true,
      message: { tone: "info", html: `<b>Revive contract${who2}</b>${summary2}`, keepInCompact: true },
      block: { title: "Revive contract", meta: "Active", body }
    };
  }
  var contracts_default = {
    name: "contracts",
    pages: [PageType.Profile],
    init: maybeInsertActiveContract
  };

  // src/features/faction-bank/data.js
  async function fetchBankStatus() {
    if (!getApiToken()) return null;
    return api("/bank-request/status");
  }
  function submitBankRequest({ amount, onlineNeeded }) {
    return api("/bank-request", {
      method: "POST",
      data: {
        amount,
        online_needed: Boolean(onlineNeeded)
      }
    });
  }
  function cancelBankRequest(requestId) {
    return api(`/bank-request/${requestId}/cancel`, {
      method: "POST",
      data: {}
    });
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

  // src/features/faction-bank/view.js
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
  function renderBar2(state12) {
    const { active, eta, confirmOpen, cancelNotice, busy: busy2 } = state12;
    const disabled = busy2 ? " disabled" : "";
    if (active) {
      const claimed = active.status === "claimed";
      const statusLabel = claimed ? `Claimed by ${escapeHtml(active.claimed_by || "a banker")}` : "Request open \u2014 waiting for banker";
      const meta = `${escapeHtml(active.amount)}${active.online_needed ? ", online only" : ", offline OK"}`;
      return `<span class="nfh-fb-title">Faction Bank</span><span class="nfh-fb-status${claimed ? " is-claimed" : " is-pending"}">${statusLabel}</span><span class="nfh-fb-meta">(${meta})</span><span class="nfh-fb-actions"><button type="button" class="nfh-btn" data-action="cancel-request"${disabled}>Cancel request</button></span>`;
    }
    let centerHtml = "";
    if (cancelNotice) {
      centerHtml = `<span class="nfh-fb-notice ${cancelNotice.claimed ? "is-warn" : "is-info"}"><span class="nfh-fb-notice-text">${escapeHtml(cancelNotice.text)}</span><button type="button" class="nfh-fb-dismiss" data-action="dismiss-notice" aria-label="Dismiss">\xD7</button></span>`;
    } else if (eta && eta.available && eta.label && !confirmOpen) {
      centerHtml = `<span class="nfh-fb-muted" title="${escapeHtml(etaTooltip(eta))}">${escapeHtml(eta.label)}</span>`;
    } else if (state12.error && !confirmOpen) {
      centerHtml = `<span class="nfh-fb-error">${escapeHtml(state12.error)}</span>`;
    }
    const toggleLabel = confirmOpen ? "Close" : "Request bank";
    const toggleAction = confirmOpen ? "close-confirm" : "open-confirm";
    return `<span class="nfh-fb-title">Faction Bank</span><span class="nfh-fb-middle">${centerHtml}</span><span class="nfh-fb-actions"><button type="button" class="nfh-btn nfh-btn--primary" data-action="${toggleAction}"${disabled}>${toggleLabel}</button></span>`;
  }
  function renderConfirm(state12) {
    if (state12.active || !state12.confirmOpen) return "";
    const disabled = state12.busy ? " disabled" : "";
    const checked = state12.draftOfflineOk ? " checked" : "";
    const errHtml = state12.error ? `<span class="nfh-fb-error">${escapeHtml(state12.error)}</span>` : "";
    return `<div class="nfh-fb-confirm-row"><label class="nfh-fb-field"><span class="nfh-fb-label">Amount</span><input type="text" class="nfh-fb-input" data-role="amount" maxlength="500" value="${escapeHtml(state12.draftAmount)}" placeholder="all or amount (e.g. 50m)"${disabled} /></label><label class="nfh-fb-check"><input type="checkbox" data-role="offline-ok"${checked}${disabled} /> Can send while offline</label><span class="nfh-fb-eta" title="${escapeHtml(etaTooltip(state12.eta))}">${escapeHtml(etaSummary(state12.eta))}</span><span class="nfh-fb-confirm-actions"><button type="button" class="nfh-btn nfh-btn--primary" data-action="submit"${disabled}>Send request</button><button type="button" class="nfh-btn" data-action="close-confirm"${disabled}>Cancel</button></span></div>` + errHtml;
  }

  // src/features/faction-bank/index.js
  var ROOT_ID2 = "nfh-faction-bank";
  var ANCHOR_SELECTOR2 = "#faction_war_list_id";
  var CHAIN_WATCH_ID = "nfh-chain-watch";
  var POLL_MS = 15 * 1e3;
  var root2 = null;
  var regions2 = null;
  var pollTimer = null;
  var visibilityBound = false;
  var rendered = { bar: null, confirm: null };
  var state3 = {
    available: false,
    eta: null,
    active: null,
    confirmOpen: false,
    draftAmount: "all",
    draftOfflineOk: true,
    cancelNotice: null,
    busy: false,
    error: null
  };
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
  function render4() {
    if (!root2 || !regions2) return;
    const visible = Boolean(state3.available && getApiToken());
    root2.hidden = !visible;
    if (!visible) return;
    root2.classList.toggle("is-busy", state3.busy);
    const barHtml5 = renderBar2(state3);
    if (barHtml5 !== rendered.bar) {
      regions2.bar.innerHTML = barHtml5;
      rendered.bar = barHtml5;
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
      render4();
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
    render4();
    schedulePoll();
  }
  async function handleSubmit() {
    if (state3.busy) return;
    const amount = state3.draftAmount.trim() || "all";
    const onlineNeeded = !state3.draftOfflineOk;
    state3.busy = true;
    state3.error = null;
    render4();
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
      render4();
      schedulePoll();
    }
  }
  async function handleCancelRequest() {
    if (state3.busy || !state3.active) return;
    const current2 = state3.active;
    state3.busy = true;
    state3.error = null;
    render4();
    try {
      const response = await cancelBankRequest(current2.id);
      const claimedBy = response.claimed_by || current2.claimed_by;
      const wasClaimed = Boolean(response.was_claimed);
      state3.active = null;
      state3.confirmOpen = false;
      clearPoll();
      state3.cancelNotice = wasClaimed ? {
        claimed: true,
        text: `Bank request cancelled \u2014 ${claimedBy || "a banker"} already claimed it, so they may still send it if they don't see it was cancelled.`
      } : {
        claimed: false,
        text: "Bank request cancelled."
      };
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
      render4();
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
        render4();
        load2({ silent: true });
        break;
      case "close-confirm":
        state3.confirmOpen = false;
        state3.error = null;
        render4();
        break;
      case "submit":
        handleSubmit();
        break;
      case "cancel-request":
        handleCancelRequest();
        break;
      case "dismiss-notice":
        state3.cancelNotice = null;
        render4();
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
    regions2 = {
      bar: root2.querySelector(".nfh-fb-bar"),
      confirm: root2.querySelector(".nfh-fb-confirm")
    };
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
    ensureInjected({
      containerSelector: ANCHOR_SELECTOR2,
      isPresent: () => !!document.getElementById(ROOT_ID2),
      inject: mount2
    });
  }
  var faction_bank_default = {
    name: "faction-bank",
    pages: [PageType.Faction],
    init: init3
  };

  // src/features/reputation.js
  var REPUTATION_CACHE_PREFIX = "nfh_reputation_";
  var REPUTATION_CACHE_TTL_MS = 60 * 60 * 1e3;
  function sweepStaleReputationCache() {
    const now = Date.now();
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(REPUTATION_CACHE_PREFIX)) continue;
      try {
        const parsed = JSON.parse(localStorage.getItem(key));
        if (!parsed || !parsed.timestamp || now - parsed.timestamp >= REPUTATION_CACHE_TTL_MS) {
          keysToRemove.push(key);
        }
      } catch (e2) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  }
  async function getReputationForPlayer(playerId) {
    sweepStaleReputationCache();
    const cacheKey = REPUTATION_CACHE_PREFIX + playerId;
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.timestamp && Date.now() - parsed.timestamp < REPUTATION_CACHE_TTL_MS) {
          LogInfo(`Reputation cache hit for player ${playerId}`);
          return parsed.data;
        }
      } catch (e2) {
      }
    }
    LogInfo(`Fetching reputation for player ${playerId}`);
    try {
      const data = await api("/reputation/" + playerId);
      localStorage.setItem(
        cacheKey,
        JSON.stringify({ data, timestamp: Date.now() })
      );
      LogInfo(`Reputation fetched for player ${playerId}:`, data);
      return data;
    } catch (error) {
      console.error("Error fetching reputation:", error);
      return null;
    }
  }
  onUserRoleRefreshed(() => applyReputationSetting());
  onPermissionsRefreshed(() => applyReputationSetting());
  function applyReputationSetting() {
    if (SettingsManager.isReputationVisible()) {
      checkAndInsertReputation();
    } else {
      setSection("reputation", null);
    }
  }
  async function checkAndInsertReputation() {
    if (!IsPage(PageType.Profile)) {
      return;
    }
    if (!SettingsManager.isReputationVisible()) {
      await getOwnPermissions();
      if (!SettingsManager.isReputationVisible()) return;
    }
    const playerId = getPlayerId();
    if (!playerId) {
      return;
    }
    const data = await getReputationForPlayer(playerId);
    if (!data || playerId !== getPlayerId() || !SettingsManager.isReputationVisible()) {
      return;
    }
    const count = Number(data.paid_revives_90d) || 0;
    const revives = `<b>${escapeHtml(count.toLocaleString("en-US"))}</b> paid revive${count !== 1 ? "s" : ""}`;
    setSection("reputation", {
      order: 30,
      fact: { label: "Reputation", html: `${revives} <span class="nfh-muted">\xB7 ${escapeHtml(data.window_days)} days</span>` },
      compact: [{ html: revives }]
    });
    LogInfo(`Reputation shown for player ${playerId}: ${count} paid revives`);
  }
  var reputation_default = {
    name: "reputation",
    pages: [PageType.Profile],
    init: checkAndInsertReputation
  };

  // src/features/shitlist/data.js
  var shitlistStore = createSyncedStore({
    storageKey: "shitListEntriesList",
    dataField: "shitListEntries",
    emptyValue: {},
    serverField: "shitlist_cache_last_update",
    fallbackTtlMs: 720 * 60 * 1e3,
    // 12 hours
    fetcher: async () => {
      const responseEntries = (await api("/shit-lists"))["data"];
      const toSave = {};
      responseEntries.forEach((entry) => {
        const obj = {
          entryId: entry.id,
          playerName: entry.playerName,
          playerId: entry.playerId,
          factionId: entry.factionId,
          factionName: entry.factionName,
          isFactionBan: entry.isFactionBan,
          isApproved: entry.isApproved,
          shitListCategoryId: entry.shitListCategoryId,
          reason: entry.reason,
          updatedAt: entry.updated_at,
          shitListCategory: entry.shitListCategory
        };
        if (entry.isFactionBan) toSave["f" + entry.factionId + "#" + entry.id] = obj;
        else toSave["p" + entry.playerId + "#" + entry.id] = obj;
      });
      return toSave;
    }
  });
  var categoriesStore = createSyncedStore({
    storageKey: "shitListCategoriesList",
    dataField: "shitListCategories",
    emptyValue: {},
    serverField: "shitlist_category_cache_last_update",
    fallbackTtlMs: 720 * 60 * 1e3,
    // 12 hours
    fetcher: async () => {
      const responseEntries = (await api("/shit-list-categories"))["data"];
      const toSave = {};
      responseEntries.forEach((entry) => {
        toSave[entry.id] = {
          entryId: entry.id,
          name: entry.name,
          description: entry.description,
          isFactionBan: entry.is_faction,
          isFriendly: entry.is_friendly
        };
      });
      return toSave;
    }
  });

  // src/editions/nuke/extras.js
  var REPUTATION_LOCKED = "Always on: you can check recruiting scores, and the score is in this panel.";
  var CONTRACT_LOCKED = "Always on: your faction revives, and this says whether a revive is paid.";
  var refreshNote = () => "Also fetches the shitlist, contracts and your role again";
  var clearCaches = clearChainWatchCache;
  var viewHint = "Compact is read-only; revive contracts still show";
  function panelSections(check3) {
    const reputationLocked = SettingsManager.isReputationLocked();
    const contractLocked = SettingsManager.isActiveContractLocked();
    const sections2 = [
      check3({ key: "section:shitlist", label: "Shitlist", hint: "Faction bans always show", checked: SettingsManager.isSectionOn("shitlist") }),
      check3({
        key: "reputation",
        label: "Reputation",
        hint: reputationLocked ? REPUTATION_LOCKED : "",
        checked: SettingsManager.isReputationVisible(),
        locked: reputationLocked,
        className: "nfh-reputation-setting"
      }),
      check3({
        key: "contract",
        label: "Revive contracts, here and in the hospital list",
        hint: contractLocked ? CONTRACT_LOCKED : "",
        checked: SettingsManager.isActiveContractVisible(),
        locked: contractLocked,
        className: "nfh-contract-setting"
      })
    ];
    if ((cachedPermissions() || []).includes(RECRUITING_PERMISSION)) {
      sections2.push(
        check3({ key: "section:recruiting", label: "Recruiting score, attempts and staff notes", hint: "Staff only", checked: SettingsManager.isSectionOn("recruiting") })
      );
    }
    return sections2;
  }
  var panelFamilySettings = (check3) => check3({ key: "familyHospital", label: "Tint family members in the hospital list", checked: SettingsManager.isFamilyHospitalTint() });
  function panelExtraSettings(check3) {
    const categories = Object.values(categoriesStore.data || {}).filter((category) => !category.isFriendly).map(
      (category) => check3({
        key: `category:${category.entryId}`,
        label: category.name,
        checked: SettingsManager.isCategoryVisible(category.entryId, category.isFactionBan),
        locked: category.isFactionBan,
        hint: category.isFactionBan ? "Always shown" : ""
      })
    ).join("");
    return `<div class="nfh-pp-group">Shitlist categories</div>
    <div class="nfh-pp-categories">${categories || '<span class="nfh-pp-hint">Loading categories\u2026</span>'}</div>
    <div class="nfh-pp-hint nfh-pp-note">There is no Friendly category any more: family members are marked by their faction.</div>`;
  }
  function onPanelSetting(key, on) {
    if (key === "familyHospital") SettingsManager.setFamilyHospitalTint(on);
    else if (key === "reputation") {
      SettingsManager.setReputationVisible(on);
      applyReputationSetting();
    } else if (key === "contract") {
      SettingsManager.setActiveContractVisible(on);
      applyActiveContractSetting();
    } else if (key.startsWith("category:")) SettingsManager.toggleCategory(key.slice(9), on);
    else return false;
    return true;
  }

  // src/core/cache-sync.js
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
    localStorage.removeItem("nfhLastApiCheckTime");
    LogInfo("Force-refreshing all caches...");
    await Promise.all([
      ...stores.map((store) => store.refresh()),
      refreshUserRole(),
      refreshPermissions(),
      refreshCapabilities()
    ]);
    LogInfo("Force refresh complete.");
  }
  async function checkCacheUpdates() {
    if (!getApiToken()) {
      LogInfo("API token not available, skipping cache check.");
      performTimeBasedCacheCheck();
      return;
    }
    const now = Date.now();
    const lastApiCheckTimestamp = parseInt(
      localStorage.getItem("nfhLastApiCheckTime") || "0"
    );
    if (now - lastApiCheckTimestamp < CACHE_CHECK_INTERVAL) {
      LogInfo(
        `Skipping API cache check, last check was less than ${CACHE_CHECK_INTERVAL / 6e4} minutes ago. Running time-based checks instead.`
      );
      performTimeBasedCacheCheck();
      return;
    }
    LogInfo("Attempting API cache check (more than 5 minutes since last check).");
    try {
      const serverTimes = await api("/cache/last-updates");
      localStorage.setItem("nfhLastApiCheckTime", now.toString());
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

  // src/core/update-checker.js
  var CHECK_INTERVAL = 6 * 60 * 60 * 1e3;
  var UPDATE_NOTIFY_GRACE_PERIOD = 3 * 24 * 60 * 60 * 1e3;
  async function checkForUpdates(force = false) {
    const lastCheckTime = localStorage.getItem("nfhLastUpdateCheckTime");
    const currentTime = Date.now();
    if (!force && lastCheckTime && currentTime - lastCheckTime < CHECK_INTERVAL) {
      LogInfo(
        "Skipping update check, not enough time has passed since the last check and force update button not pressed"
      );
      return;
    }
    LogInfo("Checking for updates..." + lastCheckTime + " " + currentTime);
    localStorage.setItem("nfhLastUpdateCheckTime", currentTime);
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
        if (confirm(
          `A new version of the ${BRAND.updateName} is available (v` + githubVersion + "). Do you want to update now?"
        )) {
          window.location.href = UPDATE_URL;
        }
      } else {
        LogInfo(
          "New version " + githubVersion + " seen but still within the " + UPDATE_NOTIFY_GRACE_PERIOD / (24 * 60 * 60 * 1e3) + "-day grace period; not prompting yet."
        );
      }
    } else {
      localStorage.removeItem("nfhPendingUpdate");
      if (force) {
        alert(
          "No updates available. You are running version " + CURRENT_VERSION + ". And the latest published version is " + githubVersion + "."
        );
      }
    }
  }
  function hasUpdateGracePeriodElapsed(githubVersion) {
    const now = Date.now();
    let pending4 = null;
    try {
      pending4 = JSON.parse(localStorage.getItem("nfhPendingUpdate"));
    } catch (e2) {
      pending4 = null;
    }
    if (!pending4 || pending4.version !== githubVersion) {
      localStorage.setItem(
        "nfhPendingUpdate",
        JSON.stringify({ version: githubVersion, firstSeen: now })
      );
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

  // src/features/connect.js
  var BANNER_ID = "nfh-connect-banner";
  var NOTE_CLASS = "nfh-connect-note";
  var PENDING_KEY = "nfhConnectPending";
  var HIDDEN_KEY = "nfhConnectBannerHidden";
  var HIDE_FOR_MS = 24 * 60 * 60 * 1e3;
  var POLL_MS2 = 4e3;
  var RELOAD_AFTER_MS = 1500;
  var NOTE_HOSTS = [
    { selector: "#faction-crimes-root", place: "beforebegin" },
    ...BRAND.noteHosts,
    { selector: "#nfh-profile-panel > .nfh-panel__body", place: "beforeend" }
  ];
  var phase = null;
  var pollTimer2 = null;
  var STATE_TEXT = {
    [Connection.Missing]: `<strong>${BRAND.script} is not connected</strong> to ${BRAND.site}, so most of it is switched off.`,
    [Connection.Rejected]: `<strong>${BRAND.script} has been disconnected:</strong> ${BRAND.site} no longer accepts this device's key, so most of it is switched off.`,
    [Connection.Unreachable]: `<strong>${BRAND.script} cannot reach ${BRAND.site}</strong> right now, so what it shows may be missing or out of date.`
  };
  var NOTE_TEXT = {
    [Connection.Missing]: `${BRAND.script} is not connected to ${BRAND.site}, so this may be missing or out of date.`,
    [Connection.Rejected]: `${BRAND.script} has been disconnected from ${BRAND.site}, so this may be missing or out of date.`,
    [Connection.Unreachable]: `${BRAND.script} cannot reach ${BRAND.site} right now: this may be missing or out of date.`
  };
  var canConnect = (state12) => state12 === Connection.Missing || state12 === Connection.Rejected;
  function pending() {
    const saved2 = getValue(PENDING_KEY, null);
    if (!saved2 || typeof saved2 !== "object" || !saved2.secret || !saved2.url) return null;
    return saved2.expires > Date.now() ? saved2 : null;
  }
  function isHidden(state12) {
    try {
      const hidden = JSON.parse(localStorage.getItem(HIDDEN_KEY) || "null");
      return Boolean(hidden) && hidden.state === state12 && Date.now() - hidden.at < HIDE_FOR_MS;
    } catch (e2) {
      return false;
    }
  }
  function bannerHtml(state12) {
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
    const failed2 = phase && phase.kind === "failed" ? ` <span class="nfh-connect-error">${escapeHtml(phase.message)}</span>` : "";
    const actions = canConnect(state12) ? button3("data-nfh-connect", state12 === Connection.Rejected ? "Reconnect" : "Connect") + (BRAND.manualKey ? '<button type="button" class="nfh-connect-manual" data-nfh-connect-manual>Enter a key instead</button>' : "") : "";
    return `<span class="nfh-connect-text">${STATE_TEXT[state12]}${failed2}</span>${actions}${dismiss}`;
  }
  function renderBanner() {
    const state12 = connectionState();
    const busy2 = phase !== null && phase.kind !== "failed";
    const show = busy2 || state12 !== Connection.Connected && !isHidden(state12);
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
    const html = bannerHtml(state12);
    if (banner.__nfhHtml !== html) {
      banner.innerHTML = html;
      banner.__nfhHtml = html;
    }
    banner.classList.toggle("nfh-connect-banner--ok", Boolean(phase && phase.kind === "connected"));
    banner.classList.toggle("nfh-connect-banner--danger", !busy2 && state12 === Connection.Rejected);
  }
  function renderNotes() {
    const state12 = connectionState();
    const text = NOTE_TEXT[state12];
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
      const html = `<span>${text}</span>` + (canConnect(state12) ? ' <button type="button" class="nfh-connect-note-link" data-nfh-connect>Connect</button>' : "");
      if (note.__nfhHtml !== html) {
        note.innerHTML = html;
        note.__nfhHtml = html;
      }
    }
  }
  function render5() {
    renderBanner();
    renderNotes();
  }
  function renderSoon() {
    render5();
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
    render5();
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
        render5();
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
    render5();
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
    render5();
    try {
      const playerId = Number(getUserscriptUsersPlayerId()) || null;
      const reply = await publicApi("/script/connect", {
        method: "POST",
        data: { client: isPda ? "TornPDA" : "browser", player_id: playerId }
      });
      if (!reply || !reply.secret || !reply.url) throw new Error("unexpected reply");
      const connection = { secret: reply.secret, url: reply.url, expires: Date.now() + (reply.expires_in || 900) * 1e3 };
      setValue(PENDING_KEY, connection);
      if (tab) tab.location.href = connection.url;
      wait(connection);
    } catch (error) {
      if (tab) tab.close();
      const busy2 = error instanceof ApiError && error.status === 429;
      fail(
        busy2 ? "Too many attempts from here. Wait a few minutes and try again." : `Could not reach ${BRAND.site} to start. Check your connection and try again.`
      );
    }
  }
  async function enterKeyByHand() {
    const typed = prompt(
      `Paste your ${BRAND.keyName} (about 50 characters, made on ${BRAND.site} under your user settings).

This is NOT your Torn API key.`
    );
    const key = (typed || "").trim();
    if (!key) return false;
    if (/^[A-Za-z0-9]{16}$/.test(key)) {
      alert(
        `That looks like a Torn API key. The script needs a ${BRAND.keyName} here, which is much longer.

The easy way: press Connect instead. ${BRAND.site} will ask for your Torn key there and connect the script for you.`
      );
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
      render5();
    } else if (target.closest("[data-nfh-connect-open]")) {
      setTimeout(poll, 1e3);
    } else if (target.closest("[data-nfh-connect-dismiss]")) {
      try {
        localStorage.setItem(HIDDEN_KEY, JSON.stringify({ state: connectionState(), at: Date.now() }));
      } catch (e2) {
      }
      phase = null;
      render5();
    }
  }
  var started = false;
  function initConnect() {
    if (started || window.top !== window.self) return;
    started = true;
    document.addEventListener("click", onClick4);
    onConnectionChange(render5);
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

  // src/features/organized-crimes/data.js
  var ocConfigStore = createSyncedStore({
    storageKey: "nfhOcConfig",
    dataField: "config",
    emptyValue: null,
    serverField: "oc_config_cache_last_update",
    fallbackTtlMs: 6 * 60 * 60 * 1e3,
    // 6 hours
    fetcher: async () => {
      try {
        return (await api("/oc/config")).data || null;
      } catch (error) {
        if (error instanceof ApiError && error.status === 403) return null;
        throw error;
      }
    }
  });

  // src/features/organized-crimes/catalog.js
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

  // src/features/organized-crimes/remote.js
  var CPR_KEY = "nfhOcCprs";
  var BOARD_KEY2 = "nfhOcBoard";
  var UPLOAD_DELAY_MS = 4e3;
  var BOARD_FRESH_MS2 = 60 * 1e3;
  var BOARD_RETRY_MS = 30 * 1e3;
  function readJson2(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "null");
    } catch (e2) {
      return null;
    }
  }
  function cprState() {
    const state12 = readJson2(CPR_KEY);
    return state12 && state12.known && state12.sent ? state12 : { known: {}, sent: {} };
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
      const state12 = cprState();
      for (const [key, entry] of batch) state12.sent[key] = entry.cpr;
      localStorage.setItem(CPR_KEY, JSON.stringify(state12));
      LogInfo(`OC Assistant sent ${batch.length} CPRs`);
    } catch (error) {
      console.error("[NFH] Could not send CPRs:", error);
    }
  }
  function learnCprs(crimes) {
    const state12 = cprState();
    let changed = false;
    for (const crime of crimes) {
      for (const slot of crime.slots) {
        if (slot.occupied || slot.cpr === null) continue;
        const key = `${keyFor(crime.name)}|${keyFor(slot.name)}`;
        if (state12.known[key] !== slot.cpr) {
          state12.known[key] = slot.cpr;
          changed = true;
        }
        if (state12.sent[key] !== slot.cpr) {
          pending2.set(key, { crime: crime.name, role: slot.name, cpr: slot.cpr });
        }
      }
    }
    if (changed) localStorage.setItem(CPR_KEY, JSON.stringify(state12));
    if (pending2.size > 0 && !uploadTimer) uploadTimer = setTimeout(upload, UPLOAD_DELAY_MS);
  }
  function knownCpr(board, crimeName2, roleName) {
    const crimeKey = keyFor(crimeName2);
    const roleKey = keyFor(roleName);
    const local2 = cprState().known[`${crimeKey}|${roleKey}`];
    const remote = board && board.me && board.me.cprs && board.me.cprs[crimeKey];
    const known2 = [local2, remote ? remote[roleKey] : void 0].filter((cpr) => typeof cpr === "number");
    return known2.length > 0 ? Math.max(...known2) : null;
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
      localStorage.setItem(SPAWN_KEY, JSON.stringify({ until: Date.now() + minutes * 60 * 1e3 }));
      return { ok: true, message: `Staff have been asked for a level ${response.tier} crime.` };
    } catch (error) {
      const reason = error && error.body && error.body.error;
      if (error && error.status === 429) {
        localStorage.setItem(SPAWN_KEY, JSON.stringify({ until: Date.now() + 30 * 60 * 1e3 }));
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
      localStorage.setItem(BOARD_KEY2, JSON.stringify({ board: response.data, fetchedAt: Date.now() }));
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
    const onPage2 = new Set(pageCrimes.map((crime) => String(crime.id)));
    return board.crimes.filter((crime) => crime.status === "Recruiting" && !onPage2.has(String(crime.id))).filter((crime) => crime.slots.some((slot) => slot.player_id === null)).map((crime) => ({
      id: String(crime.id),
      name: crime.name,
      level: crime.level,
      offPage: true,
      slots: crime.slots.map((slot) => ({
        name: slot.role,
        occupied: slot.player_id !== null,
        progress: slot.progress || 0,
        cpr: slot.player_id !== null ? slot.cpr : knownCpr(board, crime.name, slot.role)
      }))
    }));
  }

  // src/features/organized-crimes/scoring.js
  var PLANNING_HOURS = 24;
  var SlotStatus = {
    Filled: "filled",
    // someone is in it
    Eligible: "eligible",
    // open, and the viewer meets the minimum
    Below: "below",
    // open, but the viewer's CPR is under the minimum
    Unrated: "unrated"
    // open, but the viewer's CPR for it is not known
  };
  var Rank = { Best: "best", Good: "good" };
  var GOOD_SLOTS = 2;
  function memberFeatures(config) {
    const settings = config && config.settings || {};
    const enabled = settings.assistant_enabled !== false;
    const suggest = enabled && settings.suggest_slots !== false;
    const warn = enabled && settings.warn_poor_slot !== false;
    return {
      enabled,
      suggest,
      warn,
      minimums: enabled && (suggest || warn || settings.show_min_cpr !== false),
      spawn: enabled && Boolean(settings.spawn_requests_enabled)
    };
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
    const fills = new Map(
      (member && Array.isArray(member.stallFill) ? member.stallFill : []).map((fill2) => [String(fill2.crime_id), fill2])
    );
    const rated = crimes.map((crime) => {
      const waitHours = hoursUntilPlanning(crime);
      const pooled = countsProductiveDays(crime, fromLevel);
      return {
        crime,
        waitHours,
        pooled,
        productive: !pooled || waitHours <= threshold,
        stalled: isStalled(crime),
        openSlots: crime.slots.filter((slot) => !slot.occupied).length,
        slots: crime.slots.map((slot) => rateSlot(slot, crime, config))
      };
    });
    const qualifying = rated.map((entry) => {
      const fill2 = fills.get(String(entry.crime.id));
      const fillPick = fill2 ? pickFillSlot(entry.slots, fill2) : null;
      return {
        ...entry,
        pick: fillPick || pickSlot(entry.slots),
        thresholdHours: threshold,
        memberLevel,
        fillsStall: Boolean(fillPick),
        fillBelow: Boolean(fillPick && fill2.below_level),
        // The faction has waived the member's level to keep this crime going.
        belowLevel: !fillPick && belowOwnLevel(entry.crime, memberLevel, config),
        tooLow: !fillPick && belowMemberLevel(entry.crime, memberLevel, levelGap)
      };
    }).filter((entry) => entry.pick);
    const withheld = holdBack ? qualifying.filter((entry) => entry.tooLow).length : 0;
    const unstalls = (entry) => entry.fillsStall || entry.stalled && !entry.belowLevel;
    const candidates = qualifying.filter((entry) => !holdBack || !entry.tooLow).sort(
      (a, b) => Number(unstalls(b)) - Number(unstalls(a)) || Number(b.productive) - Number(a.productive) || (b.crime.level ?? 0) - (a.crime.level ?? 0) || (unstalls(a) && unstalls(b) ? Number(b.stalled) - Number(a.stalled) || a.openSlots - b.openSlots : 0) || Number(b.pick.weight !== null) - Number(a.pick.weight !== null) || (a.pooled || b.pooled ? 0 : a.openSlots - b.openSlots) || a.waitHours - b.waitHours || (b.pick.weight ?? -1) - (a.pick.weight ?? -1)
    );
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
    return {
      rank,
      crime: candidate.crime,
      rated: candidate.pick,
      waitHours: candidate.waitHours,
      pooled: candidate.pooled,
      productive: candidate.productive,
      stalled: candidate.stalled,
      fillsStall: candidate.fillsStall,
      // Below the member's level, suggested only because the faction would rather it ran.
      fillsBelow: candidate.fillsStall && candidate.fillBelow,
      thresholdHours: candidate.thresholdHours,
      belowLevel: candidate.belowLevel,
      memberLevel: candidate.memberLevel
    };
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

  // src/features/debug-info.js
  var DIALOG_ID = "nfh-debug-dialog";
  var iso = (ms) => ms ? new Date(ms).toISOString() : null;
  var NO_ANSWER = {
    network: "No answer: the request failed before any reply (offline, blocked, or the app could not make it)",
    timeout: "No answer: timed out",
    empty: "No answer: the userscript manager returned nothing",
    not_json: "A reply that is not from the site's API (a block or challenge page, usually)"
  };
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
    return {
      present: true,
      settings: config.settings || null,
      crimes: Array.isArray(config.crimes) ? config.crimes.length : null,
      weights_synced_at: config.weights_synced_at ?? null,
      member_features: memberFeatures(config)
    };
  }
  function boardSummary(board) {
    if (!board) return { present: false };
    return {
      present: true,
      synced_at: board.synced_at ?? null,
      crimes: Array.isArray(board.crimes) ? board.crimes.length : null,
      my_level: board.me ? board.me.level : null,
      my_known_cprs: board.me && board.me.cprs ? Object.keys(board.me.cprs).length : null,
      sees_staff_flags: Boolean(board.members)
    };
  }
  function storedKeys() {
    const keys = {};
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (/^nfh/i.test(key)) keys[key] = (localStorage.getItem(key) || "").length;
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
    const [storage, fromPage, roles, permissions, lastUpdates, ocConfig, ocBoard] = await Promise.all([
      storageInfo(),
      probeFromPage(),
      probe("/user/get-own-roles", (body) => ({ role: body.role ?? null })),
      probe("/user/get-own-permissions", (body) => ({ permissions: body.permissions || [] })),
      probe("/cache/last-updates", (body) => ({ timestamps: body })),
      probe("/oc/config", (body) => ocConfigSummary(body.data || null)),
      probe("/oc/board", (body) => boardSummary(body.data || null))
    ]);
    return {
      generated_at: (/* @__PURE__ */ new Date()).toISOString(),
      script: {
        edition: BRAND.key,
        version: CURRENT_VERSION,
        debug_build: DEBUG,
        debug_site: DEBUG_SITE,
        api_url: API_URL,
        manager: info2.scriptHandler ? `${info2.scriptHandler} ${info2.version || ""}`.trim() : null,
        torn_pda: isPda
      },
      browser: { user_agent: navigator.userAgent, page: window.location.href },
      torn_player_id: getUserscriptUsersPlayerId() || null,
      key: { stored: token.length > 0, length: token.length, accepted: roles.status === 200 },
      site_now: {
        "/user/get-own-roles": roles,
        "/user/get-own-permissions": permissions,
        "/cache/last-updates": lastUpdates,
        "/oc/config": ocConfig,
        "/oc/board": ocBoard
      },
      site_from_page: fromPage,
      storage,
      stored: {
        role: getUserRole() || null,
        capabilities: BRAND.gated ? capabilities() : void 0,
        stores: Object.fromEntries(
          registeredStores().map((store) => [
            store.storageKey,
            { fetched_at: iso(store.timestamp), entries: countOf(store.data), stale: store.isStale() }
          ])
        ),
        oc_config: ocConfigSummary(ocConfigStore.data),
        oc_board: board ? { fetched_at: iso(board.fetchedAt), ...boardSummary(board.board) } : { present: false },
        keys: storedKeys()
      }
    };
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
    overlay.innerHTML = '<section class="nfh-panel nfh-dialog nfh-debug-dialog" role="dialog" aria-modal="true" aria-labelledby="nfh-debug-title"><div class="nfh-panel__title title-black top-round"><span id="nfh-debug-title">Debug report</span><button type="button" class="nfh-icon-btn" data-nfh-debug-close aria-label="Close">\u2715</button></div><div class="nfh-panel__body"><div class="nfh-msg nfh-msg--info nfh-debug-note"><span class="nfh-msg__mark" aria-hidden="true">i</span><span class="nfh-msg__text">Send it to the developer and pass on the short reference you get back, or copy the whole report. It never contains your key.</span></div><textarea class="nfh-input nfh-debug-text" readonly spellcheck="false" aria-label="Debug report"></textarea><div class="nfh-msg nfh-msg--success nfh-debug-sent" hidden><span class="nfh-msg__mark" aria-hidden="true">\u2713</span><span class="nfh-msg__text"><b>Sent.</b> Your reference is <input type="text" class="nfh-input nfh-debug-reference" readonly aria-label="Reference"> <button type="button" class="nfh-link-btn" data-nfh-debug-copy-reference>Copy reference</button></span></div><div class="nfh-debug-actions"><span class="nfh-debug-status" role="status"></span><button type="button" class="nfh-link-btn" data-nfh-debug-copy>Copy report</button><button type="button" class="torn-btn" data-nfh-debug-send>Send to developer</button></div></div></section>';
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

  // src/features/tours/logic.js
  var TOUR_ANCHORS = {
    "profile-panel": "#nfh-profile-panel",
    "profile-panel-settings": '#nfh-profile-panel [data-pp="settings"]',
    "script-panel": ".nfh-script-panel",
    "script-panel-tours": '.nfh-script-panel [data-nfh-tour="script-panel-tours"]',
    "check-updates": "#nfh-check-updates-btn",
    "chain-watch": "#nfh-chain-watch",
    "faction-bank": "#nfh-faction-bank",
    retals: "#nfh-retals",
    "war-board": "#nfh-war-bar",
    "oc-assistant": "#nfh-oc-bar",
    "oc-spawn-plan": "#nfh-oc-plan",
    "oc-items": "#nfh-oc-items",
    "oc-hint": "#nfh-oc-hint",
    "oc-fines-banner": "#nfh-ocf-banner",
    "batch-pay": "#nfh-batch-pay",
    "mail-templates": "#nfh-mail-templates",
    "stock-signals": "#nfh-stock-bar",
    "recruiting-scores": "#nfh-rs-bar",
    "score-this-page": '#nfh-rs-bar [data-rs-bar="score"]',
    "tours-chip": "#nfh-tours-chip"
  };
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
    const state12 = tour.state;
    return !!(state12 && state12.status === "snoozed" && state12.snoozed_until && state12.snoozed_until > nowSec2);
  }
  function isPending(tour, nowSec2) {
    return (tour.mode === "new" || tour.mode === "changed") && !isSnoozed(tour, nowSec2);
  }
  function autoStartTour(tours, { nowSec: nowSec2, pda, sectionOn: sectionOn2 }) {
    return (tours || []).find(
      (tour) => tour.core && tour.mode === "new" && isPending(tour, nowSec2) && tourShown(tour, { pda, sectionOn: sectionOn2 })
    ) || null;
  }
  function pendingTours(tours, { nowSec: nowSec2, pda, sectionOn: sectionOn2 }) {
    return (tours || []).filter((tour) => isPending(tour, nowSec2) && tourShown(tour, { pda, sectionOn: sectionOn2 }));
  }
  function otherTours(tours, { nowSec: nowSec2, pda, sectionOn: sectionOn2 }) {
    return (tours || []).filter((tour) => !isPending(tour, nowSec2) && tourShown(tour, { pda, sectionOn: sectionOn2 }));
  }
  function withState(tour, state12) {
    const opened = state12.status !== "snoozed";
    return { ...tour, state: state12, mode: opened ? "seen" : tour.mode, change_note_html: opened ? null : tour.change_note_html };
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
  function placeCard(rect, card, view3, placement2 = "auto", gap = 12) {
    const fits = {
      bottom: rect.bottom + gap + card.height <= view3.height,
      top: rect.top - gap - card.height >= 0,
      right: rect.right + gap + card.width <= view3.width,
      left: rect.left - gap - card.width >= 0
    };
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
    return { side, top: clamp3(top, view3.height - card.height), left: clamp3(left, view3.width - card.width) };
  }
  function fullStepIndex(tour, index, { pda = false } = {}) {
    const step = stepsFor(tour, { pda })[index];
    const at = step ? tour.steps.indexOf(step) : -1;
    return at === -1 ? index : at;
  }

  // src/features/tours/data.js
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
  var toursStore = createSyncedStore({
    storageKey: "nfhToursCache",
    dataField: "tours",
    emptyValue: null,
    serverField: "script_tours_last_update",
    fallbackTtlMs: 24 * 60 * 60 * 1e3,
    enabled: () => !!getApiToken(),
    fetcher: async () => {
      const drafts = toursPrefs().drafts ? "?drafts=1" : "";
      const answer = await api(`/script/tours${drafts}`);
      return {
        version: CURRENT_VERSION,
        drafts: !!drafts,
        preview: !!answer.preview,
        tours: Array.isArray(answer.tours) ? answer.tours : []
      };
    }
  });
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
        toursStore.update(
          (kept) => kept ? { ...kept, tours: kept.tours.map((t) => t.id === tour.id ? withState(t, answer.state) : t) } : kept
        );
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
    api(`/script/tours/${tour.id}/steps/${step.id}/missing`, { method: "POST", data: { page } }).catch(
      (error) => LogInfo("[tours] missing element not reported", error)
    );
  }
  async function resetProgress(tourId = null) {
    await api("/script/tours/reset", { method: "POST", data: tourId ? { tour: tourId } : {} });
    await toursStore.refresh();
  }

  // src/features/tours/picker.js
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
    return text.length > TEXT_LIMIT ? `${text.slice(0, TEXT_LIMIT - 1)}\u2026` : text;
  }
  function barHtml(note = "") {
    const record = session.mode === "record";
    const what = record ? `Recording steps for <b>${escapeHtml(session.title)}</b>` : `Picking the element for <b>${escapeHtml(session.title)}</b> \xB7 ${escapeHtml(session.label || "")}`;
    const how = session.paused ? "Paused: Torn's page works as usual. Resume to pick again." : record ? "Click each element in order; each one becomes a step. Pause to move to another page." : "Click the element this step is about.";
    const button3 = (act3, label, cls = "nfh-btn") => `<button type="button" class="${cls}" data-nfh-pick="${act3}">${label}</button>`;
    const actions = session.done ? button3("close", "Close") : [
      record ? button3("pause", session.paused ? "Resume" : "Pause") : button3("none", "No element"),
      button3("done", record ? `Done (${session.count})` : "Cancel", "nfh-btn nfh-btn--primary")
    ].join("");
    return `<div class="nfh-panel__title title-black top-round"><span>${escapeHtml(BRAND.script)} \xB7 tour editor</span></div><div class="nfh-panel__body"><div class="nfh-msg nfh-msg--${session.done ? "success" : "info"}"><span class="nfh-msg__mark" aria-hidden="true">${session.done ? "\u2713" : "i"}</span><span class="nfh-msg__text"><span>${note || `${what}. ${how}`}</span></span></div><div class="nfh-tour-picker__actions"><span class="nfh-tour-picker__hover" aria-live="polite"></span>${actions}</div></div>`;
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
    let box3 = document.getElementById(RING_ID);
    if (!element) {
      if (box3) box3.remove();
      return;
    }
    if (!box3) {
      box3 = document.createElement("div");
      box3.id = RING_ID;
      box3.className = "nfh-tour-ring nfh-tour-ring--pick";
      box3.setAttribute("aria-hidden", "true");
      document.body.appendChild(box3);
    }
    const rect = element.getBoundingClientRect();
    Object.assign(box3.style, { top: `${rect.top - 2}px`, left: `${rect.left - 2}px`, width: `${rect.width + 4}px`, height: `${rect.height + 4}px` });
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

  // src/features/tours/view.js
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
          const keep2 = child.tagName === "A" && attribute.name === "href" && /^https?:\/\//i.test(attribute.value);
          if (!keep2) child.removeAttribute(attribute.name);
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
    return `<section class="nfh-panel nfh-tour" role="dialog" aria-labelledby="nfh-tour-title" data-nfh-tour-card><div class="nfh-panel__title title-black top-round"><span id="nfh-tour-title">${escapeHtml(tour.title)}${draft}</span><span class="nfh-panel__tools"><span class="nfh-tour__count">${index + 1} of ${count}</span><button type="button" class="nfh-icon-btn" data-nfh-tour-act="close" aria-label="Close the tour">\u2715</button></span></div><div class="nfh-panel__body"><div class="nfh-block nfh-tour__block">` + note + mediaHtml(step.media) + (step.title ? `<div class="nfh-block__head nfh-tour__step-title">${escapeHtml(step.title)}</div>` : "") + `<div class="nfh-tour__text">${cleanHtml(step.body_html)}</div>` + action + `</div><div class="nfh-tour__nav">` + (nav.back ? act2("back", "Back", "nfh-link-btn") : "") + (nav.later ? act2("later", "Not now", "nfh-link-btn") : "") + goHint + act2(nav.forward, forward, "torn-btn") + `</div></div></section>`;
  }
  function awayHtml({ tour, index, count }) {
    return `<div class="nfh-msg nfh-msg--info nfh-tour-away" role="status"><span class="nfh-msg__mark" aria-hidden="true">i</span><span class="nfh-msg__text"><b>${escapeHtml(tour.title)}</b> \xB7 step ${index + 1} of ${count} is on another page. ` + act2("go", "Take me there", "nfh-link-btn") + " \xB7 " + act2("close", "Stop the tour", "nfh-link-btn") + `</span></div>`;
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
      body = '<div class="nfh-block"><div class="nfh-row"><span class="nfh-row__value nfh-muted">Loading\u2026</span></div></div>';
    } else if (error) {
      body = `<div class="nfh-msg nfh-msg--danger"><span class="nfh-msg__mark" aria-hidden="true">!</span><span class="nfh-msg__text">Couldn't load the tours from ${escapeHtml(BRAND.site)}. ${act2("retry", "Try again", "nfh-link-btn")}</span></div>`;
    } else {
      const section2 = (title, tours, isPending2) => tours.length ? `<div class="nfh-block"><div class="nfh-block__head">${title}</div><ul class="nfh-tours-list">${tours.map((t) => tourRow(t, isPending2)).join("")}</ul></div>` : "";
      body = section2("New for you", pending4, true) + section2("Tours", others, false) + (pending4.length + others.length === 0 ? '<div class="nfh-block"><div class="nfh-row"><span class="nfh-row__value">No tours for you yet.</span></div></div>' : "");
    }
    const settings = `<div class="nfh-block nfh-tours-settings"><div class="nfh-block__head">Settings</div><label class="nfh-tours-settings__row"><input type="checkbox" data-nfh-tour-pref="on"${prefs4.on ? " checked" : ""}> Show tours and what's new on Torn's pages</label>` + (preview ? `<label class="nfh-tours-settings__row"><input type="checkbox" data-nfh-tour-pref="drafts"${prefs4.drafts ? " checked" : ""}> Preview draft tours</label>` : "") + `<div class="nfh-tours-settings__row">${act2("reset", "Start every tour afresh", "nfh-link-btn")}<span class="nfh-tours-settings__status" role="status"></span></div></div>`;
    return `<section class="nfh-panel nfh-dialog nfh-tours-dialog" role="dialog" aria-modal="true" aria-labelledby="nfh-tours-title"><div class="nfh-panel__title title-black top-round"><span id="nfh-tours-title">What's new in ${escapeHtml(BRAND.script)}</span><button type="button" class="nfh-icon-btn" data-nfh-tour-act="list-close" aria-label="Close">\u2715</button></div><div class="nfh-panel__body">${body}${settings}</div></section>`;
  }

  // src/features/tours/index.js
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
      const run = JSON.parse(localStorage.getItem(RUN_KEY2) || "null");
      return run && run.tour && Array.isArray(run.tour.steps) ? run : null;
    } catch (e2) {
      return null;
    }
  }
  function saveRun2(run) {
    try {
      if (run) localStorage.setItem(RUN_KEY2, JSON.stringify(run));
      else localStorage.removeItem(RUN_KEY2);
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
    element.innerHTML = cardHtml({
      tour: run.tour,
      step,
      index,
      count: steps.length,
      nav: { back: index > 0, later: run.auto && index === 0, forward: forwardKind(steps, index) }
    });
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
      Object.assign(ring2.style, {
        top: `${rect.top - 4}px`,
        left: `${rect.left - 4}px`,
        width: `${rect.width + 8}px`,
        height: `${rect.height + 8}px`
      });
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
      media.addEventListener(
        "error",
        async () => {
          try {
            const response = await request({ method: "GET", url: media.getAttribute("src"), responseType: "blob" });
            if (response.response instanceof Blob) media.src = URL.createObjectURL(response.response);
          } catch (e2) {
            media.remove();
          }
        },
        { once: true }
      );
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
    ensureInjected({
      containerSelector: CHIP_NEAR,
      isPresent: () => document.getElementById(CHIP_ID) !== null,
      inject: (before) => {
        const row3 = document.createElement("div");
        row3.id = CHIP_ID;
        row3.className = "nfh-tours-row";
        row3.innerHTML = chipHtml(chipLabel(count));
        row3.addEventListener("click", (event) => {
          if (event.target.closest("[data-nfh-tour-act='list']")) openToursList();
        });
        const icons = before.closest('[class*="accountLinksWrap"]');
        if (icons) icons.after(row3);
        else before.parentElement.insertBefore(row3, before);
      }
    });
  }
  function closeList() {
    const list = document.getElementById(LIST_ID);
    if (list) list.remove();
  }
  function drawList(overlay, { loading = false, error = false } = {}) {
    const tours = keptTours() || [];
    overlay.innerHTML = listHtml({
      pending: pendingTours(tours, context()),
      others: otherTours(tours, context()),
      prefs: toursPrefs(),
      preview: mayPreview(),
      loading,
      error
    });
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
        button3.parentElement.innerHTML = 'Start every tour afresh? <button type="button" class="nfh-link-btn" data-nfh-tour-act="reset-yes">Start afresh</button> \xB7 <button type="button" class="nfh-link-btn" data-nfh-tour-act="reset-no">Keep my progress</button>';
        return;
      }
      if (what === "reset-no") return drawList(overlay);
      if (what === "reset-yes") {
        button3.disabled = true;
        button3.textContent = "Starting afresh\u2026";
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

  // src/features/faction-buttons.js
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
      btn.textContent = "Refreshing\u2026";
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
      btn.textContent = "Collecting\u2026";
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
  function buildPanel2() {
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
    ensureInjected({
      containerSelector: CONTAINER_SELECTOR,
      isPresent: () => !!document.getElementById(CHECK_UPDATES_ID),
      inject: (container) => {
        container.appendChild(buildPanel2());
        syncOptInPrompt();
        LogInfo("Faction control buttons inserted");
      }
    });
  }
  var faction_buttons_default = {
    name: "faction-buttons",
    pages: [PageType.FactionControl],
    init: init4
  };

  // src/features/shitlist/render.js
  function isFriendlyEntry(entry) {
    if (entry.shitListCategory && entry.shitListCategory.is_friendly) return true;
    const category = categoriesStore.data && categoriesStore.data[entry.shitListCategoryId];
    return Boolean(category && category.isFriendly);
  }
  function entriesFor(playerId, factionId) {
    const shown4 = [];
    let hidden = 0;
    const sectionOn2 = SettingsManager.isSectionOn("shitlist");
    const prefixes = [];
    if (factionId) prefixes.push(`f${factionId}#`);
    if (playerId) prefixes.push(`p${playerId}#`);
    const entries = shitlistStore.data || {};
    for (const prefix of prefixes) {
      for (const key in entries) {
        if (!key.startsWith(prefix)) continue;
        const entry = entries[key];
        if (isFriendlyEntry(entry)) continue;
        if (!entry.isFactionBan && !sectionOn2) continue;
        if (!SettingsManager.isCategoryVisible(entry.shitListCategoryId, entry.isFactionBan)) {
          hidden++;
          continue;
        }
        shown4.push(entry);
      }
    }
    return { shown: shown4, hidden };
  }
  function categoryName(entry) {
    return entry.shitListCategory && entry.shitListCategory.name || "Shitlisted";
  }
  function categoryNames(entries) {
    return [...new Set(entries.map(categoryName))].join(", ");
  }
  function entryHtml(entry) {
    const tags = [];
    if (entry.isFactionBan) tags.push('<span class="nfh-tag nfh-tag--danger">Whole faction</span>');
    if (!entry.isApproved && !entry.isFactionBan) tags.push('<span class="nfh-tag nfh-tag--warning">Pending approval</span>');
    let updated = "";
    if (entry.updatedAt) {
      const date = new Date(entry.updatedAt);
      updated = `<div class="nfh-row"><span class="nfh-row__label">Updated</span><span class="nfh-row__value" title="${escapeHtml(`${formatDateTime(date)} TCT`)}">${escapeHtml(timeSince(date))}</span></div>`;
    }
    return `<div class="nfh-sl-entry">
    <div class="nfh-row"><span class="nfh-row__label">Reason</span><span class="nfh-row__value">${escapeHtml(entry.reason)}</span></div>
    <div class="nfh-row"><span class="nfh-row__label">Category</span><span class="nfh-row__value"><b class="nfh-low">${escapeHtml(categoryName(entry))}</b> ${tags.join(" ")}</span></div>
    ${updated}
  </div>`;
  }

  // src/features/hospital.js
  function getPlayerAndFactionFromHospitalRow(li) {
    let playerId = null;
    let factionId = null;
    try {
      const playerLink2 = li.querySelector('a.user.name[href*="profiles.php"]');
      if (playerLink2 && playerLink2.href) {
        const playerMatch = playerLink2.href.match(/XID=(\d+)/);
        if (playerMatch) {
          playerId = playerMatch[1];
        }
      }
      const factionLink = li.querySelector('a.user.faction[href*="factions.php"]');
      if (factionLink && factionLink.href) {
        const factionMatch = factionLink.href.match(/ID=(\d+)/);
        if (factionMatch) {
          factionId = factionMatch[1];
        }
      }
    } catch (error) {
      LogInfo("Error parsing hospital row: " + error.message);
    }
    return { playerId, factionId };
  }
  function checkShitlistStatus(playerId, factionId) {
    return entriesFor(playerId, factionId).shown.length ? "shitlist" : null;
  }
  function checkFamilyStatus(factionId) {
    if (!factionId || !SettingsManager.isFamilyHospitalTint()) return null;
    return isFamilyFaction(factionId) === true ? "friendly" : null;
  }
  var ROW_TAGS = {
    contract: ["info", "Contract"],
    friendly: ["success", "Family"],
    shitlist: ["danger", "Shitlisted"]
  };
  function applyHospitalRowColor(li, status) {
    li.classList.remove(
      "nfh-hospital-contract",
      "nfh-hospital-friendly",
      "nfh-hospital-shitlist"
    );
    li.querySelectorAll(".nfh-hospital-tag").forEach((tag2) => tag2.remove());
    if (status === "contract") {
      li.classList.add("nfh-hospital-contract");
    } else if (status === "friendly") {
      li.classList.add("nfh-hospital-friendly");
    } else if (status === "shitlist") {
      li.classList.add("nfh-hospital-shitlist");
    }
    const tag = ROW_TAGS[status];
    const name = li.querySelector('a.user.name[href*="profiles.php"]');
    if (tag && name) {
      const element = document.createElement("span");
      element.className = `nfh-tag nfh-tag--${tag[0]} nfh-hospital-tag`;
      element.textContent = tag[1];
      name.insertAdjacentElement("afterend", element);
    }
  }
  function reprocessHospitalRows() {
    document.querySelectorAll(".user-info-list-wrap .nfh-hospital-processed").forEach((li) => li.classList.remove("nfh-hospital-processed"));
    processHospitalRows();
  }
  shitlistStore.subscribe(reprocessHospitalRows);
  contractsStore.subscribe(reprocessHospitalRows);
  onActiveContractSettingChanged(reprocessHospitalRows);
  onSettingsChanged(reprocessHospitalRows);
  onUserRoleRefreshed(reprocessHospitalRows);
  function processHospitalRows() {
    LogInfo("Processing hospital rows...");
    const showContracts = SettingsManager.isActiveContractVisible();
    if (!(showContracts && contractsStore.data.length) && !Object.keys(shitlistStore.data).length && !(familyFactions() || []).length) {
      LogInfo("No contracts or shitlist data available");
      return;
    }
    const userInfoList = document.querySelector(".user-info-list-wrap");
    if (!userInfoList) {
      LogInfo("Hospital list not found");
      return;
    }
    const listItems = userInfoList.querySelectorAll(":scope > li");
    LogInfo(`Found ${listItems.length} hospital rows`);
    listItems.forEach((li) => {
      if (li.classList.contains("nfh-hospital-processed")) {
        return;
      }
      const { playerId, factionId } = getPlayerAndFactionFromHospitalRow(li);
      if (!playerId) {
        LogInfo("Could not extract player ID from row");
        return;
      }
      LogInfo(`Processing player ${playerId}, faction ${factionId || "none"}`);
      if (showContracts && findActiveContract(factionId, playerId)) {
        LogInfo(`Player ${playerId} has active contract - applying teal`);
        applyHospitalRowColor(li, "contract");
        li.classList.add("nfh-hospital-processed");
        return;
      }
      const shitlistStatus = checkFamilyStatus(factionId) || checkShitlistStatus(playerId, factionId);
      if (shitlistStatus) {
        LogInfo(`Player ${playerId} has shitlist status: ${shitlistStatus}`);
        applyHospitalRowColor(li, shitlistStatus);
        li.classList.add("nfh-hospital-processed");
        return;
      }
      applyHospitalRowColor(li, null);
      li.classList.add("nfh-hospital-processed");
    });
  }
  var isHospitalObserverSetup = false;
  function init5() {
    if (isHospitalObserverSetup) return;
    isHospitalObserverSetup = true;
    LogInfo("Setting up hospital observer...");
    waitForElm(".user-info-list-wrap").then((userInfoList) => {
      LogInfo("Hospital list found, processing initial rows...");
      processHospitalRows();
      const observer7 = new MutationObserver(() => {
        LogInfo("Hospital list changed, reprocessing rows...");
        processHospitalRows();
      });
      observer7.observe(userInfoList, {
        childList: true,
        subtree: true
      });
      LogInfo("Hospital observer active");
    });
  }
  var hospital_default = {
    name: "hospital",
    pages: [PageType.Hospital],
    init: init5
  };

  // src/core/torn-editor.js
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
      const timer4 = setTimeout(() => {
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
        clearTimeout(timer4);
        document.removeEventListener(RESPONSE2, listener);
        if (answer.ok) resolve(answer);
        else reject(new Error(answer.error || "The editor refused."));
      }
      document.addEventListener(RESPONSE2, listener);
      document.dispatchEvent(new CustomEvent(REQUEST2, { detail: JSON.stringify({ id, op, elementId, html }) }));
    });
  }
  function findEditor(root5) {
    return root5 ? root5.querySelector('.mce-content-body[contenteditable="true"], [contenteditable="true"]') : null;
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

  // src/features/organized-crimes/page.js
  var CRIMES_ROOT_SELECTOR = "#faction-crimes-root";
  var SubTab = {
    Recruiting: "recruiting",
    Planning: "planning",
    Completed: "completed"
  };
  function activeSubTab(root5) {
    for (const name of root5.querySelectorAll('[class^="tabName___"]')) {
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
    return {
      el,
      headerEl,
      titleEl,
      name: titleEl.textContent.trim(),
      // On an empty slot this is the viewer's own CPR for the role; on a filled
      // one it is the occupant's.
      cpr: Number.isNaN(cpr) ? null : cpr,
      occupied,
      playerId: playerId ? playerId[1] : null,
      progress: occupied ? planningProgress(el) : 0,
      joinButton
    };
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
  function readCrimes(root5) {
    const crimes = [];
    for (const el of root5.querySelectorAll("[data-oc-id]")) {
      const name = crimeName(el);
      if (!name) continue;
      const levelEl = el.querySelector('[class^="levelValue___"]');
      const slots = [];
      for (const headerEl of el.querySelectorAll('button[class^="slotHeader___"]')) {
        const slot = readSlot(headerEl);
        if (slot) slots.push(slot);
      }
      crimes.push({
        id: el.getAttribute("data-oc-id"),
        el,
        name,
        level: levelEl ? parseInt(levelEl.textContent, 10) || null : null,
        slots
      });
    }
    return crimes;
  }
  var JoinState = {
    Open: "open",
    // at least one slot can be joined
    Blocked: "blocked",
    // there are open slots, but Torn has every Join button disabled
    Full: "full"
    // no open slot is loaded
  };
  function joinState(crimes) {
    const buttons2 = crimes.flatMap(
      (crime) => crime.slots.map((slot) => slot.joinButton).filter(Boolean)
    );
    if (buttons2.length === 0) return JoinState.Full;
    return buttons2.some((button3) => !button3.disabled) ? JoinState.Open : JoinState.Blocked;
  }

  // src/features/kick-risk/logic.js
  function riskTier(kick) {
    if (kick === null || kick === void 0) return null;
    if (kick >= 35) return "high";
    if (kick >= 25) return "moderate";
    if (kick >= 15) return "elevated";
    return "low";
  }
  var REASON_LIMIT = 200;
  var NEW_MEMBER_DAYS = 100;
  var SHORT = {
    avg_daily_energy_spend_7: "avgE7",
    avg_daily_energy_spend_30: "avgE30",
    average_daily_xanax_taken_30_days: "xanDaily"
  };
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
    if (percent === 0) return "\xB1 0%";
    return `${percent < 0 ? "\u2193" : "\u2191"} ${Math.abs(percent)}%`;
  }
  function formatStat(stat) {
    const value = number(stat.value);
    return value === null ? stat.shown || "\u2014" : value;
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
    }).join(" \xB7 ");
  }
  function deltaText(delta) {
    if (delta === null || delta === void 0 || !Number.isFinite(Number(delta))) return "";
    const n = Math.round(Number(delta) * 10) / 10;
    if (n === 0) return "no change since last week";
    return `${n > 0 ? "\u2191" : "\u2193"} ${Math.abs(n)} since last week`;
  }

  // src/features/kick-risk/index.js
  var ROOT = "#option-members-root";
  var CACHE_KEY2 = "nfhKickRisk";
  var DENIED_KEY = "nfhKickRiskDenied";
  var RETURN_KEY = "nfhKickReturn";
  var CACHE_MS = 10 * 60 * 1e3;
  var DENIED_MS = 12 * 60 * 60 * 1e3;
  var KICK_WAIT_MS = 30 * 1e3;
  var state4 = {
    data: null,
    loading: null,
    open: /* @__PURE__ */ new Set(),
    pendingKick: null,
    offer: null
    // { id, name, reason, welcome, busy, done, error }
  };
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
    const denied = readJson3(localStorage, DENIED_KEY);
    if (denied && Date.now() - denied < DENIED_MS) return null;
    const cached = readJson3(localStorage, CACHE_KEY2);
    if (cached && Date.now() - cached.at < CACHE_MS) {
      state4.data = cached.data;
      return state4.data;
    }
    state4.loading = api("/faction-monitor/members").then((data) => {
      state4.data = data;
      writeJson(localStorage, CACHE_KEY2, { at: Date.now(), data });
      return data;
    }).catch((error) => {
      if (error instanceof ApiError && (error.status === 403 || error.status === 404)) writeJson(localStorage, DENIED_KEY, Date.now());
      LogInfo("[kick-risk]", error);
      return null;
    }).finally(() => {
      state4.loading = null;
      schedule();
    });
    return state4.loading;
  }
  var memberById = (id) => (state4.data?.members || []).find((member) => member.player_id === Number(id)) || null;
  function rows(root5) {
    return [...root5.querySelectorAll('[class*="rowWrapper___"]')].map((element) => {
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
    return { tier, text, title: `Kick risk ${percent}% (faction monitor)${member.kick_risk_note ? ` \xB7 ${member.kick_risk_note}` : ""}. Click for details.` };
  }
  function decorateRow(row3) {
    const member = row3.id ? memberById(row3.id) : null;
    const host2 = row3.element.querySelector('[class*="userInfoBox___"]') || row3.element.querySelector('[class*="member___"]');
    let badge = row3.element.querySelector(".nfh-kr-badge");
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
          state4.open.has(row3.id) ? state4.open.delete(row3.id) : state4.open.add(row3.id);
          schedule(0);
        });
        host2.appendChild(badge);
      }
      badge.dataset.player = row3.id;
      const className = `nfh-kr-badge nfh-kr-badge--${tier}`;
      if (badge.className !== className) badge.className = className;
      if (badge.textContent !== text) badge.textContent = text;
      if (badge.title !== title) badge.title = title;
      badge.setAttribute("aria-label", title);
    }
    const days = member ? daysSince(member.last_action_at) : null;
    const away = awayTier(days);
    let chip = row3.element.querySelector(".nfh-kr-away");
    if (!away || !host2) {
      chip?.remove();
    } else {
      if (!chip) {
        chip = document.createElement("button");
        chip.type = "button";
        chip.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          state4.open.has(row3.id) ? state4.open.delete(row3.id) : state4.open.add(row3.id);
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
    let detail = row3.element.querySelector(":scope > .nfh-kr-detail");
    if (member && state4.open.has(row3.id)) {
      const html = detailHtml(member);
      if (!detail) {
        detail = document.createElement("div");
        detail.className = "nfh-cw nfh-kr-detail";
        detail.addEventListener("click", (event) => {
          if (event.target.closest('[data-kr="close"]')) {
            state4.open.delete(row3.id);
            schedule(0);
          }
        });
        row3.element.appendChild(detail);
      }
      if (detail.innerHTML !== html) detail.innerHTML = html;
    } else {
      detail?.remove();
    }
    decorateConfirm(row3, member);
  }
  function statHtml(stat, change) {
    const extra = change !== void 0 && change !== null ? ` <span class="nfh-kr-change nfh-kr-change--${change < 0 ? "down" : "up"}">${escapeHtml(changeText(change))}</span>` : "";
    const target = stat.target !== null && stat.target !== void 0 ? ` <span class="nfh-cw-muted">target ${escapeHtml(formatTarget(stat))}</span>` : "";
    return `<span class="nfh-kr-stat${stat.below_target ? " nfh-kr-stat--below" : ""}"><span class="nfh-cw-muted">${escapeHtml(stat.label)}</span> <strong>${escapeHtml(
      formatStat(stat)
    )}</strong>${extra}${stat.below_target ? target : ""}</span>`;
  }
  function riskHtml(member) {
    const days = daysSince(member.last_action_at);
    const parts2 = [];
    if (member.departure_risk !== null && member.departure_risk !== void 0) {
      const delta = deltaText(member.risk_delta);
      parts2.push(
        `<span class="nfh-kr-stat"><span class="nfh-cw-muted">Leave risk</span> <strong>${escapeHtml(Math.round(member.departure_risk))}%</strong>${delta ? ` <span class="nfh-cw-muted" title="Change in the member's overall risk since the run before">${escapeHtml(delta)}</span>` : ""}</span>`
      );
    }
    if (member.last_action_at !== void 0) {
      const at = member.last_action_at ? ` title="${escapeHtml(member.last_action_at.replace("T", " ").replace(/:\d\dZ$/, " TCT"))}"` : "";
      parts2.push(
        `<span class="nfh-kr-stat${awayTier(days) ? " nfh-kr-stat--below" : ""}"${at}><span class="nfh-cw-muted">Last online</span> <strong>${escapeHtml(lastOnlineText(days))}</strong></span>`
      );
    }
    const why = (label, reasons) => reasons && reasons.length ? `<div class="nfh-kr-why"><span class="nfh-cw-muted">${label}:</span> ${escapeHtml(reasonsText(reasons))}</div>` : "";
    const line = parts2.length ? `<div class="nfh-kr-stats">${parts2.join("")}</div>` : "";
    return line + why("Kick risk raised by", member.kick_reasons) + why("Leave risk raised by", member.departure_reasons);
  }
  function detailHtml(member) {
    const stats = member.stats.map((stat) => statHtml(stat, stat.key === "avg_daily_energy_spend_7" ? member.energy_change_pct : void 0)).join("");
    const missed = member.missed.length ? `<div class="nfh-kr-missed"><span class="nfh-cw-muted">Below target:</span> ${member.missed.map((stat) => statHtml(stat)).join("")}</div>` : "";
    const monitor = state4.data?.monitor_url ? `<a href="${escapeHtml(state4.data.monitor_url)}" target="_blank" rel="noopener">Full monitor \u2197</a>` : "";
    const kick = !hasModel() ? "Faction monitor" : member.kick_risk === null || member.kick_risk === void 0 ? "No kick risk score" : `Kick risk ${Math.round(member.kick_risk)}%`;
    return `<div class="nfh-cw-bar nfh-kr-detail-head"><span class="nfh-cw-toggle">${kick}</span>
      <span class="nfh-cw-status">${member.kick_risk_note && member.departure_risk === void 0 ? escapeHtml(member.kick_risk_note) : ""}</span>
      <span class="nfh-kr-detail-links">${monitor} <button type="button" class="nfh-cw-btn" data-kr="close" aria-label="Close">\u2715</button></span></div>
    <div class="nfh-kr-body"><div class="nfh-kr-block">${riskHtml(member)}<div class="nfh-kr-stats">${stats}</div>${missed}</div></div>`;
  }
  function decorateConfirm(row3, member) {
    const confirm2 = row3.element.querySelector('[class*="confirm___"]');
    let area = confirm2?.querySelector(".nfh-kr-kick");
    if (!confirm2) return;
    const inOc = !!confirm2.querySelector('[class*="kickError___"]') && /organi[sz]ed crime/i.test(confirm2.textContent);
    const reason = member ? kickReason(member) : null;
    let html;
    let tone = "info";
    if (inOc) {
      tone = "warning";
      html = `<span class="nfh-msg__mark" aria-hidden="true">!</span><span class="nfh-msg__text"><b>In an organized crime:</b> remove them from it, then come back.</span>
      <span class="nfh-kr-kick-end"><a class="nfh-cw-btn" href="#/tab=crimes" data-kr="to-crimes">Find their crime \u203A</a></span>`;
    } else if (reason) {
      html = `<span class="nfh-msg__mark" aria-hidden="true">i</span><span class="nfh-msg__text nfh-kr-reason"><b>Suggested reason:</b> ${escapeHtml(reason)}</span>
      <span class="nfh-kr-kick-end"><button type="button" class="nfh-cw-btn nfh-cw-btn--primary" data-kr="fill">Fill in</button>
      ${state4.data?.monitor_url ? `<a href="${escapeHtml(state4.data.monitor_url)}" target="_blank" rel="noopener" title="Targets are set on the faction monitor">${state4.data.has_targets ? "Targets" : "Set targets"} \u2197</a>` : ""}</span>`;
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
          writeJson(sessionStorage, RETURN_KEY, { id: row3.id, name: row3.name });
        }
      });
      confirm2.appendChild(area);
    }
    area.dataset.reason = reason || "";
    area.classList.toggle("nfh-msg--info", tone === "info");
    area.classList.toggle("nfh-msg--warning", tone === "warning");
    if (area.innerHTML !== html) area.innerHTML = html;
  }
  function watchKick(root5) {
    root5.addEventListener(
      "click",
      (event) => {
        const button3 = event.target.closest('[class*="confirm___"] button');
        if (!event.isTrusted || !button3 || button3.disabled || button3.textContent.trim() !== "Yes") return;
        const element = button3.closest('[class*="rowWrapper___"]');
        const row3 = rows(root5).find((candidate) => candidate.element === element);
        if (!row3?.id) return;
        const input = element.querySelector('input[class*="reasonInput___"]');
        const member = memberById(row3.id);
        state4.pendingKick = { id: row3.id, name: row3.name, reason: input?.value.trim() || (member ? kickReason(member) : ""), at: Date.now() };
      },
      true
    );
  }
  function checkKick(root5) {
    const pending4 = state4.pendingKick;
    if (!pending4) return;
    if (Date.now() - pending4.at > KICK_WAIT_MS) {
      state4.pendingKick = null;
      return;
    }
    if (rows(root5).some((row3) => row3.id === pending4.id)) return;
    state4.pendingKick = null;
    if (!allowed("faction.blacklist")) return;
    state4.offer = { id: pending4.id, name: pending4.name, reason: pending4.reason, welcome: false, busy: false, done: false, error: null };
  }
  function renderOffer(root5) {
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
      root5.parentElement.insertBefore(panel3, root5);
    }
    const name = escapeHtml(offer.name || `#${offer.id}`);
    if (offer.done) {
      panel3.innerHTML = `<div class="nfh-cw-bar"><span class="nfh-cw-toggle">Faction blacklist</span><span class="nfh-cw-status"></span>
      <button type="button" class="nfh-cw-btn" data-kr="dismiss" aria-label="Dismiss">\u2715</button></div>
      <div class="nfh-kr-body"><div class="nfh-msg nfh-msg--success"><span class="nfh-msg__mark" aria-hidden="true">\u2713</span><span class="nfh-msg__text nfh-cw-ok">Added ${name} to the faction blacklist.</span></div></div>`;
      return;
    }
    if (panel3.querySelector('[data-kr="reason"]') && !offer.error && !offer.refresh) return;
    offer.refresh = false;
    panel3.innerHTML = `<div class="nfh-cw-bar"><span class="nfh-cw-toggle">Faction blacklist</span><span class="nfh-cw-status">${name} was kicked</span>
      <button type="button" class="nfh-cw-btn" data-kr="dismiss" aria-label="Dismiss">\u2715</button></div>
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
    const root5 = document.querySelector(ROOT);
    if (!root5) return;
    checkKick(root5);
    if (state4.data) for (const row3 of rows(root5)) decorateRow(row3);
    renderOffer(root5);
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
    <button type="button" class="nfh-link-btn" data-kr="dismiss" aria-label="Dismiss">\u2715</button></span>`;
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
      const ours2 = records.every(
        (record) => [...record.addedNodes, ...record.removedNodes].every((node) => node.nodeType !== 1 || /(^|\s)nfh-/.test(node.className || "") || node.closest?.('[class*="nfh-kr"]'))
      );
      if (!ours2) schedule();
    });
    observer.observe(element, { childList: true, subtree: true });
  }
  var kick_risk_default = {
    name: "Kick risk",
    pages: [PageType.FactionControlMembers, PageType.FactionCrimes, PageType.Faction],
    init() {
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
        const root5 = document.querySelector("#faction-crimes-root");
        if (root5) observe(root5);
        return;
      }
      if (!onMembers) {
        observer?.disconnect();
        observedRoot = null;
        return;
      }
      let tries = 15;
      const attach = () => {
        const root5 = document.querySelector(ROOT);
        if (root5) {
          if (!root5.dataset.nfhKr) {
            root5.dataset.nfhKr = "1";
            watchKick(root5);
          }
          observe(root5.parentElement || root5);
          load3().then(() => schedule(0));
          schedule(0);
          return;
        }
        if (--tries > 0) setTimeout(attach, 400);
      };
      attach();
    }
  };

  // src/features/mail-templates/data.js
  var TTL_MS2 = 5 * 60 * 1e3;
  var LIST_KEY2 = "nfhMailTemplateList";
  var BODY_KEY = "nfhMailTemplateBodies";
  var memory = { list: {}, bodies: {} };
  function readStore(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "{}") || {};
    } catch (error) {
      return {};
    }
  }
  function writeStore(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
    }
  }
  var fresh = (entry, maxAgeMs = TTL_MS2) => entry && Date.now() - entry.at < maxAgeMs;
  function forgetCaches() {
    memory.list = {};
    memory.bodies = {};
    try {
      localStorage.removeItem(LIST_KEY2);
      localStorage.removeItem(BODY_KEY);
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

  // src/features/oc-fines/logic.js
  var REASON_FOR_FLAG = {
    unqualified: "cpr_too_low",
    unproductive: "unproductive",
    underlevel: "cpr_too_high"
  };
  function defaultCrimeFor(context2, reasonKey, presetCrimeId = null) {
    const reason = (context2.reasons || []).find((r) => r.key === reasonKey);
    if (!reason || reason.crime === "never") return null;
    const crimes = context2.crimes || [];
    if (presetCrimeId !== null && presetCrimeId !== void 0) {
      return String(presetCrimeId);
    }
    if (reason.default_crime_id !== null && reason.default_crime_id !== void 0) {
      const known2 = crimes.some((c) => String(c.crime_id) === String(reason.default_crime_id));
      if (known2) return String(reason.default_crime_id);
    }
    return null;
  }
  function crimeChoices(context2, preset = null) {
    const choices = (context2.crimes || []).map((c) => ({ id: String(c.crime_id), label: c.label }));
    if (preset && preset.id && !choices.some((c) => c.id === String(preset.id))) {
      choices.unshift({ id: String(preset.id), label: `On this page \xB7 ${preset.label || "crime " + preset.id}` });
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
    const parts2 = Object.entries(totals).map(
      ([currency, amount]) => currency === "cash" ? `$${amount.toLocaleString("en-US")}` : `${amount.toLocaleString("en-US")} points`
    );
    return `You owe ${parts2.join(" and ")} in OC fines (${unpaid.length} unpaid).`;
  }
  function fineChipLabel(fine) {
    return [fine.player_name || `[${fine.player_id}]`, fine.penalty, fine.reason].filter(Boolean).join(" \xB7 ");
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
    return {
      left: Math.round(Math.min(Math.max(left, 0), maxLeft)),
      top: Math.round(Math.min(Math.max(top, 0), maxTop))
    };
  }
  function recipientFor(fine) {
    return fine.player_name ? `${fine.player_name} [${fine.player_id}]` : String(fine.player_id);
  }

  // src/features/mail-templates/placeholders.js
  var PLACEHOLDERS = [
    { key: "name", label: "the recipient's name", where: "messages" },
    { key: "id", label: "the recipient's player ID", where: "messages" },
    { key: "me", label: "your name" },
    { key: "myid", label: "your player ID" },
    { key: "date", label: "today's date in Torn time, e.g. 13/11/26" },
    { key: "time", label: "the Torn time now, e.g. 18:05" }
  ];
  var KNOWN = new Set(PLACEHOLDERS.map((placeholder) => placeholder.key));
  var PATTERN = /\{(\w+)\}/g;
  var escapeHtml2 = (value) => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function tornDate(now = /* @__PURE__ */ new Date()) {
    const two = (n) => String(n).padStart(2, "0");
    return {
      date: `${two(now.getUTCDate())}/${two(now.getUTCMonth() + 1)}/${two(now.getUTCFullYear() % 100)}`,
      time: `${two(now.getUTCHours())}:${two(now.getUTCMinutes())}`
    };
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

  // src/features/mail-templates/view.js
  var SCOPE_LABELS = { messages: "Messages", newsletter: "Newsletter", both: "Both" };
  var button2 = (act3, label, { primary = false, id = "", kind: kind2 = "", title = "", disabled = false, extra = "" } = {}) => `<button type="button" class="nfh-cw-btn${primary ? " nfh-cw-btn--primary" : ""}" data-act="${act3}"${id !== "" ? ` data-id="${escapeHtml(id)}"` : ""}${kind2 ? ` data-kind="${kind2}"` : ""}${title ? ` title="${escapeHtml(title)}"` : ""}${disabled ? " disabled" : ""}${extra}>${label}</button>`;
  var star = (pinned) => pinned ? "\u2605" : "\u2606";
  function pinnedChips(list) {
    const chips = [];
    for (const template of list.personal || []) {
      if (template.pinned) chips.push(chipFor("personal", template.id, template.name, "Your template"));
    }
    for (const template of list.faction || []) {
      if (template.pinned) chips.push(chipFor("faction", template.id, template.name, `Faction template \xB7 ${template.audience}`));
    }
    return chips.join("");
  }
  var chipFor = (kind2, id, name, title) => `<button type="button" class="nfh-cw-chip nfh-mt-chip nfh-mt-chip--${kind2}" data-act="use" data-kind="${kind2}" data-id="${escapeHtml(id)}" title="${escapeHtml(
    `${title}: put it in the editor`
  )}">${kind2 === "faction" ? '<span class="nfh-mt-badge" aria-label="Faction">F</span>' : ""}${escapeHtml(name)}</button>`;
  function scopeSelect(field, selected) {
    return `<select class="nfh-cw-input" data-field="${field}" aria-label="Where it shows">${Object.entries(SCOPE_LABELS).map(([value, label]) => `<option value="${value}"${value === selected ? " selected" : ""}>${label}</option>`).join("")}</select>`;
  }
  function formHtml(state12) {
    const form = state12.form;
    if (!form) return "";
    if (form.mode === "save") {
      return `<div class="nfh-mt-form">
      <input type="text" class="nfh-cw-input" data-field="name" maxlength="80" placeholder="Template name" value="${escapeHtml(form.name)}">
      <label class="nfh-cw-muted">Show in ${scopeSelect("scope", form.scope)}</label>
      ${button2("save-confirm", state12.busy ? "Saving\u2026" : "Save template", { primary: true, disabled: state12.busy })}${button2("form-cancel", "Cancel")}
      <div class="nfh-cw-muted nfh-mt-note">Saves the message as it is in the editor${state12.hasSubject ? ", and the subject" : ""}. Only you can see your templates.</div>
    </div>`;
    }
    return `<div class="nfh-mt-form">
    <input type="text" class="nfh-cw-input" data-field="name" maxlength="80" value="${escapeHtml(form.name)}" aria-label="Template name">
    <label class="nfh-cw-muted">Show in ${scopeSelect("scope", form.scope)}</label>
    ${button2("rename-confirm", "Save", { primary: true, id: form.id, disabled: state12.busy })}${button2("form-cancel", "Cancel")}
  </div>`;
  }
  function confirmHtml(state12) {
    const confirm2 = state12.confirm;
    if (!confirm2) return "";
    return `<div class="nfh-mt-confirm"><span>${escapeHtml(confirm2.text)}</span>
    ${button2("confirm-yes", escapeHtml(confirm2.yes), { primary: true, disabled: state12.busy })}${button2("confirm-no", "Cancel")}</div>`;
  }
  function helpHtml(state12) {
    if (!state12.help) return "";
    const rows2 = PLACEHOLDERS.filter((placeholder) => !placeholder.where || placeholder.where === state12.page).map((placeholder) => `<li><code>{${placeholder.key}}</code> ${escapeHtml(placeholder.label)}</li>`).join("");
    const recipient = state12.page === "messages" ? " Pick the recipient before you use a template with <code>{name}</code> or <code>{id}</code>." : "";
    return `<div class="nfh-mt-help">
    <div>Write these in a template (in the message or the subject) and they are filled in when you use it:</div>
    <ul>${rows2}</ul>
    <div class="nfh-cw-muted">Anything that can't be filled in yet is left as it is, and you are told.${recipient}</div>
  </div>`;
  }
  var matches = (query, ...texts) => !query || texts.some((text) => String(text || "").toLowerCase().includes(query));
  function allHtml(state12) {
    if (!state12.open || !state12.list) return "";
    const list = state12.list;
    const query = state12.query.trim().toLowerCase();
    const sections2 = [];
    const personal = (list.personal || []).filter((template) => matches(query, template.name, template.subject));
    sections2.push(`<div class="nfh-mt-section"><div class="nfh-mt-heading">Your templates</div>${personal.length ? personal.map(
      (template) => `<div class="nfh-mt-row">
              <span class="nfh-mt-name" title="${escapeHtml(template.subject || "")}">${escapeHtml(template.name)}</span>
              <span class="nfh-cw-muted nfh-mt-scope">${SCOPE_LABELS[template.scope] || ""}</span>
              <span class="nfh-cw-actions">
                ${button2("use", "Use", { primary: true, id: template.id, kind: "personal" })}
                ${button2("pin", star(template.pinned), { id: template.id, kind: "personal", title: template.pinned ? "Unpin" : "Pin to the bar" })}
                ${button2("rename", "Rename", { id: template.id })}
                ${button2("overwrite", "Update", { id: template.id, title: "Replace it with what is in the editor now" })}
                ${button2("delete", "Delete", { id: template.id })}
              </span></div>`
    ).join("") : `<div class="nfh-cw-muted">${query ? "None match." : "None yet: write a message and press Save."}</div>`}</div>`);
    if (list.faction) {
      const faction = list.faction.filter((template) => matches(query, template.name, template.audience));
      sections2.push(`<div class="nfh-mt-section"><div class="nfh-mt-heading">Faction templates</div>${faction.length ? faction.map(
        (template) => `<div class="nfh-mt-row">
                <span class="nfh-mt-name">${escapeHtml(template.name)}</span>
                <span class="nfh-cw-muted nfh-mt-scope">${escapeHtml(template.audience)}</span>
                <span class="nfh-cw-actions">
                  ${button2("use", "Use", { primary: true, id: template.id, kind: "faction", title: `Rendered now by ${BRAND.site}, with today's figures` })}
                  ${button2("pin", star(template.pinned), { id: template.id, kind: "faction", title: template.pinned ? "Unpin" : "Pin to the bar" })}
                  ${template.edit_url ? `<a class="nfh-cw-btn" href="${escapeHtml(template.edit_url)}" target="_blank" rel="noopener">Edit \u2197</a>` : ""}
                </span></div>`
      ).join("") : `<div class="nfh-cw-muted">${query ? "None match." : "None."}</div>`}</div>`);
    }
    if (list.messages && list.messages.length) {
      const messages = list.messages.filter((message) => matches(query, message.subject, message.author));
      if (messages.length) {
        sections2.push(`<div class="nfh-mt-section"><div class="nfh-mt-heading">Recent faction mail</div>${messages.map(
          (message) => `<div class="nfh-mt-row">
            <span class="nfh-mt-name">${escapeHtml(message.subject || "(no subject)")}</span>
            <span class="nfh-cw-muted nfh-mt-scope">${message.status === "draft" ? "Your draft" : `Sent${message.author ? ` by ${escapeHtml(message.author)}` : ""}`}</span>
            <span class="nfh-cw-actions">
              ${button2("use", "Use", { primary: true, id: message.id, kind: "message" })}
              <a class="nfh-cw-btn" href="${escapeHtml(message.url)}" target="_blank" rel="noopener">Open \u2197</a>
            </span></div>`
        ).join("")}</div>`);
      }
    }
    const siteLink = list.links && list.links.faction_mail ? `<a href="${escapeHtml(list.links.faction_mail)}" target="_blank" rel="noopener">Faction mail on ${escapeHtml(BRAND.site)} \u2197</a>` : "";
    return `<div class="nfh-mt-all">
    <input type="search" class="nfh-cw-input nfh-mt-search" data-field="query" placeholder="Search templates" value="${escapeHtml(state12.query)}">
    ${sections2.join("")}
    ${siteLink ? `<div class="nfh-mt-foot">${siteLink}</div>` : ""}
  </div>`;
  }
  function finesHtml(state12) {
    const fines = state12.list && state12.list.fines || [];
    if (state12.page !== "messages" || fines.length === 0) return "";
    const to = state12.recipientId ? String(state12.recipientId) : null;
    const sorted = [...fines].sort((a, b) => (String(b.player_id) === to) - (String(a.player_id) === to));
    return `<div class="nfh-mt-fines"><span class="nfh-mt-heading">Recent fines</span>${sorted.slice(0, 8).map(
      (fine) => `<button type="button" class="nfh-cw-chip nfh-mt-chip nfh-mt-chip--fine${String(fine.player_id) === to ? " nfh-mt-chip--match" : ""}" data-act="use" data-kind="fine" data-id="${escapeHtml(
        fine.id
      )}" title="Put this fine's mail in the editor, addressed to them">${escapeHtml(fineChipLabel(fine))}</button>`
    ).join("")}</div>`;
  }
  var OPTION_LABELS = [
    ["short_links", "Short links", "Use short links for links in the template"],
    ["torn_links", "Torn links too", "Also shorten links to torn.com"],
    ["signature", "Signature", "Sign the mail with your name"]
  ];
  function optionsHtml(state12) {
    const offered = state12.list && state12.list.options;
    if (!offered || !state12.optionsOpen) return "";
    const boxes = OPTION_LABELS.filter(([key]) => offered[key]).map(([key, label, title]) => {
      const disabled = key === "torn_links" && !state12.options.short_links;
      return `<label class="nfh-cw-muted nfh-mt-option" title="${escapeHtml(title)}"><input type="checkbox" data-field="option:${key}"${state12.options[key] ? " checked" : ""}${disabled ? " disabled" : ""}> ${escapeHtml(label)}</label>`;
    }).join(" ");
    return `<div class="nfh-mt-options">${boxes}</div>`;
  }
  function renderBar3(state12) {
    const list = state12.list;
    const total = list ? (list.personal || []).length + (list.faction || []).length : 0;
    const pins = list ? pinnedChips(list) : "";
    const status = state12.loading ? `<span class="nfh-cw-muted">Loading\u2026</span>` : state12.error && !list ? `<span class="nfh-cw-error">${escapeHtml(state12.error)}</span>` : pins || `<span class="nfh-cw-muted">${total ? "Pin templates (\u2606 in All) to show them here." : "Save a message to use it again later."}</span>`;
    const message = state12.message ? `<div class="nfh-mt-message nfh-mt-message--${state12.message.tone}" role="status">${escapeHtml(state12.message.text)}${state12.sentFine ? ` ${button2("fine-mailed", "I sent it: mark mailed", { primary: true, id: state12.sentFine.id, disabled: state12.busy })}${button2("fine-dismiss", "Not yet")}` : ""}</div>` : "";
    return `<div class="nfh-cw-bar nfh-mt-bar">
      <span class="nfh-mt-title">Templates</span>
      <span class="nfh-mt-pins">${status}</span>
      <span class="nfh-cw-actions nfh-mt-buttons">
        ${button2("toggle-all", `All${total ? ` (${total})` : ""} ${state12.open ? "\u25B4" : "\u25BE"}`, { disabled: !list })}
        ${button2("save", state12.form?.mode === "save" ? "Save template" : "Save", { disabled: state12.busy || !list, primary: state12.form?.mode === "save" })}
        ${list && list.options ? button2("options", `Options ${state12.optionsOpen ? "\u25B4" : "\u25BE"}`, { title: "Template options" }) : ""}
        ${button2("help", "?", { title: "Placeholders you can use", extra: ' aria-label="Placeholders"' })}
      </span>
    </div>
    ${optionsHtml(state12)}${finesHtml(state12)}${message}${confirmHtml(state12)}${formHtml(state12)}${helpHtml(state12)}${allHtml(state12)}`;
  }

  // src/features/mail-templates/index.js
  var BAR_ID2 = "nfh-mail-templates";
  var PAGES = {
    messages: {
      container: "#editor-form",
      anchor: (container) => container.closest(".mailbox-container") || container,
      root: () => document.getElementById("editor-form"),
      subject: (root5) => root5 && root5.querySelector('input[name="subject"]'),
      recipient: (root5) => root5 && root5.querySelector('input[name="sendto"]')
    },
    newsletter: {
      container: "#react-root-faction-newsletter",
      anchor: (container) => container,
      root: () => document.getElementById("react-root-faction-newsletter"),
      subject: (root5) => root5 && root5.querySelector('input[class*="titleField"]'),
      recipient: () => null
    }
  };
  var OPTIONS_KEY = "nfhMailTemplateOptions";
  var OPTION_KEYS = ["short_links", "torn_links", "signature"];
  var state5 = freshState2(null);
  function freshState2(page) {
    return {
      page,
      list: null,
      loading: false,
      error: null,
      open: false,
      query: "",
      form: null,
      confirm: null,
      help: false,
      message: null,
      busy: false,
      hasSubject: false,
      sentFine: null,
      options: readOptions(),
      optionsOpen: false,
      draft: null
    };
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
  function render6() {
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
    render6();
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
      render6();
      return;
    }
    state5.loading = !state5.list;
    render6();
    try {
      state5.list = await listTemplates(state5.page, { force });
      state5.error = null;
    } catch (error) {
      state5.error = describeError(error);
    } finally {
      state5.loading = false;
      render6();
    }
    if (!force && state5.list) {
      try {
        const latest = await listTemplates(state5.page, { maxAgeMs: RECHECK_MS });
        if (latest !== state5.list) {
          state5.list = latest;
          render6();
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
    return {
      name: recipient.name,
      id: recipient.id,
      me: getUserscriptUsersPlayerName() || null,
      myid: getUserscriptUsersPlayerId() || null,
      date,
      time
    };
  }
  async function fetchContent(kind2, id) {
    const query = optionsQuery();
    if (kind2 === "personal") {
      const template = await personalBody(id, query);
      return { name: template.name, subject: template.subject, html: template.body, draft: template.draft || null };
    }
    if (kind2 === "faction") {
      const template = await renderFaction(id, query);
      return { name: template.name, subject: template.subject, html: template.html, draft: template.draft || null };
    }
    if (kind2 === "fine") {
      const mail = (await fineMail(id)).data;
      return { name: `the mail for fine #${id}`, subject: mail.subject, html: mail.html, fine: mail.fine };
    }
    const message = await factionMessage(id, query);
    return { name: message.subject || "the mail", subject: message.subject, html: message.html, draft: message.draft || null };
  }
  async function insert(content) {
    const page = PAGES[state5.page];
    const root5 = page.root();
    const editor = findEditor(root5);
    if (!editor) throw new Error("Torn's editor was not found on the page.");
    if (content.fine && page.recipient(root5)) {
      setInputValue(page.recipient(root5), recipientFor(content.fine));
    }
    const values = placeholderValues();
    const body = fill(content.html, values, { html: true });
    await setEditorHtml(editor, body.text);
    state5.draft = content.draft || null;
    const missing = new Set(body.missing);
    if (content.subject) {
      const subject = fill(content.subject, values);
      subject.missing.forEach((key) => missing.add(key));
      setInputValue(page.subject(root5), subject.text);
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
  async function use(kind2, id, { replace = false } = {}) {
    const editor = findEditor(PAGES[state5.page].root());
    if (!replace && editorHasContent(editor)) {
      state5.confirm = { action: "use", kind: kind2, id, text: "Replace what is in the editor now?", yes: "Replace" };
      render6();
      return;
    }
    await busy(async () => {
      const content = await fetchContent(kind2, id);
      await insert(content);
    });
  }
  async function busy(work) {
    if (state5.busy) return;
    state5.busy = true;
    state5.confirm = null;
    render6();
    try {
      await work();
    } catch (error) {
      LogInfo("[mail-templates]", error);
      say("error", error instanceof ApiError || !error?.message ? describeError(error) : error.message);
      if (error instanceof ApiError && error.status === 404) load4(true);
    } finally {
      state5.busy = false;
      render6();
    }
  }
  async function editorContents() {
    const page = PAGES[state5.page];
    const root5 = page.root();
    const editor = findEditor(root5);
    if (!editorHasContent(editor)) throw new Error("The editor is empty: write the message first.");
    const html = await getEditorHtml(editor);
    const subject = page.subject(root5)?.value.trim() || null;
    return { body: html, subject };
  }
  function findPersonal(id) {
    return (state5.list?.personal || []).find((template) => String(template.id) === String(id));
  }
  async function onClick5(event) {
    const target = event.target.closest("[data-act]");
    if (!target || target.disabled) return;
    const { act: act3, id, kind: kind2 } = target.dataset;
    switch (act3) {
      case "toggle-all":
        state5.open = !state5.open;
        if (state5.open) load4();
        render6();
        return;
      case "help":
        state5.help = !state5.help;
        render6();
        return;
      case "save":
        if (state5.form?.mode === "save") return bar()?.querySelector('[data-act="save-confirm"]')?.click();
        state5.form = { mode: "save", name: "", scope: state5.page };
        state5.confirm = null;
        render6();
        bar()?.querySelector('[data-field="name"]')?.focus();
        return;
      case "form-cancel":
      case "confirm-no":
        state5.form = null;
        state5.confirm = null;
        render6();
        return;
      case "save-confirm":
        if (!state5.form.name.trim()) return say("error", "Give the template a name.");
        return busy(async () => {
          const contents = await editorContents();
          await savePersonal({ name: state5.form.name.trim(), scope: state5.form.scope, ...contents });
          const name = state5.form.name.trim();
          state5.form = null;
          await load4(true);
          say("ok", `Saved "${name}". Pin it with \u2606 under All to keep it on the bar.`);
        });
      case "rename": {
        const template = findPersonal(id);
        if (!template) return;
        state5.form = { mode: "rename", id, name: template.name, scope: template.scope };
        render6();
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
        render6();
        return;
      }
      case "delete": {
        const template = findPersonal(id);
        if (!template) return;
        state5.confirm = { action: "delete", id, text: `Delete "${template.name}"? This can't be undone.`, yes: "Delete" };
        render6();
        return;
      }
      case "confirm-yes":
        return confirmed();
      case "pin":
        return busy(async () => {
          if (kind2 === "faction") {
            const template = (state5.list?.faction || []).find((entry) => String(entry.id) === String(id));
            await pinFaction(id, !template?.pinned);
          } else {
            await updatePersonal(id, { pinned: !findPersonal(id)?.pinned });
          }
          await load4(true);
        });
      case "use":
        return use(kind2, id);
      case "options":
        state5.optionsOpen = !state5.optionsOpen;
        render6();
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
        render6();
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
      render6();
      return;
    }
    if (field === "query") {
      state5.query = event.target.value;
      render6();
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
    const root5 = page && page.root();
    if (!button3 || !root5 || !root5.contains(button3) || button3.textContent.trim().toLowerCase() !== "send") return;
    const draft = state5.draft;
    state5.draft = null;
    const recipient = parseRecipient(page.recipient(root5)?.value);
    const subject = page.subject(root5)?.value.trim() || null;
    markSent({ draft, recipient_id: recipient.id ? Number(recipient.id) : null, recipient_name: recipient.name || null, subject }).catch(
      (error) => LogInfo("[mail-templates] history", error)
    );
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
    render6();
    if (!state5.list) load4();
  }
  var mail_templates_default = {
    name: "Mail templates",
    pages: [PageType.Messages, PageType.FactionNewsletter],
    init() {
      const page = currentPage();
      if (!page) {
        bar()?.remove();
        return;
      }
      if (state5.page !== page) Object.assign(state5, freshState2(page));
      ensureInjected({
        containerSelector: PAGES[page].container,
        isPresent: () => bar()?.dataset.page === page,
        inject: (container) => {
          bar()?.remove();
          mount3(container);
        }
      });
    }
  };

  // src/features/oc-fines/form.js
  function describeError2(error, fallback) {
    if (error instanceof ApiError) {
      if (error.body && error.body.message) return error.body.message;
      if (error.status === 403) return "You can't give OC fines to this member.";
    }
    return fallback;
  }
  async function openFineForm(container, opts) {
    container.innerHTML = `<div class="nfh-ocf-form nfh-cw-muted">Loading\u2026</div>`;
    let context2;
    try {
      const params = new URLSearchParams({ player_id: String(opts.playerId) });
      if (opts.crime && opts.crime.id) params.set("crime_id", String(opts.crime.id));
      context2 = (await api(`/oc-fines/context?${params}`)).data;
    } catch (error) {
      container.innerHTML = `<div class="nfh-ocf-form nfh-ocf-error">${escapeHtml(describeError2(error, `Couldn't reach ${BRAND.site}.`))}</div>`;
      return;
    }
    const state12 = {
      reason: opts.reason && context2.reasons.some((r) => r.key === opts.reason) ? opts.reason : "",
      crime: null,
      note: "",
      busy: false,
      error: null,
      issued: null
    };
    state12.crime = state12.reason ? defaultCrimeFor(context2, state12.reason, opts.crime ? opts.crime.id : null) : null;
    const render12 = () => {
      if (state12.issued) {
        const fine = state12.issued;
        container.innerHTML = `<div class="nfh-ocf-form nfh-ocf-done">
        \u2705 ${fine.kind === "warning" ? "Warning" : "Fine"} #${escapeHtml(fine.id)}: ${escapeHtml(fine.reason_label)}, <strong>${escapeHtml(fine.penalty)}</strong>${fine.strike ? ` (strike ${escapeHtml(fine.strike)})` : ""}.
        <div class="nfh-ocf-actions">
          <a class="nfh-cw-btn nfh-cw-btn--primary" href="https://www.torn.com/messages.php#/p=compose&XID=${encodeURIComponent(fine.player_id)}">Write the mail</a>
          <a class="nfh-cw-btn" href="${escapeHtml(fine.url)}" target="_blank" rel="noopener">Open on ${BRAND.site}</a>
        </div>
        <div class="nfh-cw-muted">${allowed("faction.mail") ? "The mail is under &ldquo;Recent fines&rdquo; in the template bar on Torn's compose page." : "The mail to send is on the fine's own page."}</div>
      </div>`;
        return;
      }
      const reason = context2.reasons.find((r) => r.key === state12.reason);
      const choices = crimeChoices(context2, opts.crime);
      const crimeField = !reason || reason.crime === "never" ? reason ? `<div class="nfh-cw-muted">This reason is about not being in a crime, so it names none.</div>` : "" : `<label class="nfh-ocf-field"><span>Crime</span><select class="nfh-cw-input" data-ocf="crime">
            <option value="">None</option>
            ${choices.map((c) => `<option value="${escapeHtml(c.id)}"${c.id === state12.crime ? " selected" : ""}>${escapeHtml(c.label)}</option>`).join("")}
          </select></label>`;
      const quote = state12.reason ? quoteLine(context2, state12.reason) : "";
      container.innerHTML = `<div class="nfh-ocf-form">
      <div class="nfh-cw-muted">Fining <strong>${escapeHtml(context2.player.name || opts.playerId)}</strong> in ${escapeHtml(context2.faction.name)}</div>
      <label class="nfh-ocf-field"><span>Reason</span><select class="nfh-cw-input" data-ocf="reason">
        <option value="">Choose a reason\u2026</option>
        ${context2.reasons.map((r) => `<option value="${escapeHtml(r.key)}"${r.key === state12.reason ? " selected" : ""} title="${escapeHtml(r.description)}">${escapeHtml(r.label)}</option>`).join("")}
      </select></label>
      ${crimeField}
      <label class="nfh-ocf-field"><span>Note${reason && reason.note_required ? " (required)" : ""}</span>
        <textarea class="nfh-cw-input" data-ocf="note" rows="2" maxlength="1000">${escapeHtml(state12.note)}</textarea></label>
      ${quote ? `<div class="nfh-ocf-quote">${escapeHtml(quote)}</div>` : ""}
      ${state12.error ? `<div class="nfh-ocf-error">${escapeHtml(state12.error)}</div>` : ""}
      <div class="nfh-ocf-actions">
        <button type="button" class="nfh-cw-btn nfh-cw-btn--primary" data-ocf-act="issue"${state12.busy || !state12.reason ? " disabled" : ""}>${state12.busy ? "Issuing\u2026" : "Issue"}</button>
        <button type="button" class="nfh-cw-btn" data-ocf-act="close">Cancel</button>
      </div>
      ${(context2.record || []).length ? recordHtml(context2.record) : ""}
    </div>`;
    };
    const issue = async (force = false) => {
      state12.busy = true;
      state12.error = null;
      render12();
      try {
        const payload = {
          player_id: Number(opts.playerId),
          faction_id: context2.faction.id,
          reason: state12.reason,
          via: "script",
          details: opts.details || {}
        };
        if (state12.crime) payload.crime_id = Number(state12.crime);
        if (state12.note.trim()) payload.note = state12.note.trim();
        if (force) payload.force = true;
        const result = await api("/oc-fines", { method: "POST", data: payload });
        state12.issued = result.data;
        document.dispatchEvent(new CustomEvent("nfh:oc-fine-issued"));
        LogInfo(`[oc-fines] issued fine ${result.data.id} to ${opts.playerId}`);
        if (opts.onIssued) opts.onIssued(result.data);
      } catch (error) {
        if (error instanceof ApiError && error.status === 409 && !force) {
          state12.error = `${describeError2(error, "Already fined.")} Press Issue again to give another anyway.`;
          state12.forceNext = true;
        } else {
          state12.error = describeError2(error, "Couldn't issue the fine. Try again.");
        }
      }
      state12.busy = false;
      render12();
    };
    container.onchange = (event) => {
      const field = event.target.getAttribute("data-ocf");
      if (field === "reason") {
        state12.reason = event.target.value;
        state12.crime = defaultCrimeFor(context2, state12.reason, opts.crime ? opts.crime.id : null);
        state12.forceNext = false;
        render12();
      } else if (field === "crime") {
        state12.crime = event.target.value || null;
      }
    };
    container.oninput = (event) => {
      if (event.target.getAttribute("data-ocf") === "note") state12.note = event.target.value;
    };
    container.onclick = (event) => {
      const act3 = event.target.closest("[data-ocf-act]");
      if (!act3) return;
      if (act3.getAttribute("data-ocf-act") === "issue" && !state12.busy) {
        issue(Boolean(state12.forceNext));
      } else if (act3.getAttribute("data-ocf-act") === "close") {
        container.innerHTML = "";
        if (opts.onClose) opts.onClose();
      }
    };
    render12();
  }
  function recordHtml(record) {
    return `<details class="nfh-ocf-record"><summary>Their OC record (${record.length})</summary><ul>${record.map(
      (fine) => `<li>${escapeHtml(new Date(fine.issued_at * 1e3).toISOString().slice(0, 10))} \xB7 ${escapeHtml(fine.reason_label)} \xB7 ${escapeHtml(fine.penalty)} \xB7 ${escapeHtml(fine.status_label)}</li>`
    ).join("")}</ul></details>`;
  }

  // src/features/oc-fines/index.js
  var FINE_PERMISSION = "oc_fine.issue";
  var BOX_CLASS = "nfh-ocf-box";
  var BANNER_ID2 = "nfh-ocf-banner";
  var MINE_CACHE_KEY = "nfhOcFinesMine";
  var MINE_TTL_MS = 30 * 60 * 1e3;
  var BANNER_HIDDEN_KEY = "nfhOcFinesBannerHidden";
  var PROFILE_FACTION_LINK = ".basic-information .info-table a[href^='/factions.php?step=profile&ID=']";
  var PROFILE_INFO2 = ".basic-information .info-table li";
  var PROFILE_WAIT_MS = 15 * 1e3;
  function waitBriefly(selector, ms = PROFILE_WAIT_MS) {
    return Promise.race([waitForElm(selector), new Promise((resolve) => setTimeout(() => resolve(null), ms))]);
  }
  async function profileFaction() {
    if (!await waitBriefly(PROFILE_INFO2)) return null;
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
    const box3 = document.createElement("div");
    box3.className = BOX_CLASS;
    box3.innerHTML = `<div class="nfh-block__actions"><button type="button" class="torn-btn nfh-ocf-open">Give OC fine</button></div><div class="nfh-ocf-slot"></div>`;
    const openButton = box3.querySelector(".nfh-ocf-open");
    const slot = box3.querySelector(".nfh-ocf-slot");
    openButton.addEventListener("click", () => {
      openButton.parentElement.hidden = true;
      openFineForm(slot, {
        playerId,
        onClose: () => {
          openButton.parentElement.hidden = false;
        }
      });
    });
    return box3;
  }
  async function loadMine() {
    try {
      const cached = JSON.parse(localStorage.getItem(MINE_CACHE_KEY) || "null");
      if (cached && Date.now() - cached.at < MINE_TTL_MS) return cached.data;
    } catch (e2) {
    }
    try {
      const data = await api("/oc-fines/mine");
      localStorage.setItem(MINE_CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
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
    <span class="nfh-ocf-banner__end"><a href="${escapeHtml(mine.links && mine.links.mine || `${BRAND.url}/my-oc-fines`)}" target="_blank" rel="noopener">My OC fines \u2197</a>
    <button type="button" aria-label="Hide until next session">\u2715</button></span>`;
    banner.querySelector("button").addEventListener("click", () => {
      sessionStorage.setItem(BANNER_HIDDEN_KEY, "1");
      banner.remove();
    });
    const anchor = document.querySelector(".content-wrapper") || document.querySelector("#mainContainer");
    if (anchor) anchor.insertAdjacentElement("afterbegin", banner);
  }
  function init6() {
    insertProfileBox();
    showBanner();
  }
  var oc_fines_default = {
    name: "oc-fines",
    pages: [PageType.Profile, PageType.Faction],
    init: init6
  };
  var MODAL_ID = "nfh-ocf-modal";
  function openFineModal(opts) {
    document.getElementById(MODAL_ID)?.remove();
    const modal = document.createElement("div");
    modal.id = MODAL_ID;
    modal.className = "nfh-ocf-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-label", "Give OC fine");
    modal.innerHTML = `<div class="nfh-ocf-modal__head" title="Drag to move \xB7 double-click to put back"><strong>Give OC fine</strong><button type="button" aria-label="Close">\u2715</button></div><div class="nfh-ocf-modal__body"></div>`;
    const head = modal.querySelector(".nfh-ocf-modal__head");
    const close = () => {
      window.removeEventListener("resize", onResize);
      modal.remove();
    };
    head.querySelector("button").addEventListener("click", close);
    document.body.appendChild(modal);
    const sizes = () => ({ panelWidth: modal.offsetWidth, headHeight: head.offsetHeight });
    const viewport = () => ({ width: window.innerWidth, height: window.innerHeight });
    const place3 = (pos) => {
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
    place3(panelPosition(loadPanelPosition(), viewport(), sizes()));
    function onResize() {
      if (!modal.classList.contains("nfh-ocf-modal--placed")) return;
      const pos = { left: parseFloat(modal.style.left), top: parseFloat(modal.style.top) };
      if (!panelPosition(pos, viewport(), sizes())) place3(null);
    }
    window.addEventListener("resize", onResize);
    head.addEventListener("dblclick", (event) => {
      if (event.target.closest("button")) return;
      place3(null);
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
        place3(moved);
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

  // src/features/oc-items/armoury.js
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
    return {
      li,
      itemId: Number(wrap.dataset.itemid),
      armoryId: wrap.dataset.armoryid,
      name,
      type: (li.querySelector(".type")?.textContent || "").trim(),
      loanedTo: holder || null,
      loanedName: link ? link.textContent.trim() : null,
      canLoan: !!li.querySelector('.item-action a.loan.active, .item-action [data-role="loan"].active'),
      hasBonus: !!li.querySelector(".bonuses, .item-bonuses, [class*='bonus-attachment']")
    };
  }
  function openActionBox(tab) {
    const container = document.querySelector(tabSelector(tab));
    if (!container) return null;
    const li = container.querySelector("li.item-loan-act, li.item-give-act");
    if (!li) return null;
    const kind2 = li.classList.contains("item-loan-act") ? "loan" : "give";
    const box3 = li.querySelector(`.${kind2}-cont.action-cont`);
    const input = box3?.querySelector('input[name="user"]');
    if (!box3 || !input) return null;
    return { li, kind: kind2, box: box3, input, itemId: Number(box3.dataset.itemid || li.querySelector(".img-wrap")?.dataset.itemid) };
  }

  // src/features/oc-items/prefs.js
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
      const kind2 = key.split("_")[0];
      if (kinds[kind2] === false) {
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

  // src/features/oc-items/logic.js
  var TAB_LABELS = {
    weapons: "Weapons",
    armour: "Armour",
    temporary: "Temporary",
    medical: "Medical",
    drugs: "Drugs",
    boosters: "Boosters",
    consumables: "Consumables",
    utilities: "Utilities"
  };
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
      for (const row3 of rows2) {
        if (!row3.loanedTo) continue;
        loans.push({ item_id: row3.itemId, item_name: row3.name, tab, player_id: row3.loanedTo, player_name: row3.loanedName || "", live: true });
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
    const free = (rows2 || []).filter((row3) => row3.itemId === Number(itemId) && !row3.loanedTo && row3.canLoan);
    return free.find((row3) => !row3.hasBonus) || free[0] || null;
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

  // src/features/oc-items/index.js
  var PANEL_ID3 = "nfh-oc-items";
  var WANTED_TAB_KEY = "nfhOcItemsTab";
  var FILL_CLASS = "nfh-oci-fill";
  var BADGE_CLASS = "nfh-oci-badge";
  var COLLAPSED_KEY = "nfhOcItemsCollapsed";
  var FRESH_MS = 60 * 1e3;
  var PLACES = {
    crimes: { container: "#faction-crimes-root", insert: (container) => container.parentElement.insertBefore(panelElement(), container) },
    armoury: { container: "#faction-armoury-tabs", insert: (container) => container.parentElement.insertBefore(panelElement(), container) }
  };
  var state6 = {
    data: null,
    fetchedAt: 0,
    loading: null,
    error: null,
    message: null,
    busy: /* @__PURE__ */ new Set(),
    loanedNow: /* @__PURE__ */ new Set()
  };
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
      return localStorage.getItem(COLLAPSED_KEY) === "1";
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
    return {
      factionId: data.faction_id,
      show: itemShow(data.staff, data.faction_id),
      defaults: itemShow({ show: data.staff.show, kinds: data.staff.kinds }, null),
      kinds: { missing: data.staff.kinds?.missing !== false, retrieve: data.staff.kinds?.retrieve !== false },
      changed: Object.keys(own).length > 0
    };
  }
  function onItemSettingsChange(listener) {
    settingsListeners.add(listener);
    return () => settingsListeners.delete(listener);
  }
  function itemSettingsChanged() {
    redraw();
  }
  function tabLink(tab, label = `${tabLabel(tab)} \u203A`, className = "nfh-cw-btn") {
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
      const go = where === "armoury" && entry.tab ? "" : ` ${tabLink(entry.tab, `${tabLabel(entry.tab)} armoury \u203A`, "")}`;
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
    title="Sends Torn one loan request now, as if you used the Loan box">${state6.busy.has(key) ? "Loaning\u2026" : `Loan to ${escapeHtml(name)}`}</button>`;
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
        <span class="nfh-cw-muted">${escapeHtml(entry.position)} \xB7 ${escapeHtml(entry.crime)}</span></span>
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
      rows2.push(
        `<div class="nfh-cw-muted nfh-oci-foot">${staff.loans_error ? escapeHtml(staff.loans_error) + " Open each armoury tab to check it here." : `Loans from Torn's armoury list${when ? ` at ${when} TCT` : ""} (Torn updates it up to hourly). Tabs you open here are read live.`}</div>`
      );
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
    const message = state6.message ? `<div class="nfh-msg nfh-msg--${tone} nfh-oci-message nfh-oci-message--${state6.message.tone}" role="status"><span class="nfh-msg__mark" aria-hidden="true">${tone === "success" ? "\u2713" : "!"}</span><span class="nfh-msg__text">${escapeHtml(state6.message.text)}</span></div>` : "";
    const hint = wantedTabHint(v);
    const html = `<div class="nfh-cw-bar">
      <button type="button" class="nfh-cw-toggle" data-act="toggle" aria-expanded="${!isCollapsed}"><span class="nfh-cw-caret">${isCollapsed ? "\u25B8" : "\u25BE"}</span> OC items</button>
      <span class="nfh-cw-status">${escapeHtml(counts.join(" \xB7 "))}</span>
    </div>${isCollapsed ? "" : `<div class="nfh-oci-body">${hint}${message}${renderMine(v.mine, v.where)}${staffPanel ? renderStaff(v) : ""}</div>`}`;
    if (panel3.innerHTML !== html) panel3.innerHTML = html;
  }
  function decorate(v) {
    if (!v || !v.staff || v.where !== "armoury" || !v.tab) return;
    const rows2 = v.live[v.tab] || [];
    const needers = needersByItem(v.missing.filter((entry) => entry.tab === v.tab));
    const retrieve = new Map(v.unused.filter((loan2) => loan2.tab === v.tab).map((loan2) => [`${loan2.player_id}:${loan2.item_id}`, loan2]));
    for (const row3 of rows2) {
      let badge = null;
      if (!row3.loanedTo && v.show.missingTags && needers.has(row3.itemId)) {
        const who2 = needers.get(row3.itemId);
        badge = { kind: "need", text: `Need \xD7${who2.length}`, title: `Needed by ${who2.map((entry) => `${entry.player_name || entry.player_id} (${entry.position}, ${entry.crime})`).join(", ")}` };
      } else if (row3.loanedTo && v.show.retrieveTags && retrieve.has(`${row3.loanedTo}:${row3.itemId}`)) {
        const loan2 = retrieve.get(`${row3.loanedTo}:${row3.itemId}`);
        badge = { kind: "retrieve", text: "Retrieve", title: `${loan2.player_name || loan2.player_id}: ${loan2.reason}` };
      }
      setBadge(row3.li, badge);
    }
    const box3 = openActionBox(v.tab);
    document.querySelectorAll(`.${FILL_CLASS}`).forEach((fill2) => {
      if (!box3 || !box3.box.contains(fill2)) fill2.remove();
    });
    if (box3 && needers.has(box3.itemId)) {
      const who2 = needers.get(box3.itemId);
      const html = `<span class="nfh-cw-muted">Fill in:</span> ${who2.map((entry) => `<button type="button" class="nfh-cw-chip" data-fill="${escapeHtml(`${entry.player_name} [${entry.player_id}]`)}">${escapeHtml(entry.player_name || entry.player_id)}</button>`).join(" ")}`;
      let fill2 = box3.box.querySelector(`.${FILL_CLASS}`);
      if (!fill2) {
        fill2 = document.createElement("div");
        fill2.className = `nfh-cw ${FILL_CLASS}`;
        fill2.addEventListener("click", (event) => {
          const chip = event.target.closest("[data-fill]");
          if (!chip) return;
          event.preventDefault();
          setInputValue(box3.input, chip.dataset.fill);
          box3.input.focus();
        });
        box3.box.appendChild(fill2);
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
      const answer = await postTornAction("factions.php", {
        ajax: "true",
        step: "armouryActionItem",
        role: "loan",
        item: copy.armoryId,
        itemID: String(entry.item_id),
        type: copy.type,
        user: `${entry.player_name} [${entry.player_id}]`,
        quantity: "1"
      });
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
        localStorage.setItem(COLLAPSED_KEY, collapsed() ? "0" : "1");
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
  var oc_items_default = {
    name: "OC items",
    pages: [PageType.FactionCrimes, PageType.FactionArmoury],
    init() {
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
    }
  };

  // src/features/organized-crimes/flags.js
  var Flag = {
    Unqualified: "unqualified",
    // CPR below the faction's minimum for the role
    Unproductive: "unproductive",
    // planning will not start within the threshold
    UnderLevel: "underlevel"
    // could be doing crimes well above this one
  };
  var FLAG_LABELS = {
    [Flag.Unqualified]: "Unqualified",
    [Flag.Unproductive]: "Not productive",
    [Flag.UnderLevel]: "Under-levelled"
  };
  function hoursUntilTurn(crime, index) {
    return crime.slots.slice(0, index).filter((slot) => slot.occupied).reduce((hours, slot) => hours + (1 - (slot.progress || 0)) * PLANNING_HOURS, 0);
  }
  function crimeHoursLeft(crime) {
    return crime.slots.reduce(
      (hours, slot) => hours + (slot.occupied ? 1 - (slot.progress || 0) : 1) * PLANNING_HOURS,
      0
    );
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
      flags.push({
        flag: Flag.Unqualified,
        text: `CPR ${slot.cpr} < ${rated.minCpr}`,
        title: `CPR ${slot.cpr} is below the faction's minimum of ${rated.minCpr} for this role.`
      });
    }
    const wait2 = hoursUntilTurn(crime, index);
    if (countsProductiveDays(crime, limits.productiveFromLevel ?? 1) && wait2 > limits.thresholdHours) {
      flags.push({
        flag: Flag.Unproductive,
        text: `Idle ${Math.round(wait2)}h`,
        title: `Planning for this slot starts ${describeWait(wait2)}, later than the ${limits.thresholdHours} hour threshold.`
      });
    }
    if (belowMemberLevel(crime, memberLevel, limits.levelGap)) {
      flags.push({
        flag: Flag.UnderLevel,
        text: `Level ${memberLevel} member`,
        title: `This member qualifies for level ${memberLevel} crimes; this one is level ${crime.level}.`
      });
    }
    return flags;
  }
  function limitsFor(config, prefs4 = null) {
    const settings = config && config.settings || {};
    return {
      thresholdHours: (prefs4 && prefs4.thresholdHours) ?? settings.productive_threshold_hours ?? 12,
      levelGap: (prefs4 && prefs4.levelGap) ?? settings.under_level_gap ?? 2,
      // The faction's alone: where its pay is pooled is not a matter of taste.
      productiveFromLevel: productiveFromLevel(config)
    };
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
    return {
      level: level === null ? "L?" : `L${level}`,
      levelTitle: level === null ? `OC level not known yet: ${BRAND.site} has too few of their CPRs.` : `OC level ${level} on ${BRAND.site}: the highest crime level where enough of their known CPRs meet your faction's minimums.`,
      idle: seconds === null ? null : describeIdle(seconds),
      idleTitle: seconds === null ? null : `About ${describeIdle(seconds)} since their last OC.`,
      tone: hours >= IDLE_ALERT_HOURS ? "alert" : hours >= IDLE_WARN_HOURS ? "warn" : "ok"
    };
  }

  // src/features/organized-crimes/prefs.js
  var KEY2 = "nfhOcStaffPrefs";
  var DEFAULTS2 = {
    show: { [Flag.Unqualified]: true, [Flag.Unproductive]: true, [Flag.UnderLevel]: true },
    thresholdHours: null,
    levelGap: null,
    // The spawn plan beside Torn's spawn buttons (its panel and button badges).
    spawnPlan: true
  };
  function getStaffPrefs() {
    let saved2 = null;
    try {
      saved2 = JSON.parse(getItem(KEY2) || "null");
    } catch (e2) {
      saved2 = null;
    }
    return {
      ...DEFAULTS2,
      ...saved2 || {},
      show: { ...DEFAULTS2.show, ...saved2 && saved2.show || {} }
    };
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

  // src/features/oc-hint/logic.js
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
    return {
      tone: idle < QUIET_SECONDS ? "quiet" : "warn",
      text: `No OC \xB7 ${label}`,
      age: label,
      title: `You haven't been in an organized crime for ${label}. Open your faction's crimes to join one.`
    };
  }

  // src/features/oc-hint/index.js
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
  function setHintShown(shown4) {
    setItem(PREF_KEY, shown4 ? "on" : "off");
    if (shown4) initOcHint();
    else removeChip();
  }
  function readCache2() {
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY3) || "null");
      if (cached && Date.now() - cached.at < (cached.refused ? REFUSED_TTL_MS : TTL_MS3)) return cached;
    } catch (e2) {
    }
    return null;
  }
  function writeCache(entry) {
    try {
      localStorage.setItem(CACHE_KEY3, JSON.stringify({ at: Date.now(), ...entry }));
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
    ensureInjected({
      containerSelector: SIDEBAR,
      isPresent: () => document.getElementById(CHIP_ID2) !== null,
      inject: (area) => {
        const row3 = area.querySelector('[class*="areaRow"]') || area;
        const chip = document.createElement("a");
        chip.id = CHIP_ID2;
        chip.href = CRIMES_URL;
        chip.className = `nfh-oc-hint nfh-oc-hint--${hint.tone}`;
        chip.title = hint.title;
        chip.setAttribute("aria-label", hint.title);
        chip.innerHTML = `No OC<span class="nfh-oc-hint__age"> \xB7 ${escapeHtml(hint.age)}</span>`;
        row3.appendChild(chip);
      }
    });
    if (hint.tone === "warn" && document.querySelector(MENU_BUTTON)) {
      ensureInjected({
        containerSelector: MENU_BUTTON,
        isPresent: () => document.getElementById(DOT_ID) !== null,
        inject: (button3) => {
          const dot = document.createElement("span");
          dot.id = DOT_ID;
          dot.className = "nfh-oc-hint-dot";
          dot.title = hint.title;
          button3.appendChild(dot);
        }
      });
    }
  }

  // src/features/organized-crimes/spawn-plan-logic.js
  var TIERS = ["lambda", "sigma", "phi", "psi", "omega"];
  var SYMBOLS = { lambda: "\u039B", sigma: "\u03A3", phi: "\u03A6", psi: "\u03A8", omega: "\u03A9" };
  var plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;
  function spawnBadges(plan) {
    const badges = {};
    if (!plan || !plan.enabled || !Array.isArray(plan.tiers)) return badges;
    for (const tier of plan.tiers) {
      if (tier.spawn > 0) {
        badges[tier.tier] = {
          text: `+${tier.spawn}`,
          tone: tier.below_productive ? "quiet" : "spawn",
          title: `Spawn ${tier.spawn}: ${(tier.reasons || []).join("; ")}`
        };
      } else if (tier.waiting > 0) {
        badges[tier.tier] = { text: "wait", tone: "quiet", title: `${tier.waiting} waiting: ${(tier.reasons || []).join("; ")}` };
      } else if (tier.seeking > 0 || tier.back_later > 0) {
        badges[tier.tier] = { text: "\u2713", tone: "ok", title: `Enough open: ${(tier.reasons || []).join("; ")}` };
      }
    }
    return badges;
  }
  function forLevels(tier) {
    if (!Array.isArray(tier.for_levels) || !tier.for_levels.length || !(tier.suits < 0.95)) return "";
    return ` <span class="nfh-oc-plan__for">for L${tier.for_levels.map((level) => escapeHtml(level)).join("/")}</span>`;
  }
  function levelsHtml(tier) {
    const levels = escapeHtml((tier.levels || []).join("\u2013"));
    const later = Array.isArray(tier.later_stage_levels) ? tier.later_stage_levels : [];
    if (!later.length || !Array.isArray(tier.gives) || !tier.gives.length) return levels;
    const title = `A press gives a level ${tier.gives.join("\u2013")} first stage; its level ${later.join("\u2013")} stages open only as the stage before succeeds.`;
    return `<span title="${escapeHtml(title)}">${escapeHtml(tier.gives.join("\u2013"))} \u2192 ${escapeHtml(later.join("\u2013"))}</span>`;
  }
  function tierHtml(tier) {
    const free = (tier.seeking || 0) + (tier.back_later || 0);
    const verdict = tier.spawn > 0 ? `<span class="nfh-oc-plan__verdict nfh-oc-plan__verdict--spawn">Spawn ${tier.spawn}${forLevels(tier)}</span><span class="nfh-oc-plan__muted">${tier.spawn * tier.scope_cost} scope</span>` : tier.waiting > 0 ? `<span class="nfh-oc-plan__verdict nfh-oc-plan__verdict--wait">${escapeHtml(tier.waiting)} wait</span>` : '<span class="nfh-oc-plan__verdict nfh-oc-plan__verdict--ok">Enough open</span>';
    const quiet = tier.below_productive || tier.below_minimum;
    const summary2 = [plural(free, "member free soon", "members free soon"), plural(tier.open_slots_taken || 0, "open slot fits", "open slots fit")];
    const why = (tier.reasons || []).map((reason) => `<li>${escapeHtml(reason)}</li>`).join("");
    return `<details class="nfh-oc-plan__row${quiet ? " nfh-oc-plan__row--quiet" : ""}" data-nfh-key="tier-${escapeHtml(tier.tier)}"><summary><span class="nfh-oc-plan__symbol" aria-hidden="true">${SYMBOLS[tier.tier] || ""}</span><span class="nfh-oc-plan__name">${escapeHtml(tier.label)} <span class="nfh-oc-plan__muted">${levelsHtml(tier)}</span></span>` + verdict + `<span class="nfh-oc-plan__summary">${summary2.join(" \xB7 ")}</span></summary><ul class="nfh-oc-plan__why">${why}</ul></details>`;
  }
  function risksHtml(risks) {
    if (!risks.length) return "";
    const items = risks.map(
      (risk) => `<li>${escapeHtml(risk.crime_name)} <span class="nfh-oc-plan__muted">L${escapeHtml(risk.level)}</span>: ${plural(risk.open_slots, "open role", "open roles")}${risk.stalled ? ", stalled" : ""}</li>`
    ).join("");
    return `<details class="nfh-oc-plan__row nfh-oc-plan__risks" data-nfh-key="risks"><summary><span class="nfh-oc-plan__symbol" aria-hidden="true">!</span><span>${plural(risks.length, "started crime has", "started crimes have")} open roles nobody is due to take in the next two days</span></summary><ul class="nfh-oc-plan__why">${items}</ul></details>`;
  }
  function gradingHtml(grading) {
    if (!grading || !grading.suggestions) return "";
    const waiting = (value) => value === null || value === void 0 ? "\u2013" : String(value);
    return `<div class="nfh-oc-plan__grading">Last 14 days: ${plural(grading.suggestions, "suggestion", "suggestions")}, ${grading.followed === null ? "\u2013" : `${Math.round(grading.followed * 100)}%`} followed; members still waiting 6h later: ${waiting(grading.waiting_when_followed)} when followed, ${waiting(grading.waiting_when_not)} when not.</div>`;
  }
  function spawnPanelHtml(plan) {
    if (!plan || !plan.enabled || !Array.isArray(plan.tiers)) return "";
    const tiers = [...plan.tiers].sort((a, b) => TIERS.indexOf(b.tier) - TIERS.indexOf(a.tier));
    const idle = plan.idle_without_slot ? `<div class="nfh-msg nfh-msg--warning nfh-oc-plan__alert"><span class="nfh-msg__mark" aria-hidden="true">!</span><span class="nfh-msg__text"><b>${plural(plan.idle_without_slot, "member", "members")} in no crime with nothing open</b></span></div>` : "";
    const body = tiers.length ? tiers.map(tierHtml).join("") : '<div class="nfh-oc-plan__empty nfh-oc-plan__muted">Nobody is due to look for a crime in the next day.</div>';
    return `<div class="nfh-oc-plan__head"><strong>Spawn plan</strong><span class="nfh-oc-plan__muted">next ${plan.horizon_hours || 24}h \xB7 click a line for why</span></div><div class="nfh-oc-plan__body">` + idle + `<div class="nfh-oc-plan__list">${body}${risksHtml(plan.stall_risks || [])}</div>` + gradingHtml(plan.grading) + "</div>";
  }

  // src/features/organized-crimes/spawn-plan.js
  var PLAN_KEY = "nfhOcSpawnPlan";
  var FRESH_MS2 = 5 * 60 * 1e3;
  var REFUSED_MS = 12 * 60 * 60 * 1e3;
  var SPAWNER_SELECTOR = '[class*="manualSpawnerContainer"]';
  var PANEL_ID4 = "nfh-oc-plan";
  var BADGE_CLASS2 = "nfh-oc-plan-badge";
  function readCache3() {
    try {
      return JSON.parse(localStorage.getItem(PLAN_KEY) || "null");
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
      localStorage.setItem(PLAN_KEY, JSON.stringify({ plan: response.data, fetchedAt: Date.now() }));
      return true;
    }).catch((error) => {
      if (error instanceof ApiError && (error.status === 403 || error.status === 404)) {
        localStorage.setItem(PLAN_KEY, JSON.stringify({ refused: true, fetchedAt: Date.now() }));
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
  function renderSpawnPlan(root5, plan) {
    const spawner = root5.querySelector(SPAWNER_SELECTOR);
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

  // src/features/organized-crimes/view.js
  var BAR_ID3 = "nfh-oc-bar";
  var CHIP_CLASS = "nfh-oc-min";
  var TAG_CLASS = "nfh-oc-tag";
  var PICK_CLASS = "nfh-oc-pick";
  var FLAGS_CLASS = "nfh-oc-flags";
  var IDLE_CLASS = "nfh-oc-idle";
  var FLAG_SYMBOLS = { [Flag.Unqualified]: "\u2716", [Flag.Unproductive]: "\u23F3", [Flag.UnderLevel]: "\u2B07" };
  var CHIP_STATES = ["ok", "below", "filled", "weight"];
  function chipFor2(rated) {
    const { slot, minCpr, weight, status, assumed } = rated;
    if (minCpr === null) return null;
    const weightNote = (weight === null ? " How much this role matters is not known yet." : ` This role carries ${weight.toFixed(1)}% of the crime's outcome.`) + (assumed ? " Your faction has not set a minimum for it, so this is the usual one for the crime's level." : "");
    switch (status) {
      case SlotStatus.Eligible:
        return {
          state: "ok",
          title: `Your CPR of ${slot.cpr} meets your faction's minimum of ${minCpr} for this role.${weightNote}`
        };
      case SlotStatus.Below:
        return {
          state: "below",
          title: `Your CPR of ${slot.cpr} is below your faction's minimum of ${minCpr} for this role.${weightNote}`
        };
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
    for (const state12 of CHIP_STATES) {
      element.classList.toggle(`${CHIP_CLASS}--${state12}`, state12 === chip.state);
    }
    if (!existing) slot.headerEl.insertAdjacentElement("afterend", element);
  }
  function renderFlags(slot, flags, fineOffer2 = null) {
    const existing = slot.el.querySelector(`:scope > .${FLAGS_CLASS}`);
    if (flags.length === 0) {
      if (existing) existing.remove();
      return;
    }
    const html = flags.map(
      (flag) => `<span class="nfh-oc-flag nfh-oc-flag--${flag.flag}" title="${escapeHtml(`${FLAG_LABELS[flag.flag]}: ${flag.title}`)}"><span aria-hidden="true">${FLAG_SYMBOLS[flag.flag]}</span> ${escapeHtml(flag.text)}</span>`
    ).join("") + (fineOffer2 ? `<button type="button" class="nfh-oc-flag nfh-ocf-flag-btn" data-nfh-ocf="${escapeHtml(JSON.stringify(fineOffer2))}" title="Give this member an OC fine">\u2696 Fine</button>` : "");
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
    const shown4 = FLAG_KINDS.filter((kind2) => staff.prefs.show[kind2]);
    const summary2 = shown4.length === 0 ? "all hidden" : shown4.map((kind2) => `${staff.counts[kind2] || 0} ${FLAG_LABELS[kind2].toLowerCase()}`).join(", ");
    return `<span class="nfh-oc-staff"><span class="nfh-oc-bar-muted">Staff flags on this page:</span> ${escapeHtml(summary2)} ${after}</span>`;
  }
  function staffSettingsHtml(staff) {
    const toggles = FLAG_KINDS.map(
      (kind2) => `<label class="nfh-oc-staff-option"><input type="checkbox" data-nfh-oc-flag="${kind2}"${staff.prefs.show[kind2] ? " checked" : ""}> <span class="nfh-oc-flag nfh-oc-flag--${kind2}"><span aria-hidden="true">${FLAG_SYMBOLS[kind2]}</span> ${FLAG_LABELS[kind2]}</span></label>`
    ).join("");
    const override = (name, label, value, fallback) => `<label class="nfh-oc-staff-option">${label} <input type="number" min="1" class="nfh-oc-staff-number" data-nfh-oc-limit="${name}" value="${escapeHtml(value ?? "")}" placeholder="${escapeHtml(fallback)}"></label>`;
    return '<div class="nfh-oc-settings-group"><span class="nfh-oc-settings-heading">Staff flags</span>' + toggles + override("thresholdHours", "Not productive after (hours)", staff.prefs.thresholdHours, staff.factionLimits.thresholdHours) + override("levelGap", "Under-levelled from (levels below)", staff.prefs.levelGap, staff.factionLimits.levelGap) + `<span class="nfh-oc-bar-muted">Leave a number blank to use your faction's. These choices are yours alone.</span></div>`;
  }
  var ITEM_OPTIONS = [
    ["missing", "Missing items", [["missing_panel", "In the OC Items panel"], ["missing_tags", "Tagged Need on the armoury"]]],
    ["retrieve", "Loaned, not needed", [["retrieve_panel", "In the OC Items panel"], ["retrieve_tags", "Tagged Retrieve on the armoury"]]]
  ];
  function itemSettingsHtml(items) {
    const on = (value) => value ? "on" : "off";
    const groups = ITEM_OPTIONS.filter(([kind2]) => items.kinds[kind2]).map(
      ([, title, options2]) => `<span class="nfh-oc-bar-muted">${title}:</span>` + options2.map(
        ([key, label]) => `<label class="nfh-oc-staff-option" title="Your faction's default: ${on(items.defaults[key])}"><input type="checkbox" data-nfh-oc-item="${key}"${items.show[key] ? " checked" : ""}> ${label}</label>`
      ).join("")
    ).join("");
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
    return {
      button: button3,
      panel: `<div class="nfh-oc-staff-panel">${weightsGroup}${hintGroup}${planGroup}${staff ? staffSettingsHtml(staff) : ""}${items ? itemSettingsHtml(items) : ""}</div>`
    };
  }
  var TAG_TEXT = { [Rank.Best]: "Best for you", [Rank.Good]: "Good for you" };
  var TAG_TEXT_FLAWED = { [Rank.Best]: "Best available", [Rank.Good]: "Also available" };
  function suggestionCaveats(suggestion2) {
    const caveats = [];
    if (!suggestion2.productive) {
      caveats.push({
        flag: Flag.Unproductive,
        text: `${Math.round(suggestion2.waitHours)}h wait`,
        title: `Your planning would start ${describeWait(suggestion2.waitHours)}, later than the ${suggestion2.thresholdHours} hours that count as productive.`
      });
    }
    if (suggestion2.belowLevel) {
      caveats.push({
        flag: Flag.UnderLevel,
        text: "Below your level",
        title: `This crime is below your level (${suggestion2.memberLevel}).`
      });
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
  function renderSuggestions(root5, suggestions) {
    const wanted = new Map(
      suggestions.filter((suggestion2) => suggestion2.rated.slot.el).map((suggestion2) => [suggestion2.rated.slot.el, suggestion2])
    );
    for (const marked of root5.querySelectorAll(`.${PICK_CLASS}`)) {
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
      const html = escapeHtml((caveats.length > 0 ? TAG_TEXT_FLAWED : TAG_TEXT)[suggestion2.rank]) + caveats.map(
        (caveat) => `<span class="nfh-oc-flag nfh-oc-flag--${caveat.flag}"><span aria-hidden="true">${FLAG_SYMBOLS[caveat.flag]}</span> ${escapeHtml(caveat.text)}</span>`
      ).join("");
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
  function barHtml2(state12) {
    const label = '<span class="nfh-oc-bar-label">OC Assistant</span>';
    if (state12.kind === "best") {
      const [best, ...rest] = state12.suggestions;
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
      if (state12.warning) {
        lead = `<strong class="nfh-oc-bar-warning">${escapeHtml(state12.warning)}</strong> ${flawed ? "The best slot available: " : "A better slot: "}`;
      }
      return `${label}<span class="nfh-oc-bar-text">${lead}<strong>${escapeHtml(best.crime.name)}</strong> (level ${escapeHtml(best.crime.level ?? "?")}), <strong>${escapeHtml(slot.name)}</strong>. Your CPR is ${escapeHtml(slot.cpr)} and the minimum is ${escapeHtml(minCpr)}. ${best.pooled === false && !best.stalled && !best.fillsStall ? "" : escapeHtml(waitSentence(best))}${late}${belowLevel}${unweighted}${offPage}${more}${stalledHint(state12.hiddenStalled)}</span><button type="button" class="nfh-oc-bar-button" data-nfh-oc-show>${best.crime.offPage ? "Scroll down" : "Show me"}</button>`;
    }
    if (state12.kind === "joined") {
      return `${label}<span class="nfh-oc-bar-text">You are in <strong>${escapeHtml(state12.crime)}</strong> (level ${escapeHtml(state12.level ?? "?")}) as <strong>${escapeHtml(state12.role)}</strong>, so no other slot is suggested.</span>`;
    }
    if (state12.kind === "warning") {
      return `${label}<span class="nfh-oc-bar-text"><strong class="nfh-oc-bar-warning">${escapeHtml(state12.warning)}</strong></span>`;
    }
    const messages = {
      none: "None of the open slots loaded so far meets your faction's minimum CPR for you. Scroll down to load more crimes.",
      blocked: "Torn is not letting you join a crime right now (you are probably already in one), so no slot is suggested.",
      full: "No open slot is loaded yet. Scroll down to load more crimes.",
      low: "The open slots you qualify for are all in crimes below your level, so none is suggested."
    };
    const hint = state12.kind === "blocked" ? "" : stalledHint(state12.hiddenStalled);
    return `${label}<span class="nfh-oc-bar-text">${messages[state12.kind]}${hint}</span>`;
  }
  function renderBar4(root5, html) {
    let bar2 = document.getElementById(BAR_ID3);
    if (!bar2) {
      bar2 = document.createElement("div");
      bar2.id = BAR_ID3;
      bar2.className = "nfh-oc-bar";
      root5.parentElement.insertBefore(bar2, root5);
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
  function clearAll(root5) {
    removeBar();
    renderSuggestions(root5, []);
    for (const ours2 of root5.querySelectorAll(`.${CHIP_CLASS}, .${FLAGS_CLASS}, .${IDLE_CLASS}`)) ours2.remove();
  }
  var IDLE_LIST_SELECTOR = '[class^="notInvolvedMembers___"]';
  function idleHtml(badge) {
    let html = `<span class="${IDLE_CLASS}-level" title="${escapeHtml(badge.levelTitle)}">${escapeHtml(badge.level)}</span>`;
    if (badge.idle) {
      html += `<span class="${IDLE_CLASS}-time ${IDLE_CLASS}-time--${badge.tone}" title="${escapeHtml(badge.idleTitle)}">${escapeHtml(badge.idle)}</span>`;
    }
    return html;
  }
  function renderIdleMembers(root5, members, nowMs = Date.now()) {
    const list = root5.querySelector(IDLE_LIST_SELECTOR);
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

  // src/features/organized-crimes/index.js
  var RENDER_DEBOUNCE_MS = 150;
  var MOVE_WORTHWHILE_HOURS = 24;
  var settingsOpen = false;
  var spawnState = { busy: false, message: null, error: false };
  function findOwnSlot(pageCrimes, board) {
    const me = String(getUserscriptUsersPlayerId() || "");
    if (!me) return null;
    const onPage2 = new Set(pageCrimes.map((crime) => String(crime.id)));
    const boardCrimes = (board && board.crimes || []).filter((crime) => !onPage2.has(String(crime.id))).filter((crime) => !probablyRun(crime.ready_at)).map((crime) => ({
      id: String(crime.id),
      name: crime.name,
      level: crime.level,
      slots: crime.slots.map((slot) => ({
        name: slot.role,
        occupied: slot.player_id !== null,
        playerId: slot.player_id === null ? null : String(slot.player_id),
        progress: slot.progress || 0,
        cpr: slot.cpr
      }))
    }));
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
    return (cached.board.crimes || []).some(
      (crime) => typeof crime.ready_at === "number" && crime.ready_at * 1e3 <= Date.now() && cached.fetchedAt <= crime.ready_at * 1e3 && crime.slots.some((slot) => String(slot.player_id) === me)
    );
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
    const root5 = document.querySelector(CRIMES_ROOT_SELECTOR);
    if (!root5 || !isOwnFactionCrimesTab()) return;
    const config = ocConfigStore.data;
    if (!config) {
      clearAll(root5);
      return;
    }
    const crimes = readCrimes(root5);
    const tab = activeSubTab(root5);
    const recruiting = tab === SubTab.Recruiting;
    const active = (recruiting || tab === SubTab.Planning) && crimes.length > 0;
    const joining = joinState(crimes);
    if (recruiting) learnCprs(crimes);
    const idleList = recruiting && root5.querySelector(IDLE_LIST_SELECTOR) !== null;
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
    const result = rateCrimes([...crimes, ...elsewhere], config, {
      level: myLevel,
      canAsk: canAskForCrime(myLevel, config),
      stallFill: board && board.me ? board.me.stall_fill : null
    });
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
          flags = slotFlags(crime.crime, index, rated, member ? member.level : null, limits).filter(
            (flag) => prefs4.show[flag.flag]
          );
          for (const flag of flags) counts[flag.flag] = (counts[flag.flag] || 0) + 1;
        }
        renderFlags(rated.slot, flags, canFine && flags.length ? fineOffer(crime.crime, index, rated, flags) : null);
      });
    }
    const suggestions = suggesting ? result.suggestions : [];
    renderSuggestions(root5, suggestions);
    renderIdleMembers(root5, idleList ? members : null);
    const spawner = recruiting && members !== null && root5.querySelector(SPAWNER_SELECTOR) !== null;
    const planning = spawner && prefs4.spawnPlan;
    if (planning) {
      refreshSpawnPlan().then((fresh2) => {
        if (fresh2) scheduleRender2();
      });
    }
    const spawnPlan = planning ? cachedSpawnPlan() : null;
    renderSpawnPlan(root5, spawnPlan && !spawnPlan.refused ? spawnPlan.plan : null);
    const planChoice = spawner && !cachedSpawnPlan()?.refused ? prefs4.spawnPlan : null;
    const staff = members && active ? { counts, prefs: prefs4, factionLimits: limitsFor(config) } : null;
    const settings = settingsHtml({ open: settingsOpen, weights, staff, items: itemSettings(), hint: hintShown(), spawnPlan: planChoice });
    const staffPart = staff ? staffHtml(staff) : "";
    const label = '<span class="nfh-oc-bar-label">OC Assistant</span>';
    let memberPart = "";
    if (features2.enabled && recruiting && crimes.length > 0) {
      if (features2.suggest) {
        let state12;
        const hiddenStalled = result.hiddenStalled;
        if (suggestions.length > 0) state12 = { kind: "best", suggestions, warning, hiddenStalled };
        else if (warning) state12 = { kind: "warning", warning };
        else if (own) state12 = { kind: "joined", crime: own.crime.name, level: own.crime.level, role: own.crime.slots[own.index].name };
        else if (joining === JoinState.Blocked) state12 = { kind: "blocked" };
        else if (joining === JoinState.Open && result.withheld > 0) state12 = { kind: "low", hiddenStalled };
        else if (joining === JoinState.Full) state12 = { kind: "full", hiddenStalled };
        else state12 = { kind: "none", hiddenStalled };
        memberPart = barHtml2(state12);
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
    const bar2 = renderBar4(root5, memberPart + settings.button + staffPart + settings.panel);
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
    return {
      playerId: slot.playerId,
      reason: REASON_FOR_FLAG[flags[0].flag] || "",
      crime: { id: crime.id, label: `${crime.name} L${crime.level || "?"} \xB7 ${slot.name}` },
      details
    };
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
  function watch2(root5) {
    if (observedRoot2 === root5 && root5.isConnected) return;
    if (observer3) observer3.disconnect();
    observedRoot2 = root5;
    if (!root5.dataset.nfhOcfBound) {
      root5.dataset.nfhOcfBound = "1";
      root5.addEventListener("click", (event) => {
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
    observer3.observe(root5, { childList: true, subtree: true });
    LogInfo("OC Assistant watching the crimes list");
  }
  function init7() {
    if (!isOwnFactionCrimesTab()) return;
    if (!subscribed) {
      subscribed = true;
      ocConfigStore.subscribe(() => scheduleRender2());
      onItemSettingsChange(() => scheduleRender2());
    }
    waitForElm(CRIMES_ROOT_SELECTOR).then((root5) => {
      watch2(root5);
      scheduleRender2();
    });
  }
  var organized_crimes_default = {
    name: "organized-crimes",
    pages: [PageType.FactionCrimes],
    init: init7
  };

  // src/features/profile-panel/family.js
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
    return [faction.name, faction.position, faction.days ? `${faction.days.toLocaleString("en-US")} days in faction` : null].filter(Boolean).map(escapeHtml).join(" \xB7 ");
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
    setSection("family", {
      order: 0,
      flagged: true,
      message: {
        tone: "success",
        html: `<b>${BRAND.member}</b>${detail ? `<span>${detail}</span>` : ""}`,
        keepInCompact: true
      }
    });
  }
  onUserRoleRefreshed(() => updateFamily());
  onSettingsChanged(() => updateFamily());

  // src/features/profile-panel/settings.js
  var PLACEMENTS = [
    ["under", "Under the user information"],
    ["above", "Above the user information"]
  ];
  var VIEWS = [
    ["full", "Full"],
    ["compact", "Compact"],
    ["auto", "Compact unless flagged"]
  ];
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
      sections2.push(
        check({ key: "section:ocFines", label: "OC fines", hint: "On your own faction's members", checked: SettingsManager.isSectionOn("ocFines") })
      );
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
  function onChange4(event) {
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
    if (event.target.closest(".nfh-pp-settings")) onChange4(event);
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest('.nfh-pp-settings [data-pps="done"]')) return;
    const host2 = settingsHost();
    if (host2) {
      host2.hidden = true;
      host2.replaceChildren();
    }
  });

  // src/features/profile-panel/index.js
  var profile_panel_default = {
    name: "profile-panel",
    pages: [PageType.Profile],
    init: updateFamily
  };

  // src/features/ranked-war/logic.js
  var Group = {
    Out: 0,
    // the page says okay while the API still has them in hospital or flying
    Okay: 1,
    Hospital: 2,
    Incoming: 3,
    // flying back to Torn
    Abroad: 4,
    Outgoing: 5,
    Traveling: 6,
    Away: 7
    // federal jail, fallen
  };
  var SortMode = {
    Off: "off",
    Status: "status",
    StatsAsc: "stats-asc",
    StatsDesc: "stats-desc"
  };
  var Then = {
    StatsAsc: "stats-asc",
    StatsDesc: "stats-desc",
    ScoreDesc: "score-desc",
    ScoreAsc: "score-asc",
    Recent: "recent"
    // whoever became okay most recently first
  };
  var SOON_SECONDS = 300;
  var OUT_HIGHLIGHT_MS = 1e4;
  var EXPIRY_TOLERANCE_SECONDS = 2;
  var PLACE_CODES = {
    mexico: "MX",
    "cayman islands": "CI",
    canada: "CA",
    hawaii: "HI",
    "united kingdom": "UK",
    argentina: "AR",
    switzerland: "SW",
    japan: "JP",
    china: "CN",
    uae: "UAE",
    "south africa": "SA",
    torn: "TC"
  };
  function placeCode(place3) {
    const name = String(place3).trim();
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
    const units = [
      [1e12, "t"],
      [1e9, "b"],
      [1e6, "m"],
      [1e3, "k"]
    ];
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
  function pickEstimate(onPage2, held, preferred) {
    const order = [preferred, ...SOURCES.filter((source) => source !== preferred)];
    for (const [values, fromPage] of [[onPage2, true], [held, false]]) {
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
    const okay = (next) => ({
      ...base,
      group: next.outSince ? Group.Out : Group.Okay,
      out: !!next.outSince && nowMs - next.outSince < OUT_HIGHLIGHT_MS,
      memo: next
    });
    if (!member) {
      if (pageKind === "hospital") return { ...base, group: Group.Hospital, memo: settled };
      if (pageKind === "travel") return { ...base, group: Group.Traveling, memo: settled };
      return okay(carried);
    }
    if (member.s === "Hospital" || member.s === "Jail") {
      const remaining = member.u - nowMs / 1e3;
      if (pageKind === "hospital") {
        return {
          ...base,
          group: Group.Hospital,
          label: remaining > 0 ? formatCountdown(remaining) : null,
          until: member.u,
          soon: remaining > 0 && remaining < SOON_SECONDS,
          memo: settled
        };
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
        return { ...base, group: Group.Incoming, label: `\u25C4 ${route.from}`, memo: settled };
      }
      if (route) {
        return { ...base, group: Group.Outgoing, label: `\u25BA ${route.to}`, memo: settled };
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

  // src/features/ranked-war/prefs.js
  var STORAGE_KEY2 = "nfhRankedWar";
  var DEFAULTS3 = {
    sort: SortMode.Status,
    // How members with the same status are ordered among themselves.
    then: Then.ScoreDesc,
    showStats: true,
    // Whose estimate to use when both BSP's and FF Scouter's are known.
    source: Source.Bsp
  };
  function sanitize2(raw) {
    const source = raw && typeof raw === "object" ? raw : {};
    return {
      sort: Object.values(SortMode).includes(source.sort) ? source.sort : DEFAULTS3.sort,
      then: Object.values(Then).includes(source.then) ? source.then : DEFAULTS3.then,
      showStats: source.showStats !== false,
      source: SOURCES.includes(source.source) ? source.source : DEFAULTS3.source
    };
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

  // src/features/ranked-war/index.js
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
  var state7 = {
    target: null,
    // whose war is open: "" for your own faction's, else a faction id
    war: void 0,
    // undefined = not asked yet, null = the site knows of no war
    members: {},
    held: { bsp: {}, ffscouter: {} },
    // estimates nuke.family holds, by source
    fresh: { bsp: /* @__PURE__ */ new Set(), ffscouter: /* @__PURE__ */ new Set() },
    // players it needs nothing for
    statsAt: 0,
    anyStats: false,
    // some row has an estimate, from anywhere
    heldShown: false,
    // some row is showing one nuke.family supplied
    sources: /* @__PURE__ */ new Set(),
    // the sources estimates are available from
    uploadAfter: 0,
    fetchedAt: 0,
    // when statuses last arrived (browser clock)
    clockOffset: 0,
    // server clock minus browser clock, ms
    nextPollAt: 0,
    loading: false,
    error: false
  };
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
  function playerIdOf(row3) {
    const link = row3.querySelector("a[href*='profiles.php?XID=']");
    const match = link && link.getAttribute("href").match(/XID=(\d+)/);
    return match ? match[1] : null;
  }
  function cellOf(row3, name) {
    return row3.querySelector(`.${name}`) || row3.querySelector(`[class*="${name}___"]`);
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
  function pageEstimatesOf(row3) {
    const found = {};
    const scouter = Number(row3.dataset.estValue);
    if (scouter > 0) found[Source.FfScouter] = Math.round(scouter);
    const box3 = row3.querySelector(BSP_BOX_SELECTOR);
    const predicted = box3 && (Math.round(Number(box3.dataset.bspStats)) || parseStatText(box3.textContent));
    if (predicted > 0) found[Source.Bsp] = predicted;
    return found;
  }
  function scoreOf(row3) {
    const cell = cellOf(row3, "points");
    return cell && Number(cell.textContent.replace(/,/g, "")) || 0;
  }
  function noteForUpload(id, onPage2) {
    if (!BRAND.sharesEstimates || state7.statsAt === 0 || Date.now() < state7.uploadAfter) return;
    for (const source of SOURCES) {
      if (!onPage2[source] || state7.fresh[source].has(id) || pending3[source].has(id)) continue;
      pending3[source].set(id, onPage2[source]);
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
        await api("/war/estimates", {
          method: "POST",
          data: {
            source,
            ...target ? { faction_id: Number(target) } : {},
            estimates: batch.map(([id, total]) => ({ id: Number(id), total }))
          }
        });
        if (state7.target !== target) return;
        for (const [id] of batch) state7.fresh[source].add(id);
        LogInfo(`War board sent ${batch.length} ${source} estimates`);
      } catch (error) {
        state7.uploadAfter = Date.now() + UPLOAD_RETRY_MS;
        console.error(`[NFH] Could not send stat estimates to ${BRAND.site}:`, error);
      }
    }
  }
  function clearRow(row3) {
    setAttr(row3, ROW_ATTR, null);
    const statusCell = cellOf(row3, "status");
    if (statusCell) {
      setAttr(statusCell, STATUS_ATTR, null);
      setAttr(statusCell, TONE_ATTR, null);
    }
    const memberCell = cellOf(row3, "member");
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
      for (const row3 of list.children) {
        const id = playerIdOf(row3);
        if (!id || !live) {
          clearRow(row3);
          continue;
        }
        const statusCell = cellOf(row3, "status");
        const pageKind = pageKindOf(statusCell);
        const entry = classify(state7.members[id], pageKind, now, memos.get(id));
        memos.set(id, entry.memo);
        const onPage2 = pageEstimatesOf(row3);
        const held = { bsp: state7.held.bsp[id], ffscouter: state7.held.ffscouter[id] };
        const estimate = pickEstimate(onPage2, held, prefs4.source);
        noteForUpload(id, onPage2);
        for (const source of SOURCES) {
          if (onPage2[source] || held[source]) sources.add(source);
        }
        entry.stats = estimate.total;
        entry.score = scoreOf(row3);
        const badge = estimate.total > 0 && !estimate.fromPage;
        anyStats = anyStats || estimate.total > 0;
        heldShown = heldShown || badge;
        entry.row = row3;
        entries.push(entry);
        if (statusCell) {
          setAttr(statusCell, STATUS_ATTR, entry.label);
          setAttr(statusCell, TONE_ATTR, entry.label !== null && pageKind === "travel" ? "travel" : null);
        }
        setAttr(row3, ROW_ATTR, entry.out ? "out" : entry.soon ? "soon" : null);
        const memberCell = cellOf(row3, "member");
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
    if (!hasData()) return "Loading statuses\u2026";
    const age = Math.round((Date.now() - state7.fetchedAt) / 1e3);
    return age < 15 ? "Live" : `Updated ${age}s ago`;
  }
  function thenSelect(prefs4) {
    const options2 = [
      ...state7.anyStats ? [[Then.StatsAsc, "lowest stats"], [Then.StatsDesc, "highest stats"]] : [],
      [Then.ScoreDesc, "highest score"],
      [Then.ScoreAsc, "lowest score"],
      [Then.Recent, "latest out of hospital"]
    ];
    const chosen = options2.some(([value]) => value === prefs4.then) ? prefs4.then : "";
    return '<label title="How members with the same status are ordered">then <select data-pref="then">' + (chosen === "" ? `<option value="" selected>Torn's order</option>` : "") + options2.map(([value, label]) => `<option value="${value}"${value === chosen ? " selected" : ""}>${label}</option>`).join("") + "</select></label>";
  }
  function renderBar5() {
    const prefs4 = getPrefs2();
    const chip = (mode, label, title) => `<button type="button" class="nfh-cw-chip${prefs4.sort === mode ? " is-armed" : ""}" data-sort="${mode}" title="${title}">${label}</button>`;
    return '<div class="nfh-cw-bar"><strong>War board</strong>' + (state7.war ? '<span class="nfh-cw-muted">Sort</span>' + chip(SortMode.Status, "Hospital", "Who can be hit now, then who leaves hospital next") + (state7.anyStats ? chip(SortMode.StatsAsc, "Stats \u25B2", "Lowest battle stat estimate first") + chip(SortMode.StatsDesc, "Stats \u25BC", "Highest battle stat estimate first") : "") + chip(SortMode.Off, "Torn's order", "Leave the lists as Torn sorts them (or BSP / FF Scouter, if you sort with theirs)") + (prefs4.sort === SortMode.Status ? thenSelect(prefs4) : "") + (state7.sources.size > 1 ? `<label title="Whose estimate to use when both are known">Estimates <select data-pref="source"><option value="${Source.Bsp}"${prefs4.source === Source.Bsp ? " selected" : ""}>BSP</option><option value="${Source.FfScouter}"${prefs4.source === Source.FfScouter ? " selected" : ""}>FF Scouter</option></select></label>` : "") + (state7.heldShown || state7.anyStats && !prefs4.showStats ? `<label title="Show the estimates other members' BSP or FF Scouter passed on to ${BRAND.site}, where yours shows none"><input type="checkbox" data-pref="showStats"${prefs4.showStats ? " checked" : ""}> Show stats</label>` : "") : "") + `<span class="nfh-cw-status nfh-cw-muted">${statusText()}</span></div>`;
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
      bar2.addEventListener("change", onChange5);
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
  function onChange5(event) {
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
  function init8() {
    if (viewedWar() === null) {
      if (ticker2) stop2();
      return;
    }
    if (ticker2) return;
    ticker2 = setInterval(tick2, 1e3);
    tick2();
    LogInfo("War board started");
  }
  var ranked_war_default = {
    name: "ranked-war",
    pages: [PageType.Faction],
    init: init8
  };

  // src/features/recruiting.js
  async function getRecruitingScoreForPlayer(playerId) {
    try {
      return await api("/candidate-score/" + playerId);
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error("Bad response from server.");
      }
      if (error.name === "ApiError") {
        if (error.status === 403) {
          throw new Error("You don't have permission to use recruiting scores.");
        }
        if (error.body && error.body.error) {
          throw new Error(error.body.error);
        }
        throw new Error("Failed to fetch recruiting score.");
      }
      throw new Error("Network error fetching recruiting score.");
    }
  }
  function scoreTone(score) {
    if (score === null || score === void 0 || score === "" || isNaN(score)) return null;
    if (score >= 67) return "good";
    if (score >= 34) return "mid";
    return "low";
  }
  function renderRecruitingScore(container, data) {
    const subs = [
      ["Activity", data.activity, "activity"],
      ["Kick safety", data.kick_safety, "kick_safety"],
      ["Retention", data.retention, "retention"],
      ["Combat", data.combat, "combat"]
    ];
    const explanation = data.explanation || {};
    function driverLine(items, marker, tone) {
      if (!items || !items.length) return "";
      const parts2 = items.slice(0, 3).map(function(d) {
        const tip = d.value === null || d.value === void 0 ? d.label : `${d.label} = ${d.value}`;
        return `<span title="${escapeHtml(tip)}">${escapeHtml(d.label)}</span>`;
      });
      return `<div class="nfh-rs-driver nfh-${tone}">${marker} ${parts2.join(" \xB7 ")}</div>`;
    }
    const compositeTone = scoreTone(data.composite);
    let html = `<div class="nfh-rs-total"><b class="nfh-rs-total__value${compositeTone ? ` nfh-${compositeTone}` : ""}">${escapeHtml(data.composite ?? "\u2013")}</b><span class="nfh-muted">/ 100${data.feature_set === "public" ? " \xB7 public model, no battle stats" : ""}</span></div>`;
    html += `<div class="nfh-meters">`;
    for (const [name, value, key] of subs) {
      const tone = scoreTone(value);
      const width = tone ? Math.max(0, Math.min(100, Number(value))) : 0;
      const drivers = explanation[key] || {};
      const lines = driverLine(drivers.up, "\u25B2", "good") + driverLine(drivers.down, "\u25BC", "low");
      html += `<div class="nfh-meter">
      <span class="nfh-meter__label">${name}</span>
      <span class="nfh-meter__track"><span class="nfh-meter__fill${tone ? ` nfh-meter__fill--${tone}` : ""}" style="width: ${width}%"></span></span>
      <b class="nfh-meter__value${tone ? ` nfh-${tone}` : ""}">${escapeHtml(value ?? "\u2013")}</b>
    </div>${lines ? `<div class="nfh-rs-drivers">${lines}</div>` : ""}`;
    }
    html += `</div>`;
    container.innerHTML = html;
  }

  // src/features/recruiting-box/logic.js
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
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC"
    });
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
    return {
      when: whenText(attempt.at, now),
      who: who2,
      faction: attempt.faction?.name || null,
      score: attempt.composite === null || attempt.composite === void 0 ? null : String(Math.round(Number(attempt.composite)))
    };
  }
  function noteMeta(note, attempts = []) {
    const author = note.author?.name || "Someone";
    const parts2 = [note.author?.faction ? `${author} (${note.author.faction})` : author];
    if (note.at) parts2.push(shortDate(note.at));
    const attempt = note.attempt_id ? attempts.find((candidate) => candidate.id === note.attempt_id) : null;
    if (attempt) parts2.push(`with the attempt of ${shortDate(attempt.at)}`);
    if (note.edited) parts2.push(`edited by ${note.edited.name || "someone"}, ${shortDate(note.edited.at)}`);
    return parts2.join(" \xB7 ");
  }

  // src/features/recruiting-scores/logic.js
  var SUB_SCORES = [
    { key: "activity", label: "Activity", short: "A" },
    { key: "kick_safety", label: "Kick safety", short: "KS", highlight: true },
    { key: "retention", label: "Retention", short: "R" },
    { key: "combat", label: "Combat", short: "C" }
  ];
  function scoreTier(score) {
    if (score === null || score === void 0 || score === "" || Number.isNaN(Number(score))) return null;
    const n = Number(score);
    if (n >= 67) return "good";
    if (n >= 34) return "mid";
    return "low";
  }
  function scoreText(score) {
    if (score === null || score === void 0 || score === "" || Number.isNaN(Number(score))) return "\u2014";
    return String(Math.round(Number(score)));
  }
  function badgeParts(data) {
    return {
      composite: { text: scoreText(data.composite), tier: scoreTier(data.composite) },
      subs: SUB_SCORES.map((sub) => ({ ...sub, text: scoreText(data[sub.key]), tier: scoreTier(data[sub.key]) }))
    };
  }
  function badgeTitle(data) {
    const subs = SUB_SCORES.map((sub) => `${sub.label} ${scoreText(data[sub.key])}`).join(" \xB7 ");
    const model = data.feature_set === "full" ? "full model" : "public model";
    return `Recruiting score ${scoreText(data.composite)}/100 \xB7 ${subs} (${model}). Click for the reasons.`;
  }
  function bulkPageKind(href) {
    let url2;
    try {
      url2 = new URL(href);
    } catch (error) {
      return null;
    }
    if (url2.hostname !== "www.torn.com") return null;
    const path = url2.pathname;
    const sid = url2.searchParams.get("sid");
    if (path === "/page.php" && sid === "hof") return "halloffame";
    if (path === "/page.php" && sid === "UserList") return "search";
    if (path === "/factions.php" && url2.searchParams.get("step") === "profile") return "faction-profile";
    if (path === "/index.php" && url2.searchParams.get("page") === "people") return "abroad";
    return null;
  }
  var PAGE_LISTS = {
    search: { list: ".user-info-list-wrap", bar: ".userlist-wrapper" },
    "faction-profile": { list: ".faction-info-wrap .members-list .table-body", bar: ".faction-info-wrap .members-list" },
    halloffame: { list: null, bar: null },
    abroad: { list: null, bar: null }
  };
  function playerIdFromHref(href) {
    if (!href) return null;
    const match = /profiles\.php\?(?:[^#]*&)?XID=(\d+)/i.exec(href);
    return match ? Number(match[1]) : null;
  }
  function unscoredIds(ids, results) {
    return [...new Set(ids)].filter((id) => {
      const result = results.get(id);
      return !result || result.state === "failed";
    });
  }
  function applyProgress(results, answer, cursor = 0) {
    let next = cursor;
    for (const result of answer.results || []) {
      results.set(result.player_id, result);
      if (result.seq > next) next = result.seq;
    }
    return next;
  }
  function isFinished2(status) {
    return status === "completed" || status === "failed" || status === "cancelled";
  }
  function lookupLeftBehind(pendingIds, pageIds) {
    if (!pendingIds.size) return false;
    const onPage2 = new Set(pageIds);
    return ![...pendingIds].some((id) => onPage2.has(id));
  }
  var SCORE_CACHE_KEY = "nfh_rs_scores";
  var SCORE_CACHE_TTL_MS = 12 * 60 * 60 * 1e3;
  var SCORE_CACHE_MAX = 1500;
  function cacheResults(cache, results, now) {
    for (const result of results) {
      if (result?.state === "scored" && result.player_id) cache[result.player_id] = { t: now, r: result };
    }
    return pruneScoreCache(cache, now);
  }
  function cachedResult(cache, id, now) {
    const entry = cache?.[id];
    return entry && now - entry.t < SCORE_CACHE_TTL_MS ? entry.r : null;
  }
  function pruneScoreCache(cache, now, max = SCORE_CACHE_MAX) {
    const fresh2 = Object.entries(cache || {}).filter(([, entry]) => entry && now - entry.t < SCORE_CACHE_TTL_MS);
    fresh2.sort((a, b) => b[1].t - a[1].t);
    return Object.fromEntries(fresh2.slice(0, max));
  }
  var TINTED_PAGES = /* @__PURE__ */ new Set(["halloffame", "search"]);
  function attemptTint(days) {
    if (days === null || days === void 0 || Number.isNaN(Number(days))) return null;
    const n = Number(days);
    if (n < 0 || n > 180) return null;
    if (n <= 7) return "week";
    if (n <= 30) return "month";
    if (n <= 90) return "quarter";
    return "half";
  }
  function attemptTag(attempt) {
    const count = attempt.count > 1 ? `, ${attempt.count} attempts in 6 months` : "";
    const by = attempt.faction ? ` by ${attempt.faction}` : "";
    return {
      text: `Tried ${agoText(attempt.days)}`,
      title: `Someone tried to recruit them ${agoText(attempt.days)}${by}${count}. Check their profile's notes before trying again.`
    };
  }
  function progressText(lookup, results) {
    if (!lookup) return "";
    const failed2 = [...results.values()].filter((result) => result.state === "failed").length;
    if (!isFinished2(lookup.status)) return `Scoring ${lookup.done} of ${lookup.total}\u2026`;
    if (lookup.status === "failed") return `Stopped after ${lookup.done} of ${lookup.total}.`;
    if (lookup.status === "cancelled") return `Stopped after ${lookup.done} of ${lookup.total}.`;
    return failed2 ? `Scored ${lookup.total - failed2} of ${lookup.total} (${failed2} couldn't be read).` : `Scored ${lookup.total} ${lookup.total === 1 ? "player" : "players"}.`;
  }

  // src/features/recruiting-activity.js
  var ACTIVITY_CACHE_KEY = "nfh_rs_activity";
  var inflight = /* @__PURE__ */ new Map();
  var failed = /* @__PURE__ */ new Map();
  function readCache4() {
    try {
      return JSON.parse(localStorage.getItem(ACTIVITY_CACHE_KEY) || "{}") || {};
    } catch (error) {
      return {};
    }
  }
  function keptActivity(playerId) {
    return cachedResult(readCache4(), Number(playerId), Date.now());
  }
  function keep(playerId, activity) {
    try {
      const now = Date.now();
      const cache = readCache4();
      cache[Number(playerId)] = { t: now, r: activity };
      localStorage.setItem(ACTIVITY_CACHE_KEY, JSON.stringify(pruneScoreCache(cache, now)));
    } catch (error) {
      LogInfo("[recruiting-activity] couldn't keep it", error);
    }
  }
  function errorText(error) {
    if (error instanceof ApiError) {
      if (error.status === 403) return "You don't have permission to see this.";
      if (error.body?.error) return error.body.error;
    }
    return "Couldn't load the last 30 days.";
  }
  function loadRecentActivity(playerId) {
    const id = Number(playerId);
    const kept = keptActivity(id);
    if (kept) return Promise.resolve(kept);
    if (inflight.has(id)) return inflight.get(id);
    failed.delete(id);
    const request3 = api(`/candidate-score/${id}/activity`).then((answer) => {
      keep(id, answer.data);
      return answer.data;
    }).catch((error) => {
      LogInfo("[recruiting-activity] load", error);
      failed.set(id, errorText(error));
      return null;
    }).finally(() => {
      inflight.delete(id);
      refresh2(id);
    });
    inflight.set(id, request3);
    refresh2(id);
    return request3;
  }
  var row = (label, value) => `<div class="nfh-row"><span class="nfh-row__label">${label}</span><span class="nfh-row__value">${value}</span></div>`;
  function activityHtml(activity) {
    const minutes = Math.max(0, Math.round(Number(activity.time_played_minutes_daily) || 0));
    const hours = minutes >= 60 ? ` <span class="nfh-muted">(${Math.floor(minutes / 60)}h ${minutes % 60}m)</span>` : "";
    const daily = (Number(activity.xanax_daily) || 0).toFixed(2);
    const total = (Number(activity.xanax_total) || 0).toLocaleString("en-US");
    const days = Math.max(1, Math.min(30, Math.floor(Number(activity.days) || 30)));
    const since = activity.since ? ` title="Since ${escapeHtml(activity.since)}"` : "";
    return `<div class="nfh-rs-activity__head"${since}>Last ${days} days</div>` + row("Time played", `<b>${minutes}</b> min / day${hours}`) + row("Xanax", `<b>${daily}</b> / day \xB7 ${total} total`);
  }
  function stateHtml(id, offer) {
    const kept = keptActivity(id);
    if (kept) return activityHtml(kept);
    if (inflight.has(id)) return '<div class="nfh-muted">Loading the last 30 days\u2026</div>';
    const retry = '<button type="button" class="nfh-link-btn" data-rs-activity="load">Try again</button>';
    if (failed.has(id)) return `<div class="nfh-msg nfh-msg--danger"><span class="nfh-msg__text">${escapeHtml(failed.get(id))} ${retry}</span></div>`;
    return offer ? `<button type="button" class="nfh-link-btn" data-rs-activity="load">Show the last 30 days' activity</button>` : "";
  }
  function refresh2(id) {
    for (const element of document.querySelectorAll(`.nfh-rs-activity[data-player="${id}"]`)) {
      element.innerHTML = stateHtml(id, element.dataset.offer === "1");
    }
  }
  function showRecentActivity(container, playerId, { load: load9 = true } = {}) {
    const id = Number(playerId);
    if (!container || !id) return;
    let element = container.querySelector(":scope > .nfh-rs-activity");
    if (!element) {
      element = document.createElement("div");
      element.className = "nfh-rs-activity";
      element.dataset.player = String(id);
      element.addEventListener("click", (event) => {
        if (!event.target.closest('[data-rs-activity="load"]')) return;
        event.preventDefault();
        event.stopPropagation();
        loadRecentActivity(id);
      });
      container.appendChild(element);
    }
    element.dataset.offer = load9 ? "0" : "1";
    if (load9 && !keptActivity(id) && !inflight.has(id) && !failed.has(id)) loadRecentActivity(id);
    element.innerHTML = stateHtml(id, !load9);
  }

  // src/features/recruiting-scores/view.js
  function contentRoot() {
    return document.querySelector("#mainContainer .content-wrapper") || document.querySelector(".content-wrapper");
  }
  function shown3(element) {
    return element.getClientRects().length > 0;
  }
  function playerEntries(root5, { within = null } = {}) {
    const seen = /* @__PURE__ */ new Map();
    if (!root5) return [];
    for (const link of root5.querySelectorAll('a[href*="profiles.php?XID="]')) {
      if (link.closest(".nfh-rs-detail, .nfh-cw, .nfh-rs-slot") || !shown3(link)) continue;
      if (within && !link.closest(within)) continue;
      const id = playerIdFromHref(link.getAttribute("href"));
      if (!id) continue;
      const named = link.textContent.trim() !== "";
      const current2 = seen.get(id);
      if (!current2 || !current2.named && named) seen.set(id, { id, link, named });
    }
    return [...seen.values()].map(({ id, link }) => {
      const host2 = link.closest(".honorWrap, [class*='honorWrap']") || link;
      const row3 = link.closest("li, tr, [class*='rowWrapper___'], [class*='row___']") || host2.parentElement;
      return { id, link, host: host2, row: row3 };
    });
  }
  function badgeHtml2(data) {
    const parts2 = badgeParts(data);
    const tier = (value) => value.tier ? ` nfh-rs--${value.tier}` : "";
    const subs = [...parts2.subs].sort((a, b) => Number(!!b.highlight) - Number(!!a.highlight));
    return `<b class="nfh-rs-c${tier(parts2.composite)}">${escapeHtml(parts2.composite.text)}</b>` + subs.map((sub) => `<span class="nfh-rs-sub${sub.highlight ? " nfh-rs-sub--ks" : ""}${tier(sub)}">${escapeHtml(sub.short)}${escapeHtml(sub.text)}</span>`).join("");
  }
  function slotContent(state12) {
    if (state12.kind === "score") {
      return {
        html: `<button type="button" class="nfh-rs-badge" data-rs-action="toggle">${badgeHtml2(state12.data)}</button>`,
        title: badgeTitle(state12.data)
      };
    }
    if (state12.kind === "busy") return { html: `<span class="nfh-rs-note">${escapeHtml(state12.text || "\u2026")}</span>`, title: "Scoring\u2026" };
    if (state12.kind === "action") {
      return { html: `<button type="button" class="nfh-rs-action" data-rs-action="${escapeHtml(state12.action)}">${escapeHtml(state12.label)}</button>`, title: state12.title || "" };
    }
    return { html: `<span class="nfh-rs-note">${escapeHtml(state12.text)}</span>`, title: state12.title || "" };
  }
  function upsertSlot(entry, state12, onAction3, { compact = false } = {}) {
    let slot = entry.host.nextElementSibling;
    entry.row?.querySelectorAll(`.nfh-rs-slot[data-player="${entry.id}"]`).forEach((old) => old !== slot && old.remove());
    if (!slot || !slot.classList.contains("nfh-rs-slot") || Number(slot.dataset.player) !== entry.id) {
      slot = document.createElement("span");
      slot.className = `nfh-rs-slot${compact ? " nfh-rs-slot--compact" : ""}${entry.line ? " nfh-rs-slot--line" : ""}`;
      slot.dataset.player = String(entry.id);
      slot.addEventListener("click", (event) => {
        const button3 = event.target.closest("[data-rs-action]");
        if (!button3) return;
        event.preventDefault();
        event.stopPropagation();
        onAction3(Number(slot.dataset.player), button3.dataset.rsAction);
      });
      entry.host.insertAdjacentElement("afterend", slot);
    }
    if (!state12) {
      slot.remove();
      return null;
    }
    slot.classList.toggle("nfh-rs-slot--compact", compact);
    const { html, title } = slotContent(state12);
    if (slot.dataset.rendered !== html) {
      slot.innerHTML = html;
      slot.dataset.rendered = html;
    }
    if (slot.title !== title) slot.title = title;
    return slot;
  }
  function setDetail(entry, data, onClose) {
    const container = entry.row?.tagName === "TR" ? entry.host.closest("td") || entry.row : entry.row;
    if (!container) return;
    let panel3 = container.querySelector(`:scope > .nfh-rs-detail[data-player="${entry.id}"]`);
    if (!data) {
      panel3?.remove();
      return;
    }
    if (!panel3) {
      panel3 = document.createElement("div");
      panel3.className = "nfh-cw nfh-rs-detail";
      panel3.dataset.player = String(entry.id);
      panel3.addEventListener("click", (event) => {
        if (event.target.closest('[data-rs-action="close"]')) {
          event.preventDefault();
          event.stopPropagation();
          onClose(entry.id);
        }
      });
      container.appendChild(panel3);
    }
    if (panel3.dataset.rendered === JSON.stringify(data)) return;
    panel3.dataset.rendered = JSON.stringify(data);
    const body = document.createElement("div");
    body.className = "nfh-rs-detail-body";
    renderRecruitingScore(body, data);
    showRecentActivity(body, entry.id);
    const scored = data.scored_at ? ` \xB7 scored ${escapeHtml(data.scored_at.slice(0, 10))}` : "";
    panel3.innerHTML = `<button type="button" class="nfh-cw-btn nfh-rs-close" data-rs-action="close" aria-label="Close">\u2715</button>
    <div class="nfh-cw-muted nfh-rs-detail-note">\u25B2 raised the score \xB7 \u25BC lowered it${scored}</div>`;
    panel3.appendChild(body);
  }
  function clearAll3(root5 = document) {
    root5.querySelectorAll(".nfh-rs-slot, .nfh-rs-detail").forEach((element) => element.remove());
  }

  // src/features/recruiting-scores/applications.js
  var state8 = {
    allowed: null,
    // permission check result, once known
    scores: /* @__PURE__ */ new Map(),
    // player id -> the site's answer for them
    asked: /* @__PURE__ */ new Set(),
    busy: /* @__PURE__ */ new Set(),
    open: /* @__PURE__ */ new Set(),
    notes: /* @__PURE__ */ new Map(),
    // player id -> error text
    fit: /* @__PURE__ */ new Map(),
    // player id -> { key, mode }: where their slot last fitted
    loadError: null
  };
  var observer4 = null;
  var observed2 = null;
  var timer2 = null;
  var ROOT2 = "#faction-applications-root";
  var PERSON = '[class*="person___"]';
  function root3() {
    return document.querySelector(ROOT2);
  }
  function onPage() {
    return IsPage(PageType.FactionControlApplications) && location.search.includes("step=your");
  }
  async function fetchScores(ids) {
    ids.forEach((id) => state8.asked.add(id));
    try {
      const answer = await api("/candidate-score/applicants", { method: "POST", data: { player_ids: ids } });
      for (const applicant of answer.applicants || []) state8.scores.set(applicant.player_id, applicant);
      state8.loadError = null;
    } catch (error) {
      LogInfo("[recruiting-scores] applicants", error);
      ids.forEach((id) => state8.asked.delete(id));
      if (error instanceof ApiError && error.status === 403) state8.allowed = false;
      else state8.loadError = "Couldn't load recruiting scores from nuke.family.";
    }
    schedule2(0);
  }
  function slotState(id) {
    if (state8.busy.has(id)) return { kind: "busy", text: "Scoring\u2026" };
    if (state8.notes.has(id)) return { kind: "note", text: "Score unavailable", title: state8.notes.get(id) };
    const applicant = state8.scores.get(id);
    if (!applicant) {
      return state8.loadError ? { kind: "action", action: "retry", label: "Retry scores", title: state8.loadError } : state8.asked.has(id) ? { kind: "busy" } : null;
    }
    if (applicant.state === "scored") return { kind: "score", data: applicant };
    if (applicant.state === "unscored") {
      return { kind: "action", action: "score-application", label: "Score", title: "This application wasn't scored when it came in. Score it now (the check is logged)." };
    }
    return {
      kind: "action",
      action: "check",
      label: "Check score",
      title: "nuke.family hasn't picked up this application yet. Check the player's public profile score instead (the check is logged)."
    };
  }
  async function onAction(id, action) {
    if (action === "toggle") {
      state8.open.has(id) ? state8.open.delete(id) : state8.open.add(id);
      schedule2(0);
      return;
    }
    if (action === "retry") {
      state8.loadError = null;
      schedule2(0);
      return;
    }
    if (state8.busy.has(id)) return;
    state8.busy.add(id);
    state8.notes.delete(id);
    schedule2(0);
    try {
      const applicant = state8.scores.get(id);
      const data = action === "score-application" && applicant?.application_id ? await scoreApplication(applicant.application_id) : await getRecruitingScoreForPlayer(id);
      state8.scores.set(id, { ...applicant, ...data, player_id: id, state: "scored" });
      state8.open.add(id);
    } catch (error) {
      state8.notes.set(id, error.message || "Scoring failed.");
    } finally {
      state8.busy.delete(id);
      schedule2(0);
    }
  }
  async function scoreApplication(applicationId) {
    try {
      return await api(`/candidate-score/applications/${applicationId}`);
    } catch (error) {
      if (error instanceof ApiError && error.body?.error) throw new Error(error.body.error);
      throw new Error("Couldn't score this application.");
    }
  }
  function lineEntry(entry) {
    const tableRow = entry.link.closest('[class*="tableRow___"]');
    return tableRow ? { ...entry, host: tableRow, line: true } : null;
  }
  function fitsCell(entry, slot) {
    const cell = entry.link.closest(PERSON);
    if (!cell) return true;
    const right = cell.getBoundingClientRect().right - parseFloat(getComputedStyle(cell).paddingRight || "0");
    return slot.getBoundingClientRect().right <= right + 0.5;
  }
  function place2(entry, slotFor, narrow) {
    const line = lineEntry(entry);
    if (!slotFor) {
      upsertSlot(entry, null, onAction);
      if (line) upsertSlot(line, null, onAction);
      return;
    }
    const key = `${narrow}|${JSON.stringify(slotFor)}`;
    let mode = narrow ? "line" : state8.fit.get(entry.id)?.key === key ? state8.fit.get(entry.id).mode : null;
    if (!mode) {
      const img = entry.host.querySelector?.("img");
      const loading = img && !img.complete;
      for (const tried of ["full", "compact"]) {
        const slot = upsertSlot(entry, slotFor, onAction, { compact: tried === "compact" });
        if (fitsCell(entry, slot)) {
          mode = tried;
          break;
        }
      }
      mode || (mode = "line");
      if (loading) img.addEventListener("load", () => schedule2(0), { once: true });
      else state8.fit.set(entry.id, { key, mode });
    }
    upsertSlot(mode === "line" && line ? line : entry, slotFor, onAction, { compact: mode === "compact" });
  }
  function redraw2() {
    if (!onPage()) return;
    const element = root3();
    if (!element || state8.allowed !== true) return;
    observe2(element);
    const narrow = window.matchMedia("(max-width: 784px)").matches;
    const entries = playerEntries(element, { within: PERSON });
    const missing = entries.map((entry) => entry.id).filter((id) => !state8.scores.has(id) && !state8.asked.has(id));
    if (missing.length && !state8.loadError) fetchScores(missing.slice(0, 100));
    for (const entry of entries) {
      place2(entry, slotState(entry.id), narrow);
      const applicant = state8.scores.get(entry.id);
      setDetail(entry, state8.open.has(entry.id) && applicant?.state === "scored" ? applicant : null, (id) => {
        state8.open.delete(id);
        schedule2(0);
      });
    }
  }
  function schedule2(delay = 250) {
    clearTimeout(timer2);
    timer2 = setTimeout(redraw2, delay);
  }
  function observe2(element) {
    const target = element.parentElement || element;
    if (observed2 === target) return;
    observer4?.disconnect();
    observed2 = target;
    observer4 = new MutationObserver((records) => {
      const ours2 = records.every(
        (record) => [...record.addedNodes, ...record.removedNodes].every((node) => node.nodeType !== 1 || node.closest?.(".nfh-rs-slot, .nfh-rs-detail") || /(^|\s)nfh-rs/.test(node.className || ""))
      );
      if (!ours2) schedule2();
    });
    observer4.observe(target, { childList: true, subtree: true });
  }
  var applications_default = {
    name: "Recruiting scores: applications",
    pages: [PageType.FactionControlApplications, PageType.Faction],
    async init() {
      if (!onPage()) {
        observer4?.disconnect();
        observed2 = null;
        return;
      }
      if (state8.allowed === null) {
        const permissions = await getOwnPermissions();
        state8.allowed = permissions.includes(RECRUITING_PERMISSION);
      }
      if (!state8.allowed) {
        clearAll3();
        return;
      }
      let tries = 12;
      const attach = () => {
        redraw2();
        if (--tries > 0 && onPage()) setTimeout(attach, 500);
      };
      attach();
    }
  };

  // src/features/recruiting-scores/tints.js
  var KEEP_MS = 5 * 60 * 1e3;
  var TINT_CLASSES = ["nfh-rs-tried-row", "nfh-rs-tried-row--week", "nfh-rs-tried-row--month", "nfh-rs-tried-row--quarter", "nfh-rs-tried-row--half"];
  var known = /* @__PURE__ */ new Map();
  var asking = /* @__PURE__ */ new Set();
  async function ask2(ids) {
    ids.forEach((id) => asking.add(id));
    try {
      const answer = await api("/recruiting/attempts/recent", {
        method: "POST",
        data: { player_ids: ids }
      });
      const now = Date.now();
      for (const id of ids) known.set(id, { at: now, attempt: answer.attempts?.[id] || null });
      return true;
    } catch (error) {
      LogInfo("[recruiting-scores] recent attempts", error);
      const now = Date.now();
      for (const id of ids) if (!known.has(id)) known.set(id, { at: now, attempt: null });
      return false;
    } finally {
      ids.forEach((id) => asking.delete(id));
    }
  }
  function paint(entry) {
    const attempt = known.get(entry.id)?.attempt;
    const tint = attempt ? attemptTint(attempt.days) : null;
    const row3 = entry.row;
    if (row3) {
      const wanted = tint ? ["nfh-rs-tried-row", `nfh-rs-tried-row--${tint}`] : [];
      for (const name of TINT_CLASSES) row3.classList.toggle(name, wanted.includes(name));
    }
    const container = entry.host.parentElement;
    let tag = container?.querySelector(`:scope > .nfh-rs-tried[data-player="${entry.id}"]`);
    if (!tint) {
      tag?.remove();
      return;
    }
    const { text, title } = attemptTag(attempt);
    if (!tag) {
      tag = document.createElement("span");
      tag.className = "nfh-rs-tried";
      tag.dataset.player = String(entry.id);
      const slot = entry.host.nextElementSibling?.classList.contains("nfh-rs-slot") ? entry.host.nextElementSibling : entry.host;
      slot.insertAdjacentElement("afterend", tag);
    }
    const html = escapeHtml(text);
    if (tag.innerHTML !== html) tag.innerHTML = html;
    tag.title = title;
    tag.className = `nfh-rs-tried nfh-rs-tried--${tint}`;
  }
  function refreshTints(kind2, entries) {
    if (!TINTED_PAGES.has(kind2)) return;
    entries.forEach(paint);
    const now = Date.now();
    const missing = entries.map((entry) => entry.id).filter((id) => !asking.has(id) && !(known.has(id) && now - known.get(id).at < KEEP_MS));
    if (!missing.length) return;
    ask2(missing.slice(0, 100)).then(() => entries.forEach(paint));
  }

  // src/features/recruiting-scores/bulk.js
  var POLL_MS3 = 2e3;
  var MAX_PLAYERS = 100;
  var CACHE_KEY4 = SCORE_CACHE_KEY;
  var AUTO_WARNED_KEY = "nfhRsAutoWarned";
  var state9 = {
    allowed: null,
    results: /* @__PURE__ */ new Map(),
    // player id -> result (kept while the page is open, across its own list changes)
    pending: /* @__PURE__ */ new Set(),
    // asked for, not answered yet
    lookup: null,
    // { id, status, total, done }
    cursor: 0,
    starting: false,
    error: null,
    open: /* @__PURE__ */ new Set(),
    auto: false,
    // "Auto-score each page": this page's memory only
    autoKind: null,
    confirmingAuto: false
  };
  var pollTimer3 = null;
  var redrawTimer2 = null;
  var observer5 = null;
  var observed3 = null;
  var kind = () => bulkPageKind(location.href);
  function listRoot() {
    const selector = PAGE_LISTS[kind()]?.list;
    return selector ? document.querySelector(selector) : contentRoot();
  }
  var entriesOnPage = () => playerEntries(listRoot());
  function readCache5() {
    try {
      return JSON.parse(localStorage.getItem(CACHE_KEY4) || "{}") || {};
    } catch (error) {
      return {};
    }
  }
  function keepScores(results) {
    if (!results?.some((result) => result?.state === "scored")) return;
    try {
      localStorage.setItem(CACHE_KEY4, JSON.stringify(cacheResults(readCache5(), results, Date.now())));
    } catch (error) {
      LogInfo("[recruiting-scores] couldn't keep scores", error);
    }
  }
  function fillFromCache(ids) {
    const missing = ids.filter((id) => !state9.results.has(id) && !state9.pending.has(id));
    if (!missing.length) return;
    const cache = readCache5();
    const now = Date.now();
    for (const id of missing) {
      const result = cachedResult(cache, id, now);
      if (result) state9.results.set(id, result);
    }
  }
  function barHtml4(entries) {
    const ids = entries.map((entry) => entry.id);
    const todo = unscoredIds(ids, state9.results).filter((id) => !state9.pending.has(id));
    const running = state9.lookup && !isFinished2(state9.lookup.status);
    const scoredHere = ids.filter((id) => state9.results.get(id)?.state === "scored").length;
    const head = (status2) => `<div class="nfh-cw-bar"><span class="nfh-cw-toggle">Recruiting scores</span><span class="nfh-cw-status">${status2}</span></div>`;
    if (state9.confirmingAuto) {
      return `${head(`${ids.length} players on this page`)}<div class="nfh-rs-bar-body">
      <div class="nfh-msg nfh-msg--warning"><span class="nfh-msg__mark" aria-hidden="true">!</span><span class="nfh-msg__text nfh-rs-auto-warn"><b>Auto-score uses Torn API reads and nuke.family's work</b><span>It scores every page of this list as you open it, and turns itself off when you leave. Use it while you're actively recruiting.</span></span>
      <span class="nfh-rs-auto-end"><button type="button" class="nfh-link-btn" data-rs-bar="auto-no">Not now</button>
      <button type="button" class="nfh-cw-btn nfh-cw-btn--primary" data-rs-bar="auto-yes">Turn it on</button></span></div></div>`;
    }
    let label;
    if (!scoredHere && !state9.pending.size) label = `Score this page (${Math.min(todo.length, MAX_PLAYERS)})`;
    else label = `Score ${Math.min(todo.length, MAX_PLAYERS)} more`;
    const button3 = todo.length && !running && !state9.auto ? `<button type="button" class="nfh-cw-btn nfh-cw-btn--primary" data-rs-bar="score"${state9.starting ? " disabled" : ""}>${escapeHtml(label)}</button>` : "";
    const auto = `<label class="nfh-rs-auto" title="Score each page of this list as it opens. Turns itself off when you leave this page."><input type="checkbox" data-rs-bar="auto"${state9.auto ? " checked" : ""}> Auto-score each page</label>`;
    const status = state9.error ? `<span class="nfh-cw-error">${escapeHtml(state9.error)}</span>` : `<span class="nfh-cw-muted">${escapeHtml(state9.lookup ? progressText(state9.lookup, state9.results) : "Click a badge for its reasons.")}</span>`;
    return `${head(`${ids.length} players on this page`)}<div class="nfh-rs-bar-body"><div class="nfh-cw-footer">${button3}${auto}<span class="nfh-rs-bar-status">${status}</span></div></div>`;
  }
  function onBarClick2(event) {
    const control = event.target.closest("[data-rs-bar]");
    if (!control || control.dataset.rsBar === "auto") return;
    event.preventDefault();
    const action = control.dataset.rsBar;
    if (action === "score") start();
    if (action === "auto-yes") {
      try {
        setItem(AUTO_WARNED_KEY, "true");
      } catch (error) {
      }
      state9.confirmingAuto = false;
      setAuto(true);
    }
    if (action === "auto-no") {
      state9.confirmingAuto = false;
      schedule3(0);
    }
  }
  function onBarChange(event) {
    const box3 = event.target.closest('[data-rs-bar="auto"]');
    if (!box3) return;
    if (!box3.checked) {
      setAuto(false);
      return;
    }
    let warned = null;
    try {
      warned = getItem(AUTO_WARNED_KEY);
    } catch (error) {
    }
    if (warned === "true") {
      setAuto(true);
    } else {
      box3.checked = false;
      state9.confirmingAuto = true;
      schedule3(0);
    }
  }
  function setAuto(on) {
    state9.auto = on;
    state9.autoKind = on ? kind() : null;
    if (on) state9.error = null;
    schedule3(0);
  }
  function renderBar6(container, entries) {
    let bar2 = document.getElementById("nfh-rs-bar");
    if (!entries.length && !state9.lookup) {
      bar2?.remove();
      return;
    }
    if (!bar2) {
      bar2 = document.createElement("div");
      bar2.id = "nfh-rs-bar";
      bar2.className = "nfh-cw nfh-rs-bar";
      bar2.addEventListener("click", onBarClick2);
      bar2.addEventListener("change", onBarChange);
    }
    const before = PAGE_LISTS[kind()]?.bar ? document.querySelector(PAGE_LISTS[kind()].bar) : null;
    const title = container.querySelector(":scope > .content-title");
    if (before) {
      if (before.previousElementSibling !== bar2) before.insertAdjacentElement("beforebegin", bar2);
    } else if (title) {
      if (title.nextElementSibling !== bar2) title.insertAdjacentElement("afterend", bar2);
    } else if (container.firstElementChild !== bar2) {
      container.prepend(bar2);
    }
    const html = barHtml4(entries);
    if (bar2.dataset.rendered !== html) {
      bar2.innerHTML = html;
      bar2.dataset.rendered = html;
    }
  }
  async function start() {
    if (state9.starting || state9.lookup && !isFinished2(state9.lookup.status)) return;
    const ids = unscoredIds(
      entriesOnPage().map((entry) => entry.id),
      state9.results
    ).slice(0, MAX_PLAYERS);
    if (!ids.length) return;
    state9.starting = true;
    state9.error = null;
    schedule3(0);
    try {
      const answer = await api("/candidate-score/bulk", {
        method: "POST",
        data: { player_ids: ids, page: kind() }
      });
      ids.forEach((id) => {
        state9.results.delete(id);
        state9.pending.add(id);
      });
      track(answer, 0);
    } catch (error) {
      LogInfo("[recruiting-scores] bulk", error);
      state9.error = errorText2(error);
      if (state9.auto) {
        state9.auto = false;
        state9.error = `Auto-score turned off. ${state9.error}`;
      }
    } finally {
      state9.starting = false;
      schedule3(0);
    }
  }
  async function cancelLookup() {
    const lookup = state9.lookup;
    if (!lookup || isFinished2(lookup.status)) return;
    clearTimeout(pollTimer3);
    pollTimer3 = null;
    state9.lookup = { ...lookup, status: "cancelled" };
    state9.pending.clear();
    try {
      const answer = await api(`/candidate-score/bulk/${lookup.id}/cancel?after=${state9.cursor}`, { method: "POST" });
      if (state9.lookup?.id === lookup.id) {
        state9.lookup = {
          id: answer.id,
          status: answer.status,
          total: answer.total,
          done: answer.done
        };
        state9.cursor = applyProgress(state9.results, answer, state9.cursor);
        keepScores(answer.results);
      }
    } catch (error) {
      LogInfo("[recruiting-scores] cancel", error);
    }
    schedule3(0);
  }
  function errorText2(error) {
    if (error instanceof ApiError) {
      if (error.status === 403) return "You don't have permission to use recruiting scores.";
      if (error.status === 429 || error.status === 422) return error.body?.error || error.body?.message || "nuke.family turned that down.";
      if (error.body?.error) return error.body.error;
    }
    return "Couldn't reach nuke.family. Try again in a moment.";
  }
  function track(answer, cursor) {
    state9.lookup = {
      id: answer.id,
      status: answer.status,
      total: answer.total,
      done: answer.done
    };
    state9.cursor = applyProgress(state9.results, answer, cursor);
    keepScores(answer.results);
    for (const result of answer.results || []) state9.pending.delete(result.player_id);
    if (isFinished2(answer.status)) {
      state9.pending.clear();
      return;
    }
    clearTimeout(pollTimer3);
    pollTimer3 = setTimeout(poll3, POLL_MS3);
  }
  async function poll3() {
    pollTimer3 = null;
    const lookup = state9.lookup;
    if (!lookup || isFinished2(lookup.status) || !kind()) return;
    if (document.visibilityState !== "visible") return;
    try {
      const answer = await api(`/candidate-score/bulk/${lookup.id}?after=${state9.cursor}`);
      if (state9.lookup?.id !== lookup.id) return;
      track(answer, state9.cursor);
      state9.error = null;
    } catch (error) {
      LogInfo("[recruiting-scores] poll", error);
      if (error instanceof ApiError && error.status === 404) {
        state9.lookup = null;
        state9.pending.clear();
      } else {
        state9.error = "Lost touch with nuke.family; still trying.";
        pollTimer3 = setTimeout(poll3, POLL_MS3 * 3);
      }
    }
    schedule3(0);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && !pollTimer3 && state9.lookup && !isFinished2(state9.lookup.status) && kind()) poll3();
  });
  function slotState2(id) {
    const result = state9.results.get(id);
    if (result?.state === "scored") return { kind: "score", data: result };
    if (result?.state === "failed")
      return {
        kind: "note",
        text: "?",
        title: result.error || "Couldn't be scored."
      };
    if (state9.pending.has(id)) return { kind: "busy" };
    return null;
  }
  function onAction2(id, action) {
    if (action !== "toggle") return;
    state9.open.has(id) ? state9.open.delete(id) : state9.open.add(id);
    schedule3(0);
  }
  function redraw3() {
    const container = contentRoot();
    if (!kind() || !container || state9.allowed !== true) return;
    observe3(container);
    const entries = entriesOnPage();
    const ids = entries.map((entry) => entry.id);
    fillFromCache(ids);
    if (state9.lookup && !isFinished2(state9.lookup.status) && lookupLeftBehind(state9.pending, ids)) cancelLookup();
    if (state9.auto && state9.autoKind !== kind()) state9.auto = false;
    if (state9.auto && !state9.starting && !(state9.lookup && !isFinished2(state9.lookup.status))) {
      const todo = unscoredIds(ids, state9.results).filter((id) => !state9.pending.has(id) && !state9.results.has(id));
      if (todo.length) start();
    }
    renderBar6(container, entries);
    for (const entry of entries) {
      upsertSlot(entry, slotState2(entry.id), onAction2, { compact: true });
      const result = state9.results.get(entry.id);
      setDetail(entry, state9.open.has(entry.id) && result?.state === "scored" ? result : null, (id) => {
        state9.open.delete(id);
        schedule3(0);
      });
    }
    refreshTints(kind(), entries);
  }
  function schedule3(delay = 250) {
    clearTimeout(redrawTimer2);
    redrawTimer2 = setTimeout(redraw3, delay);
  }
  function observe3(container) {
    if (observed3 === container) return;
    observer5?.disconnect();
    observed3 = container;
    observer5 = new MutationObserver((records) => {
      const ours2 = records.every(
        (record) => [...record.addedNodes, ...record.removedNodes].every(
          (node) => node.nodeType !== 1 || node.closest?.(".nfh-rs-slot, .nfh-rs-detail, .nfh-rs-tried, #nfh-rs-bar") || /(^|\s)nfh-rs/.test(node.className || "") || node.id === "nfh-rs-bar"
        )
      );
      if (!ours2) schedule3();
    });
    observer5.observe(container, { childList: true, subtree: true });
  }
  var bulk_default = {
    name: "Recruiting scores: score this page",
    pages: [PageType.Search, PageType.Faction, PageType.Abroad],
    async init() {
      if (!kind()) {
        observer5?.disconnect();
        observed3 = null;
        state9.auto = false;
        if (state9.lookup && !isFinished2(state9.lookup.status)) cancelLookup();
        document.getElementById("nfh-rs-bar")?.remove();
        return;
      }
      if (state9.allowed === null) {
        const permissions = await getOwnPermissions();
        state9.allowed = permissions.includes(RECRUITING_PERMISSION);
        if (state9.allowed) {
          try {
            localStorage.setItem(CACHE_KEY4, JSON.stringify(pruneScoreCache(readCache5(), Date.now())));
          } catch (error) {
          }
        }
      }
      if (!state9.allowed) {
        clearAll3();
        return;
      }
      let tries = 12;
      const attach = () => {
        redraw3();
        if (--tries > 0 && kind()) setTimeout(attach, 500);
      };
      attach();
    }
  };

  // src/features/recruiting-box/index.js
  var FEATURE = "recruiting";
  var SCORES = "recruiting.scores";
  var SECTIONS = ["attempts", "notes"];
  var box = null;
  onSettingsChanged(() => updateRecruiting());
  onPermissionsRefreshed(() => updateRecruiting());
  function errorText3(error) {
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
      body.addEventListener("click", (event) => onClick7(event));
      return body;
    };
    return {
      playerId,
      data: null,
      loading: false,
      mode: null,
      editing: null,
      confirming: null,
      busy: false,
      error: null,
      errorAt: null,
      bodies: { attempts: element("attempts"), notes: element("notes") }
    };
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
    render9();
    if (!box.data && !box.loading) load6(box);
  }
  async function load6(current2) {
    current2.loading = true;
    try {
      const answer = await api(`/recruiting/players/${current2.playerId}`);
      current2.data = answer.data;
    } catch (error) {
      LogInfo("[recruiting-box] load", error);
      current2.error = errorText3(error);
      current2.errorAt = "load";
    } finally {
      current2.loading = false;
    }
    if (current2 === box) render9();
  }
  function render9() {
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
    ${allowed(SCORES) ? `<span class="nfh-num">${escapeHtml(parts2.score || "\u2013")}</span>` : ""}
    <span class="nfh-num">${remove}</span>
  </div>`;
  }
  function textForm(kind2, placeholder, saveLabel) {
    return `<div class="nfh-block__body nfh-rn-form">
    <label class="nfh-field"><span class="nfh-field__label">${escapeHtml(placeholder)}</span>
      <textarea class="nfh-input" rows="3" data-rn-field="${kind2}" maxlength="${box.data?.note_max || 2e3}"></textarea></label>
    <div class="nfh-rn-actions">
      <button type="button" class="torn-btn" data-rn="save-${kind2}"${box.busy ? " disabled" : ""}>${box.busy ? "Saving\u2026" : saveLabel}</button>
      <button type="button" class="nfh-link-btn" data-rn="cancel">Cancel</button>
    </div>
  </div>`;
  }
  function renderAttempts() {
    const body = box.bodies.attempts;
    const data = box.data;
    if (!data) {
      body.innerHTML = box.errorAt === "load" ? `<div class="nfh-block__body">${errorHtml(box.error)}</div>` : `<div class="nfh-block__body nfh-muted">Loading\u2026</div>`;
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
    setSection("attempts", {
      order: 50,
      block: { title: "Recruiting attempts", meta: count ? `${count} attempt${count === 1 ? "" : "s"}` : "none yet", body },
      compact
    });
  }
  function noteHtml(note) {
    if (box.editing === note.id) {
      return `<div class="nfh-rn-note nfh-rn-note--editing">
      <label class="nfh-field"><span class="nfh-sr-only">Edit note</span><textarea class="nfh-input" rows="3" data-rn-field="edit" maxlength="${box.data.note_max || 2e3}">${escapeHtml(note.body)}</textarea></label>
      <div class="nfh-rn-actions">
        <button type="button" class="torn-btn" data-rn="save-edit" data-id="${note.id}"${box.busy ? " disabled" : ""}>${box.busy ? "Saving\u2026" : "Save"}</button>
        <button type="button" class="nfh-link-btn" data-rn="cancel">Cancel</button>
      </div>
    </div>`;
    }
    const confirming = box.confirming && box.confirming.kind === "note" && box.confirming.id === note.id;
    const remove = confirming ? ` \xB7 <span class="nfh-rn-confirm">Delete for everyone? <button type="button" class="nfh-link-btn" data-rn="delete-note" data-id="${note.id}">Delete</button> <button type="button" class="nfh-link-btn" data-rn="cancel">Keep</button></span>` : note.can_delete ? ` \xB7 <button type="button" class="nfh-link-btn" data-rn="confirm-note" data-id="${note.id}">Delete</button>` : "";
    return `<div class="nfh-rn-note">
    <div class="nfh-rn-note-body">${escapeHtml(note.body)}</div>
    <div class="nfh-rn-meta">${escapeHtml(noteMeta(note, box.data.attempts))} \xB7 <button type="button" class="nfh-link-btn" data-rn="edit" data-id="${note.id}">Edit</button>${remove}</div>
  </div>`;
  }
  function renderNotes2() {
    const body = box.bodies.notes;
    const data = box.data;
    if (!data) {
      body.innerHTML = `<div class="nfh-block__body nfh-muted">${box.errorAt === "load" ? "" : "Loading\u2026"}</div>`;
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
    setSection("notes", {
      order: 60,
      block: { title: "Staff notes", meta: count ? `${count} note${count === 1 ? "" : "s"}` : "none yet", body },
      compact: count ? [{ html: `<b>${count}</b> staff note${count === 1 ? "" : "s"}` }] : [],
      compactLine: latest ? `<span class="nfh-muted">Latest note:</span> ${escapeHtml(latest.body)} <span class="nfh-muted">\xB7 ${escapeHtml(latest.author?.name || "Someone")}</span>` : null
    });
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
    render9();
    try {
      const answer = await api(path, { method: "POST", data });
      box.data = answer.data;
      box.mode = null;
      box.editing = null;
      box.confirming = null;
    } catch (error) {
      LogInfo("[recruiting-box]", error);
      box.error = errorText3(error);
      box.errorAt = where;
    } finally {
      box.busy = false;
      render9();
    }
  }
  function onClick7(event) {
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
        render9();
        break;
      case "edit":
        box.editing = id;
        box.mode = null;
        box.confirming = null;
        box.focus = true;
        reset();
        render9();
        break;
      case "confirm-attempt":
      case "confirm-note":
        box.confirming = { kind: control.dataset.rn === "confirm-note" ? "note" : "attempt", id };
        render9();
        break;
      case "cancel":
        box.mode = null;
        box.editing = null;
        box.confirming = null;
        reset();
        render9();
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
  var recruiting_box_default = {
    name: "recruiting-profile",
    pages: [PageType.Profile],
    init: updateRecruiting
  };

  // src/features/recruiting-scores/profile.js
  var box2 = null;
  onSettingsChanged(() => updateScore());
  onPermissionsRefreshed(() => updateScore());
  function errorHtml2(text) {
    return text ? `<div class="nfh-msg nfh-msg--danger nfh-rn-error"><span class="nfh-msg__text">${escapeHtml(text)}</span></div>` : "";
  }
  function newBox2(playerId) {
    const body = document.createElement("div");
    body.className = "nfh-rn nfh-rn--score";
    body.addEventListener("click", (event) => {
      if (!event.target.closest('[data-rn="score"]') || !box2 || box2.busy) return;
      event.preventDefault();
      checkScore();
    });
    return { playerId, score: keptScore(playerId), busy: false, error: null, body };
  }
  async function updateScore() {
    if (!IsPage(PageType.Profile)) return;
    const playerId = getPlayerId();
    if (!playerId) return;
    const permissions = await getOwnPermissions();
    if (!permissions.includes(RECRUITING_PERMISSION) || !SettingsManager.isSectionOn("recruiting")) {
      setSection("score", null);
      return;
    }
    if (playerId !== getPlayerId()) return;
    if (!box2 || box2.playerId !== playerId) box2 = newBox2(playerId);
    render10();
  }
  function render10() {
    const body = box2.body;
    let meta = "staff only";
    const compact = [];
    if (box2.score) {
      renderRecruitingScore(body, box2.score);
      showRecentActivity(body, box2.playerId, { load: false });
      body.classList.add("nfh-block__body");
      meta = box2.score.feature_set === "public" ? "public model" : "full model";
      const tone = scoreTone(box2.score.composite);
      compact.push({ html: `Score <b${tone ? ` class="nfh-${tone}"` : ""}>${escapeHtml(box2.score.composite)}</b>` });
    } else {
      body.classList.remove("nfh-block__body");
      body.innerHTML = `${errorHtml2(box2.error)}<div class="nfh-block__actions">
      <button type="button" class="torn-btn" data-rn="score"${box2.busy ? " disabled" : ""}>${box2.busy ? "Checking\u2026" : "Check score"}</button>
    </div>`;
    }
    setSection("score", { order: 40, block: { title: "Recruiting score", meta, body }, compact });
  }
  function readScoreCache() {
    try {
      return JSON.parse(localStorage.getItem(SCORE_CACHE_KEY) || "{}") || {};
    } catch (error) {
      return {};
    }
  }
  function keptScore(playerId) {
    return cachedResult(readScoreCache(), playerId, Date.now());
  }
  function keepScore(playerId, score) {
    try {
      const result = { ...score, state: "scored", player_id: Number(playerId) };
      localStorage.setItem(SCORE_CACHE_KEY, JSON.stringify(cacheResults(readScoreCache(), [result], Date.now())));
    } catch (error) {
      LogInfo("[recruiting-score] couldn't keep the score", error);
    }
  }
  async function checkScore() {
    box2.busy = true;
    box2.error = null;
    render10();
    const current2 = box2;
    try {
      current2.score = await getRecruitingScoreForPlayer(current2.playerId);
      keepScore(current2.playerId, current2.score);
      loadRecentActivity(current2.playerId);
      LogInfo(`Recruiting score for player ${current2.playerId}: ${current2.score.composite}`);
    } catch (error) {
      current2.error = error.message;
    } finally {
      current2.busy = false;
      if (current2 === box2) render10();
    }
  }
  var profile_default = {
    name: "recruiting-score",
    pages: [PageType.Profile],
    init: updateScore
  };

  // src/features/retals/capture.js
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

  // src/features/retals/logic.js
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
    return {
      id: String(attack2.publicID),
      attacker_id: attackerId,
      attacker_name: textOrNull(attacker.playername),
      attacker_faction_id: idOrNull(attacker.factionID),
      attacker_faction_tag: textOrNull(attacker.factiontag),
      defender_id: Number(attack2.defenderID),
      defender_name: textOrNull(defender.playername),
      defender_faction_id: idOrNull(defender.factionID),
      finished_at: Math.floor(Number(attack2.finishTimestamp) / 1e3),
      respect: Number(attack2.respect) || 0,
      result: textOrNull(attack2.result),
      stealth: Number(attack2.stealthAttack) !== 0 || attackerId === null,
      // Torn gives a level for each bonus icon (seen: retal 3, fairFight 2), 0 for none.
      retal: Number(attack2.retal) > 0
    };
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
    return (retals || []).filter(
      (retal) => retal.done_at ? retal.done_at + DONE_LINGER_SECONDS > nowSeconds : retal.expires_at > nowSeconds
    );
  }
  function noticeKey(retal) {
    return `${retal.enemy_id}:${retal.first_hit_at}`;
  }
  function retalsToAnnounce(retals, announced, nowSeconds, minSeconds) {
    return visibleRetals(retals, nowSeconds).filter((retal) => {
      const state12 = retalState(retal, nowSeconds);
      return (state12 === "free" || state12 === "mine") && retal.expires_at - nowSeconds >= minSeconds && !announced.has(noticeKey(retal));
    });
  }

  // src/features/retals/data.js
  var SENT_KEY = "nfhRetalsSent";
  var SENT_KEEP_SECONDS = WINDOW_SECONDS * 2;
  var sent = null;
  function load7() {
    if (sent) return sent;
    sent = /* @__PURE__ */ new Map();
    try {
      const stored = JSON.parse(localStorage.getItem(SENT_KEY) || "{}");
      for (const [id, at] of Object.entries(stored)) sent.set(id, Number(at));
    } catch (e2) {
    }
    return sent;
  }
  function save() {
    const oldest = Math.floor(Date.now() / 1e3) - SENT_KEEP_SECONDS;
    for (const [id, at] of sent) if (at < oldest) sent.delete(id);
    try {
      localStorage.setItem(SENT_KEY, JSON.stringify(Object.fromEntries(sent)));
    } catch (e2) {
    }
  }
  function sentIds() {
    return new Set(load7().keys());
  }
  function markSent2(attacks) {
    const list = load7();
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

  // src/features/retals/prefs.js
  var STORAGE_KEY3 = "nfhRetals";
  var DEFAULTS4 = {
    show: true,
    // the list, and reporting what this browser sees
    notify: true,
    // a toast for each new retal
    sound: false,
    // one chime with the toast
    volume: 0.5,
    desktop: false,
    // a desktop notification as well (where the browser allows it)
    minSeconds: 30,
    // a retal with less time left than this is not announced
    position: "bottom-left"
    // where the notice sits on the screen (bottom right covers Torn's chat)
  };
  var POSITIONS = {
    "bottom-left": "Bottom left",
    "bottom-center": "Bottom middle",
    "bottom-right": "Bottom right",
    "middle-left": "Middle left",
    "middle-right": "Middle right",
    "top-left": "Top left",
    "top-center": "Top middle",
    "top-right": "Top right"
  };
  var MAX_MIN_SECONDS = 240;
  function clamp2(value, min, max, fallback) {
    const number2 = Number(value);
    if (!Number.isFinite(number2)) return fallback;
    return Math.min(max, Math.max(min, number2));
  }
  function sanitize3(raw) {
    const source = raw && typeof raw === "object" ? raw : {};
    return {
      show: source.show !== false,
      notify: source.notify !== false,
      sound: source.sound === true,
      volume: clamp2(source.volume, 0.05, 1, DEFAULTS4.volume),
      desktop: source.desktop === true,
      minSeconds: Math.round(clamp2(source.minSeconds, 0, MAX_MIN_SECONDS, DEFAULTS4.minSeconds)),
      position: Object.hasOwn(POSITIONS, source.position) ? source.position : DEFAULTS4.position
    };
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

  // src/features/retals/notify.js
  var TOAST_ID = "nfh-retal-toast";
  var TOAST_MS = 12 * 1e3;
  var ANNOUNCED_KEY = "nfhRetalsAnnounced";
  var KEEP_SECONDS = 15 * 60;
  var toastTimer = null;
  var audioContext2 = null;
  function toastBar(title) {
    return `<div class="nfh-cw-bar"><span class="nfh-cw-toggle">${escapeHtml(title)}</span><span class="nfh-cw-status"></span><button type="button" class="nfh-cw-btn" data-toast="close" aria-label="Dismiss">\u2715</button></div>`;
  }
  function loadAnnounced() {
    try {
      return JSON.parse(localStorage.getItem(ANNOUNCED_KEY) || "{}") || {};
    } catch (e2) {
      return {};
    }
  }
  function saveAnnounced(list, nowSeconds) {
    for (const [key, at] of Object.entries(list)) if (at < nowSeconds - KEEP_SECONDS) delete list[key];
    try {
      localStorage.setItem(ANNOUNCED_KEY, JSON.stringify(list));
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
      const start4 = audioContext2.currentTime;
      [660, 880].forEach((hz, index) => {
        const oscillator = audioContext2.createOscillator();
        const gain = audioContext2.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = hz;
        const at = start4 + index * 0.16;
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
    return `${victim} \xB7 ${formatLeft(retal.expires_at - nowSeconds)} left`;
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

  // src/features/retals/stats.js
  var BSP_TAG = ".iconStats, .iconStatsAttack";
  var FFS_GAUGE = "ffscouter-gauge";
  var FFS_MARKER = ".ffscouter-marker-wrapper";
  var copied = /* @__PURE__ */ new Map();
  function tornNameBox(enemyId) {
    const links = document.querySelectorAll(`.chain-attacks-list a[href*="XID=${enemyId}"]`);
    for (const link of links) {
      if (new URL(link.href, location.href).searchParams.get("XID") !== String(enemyId)) continue;
      const box3 = link.closest('[class*="userInfoBox"]');
      if (box3 && !box3.closest("#nfh-retals")) return box3;
    }
    return null;
  }
  function captureTags(retals) {
    for (const retal of retals) {
      const id = retal.enemy_id;
      const box3 = tornNameBox(id);
      if (!box3) continue;
      const had = copied.get(id) || { bsp: null, ffs: null };
      const bsp = box3.querySelector(BSP_TAG);
      const ffs = box3.classList.contains(FFS_GAUGE) ? {
        percent: box3.style.getPropertyValue("--band-percent"),
        side: box3.dataset.ffscouterBandSide || "",
        mode: box3.dataset.ffscouterAttachMode || "",
        marker: box3.querySelector(FFS_MARKER)
      } : null;
      copied.set(id, {
        bsp: bsp ? bsp.cloneNode(true) : had.bsp,
        ffs: ffs ? { ...ffs, marker: ffs.marker ? ffs.marker.cloneNode(true) : null } : had.ffs
      });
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
  function applyTags(root5) {
    for (const wrapper of root5.querySelectorAll("[data-nfh-tag]")) {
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
    const keep2 = new Set(retals.map((retal) => retal.enemy_id));
    for (const id of copied.keys()) if (!keep2.has(id)) copied.delete(id);
  }

  // src/features/retals/view.js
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
  function buttons(retal, state12, ui) {
    const busy2 = ui.busy === retal.enemy_id ? " disabled" : "";
    const id = escapeHtml(retal.enemy_id);
    const claim = state12 === "mine" ? `<button type="button" class="nfh-cw-btn" data-action="unclaim" data-enemy="${id}"${busy2}>Unclaim</button>` : state12 === "free" ? `<button type="button" class="nfh-cw-btn" data-action="claim" data-enemy="${id}"${busy2}>Claim</button>` : "";
    const attack2 = `<a class="nfh-cw-btn nfh-cw-btn--primary nfh-rt-attack" href="${attackUrl(retal.enemy_id)}" data-action="attack" data-enemy="${id}">Attack</a>`;
    return `<span class="nfh-rt-actions">${claim}${attack2}</span>`;
  }
  function row2(retal, now, ui) {
    const state12 = retalState(retal, now);
    const id = escapeHtml(retal.enemy_id);
    if (state12 === "done") {
      const by = retal.done_by && retal.done_by.name ? ` by ${escapeHtml(retal.done_by.name)}` : "";
      return `<li class="nfh-rt-row is-done" data-enemy="${id}"><span class="nfh-rt-main">${enemyName(retal)} <span class="nfh-rt-muted">retal done${by}</span></span></li>`;
    }
    const left = retal.expires_at - now;
    const hold = state12 === "mine" ? `<span class="nfh-rt-held is-mine">Claimed by you</span>` : state12 === "taken" ? `<span class="nfh-rt-held">Claimed by ${escapeHtml(retal.claimed_by.name || "someone")}</span>` : "";
    const warning = ui.warn && ui.warn.enemyId === retal.enemy_id ? `<div class="nfh-rt-warn" role="alert">${escapeHtml(ui.warn.name || "Someone")} has claimed this retal.
          <a class="nfh-cw-btn" href="${attackUrl(retal.enemy_id)}" data-action="attack-anyway" data-enemy="${id}">Attack anyway</a>
          <button type="button" class="nfh-cw-btn" data-action="dismiss" data-enemy="${id}">Cancel</button></div>` : "";
    return `<li class="nfh-rt-row is-${state12}${left <= 60 ? " is-ending" : ""}" data-enemy="${id}">
    <span class="nfh-rt-main">${enemyName(retal)} ${victims(retal)}</span>
    <span class="nfh-rt-left" title="Time left to retaliate">${formatLeft(left)}</span>
    ${hold}
    ${buttons(retal, state12, ui)}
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
    const shown4 = visibleRetals(retals, now);
    const error = ui.error ? `<div class="nfh-rt-error">${escapeHtml(ui.error)}</div>` : "";
    if (!shown4.length) return error;
    return `<ul class="nfh-rt-list">${shown4.map((retal) => row2(retal, now, ui)).join("")}</ul>${error}`;
  }
  var MIN_CHOICES = [0, 15, 30, 60, 90, 120, MAX_MIN_SECONDS];
  function check2(pref, on, label, title = "", disabled = false) {
    return `<label${title ? ` title="${escapeHtml(title)}"` : ""}><input type="checkbox" data-pref="${pref}"${on ? " checked" : ""}${disabled ? " disabled" : ""}> <span>${label}</span></label>`;
  }
  function renderSettings2(prefs4, desktop) {
    const off = !prefs4.show;
    const quiet = off || !prefs4.notify;
    const minutes = MIN_CHOICES.map(
      (seconds) => `<option value="${seconds}"${seconds === prefs4.minSeconds ? " selected" : ""}>${seconds ? formatLeft(seconds) : "any"}</option>`
    ).join("");
    const desktopRow = desktop === "unsupported" ? "" : `<div class="nfh-cw-settings-row">${check2("desktop", prefs4.desktop && desktop === "granted", "Desktop notification", "Also show a notification outside the page", quiet || desktop === "denied")}${desktop === "denied" ? ` <span class="nfh-rt-muted">Blocked by the browser for torn.com</span>` : ""}</div>`;
    return `<div class="nfh-cw-settings nfh-rt-settings">
    <div class="nfh-cw-settings-row">${check2("show", prefs4.show, "Show retals", `List who can be hit back here, and pass on what your page sees to ${BRAND.site}`)}</div>
    <div class="nfh-cw-settings-row">${check2("notify", prefs4.notify, "Notify me of new retals", "A short notice on the page, once per retal", off)}
      <label>with at least <select data-pref="minSeconds"${quiet ? " disabled" : ""}>${minutes}</select> left</label></div>
    <div class="nfh-cw-settings-row">${check2("sound", prefs4.sound, "Sound", "One short chime with the notice", quiet)}
      <input type="range" min="0.05" max="1" step="0.05" value="${prefs4.volume}" data-pref="volume" aria-label="Volume"${quiet || !prefs4.sound ? " disabled" : ""}>
      <button type="button" class="nfh-cw-btn" data-action="test-sound"${quiet || !prefs4.sound ? " disabled" : ""}>Test</button></div>
    ${desktopRow}
    <div class="nfh-cw-settings-row"><label>Notice position <select data-pref="position"${quiet ? " disabled" : ""}>${Object.entries(POSITIONS).map(([key, label]) => `<option value="${key}"${key === prefs4.position ? " selected" : ""}>${label}</option>`).join("")}</select></label></div>
  </div>`;
  }

  // src/features/retals/index.js
  var ROOT_ID3 = "nfh-retals";
  var ANCHOR_SELECTOR4 = ".chain-attacks-list.recent-attacks";
  var POLL_OPEN_MS = 5 * 1e3;
  var POLL_CLOSED_MS = 10 * 1e3;
  var POLL_UNFOCUSED_MS = 15 * 1e3;
  var ERROR_MS = 6e3;
  var state10 = {
    retals: [],
    offset: 0,
    // server clock minus ours, in seconds
    lastAnswerAt: 0,
    polling: false,
    refused: false,
    // not in a Nuke faction, or a site without retals: stop asking
    ui: { busy: null, warn: null, error: null, settingsOpen: false },
    errorUntil: 0
  };
  var sourcesSeen = /* @__PURE__ */ new Set();
  var sending = false;
  var queued = false;
  var latestFeed = null;
  var root4 = null;
  var regions3 = null;
  var rendered2 = {};
  var ticker3 = null;
  var serverNow = () => Math.floor(Date.now() / 1e3) + state10.offset;
  function take(answer) {
    if (!answer || !Array.isArray(answer.retals)) return;
    state10.retals = answer.retals;
    if (answer.server_now) state10.offset = answer.server_now - Math.floor(Date.now() / 1e3);
    state10.lastAnswerAt = Date.now();
    forgetTags(state10.retals);
    if (getPrefs3().show && pageInUse()) announce(state10.retals, serverNow(), attack);
    render11();
  }
  function isRefusal(error) {
    return error instanceof ApiError && (error.status === 403 || error.status === 423 || error.status === 404 && !(error.body && error.body.retals));
  }
  function showError(text) {
    state10.ui.error = text;
    state10.errorUntil = Date.now() + ERROR_MS;
    render11();
  }
  function unmount() {
    if (root4) root4.remove();
    root4 = null;
    regions3 = null;
    rendered2 = {};
  }
  function stop3() {
    state10.refused = true;
    if (ticker3) clearInterval(ticker3);
    ticker3 = null;
    unmount();
  }
  function onFeed(feed, source, keys) {
    if (!isOwnFactionMainTab() || state10.refused) return;
    if (!sourcesSeen.has(source)) {
      sourcesSeen.add(source);
      LogInfo(`[retals] first chain feed from ${source}`, { answer_keys: keys, sample: feed.recentAttacks[0] });
    }
    const stealthed = feed.recentAttacks.find((attack2) => Number(attack2.stealthAttack) !== 0);
    if (stealthed && !sourcesSeen.has("stealth")) {
      sourcesSeen.add("stealth");
      LogInfo("[retals] a stealthed attack as Torn gives it", stealthed, feed.users[stealthed.attackerID] || null);
    }
    start2();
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
  function render11() {
    if (!root4) return;
    if (state10.ui.error && Date.now() > state10.errorUntil) state10.ui.error = null;
    const prefs4 = getPrefs3();
    const now = serverNow();
    setRegion2("head", renderHead(state10.retals, now, prefs4, state10.ui));
    setRegion2("settings", state10.ui.settingsOpen ? renderSettings2(prefs4, desktopPermission()) : "");
    if (setRegion2("list", prefs4.show ? renderList(state10.retals, now, state10.ui) : "")) applyTags(regions3.list);
  }
  function mount4() {
    const anchor = document.querySelector(ANCHOR_SELECTOR4);
    if (!anchor) {
      unmount();
      return false;
    }
    if (!root4 || !root4.isConnected || root4.previousElementSibling !== anchor) {
      unmount();
      root4 = document.createElement("div");
      root4.id = ROOT_ID3;
      root4.className = "nfh-cw nfh-rt";
      regions3 = {};
      for (const name of ["head", "settings", "list"]) {
        regions3[name] = document.createElement("div");
        regions3[name].dataset.region = name;
        root4.appendChild(regions3[name]);
      }
      root4.addEventListener("click", onClick8);
      root4.addEventListener("change", onChange6);
      root4.addEventListener("input", onChange6);
      anchor.insertAdjacentElement("afterend", root4);
    }
    render11();
    return true;
  }
  function start2() {
    if (state10.refused || !getApiToken() || !isOwnFactionMainTab()) return;
    mount4();
    if (!ticker3) ticker3 = setInterval(tick3, 1e3);
  }
  function tick3() {
    if (state10.refused || !isOwnFactionMainTab()) {
      clearInterval(ticker3);
      ticker3 = null;
      unmount();
      return;
    }
    const prefs4 = getPrefs3();
    if (viewed()) {
      const open = mount4();
      if (open) captureTags(state10.retals);
      const every = open ? POLL_OPEN_MS : POLL_CLOSED_MS;
      if (prefs4.show && !state10.polling && Date.now() - state10.lastAnswerAt >= every) poll4(open);
      return;
    }
    if (!document.hidden) {
      const open = mount4();
      if (open) captureTags(state10.retals);
    }
    const wantUnfocusedAlerts = BRAND.alertsUnfocused && prefs4.show && (prefs4.sound || prefs4.desktop);
    if (wantUnfocusedAlerts && !state10.polling && Date.now() - state10.lastAnswerAt >= POLL_UNFOCUSED_MS) poll4(false);
  }
  async function poll4(pageFeed = false) {
    state10.polling = true;
    try {
      take(await fetchRetals({ pageFeed }));
    } catch (error) {
      if (isRefusal(error)) stop3();
      state10.lastAnswerAt = Date.now();
    } finally {
      state10.polling = false;
    }
  }
  function find(enemyId) {
    return state10.retals.find((retal) => retal.enemy_id === enemyId);
  }
  async function changeClaim(enemyId, change) {
    state10.ui.busy = enemyId;
    render11();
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
      state10.ui.busy = null;
      render11();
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
      state10.ui.warn = { enemyId, name: retal.claimed_by.name };
      render11();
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
      state10.ui.warn = { enemyId, name: result.takenBy.name };
      render11();
      return;
    }
    if (result.failed) showError(`Could not claim it on ${BRAND.site}; attacking anyway.`);
    openAttack(enemyId, tab);
  }
  function onClick8(event) {
    const target = event.target.closest("[data-action]");
    if (!target || !root4.contains(target)) return;
    const enemyId = Number(target.dataset.enemy);
    const action = target.dataset.action;
    if (target.tagName === "A" && (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey)) return;
    event.preventDefault();
    if (action === "claim") {
      changeClaim(enemyId, claimRetal).then((result) => {
        if (result.takenBy) {
          state10.ui.warn = { enemyId, name: result.takenBy.name };
          render11();
        } else if (result.failed) showError(`Could not reach ${BRAND.site} to claim it.`);
      });
    } else if (action === "unclaim") {
      changeClaim(enemyId, unclaimRetal).then((result) => {
        if (result.failed) showError(`Could not reach ${BRAND.site} to unclaim it.`);
      });
    } else if (action === "attack") {
      attack(enemyId);
    } else if (action === "attack-anyway") {
      state10.ui.warn = null;
      render11();
      openAttack(enemyId);
    } else if (action === "dismiss") {
      state10.ui.warn = null;
      render11();
    } else if (action === "settings") {
      state10.ui.settingsOpen = !state10.ui.settingsOpen;
      render11();
    } else if (action === "test-sound") {
      chime(getPrefs3().volume);
    }
  }
  async function onChange6(event) {
    const input = event.target.closest("[data-pref]");
    if (!input || !root4 || !root4.contains(input)) return;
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
    if (pref === "show" && input.checked) state10.lastAnswerAt = 0;
    if (pref !== "volume") render11();
  }
  var retals_default = {
    name: "retals",
    pages: [PageType.Faction],
    init() {
      if (!isOwnFactionMainTab() || state10.refused) return;
      startCapture(onFeed);
      start2();
    }
  };

  // src/features/shitlist/form.js
  function showShitlistWarningDialogue(onConfirm) {
    const overlay = document.createElement("div");
    overlay.className = "nfh-overlay";
    overlay.innerHTML = `
    <section class="nfh-panel nfh-dialog" role="dialog" aria-modal="true" aria-labelledby="nfh-sl-warning-title">
      <div class="nfh-panel__title title-black top-round"><span id="nfh-sl-warning-title">Before you add to the shitlist</span></div>
      <div class="nfh-panel__body">
        <div class="nfh-block nfh-block__body nfh-dialog__text">
          <p><b>Give a clear, detailed reason.</b> Vague or incomplete reasons are rejected.</p>
          <ul class="nfh-dialog__list">
            <li>For "buy mugging" reports, include a log showing both the buy and the attack, or the report is rejected.</li>
            <li>Check what you wrote before you send it.</li>
          </ul>
        </div>
        <div class="nfh-dialog__actions">
          <button type="button" class="nfh-link-btn" data-sl="cancel">Cancel</button>
          <button type="button" class="torn-btn" data-sl="proceed">I understand, continue</button>
        </div>
      </div>
    </section>`;
    const close = () => {
      overlay.remove();
      document.removeEventListener("keydown", onKey);
    };
    const onKey = (event) => {
      if (event.key === "Escape") close();
    };
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay || event.target.closest('[data-sl="cancel"]')) close();
      if (event.target.closest('[data-sl="proceed"]')) {
        close();
        onConfirm();
      }
    });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(overlay);
    overlay.querySelector('[data-sl="proceed"]').focus();
  }
  function setShitListCategoryDescription(container, categoryId) {
    const category = categoriesStore.data[categoryId];
    const description = container.querySelector("#shitlist-category-description");
    if (description) description.textContent = category ? category.description || "" : "";
  }
  function buildHiddenShitListAddContainer() {
    const container = document.createElement("div");
    container.id = "shitlist-add-container";
    container.className = "nfh-shitlist-add-container nfh-block__body";
    container.hidden = true;
    container.innerHTML = `
    <form class="nfh-shitlist-add-form">
      <label class="nfh-field">
        <span class="nfh-field__label">Category</span>
        <select id="shitlist-category-select" class="nfh-input nfh-shitlist-add-select"></select>
      </label>
      <p id="shitlist-category-description" class="nfh-muted nfh-shitlist-add-description"></p>
      <label class="nfh-field">
        <span class="nfh-field__label">Reason</span>
        <textarea id="shitlist-category-reason" class="nfh-input nfh-shitlist-add-reason" rows="3" placeholder="What happened, with logs where you have them"></textarea>
      </label>
      <div id="shitlist-add-error" class="nfh-msg nfh-msg--danger nfh-shitlist-add-error" hidden><span class="nfh-msg__text"></span></div>
      <div class="nfh-shitlist-add-actions">
        <button type="button" id="shitlist-add-submit" class="torn-btn nfh-shitlist-add-submit">Submit to shitlist</button>
        <button type="button" class="nfh-link-btn" data-sl="cancel-form">Cancel</button>
      </div>
    </form>`;
    return container;
  }
  function activateShitListAddForm(container, onDone = () => {
  }) {
    const select = container.querySelector("#shitlist-category-select");
    select.innerHTML = "";
    const categories = categoriesStore.data;
    for (const key in categories) {
      const category = categories[key];
      if (category.isFactionBan || category.isFriendly) continue;
      const option = document.createElement("option");
      option.value = category.entryId;
      option.text = category.name;
      select.appendChild(option);
    }
    setShitListCategoryDescription(container, select.value);
    select.onchange = () => setShitListCategoryDescription(container, select.value);
    const submit = container.querySelector("#shitlist-add-submit");
    submit.onclick = () => submitShitlistEntry(container, submit, onDone);
    container.querySelector('[data-sl="cancel-form"]').onclick = () => {
      container.hidden = true;
      onDone(false);
    };
    container.hidden = false;
    container.querySelector("#shitlist-category-reason").focus();
  }
  function showError2(container, text) {
    const error = container.querySelector("#shitlist-add-error");
    error.hidden = !text;
    error.querySelector(".nfh-msg__text").textContent = text || "";
  }
  async function submitShitlistEntry(container, submit, onDone) {
    if (submit.disabled) return;
    submit.disabled = true;
    submit.textContent = "Submitting\u2026";
    const resetButton = () => {
      submit.disabled = false;
      submit.textContent = "Submit to shitlist";
    };
    const selectedCategoryId = container.querySelector("#shitlist-category-select").value;
    const reason = container.querySelector("#shitlist-category-reason").value;
    if (!selectedCategoryId || !reason || reason.trim() === "") {
      showError2(container, "Choose a category and say what happened.");
      resetButton();
      return;
    }
    showError2(container, "");
    try {
      await api("/shit-lists", {
        method: "POST",
        data: {
          playerName: getPlayerName(),
          playerId: getPlayerId(),
          reporterPlayerName: getUserscriptUsersPlayerName(),
          reporterPlayerId: getUserscriptUsersPlayerId(),
          shitListCategoryId: selectedCategoryId,
          reason
        }
      });
      LogInfo("Shitlist entry successfully submitted.");
      container.hidden = true;
      resetButton();
      onDone(true);
      shitlistStore.refresh();
    } catch (error) {
      const serverMessage = error && error.body && error.body.message || "";
      LogInfo("Failed to submit shitlist entry: " + serverMessage);
      showError2(
        container,
        `Your entry wasn't saved. Try again, or ask Fogest if it keeps happening.${serverMessage ? ` (${serverMessage})` : ""}`
      );
      resetButton();
    }
  }

  // src/features/shitlist/profile.js
  var FACTION_LINK2 = ".basic-information .info-table a[href^='/factions.php?step=profile&ID=']";
  var view2 = null;
  shitlistStore.subscribe(() => updateShitlist());
  categoriesStore.subscribe(() => updateShitlist());
  onSettingsChanged(() => updateShitlist());
  function viewFor(playerId) {
    if (view2 && view2.playerId === playerId) return view2;
    const body = document.createElement("div");
    body.className = "nfh-sl";
    body.innerHTML = `<div class="nfh-sl-list"></div><div class="nfh-sl-done nfh-block__body" hidden><div class="nfh-msg nfh-msg--success"><span class="nfh-msg__text">Sent. It shows here once it is approved.</span></div></div><div class="nfh-block__actions nfh-sl-actions"></div>`;
    body.insertBefore(buildHiddenShitListAddContainer(), body.querySelector(".nfh-sl-done"));
    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "torn-btn nfh-add-to-shitlist";
    addButton.textContent = "Add to shitlist";
    addButton.addEventListener("click", () => {
      showShitlistWarningDialogue(() => {
        view2.formOpen = true;
        view2.sent = false;
        updateShitlist();
        activateShitListAddForm(view2.body.querySelector("#shitlist-add-container"), (submitted) => {
          view2.formOpen = false;
          view2.sent = submitted;
          updateShitlist();
        });
      });
    });
    view2 = { playerId, body, addButton, formOpen: false, sent: false };
    return view2;
  }
  function updateShitlist() {
    if (!IsPage(PageType.Profile)) return;
    const playerId = getPlayerId();
    if (!playerId) return;
    const current2 = viewFor(playerId);
    const { shown: shown4, hidden } = entriesFor(playerId, getFactionId());
    current2.body.querySelector(".nfh-sl-list").innerHTML = shown4.map(entryHtml).join("");
    current2.body.querySelector(".nfh-sl-done").hidden = !current2.sent;
    const actions = current2.body.querySelector(".nfh-sl-actions");
    const hiddenNote = hidden ? `${hidden} hidden by your category settings` : "";
    const spec = { order: 10 };
    if (shown4.length) {
      const names = escapeHtml(categoryNames(shown4));
      spec.flagged = true;
      spec.message = { tone: "danger", html: `<b>On the Nuke shitlist</b><span>${names}</span>` };
      spec.compact = [{ tone: "danger", html: `<b>Shitlisted</b> \xB7 ${names}` }];
    }
    if (shown4.length || current2.formOpen || current2.sent) {
      current2.addButton.textContent = shown4.length ? "Add another reason" : "Add to shitlist";
      if (current2.formOpen || current2.sent) actions.replaceChildren();
      else actions.replaceChildren(current2.addButton);
      actions.hidden = actions.childElementCount === 0;
      const count = shown4.length === 1 ? "1 entry" : `${shown4.length} entries`;
      spec.block = {
        title: shown4.length ? "Shitlist" : "Add to the shitlist",
        meta: [shown4.length ? count : "", hiddenNote].filter(Boolean).join(" \xB7 "),
        body: current2.body
      };
    } else {
      current2.addButton.textContent = "Add to shitlist";
      spec.fact = {
        label: "Shitlist",
        html: hiddenNote ? `Not listed <span class="nfh-muted">(${escapeHtml(hiddenNote)})</span>` : "Not listed",
        action: current2.addButton
      };
    }
    setSection("shitlist", spec);
  }
  function init9() {
    LogInfo("Profile page detected");
    updateShitlist();
    waitForElm(FACTION_LINK2).then(() => updateShitlist());
  }
  var profile_default2 = {
    name: "shitlist-profile",
    pages: [PageType.Profile],
    init: init9
  };

  // src/features/stocks/logic.js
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
      const row3 = portfolio.stocks?.[stockId] ?? portfolio.stocks?.[String(stockId)];
      if (row3 && row3.action) out.push({ bucket: portfolio.bucket, ...row3 });
    }
    return out;
  }
  function rowTags(signals) {
    return signals.filter((signal) => ["BUY", "SELL", "HOLD"].includes(signal.action)).map((signal) => ({ bucket: signal.bucket, action: signal.action, loud: signal.action !== "HOLD" }));
  }
  function matchTransactions(rows2, lots) {
    const left = [...lots || []];
    return rows2.map((row3) => {
      const index = left.findIndex((lot) => Number(lot.shares) === row3.shares && Math.abs(Number(lot.price) - row3.price) < 0.015);
      return index === -1 ? null : left.splice(index, 1)[0];
    });
  }
  function lotLabel(lot, multiplePortfolios) {
    if (!lot) return null;
    const owner = multiplePortfolios || lot.bucket === "faction" ? `${BUCKET_LABELS[lot.bucket] || lot.bucket} \xB7 ` : "";
    if (!lot.trading) return { kind: "other", text: `${owner}${lot.category}` };
    if (lot.signal === "SELL") return { kind: "sell", text: `${owner}SELL` };
    if (lot.signal === "HOLD") return { kind: "hold", text: `${owner}Hold \u2192 $${Number(lot.sell_at).toFixed(2)}` };
    return { kind: "other", text: `${owner}${lot.category}` };
  }

  // src/features/stocks/index.js
  var ROOT3 = "#stockmarketroot";
  var BAR_ID5 = "nfh-stock-bar";
  var CACHE_KEY5 = "nfhStockSignals";
  var DENIED_KEY2 = "nfhStockSignalsDenied";
  var CACHE_MS2 = 2 * 60 * 1e3;
  var DENIED_MS2 = 12 * 60 * 60 * 1e3;
  var state11 = { data: null, loading: null };
  var observer6 = null;
  var observedRoot3 = null;
  var timer3 = null;
  function readJson4(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "null");
    } catch (error) {
      return null;
    }
  }
  function writeJson2(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
    }
  }
  async function load8() {
    if (state11.data) return state11.data;
    if (state11.loading) return state11.loading;
    const denied = readJson4(DENIED_KEY2);
    if (denied && Date.now() - denied < DENIED_MS2) return null;
    const cached = readJson4(CACHE_KEY5);
    if (cached && Date.now() - cached.at < CACHE_MS2) {
      state11.data = cached.data;
      return state11.data;
    }
    state11.loading = api("/stocks/signals").then((data) => {
      state11.data = data;
      writeJson2(CACHE_KEY5, { at: Date.now(), data });
      return data;
    }).catch((error) => {
      if (error instanceof ApiError && error.status === 403) writeJson2(DENIED_KEY2, Date.now());
      LogInfo("[stocks]", error);
      return null;
    }).finally(() => {
      state11.loading = null;
      schedule4(0);
    });
    return state11.loading;
  }
  var both = () => (state11.data?.portfolios || []).length > 1;
  var hasAnything = () => (state11.data?.portfolios || []).length > 0 || (state11.data?.lots || []).length > 0;
  function renderBar7(root5) {
    let bar2 = document.getElementById(BAR_ID5);
    if (!hasAnything()) {
      bar2?.remove();
      return;
    }
    const market = root5.querySelector('[class*="stockMarket___"]');
    if (!market) return;
    if (!bar2) {
      bar2 = document.createElement("div");
      bar2.id = BAR_ID5;
      bar2.className = "nfh-cw nfh-st-bar";
      market.parentElement.insertBefore(bar2, market);
    }
    const lines = (state11.data.portfolios || []).map(
      (portfolio) => `<div><strong>${escapeHtml(BUCKET_LABELS[portfolio.bucket] || portfolio.bucket)}:</strong> ${escapeHtml(portfolio.summary)}</div>`
    );
    if (!lines.length) lines.push(`<div class="nfh-cw-muted">Signals are off: your blocks are labelled, but nothing says buy or sell.</div>`);
    const html = `<div class="nfh-cw-bar"><span class="nfh-cw-toggle">Stock tracker</span><span class="nfh-cw-status"></span>
    <a class="nfh-cw-btn" href="${escapeHtml(state11.data.tracker_url)}" target="_blank" rel="noopener">Open the tracker \u2197</a></div>
    <div class="nfh-st-body"><div class="nfh-st-lines">${lines.join("")}</div></div>`;
    if (bar2.innerHTML !== html) bar2.innerHTML = html;
  }
  function tagRows(root5) {
    for (const row3 of root5.querySelectorAll('ul[id][class*="stock___"]')) {
      const stockId = Number(row3.id);
      const tags = rowTags(signalsFor(state11.data, stockId));
      const host2 = row3.querySelector('[class*="nameContainer___"]') || row3.querySelector('[class*="stockName___"]');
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
  function decoratePanel(root5) {
    const panel3 = root5.querySelector("#panel-ownedTab");
    if (!panel3) return;
    const stockRow = panel3.previousElementSibling?.matches('ul[id][class*="stock___"]') ? panel3.previousElementSibling : panel3.closest("[id]")?.previousElementSibling;
    const stockId = Number(stockRow?.id || panel3.parentElement?.querySelector('ul[id][class*="stock___"]')?.id);
    if (!stockId) return;
    const signals = signalsFor(state11.data, stockId);
    const lots = (state11.data.lots || []).filter((lot) => lot.stock_id === stockId);
    const lines = [];
    for (const signal of signals) {
      const who2 = both() || signal.bucket === "faction" ? `${BUCKET_LABELS[signal.bucket]}: ` : "";
      if (signal.action === "BUY") lines.push(`<div class="nfh-st-buy">${escapeHtml(who2)}<strong>Buy ~${escapeHtml(shares(signal.buy_shares))} shares</strong> (${escapeHtml(money(signal.buy_amount))}).</div>`);
      else if (signal.action === "SELL") lines.push(`<div class="nfh-st-sell">${escapeHtml(who2)}<strong>Sell the blocks marked SELL</strong>${signal.note ? ` <span class="nfh-cw-muted">${escapeHtml(signal.note)}</span>` : ""}</div>`);
      else if (signal.action === "HOLD") lines.push(`<div>${escapeHtml(who2)}Hold${signal.note ? ` <span class="nfh-cw-muted">${escapeHtml(signal.note)}</span>` : ""}</div>`);
      else if (signal.note) lines.push(`<div class="nfh-cw-muted">${escapeHtml(who2)}${escapeHtml(signal.note)}</div>`);
    }
    const anchor = panel3.querySelector('[class*="transactionsContainer___"]') || panel3.querySelector('[class*="manageTab___"]');
    let box3 = panel3.querySelector(".nfh-st-advice");
    if (lines.length && anchor) {
      if (!box3) {
        box3 = document.createElement("div");
        box3.className = "nfh-cw nfh-st-advice";
        anchor.parentElement.insertBefore(box3, anchor);
      }
      const html = lines.join("");
      if (box3.innerHTML !== html) box3.innerHTML = html;
    } else {
      box3?.remove();
    }
    const rows2 = [...panel3.querySelectorAll('ul[class*="transaction___"]')];
    const read3 = rows2.map((row3) => ({
      shares: parseNumber(row3.querySelector('[class*="shares___"]')?.textContent),
      price: parseNumber(row3.querySelector('[class*="bought___"]')?.textContent)
    }));
    const matched = matchTransactions(read3, lots);
    rows2.forEach((row3, index) => {
      const label = lotLabel(matched[index], both());
      const next = row3.nextElementSibling;
      let line = next?.classList.contains("nfh-st-lotline") ? next : null;
      row3.classList.toggle("nfh-st-row--sell", label?.kind === "sell");
      if (!label) {
        line?.remove();
        return;
      }
      if (!line) {
        line = document.createElement("div");
        line.className = "nfh-st-lotline";
        line.innerHTML = '<span class="nfh-st-lot"></span>';
        row3.after(line);
      }
      const tag = line.firstElementChild;
      const className = `nfh-st-lot nfh-st-lot--${label.kind}`;
      if (tag.className !== className) tag.className = className;
      if (tag.textContent !== label.text) tag.textContent = label.text;
    });
  }
  function redraw4() {
    const root5 = document.querySelector(ROOT3);
    if (!root5 || !state11.data) return;
    renderBar7(root5);
    tagRows(root5);
    decoratePanel(root5);
  }
  function schedule4(delay = 200) {
    clearTimeout(timer3);
    timer3 = setTimeout(redraw4, delay);
  }
  function watch4(root5) {
    if (observedRoot3 === root5) return;
    observer6?.disconnect();
    observedRoot3 = root5;
    observer6 = new MutationObserver((records) => {
      const ours2 = records.every(
        (record) => [...record.addedNodes, ...record.removedNodes].every((node) => node.nodeType !== 1 || /(^|\s)nfh-/.test(node.className || "") || node.id === BAR_ID5)
      );
      if (!ours2) schedule4();
    });
    observer6.observe(root5, { childList: true, subtree: true });
  }
  var stocks_default = {
    name: "Stock signals",
    pages: [PageType.Stocks],
    init() {
      if (!/[?&]sid=stocks\b/.test(location.search)) return;
      let tries = 20;
      const attach = () => {
        const root5 = document.querySelector(ROOT3);
        if (root5 && root5.querySelector('[class*="stockMarket___"]')) {
          watch4(root5);
          load8().then(() => schedule4(0));
          return;
        }
        if (--tries > 0) setTimeout(attach, 400);
      };
      attach();
    }
  };

  // src/features/token-capture.js
  function initTokenCapture() {
    waitForElm("#token").then((elm) => {
      let token = elm.innerText.trim();
      const observer7 = new MutationObserver(() => {
        const newToken = elm.innerText.trim();
        if (!newToken || newToken === token) return;
        token = newToken;
        setApiToken(newToken);
        const returnUrl = takeTokenReturnUrl();
        if (returnUrl) {
          alert(
            'Nuke Family API token saved! Taking you back to Torn.\n\nIf you need to change it later, use the "Change Nuke Family Key" button on the faction "controls" page.'
          );
          window.location.href = returnUrl;
        } else {
          alert("Nuke Family API token saved. You can now close this tab.");
        }
      });
      observer7.observe(elm, {
        childList: true,
        subtree: true,
        characterData: true
      });
    });
  }

  // src/editions/nuke/index.js
  var features = [
    profile_panel_default,
    profile_default2,
    contracts_default,
    reputation_default,
    profile_default,
    recruiting_box_default,
    oc_fines_default,
    hospital_default,
    faction_buttons_default,
    batch_pay_default,
    chain_watch_default,
    faction_bank_default,
    retals_default,
    ranked_war_default,
    organized_crimes_default,
    mail_templates_default,
    oc_items_default,
    kick_risk_default,
    applications_default,
    bulk_default,
    stocks_default
  ];
  var stores2 = [shitlistStore, categoriesStore, contractsStore, ocConfigStore, toursStore];

  // src/styles.css
  var styles_default = `/* Theme-aware CSS variables */
:root {
    --nfh-bg: #1a1a1a;
    --nfh-text: #ffffff;
    --nfh-section-bg: #2a2a2a;
    --nfh-container-bg: #222;
    --nfh-btn-bg: #333;
    --nfh-btn-hover: #444;
    --nfh-border: #444;
    --nfh-list-key: #b0b0b0;
    --nfh-hidden-count: #999;

    /* Shared UI tokens (STYLEGUIDE.md), dark theme */
    --nfh-gutter: #1c1c1c;
    --nfh-block-border: #0e0e0e;
    --nfh-row-bg: #333;
    --nfh-row-alt-bg: #2d2d2d;
    --nfh-label-bg: #2a2a2a;
    --nfh-sep: #222;
    --nfh-sub-bg: linear-gradient(180deg, #454545 0%, #393939 100%);
    --nfh-sub-fg: #e2e2e2;
    --nfh-fg: #ddd;
    --nfh-muted: #a8a8a8;
    --nfh-link: #8cc4e8;
    --nfh-input-bg: #262626;
    --nfh-input-border: #4a4a4a;
    --nfh-good: #93c947;
    --nfh-mid: #e3a92c;
    --nfh-low: #f07f6c;
    --nfh-track: #1b1b1b;
    --nfh-track-border: #0d0d0d;
    --nfh-stripes: repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.13) 0 4px, rgba(255, 255, 255, 0) 4px 8px);
    --nfh-fill-good: var(--nfh-stripes), linear-gradient(180deg, #a9d95e 0%, #679b1d 100%);
    --nfh-fill-mid: var(--nfh-stripes), linear-gradient(180deg, #f3c552 0%, #c48510 100%);
    --nfh-fill-low: var(--nfh-stripes), linear-gradient(180deg, #f08a76 0%, #b83a2c 100%);
    --nfh-msg-border: #151515;
    --nfh-danger-bg: #3b2523;
    --nfh-danger-mark: #b83a2c;
    --nfh-danger-fg: #f4c1b8;
    --nfh-info-bg: #1c3332;
    --nfh-info-mark: #1d8a85;
    --nfh-info-fg: #aee5e1;
    --nfh-success-bg: #263519;
    --nfh-success-mark: #5c8c14;
    --nfh-success-fg: #d3eaa9;
    --nfh-warning-bg: #3a2f14;
    --nfh-warning-mark: #b07d0a;
    --nfh-warning-fg: #f3d58a;
    --nfh-btn-bg-grad: linear-gradient(180deg, #111 0%, #555 25%, #333 60%, #333 78%, #111 100%);
    --nfh-btn-fg: #eee;
    --nfh-btn-border: #111;
    --nfh-btn-shadow: 0 0 5px #000;
    --nfh-tried-bg: #2e2338;
    --nfh-tried-mark: #8a5cc2;
    --nfh-tried-fg: #dcc8f4;
}

/* Light theme overrides */
body:not(.dark-mode) {
    --nfh-bg: #f5f5f5;
    --nfh-text: #333333;
    --nfh-section-bg: #ffffff;
    --nfh-container-bg: #eaeaea;
    --nfh-btn-bg: #dddddd;
    --nfh-btn-hover: #cccccc;
    --nfh-border: #cccccc;
    --nfh-list-key: #666666;
    --nfh-hidden-count: #666666;

    /* Shared UI tokens (STYLEGUIDE.md), light theme */
    --nfh-gutter: #dedede;
    --nfh-block-border: #c2c2c2;
    --nfh-row-bg: #fff;
    --nfh-row-alt-bg: #f6f6f6;
    --nfh-label-bg: #f2f2f2;
    --nfh-sep: #dcdcdc;
    --nfh-sub-bg: linear-gradient(180deg, #fdfdfd 0%, #e3e3e3 100%);
    --nfh-sub-fg: #333;
    --nfh-fg: #333;
    --nfh-muted: #666;
    --nfh-link: #006699;
    --nfh-input-bg: #fff;
    --nfh-input-border: #c4c4c4;
    --nfh-good: #3b7600;
    --nfh-mid: #946300;
    --nfh-low: #b8321f;
    --nfh-track: #e4e4e4;
    --nfh-track-border: #b9b9b9;
    --nfh-stripes: repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.18) 0 4px, rgba(255, 255, 255, 0) 4px 8px);
    --nfh-fill-good: var(--nfh-stripes), linear-gradient(180deg, #9ccd4f 0%, #5c8c14 100%);
    --nfh-fill-mid: var(--nfh-stripes), linear-gradient(180deg, #f0bd45 0%, #b97a0a 100%);
    --nfh-fill-low: var(--nfh-stripes), linear-gradient(180deg, #ee8270 0%, #b3301f 100%);
    --nfh-msg-border: #d2d2d2;
    --nfh-danger-bg: #fcebe8;
    --nfh-danger-mark: #b83a2c;
    --nfh-danger-fg: #76200f;
    --nfh-info-bg: #e2f3f2;
    --nfh-info-mark: #1d8a85;
    --nfh-info-fg: #0d5350;
    --nfh-success-bg: #eef6de;
    --nfh-success-mark: #5c8c14;
    --nfh-success-fg: #35520a;
    --nfh-warning-bg: #fdf3d7;
    --nfh-warning-mark: #b07d0a;
    --nfh-warning-fg: #5c4300;
    --nfh-btn-bg-grad: linear-gradient(180deg, #dedede 0%, #f7f7f7 25%, #cfcfcf 60%, #e7e7e7 78%, #d9d9d9 100%);
    --nfh-btn-fg: #555;
    --nfh-btn-border: #aaa;
    --nfh-btn-shadow: 0 1px 0 #fff;
    --nfh-tried-bg: #f0e6fa;
    --nfh-tried-mark: #7b4bb5;
    --nfh-tried-fg: #4a2a73;
}

/* ---- Shared UI components (STYLEGUIDE.md) ---- */

.nfh-panel {
    container-type: inline-size;
    margin-top: 10px;
    border-radius: 5px;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
    color: var(--nfh-fg);
    font-size: 12px;
    line-height: 16px;
}

.nfh-panel__title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding-right: 0 !important;
}

.nfh-panel__tools {
    display: flex;
    align-items: center;
    font-weight: normal;
}

.nfh-panel__body {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 8px;
    background: var(--nfh-gutter);
}

.nfh-icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 34px;
    height: 30px;
    padding: 0 8px;
    border: 0;
    background: transparent;
    color: #e0e0e0;
    font: inherit;
    cursor: pointer;
}

.nfh-icon-btn:hover,
.nfh-icon-btn:focus-visible {
    color: #fff;
    background: rgba(255, 255, 255, 0.08);
}

/* Two balanced columns, dealt out by balanceFlow() in core/flow.js */
.nfh-flow {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    align-items: start;
}

.nfh-flow--single {
    grid-template-columns: minmax(0, 1fr);
}

.nfh-flow__col {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
}

.nfh-flow__col:empty {
    display: none;
}

@container (max-width: 600px) {
    .nfh-flow {
        grid-template-columns: minmax(0, 1fr);
    }
}

.nfh-block {
    border: 1px solid var(--nfh-block-border);
    border-radius: 5px;
    overflow: hidden;
    background: var(--nfh-row-bg);
}

.nfh-block__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    box-sizing: border-box;
    width: 100%;
    min-height: 30px;
    padding: 0 10px;
    border: 0;
    border-bottom: 1px solid var(--nfh-sep);
    background: var(--nfh-sub-bg);
    color: var(--nfh-sub-fg);
    font: bold 13px Arial, Helvetica, sans-serif;
    text-align: left;
}

.nfh-block__head--toggle {
    min-height: 34px;
    cursor: pointer;
}

.nfh-block__head--toggle::after {
    content: "";
    width: 7px;
    height: 7px;
    margin: 0 2px 3px 6px;
    border-right: 2px solid currentColor;
    border-bottom: 2px solid currentColor;
    transform: rotate(45deg);
}

.nfh-block__head--toggle[aria-expanded="false"]::after {
    margin-bottom: 0;
    transform: rotate(-45deg);
}

.nfh-block__head--toggle[aria-expanded="false"] {
    border-bottom: 0;
}

.nfh-block__meta {
    margin-left: auto;
    font-size: 12px;
    font-weight: normal;
    color: var(--nfh-muted);
}

.nfh-block__body {
    padding: 8px 10px;
}

.nfh-block__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
}

.nfh-row {
    display: grid;
    grid-template-columns: 104px minmax(0, 1fr);
    border-bottom: 1px solid var(--nfh-sep);
}

.nfh-row--wide-label {
    grid-template-columns: 150px minmax(0, 1fr);
}

.nfh-row__label {
    padding: 6px 10px;
    background: var(--nfh-label-bg);
    color: var(--nfh-muted);
    font-weight: bold;
}

.nfh-row__value {
    padding: 6px 10px;
    min-width: 0;
    overflow-wrap: anywhere;
}

.nfh-table {
    display: grid;
}

.nfh-table > * {
    display: contents;
}

.nfh-table > * > * {
    padding: 6px 8px;
    border-bottom: 1px solid var(--nfh-sep);
    min-width: 0;
}

.nfh-table__head > * {
    padding-top: 5px;
    padding-bottom: 5px;
    background: var(--nfh-label-bg);
    color: var(--nfh-muted);
    font-weight: bold;
}

.nfh-num {
    text-align: right;
    font-variant-numeric: tabular-nums;
}

.nfh-facts {
    display: flex;
    flex-wrap: wrap;
    border: 1px solid var(--nfh-block-border);
    border-radius: 5px;
    overflow: hidden;
    background: var(--nfh-row-bg);
}

.nfh-fact {
    display: flex;
    flex: 1 1 120px;
    flex-direction: column;
    padding: 7px 10px;
    border-right: 1px solid var(--nfh-sep);
}

.nfh-fact:last-child {
    border-right: 0;
}

.nfh-fact__label {
    font-size: 11px;
    font-weight: bold;
    color: var(--nfh-muted);
}

.nfh-fact--action {
    flex: 0 0 auto;
    flex-direction: row;
    align-items: center;
}

.nfh-msg {
    display: flex;
    border: 1px solid var(--nfh-msg-border);
    border-radius: 5px;
    overflow: hidden;
}

.nfh-msg__mark {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 30px;
    color: #fff;
}

.nfh-msg__text {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 12px;
    padding: 7px 10px;
}

.nfh-msg--danger { background: var(--nfh-danger-bg); color: var(--nfh-danger-fg); }
.nfh-msg--danger .nfh-msg__mark { background: var(--nfh-danger-mark); }
.nfh-msg--info { background: var(--nfh-info-bg); color: var(--nfh-info-fg); }
.nfh-msg--info .nfh-msg__mark { background: var(--nfh-info-mark); }
.nfh-msg--success { background: var(--nfh-success-bg); color: var(--nfh-success-fg); }
.nfh-msg--success .nfh-msg__mark { background: var(--nfh-success-mark); }
.nfh-msg--warning { background: var(--nfh-warning-bg); color: var(--nfh-warning-fg); }
.nfh-msg--warning .nfh-msg__mark { background: var(--nfh-warning-mark); }

.nfh-tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 7px;
    border: 1px solid var(--nfh-block-border);
    border-radius: 4px;
    background: var(--nfh-row-bg);
    color: var(--nfh-fg);
    font-size: 11px;
    line-height: 14px;
    white-space: nowrap;
}

.nfh-tag--danger { background: var(--nfh-danger-bg); color: var(--nfh-danger-fg); border-color: var(--nfh-danger-mark); }
.nfh-tag--info { background: var(--nfh-info-bg); color: var(--nfh-info-fg); border-color: var(--nfh-info-mark); }
.nfh-tag--success { background: var(--nfh-success-bg); color: var(--nfh-success-fg); border-color: var(--nfh-success-mark); }
.nfh-tag--warning { background: var(--nfh-warning-bg); color: var(--nfh-warning-fg); border-color: var(--nfh-warning-mark); }

.nfh-good { color: var(--nfh-good); }
.nfh-mid { color: var(--nfh-mid); }
.nfh-low { color: var(--nfh-low); }
.nfh-muted { color: var(--nfh-muted); }

.nfh-meters {
    display: flex;
    flex-direction: column;
    gap: 7px;
    padding: 8px 10px;
    border: 1px solid var(--nfh-sep);
    border-radius: 5px;
    background: var(--nfh-label-bg);
}

.nfh-meter {
    display: grid;
    grid-template-columns: 78px minmax(0, 1fr) 26px;
    align-items: center;
    gap: 8px;
}

.nfh-meter__label {
    color: var(--nfh-muted);
    font-weight: bold;
}

.nfh-meter__track {
    display: block;
    height: 10px;
    border: 1px solid var(--nfh-track-border);
    border-radius: 3px;
    background: var(--nfh-track);
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.45);
    overflow: hidden;
}

.nfh-meter__fill {
    display: block;
    height: 100%;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
}

.nfh-meter__fill--good { background: var(--nfh-fill-good); }
.nfh-meter__fill--mid { background: var(--nfh-fill-mid); }
.nfh-meter__fill--low { background: var(--nfh-fill-low); }

.nfh-meter__value {
    text-align: right;
    font-variant-numeric: tabular-nums;
}

.nfh-field {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.nfh-field__label {
    color: var(--nfh-muted);
}

.nfh-input {
    box-sizing: border-box;
    width: 100%;
    min-height: 30px;
    padding: 5px 7px;
    border: 1px solid var(--nfh-input-border);
    border-radius: 4px;
    background: var(--nfh-input-bg);
    color: var(--nfh-fg);
    font: 12px Arial, Helvetica, sans-serif;
}

textarea.nfh-input {
    resize: vertical;
}

.nfh-link-btn {
    padding: 0;
    border: 0;
    background: none;
    color: var(--nfh-link);
    font: inherit;
    cursor: pointer;
}

.nfh-link-btn:hover,
.nfh-link-btn:focus-visible {
    text-decoration: underline;
}

/* Inside a message box, links and link buttons take the box's own colour */
.nfh-msg .nfh-link-btn,
.nfh-msg a:not(.nfh-cw-btn) {
    color: inherit;
    text-decoration: underline;
    white-space: nowrap;
}

.nfh-link {
    color: var(--nfh-link);
}

.nfh-sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
}

.nfh-floating {
    position: fixed;
    z-index: 100000;
    max-width: min(420px, calc(100vw - 16px));
    max-height: calc(100vh - 16px);
    overflow: auto;
}

/* ---- Profile panel (features/profile-panel, STYLEGUIDE.md) ---- */

.nfh-pp {
    clear: both;
}

.nfh-pp [hidden],
.nfh-overlay [hidden] {
    display: none !important;
}

.nfh-pp-messages {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 8px;
}

.nfh-pp-messages:empty {
    display: none;
}

.nfh-panel--compact .nfh-pp-facts,
.nfh-panel--compact .nfh-pp-flow,
.nfh-panel--compact .nfh-pp-msg:not(.nfh-pp-msg--keep) {
    display: none !important;
}

.nfh-pp-compact {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.nfh-pp-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.nfh-pp-tags .nfh-tag {
    padding: 3px 8px;
    font-size: 12px;
    line-height: 16px;
}

.nfh-pp-line {
    padding: 6px 10px;
    border: 1px solid var(--nfh-block-border);
    border-radius: 4px;
    background: var(--nfh-row-bg);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.nfh-pp .nfh-block__head--toggle {
    min-height: 34px;
}

/* The settings window, opened from the panel's cog */
.nfh-pp-group {
    display: flex;
    align-items: center;
    min-height: 28px;
    padding: 0 10px;
    border-top: 6px solid var(--nfh-gutter);
    border-bottom: 1px solid var(--nfh-sep);
    background: var(--nfh-sub-bg);
    color: var(--nfh-sub-fg);
    font-size: 13px;
    font-weight: bold;
}

.nfh-pp-setting {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 10px;
    border-bottom: 1px solid var(--nfh-sep);
}

.nfh-pp-setting .nfh-input {
    width: auto;
    max-width: 60%;
}

.nfh-pp-check {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 8px 10px;
    border-bottom: 1px solid var(--nfh-sep);
    cursor: pointer;
}

.nfh-pp-check input {
    flex: none;
    width: 16px;
    height: 16px;
    margin: 0;
}

.nfh-pp-check__label {
    display: block;
}

.nfh-pp-hint {
    display: block;
    font-size: 11px;
    color: var(--nfh-muted);
}

.nfh-pp-categories {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
}

.nfh-pp-categories .nfh-pp-check {
    border-bottom: 0;
}

.nfh-pp-note {
    padding: 8px 10px;
    border-top: 1px solid var(--nfh-sep);
}

/* @nuke-only */
/* Shitlist entries and the add form */
.nfh-sl-entry + .nfh-sl-entry {
    border-top: 4px solid var(--nfh-gutter);
}

.nfh-sl-entry .nfh-tag {
    margin-left: 4px;
}

.nfh-shitlist-add-form {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.nfh-shitlist-add-description {
    margin: 0;
}

.nfh-shitlist-add-actions,
.nfh-dialog__actions {
    display: flex;
    align-items: center;
    gap: 14px;
}

/* Recruiting score (profile panel and the score badges' reasons) */
/* A score's last 30 days of activity, under its bars */
.nfh-rs-activity {
    margin-top: 8px;
}

.nfh-rs-activity:empty {
    display: none;
}

.nfh-rs-activity__head {
    margin-bottom: 4px;
    font-weight: bold;
}

.nfh-rs-total {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin-bottom: 8px;
}

.nfh-rs-total__value {
    font-size: 26px;
    line-height: 28px;
}

.nfh-rs-drivers {
    margin: -3px 0 0 86px;
    font-size: 11px;
    line-height: 15px;
    overflow-wrap: anywhere;
}

/* @end-nuke-only */

/* Recruiting attempts and staff notes */
.nfh-rn-attempts {
    display: grid;
    grid-template-columns: 92px minmax(0, 1fr) minmax(0, 1.2fr) 40px auto;
}

/* Without recruiting scores in the plan: no Score column */
.nfh-rn-attempts--unscored {
    grid-template-columns: 92px minmax(0, 1fr) minmax(0, 1.2fr) auto;
}

.nfh-rn-attempt {
    display: contents;
}

.nfh-rn-attempt > * {
    min-width: 0;
    padding: 6px 8px;
    border-bottom: 1px solid var(--nfh-sep);
}

.nfh-rn-attempt--head > * {
    padding-top: 5px;
    padding-bottom: 5px;
    background: var(--nfh-label-bg);
    color: var(--nfh-muted);
    font-weight: bold;
}

.nfh-rn-note {
    padding: 7px 10px;
    border-bottom: 1px solid var(--nfh-sep);
}

.nfh-rn-note:nth-child(even) {
    background: var(--nfh-row-alt-bg);
}

.nfh-rn-note-body {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}

.nfh-rn-meta {
    margin-top: 3px;
    font-size: 11px;
    color: var(--nfh-muted);
}

.nfh-rn-actions {
    display: flex;
    align-items: center;
    gap: 14px;
}

.nfh-rn-note .nfh-rn-actions,
.nfh-rn-form .nfh-rn-actions {
    margin-top: 8px;
}

.nfh-rn-confirm {
    white-space: nowrap;
}

/* Dialogs (the shitlist warning) */
.nfh-overlay {
    position: fixed;
    inset: 0;
    z-index: 100000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: rgba(0, 0, 0, 0.6);
}

.nfh-dialog {
    width: min(480px, 100%);
    margin-top: 0;
}

.nfh-dialog__text p {
    margin: 0 0 8px;
}

.nfh-dialog__list {
    margin: 0;
    padding-left: 18px;
}

.nfh-dialog__list li {
    display: list-item;
    margin-bottom: 4px;
    list-style: disc;
}

.nfh-dialog__actions {
    justify-content: flex-end;
}

@container (max-width: 600px) {
    .nfh-pp-categories {
        grid-template-columns: minmax(0, 1fr);
    }

    .nfh-pp-setting {
        flex-direction: column;
        align-items: stretch;
    }

    .nfh-pp-setting .nfh-input {
        max-width: none;
    }

    .nfh-pp .nfh-block__head--toggle {
        min-height: 38px;
    }

    .nfh-rn-attempts {
        grid-template-columns: 84px minmax(0, 1fr) 34px auto;
    }

    .nfh-rn-attempts--unscored {
        grid-template-columns: 84px minmax(0, 1fr) auto;
    }

    .nfh-rn-attempt > :nth-child(3) {
        display: none;
    }

    .nfh-rs-drivers {
        margin-left: 0;
    }
}

/* @nuke-only */
/* Hospital row highlight styles */
/* Hospital rows: the message tones, a mark on the left, and a word tag
   beside the name (hospital.js) */
.nfh-hospital-contract {
    background-color: var(--nfh-info-bg) !important;
    box-shadow: inset 4px 0 0 var(--nfh-info-mark);
}

.nfh-hospital-friendly {
    background-color: var(--nfh-success-bg) !important;
    box-shadow: inset 4px 0 0 var(--nfh-success-mark);
}

.nfh-hospital-shitlist {
    background-color: var(--nfh-danger-bg) !important;
    box-shadow: inset 4px 0 0 var(--nfh-danger-mark);
}

.nfh-hospital-tag {
    margin-left: 6px;
    vertical-align: middle;
}
/* @end-nuke-only */

/* Chain watch (own faction page), and the bar look retals, the war board,
   the OC Assistant and other bars share: a panel with Torn's title bar
   (STYLEGUIDE.md). */
.nfh-cw {
    --nfh-cw-accent: var(--nfh-good);
    --nfh-cw-warn: var(--nfh-mid);
    --nfh-cw-muted: var(--nfh-muted);
    --nfh-cw-empty: var(--nfh-low);
    container-type: inline-size;
    clear: both;
    margin-top: 10px;
    border-radius: 5px;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
    background: var(--nfh-gutter);
    color: var(--nfh-fg);
    font-size: 12px;
    line-height: 16px;
}

.nfh-cw [hidden] {
    display: none !important;
}

.nfh-cw a {
    color: var(--nfh-link);
    text-decoration: none;
}

.nfh-cw a:hover {
    text-decoration: underline;
}

/* The title bar: Torn's dark gradient in both themes */
.nfh-cw-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    min-height: 30px;
    padding: 0 6px 0 10px;
    background: linear-gradient(180deg, #555 0%, #333 100%);
    color: #e6e6e6;
}

.nfh-cw-bar a {
    color: #e6e6e6;
}

.nfh-cw-toggle {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 0;
    border: 0;
    background: none;
    color: #fff;
    font: bold 12px Arial, Helvetica, sans-serif;
    text-shadow: 0 0 2px rgba(0, 0, 0, 0.65);
    white-space: nowrap;
    cursor: pointer;
}

.nfh-cw-toggle:disabled {
    cursor: default;
}

.nfh-cw-caret {
    display: inline-block;
    width: 10px;
    color: #ccc;
}

.nfh-cw-title,
.nfh-cw-muted {
    color: var(--nfh-muted);
}

.nfh-cw-bar .nfh-cw-title,
.nfh-cw-bar .nfh-cw-muted {
    color: #c8c8c8;
}

.nfh-cw-title {
    font-weight: normal;
    white-space: nowrap;
}

.nfh-cw-status {
    flex: 1;
    min-width: 0;
    color: #e6e6e6;
}

.nfh-cw-status[data-action] {
    cursor: pointer;
}

.nfh-cw--attn .nfh-cw-status {
    color: #f3d58a;
    font-weight: bold;
}

.nfh-cw--in .nfh-cw-status {
    color: #c5e88f;
}

.nfh-cw-need,
.nfh-cw-error {
    color: var(--nfh-low);
}

.nfh-cw-ok {
    color: var(--nfh-good);
}

.nfh-cw-bar .nfh-cw-need,
.nfh-cw-bar .nfh-cw-error {
    color: #ffb4a6;
}

.nfh-cw-bar .nfh-cw-ok {
    color: #c5e88f;
}

.nfh-cw-actions,
.nfh-cw-detail-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
}

.nfh-cw .is-busy {
    opacity: 0.6;
    pointer-events: none;
}

/* Buttons: Torn's small buttons (the .nfh-btn look) */
.nfh-cw-btn,
.nfh-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    height: 24px;
    padding: 0 9px;
    border: 1px solid var(--nfh-btn-border);
    border-radius: 5px;
    background: var(--nfh-btn-bg-grad);
    color: var(--nfh-btn-fg);
    text-shadow: var(--nfh-btn-shadow);
    font: 13px "Fjalla One", Arial, sans-serif;
    letter-spacing: 0.02em;
    white-space: nowrap;
    text-decoration: none;
    cursor: pointer;
}

.nfh-cw-btn:hover,
.nfh-cw-btn:focus-visible,
.nfh-btn:hover,
.nfh-btn:focus-visible {
    filter: brightness(1.12);
    text-decoration: none;
}

.nfh-cw-btn:disabled,
.nfh-btn:disabled {
    opacity: 0.55;
    cursor: default;
    filter: none;
}

.nfh-cw-bar .nfh-cw-btn,
.nfh-panel__title .nfh-btn {
    border-color: #111;
    background: linear-gradient(180deg, #111 0%, #555 25%, #333 60%, #333 78%, #111 100%);
    color: #eee;
    text-shadow: 0 0 5px #000;
}

/* The one button a row or bar leads with */
.nfh-cw-btn--primary,
.nfh-btn--primary {
    box-shadow: inset 0 0 0 1px var(--nfh-success-mark);
}

.nfh-cw a.nfh-cw-btn {
    color: var(--nfh-btn-fg);
}

.nfh-cw-bar a.nfh-cw-btn {
    color: #eee;
}

/* Small clickable tag (the alert, Settings) */
.nfh-cw-chip {
    display: inline-flex;
    align-items: center;
    height: 22px;
    padding: 0 8px;
    border: 1px solid var(--nfh-block-border);
    border-radius: 4px;
    background: var(--nfh-row-bg);
    color: var(--nfh-fg);
    font: 11px Arial, Helvetica, sans-serif;
    white-space: nowrap;
    cursor: pointer;
}

.nfh-cw-bar .nfh-cw-chip {
    border-color: #666;
    background: rgba(255, 255, 255, 0.08);
    color: #e6e6e6;
}

.nfh-cw-chip.is-armed,
.nfh-cw-bar .nfh-cw-chip.is-armed {
    border-color: #5c8c14;
    background: #263519;
    color: #d3eaa9;
}

.nfh-cw-chip:hover {
    filter: brightness(1.15);
}

/* Faction Bank bar: compact single-line bar matching Chain Watch directly above */
.nfh-fb {
    container-type: inline-size;
    clear: both;
    margin-top: 6px;
    border-radius: 5px;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
    background: var(--nfh-gutter);
    color: var(--nfh-fg);
    font-size: 12px;
    line-height: 16px;
}

.nfh-fb[hidden],
.nfh-fb [hidden] {
    display: none !important;
}

.nfh-fb.is-busy {
    opacity: 0.65;
    pointer-events: none;
}

.nfh-fb-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    min-height: 30px;
    padding: 3px 6px 3px 10px;
    background: linear-gradient(180deg, #555 0%, #333 100%);
    color: #e6e6e6;
}

.nfh-fb-title {
    font: bold 12px Arial, Helvetica, sans-serif;
    color: #fff;
    text-shadow: 0 0 2px rgba(0, 0, 0, 0.65);
    white-space: nowrap;
}

.nfh-fb-middle {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
}

.nfh-fb-muted,
.nfh-fb-meta {
    color: #c8c8c8;
}

.nfh-fb-status {
    font-weight: bold;
    color: #e6e6e6;
}

.nfh-fb-status.is-claimed {
    color: #c5e88f;
}

.nfh-fb-status.is-pending {
    color: #f3d58a;
}

.nfh-fb-notice {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 7px;
    border-radius: 4px;
    font-size: 11px;
    line-height: 15px;
}

.nfh-fb-notice.is-info {
    background: rgba(255, 255, 255, 0.12);
    color: #e6e6e6;
}

.nfh-fb-notice.is-warn {
    border: 1px solid #d49b38;
    background: #3d2c10;
    color: #ffe3a3;
}

.nfh-fb-dismiss {
    border: 0;
    background: none;
    color: inherit;
    font: bold 13px Arial, Helvetica, sans-serif;
    line-height: 1;
    padding: 0 2px;
    cursor: pointer;
}

.nfh-fb-actions,
.nfh-fb-confirm-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
}

.nfh-fb-bar .nfh-btn,
.nfh-fb-confirm .nfh-btn {
    border-color: #111;
    background: linear-gradient(180deg, #111 0%, #555 25%, #333 60%, #333 78%, #111 100%);
    color: #eee;
    text-shadow: 0 0 5px #000;
}

.nfh-fb-confirm {
    padding: 8px 10px;
    background: var(--nfh-row-bg);
    border-top: 1px solid var(--nfh-block-border);
    color: var(--nfh-fg);
}

.nfh-fb-confirm-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
}

.nfh-fb-field,
.nfh-fb-check {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
}

.nfh-fb-label {
    color: var(--nfh-muted);
    font-weight: bold;
}

.nfh-fb-input {
    box-sizing: border-box;
    width: 170px;
    max-width: 100%;
    height: 26px;
    padding: 0 7px;
    border: 1px solid var(--nfh-input-border);
    border-radius: 4px;
    background: var(--nfh-input-bg);
    color: var(--nfh-fg);
    font: 12px Arial, Helvetica, sans-serif;
}

.nfh-fb-eta {
    color: var(--nfh-muted);
    font-size: 11px;
}

.nfh-fb-bar .nfh-fb-error {
    color: #ffb4a6;
}

.nfh-fb-confirm .nfh-fb-error {
    display: block;
    margin-top: 6px;
    color: var(--nfh-low);
}

@container (max-width: 440px) {
    .nfh-fb-field {
        flex: 1 1 100%;
    }
    .nfh-fb-input {
        flex: 1 1 auto;
        width: auto;
    }
}

.nfh-cw-mode {
    display: inline-flex;
    align-items: center;
    height: 22px;
    padding: 0 7px;
    border: 1px solid #4d7fa8;
    border-radius: 4px;
    background: #1e354a;
    color: #d6ebff;
    font: 11px Arial, Helvetica, sans-serif;
    white-space: nowrap;
}

.nfh-cw-mode.is-error {
    border-color: #c25547;
    background: #4e1e18;
    color: #ffd8d1;
}

.nfh-cw-picker,
.nfh-cw-settings select,
.nfh-cw-bar select,
.nfh-cw-input {
    box-sizing: border-box;
    height: 26px;
    padding: 0 6px;
    border: 1px solid var(--nfh-input-border);
    border-radius: 4px;
    background: var(--nfh-input-bg);
    color: var(--nfh-fg);
    font: 12px Arial, Helvetica, sans-serif;
}

.nfh-cw-bar select,
.nfh-cw-bar .nfh-cw-picker {
    max-width: 180px;
    border-color: #111;
    background: #2a2a2a;
    color: #eee;
}

/* The body: blocks on the gutter */
.nfh-cw-settings,
.nfh-cw-panel {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 8px;
    background: var(--nfh-gutter);
}

.nfh-cw-cols {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    align-items: start;
}

@container (max-width: 600px) {
    .nfh-cw-cols {
        grid-template-columns: minmax(0, 1fr);
    }
}

.nfh-cw-settings-row,
.nfh-cw-footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 14px;
    padding: 8px 10px;
    border: 1px solid var(--nfh-block-border);
    border-radius: 5px;
    background: var(--nfh-row-bg);
}

.nfh-cw-settings label,
.nfh-cw-footer label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
}

.nfh-cw-settings input[type="range"] {
    width: 80px;
}

.nfh-cw-settings input[type="color"] {
    width: 30px;
    height: 22px;
    padding: 0;
    border: 1px solid var(--nfh-input-border);
    background: none;
}

.nfh-cw-time {
    width: 52px;
    text-align: center;
}

.nfh-cw-input.is-invalid {
    border-color: var(--nfh-low);
}

.nfh-cw-settings .nfh-cw-need,
.nfh-cw-help {
    padding: 7px 10px;
    border: 1px solid var(--nfh-block-border);
    border-radius: 5px;
    background: var(--nfh-row-bg);
}

.nfh-cw-help {
    color: var(--nfh-muted);
}

.nfh-cw-section {
    border: 1px solid var(--nfh-block-border);
    border-radius: 5px;
    overflow: hidden;
    background: var(--nfh-row-bg);
}

.nfh-cw-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 30px;
    padding: 0 10px;
    border-bottom: 1px solid var(--nfh-sep);
    background: var(--nfh-sub-bg);
    color: var(--nfh-sub-fg);
    font: bold 13px Arial, Helvetica, sans-serif;
}

.nfh-cw-heading .nfh-cw-muted {
    font: 12px Arial, Helvetica, sans-serif;
    color: var(--nfh-muted);
}

.nfh-cw-section-body {
    padding: 8px 10px;
}

.nfh-cw-roster-row {
    display: grid;
    grid-template-columns: 64px 74px minmax(0, 1fr);
    align-items: baseline;
    gap: 8px;
    margin: 0 -10px;
    padding: 6px 10px;
    border-bottom: 1px solid var(--nfh-sep);
}

.nfh-cw-roster-row:first-child {
    margin-top: -8px;
}

.nfh-cw-roster-row:last-child {
    margin-bottom: -8px;
    border-bottom: 0;
}

.nfh-cw-roster-when {
    color: var(--nfh-muted);
    font-weight: bold;
}

.nfh-cw-roster-row.is-now .nfh-cw-roster-when {
    color: var(--nfh-good);
}

.nfh-cw-roster-time {
    font-weight: bold;
    font-variant-numeric: tabular-nums;
}

.nfh-cw-people {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 14px;
}

.nfh-cw-person {
    display: inline-flex;
    align-items: center;
    gap: 6px;
}

.nfh-cw-person::before {
    content: "";
    flex: none;
    width: 7px;
    height: 7px;
    border: 1.5px solid var(--nfh-muted);
    border-radius: 50%;
}

.nfh-cw-person--plain::before {
    display: none;
}

.nfh-cw-person.is-present::before {
    border-color: var(--nfh-good);
    background: var(--nfh-good);
}

.nfh-cw-person.is-me > a,
.nfh-cw-person.is-me > span:first-child {
    font-weight: bold;
}

.nfh-cw-person .nfh-cw-btn {
    height: 20px;
    padding: 0 6px;
    font-size: 11px;
}

.nfh-cw-tag {
    display: inline-flex;
    align-items: center;
    padding: 1px 6px;
    border: 1px solid var(--nfh-block-border);
    border-radius: 4px;
    background: var(--nfh-row-bg);
    font-size: 11px;
    line-height: 14px;
    white-space: nowrap;
}

.nfh-cw-tag--scheduled {
    border-color: var(--nfh-success-mark);
    background: var(--nfh-success-bg);
    color: var(--nfh-success-fg);
}

.nfh-cw-tag--past_slot {
    border-color: var(--nfh-warning-mark);
    background: var(--nfh-warning-bg);
    color: var(--nfh-warning-fg);
}

.nfh-cw-staff {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 8px;
}

.nfh-cw-search {
    width: 100%;
    height: 30px;
}

.nfh-cw-mine,
.nfh-cw-day {
    margin-bottom: 6px;
}

.nfh-cw-day-label {
    display: block;
    margin-bottom: 4px;
    color: var(--nfh-muted);
    font-weight: bold;
}

.nfh-cw-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(46px, 1fr));
    gap: 4px;
}

.nfh-cw-slot {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 3px 0;
    border: 1px solid var(--nfh-block-border);
    border-radius: 4px;
    background: var(--nfh-label-bg);
    color: var(--nfh-fg);
    font: bold 12px Arial, Helvetica, sans-serif;
    line-height: 14px;
    cursor: pointer;
}

.nfh-cw-slot-fill {
    font-size: 11px;
    font-weight: normal;
    color: var(--nfh-muted);
}

/* Fill level is carried by the count: open paid spots stand out, a full
   hour is quieter. */
.nfh-cw-slot--empty .nfh-cw-slot-fill,
.nfh-cw-slot--short .nfh-cw-slot-fill {
    color: var(--nfh-mid);
    font-weight: bold;
}

.nfh-cw-slot--full {
    opacity: 0.8;
}

.nfh-cw-slot.is-now {
    box-shadow: inset 0 0 0 2px var(--nfh-info-mark);
}

.nfh-cw-slot.is-mine {
    border-color: var(--nfh-success-mark);
    background: var(--nfh-success-bg);
    color: var(--nfh-success-fg);
    opacity: 1;
}

.nfh-cw-slot.is-mine .nfh-cw-slot-fill {
    color: var(--nfh-success-fg);
}

.nfh-cw-slot.is-selected {
    box-shadow: inset 0 0 0 2px var(--nfh-fg);
}

.nfh-cw-slot:hover {
    filter: brightness(1.1);
}

.nfh-cw-detail {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 8px -10px -8px;
    padding: 8px 10px;
    border-top: 1px solid var(--nfh-sep);
    background: var(--nfh-row-alt-bg);
}

.nfh-cw-link {
    color: var(--nfh-link);
}

/* Chain timer alert: click-through flash over the whole page */
#nfh-chain-flash {
    position: fixed;
    inset: 0;
    z-index: 99999;
    pointer-events: none;
    animation: nfh-chain-flash 2s steps(1, end) infinite;
}

@keyframes nfh-chain-flash {
    0% { opacity: 1; }
    50% { opacity: 0; }
}

/* Territory war walls: who not to hit, and who to hit */
body.nfh-mark-wall .faction-war .members-list .your .user.name {
    text-decoration: line-through !important;
    cursor: not-allowed !important;
}

body.nfh-mark-wall .faction-war .members-list .enemy .user.name {
    color: #e53935 !important;
}

body.nfh-mark-wall .faction-war .members-list .enemy .attack a {
    display: inline-block;
    animation: nfh-wall-ring 4s 0.7s ease-in-out infinite;
}

@keyframes nfh-wall-ring {
    0%, 39%, 100% { transform: rotate(0); }
    2% { transform: rotate(15deg); }
    6% { transform: rotate(-15deg); color: #e53935; }
    10% { transform: rotate(13deg); }
    14% { transform: rotate(-12deg); }
    18% { transform: rotate(10deg); }
    22% { transform: rotate(-8deg); }
    26% { transform: rotate(6deg); }
    30% { transform: rotate(-4deg); }
    34% { transform: rotate(2deg); }
}

@media (prefers-reduced-motion: reduce) {
    body.nfh-mark-wall .faction-war .members-list .enemy .attack a {
        animation: none;
    }
}

/* ---- Ranked war board (own faction's ranked war view) ---- */

.nfh-war-bar {
    margin-top: 0;
    margin-bottom: 10px;
}

.nfh-war-bar .nfh-cw-bar {
    flex-wrap: wrap;
    padding-top: 4px;
    padding-bottom: 4px;
}

.nfh-war-bar label {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    cursor: pointer;
}

.nfh-war-bar .nfh-cw-status {
    text-align: right;
}

/* The status cell's own text stays in the DOM (Torn keeps rewriting it); ours
   is drawn over it from an attribute, so the two never fight. */
.faction-war .members-list [data-nfh-war] {
    position: relative !important;
    color: transparent !important;
}

.faction-war .members-list [data-nfh-war]::after {
    content: attr(data-nfh-war);
    position: absolute;
    top: 0;
    left: 0;
    width: calc(100% - 10px);
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
    color: var(--user-status-red-color, #d83500);
}

.faction-war .members-list [data-nfh-war][data-nfh-war-tone="travel"]::after {
    color: var(--user-status-blue-color, #2f7fb5);
}

.faction-war .members-list li[data-nfh-war-row="soon"] {
    background-color: rgba(76, 175, 80, 0.3) !important;
}

.faction-war .members-list li[data-nfh-war-row="out"] {
    background-color: rgba(255, 152, 0, 0.32) !important;
}

.faction-war .members-list [data-nfh-war-stats] {
    position: relative !important;
}

.faction-war .members-list [data-nfh-war-stats]::after {
    content: attr(data-nfh-war-stats);
    position: absolute;
    right: 6px;
    top: 50%;
    transform: translateY(-50%);
    padding: 0 4px;
    border-radius: 3px;
    background-color: rgba(0, 0, 0, 0.45);
    color: #fff;
    font-size: 10px;
    line-height: 15px;
    pointer-events: none;
}

/* ---- OC Assistant (faction crimes page) ---- */

/* The OC Assistant bar: a panel whose first row is Torn's title bar (the
   label, Show me and Settings), with the suggestion, staff flags, the crime
   request and the settings as blocks under it (STYLEGUIDE.md). The title
   bar's gradient is the panel's own background for its first 30px. */
.nfh-oc-bar {
    container-type: inline-size;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 6px;
    margin-bottom: 10px;
    padding: 0 0 8px;
    border-radius: 5px;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
    background:
        linear-gradient(180deg, #555 0%, #333 100%) top / 100% 30px no-repeat,
        var(--nfh-gutter);
    color: var(--nfh-fg);
    font-size: 12px;
    line-height: 16px;
}

.nfh-oc-bar-label {
    order: 0;
    flex: 1 1 auto;
    display: flex;
    align-items: center;
    height: 30px;
    padding-left: 10px;
    color: #fff;
    font-weight: bold;
    text-shadow: 0 0 2px rgba(0, 0, 0, 0.65);
}

.nfh-oc-bar > .nfh-oc-bar-button {
    order: 1;
    margin-top: 0;
}

.nfh-oc-bar > .nfh-oc-bar-button:last-of-type {
    margin-right: 6px;
}

.nfh-oc-bar > :where(:not(.nfh-oc-bar-label):not(.nfh-oc-bar-button)) {
    order: 2;
    flex: 1 1 100%;
    box-sizing: border-box;
    margin: 0 8px;
    padding: 7px 10px;
    border: 1px solid var(--nfh-block-border);
    border-radius: 5px;
    background: var(--nfh-row-bg);
}

.nfh-oc-bar-text {
    font-size: 13px;
    line-height: 18px;
}

.nfh-oc-bar-muted {
    color: var(--nfh-muted);
}

.nfh-oc-bar-button {
    flex: none;
    box-sizing: border-box;
    height: 24px;
    padding: 0 9px;
    border: 1px solid #111;
    border-radius: 5px;
    background: linear-gradient(180deg, #111 0%, #555 25%, #333 60%, #333 78%, #111 100%);
    color: #eee;
    text-shadow: 0 0 5px #000;
    font: 13px "Fjalla One", Arial, sans-serif;
    letter-spacing: 0.02em;
    white-space: nowrap;
    cursor: pointer;
}

/* A button inside a block (Ask staff for a crime) uses the theme's look */
.nfh-oc-bar > :where(:not(.nfh-oc-bar-button)) .nfh-oc-bar-button {
    border-color: var(--nfh-btn-border);
    background: var(--nfh-btn-bg-grad);
    color: var(--nfh-btn-fg);
    text-shadow: var(--nfh-btn-shadow);
}

.nfh-oc-bar-button:hover {
    filter: brightness(1.12);
}

/* "Min CPR 63" under a slot's header */
.nfh-oc-min {
    padding: 0 4px;
    color: #ffffff;
    font-size: 10px;
    font-weight: 700;
    line-height: 14px;
    text-align: center;
    white-space: nowrap;
}

.nfh-oc-min--ok {
    background-color: #2e7d32;
}

.nfh-oc-min--below {
    background-color: #c62828;
}

.nfh-oc-min--filled,
.nfh-oc-min--weight {
    background-color: #5f6368;
}

/* The " \xB7 13.5%" after a minimum: there, but quieter than the minimum */
.nfh-oc-min-weight {
    font-weight: 400;
    opacity: 0.85;
}

/* Suggested slots */
.nfh-oc-pick {
    position: relative;
    border-radius: 5px;
}

.nfh-oc-pick--best {
    box-shadow: 0 0 0 2px #9c4dcc;
}

.nfh-oc-pick--good {
    box-shadow: 0 0 0 2px #1976d2;
}

.nfh-oc-tag {
    padding: 2px 6px;
    border-radius: 3px 3px 0 0;
    color: #ffffff;
    font-size: 11px;
    font-weight: 700;
    line-height: 15px;
    text-align: center;
}

.nfh-oc-pick--best > .nfh-oc-tag {
    background-color: #6a1b9a;
}

.nfh-oc-pick--good > .nfh-oc-tag {
    background-color: #1565c0;
}

/* Batch pay, above Torn's "give to user" section on the controls page */
.nfh-bp {
    margin: 10px 0;
}

.nfh-bp a {
    color: var(--nfh-link);
}

/* Closed, the panel is just this one line */
.nfh-bp-title {
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.nfh-bp-status {
    font-weight: normal;
}

.nfh-bp-actions--bare {
    padding: 0;
}

.nfh-bp-pad {
    padding: 8px 10px;
}

.nfh-bp-table {
    grid-template-columns: minmax(0, 1fr) auto;
}

.nfh-bp-block .nfh-facts + .nfh-bp-pad,
.nfh-bp-block > .nfh-facts {
    margin: 8px 10px 0;
}

.nfh-bp-row--settled > * {
    color: var(--nfh-muted);
}

.nfh-bp-table:has(.nfh-table__head > :nth-child(3)) {
    grid-template-columns: minmax(0, 1fr) auto auto;
}

.nfh-bp-who {
    line-height: 16px;
}

.nfh-bp-source,
.nfh-bp-choice {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    padding: 6px 0;
    border-bottom: 1px solid var(--nfh-sep);
    line-height: 16px;
    cursor: pointer;
}

.nfh-bp-source input,
.nfh-bp-choice input {
    margin-top: 2px;
}

.nfh-bp-choices {
    display: flex;
    flex-wrap: wrap;
    gap: 0 18px;
}

.nfh-bp-choices .nfh-bp-choice {
    border-bottom: 0;
}

.nfh-bp-links {
    display: flex;
    gap: 14px;
    padding-bottom: 4px;
}

.nfh-bp-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 14px;
    align-items: center;
    padding: 8px 10px;
}

.nfh-bp-pad .nfh-bp-actions {
    padding: 8px 0 0;
}

.nfh-bp-hint {
    margin: 6px 0 0;
    line-height: 16px;
}

.nfh-bp-mark {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 6px 12px;
    align-items: center;
    padding: 8px 0;
    border-bottom: 1px solid var(--nfh-sep);
    line-height: 18px;
}

.nfh-bp-confirm {
    line-height: 18px;
}

.nfh-bp-error {
    color: var(--nfh-danger-fg);
}

@media (max-width: 600px) {
    .nfh-bp .torn-btn,
    .nfh-bp .nfh-btn {
        min-height: 34px;
    }
}

/* The script's panel on the faction controls page, and its debug report
   dialog (an nfh-overlay with an nfh-dialog panel) */
.nfh-script-panel {
    margin: 10px 0;
}

.nfh-script-panel__version {
    margin-left: 6px;
    color: #c8c8c8;
    font-weight: normal;
    text-shadow: none;
}

.nfh-script-panel__update {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
}

.nfh-script-panel__links {
    gap: 14px;
}

.nfh-script-panel__optin {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    margin-top: 8px;
    padding: 7px 10px;
    border: 1px solid var(--nfh-info-mark);
    border-radius: 5px;
    background: var(--nfh-row-bg);
    color: var(--nfh-fg);
    font-size: 12px;
    line-height: 16px;
}

.nfh-script-panel__optin[hidden] {
    display: none;
}

.nfh-script-panel__optin-badge {
    display: inline-block;
    padding: 1px 7px;
    border: 1px solid var(--nfh-info-mark);
    border-radius: 999px;
    background: var(--nfh-info-bg);
    color: var(--nfh-info-fg);
    font-size: 11px;
    font-weight: bold;
    white-space: nowrap;
}

.nfh-script-panel__optin-text {
    flex: 1 1 220px;
}

.nfh-script-panel__optin-link {
    color: var(--nfh-link);
    font-weight: bold;
    text-decoration: none;
    white-space: nowrap;
}

.nfh-script-panel__optin-link:hover,
.nfh-script-panel__optin-link:focus-visible {
    text-decoration: underline;
}

.nfh-debug-dialog {
    width: min(640px, 100%);
}

.nfh-debug-text {
    height: 280px;
    font: 11px/15px Consolas, Menlo, monospace;
    white-space: pre;
}

.nfh-debug-reference {
    display: inline-block;
    width: 90px;
    min-height: 24px;
    padding: 2px 6px;
    font-weight: bold;
    letter-spacing: 0.08em;
    color: var(--nfh-fg) !important;
    -webkit-text-fill-color: var(--nfh-fg);
}

.nfh-debug-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 10px 14px;
}

.nfh-debug-status {
    flex: 1 1 auto;
    color: var(--nfh-fg);
}

/* What is wrong with a suggested slot, under its tag's text */
.nfh-oc-tag > .nfh-oc-flag {
    margin: 2px -6px -2px;
}

/* Staff flags under a filled slot: one colour and one symbol per kind */
.nfh-oc-flags {
    display: flex;
    flex-direction: column;
}

.nfh-oc-flag {
    display: block;
    padding: 0 4px;
    color: #ffffff;
    font-size: 10px;
    font-weight: 700;
    line-height: 14px;
    text-align: center;
    white-space: nowrap;
}

.nfh-oc-flag--unqualified {
    background-color: #b71c1c;
}

.nfh-oc-flag--unproductive {
    background-color: #8a5300;
}

.nfh-oc-flag--underlevel {
    background-color: #1565c0;
}

.nfh-oc-bar-warning {
    color: var(--nfh-low);
}

.nfh-oc-staff {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
}

/* The settings: one block per group, each with its own heading */
.nfh-oc-bar > .nfh-oc-staff-panel {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 0;
    border: 0;
    background: none;
}

.nfh-oc-settings-group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 14px;
    padding: 0 10px 8px;
    border: 1px solid var(--nfh-block-border);
    border-radius: 5px;
    background: var(--nfh-row-bg);
}

.nfh-oc-settings-heading {
    flex: 1 1 100%;
    display: flex;
    align-items: center;
    min-height: 30px;
    margin: 0 -10px;
    padding: 0 10px;
    border-bottom: 1px solid var(--nfh-sep);
    background: var(--nfh-sub-bg);
    color: var(--nfh-sub-fg);
    font: bold 13px Arial, Helvetica, sans-serif;
}

.nfh-oc-settings-group > :first-child:not(.nfh-oc-settings-heading) {
    margin-top: 8px;
}

.nfh-oc-link-button {
    padding: 0;
    border: none;
    background: none;
    color: var(--nfh-link);
    font: inherit;
    cursor: pointer;
}

.nfh-oc-link-button:hover {
    text-decoration: underline;
}

.nfh-oc-staff-option {
    display: inline-flex;
    align-items: center;
    gap: 5px;
}

.nfh-oc-staff-option .nfh-oc-flag {
    border-radius: 3px;
}

.nfh-oc-staff-number {
    width: 56px;
    height: 26px;
    box-sizing: border-box;
    padding: 0 6px;
    border: 1px solid var(--nfh-input-border);
    border-radius: 4px;
    background: var(--nfh-input-bg);
    color: var(--nfh-fg);
    font: inherit;
}

.nfh-oc-spawn {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
}

.nfh-oc-bar-button:disabled {
    opacity: 0.6;
    cursor: default;
}

/* Connection banner and notes (features/connect.js): message boxes
   (STYLEGUIDE.md), the coloured mark drawn by ::before. The banner spans the
   top of the page: warning, danger once nuke.family refused the key, success
   while reloading after connecting. */
.nfh-connect-banner,
.nfh-connect-note {
    --nfh-connect-bg: var(--nfh-warning-bg);
    --nfh-connect-mark: var(--nfh-warning-mark);
    --nfh-connect-fg: var(--nfh-warning-fg);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 12px;
    background: var(--nfh-connect-bg);
    color: var(--nfh-connect-fg);
    font-size: 12px;
    line-height: 16px;
}

.nfh-connect-banner::before,
.nfh-connect-note::before {
    content: "!";
    align-self: stretch;
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 34px;
    background: var(--nfh-connect-mark);
    color: #fff;
    font-weight: bold;
}

.nfh-connect-banner {
    position: relative;
    z-index: 99999;
    min-height: 40px;
    padding: 0 40px 0 0;
    border-bottom: 1px solid var(--nfh-connect-mark);
    font-size: 13px;
}

.nfh-connect-banner--danger {
    --nfh-connect-bg: var(--nfh-danger-bg);
    --nfh-connect-mark: var(--nfh-danger-mark);
    --nfh-connect-fg: var(--nfh-danger-fg);
}

.nfh-connect-banner--ok {
    --nfh-connect-bg: var(--nfh-success-bg);
    --nfh-connect-mark: var(--nfh-success-mark);
    --nfh-connect-fg: var(--nfh-success-fg);
}

.nfh-connect-banner--ok::before {
    content: "\u2713";
}

.nfh-connect-text {
    flex: 0 1 auto;
    padding: 8px 0;
}

.nfh-connect-error {
    display: block;
    font-weight: bold;
}

.nfh-connect-banner .torn-btn,
.nfh-connect-banner a.torn-btn {
    flex: 0 0 auto;
    text-decoration: none;
}

.nfh-connect-manual,
.nfh-connect-note-link {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-decoration: underline;
    white-space: nowrap;
    cursor: pointer;
}

.nfh-connect-dismiss {
    position: absolute;
    top: 50%;
    right: 8px;
    transform: translateY(-50%);
    padding: 4px;
    border: 0;
    background: none;
    color: inherit;
    font-size: 20px;
    line-height: 1;
    cursor: pointer;
}

.nfh-connect-note {
    margin: 6px 0;
    padding-right: 10px;
    border: 1px solid var(--nfh-connect-mark);
    border-radius: 5px;
    overflow: hidden;
}

.nfh-connect-note > span {
    padding: 7px 0;
}

/* Retal list under Torn's recent attacks (shares the chain watch bar's look) */
.nfh-rt {
    margin-top: 6px;
    /* Torn's chain box uses a narrow display font, which has no real bold
       (Firefox fakes one); use the page font the chain watch bar uses. */
    font-family: Arial, Helvetica, sans-serif;
}

.nfh-rt[hidden] {
    display: none;
}

/* The head is the panel's title bar */
.nfh-rt-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 30px;
    padding: 0 6px 0 10px;
    background: linear-gradient(180deg, #555 0%, #333 100%);
    color: #fff;
}

.nfh-rt-head .nfh-rt-muted {
    color: #c8c8c8;
}

.nfh-rt-head .nfh-cw-chip {
    border-color: #666;
    background: rgba(255, 255, 255, 0.08);
    color: #e6e6e6;
}

.nfh-rt-head .nfh-cw-chip.is-armed {
    border-color: #5c8c14;
    background: #263519;
    color: #d3eaa9;
}

.nfh-rt [data-region="list"]:not(:empty) {
    padding: 8px;
}

.nfh-rt [data-region][hidden] {
    display: none;
}



.nfh-rt-settings input[type="range"] {
    width: 90px;
    vertical-align: middle;
}

.nfh-rt-who {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    position: relative;
}

/* BSP's cached estimate, for an enemy whose row BSP never drew: neutral,
   since BSP colours its own tag against the member's stats. */
.nfh-rt-bsp {
    padding: 0 4px;
    border: 1px solid var(--nfh-border);
    border-radius: 3px;
    color: var(--nfh-text);
    font-size: 11px;
    line-height: 1.4;
}

.nfh-rt-toast {
    font-family: Arial, Helvetica, sans-serif;
    position: fixed;
    left: 16px;
    bottom: 16px;
    z-index: 999999;
    width: min(360px, calc(100vw - 32px));
    margin: 0;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
}

.nfh-rt-toast-body {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
    padding: 8px;
}

.nfh-rt-toast-body .nfh-rt-actions {
    justify-content: flex-end;
}

/* Where the member put the notice (retal settings). Bottom left is the default. */
.nfh-rt-toast--bottom-right,
.nfh-rt-toast--middle-right,
.nfh-rt-toast--top-right {
    left: auto;
    right: 16px;
}

.nfh-rt-toast--top-left,
.nfh-rt-toast--top-center,
.nfh-rt-toast--top-right {
    bottom: auto;
    top: 16px;
}

.nfh-rt-toast--middle-left,
.nfh-rt-toast--middle-right {
    bottom: auto;
    top: 50%;
    transform: translateY(-50%);
}

.nfh-rt-toast--bottom-center,
.nfh-rt-toast--top-center {
    left: 50%;
    transform: translateX(-50%);
}

.nfh-rt-toast-text {
    min-width: 0;
}

.nfh-rt-title {
    font-weight: 700;
}

.nfh-rt-muted,
.nfh-rt-held {
    color: var(--nfh-cw-muted);
}

.nfh-rt-held.is-mine {
    color: var(--nfh-cw-accent);
    font-weight: 700;
}

.nfh-rt-list {
    margin: 0;
    padding: 0;
    list-style: none;
    border: 1px solid var(--nfh-block-border);
    border-radius: 5px;
    overflow: hidden;
    background: var(--nfh-row-bg);
}

.nfh-rt-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
    min-height: 26px;
    padding: 6px 10px;
    border-bottom: 1px solid var(--nfh-sep);
}

.nfh-rt-row:last-child {
    border-bottom: 0;
}

.nfh-rt-main {
    flex: 1 1 160px;
    min-width: 0;
}

.nfh-rt .nfh-rt-name {
    font-weight: 700;
}

.nfh-rt-tag {
    color: var(--nfh-cw-muted);
    font-size: 11px;
}

.nfh-rt-left {
    font-variant-numeric: tabular-nums;
    font-weight: 700;
}

.nfh-rt-row.is-ending .nfh-rt-left {
    color: var(--nfh-cw-warn);
}

.nfh-rt-actions {
    display: inline-flex;
    gap: 6px;
}

.nfh-rt .nfh-rt-attack,
.nfh-rt .nfh-rt-attack:hover {
    color: var(--nfh-btn-fg);
    text-decoration: none;
}

.nfh-rt-row.is-done {
    background: var(--nfh-row-alt-bg);
    color: var(--nfh-muted);
}

.nfh-rt-row.is-taken .nfh-rt-attack {
    box-shadow: none;
}

.nfh-rt-warn,
.nfh-rt-error {
    flex-basis: 100%;
    padding: 6px 10px;
    border: 1px solid var(--nfh-warning-mark);
    border-radius: 5px;
    background: var(--nfh-warning-bg);
    color: var(--nfh-warning-fg);
}

.nfh-rt-error {
    margin-top: 8px;
}

.nfh-rt-warn .nfh-cw-btn {
    margin-left: 6px;
    text-decoration: none;
}

.nfh-rt-settings .nfh-cw-settings-row + .nfh-cw-settings-row {
    margin-top: 6px;
}

/* Mail templates bar (compose page and faction newsletter) */
/* The mail template bar: Torn's title bar with the pinned templates and the
   buttons, then each open part as a block (STYLEGUIDE.md) */
.nfh-mt {
    margin: 0 0 10px;
}

.nfh-mt > :not(.nfh-cw-bar) {
    margin: 8px 8px 0;
}

.nfh-mt > :not(.nfh-cw-bar):last-child {
    margin-bottom: 8px;
}

.nfh-mt-bar {
    padding: 3px 6px 3px 10px;
}

.nfh-mt-title {
    color: #fff;
    font-weight: bold;
    text-shadow: 0 0 2px rgba(0, 0, 0, 0.65);
}

.nfh-mt-pins {
    display: flex;
    flex: 1 1 200px;
    flex-wrap: wrap;
    gap: 4px;
    min-width: 0;
}

.nfh-mt-chip {
    max-width: 180px;
    overflow: hidden;
    text-overflow: ellipsis;
}

.nfh-mt-badge {
    display: inline-block;
    margin-right: 4px;
    padding: 0 4px;
    border: 1px solid var(--nfh-info-mark);
    border-radius: 3px;
    background: var(--nfh-info-bg);
    color: var(--nfh-info-fg);
    font-size: 10px;
    font-weight: bold;
}

.nfh-mt-confirm,
.nfh-mt-form,
.nfh-mt-help {
    padding: 8px 10px;
    border: 1px solid var(--nfh-block-border);
    border-radius: 5px;
    background: var(--nfh-row-bg);
}

.nfh-mt-confirm,
.nfh-mt-form {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
}

.nfh-mt-form input[type="text"] {
    flex: 1 1 160px;
    min-width: 0;
}

.nfh-mt-note {
    flex-basis: 100%;
}

/* What just happened: a message box in its tone */
.nfh-mt-message {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    padding: 7px 10px;
    border: 1px solid var(--nfh-success-mark);
    border-radius: 5px;
    background: var(--nfh-success-bg);
    color: var(--nfh-success-fg);
}

.nfh-mt-message--warn {
    border-color: var(--nfh-warning-mark);
    background: var(--nfh-warning-bg);
    color: var(--nfh-warning-fg);
    font-weight: bold;
}

.nfh-mt-message--error {
    border-color: var(--nfh-danger-mark);
    background: var(--nfh-danger-bg);
    color: var(--nfh-danger-fg);
    font-weight: bold;
}

.nfh-mt-help ul {
    margin: 4px 0 4px 18px;
    padding: 0;
    list-style: disc;
}

.nfh-mt-help li {
    display: list-item;
}

.nfh-mt-help code,
.nfh-mt-help li code {
    font-family: Consolas, monospace;
    font-weight: bold;
}

.nfh-mt-all {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.nfh-mt-search {
    width: 100%;
    height: 30px;
    box-sizing: border-box;
}

.nfh-mt-section {
    border: 1px solid var(--nfh-block-border);
    border-radius: 5px;
    overflow: hidden;
    background: var(--nfh-row-bg);
}

.nfh-mt-section > .nfh-cw-muted {
    padding: 7px 10px;
}

.nfh-mt-heading {
    display: flex;
    align-items: center;
    min-height: 30px;
    padding: 0 10px;
    border-bottom: 1px solid var(--nfh-sep);
    background: var(--nfh-sub-bg);
    color: var(--nfh-sub-fg);
    font: bold 13px Arial, Helvetica, sans-serif;
}

.nfh-mt-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    padding: 6px 10px;
    border-bottom: 1px solid var(--nfh-sep);
}

.nfh-mt-row:last-child {
    border-bottom: 0;
}

.nfh-mt-name {
    flex: 1 1 140px;
    min-width: 0;
    overflow: hidden;
    font-weight: bold;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.nfh-mt-scope {
    white-space: nowrap;
}

.nfh-mt-foot {
    text-align: right;
}

/* OC items panel (own faction's crimes and armoury pages) */
.nfh-oci {
    margin: 0 0 10px;
}

.nfh-oci-body {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 8px;
}

.nfh-oci-mine a,
.nfh-oci-message a {
    color: inherit;
    text-decoration: underline;
}

.nfh-oci-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 10px;
    min-height: 24px;
    padding: 6px 10px;
    border-bottom: 1px solid var(--nfh-sep);
}

.nfh-oci-row:last-child {
    border-bottom: 0;
}

.nfh-oci-who {
    flex: 0 0 120px;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.nfh-oci-what {
    flex: 1 1 180px;
    min-width: 0;
}

.nfh-oci-foot {
    padding: 6px 10px;
    background: var(--nfh-row-alt-bg);
    font-size: 11px;
}

/* Marks on Torn's armoury rows */
li.nfh-oci-row--need {
    box-shadow: inset 4px 0 0 var(--nfh-warning-mark);
}

li.nfh-oci-row--retrieve {
    box-shadow: inset 4px 0 0 var(--nfh-danger-mark);
}

/* Need / Retrieve tags on Torn's armoury rows (the shared tag's tones) */
.nfh-oci-badge {
    display: inline-block;
    margin-right: 5px;
    padding: 0 6px;
    border: 1px solid;
    border-radius: 4px;
    font-size: 11px;
    font-weight: bold;
    line-height: 16px;
    vertical-align: middle;
}

.nfh-oci-badge--need {
    border-color: var(--nfh-warning-mark);
    background: var(--nfh-warning-bg);
    color: var(--nfh-warning-fg);
}

.nfh-oci-badge--retrieve {
    border-color: var(--nfh-danger-mark);
    background: var(--nfh-danger-bg);
    color: var(--nfh-danger-fg);
}

.nfh-oci-fill {
    clear: both;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    margin: 6px 0 0;
    padding: 4px 6px;
    border-left: none;
}

/* Kick risk on the faction controls Members list */
.nfh-kr-badge {
    margin-left: 6px;
    padding: 0 6px;
    border: 1px solid transparent;
    border-radius: 9px;
    background: none;
    font: 700 11px/16px Arial, Helvetica, sans-serif;
    white-space: nowrap;
    cursor: pointer;
}

.nfh-kr-badge--low {
    width: 8px;
    height: 8px;
    padding: 0;
    border-radius: 50%;
    background-color: #7a7a7a;
    vertical-align: middle;
}

.nfh-kr-badge--elevated {
    border-color: #4a90c2;
    color: #2b6f9e;
}

body.dark-mode .nfh-kr-badge--elevated {
    color: #8cc4ec;
}

.nfh-kr-badge--moderate {
    background-color: #b26a00;
    color: #fff;
}

.nfh-kr-badge--high {
    background-color: #c0392b;
    color: #fff;
}

.nfh-kr-away {
    margin-left: 4px;
    padding: 0 5px;
    border: 1px solid var(--nfh-border);
    border-radius: 9px;
    background: none;
    color: var(--nfh-list-key);
    font: 700 10px/14px Arial, Helvetica, sans-serif;
    white-space: nowrap;
    cursor: pointer;
}

.nfh-kr-away--gone {
    border-color: #b26a00;
    color: #8a5300;
}

body.dark-mode .nfh-kr-away--gone {
    color: #f0b44c;
}

/* The detail under a member's row and the blacklist offer: Torn's title bar,
   then a block of rows (STYLEGUIDE.md) */
.nfh-kr-detail {
    margin: 4px 8px 8px;
}

.nfh-kr-detail-links {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
}

.nfh-kr-body {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 8px;
}

.nfh-kr-block {
    border: 1px solid var(--nfh-block-border);
    border-radius: 5px;
    overflow: hidden;
    background: var(--nfh-row-bg);
}

.nfh-kr-block > * {
    margin: 0;
    padding: 6px 10px;
    border-bottom: 1px solid var(--nfh-sep);
}

.nfh-kr-block > :last-child {
    border-bottom: 0;
}

.nfh-kr-stats,
.nfh-kr-missed {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
}

.nfh-kr-stat--below strong {
    color: var(--nfh-mid);
}

.nfh-kr-change--down {
    color: var(--nfh-mid);
    font-weight: bold;
}

.nfh-kr-change--up {
    color: var(--nfh-good);
    font-weight: bold;
}

/* Under Torn's kick confirmation: a message box */
.nfh-kr-kick {
    margin: 4px 8px 8px;
    font-size: 12px;
    line-height: 16px;
}

.nfh-kr-kick-end {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
    padding: 6px 10px;
}

.nfh-kr-kick-end a:not(.nfh-cw-btn) {
    color: inherit;
    text-decoration: underline;
    white-space: nowrap;
}

/* The reason reads as one sentence, not the message box's separate parts */
.nfh-kr-kick .nfh-kr-reason {
    display: block;
    flex: 1 1 260px;
    min-width: 0;
}

.nfh-kr-offer {
    margin: 0 0 10px;
}

.nfh-kr-offer-body {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 8px 10px;
}

.nfh-kr-offer-body > * {
    padding: 0;
    border: 0;
}

.nfh-kr-field {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.nfh-kr-field > span {
    color: var(--nfh-muted);
}

.nfh-kr-offer-body textarea {
    width: 100%;
    height: auto;
    box-sizing: border-box;
    padding: 5px 7px;
    resize: vertical;
}

/* "Remove them from their crime first", floating on the crimes page */
.nfh-kr-return {
    position: fixed;
    top: 12px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 999998;
    max-width: calc(100vw - 32px);
    margin: 0;
    font-size: 12px;
    line-height: 16px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);
}

.nfh-kr-slot {
    outline: 3px solid var(--nfh-warning-mark);
    outline-offset: 2px;
    box-shadow: 0 0 12px rgba(176, 125, 10, 0.8);
}

.nfh-kr-find-note {
    flex-basis: 100%;
    font-weight: bold;
}

/* Stock signals on Torn's stock market */
/* Stock tracker on Torn's stock market: a panel with Torn's title bar and a
   block of signal lines; the tags use the shared tones */
.nfh-st-bar {
    margin: 0 0 8px;
}

.nfh-st-body {
    padding: 8px;
}

.nfh-st-lines {
    border: 1px solid var(--nfh-block-border);
    border-radius: 5px;
    overflow: hidden;
    background: var(--nfh-row-bg);
}

.nfh-st-lines > div {
    padding: 6px 10px;
    border-bottom: 1px solid var(--nfh-sep);
}

.nfh-st-lines > div:last-child {
    border-bottom: 0;
}

.nfh-st-tags {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 3px;
    margin-left: 6px;
    vertical-align: middle;
}

.nfh-st-tag,
.nfh-st-lot {
    display: inline-block;
    padding: 0 6px;
    border: 1px solid var(--nfh-block-border);
    border-radius: 4px;
    background: var(--nfh-row-bg);
    color: var(--nfh-fg);
    font: bold 11px/16px Arial, Helvetica, sans-serif;
    white-space: nowrap;
}

.nfh-st-tag--buy {
    border-color: var(--nfh-success-mark);
    background: var(--nfh-success-bg);
    color: var(--nfh-success-fg);
}

.nfh-st-tag--sell,
.nfh-st-lot--sell {
    border-color: var(--nfh-danger-mark);
    background: var(--nfh-danger-bg);
    color: var(--nfh-danger-fg);
}

.nfh-st-tag--hold,
.nfh-st-lot--hold,
.nfh-st-lot--other {
    font-weight: normal;
}

.nfh-st-lotline {
    padding: 2px 8px 4px;
    line-height: 16px;
}

/* What to do in an open holding: a block */
.nfh-cw.nfh-st-advice {
    margin: 6px 8px;
    padding: 7px 10px;
    border: 1px solid var(--nfh-block-border);
    background: var(--nfh-row-bg);
    box-shadow: none;
}

.nfh-st-buy strong {
    color: var(--nfh-good);
}

.nfh-st-sell strong {
    color: var(--nfh-low);
}

ul.nfh-st-row--sell,
ul.nfh-st-row--sell + .nfh-st-lotline {
    box-shadow: inset 4px 0 0 var(--nfh-danger-mark);
}

/* Torn's armoury sub-tab the OC items panel sent the member to */
a.ui-tabs-anchor.nfh-oci-tab-hint {
    outline: 2px solid #4caf50;
    outline-offset: -2px;
    animation: nfh-oci-pulse 1.2s ease-in-out 3;
}

@keyframes nfh-oci-pulse {
    50% {
        outline-color: transparent;
    }
}

/* OC fines (features/oc-fines): profile box, shared form, crimes-page modal,
   unpaid banner, and the mail bar's recent fines. */
.nfh-ocf-form {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 8px 10px;
    font-size: 12px;
    line-height: 16px;
    color: var(--nfh-fg);
}

.nfh-ocf-field {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.nfh-ocf-field > span {
    color: var(--nfh-muted);
}

.nfh-ocf-field select,
.nfh-ocf-field textarea {
    width: 100%;
    box-sizing: border-box;
}

.nfh-ocf-field textarea {
    height: auto;
    min-height: 50px;
    padding: 5px 7px;
}

/* What the fine comes to: an info message box */
.nfh-ocf-quote {
    padding: 7px 10px;
    border: 1px solid var(--nfh-info-mark);
    border-radius: 5px;
    background: var(--nfh-info-bg);
    color: var(--nfh-info-fg);
}

.nfh-ocf-error {
    padding: 7px 10px;
    border: 1px solid var(--nfh-danger-mark);
    border-radius: 5px;
    background: var(--nfh-danger-bg);
    color: var(--nfh-danger-fg);
}

.nfh-ocf-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
}

.nfh-ocf-record ul {
    margin: 4px 0 0;
    padding-left: 16px;
    list-style: disc;
}

/* "Fine" under a staff flag: a link-style button */
.nfh-ocf-flag-btn {
    padding: 0;
    border: 0;
    background: none;
    color: var(--nfh-link);
    font: inherit;
    font-size: 11px;
    cursor: pointer;
}

.nfh-ocf-flag-btn:hover {
    text-decoration: underline;
}

/* The floating Give OC fine panel: Torn's title bar (dragged by it), then
   the form in a block */
.nfh-ocf-modal {
    position: fixed;
    right: 16px;
    top: 50%;
    transform: translateY(-50%);
    z-index: 100000;
    width: min(380px, calc(100vw - 32px));
    max-height: calc(100vh - 32px);
    overflow-y: auto;
    border-radius: 5px;
    background: var(--nfh-gutter);
    color: var(--nfh-fg);
    box-shadow: 0 6px 24px rgba(0, 0, 0, 0.45);
    font-size: 12px;
    line-height: 16px;
}

.nfh-ocf-modal--placed {
    right: auto;
    transform: none;
}

.nfh-ocf-modal__head {
    position: sticky;
    top: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 30px;
    padding: 0 0 0 10px;
    background: linear-gradient(180deg, #555 0%, #333 100%);
    color: #fff;
    text-shadow: 0 0 2px rgba(0, 0, 0, 0.65);
    cursor: move;
    touch-action: none;
    user-select: none;
}

.nfh-ocf-modal__head button {
    width: 34px;
    height: 30px;
    border: 0;
    background: transparent;
    color: #e0e0e0;
    font-size: 14px;
    cursor: pointer;
}

.nfh-ocf-modal__body {
    padding: 8px;
}

.nfh-ocf-modal__body > .nfh-ocf-form {
    border: 1px solid var(--nfh-block-border);
    border-radius: 5px;
    background: var(--nfh-row-bg);
}

/* Unpaid OC fine banner: a warning message box (STYLEGUIDE.md) */
.nfh-ocf-banner {
    margin: 0 0 8px;
    font-size: 12px;
    line-height: 16px;
}

.nfh-ocf-banner__how {
    white-space: pre-line;
}

.nfh-ocf-banner__end {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 10px;
}

.nfh-ocf-banner__end a {
    color: inherit;
    text-decoration: underline;
    white-space: nowrap;
}

.nfh-ocf-banner__end button {
    padding: 4px;
    border: 0;
    background: transparent;
    color: inherit;
    font-size: 14px;
    cursor: pointer;
}

.nfh-mt-options {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 14px;
    padding: 7px 10px;
    border: 1px solid var(--nfh-block-border);
    border-radius: 5px;
    background: var(--nfh-row-bg);
}

.nfh-mt-option {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    cursor: pointer;
}

.nfh-mt-fines {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    padding: 7px 10px;
    border: 1px solid var(--nfh-block-border);
    border-radius: 5px;
    background: var(--nfh-row-bg);
}

.nfh-mt-fines .nfh-mt-heading {
    min-height: 0;
    padding: 0 4px 0 0;
    border: 0;
    background: none;
    font-size: 12px;
}

.nfh-mt-chip--fine {
    border-color: var(--nfh-danger-mark);
}

.nfh-mt-chip--match {
    font-weight: bold;
}

/* Under each name in Torn's "not currently participating" box (staff): the
   member's OC level and how long since their last crime */
.nfh-oc-idle {
    display: flex;
    justify-content: center;
    gap: 3px;
    margin-top: 4px;
    font-size: 10px;
    font-weight: 700;
    line-height: 14px;
    white-space: nowrap;
}

.nfh-oc-idle-level,
.nfh-oc-idle-time {
    padding: 0 4px;
    border-radius: 3px;
    color: #ffffff;
    cursor: help;
}

.nfh-oc-idle-level {
    background-color: #6a3d9a;
}

.nfh-oc-idle-time--ok {
    background-color: #5f6368;
}

.nfh-oc-idle-time--warn {
    background-color: #8a5300;
}

.nfh-oc-idle-time--alert {
    background-color: #b71c1c;
}

/* @nuke-only */
/* Recruiting scores: Applications page and "Score this page" */
.nfh-rs-slot {
    display: inline-flex;
    align-items: center;
    margin-left: 6px;
    vertical-align: middle;
    font: 11px/16px Arial, Helvetica, sans-serif;
    white-space: nowrap;
}

/* A score badge is a tag (STYLEGUIDE.md): the composite in its tone, then
   kick safety and the other sub-scores */
.nfh-rs-badge,
.nfh-rs-action {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 0 6px;
    border: 1px solid var(--nfh-block-border);
    border-radius: 4px;
    background: var(--nfh-row-bg);
    color: var(--nfh-fg);
    font: inherit;
    cursor: pointer;
}

.nfh-rs-badge:hover,
.nfh-rs-action:hover {
    filter: brightness(1.1);
}

.nfh-rs-c {
    font-size: 12px;
    font-weight: bold;
}

.nfh-rs-sub {
    color: var(--nfh-muted);
}

.nfh-rs-sub--ks {
    padding: 0 4px;
    border-radius: 3px;
    background: var(--nfh-label-bg);
    font-weight: bold;
}

.nfh-rs--good {
    color: var(--nfh-good);
}

.nfh-rs--mid {
    color: var(--nfh-mid);
}

.nfh-rs--low {
    color: var(--nfh-low);
}

.nfh-rs-sub.nfh-rs--good,
.nfh-rs-sub.nfh-rs--mid,
.nfh-rs-sub.nfh-rs--low {
    font-weight: bold;
}

.nfh-rs-note {
    color: var(--nfh-muted);
}

/* A badge's reasons, opened under its row: a block */
.nfh-cw.nfh-rs-detail {
    position: relative;
    margin: 4px 8px 8px;
    padding: 8px 34px 8px 10px;
    border: 1px solid var(--nfh-block-border);
    background: var(--nfh-row-bg);
    box-shadow: none;
    white-space: normal;
    text-align: left;
}

.nfh-rs-detail .nfh-rs-close {
    position: absolute;
    top: 6px;
    right: 6px;
    padding: 0 6px;
}

.nfh-rs-detail-note {
    margin-bottom: 6px;
}

.nfh-rs-bar-body {
    padding: 8px;
}

.nfh-rs-bar-status {
    min-width: 0;
}

.nfh-rs-auto-end {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 10px;
}

/* Long lists, and the phone layout: the composite and kick safety only. */
.nfh-rs-slot--compact .nfh-rs-sub:not(.nfh-rs-sub--ks) {
    display: none;
}

@media (max-width: 784px) {
    .nfh-rs-sub:not(.nfh-rs-sub--ks) {
        display: none;
    }
}

/* A slot on its own line under a row (Applications at phone width). */
.nfh-rs-slot--line {
    display: flex;
    margin: 0;
    padding: 2px 8px 5px 30px;
}

/* "Auto-score each page" on the score bar */
.nfh-rs-auto {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
    cursor: pointer;
}

.nfh-rs-auto input {
    margin: 0;
}

/* Players someone tried to recruit lately (Hall of Fame, player search): the
   row is tinted in the "tried" purple, stronger the more recent, with a tag. */
.nfh-rs-tried-row {
    --nfh-rs-tried-mix: 100%;
    background-image: linear-gradient(
        color-mix(in srgb, var(--nfh-tried-bg) var(--nfh-rs-tried-mix), transparent),
        color-mix(in srgb, var(--nfh-tried-bg) var(--nfh-rs-tried-mix), transparent)
    ) !important;
    box-shadow: inset 4px 0 0 color-mix(in srgb, var(--nfh-tried-mark) var(--nfh-rs-tried-mix), transparent);
}

.nfh-rs-tried-row--week {
    --nfh-rs-tried-mix: 100%;
}

.nfh-rs-tried-row--month {
    --nfh-rs-tried-mix: 75%;
}

.nfh-rs-tried-row--quarter {
    --nfh-rs-tried-mix: 50%;
}

.nfh-rs-tried-row--half {
    --nfh-rs-tried-mix: 30%;
}

.nfh-rs-tried {
    display: inline-block;
    margin-left: 6px;
    padding: 0 6px;
    border: 1px solid var(--nfh-tried-mark);
    border-radius: 4px;
    background: var(--nfh-tried-bg);
    color: var(--nfh-tried-fg);
    font: 11px/15px Arial, Helvetica, sans-serif;
    white-space: nowrap;
    vertical-align: middle;
    cursor: help;
}

.nfh-rs-tried--quarter,
.nfh-rs-tried--half {
    border-style: dashed;
}
/* @end-nuke-only */

/* "No OC" chip beside My Faction in Torn's sidebar (oc-hint/) */
#nav-faction [class*="areaRow"]:has(> .nfh-oc-hint) {
    position: relative;
}

.nfh-oc-hint {
    position: absolute;
    top: 50%;
    right: 6px;
    transform: translateY(-50%);
    padding: 1px 6px;
    border: 1px solid currentColor;
    border-radius: 9px;
    font-size: 10px;
    line-height: 14px;
    font-weight: 600;
    white-space: nowrap;
    text-decoration: none;
    pointer-events: auto;
}

.nfh-oc-hint:hover {
    text-decoration: none;
    filter: brightness(1.1);
}

.nfh-oc-hint--quiet {
    color: var(--nfh-list-key);
    border-color: var(--nfh-border);
}

.nfh-oc-hint--warn {
    color: #8a5200;
    background-color: #fff3d6;
    border-color: #e0a030;
}

body.dark-mode .nfh-oc-hint--warn {
    color: #ffc966;
    background-color: rgba(224, 160, 48, 0.15);
    border-color: #b07a1c;
}

/* Phone layout: a dot on the menu button that opens the sidebar. */
#fly-out-menu-button:has(> .nfh-oc-hint-dot) {
    position: relative;
}

.nfh-oc-hint-dot {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: #e0a030;
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35);
    pointer-events: none;
}

[class*="area-mobile"] .nfh-oc-hint__age {
    display: none;
}

/* OC spawn plan for staff, on Torn's spawn buttons and under the spawner (organized-crimes/spawn-plan.js) */
[class*="spawnDifficulty___"]:has(> .nfh-oc-plan-badge) {
    position: relative;
}

.nfh-oc-plan-badge {
    position: absolute;
    top: -6px;
    right: -6px;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    border-radius: 8px;
    font: 700 10px/16px Arial, Helvetica, sans-serif;
    text-align: center;
    color: #fff;
    pointer-events: none;
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.4);
}

.nfh-oc-plan-badge--spawn {
    background-color: #d9822b;
}

.nfh-oc-plan-badge--quiet {
    background-color: #8a8a8a;
}

.nfh-oc-plan-badge--ok {
    background-color: #3c8d40;
}

/* The spawn plan panel: Torn's title bar, then blocks (STYLEGUIDE.md) */
.nfh-oc-plan {
    margin: 8px 0 6px;
    border-radius: 5px;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
    background: var(--nfh-gutter);
    color: var(--nfh-fg);
    font: 12px/16px Arial, Helvetica, sans-serif;
}

.nfh-oc-plan__head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 10px;
    min-height: 30px;
    padding: 0 10px;
    background: linear-gradient(180deg, #555 0%, #333 100%);
    color: #fff;
}

.nfh-oc-plan__head strong {
    text-shadow: 0 0 2px rgba(0, 0, 0, 0.65);
}

.nfh-oc-plan__head .nfh-oc-plan__muted {
    color: #c8c8c8;
}

.nfh-oc-plan__body {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 8px;
}

.nfh-oc-plan__list {
    border: 1px solid var(--nfh-block-border);
    border-radius: 5px;
    overflow: hidden;
    background: var(--nfh-row-bg);
}

.nfh-oc-plan__muted {
    color: var(--nfh-muted);
    font-weight: normal;
}

.nfh-oc-plan__empty {
    padding: 7px 10px;
}

.nfh-oc-plan__row + .nfh-oc-plan__row {
    border-top: 1px solid var(--nfh-sep);
}

.nfh-oc-plan__row > summary {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 2px 10px;
    padding: 7px 10px;
    cursor: pointer;
    list-style: none;
}

.nfh-oc-plan__row > summary::-webkit-details-marker {
    display: none;
}

.nfh-oc-plan__row > summary::after {
    content: "\u25B8";
    margin-left: auto;
    color: var(--nfh-muted);
}

.nfh-oc-plan__row[open] > summary::after {
    content: "\u25BE";
}

.nfh-oc-plan__symbol {
    width: 14px;
    text-align: center;
    font-weight: bold;
    color: var(--nfh-muted);
}

.nfh-oc-plan__name {
    min-width: 78px;
    font-weight: bold;
}

/* The verdict is a tag in the shared tones */
.nfh-oc-plan__verdict {
    display: inline-flex;
    align-items: center;
    padding: 1px 7px;
    border: 1px solid var(--nfh-block-border);
    border-radius: 4px;
    background: var(--nfh-row-bg);
    font-size: 11px;
    font-weight: bold;
    line-height: 14px;
}

.nfh-oc-plan__verdict--spawn {
    border-color: var(--nfh-warning-mark);
    background: var(--nfh-warning-bg);
    color: var(--nfh-warning-fg);
}

.nfh-oc-plan__verdict--ok {
    border-color: var(--nfh-success-mark);
    background: var(--nfh-success-bg);
    color: var(--nfh-success-fg);
}

.nfh-oc-plan__verdict--wait,
.nfh-oc-plan__row--quiet .nfh-oc-plan__verdict {
    color: var(--nfh-muted);
}

.nfh-oc-plan__summary {
    color: var(--nfh-muted);
}

.nfh-oc-plan__why {
    margin: 0;
    padding: 6px 10px 8px 34px;
    border-top: 1px solid var(--nfh-sep);
    background: var(--nfh-row-alt-bg);
    color: var(--nfh-muted);
    list-style: disc;
}

.nfh-oc-plan__why li {
    display: list-item;
    margin: 2px 0;
}

.nfh-oc-plan__risks > summary {
    color: var(--nfh-fg);
}

.nfh-oc-plan__grading {
    padding: 7px 10px;
    border: 1px solid var(--nfh-block-border);
    border-radius: 5px;
    background: var(--nfh-row-bg);
    color: var(--nfh-muted);
    font-size: 11px;
}

/* The verdict is a flex tag, which drops the space before this. */
.nfh-oc-plan__for {
    margin-left: 0.3em;
    font-weight: normal;
    font-size: 11px;
}

/* ---- Feature tours (features/tours/) ---- */

/* The step card: a panel beside the element it explains, or in the middle. */
.nfh-tour-host {
    z-index: 100001;
    width: min(340px, calc(100vw - 16px));
    overflow: visible;
}

.nfh-tour-host .nfh-tour {
    margin: 0;
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.45);
}

.nfh-tour-host .nfh-panel__title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}

.nfh-tour-host .nfh-panel__tools {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
}

.nfh-tour__count {
    font-size: 11px;
    font-weight: normal;
    color: #e0e0e0;
}

.nfh-tour__block {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-bottom: 8px;
    color: var(--nfh-fg);
    background: var(--nfh-row-bg);
    font-size: 12px;
    line-height: 17px;
}

.nfh-tour__block > :not(.nfh-block__head):not(.nfh-tour__media) {
    margin: 0 8px;
}

.nfh-tour__text p {
    margin: 0 0 6px;
}

.nfh-tour__text p:last-child {
    margin-bottom: 0;
}

.nfh-tour__text ul,
.nfh-tour__text ol {
    margin: 0 0 6px;
    padding-left: 18px;
}

.nfh-tour__text li {
    display: list-item;
    list-style: disc;
}

.nfh-tour__text ol li {
    list-style: decimal;
}

.nfh-tour__text a {
    color: var(--nfh-link);
}

.nfh-tour__media {
    display: block;
    width: 100%;
    height: auto;
    max-height: 220px;
    object-fit: contain;
    background: var(--nfh-label-bg);
}

.nfh-tour__changed {
    margin: 8px 8px 0;
}

.nfh-tour__changed p {
    margin: 4px 0 0;
}

.nfh-tour__nav {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 8px;
}

.nfh-tour__nav .torn-btn {
    margin-left: auto;
}

.nfh-tour__hint {
    font-size: 11px;
    color: var(--nfh-muted);
}

/* The element the step is about. */
.nfh-tour-ring {
    position: fixed;
    z-index: 100000;
    border: 2px solid var(--nfh-info-mark);
    border-radius: 6px;
    box-shadow: 0 0 0 4px rgba(29, 138, 133, 0.25);
    pointer-events: none;
}

/* Phones and TornPDA: a sheet along the bottom. */
.nfh-tour-host--sheet {
    left: 8px !important;
    right: 8px;
    /* Clear of the chat and settings icons along the bottom. */
    bottom: 52px;
    top: auto !important;
    width: auto;
    max-height: 60vh;
    overflow: auto;
}

/* A tour whose step is on another page: one line in the bottom left. */
.nfh-tour-host--away {
    left: 8px;
    bottom: 8px;
    width: min(420px, calc(100vw - 16px));
}

.nfh-tour-host--away .nfh-msg {
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
}

/* The row at the top of Torn's sidebar while something is new. */
.nfh-tours-row {
    margin: 4px 0;
}

.nfh-tours-chip {
    display: flex;
    width: 100%;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    min-height: 24px;
    padding: 2px 8px;
    border: 1px solid var(--nfh-info-mark);
    border-radius: 5px;
    background: var(--nfh-info-bg);
    color: var(--nfh-info-fg);
    font: inherit;
    font-size: 11px;
    line-height: 16px;
    text-align: left;
    cursor: pointer;
}

.nfh-tours-chip:hover,
.nfh-tours-chip:focus-visible {
    filter: brightness(1.08);
}

.nfh-tours-chip__name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.nfh-tours-chip__count {
    font-weight: bold;
    white-space: nowrap;
}

/* The list of tours. */
.nfh-tours-dialog {
    width: min(520px, 100%);
    max-height: calc(100vh - 32px);
    overflow: auto;
}

.nfh-tours-dialog .nfh-panel__title {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.nfh-tours-list {
    margin: 0;
    padding: 0;
    list-style: none;
}

.nfh-tours-list__item {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 8px;
    background: var(--nfh-row-bg);
    color: var(--nfh-fg);
    border-top: 1px solid var(--nfh-sep);
    font-size: 12px;
    line-height: 16px;
}

.nfh-tours-list__item:first-child {
    border-top: 0;
}

.nfh-tours-list__summary,
.nfh-tours-list__note {
    color: var(--nfh-fg);
}

.nfh-tours-list__note p {
    margin: 0;
}

.nfh-tours-list__actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
}

.nfh-tours-settings__row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    min-height: 30px;
    padding: 2px 8px;
    background: var(--nfh-row-bg);
    color: var(--nfh-fg);
    font-size: 12px;
    border-top: 1px solid var(--nfh-sep);
}

.nfh-tours-settings__status {
    color: var(--nfh-muted);
}

/* Picking a tour step's element for the site's tour editor (tours/picker.js). */
.nfh-tour-picker {
    top: 8px;
    left: 50%;
    z-index: 100002;
    width: min(560px, calc(100vw - 16px));
    margin: 0;
    transform: translateX(-50%);
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.45);
}

.nfh-tour-picker__actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 8px;
}

.nfh-tour-picker__hover {
    flex: 1 1 200px;
    min-width: 0;
    overflow: hidden;
    color: var(--nfh-fg);
    font-family: monospace;
    font-size: 11px;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.nfh-tour-ring--pick {
    z-index: 100001;
    border-style: dashed;
    border-color: var(--nfh-warning-mark);
    box-shadow: 0 0 0 3px rgba(176, 125, 10, 0.25);
}
`;

  // src/main.js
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
    if (hasNativeStorage()) initStorage().then(start3);
    else start3();
  }
  function start3() {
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
