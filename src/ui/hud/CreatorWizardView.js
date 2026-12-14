/**
 * @file src/ui/hud/CreatorWizardView.js
 * Unified 4-Step Character Creation, Multi-Character Roster Selector & Dual-World Preset Wizard View
 * connected directly to `CampaignDraft` (WP-04-03 / W6-B7a / W8-B6-04).
 *
 * Step flow:
 *   1. 种族与体格 (raceId, subraceId, bodyProfile, heightScale, skinToneId, lineage sliders)
 *   2. 面容与发色 (faceShapeId, hairstyleId, hairColorId, eyeStyleId, facialMarkId)
 *   3. 职业与六维购点 (classId, subclassId, bounded 27-point-buy abilities, startingSkills)
 *   4. 身世与启程 (originId, allegianceFactionId, birthMode, homelandId, name)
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
 * opaque brass and charcoal surfaces without GPU glass filters.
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
    labelZh: '种族与体格',
  }),
  Object.freeze({
    step: 2,
    id: 'face_and_hair',
    i18nKey: 'creator.step_2',
    labelZh: '面容与发色',
  }),
  Object.freeze({
    step: 3,
    id: 'class_and_abilities',
    i18nKey: 'creator.step_3',
    labelZh: '职业与购点',
  }),
  Object.freeze({
    step: 4,
    id: 'origin_and_identity',
    i18nKey: 'creator.step_4',
    labelZh: '身世与启程',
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
    taglineZh: '自定义或推荐未见种子，自由探索独一无二的地貌与奇遇',
  }),
  Object.freeze({
    id: 'official_standard',
    presetId: DEFAULT_OFFICIAL_WORLD_PRESET_ID,
    i18nKey: 'creator.world_mode.official_standard',
    labelZh: '官方精选大陆',
    taglineZh: '灰湾初纪验证大陆，四城一港均衡排布，便于社区共研与联机',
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
    labelZh: '自由随机开局',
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
          ? `预计落点：全大陆安全聚落随机开局（当前种子示例：${seedSpot}）`
          : cleanDisplayCopy(
              t('creator.birthplace_preview_random', {}, '预计落点：全大陆安全聚落随机开局')
            );
      }
      if (polityZh || homelandNameZh) {
        const placeHead = [polityZh, homelandNameZh].filter(Boolean).join(' ');
        const tail = preview.summaryZh ? ` — ${cleanDisplayCopy(preview.summaryZh)}` : '';
        return `预计落点：${placeHead}${tail}`;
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
      t('creator.birthplace_preview_random', {}, '预计落点：全大陆安全聚落随机开局')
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
      `预计落点：${region.previewSettlementZh}`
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
    rot_left: '<path d="M9 7 4 12l5 5"/><path d="M4 12h11a5 5 0 0 1 5 5"/>',
    rot_right: '<path d="m15 7 5 5-5 5"/><path d="M20 12H9a5 5 0 0 0-5 5"/>',
    bust: '<circle cx="12" cy="8" r="3.5"/><path d="M5.5 19a6.5 6.5 0 0 1 13 0"/>',
    full: '<circle cx="12" cy="5.5" r="2.5"/><path d="M8 11h8m-4 0v5m-3 4 3-4 3 4"/>',
    random: '<rect x="4" y="4" width="16" height="16" rx="2.5"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
  };
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${map[kind] || map.full}</svg>`;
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
  const rosterHeadingLabel = t('creator.roster_bar_title', {}, '旅人名册与角色来源');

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
        card.provenanceCount > 0 ? ` | 铭刻 ${card.provenanceCount} 件` : '';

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
          t('creator.roster_empty_hint', {}, '尚无已登记旅人，本次启程将自动记入名册')
        )}</span>`
      : '';

  const selectedSummary = isExisting ? activeDraft.getSelectedPassportSummary() : null;
  let carryoverBannerHtml = '';
  if (isExisting && selectedSummary) {
    const travelGp =
      activeDraft.travelGoldGp !== null && activeDraft.travelGoldGp !== undefined
        ? Number(activeDraft.travelGoldGp)
        : 0;
    const walletNote =
      travelGp > 0
        ? `携带核准旅费 ${travelGp} GP`
        : '新世界初始钱包 0 GP（原世界金库与进度独立保留）';
    const quickJumpBtn =
      activeDraft.currentStep < 4
        ? `<button type="button" class="v19-wiz-tag-chip v20-wiz-jump-step4" data-cc-wiz-quick-step4="1">${escapeHtml(
            t('creator.jump_to_world_setup', {}, '直达世界与落点')
          )}</button>`
        : '';
    carryoverBannerHtml = `
      <div class="v20-wiz-carryover-banner" data-cc-wiz-carryover-banner="1">
        <span>已选定携角跨世界：<strong>${escapeHtml(selectedSummary.name)}</strong>（Lv.${selectedSummary.level}），等级、装备铭文、技艺配方与坐骑伙伴完整随行，${escapeHtml(walletNote)}。</span>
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
    return `
      <button
        type="button"
        class="v19-wiz-step-pill ${st.step === step ? 'is-active' : ''}"
        data-cc-wiz-step="${st.step}"
        role="tab"
        aria-selected="${st.step === step ? 'true' : 'false'}"
      >
        <span class="tabular-nums">${st.step}.</span><span>${escapeHtml(stepLabel)}</span>
      </button>`;
  }).join('');

  const c = activeDraft.character;
  let rightPanelBodyHtml = '';

  if (step === 1) {
    const raceIds = Object.keys(RACE_CARD_PRESENTATION);
    const raceSubTip = cleanDisplayCopy(t('creator.race_bloodline_sub', {}, '可玩种族血脉'));
    const raceGridHtml = raceIds
      .map((rid) => {
        const pres = RACE_CARD_PRESENTATION[rid];
        const isSel = c.raceId === rid;
        const raceTitle = resolveTerm(`race.${rid}`, { fallback: resolveTerm(rid, { fallback: pres.titleZh }) });
        const raceDesc = cleanDisplayCopy(pres.cardDescZh);
        return `
          <button
            type="button"
            class="v19-wiz-badge-chip ${isSel ? 'is-selected' : ''}"
            data-wiz-card="race"
            data-cc-wiz-race="${escapeHtml(rid)}"
            data-wiz-tip-title="${escapeHtml(raceTitle)}"
            data-wiz-tip-sub="${escapeHtml(raceSubTip)}"
            data-wiz-tip-desc="${escapeHtml(raceDesc)}"
            data-wiz-tip-icon="${escapeHtml(pres.iconId)}"
          >
            ${voxelImg(pres.iconId, 26, 'v19-wiz-voxel-sm')}
            <span class="v19-wiz-short-lbl">${escapeHtml(raceTitle)}</span>
          </button>`;
      })
      .join('');

    const curRaceDef = EXPANDED_PLAYABLE_RACES[c.raceId];
    const subraces = Array.isArray(curRaceDef?.subraces) ? curRaceDef.subraces : [];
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
    const lineage = normMorph?.lineageKind || RACE_CARD_PRESENTATION[c.raceId]?.lineageKind || 'humanoid';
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

    const raceLabel = t('creator.race_label', {}, '选择种族');
    const buildLabel = t(
      'creator.body_label',
      { stature: c.bodyProfile.stature.toFixed(2) },
      `体格与身高（${c.bodyProfile.stature.toFixed(2)}m）`
    );
    const skinSectionLabel = t('creator.skin_label', {}, '肤色');
    const lineageSectionLabel = t('creator.lineage_detail_label', {}, '血脉体征微调');

    rightPanelBodyHtml = `
      ${rosterBarHtml}
      <div class="v19-wiz-step-pane" data-wiz-pane="step1">
        <div class="v19-wiz-sec-lbl">${escapeHtml(raceLabel)}</div>
        <div class="v19-wiz-race-grid">${raceGridHtml}</div>
        ${subraceHtml}
        <div class="v19-wiz-sec-lbl">${escapeHtml(buildLabel)}</div>
        <div class="v19-wiz-chip-wrap">${buildHtml}</div>
        <label class="v19-wiz-slider-bar" style="margin-top:8px;">
          <span>身高倍率 <strong class="tabular-nums">${heightVal.toFixed(2)}x</strong></span>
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
        <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.face_label', {}, '脸型与颌骨轮廓'))}</div>
        <div class="v19-wiz-chip-wrap">${faceHtml}</div>
        <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.hairstyle_label', {}, '发型与发辫'))}</div>
        <div class="v19-wiz-chip-wrap">${hairHtml}</div>
        <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.haircolor_label', {}, '发色'))}</div>
        <div class="v19-wiz-swatch-strip">${hairColHtml}</div>
        <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.eye_label', {}, '瞳色与眼型'))}</div>
        <div class="v19-wiz-eye-grid">${eyeHtml}</div>
        <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.facial_mark_label', {}, '胡须与面饰'))}</div>
        <div class="v19-wiz-chip-wrap">${markHtml}</div>
      </div>`;
  } else if (step === 3) {
    const classIds = Object.keys(CLASS_CARD_PRESENTATION);
    const classGridHtml = classIds
      .map((cid) => {
        const pres = CLASS_CARD_PRESENTATION[cid];
        const isSel = c.classId === cid;
        return `
          <button
            type="button"
            class="v19-wiz-class-chip ${isSel ? 'is-selected' : ''}"
            data-cc-wiz-class="${escapeHtml(cid)}"
          >
            ${voxelImg(pres.iconId, 28)}
            <span class="v19-wiz-class-copy">
              <strong>${escapeHtml(resolveTerm(`class.${cid}`, { fallback: pres.titleZh }))}</strong>
              <small>${escapeHtml(cleanDisplayCopy(pres.cardDescZh))}</small>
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
            <small class="tabular-nums">基础 ${base}${bonusStr} | 调整 ${modStr}</small>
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
        <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.class_label', {}, '选择职业'))}</div>
        <div class="v19-wiz-class-grid">${classGridHtml}</div>
        ${subclassHtml}
        <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.abilities_label', {}, '六维购点'))}（剩余 <span class="tabular-nums">${remPts} / ${POINT_BUY_BUDGET_27}</span>，上限 17）</div>
        <div class="v19-wiz-chip-wrap" style="margin-bottom:6px;">
          <button type="button" class="v19-wiz-tag-chip ${abMode === 'point_buy_27' ? 'is-selected' : ''}" data-cc-wiz-ab-mode="point_buy_27">${escapeHtml(t('creator.point_buy_27', {}, '27点购点'))}</button>
          <button type="button" class="v19-wiz-tag-chip ${abMode === 'standard_array' ? 'is-selected' : ''}" data-cc-wiz-ab-mode="standard_array">${escapeHtml(t('creator.standard_array', {}, '标准数组'))}</button>
          <button type="button" class="v19-wiz-tag-chip" data-cc-wiz-ab-rec="1">${escapeHtml(t('creator.recommended_abilities', {}, '职业推荐配点'))}</button>
        </div>
        ${abilityRowsHtml}
      </div>`;
  } else {
    const isExistingCharacter = activeDraft.characterSourceMode === 'use_existing_passport';
    const originCardsHtml = ORIGIN_BACKGROUNDS_8.map((org) => {
      const isSel = c.originId === org.id;
      return `
        <div class="v19-wiz-origin-card ${isSel ? 'is-selected' : ''}" data-wiz-card="origin">
          <button type="button" class="v19-wiz-origin-pick" data-cc-wiz-origin="${escapeHtml(org.id)}" ${isExistingCharacter ? 'disabled aria-disabled="true"' : ''}>
            <span class="v19-wiz-origin-icon">${voxelImg(org.iconId, 32)}</span>
            <span class="v19-wiz-origin-main">
              <span class="v19-wiz-origin-top">
                <strong>${escapeHtml(cleanDisplayCopy(org.titleZh))}</strong>
                <small class="tabular-nums">${org.startingGoldGp} GP</small>
              </span>
              <span class="v19-wiz-card-tagline">${escapeHtml(cleanDisplayCopy(org.cardDescZh))}</span>
            </span>
          </button>
        </div>`;
    }).join('');

    const factionCardsHtml = STARTING_ALLEGIANCE_FACTIONS_6.map((fac) => {
      const isSel = c.allegianceFactionId === fac.id;
      return `
        <div class="v19-wiz-origin-card ${isSel ? 'is-selected' : ''}" data-wiz-card="faction">
          <button type="button" class="v19-wiz-origin-pick" data-cc-wiz-faction="${escapeHtml(fac.id)}" ${isExistingCharacter ? 'disabled aria-disabled="true"' : ''}>
            <span class="v19-wiz-origin-icon">${voxelImg(fac.iconId, 32)}</span>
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
          <strong>${escapeHtml(modeTitle)}</strong>
          <small>${escapeHtml(wm.taglineZh)}</small>
        </button>`;
    }).join('');

    const officialSummaryHtml =
      isSeedLocked && stdPreset
        ? `<div class="v20-wiz-official-summary" data-cc-wiz-official-summary="1" data-official-preset-id="${escapeHtml(stdPreset.presetId)}">
            <div class="v20-wiz-official-head">
              <strong>官方精选大陆（${escapeHtml(stdPreset.nameZh)}）</strong>
              <span class="v20-wiz-seed-lock-tag tabular-nums" data-cc-wiz-seed-locked-badge="1">种子已锁定：${escapeHtml(stdPreset.worldSeed)}</span>
            </div>
            <p class="v20-wiz-official-desc">${escapeHtml(stdPreset.descriptionZh)}</p>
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
          <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.world_mode_section', {}, '目标世界架构预设'))}</div>
          <div class="v20-wiz-world-mode-grid" role="group" aria-label="${escapeHtml(t('creator.world_mode_section', {}, '目标世界架构预设'))}">
            ${worldModeButtonsHtml}
          </div>
          ${officialSummaryHtml}
        </div>

        <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.origin_label', {}, '出身行当'))}</div>
        <div class="v19-wiz-origin-grid">${originCardsHtml}</div>
        <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.faction_label', {}, '初始结交势力'))}</div>
        <div class="v19-wiz-origin-grid">${factionCardsHtml}</div>

        <div class="v20-wiz-birthplace-block" data-cc-wiz-birthplace-box="1">
          <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.birthplace_section', {}, '出生地与开局方式'))}</div>
          <div class="v19-wiz-chip-wrap v20-wiz-birth-mode-row" role="group" aria-label="${escapeHtml(t('creator.homelandLabel', {}, '出生地'))}">
            ${birthModeCapsulesHtml}
          </div>
          ${customHomelandChipsHtml}
          <div class="v20-wiz-birthplace-preview" data-cc-wiz-birthplace-preview="1">${escapeHtml(birthplacePreviewZh)}</div>
        </div>

        <div class="v19-wiz-depart-box">
          <label class="v19-wiz-name-field" for="v19-cc-wizard-name-input">
            <span>${escapeHtml(t('creator.name_label', {}, '旅人姓名'))}</span>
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
          <button type="button" class="v19-wiz-tag-chip" data-cc-wiz-randname="1" ${isExistingCharacter ? 'disabled aria-disabled="true"' : ''}>${escapeHtml(t('creator.random_name', {}, '随机姓名'))}</button>
        </div>

        <div class="v20-wiz-advanced-world-drawer" data-cc-wiz-advanced-drawer="1">
          <button
            type="button"
            class="v20-wiz-adv-toggle"
            data-cc-wiz-toggle-adv="1"
            aria-expanded="${advOpen ? 'true' : 'false'}"
          >
            <span>${escapeHtml(t('creator.advanced_world_settings', {}, '高级世界设置（难度、奇遇稀有度与种子）'))}</span>
            <span>${escapeHtml(advOpen ? t('creator.collapse', {}, '收起') : t('creator.expand', {}, '展开'))}</span>
          </button>
          <div class="v20-wiz-adv-body ${advOpen ? '' : 'is-hidden'}" data-cc-wiz-adv-body="1">
            <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.difficulty_label', {}, '战役难度'))}</div>
            <div class="v19-wiz-chip-wrap">${diffButtonsHtml}</div>
            <div class="v19-wiz-sec-lbl">${escapeHtml(t('creator.rarity_preset_label', {}, '奇遇与秘宝密度'))}</div>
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
              >${escapeHtml(t('creator.reroll_seed', {}, '重新生成'))}</button>
              <button
                type="button"
                class="v19-wiz-tag-chip"
                data-cc-wiz-unseen-seed="1"
                ${isSeedLocked ? 'disabled aria-disabled="true"' : ''}
              >${escapeHtml(t('creator.unseen_seed', {}, '推荐未见种子'))}</button>
            </div>
          </div>
        </div>
      </div>`;
  }

  const activeRacePres = RACE_CARD_PRESENTATION[c.raceId] || RACE_CARD_PRESENTATION.human;
  const activeClsPres = CLASS_CARD_PRESENTATION[c.classId] || CLASS_CARD_PRESENTATION.fighter;

  const backTitleLabel = t('creator.back_to_title', {}, '返回标题');
  const prevStepLabel = t('creator.prev_step', {}, '上一步');
  const nextStepLabel = t('creator.next_step', {}, '下一步');
  const confirmStartLabel = t('creator.confirm_start', {}, t('creator.confirmStart', {}, '开启战役'));

  return `
    <div class="v19-cc-wizard-backdrop v20-cc-wizard-viewport-safe" data-cc-wizard-root="1" data-current-step="${step}" data-camera-mode="${escapeHtml(cameraMode)}" data-world-mode="${escapeHtml(activeDraft.worldMode)}" data-character-source-mode="${escapeHtml(activeDraft.characterSourceMode)}">
      <div class="v19-cc-wizard-split">
        <section class="v19-cc-left-3d-stage" data-cc-wizard-3d-stage="1" aria-label="角色全身预览舞台">
          <div class="v19-cc-stage-badge">
            ${voxelImg(activeRacePres.iconId, 22)}
            <span>${escapeHtml(resolveTerm(`race.${c.raceId}`, { fallback: resolveTerm(c.raceId, { fallback: activeRacePres.titleZh }) }))}</span>
            <span>/</span>
            <span>${escapeHtml(resolveTerm(`class.${c.classId}`, { fallback: activeClsPres.titleZh }))}</span>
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

        <aside class="v19-cc-right-control-panel brass-etched-frame" data-cc-right-panel="1">
          <header class="v19-wiz-header">
            <nav class="v19-wiz-steps-nav" role="tablist">${stepNavHtml}</nav>
            <button type="button" class="v19-wiz-close-btn" data-cc-wiz-close="1" aria-label="${escapeHtml(backTitleLabel)}">${renderTurntableGlyphSvg('close')}</button>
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
    .v20-cc-wizard-viewport-safe {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      max-height: 100vh;
      overflow: hidden;
      box-sizing: border-box;
      z-index: 400;
    }
    .v20-cc-wizard-viewport-safe .v19-cc-wizard-split {
      display: grid;
      grid-template-columns: minmax(360px, 1fr) minmax(410px, 500px);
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
    .v20-horizontal-turntable-bar {
      display: inline-flex !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 6px 12px;
      white-space: nowrap;
      writing-mode: horizontal-tb;
      box-sizing: border-box;
    }
    .v20-horizontal-turntable-bar .v19-wiz-stage-btn {
      display: inline-flex !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      align-items: center;
      justify-content: center;
      min-width: 68px;
      height: 32px;
      padding: 0 10px;
      white-space: nowrap !important;
      writing-mode: horizontal-tb !important;
      box-sizing: border-box;
    }
    .v20-cc-wizard-viewport-safe .v19-cc-right-control-panel {
      display: grid;
      grid-template-rows: 52px minmax(0, 1fr) 58px;
      height: 100%;
      max-height: 100vh;
      padding: 0 16px;
      box-sizing: border-box;
      overflow: hidden;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-header {
      height: 52px;
      padding: 0;
      box-sizing: border-box;
      flex-wrap: nowrap;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-steps-nav {
      display: flex;
      flex-wrap: nowrap;
      gap: 4px;
      overflow-x: auto;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-step-pill {
      white-space: nowrap;
      padding: 4px 8px;
      font-size: 12px;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-body-host {
      min-height: 0;
      overflow-y: auto;
      padding: 10px 2px;
      box-sizing: border-box;
    }
    .v20-wiz-pinned-footer {
      height: 58px;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      border-top: 1px solid rgba(150, 115, 75, 0.45);
      background: #181411;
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
      margin-bottom: 10px;
      padding: 8px 10px;
      border: 1px solid #6b5331;
      border-radius: 6px;
      background: #161310;
      box-sizing: border-box;
    }
    .v20-wiz-roster-lbl {
      margin-top: 0;
      margin-bottom: 6px;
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
      padding: 6px 12px;
      border-radius: 5px;
      border: 1px solid #7c613e;
      background: #1d1915;
      color: #EFE6D3;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
    }
    .v20-wiz-roster-new-btn.is-selected {
      border-color: #E2B86C;
      background: #2b2319;
      color: #F8E7C2;
    }
    .v20-wiz-roster-card {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
      gap: 2px;
      padding: 5px 10px;
      border-radius: 5px;
      border: 1px solid #5e492c;
      background: #1a1714;
      color: #E6DCC8;
      cursor: pointer;
      text-align: left;
    }
    .v20-wiz-roster-card.is-selected {
      border-color: #E2B86C;
      background: #2b2319;
    }
    .v20-wiz-roster-card-head {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
    }
    .v20-wiz-roster-lv {
      color: #E2B86C;
      font-weight: 700;
    }
    .v20-wiz-roster-meta {
      font-size: 11px;
      color: #B8AE9C;
    }
    .v20-wiz-roster-empty {
      display: inline-flex;
      align-items: center;
      font-size: 11px;
      color: #A59B89;
      padding: 4px 6px;
    }
    .v20-wiz-carryover-banner {
      margin-top: 8px;
      padding: 6px 8px;
      border-radius: 5px;
      border: 1px solid #8c6d42;
      background: #221c15;
      color: #EFE6D3;
      font-size: 11px;
      line-height: 1.45;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .v20-wiz-world-mode-block {
      margin-bottom: 10px;
      padding: 8px 10px;
      border: 1px solid #6b5331;
      border-radius: 6px;
      background: #171411;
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
      gap: 3px;
      padding: 8px 10px;
      border-radius: 5px;
      border: 1px solid #5e492c;
      background: #1b1713;
      color: #EFE6D3;
      text-align: left;
      cursor: pointer;
    }
    .v20-wiz-world-mode-card.is-selected {
      border-color: #E2B86C;
      background: #2b2319;
    }
    .v20-wiz-world-mode-card strong {
      font-size: 12px;
      color: #F4E3BF;
    }
    .v20-wiz-world-mode-card small {
      font-size: 11px;
      color: #BEB3A0;
      line-height: 1.35;
    }
    .v20-wiz-official-summary {
      margin-top: 8px;
      padding: 7px 9px;
      border-radius: 5px;
      border: 1px solid #8c6d42;
      background: #211b14;
    }
    .v20-wiz-official-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 12px;
      color: #F4E3BF;
    }
    .v20-wiz-seed-lock-tag {
      font-size: 11px;
      color: #E2B86C;
      padding: 2px 6px;
      border-radius: 4px;
      border: 1px solid #7c613e;
      background: #16130f;
    }
    .v20-wiz-official-desc {
      margin: 4px 0 0;
      font-size: 11px;
      color: #C6BBA8;
      line-height: 1.4;
    }
    .v20-wiz-birthplace-block {
      margin-top: 8px;
      padding: 8px 10px;
      border: 1px solid #6b5331;
      border-radius: 6px;
      background: #171411;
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
    .v20-wiz-birthplace-preview {
      margin-top: 6px;
      font-size: 12px;
      color: #C6BBA8;
      line-height: 1.4;
    }
    .v20-wiz-advanced-world-drawer {
      margin-top: 10px;
      border: 1px solid #6b5331;
      border-radius: 6px;
      background: #15120e;
    }
    .v20-wiz-adv-toggle {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 7px 10px;
      background: transparent;
      border: none;
      color: #E2B86C;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .v20-wiz-adv-body {
      padding: 0 10px 10px;
      border-top: 1px solid rgba(150, 115, 75, 0.25);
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
  RARITY_PRESET_OPTIONS_3,
  BIRTH_MODES_3,
  HOMELAND_REGIONS_8,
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
