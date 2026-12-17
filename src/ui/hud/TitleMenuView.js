import { THEME_IMPORT } from '../design/ThemeLink.js';
import { crownMark } from '../design/CrownMark.js';
/**
 * @file src/ui/hud/TitleMenuView.js
 * Commercial CRPG 5-Item Title Screen Menu View (WP-04-03 / W6-B7a / W8-B6-04 / L10-1).
 *
 * Tactile Hand-Bound Leather, Hammered-Bronze Filigree & Crimson Wax Seal Title Presentation
 * wired to `src/i18n/index.js` and optional `ProfileRosterStore` summaries.
 *
 * Canonical 5-Item Menu:
 *   1. 继续旅途 / 继续游戏 (continue_game) - Explicitly disabled when no valid recent save exists;
 *                                           clicking when disabled NEVER hides title or starts a new game.
 *   2. 新的开始 / 新游戏   (new_game)      - Routes exclusively into the 4-Step Character Creation Wizard.
 *   3. 读取存档           (load_save)     - Opens the Save Browser without mutating world state.
 *   4. 设置               (open_settings) - Opens the Settings panel.
 *   5. 退出游戏 / 退出     (exit_game)     - Requests clean application exit.
 *
 * Hygiene: Zero Unicode emoji, zero spaced middle-dots, zero architecture jargon,
 * zero hardcoded Mill Gorge funnel copy, opaque oiled-walnut leather & hammered-bronze
 * surfaces with zero glass haze or gaussian filters.
 */

import { t } from '../../i18n/index.js';

export const DEFAULT_OPEN_WORLD_EPIGRAPH_ZH =
  '四城一港灯火长明，万境山海待君行旅。';
export const LEGACY_EPIGRAPH_MAX_CHARS = 55;

const DEFAULT_PORTABLE_PROFILE_STORAGE_KEY =
  'cinder_crown_v20_portable::profile::prof_default_local';

export const STANDARD_TITLE_MENU_ITEMS = Object.freeze([
  Object.freeze({
    id: 'continue_game',
    legacyCmd: 'continue_save',
    i18nKey: 'title.continue_game',
    fallbackI18nKey: 'title.continue',
    labelZh: '继续旅途',
    iconKey: 'icon_compass',
    requiresValidSave: true,
  }),
  Object.freeze({
    id: 'new_game',
    legacyCmd: 'new_game',
    i18nKey: 'title.start_new',
    fallbackI18nKey: 'title.newGame',
    labelZh: '新的开始',
    iconKey: 'icon_sword',
    requiresValidSave: false,
  }),
  Object.freeze({
    id: 'load_save',
    legacyCmd: 'open_load_save',
    i18nKey: 'title.load_save',
    fallbackI18nKey: 'title.loadSave',
    labelZh: '读取存档',
    iconKey: 'icon_ledger',
    requiresValidSave: false,
  }),
  Object.freeze({
    id: 'open_settings',
    legacyCmd: 'open_settings',
    i18nKey: 'title.settings',
    fallbackI18nKey: 'title.settings',
    labelZh: '设置',
    iconKey: 'icon_gear',
    requiresValidSave: false,
  }),
  Object.freeze({
    id: 'exit_game',
    legacyCmd: 'exit_game',
    i18nKey: 'title.exit_game',
    fallbackI18nKey: 'title.quit',
    labelZh: '退出游戏',
    iconKey: 'icon_door',
    requiresValidSave: false,
  }),
]);

const MULTIPLAYER_TITLE_MENU_ITEM = Object.freeze({
  id: 'multiplayer',
  legacyCmd: 'open_multiplayer',
  i18nKey: 'title.multiplayer',
  fallbackI18nKey: 'title.multiplayer',
  labelZh: '多人联机',
  iconKey: 'icon_crown',
  requiresValidSave: false,
});

