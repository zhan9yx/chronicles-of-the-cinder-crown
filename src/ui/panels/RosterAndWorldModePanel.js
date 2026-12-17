/**
 * @file src/ui/panels/RosterAndWorldModePanel.js
 * Local Wave 9 (`L9-3`): Embossed Leather Multi-Character Roster, Shared Heirloom Case
 * (`传家匣`), Dual-Realm Status Strip, Dual World Modes & Compact Carry Rules.
 *
 * Strict UI & Privacy Guarantees:
 * - Zero `hiddenFortune` numeric values ever accessed, serialized, or rendered.
 * - Zero Unicode Emoji, zero spaced middle-dots, zero glass haze or gaussian haze.
 * - Zero English parenthetical jargon in rendered player copy.
 * - 100% strictly closed double-quoted HTML/SVG attributes.
 */

import { resolveTerm } from '../../i18n/index.js';
import { OFFICIAL_STANDARD_WORLD_PRESETS } from '../../core/GrandHubTopologySpec.js';
import { professionCatalog } from '../../domain/professions/ProfessionCatalog.js';
import { OFFICIAL_STANDARD_PRESETS, WORLD_MODES } from '../../save/ProfileRosterStore.js';
import { renderGlyphSvg } from '../glyphs/index.js';

export const WORLD_MODE_OVERVIEW_CARDS = Object.freeze([
  Object.freeze({
    worldMode: WORLD_MODES.FREE_RANDOM,
    badgeZh: '随机界',
    titleZh: '自由随机大陆',
    summaryZh: '独立种子生成山河奇遇，各世界历史互不干扰。',
    trustCircleZh: '单机与好友',
  }),
  Object.freeze({
    worldMode: WORLD_MODES.OFFICIAL_STANDARD,
    presetId: 'standard_01',
    badgeZh: '精选界',
    titleZh: '官方精选大陆',
    summaryZh: '锁定经纬与枢纽地标，全服同图共游。',
    trustCircleZh: '标准共游',
  }),
]);

export const FRIEND_ROOM_CARRY_POLICIES = Object.freeze([
  Object.freeze({
    carryMode: 'free_carry',
    labelZh: '自由携带',
    tagZh: '全装',
    descZh: '完整携入装备、坐骑与蓝图',
  }),
  Object.freeze({
    carryMode: 'level_sync',
    labelZh: '等级同步',
    tagZh: '随房',
    descZh: '按房主进度派生，不损原档',
  }),
  Object.freeze({
    carryMode: 'fresh_companion',
    labelZh: '新人同行',
    tagZh: '轻装',
    descZh: '保留外观名号，轻装共游',
  }),
]);

const PROFESSION_LABELS_ZH = Object.freeze({
  farming: '农艺',
  husbandry: '牧养',
  fishing: '垂钓',
  cooking: '庖厨',
  brewing: '陈酿',
  tailoring: '裁织',
  caravan_trade: '商驿',
  smithing: '锻冶',
});

const TRAVEL_STATE_LABELS_ZH = Object.freeze({
  at_home: '母界',
  traveling: '跨界中',
  recovery_pending: '待归档',
});

const REGISTERED_CLASS_GLYPHS = Object.freeze(
  new Set([
    'fighter',
    'wizard',
    'ranger',
    'cleric',
    'rogue',
    'warlock',
    'paladin',
    'barbarian',
    'bard',
    'druid',
    'monk',
    'sorcerer',
    'artificer',
  ])
);

const LANTERN_ICON_SVG =
  '<svg class="w8-realm-icon" viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true"><path d="M6 2.5H10M8 1.5V2.5M5 4.5H11L12 11.5H4L5 4.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" /><path d="M8 6.5V9.5M5.5 13.5H10.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>';

const PINE_GATE_ICON_SVG =
  '<svg class="w8-realm-icon" viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true"><path d="M2.5 13.5V6.5C2.5 4 5 2.5 8 2.5C11 2.5 13.5 4 13.5 6.5V13.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /><path d="M8 5.2L5.6 9.5H10.4L8 5.2ZM8 9.5V13.5" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" /></svg>';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const RACE_FALLBACK_ZH = Object.freeze({
  human: '人类',
  elf: '精灵',
  dwarf: '矮人',
  halfling: '半身人',
  gnome: '侏儒',
  half_elf: '半精灵',
  half_orc: '半兽人',
  dragonborn: '龙裔',
  tiefling: '提夫林',
  aasimar: '神裔',
  goliath: '歌利亚',
  tabaxi: '猫裔',
  kenku: '鸦裔',
  firbolg: '费尔伯格',
  triton: '海裔',
  astral_kin: '星渡灵裔',
  warforged_construct: '铸魂构装裔',
});

