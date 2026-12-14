/**
 * @file src/ui/panels/DiscoveryCodexAndProvenancePanel.js
 * Local Wave 9 (`L9-3`): Warm Aged Parchment Travel Journal (`行旅手札`),
 * Wax-Seal Item Provenance Inspection (`器物铭刻`), Sleek Pending Box (`待领匣`),
 * and Qualitative Astrolabe Omen Medallion (`getPublicFortuneView`).
 *
 * CRITICAL INVARIANTS:
 * - Strictly calls `getPublicFortuneView()` from `src/core/HiddenLuckService.js`.
 * - 100% FORBIDS rendering or serializing any raw `hiddenFortune` numbers or keys.
 * - ZERO checklist or lit-vs-unlit encyclopedia chrome or zero-count category badges.
 * - Renders ONLY actually experienced traveler notes.
 */

import { getPublicFortuneView } from '../../core/HiddenLuckService.js';
import { formatProvenanceSummary } from '../../core/RewardCatalog.js';
import { renderGlyphSvg } from '../glyphs/index.js';

export const CODEX_DISCOVERY_CATEGORIES_5 = Object.freeze([
  Object.freeze({ id: 'all', labelZh: '全部' }),
  Object.freeze({ id: 'encounters', labelZh: '奇遇' }),
  Object.freeze({ id: 'ecology', labelZh: '生态' }),
  Object.freeze({ id: 'landmarks', labelZh: '风物' }),
  Object.freeze({ id: 'culinary', labelZh: '名菜' }),
  Object.freeze({ id: 'crafts', labelZh: '手作' }),
]);

export const CLAIM_BOX_REASON_LABELS_ZH = Object.freeze({
  inventory_full: '行囊满溢',
  offline_grant: '离线投递',
  cross_world_settlement: '跨界结算',
  witness_commemorative: '同行纪念',
});

const CATEGORY_SEAL_META = Object.freeze({
  encounters: Object.freeze({ glyphId: 'ui.compass', toneClass: '' }),
  ecology: Object.freeze({ glyphId: 'craft.farming', toneClass: 'crpg-wax-seal--amber' }),
  landmarks: Object.freeze({ glyphId: 'ui.map', toneClass: '' }),
  culinary: Object.freeze({ glyphId: 'tab.culinary', toneClass: 'crpg-wax-seal--amber' }),
  crafts: Object.freeze({ glyphId: 'craft.smithing', toneClass: '' }),
});

const ASTROLABE_ICON_SVG =
  '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7.5" stroke="currentColor" stroke-width="1.3" /><circle cx="10" cy="10" r="3.4" stroke="currentColor" stroke-width="1.2" /><path d="M10 1.8V4.2M10 15.8V18.2M1.8 10H4.2M15.8 10H18.2M4.4 4.4L6.3 6.3M13.7 13.7L15.6 15.6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" /></svg>';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeCodexCategoryId(rawCat) {
  const k = String(rawCat || '').trim().toLowerCase();
  if (k === 'all') return 'all';
  if (k === 'encounter' || k === 'encounters') return 'encounters';
  if (k === 'ecology' || k === 'fauna' || k === 'flora') return 'ecology';
  if (k === 'landmark' || k === 'landmarks' || k === 'lore') return 'landmarks';
  if (k === 'culinary' || k === 'cuisine' || k === 'dish' || k === 'dishes') return 'culinary';
  if (k === 'craft' || k === 'crafts' || k === 'handicraft' || k === 'artisan') return 'crafts';
  return 'encounters';
}

