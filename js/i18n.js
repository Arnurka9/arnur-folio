/**
 * Safe wrapper around window.localStorage for persisting visitor language.
 * Never throws in privacy-restricted or storage-disabled browsers.
 */
export class StorageService {
  constructor(storageKey = "site_lang") {
    this.storageKey = storageKey;
    this.availabilityCache = null;
  }

  /**
   * Checks localStorage availability once per instance (writing a single probe
   * only when not yet determined) instead of probing on every read/write.
   * @returns {boolean}
   */
  isAvailable() {
    if (this.availabilityCache !== null) {
      return this.availabilityCache;
    }

    try {
      if (typeof window === "undefined" || !window.localStorage) {
        this.availabilityCache = false;
        return false;
      }
      const probeKey = `${this.storageKey}__probe`;
      window.localStorage.setItem(probeKey, "1");
      window.localStorage.removeItem(probeKey);
      this.availabilityCache = true;
      return true;
    } catch {
      this.availabilityCache = false;
      return false;
    }
  }

  /**
   * Reads saved language preference without mutating storage.
   * @returns {string|null}
   */
  getSavedLang() {
    try {
      return window.localStorage ? window.localStorage.getItem(this.storageKey) : null;
    } catch {
      return null;
    }
  }

  /**
   * Saves selected language preference directly inside try/catch.
   * @param {string} lang
   */
  saveLang(lang) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(this.storageKey, lang);
      }
    } catch {
      // Ignore quota or storage security restrictions gracefully.
    }
  }
}

const DEFAULT_FALLBACK_NOTICE =
  "Could not load the selected language bundle. Displaying default English text.";
const SCROLL_ANCHOR_HEADER_OFFSET = 72;

const LANG_PREFIX_MAP = [
  ["kk", "kk"],
  ["kz", "kk"],
  ["ru", "ru"],
  ["en", "en"],
];

const DOM_BINDINGS = [
  { attr: "data-i18n", apply: (el, value) => { el.textContent = value; } },
  { attr: "data-i18n-alt", apply: (el, value) => { el.setAttribute("alt", value); } },
  { attr: "data-i18n-aria", apply: (el, value) => { el.setAttribute("aria-label", value); } },
  { attr: "data-i18n-placeholder", apply: (el, value) => { el.setAttribute("placeholder", value); } },
];

/**
 * Manages client-side trilingual state (kk / ru / en), bundle caching,
 * race-safe fetching, and textContent-only DOM localization.
 */
export class I18nManager {
  constructor() {
    this.currentLang = "en";
    this.supportedLangs = ["kk", "ru", "en"];
    this.cache = new Map();
    this.storage = new StorageService("site_lang");
    this.activeBundle = null;
    this.requestSeq = 0;
    this.listeners = new Set();
    this.langButtons = [];
    this.statusEl = null;
    this.metaDescEl = null;
    this.anchorCandidates = [];
    this.boundElements = new Map();
  }

  /**
   * Normalizes UI / legacy tags (e.g., "KZ", "kk-KZ") strictly to kk | ru | en.
   * @param {string|null|undefined} rawLang
   * @returns {string}
   */
  normalizeLang(rawLang) {
    if (typeof rawLang !== "string") {
      return "en";
    }
    const code = rawLang.trim().toLowerCase();
    for (const [prefix, target] of LANG_PREFIX_MAP) {
      if (code === prefix || code.startsWith(`${prefix}-`)) {
        return target;
      }
    }
    return "en";
  }

  /**
   * Caches DOM references, binds language switcher buttons, and loads initial language.
   * @returns {Promise<void>}
   */
  async init() {
    this.langButtons = Array.from(document.querySelectorAll(".lang-btn[data-lang]"));
    this.statusEl = document.getElementById("i18n-status");
    this.metaDescEl = document.querySelector('meta[name="description"]');
    this.anchorCandidates = Array.from(document.querySelectorAll("main section[id], footer"));

    for (const { attr } of DOM_BINDINGS) {
      this.boundElements.set(attr, Array.from(document.querySelectorAll(`[${attr}]`)));
    }

    for (const btn of this.langButtons) {
      btn.addEventListener("click", () => {
        const targetLang = btn.dataset.lang;
        if (targetLang) {
          this.setLanguage(targetLang);
        }
      });
    }

    const saved = this.storage.getSavedLang();
    const initialLang = saved ? this.normalizeLang(saved) : "en";
    await this.setLanguage(initialLang, { persist: false });
  }

  /**
   * Registers a callback invoked after language translations are applied.
   * @param {(lang: string, bundle: Object|null) => void} callback
   */
  onChange(callback) {
    if (typeof callback === "function") {
      this.listeners.add(callback);
    }
  }

  /**
   * Switches active language in-place while keeping the visible reading section aligned.
   * @param {string} lang
   * @param {{ persist?: boolean }} [options]
   * @returns {Promise<void>}
   */
  async setLanguage(lang, options = {}) {
    const { persist = true } = options;
    const normalized = this.normalizeLang(lang);
    const requestId = ++this.requestSeq;

    try {
      const bundle = await this.loadBundle(normalized);
      if (requestId !== this.requestSeq) {
        return;
      }

      const anchor = persist ? this.findScrollAnchor() : null;

      this.currentLang = normalized;
      this.activeBundle = bundle;
      this.applyTranslations(bundle);
      this.clearStatusNotice();

      if (anchor) {
        const delta = anchor.el.getBoundingClientRect().top - anchor.top;
        if (Math.abs(delta) >= 1) {
          window.scrollBy({ top: delta, behavior: "instant" });
        }
      }

      if (persist) {
        this.storage.saveLang(normalized);
      }
    } catch {
      if (requestId !== this.requestSeq) {
        return;
      }
      await this.handleFetchFailure(normalized);
    }
  }

