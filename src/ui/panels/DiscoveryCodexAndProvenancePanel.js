/**
 * @file src/ui/panels/DiscoveryCodexAndProvenancePanel.js
 * Wave 8 (W8-B6-10): Account-Wide Cross-World Shared《探索见闻录》(DiscoveryCodex),
 * Rare Item《来源铭刻》Inspection Card (`formatProvenanceSummary`), Durable `ClaimBox`
 * Pending List, and Stargazing / Divination Omen Bar (`getPublicFortuneView`).
 *
 * CRITICAL PRIVACY INVARIANT:
 * - Strictly calls `getPublicFortuneView()` from `src/core/HiddenLuckService.js`.
 * - 100% FORBIDS rendering or serializing any raw `hiddenFortune` numbers (`baseLuck`,
 *   `karmaStreak`, `blessingShift`, `fateTurbulence`, `misfortuneDebt`, etc.) in DOM or text.
 */

import { getPublicFortuneView } from '../../core/HiddenLuckService.js';
import { formatProvenanceSummary } from '../../core/RewardCatalog.js';
import { renderGlyphSvg } from '../glyphs/index.js';

export const CODEX_DISCOVERY_CATEGORIES_5 = Object.freeze([
  Object.freeze({ id: 'all', labelZh: '全部见闻' }),
  Object.freeze({ id: 'encounters', labelZh: '奇遇' }),
  Object.freeze({ id: 'ecology', labelZh: '生态' }),
  Object.freeze({ id: 'landmarks', labelZh: '风物' }),
  Object.freeze({ id: 'culinary', labelZh: '名菜' }),
  Object.freeze({ id: 'crafts', labelZh: '手作' }),
]);

export const CLAIM_BOX_REASON_LABELS_ZH = Object.freeze({
  inventory_full: '行囊满溢暂存',
  offline_grant: '离线补发投递',
  cross_world_settlement: '跨界结算投递',
  witness_commemorative: '同行见证纪念',
});

const OMEN_FLAVOR_SUBTITLE_BY_BAND = Object.freeze({
  quiet_stars: '星轨平和，宜耕作酿造与稳步经营',
  warm_breeze: '微风拂林，街巷闲谈易遇良师熟客',
  keen_wind: '山道风起，岔路与远港隐现新机缘',
  gilded_omen: '吉兆鎏金，近期易逢稀世奇遇与名匠',
  storm_shadow: '暗云压境，前路多波折却暗藏险中奇珍',
});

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
  if (k === 'craft' || k === 'crafts' || k === 'handicraft') return 'crafts';
  return 'encounters';
}

