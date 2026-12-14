/**
 * @file src/ui/panels/index.js
 * Public barrel & unified solid Obsidian-Slate + Wrought-Bronze modal controller
 * for Wave 8 (`W8-B6-10`) UI Panels:
 *   1. `RosterAndWorldModePanel` (Character Roster, Heirloom Stash, Dual World Modes & Carry Rules)
 *   2. `DiscoveryCodexAndProvenancePanel` (Shared DiscoveryCodex, Provenance Card, ClaimBox & Omen Bar)
 *   3. `EstateVisitAndTerritoryPanel` (Tier 1-3 Territory, Portable Blueprints, 5-Tier Permissions & Visit)
 *
 * Strict Hygiene:
 * - Zero CSS `GPU glass filter` or `translucent glass filter` anywhere.
 * - Zero `hiddenFortune` numeric leakage.
 * - 100% closed double-quoted HTML/SVG attributes (`0` `"width:20px` broken quotes).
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
  Object.freeze({ id: 'roster', labelZh: '名册与双世界', glyphId: 'polity.adventurer_guild' }),
  Object.freeze({ id: 'codex', labelZh: '见闻录与铭刻', glyphId: 'ui.journal' }),
  Object.freeze({ id: 'estate', labelZh: '领地与拜访', glyphId: 'ui.map' }),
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

export const WAVE8_PANELS_SOLID_BRONZE_CSS = `
.v20-wave8-panels-modal {
  position: fixed;
  inset: 0;
  z-index: 940;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(12, 10, 8, 0.88);
  padding: 20px;
}
.v20-wave8-panels-modal.is-hidden {
  display: none !important;
}
.w8-modal-shell {
  width: min(1180px, 96vw);
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  background: #181410;
  color: #efe2c6;
  border: 2px solid #9d7840;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.85), inset 0 0 0 1px #3c2e1b;
  overflow: hidden;
}
.w8-modal-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 18px;
  background: #211b15;
  border-bottom: 1px solid #6e5229;
}
.w8-modal-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.w8-tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  background: #2a221a;
  color: #d9c7a3;
  border: 1px solid #6a5029;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
.w8-tab-btn.is-active {
  background: #47351d;
  color: #f9e6b8;
  border-color: #d4aa63;
}
.w8-modal-body {
  padding: 16px 20px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.w8-panel-root {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.w8-panel-section {
  background: #201a14;
  border: 1px solid #574223;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.w8-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid #3f301a;
  padding-bottom: 8px;
}
.w8-section-title {
  display: flex;
  align-items: center;
  gap: 8px;
}
.w8-section-title h3 {
  margin: 0;
  font-size: 15px;
  color: #f3dca8;
}
.w8-section-count, .w8-rule-note {
  font-size: 12px;
  color: #c7b086;
}
.w8-roster-grid, .w8-dual-world-grid, .w8-carry-policy-grid, .w8-codex-grid, .w8-estate-tier-grid, .w8-blueprint-grid, .w8-perm-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 10px;
}
.w8-roster-card, .w8-world-mode-card, .w8-carry-policy-card, .w8-codex-entry-card, .w8-estate-tier-card, .w8-blueprint-card, .w8-perm-switch {
  background: #17130f;
  border: 1px solid #4e3b20;
  padding: 11px 13px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  text-align: left;
  color: #ebdcc0;
}
.w8-roster-card.is-active, .w8-carry-policy-card.is-active, .w8-estate-tier-card.is-active, .w8-perm-switch.is-active {
  border-color: #d4aa63;
  background: #261e15;
}
.w8-card-head, .w8-perm-head, .w8-stash-row, .w8-claim-row, .w8-friend-estate-row, .w8-plot-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.w8-stash-row, .w8-claim-row, .w8-friend-estate-row, .w8-plot-row {
  background: #17130f;
  border: 1px solid #46351d;
  padding: 9px 12px;
}
.w8-pill-badge {
  display: inline-block;
  padding: 2px 8px;
  font-size: 11.5px;
  background: #2f2519;
  border: 1px solid #6b512b;
  color: #dfd0b0;
}
.w8-pill-badge.is-gold {
  background: #4e3a1d;
  border-color: #d7ae66;
  color: #fce8be;
}
.w8-bronze-btn, .w8-subtab-btn {
  padding: 5px 11px;
  background: #46331b;
  color: #f7e4b8;
  border: 1px solid #b58c48;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.w8-bronze-btn.is-secondary, .w8-subtab-btn {
  background: #241c14;
  border-color: #654d29;
  color: #d8c49e;
}
.w8-subtab-btn.is-active {
  background: #4a371d;
  border-color: #d7ae66;
  color: #fce8be;
}
.w8-omen-banner {
  background: #231b13;
  border: 1px solid #9c773e;
  padding: 12px 15px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.w8-omen-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.w8-provenance-card {
  background: #1a1510;
  border: 1px solid #a88246;
  padding: 13px 15px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.w8-provenance-dl {
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 6px 14px;
}
.w8-dl-row dt {
  font-size: 11.5px;
  color: #b89f74;
}
.w8-dl-row dd {
  margin: 2px 0 0 0;
  font-size: 13px;
  color: #f4e3be;
}
.w8-blueprint-warning {
  font-size: 11.5px;
  color: #e4c384;
  background: #271e14;
  border-left: 3px solid #c79a4b;
  padding: 4px 8px;
}
.w8-empty-box {
  font-size: 12.5px;
  color: #b8a37e;
  padding: 8px 10px;
  background: #16120e;
  border: 1px dashed #4a3920;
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
        <nav class="w8-modal-tabs" aria-label="名册见闻与领地分栏">
          ${tabsHtml}
        </nav>
        <button
          type="button"
          class="w8-bronze-btn is-secondary"
          data-w8-modal-close="1"
          aria-label="关闭卷宗面板"
        >合上卷宗 [Esc]</button>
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