const CLASS_FALLBACK_ZH = Object.freeze({
  fighter: '战士',
  ranger: '游侠',
  rogue: '游荡者',
  wizard: '法师',
  cleric: '牧师',
  paladin: '圣武士',
  bard: '吟游诗人',
  druid: '德鲁伊',
  barbarian: '野蛮人',
  monk: '武僧',
  sorcerer: '术士',
  warlock: '邪术师',
});

function resolvePrimaryClassId(classLevels = {}) {
  const entries = Object.entries(classLevels || {});
  if (entries.length === 0) return 'fighter';
  entries.sort((a, b) => Number(b[1] || 0) - Number(a[1] || 0));
  return String(entries[0][0] || 'fighter');
}

function resolvePrimaryClassLabel(classLevels = {}) {
  const topClassId = resolvePrimaryClassId(classLevels);
  const term = resolveTerm(`class.${topClassId}`);
  if (term && !String(term).startsWith('class.')) return term;
  return CLASS_FALLBACK_ZH[topClassId] || '旅人';
}

function resolveClassCrestGlyphId(classLevels = {}) {
  const topClassId = resolvePrimaryClassId(classLevels);
  if (REGISTERED_CLASS_GLYPHS.has(topClassId)) {
    return `class.${topClassId}`;
  }
  return 'polity.adventurer_guild';
}

function resolveRaceLabel(raceId) {
  if (!raceId) return RACE_FALLBACK_ZH.human;
  const key = String(raceId).replace(/^race\./, '');
  const term = resolveTerm(`race.${key}`);
  if (term && !String(term).startsWith('race.')) return term;
  return RACE_FALLBACK_ZH[key] || '远行裔';
}

const PROFESSION_GLYPH_IDS = Object.freeze({
  cooking: 'craft.cooking',
  fishing: 'craft.fishing',
  farming: 'craft.farming',
  tailoring: 'tab.wardrobe',
  smithing: 'craft.smithing',
  alchemy: 'craft.alchemy',
  carpentry: 'craft.carpentry',
  music: 'craft.music',
});

function resolveProfessionLabelZh(professionId, fallbackLabel = '') {
  if (typeof fallbackLabel === 'string' && fallbackLabel.length > 0) return fallbackLabel;
  if (typeof professionId !== 'string' || professionId.length === 0) return '未名工种';
  const def = professionCatalog.getProfession(professionId);
  if (def && typeof def.labelZh === 'string' && def.labelZh.length > 0) return def.labelZh;
  return PROFESSION_LABELS_ZH[professionId] || professionId;
}

function resolveProfessionGlyphId(professionId) {
  if (typeof professionId === 'string' && Object.hasOwn(PROFESSION_GLYPH_IDS, professionId)) {
    return PROFESSION_GLYPH_IDS[professionId];
  }
  return 'ui.journal';
}

function readSafeInt(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : fallback;
}

function buildProfessionChipsHtml(professionProgress = []) {
  const list =
    Array.isArray(professionProgress) && professionProgress.length > 0
      ? professionProgress.slice(0, 3)
      : [];
  return list
    .filter((p) => p && typeof p === 'object' && typeof p.professionId === 'string')
    .map((p) => {
      const label = resolveProfessionLabelZh(p.professionId);
      const rank = Math.max(1, readSafeInt(p.rank, 1));
      return `<span class="w8-craft-chip">${escapeHtml(label)} Lv.${rank}</span>`;
    })
    .join('');
}