function buildDefaultCodexEntriesFromSummary(codexSummary = {}) {
  const entries = [];
  if (codexSummary && typeof codexSummary.entriesById === 'object' && codexSummary.entriesById) {
    for (const rec of Object.values(codexSummary.entriesById)) {
      if (!rec || typeof rec !== 'object') continue;
      if (rec.discovered === false || rec.witnessed === false) continue;
      const cat = normalizeCodexCategoryId(rec.category);
      const originLabel = rec.firstOriginWorldName || rec.metadata?.originWorldName || '';
      entries.push({
        witnessPassportId: rec.witnessPassportId || rec.firstDiscoveredByPassportId || rec.discoveredByPassportId || rec.passportId,
        discoveringPassportIds: rec.discoveringPassportIds,
        entryId: rec.discoveryId || rec.entryId || rec.titleZh || 'entry',
        category: cat,
        titleZh: rec.titleZh || rec.titleKey || rec.discoveryId || '行旅笔记',
        summaryZh: rec.summaryZh || rec.metadata?.summaryZh || '',
        originNoteZh: originLabel ? `初见于${originLabel}` : '行旅亲历',
      });
    }
  }
  const pushItems = (arr, category, prefixLabelZh) => {
    if (!Array.isArray(arr)) return;
    for (const rawId of arr) {
      if (typeof rawId !== 'string' || !rawId.trim()) continue;
      entries.push({
        entryId: `${category}:${rawId}`,
        category,
        titleZh: `${prefixLabelZh}·${rawId}`,
        originNoteZh: '行旅亲历',
      });
    }
  };

  pushItems(codexSummary.discoveredEncounterFamilyIds, 'encounters', '奇遇');
  pushItems(codexSummary.discoveredCreatureFamilyIds, 'ecology', '生态');
  pushItems(codexSummary.discoveredBiomeIds, 'landmarks', '风物');
  pushItems(codexSummary.discoveredRecipeIds, 'culinary', '名菜');
  pushItems(codexSummary.discoveredRewardDefinitionIds, 'crafts', '手作');
  return entries;
}

/**
 * Verifies that rendered HTML contains zero leaked internal `hiddenFortune` property keys
 * or raw numeric luck values.
 */
export function assertZeroHiddenFortuneLeakage(htmlString, rawFortune = null) {
  const html = String(htmlString || '');
  const forbiddenTokens = [
    'hiddenFortune',
    'baseLuck',
    'effectiveLuck',
    'karmaStreak',
    'karmaEcho',
    'blessingShift',
    'fateTurbulence',
    'misfortuneDebt',
    'pityCounters',
    'explorationAttunement',
    'craftSerendipity',
    'ecologicalHarmony',
    'socialResonance',
  ];
  for (const tok of forbiddenTokens) {
    if (html.includes(tok)) {
      return { ok: false, leakedToken: tok };
    }
  }
  if (rawFortune && typeof rawFortune === 'object') {
    for (const [k, val] of Object.entries(rawFortune)) {
      if (k === 'version' || k === 'echoCount' || k === 'lastEvaluatedDay') continue;
      if (typeof val === 'number' && !Number.isInteger(val)) {
        const strVal = String(val);
        if (strVal.length >= 4 && html.includes(strVal)) {
          return { ok: false, leakedToken: `${k}=${strVal}` };
        }
      }
    }
  }
  return { ok: true, leakedToken: null };
}

export function renderProvenanceInspectionCardHtml(stamp, options = {}) {
  if (!stamp || typeof stamp !== 'object') {
    return `
      <div class="w8-provenance-card is-empty">
        <p class="w8-folio-empty">点选铭刻器物以阅其渊源。</p>
      </div>
    `;
  }

  const firstOwner = stamp.firstOwnerDisplayName || stamp.originalOwnerName;
  const summary = formatProvenanceSummary({
    ...stamp,
    itemDisplayName: stamp.itemDisplayName || stamp.itemNameZh || options.itemTitle,
    firstOwnerDisplayName: firstOwner,
  }, {
    i18n: options.i18n,
    definition: options.definition || null,
  });

  const currentOwnerDisplay =
    stamp.currentOwnerDisplayName || options.owner || firstOwner;

  return `
    <article class="w8-provenance-card" data-provenance-instance="${escapeHtml(stamp.instanceId)}">
      <header class="w8-provenance-header">
        <div class="w8-provenance-head-left">
          <span class="crpg-wax-seal">${renderGlyphSvg('tab.keys_relics', { size: 15, className: 'w8-inline-glyph' })}</span>
          <h4 class="w8-provenance-title">${escapeHtml(summary.titleLine)}</h4>
        </div>
        <span class="crpg-wax-badge crpg-wax-badge--amber">${escapeHtml(summary.trustBadgeText)}</span>
      </header>

      <div class="w8-provenance-traits">
        ${stamp.originWorldName ? `<span class="w8-parchment-chip">${escapeHtml(stamp.originSeedDigest ? summary.originLine : stamp.originWorldName)}</span>` : ''}
        ${firstOwner ? `<span class="w8-parchment-chip">首持·${escapeHtml(firstOwner)}</span>` : ''}
        ${currentOwnerDisplay ? `<span class="w8-parchment-chip">现持·${escapeHtml(currentOwnerDisplay)}</span>` : ''}
      </div>

      <dl class="w8-provenance-dl">
        <div class="w8-dl-row">
          <dt>所得纪事</dt>
          <dd>${escapeHtml(summary.acquiredLine)}<br>${escapeHtml(stamp.acquisitionContextZh || summary.sourceLine)}</dd>
        </div>
        ${
          summary.lineageLine
            ? `<div class="w8-dl-row">
                <dt>匠造谱系</dt>
                <dd>${escapeHtml(summary.lineageLine)}</dd>
              </div>`
            : ''
        }
      </dl>
    </article>
  `;
}