  /**
   * Fetches and caches a UTF-8 translation bundle from ./data/{lang}.json.
   * @param {string} lang
   * @returns {Promise<Object>}
   */
  async loadBundle(lang) {
    const normalized = this.normalizeLang(lang);
    if (this.cache.has(normalized)) {
      return this.cache.get(normalized);
    }

    const response = await fetch(`./data/${normalized}.json`, {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} loading ${normalized}.json`);
    }

    const bundle = await response.json();
    if (!bundle || typeof bundle !== "object") {
      throw new Error(`Invalid translation bundle for ${normalized}`);
    }

    this.cache.set(normalized, bundle);
    return bundle;
  }

  /**
   * Captures the visible section closest to the top of the viewport so
   * language changes keep the reader's current section aligned in place.
   * @returns {{ el: Element, top: number }|null}
   */
  findScrollAnchor() {
    if (window.scrollY <= 0) {
      return null;
    }
    const candidates =
      this.anchorCandidates.length > 0
        ? this.anchorCandidates
        : document.querySelectorAll("main section[id], footer");

    let best = null;
    let bestDistance = Infinity;
    for (const el of candidates) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < SCROLL_ANCHOR_HEADER_OFFSET) {
        continue;
      }
      const distance = Math.abs(rect.top - SCROLL_ANCHOR_HEADER_OFFSET);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = { el, top: rect.top };
      }
    }
    return best;
  }

  /**
   * Applies bundle strings to DOM nodes strictly via textContent and safe attributes.
   * @param {Object} bundle
   */
  applyTranslations(bundle) {
    const langCode = this.normalizeLang(bundle.langCode || this.currentLang);
    document.documentElement.lang = langCode;

    if (typeof bundle.pageTitle === "string" && bundle.pageTitle) {
      document.title = bundle.pageTitle;
    }

    if (typeof bundle.metaDescription === "string" && bundle.metaDescription) {
      const metaDesc = this.metaDescEl || document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute("content", bundle.metaDescription);
      }
    }

    for (const { attr, apply } of DOM_BINDINGS) {
      const elements = this.boundElements.get(attr) || document.querySelectorAll(`[${attr}]`);
      for (const el of elements) {
        const value = this.resolveKey(bundle, el.getAttribute(attr));
        if (typeof value === "string") {
          apply(el, value);
        }
      }
    }

    this.syncLanguageButtons(langCode);
    this.notifyListeners(langCode, bundle);
  }

  /**
   * Translates a dot-delimited key using the active bundle with English fallback.
   * @param {string} key
   * @returns {string}
   */
  t(key) {
    const activeVal = this.resolveKey(this.activeBundle, key);
    if (typeof activeVal === "string") {
      return activeVal;
    }

    const fallbackVal = this.resolveKey(this.cache.get("en"), key);
    return typeof fallbackVal === "string" ? fallbackVal : "";
  }

  /**
   * @param {Object|null|undefined} bundle
   * @param {string|null} key
   * @returns {string|undefined}
   */
  resolveKey(bundle, key) {
    if (!bundle || !key) {
      return undefined;
    }
    let cursor = bundle;
    for (const part of key.split(".")) {
      if (cursor && typeof cursor === "object" && part in cursor) {
        cursor = cursor[part];
      } else {
        return undefined;
      }
    }
    return typeof cursor === "string" ? cursor : undefined;
  }

  /**
   * @param {string} activeLang
   */
  syncLanguageButtons(activeLang) {
    for (const btn of this.langButtons) {
      const isSelected = this.normalizeLang(btn.dataset.lang) === activeLang;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
    }
  }

  /**
   * @param {string} failedLang
   */
  async handleFetchFailure(failedLang) {
    this.currentLang = "en";

    if (failedLang !== "en") {
      try {
        const enBundle = await this.loadBundle("en");
        this.activeBundle = enBundle;
        this.applyTranslations(enBundle);
        this.showStatusNotice(this.t("errors.i18nFetchFailed") || DEFAULT_FALLBACK_NOTICE);
        return;
      } catch {
        // Fall through to preserve static English DOM fallback.
      }
    }

    document.documentElement.lang = "en";
    this.syncLanguageButtons("en");
    this.showStatusNotice(this.t("errors.i18nFetchFailed") || DEFAULT_FALLBACK_NOTICE);
    this.notifyListeners("en", this.activeBundle);
  }

  /**
   * @param {string} message
   */
  showStatusNotice(message) {
    if (!this.statusEl) {
      return;
    }
    this.statusEl.textContent = message;
    this.statusEl.hidden = false;
  }

  clearStatusNotice() {
    if (!this.statusEl) {
      return;
    }
    this.statusEl.textContent = "";
    this.statusEl.hidden = true;
  }

  /**
   * @param {string} lang
   * @param {Object|null} bundle
   */
  notifyListeners(lang, bundle) {
    for (const cb of this.listeners) {
      cb(lang, bundle);
    }
  }
}
