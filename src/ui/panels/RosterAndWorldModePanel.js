/**
 * @file src/ui/panels/RosterAndWorldModePanel.js
 * Wave 8 (W8-B6-10): Solid Obsidian-Slate & Wrought-Bronze Multi-Character Roster,
 * Shared Account Heirloom Stash (`heirloomStash`), Dual World Mode Overview
 * (`free_random` vs `official_standard` / `standard_01`), and Co-op Carry Policy Preview.
 *
 * Strict UI & Privacy Guarantees:
 * - Zero `hiddenFortune` numeric values ever accessed, serialized, or rendered.
 * - Zero Unicode Emoji, zero spaced middle-dots, zero CSS GPU glass filter/translucent glass filter.
 * - 100% strictly closed double-quoted HTML/SVG attributes.
 */

import { resolveTerm } from '../../i18n/index.js';
import { OFFICIAL_STANDARD_WORLD_PRESETS } from '../../core/GrandHubTopologySpec.js';
import { OFFICIAL_STANDARD_PRESETS, WORLD_MODES } from '../../save/ProfileRosterStore.js';
import { renderGlyphSvg } from '../glyphs/index.js';

export const WORLD_MODE_OVERVIEW_CARDS = Object.freeze([
  Object.freeze({
    worldMode: WORLD_MODES.FREE_RANDOM,
    badgeZh: '自由随机世界',
    titleZh: '自由随机种子大陆',
    summaryZh: '按自定义或随机种子生成独立山河地貌与奇遇排布，见闻录为新开世界提供新鲜度参考，各世界政治与领地历史完全独立。',
    trustCircleZh: '单机与好友互信圈',
  }),
  Object.freeze({
    worldMode: WORLD_MODES.OFFICIAL_STANDARD,
    presetId: 'standard_01',
    badgeZh: '官方精选大陆',
    titleZh: '官方精选大陆（第一纪元 standard_01）',
    summaryZh: '锁定种子、枢纽拓扑、规则摘要与稀有度预算（CINDER-STD-01-CHRONICLE），供全服玩家共享同一地理坐标交流攻略与联机同游。',
    trustCircleZh: '标准固定地理与好友共游',
  }),
]);

export const FRIEND_ROOM_CARRY_POLICIES = Object.freeze([
  Object.freeze({
    carryMode: 'free_carry',
    labelZh: '自由携带',
    tagZh: '全装同行',
    descZh: '完整携入角色护照随身装备、坐骑灵兽与随身建筑蓝图，适合熟人好友长期共游。',
  }),
  Object.freeze({
    carryMode: 'level_sync',
    labelZh: '等级同步',
    tagZh: '公平派生',
    descZh: '入房时按房主世界进度临时派生战斗上限，绝不覆写或扣减角色护照原始等级与专精。',
  }),
  Object.freeze({
    carryMode: 'fresh_companion',
    labelZh: '新人同行',
    tagZh: '轻装开荒',
    descZh: '保留外观捏脸与名号，以开荒行装陪伴新友起步，跨界收益凭序列回执安全带回母界。',
  }),
]);

const PROFESSION_LABELS_ZH = Object.freeze({
  farming: '农艺选育',
  husbandry: '牧养照料',
  fishing: '垂钓水产',
  cooking: '庖厨掌勺',
  brewing: '陈酿手作',
  tailoring: '裁衣染织',
  caravan_trade: '商驿托管',
  smithing: '锻冶百工',
});

const TRAVEL_STATE_LABELS_ZH = Object.freeze({
  at_home: '母界驻留',
  traveling: '跨界行旅中',
  recovery_pending: '回执待归档',
});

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

function resolvePrimaryClassLabel(classLevels = {}) {
  const entries = Object.entries(classLevels || {});
  if (entries.length === 0) return CLASS_FALLBACK_ZH.fighter;
  entries.sort((a, b) => Number(b[1] || 0) - Number(a[1] || 0));
  const topClassId = String(entries[0][0] || 'fighter');
  const term = resolveTerm(`class.${topClassId}`);
  if (term && !String(term).startsWith('class.')) return term;
  return CLASS_FALLBACK_ZH[topClassId] || '旅人';
}

function resolveRaceLabel(raceId) {
  if (!raceId) return RACE_FALLBACK_ZH.human;
  const key = String(raceId).replace(/^race\./, '');
  const term = resolveTerm(`race.${key}`);
  if (term && !String(term).startsWith('race.')) return term;
  return RACE_FALLBACK_ZH[key] || '远行裔';
}