function renderProfessionRosterSectionHtml(rosterView, feedback = null) {
  if (!rosterView || typeof rosterView !== 'object') return '';

  const enabled = rosterView.enabled !== false && rosterView.disposed !== true;
  const readOnly = rosterView.readOnly === true;
  const revision = readSafeInt(rosterView.revision, 0);
  const activeId =
    typeof rosterView.activeProfessionId === 'string' && rosterView.activeProfessionId.length > 0
      ? rosterView.activeProfessionId
      : null;
  const activeLabel = activeId
    ? resolveProfessionLabelZh(activeId, rosterView.activeLabelZh || '')
    : '';
  const pending = rosterView.pendingSync && typeof rosterView.pendingSync === 'object'
    ? rosterView.pendingSync
    : { hasPending: false, syncing: false, lastError: null, lastErrorLabelZh: null };
  const hasPending = pending.hasPending === true;
  const isSyncing = pending.syncing === true;
  const canSync = rosterView.canSync === true && !readOnly && !isSyncing;
  const canClear = rosterView.canClear === true && activeId !== null;
  const restriction =
    rosterView.restriction && typeof rosterView.restriction === 'object'
      ? rosterView.restriction
      : null;

  let headerStatusHtml = '';
  if (!enabled) {
    headerStatusHtml = '<span class="w8-pill-badge" data-profession-status="disabled">已关闭</span>';
  } else if (readOnly) {
    headerStatusHtml = '<span class="w8-pill-badge" data-profession-status="read_only">只读访客</span>';
  } else if (activeId) {
    headerStatusHtml = `<span class="w8-pill-badge is-gold" data-profession-status="active" data-active-profession-id="${escapeHtml(activeId)}">已激活·${escapeHtml(activeLabel)}</span>`;
  } else {
    headerStatusHtml = '<span class="w8-pill-badge" data-profession-status="empty">空槽</span>';
  }

  let syncBadgeHtml = '';
  if (enabled && rosterView.passportId) {
    if (isSyncing) {
      syncBadgeHtml = '<span class="w8-pill-badge" data-profession-sync-status="syncing">写回中</span>';
    } else if (hasPending) {
      syncBadgeHtml = '<span class="w8-pill-badge is-wax" data-profession-sync-status="pending">待写回</span>';
    } else {
      syncBadgeHtml = '<span class="w8-pill-badge" data-profession-sync-status="synced">已同步</span>';
    }
  }

  if (!enabled) {
    return `
      <section class="w8-panel-section" data-profession-roster-section="true" data-profession-enabled="false">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('ui.journal', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>本世界副职业</h3>
          </div>
          <div class="w8-card-meta-row">${headerStatusHtml}</div>
        </header>
        <div class="w8-empty-box" data-profession-disabled="true">副职业功能当前未开启。</div>
      </section>
    `;
  }

  const restrictionHtml = restriction
    ? `<div class="w8-empty-box" data-profession-restriction="${escapeHtml(restriction.reason || 'restricted')}" role="status">${escapeHtml(restriction.labelZh || '当前不可切换副职业')}</div>`
    : '';

  const feedbackHtml =
    feedback && typeof feedback === 'object' && feedback.ok === false
      ? `<div class="w8-empty-box" data-profession-feedback="${escapeHtml(feedback.reason || 'rejected')}" role="alert">${escapeHtml(feedback.labelZh || '切换未通过，已保持原状')}</div>`
      : '';

  const pendingBarHtml = hasPending
    ? `
      <div class="w8-deposit-bar" data-profession-pending-bar="true">
        <span class="w8-sub-label">${escapeHtml(
          pending.lastErrorLabelZh
            ? `护照待写回：${pending.lastErrorLabelZh}`
            : '存在未写回护照的副职业进度'
        )}</span>
        <button
          type="button"
          class="w8-bronze-btn is-secondary ${canSync ? '' : 'is-disabled'}"
          data-w8-action="sync-profession"
          ${canSync ? '' : 'disabled aria-disabled="true"'}
        >${isSyncing ? '写回中' : '同步护照'}</button>
      </div>
    `
    : '';

  const clearBtnHtml = activeId
    ? `
      <button
        type="button"
        class="w8-bronze-btn is-secondary ${canClear ? '' : 'is-disabled'}"
        data-w8-action="select-profession"
        data-profession-id=""
        data-expected-revision="${revision}"
        ${canClear ? '' : 'disabled aria-disabled="true"'}
      >停用副职业</button>
    `
    : '';

  const entries = Array.isArray(rosterView.entries) ? rosterView.entries : [];
  const cardsHtml =
    entries.length === 0
      ? '<div class="w8-empty-box">暂无可展示的副职业条目。</div>'
      : entries
          .filter((entry) => entry && typeof entry === 'object' && typeof entry.professionId === 'string')
          .map((entry) => {
            const profId = entry.professionId;
            const label = resolveProfessionLabelZh(profId, entry.labelZh || '');
            const glyphId = resolveProfessionGlyphId(profId);
            const isActive = entry.active === true;
            const qualified = entry.qualified === true;
            const activatable = entry.activatable === true;
            const canSelect = entry.canSelect === true && !isActive;
            const rank = readSafeInt(entry.rank, 0);
            const xp = readSafeInt(entry.experience, 0);
            const showProgress = entry.hasLiveProgress === true || rank > 0 || xp > 0;
            const source = typeof entry.source === 'string' ? entry.source : 'catalog';
            const sourceLabel =
              typeof entry.sourceLabelZh === 'string' && entry.sourceLabelZh.length > 0
                ? entry.sourceLabelZh
                : '历史记录';
            const qualLabel = !activatable ? '暂未开放' : qualified ? '已获资格' : '未获资格';
            const rowRestriction =
              entry.restriction && typeof entry.restriction === 'object' ? entry.restriction : null;
            const masteryFlags = Array.isArray(entry.masteryFlags) ? entry.masteryFlags : [];
            const masteryHtml =
              masteryFlags.length > 0
                ? `<div class="w8-craft-chips">${masteryFlags
                    .slice(0, 6)
                    .map((flag) => `<span class="w8-craft-chip" data-profession-mastery="${escapeHtml(flag)}">${escapeHtml(flag)}</span>`)
                    .join('')}</div>`
                : '';

            const btnLabel = isActive ? '当前激活' : canSelect ? '切换激活' : '暂不可切换';
            return `
              <article
                class="w8-roster-card ${isActive ? 'is-active' : ''}"
                data-profession-card="${escapeHtml(profId)}"
                data-profession-active="${isActive ? 'true' : 'false'}"
                data-profession-qualified="${qualified ? 'true' : 'false'}"
                data-profession-source="${escapeHtml(source)}"
              >
                <div class="w8-card-head">
                  <div class="w8-card-title-group">
                    <span class="w8-glyph-wrap">${renderGlyphSvg(glyphId, { size: 18, className: 'w8-inline-glyph' })}</span>
                    <div class="w8-char-identity">
                      <div class="w8-char-name-row">
                        <strong class="w8-char-name">${escapeHtml(label)}</strong>
                        ${showProgress ? `<span class="w8-lv-badge">Lv.${Math.max(1, rank)}</span>` : ''}
                        ${isActive ? '<span class="w8-pill-badge is-gold">已激活</span>' : ''}
                      </div>
                      <span class="w8-section-count">${escapeHtml(
                        entry.hasLiveProgress === true || xp > 0 ? `${qualLabel}·经验 ${xp}` : qualLabel
                      )}</span>
                    </div>
                  </div>
                  <span class="w8-travel-tag" data-profession-source-label="${escapeHtml(source)}">${escapeHtml(sourceLabel)}</span>
                </div>
                ${entry.pendingSync === true ? '<div class="w8-card-meta-row"><span class="w8-pill-badge is-wax">待写回</span></div>' : ''}
                ${masteryHtml}
                ${
                  rowRestriction && !isActive
                    ? `<p class="w8-card-desc" data-profession-row-restriction="${escapeHtml(rowRestriction.reason || 'restricted')}">${escapeHtml(rowRestriction.labelZh || '暂不可切换')}</p>`
                    : ''
                }
                <div class="w8-card-actions">
                  <button
                    type="button"
                    class="w8-bronze-btn ${isActive || !canSelect ? 'is-disabled' : ''}"
                    data-w8-action="select-profession"
                    data-profession-id="${escapeHtml(profId)}"
                    data-expected-revision="${revision}"
                    ${isActive || !canSelect ? 'disabled aria-disabled="true"' : ''}
                  >${btnLabel}</button>
                </div>
              </article>
            `;
          })
          .join('');

  return `
    <section
      class="w8-panel-section"
      data-profession-roster-section="true"
      data-profession-enabled="true"
      data-profession-revision="${revision}"
      data-profession-read-only="${readOnly ? 'true' : 'false'}"
    >
      <header class="w8-section-header">
        <div class="w8-section-title">
          <span class="w8-glyph-wrap">${renderGlyphSvg('ui.journal', { size: 18, className: 'w8-inline-glyph' })}</span>
          <h3>本世界副职业</h3>
        </div>
        <div class="w8-card-meta-row">
          ${headerStatusHtml}
          ${syncBadgeHtml}
          ${clearBtnHtml}
        </div>
      </header>
      ${restrictionHtml}
      ${feedbackHtml}
      ${pendingBarHtml}
      <div class="w8-roster-grid">
        ${cardsHtml}
      </div>
    </section>
  `;
}