export function renderDiscoveryCodexAndProvenancePanelHtml(input = {}) {
  const passport = input.passport || input.activePassport || null;
  const rawCat = input.activeCategory || input.selectedCategory || 'all';
  const normCat = rawCat === 'all' ? 'all' : normalizeCodexCategoryId(rawCat);

  // 1. Strictly qualitative public omen view via HiddenLuckService.getPublicFortuneView
  const publicOmen = getPublicFortuneView(passport?.hiddenFortune || input.hiddenFortune || null, {
    sourceTone: input.omenSourceTone || 'fortune_teller',
    i18n: input.i18n,
  });

  // 2. Experienced-only travel journal entries (STRICT ZERO-CHECKLIST RENDERING)
  const customEntries = Array.isArray(input.codexEntries) ? input.codexEntries : [];
  const summaryEntries = buildDefaultCodexEntriesFromSummary(input.discoveryCodex || {});
  const journal = input.personalTravelJournal?.entries;
  const scopedEntries = Array.isArray(journal) ? journal : [];
  const activeId = passport?.passportId || input.activePassportId;
  const unique = new Map();
  for (const entry of [...summaryEntries, ...scopedEntries, ...customEntries]) {
    if (!entry || entry.discovered === false || entry.witnessed === false) continue;
    const witness = entry.witnessPassportId || entry.firstDiscoveredByPassportId || entry.discoveredByPassportId || entry.passportId;
    const witnesses = entry.discoveringPassportIds;
    if (activeId && (witness || witnesses?.length) && witness !== activeId && !witnesses?.includes(activeId)) continue;
    const category = normalizeCodexCategoryId(entry.category);
    const key = entry.entryId || entry.discoveryId || entry.titleZh;
    if (key && category !== 'all') unique.set(key, { ...entry, category });
  }
  const mergedEntries = Array.from(unique.values());

  const populatedCategories = CODEX_DISCOVERY_CATEGORIES_5.filter(
    (cat) => cat.id !== 'all' && mergedEntries.some((e) => e.category === cat.id)
  );

  let activeCategory = 'all';
  if (normCat !== 'all' && populatedCategories.some((c) => c.id === normCat)) {
    activeCategory = normCat;
  } else if (populatedCategories.length === 1) {
    activeCategory = populatedCategories[0].id;
  }

  const filteredEntries =
    activeCategory === 'all'
      ? mergedEntries
      : mergedEntries.filter((e) => e.category === activeCategory);

  // Render filter ribbons ONLY for populated categories (ZERO zero-count tabs, ZERO numbers in parens)
  let categoryRibbonHtml = '';
  if (populatedCategories.length >= 1) {
    const chips = [];
    if (populatedCategories.length >= 2) {
      chips.push(`
        <button
          type="button"
          class="w8-subtab-btn ${activeCategory === 'all' ? 'is-active' : ''}"
          data-w8-action="filter-codex-category"
          data-codex-category="all"
        >全部</button>
      `);
    }
    for (const cat of populatedCategories) {
      const isCurrent = cat.id === activeCategory;
      chips.push(`
        <button
          type="button"
          class="w8-subtab-btn ${isCurrent ? 'is-active' : ''}"
          data-w8-action="filter-codex-category"
          data-codex-category="${escapeHtml(cat.id)}"
        >${escapeHtml(cat.labelZh)}</button>
      `);
    }
    categoryRibbonHtml = `
      <nav class="w8-subtabs-row" aria-label="手札分类">
        ${chips.join('')}
      </nav>
    `;
  }

  const codexEntriesHtml =
    filteredEntries.length === 0
      ? '<p class="w8-folio-empty">行旅伊始，尚未落笔。</p>'
      : `<div class="w8-codex-grid">${filteredEntries
          .map((entry) => {
            const catMeta = CATEGORY_SEAL_META[entry.category] || CATEGORY_SEAL_META.encounters;
            const catLabel =
              CODEX_DISCOVERY_CATEGORIES_5.find((c) => c.id === entry.category)?.labelZh || '手札';
            const noteLine = entry.summaryZh || entry.noteZh || entry.originLabelZh || entry.originNoteZh || '行旅亲历';
            return `
              <article class="w8-codex-entry-card" data-codex-entry="${escapeHtml(entry.entryId || entry.titleZh)}">
                <div class="w8-codex-note-head">
                  <span class="crpg-wax-seal ${catMeta.toneClass}">${renderGlyphSvg(catMeta.glyphId, { size: 15, className: 'w8-inline-glyph' })}</span>
                  <strong class="w8-codex-note-title">${escapeHtml(entry.titleZh)}</strong>
                  <span class="crpg-wax-badge ${catMeta.toneClass ? 'crpg-wax-badge--amber' : ''}">${escapeHtml(catLabel)}</span>
                </div>
                <p class="w8-codex-note-line">${escapeHtml(noteLine)}</p>
              </article>
            `;
          })
          .join('')}</div>`;

  // 3. Collect provenance-bearing items from passport inventory + claimBox + explicit inspectedStamp
  const invItemsWithProvenance = Array.isArray(passport?.possessions?.inventory)
    ? passport.possessions.inventory.filter((it) => it && it.provenance)
    : [];
  const claimBoxList = Array.isArray(passport?.claimBox)
    ? passport.claimBox
    : Array.isArray(input.claimBox)
      ? input.claimBox
      : [];

  let activeStamp = input.inspectedProvenance || null;
  let activeDefinition = input.inspectedDefinition || null;
  if (!activeStamp) {
    const wantedInstId = input.selectedInstanceId || input.inspectedInstanceId || '';
    if (wantedInstId) {
      const hitInv = invItemsWithProvenance.find((it) => it.instanceId === wantedInstId);
      const hitClaim = claimBoxList.find(
        (c) =>
          c.itemInstance?.instanceId === wantedInstId ||
          c.provenance?.instanceId === wantedInstId ||
          c.claimEntryId === wantedInstId
      );
      activeStamp =
        hitInv?.provenance || hitClaim?.provenance || hitClaim?.itemInstance?.provenance || null;
    }
    if (!activeStamp && invItemsWithProvenance.length > 0) {
      activeStamp = invItemsWithProvenance[0].provenance;
    }
    if (!activeStamp && claimBoxList.length > 0) {
      activeStamp = claimBoxList[0].provenance || claimBoxList[0].itemInstance?.provenance || null;
    }
  }

  const selectableProvenanceSelectorHtml =
    invItemsWithProvenance.length === 0
      ? ''
      : `
        <div class="w8-provenance-picker">
          ${invItemsWithProvenance
            .map((it) => {
              const title = it.nameZh || it.provenance?.itemDisplayName || it.definitionId;
              const isSelected = activeStamp?.instanceId === it.instanceId;
              return `
                <button
                  type="button"
                  class="w8-bronze-btn ${isSelected ? '' : 'is-secondary'}"
                  data-w8-action="inspect-provenance"
                  data-instance-id="${escapeHtml(it.instanceId)}"
                >${escapeHtml(title)}</button>
              `;
            })
            .join('')}
        </div>
      `;

  const pendingClaimCount = claimBoxList.filter((c) => c.status === 'pending').length;

  const claimBoxHtml =
    claimBoxList.length === 0
      ? '<div class="w8-empty-box">待领匣尚空。</div>'
      : claimBoxList
          .map((entry) => {
            const title =
              entry.itemInstance?.nameZh ||
              entry.provenance?.itemDisplayName ||
              entry.rewardDefinitionId;
            const reasonZh = CLAIM_BOX_REASON_LABELS_ZH[entry.reason] || '暂存投递';
            const isPending = entry.status === 'pending';
            return `
              <div class="w8-claim-row" data-claim-entry="${escapeHtml(entry.claimEntryId)}">
                <div class="w8-claim-info">
                  <span class="w8-glyph-wrap">${renderGlyphSvg('ui.inventory', { size: 15, className: 'w8-inline-glyph' })}</span>
                  <strong>${escapeHtml(title)}</strong>
                  <span class="w8-pill-badge">${escapeHtml(reasonZh)}</span>
                </div>
                <div class="w8-claim-actions">
                  ${
                    entry.provenance
                      ? `<button
                          type="button"
                          class="w8-bronze-btn is-secondary"
                          data-w8-action="inspect-provenance"
                          data-instance-id="${escapeHtml(entry.provenance.instanceId)}"
                        >铭刻</button>`
                      : ''
                  }
                  ${
                    isPending
                      ? `<button
                          type="button"
                          class="w8-bronze-btn"
                          data-w8-action="claim-box-entry"
                          data-claim-entry-id="${escapeHtml(entry.claimEntryId)}"
                        >领取</button>`
                      : '<span class="w8-pill-badge">已领</span>'
                  }
                </div>
              </div>
            `;
          })
          .join('');

  return `
    <div class="w8-panel-root" data-w8-panel="discovery-codex-and-provenance">
      <section class="w8-omen-banner" data-omen-band="${escapeHtml(publicOmen.omenBand)}" aria-label="星兆占象">
        <div class="w8-omen-head">
          <span class="w8-astrolabe-medallion">${ASTROLABE_ICON_SVG}</span>
          <strong class="w8-omen-title">${escapeHtml(publicOmen.labelText)}</strong>
        </div>
        <p class="w8-omen-reading">${escapeHtml(publicOmen.readingText)}</p>
      </section>

      <section class="w8-panel-section crpg-parchment-folio cc-notes">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('ui.journal', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>行旅手札</h3>
          </div>
          ${categoryRibbonHtml}
        </header>
        ${codexEntriesHtml}
      </section>

      <section class="w8-panel-section crpg-parchment-folio cc-imprint">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('tab.keys_relics', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>器物铭刻</h3>
          </div>
        </header>
        ${selectableProvenanceSelectorHtml}
        ${renderProvenanceInspectionCardHtml(activeStamp, {
          i18n: input.i18n,
          definition: activeDefinition,
          itemTitle: invItemsWithProvenance.find(it => it.instanceId === activeStamp?.instanceId)?.nameZh,
          owner: passport?.identity?.name,
          materialTraitZh: input.materialTraitZh,
        })}
      </section>

      <section class="w8-panel-section">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('ui.inventory', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>待领匣</h3>
          </div>
          ${pendingClaimCount > 0 ? `<span class="w8-pill-badge is-wax">${pendingClaimCount} 件待领</span>` : ''}
        </header>
        <div class="w8-claimbox-list">
          ${claimBoxHtml}
        </div>
      </section>
    </div>
  `;
}

export class DiscoveryCodexAndProvenancePanel {
  constructor(options = {}) {
    this.activeCategory = options.activeCategory || 'all';
    this.selectedInstanceId = options.selectedInstanceId || null;
  }

  renderHtml(input = {}) {
    return renderDiscoveryCodexAndProvenancePanelHtml({
      activeCategory: this.activeCategory,
      selectedInstanceId: this.selectedInstanceId,
      ...input,
    });
  }
}
