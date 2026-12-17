import { crownMark } from '../design/CrownMark.js';
/**
 * @file src/ui/panels/index.js
 * Public barrel & unified Hand-Bound Leather, Hammered Bronze & Aged Parchment
 * modal controller for Wave 8 / Local Wave 9 (`L9-3`) UI Panels:
 *   1. `RosterAndWorldModePanel` (Travelers, Heirloom Case, Dual-Realm & Carry Modes)
 *   2. `DiscoveryCodexAndProvenancePanel` (Travel Journal Folio, Provenance Seal, Pending Box & Omen)
 *   3. `EstateVisitAndTerritoryPanel` (Territory Tiers, Portable Blueprints, 5 Brass Switches & Visits)
 *
 * Strict Hygiene:
 * - Zero glass haze or gaussian haze filters anywhere.
 * - Zero `hiddenFortune` numeric leakage.
 * - Zero checklist or lit/unlit encyclopedia chrome.
 * - 100% closed double-quoted HTML/SVG attributes.
 */

import { renderGlyphSvg } from '../glyphs/index.js';
import {
  FRIEND_ROOM_CARRY_POLICIES,
  RosterAndWorldModePanel,
  WORLD_MODE_OVERVIEW_CARDS,
  extractRosterPanelViewModel,
  renderRosterAndWorldModePanelHtml,
} from './RosterAndWorldModePanel.js';
import {
  CLAIM_BOX_REASON_LABELS_ZH,
  CODEX_DISCOVERY_CATEGORIES_5,
  DiscoveryCodexAndProvenancePanel,
  assertZeroHiddenFortuneLeakage,
  renderDiscoveryCodexAndProvenancePanelHtml,
  renderProvenanceInspectionCardHtml,
} from './DiscoveryCodexAndProvenancePanel.js';
import {
  ESTATE_CONSTRUCTION_TIERS_3,
  EstateVisitAndTerritoryPanel,
  TERRITORY_PERMISSION_LEVELS_5,
  renderEstateVisitAndTerritoryPanelHtml,
} from './EstateVisitAndTerritoryPanel.js';

export {
  WORLD_MODE_OVERVIEW_CARDS,
  FRIEND_ROOM_CARRY_POLICIES,
  RosterAndWorldModePanel,
  extractRosterPanelViewModel,
  renderRosterAndWorldModePanelHtml,
  CODEX_DISCOVERY_CATEGORIES_5,
  CLAIM_BOX_REASON_LABELS_ZH,
  DiscoveryCodexAndProvenancePanel,
  assertZeroHiddenFortuneLeakage,
  renderDiscoveryCodexAndProvenancePanelHtml,
  renderProvenanceInspectionCardHtml,
  ESTATE_CONSTRUCTION_TIERS_3,
  TERRITORY_PERMISSION_LEVELS_5,
  EstateVisitAndTerritoryPanel,
  renderEstateVisitAndTerritoryPanelHtml,
};

export const WAVE8_MODAL_TABS = Object.freeze([
  Object.freeze({ id: 'roster', labelZh: '行者', glyphId: 'polity.adventurer_guild' }),
  Object.freeze({ id: 'codex', labelZh: '手札', glyphId: 'ui.journal' }),
  Object.freeze({ id: 'estate', labelZh: '领地', glyphId: 'ui.map' }),
]);

export function normalizeWave8ModalTabId(rawTabId) {
  const key = String(rawTabId || 'roster').trim().toLowerCase();
  if (key === 'codex' || key === 'discovery' || key === 'provenance' || key === 'discovery_codex') {
    return 'codex';
  }
  if (key === 'estate' || key === 'territory' || key === 'visit' || key === 'estate_visit') {
    return 'estate';
  }
  return 'roster';
}

export function renderCloseMedallionSvgHtml() {
  return '<svg class="crpg-close-cross" viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>';
}

// Standalone compatibility. Both app entries already link this theme.
export {
  THEME_IMPORT as WAVE8_PANELS_SOLID_BRONZE_CSS,
  ensureThemeLink as injectWave8PanelsStyles,
} from '../design/ThemeLink.js';

