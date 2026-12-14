/**
 * @file src/i18n/index.js
 * Public barrel for the V20 lightweight i18n & overridable world lexicon system.
 */

export {
  DEFAULT_LEXICON,
  LEXICON_LEGACY_ALIASES,
} from './lexicon.js';

export { ZH_CN_MESSAGES } from './locales/zh-CN.js';
export { EN_US_MESSAGES } from './locales/en-US.js';

export {
  SUPPORTED_LOCALES,
  DEFAULT_LOCALE,
  interpolateTemplate,
  I18nService,
  createI18nService,
  defaultI18n,
  t,
  resolveTerm,
  setLocale,
  getLocale,
  registerMessages,
  registerLexiconOverrides,
} from './I18nService.js';