function buildDefaultCodexEntriesFromSummary(codexSummary = {}) {
  const entries = [];
  if (codexSummary && typeof codexSummary.entriesById === 'object' && codexSummary.entriesById) {
    for (const rec of Object.values(codexSummary.entriesById)) {
      if (!rec || typeof rec !== 'object') continue;
      const cat = normalizeCodexCategoryId(rec.category);
      entries.push({
        entryId: rec.discoveryId || rec.entryId || rec.titleZh || 'entry',
        category: cat,
        titleZh: rec.titleZh || rec.titleKey || rec.discoveryId || '未命名见闻',
        summaryZh: rec.summaryZh || rec.metadata?.summaryZh || '',
        originNoteZh: rec.firstOriginWorldId
          ? `首见世界：${rec.firstOriginWorldId}（仅图鉴记录，不重复发放唯一奖励）`
          : '已载入跨世界账号见闻录（仅图鉴展示）',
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
        titleZh: `${prefixLabelZh}：${rawId}`,
        originNoteZh: '已载入跨世界账号见闻录',
      });
    }
  };

  pushItems(codexSummary.discoveredEncounterFamilyIds, 'encounters', '奇遇卷宗');
  pushItems(codexSummary.discoveredCreatureFamilyIds, 'ecology', '生态谱系');
  pushItems(codexSummary.discoveredBiomeIds, 'landmarks', '山河风物');
  pushItems(codexSummary.discoveredRecipeIds, 'culinary', '招牌名菜');
  pushItems(codexSummary.discoveredRewardDefinitionIds, 'crafts', '传世手作');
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
    'karmaStreak',
    'blessingShift',
    'fateTurbulence',
    'misfortuneDebt',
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
        <p class="w8-empty-box">点选任意带有来源铭刻的传世器物、良种母株或待领箱条目，即可检视其王历纪事与世界铭文。</p>
      </div>
    `;
  }

  const summary = formatProvenanceSummary(stamp, {
    i18n: options.i18n,
    definition: options.definition || null,
  });

  const materialTraitZh =
    options.materialTraitZh ||
    options.definition?.descriptionZh ||
    (stamp.isOffspring
      ? '经本界苗圃嫁接选育的优良子代，保留母本抗逆特征与培育者署名。'
      : '器表留有手作锻纹与温润包浆，内侧錾刻唯一短种子摘要与王历铭文。');

  const currentOwnerDisplay =
    stamp.currentOwnerDisplayName || stamp.firstOwnerDisplayName || '当前护照持有人';

  return `
    <article class="w8-provenance-card" data-provenance-instance="${escapeHtml(stamp.instanceId)}">
      <header class="w8-provenance-header">
        <div>
          <span class="w8-kicker-label">稀有物来源铭刻检视卡</span>
          <h4 class="w8-provenance-title">${escapeHtml(summary.titleLine)}</h4>
        </div>
        <span class="w8-pill-badge is-gold">${escapeHtml(summary.trustBadgeText)}</span>
      </header>

      <p class="w8-provenance-material">${escapeHtml(materialTraitZh)}</p>

      <dl class="w8-provenance-dl">
        <div class="w8-dl-row">
          <dt>王历取得纪事</dt>
          <dd>${escapeHtml(summary.acquiredLine)} | ${escapeHtml(summary.sourceLine)}</dd>
        </div>
        <div class="w8-dl-row">
          <dt>出自世界与短印</dt>
          <dd>${escapeHtml(summary.originLine)}</dd>
        </div>
        <div class="w8-dl-row">
          <dt>首位持有人</dt>
          <dd>${escapeHtml(stamp.firstOwnerDisplayName)}</dd>
        </div>
        <div class="w8-dl-row">
          <dt>现持有人</dt>
          <dd>${escapeHtml(currentOwnerDisplay)}</dd>
        </div>
        ${
          summary.lineageLine
            ? `<div class="w8-dl-row">
                <dt>匠造与血统谱系</dt>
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
  const activeCategory = CODEX_DISCOVERY_CATEGORIES_5.some((c) => c.id === normCat)
    ? normCat
    : 'all';

  // 1. Strictly qualitative public omen view via HiddenLuckService.getPublicFortuneView
  const publicOmen = getPublicFortuneView(passport?.hiddenFortune || input.hiddenFortune || null, {
    sourceTone: input.omenSourceTone || 'fortune_teller',
    i18n: input.i18n,
  });
  const omenFlavorSubtitle =
    OMEN_FLAVOR_SUBTITLE_BY_BAND[publicOmen.omenBand] || OMEN_FLAVOR_SUBTITLE_BY_BAND.quiet_stars;

  // 2. DiscoveryCodex entries across the 5 canonical categories
  const customEntries = Array.isArray(input.codexEntries) ? input.codexEntries : [];
  const summaryEntries = buildDefaultCodexEntriesFromSummary(input.discoveryCodex || {});
  const mergedEntries = [...customEntries, ...summaryEntries];

  const filteredEntries =
    activeCategory === 'all'
      ? mergedEntries
      : mergedEntries.filter((e) => e.category === activeCategory);

  const categoryTabsHtml = CODEX_DISCOVERY_CATEGORIES_5.map((cat) => {
    const isCurrent = cat.id === activeCategory;
    const count =
      cat.id === 'all'
        ? mergedEntries.length
        : mergedEntries.filter((e) => e.category === cat.id).length;
    return `
      <button
        type="button"
        class="w8-subtab-btn ${isCurrent ? 'is-active' : ''}"
        data-w8-action="filter-codex-category"
        data-codex-category="${escapeHtml(cat.id)}"
      >${escapeHtml(cat.labelZh)}（${count}）</button>
    `;
  }).join('');

  const codexEntriesHtml =
    filteredEntries.length === 0
      ? `<div class="w8-empty-box">当前分类尚无见闻记录。周游不同种子世界结识奇遇、品尝酒馆名菜或培育良种即可充实见闻。</div>`
      : filteredEntries
          .map(
            (entry) => `
          <div class="w8-codex-entry-card" data-codex-entry="${escapeHtml(entry.entryId || entry.titleZh)}">
            <div class="w8-card-head">
              <strong>${escapeHtml(entry.titleZh)}</strong>
              <span class="w8-pill-badge">${escapeHtml(
                CODEX_DISCOVERY_CATEGORIES_5.find((c) => c.id === entry.category)?.labelZh || '见闻'
              )}</span>
            </div>
            ${entry.summaryZh ? `<p class="w8-card-desc">${escapeHtml(entry.summaryZh)}</p>` : ''}
            <div class="w8-card-meta-row">
              <span>${escapeHtml(entry.originNoteZh || '账号跨世界共享图鉴记录')}</span>
            </div>
          </div>
        `
          )
          .join('');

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
        (c) => c.itemInstance?.instanceId === wantedInstId || c.provenance?.instanceId === wantedInstId || c.claimEntryId === wantedInstId
      );
      activeStamp = hitInv?.provenance || hitClaim?.provenance || hitClaim?.itemInstance?.provenance || null;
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
          <span class="w8-sub-label">行囊已铭刻器物：</span>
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

  const claimBoxHtml =
    claimBoxList.length === 0
      ? `<div class="w8-empty-box">持久领取箱（ClaimBox）当前无待领物品；行囊满溢或跨世界结算的奖励会自动安全暂存于此。</div>`
      : claimBoxList
          .map((entry) => {
            const title =
              entry.itemInstance?.nameZh ||
              entry.provenance?.itemDisplayName ||
              entry.rewardDefinitionId;
            const reasonZh = CLAIM_BOX_REASON_LABELS_ZH[entry.reason] || '安全暂存投递';
            const isPending = entry.status === 'pending';
            return `
              <div class="w8-claim-row" data-claim-entry="${escapeHtml(entry.claimEntryId)}">
                <div class="w8-claim-info">
                  <strong>${escapeHtml(title)}</strong>
                  <span>投递原因：${escapeHtml(reasonZh)} | 状态：${isPending ? '待领取' : '已领取'}</span>
                </div>
                <div class="w8-claim-actions">
                  ${
                    entry.provenance
                      ? `<button
                          type="button"
                          class="w8-bronze-btn is-secondary"
                          data-w8-action="inspect-provenance"
                          data-instance-id="${escapeHtml(entry.provenance.instanceId)}"
                        >检视铭刻</button>`
                      : ''
                  }
                  ${
                    isPending
                      ? `<button
                          type="button"
                          class="w8-bronze-btn"
                          data-w8-action="claim-box-entry"
                          data-claim-entry-id="${escapeHtml(entry.claimEntryId)}"
                        >领取入袋</button>`
                      : '<span class="w8-pill-badge">已入袋</span>'
                  }
                </div>
              </div>
            `;
          })
          .join('');

  return `
    <div class="w8-panel-root" data-w8-panel="discovery-codex-and-provenance">
      <section class="w8-omen-banner" data-omen-band="${escapeHtml(publicOmen.omenBand)}" aria-label="观星与占卜征兆栏">
        <div class="w8-omen-head">
          <span class="w8-glyph-wrap">${renderGlyphSvg('ui.deduction', { size: 18, className: 'w8-inline-glyph' })}</span>
          <span class="w8-kicker-label">观星台夜占征兆</span>
          <strong class="w8-omen-title">${escapeHtml(publicOmen.labelText)}</strong>
          <span class="w8-pill-badge is-gold">${escapeHtml(omenFlavorSubtitle)}</span>
        </div>
        <p class="w8-omen-reading">${escapeHtml(publicOmen.readingText)}</p>
      </section>

      <section class="w8-panel-section">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('ui.journal', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>账号共享《探索见闻录》</h3>
          </div>
          <span class="w8-rule-note">跨世界共享图鉴纪事，不重复发放世界唯一奖励</span>
        </header>
        <nav class="w8-subtabs-row" aria-label="探索见闻录分类">
          ${categoryTabsHtml}
        </nav>
        <div class="w8-codex-grid">
          ${codexEntriesHtml}
        </div>
      </section>

      <section class="w8-panel-section">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('tab.keys_relics', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>稀有物《来源铭刻》检视台</h3>
          </div>
          <span class="w8-section-count">短印摘要防泄密保护已开启</span>
        </header>
        ${selectableProvenanceSelectorHtml}
        ${renderProvenanceInspectionCardHtml(activeStamp, {
          i18n: input.i18n,
          definition: activeDefinition,
          materialTraitZh: input.materialTraitZh,
        })}
      </section>

      <section class="w8-panel-section">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('ui.inventory', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>持久领取箱（ClaimBox）待领列表</h3>
          </div>
          <span class="w8-section-count">待领 ${claimBoxList.filter((c) => c.status === 'pending').length} 件</span>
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