function readNonEmptyPassportId(value) {
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

export function renderWave8RosterCodexEstateModalHtml(tabId = 'roster', viewData = {}) {
  const resolvedTab = normalizeWave8ModalTabId(tabId);
  const safeViewData = viewData && typeof viewData === 'object' ? viewData : {};
  let bodyHtml = '';
  if (resolvedTab === 'roster') {
    const hasExplicitActiveId =
      Object.prototype.hasOwnProperty.call(safeViewData, 'activePassportId') &&
      safeViewData.activePassportId !== undefined;
    const hasProfessionRoster =
      Boolean(safeViewData.professionRoster && typeof safeViewData.professionRoster === 'object') ||
      Boolean(safeViewData.professionRosterView && typeof safeViewData.professionRosterView === 'object');
    const strictActivePassport =
      safeViewData.strictActivePassport === true ||
      hasProfessionRoster ||
      (hasExplicitActiveId && safeViewData.strictActivePassport !== false);
    const rosterViewData =
      strictActivePassport && safeViewData.strictActivePassport !== true
        ? { ...safeViewData, strictActivePassport: true }
        : safeViewData;
    bodyHtml = renderRosterAndWorldModePanelHtml(rosterViewData);
  } else if (resolvedTab === 'codex') {
    bodyHtml = renderDiscoveryCodexAndProvenancePanelHtml(safeViewData);
  } else {
    bodyHtml = renderEstateVisitAndTerritoryPanelHtml(safeViewData);
  }

  const tabsHtml = WAVE8_MODAL_TABS.map((t) => {
    const isActive = t.id === resolvedTab;
    return `
      <button
        type="button"
        class="w8-tab-btn ${isActive ? 'is-active' : ''}"
        aria-pressed="${isActive}" data-w8-modal-tab="${t.id}"
      >
        <span class="w8-glyph-wrap">${renderGlyphSvg(t.glyphId, { size: 16, className: 'w8-tab-glyph' })}</span>
        <span>${t.labelZh}</span>
      </button>
    `;
  }).join('');

  return `
    <div class="w8-modal-shell" data-w8-active-tab="${resolvedTab}">
      <header class="w8-modal-topbar">
        <div class="cc-page-mark" aria-hidden="true">${crownMark()}</div>
        <nav class="w8-modal-tabs" aria-label="行者手札与领地分栏">
          ${tabsHtml}
        </nav>
        <button
          type="button"
          class="crpg-close-medallion"
          data-w8-modal-close="1"
          aria-label="关闭"
          title="关闭"
        >${renderCloseMedallionSvgHtml()}</button>
      </header>
      <div class="w8-modal-body" data-w8-modal-pane="${resolvedTab}">
        ${bodyHtml}
      </div>
    </div>
  `;
}

export async function hydrateWave8ViewDataFromStore(rosterStore, profileId, target = {}) {
  const out = target && typeof target === 'object' ? target : {};
  if (!rosterStore || !profileId) return out;
  out.rosterStore = rosterStore;
  out.profileId = profileId;

  if (typeof rosterStore.getProfile === 'function') {
    const pRes = await rosterStore.getProfile(profileId);
    if (pRes?.ok && pRes.profile) {
      out.profile = pRes.profile;
      out.activePassportId =
        readNonEmptyPassportId(pRes.profile.activePassportId) ||
        readNonEmptyPassportId(out.activePassportId);
      out.heirloomStash = pRes.profile.heirloomStash || out.heirloomStash || null;
      out.discoveryCodex = pRes.profile.discoveryCodex || out.discoveryCodex || null;
    } else if (pRes && pRes.profileId) {
      out.profile = pRes;
      out.activePassportId =
        readNonEmptyPassportId(pRes.activePassportId) ||
        readNonEmptyPassportId(out.activePassportId);
    }
  }
  if (typeof rosterStore.listCharacterPassports === 'function') {
    const listRes = await rosterStore.listCharacterPassports(profileId);
    if (Array.isArray(listRes)) {
      out.passports = listRes;
    } else if (Array.isArray(listRes?.passports)) {
      out.passports = listRes.passports;
      const listActiveId = readNonEmptyPassportId(listRes.activePassportId);
      if (listActiveId) out.activePassportId = listActiveId;
    }
  }
  if (typeof rosterStore.listWorldInstances === 'function') {
    const wRes = await rosterStore.listWorldInstances(profileId);
    if (Array.isArray(wRes)) {
      out.worlds = wRes;
    } else if (Array.isArray(wRes?.worlds)) {
      out.worlds = wRes.worlds;
    }
  }
  if (typeof rosterStore.getHeirloomStash === 'function') {
    const sRes = await rosterStore.getHeirloomStash(profileId);
    if (sRes?.stash) out.heirloomStash = sRes.stash;
    else if (sRes?.heirloomStash) out.heirloomStash = sRes.heirloomStash;
  }
  if (typeof rosterStore.getDiscoveryCodex === 'function') {
    const cRes = await rosterStore.getDiscoveryCodex(profileId);
    if (cRes?.codex) out.discoveryCodex = cRes.codex;
  }
  const resolvedActiveId = readNonEmptyPassportId(out.activePassportId);
  out.activePassportId = resolvedActiveId;
  if (Array.isArray(out.passports)) {
    const matchedPassport = resolvedActiveId
      ? out.passports.find((p) => p && p.passportId === resolvedActiveId) || null
      : null;
    out.activePassport = matchedPassport;
    out.passport = matchedPassport;
    out.claimBox = Array.isArray(matchedPassport?.claimBox) ? matchedPassport.claimBox : [];
    if (out.strictActivePassport !== false) {
      out.strictActivePassport = true;
    }
  } else if (
    (out.activePassport || out.passport) &&
    (!resolvedActiveId ||
      (out.activePassport && out.activePassport.passportId !== resolvedActiveId) ||
      (out.passport && out.passport.passportId !== resolvedActiveId))
  ) {
    out.activePassport = null;
    out.passport = null;
    out.claimBox = [];
  }
  return out;
}
