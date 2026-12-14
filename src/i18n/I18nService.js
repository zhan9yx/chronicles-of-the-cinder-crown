/**
 * @file src/i18n/I18nService.js
 * Lightweight, zero-dependency i18n & overridable world lexicon runtime.
 * Supports zh-CN / en-US (plus arbitrary runtime locale packs), `{param}` interpolation,
 * legacy ID alias resolution, and single-place rename overrides.
 */

import { DEFAULT_LEXICON, LEXICON_LEGACY_ALIASES } from './lexicon.js';
import { ZH_CN_MESSAGES } from './locales/zh-CN.js';
import { EN_US_MESSAGES } from './locales/en-US.js';

export const SUPPORTED_LOCALES = Object.freeze(['zh-CN', 'en-US']);
export const DEFAULT_LOCALE = 'zh-CN';

export function interpolateTemplate(template, params = null) {
  if (typeof template !== 'string') return String(template ?? '');
  if (!params || typeof params !== 'object') return template;
  return template.replace(/\{([a-zA-Z0-9_.-]+)\}/g, (match, key) => {
    if (Object.prototype.hasOwnProperty.call(params, key) && params[key] !== undefined && params[key] !== null) {
      return String(params[key]);
    }
    return match;
  });
}

export class I18nService {
  /**
   * @param {object} [options]
   * @param {string} [options.locale='zh-CN']
   * @param {string} [options.fallbackLocale='zh-CN']
   */
  constructor(options = {}) {
    this._locale = typeof options.locale === 'string' && options.locale.trim() ? options.locale.trim() : DEFAULT_LOCALE;
    this._fallbackLocale =
      typeof options.fallbackLocale === 'string' && options.fallbackLocale.trim()
        ? options.fallbackLocale.trim()
        : DEFAULT_LOCALE;

    /** @type {Map<string, Map<string, string>>} */
    this._catalogs = new Map();
    /** @type {Map<string, Record<string, string>>} */
    this._lexicon = new Map();
    /** @type {Map<string, string>} */
    this._aliases = new Map();
    /** @type {Set<(locale: string) => void>} */
    this._listeners = new Set();

    this.registerMessages('zh-CN', ZH_CN_MESSAGES);
    this.registerMessages('en-US', EN_US_MESSAGES);
    this.registerLexiconEntries(DEFAULT_LEXICON);
    for (const [alias, canonical] of Object.entries(LEXICON_LEGACY_ALIASES)) {
      this._aliases.set(alias, canonical);
    }
  }

  getLocale() {
    return this._locale;
  }

  setLocale(nextLocale) {
    if (typeof nextLocale !== 'string' || !nextLocale.trim()) {
      throw new TypeError('I18nService.setLocale requires a non-empty locale string');
    }
    const normalized = nextLocale.trim();
    if (normalized === this._locale) return false;
    this._locale = normalized;
    for (const listener of Array.from(this._listeners)) {
      try {
        listener(normalized);
      } catch (_err) {
        // Ignore subscriber failure
      }
    }
    return true;
  }

  onLocaleChange(listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('I18nService.onLocaleChange requires a function');
    }
    this._listeners.add(listener);
    let active = true;
    return () => {
      if (!active) return;
      active = false;
      this._listeners.delete(listener);
    };
  }

  registerMessages(locale, messages = {}) {
    if (typeof locale !== 'string' || !locale.trim()) return;
    if (!messages || typeof messages !== 'object') return;
    let bucket = this._catalogs.get(locale);
    if (!bucket) {
      bucket = new Map();
      this._catalogs.set(locale, bucket);
    }
    for (const [key, val] of Object.entries(messages)) {
      if (typeof val === 'string') {
        bucket.set(key, val);
      }
    }
  }

  registerLexiconEntries(entries = {}) {
    if (!entries || typeof entries !== 'object') return;
    for (const [termId, locales] of Object.entries(entries)) {
      if (!locales || typeof locales !== 'object') continue;
      const existing = this._lexicon.get(termId) || {};
      this._lexicon.set(termId, { ...existing, ...locales });
    }
  }

  registerLexiconAlias(alias, canonicalTermId) {
    if (typeof alias === 'string' && typeof canonicalTermId === 'string' && alias.trim() && canonicalTermId.trim()) {
      this._aliases.set(alias.trim(), canonicalTermId.trim());
    }
  }

  /**
   * Look up a localized UI/gameplay message with optional `{param}` interpolation
   * and fallback chain: active locale -> fallback locale -> explicit fallback -> key.
   */
  t(key, params = null, fallback = null) {
    if (typeof key !== 'string' || !key) return fallback ?? '';
    const activeBucket = this._catalogs.get(this._locale);
    if (activeBucket && activeBucket.has(key)) {
      return interpolateTemplate(activeBucket.get(key), params);
    }
    const fallbackBucket = this._catalogs.get(this._fallbackLocale);
    if (fallbackBucket && fallbackBucket.has(key)) {
      return interpolateTemplate(fallbackBucket.get(key), params);
    }
    if (typeof fallback === 'string') {
      return interpolateTemplate(fallback, params);
    }
    return key;
  }

  /**
   * Resolve a world lexicon term (or legacy alias) in the requested or active locale.
   */
  resolveTerm(termOrAlias, options = {}) {
    if (typeof termOrAlias !== 'string' || !termOrAlias.trim()) return options.fallback ?? '';
    const raw = termOrAlias.trim();
    const canonical = this._aliases.get(raw) || this._aliases.get(raw.toLowerCase()) || raw;
    const entry = this._lexicon.get(canonical);
    if (!entry) {
      return options.fallback ?? raw;
    }
    const loc = options.locale || this._locale;
    if (typeof entry[loc] === 'string') return entry[loc];
    if (typeof entry[this._fallbackLocale] === 'string') return entry[this._fallbackLocale];
    const firstVal = Object.values(entry).find((v) => typeof v === 'string');
    return firstVal ?? (options.fallback ?? raw);
  }

  hasKey(key, locale = this._locale) {
    return Boolean(this._catalogs.get(locale)?.has(key));
  }

  hasTerm(termOrAlias) {
    if (typeof termOrAlias !== 'string') return false;
    const raw = termOrAlias.trim();
    const canonical = this._aliases.get(raw) || this._aliases.get(raw.toLowerCase()) || raw;
    return this._lexicon.has(canonical);
  }

  listSupportedLocales() {
    return Array.from(this._catalogs.keys());
  }

  snapshot() {
    return {
      locale: this._locale,
      fallbackLocale: this._fallbackLocale,
      messageKeyCount: this._catalogs.get(this._locale)?.size ?? 0,
      lexiconTermCount: this._lexicon.size,
      legacyAliasCount: this._aliases.size,
    };
  }
}

export function createI18nService(options = {}) {
  return new I18nService(options);
}

export const defaultI18n = new I18nService();

export function t(key, params = null, fallback = null) {
  return defaultI18n.t(key, params, fallback);
}

export function resolveTerm(termOrAlias, options = {}) {
  return defaultI18n.resolveTerm(termOrAlias, options);
}

export function setLocale(nextLocale) {
  return defaultI18n.setLocale(nextLocale);
}

export function getLocale() {
  return defaultI18n.getLocale();
}

export function registerMessages(locale, messages) {
  return defaultI18n.registerMessages(locale, messages);
}

export function registerLexiconOverrides(entries) {
  return defaultI18n.registerLexiconEntries(entries);
}