const WORLD_OPTIONS_TITLE_MENU_ITEM = Object.freeze({
  id: 'world_options',
  legacyCmd: 'open_world_options',
  i18nKey: 'title.world_options',
  fallbackI18nKey: 'title.worldOptions',
  labelZh: '世界选项',
  iconKey: 'icon_sliders',
  requiresValidSave: false,
});

function escapeHtml(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasExplicitTrueFlag(value, key) {
  if (!isPlainObject(value)) return false;
  const desc = Object.getOwnPropertyDescriptor(value, key);
  return Boolean(
    desc &&
      desc.enumerable &&
      Object.prototype.hasOwnProperty.call(desc, 'value') &&
      desc.value === true
  );
}

function nonNegativeIntOrZero(value) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}

function tryReadCachedLocalProfile(config = {}) {
  if (config.disableAutoLocalRosterScan === true) return null;
  try {
    const storage =
      config.localStorage !== undefined
        ? config.localStorage
        : typeof globalThis !== 'undefined' && globalThis.localStorage
          ? globalThis.localStorage
          : null;
    if (!storage || typeof storage.getItem !== 'function') return null;
    const raw = storage.getItem(DEFAULT_PORTABLE_PROFILE_STORAGE_KEY);
    if (typeof raw !== 'string' || !raw.trim()) return null;
    const parsed = JSON.parse(raw);
    return isPlainObject(parsed) ? parsed : null;
  } catch (_err) {
    return null;
  }
}

/**
 * Resolves the localized display label for a Title Screen menu button via `t()`.
 */
export function resolveTitleMenuItemLabel(item) {
  if (!item || typeof item !== 'object') return '';
  const secondaryFallback = item.fallbackI18nKey
    ? t(item.fallbackI18nKey, {}, item.labelZh || '')
    : item.labelZh || '';
  return item.i18nKey
    ? t(item.i18nKey, {}, secondaryFallback)
    : secondaryFallback;
}

/**
 * Normalizes optional local ProfileRosterStore summary counts for Title Screen display.
 * Gracefully hides the badge when no profile or zero characters/worlds are registered,
 * unless `config.showEmptyRosterBadge === true`.
 */
export function resolveTitleRosterSummary(config = {}) {
  const summarySrc = isPlainObject(config.rosterSummary)
    ? config.rosterSummary
    : isPlainObject(config.rosterSnapshot)
      ? config.rosterSnapshot
      : null;
  const profileSrc = isPlainObject(config.profile)
    ? config.profile
    : isPlainObject(summarySrc?.profile)
      ? summarySrc.profile
      : !summarySrc
        ? tryReadCachedLocalProfile(config)
        : null;

  const profileId =
    (typeof summarySrc?.profileId === 'string' && summarySrc.profileId.trim()) ||
    (typeof profileSrc?.profileId === 'string' && profileSrc.profileId.trim()) ||
    null;

  const displayName =
    (typeof summarySrc?.displayName === 'string' && summarySrc.displayName.trim()) ||
    (typeof profileSrc?.displayName === 'string' && profileSrc.displayName.trim()) ||
    '';

  const characterCount =
    summarySrc?.characterCount !== undefined
      ? nonNegativeIntOrZero(summarySrc.characterCount)
      : summarySrc?.passportCount !== undefined
        ? nonNegativeIntOrZero(summarySrc.passportCount)
        : Array.isArray(summarySrc?.passports)
          ? summarySrc.passports.length
          : Array.isArray(profileSrc?.passportIds)
            ? profileSrc.passportIds.length
            : 0;

  const worldCount =
    summarySrc?.worldCount !== undefined
      ? nonNegativeIntOrZero(summarySrc.worldCount)
      : Array.isArray(summarySrc?.worlds)
        ? summarySrc.worlds.length
        : Array.isArray(profileSrc?.worldIds)
          ? profileSrc.worldIds.length
          : 0;

  const hasRegisteredEntries = characterCount > 0 || worldCount > 0;
  const visible = Boolean(config.showEmptyRosterBadge) || hasRegisteredEntries;

  const badgeLabelZh = visible
    ? t(
        'title.roster_summary_badge',
        { characters: characterCount, worlds: worldCount },
        `已登记 ${characterCount} 名角色 | ${worldCount} 个世界`
      )
    : '';

  return {
    hasRoster: Boolean(profileId) || hasRegisteredEntries,
    visible,
    profileId,
    displayName,
    characterCount,
    worldCount,
    badgeLabelZh,
  };
}

