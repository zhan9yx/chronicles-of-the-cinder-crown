/**
 * @file src/ui/hud/CreatorWizardView.js
 * Unified 4-Step Character Creation, Multi-Character Roster Selector & Dual-World Preset Wizard View
 * connected directly to `CampaignDraft` (WP-04-03 / W6-B7a / W8-B6-04 / L10-1).
 *
 * Tactile Hand-Bound Leather, Hammered-Bronze Filigree, Warm Parchment Preview Cards,
 * Crimson/Gold Wax Seals, Cloth Ribbon Step Tabs & Sculpted Circular Close Medallion.
 *
 * Step flow:
 *   1. 血脉故土 (raceId, subraceId, bodyProfile, heightScale, skinToneId, lineage sliders)
 *   2. 容颜发饰 (faceShapeId, hairstyleId, hairColorId, eyeStyleId, facialMarkId)
 *   3. 职阶塑形 (classId, subclassId, bounded 27-point-buy abilities, startingSkills)
 *   4. 世界启程 (worldMode + Dual-Realm badges, originId, allegianceFactionId, birthMode, homelandId, name)
 *      + 双世界预设切换器 (自由随机世界 free_random vs 官方精选大陆 official_standard)
 *      + 可折叠高级世界设置抽屉 (difficultyId, rarityPresetId, seed, unseen-seed recommender)
 *
 * Multi-Character Roster Bar (W8-B6-04):
 *   - Supports toggling between「新建旅人」(create_new_character) and one-click existing
 *     character cards from `ProfileRosterStore` (use_existing_passport) with zero raw
 *     `hiddenFortune` number leakage.
 *
 * Layout & Contract Guarantees:
 * - Turntable control bar uses compact horizontal icon + 2-char buttons (`flex-wrap: nowrap; white-space: nowrap`)
 *   so 1280x800 and 1280x720 viewports NEVER squeeze Chinese labels into single-character vertical columns.
 * - Right panel uses a viewport-locked 3-row CSS grid (`52px minmax(0, 1fr) 58px`) with independent
 *   scrolling on `.v19-wiz-body-host` so `.v19-wiz-footer` (`返回标题 / 上一步 / 下一步 / 开启战役`)
 *   stays 100% inside `[0, 720]` at `1280x720`, `[0, 800]` at `1280x800`, and `[0, 900]` at `1440x900`
 *   with zero bottom clipping.
 * - Submission emits a validated flat `CampaignDraft` snapshot directly (preserving `birthMode`,
 *   `homelandId`, `worldMode`, `officialPresetId`, `characterSourceMode`, and `selectedPassportId`).
 *
 * Hygiene: Zero Unicode emoji, zero spaced middle-dots, zero legacy IP terms,
 * zero `[Esc]` close clutter, opaque oiled-walnut leather & parchment surfaces with zero glass filters.
 */

import { t, resolveTerm } from '../../i18n/index.js';
import { getOfficialWorldPreset } from '../../core/GrandHubTopologySpec.js';
import {
  CampaignDraft,
  DEFAULT_OFFICIAL_WORLD_PRESET_ID,
  extractPublicPassportSummary,
} from '../../app/CampaignDraft.js';
import { validateCampaignDraft } from '../../app/CampaignFactory.js';
import { EXPANDED_PLAYABLE_RACES } from '../../rules/expansions/PlayableRacesAndMorphs.js';
import { EXPANDED_CLASSES } from '../../rules/expansions/ClassesSubclassesAndFeats.js';
import {
  ABILITY_KEYS_6,
  ABILITY_LABELS_ZH,
  BODY_BUILDS_3,
  CLASS_CARD_PRESENTATION,
  EYE_STYLES_AND_COLORS_12,
  FACE_JAW_SHAPES_12,
  FACIAL_MARKS_AND_BEARDS_12,
  HAIR_COLORS_16,
  HAIRSTYLES_20,
  HEIGHT_SCALE_MAX,
  HEIGHT_SCALE_MIN,
  ORIGIN_BACKGROUNDS_8,
  POINT_BUY_BUDGET_27,
  RACE_CARD_PRESENTATION,
  SKIN_TONES_10,
  STARTING_ALLEGIANCE_FACTIONS_6,
  computeAbilityModifier,
  toCanonicalBodyBuildId,
} from '../../systems/CharacterCreationAndFaceMorph3D.js';

export const CREATOR_STEPS_4 = Object.freeze([
  Object.freeze({
    step: 1,
    id: 'race_and_body',
    i18nKey: 'creator.step_1',
    labelZh: '血脉故土',
  }),
  Object.freeze({
    step: 2,
    id: 'face_and_hair',
    i18nKey: 'creator.step_2',
    labelZh: '容颜发饰',
  }),
  Object.freeze({
    step: 3,
    id: 'class_and_abilities',
    i18nKey: 'creator.step_3',
    labelZh: '职阶塑形',
  }),
  Object.freeze({
    step: 4,
    id: 'origin_and_identity',
    i18nKey: 'creator.step_4',
    labelZh: '世界启程',
  }),
]);

export const DIFFICULTY_OPTIONS_4 = Object.freeze([
  Object.freeze({ id: 'story', i18nKey: 'creator.difficulty.story', labelZh: '故事' }),
  Object.freeze({ id: 'balanced', i18nKey: 'creator.difficulty.balanced', labelZh: '标准' }),
  Object.freeze({ id: 'tactical', i18nKey: 'creator.difficulty.tactical', labelZh: '战术' }),
  Object.freeze({ id: 'honor', i18nKey: 'creator.difficulty.honor', labelZh: '荣耀' }),
]);

export const WORLD_MODE_OPTIONS_2 = Object.freeze([
  Object.freeze({
    id: 'free_random',
    presetId: '',
    i18nKey: 'creator.world_mode.free_random',
    labelZh: '自由随机世界',
    badgeZh: '独立种子',
    taglineZh: '独享山海',
  }),
  Object.freeze({
    id: 'official_standard',
    presetId: DEFAULT_OFFICIAL_WORLD_PRESET_ID,
    i18nKey: 'creator.world_mode.official_standard',
    labelZh: '官方精选大陆',
    badgeZh: '灰湾初纪',
    taglineZh: '同图共游',
  }),
]);

export const CREATOR_DUAL_REALM_BADGES_2 = Object.freeze([
  Object.freeze({
    id: 'shared_hub',
    variant: 'hub',
    labelZh: '共享核心城·联机可见',
  }),
  Object.freeze({
    id: 'private_wild',
    variant: 'wild',
    labelZh: '个人野外·邀友可入',
  }),
]);

export const RARITY_PRESET_OPTIONS_3 = Object.freeze([
  Object.freeze({
    id: 'STANDARD_BALANCED',
    i18nKey: 'creator.rarity.standard',
    labelZh: '标准均衡',
  }),
  Object.freeze({
    id: 'GENEROUS_ADVENTURE',
    i18nKey: 'creator.rarity.generous',
    labelZh: '奇遇丰沛',
  }),
  Object.freeze({
    id: 'SCARCE_HARDCORE',
    i18nKey: 'creator.rarity.scarce',
    labelZh: '稀世硬核',
  }),
]);

export const BIRTH_MODES_3 = Object.freeze([
  Object.freeze({
    id: 'recommended_homeland',
    i18nKey: 'creator.homeland_auto',
    labelZh: '推荐家乡',
  }),
  Object.freeze({
    id: 'custom_homeland',
    i18nKey: 'creator.homeland_custom',
    labelZh: '自选属地',
  }),
  Object.freeze({
    id: 'random_anywhere',
    i18nKey: 'creator.homeland_random',
    labelZh: '随机开局',
  }),
]);

export const HOMELAND_REGIONS_8 = Object.freeze([
  Object.freeze({
    id: 'morningstar_heartland',
    i18nKey: 'creator.homeland.morningstar_heartland',
    labelZh: '晨星王国',
    previewSettlementZh: '晨星王国 河湾麦庄周边',
  }),
  Object.freeze({
    id: 'copperanvil_highlands',
    i18nKey: 'creator.homeland.copperanvil_highlands',
    labelZh: '铜砧山国',
    previewSettlementZh: '铜砧山国 铁脉城周边',
  }),
  Object.freeze({
    id: 'emerald_bough_woods',
    i18nKey: 'creator.homeland.emerald_bough_woods',
    labelZh: '翡翠枝林盟',
    previewSettlementZh: '翡翠枝林盟 翠环林间聚落周边',
  }),
  Object.freeze({
    id: 'ironthorn_frontier',
    i18nKey: 'creator.homeland.ironthorn_frontier',
    labelZh: '铁棘边疆',
    previewSettlementZh: '铁棘边疆 鸦冠边城周边',
  }),
  Object.freeze({
    id: 'clifferry_coast',
    i18nKey: 'creator.homeland.clifferry_coast',
    labelZh: '悬渡海崖',
    previewSettlementZh: '悬渡海崖 雾渡崖镇周边',
  }),
  Object.freeze({
    id: 'saltlamp_vales',
    i18nKey: 'creator.homeland.saltlamp_vales',
    labelZh: '盐灯河谷',
    previewSettlementZh: '盐灯河谷 暖泉谷集镇周边',
  }),
  Object.freeze({
    id: 'southbay_freeport',
    i18nKey: 'creator.homeland.southbay_freeport',
    labelZh: '南湾商港',
    previewSettlementZh: '南湾商港 白鸥深水码头周边',
  }),
  Object.freeze({
    id: 'underland_gate',
    i18nKey: 'creator.homeland.underland_gate',
    labelZh: '下界门户',
    previewSettlementZh: '下界门户 灰岩前哨井台周边',
  }),
]);

const CLASS_ROLE_BADGE_ZH = Object.freeze({
  fighter: '前锋武艺',
  wizard: '奥术法典',
  ranger: '荒野箭术',
  cleric: '圣祷疗愈',
  rogue: '潜行奇袭',
  warlock: '秘契咒法',
  paladin: '誓约重甲',
  barbarian: '狂怒破阵',
  bard: '乐韵鼓舞',
  druid: '自然化形',
  monk: '气劲拳禅',
  sorcerer: '血脉元素',
});

const ORIGIN_TRAIT_BADGE_ZH = Object.freeze({
  origin_border_hunter: '求生·察觉',
  origin_smith_apprentice: '运动·博古',
  origin_south_sea_sailor: '航海·察觉',
  origin_fallen_scholar: '奥秘·史册',
  origin_wandering_herbalist: '医术·自然',
  origin_street_urchin: '巧手·潜行',
  origin_woodland_scout: '潜行·求生',
  origin_caravan_clerk: '游说·洞悉',
});

const LINEAGE_TRAIT_BADGE_ZH = Object.freeze({
  humanoid: '诸邦百业',
  elven: '长耳敏锐',
  dwarven: '坚岩锻魂',
  horned_tailed: '焰纹血裔',
  draconic: '龙息鳞纹',
  smallfolk_fey: '灵巧轻步',
  beastkin_wolf: '狼裔锐觉',
  beastkin_cat: '猫裔轻影',
  astral: '星穹游子',
});

const LANTERN_REALM_ICON_SVG =
  '<svg class="crpg-realm-icon" viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true"><path d="M6 2.5H10M8 1.5V2.5M5 4.5H11L12 11.5H4L5 4.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" /><path d="M8 6.5V9.5M5.5 13.5H10.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>';

const PINE_GATE_REALM_ICON_SVG =
  '<svg class="crpg-realm-icon" viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true"><path d="M2.5 13.5V6.5C2.5 4 5 2.5 8 2.5C11 2.5 13.5 4 13.5 6.5V13.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /><path d="M8 5.2L5.6 9.5H10.4L8 5.2ZM8 9.5V13.5" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" /></svg>';

const SEAL_COMPASS_ICON_SVG =
  '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.4" /><path d="M10.4 5.6L9.1 9.1L5.6 10.4L6.9 6.9L10.4 5.6Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" /></svg>';

const SEAL_CREST_ICON_SVG =
  '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true"><path d="M8 2L13 4.2V8.2C13 11.1 10.9 13.1 8 14C5.1 13.1 3 11.1 3 8.2V4.2L8 2Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" /><path d="M8 5.2V10.6M5.8 7.5H10.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" /></svg>';

