/**
 * @file src/ui/hud/TitleMenuView.js
 * Commercial CRPG 5-Item Title Screen Menu View (WP-04-03 / W6-B7a / W8-B6-04).
 *
 * Replaces legacy launch button clutter, dev-architecture brag badges, and hardcoded
 * Mill Gorge starter-funnel epigraphs with a clean, restrained formal CRPG title
 * presentation wired to `src/i18n/index.js` and optional `ProfileRosterStore` summaries.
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
 * zero hardcoded Mill Gorge funnel copy, opaque brass and charcoal surfaces without GPU glass filters.
 */

import { t } from '../../i18n/index.js';

export const DEFAULT_OPEN_WORLD_EPIGRAPH_ZH =
  '四城一港灯火长明，携旅人名册踏入自由疆域与精选纪元。';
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
    iconKey: 'icon_scroll',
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
    iconKey: 'icon_book',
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
    iconKey: 'icon_close',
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
        `旅人名册：已登记 ${characterCount} 名角色 | ${worldCount} 个世界`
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

  let continueSubtitleZh = '';
  if (isScanningSaves) {
    continueSubtitleZh = t('title.scanning_saves', {}, '正在检查存档...');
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
      '最近存档校验异常，请从读取存档检查或恢复备份'
    );
  }

  const rosterSummary = resolveTitleRosterSummary(config);

  return {
    isScanningSaves,
    hasValidSave,
    continueEnabled: hasValidSave && !isScanningSaves,
    defaultFocusAction,
    showExitItem,
    continueSubtitleZh,
    recentSaveSummary: recentSummary,
    rosterSummary,
    errorBannerZh: typeof config.loadErrorBannerZh === 'string' ? config.loadErrorBannerZh.trim() : '',
  };
}

/**
 * Renders crisp inline heraldic SVG icon markup (24x24 viewBox, stroke-width 1.5, 0 GPU glass filters).
 */
function renderTitleCrestSvg(iconKey) {
  const paths = {
    icon_crown: '<path d="M4 18h16M5 15l2-8 5 4 5-4 2 8H5Z"/>',
    icon_scroll: '<path d="M7 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 3-2Zm1 5h8m-8 4h6"/>',
    icon_sword: '<path d="M14.5 4.5 19.5 9.5 9 20H4v-5L14.5 4.5ZM12 7l5 5"/>',
    icon_book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22.5V5.5Zm0 14A2.5 2.5 0 0 1 6.5 17H20"/>',
    icon_gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.4 1.4m10 10 1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
    icon_close: '<path d="M9 4H5v16h4m6-12 4 4-4 4m4-4H9"/>',
    icon_roster: '<circle cx="9" cy="8" r="3"/><path d="M4 18a5 5 0 0 1 10 0M16 6h4m-4 4h4m-4 4h3"/>',
  };
  const body = paths[iconKey] || paths.icon_crown;
  return `<svg class="v20-title-glyph" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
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
 *   default epigraphs (such as `src/main.js:1677`) with a concise, Mill-Gorge-free
 *   i18n grand open-world epigraph.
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
  const epigraphHtml = epigraph ? `<p class="title-epigraph">${escapeHtml(epigraph)}</p>` : '';

  const rosterSummary = menuState.rosterSummary;
  const rosterBadgeHtml = rosterSummary.visible
    ? `<div
        class="v20-title-roster-badge tabular-nums"
        data-title-roster-badge="1"
        data-roster-profile-id="${escapeHtml(rosterSummary.profileId || '')}"
        data-roster-characters="${rosterSummary.characterCount}"
        data-roster-worlds="${rosterSummary.worldCount}"
      >${renderIcon('icon_roster')}<span>${escapeHtml(rosterSummary.badgeLabelZh)}</span></div>`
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

  const baseItems = config.enableMultiplayer === true
    ? [
        STANDARD_TITLE_MENU_ITEMS[0],
        STANDARD_TITLE_MENU_ITEMS[1],
        STANDARD_TITLE_MENU_ITEMS[2],
        MULTIPLAYER_TITLE_MENU_ITEM,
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
            ${renderIcon(item.iconKey)}
            <span class="v20-title-btn-label">${escapeHtml(localizedLabel)}</span>
          </span>
          ${subtitleHtml}
        </button>`;
    })
    .join('');

  const errorBannerHtml = menuState.errorBannerZh
    ? `<div class="v20-title-load-error" data-title-error-banner="1" role="alert">${escapeHtml(menuState.errorBannerZh)}</div>`
    : '';

  const navAriaLabel = t('title.nav_aria', {}, '主菜单');

  return `
    <div class="title-left-column v20-title-standard-shell" data-title-menu-root="1" data-continue-enabled="${menuState.continueEnabled ? 'true' : 'false'}">
      <div class="title-crest-row">
        ${renderIcon('icon_crown')}
        <span>${escapeHtml(gameSubtitle)}</span>
        <span class="title-crest-line"></span>
      </div>
      <h1 class="title-main-zh">${escapeHtml(gameTitle)}</h1>
      ${epigraphHtml}
      ${rosterBadgeHtml}
      ${errorBannerHtml}
      <nav class="title-menu-blades v20-standard-five-menu" aria-label="${escapeHtml(navAriaLabel)}">
        ${buttonsHtml}
      </nav>
      <div class="title-version-mark tabular-nums" data-title-version-badge="1">${escapeHtml(versionLabel)}</div>
    </div>
  `;
}

export function getTitleMenuStylesCss() {
  return `
    .v20-title-standard-shell {
      max-width: 440px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .v20-title-roster-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      align-self: flex-start;
      padding: 5px 12px;
      border-radius: 6px;
      border: 1px solid #7C613E;
      background: #171A1D;
      color: #E2B86C;
      font-size: 12px;
      font-weight: 600;
      line-height: 1.35;
      box-sizing: border-box;
    }
    .v20-standard-five-menu {
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: 100%;
    }
    .v20-title-menu-btn {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
      gap: 3px;
      width: 100%;
      min-height: 44px;
      padding: 8px 16px;
      border-radius: 6px;
      border: 1px solid #96734B;
      background: #191D20;
      color: #EFE6D3;
      cursor: pointer;
      text-align: left;
      box-sizing: border-box;
    }
    .v20-title-menu-btn.is-default-focus:not(.is-disabled) {
      border-color: #E2B86C;
      background: #24292C;
    }
    .v20-title-menu-btn.is-disabled,
    .v20-title-menu-btn:disabled {
      opacity: 0.45;
      border-color: #4c463d;
      background: #131618;
      color: #847e74;
      cursor: not-allowed;
    }
    .v20-title-btn-main {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-size: 15px;
      font-weight: 700;
      white-space: nowrap;
    }
    .v20-title-continue-meta {
      font-size: 12px;
      color: #C1B8A5;
      padding-left: 30px;
    }
    .v20-title-load-error {
      padding: 8px 12px;
      border-radius: 6px;
      border: 1px solid #E08170;
      background: #281615;
      color: #EFE6D3;
      font-size: 13px;
    }
  `;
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
  renderStandardTitleMenuHtml,
  getTitleMenuStylesCss,
};