/**
 * Non-mutating async helper reading a Title Screen roster summary from `ProfileRosterStore`.
 * Never creates empty placeholder profiles on disk when no profile exists yet.
 */
export async function loadTitleRosterSummary(rosterStore, options = {}) {
  if (!rosterStore || typeof rosterStore.getProfile !== 'function') {
    return resolveTitleRosterSummary({});
  }
  const preferredId =
    typeof options.profileId === 'string' && options.profileId.trim()
      ? options.profileId.trim()
      : 'prof_default_local';

  let profile = null;
  const directRes = await rosterStore.getProfile(preferredId);
  if (directRes?.ok && isPlainObject(directRes.profile)) {
    profile = directRes.profile;
  } else if (typeof rosterStore.listProfiles === 'function') {
    const listed = await rosterStore.listProfiles();
    if (listed?.ok && Array.isArray(listed.profiles) && listed.profiles.length > 0) {
      profile = listed.profiles[0];
    }
  }

  if (!profile) {
    return resolveTitleRosterSummary({
      showEmptyRosterBadge: Boolean(options.showEmptyRosterBadge),
      disableAutoLocalRosterScan: true,
    });
  }

  return resolveTitleRosterSummary({
    profile,
    showEmptyRosterBadge: Boolean(options.showEmptyRosterBadge),
  });
}

/**
 * Resolves the normalized Title Screen save availability, roster summary, and focus target state.
 * Never infers `hasValidSave = true` from unverified storage keys while a scan is in flight.
 */
export function resolveTitleMenuState(config = {}) {
  const isScanningSaves = Boolean(config.isScanningSaves);
  const recentSummary =
    config.recentSaveSummary && typeof config.recentSaveSummary === 'object'
      ? config.recentSaveSummary
      : null;

  let hasValidSave = false;
  if (!isScanningSaves) {
    if (recentSummary) {
      hasValidSave =
        recentSummary.exists !== false &&
        recentSummary.corrupted !== true &&
        recentSummary.checksumVerified !== false &&
        Boolean(recentSummary.slotId);
    } else if (config.hasSave !== undefined) {
      hasValidSave = Boolean(config.hasSave);
    }
  }

  const defaultFocusAction = hasValidSave ? 'continue_game' : 'new_game';
  const showExitItem = config.hideExitButton !== true;
  const showWorldOptionsItem = hasExplicitTrueFlag(config, 'enableWorldOptions');

  let continueSubtitleZh = '';
  if (isScanningSaves) {
    continueSubtitleZh = t('title.scanning_saves', {}, '检索存档中...');
  } else if (hasValidSave && recentSummary) {
    const parts = [];
    if (recentSummary.heroName) parts.push(String(recentSummary.heroName).trim());
    if (Number.isFinite(Number(recentSummary.level))) parts.push(`Lv.${Number(recentSummary.level)}`);
    if (recentSummary.regionName) parts.push(String(recentSummary.regionName).trim());
    continueSubtitleZh = parts.join(' | ');
  } else if (!hasValidSave && config.corruptedSaveDetected) {
    continueSubtitleZh = t(
      'title.corrupted_save_hint',
      {},
      '存档校验异常，请从读取存档恢复'
    );
  }

  const rosterSummary = resolveTitleRosterSummary(config);

  return {
    isScanningSaves,
    hasValidSave,
    continueEnabled: hasValidSave && !isScanningSaves,
    defaultFocusAction,
    showExitItem,
    showWorldOptionsItem,
    continueSubtitleZh,
    recentSaveSummary: recentSummary,
    rosterSummary,
    errorBannerZh: typeof config.loadErrorBannerZh === 'string' ? config.loadErrorBannerZh.trim() : '',
  };
}

