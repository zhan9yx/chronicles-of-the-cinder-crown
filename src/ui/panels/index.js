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

export function renderWave8RosterCodexEstateModalHtml(tabId = 'roster', viewData = {}) {
  const resolvedTab = normalizeWave8ModalTabId(tabId);
  let bodyHtml = '';
  if (resolvedTab === 'roster') {
    bodyHtml = renderRosterAndWorldModePanelHtml(viewData);
  } else if (resolvedTab === 'codex') {
    bodyHtml = renderDiscoveryCodexAndProvenancePanelHtml(viewData);
  } else {
    bodyHtml = renderEstateVisitAndTerritoryPanelHtml(viewData);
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
      out.activePassportId = pRes.profile.activePassportId || out.activePassportId || null;
      out.heirloomStash = pRes.profile.heirloomStash || out.heirloomStash || null;
      out.discoveryCodex = pRes.profile.discoveryCodex || out.discoveryCodex || null;
    } else if (pRes && pRes.profileId) {
      out.profile = pRes;
    }
  }
  if (typeof rosterStore.listCharacterPassports === 'function') {
    const listRes = await rosterStore.listCharacterPassports(profileId);
    if (Array.isArray(listRes)) {
      out.passports = listRes;
    } else if (Array.isArray(listRes?.passports)) {
      out.passports = listRes.passports;
      if (listRes.activePassportId) out.activePassportId = listRes.activePassportId;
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
  if (Array.isArray(out.passports) && out.passports.length > 0) {
    out.activePassport =
      out.passports.find((p) => p.passportId === out.activePassportId) || out.passports[0];
    out.passport = out.activePassport;
    out.claimBox = out.activePassport.claimBox || [];
  }
  return out;
}