function formatProfessionSummary(professionProgress = []) {
  if (!Array.isArray(professionProgress) || professionProgress.length === 0) {
    return '农艺 Lv.1 / 庖厨 Lv.1';
  }
  return professionProgress
    .slice(0, 4)
    .map((p) => {
      const label = PROFESSION_LABELS_ZH[p.professionId] || p.professionId;
      return `${label} Lv.${Math.max(1, Number(p.rank || 1))}`;
    })
    .join(' | ');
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
  const activePassportId =
    input.activePassportId ||
    profile?.activePassportId ||
    resolvedPassports[0]?.passportId ||
    null;

  const stashObj = heirloomStash || profile?.heirloomStash || {
    stashId: 'stash_account_shared',
    capacity: 64,
    items: [],
    revision: 0,
  };

  const stdPreset =
    OFFICIAL_STANDARD_WORLD_PRESETS?.standard_01 ||
    OFFICIAL_STANDARD_PRESETS?.standard_01 || {
      presetId: 'standard_01',
      worldSeed: 'CINDER-STD-01-CHRONICLE',
    };

  return {
    profileDisplayName: profile?.displayName || '本地旅人档案',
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
  };
}

export function renderRosterAndWorldModePanelHtml(input = {}) {
  const vm = extractRosterPanelViewModel(input);
  const worldsById = new Map(vm.worlds.map((w) => [w.worldId, w]));
  const activePassport =
    vm.passports.find((p) => p.passportId === vm.activePassportId) || vm.passports[0] || null;

  const passportCardsHtml =
    vm.passports.length === 0
      ? `<div class="w8-empty-box">名册尚无已登记的角色护照，可在主菜单创角向导新建角色。</div>`
      : vm.passports
          .map((p) => {
            const isActive = p.passportId === vm.activePassportId;
            const name = p.identity?.name || '无名旅人';
            const raceZh = resolveRaceLabel(p.identity?.raceId);
            const classZh = resolvePrimaryClassLabel(p.progression?.classLevels);
            const level = Math.max(1, Number(p.progression?.level || 1));
            const profText = formatProfessionSummary(p.progression?.professionProgress);
            const boundWorld = p.homeWorldId ? worldsById.get(p.homeWorldId) : null;
            const boundWorldName =
              boundWorld?.worldName ||
              boundWorld?.worldDescriptor?.worldName ||
              (p.homeWorldId ? '已绑定独立世界' : '未绑定母界');
            const boundModeBadge =
              boundWorld?.worldDescriptor?.worldMode === 'official_standard'
                ? '官方精选大陆'
                : '自由随机世界';
            const travelLabel = TRAVEL_STATE_LABELS_ZH[p.travelState] || '母界驻留';
            const pendingClaims = Array.isArray(p.claimBox)
              ? p.claimBox.filter((c) => c.status === 'pending').length
              : 0;

            return `
              <article class="w8-roster-card ${isActive ? 'is-active' : ''}" data-passport-card="${escapeHtml(p.passportId)}">
                <div class="w8-card-head">
                  <div class="w8-card-title-group">
                    <span class="w8-glyph-wrap">${renderGlyphSvg('polity.adventurer_guild', { size: 18, className: 'w8-inline-glyph' })}</span>
                    <strong class="w8-char-name">${escapeHtml(name)}</strong>
                    <span class="w8-pill-badge">${escapeHtml(`${raceZh} / ${classZh} Lv.${level}`)}</span>
                    ${isActive ? '<span class="w8-pill-badge is-gold">当前出战</span>' : ''}
                  </div>
                  <span class="w8-travel-tag">${escapeHtml(travelLabel)}</span>
                </div>
                <div class="w8-card-meta-row">
                  <span>生活专精：${escapeHtml(profText)}</span>
                </div>
                <div class="w8-card-meta-row">
                  <span>当前绑定世界：<strong>${escapeHtml(boundWorldName)}</strong>（${escapeHtml(boundModeBadge)}）</span>
                  ${pendingClaims > 0 ? `<span class="w8-claim-alert">待领箱 ${pendingClaims} 件</span>` : ''}
                </div>
                <div class="w8-card-actions">
                  <button
                    type="button"
                    class="w8-bronze-btn ${isActive ? 'is-disabled' : ''}"
                    data-w8-action="switch-passport"
                    data-passport-id="${escapeHtml(p.passportId)}"
                  >${isActive ? '当前操控中' : '切换为此角色'}</button>
                  ${
                    vm.worlds.length > 0
                      ? `<button
                          type="button"
                          class="w8-bronze-btn is-secondary"
                          data-w8-action="bind-world"
                          data-passport-id="${escapeHtml(p.passportId)}"
                          data-world-id="${escapeHtml(vm.worlds[0].worldId)}"
                        >切换绑定世界</button>`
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
      ? `<div class="w8-empty-box">传家宝共享匣暂无寄放器物，可将非灵魂绑定的传世工具或披风存入供名下其他角色取用。</div>`
      : vm.heirloomStash.items
          .map((item) => {
            const itemTitle =
              item.nameZh ||
              item.provenance?.itemDisplayName ||
              item.definitionId ||
              item.id ||
              '传家器物';
            const firstOwner = item.provenance?.firstOwnerDisplayName || '本账号角色';
            const originWorld = item.provenance?.originWorldName || '母界工坊';
            return `
              <div class="w8-stash-row" data-stash-instance="${escapeHtml(item.instanceId)}">
                <div class="w8-stash-info">
                  <strong>${escapeHtml(itemTitle)}</strong>
                  <span>首任持有：${escapeHtml(firstOwner)} | 出自：${escapeHtml(originWorld)}</span>
                </div>
                <button
                  type="button"
                  class="w8-bronze-btn"
                  data-w8-action="withdraw-heirloom"
                  data-instance-id="${escapeHtml(item.instanceId)}"
                  data-target-passport-id="${escapeHtml(vm.activePassportId || '')}"
                >取出至当前角色</button>
              </div>
            `;
          })
          .join('');

  const depositCandidatesHtml =
    depositableItems.length === 0
      ? ''
      : `
        <div class="w8-deposit-bar">
          <span class="w8-sub-label">当前角色可存入传家宝匣：</span>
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
                  >存入：${escapeHtml(label)}</button>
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
          <span>经济互信圈：${escapeHtml(card.trustCircleZh)}</span>
          ${card.presetId ? `<span>预设代号：<code>${escapeHtml(card.presetId)}</code></span>` : ''}
          <span>名下已有：${matchingWorlds.length} 座世界</span>
        </div>
      </div>
    `;
  }).join('');

  const carryPoliciesHtml = FRIEND_ROOM_CARRY_POLICIES.map((pol) => {
    const isSelected = pol.carryMode === vm.selectedCarryMode;
    return `
      <div
        class="w8-carry-policy-card ${isSelected ? 'is-active' : ''}"
        data-w8-action="select-carry-mode"
        data-carry-mode="${escapeHtml(pol.carryMode)}"
      >
        <div class="w8-card-head">
          <strong>${escapeHtml(pol.labelZh)}</strong>
          <span class="w8-pill-badge">${escapeHtml(pol.tagZh)}</span>
        </div>
        <p class="w8-card-desc">${escapeHtml(pol.descZh)}</p>
      </div>
    `;
  }).join('');

  return `
    <div class="w8-panel-root" data-w8-panel="roster-and-world-mode">
      <section class="w8-panel-section">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('polity.adventurer_guild', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>多角色护照花名册（${escapeHtml(vm.profileDisplayName)}）</h3>
          </div>
          <span class="w8-section-count">已登记 ${vm.passports.length} 名角色 / ${vm.worlds.length} 座世界</span>
        </header>
        <div class="w8-roster-grid">
          ${passportCardsHtml}
        </div>
      </section>

      <section class="w8-panel-section">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('ui.inventory', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>账号传家宝共享匣</h3>
          </div>
          <span class="w8-section-count">容量 ${vm.heirloomStash.items.length} / ${vm.heirloomStash.capacity}</span>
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
            <h3>双世界模式与好友房间携带规则预览</h3>
          </div>
          <span class="w8-section-count">官方精选预设：${escapeHtml(vm.standardPresetId)}</span>
        </header>
        <div class="w8-dual-world-grid">
          ${worldModesHtml}
        </div>
        <div class="w8-carry-policy-grid" role="group" aria-label="好友房间携带规则预览">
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
  }

  renderHtml(overrides = {}) {
    return renderRosterAndWorldModePanelHtml({
      rosterStore: this.rosterStore,
      profileId: this.profileId,
      selectedCarryMode: this.selectedCarryMode,
      ...overrides,
    });
  }
}