/**
 * Renders a sculpted circular hammered-bronze close medallion with crisp inline SVG cross.
 * Strictly zero `[Esc]` text.
 */
export function renderTitleCloseMedallionHtml({
  attrName = 'data-title-close',
  attrValue = '1',
  extraClass = '',
  label = '关闭',
} = {}) {
  const cls = ['crpg-close-medallion', extraClass].filter(Boolean).join(' ');
  const safeLabel = escapeHtml(label);
  const safeAttrName = String(attrName || 'data-title-close').replace(/[^a-zA-Z0-9_-]/g, '');
  return `<button type="button" class="${cls}" ${safeAttrName}="${escapeHtml(attrValue)}" aria-label="${safeLabel}" title="${safeLabel}"><svg class="crpg-close-cross" viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg></button>`;
}

/**
 * Renders crisp inline heraldic SVG emblems for the Title Screen (24x24 viewBox, stroke-width 1.6).
 * Includes dedicated sword, compass, ledger, gear, door, crown, and wax-seal roster glyphs.
 */
function renderTitleCrestSvg(iconKey) {
  const paths = {
    icon_crown:
      '<path d="M4 18.5h16" /><path d="M5 15.5l1.6-8.2 5.4 4.1 5.4-4.1 1.6 8.2H5Z" /><circle cx="12" cy="5.2" r="1.1" fill="currentColor" stroke="none" />',
    icon_compass:
      '<circle cx="12" cy="12" r="8.2" /><path d="M12 3.8v2.2M12 18v2.2M3.8 12H6M18 12h2.2" /><path d="M15.4 8.6l-2.1 4.7-4.7 2.1 2.1-4.7 4.7-2.1Z" />',
    icon_scroll:
      '<circle cx="12" cy="12" r="8.2" /><path d="M12 3.8v2.2M12 18v2.2M3.8 12H6M18 12h2.2" /><path d="M15.4 8.6l-2.1 4.7-4.7 2.1 2.1-4.7 4.7-2.1Z" />',
    icon_sword:
      '<path d="M18.8 4.2l1 1-9.6 9.6-1.8.8.8-1.8L18.8 4.2Z" /><path d="M9.6 11.4l3 3" /><path d="M7.8 16.2l-3.2 3.2" /><circle cx="4.3" cy="19.7" r="1" fill="currentColor" stroke="none" />',
    icon_ledger:
      '<path d="M5.5 3.8h12.2a1.8 1.8 0 0 1 1.8 1.8v12.8a1.8 1.8 0 0 1-1.8 1.8H6.8A2.3 2.3 0 0 1 4.5 18V5.6a1.8 1.8 0 0 1 1-1.8Z" /><path d="M8.5 3.8v16.4M11.5 8.5h4.8M11.5 12h4.2" /><path d="M15.2 16.2v4.6l-1.5-1.2-1.5 1.2v-4.6" />',
    icon_book:
      '<path d="M5.5 3.8h12.2a1.8 1.8 0 0 1 1.8 1.8v12.8a1.8 1.8 0 0 1-1.8 1.8H6.8A2.3 2.3 0 0 1 4.5 18V5.6a1.8 1.8 0 0 1 1-1.8Z" /><path d="M8.5 3.8v16.4M11.5 8.5h4.8M11.5 12h4.2" />',
    icon_gear:
      '<circle cx="12" cy="12" r="3.2" /><path d="M12 3.2v2.4M12 18.4v2.4M3.2 12h2.4M18.4 12h2.4M5.8 5.8l1.7 1.7M16.5 16.5l1.7 1.7M18.2 5.8l-1.7 1.7M7.5 16.5l-1.7 1.7" /><circle cx="12" cy="12" r="6.4" stroke-dasharray="2.5 2.5" />',
    icon_door:
      '<path d="M6 20V7.5C6 4.8 8.3 3.5 11.2 3.5h1.6C15.7 3.5 18 4.8 18 7.5V20" /><path d="M4.2 20h15.6" /><path d="M11.8 12h7M16.4 9.6 18.8 12l-2.4 2.4" />',
    icon_close:
      '<path d="M6 20V7.5C6 4.8 8.3 3.5 11.2 3.5h1.6C15.7 3.5 18 4.8 18 7.5V20" /><path d="M4.2 20h15.6" /><path d="M11.8 12h7M16.4 9.6 18.8 12l-2.4 2.4" />',
    icon_roster:
      '<path d="M6.5 4.5h11v15h-11Z" /><circle cx="12" cy="9.4" r="2.1" /><path d="M9 15.5a3.2 3.2 0 0 1 6 0" />',
    icon_sliders:
      '<path d="M4.5 7h15M4.5 12h15M4.5 17h15" /><circle cx="9" cy="7" r="1.9" fill="currentColor" stroke="none" /><circle cx="15" cy="12" r="1.9" fill="currentColor" stroke="none" /><circle cx="10.5" cy="17" r="1.9" fill="currentColor" stroke="none" />',
  };
  const body = paths[iconKey] || paths.icon_crown;
  return `<svg class="v20-title-glyph" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

function renderHeraldicCrestDividerSvg() {
  return '<svg class="crpg-title-crest-svg" viewBox="0 0 260 16" width="260" height="16" fill="none" aria-hidden="true"><path d="M8 8H106M154 8H252" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.75" /><path d="M130 2L140 8L130 14L120 8L130 2Z" stroke="currentColor" stroke-width="1.35" /><path d="M111 8L116 5L120 8L116 11L111 8ZM140 8L144 5L149 8L144 11L140 8Z" fill="currentColor" fill-opacity="0.72" /><circle cx="130" cy="8" r="2" fill="currentColor" /><circle cx="8" cy="8" r="1.6" fill="currentColor" /><circle cx="252" cy="8" r="1.6" fill="currentColor" /></svg>';
}

function renderMenuChevronSvg() {
  return '<svg class="crpg-title-chevron-svg" viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true"><path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" /></svg>';
}

function sanitizeVersionBadge(rawLabel) {
  if (typeof rawLabel !== 'string') return '';
  const trimmed = rawLabel.trim();
  if (!trimmed) return '';
  if (/契约架构|单一权威状态|零玻璃拟态|微体素/.test(trimmed)) {
    return '';
  }
  return trimmed;
}

/**
 * Sanitizes Title Screen epigraph text:
 * - Strips legacy architecture self-praise tokens.
 * - Replaces legacy hardcoded `"碎石水车峡谷"` / `"水车峡谷"` or bloated (> 55 chars)
 *   default epigraphs with a concise, Mill-Gorge-free 1-line open-world epigraph.
 * - Preserves short, valid custom epigraphs passed explicitly by callers or unit tests.
 */
export function sanitizeTitleEpigraph(rawEpigraph, options = {}) {
  if (typeof rawEpigraph !== 'string') {
    return options.fallbackWhenEmpty
      ? t('title.epigraph_open_world', {}, DEFAULT_OPEN_WORLD_EPIGRAPH_ZH)
      : '';
  }
  const trimmed = rawEpigraph.trim();
  if (!trimmed) {
    return options.fallbackWhenEmpty
      ? t('title.epigraph_open_world', {}, DEFAULT_OPEN_WORLD_EPIGRAPH_ZH)
      : '';
  }
  if (/契约架构|单一权威状态|零玻璃拟态|微体素/.test(trimmed)) {
    return '';
  }
  if (
    trimmed.includes('碎石水车峡谷') ||
    trimmed.includes('水车峡谷') ||
    Array.from(trimmed).length > LEGACY_EPIGRAPH_MAX_CHARS
  ) {
    return t('title.epigraph_open_world', {}, DEFAULT_OPEN_WORLD_EPIGRAPH_ZH);
  }
  return trimmed;
}

/**
 * Renders the unified commercial CRPG 5-item Title Screen HTML.
 */
export function renderStandardTitleMenuHtml(config = {}, options = {}) {
  const menuState = resolveTitleMenuState(config);
  const renderIcon =
    typeof options.renderIcon === 'function' ? options.renderIcon : renderTitleCrestSvg;

  const epigraph = sanitizeTitleEpigraph(config.epigraph, {
    fallbackWhenEmpty: Boolean(config.showDefaultEpigraph),
  });
  const epigraphHtml = epigraph
    ? `<p class="title-epigraph crpg-title-epigraph">${escapeHtml(epigraph)}</p>`
    : '';

  const rosterSummary = menuState.rosterSummary;
  const rosterBadgeHtml = rosterSummary.visible
    ? `<div
        class="v20-title-roster-badge crpg-title-roster-medallion tabular-nums"
        data-title-roster-badge="1"
        data-roster-profile-id="${escapeHtml(rosterSummary.profileId || '')}"
        data-roster-characters="${rosterSummary.characterCount}"
        data-roster-worlds="${rosterSummary.worldCount}"
      >
        <span class="crpg-wax-seal crpg-title-roster-seal" aria-hidden="true">${renderIcon('icon_roster')}</span>
        <span class="crpg-title-roster-counts">
          <span class="crpg-title-roster-chip">已登记 ${rosterSummary.characterCount} 名角色</span>
          <span class="crpg-title-roster-sep" aria-hidden="true"></span>
          <span class="crpg-title-roster-chip">${rosterSummary.worldCount} 个世界</span>
        </span>
      </div>`
    : '';

  const gameTitle = t('game.title', {}, t('app.title', {}, '烬冠之门'));
  const gameSubtitle = t(
    'game.subtitle',
    {},
    t('app.subtitle', {}, 'Chronicles of the Cinder Crown')
  );
  const versionLabel =
    sanitizeVersionBadge(config.versionLabel) ||
    t('game.version_badge', {}, t('app.versionLabel', { version: '1.0' }, 'v1.0'));

  const showMultiplayer = hasExplicitTrueFlag(config, 'enableMultiplayer');
  const showWorldOptions = menuState.showWorldOptionsItem === true;
  const baseItems =
    showMultiplayer || showWorldOptions
      ? [
          STANDARD_TITLE_MENU_ITEMS[0],
          STANDARD_TITLE_MENU_ITEMS[1],
          STANDARD_TITLE_MENU_ITEMS[2],
          ...(showMultiplayer ? [MULTIPLAYER_TITLE_MENU_ITEM] : []),
          ...(showWorldOptions ? [WORLD_OPTIONS_TITLE_MENU_ITEM] : []),
          STANDARD_TITLE_MENU_ITEMS[3],
          STANDARD_TITLE_MENU_ITEMS[4],
        ]
      : STANDARD_TITLE_MENU_ITEMS;

  const visibleItems = baseItems.filter(
    (item) => item.id !== 'exit_game' || menuState.showExitItem
  );

  const buttonsHtml = visibleItems
    .map((item) => {
      const isContinue = item.id === 'continue_game';
      const isDisabled = isContinue && !menuState.continueEnabled;
      const isDefaultFocus = menuState.defaultFocusAction === item.id;
      const cls = [
        'brass-menu-blade',
        'v20-title-menu-btn',
        'crpg-title-blade',
        isDefaultFocus ? 'is-default-focus' : '',
        isDisabled ? 'is-disabled' : '',
      ]
        .filter(Boolean)
        .join(' ');

      const subtitleHtml =
        isContinue && menuState.continueSubtitleZh
          ? `<small class="v20-title-continue-meta">${escapeHtml(menuState.continueSubtitleZh)}</small>`
          : '';

      const localizedLabel = resolveTitleMenuItemLabel(item);

      return `
        <button
          type="button"
          class="${cls}"
          data-title-action="${item.id}"
          data-title-cmd="${item.legacyCmd}"
          ${isDisabled ? 'disabled aria-disabled="true"' : ''}
        >
          <span class="v20-title-btn-main">
            <span class="crpg-title-btn-emblem" aria-hidden="true">${renderIcon(item.iconKey)}</span>
            <span class="crpg-title-btn-text-col">
              <span class="v20-title-btn-label">${escapeHtml(localizedLabel)}</span>
              ${subtitleHtml}
            </span>
          </span>
          <span class="crpg-title-btn-chevron" aria-hidden="true">${renderMenuChevronSvg()}</span>
        </button>`;
    })
    .join('');

  const errorBannerHtml = menuState.errorBannerZh
    ? `<div class="v20-title-load-error crpg-title-error-plaque" data-title-error-banner="1" role="alert">${escapeHtml(menuState.errorBannerZh)}</div>`
    : '';

  const optionalCloseHtml = config.showCloseButton === true
    ? `<div class="crpg-title-close-anchor">${renderTitleCloseMedallionHtml({ attrName: 'data-title-close', attrValue: '1' })}</div>`
    : '';

  const navAriaLabel = t('title.nav_aria', {}, '主菜单');

  return `
    <div class="title-left-column v20-title-standard-shell crpg-title-heraldic-shell" data-title-menu-root="1" data-continue-enabled="${menuState.continueEnabled ? 'true' : 'false'}">
      <div class="cc-sunwash" aria-hidden="true"></div>
      <div class="cc-sparks" aria-hidden="true"><i></i><i></i><i></i></div>
      ${optionalCloseHtml}
      <div class="crpg-title-heraldic-header">
        <div class="crpg-title-crest-divider crpg-title-crest-divider--top" data-title-crest-divider="top" aria-hidden="true">
          ${crownMark()}
        </div>
        <div class="title-crest-row crpg-title-subtitle-row">

          <span class="crpg-title-sub-en">${escapeHtml(gameSubtitle)}</span>

        </div>
        <h1 class="title-main-zh crpg-title-wordmark">${escapeHtml(gameTitle)}</h1>
        <div class="crpg-title-crest-divider crpg-title-crest-divider--bottom" data-title-crest-divider="bottom" aria-hidden="true">
          ${renderHeraldicCrestDividerSvg()}
        </div>
      </div>
      ${epigraphHtml}
      ${errorBannerHtml}
      <nav class="title-menu-blades v20-standard-five-menu" aria-label="${escapeHtml(navAriaLabel)}">
        ${buttonsHtml}
      </nav>
      <div class="crpg-title-footer-row">
        ${rosterBadgeHtml}
        <span class="crpg-title-footer-rule" aria-hidden="true"></span>
        <div class="title-version-mark crpg-title-version-plaque tabular-nums" data-title-version-badge="1">${escapeHtml(versionLabel)}</div>
      </div>
    </div>
  `;
}

// Legacy standalone consumers load the same theme as the client.
export function getTitleMenuStylesCss() {
  return THEME_IMPORT;
}

export default {
  DEFAULT_OPEN_WORLD_EPIGRAPH_ZH,
  LEGACY_EPIGRAPH_MAX_CHARS,
  STANDARD_TITLE_MENU_ITEMS,
  resolveTitleMenuItemLabel,
  resolveTitleRosterSummary,
  loadTitleRosterSummary,
  sanitizeTitleEpigraph,
  resolveTitleMenuState,
  renderTitleCloseMedallionHtml,
  renderStandardTitleMenuHtml,
  getTitleMenuStylesCss,
};