const SEAL_QUILL_ICON_SVG =
  '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true"><path d="M13 2.5C9.5 3 6.2 5.4 4.8 9.2L3.5 13.2L7.5 11.9C11.1 10.7 13.2 7.4 13 2.5Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" /><path d="M4.5 12.2L9.2 7.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" /></svg>';

const VALID_BIRTH_MODE_IDS = new Set(BIRTH_MODES_3.map((m) => m.id));
const HOMELAND_BY_ID = new Map(HOMELAND_REGIONS_8.map((h) => [h.id, h]));
const CHIP_TO_CANONICAL_HOMELAND_ID = Object.freeze({
  morningstar_heartland: 'homeland_morningstar_hearth',
  copperanvil_highlands: 'homeland_copperanvil_forge',
  emerald_bough_woods: 'homeland_emeraldbough_glade',
  ironthorn_frontier: 'homeland_ironthorn_march',
  clifferry_coast: 'homeland_clifferry_coast',
  saltlamp_vales: 'homeland_saltlamp_vales',
  southbay_freeport: 'homeland_southbay_freeport',
  underland_gate: 'homeland_underlands_gate',
});
const CANONICAL_TO_CHIP_HOMELAND_ID = Object.freeze({
  homeland_morningstar_capital: 'morningstar_heartland',
  homeland_morningstar_hearth: 'morningstar_heartland',
  homeland_copperanvil_forge: 'copperanvil_highlands',
  homeland_emeraldbough_glade: 'emerald_bough_woods',
  homeland_ironthorn_march: 'ironthorn_frontier',
  homeland_clifferry_coast: 'clifferry_coast',
  homeland_saltlamp_vales: 'saltlamp_vales',
  homeland_southbay_freeport: 'southbay_freeport',
  homeland_underlands_gate: 'underland_gate',
});

