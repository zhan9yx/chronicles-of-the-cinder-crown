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

/**
 * Zero-specificity `:where()` fallback styles so `src/ui/design/crpg-tactile-craft.css`
 * always governs live styling while standalone/headless renders remain tactile and legible.
 */
export const WAVE8_PANELS_SOLID_BRONZE_CSS = `
:where(.v20-wave8-panels-modal) {
  position: fixed;
  inset: 0;
  z-index: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(12, 9, 7, 0.88);
  padding: 20px;
}
:where(.v20-wave8-panels-modal.is-hidden) {
  display: none;
}
:where(.w8-modal-shell) {
  width: min(1140px, 95vw);
  max-height: 89vh;
  display: flex;
  flex-direction: column;
  background: #1b140f;
  color: #efe2c6;
  border: 2px solid #b98f4d;
  overflow: hidden;
}
:where(.w8-modal-topbar) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 22px;
  background: #251b14;
  border-bottom: 1px solid #8a6635;
}
:where(.w8-modal-tabs) {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
:where(.w8-tab-btn) {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: #2b2017;
  color: #d9c7a3;
  border: 1px solid #7a5a2f;
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
}
:where(.w8-tab-btn.is-active) {
  background: #7d2220;
  color: #fbf1dc;
  border-color: #e8c47a;
}
:where(.crpg-close-medallion) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #2c1e13;
  color: #e8c47a;
  border: 2px solid #b98f4d;
  cursor: pointer;
}
:where(.w8-modal-body) {
  padding: 18px 22px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
:where(.w8-panel-root) {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
:where(.w8-panel-section) {
  background: #201812;
  border: 1px solid #6b4f2a;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
:where(.crpg-parchment-folio) {
  background: #eadcc0;
  color: #2a1d13;
  border: 1px solid #9b7a46;
}
`;

export function injectWave8PanelsStyles(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || typeof doc.getElementById !== 'function' || typeof doc.createElement !== 'function') {
    return false;
  }
  if (doc.getElementById('w8-solid-bronze-panels-css')) return true;
  const styleEl = doc.createElement('style');
  styleEl.id = 'w8-solid-bronze-panels-css';
  styleEl.textContent = WAVE8_PANELS_SOLID_BRONZE_CSS;
  if (doc.head && typeof doc.head.appendChild === 'function') {
    doc.head.appendChild(styleEl);
    return true;
  }
  return false;
}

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
        data-w8-modal-tab="${t.id}"
      >
        <span class="w8-glyph-wrap">${renderGlyphSvg(t.glyphId, { size: 16, className: 'w8-tab-glyph' })}</span>
        <span>${t.labelZh}</span>
      </button>
    `;
  }).join('');

  return `
    <div class="w8-modal-shell brass-etched-frame" data-w8-active-tab="${resolvedTab}">
      <header class="w8-modal-topbar">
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
  }
  return out;
}