export function extractRosterPanelViewModel(input = {}) {
  let profile = input.profile || null;
  let passports = Array.isArray(input.passports) ? input.passports : null;
  let worlds = Array.isArray(input.worlds) ? input.worlds : null;
  let heirloomStash = input.heirloomStash || null;

  const store = input.rosterStore || null;
  const profileId = input.profileId || profile?.profileId || null;

  if (store && profileId) {
    if (!profile && typeof store.getProfile === 'function') {
      const pRes = store.getProfile(profileId);
      profile = pRes?.profile || pRes || null;
    }
    if (!passports && typeof store.listCharacterPassports === 'function') {
      const listRes = store.listCharacterPassports(profileId);
      passports = Array.isArray(listRes) ? listRes : listRes?.passports || [];
    }
    if (!worlds && typeof store.listWorldInstances === 'function') {
      const wRes = store.listWorldInstances(profileId);
      worlds = Array.isArray(wRes) ? wRes : wRes?.worlds || [];
    }
    if (!heirloomStash && typeof store.getHeirloomStash === 'function') {
      const sRes = store.getHeirloomStash(profileId);
      heirloomStash = sRes?.heirloomStash || sRes || null;
    }
  }

  const resolvedPassports = Array.isArray(passports) ? passports : [];
  const resolvedWorlds = Array.isArray(worlds) ? worlds : [];

  let professionRoster = null;
  if (input.professionRosterView && typeof input.professionRosterView === 'object') {
    professionRoster = input.professionRosterView;
  } else if (input.professionRoster && typeof input.professionRoster.list === 'function') {
    try {
      const snap = input.professionRoster.list();
      if (snap && typeof snap === 'object' && typeof snap.then !== 'function') {
        professionRoster = snap;
      }
    } catch {
      professionRoster = null;
    }
  }

  const strictActivePassport =
    input.strictActivePassport === true || professionRoster !== null;
  const hasExplicitActiveId =
    Object.prototype.hasOwnProperty.call(input, 'activePassportId') &&
    input.activePassportId !== undefined;
  let activePassportId = null;
  if (hasExplicitActiveId) {
    activePassportId =
      typeof input.activePassportId === 'string' && input.activePassportId.trim().length > 0
        ? input.activePassportId
        : null;
  } else if (
    typeof profile?.activePassportId === 'string' &&
    profile.activePassportId.trim().length > 0
  ) {
    activePassportId = profile.activePassportId;
  } else if (!strictActivePassport) {
    activePassportId = resolvedPassports[0]?.passportId || null;
  }

  const stashObj = heirloomStash || profile?.heirloomStash || {
    stashId: 'stash_account_shared',
    capacity: 64,
    items: [],
    revision: 0,
  };

  const stdPreset =
    OFFICIAL_STANDARD_PRESETS?.standard_01 ||
    OFFICIAL_STANDARD_WORLD_PRESETS?.standard_01 || {
      presetId: 'standard_01',
      worldSeed: 'CINDER-STD-01-CHRONICLE',
    };

  return {
    profileDisplayName: profile?.displayName || '旅人名册',
    profileId: profile?.profileId || profileId || 'prof_default_local',
    activePassportId,
    passports: resolvedPassports,
    worlds: resolvedWorlds,
    heirloomStash: {
      stashId: stashObj.stashId || 'stash_account_shared',
      capacity: Math.max(1, Number(stashObj.capacity || 64)),
      items: Array.isArray(stashObj.items) ? stashObj.items : [],
      revision: Number(stashObj.revision || 0),
    },
    selectedCarryMode: input.selectedCarryMode || 'level_sync',
    standardPresetId: stdPreset.presetId || 'standard_01',
    standardPresetSeed: stdPreset.worldSeed || 'CINDER-STD-01-CHRONICLE',
    strictActivePassport,
    professionRoster,
    professionFeedback:
      input.professionFeedback && typeof input.professionFeedback === 'object'
        ? input.professionFeedback
        : null,
  };
}