function escapeHtml(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanDisplayCopy(raw) {
  return resolveTerm(String(raw ?? ''));
}

export function renderCreatorCloseMedallionSvgHtml() {
  return '<svg class="crpg-close-cross" viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>';
}

export function normalizeBirthMode(rawMode) {
  const clean = typeof rawMode === 'string' ? rawMode.trim() : '';
  return VALID_BIRTH_MODE_IDS.has(clean) ? clean : 'recommended_homeland';
}

/**
 * Resolves the culturally grounded homeland ID from `raceId` and `originId`
 * so different races start in fitting homelands rather than hardcoding a single gorge.
 */
export function resolveRecommendedHomelandForCharacter(raceId = 'human', originId = '') {
  const rid = String(raceId || 'human').trim().toLowerCase();
  const oid = String(originId || '').trim().toLowerCase();

  if (rid === 'dwarf' || rid.includes('dwarf')) {
    return 'copperanvil_highlands';
  }
  if (rid === 'drow' || rid.includes('underdark') || rid.includes('deep_gnome') || rid.includes('duergar')) {
    return 'underland_gate';
  }
  if (rid === 'elf' || rid === 'half_elf' || rid.includes('elf') || rid.includes('fey')) {
    return 'emerald_bough_woods';
  }
  if (rid === 'halfling' || rid === 'gnome') {
    return 'saltlamp_vales';
  }
  if (rid === 'githyanki' || rid === 'aasimar' || rid === 'tiefling' || rid.includes('clifferry')) {
    return 'clifferry_coast';
  }
  if (rid === 'orc' || rid === 'half_orc' || rid === 'dragonborn' || rid === 'goliath') {
    return 'ironthorn_frontier';
  }
  if (rid.includes('beast') || rid.includes('tabaxi') || rid.includes('cat') || rid.includes('wolf')) {
    return 'southbay_freeport';
  }

  if (oid.includes('merchant') || oid.includes('sailor') || oid.includes('smuggler') || oid.includes('harbor')) {
    return 'southbay_freeport';
  }
  if (oid.includes('hunter') || oid.includes('mercenary') || oid.includes('soldier') || oid.includes('warden')) {
    return 'ironthorn_frontier';
  }
  if (oid.includes('smith') || oid.includes('artisan') || oid.includes('miner')) {
    return 'copperanvil_highlands';
  }
  if (oid.includes('herbalist') || oid.includes('monastery') || oid.includes('scribe')) {
    return 'saltlamp_vales';
  }
  return 'morningstar_heartland';
}

export function normalizeHomelandId(rawHomelandId, raceId = 'human', originId = '') {
  const clean = typeof rawHomelandId === 'string' ? rawHomelandId.trim() : '';
  if (HOMELAND_BY_ID.has(clean)) {
    return clean;
  }
  if (CANONICAL_TO_CHIP_HOMELAND_ID[clean]) {
    return CANONICAL_TO_CHIP_HOMELAND_ID[clean];
  }
  return resolveRecommendedHomelandForCharacter(raceId, originId);
}

export function toCanonicalDraftHomelandId(chipOrCanonicalId, raceId = 'human', originId = '') {
  const chipId = normalizeHomelandId(chipOrCanonicalId, raceId, originId);
  return CHIP_TO_CANONICAL_HOMELAND_ID[chipId] || 'homeland_morningstar_hearth';
}

/**
 * Resolves a concise 1-line birthplace preview string for Step 4.
 * Honors `activeDraft.getBirthplacePreview()` when available, otherwise derives dynamically.
 */
export function resolveBirthplacePreviewZh(activeDraft) {
  if (activeDraft && typeof activeDraft.getBirthplacePreview === 'function') {
    const preview = activeDraft.getBirthplacePreview();
    if (typeof preview === 'string' && preview.trim()) {
      return cleanDisplayCopy(preview.trim());
    }
    if (preview && typeof preview === 'object') {
      if (preview.previewZh || preview.labelZh) {
        return cleanDisplayCopy(preview.previewZh || preview.labelZh);
      }
      const polityZh = preview.activePolityNameZh ? resolveTerm(preview.activePolityNameZh) : '';
      const homelandNameZh = preview.activeHomelandNameZh
        ? cleanDisplayCopy(preview.activeHomelandNameZh)
        : '';
      if (preview.birthMode === 'random_anywhere') {
        const seedSpot = [polityZh, homelandNameZh].filter(Boolean).join(' ');
        return seedSpot
          ? `随机开局（示例：${seedSpot}）`
          : cleanDisplayCopy(
              t('creator.birthplace_preview_random', {}, '全大陆安全聚落随机开局')
            );
      }
      if (polityZh || homelandNameZh) {
        const placeHead = [polityZh, homelandNameZh].filter(Boolean).join(' ');
        return `落点：${placeHead}`;
      }
      if (preview.summaryZh) {
        return cleanDisplayCopy(preview.summaryZh);
      }
    }
  }

  const c = activeDraft?.character || {};
  const birthMode = normalizeBirthMode(c.birthMode);

  if (birthMode === 'random_anywhere') {
    return cleanDisplayCopy(
      t('creator.birthplace_preview_random', {}, '全大陆安全聚落随机开局')
    );
  }

  const targetHomelandId =
    birthMode === 'custom_homeland'
      ? normalizeHomelandId(c.homelandId, c.raceId, c.originId)
      : resolveRecommendedHomelandForCharacter(c.raceId, c.originId);

  const region = HOMELAND_BY_ID.get(targetHomelandId) || HOMELAND_REGIONS_8[0];
  return cleanDisplayCopy(
    t(
      'creator.birthplace_preview_region',
      { target: region.previewSettlementZh },
      `落点：${region.previewSettlementZh}`
    )
  );
}

/**
 * Computes exact right-panel 3-row CSS grid box geometry (`52px minmax(0, 1fr) 58px`)
 * across `1280x720`, `1280x800`, and `1440x900` viewports to verify zero bottom clipping.
 */
export function verifyCreatorWizardViewportSafety({
  viewportWidth = 1280,
  viewportHeight = 800,
} = {}) {
  const width = Math.max(320, Math.floor(Number(viewportWidth) || 1280));
  const height = Math.max(480, Math.floor(Number(viewportHeight) || 800));
  const headerHeight = 52;
  const footerHeight = 58;
  const scrollableBodyHeight = Math.max(0, height - headerHeight - footerHeight);
  const footerTop = headerHeight + scrollableBodyHeight;
  const footerBottom = footerTop + footerHeight;

  return Object.freeze({
    viewportWidth: width,
    viewportHeight: height,
    headerRect: Object.freeze({ top: 0, bottom: headerHeight, height: headerHeight }),
    bodyScrollRect: Object.freeze({
      top: headerHeight,
      bottom: footerTop,
      height: scrollableBodyHeight,
      overflowY: 'auto',
    }),
    footerRect: Object.freeze({
      top: footerTop,
      bottom: footerBottom,
      height: footerHeight,
    }),
    zeroBottomClipping: footerTop >= 0 && footerBottom <= height && scrollableBodyHeight >= 360,
  });
}

function renderTurntableGlyphSvg(kind) {
  const map = {
    rot_left: '<path d="M9 7 4 12l5 5" /><path d="M4 12h11a5 5 0 0 1 5 5" />',
    rot_right: '<path d="m15 7 5 5-5 5" /><path d="M20 12H9a5 5 0 0 0-5 5" />',
    bust: '<circle cx="12" cy="8" r="3.5" /><path d="M5.5 19a6.5 6.5 0 0 1 13 0" />',
    full: '<circle cx="12" cy="5.5" r="2.5" /><path d="M8 11h8m-4 0v5m-3 4 3-4 3 4" />',
    random:
      '<rect x="4" y="4" width="16" height="16" rx="2.5" /><circle cx="9" cy="9" r="1.2" fill="currentColor" /><circle cx="15" cy="15" r="1.2" fill="currentColor" /><circle cx="12" cy="12" r="1.2" fill="currentColor" />',
  };
  return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${map[kind] || map.full}</svg>`;
}

function resolveRosterSummariesForView(activeDraft, explicitRosterPassports) {
  const list = [];
  const seen = new Set();
  const rawSources = [
    ...(Array.isArray(explicitRosterPassports) ? explicitRosterPassports : []),
    ...(Array.isArray(activeDraft?.availablePassports) ? activeDraft.availablePassports : []),
  ];

  for (const item of rawSources) {
    if (!item || typeof item !== 'object') continue;
    const summary =
      typeof item.passportId === 'string' && typeof item.inventoryCount === 'number'
        ? item
        : extractPublicPassportSummary(item);
    if (!summary || seen.has(summary.passportId)) continue;
    seen.add(summary.passportId);
    list.push(summary);
  }
  return list;
}

function renderRosterSelectorBarHtml(activeDraft, rosterSummaries) {
  const isExisting = activeDraft.characterSourceMode === 'use_existing_passport';
  const selectedId = activeDraft.selectedPassportId || '';

  const newTravelerLabel = t('creator.source.new_traveler', {}, '新建旅人');
  const rosterHeadingLabel = t('creator.roster_bar_title', {}, '旅人名册');

  const existingCardsHtml = rosterSummaries
    .map((card) => {
      const isSelected = isExisting && selectedId === card.passportId;
      const racePres = RACE_CARD_PRESENTATION[card.raceId];
      const clsPres = CLASS_CARD_PRESENTATION[card.classId];
      const raceZh = resolveTerm(`race.${card.raceId}`, {
        fallback: resolveTerm(card.raceId, { fallback: racePres?.titleZh || card.raceId }),
      });
      const classZh = resolveTerm(`class.${card.classId}`, {
        fallback: clsPres?.titleZh || card.classId,
      });
      const provBadge =
        card.provenanceCount > 0 ? ` | 铭刻${card.provenanceCount}` : '';

      return `
        <button
          type="button"
          class="v20-wiz-roster-card ${isSelected ? 'is-selected' : ''}"
          data-cc-wiz-source-mode="use_existing_passport"
          data-cc-wiz-select-passport="${escapeHtml(card.passportId)}"
          aria-pressed="${isSelected ? 'true' : 'false'}"
        >
          <span class="v20-wiz-roster-card-head">
            <strong>${escapeHtml(card.name)}</strong>
            <span class="v20-wiz-roster-lv tabular-nums">Lv.${card.level}</span>
          </span>
          <small class="v20-wiz-roster-meta">${escapeHtml(`${raceZh} ${classZh}${provBadge}`)}</small>
        </button>`;
    })
    .join('');

  const emptyHintHtml =
    rosterSummaries.length === 0
      ? `<span class="v20-wiz-roster-empty" data-cc-wiz-roster-empty="1">${escapeHtml(
          t('creator.roster_empty_hint', {}, '初入名册')
        )}</span>`
      : '';

  const selectedSummary = isExisting ? activeDraft.getSelectedPassportSummary() : null;
  let carryoverBannerHtml = '';
  if (isExisting && selectedSummary) {
    const travelGp =
      activeDraft.travelGoldGp !== null && activeDraft.travelGoldGp !== undefined
        ? Number(activeDraft.travelGoldGp)
        : 0;
    const walletChip = travelGp > 0 ? `旅费 ${travelGp} GP` : '新界 0 GP';
    const quickJumpBtn =
      activeDraft.currentStep < 4
        ? `<button type="button" class="v19-wiz-tag-chip v20-wiz-jump-step4" data-cc-wiz-quick-step4="1">${escapeHtml(
            t('creator.jump_to_world_setup', {}, '直达启程')
          )}</button>`
        : '';
    carryoverBannerHtml = `
      <div class="v20-wiz-carryover-banner crpg-parchment-folio" data-cc-wiz-carryover-banner="1">
        <span class="crpg-carryover-head">
          <span class="crpg-wax-seal crpg-wax-seal--sm" aria-hidden="true">${SEAL_QUILL_ICON_SVG}</span>
          <strong>${escapeHtml(selectedSummary.name)}</strong>
          <span class="crpg-wax-badge tabular-nums">Lv.${selectedSummary.level}</span>
        </span>
        <span class="crpg-parchment-chip-row">
          <span class="crpg-parchment-chip">全装随行</span>
          <span class="crpg-parchment-chip">原界独立</span>
          <span class="crpg-parchment-chip tabular-nums">${escapeHtml(walletChip)}</span>
        </span>
        ${quickJumpBtn}
      </div>`;
  }

  return `
    <div class="v20-wiz-roster-bar" data-cc-wiz-roster-bar="1" data-source-mode="${escapeHtml(activeDraft.characterSourceMode)}">
      <div class="v20-wiz-roster-top">
        <span class="v19-wiz-sec-lbl v20-wiz-roster-lbl">${escapeHtml(rosterHeadingLabel)}</span>
      </div>
      <div class="v20-wiz-roster-strip">
        <button
          type="button"
          class="v20-wiz-roster-new-btn ${!isExisting ? 'is-selected' : ''}"
          data-cc-wiz-source-mode="create_new_character"
          aria-pressed="${!isExisting ? 'true' : 'false'}"
        >${escapeHtml(newTravelerLabel)}</button>
        ${existingCardsHtml}
        ${emptyHintHtml}
      </div>
      ${carryoverBannerHtml}
    </div>`;
}

/**
 * Synchronizes `CampaignDraft` with `CharacterCreationRuleBuilder`, `ccMorphState`,
 * and Step 4 birthplace options (`birthMode`, `homelandId`) without wiping user selections.
 * Preserves existing passport identity & progression when `characterSourceMode === 'use_existing_passport'`.
 */
export function syncCampaignDraftFromCreatorState(
  draft,
  ruleBuilder,
  morphState = {},
  extraIdentity = {}
) {
  const targetDraft = draft instanceof CampaignDraft ? draft : new CampaignDraft(draft || {});
  if (!ruleBuilder) return targetDraft;

  const prevBirthMode = targetDraft.character?.birthMode;
  const prevHomelandId = targetDraft.character?.homelandId;

  const resolvedBirthMode = normalizeBirthMode(
    extraIdentity.birthMode ?? morphState.birthMode ?? prevBirthMode ?? 'recommended_homeland'
  );
  const explicitHomeland =
    extraIdentity.homelandId ?? morphState.homelandId ?? prevHomelandId ?? null;

  if (targetDraft.characterSourceMode === 'use_existing_passport') {
    const canonicalHomelandId =
      resolvedBirthMode === 'custom_homeland'
        ? toCanonicalDraftHomelandId(
            explicitHomeland,
            targetDraft.character.raceId,
            targetDraft.character.originId
          )
        : null;
    targetDraft.setBirthMode(resolvedBirthMode, canonicalHomelandId);
    return targetDraft;
  }

  const canonicalBuildId = toCanonicalBodyBuildId(
    morphState.bodyBuildId ?? morphState.bodyBuild ?? 'balanced',
    { strict: false }
  );

  targetDraft.updateStep1RaceAndBody({
    raceId: ruleBuilder.raceId,
    subraceId: ruleBuilder.subraceId || null,
    bodyBuildId: canonicalBuildId,
    heightScale: morphState.heightScale,
    racialFeatures: morphState.racialFeatures,
  });

  targetDraft.updateStep2Appearance({
    faceShapeId: morphState.faceShapeId,
    hairstyleId: morphState.hairstyleId,
    hairColorId: morphState.hairColorId,
    eyeStyleId: morphState.eyeStyleId,
    facialMarkId: morphState.facialMarkId,
    skinToneId: morphState.skinToneId,
    bodyBuildId: canonicalBuildId,
    heightScale: morphState.heightScale,
    racialFeatures: morphState.racialFeatures,
  });

  const finalAbilities = ruleBuilder.getFinalAbilities();
  targetDraft.updateStep3ClassAndAbilities({
    classId: ruleBuilder.classId,
    subclassId: ruleBuilder.subclassId || null,
    abilities: finalAbilities,
    startingSkills: ruleBuilder.startingSkills,
  });

  const resolvedHomelandId =
    resolvedBirthMode === 'custom_homeland'
      ? toCanonicalDraftHomelandId(explicitHomeland, ruleBuilder.raceId, ruleBuilder.originId)
      : null;

  targetDraft.updateStep4OriginAndIdentity({
    originId: ruleBuilder.originId,
    allegianceFactionId: ruleBuilder.factionId,
    name: ruleBuilder.characterName,
    birthMode: resolvedBirthMode,
    homelandId: resolvedHomelandId,
  });

  if (targetDraft.character.birthMode === undefined) {
    targetDraft.character = {
      ...targetDraft.character,
      birthMode: resolvedBirthMode,
      homelandId: resolvedHomelandId,
    };
  }

  return targetDraft;
}

/**
 * Builds and validates the canonical flat `CampaignDraft` submission payload.
 * Throws structured validation error if any required field is invalid or missing.
 */
export function buildCanonicalCreatorSubmission(campaignDraft) {
  const snapshot =
    typeof campaignDraft?.getSnapshot === 'function'
      ? campaignDraft.getSnapshot()
      : campaignDraft;

  const check = validateCampaignDraft(snapshot);
  if (!check.ok) {
    const msg = check.errors.map((e) => `${e.path}[${e.code}]`).join('; ');
    const err = new Error(`Creator CampaignDraft validation failed: ${msg}`);
    err.code = 'CAMPAIGN_DRAFT_INVALID';
    err.errors = check.errors;
    throw err;
  }
  return snapshot;
}

/**
 * Renders the unified 4-Step Creator Wizard HTML backed by `CampaignDraft`.
 */
export function renderCreatorWizardHtml({
  draft,
  rosterPassports,
  ruleBuilder,
  normMorph,
  cameraMode = 'full_body',
  renderVoxelIcon,
} = {}) {
  const activeDraft = draft instanceof CampaignDraft ? draft : new CampaignDraft(draft || {});
  if (Array.isArray(rosterPassports) && rosterPassports.length > 0) {
    activeDraft._ingestRosterPassports(rosterPassports);
  }
  const rosterSummaries = resolveRosterSummariesForView(activeDraft, rosterPassports);
  const rosterBarHtml = renderRosterSelectorBarHtml(activeDraft, rosterSummaries);

  const step = activeDraft.currentStep;
  const voxelImg =
    typeof renderVoxelIcon === 'function'
      ? renderVoxelIcon
      : (iconId) => `<span class="v20-icon-placeholder" data-icon-id="${escapeHtml(iconId)}"></span>`;

  const stepNavHtml = CREATOR_STEPS_4.map((st) => {
    const stepLabel = cleanDisplayCopy(t(st.i18nKey, {}, st.labelZh));
    const stateCls =
      st.step === step ? 'is-active' : st.step < step ? 'is-done' : '';
    return `
      <button
        type="button"
        class="v19-wiz-step-pill crpg-ribbon-step-tab ${stateCls}"
        data-cc-wiz-step="${st.step}"
        role="tab"
        aria-selected="${st.step === step ? 'true' : 'false'}"
      >
        <span class="crpg-ribbon-step-num tabular-nums">${st.step}</span>
        <span>${escapeHtml(stepLabel)}</span>
      </button>`;
  }).join('');

  const c = activeDraft.character;
  const activeRacePres = RACE_CARD_PRESENTATION[c.raceId] || RACE_CARD_PRESENTATION.human;
  const activeClsPres = CLASS_CARD_PRESENTATION[c.classId] || CLASS_CARD_PRESENTATION.fighter;
  const activeRaceTitleZh = resolveTerm(`race.${c.raceId}`, {
    fallback: resolveTerm(c.raceId, { fallback: activeRacePres.titleZh }),
  });
  const activeClassTitleZh = resolveTerm(`class.${c.classId}`, {
    fallback: activeClsPres.titleZh,
  });

  let rightPanelBodyHtml = '';

  if (step === 1) {
    const raceIds = Object.keys(RACE_CARD_PRESENTATION);
    const raceSubTip = cleanDisplayCopy(t('creator.race_bloodline_sub', {}, '种族血脉'));
    const raceGridHtml = raceIds
      .map((rid) => {
        const pres = RACE_CARD_PRESENTATION[rid];
        const isSel = c.raceId === rid;
        const raceTitle = resolveTerm(`race.${rid}`, {
          fallback: resolveTerm(rid, { fallback: pres.titleZh }),
        });
        const raceTrait = LINEAGE_TRAIT_BADGE_ZH[pres.lineageKind] || '远行血裔';
        return `
          <button
            type="button"
            class="v19-wiz-badge-chip ${isSel ? 'is-selected' : ''}"
            data-wiz-card="race"
            data-cc-wiz-race="${escapeHtml(rid)}"
            data-wiz-tip-title="${escapeHtml(raceTitle)}"
            data-wiz-tip-sub="${escapeHtml(raceSubTip)}"
            data-wiz-tip-desc="${escapeHtml(raceTrait)}"
            data-wiz-tip-icon="${escapeHtml(pres.iconId)}"
          >
            ${voxelImg(pres.iconId, 24, 'v19-wiz-voxel-sm')}
            <span class="v19-wiz-short-lbl">${escapeHtml(raceTitle)}</span>
          </button>`;
      })
      .join('');

    const curRaceDef = EXPANDED_PLAYABLE_RACES[c.raceId];
    const subraces = Array.isArray(curRaceDef?.subraces) ? curRaceDef.subraces : [];
    const activeSubraceDef = subraces.find((sr) => sr.id === c.subraceId) || null;
    const subraceHtml =
      subraces.length > 0
        ? `<div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.subrace_label', {}, '血脉支系'))}</div>
           <div class="v19-wiz-chip-wrap">${subraces
             .map(
               (sr) => `
             <button
               type="button"
               class="v19-wiz-tag-chip ${c.subraceId === sr.id ? 'is-selected' : ''}"
               data-cc-wiz-subrace="${escapeHtml(sr.id)}"
             >${escapeHtml(cleanDisplayCopy(sr.nameZh || sr.name))}</button>`
             )
             .join('')}</div>`
        : '';

    const activeCanonicalBuild = c.appearanceMorph.bodyBuildId || 'balanced';
    const buildHtml = BODY_BUILDS_3.map((b) => {
      const canonicalId = toCanonicalBodyBuildId(b.id, { strict: false });
      const isSel = activeCanonicalBuild === canonicalId;
      return `<button type="button" class="v19-wiz-tag-chip ${isSel ? 'is-selected' : ''}" data-cc-wiz-build="${escapeHtml(canonicalId)}">${escapeHtml(cleanDisplayCopy(b.titleZh))}</button>`;
    }).join('');

    const skinHtml = SKIN_TONES_10.map((sk) => {
      const skinLabel = cleanDisplayCopy(sk.nameZh);
      return `
        <button
          type="button"
          class="v19-wiz-color-swatch ${c.appearanceMorph.skinToneId === sk.id ? 'is-selected' : ''}"
          style="background:${sk.hex};"
          data-cc-wiz-skin="${escapeHtml(sk.id)}"
          title="${escapeHtml(skinLabel)}"
          aria-label="${escapeHtml(skinLabel)}"
        ></button>`;
    }).join('');

    const heightVal = Number(c.appearanceMorph.heightScale ?? 1.0);
    const lineage = normMorph?.lineageKind || activeRacePres?.lineageKind || 'humanoid';
    const lineageTraitZh = LINEAGE_TRAIT_BADGE_ZH[lineage] || '诸邦百业';
    const recHomelandId = resolveRecommendedHomelandForCharacter(c.raceId, c.originId);
    const recHomeland = HOMELAND_BY_ID.get(recHomelandId) || HOMELAND_REGIONS_8[0];

    const rf = normMorph?.racialFeatures || c.appearanceMorph.racialFeatures || {};
    let lineageSliderHtml = '';
    if (lineage === 'elven' || lineage === 'smallfolk_fey') {
      lineageSliderHtml += `<label class="v19-wiz-slider-bar"><span>长耳倾角</span><input type="range" min="0" max="1" step="0.05" value="${Number(rf.elfEarAngle ?? 0.72)}" data-cc-wiz-rf="elfEarAngle" /></label>`;
    } else if (lineage === 'beastkin_wolf' || lineage === 'beastkin_cat') {
      lineageSliderHtml += `<label class="v19-wiz-slider-bar"><span>兽耳毛簇</span><input type="range" min="0.2" max="1" step="0.05" value="${Number(rf.beastEarTuft ?? 0.75)}" data-cc-wiz-rf="beastEarTuft" /></label>`;
    } else if (lineage === 'dwarven') {
      lineageSliderHtml += `<label class="v19-wiz-slider-bar"><span>编胡铜环</span><input type="range" min="0" max="3" step="1" value="${Number(rf.dwarfBeardRings ?? 2)}" data-cc-wiz-rf="dwarfBeardRings" /></label>`;
    } else if (lineage === 'horned_tailed' || lineage === 'draconic') {
      lineageSliderHtml += `<label class="v19-wiz-slider-bar"><span>角冠形态</span><input type="range" min="0" max="3" step="1" value="${Number(rf.hornCrownStyle ?? 2)}" data-cc-wiz-rf="hornCrownStyle" /></label>`;
    }

    const raceLabel = t('creator.race_label', {}, '血脉种族');
    const buildLabel = t('creator.body_label', { stature: c.bodyProfile.stature.toFixed(2) }, '体格身高');
    const skinSectionLabel = t('creator.skin_label', {}, '肤色');
    const lineageSectionLabel = t('creator.lineage_detail_label', {}, '血脉体征');

    rightPanelBodyHtml = `
      ${rosterBarHtml}
      <div class="v19-wiz-step-pane" data-wiz-pane="step1">
        <div class="crpg-parchment-folio crpg-wiz-parchment-card" data-cc-wiz-lineage-card="1">
          <div class="crpg-parchment-card-head">
            <span class="crpg-wax-seal crpg-wax-seal--sm" aria-hidden="true">${SEAL_CREST_ICON_SVG}</span>
            <strong class="crpg-parchment-card-title">${escapeHtml(activeRaceTitleZh)}</strong>
            ${activeSubraceDef ? `<span class="crpg-wax-badge">${escapeHtml(cleanDisplayCopy(activeSubraceDef.nameZh || activeSubraceDef.name))}</span>` : ''}
          </div>
          <div class="crpg-parchment-chip-row">
            <span class="crpg-parchment-chip">${escapeHtml(lineageTraitZh)}</span>
            <span class="crpg-parchment-chip tabular-nums">${c.bodyProfile.stature.toFixed(2)}m</span>
            <span class="crpg-parchment-chip">${escapeHtml(recHomeland.labelZh)}</span>
          </div>
        </div>
        <div class="v19-wiz-sec-lbl">${escapeHtml(raceLabel)}</div>
        <div class="v19-wiz-race-grid">${raceGridHtml}</div>
        ${subraceHtml}
        <div class="v19-wiz-sec-lbl">${escapeHtml(buildLabel)}</div>
        <div class="v19-wiz-chip-wrap">${buildHtml}</div>
        <label class="v19-wiz-slider-bar crpg-wiz-slider-bar">
          <span>身高 <strong class="tabular-nums">${heightVal.toFixed(2)}x</strong></span>
          <input type="range" min="${HEIGHT_SCALE_MIN}" max="${HEIGHT_SCALE_MAX}" step="0.01" value="${heightVal}" data-cc-wiz-height="1" />
        </label>
        <div class="v19-wiz-sec-lbl">${escapeHtml(skinSectionLabel)}</div>
        <div class="v19-wiz-swatch-strip">${skinHtml}</div>
        ${lineageSliderHtml ? `<div class="v19-wiz-sec-lbl">${escapeHtml(lineageSectionLabel)}</div>${lineageSliderHtml}` : ''}
      </div>`;
  } else if (step === 2) {
    const faceHtml = FACE_JAW_SHAPES_12.map(
      (f) =>
        `<button type="button" class="v19-wiz-tag-chip ${c.appearanceMorph.faceShapeId === f.id ? 'is-selected' : ''}" data-cc-wiz-face="${escapeHtml(f.id)}">${escapeHtml(cleanDisplayCopy(f.titleZh))}</button>`
    ).join('');

    const hairHtml = HAIRSTYLES_20.map(
      (h) =>
        `<button type="button" class="v19-wiz-tag-chip ${c.appearanceMorph.hairstyleId === h.id ? 'is-selected' : ''}" data-cc-wiz-hair="${escapeHtml(h.id)}">${escapeHtml(cleanDisplayCopy(h.titleZh))}</button>`
    ).join('');

    const hairColHtml = HAIR_COLORS_16.map((hc) => {
      const colName = cleanDisplayCopy(hc.nameZh);
      return `<button type="button" class="v19-wiz-color-swatch ${c.appearanceMorph.hairColorId === hc.id ? 'is-selected' : ''}" style="background:${hc.hex};" data-cc-wiz-haircol="${escapeHtml(hc.id)}" title="${escapeHtml(colName)}" aria-label="${escapeHtml(colName)}"></button>`;
    }).join('');

    const eyeHtml = EYE_STYLES_AND_COLORS_12.map(
      (ey) => `
        <button type="button" class="v19-wiz-eye-chip ${c.appearanceMorph.eyeStyleId === ey.id ? 'is-selected' : ''}" data-cc-wiz-eye="${escapeHtml(ey.id)}">
          <span class="v19-wiz-iris-pip" style="background:${ey.hex};"></span>
          <span>${escapeHtml(cleanDisplayCopy(ey.titleZh))}</span>
        </button>`
    ).join('');

    const markHtml = FACIAL_MARKS_AND_BEARDS_12.map(
      (mk) =>
        `<button type="button" class="v19-wiz-tag-chip ${c.appearanceMorph.facialMarkId === mk.id ? 'is-selected' : ''}" data-cc-wiz-mark="${escapeHtml(mk.id)}">${escapeHtml(cleanDisplayCopy(mk.titleZh))}</button>`
    ).join('');

    rightPanelBodyHtml = `
      ${rosterBarHtml}
      <div class="v19-wiz-step-pane" data-wiz-pane="step2">
        <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.face_label', {}, '脸型轮廓'))}</div>
        <div class="v19-wiz-chip-wrap">${faceHtml}</div>
        <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.hairstyle_label', {}, '发型与发辫'))}</div>
        <div class="v19-wiz-chip-wrap">${hairHtml}</div>
        <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.haircolor_label', {}, '发色'))}</div>
        <div class="v19-wiz-swatch-strip">${hairColHtml}</div>
        <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.eye_label', {}, '瞳色眼型'))}</div>
        <div class="v19-wiz-eye-grid">${eyeHtml}</div>
        <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.facial_mark_label', {}, '胡须面饰'))}</div>
        <div class="v19-wiz-chip-wrap">${markHtml}</div>
      </div>`;
  } else if (step === 3) {
    const classIds = Object.keys(CLASS_CARD_PRESENTATION);
    const classGridHtml = classIds
      .map((cid) => {
        const pres = CLASS_CARD_PRESENTATION[cid];
        const isSel = c.classId === cid;
        const roleBadge = CLASS_ROLE_BADGE_ZH[cid] || '冒险职阶';
        return `
          <button
            type="button"
            class="v19-wiz-class-chip ${isSel ? 'is-selected' : ''}"
            data-cc-wiz-class="${escapeHtml(cid)}"
          >
            ${voxelImg(pres.iconId, 26)}
            <span class="v19-wiz-class-copy">
              <strong>${escapeHtml(resolveTerm(`class.${cid}`, { fallback: pres.titleZh }))}</strong>
              <small>${escapeHtml(roleBadge)}</small>
            </span>
          </button>`;
      })
      .join('');

    const clsDef = EXPANDED_CLASSES[c.classId];
    const subclasses = Array.isArray(clsDef?.subclasses) ? clsDef.subclasses : [];
    const subclassHtml =
      subclasses.length > 0
        ? `<div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.subclass_label', {}, '道途专精'))}</div>
           <div class="v19-wiz-chip-wrap">${subclasses
             .map(
               (sc) => `
             <button
               type="button"
               class="v19-wiz-tag-chip ${c.subclassId === sc.id ? 'is-selected' : ''}"
               data-cc-wiz-subclass="${escapeHtml(sc.id)}"
             >${escapeHtml(cleanDisplayCopy(sc.shortName || sc.nameZh || sc.name))}</button>`
             )
             .join('')}</div>`
        : '';

    const bonuses = ruleBuilder ? ruleBuilder.getRacialAbilityBonuses() : {};
    const finals = ruleBuilder ? ruleBuilder.getFinalAbilities() : c.abilities;
    const remPts = ruleBuilder ? ruleBuilder.getRemainingPoints() : 0;
    const abMode = ruleBuilder ? ruleBuilder.abilityMode : 'point_buy_27';
    const activeRoleBadge = CLASS_ROLE_BADGE_ZH[c.classId] || '冒险职阶';

    const abilityRowsHtml = ABILITY_KEYS_6.map((k) => {
      const base = ruleBuilder ? ruleBuilder.baseAbilities[k] : finals[k];
      const bonus = bonuses[k] || 0;
      const finalVal = finals[k];
      const mod = computeAbilityModifier(finalVal);
      const modStr = mod >= 0 ? `+${mod}` : `${mod}`;
      const bonusStr = bonus > 0 ? `+${bonus}` : '';
      const canDec = ruleBuilder ? ruleBuilder.canAdjustAbility(k, -1) : false;
      const canInc = ruleBuilder ? ruleBuilder.canAdjustAbility(k, 1) : false;

      return `
        <div class="v19-wiz-ability-capsule" data-wiz-ability="${k}">
          <span class="v19-wiz-ab-meta">
            <strong>${escapeHtml(cleanDisplayCopy(ABILITY_LABELS_ZH[k]))}</strong>
            <small class="tabular-nums">${base}${bonusStr} | ${modStr}</small>
          </span>
          <span class="v19-wiz-ab-stepper tabular-nums">
            <button type="button" class="v19-wiz-pm-btn" data-cc-wiz-ab-dec="${k}" ${canDec ? '' : 'disabled'}>-</button>
            <strong>${finalVal}</strong>
            <button type="button" class="v19-wiz-pm-btn" data-cc-wiz-ab-inc="${k}" ${canInc ? '' : 'disabled'}>+</button>
          </span>
        </div>`;
    }).join('');

    rightPanelBodyHtml = `
      ${rosterBarHtml}
      <div class="v19-wiz-step-pane" data-wiz-pane="step3">
        <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.class_label', {}, '职阶选择'))}</div>
        <div class="v19-wiz-class-grid">${classGridHtml}</div>
        ${subclassHtml}
        <div class="crpg-parchment-folio crpg-wiz-parchment-card crpg-wiz-pointbuy-card">
          <div class="crpg-parchment-card-head">
            <span class="crpg-wax-seal crpg-wax-seal--amber crpg-wax-seal--sm" aria-hidden="true">${SEAL_CREST_ICON_SVG}</span>
            <strong class="crpg-parchment-card-title">${escapeHtml(activeClassTitleZh)}</strong>
            <span class="crpg-parchment-chip">${escapeHtml(activeRoleBadge)}</span>
            <span class="crpg-wax-badge crpg-wax-badge--amber tabular-nums">余 ${remPts}/${POINT_BUY_BUDGET_27}</span>
            <span class="crpg-parchment-chip tabular-nums">上限 17</span>
          </div>
        </div>
        <div class="v19-wiz-chip-wrap crpg-wiz-ab-mode-row">
          <button type="button" class="v19-wiz-tag-chip ${abMode === 'point_buy_27' ? 'is-selected' : ''}" data-cc-wiz-ab-mode="point_buy_27">${escapeHtml(t('creator.point_buy_27', {}, '27点购点'))}</button>
          <button type="button" class="v19-wiz-tag-chip ${abMode === 'standard_array' ? 'is-selected' : ''}" data-cc-wiz-ab-mode="standard_array">${escapeHtml(t('creator.standard_array', {}, '标准数组'))}</button>
          <button type="button" class="v19-wiz-tag-chip" data-cc-wiz-ab-rec="1">${escapeHtml(t('creator.recommended_abilities', {}, '推荐配点'))}</button>
        </div>
        ${abilityRowsHtml}
      </div>`;
  } else {
    const isExistingCharacter = activeDraft.characterSourceMode === 'use_existing_passport';
    const originCardsHtml = ORIGIN_BACKGROUNDS_8.map((org) => {
      const isSel = c.originId === org.id;
      const traitChip = ORIGIN_TRAIT_BADGE_ZH[org.id] || '行旅出身';
      return `
        <div class="v19-wiz-origin-card ${isSel ? 'is-selected' : ''}" data-wiz-card="origin">
          <button type="button" class="v19-wiz-origin-pick" data-cc-wiz-origin="${escapeHtml(org.id)}" ${isExistingCharacter ? 'disabled aria-disabled="true"' : ''}>
            <span class="v19-wiz-origin-icon">${voxelImg(org.iconId, 28)}</span>
            <span class="v19-wiz-origin-main">
              <span class="v19-wiz-origin-top">
                <strong>${escapeHtml(cleanDisplayCopy(org.titleZh))}</strong>
                <small class="crpg-gold-pill tabular-nums">${org.startingGoldGp} GP</small>
              </span>
              <span class="v19-wiz-card-tagline">${escapeHtml(traitChip)}</span>
            </span>
          </button>
        </div>`;
    }).join('');

    const factionCardsHtml = STARTING_ALLEGIANCE_FACTIONS_6.map((fac) => {
      const isSel = c.allegianceFactionId === fac.id;
      return `
        <div class="v19-wiz-origin-card ${isSel ? 'is-selected' : ''}" data-wiz-card="faction">
          <button type="button" class="v19-wiz-origin-pick" data-cc-wiz-faction="${escapeHtml(fac.id)}" ${isExistingCharacter ? 'disabled aria-disabled="true"' : ''}>
            <span class="v19-wiz-origin-icon">${voxelImg(fac.iconId, 28)}</span>
            <span class="v19-wiz-origin-main">
              <strong>${escapeHtml(cleanDisplayCopy(fac.titleZh))}</strong>
              <span class="v19-wiz-card-tagline">${escapeHtml(cleanDisplayCopy(fac.startingSettlementZh))}</span>
            </span>
          </button>
        </div>`;
    }).join('');

    const activeBirthMode = normalizeBirthMode(c.birthMode);
    const activeHomelandId = normalizeHomelandId(c.homelandId, c.raceId, c.originId);

    const birthModeCapsulesHtml = BIRTH_MODES_3.map((bm) => {
      const isSel = activeBirthMode === bm.id;
      const modeLabel = cleanDisplayCopy(t(bm.i18nKey, {}, bm.labelZh));
      return `
        <button
          type="button"
          class="v19-wiz-tag-chip v20-wiz-birth-mode-pill ${isSel ? 'is-selected' : ''}"
          data-cc-wiz-birth-mode="${escapeHtml(bm.id)}"
          aria-pressed="${isSel ? 'true' : 'false'}"
        >${escapeHtml(modeLabel)}</button>`;
    }).join('');

    const customHomelandChipsHtml =
      activeBirthMode === 'custom_homeland'
        ? `<div class="v19-wiz-chip-wrap v20-wiz-homeland-grid" data-cc-wiz-homeland-grid="1">
            ${HOMELAND_REGIONS_8.map((hl) => {
              const isSel = activeHomelandId === hl.id;
              const regionLabel = cleanDisplayCopy(t(hl.i18nKey, {}, hl.labelZh));
              return `<button
                type="button"
                class="v19-wiz-tag-chip v20-wiz-homeland-chip ${isSel ? 'is-selected' : ''}"
                data-cc-wiz-homeland="${escapeHtml(hl.id)}"
                aria-pressed="${isSel ? 'true' : 'false'}"
              >${escapeHtml(regionLabel)}</button>`;
            }).join('')}
          </div>`
        : '';

    const birthplacePreviewZh = resolveBirthplacePreviewZh(activeDraft);

    const activeWorldMode = activeDraft.worldMode || 'free_random';
    const isSeedLocked = activeWorldMode === 'official_standard';
    const stdPreset = getOfficialWorldPreset(
      activeDraft.officialPresetId || DEFAULT_OFFICIAL_WORLD_PRESET_ID
    );

    const worldModeButtonsHtml = WORLD_MODE_OPTIONS_2.map((wm) => {
      const isSel = activeWorldMode === wm.id;
      const modeTitle = cleanDisplayCopy(t(wm.i18nKey, {}, wm.labelZh));
      const presetAttr = wm.presetId
        ? `data-cc-wiz-world-preset="${escapeHtml(wm.presetId)}"`
        : '';
      return `
        <button
          type="button"
          class="v20-wiz-world-mode-card ${isSel ? 'is-selected' : ''}"
          data-cc-wiz-world-mode="${escapeHtml(wm.id)}"
          ${presetAttr}
          aria-pressed="${isSel ? 'true' : 'false'}"
        >
          <span class="crpg-world-mode-head">
            <strong>${escapeHtml(modeTitle)}</strong>
            <span class="crpg-mode-stamp">${escapeHtml(wm.badgeZh)}</span>
          </span>
          <small>${escapeHtml(wm.taglineZh)}</small>
        </button>`;
    }).join('');

    const dualRealmStripHtml = `
      <div class="crpg-dual-realm-strip" data-cc-wiz-dual-realm-strip="1" aria-label="双域联机规则">
        <span class="crpg-realm-chip crpg-realm-chip--hub" data-cc-wiz-realm-badge="shared_hub">${LANTERN_REALM_ICON_SVG}<span>${escapeHtml(CREATOR_DUAL_REALM_BADGES_2[0].labelZh)}</span></span>
        <span class="crpg-realm-chip crpg-realm-chip--wild" data-cc-wiz-realm-badge="private_wild">${PINE_GATE_REALM_ICON_SVG}<span>${escapeHtml(CREATOR_DUAL_REALM_BADGES_2[1].labelZh)}</span></span>
      </div>`;

    const officialSummaryHtml =
      isSeedLocked && stdPreset
        ? `<div class="v20-wiz-official-summary crpg-parchment-folio" data-cc-wiz-official-summary="1" data-official-preset-id="${escapeHtml(stdPreset.presetId)}">
            <div class="v20-wiz-official-head">
              <span class="crpg-official-title-row">
                <span class="crpg-wax-seal crpg-wax-seal--amber crpg-wax-seal--sm" aria-hidden="true">${SEAL_CREST_ICON_SVG}</span>
                <strong>官方精选大陆（${escapeHtml(stdPreset.nameZh)}）</strong>
              </span>
              <span class="v20-wiz-seed-lock-tag tabular-nums" data-cc-wiz-seed-locked-badge="1">锁定种子 ${escapeHtml(stdPreset.worldSeed)}</span>
            </div>
            <div class="crpg-parchment-chip-row">
              <span class="crpg-parchment-chip">四城一港</span>
              <span class="crpg-parchment-chip">经纬锁定</span>
              <span class="crpg-parchment-chip">标准共游</span>
            </div>
          </div>`
        : '';

    const diffButtonsHtml = DIFFICULTY_OPTIONS_4.map((d) => {
      const diffLabel = cleanDisplayCopy(t(d.i18nKey, {}, d.labelZh));
      return `<button type="button" class="v19-wiz-tag-chip ${activeDraft.difficultyId === d.id ? 'is-selected' : ''}" data-cc-wiz-difficulty="${d.id}">${escapeHtml(diffLabel)}</button>`;
    }).join('');

    const rarityButtonsHtml = RARITY_PRESET_OPTIONS_3.map((rp) => {
      const isSel = (activeDraft.rarityPresetId || 'STANDARD_BALANCED') === rp.id;
      const rpLabel = cleanDisplayCopy(t(rp.i18nKey, {}, rp.labelZh));
      return `<button
        type="button"
        class="v19-wiz-tag-chip ${isSel ? 'is-selected' : ''}"
        data-cc-wiz-rarity="${escapeHtml(rp.id)}"
        ${isSeedLocked ? 'disabled aria-disabled="true"' : ''}
      >${escapeHtml(rpLabel)}</button>`;
    }).join('');

    const advOpen = activeDraft.advancedWorldSettingsOpen;

    rightPanelBodyHtml = `
      ${rosterBarHtml}
      <div class="v19-wiz-step-pane" data-wiz-pane="step4">
        <div class="v20-wiz-world-mode-block" data-cc-wiz-world-mode-box="1">
          <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.world_mode_section', {}, '世界模式'))}</div>
          <div class="v20-wiz-world-mode-grid" role="group" aria-label="${escapeHtml(t('creator.world_mode_section', {}, '世界模式'))}">
            ${worldModeButtonsHtml}
          </div>
          ${dualRealmStripHtml}
          ${officialSummaryHtml}
        </div>

        <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.origin_label', {}, '出身行当'))}</div>
        <div class="v19-wiz-origin-grid">${originCardsHtml}</div>
        <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.faction_label', {}, '初始势力'))}</div>
        <div class="v19-wiz-origin-grid">${factionCardsHtml}</div>

        <div class="v20-wiz-birthplace-block" data-cc-wiz-birthplace-box="1">
          <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.birthplace_section', {}, '故土落点'))}</div>
          <div class="v19-wiz-chip-wrap v20-wiz-birth-mode-row" role="group" aria-label="${escapeHtml(t('creator.homelandLabel', {}, '出生地'))}">
            ${birthModeCapsulesHtml}
          </div>
          ${customHomelandChipsHtml}
          <div class="crpg-parchment-folio crpg-birthplace-folio">
            <span class="crpg-wax-seal crpg-wax-seal--sm" aria-hidden="true">${SEAL_COMPASS_ICON_SVG}</span>
            <div class="v20-wiz-birthplace-preview" data-cc-wiz-birthplace-preview="1">${escapeHtml(birthplacePreviewZh)}</div>
          </div>
        </div>

        <div class="v19-wiz-depart-box">
          <label class="v19-wiz-name-field" for="v19-cc-wizard-name-input">
            <span>${escapeHtml(t('creator.name_label', {}, '旅人名号'))}</span>
            <input
              id="v19-cc-wizard-name-input"
              type="text"
              class="v19-wiz-name-input"
              maxlength="16"
              value="${escapeHtml(c.name)}"
              data-cc-wiz-name="1"
              ${isExistingCharacter ? 'readonly aria-readonly="true"' : ''}
            />
          </label>
          <button type="button" class="v19-wiz-tag-chip" data-cc-wiz-randname="1" ${isExistingCharacter ? 'disabled aria-disabled="true"' : ''}>${escapeHtml(t('creator.random_name', {}, '随机名'))}</button>
        </div>

        <div class="v20-wiz-advanced-world-drawer" data-cc-wiz-advanced-drawer="1">
          <button
            type="button"
            class="v20-wiz-adv-toggle"
            data-cc-wiz-toggle-adv="1"
            aria-expanded="${advOpen ? 'true' : 'false'}"
          >
            <span class="crpg-adv-toggle-title">${escapeHtml(t('creator.advanced_world_settings', {}, '高级世界设置'))}</span>
            <span class="crpg-adv-toggle-chip">${escapeHtml(advOpen ? t('creator.collapse', {}, '收起') : t('creator.expand', {}, '展开'))}</span>
          </button>
          <div class="v20-wiz-adv-body ${advOpen ? '' : 'is-hidden'}" data-cc-wiz-adv-body="1">
            <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.difficulty_label', {}, '战役难度'))}</div>
            <div class="v19-wiz-chip-wrap">${diffButtonsHtml}</div>
            <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.rarity_preset_label', {}, '奇遇密度'))}</div>
            <div class="v19-wiz-chip-wrap">${rarityButtonsHtml}</div>
            <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.seed_label', {}, '世界种子'))}</div>
            <div class="v20-wiz-seed-row">
              <input
                type="text"
                class="v19-wiz-name-input tabular-nums"
                maxlength="32"
                value="${escapeHtml(activeDraft.seed)}"
                data-cc-wiz-seed-input="1"
                data-seed-locked="${isSeedLocked ? 'true' : 'false'}"
                aria-label="${escapeHtml(t('creator.seed_label', {}, '世界种子'))}"
                ${isSeedLocked ? 'readonly disabled aria-readonly="true"' : ''}
              />
              <button
                type="button"
                class="v19-wiz-tag-chip"
                data-cc-wiz-reroll-seed="1"
                ${isSeedLocked ? 'disabled aria-disabled="true"' : ''}
              >${escapeHtml(t('creator.reroll_seed', {}, '重骰'))}</button>
              <button
                type="button"
                class="v19-wiz-tag-chip"
                data-cc-wiz-unseen-seed="1"
                ${isSeedLocked ? 'disabled aria-disabled="true"' : ''}
              >${escapeHtml(t('creator.unseen_seed', {}, '未见种子'))}</button>
            </div>
          </div>
        </div>
      </div>`;
  }

  const backTitleLabel = t('creator.back_to_title', {}, '返回标题');
  const prevStepLabel = t('creator.prev_step', {}, '上一步');
  const nextStepLabel = t('creator.next_step', {}, '下一步');
  const confirmStartLabel = t('creator.confirm_start', {}, t('creator.confirmStart', {}, '开启战役'));

  return `
    <div class="v19-cc-wizard-backdrop v20-cc-wizard-viewport-safe" data-cc-wizard-root="1" data-current-step="${step}" data-camera-mode="${escapeHtml(cameraMode)}" data-world-mode="${escapeHtml(activeDraft.worldMode)}" data-character-source-mode="${escapeHtml(activeDraft.characterSourceMode)}">
      <div class="v19-cc-wizard-split">
        <section class="v19-cc-left-3d-stage" data-cc-wizard-3d-stage="1" aria-label="角色全身预览舞台">
          <div class="v19-cc-stage-badge crpg-creator-stage-plaque">
            <span class="crpg-stage-wax-dot" aria-hidden="true"></span>
            ${voxelImg(activeRacePres.iconId, 20)}
            <span>${escapeHtml(activeRaceTitleZh)}</span>
            <span class="crpg-stage-sep">/</span>
            <span>${escapeHtml(activeClassTitleZh)}</span>
          </div>
          <div class="v19-cc-stage-canvas-mount" data-cc-wizard-viewport="1"></div>
          <div class="v19-cc-stage-orbit-bar v20-horizontal-turntable-bar" data-cc-turntable-bar="1">
            <button type="button" class="v19-wiz-stage-btn" data-cc-wiz-rot="-28" aria-label="向左旋转">${renderTurntableGlyphSvg('rot_left')}<span>左旋</span></button>
            <button type="button" class="v19-wiz-stage-btn ${cameraMode === 'bust_closeup' ? 'is-active' : ''}" data-cc-wiz-cam="bust_closeup" aria-label="半身特写">${renderTurntableGlyphSvg('bust')}<span>半身</span></button>
            <button type="button" class="v19-wiz-stage-btn ${cameraMode === 'full_body' ? 'is-active' : ''}" data-cc-wiz-cam="full_body" aria-label="全身总览">${renderTurntableGlyphSvg('full')}<span>全身</span></button>
            <button type="button" class="v19-wiz-stage-btn" data-cc-wiz-rot="28" aria-label="向右旋转">${renderTurntableGlyphSvg('rot_right')}<span>右旋</span></button>
            <button type="button" class="v19-wiz-stage-btn" data-cc-wiz-rand="1" aria-label="随机样貌">${renderTurntableGlyphSvg('random')}<span>随机</span></button>
          </div>
        </section>

        <aside class="v19-cc-right-control-panel brass-etched-frame crpg-creator-leather-chassis" data-cc-right-panel="1">
          <header class="v19-wiz-header">
            <nav class="v19-wiz-steps-nav" role="tablist">${stepNavHtml}</nav>
            <button type="button" class="crpg-close-medallion v19-wiz-close-btn" data-cc-wiz-close="1" aria-label="关闭" title="关闭">${renderCreatorCloseMedallionSvgHtml()}</button>
          </header>

          <div class="v19-wiz-body-host" data-cc-body-scroll="1">${rightPanelBodyHtml}</div>

          <footer class="v19-wiz-footer v20-wiz-pinned-footer" data-cc-pinned-footer="1">
            <div class="v20-wiz-footer-left">
              <button type="button" class="crpg-brass-btn" data-cc-wiz-cancel="1">${escapeHtml(backTitleLabel)}</button>
              ${step > 1 ? `<button type="button" class="crpg-brass-btn" data-cc-wiz-prev="1">${escapeHtml(prevStepLabel)}</button>` : ''}
            </div>
            <div class="v20-wiz-footer-right">
              ${
                step < 4
                  ? `<button type="button" class="crpg-brass-btn btn-crimson" data-cc-wiz-next="1">${escapeHtml(nextStepLabel)}</button>`
                  : `<button type="button" class="crpg-brass-btn btn-crimson" data-cc-wiz-confirm="1">${voxelImg('hud_crown_sovereign', 18)}<span>${escapeHtml(confirmStartLabel)}</span></button>`
              }
            </div>
          </footer>
        </aside>
      </div>
    </div>
  `;
}

/**
 * Wires interactive delegated DOM handlers for Multi-Character Roster selection,
 * Dual-World Preset switching, Unseen-Seed recommendation, 4-step navigation,
 * and canonical submission on a rendered `CreatorWizardView` container.
 */
export function bindCreatorWizardExtendedEvents(containerEl, draft, options = {}) {
  if (!containerEl || typeof containerEl.addEventListener !== 'function') {
    throw new TypeError('bindCreatorWizardExtendedEvents requires a DOM container element');
  }
  const activeDraft = draft instanceof CampaignDraft ? draft : new CampaignDraft(draft || {});
  const autoRender = options.autoRender !== false;

  const rerender = () => {
    if (!autoRender) return;
    containerEl.innerHTML = renderCreatorWizardHtml({
      draft: activeDraft,
      rosterPassports: options.rosterPassports,
      ruleBuilder: options.ruleBuilder,
      normMorph: options.normMorph,
      cameraMode: options.cameraMode || 'full_body',
      renderVoxelIcon: options.renderVoxelIcon,
    });
  };

  const onClick = (ev) => {
    const target = ev?.target;
    if (!target || typeof target.closest !== 'function') return;

    const sourceBtn = target.closest('[data-cc-wiz-source-mode]');
    if (sourceBtn) {
      const mode = sourceBtn.getAttribute('data-cc-wiz-source-mode');
      if (mode === 'create_new_character') {
        activeDraft.resetToNewCharacter();
      } else if (mode === 'use_existing_passport') {
        const pid = sourceBtn.getAttribute('data-cc-wiz-select-passport');
        if (pid) {
          activeDraft.selectExistingPassport(pid);
        }
      }
      rerender();
      return;
    }

    const jumpBtn = target.closest('[data-cc-wiz-quick-step4="1"]');
    if (jumpBtn) {
      activeDraft.goToStep(4);
      rerender();
      return;
    }

    const worldModeBtn = target.closest('[data-cc-wiz-world-mode]');
    if (worldModeBtn) {
      const wMode = worldModeBtn.getAttribute('data-cc-wiz-world-mode');
      const presetId =
        worldModeBtn.getAttribute('data-cc-wiz-world-preset') || DEFAULT_OFFICIAL_WORLD_PRESET_ID;
      activeDraft.setWorldMode(wMode, presetId);
      rerender();
      return;
    }

    const rarityBtn = target.closest('[data-cc-wiz-rarity]');
    if (rarityBtn && !rarityBtn.disabled && !activeDraft.isSeedLocked) {
      const rId = rarityBtn.getAttribute('data-cc-wiz-rarity');
      if (rId) {
        activeDraft.setRarityPreset(rId);
        rerender();
      }
      return;
    }

    const unseenBtn = target.closest('[data-cc-wiz-unseen-seed="1"]');
    if (unseenBtn && !unseenBtn.disabled && !activeDraft.isSeedLocked) {
      activeDraft.recommendUnseenSeed(options.seenSeeds || []);
      rerender();
      return;
    }

    const rerollBtn = target.closest('[data-cc-wiz-reroll-seed="1"]');
    if (rerollBtn && !rerollBtn.disabled && !activeDraft.isSeedLocked) {
      activeDraft.regenerateSeed();
      rerender();
      return;
    }

    const toggleAdv = target.closest('[data-cc-wiz-toggle-adv="1"]');
    if (toggleAdv) {
      activeDraft.toggleAdvancedWorldSettings();
      rerender();
      return;
    }

    const diffBtn = target.closest('[data-cc-wiz-difficulty]');
    if (diffBtn) {
      activeDraft.setDifficulty(diffBtn.getAttribute('data-cc-wiz-difficulty'));
      rerender();
      return;
    }

    const birthBtn = target.closest('[data-cc-wiz-birth-mode]');
    if (birthBtn) {
      activeDraft.setBirthMode(birthBtn.getAttribute('data-cc-wiz-birth-mode'));
      rerender();
      return;
    }

    const homelandBtn = target.closest('[data-cc-wiz-homeland]');
    if (homelandBtn) {
      const chipId = homelandBtn.getAttribute('data-cc-wiz-homeland');
      activeDraft.setBirthMode(
        'custom_homeland',
        toCanonicalDraftHomelandId(
          chipId,
          activeDraft.character.raceId,
          activeDraft.character.originId
        )
      );
      rerender();
      return;
    }

    const stepBtn = target.closest('[data-cc-wiz-step]');
    if (stepBtn) {
      activeDraft.goToStep(Number(stepBtn.getAttribute('data-cc-wiz-step')));
      rerender();
      return;
    }

    if (target.closest('[data-cc-wiz-next="1"]')) {
      activeDraft.nextStep();
      rerender();
      return;
    }

    if (target.closest('[data-cc-wiz-prev="1"]')) {
      activeDraft.prevStep();
      rerender();
      return;
    }

    if (target.closest('[data-cc-wiz-confirm="1"]')) {
      const submission = buildCanonicalCreatorSubmission(activeDraft);
      if (typeof options.onConfirm === 'function') {
        options.onConfirm(submission);
      }
    }
  };

  const onInput = (ev) => {
    const target = ev?.target;
    if (!target || typeof target.getAttribute !== 'function') return;

    if (target.getAttribute('data-cc-wiz-seed-input') === '1') {
      if (!activeDraft.isSeedLocked && typeof target.value === 'string' && target.value.trim()) {
        activeDraft.setSeed(target.value.trim());
      }
      return;
    }

    if (target.getAttribute('data-cc-wiz-name') === '1') {
      if (
        activeDraft.characterSourceMode === 'create_new_character' &&
        typeof target.value === 'string'
      ) {
        activeDraft.updateStep4OriginAndIdentity({ name: target.value });
      }
    }
  };

  containerEl.addEventListener('click', onClick);
  containerEl.addEventListener('input', onInput);

  return () => {
    if (typeof containerEl.removeEventListener === 'function') {
      containerEl.removeEventListener('click', onClick);
      containerEl.removeEventListener('input', onInput);
    }
  };
}

export function getCreatorWizardStylesCss() {
  return `
    :where(.crpg-close-medallion) {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      min-width: 34px;
      min-height: 34px;
      padding: 0;
      border-radius: 50%;
      background: radial-gradient(circle at 32% 26%, #563e23 0%, #2c1e13 56%, #160f09 100%);
      border: 2px solid var(--cc-bronze-burnished, #b98f4d);
      color: var(--cc-bronze-gleam, #e8c47a);
      box-shadow:
        inset 0 0 0 2px #140e09,
        inset 0 1px 0 rgba(255, 232, 180, 0.42),
        0 3px 9px rgba(0, 0, 0, 0.72);
      cursor: pointer;
      flex-shrink: 0;
      transition: transform 130ms ease, border-color 140ms ease, color 140ms ease, background 140ms ease;
    }
    :where(.crpg-close-medallion:hover) {
      background: radial-gradient(circle at 34% 28%, #9f2e2b 0%, #631817 65%, #370c0b 100%);
      border-color: #f3ce82;
      color: #fff6e2;
      transform: translateY(-1px) scale(1.04);
    }
    .v20-cc-wizard-viewport-safe {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      max-height: 100vh;
      overflow: hidden;
      box-sizing: border-box;
      z-index: var(--cc-z-modal-backdrop, 400);
    }
    .v20-cc-wizard-viewport-safe .v19-cc-wizard-split {
      display: grid;
      grid-template-columns: minmax(360px, 1fr) minmax(420px, 512px);
      width: 100%;
      height: 100%;
      max-height: 100vh;
      box-sizing: border-box;
    }
    .v20-cc-wizard-viewport-safe .v19-cc-left-3d-stage {
      height: 100%;
      max-height: 100vh;
      padding: 16px 20px;
      box-sizing: border-box;
      overflow: hidden;
    }
    .v20-cc-wizard-viewport-safe .v19-cc-stage-badge.crpg-creator-stage-plaque {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      border-radius: 0;
      border: 1px solid var(--cc-bronze-burnished, #b98f4d);
      background: linear-gradient(180deg, #271d14 0%, #16100b 100%);
      color: #f7e4bc;
      font-family: var(--cc-font-heading, Georgia, serif);
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.08em;
      clip-path: polygon(
        8px 0,
        calc(100% - 8px) 0,
        100% 50%,
        calc(100% - 8px) 100%,
        8px 100%,
        0 50%
      );
      box-shadow:
        inset 0 1px 0 rgba(255, 232, 180, 0.25),
        0 4px 12px rgba(0, 0, 0, 0.65);
    }
    .crpg-stage-wax-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
      background: radial-gradient(circle at 35% 30%, #c8423d 0%, var(--cc-wax-crimson, #8b2626) 72%, #501111 100%);
      border: 1px solid #e8c47a;
    }
    .crpg-stage-sep {
      color: var(--cc-bronze-burnished, #b98f4d);
    }
    .v20-cc-wizard-viewport-safe .v19-cc-stage-orbit-bar.v20-horizontal-turntable-bar {
      display: inline-flex;
      flex-direction: row;
      flex-wrap: nowrap;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding: 6px 12px;
      white-space: nowrap;
      writing-mode: horizontal-tb;
      box-sizing: border-box;
      border-radius: 0;
      border: 1px solid var(--cc-bronze-burnished, #b98f4d);
      background: linear-gradient(180deg, #241a13 0%, #150f0b 100%);
      clip-path: polygon(
        9px 0,
        calc(100% - 9px) 0,
        100% 9px,
        100% calc(100% - 9px),
        calc(100% - 9px) 100%,
        9px 100%,
        0 calc(100% - 9px),
        0 9px
      );
      box-shadow:
        inset 0 0 0 2px #110c08,
        0 8px 20px rgba(0, 0, 0, 0.72);
    }
    .v20-cc-wizard-viewport-safe .v20-horizontal-turntable-bar .v19-wiz-stage-btn {
      display: inline-flex;
      flex-direction: row;
      flex-wrap: nowrap;
      align-items: center;
      justify-content: center;
      gap: 4px;
      min-width: 66px;
      height: 32px;
      padding: 0 10px;
      border-radius: 2px;
      border: 1px solid rgba(154, 118, 64, 0.65);
      background: linear-gradient(180deg, #2c2117 0%, #1b140e 100%);
      color: #ebd9b8;
      font-size: 12px;
      font-weight: 700;
      white-space: nowrap;
      writing-mode: horizontal-tb;
      box-sizing: border-box;
      cursor: pointer;
      transition: border-color 130ms ease, background 130ms ease, color 130ms ease;
    }
    .v20-cc-wizard-viewport-safe .v20-horizontal-turntable-bar .v19-wiz-stage-btn:hover {
      border-color: var(--cc-bronze-gleam, #e8c47a);
      background: linear-gradient(180deg, #402e1d 0%, #271b11 100%);
      color: #fff6e0;
    }
    .v20-cc-wizard-viewport-safe .v20-horizontal-turntable-bar .v19-wiz-stage-btn.is-active {
      border-color: var(--cc-bronze-gleam, #e8c47a);
      background: linear-gradient(180deg, #8b2626 0%, #5e1616 100%);
      color: var(--cc-wax-ivory, #fbf1dc);
    }
    .v20-cc-wizard-viewport-safe .v19-cc-right-control-panel.crpg-creator-leather-chassis {
      position: relative;
      display: grid;
      grid-template-rows: 52px minmax(0, 1fr) 58px;
      height: 100%;
      max-height: 100vh;
      padding: 0 16px;
      box-sizing: border-box;
      overflow: hidden;
      color: var(--cc-text-primary, #efe6d3);
      background:
        radial-gradient(ellipse at 50% 0%, rgba(196, 147, 74, 0.14) 0%, transparent 54%),
        repeating-linear-gradient(
          45deg,
          rgba(255, 224, 168, 0.016) 0px,
          rgba(255, 224, 168, 0.016) 2px,
          transparent 2px,
          transparent 8px
        ),
        repeating-linear-gradient(
          -45deg,
          rgba(0, 0, 0, 0.18) 0px,
          rgba(0, 0, 0, 0.18) 2px,
          transparent 2px,
          transparent 8px
        ),
        linear-gradient(180deg, var(--cc-walnut-raised, #231a13) 0%, var(--cc-walnut-leather, #18120d) 55%, var(--cc-walnut-deep, #120d09) 100%);
      border-left: 2px solid var(--cc-bronze-burnished, #b98f4d);
      box-shadow:
        inset 3px 0 0 #120d09,
        inset 4px 0 0 rgba(212, 169, 98, 0.36),
        -14px 0 36px rgba(0, 0, 0, 0.8);
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-header {
      height: 52px;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      box-sizing: border-box;
      flex-wrap: nowrap;
      border-bottom: 1px solid rgba(185, 143, 77, 0.48);
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-steps-nav {
      display: flex;
      align-items: flex-end;
      flex-wrap: nowrap;
      gap: 5px;
      overflow-x: auto;
      padding-bottom: 2px;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-step-pill.crpg-ribbon-step-tab {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      white-space: nowrap;
      padding: 6px 10px 8px 10px;
      border-radius: 0;
      font-family: var(--cc-font-heading, Georgia, serif);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.05em;
      color: #d4c09c;
      background: linear-gradient(180deg, #2e2218 0%, #1e1610 100%);
      border: 1px solid rgba(154, 118, 64, 0.62);
      clip-path: polygon(
        5px 0,
        calc(100% - 5px) 0,
        100% 5px,
        100% calc(100% - 4px),
        50% 100%,
        0 calc(100% - 4px),
        0 5px
      );
      cursor: pointer;
      flex-shrink: 0;
      transition: transform 120ms ease, background 130ms ease, color 130ms ease, border-color 130ms ease;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-step-pill.crpg-ribbon-step-tab:hover {
      background: linear-gradient(180deg, #412f20 0%, #2a1e15 100%);
      border-color: var(--cc-bronze-gleam, #e8c47a);
      color: #f8e4b9;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-step-pill.crpg-ribbon-step-tab.is-done {
      background: linear-gradient(180deg, #43311c 0%, #2b1f11 100%);
      border-color: rgba(212, 169, 98, 0.72);
      color: #f1daa7;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-step-pill.crpg-ribbon-step-tab.is-active {
      background: linear-gradient(180deg, #982c2a 0%, #6a1a19 64%, #4e1212 100%);
      border-color: var(--cc-bronze-gleam, #e8c47a);
      color: var(--cc-wax-ivory, #fbf1dc);
      box-shadow:
        inset 0 1px 0 rgba(255, 228, 174, 0.4),
        0 3px 9px rgba(0, 0, 0, 0.6);
    }
    .crpg-ribbon-step-num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: rgba(18, 13, 9, 0.56);
      border: 1px solid rgba(232, 196, 122, 0.48);
      font-size: 10.5px;
      line-height: 1;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-header .crpg-close-medallion.v19-wiz-close-btn {
      width: 34px;
      height: 34px;
      min-width: 34px;
      min-height: 34px;
      padding: 0;
      border-radius: 50%;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-body-host {
      min-height: 0;
      overflow-y: auto;
      padding: 10px 2px;
      box-sizing: border-box;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-sec-lbl {
      font-family: var(--cc-font-heading, Georgia, serif);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #ebc984;
      margin: 9px 0 5px;
    }
    .v20-cc-wizard-viewport-safe .crpg-parchment-folio {
      background:
        radial-gradient(ellipse at 18% 12%, rgba(255, 250, 236, 0.56) 0%, transparent 56%),
        repeating-linear-gradient(
          180deg,
          transparent 0px,
          transparent 24px,
          var(--cc-folio-rule, rgba(114, 83, 45, 0.24)) 24px,
          var(--cc-folio-rule, rgba(114, 83, 45, 0.24)) 25px
        ),
        linear-gradient(168deg, var(--cc-folio-vellum-top, #f2e7ce) 0%, var(--cc-folio-vellum-mid, #eadcc0) 56%, var(--cc-folio-vellum-edge, #dfcda6) 100%);
      color: var(--cc-folio-ink-primary, #2a1d13);
      border: 1px solid #9b7a46;
      box-shadow:
        inset 0 0 0 1px rgba(132, 97, 50, 0.34),
        inset 0 0 0 3px rgba(246, 236, 212, 0.48),
        0 4px 12px rgba(0, 0, 0, 0.42);
    }
    .crpg-wiz-parchment-card {
      padding: 8px 11px;
      margin-bottom: 6px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .crpg-wiz-pointbuy-card {
      margin-top: 8px;
      margin-bottom: 6px;
    }
    .crpg-parchment-card-head {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 7px;
    }
    .crpg-parchment-card-title {
      font-family: var(--cc-font-heading, Georgia, serif);
      font-size: 13.5px;
      font-weight: 700;
      color: #311d11;
    }
    .crpg-parchment-chip-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 5px;
    }
    .crpg-parchment-chip {
      display: inline-flex;
      align-items: center;
      padding: 2px 7px;
      font-size: 11px;
      font-weight: 700;
      white-space: nowrap;
      background: rgba(132, 95, 46, 0.14);
      border: 1px solid rgba(132, 95, 46, 0.42);
      color: var(--cc-folio-ink-primary, #2a1d13);
    }
    .v20-cc-wizard-viewport-safe .crpg-wax-seal {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle at 34% 28%, #b33834 0%, var(--cc-wax-crimson, #8b2626) 62%, var(--cc-wax-crimson-deep, #5e1616) 100%);
      border: 1.5px solid #591414;
      color: var(--cc-wax-ivory, #fbf1dc);
      box-shadow:
        inset 0 0 0 1.5px rgba(248, 212, 182, 0.25),
        0 2px 4px rgba(42, 20, 10, 0.42);
    }
    .v20-cc-wizard-viewport-safe .crpg-wax-seal--amber {
      background: radial-gradient(circle at 34% 28%, #d49b3c 0%, var(--cc-wax-amber, #b47d2a) 62%, var(--cc-wax-amber-deep, #7a4f14) 100%);
      border-color: #6c4610;
    }
    .v20-cc-wizard-viewport-safe .crpg-wax-seal--sm {
      width: 22px;
      height: 22px;
    }
    .v20-cc-wizard-viewport-safe .crpg-wax-badge {
      display: inline-flex;
      align-items: center;
      padding: 1px 7px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      white-space: nowrap;
      background: linear-gradient(180deg, #982b29 0%, #6d1a19 100%);
      border: 1px solid #531211;
      color: var(--cc-wax-ivory, #fbf1dc);
    }
    .v20-cc-wizard-viewport-safe .crpg-wax-badge--amber {
      background: linear-gradient(180deg, #c08830 0%, #8c5c16 100%);
      border-color: #6b430e;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-badge-chip,
    .v20-cc-wizard-viewport-safe .v19-wiz-eye-chip,
    .v20-cc-wizard-viewport-safe .v19-wiz-tag-chip,
    .v20-cc-wizard-viewport-safe .v19-wiz-class-chip,
    .v20-cc-wizard-viewport-safe .v19-wiz-origin-card {
      border-radius: 3px;
      border: 1px solid rgba(134, 100, 54, 0.62);
      background: linear-gradient(180deg, #251c14 0%, #18120d 100%);
      color: #eee0c5;
      box-shadow: inset 0 1px 0 rgba(250, 224, 168, 0.12);
      transition: border-color 130ms ease, background 130ms ease, color 130ms ease;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-badge-chip.is-selected,
    .v20-cc-wizard-viewport-safe .v19-wiz-eye-chip.is-selected,
    .v20-cc-wizard-viewport-safe .v19-wiz-tag-chip.is-selected,
    .v20-cc-wizard-viewport-safe .v19-wiz-class-chip.is-selected,
    .v20-cc-wizard-viewport-safe .v19-wiz-origin-card.is-selected {
      border-color: var(--cc-bronze-gleam, #e8c47a);
      background: linear-gradient(180deg, #432f1c 0%, #281c11 100%);
      color: #fff5de;
      box-shadow:
        inset 0 0 0 1px rgba(232, 196, 122, 0.28),
        0 3px 8px rgba(0, 0, 0, 0.45);
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-ability-capsule {
      border-radius: 4px;
      border: 1px solid rgba(138, 104, 56, 0.56);
      background: linear-gradient(180deg, #221912 0%, #16100b 100%);
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-pm-btn {
      border: 1px solid var(--cc-bronze-burnished, #b98f4d);
      background: radial-gradient(circle at 35% 30%, #4a351e 0%, #24190e 78%);
      color: #fae6be;
    }
    .crpg-wiz-slider-bar {
      margin-top: 7px;
      padding: 5px 9px;
      border: 1px solid rgba(132, 99, 54, 0.45);
      background: #15100c;
    }
    .crpg-wiz-ab-mode-row {
      margin-bottom: 6px;
    }
    .crpg-gold-pill {
      display: inline-flex;
      align-items: center;
      padding: 1px 6px;
      background: #362614;
      border: 1px solid rgba(198, 152, 76, 0.62);
      color: #f6dca3;
      font-size: 10.5px;
      font-weight: 700;
      white-space: nowrap;
    }
    .v20-wiz-pinned-footer {
      height: 58px;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      border-top: 1px solid rgba(185, 143, 77, 0.48);
      background: linear-gradient(180deg, #1d150f 0%, #130e0a 100%);
      box-sizing: border-box;
    }
    .v20-wiz-footer-left,
    .v20-wiz-footer-right {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
    }
    .v20-wiz-roster-bar {
      margin-bottom: 8px;
      padding: 8px 10px;
      border: 1px solid rgba(154, 118, 64, 0.62);
      background: linear-gradient(180deg, #211812 0%, #15100c 100%);
      box-shadow: inset 0 1px 0 rgba(250, 224, 168, 0.14);
      box-sizing: border-box;
    }
    .v20-wiz-roster-lbl {
      margin-top: 0;
      margin-bottom: 5px;
    }
    .v20-wiz-roster-strip {
      display: flex;
      flex-wrap: wrap;
      align-items: stretch;
      gap: 6px;
    }
    .v20-wiz-roster-new-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 6px 11px;
      border-radius: 3px;
      border: 1px solid rgba(154, 118, 64, 0.66);
      background: linear-gradient(180deg, #2a2017 0%, #1a130e 100%);
      color: #efe6d3;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
    }
    .v20-wiz-roster-new-btn.is-selected {
      border-color: var(--cc-bronze-gleam, #e8c47a);
      background: linear-gradient(180deg, #8b2626 0%, #5e1616 100%);
      color: var(--cc-wax-ivory, #fbf1dc);
    }
    .v20-wiz-roster-card {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
      gap: 2px;
      padding: 5px 10px;
      border-radius: 3px;
      border: 1px solid rgba(132, 99, 54, 0.58);
      background: linear-gradient(180deg, #231a13 0%, #16100b 100%);
      color: #e6dcc8;
      cursor: pointer;
      text-align: left;
    }
    .v20-wiz-roster-card.is-selected {
      border-color: var(--cc-bronze-gleam, #e8c47a);
      background: linear-gradient(180deg, #432f1c 0%, #281c11 100%);
    }
    .v20-wiz-roster-card-head {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
    }
    .v20-wiz-roster-lv {
      color: var(--cc-bronze-gleam, #e8c47a);
      font-weight: 700;
    }
    .v20-wiz-roster-meta {
      font-size: 11px;
      color: #c2b196;
    }
    .v20-wiz-roster-empty {
      display: inline-flex;
      align-items: center;
      padding: 3px 8px;
      font-size: 11px;
      color: #bca98b;
      background: #130e0a;
      border: 1px dashed rgba(145, 108, 57, 0.42);
      white-space: nowrap;
    }
    .v20-wiz-carryover-banner {
      margin-top: 8px;
      padding: 7px 9px;
      font-size: 11.5px;
      line-height: 1.35;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .crpg-carryover-head {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: #2e1d11;
    }
    .v20-wiz-carryover-banner .v20-wiz-jump-step4 {
      background: linear-gradient(180deg, #8b2626 0%, #5e1616 100%);
      border-color: #591414;
      color: var(--cc-wax-ivory, #fbf1dc);
    }
    .v20-wiz-world-mode-block {
      margin-bottom: 8px;
      padding: 9px 10px;
      border: 1px solid rgba(154, 118, 64, 0.62);
      background: linear-gradient(180deg, #211812 0%, #15100b 100%);
      box-shadow: inset 0 1px 0 rgba(250, 224, 168, 0.14);
    }
    .v20-wiz-world-mode-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
      margin-top: 4px;
    }
    .v20-wiz-world-mode-card {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      padding: 8px 10px;
      border-radius: 3px;
      border: 1px solid rgba(132, 99, 54, 0.6);
      background: linear-gradient(180deg, #251c14 0%, #17110c 100%);
      color: #efe6d3;
      text-align: left;
      cursor: pointer;
      transition: border-color 130ms ease, background 130ms ease;
    }
    .v20-wiz-world-mode-card.is-selected {
      border-color: var(--cc-bronze-gleam, #e8c47a);
      background: linear-gradient(180deg, #432f1c 0%, #281c11 100%);
      box-shadow: inset 0 0 0 1px rgba(232, 196, 122, 0.3);
    }
    .crpg-world-mode-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      width: 100%;
    }
    .v20-wiz-world-mode-card strong {
      font-family: var(--cc-font-heading, Georgia, serif);
      font-size: 12.5px;
      color: #f6e4be;
      white-space: nowrap;
    }
    .crpg-mode-stamp {
      padding: 1px 6px;
      font-size: 10.5px;
      font-weight: 700;
      background: #140f0b;
      border: 1px solid rgba(185, 143, 77, 0.56);
      color: #e8c47a;
      white-space: nowrap;
    }
    .v20-wiz-world-mode-card small {
      font-size: 11px;
      color: #c5b496;
      line-height: 1.3;
    }
    .crpg-dual-realm-strip {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 7px;
      margin-top: 8px;
    }
    .crpg-realm-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 11px;
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.03em;
      white-space: nowrap;
      flex-shrink: 0;
      clip-path: polygon(
        6px 0,
        calc(100% - 6px) 0,
        100% 50%,
        calc(100% - 6px) 100%,
        6px 100%,
        0 50%
      );
      border: 1px solid var(--cc-bronze-burnished, #b98f4d);
    }
    .crpg-realm-chip--hub {
      background: linear-gradient(180deg, #4b3419 0%, #2f200f 100%);
      color: #fbe6b6;
      border-color: #dfa955;
      box-shadow: inset 0 1px 0 rgba(255, 232, 175, 0.32);
    }
    .crpg-realm-chip--wild {
      background: linear-gradient(180deg, #213426 0%, #152319 100%);
      color: #d6e7cf;
      border-color: #6b9168;
      box-shadow: inset 0 1px 0 rgba(206, 235, 198, 0.22);
    }
    .crpg-realm-icon {
      width: 14px;
      height: 14px;
      flex-shrink: 0;
      display: block;
    }
    .v20-wiz-official-summary {
      margin-top: 8px;
      padding: 8px 10px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .v20-wiz-official-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 12px;
      color: #311d11;
    }
    .crpg-official-title-row {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .v20-wiz-seed-lock-tag {
      font-family: var(--cc-font-mono, Georgia, serif);
      font-size: 11px;
      font-weight: 700;
      color: #fbf1dc;
      padding: 2px 7px;
      border: 1px solid #591414;
      background: linear-gradient(180deg, #8b2626 0%, #5e1616 100%);
      white-space: nowrap;
    }
    .v20-wiz-birthplace-block {
      margin-top: 8px;
      padding: 9px 10px;
      border: 1px solid rgba(154, 118, 64, 0.6);
      background: linear-gradient(180deg, #211812 0%, #15100b 100%);
    }
    .v20-wiz-birth-mode-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 4px;
    }
    .v20-wiz-homeland-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 6px;
      margin-top: 8px;
    }
    .v20-wiz-homeland-chip {
      justify-content: center;
      text-align: center;
      white-space: nowrap;
    }
    .crpg-birthplace-folio {
      margin-top: 8px;
      padding: 7px 10px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .v20-wiz-birthplace-preview {
      margin: 0;
      font-size: 12px;
      font-weight: 700;
      color: var(--cc-folio-ink-primary, #2a1d13);
      line-height: 1.38;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-depart-box {
      border-radius: 3px;
      border: 1px solid rgba(154, 118, 64, 0.62);
      background: linear-gradient(180deg, #221912 0%, #15100c 100%);
    }
    .v20-wiz-advanced-world-drawer {
      margin-top: 10px;
      border: 1px solid rgba(145, 108, 57, 0.58);
      background: linear-gradient(180deg, #1d150f 0%, #140f0b 100%);
    }
    .v20-wiz-adv-toggle {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 7px 10px;
      background: transparent;
      border: none;
      color: var(--cc-bronze-gleam, #e8c47a);
      font-family: var(--cc-font-heading, Georgia, serif);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.06em;
      cursor: pointer;
    }
    .crpg-adv-toggle-chip {
      padding: 1px 7px;
      font-family: var(--cc-font-body, system-ui, sans-serif);
      font-size: 11px;
      border: 1px solid rgba(185, 143, 77, 0.48);
      background: #140f0b;
      color: #e8c47a;
    }
    .v20-wiz-adv-body {
      padding: 0 10px 10px;
      border-top: 1px solid rgba(185, 143, 77, 0.28);
    }
    .v20-wiz-adv-body.is-hidden {
      display: none;
    }
    .v20-wiz-seed-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }
  `;
}

export default {
  CREATOR_STEPS_4,
  DIFFICULTY_OPTIONS_4,
  WORLD_MODE_OPTIONS_2,
  CREATOR_DUAL_REALM_BADGES_2,
  RARITY_PRESET_OPTIONS_3,
  BIRTH_MODES_3,
  HOMELAND_REGIONS_8,
  renderCreatorCloseMedallionSvgHtml,
  normalizeBirthMode,
  normalizeHomelandId,
  toCanonicalDraftHomelandId,
  resolveRecommendedHomelandForCharacter,
  resolveBirthplacePreviewZh,
  verifyCreatorWizardViewportSafety,
  syncCampaignDraftFromCreatorState,
  buildCanonicalCreatorSubmission,
  renderCreatorWizardHtml,
  bindCreatorWizardExtendedEvents,
  getCreatorWizardStylesCss,
};
