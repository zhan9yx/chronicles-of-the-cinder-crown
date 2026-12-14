/**
 * @file src/ui/hud/TitleMenuView.js
 * Commercial CRPG 5-Item Title Screen Menu View (WP-04-03).
 *
 * Replaces the 5 fragmented legacy launch buttons (`踏入峡谷`, `缔造旅人身世`,
 * `四步精细创角`, `续写旧卷`, `界铭与卷宗密文`) and eliminates world-rebuilding
 * title seed drawers.
 *
 * Canonical 5-Item Menu:
 *   1. 继续游戏 (continue_game) - Explicitly disabled when no valid recent save exists;
 *                                 clicking when disabled NEVER hides title or starts a new game.
 *   2. 新游戏   (new_game)      - Routes exclusively into the 4-Step Character Creation Wizard.
 *   3. 读取存档 (load_save)     - Opens the Save Browser without mutating world state.
 *   4. 设置     (open_settings) - Opens the Settings panel.
 *   5. 退出     (exit_game)     - Requests clean application exit.
 *
 * Hygiene: Zero Unicode emoji, zero spaced middle-dots, opaque brass and charcoal surfaces without GPU glass filters.
 */

import { t } from '../../i18n/index.js';

export const STANDARD_TITLE_MENU_ITEMS = Object.freeze([
  Object.freeze({
    id: 'continue_game',
    legacyCmd: 'continue_save',
    labelZh: '继续游戏',
    iconKey: 'icon_scroll',
    requiresValidSave: true,
  }),
  Object.freeze({
    id: 'new_game',
    legacyCmd: 'new_game',
    labelZh: '新游戏',
    iconKey: 'icon_sword',
    requiresValidSave: false,
  }),
  Object.freeze({
    id: 'load_save',
    legacyCmd: 'open_load_save',
    labelZh: '读取存档',
    iconKey: 'icon_book',
    requiresValidSave: false,
  }),
  Object.freeze({
    id: 'open_settings',
    legacyCmd: 'open_settings',
    labelZh: '设置',
    iconKey: 'icon_gear',
    requiresValidSave: false,
  }),
  Object.freeze({
    id: 'exit_game',
    legacyCmd: 'exit_game',
    labelZh: '退出',
    iconKey: 'icon_close',
    requiresValidSave: false,
  }),
]);

function escapeHtml(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Resolves the normalized Title Screen save availability and focus target state.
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
    continueSubtitleZh = '正在检查存档...';
  } else if (hasValidSave && recentSummary) {
    const parts = [];
    if (recentSummary.heroName) parts.push(String(recentSummary.heroName).trim());
    if (Number.isFinite(Number(recentSummary.level))) parts.push(`Lv.${Number(recentSummary.level)}`);
    if (recentSummary.regionName) parts.push(String(recentSummary.regionName).trim());
    continueSubtitleZh = parts.join(' | ');
  } else if (!hasValidSave && config.corruptedSaveDetected) {
    continueSubtitleZh = '最近存档校验异常，请从读取存档检查或恢复备份';
  }

  return {
    isScanningSaves,
    hasValidSave,
    continueEnabled: hasValidSave && !isScanningSaves,
    defaultFocusAction,
    showExitItem,
    continueSubtitleZh,
    recentSaveSummary: recentSummary,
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
  };
  const body = paths[iconKey] || paths.icon_crown;
  return `<svg class="v20-title-glyph" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

/**
 * Renders the unified commercial CRPG 5-item Title Screen HTML.
 */
export function renderStandardTitleMenuHtml(config = {}, options = {}) {
  const menuState = resolveTitleMenuState(config);
  const renderIcon =
    typeof options.renderIcon === 'function' ? options.renderIcon : renderTitleCrestSvg;

  const epigraph = typeof config.epigraph === 'string' ? config.epigraph.trim() : '';
  const epigraphHtml = epigraph ? `<p class="title-epigraph">${escapeHtml(epigraph)}</p>` : '';
  const versionLabel = config.versionLabel || t('app.versionLabel', { version: '1.0' });

  const visibleItems = STANDARD_TITLE_MENU_ITEMS.filter(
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
            <span class="v20-title-btn-label">${escapeHtml(item.labelZh)}</span>
          </span>
          ${subtitleHtml}
        </button>`;
    })
    .join('');

  const errorBannerHtml = menuState.errorBannerZh
    ? `<div class="v20-title-load-error" data-title-error-banner="1" role="alert">${escapeHtml(menuState.errorBannerZh)}</div>`
    : '';

  return `
    <div class="title-left-column v20-title-standard-shell" data-title-menu-root="1" data-continue-enabled="${menuState.continueEnabled ? 'true' : 'false'}">
      <div class="title-crest-row">
        ${renderIcon('icon_crown')}
        <span>Chronicles of the Cinder Crown</span>
        <span class="title-crest-line"></span>
      </div>
      <h1 class="title-main-zh">烬 冠 之 门</h1>
      ${epigraphHtml}
      ${errorBannerHtml}
      <nav class="title-menu-blades v20-standard-five-menu" aria-label="主菜单">
        ${buttonsHtml}
      </nav>
      <div class="title-version-mark tabular-nums">${escapeHtml(versionLabel)}</div>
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
  STANDARD_TITLE_MENU_ITEMS,
  resolveTitleMenuState,
  renderStandardTitleMenuHtml,
  getTitleMenuStylesCss,
};