export function renderRosterAndWorldModePanelHtml(input = {}) {
  const vm = extractRosterPanelViewModel(input);
  const worldsById = new Map(vm.worlds.map((w) => [w.worldId, w]));
  const activePassport = vm.activePassportId
    ? vm.passports.find((p) => p && p.passportId === vm.activePassportId) || null
    : vm.strictActivePassport
      ? null
      : vm.passports[0] || null;
  const rosterActiveProfId =
    vm.professionRoster &&
    vm.professionRoster.enabled !== false &&
    typeof vm.professionRoster.activeProfessionId === 'string' &&
    vm.professionRoster.activeProfessionId.length > 0
      ? vm.professionRoster.activeProfessionId
      : null;
  const rosterActivePassportId =
    vm.professionRoster && typeof vm.professionRoster.passportId === 'string'
      ? vm.professionRoster.passportId
      : null;

  const passportCardsHtml =
    vm.passports.length === 0
      ? '<div class="w8-empty-box">名册尚空，可于卷首新建行者。</div>'
      : vm.passports
          .map((p) => {
            const isActive = p.passportId === vm.activePassportId;
            const name = p.identity?.name || '无名旅人';
            const raceZh = resolveRaceLabel(p.identity?.raceId);
            const levels = p.progression?.classLevels || { [p.identity?.classId || 'fighter']: 1 };
            const classZh = resolvePrimaryClassLabel(levels);
            const crestGlyphId = resolveClassCrestGlyphId(levels);
            const level = Math.max(1, Number(p.progression?.level || 1));
            const craftChipsHtml = buildProfessionChipsHtml(p.progression?.professionProgress);
            const boundWorld = p.homeWorldId ? worldsById.get(p.homeWorldId) : null;
            const boundWorldName =
              boundWorld?.worldName ||
              boundWorld?.worldDescriptor?.worldName ||
              (p.homeWorldId ? '独立世界' : '未定母界');
            const boundModeBadge =
              (boundWorld?.worldDescriptor?.worldMode || boundWorld?.worldMode) === 'official_standard'
                ? '精选界'
                : '随机界';
            const travelLabel = TRAVEL_STATE_LABELS_ZH[p.travelState] || '母界';
            const pendingClaims = Array.isArray(p.claimBox)
              ? p.claimBox.filter((c) => c.status === 'pending').length
              : 0;

            return `
              <article class="w8-roster-card ${isActive ? 'is-active' : ''}" data-passport-card="${escapeHtml(p.passportId)}">
                <div class="w8-card-head">
                  <div class="w8-card-title-group">
                    <span class="w8-crest-medallion">${renderGlyphSvg(crestGlyphId, { size: 18, className: 'w8-inline-glyph' })}</span>
                    <div class="w8-char-identity">
                      <div class="w8-char-name-row">
                        <strong class="w8-char-name">${escapeHtml(name)}</strong>
                        <span class="w8-lv-badge">Lv.${level}</span>
                        ${isActive ? '<span class="w8-pill-badge is-gold">出战</span>' : ''}
                        ${
                          rosterActiveProfId && rosterActivePassportId === p.passportId
                            ? `<span class="w8-pill-badge is-gold" data-passport-active-profession="${escapeHtml(rosterActiveProfId)}">${escapeHtml(`副职·${resolveProfessionLabelZh(rosterActiveProfId, vm.professionRoster?.activeLabelZh || '')}`)}</span>`
                            : ''
                        }
                      </div>
                      <span class="w8-section-count">${escapeHtml(`${raceZh}·${classZh}`)}</span>
                    </div>
                  </div>
                  <span class="w8-travel-tag">${escapeHtml(travelLabel)}</span>
                </div>
                <div class="w8-craft-chips">
                  ${craftChipsHtml}
                </div>
                <div class="w8-card-meta-row">
                  <span class="w8-glyph-wrap">${renderGlyphSvg('ui.compass', { size: 13, className: 'w8-inline-glyph' })}</span>
                  <strong>${escapeHtml(boundWorldName)}</strong>
                  <span class="w8-pill-badge">${escapeHtml(boundModeBadge)}</span>
                  ${pendingClaims > 0 ? `<span class="w8-pill-badge is-wax">待领 ${pendingClaims}</span>` : ''}
                </div>
                <div class="w8-card-actions">
                  <button
                    type="button"
                    class="w8-bronze-btn ${isActive ? 'is-disabled' : ''}"
                    data-w8-action="switch-passport"
                    data-passport-id="${escapeHtml(p.passportId)}"
                  >${isActive ? '当前' : '切换'}</button>
                  ${
                    vm.worlds.length > 0
                      ? `<button
                          type="button"
                          class="w8-bronze-btn is-secondary"
                          data-w8-action="bind-world"
                          data-passport-id="${escapeHtml(p.passportId)}"
                          data-world-id="${escapeHtml(vm.worlds[0].worldId)}"
                        >换界</button>`
                      : ''
                  }
                </div>
              </article>
            `;
          })
          .join('');

  const depositableItems = Array.isArray(activePassport?.possessions?.inventory)
    ? activePassport.possessions.inventory.filter(
        (it) => it && it.binding !== 'bind_on_acquire' && it.binding !== 'world_bound' && it.soulbound !== true
      )
    : [];

  const stashItemsHtml =
    vm.heirloomStash.items.length === 0
      ? '<div class="w8-empty-box">传家匣尚空，可寄存传世器物。</div>'
      : `<div class="w8-heirloom-slot-grid">${vm.heirloomStash.items
          .map((item) => {
            const itemTitle =
              item.nameZh ||
              item.provenance?.itemDisplayName ||
              item.definitionId ||
              item.id ||
              '传家器物';
            const firstOwner = item.provenance?.firstOwnerDisplayName || '本账号';
            const originWorld = item.provenance?.originWorldName || '母界';
            return `
              <div class="w8-heirloom-slot" data-stash-instance="${escapeHtml(item.instanceId)}">
                <div class="w8-heirloom-slot-head">
                  <span class="w8-heirloom-tile-icon">${renderGlyphSvg('tab.keys_relics', { size: 18, className: 'w8-inline-glyph' })}</span>
                  <div>
                    <div class="w8-heirloom-slot-title">${escapeHtml(itemTitle)}</div>
                    <div class="w8-heirloom-slot-origin">${escapeHtml(`${firstOwner}·${originWorld}`)}</div>
                  </div>
                </div>
                <button
                  type="button"
                  class="w8-bronze-btn"
                  data-w8-action="withdraw-heirloom"
                  data-instance-id="${escapeHtml(item.instanceId)}"
                  data-target-passport-id="${escapeHtml(vm.activePassportId || '')}"
                >取出</button>
              </div>
            `;
          })
          .join('')}</div>`;

  const depositCandidatesHtml =
    depositableItems.length === 0
      ? ''
      : `
        <div class="w8-deposit-bar">
          <span class="w8-sub-label">寄存至匣</span>
          <div class="w8-deposit-chips">
            ${depositableItems
              .slice(0, 4)
              .map((it) => {
                const label = it.nameZh || it.provenance?.itemDisplayName || it.definitionId || it.id;
                return `
                  <button
                    type="button"
                    class="w8-bronze-btn is-secondary"
                    data-w8-action="deposit-heirloom"
                    data-passport-id="${escapeHtml(activePassport.passportId)}"
                    data-instance-id="${escapeHtml(it.instanceId)}"
                  >${renderGlyphSvg('ui.inventory', { size: 13, className: 'w8-inline-glyph' })}<span>${escapeHtml(label)}</span></button>
                `;
              })
              .join('')}
          </div>
        </div>
      `;

  const worldModesHtml = WORLD_MODE_OVERVIEW_CARDS.map((card) => {
    const matchingWorlds = vm.worlds.filter(
      (w) => (w.worldDescriptor?.worldMode || w.worldMode) === card.worldMode
    );
    return `
      <div class="w8-world-mode-card" data-world-mode="${escapeHtml(card.worldMode)}">
        <div class="w8-card-head">
          <strong>${escapeHtml(card.titleZh)}</strong>
          <span class="w8-pill-badge is-gold">${escapeHtml(card.badgeZh)}</span>
        </div>
        <p class="w8-card-desc">${escapeHtml(card.summaryZh)}</p>
        <div class="w8-card-meta-row">
          <span class="w8-pill-badge">${escapeHtml(card.trustCircleZh)}</span>
          ${card.presetId ? `<code class="w8-seed-stamp">${escapeHtml(vm.standardPresetSeed)}</code>` : ''}
          ${matchingWorlds.length > 0 ? `<span class="w8-section-count">${matchingWorlds.length} 座</span>` : ''}
        </div>
      </div>
    `;
  }).join('');

  const carryPoliciesHtml = FRIEND_ROOM_CARRY_POLICIES.map((pol) => {
    const isSelected = pol.carryMode === vm.selectedCarryMode;
    return `
      <button
        type="button"
        class="w8-carry-policy-card ${isSelected ? 'is-active' : ''}"
        data-w8-action="select-carry-mode"
        data-carry-mode="${escapeHtml(pol.carryMode)}"
      >
        <div class="w8-card-head">
          <strong>${escapeHtml(pol.labelZh)}</strong>
          <span class="w8-pill-badge ${isSelected ? 'is-gold' : ''}">${escapeHtml(pol.tagZh)}</span>
        </div>
        <span class="w8-card-desc">${escapeHtml(pol.descZh)}</span>
      </button>
    `;
  }).join('');

  const stashCountTag =
    vm.heirloomStash.items.length > 0
      ? `<span class="w8-section-count">已存 ${vm.heirloomStash.items.length} 件</span>`
      : '<span class="w8-section-count">空匣</span>';

  return `
    <div class="w8-panel-root" data-w8-panel="roster-and-world-mode">
      <div class="w8-realm-status-bar" aria-label="双界在线态">
        <span class="w8-realm-chip w8-realm-chip--hub">${LANTERN_ICON_SVG}<span>共享核心区·联机可见</span></span>
        <span class="w8-realm-chip w8-realm-chip--wild">${PINE_GATE_ICON_SVG}<span>个人野外·邀友可入</span></span>
      </div>

      <section class="w8-panel-section">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('polity.adventurer_guild', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>行者名册</h3>
          </div>
          <span class="w8-section-count">${escapeHtml(vm.profileDisplayName)}</span>
        </header>
        <div class="w8-roster-grid">
          ${passportCardsHtml}
        </div>
      </section>

      ${renderProfessionRosterSectionHtml(vm.professionRoster, vm.professionFeedback)}

      <section class="w8-panel-section">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('ui.inventory', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>传家匣</h3>
          </div>
          ${stashCountTag}
        </header>
        <div class="w8-stash-list">
          ${stashItemsHtml}
        </div>
        ${depositCandidatesHtml}
      </section>

      <section class="w8-panel-section">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('ui.map', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>双界与同行</h3>
          </div>
          <span class="w8-section-count">${escapeHtml(vm.standardPresetId)}</span>
        </header>
        <div class="w8-dual-world-grid">
          ${worldModesHtml}
        </div>
        <div class="w8-carry-policy-grid" role="group" aria-label="好友同行携带规则">
          ${carryPoliciesHtml}
        </div>
      </section>
    </div>
  `;
}

export class RosterAndWorldModePanel {
  constructor(options = {}) {
    this.rosterStore = options.rosterStore || null;
    this.profileId = options.profileId || null;
    this.selectedCarryMode = options.selectedCarryMode || 'level_sync';
    this.professionRoster = options.professionRoster || null;
    this.professionFeedback = options.professionFeedback || null;
  }

  renderHtml(overrides = {}) {
    return renderRosterAndWorldModePanelHtml({
      rosterStore: this.rosterStore,
      profileId: this.profileId,
      selectedCarryMode: this.selectedCarryMode,
      professionRoster: this.professionRoster,
      professionFeedback: this.professionFeedback,
      ...overrides,
    });
  }
}
