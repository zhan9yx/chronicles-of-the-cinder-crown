/* ============================================================================
 * 《烬冠之门》Chronicles of the Cinder Crown
 * DiegeticHudController.js — Wrought-Bronze, Obsidian-Slate & Parchment UI
 * Strict Zero-Emoji Vector SVG Iconography & Steam-1.0 BG3 Tactical Interface
 * ============================================================================ */

import {
  svgCornerFiligree,
  classifySpellSchoolTheme,
  buildGrandCartographicAtlasTabHtml,
  buildSettlementDossierHtml,
  getUnitPortraitDataUrl,
  renderPortraitImgHtml,
  computeCreatorPreviewSheet
} from './CartographicAtlasAndPortraits.js';
import {
  renderPolychromeMasterDefsSvg,
  renderAbilityMedallionSvg,
  renderPolychromeUiIcon
} from './PolychromeIconLibrary.js';
import { renderGlyphSvg } from './glyphs/index.js';
import {
  BAKED_OIL_SKILL_ICONS,
  BAKED_OIL_PORTRAITS
} from './BakedFantasyArtAtlases.js';
import {
  GuildFishingCookingTradeUI,
  DIFFICULTY_MODES,
  buildPoiseAndWeaknessHudHtml,
  buildV10AffixAndSetDetailHtml,
  resolveItemRarityColor,
  resolveItemRarityLabelZh
} from './GuildFishingCookingTradeUI.js';
import * as THREE from 'three';
import { V11ExpansionPanelsUI } from './V11ExpansionPanelsUI.js';
import {
  HeroicMiniatureSculptor3D,
  HeroVoxelShowcaseStage3D,
  upgradeShowcaseSceneToThreePointPortraitLighting
} from '../world/HeroicMiniatureSculptor3D.js';
import {
  WEAPON_FAMILIES_12,
  WEAPON_BUILD_ARCHETYPES,
  SMITHING_MATERIALS_CATALOG,
  ALL_44_WEAPON_BLUEPRINTS,
  WEAPON_BLUEPRINTS_BY_ID,
  WeaponSmithingWorkshop,
  WeaponTurntableRenderer3D as WeaponVoxelShowcaseStage3D,
  applyPhysicalForgeTurntableLighting,
  computeWeaponCombatProfile
} from '../rules/WeaponBuildsAndSmithingSystem.js';

import {
  renderVoxelIconImgHtml,
  resolveItemOrDishToVoxelIconId
} from './VoxelIsometricIconRenderer.js';
import {
  HEIGHT_SCALE_MIN,
  HEIGHT_SCALE_MAX,
  HEIGHT_SCALE_DEFAULT,
  FACE_JAW_SHAPES_12,
  HAIRSTYLES_20,
  HAIR_COLORS_16,
  EYE_STYLES_AND_COLORS_12,
  FACIAL_MARKS_AND_BEARDS_12,
  SKIN_TONES_10,
  BODY_BUILDS_3,
  RACE_CARD_PRESENTATION,
  CLASS_CARD_PRESENTATION,
  ORIGIN_BACKGROUNDS_8,
  STARTING_ALLEGIANCE_FACTIONS_6,
  ABILITY_KEYS_6,
  ABILITY_LABELS_ZH,
  POINT_BUY_BUDGET_27,
  computeAbilityModifier,
  CharacterFaceAndBodyMorphSculptor3D,
  CharacterCreationRuleBuilder,
  STUDIO_WARDROBE_SLOT_CAMERA_MODE_MAP,
  resolveStudioCameraModeForFocusTarget,
  createCharacterTurntableStudioRig3D,
  toCanonicalBodyBuildId
} from '../systems/CharacterCreationAndFaceMorph3D.js';
import {
  DIEGETIC_TAILOR_INTERACTION_RADIUS_M,
  MAX_OUTFIT_LOOKBOOK_SLOTS,
  PHYSICAL_TAILOR_BENCH_TYPES,
  TAILORING_CANONICAL_RAW_MATERIALS,
  TAILORING_LOOM_RECIPES_44,
  TAILORING_LOOM_RECIPES_BY_GARMENT_ID,
  FASHION_SLOTS_7,
  FASHION_SLOT_IDS,
  FASHION_COLLECTIONS_8,
  FASHION_DYES_36_LIST,
  FASHION_DYES_36_CATALOG,
  FASHION_GARMENTS_140_LIST,
  getFashionGarmentById,
  getGarmentDescriptor,
  listAll140GarmentDescriptors,
  resolveFashionDyeEntry,
  describeEquippedFashionSocialImpression,
  WardrobeFashionAndDyeSystem3D
} from '../systems/WardrobeFashionAndDyeSystem3D.js';
import { t, resolveTerm } from '../i18n/index.js';
import { CampaignDraft } from '../app/CampaignDraft.js';
import {
  BIRTH_MODES_3,
  HOMELAND_REGIONS_8,
  normalizeBirthMode,
  normalizeHomelandId,
  resolveRecommendedHomelandForCharacter,
  resolveBirthplacePreviewZh
} from './hud/CreatorWizardView.js';
import { adaptLegacyCreatorSubmission } from '../app/CampaignFactory.js';
import {
  CANONICAL_VIEWPORT_PRESETS,
  HUD_COVERAGE_BUDGETS,
  EXPLORATION_AND_COMBAT_BAR_HOOKS,
  computeRectanglesUnionAreaPx2,
  computePairwiseOverlaps,
  buildCanonicalWidgetRects,
  computeHudModeLayoutMetrics,
  computeCreatorWizardLayoutMetrics,
  HUD_MODES,
  HUD_MODE_VISIBILITY_RULES,
  HUD_SEMANTIC_ACTIONS,
  normalizeHudMode,
  HudModeController,
  dispatchSemanticHudAction,
  createHudInputContext,
  STANDARD_TITLE_MENU_ITEMS,
  resolveTitleMenuState,
  renderStandardTitleMenuHtml,
  getTitleMenuStylesCss,
  CREATOR_STEPS_4,
  DIFFICULTY_OPTIONS_4,
  syncCampaignDraftFromCreatorState,
  buildCanonicalCreatorSubmission,
  renderCreatorWizardHtml,
  getCreatorWizardStylesCss,
  extractCanonicalGarmentId,
  resolveGarmentAtlasKey,
  buildGarmentDisplayCardModel,
  renderGarmentAtlasThumbnailHtml,
  auditAll140WardrobeAtlasMappings,
  getWardrobeGridStylesCss
} from './hud/index.js';

export {
  renderAbilityMedallionSvg,
  renderPolychromeUiIcon,
  renderVoxelIconImgHtml,
  resolveItemOrDishToVoxelIconId,
  CANONICAL_VIEWPORT_PRESETS,
  HUD_COVERAGE_BUDGETS,
  HUD_MODES,
  HUD_MODE_VISIBILITY_RULES,
  HUD_SEMANTIC_ACTIONS,
  HudModeController,
  STANDARD_TITLE_MENU_ITEMS,
  CREATOR_STEPS_4,
  computeHudModeLayoutMetrics,
  computeCreatorWizardLayoutMetrics,
  resolveGarmentAtlasKey,
  buildGarmentDisplayCardModel,
  auditAll140WardrobeAtlasMappings
};

import { appendProvenanceTransfer } from '../core/RewardCatalog.js';
import {
  WAVE8_MODAL_TABS,
  hydrateWave8ViewDataFromStore,
  injectWave8PanelsStyles,
  normalizeWave8ModalTabId,
  renderWave8RosterCodexEstateModalHtml,
  RosterAndWorldModePanel,
  DiscoveryCodexAndProvenancePanel,
  EstateVisitAndTerritoryPanel,
  assertZeroHiddenFortuneLeakage
} from './panels/index.js';

export {
  WAVE8_MODAL_TABS,
  hydrateWave8ViewDataFromStore,
  injectWave8PanelsStyles,
  normalizeWave8ModalTabId,
  renderWave8RosterCodexEstateModalHtml,
  RosterAndWorldModePanel,
  DiscoveryCodexAndProvenancePanel,
  EstateVisitAndTerritoryPanel,
  assertZeroHiddenFortuneLeakage
};

export const GRAPHICS_SETTINGS_STORAGE_KEY = 'cinder_crown_graphics_dh_v14';

export const DEFAULT_GRAPHICS_DH_SETTINGS = Object.freeze({
  distantHorizonsEnabled: true,
  renderDistanceChunks: 48,
  lodQuality: 'high',
  showDistantTreesAndCities: true,
  lightingContrastMode: 'natural_high',
  microTextureStrength: 1.0
});

export function normalizeGraphicsDhSettings(raw = {}, fallback = DEFAULT_GRAPHICS_DH_SETTINGS) {
  const base = fallback && typeof fallback === 'object' ? fallback : DEFAULT_GRAPHICS_DH_SETTINGS;
  const srcObj = raw && typeof raw === 'object' ? raw : {};
  const enabled =
    srcObj.distantHorizonsEnabled !== undefined
      ? Boolean(srcObj.distantHorizonsEnabled)
      : srcObj.enabled !== undefined
        ? Boolean(srcObj.enabled)
        : Boolean(base.distantHorizonsEnabled ?? true);

  const rawChunks = Number(
    srcObj.renderDistanceChunks ?? srcObj.dhRenderDistanceChunks ?? base.renderDistanceChunks ?? 48
  );
  const renderDistanceChunks = Number.isFinite(rawChunks)
    ? Math.max(16, Math.min(64, Math.round(rawChunks)))
    : 48;

  const rawLod = String(srcObj.lodQuality ?? srcObj.dhLodQuality ?? base.lodQuality ?? 'high').toLowerCase();
  const lodQuality = ['medium', 'high', 'ultra'].includes(rawLod) ? rawLod : 'high';

  const showDistantTreesAndCities =
    srcObj.showDistantTreesAndCities !== undefined
      ? Boolean(srcObj.showDistantTreesAndCities)
      : srcObj.dhShowTreesAndCities !== undefined
        ? Boolean(srcObj.dhShowTreesAndCities)
        : Boolean(base.showDistantTreesAndCities ?? true);

  const rawContrast = String(
    srcObj.lightingContrastMode ?? srcObj.contrastMode ?? base.lightingContrastMode ?? 'natural_high'
  ).toLowerCase();
  const lightingContrastMode = ['soft', 'natural_high', 'cinematic'].includes(rawContrast)
    ? rawContrast
    : 'natural_high';

  const rawMicro = Number(
    srcObj.microTextureStrength ?? srcObj.materialMicroTexture ?? base.microTextureStrength ?? 1.0
  );
  const microTextureStrength = Number.isFinite(rawMicro)
    ? Math.max(0, Math.min(1.5, Number(rawMicro.toFixed(2))))
    : 1.0;

  return {
    distantHorizonsEnabled: enabled,
    renderDistanceChunks,
    lodQuality,
    showDistantTreesAndCities,
    lightingContrastMode,
    microTextureStrength
  };
}

export function loadPersistedGraphicsSettings() {
  try {
    if (typeof localStorage !== 'undefined') {
      const rawStr = localStorage.getItem(GRAPHICS_SETTINGS_STORAGE_KEY);
      if (rawStr) {
        return normalizeGraphicsDhSettings(JSON.parse(rawStr));
      }
    }
  } catch (_err) {
    // Ignore storage read error in restricted environments
  }
  return normalizeGraphicsDhSettings(DEFAULT_GRAPHICS_DH_SETTINGS);
}

export function savePersistedGraphicsSettings(settings = {}) {
  const normalized = normalizeGraphicsDhSettings(settings);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(GRAPHICS_SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
    }
  } catch (_err) {
    // Ignore storage quota / sandbox error
  }
  return normalized;
}

export const QUICK_TRANSPORT_MOUNTS_CATALOG = Object.freeze([
  Object.freeze({
    id: 'travel_horse',
    canonicalIds: Object.freeze(['travel_horse', 'riding_horse', 'swift_horse', 'light_horse', 'mount_travel_horse']),
    labelZh: '轻捷行旅骏马',
    shortZh: '行旅骏马',
    roadVerbZh: '骏马疾驰',
    highwayBonusPct: 115,
    oilKey: 'sprint_dash',
    icon: 'icon_boot',
    summaryZh: '皇家官道与冲积平原疾驰 +115%'
  }),
  Object.freeze({
    id: 'nomad_steppe_courser',
    canonicalIds: Object.freeze(['nomad_steppe_courser', 'steppe_courser', 'steppe_horse', 'chile_courser', 'mount_nomad_steppe_courser']),
    labelZh: '敕勒草原追风驹',
    shortZh: '草原追风驹',
    roadVerbZh: '追风驰骋',
    highwayBonusPct: 125,
    oilKey: 'sprint_dash',
    icon: 'icon_boot',
    summaryZh: '无路开阔草原缓丘与高原猎径自由极速驰骋 +125%'
  }),
  Object.freeze({
    id: 'armored_warhorse',
    canonicalIds: Object.freeze(['armored_warhorse', 'mount_morningstar_warhorse', 'warhorse', 'heavy_warhorse']),
    labelZh: '晨星披甲战马',
    shortZh: '披甲战马',
    roadVerbZh: '铁骑巡行',
    highwayBonusPct: 95,
    oilKey: 'mount_griffon_call',
    icon: 'icon_shield',
    summaryZh: '首回合铁骑冲锋破阵与车路稳行 +95%'
  }),
  Object.freeze({
    id: 'royal_griffon',
    canonicalIds: Object.freeze(['royal_griffon', 'mount_royal_sky_griffon', 'griffon', 'sky_griffon']),
    labelZh: '皇家巡天狮鹫',
    shortZh: '巡天狮鹫',
    roadVerbZh: '狮鹫巡空',
    highwayBonusPct: 145,
    oilKey: 'mount_griffon_call',
    icon: 'icon_jump',
    summaryZh: '跨山海垂直攀升飞行与云端浮空岛起降'
  })
]);

export const PACK_DONKEY_COMPANION_SPEC = Object.freeze({
  id: 'pack_donkey',
  labelZh: '灰耳驮驴随行伴走',
  shortZh: '灰耳驮驴',
  carryBonusKg: 90,
  tradeProfitBonusPct: 18,
  perkBadgeZh: '+90kg 负重 / 陡坡免减速'
});

export const PACK_CAMEL_COMPANION_SPEC = Object.freeze({
  id: 'bactrian_pack_camel',
  labelZh: '荒原双峰驼随行伴走',
  shortZh: '荒原双峰驼',
  carryBonusKg: 105,
  tradeProfitBonusPct: 24,
  perkBadgeZh: '+105kg 负重 / 荒原耐旱'
});

export const PACK_COMPANION_SPECS_BY_ID = Object.freeze({
  pack_donkey: PACK_DONKEY_COMPANION_SPEC,
  bactrian_pack_camel: PACK_CAMEL_COMPANION_SPEC,
  caravan_mule: Object.freeze({
    id: 'caravan_mule',
    labelZh: '商队驮骡随行伴走',
    shortZh: '商队驮骡',
    carryBonusKg: 75,
    tradeProfitBonusPct: 12,
    perkBadgeZh: '+75kg 负重 / 采集双倍'
  }),
  highland_draft_yak_ox: Object.freeze({
    id: 'highland_draft_yak_ox',
    labelZh: '高原牦牛随行伴走',
    shortZh: '高原牦牛',
    carryBonusKg: 120,
    tradeProfitBonusPct: 15,
    perkBadgeZh: '+120kg 负重 / 雪山免减速'
  })
});

export const FOUR_TIER_ROAD_LABELS = Object.freeze({
  tier_1: '皇家官道',
  royal_highway: '皇家官道',
  imperial_highway: '皇家官道',
  highway: '皇家官道',
  tier_2: '商队车路',
  wagon_road: '商队车路',
  trade_road: '商队车路',
  caravan_road: '商队车路',
  cobble_road: '商队车路',
  tier_3: '盘山猎径',
  mountain_trail: '盘山猎径',
  hunter_trail: '盘山猎径',
  footpath: '盘山猎径',
  trail: '盘山猎径',
  tier_4: '边荒野径',
  muddy_track: '边荒野径',
  frontier_track: '边荒野径',
  wild_path: '边荒野径'
});

const _BANNER_CINDER_CULT = Object.freeze({
  factionId: 'cinder_crown_cult',
  macroFactionId: 'faction_cinder_abyss_cult',
  domainId: 'domain_cinder_abyss_cult',
  profileId: 'atmo_cinder_volcanic_gloom',
  titleZh: '烬冠深渊教团领 | 熔岩灰霾笼罩',
  subtitleZh: '暗红火山余烬垂落，深渊邪神祭坛血焰潜伏',
  accentHex: '#cf3c20',
  icon: 'icon_fireball'
});
const _BANNER_REDFANG_ORC = Object.freeze({
  factionId: 'redfang_orc_horde',
  macroFactionId: 'faction_redfang_orc_legion',
  domainId: 'domain_redfang_orc_legion',
  profileId: 'atmo_redfang_war_smoke',
  titleZh: '赤牙兽人军团领 | 战鼓烽烟蔽日',
  subtitleZh: '焦土铁栅哨卡林立，荒原重装狼骑巡弋要道',
  accentHex: '#c86a24',
  icon: 'icon_sword'
});
const _BANNER_SUNKEN_BELL = Object.freeze({
  factionId: 'sunken_bell_scourge',
  macroFactionId: 'faction_sunken_bell_scourge',
  domainId: 'domain_sunken_bell_scourge',
  profileId: 'atmo_necropolis_spectral_miasma',
  titleZh: '沉钟亡灵天灾领 | 幽冥死雾弥漫',
  subtitleZh: '荒芜古墓丧钟低鸣，苍青死灵磷火萦绕残垣',
  accentHex: '#36b892',
  icon: 'icon_skull'
});
const _BANNER_FROSTBONE_TROLL = Object.freeze({
  factionId: 'frostbone_giant_clan',
  macroFactionId: 'faction_frostbone_troll_clan',
  domainId: 'domain_frostbone_troll_clan',
  profileId: 'atmo_frostbone_polar_blizzard',
  titleZh: '霜骸巨魔氏族领 | 极寒铁霰封山',
  subtitleZh: '冰封巨骨图腾耸立，凛冽暴雪寒霾吞没山径',
  accentHex: '#63a8e8',
  icon: 'icon_frost'
});
const _BANNER_BLACKSAIL_PIRATE = Object.freeze({
  factionId: 'blacksail_corsair_syndicate',
  macroFactionId: 'faction_blacksail_pirate_fleet',
  domainId: 'domain_blacksail_pirate_fleet',
  profileId: 'atmo_blacksail_gallows_squall',
  titleZh: '黑帆海盗团暗湾 | 绞架雷云压境',
  subtitleZh: '暗礁沉船迷雾锁港，私掠重炮暗藏海崖洞窟',
  accentHex: '#5890c0',
  icon: 'icon_skull'
});

export const HOSTILE_FACTION_ID_ALIASES = Object.freeze({
  cinder_crown_cult: 'cinder_crown_cult',
  faction_cinder_abyss_cult: 'cinder_crown_cult',
  domain_cinder_abyss_cult: 'cinder_crown_cult',
  territory_cinder_crown_cult: 'cinder_crown_cult',
  redfang_orc_horde: 'redfang_orc_horde',
  faction_redfang_orc_legion: 'redfang_orc_horde',
  domain_redfang_orc_legion: 'redfang_orc_horde',
  territory_crimson_fang_orcs: 'redfang_orc_horde',
  sunken_bell_scourge: 'sunken_bell_scourge',
  faction_sunken_bell_scourge: 'sunken_bell_scourge',
  domain_sunken_bell_scourge: 'sunken_bell_scourge',
  territory_sunken_undead_scourge: 'sunken_bell_scourge',
  frostbone_giant_clan: 'frostbone_giant_clan',
  faction_frostbone_troll_clan: 'frostbone_giant_clan',
  domain_frostbone_troll_clan: 'frostbone_giant_clan',
  territory_frostbone_ice_trolls: 'frostbone_giant_clan',
  blacksail_corsair_syndicate: 'blacksail_corsair_syndicate',
  faction_blacksail_pirate_fleet: 'blacksail_corsair_syndicate',
  domain_blacksail_pirate_fleet: 'blacksail_corsair_syndicate',
  territory_blacksail_pirate_cove: 'blacksail_corsair_syndicate'
});

export const HOSTILE_TERRITORY_BANNER_CATALOG = Object.freeze({
  cinder_crown_cult: _BANNER_CINDER_CULT,
  faction_cinder_abyss_cult: _BANNER_CINDER_CULT,
  redfang_orc_horde: _BANNER_REDFANG_ORC,
  faction_redfang_orc_legion: _BANNER_REDFANG_ORC,
  sunken_bell_scourge: _BANNER_SUNKEN_BELL,
  faction_sunken_bell_scourge: _BANNER_SUNKEN_BELL,
  frostbone_giant_clan: _BANNER_FROSTBONE_TROLL,
  faction_frostbone_troll_clan: _BANNER_FROSTBONE_TROLL,
  blacksail_corsair_syndicate: _BANNER_BLACKSAIL_PIRATE,
  faction_blacksail_pirate_fleet: _BANNER_BLACKSAIL_PIRATE
});

export function normalizeHostileTerritoryFactionId(rawId = '') {
  const key = String(rawId || '').trim().toLowerCase();
  if (!key || key === 'none' || key === 'peaceful' || key === 'clear') return '';
  if (HOSTILE_FACTION_ID_ALIASES[key]) return HOSTILE_FACTION_ID_ALIASES[key];
  if (key.includes('cinder') || key.includes('volcan') || key.includes('烬冠') || key.includes('火山')) {
    return 'cinder_crown_cult';
  }
  if (key.includes('redfang') || key.includes('orc') || key.includes('赤牙') || key.includes('兽人')) {
    return 'redfang_orc_horde';
  }
  if (key.includes('sunken') || key.includes('bell') || key.includes('necro') || key.includes('scourge') || key.includes('沉钟') || key.includes('亡灵')) {
    return 'sunken_bell_scourge';
  }
  if (key.includes('frost') || key.includes('giant') || key.includes('troll') || key.includes('霜骸') || key.includes('巨魔')) {
    return 'frostbone_giant_clan';
  }
  if (key.includes('blacksail') || key.includes('corsair') || key.includes('pirate') || key.includes('黑帆') || key.includes('海盗')) {
    return 'blacksail_corsair_syndicate';
  }
  return '';
}

export const CANONICAL_WORLD_TOUR_PRESETS = Object.freeze([
  Object.freeze({
    id: 'guild_mill_gorge',
    settlementId: 'anchor_mill_gorge',
    labelZh: '初始公会峡谷',
    titleZh: '灰星冒险者公会峡谷分堂',
    x: 26,
    y: 6.5,
    z: 25,
    scale: 'guild_hall',
    landformType: 'gorge_valley',
    planningTier: 'semi_organic',
    cameraDistance: 21.0
  }),
  Object.freeze({
    id: 'capital_morningstar_dawncrest',
    settlementId: 'capital_morningstar_dawncrest',
    polityKeys: Object.freeze(['kingdom_morningstar', 'polity_morningstar']),
    labelZh: '晨辉圣冠王都',
    titleZh: '晨辉圣冠王都',
    x: 238,
    y: 6.8,
    z: 396,
    scale: 'royal_capital',
    morphologyId: 'imperial_terraced_acropolis',
    planningTier: 'high_planned',
    landformType: 'alluvial_plain',
    cameraDistance: 72.0
  }),
  Object.freeze({
    id: 'capital_emeraldbough_whitebirch',
    settlementId: 'capital_emeraldbough_whitebirch',
    polityKeys: Object.freeze(['concord_emerald_bough', 'polity_emeraldbough']),
    labelZh: '白桦银月王都',
    titleZh: '白桦银月王都',
    x: 922,
    y: 16.8,
    z: 79,
    scale: 'royal_capital',
    morphologyId: 'sylvan_petal_canopy',
    planningTier: 'high_planned',
    landformType: 'rolling_hills',
    cameraDistance: 70.0
  }),
  Object.freeze({
    id: 'capital_copperanvil_ironvein',
    settlementId: 'capital_copperanvil_ironvein',
    polityKeys: Object.freeze(['commonwealth_copperanvil', 'polity_copperanvil']),
    labelZh: '铁脉赤砧王都',
    titleZh: '铁脉赤砧王都',
    x: -631,
    y: 23.0,
    z: 100,
    scale: 'royal_capital',
    morphologyId: 'dwarven_sunken_foundry_bowl',
    planningTier: 'high_planned',
    landformType: 'alpine_mountain',
    cameraDistance: 74.0
  }),
  Object.freeze({
    id: 'capital_ironthorn_frostgate',
    settlementId: 'capital_ironthorn_frostgate',
    polityKeys: Object.freeze(['marches_ironthorn', 'polity_ironthorn']),
    labelZh: '铁荆霜关重城',
    titleZh: '铁荆霜关重城',
    x: -84,
    y: 25.5,
    z: -730,
    scale: 'royal_capital',
    morphologyId: 'concentric_spiral_citadel',
    planningTier: 'high_planned',
    landformType: 'snow_mountain',
    cameraDistance: 68.0
  }),
  Object.freeze({
    id: 'town_seagull_estuary_harbor',
    settlementId: 'town_seagull_estuary_harbor',
    labelZh: '运河海港城',
    titleZh: '白鸥海湾港镇（水乡运河双岸海港）',
    x: 403,
    y: 5.5,
    z: 705,
    scale: 'market_town',
    morphologyId: 'canal_harbor_quayside',
    planningTier: 'high_planned',
    landformType: 'ocean_coast',
    cameraDistance: 46.0
  }),
  Object.freeze({
    id: 'village_wheatwind_mill',
    settlementId: 'village_wheatwind_mill',
    labelZh: '麦风泥路边村',
    titleZh: '麦风磨坊村',
    x: 408,
    y: 6.0,
    z: 459,
    scale: 'village',
    morphologyId: 'unplanned_organic_hamlet',
    planningTier: 'underdeveloped',
    landformType: 'alluvial_plain',
    cameraDistance: 32.0
  }),
  Object.freeze({
    id: 'domain_cinder_abyss_cult',
    domainId: 'domain_cinder_abyss_cult',
    factionId: 'faction_cinder_abyss_cult',
    labelZh: '东北活火山烬冠暗域',
    titleZh: '烬冠深渊教团领（焦曜裂冠熔岩祭坛）',
    x: 865,
    y: 33.2,
    z: -594,
    scale: 'hostile_domain',
    landformType: 'volcanic_caldera',
    cameraDistance: 54.0
  }),
  Object.freeze({
    id: 'coastal_deepwater_lighthouse',
    poiId: 'poi_seacliff_lighthouse_west',
    labelZh: '南部海洋深水码头灯塔',
    titleZh: '南洋深水码头与海蚀崖引航灯塔',
    x: -208,
    y: 10.6,
    z: 828,
    scale: 'coastal_lighthouse',
    landformType: 'ocean_coast',
    cameraDistance: 38.0
  }),
  Object.freeze({
    id: 'enclave_steppe_nomad_khan_ger',
    enclaveId: 'enclave_chile_nomad_camp',
    neutralFactionId: 'neutral_steppe_nomad_khanate',
    labelZh: '苍风游牧金帐',
    titleZh: '苍风游牧帐邦',
    x: -690,
    y: 22.4,
    z: -310,
    scale: 'neutral_enclave',
    landformType: 'high_plateau',
    cameraDistance: 38.0
  }),
  Object.freeze({
    id: 'enclave_astral_monastic_cloister',
    enclaveId: 'enclave_astral_cloud_monastery',
    neutralFactionId: 'neutral_astral_monastic_order',
    labelZh: '云顶星穹禅院',
    titleZh: '云顶星穹禅院',
    x: -118,
    y: 34.5,
    z: -565,
    scale: 'neutral_enclave',
    landformType: 'alpine_mountain',
    cameraDistance: 38.0
  }),
  Object.freeze({
    id: 'enclave_free_caravanserai_bazaar',
    enclaveId: 'enclave_free_caravanserai_hub',
    neutralFactionId: 'neutral_free_caravan_harbor_league',
    labelZh: '灰帆自由行商总栈',
    titleZh: '灰帆自由行商驿盟（四方天井驼马商栈）',
    x: -215,
    y: 12.6,
    z: -28,
    scale: 'neutral_enclave',
    landformType: 'alluvial_plain',
    cameraDistance: 38.0
  })
]);

const _NEUTRAL_BANNER_STEPPE_NOMAD = Object.freeze({
  factionId: 'neutral_steppe_nomad_khanate',
  loreFactionId: 'neutral_chile_nomad_horde',
  enclaveId: 'enclave_chile_nomad_camp',
  pactBadgeZh: '中立游牧盟邦 | 毡帐停战互市',
  titleZh: '苍风敕勒游牧帐邦 | 风马敖包圣界',
  subtitleZh: '暖毡金帐炊烟袅袅，可换购陈酿马奶酒并雇配荒原双峰行商驮驼 (+105kg)',
  accentHex: '#b8894a'
});
const _NEUTRAL_BANNER_DRUIDIC_GROVE = Object.freeze({
  factionId: 'neutral_druidic_grove_circle',
  loreFactionId: 'neutral_emerald_druid_circle',
  enclaveId: 'enclave_emerald_druid_ring',
  pactBadgeZh: '中立自然环盟 | 活木月泉庇护',
  titleZh: '古橡翡翠德鲁伊环盟 | 萤灯古树林苑',
  subtitleZh: '交织树根拱廊与灵泉石环静谧温和，严禁砍伐活木，开放愈伤膏与百兽灵契交换',
  accentHex: '#6c8c5e'
});
const _NEUTRAL_BANNER_ASTRAL_MONASTERY = Object.freeze({
  factionId: 'neutral_astral_monastic_order',
  loreFactionId: 'neutral_astral_cloud_monastery',
  enclaveId: 'enclave_astral_cloud_monastery',
  pactBadgeZh: '超然苦修圣山 | 古钟定心净土',
  titleZh: '云顶星穹苦修隐修院 | 悬崖梵钟星台',
  subtitleZh: '青白山门石灯引路，黄铜浑天仪静测星轨，旅人可参钟静修并求购浑天星历卷',
  accentHex: '#9c8a62'
});
const _NEUTRAL_BANNER_CARAVAN_LEAGUE = Object.freeze({
  factionId: 'neutral_free_caravan_harbor_league',
  loreFactionId: 'neutral_free_caravanserai_league',
  enclaveId: 'enclave_free_caravanserai_hub',
  pactBadgeZh: '六国免战商埠 | 灰帆火漆盟约',
  titleZh: '灰帆自由行商驿盟 | 四方天井驼马总栈',
  subtitleZh: '高悬白赭双色停战旗，界内禁绝私斗，提供双峰商驼、野炊帐篷与免税通关文书',
  accentHex: '#c29352'
});
const _NEUTRAL_BANNER_MISTFEN_APOTHECARY = Object.freeze({
  factionId: 'neutral_mistfen_apothecary_coven',
  loreFactionId: 'neutral_fen_alchemist_apothecaries',
  enclaveId: 'enclave_mistfen_alchemist_lodge',
  pactBadgeZh: '中立草泽药盟 | 栈桥丹炉互济',
  titleZh: '迷雾草泽炼金药师泽寨 | 连廊蒸馏药庐',
  subtitleZh: '架空木栈桥与紫铜蒸馏温室灯火微明，盛产辟瘴灵剂、樟脑驱虫油与微光菌孢油',
  accentHex: '#6d8f7e'
});
const _NEUTRAL_BANNER_CLOCKWORK_EXPEDITION = Object.freeze({
  factionId: 'neutral_clockwork_relic_expedition',
  loreFactionId: 'neutral_mithril_clockwork_expedition',
  enclaveId: 'enclave_clockwork_quarry_camp',
  pactBadgeZh: '中立学术勘探 | 遗迹测绘营盘',
  titleZh: '秘银发条考古勘探团 | 黄铜齿轮探方营',
  subtitleZh: '蒸汽化验工坊与探沟起重架井然有序，供应遗迹共鸣罗盘、折叠望远镜与修补工具箱',
  accentHex: '#a88856'
});

export const NEUTRAL_FACTION_ID_ALIASES = Object.freeze({
  neutral_steppe_nomad_khanate: 'neutral_steppe_nomad_khanate',
  neutral_chile_nomad_horde: 'neutral_steppe_nomad_khanate',
  enclave_chile_nomad_camp: 'neutral_steppe_nomad_khanate',
  neutral_druidic_grove_circle: 'neutral_druidic_grove_circle',
  neutral_emerald_druid_circle: 'neutral_druidic_grove_circle',
  enclave_emerald_druid_ring: 'neutral_druidic_grove_circle',
  neutral_astral_monastic_order: 'neutral_astral_monastic_order',
  neutral_astral_cloud_monastery: 'neutral_astral_monastic_order',
  enclave_astral_cloud_monastery: 'neutral_astral_monastic_order',
  neutral_free_caravan_harbor_league: 'neutral_free_caravan_harbor_league',
  neutral_free_caravanserai_league: 'neutral_free_caravan_harbor_league',
  enclave_free_caravanserai_hub: 'neutral_free_caravan_harbor_league',
  neutral_mistfen_apothecary_coven: 'neutral_mistfen_apothecary_coven',
  neutral_fen_alchemist_apothecaries: 'neutral_mistfen_apothecary_coven',
  enclave_mistfen_alchemist_lodge: 'neutral_mistfen_apothecary_coven',
  neutral_clockwork_relic_expedition: 'neutral_clockwork_relic_expedition',
  neutral_mithril_clockwork_expedition: 'neutral_clockwork_relic_expedition',
  enclave_clockwork_quarry_camp: 'neutral_clockwork_relic_expedition'
});

export const NEUTRAL_ENCLAVE_BANNER_CATALOG = Object.freeze({
  neutral_steppe_nomad_khanate: _NEUTRAL_BANNER_STEPPE_NOMAD,
  neutral_chile_nomad_horde: _NEUTRAL_BANNER_STEPPE_NOMAD,
  neutral_druidic_grove_circle: _NEUTRAL_BANNER_DRUIDIC_GROVE,
  neutral_emerald_druid_circle: _NEUTRAL_BANNER_DRUIDIC_GROVE,
  neutral_astral_monastic_order: _NEUTRAL_BANNER_ASTRAL_MONASTERY,
  neutral_astral_cloud_monastery: _NEUTRAL_BANNER_ASTRAL_MONASTERY,
  neutral_free_caravan_harbor_league: _NEUTRAL_BANNER_CARAVAN_LEAGUE,
  neutral_free_caravanserai_league: _NEUTRAL_BANNER_CARAVAN_LEAGUE,
  neutral_mistfen_apothecary_coven: _NEUTRAL_BANNER_MISTFEN_APOTHECARY,
  neutral_fen_alchemist_apothecaries: _NEUTRAL_BANNER_MISTFEN_APOTHECARY,
  neutral_clockwork_relic_expedition: _NEUTRAL_BANNER_CLOCKWORK_EXPEDITION,
  neutral_mithril_clockwork_expedition: _NEUTRAL_BANNER_CLOCKWORK_EXPEDITION
});

export function normalizeNeutralEnclaveFactionId(rawId = '') {
  const key = String(rawId || '').trim().toLowerCase();
  if (!key || key === 'none' || key === 'clear' || key === 'wilderness') return '';
  if (NEUTRAL_FACTION_ID_ALIASES[key]) return NEUTRAL_FACTION_ID_ALIASES[key];
  if (key.includes('nomad') || key.includes('steppe') || key.includes('chile') || key.includes('敕勒') || key.includes('游牧')) {
    return 'neutral_steppe_nomad_khanate';
  }
  if (key.includes('druid') || key.includes('grove') || key.includes('oak') || key.includes('德鲁伊') || key.includes('古橡')) {
    return 'neutral_druidic_grove_circle';
  }
  if (key.includes('astral') || key.includes('monast') || key.includes('cloister') || key.includes('隐修') || key.includes('星穹')) {
    return 'neutral_astral_monastic_order';
  }
  if (key.includes('caravan') || key.includes('harbor') || key.includes('league') || key.includes('驿盟') || key.includes('灰帆')) {
    return 'neutral_free_caravan_harbor_league';
  }
  if (key.includes('mistfen') || key.includes('apothecary') || key.includes('alchem') || key.includes('草泽') || key.includes('药师')) {
    return 'neutral_mistfen_apothecary_coven';
  }
  if (key.includes('clockwork') || key.includes('relic') || key.includes('expedition') || key.includes('发条') || key.includes('考古')) {
    return 'neutral_clockwork_relic_expedition';
  }
  return '';
}

export function resolveNeutralEnclaveBannerMeta(enclaveInfo) {
  if (!enclaveInfo) return null;
  if (typeof enclaveInfo === 'string') {
    const key = enclaveInfo.trim().toLowerCase();
    if (!key || key === 'none' || key === 'clear' || key === 'leave') return null;
    enclaveInfo = { factionId: key };
  }
  if (typeof enclaveInfo !== 'object') return null;
  if (enclaveInfo.active === false) return null;
  const effWeight =
    typeof enclaveInfo.enclaveWeight === 'number'
      ? enclaveInfo.enclaveWeight
      : typeof enclaveInfo.weight === 'number'
        ? enclaveInfo.weight
        : undefined;
  if (typeof effWeight === 'number' && effWeight <= 0.1) {
    return null;
  }

  const rawKey = String(
    enclaveInfo.factionId ||
      enclaveInfo.neutralFactionId ||
      enclaveInfo.enclaveId ||
      enclaveInfo.id ||
      ''
  )
    .trim()
    .toLowerCase();
  const hay = `${rawKey} ${enclaveInfo.titleZh || ''} ${enclaveInfo.nameZh || ''} ${enclaveInfo.enclaveNameZh || ''} ${enclaveInfo.factionNameZh || ''}`.toLowerCase();
  const normalizedKey =
    normalizeNeutralEnclaveFactionId(rawKey) ||
    normalizeNeutralEnclaveFactionId(enclaveInfo.enclaveId) ||
    normalizeNeutralEnclaveFactionId(hay);
  const preset =
    NEUTRAL_ENCLAVE_BANNER_CATALOG[rawKey] ||
    NEUTRAL_ENCLAVE_BANNER_CATALOG[normalizedKey] ||
    NEUTRAL_ENCLAVE_BANNER_CATALOG.neutral_steppe_nomad_khanate;

  const enclaveKey = cleanText(enclaveInfo.enclaveId || preset.factionId);
  const customTitle = cleanText(
    enclaveInfo.bannerTitleZh ||
      (enclaveInfo.enclaveNameZh && enclaveInfo.factionNameZh
        ? `${enclaveInfo.factionNameZh} | ${enclaveInfo.enclaveNameZh}`
        : enclaveInfo.titleZh || '')
  );
  const titleZh = customTitle || preset.titleZh;
  const pactBadgeZh = cleanText(enclaveInfo.pactBadgeZh || preset.pactBadgeZh);
  const siteHint = cleanText(enclaveInfo.habitatNameZh || enclaveInfo.enclaveNameZh || '');
  const defaultSub =
    siteHint && !preset.subtitleZh.includes(siteHint)
      ? `${siteHint} | ${preset.subtitleZh}`
      : preset.subtitleZh;
  const subtitleZh = cleanText(
    enclaveInfo.subtitleZh || enclaveInfo.outskirtsStyleZh || enclaveInfo.welcomeZh || defaultSub
  );

  return {
    enclaveKey,
    factionId: preset.factionId,
    loreFactionId: preset.loreFactionId,
    enclaveId: enclaveInfo.enclaveId || preset.enclaveId,
    pactBadgeZh,
    titleZh,
    subtitleZh,
    accentHex: enclaveInfo.accentHex || preset.accentHex
  };
}

export function resolveWorldTourPresets(macroWorld = null) {
  if (!macroWorld || typeof macroWorld !== 'object') {
    return CANONICAL_WORLD_TOUR_PRESETS.map((p) => ({ ...p }));
  }
  const settlements =
    typeof macroWorld.getMacroSettlementPlacements === 'function'
      ? macroWorld.getMacroSettlementPlacements()
      : Array.isArray(macroWorld.macroSettlementPlacements)
        ? macroWorld.macroSettlementPlacements
        : [];
  const domains =
    typeof macroWorld.getHostileFactionDomains === 'function'
      ? macroWorld.getHostileFactionDomains()
      : Array.isArray(macroWorld.hostileFactionDomains)
        ? macroWorld.hostileFactionDomains
        : [];
  const neutralEnclaves =
    typeof macroWorld.getNeutralEnclavePlacements === 'function'
      ? macroWorld.getNeutralEnclavePlacements()
      : typeof macroWorld.getNeutralFactionEnclaves === 'function'
        ? macroWorld.getNeutralFactionEnclaves()
        : Array.isArray(macroWorld.neutralFactionEnclaves)
          ? macroWorld.neutralFactionEnclaves
          : Array.isArray(macroWorld.neutralEnclaves)
            ? macroWorld.neutralEnclaves
            : [];
  const sampleY = (wx, wz, fallbackY) => {
    if (typeof macroWorld.getSurfaceElevation === 'function') {
      const sy = Number(macroWorld.getSurfaceElevation(wx, wz));
      if (Number.isFinite(sy)) return Number(sy.toFixed(2));
    }
    if (typeof macroWorld.sampleMacro === 'function') {
      const ms = macroWorld.sampleMacro(wx, wz);
      if (ms && Number.isFinite(Number(ms.walkableY))) return Number(Number(ms.walkableY).toFixed(2));
    }
    return fallbackY;
  };

  return CANONICAL_WORLD_TOUR_PRESETS.map((base) => {
    const out = { ...base };
    if (base.id === 'guild_mill_gorge') {
      out.y = sampleY(out.x, out.z, out.y);
      return out;
    }
    if (base.neutralFactionId || base.scale === 'neutral_enclave') {
      const normNeutral = normalizeNeutralEnclaveFactionId(base.neutralFactionId || base.enclaveId);
      const hitEnc = neutralEnclaves.find(
        (e) =>
          e.id === base.enclaveId ||
          normalizeNeutralEnclaveFactionId(e.factionId || e.neutralFactionId || e.id) === normNeutral
      );
      if (hitEnc) {
        out.x = Math.round(Number(hitEnc.x ?? hitEnc.worldX ?? out.x));
        out.z = Math.round(Number(hitEnc.z ?? hitEnc.worldZ ?? out.z));
        out.y = Number.isFinite(Number(hitEnc.y ?? hitEnc.worldY))
          ? Number(Number(hitEnc.y ?? hitEnc.worldY).toFixed(2))
          : sampleY(out.x, out.z, out.y);
        const encTitle = cleanText(hitEnc.nameZh || hitEnc.titleZh || '');
        if (encTitle) out.titleZh = encTitle;
      } else {
        out.y = sampleY(out.x, out.z, out.y);
      }
      return out;
    }
    if (base.domainId || base.scale === 'hostile_domain') {
      const normKey = normalizeHostileTerritoryFactionId(base.factionId || base.domainId);
      const hitDom = domains.find(
        (d) =>
          d.id === base.domainId ||
          normalizeHostileTerritoryFactionId(d.factionId || d.id) === normKey
      );
      if (hitDom) {
        out.x = Math.round(Number(hitDom.x ?? out.x));
        out.z = Math.round(Number(hitDom.z ?? out.z));
        out.y = sampleY(out.x, out.z, out.y);
        if (hitDom.nameZh && hitDom.strongholdNameZh) {
          out.titleZh = `${hitDom.nameZh}（${hitDom.strongholdNameZh}）`;
        }
      }
      return out;
    }
    if (base.scale === 'coastal_lighthouse') {
      out.y = sampleY(out.x, out.z, out.y);
      return out;
    }
    let hitSet = settlements.find((s) => s.id === base.settlementId);
    if (!hitSet && Array.isArray(base.polityKeys)) {
      hitSet = settlements.find(
        (s) =>
          base.polityKeys.includes(String(s.polityId || '')) &&
          ['grand_city', 'royal_capital', 'border_citadel'].includes(String(s.type || s.settlementType || ''))
      );
    }
    if (hitSet) {
      out.x = Math.round(Number(hitSet.x ?? hitSet.worldX ?? out.x));
      out.z = Math.round(Number(hitSet.z ?? hitSet.worldZ ?? out.z));
      out.y = Number.isFinite(Number(hitSet.y ?? hitSet.worldY))
        ? Number(Number(hitSet.y ?? hitSet.worldY).toFixed(2))
        : sampleY(out.x, out.z, out.y);
      const liveName = cleanText(hitSet.name || hitSet.nameZh || '');
      if (liveName && base.scale === 'royal_capital') {
        out.titleZh = liveName;
      }
    }
    return out;
  });
}

export const ALL_TWELVE_UTILITY_MOUNT_ALIASES = Object.freeze({
  travel_horse: 'travel_horse',
  mount_travel_horse: 'travel_horse',
  riding_horse: 'travel_horse',
  swift_horse: 'travel_horse',
  light_horse: 'travel_horse',
  pack_donkey: 'pack_donkey',
  mount_pack_donkey: 'pack_donkey',
  donkey: 'pack_donkey',
  burro: 'pack_donkey',
  caravan_mule: 'caravan_mule',
  mount_caravan_mule: 'caravan_mule',
  mule: 'caravan_mule',
  armored_warhorse: 'armored_warhorse',
  mount_morningstar_warhorse: 'armored_warhorse',
  warhorse: 'armored_warhorse',
  heavy_warhorse: 'armored_warhorse',
  highland_draft_yak_ox: 'highland_draft_yak_ox',
  yak: 'highland_draft_yak_ox',
  yak_ox: 'highland_draft_yak_ox',
  royal_griffon: 'royal_griffon',
  mount_royal_sky_griffon: 'royal_griffon',
  griffon: 'royal_griffon',
  sky_griffon: 'royal_griffon',
  frost_wyvern: 'frost_wyvern',
  wyvern: 'frost_wyvern',
  sylvan_pegasus: 'sylvan_pegasus',
  pegasus: 'sylvan_pegasus',
  cinder_hellsteed: 'cinder_hellsteed',
  hellsteed: 'cinder_hellsteed',
  alpine_riding_stag: 'alpine_riding_stag',
  riding_stag: 'alpine_riding_stag',
  stag: 'alpine_riding_stag',
  bactrian_pack_camel: 'bactrian_pack_camel',
  mount_bactrian_pack_camel: 'bactrian_pack_camel',
  pack_camel: 'bactrian_pack_camel',
  bactrian_camel: 'bactrian_pack_camel',
  merchant_camel: 'bactrian_pack_camel',
  camel: 'bactrian_pack_camel',
  nomad_steppe_courser: 'nomad_steppe_courser',
  mount_nomad_steppe_courser: 'nomad_steppe_courser',
  steppe_courser: 'nomad_steppe_courser',
  steppe_horse: 'nomad_steppe_courser',
  chile_courser: 'nomad_steppe_courser'
});

export function normalizeQuickTransportMountId(rawMountId) {
  const raw = String(rawMountId || '').trim().toLowerCase();
  if (!raw || raw === 'none' || raw === 'dismount' || raw === 'off') return '';
  if (ALL_TWELVE_UTILITY_MOUNT_ALIASES[raw]) {
    return ALL_TWELVE_UTILITY_MOUNT_ALIASES[raw];
  }
  for (const entry of QUICK_TRANSPORT_MOUNTS_CATALOG) {
    if (entry.id === raw || entry.canonicalIds.includes(raw)) {
      return entry.id;
    }
  }
  if (raw.includes('camel') || raw.includes('驼')) return 'bactrian_pack_camel';
  if (raw.includes('courser') || raw.includes('steppe') || raw.includes('追风') || raw.includes('草原')) {
    return 'nomad_steppe_courser';
  }
  if (raw.includes('donkey') || raw.includes('驮驴') || raw.includes('毛驴')) return 'pack_donkey';
  if (raw.includes('mule') || raw.includes('驮骡') || raw.includes('商骡')) return 'caravan_mule';
  if (raw.includes('yak') || raw.includes('牦牛')) return 'highland_draft_yak_ox';
  if (raw.includes('wyvern') || raw.includes('飞龙')) return 'frost_wyvern';
  if (raw.includes('pegasus') || raw.includes('天马')) return 'sylvan_pegasus';
  if (raw.includes('hellsteed') || raw.includes('战驹') || raw.includes('余烬')) return 'cinder_hellsteed';
  if (raw.includes('stag') || raw.includes('牡鹿')) return 'alpine_riding_stag';
  if (raw.includes('griffon') || raw.includes('狮鹫')) return 'royal_griffon';
  if (raw.includes('warhorse') || raw.includes('战马')) return 'armored_warhorse';
  if (raw.includes('travel') || raw.includes('riding') || raw.includes('骏马') || raw.includes('horse')) {
    return 'travel_horse';
  }
  return raw;
}

export function resolveFourTierRoadLabelZh(roadInput) {
  if (roadInput === null || roadInput === undefined || roadInput === '' || roadInput === false) {
    return '';
  }
  if (typeof roadInput === 'number') {
    if (roadInput === 1) return '皇家官道';
    if (roadInput === 2) return '商队车路';
    if (roadInput === 3) return '盘山猎径';
    if (roadInput === 4) return '边荒野径';
    return '';
  }
  const raw = String(roadInput).trim();
  const low = raw.toLowerCase();
  if (low === 'none' || low === 'off_road' || low === 'offroad' || low === '0') return '';
  if (FOUR_TIER_ROAD_LABELS[low]) return FOUR_TIER_ROAD_LABELS[low];
  if (low === '1' || low.includes('highway') || raw.includes('官道')) return '皇家官道';
  if (low === '2' || low.includes('wagon') || low.includes('cobble') || raw.includes('车路') || raw.includes('商道')) {
    return '商队车路';
  }
  if (low === '3' || low.includes('trail') || low.includes('footpath') || raw.includes('猎径') || raw.includes('山径')) {
    return '盘山猎径';
  }
  if (low === '4' || low.includes('mud') || low.includes('track') || raw.includes('野径') || raw.includes('泥路')) {
    return '边荒野径';
  }
  return cleanText(raw);
}

export function formatTransportRoadMicroTag(transportState = {}) {
  if (!transportState || typeof transportState !== 'object') return '';
  if (transportState.customStatusLineZh) {
    return cleanText(transportState.customStatusLineZh);
  }
  const mountKey = normalizeQuickTransportMountId(transportState.activeMountId);
  const isMounted = Boolean(transportState.isMounted ?? Boolean(mountKey));
  const isFlying = Boolean(transportState.isFlying);
  const packOn = Boolean(transportState.packBeastEnabled);
  if (!isMounted && !packOn) return '';

  const roadLabel = resolveFourTierRoadLabelZh(
    transportState.roadNameZh || transportState.roadTier || ''
  );
  const normPackId = normalizeQuickTransportMountId(transportState.packBeastId || 'pack_donkey') || 'pack_donkey';
  const packSpec = PACK_COMPANION_SPECS_BY_ID[normPackId] || PACK_DONKEY_COMPANION_SPEC;
  const carryKg = Math.max(10, Number(transportState.carryBonusKg || packSpec.carryBonusKg));
  const packShortZh = packSpec.shortZh || '灰耳驮驴';

  if (isMounted && isFlying) {
    const skyPrefix = roadLabel || '高空航道';
    const packSuffix = packOn ? ` / ${packShortZh}托管 (+${carryKg}kg)` : '';
    return `${skyPrefix} | 狮鹫巡天飞行 +145%${packSuffix}`;
  }

  // Only show the road-benefit micro-tag when stepping onto a road tier (or when explicit road/slope bonus is active)
  if (!roadLabel && !transportState.showOffRoadTag) {
    return '';
  }

  const prefix = roadLabel || '荒野行旅';
  const mountSpec = QUICK_TRANSPORT_MOUNTS_CATALOG.find((m) => m.id === mountKey);

  if (isMounted && mountSpec) {
    const rawPct = Number(transportState.speedBonusPct);
    let pct = Number.isFinite(rawPct) && rawPct > 0 ? Math.round(rawPct) : mountSpec.highwayBonusPct;
    if (!Number.isFinite(rawPct) || rawPct <= 0) {
      if (mountSpec.id === 'nomad_steppe_courser') {
        pct = prefix === '盘山猎径' || prefix === '边荒野径' || prefix === '荒野行旅' ? 110 : 125;
      } else if (prefix === '商队车路' && mountSpec.id === 'travel_horse') {
        pct = 115;
      } else if (prefix === '盘山猎径' && mountSpec.id !== 'royal_griffon') {
        pct = 55;
      } else if (prefix === '边荒野径' && mountSpec.id !== 'royal_griffon') {
        pct = 35;
      }
    }
    const packTail = packOn ? ` / ${packShortZh} (+${carryKg}kg)` : '';
    return `${prefix} | ${mountSpec.roadVerbZh} +${pct}%${packTail}`;
  }

  if (isMounted) {
    const fallbackMountNames = {
      bactrian_pack_camel: '荒原双峰驼稳行',
      pack_donkey: '灰耳驮驴稳行',
      caravan_mule: '商队驮骡巡行',
      highland_draft_yak_ox: '高原牦牛破雪',
      frost_wyvern: '霜脊飞龙巡空',
      sylvan_pegasus: '翠环天马掠影',
      cinder_hellsteed: '余烬战驹驰骋',
      alpine_riding_stag: '巡林牡鹿跃涧'
    };
    const mountTitle = cleanText(
      transportState.activeMountNameZh || fallbackMountNames[mountKey] || '坐骑巡行'
    );
    const pct = Number(transportState.speedBonusPct);
    const pctStr = Number.isFinite(pct) && pct > 0 ? ` +${Math.round(pct)}%` : '';
    const packTail = packOn ? ` / ${packShortZh} (+${carryKg}kg)` : '';
    return `${prefix} | ${mountTitle}${pctStr}${packTail}`;
  }

  const packAction =
    prefix === '盘山猎径' || prefix === '边荒野径' ? `${packShortZh}稳行` : `${packShortZh}随行`;
  return `${prefix} | ${packAction} (+${carryKg}kg)`;
}

export function resolveHostileTerritoryBannerMeta(domainInfo) {
  if (!domainInfo) return null;
  if (typeof domainInfo === 'string') {
    const key = domainInfo.trim().toLowerCase();
    if (!key || key === 'none' || key === 'peaceful' || key === 'clear') return null;
    domainInfo = { factionId: key };
  }
  if (typeof domainInfo !== 'object') return null;
  if (domainInfo.active === false) return null;
  const effWeight =
    typeof domainInfo.hostileWeight === 'number'
      ? domainInfo.hostileWeight
      : typeof domainInfo.weight === 'number'
        ? domainInfo.weight
        : undefined;
  if (typeof effWeight === 'number' && effWeight <= 0.12) {
    return null;
  }

  const rawKey = String(
    domainInfo.factionId || domainInfo.id || domainInfo.domainId || domainInfo.profileId || ''
  )
    .trim()
    .toLowerCase();
  const hay = `${rawKey} ${domainInfo.domainId || ''} ${domainInfo.titleZh || ''} ${domainInfo.nameZh || ''} ${domainInfo.domainNameZh || ''} ${domainInfo.factionNameZh || ''}`.toLowerCase();

  const normalizedKey =
    normalizeHostileTerritoryFactionId(rawKey) ||
    normalizeHostileTerritoryFactionId(domainInfo.domainId) ||
    normalizeHostileTerritoryFactionId(hay);
  const preset =
    HOSTILE_TERRITORY_BANNER_CATALOG[rawKey] ||
    HOSTILE_TERRITORY_BANNER_CATALOG[normalizedKey] ||
    HOSTILE_TERRITORY_BANNER_CATALOG.cinder_crown_cult;

  // Deduplicate consistently across both alias conventions (e.g. cinder_crown_cult & faction_cinder_abyss_cult)
  const domainKey = preset.factionId;
  const customTitle = cleanText(
    domainInfo.bannerTitleZh ||
      (domainInfo.domainNameZh && domainInfo.atmosphereLabelZh
        ? `${domainInfo.domainNameZh} | ${domainInfo.atmosphereLabelZh}`
        : domainInfo.titleZh || '')
  );
  const titleZh = customTitle || preset.titleZh;
  const strongholdHint = cleanText(domainInfo.strongholdNameZh || domainInfo.nearestSiteNameZh || '');
  const defaultSub = strongholdHint && !preset.subtitleZh.includes(strongholdHint)
    ? `${strongholdHint} | ${preset.subtitleZh}`
    : preset.subtitleZh;
  const subtitleZh = cleanText(
    domainInfo.subtitleZh || domainInfo.warningZh || domainInfo.atmosphereDescZh || defaultSub
  );

  return {
    domainKey,
    factionId: preset.factionId,
    macroFactionId: preset.macroFactionId,
    domainId: preset.domainId,
    profileId: preset.profileId,
    titleZh,
    subtitleZh,
    accentHex: domainInfo.accentHex || preset.accentHex,
    icon: domainInfo.icon || preset.icon
  };
}

export const SVG_ICONS = {
  icon_sword: `
    <path d="M19.5 4.5L9 15" />
    <path d="M16 4h4v4l-9.5 9.5-4-4L16 4z" />
    <path d="M5.5 13.5l5 5" />
    <path d="M6.5 17.5L4 20" />
    <circle cx="3.5" cy="20.5" r="1" />
  `,
  icon_bow: `
    <path d="M6 3c7 1.5 13 7.5 14.5 14.5" />
    <path d="M6 3L17.5 14.5" />
    <path d="M4.5 19.5L19 5" />
    <path d="M15 5h4v4" />
    <path d="M4 17l3 3" />
  `,
  icon_fireball: `
    <path d="M12 2.5c1.5 3.2 5.5 5 5.5 10a5.5 5.5 0 1 1-11 0c0-2.6 1.3-4.8 2.8-6.4 0 1.8 1.2 2.9 2.2 3.2-.4-2.4.2-4.8 1.5-6.8z" />
    <circle cx="12" cy="14" r="2.2" />
  `,
  icon_frost: `
    <path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17" />
    <path d="M10 4.5L12 6.5l2-2M10 19.5l2-2 2 2" />
    <path d="M12 8.5L15 12L12 15.5L9 12Z" />
  `,
  icon_lightning: `
    <path d="M13.5 2L5.5 13L11.5 13L9.5 22L18.5 10.5L12.5 10.5Z" />
  `,
  icon_eldritch: `
    <path d="M12 3a9 9 0 0 1 9 9c0 4-2.8 7-6.5 7-2.8 0-5-2-5-4.6 0-2 1.5-3.4 3.4-3.4 1.4 0 2.4 1 2.4 2.2 0 1-.8 1.8-1.8 1.8" />
    <path d="M3 12c0-4.2 3-7.8 7-8.7" />
    <circle cx="12" cy="12" r="1.4" />
  `,
  icon_shield: `
    <path d="M12 2.5L4.5 5.5v6c0 5.2 3.4 8.7 7.5 10.2 4.1-1.5 7.5-5 7.5-10.2v-6L12 2.5z" />
    <path d="M12 6v12M8 10.5h8" />
  `,
  icon_heal: `
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7v10M7 12h10" />
    <path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6" stroke-width="1.1" />
  `,
  icon_shove: `
    <path d="M4 8v8" />
    <path d="M8 12h11" />
    <path d="M14.5 7.5L19.5 12l-5 4.5" />
    <path d="M8 8.5h4M8 15.5h4" />
  `,
  icon_dip: `
    <path d="M16.5 3.5L9.5 10.5l4 4 7-7-4-4z" />
    <path d="M9.5 10.5L7 13l4 4 2.5-2.5" />
    <path d="M4 17.5c2 1.8 5.2 1.8 7.5 0 2.3 1.8 5.5 1.8 8.5 0" />
    <path d="M5.5 20.5h13" />
  `,
  icon_jump: `
    <path d="M3.5 18.5c3-8.5 11-11 16-4.5" />
    <path d="M16.5 14h3.5v-3.5" />
    <path d="M3 20.5h6" />
    <circle cx="10.5" cy="7" r="1.6" />
  `,
  icon_misty: `
    <path d="M5 18c2.5-1.5 5.5-1.5 8 0s5.5 1.5 6 0" />
    <path d="M4 14c3-1.5 6-1.5 9 0s5 1.5 7 0" />
    <circle cx="12" cy="7.5" r="3" stroke-dasharray="2.2 1.8" />
    <path d="M9 10.5l-2 3M15 10.5l2 3" />
  `,
  icon_dash: `
    <path d="M3 8h11l-2.5-3" />
    <path d="M2 12.5h15l-3-3.5" />
    <path d="M5 17h14l-2.5 3" />
  `,
  icon_disengage: `
    <path d="M17 6v12" />
    <path d="M13.5 12H4.5" />
    <path d="M8.5 8L4 12l4.5 4" />
    <path d="M19.5 8.5l2 3.5-2 3.5" />
  `,
  icon_hide: `
    <path d="M12 4L5 9.5V19h14V9.5L12 4z" />
    <path d="M9 13.5a3 3 0 0 0 6 0" />
    <path d="M3.5 5.5l17 13" />
  `,
  icon_eye: `
    <path d="M2.2 12C4.4 7.6 8 5.5 12 5.5S19.6 7.6 21.8 12c-2.2 4.4-5.8 6.5-9.8 6.5S4.4 16.4 2.2 12z" />
    <path d="M12 8.5L14.2 12L12 15.5L9.8 12Z" />
  `,
  icon_scroll: `
    <path d="M6.5 4h11a2 2 0 0 1 2 2v11.5a2.5 2.5 0 0 1-2.5 2.5H6a2 2 0 0 1-2-2V6.5A2.5 2.5 0 0 1 6.5 4z" />
    <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4.5" />
  `,
  icon_map: `
    <path d="M3 5.5L9 3.5L15 5.5L21 3.5L21 18.5L15 20.5L9 18.5L3 20.5Z" />
    <path d="M9 3.5v15M15 5.5v15" />
    <path d="M11.2 10.8l1.6 1.6M12.8 10.8l-1.6 1.6" />
  `,
  icon_pack: `
    <rect x="5" y="7" width="14" height="13" rx="1.5" />
    <path d="M9 7V5a3 3 0 0 1 6 0v2" />
    <path d="M5 12h14" />
    <rect x="10.5" y="10.5" width="3" height="3.5" />
  `,
  icon_camp: `
    <path d="M12 4c2 2.4 4 4.6 4 7.5a4 4 0 0 1-8 0C8 8.6 10 6.4 12 4z" />
    <path d="M4.5 19.5l15-4.5M4.5 15l15 4.5" />
  `,
  icon_anvil: `
    <path d="M3 9.5h5V7h11v4c-2.5 0-4 1.5-4 3.5V17h2.5v3H6.5v-3H9v-2.5C9 12.2 6.5 11.5 3 9.5z" />
    <path d="M12 4l4 3" />
  `,
  icon_d20: `
    <path d="M12 2L20.8 7L20.8 17L12 22L3.2 17L3.2 7Z" />
    <path d="M12 6.2L17 15.2L7 15.2Z" />
    <path d="M12 2v4.2M20.8 7L17 15.2M20.8 17H17M12 22l5-6.8M12 22l-5-6.8M3.2 17H7M3.2 7L7 15.2M3.2 7L12 6.2M20.8 7L12 6.2" />
  `,
  icon_crown: `
    <path d="M3.5 17.5L5 7.5L9.2 12L12 5L14.8 12L19 7.5L20.5 17.5Z" />
    <path d="M3.5 20h17" />
    <circle cx="12" cy="14.5" r="1" />
  `,
  icon_gear: `
    <circle cx="12" cy="12" r="3.4" />
    <path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7" />
    <circle cx="12" cy="12" r="6.8" />
  `,
  icon_rotate_l: `
    <path d="M7.5 7.5H4V4" />
    <path d="M4.4 7.5A8 8 0 1 1 5.2 16.8" />
  `,
  icon_rotate_r: `
    <path d="M16.5 7.5H20V4" />
    <path d="M19.6 7.5a8 8 0 1 0-.8 9.3" />
  `,
  icon_recenter: `
    <circle cx="12" cy="12" r="6.5" />
    <circle cx="12" cy="12" r="1.8" />
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" />
  `,
  icon_hourglass: `
    <path d="M6 3h12M6 21h12" />
    <path d="M7.5 3v4.2L12 12l4.5-4.8V3" />
    <path d="M7.5 21v-4.2L12 12l4.5 4.8V21" />
  `,
  icon_close: `
    <path d="M6 6l12 12M18 6L6 18" />
  `,
  icon_potion: `
    <path d="M10 3h4M10.5 3v4.2L6.5 14a4 4 0 0 0 3.5 6h4a4 4 0 0 0 3.5-6l-4-6.8V3" />
    <path d="M7.5 15h9" />
  `,
  icon_link: `
    <path d="M10 14a3.5 3.5 0 0 1 0-5l2.5-2.5a3.5 3.5 0 0 1 5 5L16 13" />
    <path d="M14 10a3.5 3.5 0 0 1 0 5l-2.5 2.5a3.5 3.5 0 0 1-5-5L8 11" />
  `,
  icon_skull: `
    <path d="M12 3.5a7.5 7.5 0 0 0-7.5 7.5c0 2.7 1.4 4.8 3.5 6v3.5h8V17c2.1-1.2 3.5-3.3 3.5-6A7.5 7.5 0 0 0 12 3.5z" />
    <circle cx="9.2" cy="11.2" r="1.3" />
    <circle cx="14.8" cy="11.2" r="1.3" />
    <path d="M10.5 18v2.5M13.5 18v2.5" />
  `,
  icon_boot: `
    <path d="M8 4h5v7.5l5.5 3.5a2 2 0 0 1 1 1.7V19H5v-3.5L8 12V4z" />
    <path d="M5 19h14.5" />
    <path d="M8 7.5h5" />
  `,
  icon_chalice: `
    <path d="M7 4h10v4a5 5 0 0 1-10 0V4z" />
    <path d="M12 13v5" />
    <path d="M8.5 20h7" />
    <path d="M5 5h2v2a2 2 0 0 1-2-2zm14 0h-2v2a2 2 0 0 0 2-2z" />
  `,
  icon_sound: `
    <path d="M4.5 9.5L8.5 9.5L13.5 5.5L13.5 18.5L8.5 14.5L4.5 14.5Z" />
    <path d="M16.5 8.8a4.5 4.5 0 0 1 0 6.4" />
    <path d="M18.8 6.3a8 8 0 0 1 0 11.4" />
  `,
  icon_mute: `
    <path d="M4.5 9.5L8.5 9.5L13.5 5.5L13.5 18.5L8.5 14.5L4.5 14.5Z" />
    <path d="M16.5 9.5l4.5 5M21 9.5l-4.5 5" />
  `,
  icon_sun: `
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2.8M12 18.7v2.8M2.5 12h2.8M18.7 12h2.8M5.3 5.3l2 2M16.7 16.7l2 2M18.7 5.3l-2 2M7.3 16.7l-2 2" />
  `,
  icon_weather: `
    <path d="M14.5 4.2a6.8 6.8 0 1 0 5.3 10.6A5.6 5.6 0 0 1 14.5 4.2z" />
    <path d="M6.5 4.5v2.2M4.4 6.6h2.2M18.2 4.2v2M17.2 5.2h2" />
  `,
  icon_book: `
    <path d="M3.5 5.5c2.8-1 5.8-.6 8.5 1.2 2.7-1.8 5.7-2.2 8.5-1.2v13c-2.8-.9-5.8-.5-8.5 1.3-2.7-1.8-5.7-2.2-8.5-1.3v-13z" />
    <path d="M12 6.7v13.1" />
    <path d="M6 9.5h3.5M6 12.8h3.5M14.5 9.5H18M14.5 12.8H18" />
  `,
  icon_medal: `
    <circle cx="12" cy="9.5" r="5.2" />
    <path d="M12 6.7L13.1 8.8L15.3 9.1L13.7 10.6L14.1 12.8L12 11.7L9.9 12.8L10.3 10.6L8.7 9.1L10.9 8.8Z" />
    <path d="M9.2 14.2L7.5 20.5 12 18.3l4.5 2.2-1.7-6.3" />
  `,
  icon_coin: `
    <circle cx="12" cy="12" r="8.2" />
    <path d="M12 7.5L15.5 12L12 16.5L8.5 12Z" />
    <path d="M12 4.5v2M12 17.5v2" />
  `,
  icon_save: `
    <path d="M5 4h11.5L20 7.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" />
    <path d="M8 4v5h7V4" />
    <rect x="7.5" y="13" width="9" height="7" />
  `,
  icon_chevron_down: `
    <path d="M6 9l6 6 6-6" />
  `,
  icon_target: `
    <path d="M12 3L21 12L12 21L3 12Z" />
    <circle cx="12" cy="12" r="3.2" />
  `
};

const ICON_ALIASES = {
  sword: 'icon_sword',
  melee: 'icon_sword',
  attack: 'icon_sword',
  weapon: 'icon_sword',
  bow: 'icon_bow',
  ranged: 'icon_bow',
  arrow: 'icon_bow',
  fireball: 'icon_fireball',
  fire: 'icon_fireball',
  flame: 'icon_fireball',
  frost: 'icon_frost',
  ice: 'icon_frost',
  cold: 'icon_frost',
  lightning: 'icon_lightning',
  thunder: 'icon_lightning',
  bolt: 'icon_lightning',
  eldritch: 'icon_eldritch',
  arcane: 'icon_eldritch',
  void: 'icon_eldritch',
  shield: 'icon_shield',
  armor: 'icon_shield',
  ac: 'icon_shield',
  heal: 'icon_heal',
  cure: 'icon_heal',
  radiant: 'icon_heal',
  shove: 'icon_shove',
  push: 'icon_shove',
  dip: 'icon_dip',
  jump: 'icon_jump',
  leap: 'icon_jump',
  misty: 'icon_misty',
  misty_step: 'icon_misty',
  teleport: 'icon_misty',
  dash: 'icon_dash',
  sprint: 'icon_dash',
  disengage: 'icon_disengage',
  retreat: 'icon_disengage',
  hide: 'icon_hide',
  stealth: 'icon_hide',
  eye: 'icon_eye',
  inspect: 'icon_eye',
  perception: 'icon_eye',
  scroll: 'icon_scroll',
  journal: 'icon_scroll',
  codex: 'icon_scroll',
  clue: 'icon_scroll',
  map: 'icon_map',
  pack: 'icon_pack',
  bag: 'icon_pack',
  inventory: 'icon_pack',
  camp: 'icon_camp',
  rest: 'icon_camp',
  anvil: 'icon_anvil',
  smithy: 'icon_anvil',
  forge: 'icon_anvil',
  d20: 'icon_d20',
  dice: 'icon_d20',
  roll: 'icon_d20',
  check: 'icon_d20',
  crit: 'icon_d20',
  crown: 'icon_crown',
  boss: 'icon_crown',
  relic: 'icon_crown',
  gear: 'icon_gear',
  settings: 'icon_gear',
  rotate_l: 'icon_rotate_l',
  rotate_r: 'icon_rotate_r',
  recenter: 'icon_recenter',
  hourglass: 'icon_hourglass',
  close: 'icon_close',
  potion: 'icon_potion',
  consumable: 'icon_potion',
  link: 'icon_link',
  skull: 'icon_skull',
  hostile: 'icon_skull',
  boot: 'icon_boot',
  move: 'icon_boot',
  chalice: 'icon_chalice',
  sound: 'icon_sound',
  audio: 'icon_sound',
  mute: 'icon_mute',
  sun: 'icon_sun',
  quality: 'icon_sun',
  weather: 'icon_weather',
  time_weather: 'icon_weather',
  book: 'icon_book',
  lore: 'icon_book',
  medal: 'icon_medal',
  feat: 'icon_medal',
  achievement: 'icon_medal',
  coin: 'icon_coin',
  merchant: 'icon_coin',
  gold: 'icon_coin',
  save: 'icon_save',
  chevron_down: 'icon_chevron_down',
  target: 'icon_target'
};

/**
 * Renders an inline crisp 24x24 vector SVG glyph. Never emits Unicode emojis.
 */
export function svgIcon(name = 'icon_crown', size = 22, extraClass = '', context = {}) {
  return renderPolychromeUiIcon(name, Number(size) || 22, {
    ...(context || {}),
    extraClass
  });
}

/**
 * Sanitizes incoming dynamic text to guarantee zero stray emoji characters while keeping CJK/ASCII/punctuation.
 */
function cleanText(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/\p{Extended_Pictographic}|\p{Emoji_Presentation}|[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}]/gu, '')
    .replace(/\s+\u00b7\s+/g, ' | ');
}

/* ============================================================================
 * V12 BANANA3 THICK-IMPASTO OIL SKILL ICONS & PORTRAIT ATLAS RESOLVERS
 * Full-bleed BG3 Action Deck & 100% Zero-Paperdoll Portrait Guarantee
 * ============================================================================ */

const KNOWN_BAKED_PORTRAIT_URLS = new Set(Object.values(BAKED_OIL_PORTRAITS || {}));

const EXACT_OIL_SKILL_ICON_MAP = {
  // Universal & Martial Actions
  basic_melee: 'melee_slash',
  melee_strike: 'melee_slash',
  cleave: 'melee_slash',
  cleave_strike: 'melee_slash',
  menacing_strike: 'flame_cleave',
  precision_attack: 'melee_slash',
  weapon_bond: 'melee_slash',
  blade_flourish: 'twin_daggers',
  reckless_attack: 'flame_cleave',
  frenzied_strike: 'flame_cleave',
  barbarian_rage: 'flame_cleave',
  rage: 'flame_cleave',
  act_action_surge: 'melee_slash',
  action_surge: 'melee_slash',
  act_second_wind: 'spell_healing_lotus',
  second_wind: 'spell_healing_lotus',
  wholeness_of_body: 'spell_healing_lotus',

  // Ranged & Hunter
  basic_ranged: 'ranged_bow',
  ranged_shot: 'ranged_bow',
  pinning_shot: 'ranged_bow',
  colossus_slayer_strike: 'ranged_bow',
  hail_of_thorns: 'spell_entangle',
  ensnaring_strike: 'spell_entangle',
  hunters_mark: 'spell_hunters_mark',

  // Rogue / Dual Daggers / Stealth
  sneak_attack: 'twin_daggers',
  assassinate_ambush: 'twin_daggers',
  gloom_dread_ambusher: 'twin_daggers',
  cloud_of_daggers: 'twin_daggers',
  offhand_attack: 'twin_daggers',
  act_hide: 'stealth_hood',
  hide: 'stealth_hood',
  hide_action: 'stealth_hood',
  cunning_action: 'stealth_hood',
  invisibility: 'stealth_hood',
  duergar_invisibility: 'stealth_hood',
  shadow_step: 'stealth_hood',
  darkness: 'stealth_hood',
  drow_darkness: 'stealth_hood',
  silence: 'stealth_hood',

  // Tactical Mobility, Shove, Shield & Dip
  act_shove: 'gauntlet_shove',
  shove: 'gauntlet_shove',
  shove_maneuver: 'gauntlet_shove',
  flurry_of_blows: 'gauntlet_shove',
  stunning_strike: 'gauntlet_shove',
  owlbear_crushing_flight: 'gauntlet_shove',
  duergar_enlarge: 'gauntlet_shove',
  stones_endurance: 'shield_bash',
  act_disengage: 'shield_bash',
  disengage: 'shield_bash',
  disengage_action: 'shield_bash',
  blade_ward: 'shield_bash',
  act_jump: 'winged_jump',
  jump: 'winged_jump',
  jump_maneuver: 'winged_jump',
  gith_psionic_jump: 'winged_jump',
  feather_fall: 'winged_jump',
  tempestuous_flight: 'winged_jump',
  aasimar_radiant_soul: 'winged_jump',
  act_dash: 'sprint_dash',
  dash: 'sprint_dash',
  dash_action: 'sprint_dash',
  step_of_the_wind: 'sprint_dash',
  haste: 'sprint_dash',
  act_dip: 'alchemist_bomb',
  dip: 'alchemist_bomb',
  dip_weapon: 'alchemist_bomb',

  // Fire & Radiant Evocation
  fire_bolt: 'spell_fireball',
  fireball: 'spell_fireball',
  fireball_bolt: 'spell_fireball',
  sculpt_spells_fireball: 'spell_fireball',
  flaming_sphere: 'spell_fireball',
  produce_flame: 'spell_fireball',
  dragon_breath_fire: 'spell_fireball',
  burning_hands: 'flame_cleave',
  wall_of_fire: 'flame_cleave',
  heat_metal: 'flame_cleave',
  hellish_rebuke: 'flame_cleave',
  zariel_wrathful_smite: 'flame_cleave',
  scorching_ray: 'spell_sacred_flame',
  sacred_flame: 'spell_sacred_flame',
  flame_strike: 'spell_sacred_flame',
  guiding_bolt: 'spell_sacred_flame',
  sunbeam: 'spell_sacred_flame',
  moonbeam: 'spell_sacred_flame',
  radiance_of_the_dawn: 'spell_sacred_flame',
  warding_flare: 'spell_sacred_flame',
  faerie_fire: 'spell_sacred_flame',
  drow_faerie_fire: 'spell_sacred_flame',

  // Paladin & Divine Guardians
  divine_smite: 'divine_smite',
  sacred_weapon: 'divine_smite',
  vow_of_enmity: 'divine_smite',
  spiritual_weapon: 'spell_spirit_guardians',
  spirit_guardians: 'spell_spirit_guardians',
  aura_of_protection_pulse: 'spell_spirit_guardians',
  bless: 'spell_spirit_guardians',
  guidance: 'spell_spirit_guardians',
  thaumaturgy: 'spell_spirit_guardians',
  bardic_inspiration: 'spell_spirit_guardians',

  // Healing & Restoration
  healing_word: 'spell_healing_lotus',
  cure_wounds: 'spell_healing_lotus',
  mass_healing_word: 'spell_healing_lotus',
  lay_on_hands: 'spell_healing_lotus',
  aasimar_healing_hands: 'spell_healing_lotus',
  lesser_restoration: 'spell_healing_lotus',
  aid: 'spell_healing_lotus',
  revivify: 'spell_healing_lotus',
  calm_emotions: 'spell_healing_lotus',
  natural_recovery: 'spell_healing_lotus',

  // Cold / Frost
  ray_of_frost: 'spell_ice_cone',
  cone_of_cold: 'spell_ice_cone',
  ice_storm: 'spell_ice_cone',
  sleet_storm: 'spell_ice_cone',
  armor_of_agathys: 'spell_ice_cone',
  dragon_breath_cold: 'spell_ice_cone',

  // Lightning & Thunder / Shatter / Enchantment
  lightning_bolt: 'spell_lightning',
  lightning_arc: 'spell_lightning',
  chain_lightning: 'spell_lightning',
  call_lightning: 'spell_lightning',
  shocking_grasp: 'spell_lightning',
  witch_bolt: 'spell_lightning',
  dragon_breath_lightning: 'spell_lightning',
  tempest_destructive_wrath: 'spell_lightning',
  thunderwave: 'spell_lightning',
  chromatic_orb: 'spell_magic_missile',
  magic_missile: 'spell_magic_missile',
  metamagic_twinned: 'spell_magic_missile',
  metamagic_quickened: 'spell_magic_missile',
  shatter: 'spell_shatter',
  sleep: 'spell_shatter',
  hypnotic_pattern: 'spell_shatter',
  hold_person: 'spell_shatter',
  command_halt: 'spell_shatter',
  vicious_mockery: 'spell_shatter',
  dissonant_whispers: 'spell_shatter',
  cutting_words: 'spell_shatter',
  slow: 'spell_shatter',

  // Arcane Shield & Abjuration / Teleportation
  shield_reaction: 'spell_arcane_shield',
  shield_spell: 'spell_arcane_shield',
  arcane_ward: 'spell_arcane_shield',
  sanctuary: 'spell_arcane_shield',
  counterspell: 'spell_arcane_shield',
  mirror_image: 'spell_arcane_shield',
  glyph_of_warding: 'sys_rune_stone',
  misty_step: 'spell_misty_step',

  // Eldritch / Warlock / Necromancy
  eldritch_blast: 'spell_eldritch_blast',
  dark_ones_blessing_blast: 'spell_eldritch_blast',
  hunger_of_hadar: 'spell_eldritch_blast',
  arms_of_hadar: 'spell_eldritch_blast',
  hex: 'spell_necromancy',
  bane: 'spell_necromancy',
  chill_touch: 'spell_necromancy',
  inflict_wounds: 'spell_necromancy',
  vampiric_touch: 'spell_necromancy',
  blindness: 'spell_necromancy',
  fear: 'spell_necromancy',
  mortal_reminder_gaze: 'spell_necromancy',

  // Nature / Acid / Grease / Wild Shape
  entangle: 'spell_entangle',
  thorn_whip: 'spell_entangle',
  spike_growth: 'spell_entangle',
  web: 'spell_entangle',
  wild_shape_direwolf: 'spell_hunters_mark',
  wild_shape_owlbear: 'spell_hunters_mark',
  wildheart_bear_roar: 'spell_hunters_mark',
  wild_shape_dismiss: 'spell_healing_lotus',
  grease: 'sys_alchemy_flask',
  poison_spray: 'sys_alchemy_flask',
  acid_splash: 'sys_alchemy_flask',

  // Consumables, Tools, Camp, Fishing, Cooking, Mounts & System Icons
  itm_potion_heal: 'healing_potion',
  potion_heal: 'healing_potion',
  potion_of_healing: 'healing_potion',
  potion_of_greater_healing: 'healing_potion',
  potion_of_speed: 'sys_alchemy_flask',
  elixir_of_hill_giant_strength: 'healing_potion',
  alchemist_fire: 'alchemist_bomb',
  alchemist_fire_flask: 'alchemist_bomb',
  itm_alchemist_fire_flask: 'alchemist_bomb',
  itm_sapper_blast_satchel: 'alchemist_bomb',
  thieves_tools: 'thieves_tools',
  short_rest: 'campfire_rest',
  long_rest: 'sys_camp_tent',
  mount_call: 'mount_griffon_call',
  summon_mount: 'mount_griffon_call'
};


for (const _bp of ALL_44_WEAPON_BLUEPRINTS) {
  if (_bp.weaponArt?.id && _bp.weaponArt?.oilIconKey) {
    EXACT_OIL_SKILL_ICON_MAP[_bp.weaponArt.id.toLowerCase()] = _bp.weaponArt.oilIconKey;
  }
  if (_bp.id && _bp.oilIconKey) {
    EXACT_OIL_SKILL_ICON_MAP[_bp.id.toLowerCase()] = _bp.oilIconKey;
  }
}

function stripEnglishDup(str) {
  const s = cleanText(str);
  if (!s) return '';
  const stripped = s
    .replace(/^([\u4e00-\u9fff《》「」【】·—\-]+)\s+[A-Za-z][A-Za-z0-9\s'&/-]*$/, '$1')
    .trim();
  return stripped || s;
}

function injectV13WeaponSmithyStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  let styleEl = document.getElementById('v13-weapon-smithy-styles');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'v13-weapon-smithy-styles';
    document.head.appendChild(styleEl);
  }
  if (styleEl.dataset.wave3Upgraded === '1') return;
  styleEl.dataset.wave3Upgraded = '1';
  styleEl.textContent = `
    /* =========================================================================
     * 1. Top-Right 5-Entry Navigation Strip & Collapsible Journey Drawer
     * ========================================================================= */
    .bg3-corner-compass {
      position: fixed;
    }
    .codex-sigil-strip.v13-decluttered-strip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 6px;
    }
    .codex-sigil-strip.v13-decluttered-strip .codex-sigil-btn.v13-primary-nav-pill {
      width: auto;
      min-width: 0;
      height: 30px;
      padding: 0 9px;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: #efe0c4;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.03em;
      white-space: nowrap;
      position: relative;
      cursor: pointer;
    }
    .codex-sigil-strip.v13-decluttered-strip .codex-sigil-btn.v13-primary-nav-pill.is-drawer-open {
      background: linear-gradient(180deg, #552513 0%, #31140a 100%);
      border-color: #e4a94d;
      color: #fff5e1;
    }
    .codex-sigil-strip.v13-decluttered-strip .v13-primary-nav-pill .codex-oil-sigil-art {
      width: 20px;
      height: 20px;
      flex: 0 0 20px;
      border-radius: 3px;
      overflow: hidden;
      border: 1px solid rgba(217, 167, 86, 0.55);
    }
    .codex-sigil-strip.v13-decluttered-strip .v13-primary-nav-pill .codex-sigil-hotkey {
      position: static !important;
      padding: 1px 5px;
      font-size: 12px;
      line-height: 1.15;
      color: #ebd09e;
      background: rgba(15, 10, 7, 0.72);
      border: 1px solid rgba(197, 155, 87, 0.35);
      border-radius: 2px;
    }
    .v13-journey-chevron-svg {
      width: 12px;
      height: 12px;
      stroke: currentColor;
      transition: transform 0.16s ease;
    }
    .v13-primary-nav-pill.is-drawer-open .v13-journey-chevron-svg {
      transform: rotate(180deg);
    }
    .v13-journey-drawer {
      position: absolute;
      top: calc(100% + 6px);
      right: 0;
      z-index: 95;
      width: 312px;
      padding: 10px;
      background: linear-gradient(180deg, rgba(25, 18, 13, 0.97) 0%, rgba(15, 11, 8, 0.98) 100%);
      border: 1px solid #b58947;
      border-radius: 6px;
      box-shadow: 0 14px 32px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(251, 211, 141, 0.16);
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 7px;
    }
    .v13-journey-drawer.is-hidden {
      display: none !important;
    }
    .v13-journey-item-btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 7px;
      padding: 7px 9px;
      background: rgba(41, 29, 20, 0.88);
      border: 1px solid rgba(126, 92, 48, 0.52);
      border-radius: 4px;
      color: #ead8b8;
      font-family: inherit;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      text-align: left;
      transition: background 0.14s ease, border-color 0.14s ease;
    }
    .v13-journey-item-btn:hover {
      background: rgba(82, 46, 23, 0.94);
      border-color: #dfa54b;
      color: #fff6e3;
    }
    .v13-journey-item-left {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
    }
    .v13-journey-item-left .codex-oil-sigil-art {
      width: 21px;
      height: 21px;
      flex: 0 0 21px;
      border-radius: 3px;
      overflow: hidden;
      border: 1px solid rgba(217, 167, 86, 0.55);
    }
    .v13-journey-item-left .codex-oil-sigil-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .v13-journey-key {
      font-size: 12px;
      padding: 1px 5px;
      color: #d8be8e;
      background: rgba(13, 9, 6, 0.72);
      border: 1px solid rgba(180, 138, 74, 0.35);
      border-radius: 2px;
      flex-shrink: 0;
    }

    /* =========================================================================
     * 2. Bottom-Right Single-Line Whisper Bar & Adaptive Exploration Bottom HUD
     * ========================================================================= */
    .bg3-combat-ticker {
      position: fixed !important;
      right: calc(18px + var(--safe-right, 0px)) !important;
      bottom: calc(92px + var(--safe-bottom, 0px)) !important;
      left: auto !important;
      transform: none !important;
      box-sizing: border-box !important;
    }
    .bg3-combat-ticker.is-collapsed {
      width: auto !important;
      max-width: 140px !important;
      height: 32px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-end !important;
      overflow: hidden !important;
    }
    .bg3-combat-ticker.is-collapsed .ticker-collapsed-sigil.v13-whisper-bar {
      width: auto !important;
      max-width: 140px !important;
      height: 32px !important;
      padding: 0 10px !important;
      border-radius: 5px !important;
      display: inline-flex !important;
      align-items: center !important;
      gap: 6px !important;
      box-sizing: border-box !important;
      overflow: hidden !important;
      white-space: nowrap !important;
      background: linear-gradient(180deg, rgba(22, 16, 11, 0.9) 0%, rgba(13, 9, 7, 0.94) 100%) !important;
      border: 1px solid rgba(197, 155, 87, 0.45) !important;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.48) !important;
      color: #e6d4b5 !important;
    }
    .bg3-combat-ticker.is-collapsed .v13-whisper-line {
      display: none !important;
    }
    .v13-whisper-kicker {
      font-size: 12px;
      font-weight: 800;
      color: #f3d292;
      white-space: nowrap;
    }
    .v13-whisper-line {
      font-size: 12px;
      color: #cbb898;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 186px;
    }
    .v13-whisper-bar .ticker-sigil-hotkey {
      position: static !important;
      font-size: 12px !important;
      color: #cfb27c !important;
      opacity: 0.92;
    }

    /* Adaptive Exploration Compact Bar vs Full Dual-Row Combat Deck */
    .bg3-action-deck {
      transition: padding 180ms ease, gap 180ms ease, box-shadow 180ms ease;
    }
    .bg3-action-deck.is-explore-compact {
      width: auto !important;
      max-width: calc(100vw - 20px) !important;
      grid-template-columns: auto auto auto !important;
      align-items: center !important;
      gap: 10px !important;
      padding: 6px 12px !important;
      bottom: calc(8px + var(--safe-bottom)) !important;
    }
    .bg3-action-deck.is-explore-compact .filigree-deck,
    .bg3-action-deck.is-explore-compact .filigree-portrait,
    .bg3-action-deck.is-explore-compact .deck-resources-row,
    .bg3-action-deck.is-explore-compact .move-meter-track,
    .bg3-action-deck.is-explore-compact .deck-ac-shield,
    .bg3-action-deck.is-explore-compact .deck-actor-class,
    .bg3-action-deck.is-explore-compact .bg3-slot.is-secondary-row,
    .bg3-action-deck.is-explore-compact .end-turn-medallion {
      display: none !important;
    }
    .bg3-action-deck.is-explore-compact .deck-left-wing {
      flex-direction: row !important;
      align-items: center !important;
      gap: 10px !important;
      padding: 0 10px 0 2px !important;
      border-right: 1px solid rgba(188, 150, 86, 0.3);
    }
    .bg3-action-deck.is-explore-compact .deck-actor-top {
      gap: 9px !important;
    }
    .bg3-action-deck.is-explore-compact .deck-portrait-box {
      width: 44px !important;
      height: 46px !important;
      border-radius: 4px;
    }
    .bg3-action-deck.is-explore-compact .deck-lv-pip {
      font-size: 12px;
      padding: 0 4px;
      bottom: -3px;
    }
    .bg3-action-deck.is-explore-compact .deck-actor-stats {
      min-width: 128px;
      max-width: 152px;
    }
    .bg3-action-deck.is-explore-compact .deck-actor-name-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 6px;
      margin-bottom: 4px;
    }
    .bg3-action-deck.is-explore-compact .deck-actor-name {
      font-size: 13px !important;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .v13-compact-ac-tag {
      display: none;
      font-size: 12px;
      font-weight: 700;
      color: #e4c384;
      white-space: nowrap;
    }
    .bg3-action-deck.is-explore-compact .v13-compact-ac-tag {
      display: inline;
    }
    .bg3-action-deck.is-explore-compact .deck-hp-bar-wrap {
      height: 15px !important;
    }
    .bg3-action-deck.is-explore-compact .deck-hp-text {
      font-size: 12px !important;
      line-height: 15px !important;
    }
    .bg3-action-deck.is-explore-compact .deck-move-and-conc {
      margin: 0 !important;
    }
    .bg3-action-deck.is-explore-compact .deck-center-grid {
      grid-template-columns: repeat(9, 44px) !important;
      grid-template-rows: 44px !important;
      gap: 4px !important;
      padding: 3px 5px !important;
    }
    .bg3-action-deck.is-explore-compact .bg3-slot {
      width: 44px !important;
      height: 44px !important;
    }
    .bg3-action-deck.is-explore-compact .deck-right-wing {
      flex-direction: row !important;
      align-items: center !important;
      gap: 6px !important;
      padding-left: 8px !important;
      border-left: 1px solid rgba(188, 150, 86, 0.3);
    }
    .v13-spellbook-toggle-btn,
    .v13-standby-turn-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      height: 38px;
      padding: 0 10px;
      background: linear-gradient(180deg, rgba(44, 32, 20, 0.94) 0%, rgba(22, 16, 11, 0.96) 100%);
      border: 1px solid rgba(197, 155, 87, 0.58);
      border-radius: 4px;
      color: #f3dfb9;
      font-family: inherit;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.03em;
      white-space: nowrap;
      cursor: pointer;
      transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
    }
    .v13-spellbook-toggle-btn:hover,
    .v13-standby-turn-badge:hover {
      background: linear-gradient(180deg, #5e2915 0%, #33150b 100%);
      border-color: #f0b85d;
      color: #fff8ea;
    }
    .v13-standby-turn-badge {
      background: rgba(24, 20, 16, 0.92);
      border-color: rgba(156, 122, 68, 0.45);
      color: #d6c3a1;
    }
    .bg3-action-deck.is-combat-expanded .v13-standby-turn-badge {
      display: none !important;
    }
    .bg3-action-deck.is-combat-expanded .deck-right-wing {
      gap: 6px;
    }
    .bg3-action-deck.is-combat-expanded .v13-spellbook-toggle-btn {
      height: 26px;
      padding: 0 9px;
      font-size: 12px;
    }
    .bg3-action-deck.is-combat-expanded .v13-spellbook-toggle-btn.is-hidden-in-combat {
      display: none !important;
    }

    /* =========================================================================
     * 3. Macro 3D Micro-Voxel Weapon Smithy Stage (shortSummaryZh + coreBadgesZh)
     * ========================================================================= */
    .v13-inv-subtabs-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 16px;
      padding: 8px 14px;
      background: linear-gradient(180deg, #1d140e 0%, #130d09 100%);
      border: 1px solid #6b4e2b;
      border-radius: 4px;
    }
    .v13-inv-subtabs-group {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .v13-inv-subtab-btn {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 6px 14px;
      background: rgba(39, 27, 18, 0.88);
      color: #d6c3a3;
      border: 1px solid #5c4224;
      border-radius: 3px;
      font-family: inherit;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease;
    }
    .v13-inv-subtab-btn:hover {
      background: rgba(74, 45, 22, 0.92);
      border-color: #c59b57;
      color: #fff3dc;
    }
    .v13-inv-subtab-btn.is-active {
      background: linear-gradient(180deg, #5c2614 0%, #36140b 100%);
      border-color: #e5a94c;
      color: #ffefd2;
    }
    .v13-inv-subtab-btn .codex-oil-sigil-art {
      width: 20px;
      height: 20px;
      display: inline-flex;
      flex-shrink: 0;
      border-radius: 3px;
      overflow: hidden;
      border: 1px solid rgba(217, 167, 86, 0.55);
    }
    .v13-inv-subtab-btn .codex-oil-sigil-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .v13-inv-subpane.is-hidden-pane {
      display: none !important;
    }
    .v13-toolbar-economy-cluster {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 7px;
    }
    .v13-gold-pill {
      padding: 4px 10px;
      background: rgba(45, 30, 16, 0.92);
      border: 1px solid #9a7237;
      border-radius: 3px;
      font-size: 12.5px;
      font-weight: 800;
      color: #fcd34d;
    }
    .v13-mat-chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 8px;
      background: rgba(32, 23, 16, 0.92);
      border: 1px solid #563e22;
      border-radius: 3px;
      color: #ebd9b9;
      font-size: 12px;
    }
    .v13-mat-chip .codex-oil-sigil-art {
      width: 16px;
      height: 16px;
      display: inline-flex;
      border-radius: 2px;
      overflow: hidden;
      border: 1px solid rgba(217, 167, 86, 0.52);
    }
    .v13-mat-chip .codex-oil-sigil-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .v13-workshop-split {
      display: grid;
      grid-template-columns: 188px minmax(0, 1fr);
      gap: 18px;
      align-items: start;
    }
    .v13-family-rail {
      display: flex;
      flex-direction: column;
      gap: 6px;
      max-height: 500px;
      overflow-y: auto;
      padding: 8px;
      background: linear-gradient(180deg, #18110c 0%, #110c08 100%);
      border: 1px solid #634727;
      border-radius: 4px;
    }
    .v13-family-pick-btn {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 7px 9px;
      text-align: left;
      background: rgba(35, 25, 18, 0.88);
      color: #dfcdae;
      border: 1px solid #47331c;
      border-radius: 3px;
      font-family: inherit;
      cursor: pointer;
      transition: all 0.14s ease;
    }
    .v13-family-pick-btn:hover {
      background: rgba(62, 41, 24, 0.94);
      border-color: #b48a4a;
      color: #fff5e0;
    }
    .v13-family-pick-btn.is-selected {
      background: linear-gradient(90deg, #4a1e10 0%, #27130b 100%);
      border-color: #e5a94c;
      color: #fff6e4;
      box-shadow: inset 3px 0 0 #f59e0b;
    }
    .v13-family-oil-thumb {
      width: 28px;
      height: 28px;
      flex: 0 0 28px;
      border: 1px solid #9c763c;
      border-radius: 3px;
      background: #0d0907;
      overflow: hidden;
      display: inline-flex;
    }
    .v13-family-oil-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .v13-family-title {
      flex: 1 1 auto;
      font-size: 13px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .v13-equipped-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #f59e0b;
      box-shadow: 0 0 6px #f59e0b;
      flex-shrink: 0;
    }
    .v13-blueprints-stage {
      display: flex;
      flex-direction: column;
      gap: 16px;
      min-width: 0;
    }
    .v13-arch-mini-grid {
      display: grid;
      grid-template-columns: repeat(var(--v13-build-cols, 4), minmax(0, 1fr));
      gap: 12px;
    }
    .v13-arch-mini-card {
      appearance: none;
      text-align: left;
      font-family: inherit;
      padding: 11px 13px;
      background: rgba(255, 250, 238, 0.62);
      color: #23180e;
      border: 1px solid rgba(154, 121, 72, 0.58);
      border-radius: 4px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 7px;
      transition: border-color 0.14s ease, background 0.14s ease;
    }
    .v13-arch-mini-card:hover {
      background: rgba(255, 251, 242, 0.92);
      border-color: #7c1d1d;
    }
    .v13-arch-mini-card.is-selected {
      background: rgba(255, 249, 235, 0.98);
      border: 1.5px solid #8f1d1d;
      box-shadow: 0 4px 14px rgba(32, 16, 8, 0.14);
    }
    .v13-arch-tag-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .v13-arch-badge {
      display: inline-block;
      padding: 2px 8px;
      font-size: 12px;
      font-weight: 800;
      color: #f8ebd0;
      background: #1d140e;
      border-left: 3px solid var(--bp-accent, #d97706);
      border-radius: 2px;
    }
    .v13-arch-eq-pill {
      font-size: 12px;
      font-weight: 800;
      padding: 1px 7px;
      background: #8f1d1d;
      color: #fde68a;
      border-radius: 2px;
    }
    .v13-arch-weapon-name {
      font-size: 14.5px;
      font-weight: 800;
      color: #1f130a;
      line-height: 1.25;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .v13-arch-bignums {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      padding-top: 6px;
      border-top: 1px solid rgba(138, 105, 58, 0.26);
    }
    .v13-arch-num-cell small {
      display: block;
      font-size: 12px;
      color: #6b5235;
      margin-bottom: 1px;
    }
    .v13-arch-num-cell strong {
      font-size: 15.5px;
      font-weight: 900;
      color: #24150b;
    }
    .v13-arch-num-cell.is-poise strong {
      color: #8f1d1d;
    }

    /* Enlarged Macro 3D Weapon Focus Pedestal (320x210+ HD Centerpiece) */
    .v13-weapon-focus-pedestal {
      display: grid;
      grid-template-columns: minmax(340px, 432px) minmax(0, 1fr);
      gap: 24px;
      padding: 20px 22px;
      background:
        radial-gradient(circle at 24% 50%, rgba(217, 119, 6, 0.13), transparent 56%),
        rgba(255, 249, 236, 0.72);
      border: 1px solid rgba(142, 109, 62, 0.65);
      border-radius: 6px;
      align-items: center;
    }
    .v13-weapon-canvas-box {
      position: relative;
      width: 100%;
      min-width: 320px;
      min-height: 214px;
      height: 256px;
      background:
        radial-gradient(circle at 50% 54%, rgba(198, 108, 28, 0.32) 0%, rgba(22, 15, 10, 0.97) 68%),
        linear-gradient(180deg, #17100b 0%, #0c0906 100%);
      border: 1.5px solid #ad8445;
      border-radius: 6px;
      overflow: hidden;
      box-shadow: inset 0 0 28px rgba(0, 0, 0, 0.82), 0 10px 24px rgba(15, 10, 6, 0.24);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .v13-weapon-voxel-canvas {
      width: 100%;
      height: 100%;
      display: block;
      cursor: grab;
      touch-action: none;
    }
    .v13-weapon-voxel-canvas:active {
      cursor: grabbing;
    }
    .v13-weapon-orbit-hint {
      position: absolute;
      right: 10px;
      bottom: 8px;
      padding: 2px 8px;
      font-size: 12px;
      color: #e4cfa9;
      background: rgba(12, 8, 5, 0.76);
      border: 1px solid rgba(197, 155, 87, 0.36);
      border-radius: 3px;
      pointer-events: none;
    }
    .v13-pedestal-info-col {
      display: flex;
      flex-direction: column;
      gap: 14px;
      min-width: 0;
    }
    .v13-pedestal-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
    }
    .v13-pedestal-title {
      margin: 4px 0 0;
      font-size: 22px;
      font-weight: 900;
      color: #1f1209;
      letter-spacing: 0.04em;
    }
    .v13-core-badges-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .v13-core-badge-tag {
      display: inline-flex;
      align-items: center;
      padding: 3px 10px;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.04em;
      color: #5c1b18;
      background: rgba(143, 29, 29, 0.09);
      border-bottom: 1.5px solid var(--bp-accent, #8f1d1d);
    }
    .v13-short-highlight-line {
      margin: 0;
      font-size: 14px;
      font-weight: 700;
      color: #3a2716;
      line-height: 1.45;
    }
    .v13-open-metrics-strip {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0;
      padding: 10px 0;
      border-top: 1px solid rgba(138, 105, 58, 0.34);
      border-bottom: 1px solid rgba(138, 105, 58, 0.34);
    }
    .v13-open-metric-cell {
      padding: 0 12px;
      border-right: 1px solid rgba(138, 105, 58, 0.26);
    }
    .v13-open-metric-cell:first-child {
      padding-left: 0;
    }
    .v13-open-metric-cell:last-child {
      border-right: none;
      padding-right: 0;
    }
    .v13-open-metric-cell small {
      display: block;
      font-size: 12px;
      color: #6b5235;
      margin-bottom: 2px;
    }
    .v13-open-metric-cell strong {
      font-size: 17px;
      font-weight: 900;
      color: #1f1209;
    }
    .v13-open-metric-cell.is-accent strong {
      color: #8f1d1d;
    }
    .v13-bp-skill-card {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      background: linear-gradient(180deg, #211710 0%, #160f0a 100%);
      color: #efe0c2;
      border: 1px solid #8c6738;
      border-radius: 5px;
    }
    .v13-bp-skill-art {
      width: 44px;
      height: 44px;
      flex: 0 0 44px;
      border: 1px solid #d4a353;
      border-radius: 3px;
      overflow: hidden;
      background: #0b0806;
    }
    .v13-bp-skill-art .bg3-oil-slot-canvas,
    .v13-bp-skill-art .bg3-oil-skill-img {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: cover;
    }
    .v13-bp-skill-info {
      flex: 1 1 auto;
      min-width: 0;
    }
    .v13-bp-skill-title {
      font-size: 13.5px;
      font-weight: 800;
      color: #fbd38d;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .v13-bp-skill-desc {
      font-size: 12px;
      line-height: 1.45;
      color: #d7c3a3;
      margin-top: 2px;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .v13-pedestal-cta-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      padding-top: 6px;
    }
    .v13-bp-mats-needed {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 12px;
    }
    .v13-bp-mat-req {
      padding: 3px 9px;
      background: rgba(32, 23, 15, 0.07);
      border-bottom: 1px solid rgba(112, 82, 44, 0.45);
      font-size: 12px;
      font-weight: 700;
    }
    .v13-bp-mat-req.is-short {
      color: #8f1d1d;
      border-color: rgba(143, 29, 29, 0.65);
    }
    .v13-forge-action-btn {
      padding: 10px 22px !important;
      font-size: 14px !important;
      font-weight: 800 !important;
      letter-spacing: 0.04em;
    }

    /* =========================================================================
     * 4. 3D Micro-Voxel Hero Turntable + Open Hairline Typography (Creator & Codex)
     * ========================================================================= */
    .v13-hero-stage-split {
      display: grid;
      grid-template-columns: 236px minmax(0, 1fr);
      gap: 22px;
      align-items: center;
      padding-bottom: 16px;
      margin-bottom: 16px;
      border-bottom: 1px solid rgba(138, 105, 58, 0.34);
    }
    .v13-hero-turntable-box {
      position: relative;
      width: 100%;
      height: 244px;
      background:
        radial-gradient(circle at 50% 62%, rgba(196, 112, 34, 0.28) 0%, rgba(20, 15, 11, 0.96) 70%),
        linear-gradient(180deg, #16100b 0%, #0b0907 100%);
      border: 1.5px solid #a57d41;
      border-radius: 6px;
      overflow: hidden;
      box-shadow: inset 0 0 24px rgba(0, 0, 0, 0.8), 0 8px 20px rgba(15, 10, 6, 0.22);
    }
    .v13-hero-voxel-canvas {
      width: 100%;
      height: 100%;
      display: block;
      cursor: grab;
      touch-action: none;
    }
    .v13-hero-voxel-canvas:active {
      cursor: grabbing;
    }
    .v13-hero-oil-pin {
      position: absolute;
      top: 8px;
      left: 8px;
      width: 40px;
      height: 44px;
      border: 1px solid #d7b472;
      border-radius: 3px;
      overflow: hidden;
      background: #120d09;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.65);
      pointer-events: none;
    }
    .v13-hero-oil-pin img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .v13-hero-orbit-tag {
      position: absolute;
      right: 8px;
      bottom: 7px;
      padding: 2px 7px;
      font-size: 12px;
      color: #e4cfa9;
      background: rgba(12, 8, 5, 0.74);
      border: 1px solid rgba(197, 155, 87, 0.35);
      border-radius: 3px;
      pointer-events: none;
    }
    .v13-hero-open-dossier {
      display: flex;
      flex-direction: column;
      gap: 13px;
      min-width: 0;
    }
    .v13-lineage-headline {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 13.5px;
      color: #4a3520;
    }
    .v13-lineage-headline strong {
      font-size: 15px;
      color: #781f1c;
    }
    .v13-open-six-stats {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      padding: 10px 0;
      border-top: 1px solid rgba(138, 105, 58, 0.32);
      border-bottom: 1px solid rgba(138, 105, 58, 0.32);
    }
    .v13-open-stat-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 2px 4px;
      border-right: 1px solid rgba(138, 105, 58, 0.24);
    }
    .v13-open-stat-col:last-child {
      border-right: none;
    }
    .v13-open-stat-label {
      font-size: 12px;
      color: #6b5235;
      font-weight: 700;
    }
    .v13-open-stat-num {
      font-size: 21px;
      font-weight: 900;
      color: #1f130a;
      line-height: 1.2;
      margin: 2px 0;
    }
    .v13-open-stat-col.is-boosted .v13-open-stat-num {
      color: #781f1c;
    }
    .v13-open-stat-mod {
      font-size: 12px;
      font-weight: 700;
      color: #5b4630;
    }

    /* Clean Pill-Grid Pickers in Character Creator (Zero Long Paragraphs) */
    .v13-creator-section {
      margin-bottom: 14px;
    }
    .v13-creator-sec-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }
    .v13-creator-sec-title {
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: #5b442a;
    }
    .v13-creator-sec-note {
      font-size: 12.5px;
      color: #781f1c;
      font-weight: 700;
    }
    .v13-clean-pill-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 7px;
    }
    .v13-clean-pick-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 8px 10px;
      background: rgba(255, 251, 242, 0.56);
      border: 1px solid rgba(157, 132, 91, 0.55);
      border-radius: 3px;
      color: #221911;
      font-family: inherit;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      text-align: left;
      transition: background 0.13s ease, border-color 0.13s ease, color 0.13s ease;
    }
    .v13-clean-pick-pill:hover {
      background: rgba(255, 251, 242, 0.94);
      border-color: #8f1d1d;
    }
    .v13-clean-pick-pill.is-selected {
      background: #6d1b1d;
      border-color: #3d1011;
      color: #fff5e4;
    }
    .v13-clean-pick-pill span {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .v13-inline-substrip {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px dashed rgba(138, 105, 58, 0.34);
    }
    .v13-substrip-note {
      font-size: 12.5px;
      color: #533e28;
      margin-left: 4px;
    }

    /* =========================================================================
     * 5. Open Editorial Codex Tabs: Deduction, Quests, Character, Saves (>=12px)
     * ========================================================================= */
    .v13-deduction-open-grid {
      display: grid;
      grid-template-columns: 1.12fr 0.88fr;
      gap: 26px;
      align-items: start;
    }
    .v13-astrolabe-pane {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding-right: 22px;
      border-right: 1px solid rgba(138, 105, 58, 0.32);
    }
    .v13-pane-head-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 10px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(138, 105, 58, 0.34);
    }
    .v13-socket-hairline-list {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
      padding: 10px 0;
      border-top: 1px solid rgba(138, 105, 58, 0.28);
      border-bottom: 1px solid rgba(138, 105, 58, 0.28);
    }
    .v13-socket-slot {
      font-size: 12.5px;
      color: #5b4935;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .v13-socket-slot strong {
      display: block;
      font-size: 13px;
      color: #221911;
      margin-bottom: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .v13-socket-slot.is-filled strong {
      color: #781f1c;
    }
    .v13-revelation-banner {
      padding: 12px 14px;
      background: rgba(120, 31, 28, 0.09);
      border-left: 3px solid #781f1c;
      font-size: 13.5px;
      line-height: 1.55;
      color: #26170d;
    }
    .v13-clue-clean-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .v13-clue-clean-card {
      appearance: none;
      width: 100%;
      text-align: left;
      font-family: inherit;
      padding: 12px 14px;
      background: rgba(255, 251, 242, 0.52);
      border: 1px solid rgba(157, 132, 91, 0.48);
      border-radius: 4px;
      cursor: pointer;
      transition: background 0.14s ease, border-color 0.14s ease;
    }
    .v13-clue-clean-card:hover {
      background: rgba(255, 251, 242, 0.88);
      border-color: #8f1d1d;
    }
    .v13-clue-clean-card.is-linked {
      background: rgba(120, 31, 28, 0.09);
      border-color: #781f1c;
      box-shadow: inset 3px 0 0 #781f1c;
    }
    .v13-clue-summary-clamp {
      margin-top: 5px;
      font-size: 12.5px;
      color: #4f3d2a;
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    /* Quests & 10 Factions Open Hairline Ledger */
    .v13-quests-open-grid {
      display: grid;
      grid-template-columns: 1.06fr 0.94fr;
      gap: 26px;
      align-items: start;
    }
    .v13-quests-left-col {
      display: flex;
      flex-direction: column;
      gap: 18px;
      padding-right: 22px;
      border-right: 1px solid rgba(138, 105, 58, 0.32);
    }
    .v13-quest-clean-item {
      padding: 11px 0;
      border-bottom: 1px solid rgba(138, 105, 58, 0.26);
    }
    .v13-quest-clean-item:last-child {
      border-bottom: none;
    }
    .v13-quest-clean-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 4px;
    }
    .v13-quest-clean-title {
      font-size: 14.5px;
      font-weight: 800;
      color: #1f130a;
    }
    .v13-quest-clean-badge {
      padding: 2px 8px;
      font-size: 12px;
      font-weight: 700;
      color: #781f1c;
      background: rgba(120, 31, 28, 0.09);
      border-radius: 2px;
      white-space: nowrap;
    }
    .v13-quest-clean-item.is-done .v13-quest-clean-badge {
      color: #1f5c34;
      background: rgba(31, 92, 52, 0.11);
    }
    .v13-quest-clean-obj {
      font-size: 13px;
      color: #463422;
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .v13-quest-clean-meta {
      margin-top: 4px;
      font-size: 12px;
      font-weight: 700;
      color: #781f1c;
    }
    .v13-factions-ledger {
      display: flex;
      flex-direction: column;
    }
    .v13-faction-hairline-row {
      padding: 9px 0;
      border-bottom: 1px solid rgba(138, 105, 58, 0.25);
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .v13-faction-hairline-row:last-child {
      border-bottom: none;
    }
    .v13-faction-line-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .v13-faction-title-cell {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13.5px;
      font-weight: 800;
      color: #21150c;
    }
    .v13-faction-score-cell {
      font-size: 12.5px;
      font-weight: 800;
      color: #5b4630;
    }
    .v13-faction-score-cell.is-ally {
      color: #1f5c34;
    }
    .v13-faction-score-cell.is-hostile {
      color: #8f1d1d;
    }
    .v13-faction-bar-and-perk {
      display: grid;
      grid-template-columns: 112px minmax(0, 1fr);
      align-items: center;
      gap: 12px;
    }
    .v13-faction-slim-track {
      position: relative;
      height: 5px;
      background: rgba(61, 46, 24, 0.18);
      border-radius: 2px;
      overflow: hidden;
    }
    .v13-faction-slim-fill {
      height: 100%;
      background: #8e6d3e;
    }
    .v13-faction-slim-fill.is-ally {
      background: #2f7a47;
    }
    .v13-faction-slim-fill.is-hostile {
      background: #9e2126;
    }
    .v13-faction-perk-summary {
      font-size: 12px;
      color: #56422c;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Character Tab: 3D Hero Turntable + Hairline Feats + Open Lore Spread + Clean Medals */
    .v13-char-top-grid {
      display: grid;
      grid-template-columns: 1.08fr 0.92fr;
      gap: 24px;
      align-items: start;
      padding-bottom: 18px;
      margin-bottom: 18px;
      border-bottom: 1px solid rgba(138, 105, 58, 0.34);
    }
    .v13-char-hero-row {
      display: grid;
      grid-template-columns: 204px minmax(0, 1fr);
      gap: 18px;
      align-items: center;
      margin-bottom: 14px;
    }
    .v13-char-hero-row .v13-hero-turntable-box {
      height: 222px;
    }
    .v13-feat-clean-list {
      display: flex;
      flex-direction: column;
    }
    .v13-feat-hairline-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 8px 0;
      border-bottom: 1px solid rgba(138, 105, 58, 0.24);
    }
    .v13-feat-hairline-row:last-child {
      border-bottom: none;
    }
    .v13-feat-main {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .v13-feat-title {
      font-size: 13.5px;
      font-weight: 800;
      color: #21150c;
    }
    .v13-feat-desc {
      font-size: 12px;
      color: #533f2a;
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .v13-ach-clean-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px 18px;
    }
    .v13-ach-clean-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 9px 4px;
      border-bottom: 1px solid rgba(138, 105, 58, 0.24);
    }
    .v13-ach-clean-item.is-locked {
      opacity: 0.62;
    }
    .v13-ach-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 13px;
    }
    .v13-ach-status {
      font-size: 12px;
      font-weight: 700;
      color: #781f1c;
    }
    .v13-ach-clean-item.is-unlocked .v13-ach-status {
      color: #1f5c34;
    }
    .v13-ach-one-line {
      margin-top: 2px;
      font-size: 12px;
      color: #513e29;
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    /* Saves Tab: Open Parchment Chronicle Rows */
    .v13-saves-clean-list {
      display: flex;
      flex-direction: column;
      border-top: 1px solid rgba(138, 105, 58, 0.36);
    }
    .v13-save-hairline-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 14px;
      padding: 15px 6px;
      border-bottom: 1px solid rgba(138, 105, 58, 0.3);
    }
    .v13-save-left {
      display: flex;
      align-items: center;
      gap: 14px;
      min-width: 0;
    }
    .v13-save-slot-name {
      font-size: 15px;
      font-weight: 800;
      color: #1f130a;
    }
    .v13-save-metrics-row {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      margin-top: 3px;
      font-size: 13px;
      color: #4b3824;
    }
    .v13-save-empty-text {
      margin-top: 3px;
      font-size: 12.5px;
      color: #6b563d;
    }

    @media (max-width: 980px) {
      .v13-workshop-split,
      .v13-weapon-focus-pedestal,
      .v13-hero-stage-split,
      .v13-deduction-open-grid,
      .v13-quests-open-grid,
      .v13-char-top-grid,
      .v13-char-hero-row {
        grid-template-columns: 1fr;
      }
      .v13-astrolabe-pane,
      .v13-quests-left-col {
        padding-right: 0;
        border-right: none;
      }
      .v13-arch-mini-grid,
      .v13-clean-pill-grid,
      .v13-ach-clean-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .v13-open-six-stats {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        row-gap: 8px;
      }
      .v13-family-rail {
        flex-direction: row;
        overflow-x: auto;
        max-height: none;
      }
      .v13-family-pick-btn {
        min-width: 144px;
      }
    }
  `;
}

function injectV14SettingsAndGuildHallStyles() {
  if (typeof document === 'undefined') return;
  let styleEl = document.getElementById('v14-dh-settings-and-guild-hall-styles');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'v14-dh-settings-and-guild-hall-styles';
    document.head.appendChild(styleEl);
  }
  if (styleEl.dataset.wave5Ready === '1') return;
  styleEl.dataset.wave5Ready = '1';
  styleEl.textContent = `
    /* Top-Right Quick Graphics & View Distance Trigger beside Compass / Minimap */
    .v14-quick-settings-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 24px;
      padding: 0 8px;
      background: linear-gradient(180deg, #271b12 0%, #17100a 100%);
      border: 1px solid rgba(201, 157, 86, 0.58);
      border-radius: 4px;
      color: #efe0c4;
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.02em;
      white-space: nowrap;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.52);
      transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }
    .v14-quick-settings-chip:hover,
    .v14-quick-settings-chip.is-active {
      background: linear-gradient(180deg, #562614 0%, #32150a 100%);
      border-color: #e6ac50;
      color: #fff6e4;
    }

    /* Deep Walnut & Fine Brass Hairline Distant Horizons + Lighting Settings Drawer */
    .bg3-settings-popover.v14-walnut-settings-drawer {
      width: min(428px, calc(100vw - 28px));
      max-height: calc(100vh - 122px);
      overflow-y: auto;
      padding: 14px 16px;
      background: linear-gradient(180deg, #1c130d 0%, #110c08 100%);
      border: 1px solid rgba(201, 157, 86, 0.62);
      border-radius: 6px;
      box-shadow:
        inset 0 0 0 2px #0b0805,
        inset 0 0 0 3px rgba(173, 132, 68, 0.26),
        0 20px 46px rgba(0, 0, 0, 0.88);
    }
    .v14-walnut-settings-drawer .settings-popover-header {
      padding-bottom: 10px;
      margin-bottom: 10px;
      border-bottom: 1px solid rgba(186, 143, 76, 0.34);
    }
    .v14-walnut-settings-drawer .settings-header-title {
      color: #f3dfb9;
      font-weight: 800;
      letter-spacing: 0.04em;
    }
    .v14-settings-sections {
      display: flex;
      flex-direction: column;
      gap: 11px;
    }
    .v14-settings-sec {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding-bottom: 11px;
      border-bottom: 1px solid rgba(186, 143, 76, 0.22);
    }
    .v14-settings-sec:last-child {
      padding-bottom: 0;
      border-bottom: none;
    }
    .v14-sec-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .v14-sec-title {
      font-size: 12.5px;
      font-weight: 800;
      color: #ebd19e;
      letter-spacing: 0.03em;
    }
    .v14-sec-readout {
      font-size: 12px;
      font-weight: 700;
      color: #f6e4be;
      padding: 1px 7px;
      background: rgba(12, 8, 5, 0.72);
      border: 1px solid rgba(186, 143, 76, 0.34);
      border-radius: 3px;
    }
    .v14-pill-grid-2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px;
    }
    .v14-pill-grid-3 {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 6px;
    }
    .v14-pill-grid-4 {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 5px;
    }
    .v14-capsule-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      min-height: 30px;
      padding: 5px 8px;
      background: rgba(39, 27, 18, 0.86);
      border: 1px solid rgba(138, 102, 54, 0.52);
      border-radius: 4px;
      color: #e4d2b4;
      font-family: inherit;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      text-align: center;
      white-space: nowrap;
      transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
    }
    .v14-capsule-btn:hover {
      background: rgba(68, 41, 22, 0.92);
      border-color: #d79e47;
      color: #fff4df;
    }
    .v14-capsule-btn.is-active {
      background: linear-gradient(180deg, #652715 0%, #3d160b 100%);
      border-color: #eab357;
      color: #fff7e6;
      box-shadow: inset 0 1px 0 rgba(255, 226, 168, 0.24);
    }
    .v14-capsule-btn.is-crimson {
      border-color: rgba(176, 65, 58, 0.62);
      color: #f3c6bf;
    }
    .v14-capsule-btn.is-crimson:hover {
      background: linear-gradient(180deg, #6e1d1b 0%, #42100f 100%);
      border-color: #eb7a70;
      color: #fff2ef;
    }
    .v14-slider-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .v14-slider-label {
      font-size: 12px;
      color: #d6c19e;
      font-weight: 700;
      white-space: nowrap;
    }
    .v14-brass-slider {
      flex: 1;
      height: 5px;
      accent-color: #daa044;
      cursor: pointer;
    }
    .v14-check-toggle {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 12px;
      font-weight: 700;
      color: #e7d5b6;
      cursor: pointer;
      user-select: none;
    }
    .v14-check-toggle input[type="checkbox"] {
      width: 14px;
      height: 14px;
      margin: 0;
      accent-color: #daa044;
      cursor: pointer;
    }
    .v14-dh-status-plaque {
      padding: 6px 10px;
      background: rgba(11, 8, 5, 0.84);
      border: 1px solid rgba(197, 155, 87, 0.38);
      border-radius: 4px;
      color: #eccd90;
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.02em;
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Guild Modal Header Architectural View CTA + Floating 3D Guild Hall Inspection Bar */
    .v14-guild-inspect-btn {
      display: inline-flex !important;
      align-items: center;
      gap: 6px;
      background: linear-gradient(180deg, #4b3119 0%, #2a1a0c 100%) !important;
      border: 1px solid #dfa64c !important;
      color: #fff3d9 !important;
      font-weight: 800 !important;
    }
    .v14-guild-inspect-btn:hover {
      background: linear-gradient(180deg, #683b1a 0%, #3d210d 100%) !important;
      border-color: #f6c976 !important;
    }
    #crpg-ui-layer.mode-title .v14-guild-hall-inspect-bar,
    #crpg-ui-layer.mode-dialogue .v14-guild-hall-inspect-bar {
      display: none !important;
    }
    .v14-guild-hall-inspect-bar {
      position: fixed;
      top: calc(54px + var(--safe-top, 0px));
      left: 50%;
      transform: translateX(-50%);
      z-index: 64;
      display: inline-flex;
      align-items: center;
      flex-wrap: wrap;
      justify-content: center;
      gap: 8px;
      max-width: calc(100vw - 360px);
      padding: 7px 12px;
      background: linear-gradient(180deg, rgba(27, 19, 13, 0.96) 0%, rgba(16, 11, 7, 0.98) 100%);
      border: 1px solid rgba(209, 164, 90, 0.68);
      border-radius: 6px;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.76), inset 0 1px 0 rgba(252, 219, 157, 0.18);
      pointer-events: auto;
    }
    .v14-guild-hall-inspect-bar.is-hidden {
      display: none !important;
    }
    .v14-guild-bar-title {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: #f5e2bc;
      font-size: 12.5px;
      font-weight: 800;
      padding-right: 6px;
      border-right: 1px solid rgba(186, 143, 76, 0.34);
      white-space: nowrap;
    }
    .v14-guild-cam-pills {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .v14-guild-bar-cta {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 28px;
      padding: 0 10px;
      background: linear-gradient(180deg, #682615 0%, #3e150b 100%);
      border: 1px solid #eab357;
      border-radius: 4px;
      color: #fff6e4;
      font-family: inherit;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      white-space: nowrap;
    }
    .v14-guild-bar-cta:hover {
      background: linear-gradient(180deg, #82301a 0%, #501b0e 100%);
      border-color: #ffd382;
    }
    @media (max-width: 1120px) {
      .v14-guild-hall-inspect-bar {
        top: auto;
        bottom: calc(88px + var(--safe-bottom, 0px));
        max-width: calc(100vw - 24px);
      }
    }
  `;
}

function injectV15TransportHostileAndContextStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  let styleEl = document.getElementById('v15-transport-hostile-context-styles');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'v15-transport-hostile-context-styles';
    document.head.appendChild(styleEl);
  }
  if (styleEl.dataset.w720aReady === '1') return;
  styleEl.dataset.w720aReady = '1';
  styleEl.textContent = `
    /* 1. Lightweight Transport Mounts & Gray-Eared Pack Donkey Micro-Section inside Journey Drawer */
    .v15-journey-transport-box {
      grid-column: 1 / -1;
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 8px;
      margin-bottom: 2px;
      background: linear-gradient(180deg, #1b130d 0%, #110c08 100%);
      border: 1px solid rgba(196, 152, 82, 0.48);
      border-radius: 4px;
    }
    .v15-jt-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 11.5px;
      font-weight: 800;
      color: #ebd09e;
      letter-spacing: 0.03em;
    }
    .v15-jt-stable-link {
      padding: 1px 6px;
      background: #281c13;
      border: 1px solid rgba(186, 143, 76, 0.42);
      border-radius: 3px;
      color: #dfc596;
      font-family: inherit;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }
    .v15-jt-stable-link:hover {
      background: #4d2414;
      border-color: #eab357;
      color: #fff6e4;
    }
    .v15-jt-mounts-row {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 5px;
    }
    .v15-mount-pill-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      min-height: 28px;
      padding: 3px 6px;
      background: #261b12;
      border: 1px solid rgba(142, 105, 55, 0.54);
      border-radius: 3px;
      color: #e7d5b7;
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 700;
      white-space: nowrap;
      cursor: pointer;
      transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
    }
    .v15-mount-pill-btn:hover {
      background: #482816;
      border-color: #dfa64c;
      color: #fff5e1;
    }
    .v15-mount-pill-btn.is-active {
      background: linear-gradient(180deg, #652715 0%, #3b150a 100%);
      border-color: #f0b85b;
      color: #fff8ea;
      box-shadow: inset 0 1px 0 rgba(255, 228, 173, 0.25);
    }
    .v15-donkey-row {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .v15-donkey-toggle-btn {
      flex: 1 1 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      min-height: 29px;
      padding: 4px 8px;
      background: #231a13;
      border: 1px solid rgba(148, 114, 64, 0.52);
      border-radius: 3px;
      color: #e6d5b8;
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
    }
    .v15-donkey-toggle-btn:hover {
      background: #3d2818;
      border-color: #deb062;
      color: #fff6e6;
    }
    .v15-donkey-toggle-btn.is-active {
      background: linear-gradient(180deg, #28422b 0%, #172819 100%);
      border-color: #7bc47f;
      color: #effce9;
    }
    .v15-donkey-perk-note {
      font-size: 11px;
      font-weight: 700;
      color: #d6ba87;
      white-space: nowrap;
    }
    .v15-donkey-toggle-btn.is-active .v15-donkey-perk-note {
      color: #b7f0b8;
    }
    .v15-hire-mini-btn {
      flex: 0 0 auto;
      min-height: 29px;
      padding: 0 8px;
      background: #2f2013;
      border: 1px solid rgba(197, 155, 87, 0.52);
      border-radius: 3px;
      color: #f3d497;
      font-family: inherit;
      font-size: 11px;
      font-weight: 800;
      white-space: nowrap;
      cursor: pointer;
    }
    .v15-hire-mini-btn:hover {
      background: #572b15;
      border-color: #f2bc63;
      color: #fff7e6;
    }

    /* Compact Folding Transport Quick Trigger & Upward Micro-Strip on Explore Action Deck */
    .v15-deck-transport-anchor {
      position: relative;
      display: inline-flex;
      align-items: center;
    }
    .bg3-action-deck.is-combat-expanded .v15-deck-transport-anchor.is-combat-hide {
      display: none !important;
    }
    .v15-deck-transport-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      height: 38px;
      padding: 0 9px;
      background: linear-gradient(180deg, #2c2015 0%, #17110b 100%);
      border: 1px solid rgba(197, 155, 87, 0.56);
      border-radius: 4px;
      color: #f2deb8;
      font-family: inherit;
      font-size: 12px;
      font-weight: 700;
      white-space: nowrap;
      cursor: pointer;
      transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
    }
    .bg3-action-deck.is-combat-expanded .v15-deck-transport-btn {
      height: 26px;
      padding: 0 8px;
    }
    .v15-deck-transport-btn:hover,
    .v15-deck-transport-btn.is-active {
      background: linear-gradient(180deg, #5c2715 0%, #33140a 100%);
      border-color: #f0b85d;
      color: #fff8ea;
    }
    .v15-deck-transport-btn .v15-donkey-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #7bc47f;
      display: inline-block;
    }
    .v15-deck-transport-popover {
      position: absolute;
      bottom: calc(100% + 8px);
      right: 0;
      z-index: 96;
      width: 320px;
      padding: 9px;
      background: linear-gradient(180deg, #1a130d 0%, #0f0b08 100%);
      border: 1px solid #be914c;
      border-radius: 5px;
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.82), inset 0 1px 0 rgba(252, 217, 151, 0.16);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .v15-deck-transport-popover.is-hidden {
      display: none !important;
    }

    /* Minimalist Single-Line 4-Tier Road & Transport Benefit Status Micro-Tag */
    .v15-road-transit-microtag {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 24px;
      padding: 0 9px;
      background: linear-gradient(180deg, #1b1510 0%, #100c09 100%);
      border: 1px solid rgba(196, 154, 84, 0.56);
      border-radius: 4px;
      color: #f2dfb9;
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.02em;
      white-space: nowrap;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.55);
    }
    .v15-road-transit-microtag.is-hidden {
      display: none !important;
    }

    /* 2. Cold-Iron & Dark-Gold Gothic Hostile Dark Territory Warning Plaque (Zero Blur, Upper-Sky Non-Obstructing, Auto 3.2s Fade) */
    #crpg-ui-layer.mode-title .v15-hostile-gothic-banner {
      display: none !important;
    }
    .v15-hostile-gothic-banner {
      position: fixed;
      top: calc(50px + var(--safe-top, 0px));
      left: 50%;
      transform: translate3d(-50%, 0, 0);
      z-index: 68;
      pointer-events: none;
      min-width: 304px;
      max-width: min(540px, calc(100vw - 32px));
      padding: 8px 22px 9px;
      background: linear-gradient(180deg, #13161b 0%, #0a0c10 58%, #120f0d 100%);
      border: 1px solid #5b687a;
      border-top: 2px solid var(--hostile-accent, #cf3c20);
      border-bottom: 1px solid #9d7a3e;
      border-radius: 3px;
      box-shadow:
        inset 0 0 0 1px rgba(196, 154, 82, 0.46),
        0 10px 26px rgba(0, 0, 0, 0.84);
      text-align: center;
      opacity: 1;
      transition: opacity 380ms ease, transform 380ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .v15-quick-tour-drawer-box {
      padding: 7px 8px;
      margin-bottom: 4px;
      background: linear-gradient(180deg, #17120d 0%, #100c09 100%);
      border: 1px solid rgba(186, 145, 78, 0.38);
      border-radius: 4px;
    }
    .v15-quick-tour-head {
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.06em;
      color: #d9b87c;
      margin-bottom: 5px;
    }
    .v15-quick-tour-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .v15-quick-tour-chip {
      height: 22px;
      padding: 0 7px;
      background: #1d1610;
      border: 1px solid rgba(186, 145, 78, 0.45);
      border-radius: 3px;
      color: #efe0c2;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.14s ease, border-color 0.14s ease;
    }
    .v15-quick-tour-chip:hover {
      background: #3d2213;
      border-color: #eab364;
      color: #fff9ec;
    }
    .v15-hostile-gothic-banner.is-fading-out {
      opacity: 0;
      transform: translate3d(-50%, -8px, 0);
    }
    .v15-hostile-gothic-banner.is-hidden {
      display: none !important;
    }
    .v15-hostile-banner-head {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: #f3e3c3;
      font-size: 15px;
      font-weight: 900;
      letter-spacing: 0.08em;
      text-shadow: 0 2px 6px rgba(0, 0, 0, 0.92);
    }
    .v15-hostile-lance-svg {
      width: 22px;
      height: 10px;
      flex-shrink: 0;
      stroke: #b98f4d;
      fill: var(--hostile-accent, #cf3c20);
    }
    .v15-hostile-banner-sub {
      margin-top: 3px;
      font-size: 11.5px;
      font-weight: 700;
      color: #aeb8c4;
      letter-spacing: 0.04em;
    }

    /* 2B. Warm Antique-Bronze & Aged-Parchment Neutral Enclave Entry Plaque (Non-Overlapping with Hostile Banner) */
    #crpg-ui-layer.mode-title .v16-neutral-enclave-banner {
      display: none !important;
    }
    .v16-neutral-enclave-banner {
      position: fixed;
      top: calc(56px + var(--safe-top, 0px));
      left: 50%;
      transform: translate3d(-50%, 0, 0);
      z-index: 67;
      pointer-events: none;
      min-width: 316px;
      max-width: min(560px, calc(100vw - 32px));
      padding: 8px 22px 10px;
      background:
        radial-gradient(ellipse at 50% 0%, rgba(226, 191, 126, 0.18) 0%, transparent 66%),
        linear-gradient(180deg, #2b2116 0%, #1f170f 56%, #16100a 100%);
      border: 1px solid #b68e50;
      border-top: 2px solid var(--neutral-enclave-accent, #c29352);
      border-bottom: 1.5px solid #8a6938;
      border-radius: 4px;
      box-shadow:
        inset 0 0 0 1px rgba(242, 216, 165, 0.28),
        0 10px 24px rgba(0, 0, 0, 0.78);
      text-align: center;
      opacity: 1;
      transition: opacity 360ms ease, transform 360ms cubic-bezier(0.22, 1, 0.36, 1), top 220ms ease;
    }
    .v16-neutral-enclave-banner.is-below-hostile {
      top: calc(116px + var(--safe-top, 0px));
    }
    .v16-neutral-enclave-banner.is-fading-out {
      opacity: 0;
      transform: translate3d(-50%, -8px, 0);
    }
    .v16-neutral-enclave-banner.is-hidden {
      display: none !important;
    }
    .v16-neutral-pact-kicker {
      display: inline-block;
      padding: 1px 9px;
      margin-bottom: 3px;
      background: rgba(182, 142, 80, 0.18);
      border: 1px solid rgba(208, 168, 102, 0.48);
      border-radius: 999px;
      color: #e8cfa0;
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.08em;
    }
    .v16-neutral-banner-head {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: #fbf0d9;
      font-size: 15px;
      font-weight: 900;
      letter-spacing: 0.07em;
      text-shadow: 0 2px 5px rgba(0, 0, 0, 0.85);
    }
    .v16-neutral-olive-svg {
      width: 22px;
      height: 11px;
      flex-shrink: 0;
      stroke: #d7b16d;
      fill: var(--neutral-enclave-accent, #c29352);
    }
    .v16-neutral-banner-sub {
      margin-top: 3px;
      font-size: 11.5px;
      font-weight: 700;
      color: #dcc7a1;
      letter-spacing: 0.03em;
    }
    .v16-pack-duo-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 5px;
    }
    .v16-pack-duo-grid .v15-donkey-toggle-btn {
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
      gap: 2px;
      padding: 5px 7px;
    }

    /* 3. Wild Creature Taming & Roadside Convoy Hailing Context Interaction Chips */
    #crpg-ui-layer.mode-title .v15-proximity-context-bar,
    #crpg-ui-layer.mode-dialogue .v15-proximity-context-bar {
      display: none !important;
    }
    .v15-proximity-context-bar {
      position: fixed;
      left: 50%;
      bottom: calc(104px + var(--safe-bottom, 0px));
      transform: translateX(-50%);
      z-index: 63;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-wrap: nowrap;
      gap: 8px;
      pointer-events: auto;
    }
    .v19-place-requirement-toast {
      position: fixed;
      left: 50%;
      bottom: calc(104px + var(--safe-bottom, 0px));
      transform: translateX(-50%);
      z-index: 66;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 34px;
      padding: 0 14px;
      background: linear-gradient(180deg, #2b1811 0%, #170d09 100%);
      border: 1.5px solid #d79c4c;
      border-radius: 999px;
      color: #fde8c4;
      font-size: 12.5px;
      font-weight: 800;
      letter-spacing: 0.03em;
      white-space: nowrap;
      box-shadow: 0 8px 22px rgba(0, 0, 0, 0.82), inset 0 1px 0 rgba(255, 233, 184, 0.24);
      pointer-events: none;
    }
    .v19-place-requirement-toast.is-hidden {
      display: none !important;
    }
    .v15-proximity-context-bar.is-hidden {
      display: none !important;
    }
    .v15-context-chip {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      height: 32px;
      padding: 0 12px;
      background: linear-gradient(180deg, #241911 0%, #140e09 100%);
      border: 1px solid #c99a4e;
      border-radius: 4px;
      color: #f7e6c4;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 800;
      letter-spacing: 0.03em;
      white-space: nowrap;
      cursor: pointer;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.76), inset 0 1px 0 rgba(255, 228, 170, 0.2);
      transition: background 0.14s ease, border-color 0.14s ease, transform 0.12s ease;
    }
    .v15-context-chip:hover {
      background: linear-gradient(180deg, #5a2714 0%, #34150a 100%);
      border-color: #f5c36c;
      color: #fff9ec;
      transform: translateY(-1px);
    }
    .v15-context-chip-action {
      color: #fbd38d;
    }
    .v15-context-chip-sep {
      color: rgba(201, 154, 78, 0.55);
    }
    .v15-context-chip-target {
      color: #e8d7b9;
      font-weight: 700;
    }
    .v15-context-chip-key {
      padding: 1px 5px;
      background: #0e0a07;
      border: 1px solid rgba(201, 154, 78, 0.45);
      border-radius: 2px;
      color: #ebd09e;
      font-size: 11px;
    }
  `;
}

export const TACTICAL_SURFACE_CHAIN_CATALOG = Object.freeze({
  grease_fire_blast: Object.freeze({
    id: 'grease_fire_blast',
    surfaceLabelZh: '火油地表',
    triggerLabelZh: '火焰引燃',
    badgeZh: '火油引燃连锁 (+2d6 爆燃)',
    tone: 'crimson',
    icon: 'icon_fireball'
  }),
  water_lightning_shock: Object.freeze({
    id: 'water_lightning_shock',
    surfaceLabelZh: '潮湿积水',
    triggerLabelZh: '雷电传导',
    badgeZh: '水电感电连锁 (+25% 雷伤)',
    tone: 'sapphire',
    icon: 'icon_lightning'
  }),
  water_frost_freeze: Object.freeze({
    id: 'water_frost_freeze',
    surfaceLabelZh: '潮湿积水',
    triggerLabelZh: '寒霜凝结',
    badgeZh: '冰水冻结连锁 (失衡倒地)',
    tone: 'sapphire',
    icon: 'icon_frost'
  }),
  miasma_fire_detonation: Object.freeze({
    id: 'miasma_fire_detonation',
    surfaceLabelZh: '沼泽毒瘴',
    triggerLabelZh: '烈焰爆燃',
    badgeZh: '毒雾爆燃连锁 (范围清场)',
    tone: 'gold',
    icon: 'icon_fireball'
  }),
  ice_fire_melt_steam: Object.freeze({
    id: 'ice_fire_melt_steam',
    surfaceLabelZh: '坚冰霜面',
    triggerLabelZh: '灼焰融雾',
    badgeZh: '融冰蒸汽遮蔽 (远程劣势)',
    tone: 'brass',
    icon: 'icon_camp'
  }),
  neutral_ground_ready: Object.freeze({
    id: 'neutral_ground_ready',
    surfaceLabelZh: '稳固干地',
    triggerLabelZh: '元素待发',
    badgeZh: '干地稳固 (可铺火油/冰水连锁)',
    tone: 'brass',
    icon: 'icon_shield'
  })
});

export function resolveTacticalSurfaceChainReaction(input = {}) {
  const surf = String(
    input?.surfaceType || input?.surface || input?.terrainSurface || input?.weatherId || ''
  )
    .trim()
    .toLowerCase();
  const elem = String(
    input?.elementType || input?.damageType || input?.abilityId || input?.armedAbilityId || ''
  )
    .trim()
    .toLowerCase();

  if (input?.chainId && TACTICAL_SURFACE_CHAIN_CATALOG[input.chainId]) {
    return TACTICAL_SURFACE_CHAIN_CATALOG[input.chainId];
  }
  if (
    surf.includes('grease') ||
    surf.includes('oil') ||
    surf.includes('tar') ||
    surf.includes('火油') ||
    surf.includes('油腻') ||
    elem.includes('grease') ||
    elem.includes('alchemist')
  ) {
    return TACTICAL_SURFACE_CHAIN_CATALOG.grease_fire_blast;
  }
  if (
    surf.includes('poison') ||
    surf.includes('miasma') ||
    surf.includes('spore') ||
    surf.includes('毒') ||
    surf.includes('瘴')
  ) {
    return TACTICAL_SURFACE_CHAIN_CATALOG.miasma_fire_detonation;
  }
  const isWet =
    surf.includes('water') ||
    surf.includes('wet') ||
    surf.includes('rain') ||
    surf.includes('storm') ||
    surf.includes(' puddle') ||
    surf.includes('雨') ||
    surf.includes('水') ||
    surf.includes('潮');
  if (isWet && (elem.includes('frost') || elem.includes('cold') || elem.includes('ice') || elem.includes('冰') || elem.includes('霜'))) {
    return TACTICAL_SURFACE_CHAIN_CATALOG.water_frost_freeze;
  }
  if (isWet || elem.includes('lightning') || elem.includes('thunder') || elem.includes('雷') || elem.includes('电')) {
    return TACTICAL_SURFACE_CHAIN_CATALOG.water_lightning_shock;
  }
  if (
    (surf.includes('ice') || surf.includes('snow') || surf.includes('frost') || surf.includes('冰') || surf.includes('雪')) &&
    (elem.includes('fire') || elem.includes('flame') || elem.includes('火') || elem.includes('焰'))
  ) {
    return TACTICAL_SURFACE_CHAIN_CATALOG.ice_fire_melt_steam;
  }
  if (surf.includes('ice') || surf.includes('frost') || surf.includes('blizzard') || surf.includes('冰') || surf.includes('暴雪')) {
    return TACTICAL_SURFACE_CHAIN_CATALOG.water_frost_freeze;
  }
  return TACTICAL_SURFACE_CHAIN_CATALOG.neutral_ground_ready;
}

export function resolveRegionalEcologyAndWeatherBriefing(context = {}) {
  const regionName = cleanText(
    context.regionNameZh || context.regionLabel || context.settlementNameZh || '碎石水车峡谷'
  );
  const hour = Number.isFinite(Number(context.hourOfDay)) ? Number(context.hourOfDay) : 11;
  const phaseRaw = String(context.dayPhase || context.timeOfDay || '').toLowerCase();
  const isNight =
    phaseRaw.includes('night') ||
    phaseRaw.includes('夜') ||
    hour >= 20 ||
    hour < 5;
  const isDuskOrDawn =
    !isNight &&
    (phaseRaw.includes('dawn') ||
      phaseRaw.includes('dusk') ||
      phaseRaw.includes('晨') ||
      phaseRaw.includes('昏') ||
      (hour >= 5 && hour < 7) ||
      (hour >= 17.5 && hour < 20));

  const timePhaseZh = isNight ? '星夜戌亥' : isDuskOrDawn ? '晨昏交替' : '白昼阳时';

  const weatherRaw = String(
    context.weatherNameZh || context.weatherId || context.weather || '晴朗微风'
  ).toLowerCase();

  let weatherNameZh = cleanText(context.weatherNameZh || '晴朗微风');
  let weatherBuffZh = '视野清朗，官道行军移速 +10%';
  if (weatherRaw.includes('storm') || weatherRaw.includes('thunder') || weatherRaw.includes('雷')) {
    weatherNameZh = '雷暴骤雨';
    weatherBuffZh = '水电感电伤害 +25%，火焰检定 -1';
  } else if (weatherRaw.includes('rain') || weatherRaw.includes('雨')) {
    weatherNameZh = '绵密秋雨';
    weatherBuffZh = '地表潮湿导电，潜行脚步声降低 +2';
  } else if (weatherRaw.includes('blizzard') || weatherRaw.includes('snow') || weatherRaw.includes('雪')) {
    weatherNameZh = '凛冬风雪';
    weatherBuffZh = '寒霜凝结加速，双峰驼与牦牛免除雪阻';
  } else if (weatherRaw.includes('fog') || weatherRaw.includes('mist') || weatherRaw.includes('雾')) {
    weatherNameZh = '河谷浓雾';
    weatherBuffZh = '远距射击距离受限，暗影隐蔽检定 +2';
  } else if (weatherRaw.includes('ash') || weatherRaw.includes('cinder') || weatherRaw.includes('灰') || weatherRaw.includes('烬')) {
    weatherNameZh = '熔岩落灰';
    weatherBuffZh = '火系法术威能 +15%，体质豁免需谨慎';
  }

  let ecologyLineZh = isNight
    ? '城镇卫戍执炬夜巡，林间夜枭与萤火活跃'
    : isDuskOrDawn
      ? '商帮驼马收栈卸货，工坊炉火渐敛换班'
      : '青石街市百工开炉，官道车马行商络绎';

  const hay = `${regionName} ${context.neutralFactionId || ''} ${context.hostileFactionId || ''}`.toLowerCase();
  if (hay.includes('敕勒') || hay.includes('游牧') || hay.includes('steppe') || hay.includes('nomad')) {
    ecologyLineZh = isNight
      ? '毡帐篝火马头琴低回，双峰驼群卧营守夜'
      : '草原牧马放歌互市，铜铃驼队横越古道';
  } else if (hay.includes('德鲁伊') || hay.includes('古橡') || hay.includes('翡翠') || hay.includes('druid')) {
    ecologyLineZh = isNight
      ? '古树萤灯灵泉微明，月影牡鹿林间静栖'
      : '活木拱廊百鸟和鸣，草药师采撷晨露灵叶';
  } else if (hay.includes('隐修') || hay.includes('星穹') || hay.includes('云顶') || hay.includes('astral')) {
    ecologyLineZh = isNight
      ? '浑天仪校准星轨，悬崖铜磬与山风共鸣'
      : '苦修士晨钟静课，云海石阶清净无争';
  } else if (hay.includes('海港') || hay.includes('白鸥') || hay.includes('灰港') || hay.includes('harbor')) {
    ecologyLineZh = isNight
      ? '引航灯塔穿透海雾，泊船缆索随潮轻响'
      : '深水码头帆樯林立，海鸥盘旋鱼市喧腾';
  } else if (hay.includes('铜砧') || hay.includes('铁脉') || hay.includes('矮人') || hay.includes('copperanvil')) {
    ecologyLineZh = '地脉熔炉风箱昼夜鼓荡，重锤锻钢回响山腹';
  } else if (hay.includes('暗域') || hay.includes('教团') || hay.includes('兽人') || hay.includes('亡灵') || hay.includes('巨魔') || hay.includes('海盗') || context.hostileFactionId) {
    ecologyLineZh = '敌境烽烟压抑森严，混编战团沿要道巡弋戒备';
  }

  return {
    regionNameZh: regionName,
    timePhaseZh,
    weatherNameZh,
    ecologyLineZh: cleanText(context.ecologyLineZh || ecologyLineZh),
    weatherBuffZh: cleanText(context.weatherBuffZh || weatherBuffZh)
  };
}

const V18_SHICHEN_NAMES = [
  '子时', '丑时', '寅时', '卯时', '辰时', '巳时',
  '午时', '未时', '申时', '酉时', '戌时', '亥时'
];

export const V18_TWELVE_WEATHER_CATALOG = [
  {
    id: 'spring_sakura',
    nameZh: '春樱漫舞',
    wetnessPct: 24,
    snowCm: 0,
    manaDensity: 1.18,
    surfaceLabelZh: '落樱微润',
    surfaceMicroZh: '湿度24% | 魔素1.18x',
    tacticalEffectZh: '全队士气豁免 +1，自然与治愈法术效能 +10%',
    nextChain: ['clear_sky', 'passing_shower', 'mana_aurora_tide'],
    probs: [52, 30, 18]
  },
  {
    id: 'clear_sky',
    nameZh: '澄澈晴空',
    wetnessPct: 12,
    snowCm: 0,
    manaDensity: 1.0,
    surfaceLabelZh: '晴燥干地',
    surfaceMicroZh: '湿度12% | 视野+20%',
    tacticalEffectZh: '远程弓弩与侦察视野 +20%，火焰引燃率 +10%',
    nextChain: ['spring_sakura', 'autumn_gale', 'passing_shower'],
    probs: [48, 32, 20]
  },
  {
    id: 'passing_shower',
    nameZh: '骤雨初歇',
    wetnessPct: 68,
    snowCm: 0,
    manaDensity: 1.08,
    surfaceLabelZh: '湿润泥表',
    surfaceMicroZh: '湿度68% | 雷导+20%',
    tacticalEffectZh: '地表湿润导电，闪电链折射 +20%，火焰伤害 -10%',
    nextChain: ['clear_sky', 'dense_mist', 'thunderstorm'],
    probs: [46, 34, 20]
  },
  {
    id: 'thunderstorm',
    nameZh: '雷暴怒潮',
    wetnessPct: 92,
    snowCm: 0,
    manaDensity: 1.32,
    surfaceLabelZh: '积水导电',
    surfaceMicroZh: '湿度92% | 雷伤+30%',
    tacticalEffectZh: '积水带电扩散，雷鸣与闪电伤害 +30%，高空飞行受扰',
    nextChain: ['passing_shower', 'dense_mist', 'crimson_blood_rain'],
    probs: [50, 32, 18]
  },
  {
    id: 'dense_mist',
    nameZh: '幽谷浓雾',
    wetnessPct: 78,
    snowCm: 0,
    manaDensity: 1.14,
    surfaceLabelZh: '凝露湿滑',
    surfaceMicroZh: '湿度78% | 潜行+3',
    tacticalEffectZh: '巧手与潜行隐匿检定 +3，超远距射击检定劣势',
    nextChain: ['passing_shower', 'clear_sky', 'mana_aurora_tide'],
    probs: [44, 36, 20]
  },
  {
    id: 'autumn_gale',
    nameZh: '金风落叶',
    wetnessPct: 18,
    snowCm: 0,
    manaDensity: 1.06,
    surfaceLabelZh: '枯叶疾风',
    surfaceMicroZh: '湿度18% | 射程+2m',
    tacticalEffectZh: '顺风羽箭射程 +2m，火油地表蔓延半径 +1.5m',
    nextChain: ['clear_sky', 'blizzard', 'volcanic_ash'],
    probs: [47, 33, 20]
  },
  {
    id: 'blizzard',
    nameZh: '凛冬暴风雪',
    wetnessPct: 54,
    snowCm: 42,
    manaDensity: 1.22,
    surfaceLabelZh: '积雪覆冰',
    surfaceMicroZh: '积雪42cm | 冰伤+25%',
    tacticalEffectZh: '冰霜法术冻结率 +25%，未备御寒热汤时移速 -15%',
    nextChain: ['dense_mist', 'mana_aurora_tide', 'clear_sky'],
    probs: [45, 33, 22]
  },
  {
    id: 'volcanic_ash',
    nameZh: '烬冠火山灰',
    wetnessPct: 6,
    snowCm: 0,
    ashCm: 16,
    manaDensity: 1.36,
    surfaceLabelZh: '热灰覆地',
    surfaceMicroZh: '热灰16cm | 火伤+20%',
    tacticalEffectZh: '火焰与熔岩伤害 +20%，露天剧烈交锋需体质豁免',
    nextChain: ['demon_solar_eclipse', 'crimson_blood_rain', 'autumn_gale'],
    probs: [42, 34, 24]
  },
  {
    id: 'mana_aurora_tide',
    nameZh: '魔素极光潮',
    wetnessPct: 32,
    snowCm: 0,
    manaDensity: 1.85,
    surfaceLabelZh: '奥术晶露',
    surfaceMicroZh: '魔素1.85x | 法术DC+1',
    tacticalEffectZh: '全法系法术豁免 DC +1，遗物水晶鉴定共鸣率提升',
    nextChain: ['starfall_meteor', 'clear_sky', 'spring_sakura'],
    probs: [48, 32, 20]
  },
  {
    id: 'demon_solar_eclipse',
    nameZh: '魔王蚀日',
    wetnessPct: 28,
    snowCm: 0,
    manaDensity: 1.68,
    surfaceLabelZh: '暗影侵蚀',
    surfaceMicroZh: '魔素1.68x | 黯蚀+25%',
    tacticalEffectZh: '黯蚀与死灵法术 +25%，野外敌军巡逻队警觉圈扩大',
    nextChain: ['crimson_blood_rain', 'volcanic_ash', 'starfall_meteor'],
    probs: [46, 32, 22]
  },
  {
    id: 'crimson_blood_rain',
    nameZh: '绯红血雨',
    wetnessPct: 86,
    snowCm: 0,
    manaDensity: 1.56,
    surfaceLabelZh: '血雨泥泞',
    surfaceMicroZh: '湿度86% | 狂暴+20%',
    tacticalEffectZh: '近战狂暴与流血伤害 +20%，地下迷宫魔物生态躁动',
    nextChain: ['thunderstorm', 'demon_solar_eclipse', 'dense_mist'],
    probs: [44, 34, 22]
  },
  {
    id: 'starfall_meteor',
    nameZh: '星陨流光',
    wetnessPct: 16,
    snowCm: 0,
    manaDensity: 1.76,
    surfaceLabelZh: '星辉余烬',
    surfaceMicroZh: '魔素1.76x | 光耀暴击+10%',
    tacticalEffectZh: '光耀与奥术暴击率 +10%，夜间因果星轨线索高亮',
    nextChain: ['mana_aurora_tide', 'clear_sky', 'spring_sakura'],
    probs: [49, 31, 20]
  }
];

export const V18_GUILD_SIX_METAL_RANKS = [
  { tierKey: 'iron', metalNameZh: '黑铁', rankCodes: ['F'] },
  { tierKey: 'bronze', metalNameZh: '青铜', rankCodes: ['E'] },
  { tierKey: 'silver', metalNameZh: '白银', rankCodes: ['D'] },
  { tierKey: 'gold', metalNameZh: '黄金', rankCodes: ['C', 'B'] },
  { tierKey: 'mithril', metalNameZh: '秘银', rankCodes: ['A'] },
  { tierKey: 'orichalcum', metalNameZh: '神代山铜', rankCodes: ['S', 'SS', 'SSS'] }
];

export const V18_GUILD_EIGHT_METAL_RANKS = Object.freeze([
  { rankCode: 'F', tierKey: 'iron', metalNameZh: '黑铁', sheenLabelZh: '锻打黑铁光泽' },
  { rankCode: 'E', tierKey: 'bronze', metalNameZh: '青铜', sheenLabelZh: '古铸青铜光泽' },
  { rankCode: 'D', tierKey: 'silver', metalNameZh: '白银', sheenLabelZh: '淬火白银光泽' },
  { rankCode: 'C', tierKey: 'gold', metalNameZh: '黄金', sheenLabelZh: '辉耀黄金光泽' },
  { rankCode: 'B', tierKey: 'platinum', metalNameZh: '白金', sheenLabelZh: '晨星白金光泽' },
  { rankCode: 'A', tierKey: 'mithril', metalNameZh: '秘银', sheenLabelZh: '星纹秘银光泽' },
  { rankCode: 'S', tierKey: 'adamantine', metalNameZh: '精金', sheenLabelZh: '苍紫精金光泽' },
  { rankCode: 'SSS', tierKey: 'orichalcum', metalNameZh: '神代山铜', sheenLabelZh: '神代山铜圣辉' }
]);

export function resolveGuildMetallicRankTier(rankCodeOrMetal = 'F') {
  const raw = String(rankCodeOrMetal || 'F').trim();
  const upper = raw.toUpperCase();
  const lower = raw.toLowerCase();
  if (lower.includes('orichalcum') || raw.includes('山铜') || upper === 'SSS' || upper === 'SS') {
    return V18_GUILD_EIGHT_METAL_RANKS[7];
  }
  if (lower.includes('adamant') || raw.includes('精金') || upper === 'S') {
    return V18_GUILD_EIGHT_METAL_RANKS[6];
  }
  if (lower.includes('mithril') || raw.includes('秘银') || upper === 'A') {
    return V18_GUILD_EIGHT_METAL_RANKS[5];
  }
  if (lower.includes('platinum') || raw.includes('白金') || upper === 'B') {
    return V18_GUILD_EIGHT_METAL_RANKS[4];
  }
  if (lower.includes('gold') || raw.includes('黄金') || raw.includes('耀金') || upper === 'C') {
    return V18_GUILD_EIGHT_METAL_RANKS[3];
  }
  if (lower.includes('silver') || raw.includes('白银') || raw.includes('精银') || upper === 'D') {
    return V18_GUILD_EIGHT_METAL_RANKS[2];
  }
  if (lower.includes('bronze') || raw.includes('青铜') || upper === 'E') {
    return V18_GUILD_EIGHT_METAL_RANKS[1];
  }
  return V18_GUILD_EIGHT_METAL_RANKS[0];
}

export function resolveTwelveWeatherEntry(weatherIdOrState) {
  let raw = '';
  if (weatherIdOrState && typeof weatherIdOrState === 'object') {
    raw = String(
      weatherIdOrState.weatherId ||
        weatherIdOrState.currentWeatherId ||
        weatherIdOrState.id ||
        weatherIdOrState.weatherNameZh ||
        weatherIdOrState.currentWeatherNameZh ||
        weatherIdOrState.weatherLabel ||
        ''
    );
  } else {
    raw = String(weatherIdOrState || '');
  }
  const key = raw.trim().toLowerCase();
  const direct = V18_TWELVE_WEATHER_CATALOG.find(
    (w) => w.id === key || raw.includes(w.nameZh)
  );
  if (direct) return direct;
  if (key.includes('sakura') || key.includes('petal') || raw.includes('樱')) return V18_TWELVE_WEATHER_CATALOG[0];
  if (key.includes('eclipse') || raw.includes('蚀日')) return V18_TWELVE_WEATHER_CATALOG[9];
  if (key.includes('blood') || raw.includes('血雨')) return V18_TWELVE_WEATHER_CATALOG[10];
  if (key.includes('meteor') || key.includes('starfall') || raw.includes('星陨') || raw.includes('流星')) return V18_TWELVE_WEATHER_CATALOG[11];
  if (key.includes('aurora') || key.includes('mana') || raw.includes('极光') || raw.includes('魔素')) return V18_TWELVE_WEATHER_CATALOG[8];
  if (key.includes('ash') || key.includes('volcan') || key.includes('ember') || raw.includes('火山灰') || raw.includes('烬')) return V18_TWELVE_WEATHER_CATALOG[7];
  if (key.includes('blizzard') || key.includes('snow') || key.includes('frost') || raw.includes('雪')) return V18_TWELVE_WEATHER_CATALOG[6];
  if (key.includes('gale') || key.includes('wind') || key.includes('autumn') || raw.includes('金风') || raw.includes('落叶') || raw.includes('狂风')) return V18_TWELVE_WEATHER_CATALOG[5];
  if (key.includes('mist') || key.includes('fog') || raw.includes('雾')) return V18_TWELVE_WEATHER_CATALOG[4];
  if (key.includes('thunder') || key.includes('storm') || raw.includes('雷暴')) return V18_TWELVE_WEATHER_CATALOG[3];
  if (key.includes('rain') || key.includes('shower') || raw.includes('雨')) return V18_TWELVE_WEATHER_CATALOG[2];
  return V18_TWELVE_WEATHER_CATALOG[1];
}

export function renderTwelveWeatherCrestSvg(weatherIdOrState, size = 18) {
  const entry = resolveTwelveWeatherEntry(weatherIdOrState);
  const s = Number(size) || 18;
  const common = `width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" class="v18-weather-crest-svg" data-weather-crest="${entry.id}" aria-hidden="true"`;
  switch (entry.id) {
    case 'spring_sakura':
      return `<svg ${common}><circle cx="12" cy="12" r="2.3" fill="#fde68a"/><path d="M12 3.2C14.1 5.6 14.4 8.2 12 9.8C9.6 8.2 9.9 5.6 12 3.2Z" fill="#f9a8d4" stroke="#fbcfe8" stroke-width="0.7"/><path d="M20.2 9.2C18.5 11.8 16.1 12.8 14.1 11.1C15 8.5 17.5 8.1 20.2 9.2Z" fill="#f472b6" stroke="#fbcfe8" stroke-width="0.7"/><path d="M17.2 18.8C14.3 18 12.8 16 13.8 13.7C16.4 13.8 17.6 16 17.2 18.8Z" fill="#f9a8d4" stroke="#fbcfe8" stroke-width="0.7"/><path d="M6.8 18.8C6.4 16 7.6 13.8 10.2 13.7C11.2 16 9.7 18 6.8 18.8Z" fill="#f472b6" stroke="#fbcfe8" stroke-width="0.7"/><path d="M3.8 9.2C6.5 8.1 9 8.5 9.9 11.1C7.9 12.8 5.5 11.8 3.8 9.2Z" fill="#f9a8d4" stroke="#fbcfe8" stroke-width="0.7"/></svg>`;
    case 'passing_shower':
      return `<svg ${common}><circle cx="8.2" cy="8.2" r="3.2" fill="#fbbf24" stroke="#fde68a" stroke-width="0.9"/><path d="M8.5 15.2H17.2C19 15.2 20.3 13.9 20.3 12.2C20.3 10.6 19.1 9.4 17.5 9.3C16.9 7.2 15 5.8 12.8 5.8C10.3 5.8 8.3 7.6 8 10C6.4 10.2 5.2 11.5 5.2 13C5.2 14.3 6.5 15.2 8.5 15.2Z" fill="#475569" stroke="#cbd5e1" stroke-width="1"/><path d="M9 17.4L7.8 20.4M13 17.4L11.8 20.4M17 17.4L15.8 20.4" stroke="#7dd3fc" stroke-width="1.4" stroke-linecap="round"/></svg>`;
    case 'thunderstorm':
      return `<svg ${common}><path d="M6.8 14.2H17.5C19.3 14.2 20.6 12.9 20.6 11.2C20.6 9.6 19.4 8.3 17.7 8.2C17 6 15 4.6 12.6 4.6C9.9 4.6 7.8 6.5 7.5 9.1C5.8 9.3 4.5 10.6 4.5 12.2C4.5 13.4 5.5 14.2 6.8 14.2Z" fill="#334155" stroke="#94a3b8" stroke-width="1"/><path d="M13.2 12.6L9.4 17.3L12.3 17.3L10.8 21.5L15.8 16.1L12.8 16.1Z" fill="#facc15" stroke="#fef08a" stroke-width="0.6"/></svg>`;
    case 'dense_mist':
      return `<svg ${common}><path d="M14.5 4.8C12.2 5.3 10.8 7.5 11.3 9.8C11.8 11.8 13.6 13.1 15.7 13C14.7 14 13.2 14.5 11.6 14.2C9.1 13.7 7.5 11.3 8 8.8C8.4 6.5 10.4 4.9 12.7 4.8H14.5Z" fill="#cbd5e1"/><path d="M4 15.2H20M5.5 18H18.5M3.5 20.6H16.5" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round"/></svg>`;
    case 'autumn_gale':
      return `<svg ${common}><path d="M3.5 9.5H15.5C17.2 9.5 18.2 8.4 18.2 7.2C18.2 6 17.2 5 15.9 5C14.8 5 14 5.8 14 6.8" stroke="#f59e0b" stroke-width="1.4" stroke-linecap="round"/><path d="M3.5 13.5H18.2C19.8 13.5 20.8 14.6 20.8 15.9C20.8 17.2 19.7 18.2 18.4 18.2" stroke="#fbbf24" stroke-width="1.4" stroke-linecap="round"/><path d="M9 16.2L11.8 14.8L13.5 17.2L10.8 19.4Z" fill="#ea580c" stroke="#fed7aa" stroke-width="0.7"/></svg>`;
    case 'blizzard':
      return `<svg ${common}><path d="M12 3.5V20.5M4.6 7.8L19.4 16.2M19.4 7.8L4.6 16.2" stroke="#bae6fd" stroke-width="1.4" stroke-linecap="round"/><path d="M12 9.2L14.4 10.6L14.4 13.4L12 14.8L9.6 13.4L9.6 10.6Z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="0.9"/></svg>`;
    case 'volcanic_ash':
      return `<svg ${common}><path d="M3.8 19.8L9.4 9.8L12 11.2L14.6 9.8L20.2 19.8Z" fill="#44403c" stroke="#d97706" stroke-width="1.1"/><path d="M10.4 10.2L12 14.4L13.6 10.2" stroke="#ef4444" stroke-width="1.3"/><circle cx="9.2" cy="5.8" r="1.1" fill="#fb923c"/><circle cx="13.4" cy="4.4" r="1.3" fill="#f97316"/><circle cx="16.4" cy="6.8" r="1" fill="#fdba74"/></svg>`;
    case 'mana_aurora_tide':
      return `<svg ${common}><path d="M3.5 15.8C7.2 10.2 10.8 18.4 14.8 11.6C17.1 7.8 19.2 9.4 20.6 7.2" stroke="#34d399" stroke-width="1.7" stroke-linecap="round"/><path d="M3.8 18.6C7.8 13.4 11.5 20.4 15.8 14.2C17.8 11.4 19.4 12.2 20.5 10.6" stroke="#38bdf8" stroke-width="1.4" stroke-linecap="round"/><path d="M12 3.2L13.1 6.1L16 7.2L13.1 8.3L12 11.2L10.9 8.3L8 7.2L10.9 6.1Z" fill="#c084fc"/></svg>`;
    case 'demon_solar_eclipse':
      return `<svg ${common}><circle cx="12" cy="12" r="7.6" stroke="#ef4444" stroke-width="1.8"/><circle cx="12" cy="12" r="9.2" stroke="#fca5a5" stroke-width="0.7" stroke-dasharray="2 2"/><circle cx="12" cy="12" r="6.1" fill="#09070d" stroke="#f59e0b" stroke-width="0.8"/></svg>`;
    case 'crimson_blood_rain':
      return `<svg ${common}><path d="M6.6 13.4H17.4C19.1 13.4 20.4 12.1 20.4 10.5C20.4 8.9 19.2 7.7 17.6 7.6C16.9 5.5 15 4.2 12.6 4.2C10 4.2 7.9 6 7.6 8.5C5.9 8.7 4.6 10 4.6 11.5C4.6 12.6 5.5 13.4 6.6 13.4Z" fill="#450a0a" stroke="#f87171" stroke-width="1"/><path d="M8.6 15.6L7.4 20.2M12.4 15.6L11.2 20.2M16.2 15.6L15 20.2" stroke="#ef4444" stroke-width="1.6" stroke-linecap="round"/></svg>`;
    case 'starfall_meteor':
      return `<svg ${common}><path d="M4.2 17.8L13.4 9.6M7.6 19.8L15.2 13" stroke="#fde68a" stroke-width="1.4" stroke-linecap="round"/><path d="M16.8 4.2L18 7.2L21 8.4L18 9.6L16.8 12.6L15.6 9.6L12.6 8.4L15.6 7.2Z" fill="#fef08a" stroke="#f59e0b" stroke-width="0.8"/></svg>`;
    case 'clear_sky':
    default:
      return `<svg ${common}><circle cx="12" cy="12" r="4.6" fill="#fbbf24" stroke="#fef08a" stroke-width="1.1"/><path d="M12 3.2V5.4M12 18.6V20.8M3.2 12H5.4M18.6 12H20.8M5.8 5.8L7.4 7.4M16.6 16.6L18.2 18.2M18.2 5.8L16.6 7.4M7.4 16.6L5.8 18.2" stroke="#fde68a" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  }
}

export function resolveNextThreeShichenForecast(weatherState = {}) {
  const current = resolveTwelveWeatherEntry(weatherState);
  const hourRaw = Number(weatherState.hourOfDay ?? weatherState.hour ?? weatherState.timeHours ?? 11);
  const baseHour = Number.isFinite(hourRaw) ? ((hourRaw % 24) + 24) % 24 : 11;
  const baseShichenIdx = Math.floor(((baseHour + 1) % 24) / 2);

  if (Array.isArray(weatherState.forecastShichens) && weatherState.forecastShichens.length >= 3) {
    return weatherState.forecastShichens.slice(0, 3).map((item, idx) => {
      const entry = resolveTwelveWeatherEntry(item.weatherId || item.id || item.nameZh || current.nextChain[idx]);
      const shichenNameZh = cleanText(item.shichenNameZh || V18_SHICHEN_NAMES[(baseShichenIdx + idx + 1) % 12]);
      return {
        stepOffset: idx + 1,
        shichenNameZh,
        stepLabelZh: `${shichenNameZh} (+${idx + 1}时辰)`,
        weatherId: entry.id,
        weatherNameZh: entry.nameZh,
        probabilityPct: Number(item.probabilityPct ?? current.probs[idx] ?? 40),
        surfacePreviewZh: cleanText(item.surfacePreviewZh || entry.surfaceLabelZh)
      };
    });
  }

  const daySeed = Math.max(0, Math.floor(Number(weatherState.dayNumber ?? weatherState.day ?? 1)));
  return [0, 1, 2].map((idx) => {
    const chainIdx = (idx + (daySeed % 2)) % current.nextChain.length;
    const nextId = current.nextChain[chainIdx] || 'clear_sky';
    const nextEntry = resolveTwelveWeatherEntry(nextId);
    const shichenNameZh = V18_SHICHEN_NAMES[(baseShichenIdx + idx + 1) % 12];
    return {
      stepOffset: idx + 1,
      shichenNameZh,
      stepLabelZh: `${shichenNameZh} (+${idx + 1}时辰)`,
      weatherId: nextEntry.id,
      weatherNameZh: nextEntry.nameZh,
      probabilityPct: current.probs[idx] || 35,
      surfacePreviewZh: nextEntry.surfaceLabelZh
    };
  });
}

function resolveCardinalBearingZh(degRaw = 45) {
  const deg = (((Number(degRaw) || 0) % 360) + 360) % 360;
  const dirs = ['正北', '东北', '正东', '东南', '正南', '西南', '正西', '西北'];
  const idx = Math.round(deg / 45) % 8;
  return { deg, dirZh: dirs[idx] };
}

function injectV17TacticalEcologyAndPatrolStyles() {
  if (typeof document === 'undefined') return;
  let styleEl = document.getElementById('crpg-v17-tactical-ecology-hud-styles');
  if (styleEl) return;
  styleEl = document.createElement('style');
  styleEl.id = 'crpg-v17-tactical-ecology-hud-styles';
  styleEl.textContent = `
    #crpg-ui-layer.mode-title .v18-upper-right-safe-dock,
    #crpg-ui-layer.mode-title .v18-bottom-left-stack-dock,
    #crpg-ui-layer.mode-title .v18-labyrinth-stratum-banner,
    #crpg-ui-layer.mode-title .v18-weather-forecast-floater,
    #crpg-ui-layer.mode-title .v17-regional-ecology-strip,
    #crpg-ui-layer.mode-title .v17-patrol-encounter-strip,
    #crpg-ui-layer.mode-title .v17-tactical-badge-rail,
    #crpg-ui-layer.mode-dialogue .v18-upper-right-safe-dock,
    #crpg-ui-layer.mode-dialogue .v18-bottom-left-stack-dock,
    #crpg-ui-layer.mode-dialogue .v18-weather-forecast-floater,
    #crpg-ui-layer.mode-dialogue .v17-tactical-badge-rail,
    #crpg-ui-layer.is-bottom-bar-avoidance .v18-bottom-left-stack-dock,
    #crpg-ui-layer.is-bottom-bar-avoidance .v17-regional-ecology-strip,
    #crpg-ui-layer.is-bottom-bar-avoidance .v11-mount-flight-hud-host,
    #crpg-ui-layer.is-bottom-bar-avoidance .v15-proximity-context-bar,
    #crpg-ui-layer .is-bottom-avoided,
    body:has(
      [data-hook="bardicPlaybarHud"]:not(.is-hidden):not(.hidden):not([hidden]),
      .v19-bardic-playbar-hud:not(.is-hidden):not(.hidden):not([hidden]),
      #v19-ots-dialogue-bar:not([hidden]):not(.is-hidden):not(.hidden),
      .v19-ots-dialogue-anchor:not([hidden]):not(.is-hidden):not(.hidden),
      [data-hook="interactiveDialogueBar"]:not([hidden]):not(.is-hidden):not(.hidden),
      .v19-dialogue-bottom-bar:not([hidden]):not(.is-hidden):not(.hidden)
    ) #crpg-ui-layer .v18-bottom-left-stack-dock,
    body:has(
      [data-hook="bardicPlaybarHud"]:not(.is-hidden):not(.hidden):not([hidden]),
      .v19-bardic-playbar-hud:not(.is-hidden):not(.hidden):not([hidden]),
      #v19-ots-dialogue-bar:not([hidden]):not(.is-hidden):not(.hidden),
      .v19-ots-dialogue-anchor:not([hidden]):not(.is-hidden):not(.hidden),
      [data-hook="interactiveDialogueBar"]:not([hidden]):not(.is-hidden):not(.hidden),
      .v19-dialogue-bottom-bar:not([hidden]):not(.is-hidden):not(.hidden)
    ) #crpg-ui-layer .v17-regional-ecology-strip,
    body:has(
      [data-hook="bardicPlaybarHud"]:not(.is-hidden):not(.hidden):not([hidden]),
      .v19-bardic-playbar-hud:not(.is-hidden):not(.hidden):not([hidden]),
      #v19-ots-dialogue-bar:not([hidden]):not(.is-hidden):not(.hidden),
      .v19-ots-dialogue-anchor:not([hidden]):not(.is-hidden):not(.hidden),
      [data-hook="interactiveDialogueBar"]:not([hidden]):not(.is-hidden):not(.hidden),
      .v19-dialogue-bottom-bar:not([hidden]):not(.is-hidden):not(.hidden)
    ) #crpg-ui-layer .v11-mount-flight-hud-host,
    body:has(
      [data-hook="bardicPlaybarHud"]:not(.is-hidden):not(.hidden):not([hidden]),
      .v19-bardic-playbar-hud:not(.is-hidden):not(.hidden):not([hidden]),
      #v19-ots-dialogue-bar:not([hidden]):not(.is-hidden):not(.hidden),
      .v19-ots-dialogue-anchor:not([hidden]):not(.is-hidden):not(.hidden),
      [data-hook="interactiveDialogueBar"]:not([hidden]):not(.is-hidden):not(.hidden),
      .v19-dialogue-bottom-bar:not([hidden]):not(.is-hidden):not(.hidden)
    ) #crpg-ui-layer .v15-proximity-context-bar,
    body:has(
      [data-hook="bardicPlaybarHud"]:not(.is-hidden):not(.hidden):not([hidden]),
      .v19-bardic-playbar-hud:not(.is-hidden):not(.hidden):not([hidden]),
      #v19-ots-dialogue-bar:not([hidden]):not(.is-hidden):not(.hidden),
      .v19-ots-dialogue-anchor:not([hidden]):not(.is-hidden):not(.hidden),
      [data-hook="interactiveDialogueBar"]:not([hidden]):not(.is-hidden):not(.hidden),
      .v19-dialogue-bottom-bar:not([hidden]):not(.is-hidden):not(.hidden)
    ) #crpg-ui-layer .bg3-action-deck {
      display: none !important;
    }

    /* V18 Zero-Overlap Upper-Right Safe Dock (Left of Circular Minimap, >= 14px gap, below Compass) */
    .v18-upper-right-safe-dock {
      position: fixed;
      right: calc(228px + var(--safe-right, 0px));
      top: calc(112px + var(--safe-top, 0px));
      width: 268px;
      max-width: 268px;
      z-index: 53;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 8px;
      pointer-events: none;
    }
    .v18-upper-right-safe-dock > .is-hidden {
      display: none !important;
    }

    /* V18 Zero-Overlap Bottom-Left Vertical Stack Dock (Mount Altimeter + Diurnal Ecology) */
    .v18-bottom-left-stack-dock {
      position: fixed;
      left: calc(12px + var(--safe-left, 0px));
      bottom: calc(96px + var(--safe-bottom, 0px));
      width: 206px;
      max-width: 206px;
      min-width: 0;
      z-index: 54;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      justify-content: flex-end;
      gap: 8px;
      pointer-events: none;
    }
    .v18-bottom-left-stack-dock.is-above-expanded-deck {
      bottom: calc(146px + var(--safe-bottom, 0px));
      width: 206px;
      max-width: 206px;
    }
    .v18-bottom-left-stack-dock > .is-hidden {
      display: none !important;
    }
    .v18-bottom-left-stack-dock .v11-mount-flight-hud-host,
    .v18-bottom-left-stack-dock .v17-regional-ecology-strip {
      position: relative !important;
      left: auto !important;
      right: auto !important;
      top: auto !important;
      bottom: auto !important;
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box;
      pointer-events: auto;
    }
    .v18-bottom-left-stack-dock .v11-flight-altimeter-card {
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box;
    }

    /* 1. Bottom-Left Peripheral Regional Day/Night Ecology & Weather Buff Briefing */
    .v17-regional-ecology-strip {
      position: relative;
      z-index: 54;
      width: 100%;
      max-width: 268px;
      padding: 6px 10px;
      background: linear-gradient(180deg, rgba(18, 24, 35, 0.97) 0%, rgba(12, 16, 24, 0.98) 100%);
      background-color: #10151f;
      border: 1.5px solid #cfa156;
      border-left: 3.5px solid #eec06b;
      border-radius: 4px;
      box-shadow: inset 0 0 0 1px rgba(246, 213, 142, 0.24), inset 0 1px 0 rgba(255, 238, 194, 0.34), 0 8px 20px rgba(0, 0, 0, 0.86);
      color: #f7ecd5;
      font-size: 11.5px;
      line-height: 1.35;
      pointer-events: auto;
    }
    .v17-regional-ecology-strip.is-hidden {
      display: none !important;
    }
    .v17-eco-head-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 2px;
      font-weight: 800;
      color: #f4d89e;
    }
    .v17-eco-weather-tag {
      padding: 1px 6px;
      background: #2b1d12;
      border: 1px solid rgba(208, 161, 84, 0.45);
      border-radius: 3px;
      color: #fbd38d;
      font-size: 10.5px;
      white-space: nowrap;
    }
    .v17-eco-culture-line {
      color: #d6c3a3;
      font-size: 11px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .v17-eco-buff-line {
      margin-top: 2px;
      color: #9fd4a3;
      font-size: 10.5px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* 2. Upper-Right Safe Dock Faction Patrol / Encounter Dynamic Alert */
    .v17-patrol-encounter-strip {
      position: relative;
      z-index: 53;
      width: 100%;
      max-width: 268px;
      padding: 6px 10px;
      background: linear-gradient(180deg, rgba(18, 24, 35, 0.97) 0%, rgba(12, 16, 24, 0.98) 100%);
      background-color: #10151f;
      border: 1.5px solid #cfa156;
      border-right: 3.5px solid #eec06b;
      border-radius: 4px;
      box-shadow: inset 0 0 0 1px rgba(246, 213, 142, 0.24), inset 0 1px 0 rgba(255, 238, 194, 0.32), 0 8px 20px rgba(0, 0, 0, 0.86);
      color: #f7ecd5;
      font-size: 11.5px;
      line-height: 1.32;
      pointer-events: auto;
      box-sizing: border-box;
    }
    .v17-patrol-encounter-strip.is-hidden {
      display: none !important;
    }
    .v17-patrol-encounter-strip.tone-hostile {
      background: linear-gradient(180deg, #2a1210 0%, #170908 100%);
      border-color: #b54534;
      border-right-color: #e2583e;
    }
    .v17-patrol-encounter-strip.tone-neutral {
      border-color: #7c9a68;
      border-right-color: #a8cc8c;
    }
    .v17-patrol-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-weight: 800;
      color: #f7deb0;
    }
    .v17-patrol-encounter-strip.tone-hostile .v17-patrol-head {
      color: #ffb8a8;
    }
    .v17-patrol-dist-pill {
      padding: 0 5px;
      background: #120c08;
      border: 1px solid rgba(212, 163, 83, 0.42);
      border-radius: 3px;
      font-size: 10.5px;
      color: #e6c68a;
    }
    .v17-patrol-sub {
      margin-top: 2px;
      color: #d4c2a4;
      font-size: 10.8px;
    }

    /* 3. Bottom-Edge Tactical Elevation / Cover / Elemental Surface Chain Medallion Rail */
    .v17-tactical-badge-rail {
      position: fixed;
      left: 50%;
      bottom: calc(148px + var(--safe-bottom, 0px));
      transform: translateX(-50%);
      z-index: 61;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 8px;
      background: linear-gradient(180deg, rgba(18, 24, 35, 0.97) 0%, rgba(12, 16, 24, 0.98) 100%);
      background-color: #10151f;
      border: 1.5px solid #cfa156;
      border-radius: 4px;
      box-shadow: inset 0 0 0 1px rgba(246, 213, 142, 0.24), inset 0 1px 0 rgba(255, 238, 194, 0.3), 0 8px 20px rgba(0, 0, 0, 0.86);
      pointer-events: none;
    }
    .v17-tactical-badge-rail.is-combat-dock {
      bottom: calc(160px + var(--safe-bottom, 0px));
    }
    #crpg-ui-layer.has-expanded-action-deck .bg3-combat-ticker,
    #crpg-ui-layer .bg3-combat-ticker.is-combat-elevated {
      bottom: calc(164px + var(--safe-bottom, 0px)) !important;
    }
    #crpg-ui-layer.has-expanded-action-deck .bg3-combat-ticker .ticker-drawer-panel,
    #crpg-ui-layer .bg3-combat-ticker.is-combat-elevated .ticker-drawer-panel {
      max-height: 196px !important;
    }
    #crpg-ui-layer.has-expanded-action-deck .bg3-combat-ticker .ticker-log-list,
    #crpg-ui-layer .bg3-combat-ticker.is-combat-elevated .ticker-log-list {
      max-height: 152px !important;
      overflow-y: auto !important;
    }
    #crpg-ui-layer.has-expanded-action-deck .v15-proximity-context-bar {
      bottom: calc(190px + var(--safe-bottom, 0px)) !important;
    }
    .v17-tactical-badge-rail.is-hidden {
      display: none !important;
    }
    .v17-tac-medallion {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 22px;
      padding: 0 8px;
      border-radius: 3px;
      background: #241911;
      border: 1px solid rgba(188, 145, 78, 0.55);
      color: #efe0c4;
      font-size: 11px;
      font-weight: 800;
      white-space: nowrap;
    }
    .v17-tac-medallion.tone-gold {
      background: #2d200f;
      border-color: #dda54a;
      color: #ffe2a4;
    }
    .v17-tac-medallion.tone-crimson {
      background: #311310;
      border-color: #cc4b37;
      color: #ffc2b5;
    }
    .v17-tac-medallion.tone-sapphire {
      background: #12212e;
      border-color: #4f94c8;
      color: #bee3ff;
    }
    .v17-tac-medallion.tone-emerald {
      background: #132619;
      border-color: #5ea36f;
      color: #c2f0cb;
    }

    /* V19 R3-03: Slim Exploration HUD, Auto-Fold Region Tag, Single-Line Stratum & Voxel Inventory Grid */
    .party-medallion.v19-slim-medallion {
      position: relative;
      padding: 2px;
    }
    .v19-party-lv-tag {
      position: absolute;
      right: 2px;
      bottom: 10px;
      z-index: 4;
      padding: 0 4px;
      font-size: 10px;
      font-weight: 800;
      line-height: 1.25;
      color: #fbe6b9;
      background: rgba(12, 9, 6, 0.88);
      border: 1px solid rgba(208, 164, 92, 0.55);
      border-radius: 2px;
    }
    .party-mp-track {
      display: block;
      width: 100%;
      height: 3px;
      margin-top: 2px;
      background: rgba(10, 16, 28, 0.88);
      border-radius: 2px;
      overflow: hidden;
    }
    .party-mp-fill {
      display: block;
      height: 100%;
      background: linear-gradient(90deg, #2563eb 0%, #60a5fa 100%);
    }
    .v17-regional-ecology-strip.v19-eco-toast {
      width: auto;
      max-width: 206px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: opacity 220ms ease, padding 220ms ease, background-color 220ms ease;
    }
    .v17-regional-ecology-strip.v19-eco-toast.is-folded {
      opacity: 0.92;
    }
    .v17-regional-ecology-strip.v19-eco-toast.is-folded:hover {
      opacity: 1;
    }
    .v18-labyrinth-stratum-banner.v19-singleline-stratum {
      padding: 4px 12px !important;
      min-height: 32px !important;
      height: 34px !important;
      display: inline-flex !important;
      align-items: center !important;
      gap: 8px !important;
      border-radius: 999px !important;
      width: auto !important;
    }
    .v19-deck-mp-mini-wrap {
      width: 100%;
      height: 5px;
      margin-top: 3px;
      background: rgba(10, 16, 28, 0.86);
      border: 1px solid rgba(96, 165, 250, 0.35);
      border-radius: 3px;
      overflow: hidden;
    }
    .v19-deck-mp-mini-fill {
      height: 100%;
      background: linear-gradient(90deg, #1d4ed8 0%, #60a5fa 100%);
    }
    .v19-bag-inspector-layout {
      display: grid;
      grid-template-columns: minmax(0, 1.18fr) minmax(272px, 0.82fr);
      gap: 18px;
      align-items: start;
    }
    .v19-equip-voxel-bar {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 8px;
      margin-bottom: 12px;
    }
    .v19-equip-voxel-cell {
      position: relative;
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(180deg, #201710 0%, #130d09 100%);
      border: 1.5px solid #9c7742;
      border-radius: 5px;
      cursor: pointer;
      padding: 4px;
      transition: border-color 0.14s ease, transform 0.12s ease;
    }
    .v19-equip-voxel-cell:hover,
    .v19-equip-voxel-cell.is-selected {
      border-color: #f6c96f;
      box-shadow: 0 0 0 1px rgba(246, 201, 111, 0.45), inset 0 0 12px rgba(217, 155, 67, 0.24);
    }
    .v19-equip-slot-tag {
      position: absolute;
      top: 3px;
      left: 5px;
      font-size: 10px;
      font-weight: 800;
      color: #d7be92;
      pointer-events: none;
    }
    .v19-voxel-bag-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 8px;
    }
    .v19-voxel-bag-cell {
      position: relative;
      aspect-ratio: 1 / 1;
      min-height: 62px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(180deg, #1d140e 0%, #120c08 100%);
      border: 1.5px solid rgba(154, 118, 64, 0.65);
      border-radius: 5px;
      cursor: pointer;
      padding: 4px;
      transition: border-color 0.13s ease, background 0.13s ease;
    }
    .v19-voxel-bag-cell.is-empty-cell {
      opacity: 0.42;
      cursor: default;
      border-style: dashed;
    }
    .v19-voxel-bag-cell:not(.is-empty-cell):hover,
    .v19-voxel-bag-cell.is-selected {
      border-color: #f5c469;
      background: linear-gradient(180deg, #321e12 0%, #1c110a 100%);
      box-shadow: 0 0 0 1px rgba(245, 196, 105, 0.42);
    }
    .v19-slot-qty {
      position: absolute;
      right: 4px;
      bottom: 3px;
      padding: 0 4px;
      font-size: 11px;
      font-weight: 800;
      line-height: 1.25;
      color: #fef3c7;
      background: rgba(10, 7, 5, 0.88);
      border: 1px solid rgba(209, 165, 90, 0.45);
      border-radius: 3px;
      pointer-events: none;
    }
    .v19-focused-inspector-card {
      padding: 16px;
      background: linear-gradient(180deg, #211710 0%, #140e09 100%);
      border: 1.5px solid #b58947;
      border-radius: 6px;
      color: #f5e6c8;
      display: flex;
      flex-direction: column;
      gap: 12px;
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35);
    }
    .v19-inspector-head {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .v19-inspector-icon-pedestal {
      width: 72px;
      height: 72px;
      flex: 0 0 72px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle at 50% 55%, rgba(218, 156, 66, 0.25) 0%, #0d0906 76%);
      border: 1.5px solid #cfa055;
      border-radius: 6px;
    }
    .v19-inspector-title {
      margin: 0;
      font-size: 16px;
      font-weight: 900;
      color: #fde6b8;
      line-height: 1.25;
    }
    .v19-inspector-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .v19-inspector-tag {
      padding: 2px 8px;
      font-size: 11.5px;
      font-weight: 800;
      color: #f6d99c;
      background: rgba(212, 163, 83, 0.16);
      border: 1px solid rgba(212, 163, 83, 0.48);
      border-radius: 3px;
      white-space: nowrap;
    }
    .v19-inspector-desc {
      margin: 0;
      font-size: 13px;
      line-height: 1.45;
      color: #e3cfb0;
      min-height: 20px;
    }
    .v19-inspector-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding-top: 6px;
      border-top: 1px solid rgba(197, 155, 87, 0.26);
    }
    @media (max-width: 1380px) {
      .v18-bottom-left-stack-dock {
        bottom: calc(146px + var(--safe-bottom, 0px));
        width: 206px;
        max-width: 206px;
      }
    }
  `;
  document.head.appendChild(styleEl);
}


export function resolveBakedOilSkillIconKey(abilityOrId) {
  if (!abilityOrId) return 'melee_slash';
  const isObj = typeof abilityOrId === 'object';
  const rawId = String(
    isObj ? abilityOrId.oilIconKey || abilityOrId.id || abilityOrId.spellId || abilityOrId.icon || '' : abilityOrId
  )
    .trim()
    .toLowerCase();

  if (BAKED_OIL_SKILL_ICONS[rawId]) return rawId;

  const weaponHint = isObj ? String(abilityOrId.weaponHint || '').toLowerCase() : '';
  if ((rawId === 'basic_melee' || rawId === 'melee_strike') && (weaponHint.includes('匕') || weaponHint.includes('dagger') || weaponHint.includes('刺剑'))) {
    return 'twin_daggers';
  }

  if (EXACT_OIL_SKILL_ICON_MAP[rawId] && BAKED_OIL_SKILL_ICONS[EXACT_OIL_SKILL_ICON_MAP[rawId]]) {
    return EXACT_OIL_SKILL_ICON_MAP[rawId];
  }

  const hay = `${rawId} ${
    isObj
      ? `${abilityOrId.name || ''} ${abilityOrId.enName || ''} ${abilityOrId.damageType || ''} ${abilityOrId.school || ''} ${abilityOrId.icon || ''}`
      : ''
  }`.toLowerCase();

  if (hay.includes('labyrinth') || hay.includes('迷宫') || hay.includes('传送门')) return 'labyrinth_portal';
  if (hay.includes('mount') || hay.includes('griffon') || hay.includes('狮鹫') || hay.includes('坐骑') || hay.includes('马厩')) return 'mount_griffon_call';
  if (hay.includes('fish') || hay.includes('钓')) return 'fishing_rod';
  if (hay.includes('cook') || hay.includes('cauldron') || hay.includes('铁锅') || hay.includes('烹饪')) return 'cooking_cauldron';
  if (hay.includes('camp') || hay.includes('short_rest') || hay.includes('短休') || hay.includes('营火')) return 'campfire_rest';
  if (hay.includes('thief') || hay.includes('lockpick') || hay.includes('巧手') || hay.includes('开锁')) return 'thieves_tools';
  if (hay.includes('alchemist') || hay.includes('bomb') || hay.includes('火油') || hay.includes('爆燃') || hay.includes('蘸')) return 'alchemist_bomb';
  if (hay.includes('grease') || hay.includes('acid') || hay.includes('poison') || hay.includes('油腻') || hay.includes('毒') || hay.includes('酸') || hay.includes('炼金')) return 'sys_alchemy_flask';
  if (hay.includes('potion') || hay.includes('elixir') || hay.includes('药')) return 'healing_potion';
  if (hay.includes('scroll') || hay.includes('卷轴') || hay.includes('奥义')) return 'sys_overskill_scroll';
  if (hay.includes('smite') || hay.includes('至圣斩') || hay.includes('圣锤')) return 'divine_smite';
  if (hay.includes('misty') || hay.includes('teleport') || hay.includes('迷踪') || hay.includes('跃迁')) return 'spell_misty_step';
  if (hay.includes('magic_missile') || hay.includes('魔法飞弹') || hay.includes('奥术飞弹')) return 'spell_magic_missile';
  if (hay.includes('arcane_shield') || hay.includes('shield_reaction') || hay.includes('shield_spell') || hay.includes('护盾术') || hay.includes('守御') || hay.includes('反制')) return 'spell_arcane_shield';
  if (hay.includes('spirit_guard') || hay.includes('灵体') || hay.includes('祝福') || hay.includes('激励')) return 'spell_spirit_guardians';
  if (hay.includes('hunters_mark') || hay.includes('猎人印记') || hay.includes('荒野形态') || hay.includes('恐狼') || hay.includes('枭熊')) return 'spell_hunters_mark';
  if (hay.includes('entangle') || hay.includes('thorn') || hay.includes('web') || hay.includes('纠缠') || hay.includes('荆棘') || hay.includes('藤') || hay.includes('蛛网')) return 'spell_entangle';
  if (hay.includes('eldritch') || hay.includes('魔能') || hay.includes('哈达')) return 'spell_eldritch_blast';
  if (hay.includes('necromancy') || hay.includes('hex') || hay.includes('chill') || hay.includes('黯蚀') || hay.includes('死灵') || hay.includes('诅咒') || hay.includes('吸血')) return 'spell_necromancy';
  if (hay.includes('shatter') || hay.includes('sleep') || hay.includes('hypnotic') || hay.includes('hold') || hay.includes('mockery') || hay.includes('粉碎') || hay.includes('音波') || hay.includes('睡眠') || hay.includes('催眠') || hay.includes('定身') || hay.includes('惑控')) return 'spell_shatter';
  if (hay.includes('heal') || hay.includes('cure') || hay.includes('restor') || hay.includes('治愈') || hay.includes('疗伤') || hay.includes('圣疗') || hay.includes('复生') || hay.includes('回气')) return 'spell_healing_lotus';
  if (hay.includes('frost') || hay.includes('ice') || hay.includes('cold') || hay.includes('霜') || hay.includes('冰') || hay.includes('寒')) return 'spell_ice_cone';
  if (hay.includes('lightning') || hay.includes('thunder') || hay.includes('雷') || hay.includes('电')) return 'spell_lightning';
  if (hay.includes('sacred_flame') || hay.includes('scorching') || hay.includes('radiant') || hay.includes('圣火') || hay.includes('灼热射线') || hay.includes('光耀') || hay.includes('导引箭')) return 'spell_sacred_flame';
  if (hay.includes('burning') || hay.includes('rage') || hay.includes('燃烧之手') || hay.includes('狂暴') || hay.includes('烈斩')) return 'flame_cleave';
  if (hay.includes('fire') || hay.includes('火') || hay.includes('焰') || hay.includes('烬')) return 'spell_fireball';
  if (hay.includes('bow') || hay.includes('ranged') || hay.includes('arrow') || hay.includes('射') || hay.includes('弓') || hay.includes('箭')) return 'ranged_bow';
  if (hay.includes('dagger') || hay.includes('sneak') || hay.includes('偷袭') || hay.includes('双匕') || hay.includes('副手') || hay.includes('刺客')) return 'twin_daggers';
  if (hay.includes('hide') || hay.includes('stealth') || hay.includes('隐') || hay.includes('潜行') || hay.includes('暗影')) return 'stealth_hood';
  if (hay.includes('shove') || hay.includes('fist') || hay.includes('monk') || hay.includes('推') || hay.includes('拳') || hay.includes('连击')) return 'gauntlet_shove';
  if (hay.includes('jump') || hay.includes('leap') || hay.includes('跃') || hay.includes('跳')) return 'winged_jump';
  if (hay.includes('dash') || hay.includes('sprint') || hay.includes('疾走') || hay.includes('冲刺')) return 'sprint_dash';
  if (hay.includes('shield') || hay.includes('disengage') || hay.includes('盾') || hay.includes('撤离') || hay.includes('格挡')) return 'shield_bash';

  return 'melee_slash';
}

export function resolveWeatherToVoxelIconId(weatherIdOrState = 'clear_sky') {
  const entry = resolveTwelveWeatherEntry(weatherIdOrState);
  switch (entry.id) {
    case 'spring_sakura':
      return 'hud_spell_nature_vines';
    case 'passing_shower':
      return 'hud_spell_ice_crystal';
    case 'thunderstorm':
      return 'hud_spell_lightning';
    case 'dense_mist':
      return 'hud_stealth_cloak_shadow';
    case 'autumn_gale':
      return 'hud_boot_sprint_dash';
    case 'blizzard':
      return 'hud_spell_ice_crystal';
    case 'volcanic_ash':
      return 'hud_spell_fireball';
    case 'mana_aurora_tide':
      return 'hud_spell_arcane_burst';
    case 'demon_solar_eclipse':
    case 'crimson_blood_rain':
      return 'hud_spell_necromancy_skull';
    case 'starfall_meteor':
      return 'hud_spell_divine_smite';
    case 'clear_sky':
    default:
      return 'hud_seasons_sun_wheel';
  }
}

export const DEFAULT_HOTBAR_9_VOXEL_ICONS = Object.freeze([
  'wpn_longsword',
  'tool_iron_pickaxe',
  'wpn_lute_instrument',
  'food_roast_red_dragon_steak',
  'item_potion_sapphire_blue',
  'dye_malachite_emerald',
  'tool_grappling_hook_rope',
  'tool_storm_oil_lantern',
  'item_wax_sealed_scroll'
]);

const DIVERSE_HOTBAR_18_DEDUP_POOL = Object.freeze([
  ...DEFAULT_HOTBAR_9_VOXEL_ICONS,
  'hud_spell_fireball',
  'hud_spell_ice_crystal',
  'hud_spell_lightning',
  'hud_defend_aegis_shield',
  'hud_gauntlet_shove',
  'wpn_longbow',
  'hud_boot_sprint_dash',
  'hud_spell_divine_smite',
  'hud_spell_healing_lotus',
  'item_potion_ruby_red',
  'item_alchemist_fire_bomb',
  'wpn_archmage_staff',
  'hud_spell_arcane_burst',
  'hud_stealth_cloak_shadow'
]);

const STARTER_GENERIC_ACTION_IDS_SET = new Set([
  'basic_melee',
  'melee_strike',
  'basic_ranged',
  'ranged_shot',
  'act_shove',
  'shove_maneuver',
  'act_dip',
  'dip_weapon',
  'act_jump',
  'jump_maneuver',
  'act_dash',
  'dash_action',
  'act_disengage',
  'disengage_action',
  'act_hide',
  'hide_action'
]);

export function resolveAbilityOrSystemToVoxelIconId(abilityOrId, fallbackKey = '') {
  if (abilityOrId && typeof abilityOrId === 'object' && abilityOrId.voxelIconId) {
    return resolveItemOrDishToVoxelIconId(abilityOrId.voxelIconId);
  }
  const actionIdRaw = String(
    typeof abilityOrId === 'object' && abilityOrId
      ? abilityOrId.id || abilityOrId.spellId || ''
      : abilityOrId || ''
  )
    .trim()
    .toLowerCase();

  const DIRECT_ACTION_TO_VOXEL_MAP = {
    basic_melee: 'wpn_longsword',
    melee_strike: 'wpn_longsword',
    basic_ranged: 'wpn_longbow',
    ranged_shot: 'wpn_longbow',
    act_shove: 'hud_gauntlet_shove',
    shove_maneuver: 'hud_gauntlet_shove',
    act_dip: 'dye_malachite_emerald',
    dip_weapon: 'dye_malachite_emerald',
    act_jump: 'tool_grappling_hook_rope',
    jump_maneuver: 'tool_grappling_hook_rope',
    act_dash: 'hud_boot_sprint_dash',
    dash_action: 'hud_boot_sprint_dash',
    act_disengage: 'hud_defend_aegis_shield',
    disengage_action: 'hud_defend_aegis_shield',
    act_hide: 'tool_storm_oil_lantern',
    hide_action: 'tool_storm_oil_lantern',
    act_second_wind: 'item_potion_ruby_red',
    ray_of_frost: 'hud_spell_ice_crystal',
    fire_bolt: 'hud_spell_fireball',
    fireball_bolt: 'hud_spell_fireball',
    burning_hands: 'item_alchemist_fire_bomb',
    scorching_ray: 'wpn_arcane_wand',
    magic_missile: 'item_wax_sealed_scroll',
    thunderwave: 'hud_spell_lightning',
    lightning_arc: 'hud_spell_lightning',
    misty_step: 'hud_spell_arcane_burst',
    shield_spell: 'arm_heraldic_iron_round_shield',
    shield_reaction: 'arm_heraldic_iron_round_shield',
    bardic_inspiration: 'wpn_lute_instrument'
  };
  if (actionIdRaw && DIRECT_ACTION_TO_VOXEL_MAP[actionIdRaw]) {
    return DIRECT_ACTION_TO_VOXEL_MAP[actionIdRaw];
  }

  const oilKey = resolveBakedOilSkillIconKey(abilityOrId);
  const OIL_TO_VOXEL_MAP = {
    melee_slash: 'wpn_longsword',
    flame_cleave: 'wpn_greatsword',
    twin_daggers: 'wpn_dagger_twin',
    ranged_bow: 'wpn_longbow',
    shield_bash: 'hud_defend_aegis_shield',
    sprint_dash: 'hud_boot_sprint_dash',
    winged_jump: 'tool_grappling_hook_rope',
    gauntlet_shove: 'hud_gauntlet_shove',
    stealth_hood: 'hud_stealth_cloak_shadow',
    divine_smite: 'hud_spell_divine_smite',
    spell_fireball: 'hud_spell_fireball',
    spell_sacred_flame: 'hud_spell_divine_smite',
    spell_ice_cone: 'hud_spell_ice_crystal',
    spell_lightning: 'hud_spell_lightning',
    spell_healing_lotus: 'hud_spell_healing_lotus',
    spell_arcane_shield: 'hud_defend_aegis_shield',
    spell_magic_missile: 'item_wax_sealed_scroll',
    spell_misty_step: 'hud_spell_arcane_burst',
    spell_shatter: 'hud_spell_lightning',
    spell_eldritch_blast: 'wpn_arcane_wand',
    spell_necromancy: 'hud_spell_necromancy_skull',
    spell_entangle: 'hud_spell_nature_vines',
    spell_hunters_mark: 'hud_spell_nature_vines',
    spell_spirit_guardians: 'hud_spell_divine_smite',
    healing_potion: 'item_potion_ruby_red',
    sys_alchemy_flask: 'item_potion_emerald_green',
    alchemist_bomb: 'item_alchemist_fire_bomb',
    thieves_tools: 'tool_lockpick_piton_kit',
    campfire_rest: 'hud_campfire_rest',
    cooking_cauldron: 'food_scorpion_mushroom_hotpot',
    fishing_rod: 'tool_bamboo_fishing_rod',
    mount_griffon_call: 'hud_boot_sprint_dash',
    labyrinth_portal: 'hud_labyrinth_stone_gate',
    sys_overskill_scroll: 'item_wax_sealed_scroll',
    sys_world_compass: 'hud_world_map_scroll',
    sys_treasure_chest: 'hud_backpack_knapsack',
    sys_guild_scroll: 'item_guild_plaque_a',
    sys_trade_scales: 'tool_merchant_balance_scales',
    sys_chronicle_tome: 'hud_chronicle_codex',
    sys_mercenary_banner: 'hud_party_banner',
    sys_seasons_wheel: 'hud_seasons_sun_wheel',
    sys_camp_tent: 'hud_campfire_rest',
    sys_turn_hourglass: 'tool_hourglass_timer',
    sys_rune_stone: 'furn_blacksmith_iron_anvil',
    sys_banquet_platter: 'food_roast_red_dragon_steak',
    sys_homestead_barn: 'food_roast_basilisk_drumstick'
  };
  const directRaw = typeof abilityOrId === 'string' ? abilityOrId.trim().toLowerCase() : '';
  if (directRaw && OIL_TO_VOXEL_MAP[directRaw]) {
    return OIL_TO_VOXEL_MAP[directRaw];
  }
  if (OIL_TO_VOXEL_MAP[oilKey] && oilKey !== 'melee_slash') {
    return OIL_TO_VOXEL_MAP[oilKey];
  }
  const resolvedFromItem = resolveItemOrDishToVoxelIconId(abilityOrId || fallbackKey);
  if (resolvedFromItem && resolvedFromItem !== 'hud_backpack_knapsack') {
    return resolvedFromItem;
  }
  return OIL_TO_VOXEL_MAP[oilKey] || 'wpn_longsword';
}

export function renderBakedAbilitySlotArtHtml(abilityOrId, size = 44, extraClass = '', overrideVoxelId = '') {
  const oilKey = resolveBakedOilSkillIconKey(abilityOrId);
  const voxelId = overrideVoxelId || resolveAbilityOrSystemToVoxelIconId(abilityOrId);
  const px = Math.max(16, Math.round(Number(size) || 44));
  const cls = extraClass ? `bg3-oil-slot-canvas v19-voxel-slot-art ${extraClass}` : 'bg3-oil-slot-canvas v19-voxel-slot-art';
  return `<span class="${cls}" data-oil-icon="${oilKey}" data-voxel-slot="${voxelId}">${renderVoxelIconImgHtml(voxelId, px, 'bg3-oil-skill-img v19-slot-voxel-img')}</span>`;
}

function renderOilSystemSigilHtml(oilKey, fallbackIcon = 'icon_crown', size = 20) {
  const voxelId = resolveAbilityOrSystemToVoxelIconId(oilKey, fallbackIcon);
  const px = Math.max(14, Math.round(Number(size) || 20));
  return `<span class="codex-oil-sigil-art v19-voxel-sigil-wrap" data-oil-sigil="${oilKey}" data-voxel-sigil="${voxelId}">${renderVoxelIconImgHtml(voxelId, px, 'codex-oil-sigil-img v19-sigil-voxel-img')}</span>`;
}

const HOSTILE_FALLBACK_PORTRAITS = [
  'foe_goblin_raider',
  'foe_hobgoblin_warlord',
  'foe_bugbear_brute',
  'foe_undead_wight',
  'foe_abyss_cultist'
];

export function resolveBakedOilPortraitKey(unitLike = {}) {
  if (!unitLike) return 'hero_high_elf_wizard';
  if (typeof unitLike === 'string') {
    if (BAKED_OIL_PORTRAITS[unitLike]) return unitLike;
    return resolveBakedOilPortraitKey({ id: unitLike, name: unitLike });
  }

  const directCandidates = [
    unitLike.oilPortraitKey,
    unitLike.bakedPortraitKey,
    unitLike.portraitKey,
    unitLike.portraitId,
    unitLike.id,
    unitLike.speciesId
  ];
  for (const cand of directCandidates) {
    if (cand && BAKED_OIL_PORTRAITS[cand]) return cand;
  }

  const rawId = String(unitLike.id || unitLike.unitId || unitLike.templateId || unitLike.speciesId || '').toLowerCase();
  const rawName = String(unitLike.name || unitLike.nameZh || unitLike.heroName || unitLike.title || '').toLowerCase();
  const rawRole = String(unitLike.role || unitLike.subtitle || unitLike.archetype || unitLike.kind || '').toLowerCase();
  const rawRace = String(unitLike.raceId || unitLike.originId || unitLike.race || unitLike.raceName || '').toLowerCase();
  const rawSubrace = String(unitLike.subraceId || '').toLowerCase();
  const rawClass = String(unitLike.classId || unitLike.className || '').toLowerCase();
  const hay = `${rawId} ${rawName} ${rawRole}`.toLowerCase();

  // 1. Mounts & Homestead Fauna / Wildlife
  if (hay.includes('griffon') || hay.includes('狮鹫')) return 'mount_royal_griffon';
  if (hay.includes('chocobo') || hay.includes('苇角鹿') || hay.includes('走鸟')) return 'mount_golden_chocobo';
  if (hay.includes('wyvern') || hay.includes('双足飞龙') || hay.includes('飞龙')) return 'mount_crimson_wyvern';
  if (hay.includes('warhorse') || hay.includes('战马') || hay.includes('骏马') || hay.includes('鞍骥')) return 'mount_armored_warhorse';
  if (hay.includes('cow') || hay.includes('cattle') || hay.includes('奶牛') || hay.includes('花斑牛')) return 'fauna_dairy_cow';
  if (hay.includes('sheep') || hay.includes('绵羊') || hay.includes('羔羊')) return 'fauna_pasture_sheep';
  if (hay.includes('stag') || hay.includes('deer') || hay.includes('赤鹿') || hay.includes('牡鹿')) return 'fauna_red_stag';

  // 2. Bosses & Monsters (checked BEFORE race/class so hostile templates never get human portraits)
  if (hay.includes('ilfang') || hay.includes('kobold') || hay.includes('伊尔方') || hay.includes('狗头人')) return 'boss_kobold_ilfang';
  if (hay.includes('gleam') || hay.includes('玻璃鳐') || hay.includes('牛头恶魔') || hay.includes('青眸恶魔')) return 'boss_gleam_eyes';
  if (hay.includes('skull_reaper') || hay.includes('骸骨猎杀者') || hay.includes('骨镰') || hay.includes('蜈蚣')) return 'boss_skull_reaper';
  if (hay.includes('ogre') || hay.includes('troll') || hay.includes('食人魔') || hay.includes('巨魔')) return 'boss_magma_ogre';
  if (hay.includes('valkyrie') || hay.includes('clockwork') || hay.includes('construct') || hay.includes('女武神') || hay.includes('发条') || hay.includes('魔像') || hay.includes('构装')) return 'boss_clockwork_valkyrie';
  if (hay.includes('vampire') || hay.includes('吸血鬼') || hay.includes('血族')) return 'boss_vampire_lord';
  if (hay.includes('lich') || hay.includes('巫妖')) return 'boss_lich_archmage';
  if (hay.includes('frost_wyrm') || hay.includes('wyrm') || hay.includes('冰龙') || hay.includes('霜龙') || hay.includes('白龙')) return 'boss_frost_wyrm';
  if (hay.includes('mimic') || hay.includes('宝箱怪') || hay.includes('拟身怪')) return 'foe_treasure_mimic';
  if (hay.includes('crab') || hay.includes('巨蟹') || hay.includes('河蟹') || hay.includes('泥蟹')) return 'foe_giant_crab';
  if (hay.includes('metal_king') || hay.includes('metal_slime') || hay.includes('金属史莱姆')) return 'foe_metal_king_slime';
  if (hay.includes('slime') || hay.includes('ooze') || hay.includes('史莱姆') || hay.includes('凝冻') || hay.includes('软泥')) return 'foe_emerald_slime';
  if (hay.includes('bugbear') || hay.includes('熊地精') || hay.includes('恐狼') || hay.includes('恶狼') || hay.includes('巨汉')) return 'foe_bugbear_brute';
  if (hay.includes('hobgoblin') || hay.includes('大地精') || hay.includes('督军')) return 'foe_hobgoblin_warlord';
  if (hay.includes('goblin') || hay.includes('地精')) return 'foe_goblin_raider';
  if (hay.includes('wight') || hay.includes('undead') || hay.includes('skeleton') || hay.includes('zombie') || hay.includes('尸妖') || hay.includes('骷髅') || hay.includes('亡灵') || hay.includes('骸骨')) return 'foe_undead_wight';
  if (hay.includes('cultist') || hay.includes('裂冠') || hay.includes('秘铸') || hay.includes('水银') || hay.includes('狂信') || hay.includes('邪教') || hay.includes('劫匪') || hay.includes('私兵') || hay.includes('强盗')) return 'foe_abyss_cultist';

  const isHostile = Boolean(
    unitLike.isEnemy ||
      unitLike.isHostile ||
      unitLike.hostile ||
      unitLike.faction === 'hostile' ||
      unitLike.team === 'enemy'
  );
  if (isHostile) {
    let hash = 0;
    for (let i = 0; i < hay.length; i++) hash = (hash * 31 + hay.charCodeAt(i)) >>> 0;
    return HOSTILE_FALLBACK_PORTRAITS[hash % HOSTILE_FALLBACK_PORTRAITS.length];
  }

  // 3. Named Companions & Town / Guild NPCs
  if (hay.includes('alicia') || hay.includes('艾莉西亚') || hay.includes('看板娘') || hay.includes('接待员')) return 'npc_guild_alicia';
  if (hay.includes('reinhardt') || hay.includes('雷恩哈特') || hay.includes('总会长')) return 'npc_guildmaster_reinhardt';
  if (hay.includes('balto') || hay.includes('巴尔托') || hay.includes('总厨') || hay.includes('厨师')) return 'npc_chef_balto';
  if (hay.includes('kallen') || hay.includes('凯伦') || hay.includes('凯兰')) return 'hero_human_paladin';
  if (hay.includes('thorin') || hay.includes('索林')) return 'hero_dwarf_ranger';
  if (hay.includes('lyra') || hay.includes('莱拉')) return rawRace.includes('tiefling') ? 'hero_tiefling_warlock' : 'hero_aasimar_cleric';
  if (hay.includes('serina') || hay.includes('瑟琳娜')) return 'hero_high_elf_wizard';
  if (hay.includes('velora') || hay.includes('薇洛拉')) return 'hero_human_sorceress';
  if (hay.includes('blacksmith') || hay.includes('铁匠') || hay.includes('锻造')) return 'npc_blacksmith';
  if (hay.includes('merchant') || hay.includes('trader') || hay.includes('行商') || hay.includes('商贾') || hay.includes('洛伦佐') || hay.includes('掌柜')) return 'npc_merchant_lord';
  if (hay.includes('farmer') || hay.includes('homestead') || hay.includes('农') || hay.includes('磨坊') || hay.includes('牧羊') || hay.includes('麦穗') || hay.includes('朵拉')) return 'npc_homestead_farmer';
  if (hay.includes('guard') || hay.includes('卫兵') || hay.includes('哨兵') || hay.includes('守备') || hay.includes('卫队长')) return 'npc_city_guard';
  if (hay.includes('scholar') || hay.includes('abbey') || hay.includes('修道院') || hay.includes('学者') || hay.includes('录事') || hay.includes('司祭') || hay.includes('修女')) return 'npc_abbey_scholar';

  // 4. Playable Races (12) x Classes (12) Intelligent Matrix
  const raceHay = `${rawRace} ${rawSubrace}`;
  const clsHay = `${rawClass} ${rawRole}`;

  if (raceHay.includes('dragonborn') || raceHay.includes('龙裔')) return 'hero_dragonborn_fighter';
  if (raceHay.includes('tiefling') || raceHay.includes('提夫林')) return 'hero_tiefling_warlock';
  if (raceHay.includes('drow') || raceHay.includes('卓尔')) return 'hero_drow_rogue';
  if (raceHay.includes('half_orc') || raceHay.includes('halforc') || raceHay.includes('半兽人')) return 'hero_halforc_barbarian';
  if (raceHay.includes('dwarf') || raceHay.includes('矮人')) return 'hero_dwarf_ranger';
  if (raceHay.includes('halfling') || raceHay.includes('半身人')) return 'hero_halfling_bard';
  if (raceHay.includes('gnome') || raceHay.includes('侏儒')) return 'hero_gnome_artificer';
  if (raceHay.includes('aasimar') || raceHay.includes('阿斯莫')) return 'hero_aasimar_cleric';
  if (raceHay.includes('tabaxi') || raceHay.includes('猫人')) return 'hero_tabaxi_scout';
  if (raceHay.includes('gith') || raceHay.includes('goliath') || raceHay.includes('吉斯') || raceHay.includes('歌利亚')) return 'hero_goliath_monk';
  if (raceHay.includes('wood_elf') || raceHay.includes('woodelf') || raceHay.includes('木精灵')) return 'hero_woodelf_druid';

  if (raceHay.includes('half_elf') || raceHay.includes('halfelf') || raceHay.includes('半精灵')) {
    if (clsHay.includes('wizard') || clsHay.includes('法师')) return 'hero_high_elf_wizard';
    if (clsHay.includes('sorcer') || clsHay.includes('术士')) return 'hero_human_sorceress';
    if (clsHay.includes('cleric') || clsHay.includes('牧师')) return 'hero_aasimar_cleric';
    if (clsHay.includes('druid') || clsHay.includes('德鲁伊')) return 'hero_woodelf_druid';
    if (clsHay.includes('rogue') || clsHay.includes('游荡')) return 'hero_drow_rogue';
    return 'hero_halfelf_duelist';
  }

  if (raceHay.includes('elf') || raceHay.includes('精灵')) {
    if (clsHay.includes('druid') || clsHay.includes('德鲁伊')) return 'hero_woodelf_druid';
    if (clsHay.includes('rogue') || clsHay.includes('游荡')) return 'hero_drow_rogue';
    if (clsHay.includes('bard') || clsHay.includes('ranger') || clsHay.includes('游侠') || clsHay.includes('诗人')) return 'hero_halfelf_duelist';
    return 'hero_high_elf_wizard';
  }

  if (clsHay.includes('wizard') || clsHay.includes('法师')) return 'hero_high_elf_wizard';
  if (clsHay.includes('paladin') || clsHay.includes('圣武士')) return 'hero_human_paladin';
  if (clsHay.includes('fighter') || clsHay.includes('战士') || clsHay.includes('佣兵')) return 'hero_human_mercenary';
  if (clsHay.includes('ranger') || clsHay.includes('游侠')) return 'hero_dwarf_ranger';
  if (clsHay.includes('cleric') || clsHay.includes('牧师')) return 'hero_aasimar_cleric';
  if (clsHay.includes('warlock') || clsHay.includes('邪术师')) return 'hero_tiefling_warlock';
  if (clsHay.includes('rogue') || clsHay.includes('游荡')) return 'hero_drow_rogue';
  if (clsHay.includes('barbarian') || clsHay.includes('野蛮人')) return 'hero_halforc_barbarian';
  if (clsHay.includes('bard') || clsHay.includes('诗人')) return 'hero_halfling_bard';
  if (clsHay.includes('druid') || clsHay.includes('德鲁伊')) return 'hero_woodelf_druid';
  if (clsHay.includes('monk') || clsHay.includes('武僧')) return 'hero_goliath_monk';
  if (clsHay.includes('sorcer') || clsHay.includes('术士')) return 'hero_human_sorceress';
  if (clsHay.includes('artificer') || clsHay.includes('奇械')) return 'hero_gnome_artificer';

  if (hay.includes('艾尔文') || hay.includes('elwyn')) return 'hero_high_elf_wizard';
  return 'hero_human_paladin';
}

export function resolveUnitOilPortraitDataUrl(unitLike = {}) {
  const oilKey = resolveBakedOilPortraitKey(unitLike);
  const bakedFallback = BAKED_OIL_PORTRAITS?.[oilKey] || BAKED_OIL_PORTRAITS?.hero_high_elf_wizard || '';

  if (typeof getUnitPortraitDataUrl === 'function') {
    try {
      const candidate = getUnitPortraitDataUrl(unitLike);
      if (
        typeof candidate === 'string' &&
        (KNOWN_BAKED_PORTRAIT_URLS.has(candidate) || candidate.startsWith('data:image/webp;base64,'))
      ) {
        return candidate;
      }
    } catch (_err) {
      // Fallback directly to baked oil portrait
    }
  }
  return bakedFallback;
}

export function renderOilPortraitImgHtml(subject = {}, extraClass = '', altText = '') {
  const src = resolveUnitOilPortraitDataUrl(subject);
  if (!src) return renderPortraitImgHtml(subject, extraClass, altText);
  const cls = extraClass
    ? `crpg-portrait-bust crpg-oil-portrait-img ${extraClass}`
    : 'crpg-portrait-bust crpg-oil-portrait-img';
  const alt = escapeHtml(altText || subject?.name || subject?.nameZh || '');
  return `<img src="${src}" class="${cls}" alt="${alt}" draggable="false" />`;
}

const SYSTEM_SIGIL_TOOLTIP_CATALOG = {
  wave8_codex: {
    oilKey: 'sys_guild_scroll',
    title: '行旅手札',
    hotkey: 'N',
    category: '行者、手札与领地',
    desc: '翻阅行者名册与传家匣、亲历手札笔记、器物铭刻及领地访客权限。'
  },
  labyrinth: {
    oilKey: 'labyrinth_portal',
    title: '迷宫星界转移门',
    hotkey: 'U',
    category: '深井百层裂隙',
    desc: '开启随机层域石门试炼，挑战多管血槽迷宫首领并夺取传说铭纹遗物。'
  },
  mount: {
    oilKey: 'mount_griffon_call',
    title: '皇家马厩与飞骑鞍库',
    hotkey: 'V',
    category: '陆空双栖坐骑调遣',
    desc: '召唤皇家狮鹫、苇角鹿、双足飞龙或披甲战马，支持跨山越涧高空滑翔。'
  },
  homestead: {
    oilKey: 'sys_homestead_barn',
    title: '向阳河湾田园农庄',
    hotkey: 'H',
    category: '农耕轮作与畜牧工坊',
    desc: '打理四季灵田、照料花斑奶牛与牧场绵羊，酿造陈年精酿与干酪补给。'
  },
  encounter: {
    oilKey: 'sys_overskill_scroll',
    title: '动态奇遇与口传奥义',
    hotkey: 'E',
    category: '四国兴衰与剑技秘卷',
    desc: '审阅四国商路态势、处置突发领地奇遇并参悟口传剑技奥义。'
  },
  guild: {
    oilKey: 'sys_guild_scroll',
    title: '灰星冒险者公会总堂',
    hotkey: 'G',
    category: '火漆悬赏与阶级晋升',
    desc: '揭取讨伐、采集与垂钓委托，核销公会功绩晋升黑铁至秘银阶级并雇佣随行佣兵。'
  },
  trade: {
    oilKey: 'sys_trade_scales',
    title: '十二区域行商与炼金',
    hotkey: 'T',
    category: '跨镇套利与符文镶嵌',
    desc: '洞察十二聚落物价潮汐，调度商队贸易、蒸馏翡翠灵药并锻打绯红符文石。'
  },
  cooking: {
    oilKey: 'cooking_cauldron',
    title: '营火铸铁慢炖料理台',
    hotkey: 'K',
    category: '垂钓渔获与三道式盛宴',
    desc: '将河畔渔获与农庄鲜材投入大铁锅烹制盛宴，赋予全队持久饱腹战斗赐福。'
  },
  map: {
    oilKey: 'sys_world_compass',
    title: '四国十八聚落大舆图',
    hotkey: 'M',
    category: '势力疆域与驿道速行',
    desc: '俯瞰十八座边疆聚落、十方派系领地与行商路线，点击已解锁路标快速跋涉。'
  },
  deduction: {
    oilKey: 'sys_chronicle_tome',
    title: '编年手札与三曜推演',
    hotkey: 'J',
    category: '物证串联与网状任务',
    desc: '翻阅主支线任务编年、十方势力声望阶级，并在星盘上串联三曜物证揭破真凶。'
  },
  inventory: {
    oilKey: 'sys_treasure_chest',
    title: '行囊秘宝与余烬铁砧',
    hotkey: 'I',
    category: '披挂词缀与秘银重铸',
    desc: '检视队伍四槽披挂套装、饮用药剂卷轴，并在矮人铁砧上消耗秘银淬火兵刃。'
  },
  character: {
    oilKey: 'sys_mercenary_banner',
    title: '道途专长与荣光勋章',
    hotkey: 'C',
    category: '六维属性与典籍书架',
    desc: '研习五版战斗与奥术专长、品读双页边疆古籍原典并检阅战役成就勋章。'
  },
  season_weather: {
    oilKey: 'sys_seasons_wheel',
    title: '四时星盘天象仪',
    hotkey: 'W',
    category: '春夏秋冬与八态天象',
    desc: '观测并推演四时节令与晴雨霜雪八态天象，掌控元素地表与生态垂钓加成。'
  },
  rest: {
    oilKey: 'sys_camp_tent',
    title: '峡谷营地调息短休',
    hotkey: 'R',
    category: '生命骰包扎与契约复苏',
    desc: '在避风处点燃篝火短休整备，投掷生命骰抚平创伤并恢复短休战技与契约环位。'
  },
  settings: {
    oilKey: 'sys_turn_hourglass',
    title: '旅途卷宗与营地设置',
    hotkey: 'Esc',
    category: '战术难度、长休与存档',
    desc: '调整四档战役难度、光影画质、音频开关、性能微标 [F3]，或扎营长休与铭刻存档。'
  }
};

function escapeHtml(str) {
  return cleanText(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sanitizeInlineSvg(svgStr, fallbackIcon = 'icon_crown', size = 48) {
  const cleaned = cleanText(svgStr || '').trim();
  if (cleaned.startsWith('<svg') && cleaned.endsWith('</svg>') && !/<script/i.test(cleaned)) {
    return cleaned;
  }
  return svgIcon(fallbackIcon, size);
}

const ROMAN_LEVELS = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const MAX_COMBAT_LOG_ENTRIES = 30;
const ABILITY_ORDER = [
  { key: 'STR', label: '力量 STR' },
  { key: 'DEX', label: '敏捷 DEX' },
  { key: 'CON', label: '体质 CON' },
  { key: 'INT', label: '智力 INT' },
  { key: 'WIS', label: '感知 WIS' },
  { key: 'CHA', label: '魅力 CHA' }
];

/* 12 Playable Races (+ Subraces) Default Catalog */
const DEFAULT_ORIGINS = [
  {
    id: 'human',
    name: '边疆灰裔人类',
    desc: '全属性均衡，外交游说与行军适应力出众',
    icon: 'icon_crown',
    subraces: [
      { id: 'heartlands_human', name: '河谷拓荒民', desc: '额外精通运动，短休额外恢复 +2 生命值' },
      { id: 'cormyr_noble_human', name: '科米尔旧贵胄', desc: '精通游说与历史，交涉检定享名门礼遇' }
    ]
  },
  {
    id: 'high_elf',
    name: '碎月精灵',
    desc: '敏锐感官、免疫魔法睡眠与天生以太亲和',
    icon: 'icon_eye',
    subraces: [
      { id: 'moon_high_elf', name: '银月高等精灵', desc: '习得额外塑能戏法，奥术推演检定 +1' },
      { id: 'mist_wood_elf', name: '迷雾木精灵', desc: '基础移动速度 +1.5m，林地轻度遮蔽即可隐蔽' }
    ]
  },
  {
    id: 'shield_dwarf',
    name: '黑铁矮人',
    desc: '坚韧体魄与古矿脉石工直觉，毒素伤害减半',
    icon: 'icon_anvil',
    subraces: [
      { id: 'north_shield_dwarf', name: '北境盾矮人', desc: '中重甲披挂熟练，对抗推撞位移具天然稳固' },
      { id: 'forge_gold_dwarf', name: '熔炉金矮人', desc: '每级额外 +1 生命上限，铁砧淬火耗材减免' }
    ]
  },
  {
    id: 'tiefling',
    name: '裂隙提夫林',
    desc: '流淌远古余烬血脉，火焰抗性与炼狱威压',
    icon: 'icon_fireball',
    subraces: [
      { id: 'asmodeus_tiefling', name: '阿斯莫德斯血裔', desc: '天生掌握奇术与炼狱叱喝受击反应' },
      { id: 'zariel_tiefling', name: '凛焰扎瑞尔血裔', desc: '近战斩击蕴含怒焰，威吓检定额外加成' }
    ]
  },
  {
    id: 'half_elf',
    name: '双裔半精灵',
    desc: '兼具人类机敏与精灵魅惑抗性，双技能博学',
    icon: 'icon_scroll',
    subraces: [
      { id: 'envoy_half_elf', name: '行会特使半精灵', desc: '游说与洞悉并重，十派声望获取小幅提升' },
      { id: 'scout_half_elf', name: '峡谷巡游半精灵', desc: '轻捷步法与敏锐察觉，先攻检定更为迅捷' }
    ]
  },
  {
    id: 'halfling',
    name: '河湾半身人',
    desc: '天生幸运可重掷大失败自然 1，无惧威慑恐慌',
    icon: 'icon_boot',
    subraces: [
      { id: 'lightfoot_halfling', name: '轻足半身人', desc: '可借体型较自身高大的盟友身侧灵巧隐蔽' },
      { id: 'stout_halfling', name: '粗壮半身人', desc: '承袭矮人般耐毒体质，毒素豁免享有优势' }
    ]
  },
  {
    id: 'dragonborn',
    name: '古誓龙裔',
    desc: '披覆龙鳞吐息元素烈流，兼具对应元素抗性',
    icon: 'icon_fireball',
    subraces: [
      { id: 'brass_dragonborn', name: '赤铜焰息龙裔', desc: '喷吐扇形炽焰吐息，火焰伤害抗性' },
      { id: 'silver_dragonborn', name: '银霜寒息龙裔', desc: '喷吐凛冬寒霜吐息，寒冷伤害抗性' }
    ]
  },
  {
    id: 'gnome',
    name: '秘械侏儒',
    desc: '侏儒狡黠令智力、感知、魅力对抗魔法豁免获优势',
    icon: 'icon_gear',
    subraces: [
      { id: 'rock_gnome', name: '岩居工匠侏儒', desc: '精通发条机关与炼金残渣辨识，调查双倍熟练' },
      { id: 'forest_gnome', name: '幽林幻术侏儒', desc: '天生通晓次级幻影与林间细小兽语' }
    ]
  },
  {
    id: 'half_orc',
    name: '灰荒半兽人',
    desc: '坚毅不屈可在归零时锁血 1 点，近战暴击额外凶蛮',
    icon: 'icon_sword',
    subraces: [
      { id: 'scarred_vanguard', name: '战痕先锋血裔', desc: '凶蛮重击额外追加一粒武器伤害骰' },
      { id: 'ironjaw_tracker', name: '铁颚荒野猎裔', desc: '威吓与生存精通，短距冲锋更具压迫力' }
    ]
  },
  {
    id: 'drow',
    name: '幽暗卓尔',
    desc: '上级黑暗视觉与卓尔秘术，习惯在无光深渊猎杀',
    icon: 'icon_hide',
    subraces: [
      { id: 'seldarine_drow', name: '席尔德琳流亡裔', desc: '挣脱蛛后教条，洞悉与妖火术运用娴熟' },
      { id: 'underdark_stalker', name: '幽暗裂谷暗行裔', desc: '刺剑与手弩双精，阴影伏击命中率提升' }
    ]
  },
  {
    id: 'githyanki',
    name: '悬渡崖行裔',
    desc: '习自悬渡海崖银剑卫队的跃迁步法与中甲巨剑武艺',
    icon: 'icon_misty',
    subraces: [
      { id: 'astral_knight_gith', name: '银剑征伐武士', desc: '中甲与巨剑熟练，近战破阵刚猛果决' },
      { id: 'psionic_wayfarer_gith', name: '星界灵能行者', desc: '灵能跳跃距离倍增，高台机动无视断崖' }
    ]
  },
  {
    id: 'aasimar',
    name: '坠辉阿斯莫',
    desc: '兼具黯蚀与光耀双重抗性，掌心可抚愈创伤',
    icon: 'icon_chalice',
    subraces: [
      { id: 'protector_aasimar', name: '守望辉光阿斯莫', desc: '展开虚幻辉翼，攻击附加额外光耀伤害' },
      { id: 'fallen_aasimar', name: '陨翼天罚阿斯莫', desc: '释放震慑周遭敌军的幽影威仪与黯蚀惩戒' }
    ]
  }
];

/* 12 Canonical D&D 5e Classes (+ Subclasses) Default Catalog */
const DEFAULT_CLASSES = [
  {
    id: 'fighter',
    name: '战士 Fighter',
    desc: '生命骰 D10 | 回气、动作如潮与前线全甲精通',
    icon: 'icon_sword',
    stats: 'STR 16 | CON 15 | DEX 13',
    subclasses: [
      { id: 'battle_master', name: '战斗大师', desc: '掌控卓越骰：推撞破阵、威慑重击与精准反击' },
      { id: 'eldritch_knight', name: '奥法骑士', desc: '剑刃交织防护与塑能一环法术，常驻护盾术反应' }
    ]
  },
  {
    id: 'wizard',
    name: '法师 Wizard',
    desc: '生命骰 D6 | 抄录卷轴、塑能轰炸与元素地表连锁',
    icon: 'icon_fireball',
    stats: 'INT 17 | DEX 14 | CON 14',
    subclasses: [
      { id: 'school_evocation', name: '塑能学派', desc: '塑形法术保护友军免受火球与雷鸣波误伤' },
      { id: 'school_abjuration', name: '防护学派', desc: '编织奥术守御护盾，吸收伤害并稳固专注' }
    ]
  },
  {
    id: 'ranger',
    name: '游侠 Ranger',
    desc: '生命骰 D10 | 高地狙击、猎人印记与钉足箭术',
    icon: 'icon_bow',
    stats: 'DEX 16 | WIS 14 | CON 14',
    subclasses: [
      { id: 'gloom_stalker', name: '幽域追踪者', desc: '首回合先攻爆发额外一击，阴影中难以被察觉' },
      { id: 'hunter_conclave', name: '猎人结社', desc: '巨像屠夫专精，对受伤强敌稳定追加穿刺重创' }
    ]
  },
  {
    id: 'cleric',
    name: '牧师 Cleric',
    desc: '生命骰 D8 | 治愈真言、导引箭与灵体卫士结界',
    icon: 'icon_chalice',
    stats: 'WIS 16 | CON 14 | STR 14',
    subclasses: [
      { id: 'light_domain', name: '光明领域', desc: '守御闪光令袭击者劣势，兼修炽烈火焰神术' },
      { id: 'life_domain', name: '生命领域', desc: '重甲披挂与最高效苏生治疗额外加成' }
    ]
  },
  {
    id: 'rogue',
    name: '游荡者 Rogue',
    desc: '生命骰 D8 | 灵巧动作附赠冲刺隐蔽与致命偷袭',
    icon: 'icon_hide',
    stats: 'DEX 17 | INT 13 | CHA 12',
    subclasses: [
      { id: 'thief_archetype', name: '盗贼', desc: '快手赋予额外附赠动作，高处攀跃坠落减伤' },
      { id: 'arcane_trickster', name: '诡术师', desc: '融汇幻术与法师之手，暗锁机关与奇袭兼修' }
    ]
  },
  {
    id: 'warlock',
    name: '邪术师 Warlock',
    desc: '生命骰 D8 | 魔能爆击退坠崖与短休契约环位',
    icon: 'icon_eldritch',
    stats: 'CHA 17 | CON 14 | DEX 14',
    subclasses: [
      { id: 'fiend_patron', name: '邪魔宗主', desc: '击倒敌人汲取黑焰临时生命，兼修火球威能' },
      { id: 'great_old_one', name: '旧日支配者', desc: '魔能暴击震慑心智，心灵低语洞穿谎言' }
    ]
  },
  {
    id: 'paladin',
    name: '圣武士 Paladin',
    desc: '生命骰 D10 | 至圣斩光耀爆发、圣疗与守护灵光',
    icon: 'icon_shield',
    stats: 'STR 16 | CHA 15 | CON 14',
    subclasses: [
      { id: 'oath_devotion', name: '奉献之誓', desc: '神圣武器灌注魅力命中加值，庇护全队免受魅惑' },
      { id: 'oath_vengeance', name: '复仇之誓', desc: '仇敌誓言锁定首领获持续攻击优势与迷踪追猎' }
    ]
  },
  {
    id: 'barbarian',
    name: '野蛮人 Barbarian',
    desc: '生命骰 D12 | 狂暴物理减半、鲁莽攻击与怪力推撞',
    icon: 'icon_anvil',
    stats: 'STR 17 | CON 16 | DEX 13',
    subclasses: [
      { id: 'path_berserker', name: '狂战士道途', desc: '狂怒期间可以附赠动作挥出狂暴追加劈砍' },
      { id: 'path_wildheart', name: '荒野兽心道途', desc: '熊灵图腾赋予除心灵外全元素与物理伤害抗性' }
    ]
  },
  {
    id: 'bard',
    name: '吟游诗人 Bard',
    desc: '生命骰 D8 | 诗人激励骰、万事通与惑控音律',
    icon: 'icon_scroll',
    stats: 'CHA 17 | DEX 14 | CON 13',
    subclasses: [
      { id: 'college_lore', name: '逸闻学院', desc: '恶言切磋削弱敌方命中检定，跨职博采奥术秘典' },
      { id: 'college_swords', name: '剑刃学院', desc: '挥洒防御或击退剑舞，将激励骰化作刀锋攻防' }
    ]
  },
  {
    id: 'druid',
    name: '德鲁伊 Druid',
    desc: '生命骰 D8 | 荒野形态化兽、纠缠藤蔓与雷霆地脉',
    icon: 'icon_camp',
    stats: 'WIS 17 | CON 14 | DEX 13',
    subclasses: [
      { id: 'circle_moon', name: '月亮结社', desc: '附赠动作瞬化巨狼或棕熊形态投入近身搏杀' },
      { id: 'circle_land', name: '大地结社', desc: '短休自然复苏法术位，掌控山岳闪电与冰霜地形' }
    ]
  },
  {
    id: 'monk',
    name: '武僧 Monk',
    desc: '生命骰 D8 | 疾风连击、震慑拳控场与无甲神速',
    icon: 'icon_jump',
    stats: 'DEX 17 | WIS 15 | CON 13',
    subclasses: [
      { id: 'way_open_hand', name: '散打宗', desc: '疾风连击可将强敌击倒在地或轰退数米坠下高崖' },
      { id: 'way_shadow', name: '暗影宗', desc: '借阴影瞬步切入后排，沉默结界封锁敌方法师' }
    ]
  },
  {
    id: 'sorcerer',
    name: '术士 Sorcerer',
    desc: '生命骰 D6 | 超魔双发/瞬发奥术与天生体质豁免熟练',
    icon: 'icon_lightning',
    stats: 'CHA 17 | CON 15 | DEX 13',
    subclasses: [
      { id: 'draconic_bloodline', name: '龙族血脉', desc: '龙鳞天护基础 AC 13，本源元素法术威力倍增' },
      { id: 'wild_magic', name: '狂野魔法', desc: '命运潮涌扭转检定劣势，迸发不可测以太波澜' }
    ]
  }
];

const DEFAULT_RELICS = [
  { id: 'relic_prism', name: '微光星界棱镜', desc: '靠近古代碑文时折射隐秘波纹（奥术推演线索感应）', icon: 'icon_eldritch' },
  { id: 'relic_compass', name: '温热骨雕罗盘', desc: '指针永远偏向峡谷暗河深处的地脉裂口', icon: 'icon_recenter' },
  { id: 'relic_watch', name: '裂纹灰烬怀表', desc: '停在冬至弑君之夜的子时，短休时额外恢复少许精力', icon: 'icon_hourglass' },
  { id: 'relic_seal', name: '无字黑铁圣契', desc: '审判庭与边疆佣兵皆对其暗怀忌惮（交涉检定加持）', icon: 'icon_scroll' }
];

const DEFAULT_TEN_FACTIONS = [
  { id: 'silver_inquisition', name: '白银黎明审判庭', standing: 18, icon: 'icon_shield', desc: '主张铁腕封印深渊裂隙与一切逆铭遗物', perks: [{ threshold: 20, label: '哨卡免检通行' }, { threshold: 45, label: '审判圣银补给八五折' }] },
  { id: 'wayfarer_guild', name: '长湾行商与冷铁盟', standing: 26, icon: 'icon_anvil', desc: '掌控峡谷水车驿路、冷铁矿脉与行商车队', perks: [{ threshold: 20, label: '四镇行商九折优待' }, { threshold: 45, label: '铁砧大师稀有图纸' }] },
  { id: 'arcane_conclave', name: '紫微星秘术议会', standing: 22, icon: 'icon_eldritch', desc: '致力于解析古王朝魔网几何与高环法术残卷', perks: [{ threshold: 20, label: '高环抄卷墨资减免' }, { threshold: 45, label: '三环秘传法术卷轴库' }] },
  { id: 'thorn_wardens', name: '荆棘冠荒野守望', standing: 32, icon: 'icon_camp', desc: '守护霜松林海、古老地脉与边疆流民聚落', perks: [{ threshold: 20, label: '林间密道快速跋涉' }, { threshold: 45, label: '荒野草药短休增益' }] },
  { id: 'black_iron_hounds', name: '黑铁战犬佣兵团', standing: 8, icon: 'icon_sword', desc: '扼守南北关隘吊桥与重装攻城军械贸易', perks: [{ threshold: 20, label: '佣兵重甲军械库开放' }, { threshold: 45, label: '关隘护卫火力驰援' }] },
  { id: 'sunken_bell_abbey', name: '沉钟守夜修道院', standing: 24, icon: 'icon_chalice', desc: '在灰烬烛火间抄录古卷、看护边疆伤患的苦修会', perks: [{ threshold: 20, label: '修道院圣水与苏生祝祷' }, { threshold: 45, label: '守夜圣契抗黯蚀加持' }] },
  { id: 'ravencrown_council', name: '鸦冠高城执政厅', standing: 12, icon: 'icon_crown', desc: '统筹高城税赋、城防弩炮与王都驿道公文', perks: [{ threshold: 20, label: '高城内环宅邸通行证' }, { threshold: 45, label: '执政厅悬赏赏金上浮' }] },
  { id: 'deepvein_miners', name: '深脉矮人矿工公所', standing: 15, icon: 'icon_pack', desc: '世代开采北峡生冷铁与秘银原石的匠人同盟', perks: [{ threshold: 20, label: '每幕额外秘银矿锭配额' }, { threshold: 45, label: '矮人符文重铸暴击加成' }] },
  { id: 'shadow_ferrymen', name: '雾渡暗巷摆渡人', standing: 4, icon: 'icon_hide', desc: '游走于地下暗渠、走私码头与黑市密报网之间', perks: [{ threshold: 20, label: '销赃与暗渠捷径开启' }, { threshold: 45, label: '幕后密谋线报优先截获' }] },
  { id: 'cinder_cult_remnant', name: '裂冠秘铸司残党', standing: -45, icon: 'icon_skull', desc: '暗中搜集逆铭楔子、企图重燃深渊魂炉的敌对教派', perks: [{ threshold: 20, label: '伪装潜入内环祭坛' }] }
];

const DEFAULT_EIGHTEEN_SETTLEMENTS = [
  { idx: 0, id: 'anchor_mill_gorge', name: '碎石水车峡谷驿', worldX: 0, worldZ: 0, faction: 'wayfarer_guild', unlocked: true },
  { idx: 1, id: 'anchor_high_town', name: '鸦冠设防边城', worldX: 170, worldZ: -95, faction: 'ravencrown_council', unlocked: true },
  { idx: 2, id: 'anchor_sunken_abbey', name: '沉钟修道院遗迹', worldX: -152, worldZ: 123, faction: 'sunken_bell_abbey', unlocked: true },
  { idx: 3, id: 'anchor_goblin_watch', name: '断桥地精哨卡', worldX: -109, worldZ: -89, faction: 'thorn_wardens', unlocked: true },
  { idx: 4, id: 'anchor_faction_keep', name: '白银守望军塞', worldX: 146, worldZ: 137, faction: 'silver_inquisition', unlocked: true },
  { idx: 5, id: 'anchor_abyss_cathedral', name: '裂冠深渊圣堂', worldX: -18, worldZ: -315, faction: 'cinder_cult_remnant', unlocked: false },
  { idx: 6, id: 'settlement_greyhaven_port', name: '灰港河湾渡镇', worldX: -245, worldZ: 45, faction: 'shadow_ferrymen', unlocked: true },
  { idx: 7, id: 'settlement_copperanvil_hold', name: '铜砧矮人矿业山城', worldX: -220, worldZ: -195, faction: 'deepvein_miners', unlocked: true },
  { idx: 8, id: 'settlement_goldensheaf_hamlet', name: '风车麦浪农庄聚落', worldX: 95, worldZ: 185, faction: 'wayfarer_guild', unlocked: true },
  { idx: 9, id: 'settlement_starfall_observatory', name: '星陨观星高塔', worldX: 265, worldZ: -210, faction: 'arcane_conclave', unlocked: true },
  { idx: 10, id: 'settlement_emerald_grove', name: '翠环德鲁伊林间圣所', worldX: 235, worldZ: 35, faction: 'thorn_wardens', unlocked: true },
  { idx: 11, id: 'settlement_myconid_grotto', name: '幽暗天坑蕈人聚落', worldX: -75, worldZ: 235, faction: 'shadow_ferrymen', unlocked: true },
  { idx: 12, id: 'dungeon_ironthorn_tollgate', name: '铁荆棘税关吊桥堡', worldX: 75, worldZ: -135, faction: 'black_iron_hounds', unlocked: true },
  { idx: 13, id: 'dungeon_blackwake_cove', name: '黑帆走私者水洞', worldX: -295, worldZ: 165, faction: 'shadow_ferrymen', unlocked: true },
  { idx: 14, id: 'dungeon_shattered_barrow', name: '古战场断剑冢', worldX: 35, worldZ: -205, faction: 'black_iron_hounds', unlocked: true },
  { idx: 15, id: 'dungeon_duergar_foundry', name: '灰矮人地下熔炉哨站', worldX: -165, worldZ: -255, faction: 'deepvein_miners', unlocked: true },
  { idx: 16, id: 'dungeon_frostridge_crag', name: '霜脊巨魔冰窟', worldX: 185, worldZ: -285, faction: 'thorn_wardens', unlocked: true },
  { idx: 17, id: 'dungeon_inquisitor_gaol', name: '废弃审判庭黑狱', worldX: 255, worldZ: 195, faction: 'silver_inquisition', unlocked: false }
];

const DEFAULT_FEATS = [
  { id: 'war_caster', name: '战地施法者 War Caster', icon: 'icon_eldritch', desc: '维持专注体质豁免获优势；借机攻击可改用反应释放戏法。' },
  { id: 'sharpshooter', name: '神射手 Sharpshooter', icon: 'icon_bow', desc: '远程射击完全忽略低地仰射劣势，且每次远程武器命中伤害 +4。' },
  { id: 'great_weapon_master', name: '巨武器大师 Great Weapon Master', icon: 'icon_sword', desc: '双手重武暴击或击倒敌人时可附赠追加一击，重劈附加 +5 伤害。' },
  { id: 'alert', name: '警觉 Alert', icon: 'icon_eye', desc: '先攻检定常驻 +5，且绝不会在荒野伏击中陷入受惊状态。' },
  { id: 'tough', name: '坚韧 Tough', icon: 'icon_shield', desc: '身经百战的血肉之躯，每个角色等级额外提升 +2 最大生命值。' },
  { id: 'magic_initiate', name: '奥术学徒 Magic Initiate', icon: 'icon_fireball', desc: '跨道途习得两道塑能戏法与一道每日免费施展的一环秘术。' }
];

const DEFAULT_LORE_BOOKS = [
  {
    id: 'book_winter_regicide',
    title: '《冬至夜沉钟录（残卷）》',
    author: '沉钟修道院 盲眼录事',
    location: '碎石水车峡谷驿',
    pages: [
      '永叹历六百一十二年冬至，北境风雪封死鸦冠高城三道城门。子时三刻，镇渊铁冠自王座厅无声坠入地下暗河，七座青铜水车同夜逆转。世人皆传叛军弑君夺冠，然水车轴承内壁的逆铭编号却指向王室秘铸司自身。',
      '凡生冷铁经水银导流脂淬洗者，皆可作破界楔子钉入古神锁链。若旅人于河床拾得泛银冷光之矿渣，切勿投炉融毁——唯有集齐三曜铁证，方能在星盘上照出执锤真凶之名。'
    ]
  },
  {
    id: 'book_tactical_elevation',
    title: '《长湾断崖用兵纪要》',
    author: '灰旗卫队长 凯兰·断誓批注',
    location: '霜松断崖哨塔',
    pages: [
      '峡谷交锋，地势重于甲胄。凡占据高出敌军二米以上之石拱横梁或栈道者，羽箭与奥术射线皆得居高临下之利（命中检定 +2）；反之仰射高台则受视线遮蔽掣肘（命中 -2）。',
      '若遇重甲死士扼守窄桥，切莫硬拼刀剑。令力量娴熟之先锋贴身发起《推击》，或由法师诵响《雷鸣波》、术士迸发《魔能爆》，将其径直轰落断崖，坠落钝击足以一锤定音。'
    ]
  },
  {
    id: 'book_ten_factions',
    title: '《边疆十方印信考》',
    author: '长湾行商总会编纂',
    location: '鸦冠高城内环',
    pages: [
      '自王都驿道断绝，十八聚落由十方势力分据：白银审判庭重封印法统，长湾行商盟握冷铁粮道，紫微议会求古卷真名，荆棘守望护霜松林脉，黑铁战犬据南北吊桥。',
      '沉钟修道院施药济民，鸦冠执政厅维系城防，深脉矮人掌秘银矿井，雾渡摆渡人通暗渠密报。唯裂冠秘铸司潜伏黑影——旅人一纸盟约，往往牵动三镇旗帜易主。'
    ]
  }
];

const DEFAULT_STEAM_ACHIEVEMENTS = [
  { id: 'ACH_FIRST_CLUE', title: '初探暗渠', description: '搜获第一件峡谷现场物证，揭开冷铁延误背后的暗流。', iconKey: 'icon_eye', unlocked: true },
  { id: 'ACH_CLIFF_SHOVE', title: '断崖坠星', description: '借战术推撞或雷鸣波将强敌自高桥断崖轰入深谷。', iconKey: 'icon_shove', unlocked: true },
  { id: 'ACH_DEDUCE_CROWN', title: '裂冠真名', description: '在三曜推演星盘串联三宗铁证，揭穿幕后主谋真容。', iconKey: 'icon_link', unlocked: false },
  { id: 'ACH_HIGH_GROUND_ACE', title: '居高临下', description: '占据高地优势发动远程箭矢或法术打击累计十次命中。', iconKey: 'icon_bow', unlocked: true },
  { id: 'ACH_GREASE_IGNITE', title: '油火连环', description: '以火焰法术引爆油腻术地表，一击焚烧多名敌军。', iconKey: 'icon_fireball', unlocked: false },
  { id: 'ACH_SHIELD_PARRY', title: '无形障壁', description: '在千钧一发之际触发反应《护盾术》弹开致命攻势。', iconKey: 'icon_shield', unlocked: false },
  { id: 'ACH_ANVIL_MASTER', title: '秘银淬火', description: '在矮人余烬铁砧工坊完成首次兵刃铭纹强化。', iconKey: 'icon_anvil', unlocked: false },
  { id: 'ACH_FULL_PARTY', title: '四方同行', description: '召集满编四人冒险小队共赴四国边疆险境。', iconKey: 'icon_crown', unlocked: false },
  { id: 'ACH_CAMP_VIGIL', title: '篝火夜话', description: '扎营长休并在峡谷篝火旁倾听同伴吐露往事。', iconKey: 'icon_camp', unlocked: false },
  { id: 'ACH_NAT_TWENTY', title: '天命所归', description: '在关键剧情技能检定中掷出自然 20 大成功。', iconKey: 'icon_d20', unlocked: false },
  { id: 'ACH_FACTION_ALLY', title: '生死盟誓', description: '与任意一方边疆势力建立崇敬或生死盟誓声望。', iconKey: 'icon_medal', unlocked: false },
  { id: 'ACH_CARAVAN_PATRON', title: '古道商旅', description: '在区域行商柜台购入稀有法术卷轴或精良冷铁军械。', iconKey: 'icon_coin', unlocked: false },
  { id: 'ACH_LORE_SCHOLAR', title: '博古抄书人', description: '翻阅并收录五部散落于聚落与地城中的古籍残卷。', iconKey: 'icon_book', unlocked: false },
  { id: 'ACH_FEAT_ASCENDANT', title: '道途破境', description: '晋升角色等级并铭刻第一项五版战斗或奥术专长。', iconKey: 'icon_lightning', unlocked: false },
  { id: 'ACH_EIGHTEEN_NODES', title: '踏遍十八驿', description: '在流式大陆舆图上点亮全部十八处聚落与深渊险境。', iconKey: 'icon_map', unlocked: false },
  { id: 'ACH_BOUNTY_HUNTER', title: '荒野猎魔人', description: '讨平三宗边疆魔物悬赏并向执政厅或守望者领赏。', iconKey: 'icon_skull', unlocked: false },
  { id: 'ACH_SEAL_REFORGED', title: '镇渊守夜人', description: '在终局祭坛重铸镇渊封印或彻底轰碎裂冠完成战役。', iconKey: 'icon_chalice', unlocked: false },
  { id: 'ACH_CINDER_SOVEREIGN', title: '灰烬加冕', description: '拾起尚带余温的裂冠加诸己身，开启灰烬王权终章。', iconKey: 'icon_crown', unlocked: false }
];

const CANONICAL_SAVE_SLOT_DEFS = [
  { slotId: 'slot_1', slotLabel: '手动卷宗槽位 一', writable: true },
  { slotId: 'slot_2', slotLabel: '手动卷宗槽位 二', writable: true },
  { slotId: 'slot_3', slotLabel: '手动卷宗槽位 三', writable: true },
  { slotId: 'quicksave', slotLabel: '快速铭刻卷宗 [F5]', writable: true },
  { slotId: 'autosave', slotLabel: '旅途自动纪事槽', writable: false }
];

const REALM_CREST_LANTERN_SVG =
  '<svg class="crpg-realm-crest-svg" viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true"><path d="M6 2.5H10M8 1.5V2.5M5 4.5H11L12 11.5H4L5 4.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" /><path d="M8 6.5V9.5M5.5 13.5H10.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>';

const REALM_CREST_PINE_GATE_SVG =
  '<svg class="crpg-realm-crest-svg" viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true"><path d="M2.5 13.5V6.5C2.5 4 5 2.5 8 2.5C11 2.5 13.5 4 13.5 6.5V13.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /><path d="M8 5.2L5.6 9.5H10.4L8 5.2ZM8 9.5V13.5" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" /></svg>';

const LOCATION_PLAQUE_PIN_SVG =
  '<svg class="crpg-location-pin-svg" viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true"><path d="M8 1.5L11.5 6.2C11.5 9.2 8 14.5 8 14.5C8 14.5 4.5 9.2 4.5 6.2L8 1.5Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" /><circle cx="8" cy="6.4" r="1.6" fill="currentColor" /></svg>';

/**
 * Builds or attaches the complete diegetic CRPG DOM hierarchy inside `rootEl`.
 */
export function buildGameDomShell(rootEl = document.body) {
  const host = rootEl || document.body;
  let uiLayer = host.querySelector('#crpg-ui-layer');
  if (!uiLayer) {
    uiLayer = document.createElement('div');
    uiLayer.id = 'crpg-ui-layer';
    uiLayer.className = 'mode-title';
    host.appendChild(uiLayer);
  }

  uiLayer.innerHTML = `
    ${renderPolychromeMasterDefsSvg()}
    <!-- 3D World-Space Projected Floating Prompts & Damage Callouts -->
    <div class="world-float-layer" data-hook="worldFloatLayer"></div>

    <!-- Subtle Region / Act Chronicle Toast -->
    <div class="crpg-region-banner is-hidden" data-hook="regionBanner">
      <div class="region-banner-title" data-hook="regionBannerTitle"></div>
      <div class="region-banner-sub" data-hook="regionBannerSub"></div>
    </div>

    <!-- W7-20A Cold-Iron & Dark-Gold Gothic Hostile Dark Territory Warning Plaque -->
    <div class="v15-hostile-gothic-banner is-hidden" data-hook="hostileTerritoryBanner" role="status" aria-live="polite">
      <div class="v15-hostile-banner-head">
        <svg class="v15-hostile-lance-svg" viewBox="0 0 24 10" aria-hidden="true">
          <path d="M1 5L7 1.5L11 5L7 8.5Z" stroke-width="0.9" />
          <line x1="11" y1="5" x2="23" y2="5" stroke-width="1.2" />
        </svg>
        <span data-hook="hostileBannerTitle"></span>
        <svg class="v15-hostile-lance-svg" viewBox="0 0 24 10" aria-hidden="true">
          <line x1="1" y1="5" x2="13" y2="5" stroke-width="1.2" />
          <path d="M13 5L17 1.5L23 5L17 8.5Z" stroke-width="0.9" />
        </svg>
      </div>
      <div class="v15-hostile-banner-sub" data-hook="hostileBannerSub"></div>
    </div>

    <!-- W9-12 Warm Antique-Bronze & Aged-Parchment Six Neutral Factions Enclave Entry Plaque -->
    <div class="v16-neutral-enclave-banner is-hidden" data-hook="neutralEnclaveBanner" role="status" aria-live="polite">
      <div><span class="v16-neutral-pact-kicker" data-hook="neutralBannerPactTag">中立盟邦栖居地</span></div>
      <div class="v16-neutral-banner-head">
        <svg class="v16-neutral-olive-svg" viewBox="0 0 24 12" aria-hidden="true">
          <path d="M22 6H8" stroke-width="1.2" fill="none" />
          <path d="M3.5 5.1C4.8 2.8 7.5 2.3 9.5 3.1C8.2 5.3 5.5 5.8 3.5 5.1Z" stroke-width="0.8" />
          <path d="M3.5 6.9C5.5 6.2 8.2 6.7 9.5 8.9C7.5 9.7 4.8 9.2 3.5 6.9Z" stroke-width="0.8" />
        </svg>
        <span data-hook="neutralBannerTitle"></span>
        <svg class="v16-neutral-olive-svg" viewBox="0 0 24 12" aria-hidden="true">
          <path d="M2 6H16" stroke-width="1.2" fill="none" />
          <path d="M20.5 5.1C19.2 2.8 16.5 2.3 14.5 3.1C15.8 5.3 18.5 5.8 20.5 5.1Z" stroke-width="0.8" />
          <path d="M20.5 6.9C18.5 6.2 15.8 6.7 14.5 8.9C16.5 9.7 19.2 9.2 20.5 6.9Z" stroke-width="0.8" />
        </svg>
      </div>
      <div class="v16-neutral-banner-sub" data-hook="neutralBannerSub"></div>
    </div>

    <!-- 1. Full-Bleed Indie Game Title Screen -->
    <section class="crpg-title-screen" data-hook="titleScreen" aria-label="烬冠之门主标题界面"></section>

    <!-- 2. Top-Left Minimalist Vertical Party Portrait Ribbons & V10 Guild/Meal Status Pills -->
    <aside class="bg3-party-rail" data-hook="partyRail" aria-label="队伍肖像栏"></aside>
    <aside class="v10-party-status-strip" data-hook="partyStatusStrip" aria-label="灰星公会铭牌与料理饱腹增益栏"></aside>

    <!-- 2B. V11 Persistent Top Wrought-Bronze Season & 8-Weather Celestial Capsule + Popover -->
    <button
      type="button"
      class="v11-celestial-hud-capsule brass-etched-frame"
      data-hook="seasonWeatherCapsule"
      data-sigil-tip="season_weather"
      aria-label="四季流转与八态天象罗盘 [W]"
    ></button>
    <aside
      class="v11-celestial-popover brass-etched-frame brass-diamond-corners is-hidden"
      data-hook="seasonWeatherPopover"
      role="dialog"
      aria-label="四时流转与十二天象罗盘"
    ></aside>
    <aside
      class="v18-weather-forecast-floater brass-etched-frame is-hidden"
      data-hook="weatherForecastFloater"
      role="region"
      aria-label="十二天象地表态势与未来三时辰演化预告"
    ></aside>
    <aside
      class="v18-labyrinth-stratum-banner brass-etched-frame is-hidden"
      data-hook="labyrinthStratumBanner"
      role="region"
      aria-label="地下迷宫生态地层与铁锅安全屋罗盘条"
    ></aside>

    <!-- 2C. Top-Center Deepwell Labyrinth Exploration Banner & Multi-Bar Boss HP Gauge -->
    <section
      class="v11-labyrinth-overlay-host is-hidden"
      data-hook="labyrinthOverlayHud"
      aria-label="深井迷宫探索横幅与多管首领生命槽"
    ></section>

    <!-- 3. Top-Right 4-Entry Portable Personal Navigation Strip & Brass Compass -->
    <aside class="bg3-corner-compass" data-hook="cornerCompass" aria-label="随身行囊与罗盘微印">
      <div class="compass-and-sigils-row">
        <nav class="codex-sigil-strip v13-decluttered-strip v19-portable-four-nav" data-hook="codexSigilStrip" aria-label="随身四项便携菜单"><button type="button" class="codex-sigil-btn v13-primary-nav-pill" data-portable-nav="bag" data-codex-trigger="inventory" data-sigil-tip="inventory" title="随身行囊 [I]" aria-label="行囊 [I]">${renderGlyphSvg('ui.inventory', { size: 18, className: 'v19-nav-glyph-icon' })}<span>行囊</span></button><button type="button" class="codex-sigil-btn v13-primary-nav-pill" data-portable-nav="wardrobe" data-sigil-tip="wardrobe" title="随身衣橱与穿搭预设 [C]" aria-label="衣橱 [C]">${renderGlyphSvg('tab.wardrobe', { size: 18, className: 'v19-nav-glyph-icon' })}<span>衣橱</span></button><button type="button" class="codex-sigil-btn v13-primary-nav-pill" data-portable-nav="instrument" data-sigil-tip="instrument" title="随身乐器自由弹奏 [V]" aria-label="乐器 [V]">${renderGlyphSvg('craft.music', { size: 18, className: 'v19-nav-glyph-icon' })}<span>乐器</span></button><button type="button" class="codex-sigil-btn v13-primary-nav-pill" data-portable-nav="journal" data-codex-trigger="quests" data-sigil-tip="quests" title="冒险日志与大陆卷宗 [J]" aria-label="日志 [J]">${renderGlyphSvg('ui.journal', { size: 18, className: 'v19-nav-glyph-icon' })}<span>日志</span></button><button type="button" class="codex-sigil-btn v13-primary-nav-pill" data-portable-nav="wave8_codex" data-sigil-tip="wave8_codex" title="行旅手札" aria-label="行旅手札">${renderGlyphSvg('tab.keys_relics', { size: 18, className: 'v19-nav-glyph-icon' })}<span>手札</span></button></nav>

        <div class="compass-rose-housing" title="实时镜头方位罗盘">
          <div class="compass-dial" data-hook="compassDial" aria-hidden="true">
            <span class="compass-cardinal dir-n">N</span>
            <span class="compass-cardinal dir-e">E</span>
            <span class="compass-cardinal dir-s">S</span>
            <span class="compass-cardinal dir-w">W</span>
            <svg class="compass-needle-svg" viewBox="0 0 36 36" aria-hidden="true">
              <circle cx="18" cy="18" r="14.5" fill="none" stroke="rgba(215,180,114,0.24)" stroke-width="0.8" stroke-dasharray="1.6 1.8" />
              <circle cx="18" cy="18" r="10.8" fill="none" stroke="rgba(215,180,114,0.42)" stroke-width="0.95" />
              <path d="M18 8L19.6 16.4L28 18L19.6 19.6L18 28L16.4 19.6L8 18L16.4 16.4Z" fill="rgba(165,131,75,0.28)" />
              <path d="M18 3.2L21.2 18L18 15.8L14.8 18Z" fill="#cf383e" />
              <path d="M18 32.8L21.2 18L18 20.2L14.8 18Z" fill="#b99356" />
              <circle cx="18" cy="18" r="2.4" fill="#f3d89c" stroke="#23190e" stroke-width="0.8" />
            </svg>
          </div>
        </div>
      </div>

      <div
        class="crpg-hud-realm-crest is-realm-hub is-hidden"
        data-hook="hudRealmCrest"
        data-realm-scope="shared_hub_public"
        role="status"
        aria-live="polite"
        title="共享核心区·联机可见"
        aria-label="共享核心区·联机可见"
      ><span class="crpg-realm-crest-icon" data-hook="hudRealmCrestIcon">${REALM_CREST_LANTERN_SVG}</span><span class="crpg-realm-crest-label" data-hook="hudRealmCrestLabel">共享核心</span></div>

      <div class="v13-journey-drawer is-hidden" data-hook="journeyDrawer" role="menu" aria-label="旅途收纳面板">
        <div class="v15-journey-transport-box" data-hook="journeyTransportMicroBar"></div>
        <div class="v15-quick-tour-drawer-box" data-hook="journeyQuickTourBar"></div>
      </div>

      <div class="compass-cam-micro is-hidden" aria-hidden="true">
        <span class="compass-coord-tag tabular-nums is-hidden" data-hook="compassCoords"></span>
      </div>
    </aside>

    <!-- 3B. In-Game Brass Settings & Distant Horizons Graphics Center -->
    <aside class="bg3-settings-popover v14-walnut-settings-drawer brass-etched-frame brass-diamond-corners is-hidden" data-hook="settingsPopover" role="dialog" aria-label="远景视距与物理光影设置中心"></aside>

    <!-- 3C. Floating 3D Adventurers Guild Hall Architectural Viewing Prompt Bar -->
    <aside class="v14-guild-hall-inspect-bar brass-etched-frame is-hidden" data-hook="guildHallInspectBar" role="region" aria-label="灰星冒险者公会建筑实景导览条"></aside>

    <!-- 4. Combat Top-Center Initiative Portraits Strip -->
    <header class="bg3-init-ribbon is-hidden" data-hook="initRibbon" aria-label="先攻序列横幅"></header>

    <!-- 4B. Top-Center BG3 Target Examination Plaque -->
    <aside class="bg3-target-plaque brass-etched-frame brass-diamond-corners is-hidden" data-hook="targetPlaque" aria-label="目标勘验铭牌"></aside>

    <!-- 4C. Physical 3D Place [F] Contextual Interaction Floating Pill & Wilderness Guard Toast -->
    <aside class="v15-proximity-context-bar v19-contextual-place-bar is-hidden" data-hook="proximityContextBar" aria-label="实体场所近距交互提示"></aside>
    <aside class="v19-place-requirement-toast is-hidden" data-hook="placeRequirementToast" role="status" aria-live="polite"></aside>

    <!-- 4D. V18 Zero-Overlap Upper-Right Safe Dock (Left of Minimap) & Tactical Badges -->
    <div class="v18-upper-right-safe-dock" data-hook="upperRightSafeDock" aria-label="右上小地图左侧安全停靠栈">
      <aside class="v17-patrol-encounter-strip v17-patrol-skirmish-alert is-hidden" data-hook="factionPatrolAlertStrip" role="status" aria-label="派系巡逻遭遇动态提示"></aside>
      <aside class="v18-saga-echo-toast is-hidden" data-hook="sagaEchoToast" role="status" aria-live="polite" aria-label="草蛇灰线因果回响轻提示"></aside>
    </div>
    <aside class="v17-tactical-badge-rail is-hidden" data-hook="tacticalSituationBadgeStrip" role="status" aria-label="高低差掩体与元素地表连锁战术徽标"></aside>

    <!-- 5. BG3 Bottom-Center Sculpted Tactical Action Deck & Mode-Exclusive Bars -->
    <footer class="bg3-action-deck is-explore-compact brass-etched-frame brass-diamond-corners" data-hook="actionDeck" aria-label="战术动作控制台"></footer>
    <aside class="v20-maritime-nav-hud is-hidden" data-hook="maritimeNavigationHud" aria-label="航海罗盘与吃水航速栏"></aside>
    <aside class="v20-bardic-perf-hud is-hidden" data-hook="bardicPerformanceHud" aria-label="随身乐器节拍与键位演奏栏"></aside>

    <!-- 5B. Collapsible BG3 Bottom-Right Tactical Dice & Chronicle Drawer -->
    <aside class="bg3-combat-ticker is-collapsed" data-hook="combatTicker" aria-label="战术骰录与纪事抽屉">
      <button type="button" class="ticker-collapsed-sigil v13-whisper-bar" data-ticker-cmd="expand" title="展开战术骰录 [L]" aria-label="展开战术骰录 [L]">${renderGlyphSvg('dice.d20', { size: 16, className: 'v19-ticker-glyph-icon' })}<span class="v13-whisper-kicker">骰录</span><span class="v13-whisper-line is-hidden" data-hook="tickerWhisperText"></span><span class="ticker-unread-pip is-hidden" data-hook="tickerUnreadPip"></span></button>
      <div class="ticker-drawer-panel brass-etched-frame is-hidden" data-hook="tickerPanel">
        <header class="ticker-drawer-header">
          <div class="ticker-header-title">
            ${renderGlyphSvg('dice.d20', { size: 18, className: 'v19-ticker-glyph-icon' })}
            <span>战术骰录</span>
            <span class="ticker-count-tag tabular-nums" data-hook="tickerCount">0</span>
          </div>
          <button type="button" class="ticker-collapse-btn" data-ticker-cmd="collapse" title="收起战术骰录 [L]" aria-label="收起战术骰录 [L]">
            ${renderPolychromeUiIcon('icon_chevron_down', 16)}
          </button>
        </header>
        <div class="ticker-log-list" data-hook="tickerLogList">
          <div class="ticker-empty-hint" data-hook="tickerEmptyHint">骰声待启，检定与交锋纪事将铭刻于此</div>
        </div>
      </div>
    </aside>

    <!-- 6. Combat Reaction Interrupt Modal -->
    <div class="bg3-reaction-prompt brass-etched-frame brass-diamond-corners is-hidden" data-hook="reactionPrompt" role="dialog" aria-label="反应触发询问"></div>

    <!-- 7. Cinematic Letterbox Bottom-Third Dialogue & Physical SVG D20 Check Stage -->
    <section class="bg3-cinematic-dialogue is-hidden" data-hook="cinematicDialogue" aria-label="剧场对话界面">
      <div class="cinematic-top-letterbox"></div>
      <div class="d20-check-stage brass-etched-frame brass-diamond-corners is-hidden" data-hook="d20Stage"></div>
      <div class="cinematic-lower-stage">
        <div class="cinematic-inner-wrap" data-hook="cinematicInner"></div>
      </div>
    </section>

    <!-- 8. Parchment & Brass 6-Tab Codex Grimoire Drawer -->
    <section class="bg3-codex-modal is-hidden" data-hook="codexModal" role="dialog" aria-label="烬冠手札与舆图卷宗"></section>

    <!-- 8B. Multi-Chapter SVG-Crested Campaign Epilogue Tapestry Modal -->
    <section class="bg3-epilogue-modal is-hidden" data-hook="epilogueModal" role="dialog" aria-label="烬冠之门编年终卷"></section>

    <!-- 8C. V10 Flagship Modals & 3D River Fishing Dockside Overlay -->
    <section class="v10-fullscreen-modal is-hidden" data-hook="guildBoardModal" aria-label="灰星冒险者公会布告大厅"></section>
    <section class="v10-fishing-overlay-host is-hidden" data-hook="fishingOverlay" aria-label="河畔交互式3D垂钓浮窗"></section>
    <section class="v10-fullscreen-modal is-hidden" data-hook="cookingModal" aria-label="营火与公会大铁锅烹饪台"></section>
    <section class="v10-fullscreen-modal is-hidden" data-hook="regionalTradeModal" aria-label="十二区域动态商贸与符文炼金总面板"></section>

    <!-- 8D. V18 Unified Bottom-Left Vertical Stack Dock (Mount Altimeter + Diurnal Ecology) & V11 Modals -->
    <div class="v18-bottom-left-stack-dock" data-hook="bottomLeftStackDock" aria-label="左下坐骑高度仪与昼夜生态垂直停靠栈">
      <aside class="v11-mount-flight-hud-host is-hidden" data-hook="mountFlightHud" aria-label="骑乘与高空飞行高度仪"></aside>
      <aside class="v17-regional-ecology-strip v17-diurnal-ecology-ticker is-hidden" data-hook="regionalEcologyBriefingBar" role="status" aria-label="当前区域昼夜人文生态与天气增益简报"></aside>
    </div>
    <section class="v10-fullscreen-modal is-hidden" data-hook="labyrinthPortalModal" aria-label="深井随机迷宫入口面板"></section>
    <section class="v10-fullscreen-modal is-hidden" data-hook="mountStableModal" aria-label="陆空双栖皇家马厩面板"></section>
    <section class="v10-fullscreen-modal is-hidden" data-hook="homesteadModal" aria-label="向阳河湾田园农庄与畜牧牧场总面板"></section>
    <section class="v10-fullscreen-modal is-hidden" data-hook="encounterModal" aria-label="地方见闻奇遇与四国兴衰卷轴"></section>
    <section class="v10-fullscreen-modal v19-cc-wizard-modal is-hidden" data-hook="characterCreationWizardModal" role="dialog" aria-label="新角色创角与精细捏脸向导"></section>
    <section class="v10-fullscreen-modal v19-boutique-dye-modal is-hidden" data-hook="boutiqueAndDyeModal" role="dialog" aria-label="锦绣成衣庄与石砌染布坊"></section>
    <section class="v10-fullscreen-modal v19-facility-modal is-hidden" data-hook="v19FacilityModal" role="dialog" aria-label="实地桌席与工坊面板"></section>
    <section class="v10-fullscreen-modal v20-wave8-panels-modal is-hidden" data-hook="wave8RosterCodexModal" role="dialog" aria-label="行者手札与领地"></section>

    <!-- 9. Rich D&D 5e Hover Tooltip -->
    <aside class="bg3-rich-tooltip is-hidden" data-hook="richTooltip" role="tooltip"></aside>
  `;

  const hooks = { uiLayer };
  uiLayer.querySelectorAll('[data-hook]').forEach((el) => {
    hooks[el.getAttribute('data-hook')] = el;
  });
  return hooks;
}


function combatSurfaceFromState(combatState) {
  if (!combatState || typeof combatState !== 'object') return '';
  if (combatState.activeSurface || combatState.surfaceType) {
    return String(combatState.activeSurface || combatState.surfaceType);
  }
  if (Array.isArray(combatState.surfaces) && combatState.surfaces.length > 0) {
    const s0 = combatState.surfaces[0];
    return String(typeof s0 === 'object' ? s0.type || s0.kind || s0.id || '' : s0);
  }
  return '';
}

export class DiegeticHudController {
  constructor(rootOrOptions = {}) {
    const isElement =
      typeof HTMLElement !== 'undefined' && rootOrOptions instanceof HTMLElement;
    const opts = isElement ? { rootEl: rootOrOptions } : rootOrOptions || {};

    this.rootEl = opts.rootEl || (typeof document !== 'undefined' ? document.body : null);
    this.macroWorld = opts.macroWorld || opts.macroGraph || null;
    this.callbacks = { ...(opts.callbacks || {}) };
    this.els = buildGameDomShell(this.rootEl);
    this.elements = this.els;

    const compactDefaultCollapsed =
      typeof window !== 'undefined' ? window.innerWidth <= 980 : false;

    this.state = {
      mode: 'title', // 'title' | 'explore' | 'combat' | 'dialogue' | 'creator' | 'mounted' | 'maritime' | 'dungeon' | 'bardic'
      hudMode: 'title',
      titleDrawer: null,
      titleLoadErrorBannerZh: '',
      creatorForm: {
        heroName: '艾尔文·星烬',
        originId: 'human',
        subraceId: 'heartlands_human',
        classId: 'fighter',
        subclassId: 'battle_master',
        relicId: 'relic_prism',
        seed: 'CINDER-7429-GORGE'
      },
      activeActor: null,
      combatState: null,
      armedAbilityId: null,
      hotbarAbilities: [],
      codexOpen: false,
      codexTab: 'deduction',
      codexData: null,
      selectedClueIds: [],
      selectedMerchantId: null,
      inventorySubTab: 'bag',
      selectedInventoryItemId: null,
      atPhysicalSmithyAnvil: false,
      selectedWeaponFamilyId: 'longswords',
      selectedWeaponBlueprintId: null,
      lastForgedBannerText: '',
      activeLoreBookId: null,
      activeLoreBookSpread: 0,
      dialogueChoices: [],
      dialogueOnChoice: null,
      transientCallouts: [],
      floatPool: new Map(),
      combatLogs: [],
      combatLogCollapsed: Boolean(opts.combatLogCollapsed ?? true),
      combatLogUnread: 0,
      targetPlaqueInfo: null,
      settingsOpen: false,
      audioEnabled: opts.audioEnabled !== undefined ? Boolean(opts.audioEnabled) : true,
      highQuality: opts.highQuality !== undefined ? Boolean(opts.highQuality) : true,
      difficultyMode: opts.difficultyMode || 'balanced',
      telemetryEnabled: opts.telemetryEnabled !== undefined ? Boolean(opts.telemetryEnabled) : Boolean(opts.telemetryVisible ?? false),
      telemetryExpanded: false,
      graphicsSettings: normalizeGraphicsDhSettings(
        opts.graphicsSettings || loadPersistedGraphicsSettings()
      ),
      guildHallInspectOpen: false,
      guildHallInspectPinned: false,
      guildHallCamPreset: 'overview',
      guildHallInspectInfo: {
        hallName: '灰星冒险者公会大楼',
        subtitle: '正门拱廊与透景接待大厅',
        branchId: 'anchor_mill_gorge'
      },
      guildRankCode: opts.guildRankCode || 'F',
      guildRankTitle: opts.guildRankTitle || 'F阶「黑铁新锐」',
      activeMealBuff: opts.activeMealBuff || null,
      lastGuildViewData: null,
      lastCookingViewData: null,
      lastTradeViewData: null,
      lastLabyrinthViewData: null,
      lastSeasonWeatherState: null,
      lastMountViewData: null,
      lastHomesteadViewData: null,
      lastEncounterViewData: null,
      settingsStatusNote: '',
      epilogueOpen: false,
      epilogueData: null,
      epilogueOnClose: null,
      selectedMapRegionId: null,
      atlasLayerFilter: 'all',
      journeyDrawerOpen: false,
      exploreDeckExpanded: false,
      transportPopoverOpen: false,
      transportState: {
        activeMountId: normalizeQuickTransportMountId(opts.activeMountId || ''),
        activeMountNameZh: cleanText(opts.activeMountNameZh || ''),
        isMounted: Boolean(opts.isMounted ?? Boolean(opts.activeMountId)),
        isFlying: Boolean(opts.isFlying),
        packBeastEnabled: Boolean(opts.packBeastEnabled ?? false),
        packBeastHired: Boolean(opts.packBeastHired ?? true),
        packBeastId: opts.packBeastId || 'pack_donkey',
        carryBonusKg: Number(opts.carryBonusKg || 90),
        roadTier: opts.roadTier || '',
        roadNameZh: cleanText(opts.roadNameZh || ''),
        speedBonusPct: Number(opts.speedBonusPct || 0),
        slopeImmune: Boolean(opts.slopeImmune ?? false),
        customStatusLineZh: cleanText(opts.customStatusLineZh || '')
      },
      activeHostileDomainKey: '',
      activeNeutralEnclaveKey: '',
      proximityPrompts: [],
      activeContextualPlace: null,
      regionalEcologyFolded: true,
      tacticalBadgesState: {
        visible: false,
        elevationDeltaMeters: 0,
        elevationLabelZh: '平地交锋 ±0',
        elevationTone: 'brass',
        coverType: 'none',
        coverBonusAc: 0,
        coverLabelZh: '开阔无掩体 +0 AC',
        coverTone: 'brass',
        surfaceChainId: 'neutral_ground_ready',
        surfaceChainLabelZh: '干地稳固 (可铺火油/冰水连锁)',
        surfaceChainTone: 'brass',
        canShoveCliff: false
      },
      regionalEcologyState: resolveRegionalEcologyAndWeatherBriefing({}),
      factionPatrolAlertState: null,
      twelveWeatherForecastState: {
        weatherId: 'clear_sky',
        weatherNameZh: '澄澈晴空',
        wetnessPct: 12,
        snowCm: 0,
        manaDensity: 1.0,
        surfaceLabelZh: '晴燥干地',
        surfaceMicroZh: '湿度12% | 视野+20%',
        tacticalEffectZh: '远程弓弩与侦察视野 +20%，火焰引燃率 +10%',
        floaterOpen: false,
        floaterPinned: false,
        nextThreeShichens: resolveNextThreeShichenForecast({ weatherId: 'clear_sky', hourOfDay: 11 })
      },
      labyrinthStratumState: null,
      sagaEchoToastState: null,
      ccWizardOpen: false,
      ccWizardStep: 1,
      ccBirthMode: 'recommended_homeland',
      ccHomelandId: null,
      ccGenderPosture: 'balanced_poise',
      ccMorphState: {
        heightScale: HEIGHT_SCALE_DEFAULT,
        bodyBuild: 'balanced',
        skinToneId: SKIN_TONES_10[2].id,
        faceShapeId: FACE_JAW_SHAPES_12[0].id,
        hairstyleId: HAIRSTYLES_20[0].id,
        hairColorId: HAIR_COLORS_16[1].id,
        eyeStyleId: EYE_STYLES_AND_COLORS_12[0].id,
        facialMarkId: FACIAL_MARKS_AND_BEARDS_12[0].id,
        racialFeatures: {}
      },
      wardrobeActiveSlot: 'upper_outfit',
      selectedWardrobeUid: null,
      selectedLookbookSlotIdx: 1,
      boutiqueModalOpen: false,
      boutiqueVenueMode: 'boutique',
      boutiqueVenueContext: null,
      selectedBoutiqueSlot: 'upper_outfit',
      selectedBoutiqueGarmentId: null,
      selectedTailorLoomSlot: 'all',
      selectedTailorRecipeGarmentId: null,
      tailoringMaterialPouch: Object.fromEntries(
        Object.keys(TAILORING_CANONICAL_RAW_MATERIALS).map((k) => [k, 6])
      ),
      activeDyeChannel: 'primary',
      previewPrimaryDyeId: 'dye_madder_crimson',
      previewAccentDyeId: 'dye_marigold_warm_yellow',
      lastWardrobeToastZh: ''
    };
    this._knownUnitsById = new Map();
    this._lastPartyUnits = [];
    this._lastAtlasContext = null;
    this._wasInCombatForTicker = false;
    this._wasInCombatForDeck = false;
    this._weaponPreviewStage = null;
    this._heroPreviewStage = null;
    this._bannerTimer = null;
    this._hostileBannerTimer = null;
    this._hostileBannerFadeTimer = null;
    this._neutralBannerTimer = null;
    this._neutralBannerFadeTimer = null;
    this._d20Timer = null;
    this._ecologyAutoFoldTimer = null;
    this._placeToastTimer = null;
    this._lastEcologyRegionKey = '';
    this._lastRealmCrestRenderKey = '';
    this.state.realmPolicyState = Object.freeze({
      realmScope: 'shared_hub_public',
      labelZh: '共享核心',
      tooltipZh: '共享核心区·联机可见',
      mandatoryOnlineVisibility: true
    });
    this._proximityPayloadById = new Map();
    this.weaponWorkshop = new WeaponSmithingWorkshop();
    this.wardrobeSystem = opts.wardrobeSystem || new WardrobeFashionAndDyeSystem3D();
    this.ccSculptor = opts.ccSculptor || new CharacterFaceAndBodyMorphSculptor3D();
    this.ccStudioRig3D =
      opts.ccStudioRig3D ||
      createCharacterTurntableStudioRig3D({
        sculptor: this.ccSculptor
      });
    this._lastAppliedWizardCameraStep = 0;
    this._legacyGlobalKeydownEnabled = Boolean(opts.enableLegacyGlobalKeydown ?? false);
    this._globalKeydownAttached = false;
    this._modeBeforeDialogue = 'exploration';
    this.ccRuleBuilder =
      opts.ccRuleBuilder ||
      new CharacterCreationRuleBuilder({
        characterName: this.state.creatorForm?.heroName || '艾林'
      });
    this.campaignDraft =
      opts.campaignDraft instanceof CampaignDraft
        ? opts.campaignDraft
        : new CampaignDraft({
            seed: this.state.creatorForm?.seed || 'CINDER-7429-GORGE',
            difficultyId: this.state.difficultyMode || 'balanced',
            name: this.ccRuleBuilder.characterName || '艾林'
          });
    syncCampaignDraftFromCreatorState(
      this.campaignDraft,
      this.ccRuleBuilder,
      this.state.ccMorphState
    );
    this.hudModeController = new HudModeController({
      hud: this,
      initialMode: normalizeHudMode(opts.initialHudMode || 'title', 'title')
    });
    injectV13WeaponSmithyStyles();
    injectV14SettingsAndGuildHallStyles();
    injectV15TransportHostileAndContextStyles();
    injectV17TacticalEcologyAndPatrolStyles();
    injectV19CreatorAndWardrobeStyles();
    injectWave8PanelsStyles();
    this.state.wave8ModalOpen = false;
    this.state.wave8ModalTab = 'roster';
    this.state.wave8ViewData = opts.wave8ViewData && typeof opts.wave8ViewData === 'object'
      ? { ...opts.wave8ViewData }
      : {};

    this.v10Panels = new GuildFishingCookingTradeUI({
      hud: this,
      dom: {
        guildModal: this.els.guildBoardModal,
        fishingOverlay: this.els.fishingOverlay,
        cookingModal: this.els.cookingModal,
        tradeModal: this.els.regionalTradeModal,
        v19FacilityModal: this.els.v19FacilityModal
      },
      getCallbacks: () => this.callbacks
    });
    this.v10Ui = this.v10Panels;

    this.v11Panels = new V11ExpansionPanelsUI({
      hud: this,
      macroWorld: this.macroWorld,
      dom: {
        labyrinthPortalModal: this.els.labyrinthPortalModal,
        labyrinthOverlayHud: this.els.labyrinthOverlayHud,
        seasonWeatherCapsule: this.els.seasonWeatherCapsule,
        seasonWeatherPopover: this.els.seasonWeatherPopover,
        mountStableModal: this.els.mountStableModal,
        mountFlightHud: this.els.mountFlightHud,
        homesteadModal: this.els.homesteadModal,
        encounterModal: this.els.encounterModal
      },
      getCallbacks: () => this.callbacks
    });

    this.labyrinthStratumHudBanner = new LabyrinthStratumHudBanner(this);
    this._upgradeSeasonWeatherCapsuleDom();
    this._applyCombatTickerCollapseClass();
    this._renderSettingsPopover();
    this._renderJourneyTransportMicroBar();
    this._renderJourneyQuickTourBar();
    this.renderPartyStatusStrip();
    this.updateRegionalEcologyBriefing({ folded: true });
    this.updateRealmBadge(
      opts.initialRealmPolicy || {
        realmScope: 'shared_hub_public',
        mandatoryOnlineVisibility: true
      }
    );
    this._bindGlobalEvents();
    this._bindAntiqueTelemetryEnhancer();
    this.renderTitleAndCreator(opts.titleConfig || {});
    this.hudModeController.setMode(this.hudModeController.currentMode);
  }

  setCallbacks(nextCallbacks = {}) {
    Object.assign(this.callbacks, nextCallbacks);
    return this;
  }

  setHudMode(nextMode, options = {}) {
    return this.hudModeController.setMode(nextMode, options);
  }

  getHudMode() {
    return this.hudModeController ? this.hudModeController.currentMode : normalizeHudMode(this.state.mode, 'exploration');
  }

  onHudModeChange(listener) {
    return this.hudModeController.onModeChange(listener);
  }

  getHudLayoutMetrics(options = {}) {
    return computeHudModeLayoutMetrics({ hud: this, ...options });
  }

  getCreatorWizardLayoutMetrics(options = {}) {
    return computeCreatorWizardLayoutMetrics({
      step: this.campaignDraft?.currentStep || this.state.ccWizardStep || 1,
      ...options
    });
  }

  dispatchHudAction(actionOrId, payload = {}) {
    const isComposing = typeof actionOrId === 'object' && Boolean(actionOrId?.isComposing);
    if (isComposing) return false;
    const actionId = typeof actionOrId === 'string' ? actionOrId : actionOrId?.id;
    const phase = typeof actionOrId === 'object' && actionOrId?.phase ? actionOrId.phase : 'pressed';
    if (phase === 'pressed') {
      if (actionId === 'ui.escape' && this.isWave8RosterAndCodexModalOpen()) {
        this.closeWave8RosterAndCodexModal();
        return true;
      }
      if (actionId === 'ui.wave8_codex' || actionId === 'ui.roster_codex') {
        this.toggleWave8RosterAndCodexModal(
          payload?.tabId || 'roster',
          payload?.viewData || null,
          payload?.callbacks || {}
        );
        return true;
      }
    }
    return dispatchSemanticHudAction(this, actionOrId, payload);
  }

  createInputContext(options = {}) {
    const baseCtx = createHudInputContext(this, options);
    return {
      ...baseCtx,
      handle: (gameAction) => {
        if (!gameAction || gameAction.isComposing) return false;
        const phase = gameAction.phase || 'pressed';
        if (phase === 'pressed') {
          if (gameAction.id === 'ui.escape' && this.isWave8RosterAndCodexModalOpen()) {
            this.closeWave8RosterAndCodexModal();
            return true;
          }
          if (gameAction.id === 'ui.wave8_codex' || gameAction.id === 'ui.roster_codex') {
            this.toggleWave8RosterAndCodexModal('roster');
            return true;
          }
        }
        return baseCtx.handle(gameAction);
      }
    };
  }

  setLegacyGlobalKeydownEnabled(enabled) {
    const next = Boolean(enabled);
    this._legacyGlobalKeydownEnabled = next;
    if (typeof window !== 'undefined' && this._onKeyDown) {
      if (next && !this._globalKeydownAttached) {
        window.addEventListener('keydown', this._onKeyDown);
        this._globalKeydownAttached = true;
      } else if (!next && this._globalKeydownAttached) {
        window.removeEventListener('keydown', this._onKeyDown);
        this._globalKeydownAttached = false;
      }
    }
    return this._legacyGlobalKeydownEnabled;
  }

  isLegacyGlobalKeydownEnabled() {
    return Boolean(this._legacyGlobalKeydownEnabled);
  }

  /* ==========================================================================
   * GLOBAL INPUT, COMPASS MICRO-CONTROLS & KEYBOARD HOTKEYS
   * ========================================================================== */

  _bindGlobalEvents() {
    const { uiLayer, cornerCompass, codexModal, combatTicker, settingsPopover, epilogueModal } = this.els;

    if (this.els.partyStatusStrip) {
      this.els.partyStatusStrip.addEventListener('click', (e) => {
        const trig = e.target.closest('[data-v10-trigger]');
        if (!trig) return;
        this.hideTooltip();
        this._dispatchV10ToolbarTrigger(trig.getAttribute('data-v10-trigger'));
      });
      this.els.partyStatusStrip.addEventListener('pointerover', (e) => {
        const btn = e.target.closest('[data-sigil-tip]');
        if (!btn) return;
        this.showSystemSigilTooltip(btn.getAttribute('data-sigil-tip'), btn.getBoundingClientRect(), btn);
      });
      this.els.partyStatusStrip.addEventListener('pointerout', (e) => {
        const btn = e.target.closest('[data-sigil-tip]');
        if (btn && !btn.contains(e.relatedTarget)) this.hideTooltip();
      });
    }

    if (this.els.seasonWeatherCapsule) {
      this.els.seasonWeatherCapsule.addEventListener('pointerenter', () => {
        this.hideTooltip();
        if (!this.isSeasonWeatherPopoverOpen()) {
          this.openWeatherForecastFloater(false);
        }
      });
      this.els.seasonWeatherCapsule.addEventListener('pointerleave', () => {
        this.hideTooltip();
        if (this.state.twelveWeatherForecastState && !this.state.twelveWeatherForecastState.floaterPinned) {
          this.closeWeatherForecastFloater();
        }
      });
      this.els.seasonWeatherCapsule.addEventListener('click', (e) => {
        this.hideTooltip();
        const pinTrigger = e.target?.closest?.('[data-forecast-toggle]');
        if (pinTrigger) {
          e.preventDefault();
          e.stopPropagation();
          this.toggleWeatherForecastFloater();
          return;
        }
        this.closeWeatherForecastFloater();
      });
    }

    if (this.els.weatherForecastFloater) {
      this.els.weatherForecastFloater.addEventListener('click', (e) => {
        const closeBtn = e.target?.closest?.('[data-close-weather-floater]');
        if (closeBtn) {
          this.closeWeatherForecastFloater();
          return;
        }
        const openCompassBtn = e.target?.closest?.('[data-open-full-celestial]');
        if (openCompassBtn) {
          this.closeWeatherForecastFloater();
          this.openSeasonWeatherPopover(this.state.lastSeasonWeatherState || {});
        }
      });
    }

    if (this.els.labyrinthStratumBanner) {
      this.els.labyrinthStratumBanner.addEventListener('click', (e) => {
        const mealBtn = e.target?.closest?.('[data-stratum-cooking]');
        if (mealBtn) {
          this._dispatchV10ToolbarTrigger('cooking');
        }
      });
    }

    if (this.els.sagaEchoToast) {
      this.els.sagaEchoToast.addEventListener('click', (e) => {
        const dismissBtn = e.target?.closest?.('[data-dismiss-saga-echo]');
        if (dismissBtn) {
          e.preventDefault();
          e.stopPropagation();
          this.hideSagaEchoToast();
          return;
        }
        const echoState = this.getSagaEchoToastState();
        if (typeof this.callbacks.onOpenSagaLineage === 'function') {
          this.callbacks.onOpenSagaLineage(echoState);
        }
        this.openCodex('deduction', this.state.codexData);
        this.hideSagaEchoToast();
      });
    }

    if (this.els.seasonWeatherPopover) {
      this.els.seasonWeatherPopover.addEventListener('click', () => {
        setTimeout(() => this._upgradeSeasonWeatherCapsuleDom(), 0);
      });
    }

    cornerCompass.addEventListener('pointerover', (e) => {
      const sigilBtn = e.target.closest('[data-sigil-tip]');
      if (!sigilBtn) return;
      this.showSystemSigilTooltip(sigilBtn.getAttribute('data-sigil-tip'), sigilBtn.getBoundingClientRect());
    });
    cornerCompass.addEventListener('pointerout', (e) => {
      const sigilBtn = e.target.closest('[data-sigil-tip]');
      if (sigilBtn && !sigilBtn.contains(e.relatedTarget)) {
        this.hideTooltip();
      }
    });

    cornerCompass.addEventListener('click', (e) => {
      if (
        e.target.closest(
          '[data-summon-mount], [data-toggle-pack-beast], [data-hire-transport-beast], [data-quick-tour-id]'
        )
      ) {
        return;
      }
      this.hideTooltip();
      const drawerToggle = e.target.closest('[data-journey-drawer-toggle]');
      if (drawerToggle) {
        this.toggleJourneyDrawer();
        return;
      }
      const v10Btn = e.target.closest('[data-v10-trigger]');
      if (v10Btn) {
        this.closeJourneyDrawer();
        this.closeSettingsPopover();
        this._dispatchV10ToolbarTrigger(v10Btn.getAttribute('data-v10-trigger'));
        return;
      }
      const v11Btn = e.target.closest('[data-v11-trigger]');
      if (v11Btn) {
        this.closeJourneyDrawer();
        this.closeSettingsPopover();
        this._dispatchV11ToolbarTrigger(v11Btn.getAttribute('data-v11-trigger'));
        return;
      }
      const portableBtn = e.target.closest('[data-portable-nav]');
      if (portableBtn) {
        this.closeJourneyDrawer();
        this.closeSettingsPopover();
        const pKey = portableBtn.getAttribute('data-portable-nav');
        if (pKey === 'bag') {
          this.state.inventorySubTab = 'bag';
          this.state.atPhysicalSmithyAnvil = false;
          this.toggleCodex('inventory');
          return;
        }
        if (pKey === 'wardrobe') {
          this.togglePortableWardrobe();
          return;
        }
        if (pKey === 'instrument') {
          this.togglePortableBardicInstrument();
          return;
        }
        if (pKey === 'journal') {
          this.toggleCodex('quests');
          return;
        }
        if (pKey === 'wave8_codex') {
          this.toggleWave8RosterAndCodexModal('codex');
          return;
        }
      }
      const codexBtn = e.target.closest('[data-codex-trigger]');
      if (codexBtn) {
        this.closeJourneyDrawer();
        this.closeSettingsPopover();
        const tab = codexBtn.getAttribute('data-codex-trigger');
        this.toggleCodex(tab);
        return;
      }
      const actionBtn = e.target.closest('[data-action-trigger]');
      if (actionBtn) {
        this.closeJourneyDrawer();
        const act = actionBtn.getAttribute('data-action-trigger');
        if (act === 'rest') {
          this.closeSettingsPopover();
          if (this.callbacks.onShortRest) this.callbacks.onShortRest();
          else this.showRegionBanner('营火短休', '队伍在峡谷避风处包扎伤势并调息以太');
        } else if (act === 'time_weather') {
          this.closeSettingsPopover();
          if (this.callbacks.onCycleTimeWeather) {
            this.callbacks.onCycleTimeWeather();
          } else {
            this.showRegionBanner('天象与昼夜流转', '山谷雾气与日光随钟摆悄然更迭');
          }
        } else if (act === 'settings') {
          this.toggleSettingsPopover();
        }
        return;
      }
      const camBtn = e.target.closest('[data-cam-op]');
      if (camBtn) {
        const op = camBtn.getAttribute('data-cam-op');
        if (op === 'rotate_l' && this.callbacks.onRotateCamera) this.callbacks.onRotateCamera(-1);
        if (op === 'rotate_r' && this.callbacks.onRotateCamera) this.callbacks.onRotateCamera(1);
        if (op === 'recenter' && this.callbacks.onRecenterCamera) this.callbacks.onRecenterCamera();
      }
    });

    if (combatTicker) {
      combatTicker.addEventListener('click', (e) => {
        const cmdBtn = e.target.closest('[data-ticker-cmd]');
        if (!cmdBtn) return;
        const cmd = cmdBtn.getAttribute('data-ticker-cmd');
        if (cmd === 'collapse') this.toggleCombatLog(false);
        else if (cmd === 'expand') this.toggleCombatLog(true);
        else this.toggleCombatLog();
      });
    }

    uiLayer.addEventListener('click', (e) => {
      const summonMountEl = e.target.closest('[data-summon-mount]');
      if (summonMountEl) {
        e.preventDefault();
        e.stopPropagation();
        this.hideTooltip();
        this._handleSummonMountAction(
          summonMountEl.getAttribute('data-summon-mount'),
          summonMountEl
        );
        return;
      }

      const togglePackEl = e.target.closest('[data-toggle-pack-beast]');
      if (togglePackEl && !togglePackEl.closest('[data-hook="mountStableModal"]')) {
        e.preventDefault();
        e.stopPropagation();
        this.hideTooltip();
        this._handleTogglePackBeastAction(
          togglePackEl.getAttribute('data-toggle-pack-beast') || 'pack_donkey',
          togglePackEl
        );
        return;
      }

      const hireBeastEl = e.target.closest('[data-hire-transport-beast]');
      if (hireBeastEl && !hireBeastEl.closest('[data-hook="regionalTradeModal"]')) {
        e.preventDefault();
        e.stopPropagation();
        this.hideTooltip();
        this._handleHireTransportBeastAction(
          hireBeastEl.getAttribute('data-hire-transport-beast') || 'pack_donkey',
          hireBeastEl
        );
        return;
      }

      const contextualPlaceEl = e.target.closest(
        '[data-contextual-place-trigger], [data-context-action], [data-tame-creature], [data-hail-convoy]'
      );
      if (contextualPlaceEl) {
        e.preventDefault();
        e.stopPropagation();
        this._handleContextualPlaceChipClick(contextualPlaceEl);
        return;
      }

      const quickTourEl = e.target.closest('[data-quick-tour-id]');
      if (quickTourEl) {
        e.preventDefault();
        e.stopPropagation();
        this.hideTooltip();
        this.closeJourneyDrawer();
        const presetId = quickTourEl.getAttribute('data-quick-tour-id') || '';
        this.triggerQuickLandmarkTour(presetId);
        return;
      }

      const openSettingsEl = e.target.closest('[data-action="open-settings"]');
      if (openSettingsEl && !openSettingsEl.closest('[data-hook="cornerCompass"]')) {
        this.hideTooltip();
        this.closeJourneyDrawer();
        this.toggleSettingsPopover();
      }
    });

    if (settingsPopover) {
      settingsPopover.addEventListener('click', (e) => {
        const cmdBtn = e.target.closest('[data-settings-cmd]');
        if (!cmdBtn) return;
        const cmd = cmdBtn.getAttribute('data-settings-cmd');
        this._handleSettingsCommand(cmd);
      });
      settingsPopover.addEventListener('input', (e) => {
        const slider = e.target.closest('[data-settings-slider]');
        if (!slider) return;
        this._handleSettingsSliderInput(
          slider.getAttribute('data-settings-slider'),
          slider.value
        );
      });
      settingsPopover.addEventListener('change', (e) => {
        const chk = e.target.closest('input[type="checkbox"][data-settings-check]');
        if (!chk) return;
        this._handleSettingsCheckboxChange(
          chk.getAttribute('data-settings-check'),
          Boolean(chk.checked)
        );
      });
    }

    if (this.els.guildBoardModal) {
      this.els.guildBoardModal.addEventListener('click', (e) => {
        const inspectBtn = e.target.closest('[data-action="inspect-guild-hall"], [data-guild-inspect-hall]');
        if (!inspectBtn) return;
        e.preventDefault();
        e.stopPropagation();
        this.enterGuildHallInspectMode('overview');
      });
      if (typeof MutationObserver !== 'undefined') {
        this._guildModalObserver = new MutationObserver(() => {
          this._ensureGuildModalInspectButton();
        });
        this._guildModalObserver.observe(this.els.guildBoardModal, { childList: true });
      }
    }

    if (this.els.guildHallInspectBar) {
      this.els.guildHallInspectBar.addEventListener('click', (e) => {
        const camBtn = e.target.closest('[data-guild-cam]');
        if (camBtn) {
          const preset = camBtn.getAttribute('data-guild-cam') || 'overview';
          this.state.guildHallCamPreset = preset;
          this.state.guildHallInspectPinned = true;
          this._renderGuildHallInspectBar();
          this.callbacks.onFocusGuildHallCamera?.(preset, this.state.guildHallInspectInfo);
          return;
        }
        const reopenBtn = e.target.closest('[data-action="reopen-guild-board"]');
        if (reopenBtn) {
          this.hideGuildHallInspectBar();
          if (typeof this.callbacks.onOpenGuild === 'function') {
            this.callbacks.onOpenGuild(this.state.guildHallInspectInfo?.branchId);
          } else {
            this.openGuildBoardModal(this.state.lastGuildViewData || {});
          }
          return;
        }
        const closeBtn = e.target.closest('[data-action="close-guild-inspect"]');
        if (closeBtn) {
          this.exitGuildHallInspectMode({ restoreCamera: true });
        }
      });
    }

    if (epilogueModal) {
      epilogueModal.addEventListener('click', (e) => {
        if (e.target === epilogueModal || e.target.closest('[data-epilogue-close]')) {
          this.closeEpilogueTapestry();
          return;
        }
        const jumpBtn = e.target.closest('[data-epilogue-jump]');
        if (jumpBtn) {
          const idx = jumpBtn.getAttribute('data-epilogue-jump');
          const targetSection = epilogueModal.querySelector(`[data-epilogue-chapter="${idx}"]`);
          if (targetSection && typeof targetSection.scrollIntoView === 'function') {
            targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    }

    this._onDocumentPointerDown = (e) => {
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;
      if (this.state.journeyDrawerOpen && !target.closest('[data-hook="cornerCompass"]')) {
        this.closeJourneyDrawer();
      }
      if (
        this.state.transportPopoverOpen &&
        !target.closest('[data-hook="deckTransportAnchor"]')
      ) {
        this.closeTransportQuickPopover();
      }
      if (this.state.twelveWeatherForecastState?.floaterOpen) {
        if (
          !target.closest('[data-hook="weatherForecastFloater"]') &&
          !target.closest('[data-hook="seasonWeatherCapsule"]')
        ) {
          this.closeWeatherForecastFloater();
        }
      }
      if (this.v11Panels && this.v11Panels.isSeasonWeatherPopoverOpen()) {
        if (
          !target.closest('[data-hook="seasonWeatherPopover"]') &&
          !target.closest('[data-hook="seasonWeatherCapsule"]') &&
          !target.closest('[data-v11-trigger="season_weather"]')
        ) {
          this.v11Panels.closeSeasonWeatherPopover();
        }
      }
      if (!this.state.settingsOpen) return;
      if (
        target.closest('[data-hook="settingsPopover"]') ||
        target.closest('[data-action-trigger="settings"]') ||
        target.closest('[data-action="open-settings"]')
      ) {
        return;
      }
      this.closeSettingsPopover();
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('pointerdown', this._onDocumentPointerDown);
    }

    codexModal.addEventListener('click', (e) => {
      if (e.target === codexModal) {
        this.closeCodex();
      }
    });

    if (this.els.wave8RosterCodexModal) {
      this.els.wave8RosterCodexModal.addEventListener('click', (e) => {
        if (e.target === this.els.wave8RosterCodexModal) {
          this.closeWave8RosterAndCodexModal();
        }
      });
    }

    this._onKeyDown = (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (this.state.epilogueOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.closeEpilogueTapestry();
        }
        return;
      }

      if (this.state.mode === 'title') {
        if (e.key === 'Escape' && this._hasEnteredWorldOnce) {
          this.setTitleVisible(false);
        }
        return;
      }

      if (this.state.mode === 'dialogue') {
        if (e.key >= '1' && e.key <= '9') {
          const idx = Number(e.key) - 1;
          const choice = this.state.dialogueChoices[idx];
          if (choice && this.state.dialogueOnChoice) {
            e.preventDefault();
            this.state.dialogueOnChoice(choice, idx);
          }
        }
        return;
      }

      if (e.key === 'F3') {
        e.preventDefault();
        this._handleSettingsCommand('toggle_telemetry');
        return;
      }

      if (e.key === 'Escape') {
        if (this.v11Panels && this.v11Panels.closeAllModals()) {
          this.hideTooltip();
          return;
        }
        if (this.v10Panels && this.v10Panels.closeAllModals()) {
          this.hideTooltip();
          return;
        }
        if (this.isWave8RosterAndCodexModalOpen()) {
          this.closeWave8RosterAndCodexModal();
          return;
        }
        if (this.state.settingsOpen) {
          this.closeSettingsPopover();
        } else if (this.state.guildHallInspectOpen && this.state.guildHallInspectPinned) {
          this.exitGuildHallInspectMode({ restoreCamera: true });
        } else if (this.state.codexOpen) {
          this.closeCodex();
        } else if (this.state.armedAbilityId) {
          this.hideTooltip();
          this.state.armedAbilityId = null;
          if (this.callbacks.onCancelTargeting) this.callbacks.onCancelTargeting();
          if (this.state.activeActor) {
            this.renderActionDeck(this.state.activeActor, this.state.combatState);
          }
        } else {
          this.hideTooltip();
          if (this.callbacks.onCancelTargeting) this.callbacks.onCancelTargeting();
          this.toggleSettingsPopover();
        }
        return;
      }

      const lower = e.key.toLowerCase();
      if (lower === 'g' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        this.closeSettingsPopover();
        this._dispatchV10ToolbarTrigger('guild', { source: 'hotkey' });
        return;
      } else if (lower === 't' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        this.closeSettingsPopover();
        this._dispatchV10ToolbarTrigger('trade', { source: 'hotkey' });
        return;
      } else if (lower === 'k' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        this.closeSettingsPopover();
        this._dispatchV10ToolbarTrigger('cooking', { source: 'hotkey' });
        return;
      } else if (lower === 'u' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        this.closeSettingsPopover();
        this._dispatchV11ToolbarTrigger('labyrinth');
        return;
      } else if (lower === 'h' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        this.closeSettingsPopover();
        this._dispatchV11ToolbarTrigger('homestead');
        return;
      } else if (lower === 'b' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        this.closeSettingsPopover();
        this._dispatchV11ToolbarTrigger('mount');
        return;
      }
      if (lower === 'm') {
        e.preventDefault();
        this.closeSettingsPopover();
        this.toggleCodex('map');
      } else if (lower === 'j') {
        e.preventDefault();
        this.closeSettingsPopover();
        this.toggleCodex('deduction');
      } else if (lower === 'i' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        this.closeSettingsPopover();
        this.state.inventorySubTab = 'bag';
        this.state.atPhysicalSmithyAnvil = false;
        this.toggleCodex('inventory');
      } else if (lower === 'c' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        this.closeSettingsPopover();
        this.togglePortableWardrobe();
      } else if (lower === 'v' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        this.closeSettingsPopover();
        this.togglePortableBardicInstrument();
      } else if (lower === 'p' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        this.closeSettingsPopover();
        this.toggleCodex('character');
      } else if (lower === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        this.closeSettingsPopover();
        this.toggleWave8RosterAndCodexModal('codex');
      } else if (lower === 'l' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        this.toggleCombatLog();
      } else if (
        lower === 'f' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !this.state.codexOpen &&
        !this.state.settingsOpen &&
        Array.isArray(this.state.proximityPrompts) &&
        this.state.proximityPrompts.length > 0 &&
        !this.state.combatState?.active
      ) {
        e.preventDefault();
        this.triggerContextualPlaceInteraction();
      } else if (lower === 'r' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        this.closeSettingsPopover();
        if (this.callbacks.onShortRest) this.callbacks.onShortRest();
      } else if (e.key >= '1' && e.key <= '9' && !this.state.codexOpen && !this.state.settingsOpen) {
        const slotIdx = Number(e.key) - 1;
        const ab = this.state.hotbarAbilities[slotIdx];
        if (ab && !ab.disabled) {
          e.preventDefault();
          this._triggerHotbarAbility(ab, slotIdx);
        }
      } else if (e.code === 'Space' && !this.state.codexOpen && !this.state.settingsOpen && this.state.combatState?.active) {
        e.preventDefault();
        if (this.callbacks.onEndTurn) this.callbacks.onEndTurn();
      }
    };

    if (this._legacyGlobalKeydownEnabled && typeof window !== 'undefined') {
      window.addEventListener('keydown', this._onKeyDown);
      this._globalKeydownAttached = true;
    }

    uiLayer.addEventListener('pointerleave', () => this.hideTooltip());
  }

  destroy() {
    if (typeof window !== 'undefined' && this._onKeyDown && this._globalKeydownAttached) {
      window.removeEventListener('keydown', this._onKeyDown);
      this._globalKeydownAttached = false;
    }
    if (typeof document !== 'undefined' && this._onDocumentPointerDown) {
      document.removeEventListener('pointerdown', this._onDocumentPointerDown);
    }
    if (this._telemetryObserver) {
      this._telemetryObserver.disconnect();
      this._telemetryObserver = null;
    }
    if (this._telemetryBodyObserver) {
      this._telemetryBodyObserver.disconnect();
      this._telemetryBodyObserver = null;
    }
    if (this._guildModalObserver) {
      this._guildModalObserver.disconnect();
      this._guildModalObserver = null;
    }
    if (this._weaponPreviewStage) {
      this._weaponPreviewStage.dispose();
      this._weaponPreviewStage = null;
    }
    if (this._heroPreviewStage) {
      this._heroPreviewStage.dispose();
      this._heroPreviewStage = null;
    }
    if (this._bannerTimer) clearTimeout(this._bannerTimer);
    if (this._hostileBannerTimer) clearTimeout(this._hostileBannerTimer);
    if (this._hostileBannerFadeTimer) clearTimeout(this._hostileBannerFadeTimer);
    if (this._ecologyAutoFoldTimer) clearTimeout(this._ecologyAutoFoldTimer);
    if (this._placeToastTimer) clearTimeout(this._placeToastTimer);
    if (this._d20Timer) clearInterval(this._d20Timer);
  }

  toggleJourneyDrawer(forceOpen) {
    const next = typeof forceOpen === 'boolean' ? forceOpen : !this.state.journeyDrawerOpen;
    this.state.journeyDrawerOpen = next;
    if (this.els.journeyDrawer) {
      this.els.journeyDrawer.classList.toggle('is-hidden', !next);
    }
    if (this.els.journeyDrawerBtn) {
      this.els.journeyDrawerBtn.classList.toggle('is-drawer-open', next);
      this.els.journeyDrawerBtn.setAttribute('aria-expanded', next ? 'true' : 'false');
    }
    return next;
  }

  closeJourneyDrawer() {
    return this.toggleJourneyDrawer(false);
  }

  /* ==========================================================================
   * 0B. ANTIQUE-BRONZE COMPACT TELEMETRY MICRO-PLAQUE & SEASON OIL CREST
   * ========================================================================== */

  _formatAntiqueTelemetryText(rawText) {
    const str = String(rawText || '');
    const m = str.match(
      /(\d+)\s*FPS[\s\S]*?([\d.]+)\s*ms[\s\S]*?(\d+)\s*DrawCalls[\s\S]*?([\d.]+[kKmM]?)\s*三角面[\s\S]*?(\d+)\s*区块/i
    );
    if (m) {
      this._lastParsedTelemetry = {
        fps: m[1],
        ms: m[2],
        draws: m[3],
        tris: m[4],
        chunks: m[5]
      };
    }
    const snap = this._lastParsedTelemetry;
    if (!snap) {
      return cleanText(str);
    }
    if (this.state.telemetryExpanded) {
      return `${snap.fps}帧 | 耗时 ${snap.ms}ms | 绘制 ${snap.draws} | 面数 ${snap.tris} | 区块 ${snap.chunks}`;
    }
    return `${snap.fps}帧 | 绘制 ${snap.draws} | 区块 ${snap.chunks}`;
  }

  _enhanceTelemetryPillElement(pill) {
    if (!pill || pill.dataset.v12AntiqueBound === '1') return;
    pill.dataset.v12AntiqueBound = '1';
    pill.classList.add('crpg-antique-telemetry-plaque');
    pill.setAttribute('title', '性能遥测微标：点击展开或收起渲染详情 [F3 隐藏]');

    const spans = pill.querySelectorAll('span');
    const textSpan = spans.length > 1 ? spans[spans.length - 1] : spans[0] || pill;
    this._telemetryTextSpan = textSpan;

    let syncing = false;
    const syncText = () => {
      if (syncing || !textSpan) return;
      const cur = textSpan.textContent || '';
      if (cur.includes('FPS') || cur.includes('DrawCalls') || cur.includes('\u00b7')) {
        syncing = true;
        textSpan.textContent = this._formatAntiqueTelemetryText(cur);
        pill.classList.toggle('is-expanded', Boolean(this.state.telemetryExpanded));
        syncing = false;
      }
    };

    syncText();

    if (typeof MutationObserver !== 'undefined') {
      if (this._telemetryObserver) this._telemetryObserver.disconnect();
      this._telemetryObserver = new MutationObserver(() => syncText());
      this._telemetryObserver.observe(textSpan, {
        childList: true,
        characterData: true,
        subtree: true
      });
    }

    pill.addEventListener('click', (e) => {
      e.stopPropagation();
      this.state.telemetryExpanded = !this.state.telemetryExpanded;
      pill.classList.toggle('is-expanded', Boolean(this.state.telemetryExpanded));
      if (this._telemetryTextSpan && this._lastParsedTelemetry) {
        syncing = true;
        this._telemetryTextSpan.textContent = this._formatAntiqueTelemetryText('');
        syncing = false;
      }
    });
  }

  _bindAntiqueTelemetryEnhancer() {
    if (typeof document === 'undefined') return;
    const existing = document.getElementById('cinder-crown-telemetry-pill');
    if (existing) {
      this._enhanceTelemetryPillElement(existing);
      return;
    }
    if (typeof MutationObserver !== 'undefined' && document.body) {
      this._telemetryBodyObserver = new MutationObserver(() => {
        const found = document.getElementById('cinder-crown-telemetry-pill');
        if (found) {
          this._enhanceTelemetryPillElement(found);
          if (this._telemetryBodyObserver) {
            this._telemetryBodyObserver.disconnect();
            this._telemetryBodyObserver = null;
          }
        }
      });
      this._telemetryBodyObserver.observe(document.body, { childList: true });
    }
  }

  _upgradeSeasonWeatherCapsuleDom() {
    const cap = this.els?.seasonWeatherCapsule;
    if (!cap) return;
    cap.removeAttribute('title');
    const sw = this.state?.lastSeasonWeatherState || {};
    const txtEl = cap.querySelector('.v11-celestial-pill-text');
    const rawLabel = txtEl ? txtEl.textContent || '' : '';
    const entry = resolveTwelveWeatherEntry(
      sw.weatherId || sw.currentWeatherId || sw.weatherNameZh || rawLabel || 'clear_sky'
    );
    const rawSeason = cleanText(sw.seasonNameZh || sw.seasonLabel || '仲夏').split(/[\s|]/)[0] || '仲夏';
    const seasonShort = rawSeason.slice(0, 2);
    const shortWeatherMap = {
      clear_sky: t('hud.weather.clear', {}, '晴空'),
      spring_sakura: '樱吹雪',
      passing_shower: t('hud.weather.rain', {}, '太阳雨'),
      thunderstorm: '雷暴',
      dense_mist: t('hud.weather.fog', {}, '浓雾'),
      autumn_gale: '秋风',
      blizzard: t('hud.weather.snow', {}, '暴雪'),
      volcanic_ash: '火山灰',
      mana_aurora_tide: '极光潮',
      demon_solar_eclipse: '魔蚀',
      crimson_blood_rain: '绯雨',
      starfall_meteor: '星陨'
    };
    const weatherShort = cleanText(sw.shortWeatherNameZh || shortWeatherMap[entry.id] || entry.nameZh);
    const displayLabel = `${seasonShort}|${weatherShort}`;
    const surfaceMicro = cleanText(sw.surfaceMicroZh || entry.surfaceMicroZh);
    const voxelWeatherIconId = resolveWeatherToVoxelIconId(entry.id);

    cap.setAttribute('data-weather-id', entry.id);
    cap.setAttribute('aria-label', `十二天象：${displayLabel}（悬停查看湿度、魔素浓度与三时辰演化预告）`);
    cap.innerHTML = `
      <span class="v11-celestial-pill-icons v18-weather-crest-svg-wrap">${renderVoxelIconImgHtml(voxelWeatherIconId, 18, 'v19-weather-voxel-icon')}</span>
      <span class="v11-celestial-pill-text">${escapeHtml(displayLabel)}</span>
    `;
    this.updateTwelveWeatherForecastHud({
      ...sw,
      weatherId: entry.id,
      weatherNameZh: entry.nameZh,
      surfaceMicroZh: surfaceMicro
    });
  }

  /* ==========================================================================
   * 1. FULL-BLEED TITLE OVERLAY & 12-RACE / 12-CLASS SCROLLABLE FORGE
   * ========================================================================== */

  setTitleVisible(visible) {
    const showTitle = Boolean(visible);
    const inCombatNow = Boolean(this.state.combatState && this.state.combatState.active);
    if (showTitle) {
      this.closeSettingsPopover();
      this.updateTargetPlaque(null);
      if (this.state.ccWizardOpen) {
        this.closeCharacterCreationWizard({ enteringWorld: true });
      }
      this.setHudMode('title');
    } else {
      this._hasEnteredWorldOnce = true;
      if (this._heroPreviewStage && !(this.state.codexOpen && this.state.codexTab === 'character')) {
        this._heroPreviewStage.pause();
      }
      const nextMode = inCombatNow ? 'combat' : 'exploration';
      this.setHudMode(nextMode);
      if (this.state.activeActor) {
        this.renderActionDeck(this.state.activeActor, this.state.combatState);
      }
    }
  }

  hideTitleScreen() {
    this.setTitleVisible(false);
  }

  showTitleScreen() {
    this.state.titleDrawer = null;
    this.renderTitleAndCreator(this._lastTitleConfig || {});
    this.setTitleVisible(true);
  }

  _syncHeroVoxelPreviewStage(customSpec = null) {
    let targetCanvas = null;
    let spec = customSpec;
    if (this.state.codexOpen && this.state.codexTab === 'character' && this.els.codexModal) {
      targetCanvas = this.els.codexModal.querySelector('[data-hero-voxel-canvas="1"]');
    }
    if (!targetCanvas) {
      if (this._heroPreviewStage) this._heroPreviewStage.pause();
      return;
    }
    if (!spec) {
      const c = this.campaignDraft?.character || {};
      spec = {
        raceId: c.raceId || 'human',
        subraceId: c.subraceId || '',
        classId: c.classId || 'fighter',
        subclassId: c.subclassId || ''
      };
    }
    if (!this._heroPreviewStage) {
      this._heroPreviewStage = new HeroVoxelShowcaseStage3D();
    }
    this._heroPreviewStage.mount(targetCanvas);
    this._heroPreviewStage.setHeroSpec(spec);
  }

  _normalizeForgeSubList(list) {
    if (!Array.isArray(list) || list.length === 0) return [];
    return list.map((item, idx) => ({
      id: cleanText(item.id || `sub_${idx}`),
      name: stripEnglishDup(item.name || item.title || item.label || `支系 ${idx + 1}`),
      shortName: stripEnglishDup(item.shortName || item.name || `支系 ${idx + 1}`),
      desc: cleanText(
        item.desc ||
          item.description ||
          item.lore ||
          (Array.isArray(item.passiveTraits) ? item.passiveTraits[0] : '') ||
          ''
      ),
      abilityBonuses: item.abilityBonuses ? { ...item.abilityBonuses } : null,
      icon: item.icon || null
    }));
  }

  renderTitleAndCreator(config = {}) {
    injectV13WeaponSmithyStyles();
    this._lastTitleConfig = config;
    this.state.titleDrawer = null;

    const form = this.state.creatorForm;
    if (config.seed && !this._seedInitialized) {
      form.seed = cleanText(config.seed);
      this.campaignDraft.setSeed(form.seed);
      this._seedInitialized = true;
    }
    if (config.heroName && !this._heroInitialized) {
      form.heroName = cleanText(config.heroName);
      this.ccRuleBuilder.characterName = form.heroName;
      this.campaignDraft.updateStep4OriginAndIdentity({ name: form.heroName });
      this._heroInitialized = true;
    }

    let effectiveHasSave = config.hasSave;
    if (
      effectiveHasSave === undefined &&
      config.recentSaveSummary === undefined &&
      !config.isScanningSaves
    ) {
      effectiveHasSave = Boolean(
        typeof localStorage !== 'undefined' &&
          (localStorage.getItem('cinder_crown_save_v7') ||
            localStorage.getItem('cinder_crown_v7_save_slot_1'))
      );
    }

    const effectiveConfig = {
      ...config,
      hasSave: effectiveHasSave,
      loadErrorBannerZh:
        config.loadErrorBannerZh !== undefined
          ? config.loadErrorBannerZh
          : this.state.titleLoadErrorBannerZh
    };

    const menuState = resolveTitleMenuState(effectiveConfig);
    if (this.els.titleScreen) {
      this.els.titleScreen.innerHTML = renderStandardTitleMenuHtml(effectiveConfig);
      this._bindTitleScreenActions(effectiveConfig, menuState);
    }

    if (this._heroPreviewStage && !(this.state.codexOpen && this.state.codexTab === 'character')) {
      this._heroPreviewStage.pause();
    }
    return menuState;
  }

  _bindTitleScreenActions(config = {}, menuState = null) {
    const screen = this.els.titleScreen;
    if (!screen) return;
    const resolvedState = menuState || resolveTitleMenuState(config);

    const handleContinueOutcome = (outcome) => {
      if (outcome && typeof outcome === 'object' && outcome.ok === false) {
        this.state.titleLoadErrorBannerZh =
          cleanText(outcome.message || outcome.error?.message || '') ||
          '读取最近存档失败，请通过读取存档检查槽位或恢复备份。';
        this.setTitleVisible(true);
        this.renderTitleAndCreator({
          ...config,
          loadErrorBannerZh: this.state.titleLoadErrorBannerZh
        });
        return;
      }
      this.state.titleLoadErrorBannerZh = '';
      if (config.autoHideOnContinue !== false) {
        this.setTitleVisible(false);
      }
    };

    screen.querySelectorAll('[data-title-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-title-action');

        if (action === 'continue_game') {
          if (!resolvedState.continueEnabled) {
            return;
          }
          const onCont = config.onContinueGame || this.callbacks.onContinueGame;
          if (typeof onCont !== 'function') {
            handleContinueOutcome({
              ok: false,
              message: '未检测到可用的最近存档读取服务，绝不自动降级开启新游戏。'
            });
            return;
          }
          try {
            const res = onCont(resolvedState.recentSaveSummary || null);
            if (res && typeof res.then === 'function') {
              res.then(
                (asyncOutcome) => handleContinueOutcome(asyncOutcome),
                (err) =>
                  handleContinueOutcome({
                    ok: false,
                    message: err?.message || '读取最近存档异常中断。'
                  })
              );
            } else {
              handleContinueOutcome(res);
            }
          } catch (err) {
            handleContinueOutcome({
              ok: false,
              message: err?.message || '读取最近存档异常中断。'
            });
          }
          return;
        }

        if (action === 'new_game') {
          this.state.titleLoadErrorBannerZh = '';
          this.openCharacterCreationWizard({
            step: 1,
            onConfirm: (draftSnapshot) => {
              const onConfirmCb =
                config.onCreateCharacter ||
                this.callbacks.onCreateCharacter ||
                config.onStartGame ||
                this.callbacks.onStartGame;
              if (typeof onConfirmCb === 'function') {
                onConfirmCb(draftSnapshot);
              }
            }
          });
          return;
        }

        if (action === 'load_save') {
          const onLoad = config.onLoadSave || this.callbacks.onLoadSave;
          if (typeof onLoad === 'function') {
            onLoad();
          } else {
            this.openCodex('saves');
          }
          return;
        }

        if (action === 'open_settings') {
          this.openSettingsPopover({ allowOnTitle: true });
          if (
            typeof config.onOpenSettings === 'function' &&
            config.onOpenSettings !== this.callbacks.onOpenSettings
          ) {
            config.onOpenSettings(true);
          }
          return;
        }

        if (action === 'exit_game') {
          const onExit = config.onExitGame || this.callbacks.onExitGame;
          if (typeof onExit === 'function') {
            onExit();
          }
        }
      });
    });
  }

  /* ==========================================================================
   * 2. PARTY PORTRAIT RAIL & ROTATABLE COMPASS ROSE
   * ========================================================================== */

  renderPartyRail(party = [], selectedId = null, activeTurnId = null, callbacks = {}) {
    const list = Array.isArray(party) ? party : [];
    this._lastPartyUnits = list;
    if (callbacks.guildRankCode || callbacks.guildRank) {
      this.state.guildRankCode = String(callbacks.guildRankCode || callbacks.guildRank).toUpperCase();
    }
    if (callbacks.guildRankTitle) {
      this.state.guildRankTitle = cleanText(callbacks.guildRankTitle);
    }
    if (callbacks.activeMealBuff !== undefined) {
      this.state.activeMealBuff = callbacks.activeMealBuff;
    }
    this.renderPartyStatusStrip();
    const onSelect = callbacks.onSelectMember || this.callbacks.onSelectPartyMember;

    this.els.partyRail.innerHTML = list
      .map((member, idx) => {
        const id = member.id ?? `party_${idx}`;
        this._knownUnitsById.set(id, member);
        const hp = Math.max(0, Number(member.hp ?? 24));
        const maxHp = Math.max(1, Number(member.maxHp ?? 24));
        const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
        const lv = Math.max(1, Number(member.level ?? 3));
        const mpCur = Number(
          member.mp ??
            (Array.isArray(member.spellSlots)
              ? member.spellSlots.reduce((acc, s) => acc + Number(s?.current ?? s ?? 0), 0)
              : 4)
        );
        const mpMax = Math.max(
          1,
          Number(
            member.maxMp ??
              (Array.isArray(member.spellSlots)
                ? member.spellSlots.reduce((acc, s) => acc + Number(s?.max ?? s ?? 2), 0)
                : Math.max(mpCur, 4))
          )
        );
        const mpPct = Math.max(0, Math.min(100, (mpCur / mpMax) * 100));
        const isSelected = selectedId ? id === selectedId : idx === 0;
        const isTurn = activeTurnId && id === activeTurnId;

        return `
          <button
            type="button"
            class="party-medallion v19-slim-medallion ${isSelected ? 'is-selected' : ''} ${isTurn ? 'is-turn-active' : ''} ${hp <= 0 ? 'is-downed' : ''}"
            data-party-id="${escapeHtml(id)}"
            title="${escapeHtml(member.name || '同伴')} Lv.${lv} | HP ${hp}/${maxHp} | MP ${mpCur}/${mpMax} | AC ${member.ac ?? 14}"
            aria-label="${escapeHtml(member.name || '同伴')} Lv.${lv}"
          >
            <span class="party-portrait-art">
              ${renderOilPortraitImgHtml(member, 'party-bust-img', member.name)}
              <span class="v19-party-lv-tag crpg-party-lv-shield tabular-nums">L${lv}</span>
            </span>
            <span class="party-hp-track">
              <span class="party-hp-fill" style="width:${pct.toFixed(1)}%"></span>
            </span>
            <span class="party-mp-track"><span class="party-mp-fill" style="width:${mpPct.toFixed(1)}%"></span></span></button>`;
      })
      .join('');

    this.els.partyRail.querySelectorAll('[data-party-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-party-id');
        if (onSelect) onSelect(id);
      });
    });
  }

  updateCompassYaw(radians = 0, coordsText = '') {
    const deg = -(Number(radians) || 0) * (180 / Math.PI);
    if (this.els.compassDial) {
      this.els.compassDial.style.transform = `rotate(${deg.toFixed(2)}deg)`;
    }
    if (coordsText && this.els.compassCoords) {
      const cleaned = cleanText(coordsText);
      this.els.compassCoords.textContent = cleaned;
      const regionPart = cleaned.split('[')[0]?.split('|')[0]?.trim();
      if (regionPart && regionPart !== this.state.regionalEcologyState?.regionNameZh) {
        this._autoRefreshRegionalEcologyFromHudState({ regionNameZh: regionPart });
      }
    }
  }

  /**
   * Updates the compact Dual-Realm Compass Crest (`data-hook="hudRealmCrest"`)
   * without DOM churn when realm scope has not changed.
   * Accepts `{ realmScope, badgeLabelZh, mandatoryOnlineVisibility }` from `RealmVisibilityPolicy`.
   */
  updateRealmBadge(realmPolicy = null) {
    const policy = realmPolicy && typeof realmPolicy === 'object' ? realmPolicy : {};
    const rawScope = String(policy.realmScope || '').trim().toLowerCase();
    const isSharedHub =
      rawScope === 'shared_hub_public' ||
      (rawScope !== 'private_outer_world' && policy.mandatoryOnlineVisibility === true);
    const resolvedScope = isSharedHub ? 'shared_hub_public' : 'private_outer_world';
    const isOfflineHub =
      isSharedHub &&
      (policy.networkOnline === false || policy.offlineFallbackMode === 'local_solo_degraded');

    const labelZh = isSharedHub ? '共享核心' : '个人异境';
    const tooltipZh = isSharedHub
      ? isOfflineHub
        ? '共享核心区·离线单人'
        : '共享核心区·联机可见'
      : '个人野外·默认仅己可见，邀友可入';
    const renderKey = `${resolvedScope}|${labelZh}|${tooltipZh}`;

    const snapshot = Object.freeze({
      realmScope: resolvedScope,
      labelZh,
      tooltipZh,
      mandatoryOnlineVisibility: isSharedHub
    });
    this.state.realmPolicyState = snapshot;

    const crestEl = this.els?.hudRealmCrest;
    if (!crestEl) {
      return { ...snapshot, updated: false };
    }

    if (
      this._lastRealmCrestRenderKey === renderKey &&
      crestEl.getAttribute?.('data-realm-scope') === resolvedScope
    ) {
      return { ...snapshot, updated: false };
    }

    crestEl.classList?.toggle?.('is-realm-hub', isSharedHub);
    crestEl.classList?.toggle?.('is-realm-wild', !isSharedHub);
    crestEl.setAttribute?.('data-realm-scope', resolvedScope);
    crestEl.setAttribute?.('title', tooltipZh);
    crestEl.setAttribute?.('aria-label', tooltipZh);

    const iconEl = this.els?.hudRealmCrestIcon || crestEl.querySelector?.('[data-hook="hudRealmCrestIcon"]');
    const labelEl = this.els?.hudRealmCrestLabel || crestEl.querySelector?.('[data-hook="hudRealmCrestLabel"]');
    const iconSvg = isSharedHub ? REALM_CREST_LANTERN_SVG : REALM_CREST_PINE_GATE_SVG;

    if (iconEl && labelEl) {
      iconEl.innerHTML = iconSvg;
      labelEl.textContent = labelZh;
    } else {
      crestEl.innerHTML = `<span class="crpg-realm-crest-icon" data-hook="hudRealmCrestIcon">${iconSvg}</span><span class="crpg-realm-crest-label" data-hook="hudRealmCrestLabel">${labelZh}</span>`;
    }

    this._lastRealmCrestRenderKey = renderKey;
    this.hudModeController?.syncModalVisibility?.(this.els);
    return { ...snapshot, updated: true };
  }

  /* ==========================================================================
   * 3. BG3 BOTTOM-CENTER SCULPTED TACTICAL DECK & RICH HOVER TOOLTIPS
   * ========================================================================== */

  renderActionDeck(actor, combatState = null, callbacks = {}) {
    if (!actor) return;
    injectV13WeaponSmithyStyles();
    this.state.activeActor = actor;
    if (actor.id) this._knownUnitsById.set(actor.id, actor);
    this.state.combatState = combatState;

    const combatFlag =
      combatState && typeof combatState.active === 'boolean' ? combatState.active : null;
    const curHudMode = this.getHudMode();
    if (
      combatFlag !== null &&
      curHudMode !== 'title' &&
      curHudMode !== 'creator' &&
      curHudMode !== 'dialogue'
    ) {
      if (combatFlag) {
        this.setHudMode('combat');
      } else if (curHudMode === 'combat') {
        this.setHudMode('exploration');
      }
    }
    const nowInCombat = this.getHudMode() === 'combat' || Boolean(combatState && combatState.active);

    if (nowInCombat && !this._wasInCombatForTicker) {
      this.toggleCombatLog(true);
    } else if (!nowInCombat && this._wasInCombatForTicker) {
      this.toggleCombatLog(false);
    }
    this._wasInCombatForTicker = nowInCombat;

    if (nowInCombat && !this._wasInCombatForDeck) {
      this.state.exploreDeckExpanded = false;
    }
    this._wasInCombatForDeck = nowInCombat;

    Object.assign(this.callbacks, callbacks);

    if (Array.isArray(callbacks.party || actor.party)) {
      this.renderPartyRail(
        callbacks.party || actor.party,
        actor.id,
        combatState?.currentActorId || null,
        callbacks
      );
    }

    if (combatState) {
      this.renderInitiativeRibbon(combatState, callbacks);
    }
    this._autoRefreshTacticalBadgesFromContext();

    const hp = Math.max(0, Number(actor.hp ?? 28));
    const maxHp = Math.max(1, Number(actor.maxHp ?? 28));
    const hpPct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
    const ac = Number(actor.ac ?? 15);
    const level = Math.max(1, Number(actor.level ?? 3));

    const res = actor.resources || {};
    const actionsLeft = Number(res.action ?? actor.actionsLeft ?? actor.action ?? (actor.hasAction === false ? 0 : 1));
    const bonusLeft = Number(res.bonus ?? actor.bonusActionsLeft ?? actor.bonusAction ?? (actor.hasBonusAction === false ? 0 : 1));
    const reactionLeft = Number(res.reaction ?? actor.reactionsLeft ?? actor.reaction ?? (actor.hasReaction === false ? 0 : 1));

    const rawMoveLeft =
      actor.moveRemainingMeters ??
      res.moveRemainingMeters ??
      combatState?.budgetAfter?.moveRemainingMeters ??
      actor.moveRemaining ??
      res.moveRemaining ??
      res.move ??
      actor.moveLeft ??
      actor.movementLeft ??
      9.0;
    const moveLeft = Math.max(0, Number.isFinite(Number(rawMoveLeft)) ? Number(rawMoveLeft) : 0);
    const rawMaxMove =
      actor.baseMoveSpeedMeters ??
      res.baseMoveSpeedMeters ??
      combatState?.budgetAfter?.baseMoveSpeedMeters ??
      actor.baseMoveSpeed ??
      res.maxMove ??
      actor.maxMove ??
      actor.speedMeters ??
      9.0;
    const maxMove = Math.max(
      0.1,
      Number.isFinite(Number(rawMaxMove)) && Number(rawMaxMove) > 0 ? Number(rawMaxMove) : 9.0
    );
    const movePct = Math.max(0, Math.min(100, (moveLeft / maxMove) * 100));

    const spellSlots = this._normalizeSpellSlots(actor);
    const concSpell = actor.concentration || actor.concentratingOn || null;
    const concName = typeof concSpell === 'object' ? concSpell?.name || concSpell?.spellName : concSpell;

    const abilities = this._normalizeActorAbilities(actor);
    abilities.forEach((ab, idx) => {
      if (!ab.hotkey && idx < 9) ab.hotkey = `数字键 ${idx + 1}`;
      ab._schoolTheme = classifySpellSchoolTheme(ab);
    });
    this.state.hotbarAbilities = abilities;

    const inCombat = nowInCombat;
    const isPlayerTurn = !inCombat || combatState?.isPlayerTurn !== false;
    const isExploreCompact = !inCombat && !this.state.exploreDeckExpanded;
    const visibleSlotCount = isExploreCompact ? 9 : 18;

    const totalMpCur = Number(
      actor.mp ?? spellSlots.reduce((acc, sl) => acc + Math.max(0, Number(sl.current ?? 0)), 0)
    );
    const totalMpMax = Math.max(
      1,
      Number(actor.maxMp ?? spellSlots.reduce((acc, sl) => acc + Math.max(1, Number(sl.max ?? 1)), 0))
    );
    const mpPct = Math.max(0, Math.min(100, (totalMpCur / totalMpMax) * 100));

    const forgedArtIds = new Set(
      [actor?.equippedWeaponSkills?.mainHand?.id, actor?.equippedWeaponSkills?.offHand?.id].filter(Boolean)
    );
    const usedBarVoxelIds = new Set();
    const resolveDistinctSlotVoxelId = (ab, idx) => {
      const explicitCustom = ab?.voxelIconId || ab?.raw?.voxelIconId || '';
      const isForgedArt = Boolean(ab?.id && forgedArtIds.has(ab.id));
      let candidate = '';
      if (explicitCustom) {
        candidate = resolveItemOrDishToVoxelIconId(explicitCustom);
      } else if (isForgedArt) {
        candidate = resolveAbilityOrSystemToVoxelIconId(ab);
      } else if (isExploreCompact && idx < 9) {
        candidate = DEFAULT_HOTBAR_9_VOXEL_ICONS[idx];
      } else if (!ab && idx < 9) {
        candidate = DEFAULT_HOTBAR_9_VOXEL_ICONS[idx];
      } else if (ab) {
        const rawActId = String(ab.id || '').trim().toLowerCase();
        if (idx < 9 && STARTER_GENERIC_ACTION_IDS_SET.has(rawActId) && !inCombat) {
          candidate = DEFAULT_HOTBAR_9_VOXEL_ICONS[idx];
        } else {
          candidate = resolveAbilityOrSystemToVoxelIconId(ab);
        }
      } else {
        candidate = DIVERSE_HOTBAR_18_DEDUP_POOL[idx % DIVERSE_HOTBAR_18_DEDUP_POOL.length];
      }

      if (!isForgedArt && usedBarVoxelIds.has(candidate)) {
        const preferred = idx < 9 ? DEFAULT_HOTBAR_9_VOXEL_ICONS[idx] : '';
        if (preferred && !usedBarVoxelIds.has(preferred)) {
          candidate = preferred;
        } else {
          const replacement = DIVERSE_HOTBAR_18_DEDUP_POOL.find((vid) => !usedBarVoxelIds.has(vid));
          if (replacement) candidate = replacement;
        }
      }
      usedBarVoxelIds.add(candidate);
      return candidate;
    };

    const slotsHtml = Array.from({ length: visibleSlotCount }, (_, idx) => {
      const ab = abilities[idx];
      const rowCls = idx >= 9 ? 'is-secondary-row' : 'is-primary-row';
      const hotkeyLabel =
        idx < 9
          ? `<span class="slot-hotkey" style="text-shadow:0 1px 2px #000,0 0 4px #000;color:#f3e5c8;z-index:2;">${idx + 1}</span>`
          : '';
      const slotVoxelId = resolveDistinctSlotVoxelId(ab, idx);
      if (!ab) {
        if (idx < 9) {
          return `<div class="bg3-slot has-oil-art ${rowCls}" data-slot-idx="${idx}">${renderBakedAbilitySlotArtHtml(slotVoxelId, isExploreCompact ? 40 : 46, '', slotVoxelId)}${hotkeyLabel}</div>`;
        }
        return `<div class="bg3-slot is-empty ${rowCls}">${hotkeyLabel}</div>`;
      }
      const costClass =
        ab.costType === 'bonus'
          ? 'cost-bonus'
          : ab.costType === 'reaction'
            ? 'cost-reaction'
            : 'cost-action';
      const schoolKey = ab._schoolTheme?.key || 'martial';
      const isArmed = this.state.armedAbilityId && this.state.armedAbilityId === ab.id;
      const qtyHtml =
        !isExploreCompact && ab.quantity !== undefined && ab.quantity !== null
          ? `<span class="slot-qty-badge" style="text-shadow:0 1px 2px #000,0 0 4px #000;z-index:2;">x${Number(ab.quantity)}</span>`
          : '';
      const romanPip =
        !isExploreCompact && ab.spellLevel > 0
          ? `<span class="slot-roman-pip tabular-nums" style="text-shadow:0 1px 2px #000,0 0 4px #000;color:#b8dfff;z-index:2;">${ROMAN_LEVELS[ab.spellLevel - 1] || ab.spellLevel}</span>`
          : '';

      return `<button type="button" class="bg3-slot has-oil-art ${rowCls} school-${schoolKey} ${isArmed ? 'is-armed' : ''} ${ab.disabled ? 'is-unusable' : ''}" data-slot-idx="${idx}" ${ab.disabled ? 'disabled' : ''} aria-label="${escapeHtml(ab.name)}">${renderBakedAbilitySlotArtHtml(ab, isExploreCompact ? 40 : 46, '', slotVoxelId)}${hotkeyLabel}${romanPip}${qtyHtml}<span class="slot-cost-dot ${costClass}"></span></button>`;
    }).join('');

    this.els.actionDeck.classList.toggle('is-explore-compact', isExploreCompact);
    this.els.actionDeck.classList.toggle('is-combat-expanded', !isExploreCompact);
    if (this.els.bottomLeftStackDock) {
      this.els.bottomLeftStackDock.classList.toggle('is-above-expanded-deck', !isExploreCompact);
    }
    if (this.els.combatTicker) {
      this.els.combatTicker.classList.toggle('is-combat-elevated', !isExploreCompact);
    }
    if (this.els.uiLayer) {
      this.els.uiLayer.classList.toggle('has-expanded-action-deck', !isExploreCompact);
    }
    this.syncBottomBarWidgetAvoidance();

    const expandedCombatDetailsHtml = isExploreCompact
      ? ''
      : `
        <div class="deck-resources-row">
          <div class="gem-pip-cluster" aria-label="动作资源宝石">
            <span class="gem-pip gem-action ${actionsLeft > 0 ? '' : 'is-spent'}" title="标准动作: ${actionsLeft}"></span>
            <span class="gem-pip gem-bonus ${bonusLeft > 0 ? '' : 'is-spent'}" title="附赠动作: ${bonusLeft}"></span>
            <span class="gem-pip gem-reaction ${reactionLeft > 0 ? '' : 'is-spent'}" title="反应: ${reactionLeft}"></span>
          </div>
          <div class="spell-slot-cluster" aria-label="法术环位">
            ${spellSlots
              .map(
                (sl) => `
              <span class="roman-slot-box tabular-nums ${sl.current <= 0 ? 'is-empty' : ''}" title="${sl.roman} 环法术位: ${sl.current}/${sl.max}">
                <span>${sl.roman}</span>
                <span>${sl.current}</span>
              </span>`
              )
              .join('')}
          </div>
        </div>
        <div class="deck-move-and-conc">
          <div class="move-meter-track" data-move-remaining-meters="${moveLeft.toFixed(2)}" data-base-move-speed-meters="${maxMove.toFixed(2)}" title="本回合剩余移动距离">
            <div class="move-meter-fill" data-move-pct="${movePct.toFixed(1)}" style="width:${movePct.toFixed(1)}%"></div>
            <span class="move-meter-label tabular-nums">移动 ${moveLeft.toFixed(1)}m / ${maxMove.toFixed(1)}m</span>
          </div>
          ${
            concName
              ? `
            <span class="conc-active-badge" title="正在维持专注法术: ${escapeHtml(concName)}">
              <span class="conc-active-name">专注:${escapeHtml(concName)}</span>
              <button type="button" class="conc-cancel-btn" data-deck-cmd="cancel_conc" title="主动解除专注" aria-label="主动解除专注">${renderPolychromeUiIcon('icon_close', 13)}</button>
            </span>`
              : ''
          }
        </div>`;

    this.els.actionDeck.innerHTML = `
      ${svgCornerFiligree('filigree-deck')}
      <div class="deck-left-wing">
        <div class="deck-actor-top">
          <div class="deck-portrait-box" title="${escapeHtml(actor.name || '旅人')} Lv.${level} | AC ${ac}">
            ${svgCornerFiligree('filigree-portrait')}
            <span class="deck-portrait-oil-frame">
              ${renderOilPortraitImgHtml(actor, 'deck-bust-img', actor.name)}
            </span>
            ${isExploreCompact ? '' : `<span class="deck-lv-pip tabular-nums">Lv.${level}</span>`}
          </div>
          <div class="deck-actor-stats">
            ${
              isExploreCompact
                ? ''
                : `<div class="deck-actor-name-row">
                    <span class="deck-actor-name">${escapeHtml(actor.name || '旅人')}</span>
                    <span class="v13-compact-ac-tag tabular-nums">AC ${ac}</span>
                  </div>`
            }
            <div class="deck-hp-bar-wrap" title="生命值 ${hp}/${maxHp} | 魔力 ${totalMpCur}/${totalMpMax} | AC ${ac}">
              <div class="deck-hp-bar-fill" style="width:${hpPct.toFixed(1)}%"></div>
              <span class="deck-hp-ticks" aria-hidden="true"></span>
              <div class="deck-hp-text tabular-nums">${hp}/${maxHp}</div>
            </div>
            <div class="v19-deck-mp-mini-wrap" title="以太魔力 ${totalMpCur}/${totalMpMax}">
              <div class="v19-deck-mp-mini-fill" style="width:${mpPct.toFixed(1)}%"></div>
            </div>
          </div>
        </div>
        ${expandedCombatDetailsHtml}
      </div>

      <div class="deck-center-grid" data-hook="slotGrid">
        ${slotsHtml}
      </div>

      <div class="deck-right-wing">
        <div class="v15-deck-transport-anchor ${inCombat ? 'is-combat-hide is-hidden' : ''}" data-hook="deckTransportAnchor">
          <button
            type="button"
            class="v15-deck-transport-btn ${this.state.transportState?.isMounted || this.state.transportState?.packBeastEnabled ? 'is-active' : ''}"
            data-deck-cmd="toggle_transport_popover"
            aria-expanded="${Boolean(this.state.transportPopoverOpen)}"
            title="快捷召唤坐骑与伴走驮兽 [B]"
          >
            ${renderVoxelIconImgHtml('hud_boot_sprint_dash', 16, 'v19-deck-btn-voxel')}
            <span>${escapeHtml(this._getCompactTransportButtonLabel())}</span>
            ${this.state.transportState?.packBeastEnabled ? '<span class="v15-donkey-dot" aria-hidden="true"></span>' : ''}
          </button>
          <div
            class="v15-deck-transport-popover ${this.state.transportPopoverOpen && !inCombat ? '' : 'is-hidden'}"
            data-hook="deckTransportPopover"
            role="menu"
            aria-label="交通骏马与灰耳驮驴快捷切换"
          >
            ${this.state.transportPopoverOpen && !inCombat ? this._buildTransportQuickControlsHtml() : ''}
          </div>
        </div>

        <button
          type="button"
          class="v13-spellbook-toggle-btn ${inCombat ? 'is-hidden-in-combat is-hidden' : ''}"
          data-deck-cmd="toggle_spellbook_drawer"
          aria-expanded="${!isExploreCompact}"
          title="${isExploreCompact ? '展开双排完整法术书与资源栏' : '收起为轻盈单排探索底栏'}"
          aria-label="${isExploreCompact ? '展开双排法术栏' : '收起法术栏'}"
        >
          ${renderVoxelIconImgHtml('item_spellbook_tome', 16, 'v19-deck-btn-voxel')}
          <span>${isExploreCompact ? '+' : '-'}</span>
        </button>

        ${
          isExploreCompact
            ? `
          <button
            type="button"
            class="v13-standby-turn-badge"
            data-deck-cmd="toggle_turn_mode"
            title="进入战术回合制模式"
          >
            ${renderVoxelIconImgHtml('tool_hourglass_timer', 16, 'v19-deck-btn-voxel')}
            <span>回合</span>
          </button>`
            : `
          <button
            type="button"
            class="end-turn-medallion ${inCombat ? 'is-combat-active' : ''}"
            data-deck-cmd="${inCombat ? 'end_turn' : 'toggle_turn_mode'}"
            ${inCombat && !isPlayerTurn ? 'disabled' : ''}
            title="${inCombat ? '结束当前角色回合 [Space]' : '切换战术回合制模式'}"
          >
            <span class="end-turn-inner-ring">
              ${renderVoxelIconImgHtml('tool_hourglass_timer', 24, 'v19-deck-btn-voxel')}
              <span class="end-turn-label">${escapeHtml(inCombat ? t('hud.endTurn', {}, '结束回合') : t('hud.tacticalPause', {}, '战术回合'))}</span>
              <small class="end-turn-hotkey tabular-nums">${inCombat ? 'SPACE' : 'TURN'}</small>
            </span>
          </button>`
        }
      </div>
    `;

    this._bindActionDeckEvents(callbacks);
  }

  _normalizeSpellSlots(actor) {
    const raw = actor.spellSlots || actor.slots;
    if (!raw) {
      return [{ level: 1, roman: 'I', current: 2, max: 2 }];
    }
    if (Array.isArray(raw)) {
      return raw.slice(0, 3).map((entry, i) => {
        if (typeof entry === 'number') {
          return { level: i + 1, roman: ROMAN_LEVELS[i], current: entry, max: Math.max(entry, 2) };
        }
        return {
          level: entry.level || i + 1,
          roman: ROMAN_LEVELS[(entry.level || i + 1) - 1] || ROMAN_LEVELS[i],
          current: Number(entry.current ?? entry.left ?? 0),
          max: Number(entry.max ?? entry.total ?? 2)
        };
      });
    }
    return Object.keys(raw)
      .slice(0, 3)
      .map((k, i) => {
        const entry = raw[k];
        const cur = typeof entry === 'object' ? Number(entry.current ?? 0) : Number(entry);
        const mx = typeof entry === 'object' ? Number(entry.max ?? cur) : Math.max(cur, 1);
        return { level: i + 1, roman: ROMAN_LEVELS[i], current: cur, max: mx };
      });
  }

  _normalizeActorAbilities(actor) {
    const weaponHint = cleanText(actor?.meleeWeapon?.name || '');
    const provided = actor.abilitiesList || (Array.isArray(actor.abilities) ? actor.abilities : null) || actor.spells || actor.actionsList;
    let workingProvided = Array.isArray(provided) && provided.length > 0 ? [...provided] : null;
    if (workingProvided && actor?.equippedWeaponSkills) {
      const extraArts = [actor.equippedWeaponSkills.mainHand, actor.equippedWeaponSkills.offHand].filter(Boolean);
      for (const art of extraArts) {
        const existIdx = workingProvided.findIndex((x) => x && x.id === art.id);
        if (existIdx < 0) {
          workingProvided.splice(Math.min(2, workingProvided.length), 0, art);
        } else if (existIdx >= 8) {
          const [moved] = workingProvided.splice(existIdx, 1);
          workingProvided.splice(Math.min(2, workingProvided.length), 0, moved);
        }
      }
    }
    if (Array.isArray(workingProvided) && workingProvided.length > 0) {
      return workingProvided.slice(0, 18).map((ab, idx) => ({
        id: ab.id || `ab_${idx}`,
        voxelIconId: ab.voxelIconId || ab.raw?.voxelIconId || '',
        oilIconKey: ab.oilIconKey || ab.raw?.oilIconKey || '',
        name: cleanText(ab.name || '战术动作'),
        enName: cleanText(ab.enName || ab.raw?.enName || ''),
        damageType: cleanText(ab.damageType || ab.raw?.damageType || ''),
        weaponHint: cleanText(ab.weaponHint || weaponHint),
        icon: ab.icon || this._inferAbilityIcon(ab),
        costType: ab.costType || (ab.isBonus || ab.cost === 'bonus' ? 'bonus' : ab.cost === 'reaction' ? 'reaction' : 'action'),
        damage: cleanText(ab.damage || ab.dice || ''),
        range: cleanText(ab.range || (ab.rangeMeters ? `${ab.rangeMeters}m` : '近战 1.5m')),
        saveOrAttack: cleanText(ab.save || ab.savingThrow || ab.attackRoll || '攻击检定'),
        spellLevel: Number(ab.spellLevel || ab.level || 0),
        concentration: Boolean(ab.concentration),
        school: cleanText(ab.school || ab.category || '战技与秘术'),
        description: cleanText(ab.description || ab.desc || '施展正统战术动作或引导以太法术。'),
        quantity: ab.quantity,
        disabled: Boolean(ab.disabled),
        raw: ab
      }));
    }

    const fallbackList = [
      {
        id: 'melee_strike',
        name: '主手斩击',
        icon: 'icon_sword',
        costType: 'action',
        damage: '1d8 + 3 挥砍',
        range: '近战 1.5m',
        saveOrAttack: '近战攻击检定',
        school: '武器战技',
        description: '挥动主手兵刃劈砍目标；若处于高地则攻击检定享地势加值。'
      },
      {
        id: 'ranged_shot',
        name: '精准射击',
        icon: 'icon_bow',
        costType: 'action',
        damage: '1d8 + 2 穿刺',
        range: '18.0m (高地 +2)',
        saveOrAttack: '远程攻击检定',
        school: '远程武艺',
        description: '向视野内目标射出羽箭；占据高差优势时命中率显著提升。'
      },
      {
        id: 'fireball_bolt',
        name: '余烬火球',
        icon: 'icon_fireball',
        costType: 'action',
        damage: '3d6 火焰',
        range: '18.0m（半径 3m）',
        saveOrAttack: '敏捷豁免 DC 14',
        spellLevel: 1,
        school: '一环塑能法术',
        description: '投掷爆裂灰烬火球，引燃地面油渍并灼烧范围内敌群。'
      },
      {
        id: 'ray_of_frost',
        name: '凛霜射线',
        icon: 'icon_frost',
        costType: 'action',
        damage: '1d8 寒冷',
        range: '18.0m',
        saveOrAttack: '法术攻击检定',
        school: '塑能戏法',
        description: '凝结水雾冻结目标并削减其 3m 移动速度，可冻结浅水地表。'
      },
      {
        id: 'lightning_arc',
        name: '雷鸣电弧',
        icon: 'icon_lightning',
        costType: 'action',
        damage: '2d8 闪电',
        range: '15.0m',
        saveOrAttack: '体质豁免 DC 14',
        spellLevel: 1,
        school: '一环塑能法术',
        description: '释放高压电弧；命中潮湿或立于水洼中的敌人时造成传导增伤。'
      },
      {
        id: 'healing_word',
        name: '治愈真言',
        icon: 'icon_heal',
        costType: 'bonus',
        damage: '1d4 + 3 治疗',
        range: '18.0m',
        saveOrAttack: '必定生效',
        spellLevel: 1,
        school: '一环塑能附赠',
        description: '以附赠动作吟诵古老祝祷，立即抚平视野内一名同伴的伤势或扶起倒地者。'
      },
      {
        id: 'shield_spell',
        name: '护盾术',
        icon: 'icon_shield',
        costType: 'reaction',
        damage: '+5 护甲等级',
        range: '自身',
        saveOrAttack: '受击反应触发',
        spellLevel: 1,
        school: '一环防护反应',
        description: '即将被攻击命中时以反应撑开无形力场，直至下回合开始前护甲等级 +5。'
      },
      {
        id: 'misty_step',
        name: '迷踪步',
        icon: 'icon_misty',
        costType: 'bonus',
        damage: '空间跃迁',
        range: '9.0m',
        saveOrAttack: '无需检定',
        spellLevel: 2,
        school: '二环咒法附赠',
        description: '银色水雾环绕周身，瞬息跃迁至高处岩台或脱离重围而不触发借机攻击。'
      },
      {
        id: 'shove_maneuver',
        name: '推撞击退',
        icon: 'icon_shove',
        costType: 'bonus',
        damage: '击退 3.0m / 坠落伤害',
        range: '近战 1.5m',
        saveOrAttack: '运动对抗体操',
        school: '通用战术附赠',
        description: '猛力推开毗邻目标；若将其推下瀑布悬崖或栈桥，将直接触发高差坠落重创！'
      },
      {
        id: 'jump_maneuver',
        name: '战术跃进',
        icon: 'icon_jump',
        costType: 'bonus',
        damage: '跨越断崖/溪涧',
        range: '4.5m',
        saveOrAttack: '消耗 3m 移动力',
        school: '通用战术附赠',
        description: '借力跃过断裂木桥、酸液地表或登上高低差石阶。'
      },
      {
        id: 'dip_weapon',
        name: '蘸取火盆',
        icon: 'icon_dip',
        costType: 'bonus',
        damage: '附加 +1d4 元素',
        range: '毗邻火源/毒液',
        saveOrAttack: '持续 3 回合',
        school: '环境交互附赠',
        description: '将兵刃浸入身旁的营火、烛台或炼金地表，使后续武器攻击附带额外元素伤害。'
      },
      {
        id: 'dash_action',
        name: '疾走冲刺',
        icon: 'icon_dash',
        costType: 'action',
        damage: '移动上限翻倍',
        range: '自身',
        saveOrAttack: '本回合 +9.0m',
        school: '通用战术动作',
        description: '全力奔袭，本回合可用移动距离立即翻倍。'
      },
      {
        id: 'disengage_action',
        name: '严谨撤离',
        icon: 'icon_disengage',
        costType: 'action',
        damage: '免疫借机攻击',
        range: '自身',
        saveOrAttack: '持续本回合',
        school: '通用战术动作',
        description: '保持格挡姿态后撤，本回合移动离开敌方触及范围不会招致借机攻击。'
      },
      {
        id: 'hide_action',
        name: '暗影隐蔽',
        icon: 'icon_hide',
        costType: 'bonus',
        damage: '攻击获优势',
        range: '视线遮蔽处',
        saveOrAttack: '隐匿检定对抗察觉',
        school: '潜行战术附赠',
        description: '避开敌方视野锥潜入阴影，下一次先手攻击检定享有优势。'
      }
    ];
    return fallbackList.map((entry, idx) => ({
      ...entry,
      voxelIconId: idx < 9 ? DEFAULT_HOTBAR_9_VOXEL_ICONS[idx] : resolveAbilityOrSystemToVoxelIconId(entry)
    }));
  }

  _inferAbilityIcon(ab) {
    const key = `${ab.id || ''} ${ab.name || ''} ${ab.element || ''}`.toLowerCase();
    if (key.includes('fire') || key.includes('火') || key.includes('烬')) return 'icon_fireball';
    if (key.includes('frost') || key.includes('ice') || key.includes('霜') || key.includes('寒')) return 'icon_frost';
    if (key.includes('light') || key.includes('thunder') || key.includes('雷') || key.includes('电')) return 'icon_lightning';
    if (key.includes('eldritch') || key.includes('魔能') || key.includes('虚空')) return 'icon_eldritch';
    if (key.includes('heal') || key.includes('治') || key.includes('愈')) return 'icon_heal';
    if (key.includes('shield') || key.includes('盾') || key.includes('护')) return 'icon_shield';
    if (key.includes('bow') || key.includes('射') || key.includes('箭')) return 'icon_bow';
    if (key.includes('shove') || key.includes('推')) return 'icon_shove';
    if (key.includes('jump') || key.includes('跃')) return 'icon_jump';
    if (key.includes('dip') || key.includes('蘸')) return 'icon_dip';
    if (key.includes('mist') || key.includes('迷踪')) return 'icon_misty';
    if (key.includes('dash') || key.includes('疾走')) return 'icon_dash';
    if (key.includes('disengage') || key.includes('撤离')) return 'icon_disengage';
    if (key.includes('hide') || key.includes('隐')) return 'icon_hide';
    return 'icon_sword';
  }

  _bindActionDeckEvents(callbacks = {}) {
    const deck = this.els.actionDeck;

    deck.querySelectorAll('[data-slot-idx]').forEach((btn) => {
      const idx = Number(btn.getAttribute('data-slot-idx'));
      const ab = this.state.hotbarAbilities[idx];
      if (!ab) return;

      btn.addEventListener('pointerenter', () => {
        this.showAbilityTooltip(ab, btn.getBoundingClientRect());
      });
      btn.addEventListener('pointerleave', () => {
        this.hideTooltip();
      });
      btn.addEventListener('click', () => {
        this._triggerHotbarAbility(ab, idx, callbacks);
      });
    });

    deck.querySelectorAll('[data-deck-cmd]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cmd = btn.getAttribute('data-deck-cmd');
        if (cmd === 'end_turn') {
          const fn = callbacks.onEndTurn || this.callbacks.onEndTurn;
          if (fn) fn();
        } else if (cmd === 'toggle_turn_mode') {
          const fn = callbacks.onToggleTurnBased || callbacks.onEnterCombat || this.callbacks.onToggleTurnBased;
          if (fn) fn();
        } else if (cmd === 'cancel_conc') {
          const fn = callbacks.onCancelConcentration || this.callbacks.onCancelConcentration;
          if (fn) fn(this.state.activeActor);
        } else if (cmd === 'toggle_transport_popover') {
          this.toggleTransportQuickPopover();
        } else if (cmd === 'toggle_spellbook_drawer') {
          this.state.exploreDeckExpanded = !this.state.exploreDeckExpanded;
          if (this.state.activeActor) {
            this.renderActionDeck(this.state.activeActor, this.state.combatState, callbacks);
          }
        }      });
    });
  }

  _triggerHotbarAbility(ab, idx, callbacks = {}) {
    this.state.armedAbilityId = this.state.armedAbilityId === ab.id ? null : ab.id;
    const fn = callbacks.onUseAbility || callbacks.onSelectAbility || this.callbacks.onUseAbility;
    if (fn) fn(ab.raw || ab, idx, this.state.armedAbilityId !== null);
    if (this.state.activeActor) {
      this.renderActionDeck(this.state.activeActor, this.state.combatState, callbacks);
    }
  }

  showAbilityTooltip(ab, anchorRect) {
    const tt = this.els.richTooltip;
    const theme = ab._schoolTheme || classifySpellSchoolTheme(ab);
    const gemClass =
      ab.costType === 'bonus'
        ? 'gem-bonus'
        : ab.costType === 'reaction'
          ? 'gem-reaction'
          : 'gem-action';
    const costLabel =
      ab.costType === 'bonus'
        ? '附赠动作'
        : ab.costType === 'reaction'
          ? '受击/触发反应'
          : '标准动作';
    const levelTag =
      ab.spellLevel > 0
        ? `${ROMAN_LEVELS[ab.spellLevel - 1] || ab.spellLevel} 环法术`
        : '戏法 / 战技';

    tt.className = `bg3-rich-tooltip tt-theme-${theme.key}`;
    tt.innerHTML = `
      ${svgCornerFiligree('filigree-tooltip')}
      <div class="tt-header">
        <span class="tt-icon-frame has-oil-art">${renderBakedAbilitySlotArtHtml(ab, 44)}</span>
        <div class="tt-header-titles">
          <div class="tt-title-row">
            <span class="tt-title">${escapeHtml(ab.name)}</span>
            ${ab.hotkey ? `<span class="tt-hotkey-pill tabular-nums">${escapeHtml(ab.hotkey)}</span>` : ''}
          </div>
          <div class="tt-school-row">
            <span class="tt-school">${escapeHtml(ab.school || theme.label)}</span>
            <span class="tt-level-chip">${escapeHtml(levelTag)}</span>
            ${ab.concentration ? '<span class="tt-conc-chip">需专注</span>' : ''}
          </div>
        </div>
      </div>

      <div class="tt-dice-banner">
        <span class="tt-dice-kicker">伤害 / 战术效应</span>
        <strong class="tt-dice-formula tabular-nums">${escapeHtml(ab.damage || '战术机动')}</strong>
      </div>

      <div class="tt-meta-grid">
        <div class="tt-meta-item">
          <span class="tt-meta-label">施展射程</span>
          <span class="tt-meta-val tabular-nums">${escapeHtml(ab.range || '近战 1.5m')}</span>
        </div>
        <div class="tt-meta-item">
          <span class="tt-meta-label">检定 / 豁免</span>
          <span class="tt-meta-val">${escapeHtml(ab.saveOrAttack || '直接生效')}</span>
        </div>
      </div>

      <p class="tt-desc">${escapeHtml(ab.description)}</p>

      <div class="tt-cost-footer">
        <span class="tt-cost-gem-wrap">
          <span class="gem-pip ${gemClass}"></span>
          <span>消耗：${escapeHtml(costLabel)}</span>
        </span>
        ${
          ab.spellLevel > 0
            ? `<span class="roman-slot-box tabular-nums">${ROMAN_LEVELS[ab.spellLevel - 1] || ab.spellLevel} 环位 x1</span>`
            : `<span class="tt-atwill-tag">无环位消耗</span>`
        }
      </div>
    `;

    tt.classList.remove('is-hidden');
    const ttW = 324;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    let left = anchorRect.left + anchorRect.width / 2 - ttW / 2;
    left = Math.max(10, Math.min(vw - ttW - 10, left));
    const top = Math.max(12, anchorRect.top - tt.offsetHeight - 12);
    tt.style.left = `${left}px`;
    tt.style.top = `${top}px`;
  }

  showSystemSigilTooltip(sigilKey, anchorRect, triggerEl = null) {
    const tt = this.els.richTooltip;
    if (!tt || !anchorRect) return;
    let spec = SYSTEM_SIGIL_TOOLTIP_CATALOG[sigilKey];
    if (!spec && sigilKey === 'guild_rank') {
      const rk = String(this.state.guildRankCode || 'F').toUpperCase();
      const rkTitle = cleanText(this.state.guildRankTitle || `${rk}阶灰星铭牌`);
      spec = {
        oilKey: 'sys_guild_scroll',
        title: `灰星冒险者铭牌：${rkTitle}`,
        hotkey: 'G',
        category: '冒险团阶级特权生效中',
        desc: '点击展开灰星公会火漆布告大厅，查阅讨伐悬赏、晋升试炼与每日冒险口粮配给。'
      };
    } else if (!spec && sigilKey === 'meal_buff') {
      const meal = this.state.activeMealBuff || {};
      spec = {
        oilKey: 'sys_banquet_platter',
        title: cleanText(meal.dishName || meal.name || meal.nameZh || '营火盛宴赐福'),
        hotkey: 'K',
        category: '全队饱腹增益生效中',
        desc: cleanText(meal.buffSummaryZh || meal.summary || '营火慢炖盛宴饱腹赐福持续生效中。')
      };
    } else if (!spec && sigilKey === 'wardrobe') {
      spec = {
        oilKey: 'sys_treasure_chest',
        title: '随身衣橱与穿搭预设',
        hotkey: 'C',
        category: '七部位穿脱与八槽预设',
        desc: '随时切换已拥有的七部位衣装与八套穿搭方案；买衣、浸染与纺车裁衣须亲赴实体工坊。'
      };
    } else if (!spec && sigilKey === 'instrument') {
      spec = {
        oilKey: 'sys_chronicle_tome',
        title: '随身乐器与曲谱匣',
        hotkey: 'V',
        category: '三八度自由弹奏',
        desc: '取出随身乐器弹奏音阶和弦或点唱三十六首旅途曲谱，在酒馆与街角奏响共鸣。'
      };
    }
    if (!spec) return;

    const dynamicText =
      sigilKey === 'season_weather' && triggerEl
        ? cleanText(triggerEl.querySelector('.v11-celestial-pill-text')?.textContent || '')
        : '';

    tt.className = 'bg3-rich-tooltip tt-theme-divine tt-system-plaque';
    tt.innerHTML = `
      ${svgCornerFiligree('filigree-tooltip')}
      <div class="tt-header">
        <span class="tt-icon-frame has-oil-art">${renderOilSystemSigilHtml(spec.oilKey, 'icon_crown', 40)}</span>
        <div class="tt-header-titles">
          <div class="tt-title-row">
            <span class="tt-title">${escapeHtml(spec.title)}</span>
            ${spec.hotkey ? `<span class="tt-hotkey-pill tabular-nums">[${escapeHtml(spec.hotkey)}]</span>` : ''}
          </div>
          <div class="tt-school-row">
            <span class="tt-school">${escapeHtml(dynamicText || spec.category)}</span>
          </div>
        </div>
      </div>
      <p class="tt-desc">${escapeHtml(spec.desc)}</p>
    `;

    tt.classList.remove('is-hidden');
    const ttW = 308;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    let left = anchorRect.left + anchorRect.width / 2 - ttW / 2;
    left = Math.max(10, Math.min(vw - ttW - 10, left));
    const h = tt.offsetHeight || 128;
    const top =
      anchorRect.top < 180
        ? Math.min(vh - h - 10, anchorRect.bottom + 10)
        : Math.max(12, anchorRect.top - h - 10);
    tt.style.left = `${left}px`;
    tt.style.top = `${top}px`;
  }

  showWizardCardHoverTooltip(cardEl, anchorRect = null) {
    const tt = this.els.richTooltip;
    if (!tt || !cardEl) return;
    const title = cleanText(cardEl.getAttribute('data-wiz-tip-title') || '');
    const sub = cleanText(cardEl.getAttribute('data-wiz-tip-sub') || '');
    const desc = cleanText(cardEl.getAttribute('data-wiz-tip-desc') || '');
    const iconId = cleanText(cardEl.getAttribute('data-wiz-tip-icon') || 'hud_crown_sovereign');
    if (!title && !desc) return;

    const rect = anchorRect || cardEl.getBoundingClientRect?.() || { left: 240, top: 180, bottom: 220, width: 160, height: 40 };
    tt.className = 'bg3-rich-tooltip tt-theme-divine tt-system-plaque v19-viewport-safe-tooltip';
    tt.innerHTML = `
      ${svgCornerFiligree('filigree-tooltip')}
      <div class="tt-header">
        <span class="tt-icon-frame has-oil-art">${renderVoxelIconImgHtml(iconId, 36, 'v19-tt-voxel-icon')}</span>
        <div class="tt-header-titles">
          <div class="tt-title-row">
            <span class="tt-title">${escapeHtml(title)}</span>
          </div>
          ${sub ? `<div class="tt-school-row"><span class="tt-school">${escapeHtml(sub)}</span></div>` : ''}
        </div>
      </div>
      <p class="tt-desc">${escapeHtml(desc)}</p>
    `;
    tt.classList.remove('is-hidden');

    const vw = typeof window !== 'undefined' && window.innerWidth ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' && window.innerHeight ? window.innerHeight : 720;
    const ttW = Math.min(312, vw - 24);
    const h = Math.min(tt.offsetHeight || 136, vh - 24);
    let left = rect.left + (rect.width || 120) / 2 - ttW / 2;
    left = Math.max(12, Math.min(vw - ttW - 12, left));
    let top = rect.top > h + 20 ? rect.top - h - 10 : (rect.bottom || rect.top + 36) + 10;
    top = Math.max(12, Math.min(vh - h - 12, top));
    tt.style.maxWidth = `${ttW}px`;
    tt.style.left = `${Math.round(left)}px`;
    tt.style.top = `${Math.round(top)}px`;
  }

  openPortableWardrobe(codexData = null, callbacks = {}) {
    this.closeSettingsPopover();
    this.state.inventorySubTab = 'wardrobe';
    this.state.atPhysicalSmithyAnvil = false;
    this.openCodex('inventory', codexData || this.state.codexData, callbacks);
    return this;
  }

  togglePortableWardrobe(codexData = null, callbacks = {}) {
    if (
      this.state.codexOpen &&
      this.state.codexTab === 'inventory' &&
      this.state.inventorySubTab === 'wardrobe'
    ) {
      this.closeCodex();
      return false;
    }
    this.openPortableWardrobe(codexData, callbacks);
    return true;
  }

  togglePortableBardicInstrument(viewData = {}, callbacks = {}) {
    if (typeof this.callbacks.onToggleBardicInstrument === 'function') {
      return this.callbacks.onToggleBardicInstrument(viewData);
    }
    if (typeof this.callbacks.onOpenBardicPlaybar === 'function') {
      return this.callbacks.onOpenBardicPlaybar(viewData);
    }
    if (this.v11Panels && typeof this.v11Panels.toggleBardicInstrumentPlaybarHud === 'function') {
      return this.v11Panels.toggleBardicInstrumentPlaybarHud(viewData, callbacks);
    }
    return false;
  }

  hideTooltip() {
    if (this.els.richTooltip) {
      this.els.richTooltip.classList.add('is-hidden');
    }
  }

  /* ==========================================================================
   * 3B. COLLAPSIBLE BG3 BOTTOM-RIGHT TACTICAL DICE & CHRONICLE DRAWER
   * ========================================================================== */

  _applyCombatTickerCollapseClass() {
    const { combatTicker, tickerPanel, tickerUnreadPip, tickerLogList } = this.els;
    if (!combatTicker) return;
    const collapsed = Boolean(this.state.combatLogCollapsed);
    combatTicker.classList.toggle('is-collapsed', collapsed);
    if (tickerPanel) {
      tickerPanel.classList.toggle('is-hidden', collapsed);
    }
    if (!collapsed) {
      this.state.combatLogUnread = 0;
      if (tickerUnreadPip) tickerUnreadPip.classList.add('is-hidden');
      if (tickerLogList) {
        tickerLogList.scrollTop = tickerLogList.scrollHeight;
      }
    }
  }

  toggleCombatLog(forceExpanded) {
    if (typeof forceExpanded === 'boolean') {
      this.state.combatLogCollapsed = !forceExpanded;
    } else {
      this.state.combatLogCollapsed = !this.state.combatLogCollapsed;
    }
    this._applyCombatTickerCollapseClass();
    return !this.state.combatLogCollapsed;
  }

  clearCombatLog() {
    this.state.combatLogs = [];
    this.state.combatLogUnread = 0;
    const { tickerLogList, tickerCount, tickerUnreadPip } = this.els;
    if (tickerLogList) {
      tickerLogList.innerHTML =
        '<div class="ticker-empty-hint" data-hook="tickerEmptyHint">骰声待启，检定与交锋纪事将铭刻于此</div>';
    }
    if (tickerCount) tickerCount.textContent = '0';
    if (tickerUnreadPip) tickerUnreadPip.classList.add('is-hidden');
    if (this.els.tickerWhisperText) {
      this.els.tickerWhisperText.textContent = '旅途静谧，点击展开检定纪事';
    }
  }

  appendCombatLog(entry) {
    if (entry === null || entry === undefined) return null;

    const isStr = typeof entry === 'string';
    const rawText = isStr ? entry : entry.text ?? entry.message ?? entry.label ?? '';
    const text = cleanText(rawText).trim();
    if (!text) return null;

    const rawCategory = isStr ? '' : String(entry.category || entry.type || entry.kind || '').toLowerCase();
    const detail = isStr ? '' : cleanText(entry.detail || entry.rollDetail || entry.formula || '').trim();
    const round = !isStr && Number(entry.round) > 0 ? Number(entry.round) : null;

    const tone = this._classifyCombatLogTone(rawCategory, text, detail);
    const iconKey = this._resolveCombatLogIcon(!isStr ? entry.icon : '', tone, rawCategory, text);

    const record = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      text,
      detail,
      round,
      category: rawCategory || tone,
      tone,
      icon: iconKey
    };

    this.state.combatLogs.push(record);
    if (this.state.combatLogs.length > MAX_COMBAT_LOG_ENTRIES) {
      this.state.combatLogs = this.state.combatLogs.slice(-MAX_COMBAT_LOG_ENTRIES);
    }

    const { tickerLogList, tickerCount, tickerUnreadPip } = this.els;
    if (tickerLogList) {
      const emptyHint = tickerLogList.querySelector('[data-hook="tickerEmptyHint"]');
      if (emptyHint) emptyHint.remove();

      const row = document.createElement('div');
      row.className = `ticker-log-row tone-${record.tone}`;
      const roundBadge = record.round ? `<span class="ticker-round-tag tabular-nums">R${record.round}</span>` : '';
      const detailHtml = record.detail
        ? `<div class="ticker-log-detail tabular-nums">${escapeHtml(record.detail)}</div>`
        : '';

      row.innerHTML = `
        <span class="ticker-row-glyph">${renderPolychromeUiIcon(record.icon, 20)}</span>
        <div class="ticker-row-body">
          <div class="ticker-log-text">${roundBadge}${escapeHtml(record.text)}</div>
          ${detailHtml}
        </div>
      `;
      tickerLogList.appendChild(row);

      while (tickerLogList.children.length > MAX_COMBAT_LOG_ENTRIES) {
        tickerLogList.removeChild(tickerLogList.firstElementChild);
      }

      if (!this.state.combatLogCollapsed) {
        if (typeof tickerLogList.scrollTo === 'function') {
          tickerLogList.scrollTo({ top: tickerLogList.scrollHeight, behavior: 'smooth' });
        } else {
          tickerLogList.scrollTop = tickerLogList.scrollHeight;
        }
      } else {
        this.state.combatLogUnread += 1;
        if (tickerUnreadPip) tickerUnreadPip.classList.remove('is-hidden');
      }
    }

    if (tickerCount) {
      tickerCount.textContent = String(this.state.combatLogs.length);
    }
    if (this.els.tickerWhisperText) {
      this.els.tickerWhisperText.textContent = record.round ? `[R${record.round}] ${record.text}` : record.text;
    }

    return record;
  }

  _classifyCombatLogTone(rawCategory, text, detail) {
    const hay = `${rawCategory} ${text} ${detail}`;
    if (
      rawCategory === 'crit' ||
      rawCategory === 'critical' ||
      hay.includes('暴击') ||
      hay.includes('大成功') ||
      hay.includes('自然 20') ||
      hay.includes('自然20') ||
      hay.includes('轰落') ||
      hay.includes('坠崖')
    ) {
      return 'crit';
    }
    if (
      rawCategory === 'clue' ||
      rawCategory === 'deduction' ||
      rawCategory === 'lore' ||
      rawCategory === 'quest' ||
      hay.includes('线索') ||
      hay.includes('物证') ||
      hay.includes('推演') ||
      hay.includes('真言') ||
      hay.includes('勘验')
    ) {
      return 'clue';
    }
    if (
      rawCategory === 'save' ||
      rawCategory === 'reaction' ||
      rawCategory === 'concentration' ||
      rawCategory === 'defense' ||
      hay.includes('豁免') ||
      hay.includes('护盾术') ||
      hay.includes('专注') ||
      hay.includes('偏斜') ||
      hay.includes('未命中') ||
      hay.includes('弹开')
    ) {
      return 'save';
    }
    if (
      rawCategory === 'heal' ||
      rawCategory === 'rest' ||
      hay.includes('恢复') ||
      hay.includes('治疗') ||
      hay.includes('短休') ||
      hay.includes('长休')
    ) {
      return 'heal';
    }
    if (
      rawCategory === 'damage' ||
      rawCategory === 'attack' ||
      rawCategory === 'hazard' ||
      rawCategory === 'spell' ||
      hay.includes('伤害') ||
      hay.includes('命中') ||
      hay.includes('灼烧') ||
      hay.includes('割裂') ||
      hay.includes('大失败')
    ) {
      return 'damage';
    }
    return 'info';
  }

  _resolveCombatLogIcon(explicitIcon, tone, rawCategory, text) {
    if (explicitIcon) {
      const cleaned = String(explicitIcon).trim().toLowerCase();
      if (
        cleaned === 'icon_compass' ||
        cleaned === 'compass' ||
        cleaned === 'icon_deduction' ||
        SVG_ICONS[cleaned] ||
        SVG_ICONS[`icon_${cleaned}`] ||
        ICON_ALIASES[cleaned]
      ) {
        return cleaned;
      }
    }
    const hay = `${rawCategory} ${text}`;
    if (tone === 'crit' || hay.includes('检定') || hay.includes('先攻') || hay.includes('d20') || hay.includes('D20')) {
      return 'icon_d20';
    }
    if (tone === 'clue' || hay.includes('推演') || hay.includes('物证') || hay.includes('线索')) {
      return 'icon_deduction';
    }
    if (hay.includes('卷轴') || hay.includes('专注')) {
      return 'icon_scroll';
    }
    if (hay.includes('霜') || hay.includes('冰') || hay.includes('寒')) {
      return 'icon_frost';
    }
    if (hay.includes('雷') || hay.includes('电') || hay.includes('音波')) {
      return 'icon_lightning';
    }
    if (hay.includes('魔能') || hay.includes('飞弹') || hay.includes('诅咒')) {
      return 'icon_eldritch';
    }
    if (
      hay.includes('火') ||
      hay.includes('焰') ||
      hay.includes('爆') ||
      hay.includes('法术') ||
      rawCategory === 'spell'
    ) {
      return 'icon_fireball';
    }
    if (tone === 'save' || hay.includes('护盾') || hay.includes('AC') || hay.includes('格挡')) {
      return 'icon_shield';
    }
    if (tone === 'heal') {
      return 'icon_heal';
    }
    return 'icon_sword';
  }

  /* ==========================================================================
   * 4. INITIATIVE RIBBON, TARGET EXAMINATION PLAQUE & REACTION MODAL
   * ========================================================================== */

  renderInitiativeRibbon(combatState = null, callbacks = {}) {
    const ribbon = this.els.initRibbon;
    if (!combatState || !combatState.active) {
      ribbon.classList.add('is-hidden');
      ribbon.innerHTML = '';
      if (this.els.targetPlaque) {
        this.els.targetPlaque.classList.remove('is-below-ribbon');
      }
      return;
    }

    const order = Array.isArray(combatState.order || combatState.combatants)
      ? combatState.order || combatState.combatants
      : [];
    const currentId = combatState.currentActorId ?? order[combatState.turnIndex || 0]?.id;
    const round = Number(combatState.round || 1);

    ribbon.classList.remove('is-hidden');
    if (this.els.targetPlaque) {
      this.els.targetPlaque.classList.add('is-below-ribbon');
    }

    ribbon.innerHTML = `
      <div class="init-round-crest tabular-nums">
        <span>回合</span>
        <strong>${round}</strong>
      </div>
      ${order
        .map((unit) => {
          const cached = this._knownUnitsById.get(unit.id) || {};
          const mergedUnit = { ...cached, ...unit };
          const hp = Math.max(0, Number(unit.hp ?? 10));
          const maxHp = Math.max(1, Number(unit.maxHp ?? 10));
          const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
          const isHostile = Boolean(unit.isEnemy || unit.hostile || unit.team === 'enemy' || unit.faction === 'hostile');
          const isCurrent = unit.id === currentId;
          const rawShort = cleanText(unit.name || '').split('·')[0].replace(/^劫铁地精/, '地精').replace(/^高桥地精/, '高桥').replace(/^沉钟古墓/, '古墓').replace(/^裂冠水银/, '水银');
          const shortLbl = rawShort.length > 4 ? rawShort.slice(0, 4) : rawShort;
          return `
            <div
              class="init-banner-card ${isHostile ? 'is-hostile' : 'is-ally'} ${isCurrent ? 'is-current' : ''} ${hp <= 0 ? 'is-downed' : ''}"
              data-init-id="${escapeHtml(unit.id)}"
              title="${escapeHtml(unit.name)} | 先攻 ${unit.initiative ?? 12} | 生命 ${hp}/${maxHp}"
            >
              <span class="init-roll-badge tabular-nums">${Number(unit.initiative ?? 12)}</span>
              <span class="init-portrait-wrap">
                ${renderOilPortraitImgHtml({ ...mergedUnit, isEnemy: isHostile }, 'init-bust-img', unit.name)}
              </span>
              <span class="init-unit-short">${escapeHtml(shortLbl)}</span>
              <span class="init-hp-micro"><span style="width:${pct.toFixed(0)}%"></span></span>
              ${buildPoiseAndWeaknessHudHtml(mergedUnit, { compact: true })}
            </div>
          `;
        })
        .join('')}
    `;

    ribbon.querySelectorAll('[data-init-id]').forEach((card) => {
      card.addEventListener('click', () => {
        const fn = callbacks.onFocusCombatant || this.callbacks.onFocusCombatant;
        if (fn) fn(card.getAttribute('data-init-id'));
      });
    });
  }

  updateTargetPlaque(targetInfo) {
    const plaque = this.els.targetPlaque;
    if (!plaque) return;

    if (!targetInfo || (this.state.mode !== 'explore' && this.state.mode !== 'combat')) {
      this.state.targetPlaqueInfo = null;
      plaque.classList.add('is-hidden');
      plaque.innerHTML = '';
      this._autoRefreshTacticalBadgesFromContext();
      return;
    }

    this.state.targetPlaqueInfo = targetInfo;
    const ribbonActive =
      Boolean(this.state.combatState?.active) ||
      (this.els.initRibbon && !this.els.initRibbon.classList.contains('is-hidden'));
    plaque.classList.toggle('is-below-ribbon', Boolean(ribbonActive));

    const unitSource = targetInfo.unit || targetInfo;
    const name = cleanText(
      targetInfo.name || targetInfo.title || targetInfo.label || unitSource.name || '未知目标'
    );
    const subtitle = cleanText(
      targetInfo.subtitle ||
        targetInfo.role ||
        targetInfo.className ||
        unitSource.subtitle ||
        unitSource.role ||
        unitSource.className ||
        ''
    );

    const explicitKind = String(targetInfo.kind || targetInfo.type || '').toLowerCase();
    const isLandmark =
      targetInfo.isUnit === false ||
      Boolean(targetInfo.isLandmark || targetInfo.isProp) ||
      explicitKind === 'landmark' ||
      explicitKind === 'prop' ||
      explicitKind === 'clue' ||
      explicitKind === 'interactable' ||
      (unitSource.hp === undefined &&
        unitSource.maxHp === undefined &&
        targetInfo.hp === undefined &&
        targetInfo.maxHp === undefined &&
        unitSource.ac === undefined &&
        targetInfo.ac === undefined);

    const isHostile = Boolean(
      targetInfo.isHostile ||
        targetInfo.hostile ||
        targetInfo.isEnemy ||
        targetInfo.faction === 'hostile' ||
        unitSource.faction === 'hostile' ||
        subtitle.includes('敌对') ||
        explicitKind === 'enemy'
    );
    const isCompanion = Boolean(
      targetInfo.isCompanion ||
        targetInfo.faction === 'party' ||
        unitSource.faction === 'party' ||
        explicitKind === 'companion' ||
        explicitKind === 'ally'
    );

    const crestIcon =
      targetInfo.icon ||
      unitSource.portraitIcon ||
      unitSource.icon ||
      (isLandmark
        ? 'icon_eye'
        : isHostile
          ? 'icon_skull'
          : isCompanion
            ? 'icon_crown'
            : 'icon_scroll');

    const tags = this._collectTargetTacticalTags(targetInfo, unitSource);
    const tagsHtml =
      tags.length > 0
        ? `
        <div class="plaque-tags-row">
          ${tags
            .map(
              (tg) => `
            <span class="plaque-tactical-tag tag-${tg.variant}">${escapeHtml(tg.label)}</span>`
            )
            .join('')}
        </div>`
        : '';

    if (!isLandmark) {
      const hp = Math.max(0, Number(targetInfo.hp ?? unitSource.hp ?? 18));
      const maxHp = Math.max(1, Number(targetInfo.maxHp ?? unitSource.maxHp ?? Math.max(hp, 18)));
      const tempHp = Math.max(0, Number(targetInfo.tempHp ?? unitSource.tempHp ?? 0));
      const hpPct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
      const ac = Number(targetInfo.ac ?? unitSource.ac ?? 14);
      const hpLabel = tempHp > 0 ? `${hp} (+${tempHp}) / ${maxHp}` : `${hp} / ${maxHp}`;
      const cached = this._knownUnitsById.get(unitSource.id || targetInfo.id) || {};

      plaque.className = `bg3-target-plaque brass-etched-frame brass-diamond-corners ${
        ribbonActive ? 'is-below-ribbon' : ''
      } ${isHostile ? 'is-hostile' : isCompanion ? 'is-ally' : 'is-neutral'}`;

      plaque.innerHTML = `
        ${svgCornerFiligree('filigree-plaque')}
        <div class="plaque-top-row">
          <div class="plaque-identity">
            <span class="plaque-crest-box has-bust">
              ${renderOilPortraitImgHtml({ ...cached, ...unitSource, name, isHostile }, 'plaque-bust-img', name)}
            </span>
            <div class="plaque-titles">
              <div class="plaque-name">${escapeHtml(name)}</div>
              ${subtitle ? `<div class="plaque-subtitle">${escapeHtml(subtitle)}</div>` : ''}
            </div>
          </div>
          <div class="plaque-ac-badge tabular-nums" title="护甲等级 AC ${ac}">
            <small class="plaque-ac-kicker">AC</small>
            <strong>${ac}</strong>
          </div>
        </div>
        <div class="plaque-hp-track">
          <div class="plaque-hp-fill" style="width:${hpPct.toFixed(1)}%"></div>
          <span class="plaque-hp-ticks" aria-hidden="true"></span>
          <span class="plaque-hp-text tabular-nums">${escapeHtml(hpLabel)}</span>
        </div>
        ${buildPoiseAndWeaknessHudHtml({ ...cached, ...unitSource, ...targetInfo }, { compact: false })}
        ${tagsHtml}
      `;
    } else {
      const actionHint = cleanText(
        targetInfo.actionHint ||
          targetInfo.hint ||
          targetInfo.prompt ||
          '左键点击勘验现场'
      );

      plaque.className = `bg3-target-plaque brass-etched-frame brass-diamond-corners is-landmark ${
        ribbonActive ? 'is-below-ribbon' : ''
      }`;

      plaque.innerHTML = `
        <div class="plaque-top-row">
          <div class="plaque-identity">
            <span class="plaque-crest-box">${renderPolychromeUiIcon(crestIcon, 22)}</span>
            <div class="plaque-titles">
              <div class="plaque-name">${escapeHtml(name)}</div>
              ${subtitle ? `<div class="plaque-subtitle">${escapeHtml(subtitle)}</div>` : ''}
            </div>
          </div>
        </div>
        <div class="plaque-action-hint">
          ${renderPolychromeUiIcon('icon_eye', 16)}
          <span>${escapeHtml(actionHint)}</span>
        </div>
        ${tagsHtml}
      `;
    }

    plaque.classList.remove('is-hidden');
    this._autoRefreshTacticalBadgesFromContext();
  }

  _collectTargetTacticalTags(targetInfo, unitSource) {
    const rawList = [];
    if (Array.isArray(targetInfo.tags)) rawList.push(...targetInfo.tags);
    if (Array.isArray(targetInfo.tacticalTags)) rawList.push(...targetInfo.tacticalTags);

    if (targetInfo.elevationTag || targetInfo.elevationLabel) {
      rawList.push(targetInfo.elevationTag || targetInfo.elevationLabel);
    } else if (targetInfo.highGround === true) {
      rawList.push('高地优势 +2');
    } else if (targetInfo.lowGround === true) {
      rawList.push('低地劣势 -2');
    }

    if (targetInfo.canShoveCliff || targetInfo.nearCliff) {
      rawList.push('可推落悬崖');
    }

    const conc =
      targetInfo.concentration ||
      targetInfo.concentratingOn ||
      unitSource.concentration ||
      unitSource.concentratingOn;
    if (conc) {
      const spellName = typeof conc === 'object' ? conc.spellName || conc.name : '';
      rawList.push(spellName ? `专注维持：${cleanText(spellName)}` : '专注维持中');
    }

    if (Array.isArray(unitSource.conditions)) {
      const condLabels = {
        prone: '倒地',
        paralyzed: '麻痹',
        asleep: '魔法沉睡',
        frightened: '恐慌',
        pinned: '钉足减速',
        hexed: '脆弱诅咒',
        hunters_marked: '猎人印记',
        guided_advantage: '导引微光',
        shielded_reaction: '护盾术 +5 AC'
      };
      unitSource.conditions.forEach((c) => {
        const cid = typeof c === 'object' ? c.id : c;
        if (cid && condLabels[cid]) rawList.push(condLabels[cid]);
      });
    }

    const seen = new Set();
    const normalized = [];
    for (const item of rawList) {
      const label = cleanText(typeof item === 'object' ? item?.label || item?.text : item).trim();
      if (!label || seen.has(label)) continue;
      seen.add(label);

      let variant = 'brass';
      if (label.includes('专注') || label.includes('护盾') || label.includes('微光')) variant = 'sapphire';
      else if (label.includes('悬崖') || label.includes('劣势') || label.includes('诅咒') || label.includes('麻痹') || label.includes('倒地')) variant = 'crimson';
      else if (label.includes('高地') || label.includes('优势')) variant = 'gold';

      normalized.push({ label, variant });
      if (normalized.length >= 4) break;
    }
    return normalized;
  }

  /* ==========================================================================
   * 4C. IN-GAME DISTANT HORIZONS VOXEL LOD & PHYSICAL LIGHTING SETTINGS CENTER ([ESC])
   * ========================================================================== */

  getGraphicsSettingsSnapshot() {
    this.state.graphicsSettings = normalizeGraphicsDhSettings(this.state.graphicsSettings);
    return { ...this.state.graphicsSettings };
  }

  _formatDhStatusSummary(gfx = this.getGraphicsSettingsSnapshot()) {
    const chunks = Number(gfx.renderDistanceChunks || 48);
    const meters = chunks * 16;
    if (!gfx.distantHorizonsEnabled) {
      return `当前视距 ${chunks} 区块 (${meters}m)  |  仅近景区块渲染（远景体素 LOD 已关闭）`;
    }
    return `当前视距 ${chunks} 区块 (${meters}m)  |  四级阶梯体素 LOD 运行中`;
  }

  _persistAndEmitGraphicsSettings(changedKey = 'all') {
    const normalized = savePersistedGraphicsSettings(this.state.graphicsSettings);
    this.state.graphicsSettings = normalized;
    this.callbacks.onUpdateGraphicsSettings?.({ ...normalized }, changedKey);
    return normalized;
  }

  syncSettingsState(patch = {}) {
    if (patch.audioEnabled !== undefined) this.state.audioEnabled = Boolean(patch.audioEnabled);
    if (patch.highQuality !== undefined) this.state.highQuality = Boolean(patch.highQuality);
    if (patch.qualityMode !== undefined) {
      this.state.highQuality = !['low', 'fast', 'performance'].includes(
        String(patch.qualityMode).toLowerCase()
      );
    }
    if (patch.difficultyMode !== undefined || patch.difficulty !== undefined) {
      this.state.difficultyMode = String(patch.difficultyMode || patch.difficulty || 'balanced').toLowerCase();
    }
    if (patch.telemetryEnabled !== undefined || patch.telemetryVisible !== undefined) {
      this.state.telemetryEnabled = Boolean(patch.telemetryEnabled ?? patch.telemetryVisible);
    }
    if (patch.graphicsSettings && typeof patch.graphicsSettings === 'object') {
      this.state.graphicsSettings = normalizeGraphicsDhSettings(
        patch.graphicsSettings,
        this.state.graphicsSettings
      );
    }
    if (
      patch.distantHorizonsEnabled !== undefined ||
      patch.renderDistanceChunks !== undefined ||
      patch.lodQuality !== undefined ||
      patch.showDistantTreesAndCities !== undefined ||
      patch.lightingContrastMode !== undefined ||
      patch.microTextureStrength !== undefined
    ) {
      this.state.graphicsSettings = normalizeGraphicsDhSettings(
        { ...this.state.graphicsSettings, ...patch },
        this.state.graphicsSettings
      );
    }
    if (patch.guildRankCode !== undefined || patch.guildRank !== undefined) {
      this.state.guildRankCode = String(patch.guildRankCode || patch.guildRank || 'F').toUpperCase();
    }
    if (patch.guildRankTitle !== undefined) {
      this.state.guildRankTitle = cleanText(patch.guildRankTitle);
    }
    if (patch.activeMealBuff !== undefined) {
      this.state.activeMealBuff = patch.activeMealBuff;
    }
    if (patch.statusNote !== undefined) this.state.settingsStatusNote = cleanText(patch.statusNote);
    this._renderSettingsPopover();
    this.renderPartyStatusStrip();
    return this;
  }

  openSettingsPopover(opts = {}) {
    if ((this.state.mode === 'title' || this.getHudMode() === 'title') && !opts.allowOnTitle) return;
    this.state.settingsOpen = true;
    this.state.settingsStatusNote = '';
    if (this.els.settingsPopover) {
      this._renderSettingsPopover();
      this.els.settingsPopover.classList.remove('is-hidden');
    }
    if (this.els.settingsTriggerBtn) {
      this.els.settingsTriggerBtn.classList.add('is-active');
    }
    if (this.els.quickSettingsBtn) {
      this.els.quickSettingsBtn.classList.add('is-active');
    }
    this.callbacks.onOpenSettings?.(true);
  }

  closeSettingsPopover() {
    if (!this.state.settingsOpen) return;
    this.state.settingsOpen = false;
    if (this.els.settingsPopover) {
      this.els.settingsPopover.classList.add('is-hidden');
    }
    if (this.els.settingsTriggerBtn) {
      this.els.settingsTriggerBtn.classList.remove('is-active');
    }
    if (this.els.quickSettingsBtn) {
      this.els.quickSettingsBtn.classList.remove('is-active');
    }
  }

  toggleSettingsPopover(forceOpen) {
    const next = typeof forceOpen === 'boolean' ? forceOpen : !this.state.settingsOpen;
    if (next) this.openSettingsPopover();
    else this.closeSettingsPopover();
    return this.state.settingsOpen;
  }

  _renderSettingsPopover() {
    const pop = this.els.settingsPopover;
    if (!pop) return;

    const gfx = this.getGraphicsSettingsSnapshot();
    const chunks = gfx.renderDistanceChunks;
    const viewMeters = chunks * 16;
    const microPct = Math.round(gfx.microTextureStrength * 100);

    const chunkPresets = [
      { chunks: 16, label: '16区块', tip: '16 区块 (256m)' },
      { chunks: 32, label: '32区块', tip: '32 区块 (512m)' },
      { chunks: 48, label: '48区块', tip: '48 区块 (768m 推荐)' },
      { chunks: 64, label: '64区块', tip: '64 区块 (1024m 极远)' }
    ];
    const lodTiers = [
      { id: 'medium', label: '均衡阶梯' },
      { id: 'high', label: '高精体素' },
      { id: 'ultra', label: '极致全貌' }
    ];
    const lightingModes = [
      { id: 'soft', label: '清朗柔光', tip: '清朗柔光' },
      { id: 'natural_high', label: '自然反差', tip: '自然物理高反差' },
      { id: 'cinematic', label: '电影明暗', tip: '电影明暗对照' }
    ];

    const audioText = this.state.audioEnabled ? '音律开' : '已静音';
    const qualityText = this.state.highQuality ? '全局辉光' : '疾速光栅';
    const telemetryText = this.state.telemetryEnabled ? '遥测开' : '遥测关';
    const curDiffId = String(this.state.difficultyMode || 'balanced').toLowerCase();
    const diffList = [
      { id: 'story', shortZh: '故事' },
      { id: 'balanced', shortZh: '平衡' },
      { id: 'tactician', shortZh: '战术' },
      { id: 'honour', shortZh: '荣耀' }
    ];

    const statusHtml = this.state.settingsStatusNote
      ? `<div class="settings-popover-status">${escapeHtml(this.state.settingsStatusNote)}</div>`
      : '';

    pop.innerHTML = `
      <header class="settings-popover-header">
        <div class="settings-header-title">
          ${renderPolychromeUiIcon('icon_gear', 19)}
          <span>远景视距与物理光影设置</span>
        </div>
        <button type="button" class="crpg-close-medallion settings-close-btn" data-settings-cmd="close" title="关闭" aria-label="关闭">
          <svg class="crpg-close-cross" viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
        </button>
      </header>

      <div class="v14-settings-sections">
        <section class="v14-settings-sec" aria-label="远景体素区块视距">
          <div class="v14-sec-head">
            <span class="v14-sec-title">远景体素区块视距</span>
            <label class="v14-check-toggle">
              <input
                type="checkbox"
                data-settings-check="dh_enabled"
                ${gfx.distantHorizonsEnabled ? 'checked' : ''}
              />
              <span>开启远景体素 LOD</span>
            </label>
          </div>
          <div class="v14-pill-grid-2">
            ${chunkPresets
              .map(
                (p) => `
              <button
                type="button"
                class="v14-capsule-btn tabular-nums ${chunks === p.chunks ? 'is-active' : ''}"
                data-settings-cmd="set_dh_chunks:${p.chunks}"
                data-dh-chunks-pill="${p.chunks}"
                title="${escapeHtml(p.tip)}"
                aria-label="${escapeHtml(p.tip)}"
              >
                <span>${escapeHtml(p.label)}</span>
              </button>
            `
              )
              .join('')}
          </div>
          <div class="v14-slider-row">
            <input
              type="range"
              class="v14-brass-slider"
              min="16"
              max="64"
              step="1"
              value="${chunks}"
              data-settings-slider="dh_chunks"
              aria-label="远景体素区块视距滑块"
            />
            <span class="v14-sec-readout tabular-nums" data-hook="dhChunksReadout">${chunks} 区块 (${viewMeters}m)</span>
          </div>
        </section>

        <section class="v14-settings-sec" aria-label="远景体素 LOD 精度与远方地标">
          <div class="v14-sec-head">
            <span class="v14-sec-title">远景体素 LOD 精度</span>
          </div>
          <div class="v14-pill-grid-3">
            ${lodTiers
              .map(
                (t) => `
              <button
                type="button"
                class="v14-capsule-btn ${gfx.lodQuality === t.id ? 'is-active' : ''}"
                data-settings-cmd="set_dh_lod:${t.id}"
              >
                <span>${escapeHtml(t.label)}</span>
              </button>
            `
              )
              .join('')}
          </div>
          <label class="v14-check-toggle">
            <input
              type="checkbox"
              data-settings-check="dh_trees_cities"
              ${gfx.showDistantTreesAndCities ? 'checked' : ''}
            />
            <span>远景体素林冠与城郭天际线</span>
          </label>
        </section>

        <section class="v14-settings-sec" aria-label="物理光影对比度与体素微材质肌理">
          <div class="v14-sec-head">
            <span class="v14-sec-title">物理光影明暗对比度</span>
          </div>
          <div class="v14-pill-grid-3">
            ${lightingModes
              .map(
                (m) => `
              <button
                type="button"
                class="v14-capsule-btn ${gfx.lightingContrastMode === m.id ? 'is-active' : ''}"
                data-settings-cmd="set_lighting_contrast:${m.id}"
                title="${escapeHtml(m.tip)}"
                aria-label="${escapeHtml(m.tip)}"
              >
                <span>${escapeHtml(m.label)}</span>
              </button>
            `
              )
              .join('')}
          </div>
          <div class="v14-slider-row">
            <span class="v14-slider-label">体素石木微肌理强度</span>
            <input
              type="range"
              class="v14-brass-slider"
              min="0"
              max="150"
              step="5"
              value="${microPct}"
              data-settings-slider="micro_texture"
              aria-label="体素石木微肌理强度"
            />
            <span class="v14-sec-readout tabular-nums" data-hook="microTexReadout">${microPct}%</span>
          </div>
        </section>

        <div class="v14-dh-status-plaque tabular-nums" data-hook="dhStatusSummary">
          ${escapeHtml(this._formatDhStatusSummary(gfx))}
        </div>

        <section class="v14-settings-sec" aria-label="战役难度与营地系统">
          <div class="v14-sec-head">
            <span class="v14-sec-title">战役难度与系统操作</span>
          </div>
          <div class="v14-pill-grid-4">
            ${diffList
              .map(
                (d) => `
              <button
                type="button"
                class="v14-capsule-btn ${curDiffId === d.id ? 'is-active' : ''}"
                data-settings-cmd="set_difficulty:${d.id}"
              >
                <span>${escapeHtml(d.shortZh)}</span>
              </button>
            `
              )
              .join('')}
          </div>
          <div class="v14-pill-grid-3">
            <button type="button" class="v14-capsule-btn ${this.state.telemetryEnabled ? 'is-active' : ''}" data-settings-cmd="toggle_telemetry" title="切换性能遥测显示 [F3]" aria-label="性能遥测 [F3]">
              <span>${escapeHtml(telemetryText)}</span>
            </button>
            <button type="button" class="v14-capsule-btn ${this.state.audioEnabled ? 'is-active' : ''}" data-settings-cmd="toggle_audio">
              <span>${escapeHtml(audioText)}</span>
            </button>
            <button type="button" class="v14-capsule-btn ${this.state.highQuality ? 'is-active' : ''}" data-settings-cmd="toggle_quality">
              <span>${escapeHtml(qualityText)}</span>
            </button>
          </div>
          <div class="v14-pill-grid-3">
            <button type="button" class="v14-capsule-btn" data-settings-cmd="long_rest">
              <span>扎营长休</span>
            </button>
            <button type="button" class="v14-capsule-btn" data-settings-cmd="manual_save">
              <span>铭刻存档</span>
            </button>
            <button type="button" class="v14-capsule-btn is-crimson" data-settings-cmd="return_title">
              <span>返回卷首</span>
            </button>
          </div>
        </section>
      </div>
      ${statusHtml}
    `;
  }

  _handleSettingsSliderInput(sliderKey, rawVal) {
    const pop = this.els.settingsPopover;
    const gfx = this.getGraphicsSettingsSnapshot();
    if (sliderKey === 'dh_chunks') {
      const nextChunks = Math.max(16, Math.min(64, Math.round(Number(rawVal) || 48)));
      gfx.renderDistanceChunks = nextChunks;
      this.state.graphicsSettings = gfx;
      if (pop) {
        const readout = pop.querySelector('[data-hook="dhChunksReadout"]');
        if (readout) readout.textContent = `${nextChunks} 区块 (${nextChunks * 16}m)`;
        pop.querySelectorAll('[data-dh-chunks-pill]').forEach((btn) => {
          const val = Number(btn.getAttribute('data-dh-chunks-pill'));
          btn.classList.toggle('is-active', val === nextChunks);
        });
        const statusEl = pop.querySelector('[data-hook="dhStatusSummary"]');
        if (statusEl) statusEl.textContent = this._formatDhStatusSummary(gfx);
      }
      this._persistAndEmitGraphicsSettings('renderDistanceChunks');
      return;
    }

    if (sliderKey === 'micro_texture') {
      const pct = Math.max(0, Math.min(150, Math.round(Number(rawVal) ?? 100)));
      gfx.microTextureStrength = Number((pct / 100).toFixed(2));
      this.state.graphicsSettings = gfx;
      if (pop) {
        const readout = pop.querySelector('[data-hook="microTexReadout"]');
        if (readout) readout.textContent = `${pct}%`;
      }
      this._persistAndEmitGraphicsSettings('microTextureStrength');
    }
  }

  _handleSettingsCheckboxChange(checkKey, checked) {
    const gfx = this.getGraphicsSettingsSnapshot();
    if (checkKey === 'dh_enabled') {
      gfx.distantHorizonsEnabled = Boolean(checked);
      this.state.graphicsSettings = gfx;
      this._persistAndEmitGraphicsSettings('distantHorizonsEnabled');
      this._renderSettingsPopover();
      return;
    }
    if (checkKey === 'dh_trees_cities') {
      gfx.showDistantTreesAndCities = Boolean(checked);
      this.state.graphicsSettings = gfx;
      this._persistAndEmitGraphicsSettings('showDistantTreesAndCities');
      this._renderSettingsPopover();
    }
  }

  _handleSettingsCommand(cmd) {
    if (cmd === 'close') {
      this.closeSettingsPopover();
      return;
    }

    if (typeof cmd === 'string' && cmd.startsWith('set_dh_chunks:')) {
      const nextChunks = Math.max(16, Math.min(64, Math.round(Number(cmd.split(':')[1]) || 48)));
      const gfx = this.getGraphicsSettingsSnapshot();
      gfx.renderDistanceChunks = nextChunks;
      gfx.distantHorizonsEnabled = true;
      this.state.graphicsSettings = gfx;
      this._persistAndEmitGraphicsSettings('renderDistanceChunks');
      this._renderSettingsPopover();
      return;
    }

    if (typeof cmd === 'string' && cmd.startsWith('set_dh_lod:')) {
      const nextLod = String(cmd.split(':')[1] || 'high').toLowerCase();
      if (['medium', 'high', 'ultra'].includes(nextLod)) {
        const gfx = this.getGraphicsSettingsSnapshot();
        gfx.lodQuality = nextLod;
        this.state.graphicsSettings = gfx;
        this._persistAndEmitGraphicsSettings('lodQuality');
        this._renderSettingsPopover();
      }
      return;
    }

    if (typeof cmd === 'string' && cmd.startsWith('set_lighting_contrast:')) {
      const nextMode = String(cmd.split(':')[1] || 'natural_high').toLowerCase();
      if (['soft', 'natural_high', 'cinematic'].includes(nextMode)) {
        const gfx = this.getGraphicsSettingsSnapshot();
        gfx.lightingContrastMode = nextMode;
        this.state.graphicsSettings = gfx;
        this._persistAndEmitGraphicsSettings('lightingContrastMode');
        this._renderSettingsPopover();
      }
      return;
    }

    if (typeof cmd === 'string' && cmd.startsWith('set_difficulty:')) {
      const modeId = cmd.split(':')[1] || 'balanced';
      this.state.difficultyMode = modeId;
      this.callbacks.onChangeDifficulty?.(modeId);
      const modeDef = DIFFICULTY_MODES?.[modeId];
      this.state.settingsStatusNote = `战役难度已切换至：${modeDef?.name || modeId}`;
      this._renderSettingsPopover();
      return;
    }

    if (cmd === 'toggle_telemetry') {
      const nextVal = !this.state.telemetryEnabled;
      const res = this.callbacks.onToggleTelemetry?.(nextVal);
      this.state.telemetryEnabled = typeof res === 'boolean' ? res : nextVal;
      this.state.settingsStatusNote = this.state.telemetryEnabled
        ? '实时帧率与 DrawCall 遥测面板已开启 [F3]'
        : '实时帧率与渲染遥测面板已隐藏 [F3]';
      this._renderSettingsPopover();
      return;
    }

    if (cmd === 'toggle_audio') {
      const nextAudio = !this.state.audioEnabled;
      const result = this.callbacks.onToggleAudio?.(nextAudio);
      if (typeof result === 'boolean') {
        this.state.audioEnabled = result;
      } else if (result && typeof result === 'object' && 'muted' in result) {
        this.state.audioEnabled = !result.muted;
      } else if (result && typeof result === 'object' && 'enabled' in result) {
        this.state.audioEnabled = Boolean(result.enabled);
      } else {
        this.state.audioEnabled = nextAudio;
      }
      this.state.settingsStatusNote = this.state.audioEnabled ? '音频总线已开启' : '音频总线已静音';
      this._renderSettingsPopover();
      return;
    }

    if (cmd === 'toggle_quality') {
      const nextHigh = !this.state.highQuality;
      const result = this.callbacks.onToggleQuality?.(nextHigh ? 'cinematic' : 'performance');
      if (typeof result === 'boolean') {
        this.state.highQuality = result;
      } else if (typeof result === 'string') {
        this.state.highQuality = !['low', 'fast', 'performance'].includes(result.toLowerCase());
      } else {
        this.state.highQuality = nextHigh;
      }
      this.state.settingsStatusNote = this.state.highQuality
        ? '已切换至电影级全局辉光'
        : '已切换至高帧率疾速渲染';
      this._renderSettingsPopover();
      return;
    }

    if (cmd === 'long_rest') {
      this.closeSettingsPopover();
      this.callbacks.onLongRest?.();
      return;
    }

    if (cmd === 'manual_save') {
      this.callbacks.onManualSave?.();
      this.state.settingsStatusNote = '当前峡谷纪事已铭刻存档';
      this._renderSettingsPopover();
      return;
    }

    if (cmd === 'return_title') {
      this.closeSettingsPopover();
      this.showTitleScreen();
      this.callbacks.onReturnTitle?.();
    }
  }

  promptReactionModal(reactionSpell, attackerName, onDecide) {
    const modal = this.els.reactionPrompt;
    const spellName =
      typeof reactionSpell === 'object'
        ? cleanText(reactionSpell?.name || '反应战技')
        : cleanText(reactionSpell || '护盾术');
    const spellDesc =
      typeof reactionSpell === 'object' && reactionSpell?.description
        ? cleanText(reactionSpell.description)
        : `敌方【${cleanText(attackerName || '袭击者')}】即将触发命中或离开触及范围。是否立即消耗本轮紫色反应宝石施展【${spellName}】？`;

    modal.innerHTML = `
      <div class="reaction-prompt-title">
        <span class="reaction-oil-badge">${renderBakedAbilitySlotArtHtml(reactionSpell || 'shield_reaction', 30)}</span>
        <span class="gem-pip gem-reaction"></span>
        <span>战术反应触发：${escapeHtml(spellName)}</span>
      </div>
      <div class="reaction-prompt-desc">${escapeHtml(spellDesc)}</div>
      <div class="reaction-prompt-btns">
        <button type="button" class="crpg-brass-btn" data-react-choice="pass">保留反应</button>
        <button type="button" class="crpg-brass-btn btn-crimson" data-react-choice="cast">
          ${renderPolychromeUiIcon('icon_shield', 18)}
          <span>释放反应</span>
        </button>
      </div>
    `;
    modal.classList.remove('is-hidden');

    const finish = (accepted) => {
      modal.classList.add('is-hidden');
      if (typeof onDecide === 'function') onDecide(Boolean(accepted));
    };

    modal.querySelector('[data-react-choice="pass"]').addEventListener('click', () => finish(false));
    modal.querySelector('[data-react-choice="cast"]').addEventListener('click', () => finish(true));
  }

  /* ==========================================================================
   * 5. 3D WORLD-TO-SCREEN PROJECTED LABELS & FLOATING DAMAGE CALLOUTS
   * ========================================================================== */

  spawnFloatingCallout(worldPos, text, variant = 'damage', durationMs = 1150) {
    const id = `callout_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    this.state.transientCallouts.push({
      id,
      x: Number(worldPos?.x ?? 0),
      y: Number(worldPos?.y ?? 1.6),
      z: Number(worldPos?.z ?? 0),
      text: cleanText(text),
      type: variant,
      expiresAt: performance.now() + durationMs
    });
    return id;
  }

  updateWorldProjections(camera, labels = [], viewW = window.innerWidth, viewH = window.innerHeight) {
    if (!camera || this.state.mode !== 'explore') return;
    const layer = this.els.worldFloatLayer;
    const now = performance.now();

    this.state.transientCallouts = this.state.transientCallouts.filter((c) => c.expiresAt > now);
    const merged = [...(Array.isArray(labels) ? labels : []), ...this.state.transientCallouts];
    const activeIds = new Set();

    for (let i = 0; i < merged.length; i++) {
      const item = merged[i];
      if (!item) continue;
      const id = String(item.id ?? `lbl_${i}`);
      const pos = item.position || item;
      const wx = Number(pos.x ?? 0);
      const wy = Number(pos.y ?? 0);
      const wz = Number(pos.z ?? 0);

      const projected = this._projectWorldPoint(camera, wx, wy, wz, viewW, viewH);
      if (!projected || !projected.visible) continue;

      activeIds.add(id);
      let el = this.state.floatPool.get(id);
      const type = item.type || 'interact';

      if (!el) {
        el = document.createElement('div');
        layer.appendChild(el);
        this.state.floatPool.set(id, el);
      }

      const targetClass = `world-float-item type-${type}`;
      if (el.className !== targetClass) {
        el.className = targetClass;
      }

      const cleanLabel = cleanText(item.text || item.label || '');
      if (el.dataset.lastText !== cleanLabel) {
        el.textContent = cleanLabel;
        el.dataset.lastText = cleanLabel;
      }

      if (typeof item.onClick === 'function') {
        el.onclick = item.onClick;
      } else if (
        item.action === 'tame_wild_creature' ||
        item.kind === 'tame_wild_creature' ||
        type === 'tame'
      ) {
        el.onclick = () => this.callbacks.onTameWildCreature?.(item.entity || item);
      } else if (
        item.action === 'hail_road_convoy' ||
        item.kind === 'hail_road_convoy' ||
        type === 'convoy'
      ) {
        el.onclick = () => this.callbacks.onHailRoadConvoy?.(item.entity || item);
      } else {
        el.onclick = null;
      }
      el.style.transform = `translate3d(${Math.round(projected.sx)}px, ${Math.round(projected.sy)}px, 0) translate(-50%, -100%)`;
    }

    for (const [id, el] of this.state.floatPool.entries()) {
      if (!activeIds.has(id)) {
        el.remove();
        this.state.floatPool.delete(id);
      }
    }
  }

  _projectWorldPoint(camera, x, y, z, viewW, viewH) {
    if (typeof camera.projectToScreen === 'function') {
      return camera.projectToScreen(x, y, z, viewW, viewH);
    }

    const inv = camera.matrixWorldInverse?.elements;
    const proj = camera.projectionMatrix?.elements;
    if (inv && proj) {
      const vx = inv[0] * x + inv[4] * y + inv[8] * z + inv[12];
      const vy = inv[1] * x + inv[5] * y + inv[9] * z + inv[13];
      const vz = inv[2] * x + inv[6] * y + inv[10] * z + inv[14];
      const vw = inv[3] * x + inv[7] * y + inv[11] * z + inv[15];

      const cx = proj[0] * vx + proj[4] * vy + proj[8] * vz + proj[12] * vw;
      const cy = proj[1] * vx + proj[5] * vy + proj[9] * vz + proj[13] * vw;
      const cz = proj[2] * vx + proj[6] * vy + proj[10] * vz + proj[14] * vw;
      const cw = proj[3] * vx + proj[7] * vy + proj[11] * vz + proj[15] * vw;

      if (cw <= 0.0001) return { visible: false };
      const ndcX = cx / cw;
      const ndcY = cy / cw;
      const ndcZ = cz / cw;
      if (ndcZ < -1 || ndcZ > 1 || Math.abs(ndcX) > 1.08 || Math.abs(ndcY) > 1.08) {
        return { visible: false };
      }
      return {
        visible: true,
        sx: (ndcX * 0.5 + 0.5) * viewW,
        sy: (-ndcY * 0.5 + 0.5) * viewH
      };
    }

    return { visible: false };
  }

  /* ==========================================================================
   * 6. CINEMATIC LETTERBOX DIALOGUE & GEOMETRIC D20 SKILL CHECK OVERLAY
   * ========================================================================== */

  openCinematicDialogue(config = {}) {
    this.closeSettingsPopover();
    this.updateTargetPlaque(null);
    const prevMode = this.getHudMode();
    if (prevMode !== 'dialogue' && prevMode !== 'title' && prevMode !== 'creator') {
      this._modeBeforeDialogue = prevMode;
    }
    this.setHudMode('dialogue');
    this.els.d20Stage.classList.add('is-hidden');

    const speakerName = cleanText(config.speakerName || config.speaker || '峡谷守望者');
    const speakerTitle = cleanText(config.speakerTitle || config.role || '');
    const text = cleanText(config.text || config.line || '');
    const aside = cleanText(config.companionInterjection || config.aside || '');
    const choices = Array.isArray(config.choices || config.options) ? config.choices || config.options : [];

    this.state.dialogueChoices = choices;
    this.state.dialogueOnChoice = (choice, idx) => {
      if (typeof choice.onSelect === 'function') choice.onSelect(choice, idx);
      else if (typeof config.onChoice === 'function') config.onChoice(choice, idx);
    };

    this.els.cinematicInner.innerHTML = `
      <div class="cinematic-speaker-line">
        <span class="cinematic-speaker-name">${escapeHtml(speakerName)}</span>
        ${speakerTitle ? `<span class="cinematic-speaker-title">${escapeHtml(speakerTitle)}</span>` : ''}
      </div>
      <p class="cinematic-subtitle-body">${escapeHtml(text)}</p>
      ${aside ? `<div class="cinematic-companion-aside">${escapeHtml(aside)}</div>` : ''}
      <div class="cinematic-choices-list">
        ${choices
          .map((ch, idx) => {
            const skillBadge =
              cleanText(ch.skillTag || (ch.stat && ch.dc ? `${ch.skill || ch.stat} [DC ${ch.dc}]` : ''));
            return `
              <button type="button" class="cinematic-choice-btn" data-dlg-idx="${idx}">
                <span class="choice-num">${idx + 1}.</span>
                <span>
                  ${skillBadge ? `<span class="choice-skill-tag">${escapeHtml(skillBadge)}</span>` : ''}
                  <span>${escapeHtml(ch.label || ch.text || '继续')}</span>
                </span>
              </button>
            `;
          })
          .join('')}
      </div>
    `;

    this.els.cinematicInner.querySelectorAll('[data-dlg-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-dlg-idx'));
        const choice = choices[idx];
        if (choice && this.state.dialogueOnChoice) {
          this.state.dialogueOnChoice(choice, idx);
        }
      });
    });
  }

  playD20CheckAnimation(checkResult = {}, onDone) {
    const stage = this.els.d20Stage;
    stage.classList.remove('is-hidden');

    const skillName = cleanText(checkResult.skillName || checkResult.skill || checkResult.stat || '技能检定');
    const dc = Number(checkResult.dc ?? 12);
    const nat = Number(checkResult.naturalRoll ?? checkResult.roll ?? 14);
    const mod = Number(checkResult.modifier ?? checkResult.bonus ?? 0);
    const assist = Number(checkResult.assistBonus ?? 0);
    const total = Number(checkResult.total ?? nat + mod + assist);
    const isCrit = Boolean(checkResult.isCrit || nat === 20);
    const isFumble = Boolean(checkResult.isFumble || nat === 1);
    const success =
      checkResult.success !== undefined
        ? Boolean(checkResult.success)
        : isCrit || (!isFumble && total >= dc);

    const modChips = [];
    if (mod !== 0) modChips.push(`${mod >= 0 ? '+' : ''}${mod} 属性调整`);
    if (assist !== 0) modChips.push(`${assist >= 0 ? '+' : ''}${assist} 同伴协助`);
    if (Array.isArray(checkResult.modifiers)) {
      checkResult.modifiers.forEach((m) => modChips.push(cleanText(m)));
    }

    stage.innerHTML = `
      <div class="d20-check-header">${escapeHtml(skillName)}</div>
      <div class="d20-dc-target tabular-nums">难度等级 DC ${dc}</div>
      <div class="d20-die-arena" title="点击立即定格骰面">
        <div class="d20-polyhedron-wrap is-rolling" data-hook="d20Poly">
          ${svgIcon('icon_d20', 112)}
          <span class="d20-face-number tabular-nums" data-hook="d20Num">20</span>
        </div>
      </div>
      <div class="d20-modifiers-strip">
        ${modChips.map((c) => `<span class="d20-mod-chip tabular-nums">${escapeHtml(c)}</span>`).join('')}
      </div>
      <div class="d20-verdict-banner" data-hook="d20Verdict">骰面翻滚中...</div>
    `;

    const numEl = stage.querySelector('[data-hook="d20Num"]');
    const verdictEl = stage.querySelector('[data-hook="d20Verdict"]');
    const polyEl = stage.querySelector('[data-hook="d20Poly"]');

    if (this._d20Timer) clearInterval(this._d20Timer);
    let ticks = 0;
    let settled = false;

    const settle = () => {
      if (settled) return;
      settled = true;
      clearInterval(this._d20Timer);
      polyEl.classList.remove('is-rolling');
      numEl.textContent = String(total);
      const verdictText = isCrit
        ? `自然 20 大成功（总值 ${total}）`
        : isFumble
          ? `自然 1 大失败（总值 ${total}）`
          : success
            ? `检定成功（${total} >= DC ${dc}）`
            : `检定失利（${total} < DC ${dc}）`;
      verdictEl.textContent = verdictText;
      verdictEl.className = `d20-verdict-banner ${success ? 'is-success' : 'is-failure'}`;

      setTimeout(() => {
        stage.classList.add('is-hidden');
        if (typeof onDone === 'function') onDone({ ...checkResult, total, success });
      }, 820);
    };

    stage.onclick = settle;
    this._d20Timer = setInterval(() => {
      ticks += 1;
      numEl.textContent = String(1 + Math.floor(Math.random() * 20));
      if (ticks >= 11) {
        settle();
      }
    }, 75);
  }

  closeCinematicDialogue() {
    const restoreMode = this.state.combatState?.active
      ? 'combat'
      : this._modeBeforeDialogue || 'exploration';
    this.els.d20Stage.classList.add('is-hidden');
    this.setHudMode(restoreMode);
  }

  /* ==========================================================================
   * 7. STEAM-1.0 6-TAB PARCHMENT & BRASS GRIMOIRE CODEX
   *    (deduction | quests | inventory | map | character | saves)
   * ========================================================================== */

  openCodex(tabId = 'deduction', codexData = null, callbacks = {}) {
    const normCheck = String(tabId || '').trim().toLowerCase();
    if (
      normCheck === 'roster' ||
      normCheck === 'discovery_codex' ||
      normCheck === 'provenance' ||
      normCheck === 'estate_visit' ||
      normCheck === 'territory'
    ) {
      this.openWave8RosterAndCodexModal(normCheck, codexData, callbacks);
      return;
    }
    if (this.isWave8RosterAndCodexModalOpen()) {
      this.closeWave8RosterAndCodexModal();
    }
    this.closeSettingsPopover();
    this.state.codexOpen = true;
    this.state.codexTab = tabId || 'deduction';
    if (codexData) this.state.codexData = codexData;
    Object.assign(this.callbacks, callbacks);
    this.els.codexModal.classList.remove('is-hidden');
    this.hudModeController?.syncModalVisibility?.(this.els);
    this.renderCodex(this.state.codexTab, this.state.codexData, callbacks);
  }

  closeCodex() {
    this.state.codexOpen = false;
    this.els.codexModal.classList.add('is-hidden');
    this.hudModeController?.syncModalVisibility?.(this.els);
    if (this._weaponPreviewStage) {
      this._weaponPreviewStage.pause();
    }
    if (this._heroPreviewStage && !(this.state.mode === 'title' && this.state.titleDrawer === 'creator')) {
      this._heroPreviewStage.pause();
    }
  }

  toggleCodex(tabId = 'deduction', codexData = null, callbacks = {}) {
    if (this.state.codexOpen && this.state.codexTab === tabId) {
      this.closeCodex();
    } else {
      this.openCodex(tabId, codexData, callbacks);
    }
  }

  /* ==========================================================================
   * 7B. WAVE 8 ROSTER, DUAL WORLD, DISCOVERY CODEX, PROVENANCE & ESTATE MODAL
   *     (roster | codex | estate)
   * ========================================================================== */

  isWave8RosterAndCodexModalOpen() {
    return Boolean(this.state.wave8ModalOpen);
  }

  openWave8RosterAndCodexModal(tabId = 'roster', viewData = null, callbacks = {}) {
    this.closeSettingsPopover();
    if (this.state.codexOpen) {
      this.closeCodex();
    }
    injectWave8PanelsStyles();
    const resolvedTab = normalizeWave8ModalTabId(tabId);
    this.state.wave8ModalOpen = true;
    this.state.wave8ModalTab = resolvedTab;
    if (viewData && typeof viewData === 'object') {
      this.state.wave8ViewData = {
        ...(this.state.wave8ViewData || {}),
        ...viewData
      };
    }
    if (callbacks && typeof callbacks === 'object') {
      Object.assign(this.callbacks, callbacks);
    }
    if (this.els.wave8RosterCodexModal) {
      this.els.wave8RosterCodexModal.classList.remove('is-hidden');
    }
    this.hudModeController?.syncModalVisibility?.(this.els);
    this.renderWave8RosterAndCodexModal(resolvedTab);
    return resolvedTab;
  }

  closeWave8RosterAndCodexModal() {
    this.state.wave8ModalOpen = false;
    if (this.els.wave8RosterCodexModal) {
      this.els.wave8RosterCodexModal.classList.add('is-hidden');
    }
    this.hudModeController?.syncModalVisibility?.(this.els);
  }

  toggleWave8RosterAndCodexModal(tabId = 'roster', viewData = null, callbacks = {}) {
    const resolvedTab = normalizeWave8ModalTabId(tabId);
    if (this.isWave8RosterAndCodexModalOpen() && this.state.wave8ModalTab === resolvedTab && !viewData) {
      this.closeWave8RosterAndCodexModal();
      return false;
    }
    this.openWave8RosterAndCodexModal(resolvedTab, viewData, callbacks);
    return true;
  }

  renderWave8RosterAndCodexModal(tabId = this.state.wave8ModalTab, viewData = null) {
    const modal = this.els.wave8RosterCodexModal;
    if (!modal) return '';
    injectWave8PanelsStyles();
    const resolvedTab = normalizeWave8ModalTabId(tabId);
    this.state.wave8ModalTab = resolvedTab;
    if (viewData && typeof viewData === 'object') {
      this.state.wave8ViewData = {
        ...(this.state.wave8ViewData || {}),
        ...viewData
      };
    }
    const vd = this.state.wave8ViewData || {};
    const html = renderWave8RosterCodexEstateModalHtml(resolvedTab, vd);
    modal.innerHTML = html;
    this._bindWave8ModalEvents();
    return html;
  }

  _resolveWave8ActiveProfileId() {
    const vd = this.state.wave8ViewData || {};
    if (vd.profileId) return vd.profileId;
    if (vd.profile?.profileId) return vd.profile.profileId;
    if (vd.rosterStore && typeof vd.rosterStore.listCharacterPassports === 'function' && vd.rosterStore._state?.profiles) {
      const ids = Object.keys(vd.rosterStore._state.profiles);
      if (ids.length > 0) return ids[0];
    }
    return '';
  }

  _resolveWave8ActivePassportRecord() {
    const vd = this.state.wave8ViewData || {};
    if (vd.activePassport && typeof vd.activePassport === 'object') {
      return vd.activePassport;
    }
    const store = vd.rosterStore;
    const profileId = this._resolveWave8ActiveProfileId();
    if (store && profileId && typeof store.getProfile === 'function' && typeof store.getCharacterPassport === 'function') {
      const profile = store.getProfile(profileId);
      const pid = vd.activePassportId || profile?.activePassportId || (profile?.passportIds && profile.passportIds[0]) || '';
      if (pid) return store.getCharacterPassport(pid);
    }
    if (Array.isArray(vd.passports) && vd.passports.length > 0) {
      return vd.passports.find((p) => p.passportId === vd.activePassportId) || vd.passports[0];
    }
    return null;
  }

  _bindWave8ModalEvents() {
    const modal = this.els.wave8RosterCodexModal;
    if (!modal) return;
    const vd = this.state.wave8ViewData || {};

    modal.querySelectorAll('[data-w8-modal-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.closeWave8RosterAndCodexModal();
      });
    });

    modal.querySelectorAll('[data-w8-modal-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextTab = normalizeWave8ModalTabId(btn.getAttribute('data-w8-modal-tab'));
        this.renderWave8RosterAndCodexModal(nextTab);
      });
    });

    modal.querySelectorAll('[data-w8-action]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const action = btn.getAttribute('data-w8-action') || '';
        const store = vd.rosterStore || null;
        const profileId = this._resolveWave8ActiveProfileId();

        if (action === 'switch-passport') {
          const passportId = btn.getAttribute('data-passport-id') || '';
          if (passportId) {
            if (store && profileId && typeof store.setActiveCharacterPassport === 'function') {
              await store.setActiveCharacterPassport(profileId, passportId);
              await hydrateWave8ViewDataFromStore(store, profileId, vd);
            }
            vd.activePassportId = passportId;
            if (Array.isArray(vd.passports)) {
              vd.activePassport = vd.passports.find((p) => p.passportId === passportId) || vd.activePassport;
            }
            this.callbacks.onSwitchCharacterPassport?.(passportId);
            this.renderWave8RosterAndCodexModal('roster');
          }
          return;
        }

        if (action === 'bind-world') {
          const passportId = btn.getAttribute('data-passport-id') || '';
          const worldId = btn.getAttribute('data-world-id') || '';
          if (passportId && worldId) {
            if (store && typeof store.bindCharacterToWorld === 'function') {
              await store.bindCharacterToWorld(passportId, worldId);
              if (profileId) await hydrateWave8ViewDataFromStore(store, profileId, vd);
            }
            this.callbacks.onBindPassportToWorld?.(passportId, worldId);
            this.renderWave8RosterAndCodexModal('roster');
          }
          return;
        }

        if (action === 'deposit-heirloom') {
          const passportId = btn.getAttribute('data-passport-id') || '';
          const instanceId = btn.getAttribute('data-instance-id') || '';
          if (passportId && instanceId) {
            if (store && profileId && typeof store.depositHeirloomItem === 'function') {
              await store.depositHeirloomItem(profileId, passportId, instanceId);
              await hydrateWave8ViewDataFromStore(store, profileId, vd);
            }
            this.callbacks.onDepositHeirloom?.({ profileId, passportId, instanceId });
            this.renderWave8RosterAndCodexModal('roster');
          }
          return;
        }

        if (action === 'withdraw-heirloom') {
          const targetPassportId = btn.getAttribute('data-target-passport-id') || vd.activePassportId || '';
          const instanceId = btn.getAttribute('data-instance-id') || '';
          if (targetPassportId && instanceId) {
            if (store && profileId && typeof store.withdrawHeirloomItem === 'function') {
              const wRes = await store.withdrawHeirloomItem(profileId, targetPassportId, instanceId);
              if (wRes?.ok && wRes.passport && typeof store.updateCharacterPassport === 'function') {
                const nextName = wRes.passport.identity?.name || targetPassportId;
                const nextInv = (wRes.passport.possessions?.inventory || []).map((it) => {
                  if (it && it.instanceId === instanceId && it.provenance) {
                    return {
                      ...it,
                      provenance: appendProvenanceTransfer(it.provenance, {
                        toPassportId: targetPassportId,
                        toDisplayName: nextName,
                        reason: 'heirloom_stash'
                      })
                    };
                  }
                  return it;
                });
                await store.updateCharacterPassport(targetPassportId, {
                  possessions: {
                    ...wRes.passport.possessions,
                    inventory: nextInv
                  }
                });
              }
              await hydrateWave8ViewDataFromStore(store, profileId, vd);
            }
            this.callbacks.onWithdrawHeirloom?.({ profileId, targetPassportId, instanceId });
            this.renderWave8RosterAndCodexModal('roster');
          }
          return;
        }

        if (action === 'select-carry-mode') {
          const carryMode = btn.getAttribute('data-carry-mode') || 'free_carry';
          vd.selectedCarryMode = carryMode;
          this.callbacks.onSelectFriendCarryMode?.(carryMode);
          this.renderWave8RosterAndCodexModal('roster');
          return;
        }

        if (action === 'filter-codex-category') {
          const cat = btn.getAttribute('data-codex-category') || 'all';
          vd.selectedCategory = cat;
          this.renderWave8RosterAndCodexModal('codex');
          return;
        }

        if (action === 'inspect-provenance') {
          const instanceId = btn.getAttribute('data-instance-id') || '';
          if (instanceId) {
            vd.inspectedInstanceId = instanceId;
            this.callbacks.onInspectProvenance?.(instanceId);
            this.renderWave8RosterAndCodexModal('codex');
          }
          return;
        }

        if (action === 'claim-box-entry') {
          const claimEntryId = btn.getAttribute('data-claim-entry-id') || '';
          if (!claimEntryId) return;
          const passport = this._resolveWave8ActivePassportRecord();
          const claimList = Array.isArray(vd.claimBox)
            ? vd.claimBox
            : Array.isArray(passport?.claimBox)
              ? passport.claimBox
              : [];
          const entry = claimList.find((c) => c && c.claimEntryId === claimEntryId && c.status !== 'claimed');
          if (entry) {
            const nowIso = new Date().toISOString();
            entry.status = 'claimed';
            entry.claimedAtUtc = nowIso;
            entry.claimedAtIso = nowIso;
            const rawItem = entry.itemInstance || entry.item;
            const defId = entry.rewardDefinitionId || entry.rewardId || 'rew_claimed';
            const claimedItem = rawItem && typeof rawItem === 'object'
              ? { ...rawItem }
              : {
                  id: defId,
                  itemId: defId,
                  definitionId: defId,
                  instanceId: entry.provenance?.instanceId || entry.claimEntryId,
                  nameZh: entry.provenance?.itemDisplayName || entry.titleZh || defId,
                  quantity: Number(entry.quantity || 1),
                  provenance: entry.provenance || null
                };
            if (passport) {
              if (!passport.possessions || typeof passport.possessions !== 'object') {
                passport.possessions = { inventory: [] };
              }
              if (!Array.isArray(passport.possessions.inventory)) {
                passport.possessions.inventory = [];
              }
              passport.possessions.inventory.push(claimedItem);
            }
            if (Array.isArray(vd.inventoryItems)) {
              vd.inventoryItems.push(claimedItem);
            }
            if (store && passport?.passportId && typeof store.updateCharacterPassport === 'function') {
              await store.updateCharacterPassport(passport.passportId, {
                possessions: passport.possessions,
                claimBox: passport.claimBox
              });
              if (profileId) await hydrateWave8ViewDataFromStore(store, profileId, vd);
            }
            this.callbacks.onClaimBoxEntry?.(claimEntryId, entry, claimedItem);
            this.renderWave8RosterAndCodexModal('codex');
          }
          return;
        }

        if (action === 'toggle-estate-permission') {
          const level = btn.getAttribute('data-permission-level') || '';
          if (level) {
            const prevPerms = vd.visitorPermissions && typeof vd.visitorPermissions === 'object'
              ? vd.visitorPermissions
              : { visit: true, interact: true, harvest: false, build: false, operate: false };
            const nextVal = !Boolean(prevPerms[level]);
            vd.visitorPermissions = {
              ...prevPerms,
              [level]: nextVal
            };
            this.callbacks.onToggleEstatePermission?.(level, nextVal, vd.visitorPermissions);
            this.renderWave8RosterAndCodexModal('estate');
          }
          return;
        }

        if (action === 'toggle-offline-snapshot-visit') {
          const prev = vd.allowOfflineSnapshotVisit !== false;
          vd.allowOfflineSnapshotVisit = !prev;
          this.callbacks.onToggleOfflineSnapshotVisit?.(vd.allowOfflineSnapshotVisit);
          this.renderWave8RosterAndCodexModal('estate');
          return;
        }

        if (action === 'visit-friend-estate') {
          const plotId = btn.getAttribute('data-plot-id') || '';
          const hostWorldId = btn.getAttribute('data-host-world-id') || '';
          const visitMode = btn.getAttribute('data-visit-mode') || 'live_online';
          const payload = { plotId, hostWorldId, visitMode };
          vd.lastVisitedFriendEstate = payload;
          this.callbacks.onVisitFriendEstate?.(payload);
          this.renderWave8RosterAndCodexModal('estate');
        }
      });
    });
  }

  renderCodex(tabId = this.state.codexTab, codexData = this.state.codexData, callbacks = {}) {
    injectV13WeaponSmithyStyles();
    if (tabId === 'smithing' || tabId === 'weapon_smithy') {
      this.state.inventorySubTab = 'workshop';
      tabId = 'inventory';
    }
    const validTabs = ['deduction', 'quests', 'inventory', 'map', 'character', 'saves'];
    const resolvedTab = validTabs.includes(tabId) ? tabId : 'deduction';
    this.state.codexTab = resolvedTab;
    if (codexData) this.state.codexData = codexData;
    const data = this.state.codexData || {};

    const tabs = [
      { id: 'inventory', label: '随身行囊', voxelIcon: 'hud_backpack_knapsack' },
      { id: 'character', label: '伙伴与专长', voxelIcon: 'hud_party_banner' },
      { id: 'map', label: '大陆舆图', voxelIcon: 'hud_world_map_scroll' },
      { id: 'quests', label: '任务与声望', voxelIcon: 'hud_quest_journal_quill' },
      { id: 'deduction', label: '三曜推演', voxelIcon: 'item_appraisal_monocle_lens' },
      { id: 'saves', label: '卷宗存档', voxelIcon: 'hud_save_wax_tablet' }
    ];

    let paneHtml = '';
    if (resolvedTab === 'deduction') paneHtml = this._buildDeductionTabHtml(data);
    else if (resolvedTab === 'quests') paneHtml = this._buildQuestsTabHtml(data);
    else if (resolvedTab === 'inventory') paneHtml = this._buildInventorySmithyTabHtml(data);
    else if (resolvedTab === 'map') paneHtml = this._buildWorldMapTabHtml(data);
    else if (resolvedTab === 'character') paneHtml = this._buildCharacterTabHtml(data);
    else if (resolvedTab === 'saves') paneHtml = this._buildSavesTabHtml(data);

    this.els.codexModal.innerHTML = `
      <div class="codex-grimoire-book">
        <header class="codex-top-bar">
          <nav class="codex-tabs-nav" aria-label="卷宗分栏">
            ${tabs
              .map(
                (t) => `
              <button type="button" class="codex-tab-btn ${t.id === resolvedTab ? 'is-active' : ''}" data-codex-tab="${t.id}">
                ${renderVoxelIconImgHtml(t.voxelIcon, 20, 'v19-codex-tab-voxel')}
                <span>${t.label}</span>
              </button>`
              )
              .join('')}
          </nav>
          <div style="display:inline-flex;align-items:center;gap:8px;">
            <button type="button" class="crpg-brass-btn" data-open-wave8-modal="codex" aria-label="行旅手札">
              ${renderGlyphSvg('tab.keys_relics', { size: 16, className: 'v19-nav-glyph-icon' })}
              <span>行旅手札</span>
            </button>
            <button type="button" class="crpg-close-medallion codex-close-btn" data-codex-close="1" aria-label="关闭" title="关闭">
              <svg class="crpg-close-cross" viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
            </button>
          </div>
        </header>
        <div class="codex-body-pane" data-codex-pane="${resolvedTab}">
          ${paneHtml}
        </div>
      </div>
    `;

    this._bindCodexEvents(data, callbacks);

    if (resolvedTab === 'inventory' && this.state.inventorySubTab !== 'bag') {
      this._syncWeaponVoxelPreviewStage();
    } else if (this._weaponPreviewStage) {
      this._weaponPreviewStage.pause();
    }

    if (resolvedTab === 'character') {
      const hero = data.hero || data.heroSheet || data.character || this.state.activeActor || {};
      const eqMainId = data.equipped?.mainHand?.id || hero?._equippedForgedBlueprints?.mainHand?.id || '';
      const eqOffId = String(data.equipped?.offHand?.id || hero?._equippedForgedBlueprints?.offHand?.id || '').replace(/_off$/, '');
      const mainSpec = WEAPON_BLUEPRINTS_BY_ID[eqMainId]?.visualSculptSpec || null;
      const offSpec = WEAPON_BLUEPRINTS_BY_ID[eqOffId]?.visualSculptSpec || null;
      this._syncHeroVoxelPreviewStage({
        raceId: hero.raceId || hero.originId || this.state.creatorForm.originId || 'human',
        subraceId: hero.subraceId || this.state.creatorForm.subraceId || '',
        classId: hero.classId || this.state.creatorForm.classId || 'fighter',
        subclassId: hero.subclassId || this.state.creatorForm.subclassId || '',
        weaponVisualSpec: mainSpec,
        offhandVisualSpec: offSpec
      });
    } else if (this._heroPreviewStage && !(this.state.mode === 'title' && this.state.titleDrawer === 'creator')) {
      this._heroPreviewStage.pause();
    }
  }

  _syncWeaponVoxelPreviewStage() {
    if (!this.state.codexOpen || !this.els.codexModal) return;
    const slotCanvas = this.els.codexModal.querySelector('[data-weapon-voxel-canvas="1"]');
    if (!slotCanvas) return;
    const bp = WEAPON_BLUEPRINTS_BY_ID[this.state.selectedWeaponBlueprintId];
    if (!bp || !bp.visualSculptSpec) return;
    if (!this._weaponPreviewStage) {
      this._weaponPreviewStage = new WeaponVoxelShowcaseStage3D();
    }
    this._weaponPreviewStage.mount(slotCanvas);
    this._weaponPreviewStage.setWeaponSpec(bp.visualSculptSpec);
  }

  /* ---- Tab 1: 三曜推演盘 (Open Hairline Astrolabe Stage) ---- */
  _buildDeductionTabHtml(data) {
    const clues = Array.isArray(data.clues) && data.clues.length > 0
      ? data.clues
      : [
          { id: 'clue_axle', title: '水车轴槽内的逆刻铭文', region: '碎石水车峡谷驿', summary: '青铜轴承内壁刻有审判庭密库编号，并非民用工坊铸造。' },
          { id: 'clue_resin', title: '渗入暗河的水银导流脂', region: '泣血苔原芦苇渡', summary: '河床黑脂实为冷却地下以太法阵的炼金导流介质。' },
          { id: 'clue_crown', title: '冬至夜失踪的荆棘铁冠残片', region: '星陨黑曜石矿坑', summary: '铁王冠本身即是一把压制深渊裂隙的活体封印钥匙。' }
        ];

    const selected = this.state.selectedClueIds.filter((id) => clues.some((c) => c.id === id)).slice(0, 3);
    this.state.selectedClueIds = selected;
    const canSynthesize = selected.length === 3;
    const revelation = cleanText(
      data.revelation ||
        (data.truthUnlocked
          ? '暗线真言：幕后派系借水车导流阵抽空烬冠封印，企图重燃深渊古神裂隙。'
          : '')
    );

    const sockets = [0, 1, 2].map((i) => {
      const cid = selected[i];
      const found = clues.find((c) => c.id === cid);
      return found
        ? `<div class="v13-socket-slot is-filled"><strong>${ROMAN_LEVELS[i]} | ${escapeHtml(found.title)}</strong><span>${escapeHtml(found.region || '已勘验')}</span></div>`
        : `<div class="v13-socket-slot"><strong>星位 ${ROMAN_LEVELS[i]}</strong><span>待置入物证</span></div>`;
    });

    const lineActive = (idx) => (selected[idx] ? '#781f1c' : 'rgba(120,88,44,0.3)');

    return `
      <div class="v13-deduction-open-grid">
        <div class="v13-astrolabe-pane">
          <div class="v13-pane-head-row">
            <h3 class="forge-title">三曜推演星盘</h3>
            <span class="tabular-nums" style="font-size:12.5px;font-weight:800;color:#781f1c;">已嵌 ${selected.length} / 3 曜</span>
          </div>

          <svg class="deduction-svg-canvas" viewBox="0 0 420 210" aria-hidden="true">
            <circle cx="210" cy="108" r="78" fill="none" stroke="rgba(120,88,44,0.34)" stroke-dasharray="4 3" />
            <line x1="90" y1="44" x2="210" y2="108" stroke="${lineActive(0)}" stroke-width="2.2" />
            <line x1="330" y1="44" x2="210" y2="108" stroke="${lineActive(1)}" stroke-width="2.2" />
            <line x1="210" y1="184" x2="210" y2="108" stroke="${lineActive(2)}" stroke-width="2.2" />
            <line x1="90" y1="44" x2="330" y2="44" stroke="rgba(120,88,44,0.22)" stroke-width="1.1" />
            <line x1="90" y1="44" x2="210" y2="184" stroke="rgba(120,88,44,0.22)" stroke-width="1.1" />
            <line x1="330" y1="44" x2="210" y2="184" stroke="rgba(120,88,44,0.22)" stroke-width="1.1" />

            <circle cx="90" cy="44" r="16" fill="${selected[0] ? '#781f1c' : '#cbb68e'}" stroke="#3d2e18" stroke-width="2" />
            <text x="90" y="48" text-anchor="middle" fill="#fff" font-size="12">I</text>

            <circle cx="330" cy="44" r="16" fill="${selected[1] ? '#781f1c' : '#cbb68e'}" stroke="#3d2e18" stroke-width="2" />
            <text x="330" y="48" text-anchor="middle" fill="#fff" font-size="12">II</text>

            <circle cx="210" cy="184" r="16" fill="${selected[2] ? '#781f1c' : '#cbb68e'}" stroke="#3d2e18" stroke-width="2" />
            <text x="210" y="188" text-anchor="middle" fill="#fff" font-size="12">III</text>

            <path d="M210 82L234 108L210 134L186 108Z" fill="${canSynthesize ? '#781f1c' : '#2d2419'}" stroke="#d7b472" stroke-width="2" />
            <text x="210" y="112" text-anchor="middle" fill="#f3d89c" font-size="12">真言</text>
          </svg>

          <div class="v13-socket-hairline-list">${sockets.join('')}</div>

          ${revelation ? `<div class="v13-revelation-banner">${escapeHtml(revelation)}</div>` : ''}

          <div style="display:flex;justify-content:flex-end;gap:10px;">
            <button type="button" class="crpg-brass-btn" data-deduce-cmd="clear">清空星位</button>
            <button type="button" class="crpg-brass-btn btn-crimson" data-deduce-cmd="synthesize" ${canSynthesize ? '' : 'disabled'}>
              ${renderPolychromeUiIcon('icon_deduction', 18)}
              <span>凝结推演 (${selected.length}/3)</span>
            </button>
          </div>
        </div>

        <div class="v13-clue-clean-list">
          <div class="v13-pane-head-row">
            <h3 class="forge-title">现场物证 (${clues.length})</h3>
            <span style="font-size:12px;color:#5b4935;">点击置入星位</span>
          </div>
          ${clues
            .map((c) => {
              const linked = selected.includes(c.id);
              return `
                <button type="button" class="v13-clue-clean-card ${linked ? 'is-linked' : ''}" data-clue-toggle="${escapeHtml(c.id)}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <strong style="display:inline-flex;align-items:center;gap:7px;font-size:14px;color:#1f130a;">
                      ${renderPolychromeUiIcon('icon_deduction', 18)}
                      <span>${escapeHtml(c.title)}</span>
                    </strong>
                    <span style="font-size:12px;font-weight:700;color:#781f1c;white-space:nowrap;">${linked ? '已嵌星位' : escapeHtml(c.region || '待嵌入')}</span>
                  </div>
                  <div class="v13-clue-summary-clamp">${escapeHtml(c.summary || c.desc || '')}</div>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  /* ---- Tab 2: 任务与十派声望 (Open Hairline Editorial Ledger) ---- */
  _buildQuestsTabHtml(data) {
    const allProvidedQuests = Array.isArray(data.quests) ? data.quests : [];

    const mainQuests = Array.isArray(data.mainQuests)
      ? data.mainQuests
      : data.mainQuest
        ? [data.mainQuest]
        : allProvidedQuests.filter((q) => q.category === 'main' || q.isMain);

    const resolvedMain =
      mainQuests.length > 0
        ? mainQuests
        : [
            {
              id: 'q_main_crown',
              title: '鸦栖瀑布的逆铭水车与失落铁冠',
              status: 'active',
              stageBadge: '第 1/3 幕',
              objective: '勘验碎石水车轴槽与暗渠水银残渣，集齐三曜铁证推演弑君夜主使。'
            }
          ];

    const providedChains = Array.isArray(data.questChains)
      ? data.questChains
      : allProvidedQuests.filter(
          (q) =>
            !q.isMain &&
            q.category !== 'main' &&
            (q.category === 'chain' || q.totalStages || q.stages || q.stageBadge || q.currentStage)
        );

    const resolvedChains =
      providedChains.length > 0
        ? providedChains
        : [
            {
              id: 'chain_cold_iron_convoy',
              title: '北峡生冷铁劫案与灰蜡伪印',
              currentStage: 2,
              totalStages: 4,
              status: 'active',
              branchNote: '行商盟暗中协助清查哨卡',
              objective: '前往黑铁吊桥南关核验调令火漆，决定铁证移交归属。'
            },
            {
              id: 'chain_sunken_bell_pilgrims',
              title: '沉钟修道院的失踪守夜人',
              currentStage: 1,
              totalStages: 4,
              status: 'active',
              objective: '深入雾渡泄洪渠，查明朝圣者被押往水银炼金坊的真相。'
            }
          ];

    const providedSideAndBounties = [
      ...(Array.isArray(data.sideQuests) ? data.sideQuests : []),
      ...(Array.isArray(data.bounties) ? data.bounties.map((b) => ({ ...b, isBounty: true })) : []),
      ...allProvidedQuests.filter(
        (q) =>
          !q.isMain &&
          q.category !== 'main' &&
          q.category !== 'chain' &&
          !q.totalStages &&
          !q.stages &&
          !q.stageBadge &&
          !q.currentStage
      )
    ];

    const resolvedSideBounties =
      providedSideAndBounties.length > 0
        ? providedSideAndBounties
        : [
            {
              id: 'side_reed_compass',
              title: '泣血芦苇荡的折剑斥候',
              kindLabel: '支线谜案',
              status: 'active',
              objective: '在下游浅滩寻回灰旗骨雕罗盘，还原斥候遇袭前的路线。'
            },
            {
              id: 'bounty_gorge_matriarch',
              title: '霜松断崖裂岩双足飞龙',
              kindLabel: '赏金 240 金镑',
              isBounty: true,
              status: 'active',
              objective: '讨平盘踞北峡高台的裂岩飞龙，携龙鳞向哨塔或执政厅领赏。'
            }
          ];

    const rawFactions =
      Array.isArray(data.factions) && data.factions.length > 0 ? data.factions : DEFAULT_TEN_FACTIONS;

    const renderQuestItem = (q, defaultBadge = '') => {
      const done = q.status === 'done' || q.status === 'completed' || Boolean(q.completed);
      const stageText =
        q.stageBadge ||
        (q.currentStage && q.totalStages
          ? `第 ${Number(q.currentStage)}/${Number(q.totalStages)} 幕`
          : Array.isArray(q.stages)
            ? `第 ${Math.min(q.stages.length, Number(q.stageIndex ?? 0) + 1)}/${q.stages.length} 幕`
            : defaultBadge);
      const cleanTitle = cleanText(q.title || q.name || '未名委托').replace(/^(?:主线暗涌|多幕长卷|支线谜案|魔物悬赏)[：:]\s*/, '');
      const rewardText = q.reward ? cleanText(typeof q.reward === 'string' ? q.reward : `${q.reward} 金镑`) : '';
      const metaLine = rewardText ? `赏格：${rewardText}` : cleanText(q.branchNote || '');

      return `
        <div class="v13-quest-clean-item ${done ? 'is-done' : ''}">
          <div class="v13-quest-clean-head">
            <span class="v13-quest-clean-title">${escapeHtml(cleanTitle)}</span>
            <span class="v13-quest-clean-badge tabular-nums">${escapeHtml(done ? '已完结' : stageText || '进行中')}</span>
          </div>
          <div class="v13-quest-clean-obj">${escapeHtml(q.objective || q.desc || q.summary || '')}</div>
          ${metaLine ? `<div class="v13-quest-clean-meta">${escapeHtml(metaLine)}</div>` : ''}
        </div>
      `;
    };

    return `
      <div class="v13-quests-open-grid">
        <div class="v13-quests-left-col">
          <div>
            <div class="v13-pane-head-row">
              <h3 class="forge-title">主线卷宗</h3>
            </div>
            ${resolvedMain.map((q) => renderQuestItem(q, q.stageBadge || '主线')).join('')}
          </div>

          <div>
            <div class="v13-pane-head-row">
              <h3 class="forge-title">多幕长卷 (${resolvedChains.length})</h3>
            </div>
            ${resolvedChains.map((q) => renderQuestItem(q, '第 1/3 幕')).join('')}
          </div>

          <div>
            <div class="v13-pane-head-row">
              <h3 class="forge-title">支线与悬赏 (${resolvedSideBounties.length})</h3>
            </div>
            ${resolvedSideBounties
              .map((q) => renderQuestItem(q, q.kindLabel || (q.isBounty ? '悬赏' : '支线')))
              .join('')}
          </div>
        </div>

        <div class="v13-factions-ledger">
          <div class="v13-pane-head-row">
            <h3 class="forge-title">十方势力声望 (${rawFactions.length})</h3>
          </div>
          ${rawFactions
            .map((f) => {
              const val = Number(f.standing ?? f.rep ?? 0);
              const tierLabel = cleanText(f.standingLabel || f.tierLabel || this._getStandingTierLabel(val));
              const pct = Math.max(4, Math.min(100, ((val + 100) / 200) * 100));
              const barTone = val >= 20 ? 'is-ally' : val <= -15 ? 'is-hostile' : 'is-neutral';
              const rawPerks = f.perks || f.unlockedPerks || f.rankRewards || (f.tierPerk ? [f.tierPerk] : []);
              const firstPerkObj = Array.isArray(rawPerks) && rawPerks.length > 0 ? rawPerks[0] : null;
              const firstPerkLabel = firstPerkObj
                ? typeof firstPerkObj === 'string'
                  ? firstPerkObj
                  : firstPerkObj.label || firstPerkObj.name || firstPerkObj.perk || ''
                : '';

              return `
                <div class="v13-faction-hairline-row">
                  <div class="v13-faction-line-top">
                    <span class="v13-faction-title-cell">
                      ${renderPolychromeUiIcon(f.icon || 'icon_shield', 20, { category: 'faction', id: f.id, name: f.name })}
                      <span>${escapeHtml(stripEnglishDup(f.name))}</span>
                    </span>
                    <span class="v13-faction-score-cell ${barTone}">
                      ${escapeHtml(tierLabel)}
                    </span>
                  </div>
                  <div class="v13-faction-bar-and-perk">
                    <div class="v13-faction-slim-track">
                      <div class="v13-faction-slim-fill ${barTone}" style="width:${pct.toFixed(1)}%"></div>
                    </div>
                    <span class="v13-faction-perk-summary">${escapeHtml(firstPerkLabel ? `礼遇：${firstPerkLabel}` : cleanText(f.desc || ''))}</span>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  _getStandingTierLabel(val) {
    if (val >= 70) return '生死盟誓';
    if (val >= 45) return '崇敬盟友';
    if (val >= 20) return '友善互信';
    if (val >= -10) return '中立审视';
    if (val >= -40) return '戒备排斥';
    return '死敌追剿';
  }

  /* ---- Tab 3: 百兵锻造工坊 (Macro 3D Voxel Weapon Stage + shortSummaryZh + coreBadgesZh) ---- */

  _buildWeaponWorkshopPaneHtml(data) {
    const heroRef =
      this.state.activeActor ||
      data.hero ||
      data.heroSheet ||
      data.character || {
        name: this.state.creatorForm?.heroName || '艾尔文',
        level: 3,
        abilities: { STR: 16, DEX: 15, CON: 14, INT: 13, WIS: 12, CHA: 11 }
      };

    if (data.gold === undefined) data.gold = 360;

    const selectedFamId = WEAPON_FAMILIES_12.some((f) => f.id === this.state.selectedWeaponFamilyId)
      ? this.state.selectedWeaponFamilyId
      : WEAPON_FAMILIES_12[0].id;
    this.state.selectedWeaponFamilyId = selectedFamId;

    const activeFamily = WEAPON_FAMILIES_12.find((f) => f.id === selectedFamId) || WEAPON_FAMILIES_12[0];
    const familyBlueprints = this.weaponWorkshop.getBlueprintsByFamily(activeFamily.id);

    const equippedMainId = data.equipped?.mainHand?.id || heroRef?._equippedForgedBlueprints?.mainHand?.id || '';
    const equippedOffId = data.equipped?.offHand?.id || heroRef?._equippedForgedBlueprints?.offHand?.id || '';
    const equippedMainBp = WEAPON_BLUEPRINTS_BY_ID[equippedMainId] || null;
    const equippedOffBp = WEAPON_BLUEPRINTS_BY_ID[String(equippedOffId).replace(/_off$/, '')] || null;

    let activeBp =
      familyBlueprints.find((b) => b.id === this.state.selectedWeaponBlueprintId) ||
      familyBlueprints.find(
        (b) => equippedMainId === b.id || equippedOffId === b.id || equippedOffId === `${b.id}_off`
      ) ||
      familyBlueprints[0];
    if (activeBp) {
      this.state.selectedWeaponBlueprintId = activeBp.id;
    }

    const familyRailHtml = WEAPON_FAMILIES_12.map((fam) => {
      const isSelected = fam.id === activeFamily.id;
      const isEquippedFam =
        equippedMainBp?.familyId === fam.id || equippedOffBp?.familyId === fam.id;
      const oilUrl = BAKED_OIL_SKILL_ICONS[fam.oilIconKey] || BAKED_OIL_SKILL_ICONS.melee_slash;

      return `
        <button
          type="button"
          class="v13-family-pick-btn ${isSelected ? 'is-selected' : ''}"
          data-weapon-family-pick="${escapeHtml(fam.id)}"
        >
          <span class="v13-family-oil-thumb">
            <img src="${oilUrl}" alt="" draggable="false" />
          </span>
          <span class="v13-family-title">${escapeHtml(fam.nameZh)}</span>
          ${isEquippedFam ? '<span class="v13-equipped-dot" title="当前已披挂该系兵刃"></span>' : ''}
        </button>
      `;
    }).join('');

    const archetypeCardsHtml = familyBlueprints
      .map((bp) => {
        const buildArch = WEAPON_BUILD_ARCHETYPES[bp.buildType];
        const profile =
          bp.slot === 'offHand'
            ? computeWeaponCombatProfile(heroRef, equippedMainBp, bp)
            : computeWeaponCombatProfile(heroRef, bp, bp.twoHanded ? null : equippedOffBp);
        const isCurrentlyEquipped =
          equippedMainId === bp.id ||
          equippedOffId === bp.id ||
          equippedOffId === `${bp.id}_off`;
        const isSelected = activeBp && activeBp.id === bp.id;
        const poiseVal = Math.round(bp.basePoiseBreak * bp.poiseBreakMultiplier);
        const dmgDisplay =
          bp.slot === 'offHand'
            ? `AC +${bp.acBonus}`
            : cleanText(String(profile.fullDamageFormula || bp.baseDamageDice).split(' ')[0]);

        return `
          <button
            type="button"
            class="v13-arch-mini-card ${isSelected ? 'is-selected' : ''} ${isCurrentlyEquipped ? 'is-equipped' : ''}"
            data-select-blueprint="${escapeHtml(bp.id)}"
            data-blueprint-card="${escapeHtml(bp.id)}"
            style="--bp-accent:${buildArch.badgeColorHex};"
          >
            <div class="v13-arch-tag-row">
              <span class="v13-arch-badge">${escapeHtml(buildArch.titleZh)}</span>
              ${isCurrentlyEquipped ? '<span class="v13-arch-eq-pill">已披挂</span>' : ''}
            </div>
            <div class="v13-arch-weapon-name">${escapeHtml(bp.nameZh)}</div>
            <div class="v13-arch-bignums tabular-nums">
              <div class="v13-arch-num-cell">
                <small>${bp.slot === 'offHand' ? '护甲加值' : '主手伤害'}</small>
                <strong>${escapeHtml(dmgDisplay)}</strong>
              </div>
              <div class="v13-arch-num-cell is-poise">
                <small>架势削韧</small>
                <strong>${poiseVal}</strong>
              </div>
            </div>
          </button>
        `;
      })
      .join('');

    let pedestalHtml = '';
    if (activeBp) {
      const buildArch = WEAPON_BUILD_ARCHETYPES[activeBp.buildType];
      const activeProfile =
        activeBp.slot === 'offHand'
          ? computeWeaponCombatProfile(heroRef, equippedMainBp, activeBp)
          : computeWeaponCombatProfile(heroRef, activeBp, activeBp.twoHanded ? null : equippedOffBp);
      const quote = this.weaponWorkshop.evaluateForgeQuote(activeBp.id, data);
      const isActiveEquipped =
        equippedMainId === activeBp.id ||
        equippedOffId === activeBp.id ||
        equippedOffId === `${activeBp.id}_off`;
      const activePoise = Math.round(activeBp.basePoiseBreak * activeBp.poiseBreakMultiplier);
      const costTypeLabel = activeBp.weaponArt.costType === 'bonus' ? '附赠动作' : '标准动作';

      const shortHighlight = cleanText(
        activeBp.shortSummaryZh ||
          buildArch?.shortSummaryZh ||
          String(activeBp.structuralDescZh || '').split(/[。；]/)[0]
      );
      const coreBadges = (
        Array.isArray(activeBp.coreBadgesZh) && activeBp.coreBadgesZh.length > 0
          ? activeBp.coreBadgesZh
          : buildArch?.coreBadgesZh || []
      ).slice(0, 3);

      pedestalHtml = `
        <div class="v13-weapon-focus-pedestal" style="--bp-accent:${buildArch.badgeColorHex};">
          <div class="v13-weapon-canvas-box" title="按住鼠标拖拽，360° 微距鉴赏 0.032m 立体微体素刃口与晶槽细节">
            <canvas class="v13-weapon-voxel-canvas" data-weapon-voxel-canvas="1" width="380" height="236"></canvas>
            <span class="v13-weapon-orbit-hint">拖拽 360° 微距鉴赏</span>
          </div>

          <div class="v13-pedestal-info-col">
            <div class="v13-pedestal-head">
              <div>
                <span class="v13-arch-badge">${escapeHtml(buildArch.titleZh)}</span>
                <h3 class="v13-pedestal-title">${escapeHtml(activeBp.nameZh)}</h3>
              </div>
              ${
                this.state.lastForgedBannerText
                  ? `<span style="font-size:12px;font-weight:800;color:#1f5c34;">${escapeHtml(this.state.lastForgedBannerText)}</span>`
                  : ''
              }
            </div>

            ${
              coreBadges.length > 0
                ? `<div class="v13-core-badges-row">${coreBadges
                    .map((tag) => `<span class="v13-core-badge-tag">${escapeHtml(tag)}</span>`)
                    .join('')}</div>`
                : ''
            }

            <p class="v13-short-highlight-line">${escapeHtml(shortHighlight)}</p>

            <div class="v13-open-metrics-strip tabular-nums">
              <div class="v13-open-metric-cell">
                <small>${activeBp.slot === 'offHand' ? '格挡与反击' : `命中 ${escapeHtml(activeProfile.attackRollFormula)}`}</small>
                <strong>${
                  activeBp.slot === 'offHand'
                    ? `AC +${activeBp.acBonus}`
                    : escapeHtml(String(activeProfile.fullDamageFormula || activeBp.baseDamageDice).split(' ')[0])
                }</strong>
              </div>
              <div class="v13-open-metric-cell is-accent">
                <small>架势削韧</small>
                <strong>${activePoise}</strong>
              </div>
              <div class="v13-open-metric-cell">
                <small>有效触及</small>
                <strong>${activeBp.rangeMeters}m</strong>
              </div>
            </div>

            <div class="v13-bp-skill-card">
              <div class="v13-bp-skill-art">
                ${renderBakedAbilitySlotArtHtml(activeBp.weaponArt, 44)}
              </div>
              <div class="v13-bp-skill-info">
                <div class="v13-bp-skill-title">
                  <span>战技《${escapeHtml(activeBp.weaponArt.name)}》</span>
                  <span class="tabular-nums" style="font-size:12px;color:#fde68a;">${escapeHtml(activeBp.weaponArt.damage)} | ${costTypeLabel}</span>
                </div>
                <div class="v13-bp-skill-desc">${escapeHtml(activeBp.weaponArt.description)}</div>
              </div>
            </div>

            <div class="v13-pedestal-cta-bar">
              <div class="v13-bp-mats-needed tabular-nums">
                ${quote.materialBreakdown
                  .map(
                    (m) =>
                      `<span class="v13-bp-mat-req ${m.missing > 0 ? 'is-short' : ''}">${escapeHtml(m.nameZh)} ${m.owned}/${m.required}</span>`
                  )
                  .join('')}
                <span class="v13-bp-mat-req">${quote.totalGoldNeeded} 金镑</span>
              </div>
              <button
                type="button"
                class="crpg-brass-btn btn-crimson v13-forge-action-btn tabular-nums"
                data-forge-equip-weapon="${escapeHtml(activeBp.id)}"
                title="${isActiveEquipped ? '重铸并刷新披挂' : '开炉铸造并装备'}"
                aria-label="${isActiveEquipped ? '重铸并刷新披挂' : '开炉铸造并装备'}"
                ${quote.canForge ? '' : 'disabled'}
              >
                ${renderPolychromeUiIcon('icon_anvil', 17)}
                <span>${isActiveEquipped ? '重铸披挂' : '铸造装备'}</span>
              </button>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="v13-workshop-split">
        <aside class="v13-family-rail" aria-label="12大武器系别列表">
          ${familyRailHtml}
        </aside>

        <section class="v13-blueprints-stage" aria-label="多流派选择与微体素神兵展台">
          <div class="v13-arch-mini-grid" style="--v13-build-cols:${familyBlueprints.length};">
            ${archetypeCardsHtml}
          </div>
          ${pedestalHtml}
        </section>
      </div>
    `;
  }

  _clampInspectorSummary32(rawDesc = '', fallbackZh = '随身行囊常备旅途物资。') {
    const cleaned = cleanText(rawDesc || fallbackZh)
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleaned) return fallbackZh;
    const firstClause = cleaned.split(/[。！？；\n]/)[0].trim() || cleaned;
    const chars = Array.from(firstClause);
    if (chars.length <= 32) return firstClause;
    return chars.slice(0, 31).join('') + '。';
  }

  _buildFocusedBagInspectorCardHtml(selectedEntry, isEquippedEntry = false) {
    if (!selectedEntry) {
      return `
        <aside class="v19-focused-inspector-card" data-hook="bagFocusedInspector">
          <p class="v19-inspector-desc">点选左侧体素格检视物品详情。</p>
        </aside>
      `;
    }
    const rCol = selectedEntry.rarity ? resolveItemRarityColor(selectedEntry) : '#fde6b8';
    const rLbl = cleanText(resolveItemRarityLabelZh(selectedEntry) || '常备');
    const isConsumable =
      selectedEntry.type === 'consumable' ||
      selectedEntry.slot === 'consumable' ||
      /potion|elixir|food|meal|flask|scroll|药|料理|汤|肉|果|饼/.test(
        `${selectedEntry.id || ''} ${selectedEntry.name || ''}`.toLowerCase()
      );
    const catTag = isEquippedEntry
      ? cleanText(selectedEntry._slotLabelZh || '已披挂')
      : isConsumable
        ? '随身消耗'
        : selectedEntry.type === 'armor' || selectedEntry.slot === 'armor'
          ? '护身甲胄'
          : selectedEntry.type === 'shield' || selectedEntry.slot === 'offHand'
            ? '副手防具'
            : '随身兵刃';
    const statRaw = cleanText(
      selectedEntry.stat ||
        selectedEntry.damage ||
        selectedEntry.effectShortZh ||
        (String(selectedEntry.desc || '').match(/(\d+d\d+(?:\+\d+)?\s*[\u4e00-\u9fa5]{0,3}|AC\s*\+?\d+)/i)?.[1] || '')
    );
    const tags = [rLbl, catTag, statRaw].filter(Boolean).slice(0, 3);
    const summary32 = this._clampInspectorSummary32(
      selectedEntry.shortDescZh || selectedEntry.desc || selectedEntry.description || selectedEntry.stat || '',
      isConsumable ? '旅途随时服用以恢复状态。' : '可披挂上阵强化攻防战力。'
    );
    const qty = Math.max(1, Number(selectedEntry.qty ?? selectedEntry.quantity ?? 1));

    return `
      <aside class="v19-focused-inspector-card" data-hook="bagFocusedInspector" data-inspected-id="${escapeHtml(selectedEntry.id || '')}">
        <div class="v19-inspector-head">
          <div class="v19-inspector-icon-pedestal">
            ${renderVoxelIconImgHtml(selectedEntry, 64, 'v19-inspector-voxel-img')}
          </div>
          <div style="min-width:0;flex:1;">
            <h3 class="v19-inspector-title" style="color:${rCol};" data-hook="inspectorTitle">${escapeHtml(selectedEntry.name || '未名物资')}</h3>
            <div style="font-size:12px;color:#cbb592;margin-top:3px;" class="tabular-nums">持有数量 x${qty}</div>
          </div>
        </div>

        <div class="v19-inspector-tags" data-hook="inspectorTags">
          ${tags.map((tg) => `<span class="v19-inspector-tag">${escapeHtml(tg)}</span>`).join('')}
        </div>

        <p class="v19-inspector-desc" data-hook="inspectorDesc">${escapeHtml(summary32)}</p>

        <div class="v19-inspector-actions">
          <span style="font-size:11.5px;color:#b89f78;">铸造与交易需前往实体铁砧或商铺</span>
          ${
            isEquippedEntry
              ? '<span class="v19-inspector-tag" style="color:#a7f3d0;border-color:rgba(110,231,183,0.5);">当前已披挂</span>'
              : `<button
                  type="button"
                  class="crpg-brass-btn btn-crimson"
                  data-bag-act="${isConsumable ? 'use' : 'equip'}"
                  data-item-id="${escapeHtml(selectedEntry.id)}"
                >
                  <span>${isConsumable ? '使用' : '披挂'}</span>
                </button>`
          }
        </div>
      </aside>
    `;
  }

  _buildInventorySmithyTabHtml(data) {
    if (data.gold === undefined) data.gold = 360;
    const gold = Number(data.gold ?? 360);
    const equipped = data.equipped || {
      mainHand: { id: 'eq_main_longsword', name: '黑铁制式长剑 +1', stat: '1d8+4 挥砍', type: 'weapon', desc: '均衡可靠的边疆制式单手长剑。' },
      offHand: { id: 'eq_off_roundshield', name: '鸦纹橡木圆盾', stat: 'AC +2', type: 'shield', desc: '橡木包铁圆盾，稳固格挡箭矢。' },
      armor: { id: 'eq_armor_leather', name: '边疆镶钉皮甲', stat: 'AC 14', type: 'armor', desc: '轻便柔韧的巡林镶钉熟皮甲。' },
      relic: { id: 'eq_relic_prism', name: '微光星界棱镜', stat: '奥术 +1', type: 'relic', desc: '折射以太微光的古星界遗物。' }
    };

    const items = Array.isArray(data.items) && data.items.length > 0
      ? data.items
      : [
          { id: 'itm_potion_heal', name: '猩红治疗药剂', type: 'consumable', stat: '恢复 2d4+2', desc: '立即恢复 2d4+2 点生命值。', qty: 3 },
          { id: 'itm_greatsword', name: '矮人精钢斩剑', type: 'weapon', stat: '2d6 挥砍', desc: '沉重凌厉的矮人双手精钢斩剑。', qty: 1 },
          { id: 'itm_longbow', name: '白蜡木复合长弓', type: 'weapon', stat: '1d8 穿刺', desc: '射程十八米的白蜡木反曲长弓。', qty: 1 }
        ];

    const slotDefs = [
      { key: 'mainHand', label: '主手' },
      { key: 'offHand', label: '副手' },
      { key: 'armor', label: '甲胄' },
      { key: 'relic', label: '遗物' }
    ];

    const allowPhysicalAnvil = Boolean(
      this.state.atPhysicalSmithyAnvil ||
        this.state.activeContextualPlace?.placeCategory === 'smithy' ||
        data.atPhysicalSmithy
    );
    const activeSubTab =
      this.state.inventorySubTab === 'workshop' && allowPhysicalAnvil
        ? 'workshop'
        : this.state.inventorySubTab === 'wardrobe'
          ? 'wardrobe'
          : 'bag';

    const lookupEntries = new Map();
    slotDefs.forEach((sd) => {
      const eq = equipped[sd.key] || { id: `eq_${sd.key}`, name: '未装备', stat: '空槽', desc: '尚未在此槽位披挂装备。' };
      const key = `equip:${sd.key}`;
      lookupEntries.set(key, { item: { ...eq, _slotLabelZh: `${sd.label}披挂` }, isEquipped: true });
    });
    items.forEach((it, idx) => {
      const id = String(it.id || `bag_${idx}`);
      lookupEntries.set(id, { item: { ...it, id }, isEquipped: false });
    });
    this._lastBagLookupEntries = lookupEntries;

    let selectedKey = this.state.selectedInventoryItemId;
    if (!selectedKey || !lookupEntries.has(selectedKey)) {
      selectedKey = items[0] ? String(items[0].id || 'bag_0') : 'equip:mainHand';
      this.state.selectedInventoryItemId = selectedKey;
    }
    const focusedRecord = lookupEntries.get(selectedKey) || { item: items[0], isEquipped: false };

    const equipVoxelRowHtml = slotDefs
      .map((sd) => {
        const eq = equipped[sd.key] || { id: `eq_${sd.key}`, name: '未装备' };
        const key = `equip:${sd.key}`;
        const isSel = selectedKey === key;
        return `
          <button
            type="button"
            class="v19-equip-voxel-cell ${isSel ? 'is-selected' : ''}"
            data-bag-inspect-key="${escapeHtml(key)}"
            data-equip-hover-slot="${sd.key}"
            aria-label="${escapeHtml(sd.label)}：${escapeHtml(eq.name || '未装备')}"
          >
            <span class="v19-equip-slot-tag">${escapeHtml(sd.label)}</span>
            ${renderVoxelIconImgHtml(eq, 48, 'v19-equip-slot-voxel-img')}
          </button>
        `;
      })
      .join('');

    const totalGridCells = Math.max(15, Math.ceil(items.length / 5) * 5);
    const bagGridCellsHtml = Array.from({ length: totalGridCells }, (_, idx) => {
      const it = items[idx];
      if (!it) {
        return '<div class="v19-voxel-bag-cell is-empty-cell" aria-hidden="true"></div>';
      }
      const itemId = String(it.id || `bag_${idx}`);
      const qty = Math.max(1, Number(it.qty ?? it.quantity ?? 1));
      const isSel = selectedKey === itemId;
      const rCol = it.rarity ? resolveItemRarityColor(it) : '';
      return `
        <button
          type="button"
          class="v19-voxel-bag-cell ${isSel ? 'is-selected' : ''}"
          data-bag-inspect-key="${escapeHtml(itemId)}"
          data-bag-slot-id="${escapeHtml(itemId)}"
          style="${rCol ? `border-color:${rCol};` : ''}"
          aria-label="${escapeHtml(it.name)} x${qty}"
        >
          ${renderVoxelIconImgHtml(it, 48, 'v19-bag-slot-voxel-img')}
          <span class="v19-slot-qty tabular-nums">x${qty}</span>
        </button>
      `;
    }).join('');

    const workshopPaneHtml = allowPhysicalAnvil ? this._buildWeaponWorkshopPaneHtml(data) : '';

    return `
      <div class="v13-inv-subtabs-bar">
        <div class="v13-inv-subtabs-group" role="tablist" aria-label="随身行囊栏">
          <button
            type="button"
            class="v13-inv-subtab-btn ${activeSubTab === 'bag' ? 'is-active' : ''}"
            data-inventory-subtab="bag"
            aria-label="随身行囊"
          >
            ${renderVoxelIconImgHtml('hud_backpack_knapsack', 18)}
            <span>行囊 (${items.length})</span>
          </button>
          <button
            type="button"
            class="v13-inv-subtab-btn ${activeSubTab === 'wardrobe' ? 'is-active' : ''}"
            data-inventory-subtab="wardrobe"
          >
            ${renderVoxelIconImgHtml('arm_archmage_robe', 18)}
            <span>锦衣</span>
          </button>
          ${
            allowPhysicalAnvil
              ? `<button
                  type="button"
                  class="v13-inv-subtab-btn ${activeSubTab === 'workshop' ? 'is-active' : ''}"
                  data-inventory-subtab="workshop"
                  aria-label="实体铁砧锻造"
                >
                  ${renderVoxelIconImgHtml('furn_blacksmith_iron_anvil', 18)}
                  <span>铁砧锻造</span>
                </button>`
              : ''
          }
        </div>

        <div class="v13-toolbar-economy-cluster">
          <span class="v13-gold-pill tabular-nums">${renderVoxelIconImgHtml('item_gold_coin_pouch', 16)} 金镑 ${gold}</span>
        </div>
      </div>

      ${
        allowPhysicalAnvil
          ? `<div class="v13-inv-subpane ${activeSubTab === 'workshop' ? '' : 'is-hidden-pane'}" data-inv-subpane="workshop">${workshopPaneHtml}</div>`
          : ''
      }

      <div class="v13-inv-subpane ${activeSubTab === 'bag' ? '' : 'is-hidden-pane'}" data-inv-subpane="bag">
        <div class="v19-bag-inspector-layout">
          <div class="v19-bag-left-grid-col">
            <div class="v19-equip-voxel-bar" aria-label="当前披挂四槽">
              ${equipVoxelRowHtml}
            </div>
            <div class="v19-voxel-bag-grid" data-hook="voxelBagGrid" aria-label="随身行囊体素格子">
              ${bagGridCellsHtml}
            </div>
          </div>

          <div class="v19-bag-right-inspector-col" data-hook="bagInspectorHost">
            ${this._buildFocusedBagInspectorCardHtml(focusedRecord.item, focusedRecord.isEquipped)}
          </div>
        </div>
      </div>

      <div class="v13-inv-subpane ${activeSubTab === 'wardrobe' ? '' : 'is-hidden-pane'}" data-inv-subpane="wardrobe">
        ${this.renderWardrobeAndDyeingPanel({ mode: 'portable_wardrobe', data })}
      </div>
    `;
  }

  /* ---- Tab 4: 十八聚落势力舆图 (18-Settlement Faction Territory & Caravan Atlas) ---- */
  _projectMapCoords(item) {
    if (typeof item.svgX === 'number' && typeof item.svgY === 'number') {
      return { x: item.svgX, y: item.svgY };
    }
    const hasExplicitWorld =
      item.worldX !== undefined ||
      item.worldZ !== undefined ||
      item.centerX !== undefined ||
      item.centerZ !== undefined ||
      item.z !== undefined;

    if (!hasExplicitWorld && typeof item.x === 'number' && typeof item.y === 'number') {
      return {
        x: Math.max(24, Math.min(756, item.x)),
        y: Math.max(20, Math.min(320, item.y))
      };
    }

    const wx = Number(item.worldX ?? item.centerX ?? item.x ?? 0);
    const wz = Number(item.worldZ ?? item.centerZ ?? item.z ?? 0);
    const normX = (wx + 350) / 700;
    const normZ = (wz + 350) / 700;
    const sx = Math.max(28, Math.min(752, 54 + normX * 672));
    const sy = Math.max(24, Math.min(314, 34 + normZ * 272));
    return { x: Number(sx.toFixed(1)), y: Number(sy.toFixed(1)) };
  }

  _buildWorldMapTabHtml(data) {
    const activeLayer = this.state.atlasLayerFilter || data?.activeAtlasLayer || 'all';
    const mw = data?.macroWorld || data?.macroGraph || this.macroWorld || null;
    const mapData =
      data && typeof data === 'object'
        ? { ...data, activeAtlasLayer: activeLayer }
        : { activeAtlasLayer: activeLayer };
    if (mw && !mapData.macroWorld) {
      mapData.macroWorld = mw;
    }
    if (mw && !Array.isArray(mapData.proceduralSettlements) && typeof mw.getMacroSettlementPlacements === 'function') {
      mapData.proceduralSettlements = mw.getMacroSettlementPlacements().map((s) => ({
        ...s,
        worldX: Number(s.x ?? s.worldX ?? 0),
        worldY: Number(s.y ?? s.worldY ?? 6.0),
        worldZ: Number(s.z ?? s.worldZ ?? 0)
      }));
    }
    if (mw && !Array.isArray(mapData.hostileDomains) && typeof mw.getHostileFactionDomains === 'function') {
      mapData.hostileDomains = mw.getHostileFactionDomains();
    }
    const atlas = buildGrandCartographicAtlasTabHtml(
      mapData,
      this.state.selectedMapRegionId,
      DEFAULT_EIGHTEEN_SETTLEMENTS,
      DEFAULT_TEN_FACTIONS
    );
    this._lastAtlasContext = atlas;
    if (!this.state.selectedMapRegionId && atlas.inspectedNode) {
      this.state.selectedMapRegionId = atlas.inspectedNode._id;
    }
    return atlas.html;
  }

  /* ---- Tab 5: 角色与成就 (3D Hero Voxel Turntable + Open Big-Number Stats + Feats + Lore + Medals) ---- */
  _buildCharacterTabHtml(data) {
    const hero = data.hero || data.heroSheet || data.character || this.state.activeActor || {};
    const heroName = cleanText(hero.name || this.state.creatorForm.heroName || '艾尔文·星烬');
    const rawOriginLabel =
      DEFAULT_ORIGINS.find((o) => o.id === (hero.raceId || hero.originId || this.state.creatorForm.originId))?.name ||
      hero.raceName ||
      '边疆旅人';
    const rawClassLabel =
      stripEnglishDup(
        DEFAULT_CLASSES.find((c) => c.id === (hero.classId || this.state.creatorForm.classId))?.name ||
          hero.className ||
          hero.subtitle ||
          '冒险者'
      );
    const heroTitle = `${stripEnglishDup(rawOriginLabel)} | ${rawClassLabel}`;

    const level = Math.max(1, Number(hero.level ?? data.level ?? 2));
    const xp = Math.max(0, Number(hero.xp ?? data.xp ?? 420));
    const nextXp = Math.max(xp || 100, Number(hero.nextLevelXp ?? hero.nextXp ?? data.nextLevelXp ?? 900));
    const xpPct = Math.max(0, Math.min(100, (xp / nextXp) * 100));
    const featPoints = Number(data.featPoints ?? hero.featPoints ?? 1);

    const rawStats =
      (hero.abilityScores && typeof hero.abilityScores === 'object' ? hero.abilityScores : null) ||
      (hero.abilities && !Array.isArray(hero.abilities) && typeof hero.abilities === 'object' ? hero.abilities : null) ||
      data.abilityScores || { STR: 16, DEX: 14, CON: 15, INT: 12, WIS: 13, CHA: 10 };

    const pickedFeats = new Set(
      Array.isArray(data.selectedFeats || hero.feats) ? data.selectedFeats || hero.feats : []
    );
    const feats = Array.isArray(data.feats) && data.feats.length > 0 ? data.feats : DEFAULT_FEATS;

    const books =
      Array.isArray(data.loreBooks) && data.loreBooks.length > 0
        ? data.loreBooks
        : Array.isArray(data.books) && data.books.length > 0
          ? data.books
          : DEFAULT_LORE_BOOKS;

    if (!this.state.activeLoreBookId || !books.some((b) => b.id === this.state.activeLoreBookId)) {
      this.state.activeLoreBookId = books[0]?.id || null;
      this.state.activeLoreBookSpread = 0;
    }
    const activeBook = books.find((b) => b.id === this.state.activeLoreBookId) || books[0];
    const bookPages = Array.isArray(activeBook?.pages)
      ? activeBook.pages
      : [activeBook?.page1 || activeBook?.content || '古卷字迹漫漶，唯余火漆残印。', activeBook?.page2 || '待于旅途中搜集后续残页。'];
    const leftIdx = Math.min(bookPages.length - 1, Math.max(0, this.state.activeLoreBookSpread * 2));
    const leftPageText = cleanText(bookPages[leftIdx] || '');
    const rightPageText = cleanText(bookPages[leftIdx + 1] || '（此页留白，卷末钤有朱砂印记）');

    const achievements =
      Array.isArray(data.achievements) && data.achievements.length > 0
        ? data.achievements
        : DEFAULT_STEAM_ACHIEVEMENTS;
    const unlockedCount = achievements.filter((a) => a.unlocked).length;

    const portraitBadgeHtml = renderOilPortraitImgHtml(
      { ...(this.state.activeActor || {}), ...hero, name: heroName },
      'codex-hero-bust',
      heroName
    );

    return `
      <div class="character-codex-stack">
        <div class="v13-char-top-grid">
          <div>
            <div class="v13-char-hero-row">
              <div class="v13-hero-turntable-box" title="按住拖拽 360° 旋转检视英雄与已装备兵甲外观">
                <canvas class="v13-hero-voxel-canvas" data-hero-voxel-canvas="1" width="204" height="222"></canvas>
                <span class="v13-hero-oil-pin">${portraitBadgeHtml}</span>
                <span class="v13-hero-orbit-tag">拖拽 360°</span>
              </div>

              <div class="v13-hero-open-dossier">
                <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;">
                  <h3 class="forge-title" style="font-size:20px;">${escapeHtml(heroName)} <span class="tabular-nums" style="font-size:14px;">Lv.${level}</span></h3>
                  <span class="tabular-nums" style="font-size:12.5px;font-weight:800;color:#781f1c;">专长点 ${featPoints}</span>
                </div>
                <div style="font-size:13px;font-weight:700;color:#5b4630;">${escapeHtml(heroTitle)}</div>

                <div class="hero-xp-track" title="角色晋升历练经验">
                  <div class="hero-xp-fill" style="width:${xpPct.toFixed(1)}%"></div>
                  <span class="hero-xp-label tabular-nums" style="font-size:12px;">历练 ${xp} / ${nextXp} XP</span>
                </div>

                <div class="v13-open-six-stats">
                  ${ABILITY_ORDER.map((ab) => {
                    const score = Number(rawStats[ab.key] ?? 10);
                    const mod = Math.floor((score - 10) / 2);
                    const modStr = mod >= 0 ? `+${mod}` : `${mod}`;
                    return `
                      <div class="v13-open-stat-col tabular-nums">
                        <span class="v13-open-stat-label">${escapeHtml(stripEnglishDup(ab.label))}</span>
                        <strong class="v13-open-stat-num">${score}</strong>
                        <span class="v13-open-stat-mod">${modStr}</span>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>

            <div class="v13-pane-head-row" style="margin-bottom:4px;">
              <h3 class="forge-title" style="font-size:15px;">道途晋升专长</h3>
            </div>
            <div class="v13-feat-clean-list">
              ${feats
                .map((ft) => {
                  const acquired = Boolean(ft.unlocked || ft.picked || pickedFeats.has(ft.id));
                  return `
                    <div class="v13-feat-hairline-row">
                      <div class="v13-feat-main">
                        ${renderPolychromeUiIcon(ft.icon || 'icon_medal', 22, { category: 'feat', id: ft.id, name: ft.name })}
                        <div style="min-width:0;">
                          <div class="v13-feat-title">${escapeHtml(stripEnglishDup(ft.name))}</div>
                          <div class="v13-feat-desc">${escapeHtml(ft.shortEffect || ft.desc || ft.description || '')}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        class="crpg-brass-btn ${acquired ? '' : 'btn-crimson'}"
                        data-pick-feat="${escapeHtml(ft.id)}"
                        ${acquired ? 'disabled' : ''}
                      >
                        ${acquired ? '已铭刻' : '研习'}
                      </button>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>

          <div>
            <div class="v13-pane-head-row" style="margin-bottom:10px;">
              <h3 class="forge-title">${renderPolychromeUiIcon('icon_book', 20)} <span>边疆古籍原典 (${books.length})</span></h3>
            </div>

            <div class="bookshelf-strip" style="margin-bottom:10px;">
              ${books
                .map(
                  (bk) => `
                <button
                  type="button"
                  class="bookshelf-spine-btn ${activeBook && bk.id === activeBook.id ? 'is-open' : ''}"
                  data-read-book="${escapeHtml(bk.id)}"
                  style="font-size:12.5px;"
                >
                  ${renderPolychromeUiIcon('icon_book', 16)}
                  <span>${escapeHtml(bk.title)}</span>
                </button>`
                )
                .join('')}
            </div>

            ${
              activeBook
                ? `
              <article class="lore-book-spread" data-hook="loreBookSpread">
                <div class="lore-spread-page page-left">
                  <div class="lore-page-header" style="font-size:12px;">
                    <strong>${escapeHtml(activeBook.title)}</strong>
                    <span>${escapeHtml(activeBook.author || activeBook.location || '古卷')}</span>
                  </div>
                  <p class="lore-page-body" style="font-size:13px;line-height:1.7;">${escapeHtml(leftPageText)}</p>
                  <div class="lore-page-num tabular-nums" style="font-size:12px;">第 ${leftIdx + 1} 页</div>
                </div>
                <div class="lore-spread-page page-right">
                  <div class="lore-page-header" style="font-size:12px;">
                    <span>${escapeHtml(resolveTerm(activeBook.location || '四国编年'))}</span>
                    <span class="tabular-nums">共 ${Math.max(2, bookPages.length)} 页</span>
                  </div>
                  <p class="lore-page-body" style="font-size:13px;line-height:1.7;">${escapeHtml(rightPageText)}</p>
                  <div class="lore-page-num tabular-nums" style="font-size:12px;">第 ${leftIdx + 2} 页</div>
                </div>
              </article>`
                : ''
            }
          </div>
        </div>

        <div>
          <div class="v13-pane-head-row" style="margin-bottom:10px;">
            <h3 class="forge-title">${renderPolychromeUiIcon('icon_medal', 20)} <span>战役荣光勋章</span></h3>
            <span class="tabular-nums" style="font-size:12.5px;font-weight:800;color:#781f1c;">
              已解锁 ${unlockedCount} / ${achievements.length}
            </span>
          </div>
          <div class="v13-ach-clean-grid">
            ${achievements
              .map((ach) => {
                const unlocked = Boolean(ach.unlocked);
                return `
                  <div class="v13-ach-clean-item ${unlocked ? 'is-unlocked' : 'is-locked'}">
                    ${renderPolychromeUiIcon(ach.iconKey || ach.icon || 'icon_medal', 22, { category: 'achievement', id: ach.id, name: ach.title || ach.name })}
                    <div style="flex:1;min-width:0;">
                      <div class="v13-ach-head">
                        <strong>${escapeHtml(stripEnglishDup(ach.title || ach.name))}</strong>
                        <span class="v13-ach-status">${unlocked ? '已达成' : '未解锁'}</span>
                      </div>
                      <div class="v13-ach-one-line">${escapeHtml(ach.description || ach.desc || '')}</div>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  /* ---- Tab 6: 五槽卷宗存档 (Open Chronicle Ledger) ---- */
  _buildSavesTabHtml(data) {
    const rawSlots = data.saveSlots;
    const slotMap = new Map();
    if (Array.isArray(rawSlots)) {
      rawSlots.forEach((s) => {
        const id = s.slotId || s.id || s.slotName;
        if (id) slotMap.set(id, s);
      });
    } else if (rawSlots && typeof rawSlots === 'object') {
      Object.entries(rawSlots).forEach(([k, v]) => {
        if (v && typeof v === 'object') slotMap.set(v.slotId || k, v);
      });
    }

    const normalizedSlots = CANONICAL_SAVE_SLOT_DEFS.map((def) => {
      const found = slotMap.get(def.slotId) || {};
      const exists =
        found.exists !== undefined
          ? Boolean(found.exists)
          : Boolean(found.savedAt || found.timestamp || found.heroName);
      return {
        slotId: def.slotId,
        slotLabel: cleanText(found.slotLabel || found.label || def.slotLabel),
        writable: found.writable !== undefined ? Boolean(found.writable) : def.writable,
        exists,
        heroName: cleanText(found.heroName || '艾尔文·星烬'),
        heroClass: stripEnglishDup(found.heroClass || '冒险者'),
        level: Number(found.level || 1),
        regionName: cleanText(found.regionName || '碎石水车峡谷驿'),
        dayCount: Number(found.dayCount || 1),
        gold: Number(found.gold || 0),
        savedAtText: this._formatSaveTimestamp(found.savedAt || found.savedAtIso || found.timestamp)
      };
    });

    return `
      <div class="saves-codex-stage">
        <div class="v13-pane-head-row" style="margin-bottom:8px;">
          <h3 class="forge-title">卷宗存档</h3>
          <span style="font-size:12.5px;color:#5b4935;">支持本地铭刻与密卷备份导出</span>
        </div>

        <div class="v13-saves-clean-list">
          ${normalizedSlots
            .map(
              (sl) => `
            <div class="v13-save-hairline-row ${sl.exists ? 'is-populated' : 'is-empty'}">
              <div class="v13-save-left">
                ${renderPolychromeUiIcon(sl.slotId === 'autosave' ? 'icon_hourglass' : 'icon_save', 24)}
                <div>
                  <div class="v13-save-slot-name">${escapeHtml(sl.slotLabel)}</div>
                  ${
                    sl.exists
                      ? `
                    <div class="v13-save-metrics-row tabular-nums">
                      <span><strong>${escapeHtml(sl.heroName)}</strong>（${escapeHtml(sl.heroClass)} Lv.${sl.level}）</span>
                      <span>${escapeHtml(sl.regionName)}</span>
                      <span>第 ${sl.dayCount} 日 | 金镑 ${sl.gold}</span>
                      ${sl.savedAtText ? `<span style="color:#6b563d;">${escapeHtml(sl.savedAtText)}</span>` : ''}
                    </div>`
                      : `<div class="v13-save-empty-text">空置卷宗，尚未铭刻纪事</div>`
                  }
                </div>
              </div>

              <div class="save-slot-actions">
                <button
                  type="button"
                  class="crpg-brass-btn btn-crimson"
                  data-save-slot="${escapeHtml(sl.slotId)}"
                >
                  ${renderPolychromeUiIcon('icon_save', 16)}
                  <span>${sl.exists ? '覆写铭刻' : '铭刻存档'}</span>
                </button>
                <button
                  type="button"
                  class="crpg-brass-btn"
                  data-load-slot="${escapeHtml(sl.slotId)}"
                  ${sl.exists ? '' : 'disabled'}
                >
                  ${renderPolychromeUiIcon('icon_scroll', 16)}
                  <span>读取此卷</span>
                </button>
                <button
                  type="button"
                  class="crpg-brass-btn"
                  data-export-save="${escapeHtml(sl.slotId)}"
                  ${sl.exists ? '' : 'disabled'}
                >
                  ${renderPolychromeUiIcon('icon_link', 16)}
                  <span>导出密卷</span>
                </button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  _formatSaveTimestamp(ts) {
    if (!ts) return '';
    if (typeof ts === 'string' && !/^\d+$/.test(ts)) {
      return cleanText(ts.replace('T', ' ').slice(0, 19));
    }
    const num = Number(ts);
    if (!Number.isFinite(num) || num <= 0) return '';
    try {
      return new Date(num).toISOString().replace('T', ' ').slice(0, 19);
    } catch (_) {
      return '';
    }
  }

  _bindCodexEvents(data, callbacks = {}) {
    const modal = this.els.codexModal;

    modal.querySelectorAll('[data-codex-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.renderCodex(btn.getAttribute('data-codex-tab'), data, callbacks);
      });
    });

    const closeBtn = modal.querySelector('[data-codex-close]');
    if (closeBtn) closeBtn.addEventListener('click', () => this.closeCodex());

    const wave8JumpBtn = modal.querySelector('[data-open-wave8-modal]');
    if (wave8JumpBtn) {
      wave8JumpBtn.addEventListener('click', () => {
        const targetTab = wave8JumpBtn.getAttribute('data-open-wave8-modal') || 'codex';
        this.closeCodex();
        this.openWave8RosterAndCodexModal(targetTab);
      });
    }

    // Tab 1: Deduction
    modal.querySelectorAll('[data-clue-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-clue-toggle');
        const idx = this.state.selectedClueIds.indexOf(cid);
        if (idx >= 0) {
          this.state.selectedClueIds.splice(idx, 1);
        } else if (this.state.selectedClueIds.length < 3) {
          this.state.selectedClueIds.push(cid);
        }
        this.renderCodex('deduction', data, callbacks);
      });
    });

    modal.querySelectorAll('[data-deduce-cmd]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cmd = btn.getAttribute('data-deduce-cmd');
        if (cmd === 'clear') {
          this.state.selectedClueIds = [];
          this.renderCodex('deduction', data, callbacks);
        } else if (cmd === 'synthesize') {
          const fn = callbacks.onSynthesizeClues || this.callbacks.onSynthesizeClues;
          if (fn) {
            const res = fn([...this.state.selectedClueIds]);
            if (typeof res === 'string') data.revelation = res;
          } else {
            data.truthUnlocked = true;
          }
          this.renderCodex('deduction', data, callbacks);
        }
      });
    });

    // Tab 3: Voxel Inventory Grid & Focused Inspector Card
    const bindInspectorActButtons = (scopeEl) => {
      scopeEl.querySelectorAll('[data-bag-act]').forEach((btn) => {
        if (btn.dataset.boundAct === '1') return;
        btn.dataset.boundAct = '1';
        btn.addEventListener('click', () => {
          const act = btn.getAttribute('data-bag-act');
          const itemId = btn.getAttribute('data-item-id');
          if (act === 'use') {
            const fn = callbacks.onUseItem || this.callbacks.onUseItem;
            if (fn) fn(itemId);
          } else {
            const fn = callbacks.onEquipItem || this.callbacks.onEquipItem;
            if (fn) fn(itemId);
          }
          this.renderCodex('inventory', data, callbacks);
        });
      });
    };

    const refreshBagInspectorKey = (inspectKey) => {
      if (!inspectKey || !this._lastBagLookupEntries?.has(inspectKey)) return;
      this.state.selectedInventoryItemId = inspectKey;
      modal.querySelectorAll('[data-bag-inspect-key]').forEach((cell) => {
        cell.classList.toggle('is-selected', cell.getAttribute('data-bag-inspect-key') === inspectKey);
      });
      const host = modal.querySelector('[data-hook="bagInspectorHost"]');
      const rec = this._lastBagLookupEntries.get(inspectKey);
      if (host && rec) {
        host.innerHTML = this._buildFocusedBagInspectorCardHtml(rec.item, rec.isEquipped);
        bindInspectorActButtons(host);
      }
    };

    modal.querySelectorAll('[data-bag-inspect-key]').forEach((cell) => {
      cell.addEventListener('click', () => {
        refreshBagInspectorKey(cell.getAttribute('data-bag-inspect-key'));
      });
      cell.addEventListener('pointerenter', () => {
        refreshBagInspectorKey(cell.getAttribute('data-bag-inspect-key'));
      });
    });

    modal.querySelectorAll('[data-bag-act]').forEach((btn) => {
      btn.dataset.boundAct = '1';
      btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-bag-act');
        const itemId = btn.getAttribute('data-item-id');
        if (act === 'use') {
          const fn = callbacks.onUseItem || this.callbacks.onUseItem;
          if (fn) fn(itemId);
        } else {
          const fn = callbacks.onEquipItem || this.callbacks.onEquipItem;
          if (fn) fn(itemId);
        }
        this.renderCodex('inventory', data, callbacks);
      });
    });

    modal.querySelectorAll('[data-reforge-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const itemId = btn.getAttribute('data-reforge-id');
        const fn = callbacks.onReforgeItem || this.callbacks.onReforgeItem;
        if (fn) fn(itemId);
        this.renderCodex('inventory', data, callbacks);
      });
    });

    modal.querySelectorAll('[data-merchant-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const merchantId = btn.getAttribute('data-merchant-pick');
        this.state.selectedMerchantId = merchantId;
        const fn = callbacks.onSelectMerchant || this.callbacks.onSelectMerchant;
        if (fn) fn(merchantId);
        this.renderCodex('inventory', data, callbacks);
      });
    });

    modal.querySelectorAll('[data-merchant-buy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const itemId = btn.getAttribute('data-merchant-buy');
        const fn = callbacks.onBuyMerchantItem || this.callbacks.onBuyMerchantItem;
        if (fn) fn(itemId, this.state.selectedMerchantId);
        this.renderCodex('inventory', data, callbacks);
      });
    });

    modal.querySelectorAll('[data-inventory-subtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextSub = btn.getAttribute('data-inventory-subtab') || 'bag';
        this.state.inventorySubTab = nextSub;
        this.renderCodex('inventory', data, callbacks);
      });
    });

    this._bindPortableWardrobeEventsInScope(modal, () => {
      this.renderCodex('inventory', data, callbacks);
    });

    modal.querySelectorAll('[data-weapon-family-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const famId = btn.getAttribute('data-weapon-family-pick');
        if (famId) {
          this.state.selectedWeaponFamilyId = famId;
          this.state.selectedWeaponBlueprintId = null;
          this.state.inventorySubTab = 'workshop';
          this.renderCodex('inventory', data, callbacks);
        }
      });
    });

    modal.querySelectorAll('[data-select-blueprint]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bpId = btn.getAttribute('data-select-blueprint');
        if (bpId && bpId !== this.state.selectedWeaponBlueprintId) {
          this.state.selectedWeaponBlueprintId = bpId;
          this.renderCodex('inventory', data, callbacks);
        }
      });
    });

    modal.querySelectorAll('[data-smithy-restock]').forEach((btn) => {
      btn.addEventListener('click', () => {
        for (const k of Object.keys(SMITHING_MATERIALS_CATALOG)) {
          this.weaponWorkshop.materials[k] = (this.weaponWorkshop.materials[k] || 0) + 4;
        }
        data.gold = Number(data.gold ?? 260) + 200;
        this.state.lastForgedBannerText = '矮人炉火矿车已送达补给矿锭与 200 金镑试铸军饷';
        this.renderCodex('inventory', data, callbacks);
      });
    });

    modal.querySelectorAll('[data-forge-equip-weapon]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const weaponId = btn.getAttribute('data-forge-equip-weapon');
        if (!weaponId) return;
        const targetActor =
          this.state.activeActor ||
          data.hero ||
          data.character || {
            id: 'pc_hero',
            name: data.heroSheet?.name || this.state.creatorForm?.heroName || '旅人',
            level: data.heroSheet?.level || 3,
            abilities: data.heroSheet?.abilities || { STR: 16, DEX: 15, CON: 14, INT: 13, WIS: 12, CHA: 11 },
            abilitiesList: []
          };

        const res = this.weaponWorkshop.forgeAndEquip(weaponId, targetActor, data, {
          allowGoldBuyout: true
        });
        if (!res.ok) {
          this.state.lastForgedBannerText = res.errorZh || '铸造未能完成';
          this.renderCodex('inventory', data, callbacks);
          return;
        }

        const artName = res.blueprint?.weaponArt?.name || '专属战技';
        this.state.lastForgedBannerText = `已铸造披挂「${res.blueprint.nameZh}」，解锁战技《${artName}》`;

        // 1. Live refresh bottom BG3 tactical hotbar with newly injected weapon art oil icon
        if (this.state.activeActor) {
          this.renderActionDeck(this.state.activeActor, this.state.combatState);
        }

        // 2. Live 3D zero-clipping weapon hot-swap on hero miniature (synchronous userData hook + async sculptor registry fallback)
        const directMesh = data.heroMesh || targetActor?.mesh || targetActor?.actorGroup || null;
        if (directMesh?.userData?.applyEquippedWeaponVisuals) {
          directMesh.userData.applyEquippedWeaponVisuals(res.visualSculptSpec, res.offhandVisualSpec);
        } else {
          import('../world/HeroicMiniatureSculptor3D.js')
            .then((mod) => {
              const Sculptor = mod?.HeroicMiniatureSculptor3D;
              if (!Sculptor) return;
              const liveGroup = directMesh || Sculptor.findLiveActorGroup(targetActor);
              if (liveGroup) {
                Sculptor.applyEquippedWeaponVisuals(liveGroup, res.visualSculptSpec, res.offhandVisualSpec);
              }
            })
            .catch(() => {});
        }

        // 3. Notify external game loop callback if wired
        const extCb = callbacks.onForgeAndEquipWeapon || this.callbacks.onForgeAndEquipWeapon;
        if (typeof extCb === 'function') {
          extCb(res);
        }

        this.pushNotification(
          `铁砧开炉铸成「${res.blueprint.nameZh}」（${res.blueprint.buildTitleZh}）`,
          `伤害 ${res.combatProfile.fullDamageFormula} | 削韧 ${res.combatProfile.effectivePoiseBreak} | 战技《${artName}》已置入技能栏`
        );
        this.showRegionBanner(
          `神兵出炉：${res.blueprint.nameZh}`,
          `${res.blueprint.buildTitleZh} | 专属战技《${artName}》已装填至战术快捷栏`
        );

        this.renderCodex('inventory', data, callbacks);
      });
    });

    // Tab 4: 18-Settlement Cartographic Atlas + 5-Tier Layer Filter + Camera Focus Pan
    modal.querySelectorAll('[data-atlas-layer-toggle]').forEach((lBtn) => {
      lBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const nextLayer = lBtn.getAttribute('data-atlas-layer-toggle') || 'all';
        this.state.atlasLayerFilter = nextLayer;
        if (data && typeof data === 'object') {
          data.activeAtlasLayer = nextLayer;
        }
        this.renderCodex('map', data, callbacks);
      });
    });

    const grimoireBook = modal.querySelector('.codex-grimoire-book');
    if (grimoireBook) {
      grimoireBook.addEventListener('click', (e) => {
        const fastGotoBtn = e.target.closest('[data-atlas-fast-goto]');
        if (fastGotoBtn) {
          const flyPayload = this._extractAtlasFlyoverPayload(fastGotoBtn, true);
          const fnFast =
            callbacks.onAtlasFastTravel ||
            this.callbacks.onAtlasFastTravel ||
            callbacks.onAtlasCameraFlyover ||
            this.callbacks.onAtlasCameraFlyover;
          if (typeof fnFast === 'function') {
            this.closeCodex();
            fnFast(flyPayload.x, flyPayload.z, flyPayload.title, flyPayload);
          }
          return;
        }

        const camBtn = e.target.closest(
          '[data-atlas-camera-pan], [data-atlas-flyover], [data-atlas-fly-to], [data-atlas-morphology-fly], [data-atlas-landform-fly], [data-atlas-domain-fly], [data-atlas-focus-x]:not([data-atlas-travel]):not([data-atlas-fast-goto])'
        );
        if (!camBtn) return;
        const flyPayload = this._extractAtlasFlyoverPayload(camBtn, false);
        this.triggerAtlasCameraFlyover(flyPayload, callbacks);
      });
    }

    const bindDossierTravelBtn = () => {
      modal.querySelectorAll('[data-atlas-travel]').forEach((tBtn) => {
        tBtn.addEventListener('click', () => {
          const rawRegion = tBtn.getAttribute('data-atlas-travel');
          const regionArg = /^\d+$/.test(rawRegion) ? Number(rawRegion) : rawRegion;
          const regionId = tBtn.getAttribute('data-region-id');
          const fn = callbacks.onTravelRegion || this.callbacks.onTravelRegion;
          this.closeCodex();
          if (fn) fn(regionArg, regionId);
        });
      });
    };
    bindDossierTravelBtn();

    const updateDossierPreview = (regionId) => {
      const ctx = this._lastAtlasContext;
      const sidebar = modal.querySelector('[data-hook="atlasDossierSidebar"]');
      if (!ctx || !sidebar) return;
      const found = ctx.projectedRegions.find((r) => r._id === regionId);
      if (!found) return;
      sidebar.innerHTML = buildSettlementDossierHtml(found, ctx.activeNode, ctx.factionLookup);
      bindDossierTravelBtn();
    };

    modal.querySelectorAll('[data-map-region]').forEach((node) => {
      node.addEventListener('pointerenter', () => {
        const regionId = node.getAttribute('data-region-id');
        if (regionId) updateDossierPreview(regionId);
      });

      node.addEventListener('pointerleave', () => {
        if (this.state.selectedMapRegionId) {
          updateDossierPreview(this.state.selectedMapRegionId);
        }
      });

      node.addEventListener('click', () => {
        const regionId = node.getAttribute('data-region-id');
        const unlocked = node.getAttribute('data-unlocked') === '1';
        const rawRegion = node.getAttribute('data-map-region');
        const regionArg = /^\d+$/.test(rawRegion) ? Number(rawRegion) : rawRegion;
        const isHere = this._lastAtlasContext?.activeNode?._id === regionId;

        if (this.state.selectedMapRegionId === regionId && unlocked && !isHere) {
          const fn = callbacks.onTravelRegion || this.callbacks.onTravelRegion;
          this.closeCodex();
          if (fn) fn(regionArg, regionId);
          return;
        }

        this.state.selectedMapRegionId = regionId;
        this.renderCodex('map', data, callbacks);
      });

      node.addEventListener('dblclick', () => {
        if (node.getAttribute('data-unlocked') !== '1') return;
        const rawRegion = node.getAttribute('data-map-region');
        const regionArg = /^\d+$/.test(rawRegion) ? Number(rawRegion) : rawRegion;
        const regionId = node.getAttribute('data-region-id');
        const fn = callbacks.onTravelRegion || this.callbacks.onTravelRegion;
        this.closeCodex();
        if (fn) fn(regionArg, regionId);
      });
    });

    // Tab 5: Character Progression Feats & 2-Page Lore Books
    modal.querySelectorAll('[data-pick-feat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const featId = btn.getAttribute('data-pick-feat');
        const fn = callbacks.onSelectFeat || this.callbacks.onSelectFeat;
        if (fn) fn(featId);
        if (Array.isArray(data.selectedFeats) && !data.selectedFeats.includes(featId)) {
          data.selectedFeats.push(featId);
        }
        this.renderCodex('character', data, callbacks);
      });
    });

    modal.querySelectorAll('[data-read-book]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bookId = btn.getAttribute('data-read-book');
        this.state.activeLoreBookId = bookId;
        this.state.activeLoreBookSpread = 0;
        const fn = callbacks.onReadLoreBook || this.callbacks.onReadLoreBook;
        if (fn) fn(bookId);
        this.renderCodex('character', data, callbacks);
      });
    });

    // Tab 6: 5-Slot Save Chronicle
    modal.querySelectorAll('[data-save-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotId = btn.getAttribute('data-save-slot');
        const fn = callbacks.onSaveSlot || this.callbacks.onSaveSlot;
        if (fn) fn(slotId);
        this.renderCodex('saves', data, callbacks);
      });
    });

    modal.querySelectorAll('[data-load-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotId = btn.getAttribute('data-load-slot');
        const fn = callbacks.onLoadSlot || this.callbacks.onLoadSlot;
        this.closeCodex();
        if (fn) fn(slotId);
      });
    });

    modal.querySelectorAll('[data-export-save]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotId = btn.getAttribute('data-export-save');
        const fn = callbacks.onExportSave || this.callbacks.onExportSave;
        if (fn) fn(slotId);
      });
    });
  }

  /* ==========================================================================
   * 8. MULTI-CHAPTER SVG-CRESTED CAMPAIGN EPILOGUE TAPESTRY MODAL
   * ========================================================================== */

  openEpilogueTapestry(epilogueData = {}, onClose = null) {
    const modal = this.els.epilogueModal;
    if (!modal) return;

    this.closeSettingsPopover();
    this.closeCodex();
    this.state.epilogueOpen = true;
    this.state.epilogueData = epilogueData || {};
    this.state.epilogueOnClose = typeof onClose === 'function' ? onClose : null;

    const title = cleanText(epilogueData?.campaignTitle || epilogueData?.title || '《烬冠之门》编年终卷');
    const branchTitle = cleanText(epilogueData?.crownBranchTitle || epilogueData?.subtitle || '镇渊终章纪事');
    const seedCipher = cleanText(epilogueData?.seedCipher || this.state.creatorForm.seed || '');
    const heroSummary = cleanText(
      epilogueData?.heroName
        ? `${epilogueData.heroName}${epilogueData.heroClass ? `（${epilogueData.heroClass}）` : ''}`
        : ''
    );

    const rawChapters =
      Array.isArray(epilogueData?.chapters) && epilogueData.chapters.length > 0
        ? epilogueData.chapters
        : [
            {
              chapterNumber: '终章',
              title: '第一章：裂冠深渊的抉择回响',
              epigraph: '“当最后一粒二十面骰落定于冷铁祭坛，长湾海岸的雨终于洗净了水银黑雾。”',
              icon: 'icon_crown',
              paragraphs: [
                cleanText(
                  epilogueData?.summary ||
                    '深渊七链归于沉寂，碎石水车峡谷的青铜水轮再度顺流转动，将旅人一行铭刻入边疆长卷。'
                )
              ]
            }
          ];

    const jumpNavHtml =
      rawChapters.length > 1
        ? `
        <nav class="epilogue-chapter-nav" aria-label="终卷篇章索引">
          ${rawChapters
            .map(
              (ch, idx) => `
            <button type="button" class="epilogue-jump-btn" data-epilogue-jump="${idx}">
              ${escapeHtml(ch.chapterNumber || `第 ${ROMAN_LEVELS[idx] || idx + 1} 章`)}
            </button>`
            )
            .join('')}
        </nav>`
        : '';

    const chaptersHtml = rawChapters
      .map((ch, idx) => {
        const crestMarkup = ch.crestSvg
          ? sanitizeInlineSvg(ch.crestSvg, ch.icon || 'icon_crown', 56)
          : svgIcon(ch.icon || 'icon_crown', 48);
        const paras = Array.isArray(ch.paragraphs)
          ? ch.paragraphs
          : ch.text
            ? [ch.text]
            : ch.body
              ? [ch.body]
              : [];

        return `
          <article class="epilogue-chapter-card" data-epilogue-chapter="${idx}">
            <div class="epilogue-crest-medallion" aria-hidden="true">
              ${crestMarkup}
            </div>
            <div class="epilogue-chapter-content">
              <h3 class="epilogue-chapter-title">${escapeHtml(ch.title || ch.chapterNumber || `篇章 ${idx + 1}`)}</h3>
              ${ch.epigraph ? `<div class="epilogue-chapter-epigraph">${escapeHtml(ch.epigraph)}</div>` : ''}
              ${paras.map((p) => `<p class="epilogue-chapter-para">${escapeHtml(p)}</p>`).join('')}
            </div>
          </article>
        `;
      })
      .join('');

    modal.innerHTML = `
      <div class="epilogue-tapestry-frame brass-etched-frame brass-diamond-corners">
        <header class="epilogue-top-header">
          <div>
            <div class="epilogue-kicker">
              ${renderPolychromeUiIcon('icon_crown', 20)}
              <span>CAMPAIGN CHRONICLE FINALE | ${escapeHtml(branchTitle)}</span>
            </div>
            <h2 class="epilogue-main-title">${escapeHtml(title)}</h2>
            <div class="epilogue-sub-meta tabular-nums">
              ${heroSummary ? `<span>裁决旅人：${escapeHtml(heroSummary)}</span>` : ''}
              ${seedCipher ? `<span>界铭密文：${escapeHtml(seedCipher)}</span>` : ''}
            </div>
          </div>
          <button type="button" class="crpg-close-medallion crpg-close-medallion--crimson" data-epilogue-close="1" aria-label="关闭" title="关闭">
            <svg class="crpg-close-cross" viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
          </button>
        </header>

        ${jumpNavHtml}

        <div class="epilogue-chapters-scroll">
          ${chaptersHtml}
        </div>
      </div>
    `;

    modal.classList.remove('is-hidden');
    this.hudModeController?.syncModalVisibility?.(this.els);
  }

  closeEpilogueTapestry() {
    if (!this.state.epilogueOpen) return;
    this.state.epilogueOpen = false;
    if (this.els.epilogueModal) {
      this.els.epilogueModal.classList.add('is-hidden');
    }
    this.hudModeController?.syncModalVisibility?.(this.els);
    const cb = this.state.epilogueOnClose;
    this.state.epilogueOnClose = null;
    if (typeof cb === 'function') cb();
    this.callbacks.onCloseEpilogue?.();
  }


  /* ==========================================================================
   * 10. V10 FLAGSHIP INTERFACE CONTRACT: GUILD, FISHING, COOKING, TRADE & PILLS
   * ========================================================================== */

  showPlaceRequirementToast(messageZh = '需前往公会柜台 / 篝火灶台实地交互', durationMs = 1800) {
    const cleanMsg = cleanText(messageZh || '需前往公会柜台 / 篝火灶台实地交互');
    this.state.lastPlaceRequirementToast = {
      visible: true,
      messageZh: cleanMsg,
      durationMs: Math.max(400, Number(durationMs) || 1800)
    };
    const toastEl = this.els.placeRequirementToast;
    if (toastEl) {
      toastEl.innerHTML = `
        ${renderVoxelIconImgHtml('hud_campfire_rest', 18, 'v19-toast-voxel-icon')}
        <span>${escapeHtml(cleanMsg)}</span>
      `;
      toastEl.classList.remove('is-hidden');
    }
    if (this._placeToastTimer) {
      clearTimeout(this._placeToastTimer);
      this._placeToastTimer = null;
    }
    this._placeToastTimer = setTimeout(() => {
      this.hidePlaceRequirementToast();
    }, Math.max(400, Number(durationMs) || 1800));
    this._placeToastTimer?.unref?.();
    return this.state.lastPlaceRequirementToast;
  }

  hidePlaceRequirementToast() {
    if (this._placeToastTimer) {
      clearTimeout(this._placeToastTimer);
      this._placeToastTimer = null;
    }
    if (this.state.lastPlaceRequirementToast) {
      this.state.lastPlaceRequirementToast.visible = false;
    }
    if (this.els.placeRequirementToast) {
      this.els.placeRequirementToast.classList.add('is-hidden');
      this.els.placeRequirementToast.innerHTML = '';
    }
  }

  canAccessPlaceSystemInWorld(kind = '') {
    const active = this.state.activeContextualPlace;
    if (kind === 'guild') {
      return Boolean(active?.placeCategory === 'guild' || this.state.guildHallInspectOpen);
    }
    if (kind === 'cooking') {
      return Boolean(active?.placeCategory === 'cooking');
    }
    if (kind === 'trade') {
      return Boolean(active?.placeCategory === 'shop' || active?.placeCategory === 'convoy');
    }
    if (kind === 'smithy') {
      return Boolean(active?.placeCategory === 'smithy' || this.state.atPhysicalSmithyAnvil);
    }
    if (kind === 'tailor_boutique' || kind === 'boutique') {
      return Boolean(
        (active?.placeCategory === 'tailor_boutique' || active?.placeCategory === 'convoy') &&
          Number(active?.distanceMeters ?? 99) <= DIEGETIC_TAILOR_INTERACTION_RADIUS_M
      );
    }
    if (kind === 'dye_vat' || kind === 'dyeing') {
      return Boolean(
        active?.placeCategory === 'dye_vat' &&
          Number(active?.distanceMeters ?? 99) <= DIEGETIC_TAILOR_INTERACTION_RADIUS_M
      );
    }
    if (active?.placeCategory && active.placeCategory === kind) {
      return true;
    }
    return false;
  }

  _dispatchV10ToolbarTrigger(kind, options = {}) {
    const allowDirect = Boolean(options?.bypassPlaceCheck);
    if (kind === 'guild') {
      if (this.isGuildBoardOpen()) {
        this.closeGuildBoardModal();
        return false;
      }
      if (!allowDirect && !this.canAccessPlaceSystemInWorld('guild')) {
        this.showPlaceRequirementToast('需前往公会柜台 / 篝火灶台实地交互', 1800);
        return false;
      }
      const wasOpen = this.isGuildBoardOpen();
      if (typeof this.callbacks.onOpenGuild === 'function') {
        this.callbacks.onOpenGuild();
      }
      if (this.isGuildBoardOpen() === wasOpen && typeof this.callbacks.onOpenGuild !== 'function') {
        this.toggleGuildBoardModal(this.state.lastGuildViewData || {});
      }
      return true;
    } else if (kind === 'trade') {
      if (this.isRegionalTradeModalOpen()) {
        this.closeRegionalTradeModal();
        return false;
      }
      if (!allowDirect && !this.canAccessPlaceSystemInWorld('trade')) {
        this.showPlaceRequirementToast('需前往商店掌柜 / 行脚货郎实地交互', 1800);
        return false;
      }
      const wasOpen = this.isRegionalTradeModalOpen();
      if (typeof this.callbacks.onOpenTrade === 'function') {
        this.callbacks.onOpenTrade();
      }
      if (this.isRegionalTradeModalOpen() === wasOpen && typeof this.callbacks.onOpenTrade !== 'function') {
        this.toggleRegionalTradeModal(this.state.lastTradeViewData || {});
      }
      return true;
    } else if (kind === 'cooking') {
      if (this.isCookingModalOpen()) {
        this.closeCookingModal();
        return false;
      }
      if (!allowDirect && !this.canAccessPlaceSystemInWorld('cooking')) {
        this.showPlaceRequirementToast('需前往公会柜台 / 篝火灶台实地交互', 1800);
        return false;
      }
      const wasOpen = this.isCookingModalOpen();
      if (typeof this.callbacks.onOpenCooking === 'function') {
        this.callbacks.onOpenCooking();
      }
      if (this.isCookingModalOpen() === wasOpen && typeof this.callbacks.onOpenCooking !== 'function') {
        this.toggleCookingModal(this.state.lastCookingViewData || {});
      }
      return true;
    }
    return false;
  }

  renderPartyStatusStrip(statusPatch = null) {
    if (statusPatch && typeof statusPatch === 'object') {
      if (statusPatch.guildRankCode || statusPatch.guildRank) {
        this.state.guildRankCode = String(statusPatch.guildRankCode || statusPatch.guildRank).toUpperCase();
      }
      if (statusPatch.guildRankTitle) {
        this.state.guildRankTitle = cleanText(statusPatch.guildRankTitle);
      }
      if (statusPatch.activeMealBuff !== undefined) {
        this.state.activeMealBuff = statusPatch.activeMealBuff;
      }
    }
    const strip = this.els.partyStatusStrip;
    if (!strip) return;

    const rk = String(this.state.guildRankCode || 'F').toUpperCase();
    const metalTier = resolveGuildMetallicRankTier(statusPatch?.guildMetalTier || rk);
    const rkTitle = cleanText(this.state.guildRankTitle || `${rk}阶${metalTier.metalNameZh}铭牌`);
    const plaqueVoxelId = resolveItemOrDishToVoxelIconId(`item_guild_plaque_${rk.toLowerCase()}`);
    const meal = this.state.activeMealBuff;
    const mealName = meal
      ? cleanText(meal.dishName || meal.name || meal.nameZh || '营火料理增益')
      : '';
    const mealBuffDesc = meal
      ? cleanText(meal.buffSummaryZh || meal.summary || '全队饱腹增益生效中')
      : '';

    strip.innerHTML = `
      <span
        class="v10-hud-guild-rank-pill v18-guild-metal-plaque rank-${escapeHtml(metalTier.tierKey)}"
        data-guild-metal="${escapeHtml(metalTier.tierKey)}"
        data-sigil-tip="guild_rank"
        title="公会铭牌：${escapeHtml(rkTitle)} (${escapeHtml(metalTier.metalNameZh)})"
        aria-label="公会铭牌：${escapeHtml(rkTitle)}"
      >
        ${renderVoxelIconImgHtml(plaqueVoxelId, 18, 'v19-plaque-voxel-icon')}
        <span>${escapeHtml(rk)}阶</span>
      </span>
      ${
        meal
          ? `
            <span
              class="v10-hud-meal-buff-pill"
              data-sigil-tip="meal_buff"
              title="${escapeHtml(mealName)}：${escapeHtml(mealBuffDesc)}"
              aria-label="${escapeHtml(mealName)}：${escapeHtml(mealBuffDesc)}"
            >
              ${renderVoxelIconImgHtml(meal, 16, 'v19-meal-voxel-icon')}
            </span>
          `
          : ''
      }
    `;
  }

  updateGuildAndMealHudBadges(patch = {}) {
    this.renderPartyStatusStrip(patch);
    return this;
  }

  pushNotification(message, subtitle = '') {
    const clean = cleanText(message);
    if (!clean) return;
    this.appendCombatLog({ category: 'chronicle', text: clean, detail: cleanText(subtitle) });
  }

  showItemTooltip(item = {}, anchorRect = null, equippedSetCounts = {}) {
    const tt = this.els.richTooltip;
    if (!tt || !item) return;
    const rCol = resolveItemRarityColor(item);
    const rLbl = resolveItemRarityLabelZh(item);
    tt.className = 'bg3-rich-tooltip tt-theme-martial';
    tt.innerHTML = `
      ${svgCornerFiligree('filigree-tooltip')}
      <div class="tt-header">
        <span class="tt-icon-frame">${renderVoxelIconImgHtml(item, 36, 'v19-tooltip-voxel-icon')}</span>
        <div class="tt-header-titles">
          <div class="tt-title-row">
            <span class="tt-title" style="color:${rCol};">${escapeHtml(item.name || '未名装备')}</span>
          </div>
          <div class="tt-school-row">
            <span class="tt-school" style="color:${rCol};">${escapeHtml(rLbl)}</span>
            ${item.stat ? `<span class="tt-level-chip">${escapeHtml(item.stat)}</span>` : ''}
          </div>
        </div>
      </div>
      ${buildV10AffixAndSetDetailHtml(item, equippedSetCounts)}
      ${item.desc || item.description || item.lore ? `<p class="tt-desc">${escapeHtml(item.desc || item.description || item.lore)}</p>` : ''}
    `;
    tt.classList.remove('is-hidden');
    if (anchorRect) {
      const ttW = 324;
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
      let left = anchorRect.left + anchorRect.width / 2 - ttW / 2;
      left = Math.max(10, Math.min(vw - ttW - 10, left));
      const top = Math.max(12, anchorRect.top - (tt.offsetHeight || 180) - 12);
      tt.style.left = `${left}px`;
      tt.style.top = `${top}px`;
    }
  }

  /* ---- 1. GuildBoardModal & 3D Guild Hall Architectural Viewing Contract ---- */
  syncGuildHallInspectInfo(info = {}) {
    if (!info || typeof info !== 'object') return this;
    this.state.guildHallInspectInfo = {
      ...this.state.guildHallInspectInfo,
      hallName: cleanText(info.hallName || info.nameZh || this.state.guildHallInspectInfo.hallName || '灰星冒险者公会大楼'),
      subtitle: cleanText(info.subtitle || '正门拱廊与透景接待大厅'),
      branchId: info.branchId || this.state.guildHallInspectInfo.branchId || 'anchor_mill_gorge'
    };
    if (this.state.guildHallInspectOpen) {
      this._renderGuildHallInspectBar();
    }
    return this;
  }

  _ensureGuildModalInspectButton() {
    const modal = this.els.guildBoardModal;
    if (!modal || modal.querySelector('[data-action="inspect-guild-hall"]')) return;
    const actionsHost =
      modal.querySelector('.v10-header-right-actions') ||
      modal.querySelector('.v10-guild-header') ||
      modal.querySelector('.v10-modal-header');
    if (!actionsHost) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'crpg-brass-btn v14-guild-inspect-btn';
    btn.setAttribute('data-action', 'inspect-guild-hall');
    btn.setAttribute('data-guild-inspect-hall', '1');
    btn.setAttribute('title', '收起悬赏榜面板，实地欣赏眼前 3D 冒险者公会大楼正门拱廊与透景大厅');
    btn.setAttribute('aria-label', '实地观赏公会建筑');
    btn.innerHTML = `${renderPolychromeUiIcon('icon_map', 15)}<span>观赏建筑</span>`;

    const closeBtn = actionsHost.querySelector('[data-guild-action="close"], .codex-close-btn');
    if (closeBtn && closeBtn.parentNode === actionsHost) {
      actionsHost.insertBefore(btn, closeBtn);
    } else {
      actionsHost.appendChild(btn);
    }
  }

  _renderGuildHallInspectBar() {
    const bar = this.els.guildHallInspectBar;
    if (!bar) return;
    const info = this.state.guildHallInspectInfo || {};
    const hallTitle = cleanText(info.hallName || '灰星冒险者公会大楼');
    const curCam = this.state.guildHallCamPreset || 'overview';
    const camOptions = [
      { id: 'overview', label: '正门全貌' },
      { id: 'porch', label: '门廊放榜栏' },
      { id: 'interior', label: '透景接待厅' }
    ];

    bar.innerHTML = `
      <div class="v14-guild-bar-title">
        ${renderOilSystemSigilHtml('sys_guild_scroll', 'icon_guild_crest', 18)}
        <span>${escapeHtml(hallTitle)}</span>
      </div>
      <div class="v14-guild-cam-pills" role="group" aria-label="公会建筑观赏视角">
        ${camOptions
          .map(
            (c) => `
          <button
            type="button"
            class="v14-capsule-btn ${curCam === c.id ? 'is-active' : ''}"
            data-guild-cam="${c.id}"
          >
            <span>${escapeHtml(c.label)}</span>
          </button>
        `
          )
          .join('')}
      </div>
      <button type="button" class="v14-guild-bar-cta" data-action="reopen-guild-board" title="打开悬赏榜与晋升柜台 [G]" aria-label="悬赏榜与晋升柜台 [G]">
        <span>悬赏柜台</span>
      </button>
      <button type="button" class="v14-capsule-btn" data-action="close-guild-inspect" title="结束观赏并返回探索视角" aria-label="返回探索">
        <span>返回探索</span>
      </button>
    `;
  }

  showGuildHallInspectBar(options = {}) {
    if (this.state.mode === 'title' || this.isGuildBoardOpen()) return this;
    if (options.hallName || options.branchId || options.subtitle) {
      this.syncGuildHallInspectInfo(options);
    }
    if (options.camPreset) {
      this.state.guildHallCamPreset = options.camPreset;
    }
    this.state.guildHallInspectOpen = true;
    if (options.pinned !== undefined) {
      this.state.guildHallInspectPinned = Boolean(options.pinned);
    }
    if (this.els.guildHallInspectBar) {
      this._renderGuildHallInspectBar();
      this.els.guildHallInspectBar.classList.remove('is-hidden');
    }
    return this;
  }

  hideGuildHallInspectBar() {
    this.state.guildHallInspectOpen = false;
    this.state.guildHallInspectPinned = false;
    if (this.els.guildHallInspectBar) {
      this.els.guildHallInspectBar.classList.add('is-hidden');
    }
    return this;
  }

  enterGuildHallInspectMode(camPreset = 'overview') {
    this.state.guildHallCamPreset = camPreset || 'overview';
    this.closeGuildBoardModal();
    this.showGuildHallInspectBar({ pinned: true, camPreset: this.state.guildHallCamPreset });
    this.callbacks.onInspectGuildHall3D?.(
      this.state.guildHallCamPreset,
      this.state.guildHallInspectInfo
    );
    return this;
  }

  exitGuildHallInspectMode({ restoreCamera = true } = {}) {
    this.hideGuildHallInspectBar();
    if (restoreCamera) {
      this.callbacks.onExitGuildHallInspect3D?.();
    }
    return this;
  }

  openGuildBoardModal(guildViewData = {}, callbacks = {}) {
    this.closeSettingsPopover();
    this.closeCodex();
    this.hideGuildHallInspectBar();
    this.state.lastGuildViewData = guildViewData;
    if (guildViewData?.nearestGuildHall) {
      this.syncGuildHallInspectInfo(guildViewData.nearestGuildHall);
    }
    const lic =
      typeof guildViewData?.getAdventurerLicense === 'function'
        ? guildViewData.getAdventurerLicense()
        : guildViewData?.guildSystem?.getAdventurerLicense?.() || guildViewData?.license || null;
    if (lic?.rank) {
      this.state.guildRankCode = String(lic.rank).toUpperCase();
      this.state.guildRankTitle = cleanText(lic.fullRankLabel || lic.rankTitleZh || `${lic.rank} 阶`);
      this.renderPartyStatusStrip();
    }
    this.v10Panels.openGuildBoardModal(guildViewData, callbacks);
    this._ensureGuildModalInspectButton();
    this.hudModeController?.syncModalVisibility?.(this.els);
    return this;
  }

  closeGuildBoardModal() {
    this.v10Panels.closeGuildBoardModal();
    this.hudModeController?.syncModalVisibility?.(this.els);
    return this;
  }

  toggleGuildBoardModal(guildViewData = {}, callbacks = {}) {
    if (this.isGuildBoardOpen()) {
      this.closeGuildBoardModal();
      return false;
    }
    this.openGuildBoardModal(guildViewData, callbacks);
    return true;
  }

  isGuildBoardOpen() {
    return this.v10Panels ? this.v10Panels.isGuildBoardOpen() : false;
  }

  /* ---- 2. FishingMinigameOverlay Contract ---- */
  openFishingOverlay(fishingViewData = {}, callbacks = {}) {
    this.closeSettingsPopover();
    this.v10Panels.openFishingOverlay(fishingViewData, callbacks);
    return this;
  }

  updateFishingOverlay(tickState = {}) {
    if (this.v10Panels) {
      this.v10Panels.updateFishingOverlay(tickState);
    }
    return this;
  }

  closeFishingOverlay() {
    if (this.v10Panels) {
      this.v10Panels.closeFishingOverlay();
    }
    return this;
  }

  isFishingOverlayOpen() {
    return this.v10Panels ? this.v10Panels.isFishingOverlayOpen() : false;
  }

  /* ---- 3. CookingCauldronModal Contract ---- */
  openCookingModal(cookingViewData = {}, callbacks = {}) {
    this.closeSettingsPopover();
    this.closeCodex();
    this.state.lastCookingViewData = cookingViewData;
    const meal = cookingViewData?.activeMealBuff ?? cookingViewData?.cooking?.activeMealBuff;
    if (meal !== undefined) {
      this.state.activeMealBuff = meal;
      this.renderPartyStatusStrip();
    }
    this.v10Panels.openCookingModal(cookingViewData, callbacks);
    this.hudModeController?.syncModalVisibility?.(this.els);
    return this;
  }

  closeCookingModal() {
    this.v10Panels.closeCookingModal();
    this.v10Panels?.closeV19FacilityModal?.();
    this.hudModeController?.syncModalVisibility?.(this.els);
    return this;
  }

  toggleCookingModal(cookingViewData = {}, callbacks = {}) {
    if (this.isCookingModalOpen()) {
      this.closeCookingModal();
      return false;
    }
    this.openCookingModal(cookingViewData, callbacks);
    return true;
  }

  isCookingModalOpen() {
    return this.v10Panels ? this.v10Panels.isCookingModalOpen() : false;
  }

  /* ---- 4. RegionalTradeAndCraftingModal Contract ---- */
  openRegionalTradeModal(tradeViewData = {}, callbacks = {}) {
    this.closeSettingsPopover();
    this.closeCodex();
    this.state.lastTradeViewData = tradeViewData;
    this.v10Panels.openRegionalTradeModal(tradeViewData, callbacks);
    this.hudModeController?.syncModalVisibility?.(this.els);
    return this;
  }

  closeRegionalTradeModal() {
    this.v10Panels.closeRegionalTradeModal();
    this.hudModeController?.syncModalVisibility?.(this.els);
    return this;
  }

  toggleRegionalTradeModal(tradeViewData = {}, callbacks = {}) {
    if (this.isRegionalTradeModalOpen()) {
      this.closeRegionalTradeModal();
      return false;
    }
    this.openRegionalTradeModal(tradeViewData, callbacks);
    return true;
  }

  isRegionalTradeModalOpen() {
    return this.v10Panels ? this.v10Panels.isRegionalTradeModalOpen() : false;
  }

  openAllianceSupplyChainBoard(targetModal = 'trade', viewData = null, callbacks = {}) {
    if (!this.v10Panels) return null;
    return this.v10Panels.openAllianceSupplyChainBoard(targetModal, viewData, callbacks);
  }

  /* ==========================================================================
   * 11. V11 SKY LABYRINTH, SEASONS, MOUNT FLIGHT, HOMESTEAD & LOG HORIZON CONTRACT
   * ========================================================================== */

  _dispatchV11ToolbarTrigger(kind) {
    if (kind === 'labyrinth') {
      const wasOpen = this.isLabyrinthPortalModalOpen();
      const fn = this.callbacks.onOpenLabyrinth || this.callbacks.onOpenLabyrinthPortal;
      if (typeof fn === 'function') fn();
      if (this.isLabyrinthPortalModalOpen() === wasOpen && typeof fn !== 'function') {
        this.toggleLabyrinthPortalModal(this.state.lastLabyrinthViewData || {});
      }
    } else if (kind === 'mount') {
      const wasOpen = this.isMountStableModalOpen();
      const fn = this.callbacks.onOpenMountStable || this.callbacks.onOpenStable || this.callbacks.onOpenMounts;
      if (typeof fn === 'function') fn();
      if (this.isMountStableModalOpen() === wasOpen && typeof fn !== 'function') {
        this.toggleMountStableModal(this.state.lastMountViewData || {});
      }
    } else if (kind === 'homestead') {
      const wasOpen = this.isHomesteadModalOpen();
      const fn = this.callbacks.onOpenHomestead || this.callbacks.onOpenFarm;
      if (typeof fn === 'function') fn();
      if (this.isHomesteadModalOpen() === wasOpen && typeof fn !== 'function') {
        this.toggleHomesteadModal(this.state.lastHomesteadViewData || {});
      }
    } else if (kind === 'encounter') {
      const wasOpen = this.isEncounterModalOpen();
      const fn = this.callbacks.onOpenEncounter || this.callbacks.onOpenEncounters;
      if (typeof fn === 'function') fn();
      if (this.isEncounterModalOpen() === wasOpen && typeof fn !== 'function') {
        this.toggleEncounterModal(this.state.lastEncounterViewData || {});
      }
    } else if (kind === 'season_weather') {
      const wasOpen = this.isSeasonWeatherPopoverOpen();
      const fn = this.callbacks.onOpenSeasonWeather;
      if (typeof fn === 'function') fn();
      if (this.isSeasonWeatherPopoverOpen() === wasOpen && typeof fn !== 'function') {
        this.toggleSeasonWeatherPopover(this.state.lastSeasonWeatherState || {});
      }
    }
  }

  /* ---- V11-1. Aincrad Procedural Labyrinth Portal & Top Banner + SAO Multi-Bar Boss Gauge ---- */
  openLabyrinthPortalModal(labyrinthViewData = {}, callbacks = {}) {
    this.closeSettingsPopover();
    this.closeCodex();
    this.state.lastLabyrinthViewData = labyrinthViewData;
    this.v11Panels.openLabyrinthPortalModal(labyrinthViewData, callbacks);
    this.hudModeController?.syncModalVisibility?.(this.els);
    return this;
  }

  closeLabyrinthPortalModal() {
    this.v11Panels.closeLabyrinthPortalModal();
    this.hudModeController?.syncModalVisibility?.(this.els);
    return this;
  }

  toggleLabyrinthPortalModal(labyrinthViewData = {}, callbacks = {}) {
    if (this.isLabyrinthPortalModalOpen()) {
      this.closeLabyrinthPortalModal();
      return false;
    }
    this.openLabyrinthPortalModal(labyrinthViewData, callbacks);
    return true;
  }

  isLabyrinthPortalModalOpen() {
    return this.v11Panels ? this.v11Panels.isLabyrinthPortalModalOpen() : false;
  }

  updateLabyrinthOverlayHud(labyrinthSnapshot = null, callbacks = {}) {
    if (this.v11Panels) {
      this.v11Panels.updateLabyrinthOverlayHud(labyrinthSnapshot, callbacks);
    }
    const overlayEl = this.els.labyrinthOverlayHud;
    const overlayActive = Boolean(
      overlayEl &&
        !overlayEl.classList.contains('is-hidden') &&
        (overlayEl.innerHTML || '').trim().length > 0
    );
    const roomObj =
      (labyrinthSnapshot &&
        typeof labyrinthSnapshot.currentRoom === 'object' &&
        labyrinthSnapshot.currentRoom) ||
      {};
    const roomKey = String(
      labyrinthSnapshot?.currentRoomType ||
        roomObj.type ||
        roomObj.roomType ||
        (typeof labyrinthSnapshot?.currentRoom === 'string' ? labyrinthSnapshot.currentRoom : '') ||
        ''
    );
    const rawBossHp =
      labyrinthSnapshot?.boss?.currentHp ??
      labyrinthSnapshot?.floorBoss?.currentHp ??
      roomObj?.boss?.currentHp;
    const bossAlive = rawBossHp === undefined || Number(rawBossHp) > 0;
    const isBossCombatActive = Boolean(
      overlayActive &&
        labyrinthSnapshot &&
        bossAlive &&
        (labyrinthSnapshot.inBossCombat === true ||
          (Boolean(labyrinthSnapshot.bossDoorOpened) &&
            (roomKey === 'floor_boss_throne' || roomKey === 'boss_throne' || Boolean(roomObj.isBossRoom))))
    );
    if (overlayEl) {
      overlayEl.classList.toggle('is-boss-engaged', isBossCombatActive);
      overlayEl.classList.toggle('is-boss-dormant', !isBossCombatActive);
    }
    if (this.els.uiLayer) {
      this.els.uiLayer.classList.toggle('has-v18-labyrinth-overlay', overlayActive);
      this.els.uiLayer.classList.toggle('has-v18-boss-engaged', isBossCombatActive);
    }

    if (!labyrinthSnapshot || labyrinthSnapshot.active === false || labyrinthSnapshot.inLabyrinth === false) {
      if (this.state.labyrinthStratumState && !this.state.labyrinthStratumState.pinnedIndependent) {
        this.hideLabyrinthStratumHud();
      }
      return this;
    }

    if (
      typeof labyrinthSnapshot === 'object' &&
      (Number(labyrinthSnapshot.currentFloor || labyrinthSnapshot.floor || labyrinthSnapshot.floorDepth || 0) >= 1 ||
        labyrinthSnapshot.stratumNameZh ||
        labyrinthSnapshot.ecologicalStratum ||
        labyrinthSnapshot.safeHouseDistanceMeters !== undefined ||
        labyrinthSnapshot.elevationDropMeters !== undefined)
    ) {
      const keepPin = Boolean(this.state.labyrinthStratumState?.pinnedIndependent && labyrinthSnapshot.pinnedIndependent);
      this.updateLabyrinthStratumHud({
        ...labyrinthSnapshot,
        pinnedIndependent: keepPin
      });
    }
    return this;
  }

  hideLabyrinthOverlayHud() {
    if (this.v11Panels) {
      this.v11Panels.hideLabyrinthOverlayHud();
    }
    if (this.els.labyrinthOverlayHud) {
      this.els.labyrinthOverlayHud.classList.remove('is-boss-engaged', 'is-boss-dormant');
    }
    if (this.els.uiLayer) {
      this.els.uiLayer.classList.remove('has-v18-labyrinth-overlay', 'has-v18-boss-engaged');
    }
    if (this.state.labyrinthStratumState && !this.state.labyrinthStratumState.pinnedIndependent) {
      this.hideLabyrinthStratumHud();
    }
    return this;
  }

  /* ---- V11-2 & V18-A. Four Seasons & 12 Otherworldly Weathers Celestial Compass ---- */
  updateSeasonWeatherBadge(seasonWeatherState = {}) {
    this.state.lastSeasonWeatherState = seasonWeatherState;
    if (this.v11Panels) {
      this.v11Panels.updateSeasonWeatherBadge(seasonWeatherState);
    }
    this._upgradeSeasonWeatherCapsuleDom();
    this._autoRefreshRegionalEcologyFromHudState();
    this._autoRefreshTacticalBadgesFromContext();
    return this;
  }

  openSeasonWeatherPopover(seasonWeatherState = {}, callbacks = {}) {
    this.closeSettingsPopover();
    this.closeWeatherForecastFloater();
    if (seasonWeatherState && Object.keys(seasonWeatherState).length > 0) {
      this.state.lastSeasonWeatherState = seasonWeatherState;
    }
    this.v11Panels.openSeasonWeatherPopover(this.state.lastSeasonWeatherState || seasonWeatherState, callbacks);
    return this;
  }

  closeSeasonWeatherPopover() {
    this.v11Panels.closeSeasonWeatherPopover();
    return this;
  }

  toggleSeasonWeatherPopover(seasonWeatherState = {}, callbacks = {}) {
    if (this.isSeasonWeatherPopoverOpen()) {
      this.closeSeasonWeatherPopover();
      return false;
    }
    this.openSeasonWeatherPopover(seasonWeatherState, callbacks);
    return true;
  }

  isSeasonWeatherPopoverOpen() {
    return this.v11Panels ? this.v11Panels.isSeasonWeatherPopoverOpen() : false;
  }

  /* ---- V11-3. Terrestrial & Aerial Royal Mount Stable + High-Altitude Flight Altimeter ---- */
  openMountStableModal(mountViewData = {}, callbacks = {}) {
    this.closeSettingsPopover();
    this.closeCodex();
    this.state.lastMountViewData = mountViewData;
    this.v11Panels.openMountStableModal(mountViewData, callbacks);
    this.hudModeController?.syncModalVisibility?.(this.els);
    return this;
  }

  closeMountStableModal() {
    this.v11Panels.closeMountStableModal();
    this.hudModeController?.syncModalVisibility?.(this.els);
    return this;
  }

  toggleMountStableModal(mountViewData = {}, callbacks = {}) {
    if (this.isMountStableModalOpen()) {
      this.closeMountStableModal();
      return false;
    }
    this.openMountStableModal(mountViewData, callbacks);
    return true;
  }

  isMountStableModalOpen() {
    return this.v11Panels ? this.v11Panels.isMountStableModalOpen() : false;
  }

  isBottomPlaybarOrDialogueActive() {
    if (this.state.mode === 'dialogue') return true;
    if (this.v11Panels?._bardicPlaybarOpen) return true;
    const checkDomNodeVisible = (el) => {
      if (!el) return false;
      if (el.hidden === true || el.hasAttribute?.('hidden')) return false;
      if (el.classList?.contains?.('is-hidden') || el.classList?.contains?.('hidden')) return false;
      if (el.style && el.style.display === 'none') return false;
      return true;
    };
    if (checkDomNodeVisible(this.v11Panels?.dom?.bardicPlaybarHud)) return true;
    if (typeof document !== 'undefined' && typeof document.querySelector === 'function') {
      const bar = document.querySelector(
        '[data-hook="bardicPlaybarHud"]:not(.is-hidden):not(.hidden):not([hidden]), ' +
          '.v19-bardic-playbar-hud:not(.is-hidden):not(.hidden):not([hidden]), ' +
          '#v19-ots-dialogue-bar:not([hidden]):not(.is-hidden):not(.hidden), ' +
          '.v19-ots-dialogue-anchor:not([hidden]):not(.is-hidden):not(.hidden), ' +
          '[data-hook="interactiveDialogueBar"]:not([hidden]):not(.is-hidden):not(.hidden), ' +
          '.v19-dialogue-bottom-bar:not([hidden]):not(.is-hidden):not(.hidden)'
      );
      if (checkDomNodeVisible(bar)) return true;
    }
    return false;
  }

  syncBottomBarWidgetAvoidance() {
    const active = this.isBottomPlaybarOrDialogueActive();
    this.els.uiLayer?.classList?.toggle?.('is-bottom-bar-avoidance', active);
    const targets = [
      this.els.bottomLeftStackDock,
      this.els.regionalEcologyBriefingBar,
      this.els.mountFlightHud,
      this.els.proximityContextBar
    ];
    for (const el of targets) {
      el?.classList?.toggle?.('is-bottom-avoided', active);
    }
    return active;
  }

  updateMountFlightHud(mountSnapshot = null, callbacks = {}) {
    if (mountSnapshot && typeof mountSnapshot === 'object') {
      this.updateTransportAndRoadHud(mountSnapshot);
    }
    if (this.v11Panels) {
      this.v11Panels.updateMountFlightHud(mountSnapshot, callbacks);
    }
    this.syncBottomBarWidgetAvoidance();
    return this;
  }

  /* ---- V11-4. Sunlit Riverbend Homestead Farm & Livestock Pasture Modal ---- */
  openHomesteadModal(homesteadViewData = {}, callbacks = {}) {
    this.closeSettingsPopover();
    this.closeCodex();
    this.state.lastHomesteadViewData = homesteadViewData;
    this.v11Panels.openHomesteadModal(homesteadViewData, callbacks);
    this.hudModeController?.syncModalVisibility?.(this.els);
    return this;
  }

  closeHomesteadModal() {
    this.v11Panels.closeHomesteadModal();
    this.hudModeController?.syncModalVisibility?.(this.els);
    return this;
  }

  toggleHomesteadModal(homesteadViewData = {}, callbacks = {}) {
    if (this.isHomesteadModalOpen()) {
      this.closeHomesteadModal();
      return false;
    }
    this.openHomesteadModal(homesteadViewData, callbacks);
    return true;
  }

  isHomesteadModalOpen() {
    return this.v11Panels ? this.v11Panels.isHomesteadModalOpen() : false;
  }

  /* ---- V11-5. Log Horizon Dynamic Encounters, Overskills & Kingdom Prosperity Scroll ---- */
  openEncounterModal(encounterViewData = {}, callbacks = {}) {
    this.closeSettingsPopover();
    this.closeCodex();
    this.state.lastEncounterViewData = encounterViewData;
    this.v11Panels.openEncounterModal(encounterViewData, callbacks);
    this.hudModeController?.syncModalVisibility?.(this.els);
    return this;
  }

  closeEncounterModal() {
    this.v11Panels.closeEncounterModal();
    this.hudModeController?.syncModalVisibility?.(this.els);
    return this;
  }

  toggleEncounterModal(encounterViewData = {}, callbacks = {}) {
    if (this.isEncounterModalOpen()) {
      this.closeEncounterModal();
      return false;
    }
    this.openEncounterModal(encounterViewData, callbacks);
    return true;
  }

  isEncounterModalOpen() {
    return this.v11Panels ? this.v11Panels.isEncounterModalOpen() : false;
  }

    /* ==========================================================================
   * 9. NON-INTRUSIVE REGION / CHRONICLE BANNER TOAST
   * ========================================================================== */

  showRegionBanner(title, subtitle = '', durationMs = 3200) {
    const { regionBanner, regionBannerTitle, regionBannerSub } = this.els;
    if (!regionBanner) return;
    regionBannerTitle.textContent = cleanText(title);
    regionBannerSub.textContent = cleanText(subtitle);
    regionBanner.classList.remove('is-hidden');
    if (this._bannerTimer) clearTimeout(this._bannerTimer);
    this._bannerTimer = setTimeout(() => {
      regionBanner.classList.add('is-hidden');
    }, durationMs);
  }

  /* ==========================================================================
   * 12. W7-20A: TRANSPORT MOUNTS & PACK-DONKEY MICRO-BAR, HOSTILE DARK TERRITORY
   *     GOTHIC WARNING BANNER, WILD TAMING / ROAD CONVOY CONTEXT CHIPS & ATLAS FLYOVER
   * ========================================================================== */

  _getCompactTransportButtonLabel() {
    const ts = this.state.transportState || {};
    const mountId = normalizeQuickTransportMountId(ts.activeMountId);
    if (ts.isMounted && mountId) {
      const spec = QUICK_TRANSPORT_MOUNTS_CATALOG.find((m) => m.id === mountId);
      if (spec) return spec.shortZh;
      if (mountId === 'bactrian_pack_camel') return '双峰驮驼';
      if (ts.activeMountNameZh) return cleanText(ts.activeMountNameZh).slice(0, 5);
    }
    if (ts.packBeastEnabled) {
      const normPack = normalizeQuickTransportMountId(ts.packBeastId || 'pack_donkey');
      if (normPack === 'bactrian_pack_camel') return '双峰驼随行';
      if (normPack === 'caravan_mule') return '驮骡随行';
      return '驮驴随行';
    }
    return '骑乘';
  }

  _renderRoadTransitMicroTagHtml() {
    const line = formatTransportRoadMicroTag(this.state.transportState);
    if (!line) {
      return '<span class="v15-road-transit-microtag is-hidden" data-hook="roadTransitMicroTag"></span>';
    }
    return `
      <span class="v15-road-transit-microtag tabular-nums" data-hook="roadTransitMicroTag" aria-live="polite">
        ${renderPolychromeUiIcon('icon_boot', 13)}
        <span>${escapeHtml(line)}</span>
      </span>
    `;
  }

  _buildTransportQuickControlsHtml() {
    const ts = this.state.transportState || {};
    const activeId = ts.isMounted ? normalizeQuickTransportMountId(ts.activeMountId) : '';
    const packOn = Boolean(ts.packBeastEnabled);
    const activePackId = packOn
      ? normalizeQuickTransportMountId(ts.packBeastId || 'pack_donkey') || 'pack_donkey'
      : '';
    const donkeyActive = packOn && activePackId === 'pack_donkey';
    const camelActive = packOn && activePackId === 'bactrian_pack_camel';
    const packHired = ts.packBeastHired !== false;

    const mountBtnsHtml = QUICK_TRANSPORT_MOUNTS_CATALOG.map((m) => {
      const isSelected = activeId === m.id;
      return `
        <button
          type="button"
          class="v15-mount-pill-btn ${isSelected ? 'is-active' : ''}"
          data-summon-mount="${escapeHtml(m.id)}"
          title="${escapeHtml(m.labelZh)}：${escapeHtml(m.summaryZh)}${isSelected ? '（再次点击下马）' : ''}"
          aria-pressed="${isSelected ? 'true' : 'false'}"
        >
          <span>${escapeHtml(m.shortZh)}</span>
        </button>
      `;
    }).join('');

    return `
      <div class="v15-jt-head">
        <span>十二坐骑调遣与随行驮兽</span>
        <button type="button" class="v15-jt-stable-link" data-v11-trigger="mount" title="打开十二坐骑马厩 [B]" aria-label="十二坐骑马厩 [B]">马厩总览</button>
      </div>
      <div class="v15-jt-mounts-row" role="group" aria-label="一键召唤交通坐骑">
        ${mountBtnsHtml}
      </div>
      <div class="v16-pack-duo-grid" role="group" aria-label="一键切换随行伴走驮兽">
        <button
          type="button"
          class="v15-donkey-toggle-btn ${donkeyActive ? 'is-active' : ''}"
          data-toggle-pack-beast="pack_donkey"
          aria-pressed="${donkeyActive ? 'true' : 'false'}"
          aria-label="灰耳驮驴随行"
          title="切换灰耳驮驴随行伴走：队伍负重 +90kg，山地陡坡与泥泞野径免减速，跨城特产利润 +18%"
        >
          <span>${donkeyActive ? '驮驴随行' : '灰耳驮驴'}</span>
          <span class="v15-donkey-perk-note tabular-nums">+90kg 稳行</span>
        </button>
        <button
          type="button"
          class="v15-donkey-toggle-btn ${camelActive ? 'is-active' : ''}"
          data-toggle-pack-beast="bactrian_pack_camel"
          aria-pressed="${camelActive ? 'true' : 'false'}"
          aria-label="荒原双峰驼随行"
          title="切换荒原双峰行商驮驼随行伴走：队伍负重 +105kg，断层高原荒漠零减速，跨城跑商利润 +24%"
        >
          <span>${camelActive ? '双峰驼随行' : '荒原双峰驼'}</span>
          <span class="v15-donkey-perk-note tabular-nums">+105kg 耐旱</span>
        </button>
      </div>
      ${
        !packHired
          ? `
        <div class="v15-donkey-row">
          <button
            type="button"
            class="v15-hire-mini-btn"
            data-hire-transport-beast="pack_donkey"
            data-hire-cost="45"
            title="雇买灰耳行商驮驴归入车马编队"
          >
            <span>雇配驮驴</span>
          </button>
          <button
            type="button"
            class="v15-hire-mini-btn"
            data-hire-transport-beast="bactrian_pack_camel"
            data-hire-cost="64"
            title="雇买荒原双峰行商驮驼 (+105kg) 归入车马编队"
          >
            <span>雇配双峰驼</span>
          </button>
        </div>`
          : ''
      }
    `;
  }

  _renderJourneyTransportMicroBar() {
    const html = this._buildTransportQuickControlsHtml();
    if (this.els.journeyTransportMicroBar) {
      this.els.journeyTransportMicroBar.innerHTML = html;
    }
    const deckPop = this.els.actionDeck?.querySelector('[data-hook="deckTransportPopover"]');
    if (deckPop) {
      deckPop.innerHTML = html;
      deckPop.classList.toggle(
        'is-hidden',
        !this.state.transportPopoverOpen || Boolean(this.state.combatState?.active)
      );
    }
    const deckBtn = this.els.actionDeck?.querySelector('.v15-deck-transport-btn');
    if (deckBtn) {
      const ts = this.state.transportState || {};
      deckBtn.classList.toggle('is-active', Boolean(ts.isMounted || ts.packBeastEnabled));
      deckBtn.setAttribute('aria-expanded', this.state.transportPopoverOpen ? 'true' : 'false');
      const spans = deckBtn.querySelectorAll('span');
      for (const sp of spans) {
        if (!sp.classList.contains('v15-donkey-dot') && !sp.querySelector('svg')) {
          sp.textContent = this._getCompactTransportButtonLabel();
          break;
        }
      }
    }
  }

  toggleTransportQuickPopover(forceOpen) {
    const next = typeof forceOpen === 'boolean' ? forceOpen : !this.state.transportPopoverOpen;
    this.state.transportPopoverOpen = next;
    this._renderJourneyTransportMicroBar();
    return next;
  }

  closeTransportQuickPopover() {
    if (!this.state.transportPopoverOpen) return false;
    this.state.transportPopoverOpen = false;
    this._renderJourneyTransportMicroBar();
    return false;
  }

  _handleSummonMountAction(rawMountId, triggerEl = null) {
    const ts = this.state.transportState;
    const normId = normalizeQuickTransportMountId(rawMountId);
    const curId = ts.isMounted ? normalizeQuickTransportMountId(ts.activeMountId) : '';
    const shouldDismount = !normId || normId === curId;

    if (shouldDismount) {
      ts.isMounted = false;
      ts.isFlying = false;
      ts.activeMountId = '';
      ts.activeMountNameZh = '';
    } else {
      const spec = QUICK_TRANSPORT_MOUNTS_CATALOG.find((m) => m.id === normId);
      ts.isMounted = true;
      ts.activeMountId = normId;
      ts.activeMountNameZh = spec ? spec.labelZh : cleanText(rawMountId);
      if (normId !== 'royal_griffon') {
        ts.isFlying = false;
      }
    }

    this._renderJourneyTransportMicroBar();
    this.renderPartyStatusStrip();

    const payload = {
      mountId: shouldDismount ? 'dismount' : ts.activeMountId,
      rawMountId: String(rawMountId || ''),
      dismount: shouldDismount,
      isMounted: ts.isMounted,
      packBeastEnabled: ts.packBeastEnabled,
      source: triggerEl?.getAttribute?.('data-mount-source') || 'hud_quick_bar'
    };

    const fn =
      this.callbacks.onSummonMount ||
      this.callbacks.onSelectMount ||
      this.callbacks.onToggleMount;
    if (typeof fn === 'function') {
      fn(payload.mountId, payload);
    }
    return this.getTransportHudState();
  }

  _handleTogglePackBeastAction(beastId = 'pack_donkey', triggerEl = null) {
    const ts = this.state.transportState;
    const normBeastId =
      normalizeQuickTransportMountId(beastId || 'pack_donkey') ||
      cleanText(beastId || 'pack_donkey') ||
      'pack_donkey';
    const curPackId =
      normalizeQuickTransportMountId(ts.packBeastId || 'pack_donkey') || 'pack_donkey';
    const explicitAttr = triggerEl?.getAttribute?.('data-pack-enabled');
    const isSwitchingCompanion = Boolean(ts.packBeastEnabled && curPackId !== normBeastId);
    const nextEnabled =
      explicitAttr === '1' || explicitAttr === 'true'
        ? true
        : explicitAttr === '0' || explicitAttr === 'false'
          ? false
          : isSwitchingCompanion
            ? true
            : !ts.packBeastEnabled;

    const spec = PACK_COMPANION_SPECS_BY_ID[normBeastId] || PACK_DONKEY_COMPANION_SPEC;
    ts.packBeastId = normBeastId;
    ts.packBeastEnabled = nextEnabled;
    ts.slopeImmune = nextEnabled;
    ts.carryBonusKg = nextEnabled ? spec.carryBonusKg : ts.carryBonusKg;

    this._renderJourneyTransportMicroBar();
    this.renderPartyStatusStrip();

    const payload = {
      beastId: ts.packBeastId,
      enabled: nextEnabled,
      carryBonusKg: nextEnabled ? ts.carryBonusKg : 0,
      slopeImmune: nextEnabled
    };

    const fn = this.callbacks.onTogglePackBeast || this.callbacks.onSetPackBeastCompanion;
    if (typeof fn === 'function') {
      fn(nextEnabled, ts.packBeastId, payload);
    }
    return this.getTransportHudState();
  }

  _handleHireTransportBeastAction(beastId = 'pack_donkey', triggerEl = null) {
    const rawId = cleanText(beastId || 'pack_donkey') || 'pack_donkey';
    const targetBeastId = normalizeQuickTransportMountId(rawId) || rawId;
    const costGold = Number(triggerEl?.getAttribute?.('data-hire-cost') || 0);
    const source = cleanText(triggerEl?.getAttribute?.('data-hire-source') || 'hud');
    const payload = { beastId: targetBeastId, costGold, source };

    let hireAccepted = true;
    if (typeof this.callbacks.onHireTransportBeast === 'function') {
      const res = this.callbacks.onHireTransportBeast(targetBeastId, payload);
      if (res === false || (res && typeof res === 'object' && res.ok === false)) {
        hireAccepted = false;
      }
    }

    if (hireAccepted) {
      if (
        targetBeastId === 'pack_donkey' ||
        targetBeastId === 'caravan_mule' ||
        targetBeastId === 'bactrian_pack_camel' ||
        targetBeastId === 'highland_draft_yak_ox'
      ) {
        const spec = PACK_COMPANION_SPECS_BY_ID[targetBeastId] || PACK_DONKEY_COMPANION_SPEC;
        this.state.transportState.packBeastHired = true;
        this.state.transportState.packBeastEnabled = true;
        this.state.transportState.packBeastId = targetBeastId;
        this.state.transportState.carryBonusKg = spec.carryBonusKg;
        this.state.transportState.slopeImmune = true;
      } else {
        const normMount = normalizeQuickTransportMountId(targetBeastId);
        if (normMount) {
          const mSpec = QUICK_TRANSPORT_MOUNTS_CATALOG.find((m) => m.id === normMount);
          this.state.transportState.isMounted = true;
          this.state.transportState.activeMountId = normMount;
          if (mSpec) this.state.transportState.activeMountNameZh = mSpec.labelZh;
        }
      }
      this._renderJourneyTransportMicroBar();
      this.renderPartyStatusStrip();
    }
    return hireAccepted;
  }

  /**
   * Synchronizes live mount, co-screen gray-eared pack donkey (+90kg / slope-immune),
   * and 4-tier road speed bonus state without main-screen clutter or DOM thrashing.
   */
  updateTransportAndRoadHud(snapshot = {}) {
    if (!snapshot || typeof snapshot !== 'object') return this.getTransportHudState();
    const ts = this.state.transportState;
    const prevMicroLine = formatTransportRoadMicroTag(ts);
    const prevMount = `${ts.isMounted}:${ts.activeMountId}:${ts.packBeastEnabled}:${ts.packBeastId}:${ts.packBeastHired}`;

    if (
      snapshot.activeMountId !== undefined ||
      snapshot.mountId !== undefined ||
      snapshot.selectedMountId !== undefined
    ) {
      const rawM = snapshot.activeMountId ?? snapshot.mountId ?? snapshot.selectedMountId;
      ts.activeMountId = normalizeQuickTransportMountId(rawM);
      if (snapshot.isMounted === undefined && snapshot.mounted === undefined) {
        ts.isMounted = Boolean(ts.activeMountId);
      }
    }
    if (snapshot.isMounted !== undefined || snapshot.mounted !== undefined) {
      ts.isMounted = Boolean(snapshot.isMounted ?? snapshot.mounted);
      if (!ts.isMounted) {
        ts.isFlying = false;
      }
    }
    if (snapshot.activeMountNameZh !== undefined || snapshot.mountNameZh !== undefined) {
      ts.activeMountNameZh = cleanText(snapshot.activeMountNameZh ?? snapshot.mountNameZh);
    }
    if (snapshot.isFlying !== undefined || snapshot.flying !== undefined) {
      ts.isFlying = Boolean(snapshot.isFlying ?? snapshot.flying);
    }
    if (
      snapshot.packBeastEnabled !== undefined ||
      snapshot.packCompanionEnabled !== undefined ||
      snapshot.packDonkeyActive !== undefined
    ) {
      ts.packBeastEnabled = Boolean(
        snapshot.packBeastEnabled ?? snapshot.packCompanionEnabled ?? snapshot.packDonkeyActive
      );
      ts.slopeImmune = ts.packBeastEnabled;
    }
    if (snapshot.packBeastHired !== undefined) {
      ts.packBeastHired = Boolean(snapshot.packBeastHired);
    }
    if (snapshot.packBeastId !== undefined || snapshot.packCompanionBeastId !== undefined) {
      const incomingPack = cleanText(snapshot.packBeastId ?? snapshot.packCompanionBeastId) || 'pack_donkey';
      ts.packBeastId = normalizeQuickTransportMountId(incomingPack) || incomingPack;
      if (snapshot.carryBonusKg === undefined && PACK_COMPANION_SPECS_BY_ID[ts.packBeastId]) {
        ts.carryBonusKg = PACK_COMPANION_SPECS_BY_ID[ts.packBeastId].carryBonusKg;
      }
    }
    if (typeof snapshot.carryBonusKg === 'number' && Number.isFinite(snapshot.carryBonusKg) && snapshot.carryBonusKg > 0) {
      ts.carryBonusKg = snapshot.carryBonusKg;
    }
    if (snapshot.roadTier !== undefined) {
      ts.roadTier = snapshot.roadTier;
    }
    if (snapshot.roadNameZh !== undefined || snapshot.roadLabelZh !== undefined) {
      ts.roadNameZh = cleanText(snapshot.roadNameZh ?? snapshot.roadLabelZh);
    }
    if (typeof snapshot.speedBonusPct === 'number' && Number.isFinite(snapshot.speedBonusPct)) {
      ts.speedBonusPct = snapshot.speedBonusPct;
    } else if (typeof snapshot.speedMultiplier === 'number' && snapshot.speedMultiplier > 1.01) {
      ts.speedBonusPct = Math.round((snapshot.speedMultiplier - 1.0) * 100);
    }
    if (snapshot.customStatusLineZh !== undefined || snapshot.bonusTextZh !== undefined) {
      ts.customStatusLineZh = cleanText(snapshot.customStatusLineZh ?? snapshot.bonusTextZh);
    }
    if (snapshot.showOffRoadTag !== undefined) {
      ts.showOffRoadTag = Boolean(snapshot.showOffRoadTag);
    }

    const nextMicroLine = formatTransportRoadMicroTag(ts);
    const nextMount = `${ts.isMounted}:${ts.activeMountId}:${ts.packBeastEnabled}:${ts.packBeastId}:${ts.packBeastHired}`;

    if (nextMount !== prevMount) {
      this._renderJourneyTransportMicroBar();
    }
    if (nextMicroLine !== prevMicroLine || nextMount !== prevMount) {
      this.renderPartyStatusStrip();
    }
    return this.getTransportHudState();
  }

  syncTransportHudState(snapshot = {}) {
    return this.updateTransportAndRoadHud(snapshot);
  }

  getTransportHudState() {
    const ts = this.state.transportState || {};
    return {
      ...ts,
      roadMicroTagZh: formatTransportRoadMicroTag(ts)
    };
  }

  /**
   * Displays the non-blurred Cold-Iron & Dark-Gold Gothic warning plaque upon entering
   * or switching into one of the 5 Hostile Dark Faction Domains, holding for 3.2s before
   * softly fading out (and smoothly retracting immediately upon returning to peaceful plains).
   */
  showHostileTerritoryBanner(domainInfo, options = {}) {
    const banner = this.els.hostileTerritoryBanner;
    const titleEl = this.els.hostileBannerTitle;
    const subEl = this.els.hostileBannerSub;
    if (!banner || !titleEl || !subEl) return null;

    const resolved = resolveHostileTerritoryBannerMeta(domainInfo);
    if (!resolved) {
      this.hideHostileTerritoryBanner(Boolean(options.immediate));
      return null;
    }

    const forceShow = Boolean(options.force ?? domainInfo?.force);
    if (!forceShow && this.state.activeHostileDomainKey === resolved.domainKey) {
      return resolved;
    }
    this.state.activeHostileDomainKey = resolved.domainKey;

    if (this._hostileBannerTimer) {
      clearTimeout(this._hostileBannerTimer);
      this._hostileBannerTimer = null;
    }
    if (this._hostileBannerFadeTimer) {
      clearTimeout(this._hostileBannerFadeTimer);
      this._hostileBannerFadeTimer = null;
    }

    banner.style.setProperty('--hostile-accent', resolved.accentHex || '#cf3c20');
    titleEl.textContent = cleanText(resolved.titleZh);
    subEl.textContent = cleanText(resolved.subtitleZh);

    banner.classList.remove('is-hidden', 'is-fading-out');
    if (this.els.neutralEnclaveBanner && !this.els.neutralEnclaveBanner.classList.contains('is-hidden')) {
      this.els.neutralEnclaveBanner.classList.add('is-below-hostile');
    }

    const holdMs = Math.max(
      900,
      Number(options.durationMs ?? domainInfo?.durationMs ?? 3200) || 3200
    );
    this._hostileBannerTimer = setTimeout(() => {
      banner.classList.add('is-fading-out');
      this._hostileBannerFadeTimer = setTimeout(() => {
        banner.classList.add('is-hidden');
        banner.classList.remove('is-fading-out');
      }, 390);
    }, holdMs);

    return resolved;
  }

  hideHostileTerritoryBanner(immediate = false) {
    this.state.activeHostileDomainKey = '';
    const banner = this.els.hostileTerritoryBanner;
    if (this._hostileBannerTimer) {
      clearTimeout(this._hostileBannerTimer);
      this._hostileBannerTimer = null;
    }
    if (this._hostileBannerFadeTimer) {
      clearTimeout(this._hostileBannerFadeTimer);
      this._hostileBannerFadeTimer = null;
    }
    if (!banner || banner.classList.contains('is-hidden')) return this;

    if (immediate) {
      banner.classList.add('is-hidden');
      banner.classList.remove('is-fading-out');
      return this;
    }

    banner.classList.add('is-fading-out');
    this._hostileBannerFadeTimer = setTimeout(() => {
      banner.classList.add('is-hidden');
      banner.classList.remove('is-fading-out');
    }, 360);
    return this;
  }

  syncHostileTerritoryPresence(domainInfo) {
    const res = this.showHostileTerritoryBanner(domainInfo, { force: false });
    const meta = resolveHostileTerritoryBannerMeta(domainInfo);
    if (meta) {
      this.updateFactionPatrolEncounterAlert({
        stance: 'hostile',
        factionId: meta.factionId,
        titleZh: `${meta.titleZh.split('|')[0].trim()}混编巡逻队`,
        subtitleZh: '前锋重盾与远程斥候沿暗域边界布防，留意高低差与火油掩体',
        distanceMeters: Number(domainInfo?.distanceMeters || 28)
      });
      this._autoRefreshRegionalEcologyFromHudState({ hostileFactionId: meta.factionId });
    } else if (this.state.factionPatrolAlertState?.stance === 'hostile') {
      this.clearFactionPatrolEncounterAlert();
      this._autoRefreshRegionalEcologyFromHudState({ hostileFactionId: '' });
    }
    return res;
  }

  /**
   * Displays the warm Antique-Bronze & Aged-Parchment plaque upon entering any of the
   * 6 Neutral Factions' enclaves or outskirts territory zones, visually distinct from
   * and strictly non-overlapping with `.v15-hostile-gothic-banner`.
   */
  showNeutralEnclaveBanner(enclaveInfo, options = {}) {
    const banner = this.els.neutralEnclaveBanner;
    const titleEl = this.els.neutralBannerTitle;
    const subEl = this.els.neutralBannerSub;
    const pactEl = this.els.neutralBannerPactTag;
    if (!banner || !titleEl || !subEl) return null;

    const resolved = resolveNeutralEnclaveBannerMeta(enclaveInfo);
    if (!resolved) {
      this.hideNeutralEnclaveBanner(Boolean(options.immediate));
      return null;
    }

    const forceShow = Boolean(options.force ?? enclaveInfo?.force);
    if (!forceShow && this.state.activeNeutralEnclaveKey === resolved.enclaveKey) {
      return resolved;
    }
    this.state.activeNeutralEnclaveKey = resolved.enclaveKey;

    if (this._neutralBannerTimer) {
      clearTimeout(this._neutralBannerTimer);
      this._neutralBannerTimer = null;
    }
    if (this._neutralBannerFadeTimer) {
      clearTimeout(this._neutralBannerFadeTimer);
      this._neutralBannerFadeTimer = null;
    }

    const hostileVisible = Boolean(
      this.els.hostileTerritoryBanner &&
        !this.els.hostileTerritoryBanner.classList.contains('is-hidden')
    );
    if (hostileVisible && options.keepHostileBanner !== true) {
      this.hideHostileTerritoryBanner(true);
      banner.classList.remove('is-below-hostile');
    } else {
      banner.classList.toggle('is-below-hostile', hostileVisible);
    }

    banner.style.setProperty('--neutral-enclave-accent', resolved.accentHex || '#c29352');
    if (pactEl) pactEl.textContent = cleanText(resolved.pactBadgeZh);
    titleEl.textContent = cleanText(resolved.titleZh);
    subEl.textContent = cleanText(resolved.subtitleZh);

    banner.classList.remove('is-hidden', 'is-fading-out');

    const holdMs = Math.max(
      900,
      Number(options.durationMs ?? enclaveInfo?.durationMs ?? 3400) || 3400
    );
    this._neutralBannerTimer = setTimeout(() => {
      banner.classList.add('is-fading-out');
      this._neutralBannerFadeTimer = setTimeout(() => {
        banner.classList.add('is-hidden');
        banner.classList.remove('is-fading-out', 'is-below-hostile');
      }, 370);
    }, holdMs);

    return resolved;
  }

  hideNeutralEnclaveBanner(immediate = false) {
    this.state.activeNeutralEnclaveKey = '';
    const banner = this.els.neutralEnclaveBanner;
    if (this._neutralBannerTimer) {
      clearTimeout(this._neutralBannerTimer);
      this._neutralBannerTimer = null;
    }
    if (this._neutralBannerFadeTimer) {
      clearTimeout(this._neutralBannerFadeTimer);
      this._neutralBannerFadeTimer = null;
    }
    if (!banner || banner.classList.contains('is-hidden')) return this;

    if (immediate) {
      banner.classList.add('is-hidden');
      banner.classList.remove('is-fading-out', 'is-below-hostile');
      return this;
    }

    banner.classList.add('is-fading-out');
    this._neutralBannerFadeTimer = setTimeout(() => {
      banner.classList.add('is-hidden');
      banner.classList.remove('is-fading-out', 'is-below-hostile');
    }, 350);
    return this;
  }

  syncNeutralEnclavePresence(enclaveInfo) {
    const res = this.showNeutralEnclaveBanner(enclaveInfo, { force: false });
    const meta = resolveNeutralEnclaveBannerMeta(enclaveInfo);
    if (meta) {
      this.updateFactionPatrolEncounterAlert({
        stance: 'neutral',
        factionId: meta.factionId,
        titleZh: `${meta.titleZh.split('|')[0].trim()}停战巡护`,
        subtitleZh: '盟邦界内禁绝私斗，可按 [F] 互市补给或雇配双峰商驼',
        distanceMeters: Number(enclaveInfo?.distanceMeters || 14)
      });
      this._autoRefreshRegionalEcologyFromHudState({
        regionNameZh: meta.titleZh.split('|')[0].trim(),
        neutralFactionId: meta.factionId
      });
    } else if (this.state.factionPatrolAlertState?.stance === 'neutral') {
      this.clearFactionPatrolEncounterAlert();
      this._autoRefreshRegionalEcologyFromHudState({ neutralFactionId: '' });
    }
    return res;
  }

  /**
   * Updates concise proximity context interaction chips above the compact bottom bar:
   * - Wild horse / meadow donkey / cliff griffon -> [投喂驯服] -> onTameWildCreature
   * - Highway merchant wagon / pack-donkey peddler -> [招手行商 / 雇买车马] -> onHailRoadConvoy
   */
  /**
   * V19 R3-03: Physical 3D World Place [F] Contextual Interaction Prompt (bottom: 104px, <= 3.8m)
   * Supports shopkeepers, travelling peddlers, blacksmith anvils, tavern stoves / campfires,
   * guild front desks, shopfront [招租木牌], indoor [铁皮钱箱], harbor [船坞港务官 / 停泊帆船], and wild critters.
   */
  updateContextualPlacePrompt(placeContext = null) {
    const bar = this.els.proximityContextBar;
    this._proximityPayloadById.clear();
    const rawItems = [];

    if (Array.isArray(placeContext)) {
      for (const it of placeContext) {
        if (it && typeof it === 'object') rawItems.push(it);
      }
    } else if (placeContext && typeof placeContext === 'object') {
      if (placeContext.active === false || placeContext.visible === false) {
        rawItems.length = 0;
      } else {
        if (placeContext.place) rawItems.push(placeContext.place);
        if (placeContext.wildCreature) rawItems.push({ ...placeContext.wildCreature, kind: 'tame' });
        if (placeContext.roadConvoy || placeContext.caravan) {
          rawItems.push({ ...(placeContext.roadConvoy || placeContext.caravan), kind: 'convoy' });
        }
        if (
          !placeContext.place &&
          !placeContext.wildCreature &&
          !placeContext.roadConvoy &&
          !placeContext.caravan
        ) {
          rawItems.push(placeContext);
        }
      }
    }

    const prompts = [];
    for (let i = 0; i < rawItems.length; i += 1) {
      const raw = rawItems[i];
      if (!raw || raw.active === false || raw.visible === false) continue;
      const distVal = Number(raw.distanceMeters ?? raw.distance ?? raw.dist);
      const defaultRadius = DIEGETIC_TAILOR_INTERACTION_RADIUS_M;
      const maxDist = Math.min(
        DIEGETIC_TAILOR_INTERACTION_RADIUS_M,
        Number(raw.maxDistanceM ?? raw.interactRadiusM ?? defaultRadius) || defaultRadius
      );
      if (Number.isFinite(distVal) && distVal > maxDist) {
        continue;
      }
      const normalized = this._normalizeContextualPlaceEntry(raw, i);
      if (normalized) prompts.push(normalized);
    }

    this.state.proximityPrompts = prompts;
    this.state.activeContextualPlace = prompts[0] || null;
    if (!bar) return prompts;

    if (prompts.length === 0 || this.state.combatState?.active) {
      bar.innerHTML = '';
      bar.classList.add('is-hidden');
      return prompts;
    }

    const primary = prompts[0];
    this.hidePlaceRequirementToast();
    this._proximityPayloadById.set(primary.promptId, primary);

    const extraAttrs =
      primary.actionType === 'tame-wild-creature'
        ? `data-tame-creature="${escapeHtml(primary.targetId)}"`
        : primary.actionType === 'hail-road-convoy'
          ? `data-hail-convoy="${escapeHtml(primary.targetId)}"`
          : '';

    bar.innerHTML = `
      <button
        type="button"
        class="v15-context-chip v19-place-prompt-pill"
        data-contextual-place-trigger="1"
        data-context-action="${escapeHtml(primary.actionType)}"
        data-place-category="${escapeHtml(primary.placeCategory)}"
        data-prompt-id="${escapeHtml(primary.promptId)}"
        aria-label="${escapeHtml(t('hud.interactPrompt', { label: resolveTerm(primary.promptBodyZh), key: 'F' }, `${resolveTerm(primary.promptBodyZh)} [F]`))}"
        ${extraAttrs}
      >
        ${renderVoxelIconImgHtml(primary.voxelIconId, 22, 'v19-place-voxel-icon')}
        <span class="v15-context-chip-key tabular-nums">[F]</span>
        <span class="v15-context-chip-action">${escapeHtml(resolveTerm(primary.promptBodyZh))}</span>
      </button>
    `;
    bar.classList.remove('is-hidden');
    this.syncBottomBarWidgetAvoidance();
    return prompts;
  }

  updateContextualPlacePromptPill(placeContext = null) {
    return this.updateContextualPlacePrompt(placeContext);
  }

  clearContextualPlacePrompt() {
    return this.updateContextualPlacePrompt(null);
  }

  getContextualPlacePromptState() {
    return this.state.activeContextualPlace ? { ...this.state.activeContextualPlace } : null;
  }

  updateProximityContextPrompts(context = null) {
    return this.updateContextualPlacePrompt(context);
  }

  setNearbyInteractionContext(context = null) {
    return this.updateContextualPlacePrompt(context);
  }

  clearProximityContextPrompts() {
    return this.updateContextualPlacePrompt(null);
  }

  _normalizeContextualPlaceEntry(raw = {}, idx = 0) {
    const kindStr = String(
      raw.placeType || raw.kind || raw.type || raw.serviceType || raw.interactionType || raw.role || ''
    ).toLowerCase();
    const hay = `${kindStr} ${raw.id || ''} ${raw.nameZh || ''} ${raw.name || ''} ${raw.titleZh || ''} ${raw.promptZh || ''} ${raw.labelZh || ''}`.toLowerCase();
    const targetId = cleanText(
      raw.id || raw.placeId || raw.entityId || raw.convoyId || raw.creatureId || raw.speciesId || `place_${idx}`
    );

    let placeCategory = 'generic';
    let actionType = 'interact-place';
    let voxelIconId = 'furn_oak_shop_counter';
    let defaultBodyZh = '实地交互';

    if (
      raw.speciesId ||
      kindStr.includes('tame') ||
      kindStr.includes('wild') ||
      kindStr.includes('critter') ||
      hay.includes('投喂') ||
      hay.includes('驯服')
    ) {
      const legacyTame = this._normalizeTamePromptEntry(raw, idx);
      placeCategory = 'tame';
      actionType = 'tame-wild-creature';
      const petIcon = resolveItemOrDishToVoxelIconId(raw.speciesId || raw.nameZh || '');
      voxelIconId = petIcon && petIcon.startsWith('pet_') ? petIcon : 'item_pet_taming_jerky';
      defaultBodyZh = `投喂${legacyTame.targetNameZh}`;
    } else if (
      raw.convoyId ||
      kindStr.includes('peddler') ||
      kindStr.includes('convoy') ||
      kindStr.includes('caravan') ||
      kindStr.includes('hail') ||
      hay.includes('货郎') ||
      hay.includes('行商') ||
      hay.includes('驼铃')
    ) {
      const legacyConvoy = this._normalizeConvoyPromptEntry(raw, idx);
      placeCategory = 'convoy';
      actionType = 'hail-road-convoy';
      voxelIconId = hay.includes('货郎') ? 'tool_merchant_balance_scales' : 'furn_caravan_covered_wagon';
      const npcName = cleanText(raw.nameZh || raw.npcNameZh || (hay.includes('货郎') ? '老货郎' : legacyConvoy.targetNameZh));
      defaultBodyZh = `与${npcName}交易`;
    } else if (
      kindStr.includes('rent') ||
      kindStr.includes('lease') ||
      hay.includes('招租')
    ) {
      placeCategory = 'rent_sign';
      actionType = 'inspect-rent-sign';
      voxelIconId = 'furn_for_rent_wooden_sign';
      const signName = cleanText(raw.nameZh || raw.buildingNameZh || '街角小铺招租牌');
      defaultBodyZh = signName.includes('招租') ? `查看${signName}` : `查看${signName}招租牌`;
    } else if (
      kindStr.includes('cashbox') ||
      kindStr.includes('strongbox') ||
      kindStr.includes('coffer') ||
      hay.includes('钱箱') ||
      hay.includes('账箱')
    ) {
      placeCategory = 'cashbox';
      actionType = 'open-iron-cashbox';
      voxelIconId = 'furn_ironbound_treasure_chest';
      const boxName = cleanText(raw.nameZh || '铁皮钱箱');
      defaultBodyZh = `开启${boxName}`;
    } else if (
      kindStr.includes('harbor') ||
      kindStr.includes('dock') ||
      kindStr.includes('port') ||
      kindStr.includes('ship') ||
      kindStr.includes('boat') ||
      kindStr.includes('embark') ||
      kindStr.includes('sail') ||
      hay.includes('港务') ||
      hay.includes('登船') ||
      hay.includes('出海') ||
      hay.includes('帆船')
    ) {
      placeCategory = 'harbor';
      actionType = 'embark-harbor-ship';
      voxelIconId = hay.includes('小舟') || hay.includes('渡船') || kindStr.includes('rowboat')
        ? 'ship_river_rowboat'
        : 'ship_brigantine_galleon';
      defaultBodyZh = hay.includes('港务')
        ? `与${cleanText(raw.nameZh || '船坞港务官')}调度出海`
        : '登船出海';
    } else if (
      kindStr.includes('tailoring_loom_bench') ||
      kindStr.includes('homestead_spinning_loom') ||
      kindStr.includes('leased_workshop_tailor_table') ||
      kindStr.includes('boutique_cutting_table') ||
      kindStr.includes('spinning_loom') ||
      kindStr.includes('tailor_loom') ||
      hay.includes('木纺车') ||
      hay.includes('纺车') ||
      hay.includes('裁剪台') ||
      hay.includes('裁衣案') ||
      hay.includes('织布机')
    ) {
      placeCategory = 'tailor_loom';
      actionType = 'open-tailor-loom-bench';
      voxelIconId = 'arm_archmage_robe';
      defaultBodyZh = '纺车裁衣案';
    } else if (
      kindStr.includes('dye_vat') ||
      kindStr.includes('dye_bench') ||
      kindStr.includes('dyeworks') ||
      kindStr.includes('dyeing') ||
      hay.includes('染布缸') ||
      hay.includes('石染缸') ||
      hay.includes('染缸') ||
      hay.includes('织染台') ||
      hay.includes('染坊')
    ) {
      placeCategory = 'dye_vat';
      actionType = 'open-stone-dye-vat';
      voxelIconId = 'tool_alchemy_mortar_pestle';
      defaultBodyZh = '石砌染布缸';
    } else if (
      kindStr.includes('boutique') ||
      kindStr.includes('silk_boutique') ||
      kindStr.includes('tailor') ||
      kindStr.includes('garment_shop') ||
      kindStr.includes('fashion_shop') ||
      hay.includes('成衣庄') ||
      hay.includes('绸缎庄') ||
      hay.includes('锦绣成衣') ||
      hay.includes('裁缝铺')
    ) {
      placeCategory = 'tailor_boutique';
      actionType = 'open-silk-boutique';
      voxelIconId = 'arm_archmage_robe';
      defaultBodyZh = '锦绣成衣庄';
    } else if (
      kindStr.includes('auction') ||
      hay.includes('拍卖行') ||
      hay.includes('拍卖台')
    ) {
      placeCategory = 'auction_house';
      actionType = 'open-royal-auction';
      voxelIconId = 'hud_crown_sovereign';
      defaultBodyZh = '皇家大拍卖行';
    } else if (
      kindStr.includes('luthier') ||
      kindStr.includes('music_shop') ||
      kindStr.includes('instrument_shop') ||
      kindStr.includes('concertina') ||
      hay.includes('天籁乐器') ||
      hay.includes('乐器坊') ||
      hay.includes('琴行') ||
      hay.includes('琴阁') ||
      hay.includes('琴帐')
    ) {
      placeCategory = 'luthier_music_shop';
      actionType = 'open-luthier-shop';
      voxelIconId = 'wpn_lute_instrument';
      defaultBodyZh = '天籁乐器坊';
    } else if (
      kindStr.includes('restaurant') ||
      kindStr.includes('banquet') ||
      kindStr.includes('dining_hall') ||
      hay.includes('大酒楼') ||
      hay.includes('迎宾') ||
      hay.includes('点菜') ||
      hay.includes('酒楼')
    ) {
      placeCategory = 'grand_restaurant';
      actionType = 'order-restaurant-banquet';
      voxelIconId = 'food_roast_boar_platter';
      defaultBodyZh = '迎宾大酒楼点菜';
    } else if (
      kindStr.includes('prison') ||
      kindStr.includes('jail') ||
      kindStr.includes('gaol') ||
      kindStr.includes('constabulary') ||
      hay.includes('治安牢狱') ||
      hay.includes('王城牢狱') ||
      hay.includes('牢狱') ||
      hay.includes('监牢')
    ) {
      placeCategory = 'city_prison';
      actionType = 'visit-city-prison';
      voxelIconId = 'arm_tower_kite_shield';
      defaultBodyZh = '王城治安牢狱';
    } else if (
      kindStr.includes('flower_shop') ||
      kindStr.includes('florist') ||
      hay.includes('鲜花铺') ||
      hay.includes('芬芳鲜花') ||
      hay.includes('花店') ||
      hay.includes('花坊')
    ) {
      placeCategory = 'flower_shop';
      actionType = 'open-flower-shop';
      voxelIconId = 'hud_spell_nature_vines';
      defaultBodyZh = '芬芳鲜花铺';
    } else if (
      kindStr.includes('pet_shop') ||
      kindStr.includes('menagerie') ||
      kindStr.includes('kennel') ||
      hay.includes('萌宠铺') ||
      hay.includes('百兽萌宠') ||
      hay.includes('宠物铺')
    ) {
      placeCategory = 'pet_shop';
      actionType = 'open-pet-emporium';
      voxelIconId = 'pet_tabby_cat';
      defaultBodyZh = '百兽萌宠铺';
    } else if (
      kindStr.includes('furniture_shop') ||
      kindStr.includes('cabinetmaker') ||
      kindStr.includes('carpentry_shop') ||
      hay.includes('巧匠家具') ||
      hay.includes('家具行') ||
      hay.includes('家具铺')
    ) {
      placeCategory = 'furniture_shop';
      actionType = 'open-furniture-emporium';
      voxelIconId = 'furn_oak_shop_counter';
      defaultBodyZh = '巧匠家具行';
    } else if (
      kindStr.includes('building_material') ||
      kindStr.includes('lumber_yard') ||
      kindStr.includes('stone_yard') ||
      kindStr.includes('masonry_timber') ||
      hay.includes('木石建材') ||
      hay.includes('建材行')
    ) {
      placeCategory = 'building_materials_yard';
      actionType = 'open-lumber-stone-yard';
      voxelIconId = 'tool_woodcutter_felling_axe';
      defaultBodyZh = '木石建材行';
    } else if (
      kindStr.includes('post_station') ||
      kindStr.includes('stagecoach') ||
      kindStr.includes('coach_station') ||
      kindStr.includes('carriage_relay') ||
      hay.includes('车马驿站') ||
      hay.includes('官道驿站') ||
      hay.includes('驿站')
    ) {
      placeCategory = 'coach_post_station';
      actionType = 'board-coach-station';
      voxelIconId = 'furn_caravan_covered_wagon';
      defaultBodyZh = '官道车马驿站';
    } else if (
      kindStr.includes('blast_furnace') ||
      kindStr.includes('smelter') ||
      kindStr.includes('smelting') ||
      kindStr.includes('foundry') ||
      hay.includes('冶金高炉') ||
      hay.includes('鼓风高炉') ||
      hay.includes('高炉')
    ) {
      placeCategory = 'blast_furnace';
      actionType = 'smelt-blast-furnace';
      voxelIconId = 'furn_blacksmith_iron_anvil';
      defaultBodyZh = '鼓风冶金高炉';
    } else if (
      kindStr.includes('alchemy') ||
      kindStr.includes('alembic') ||
      kindStr.includes('distill') ||
      hay.includes('炼药蒸馏') ||
      hay.includes('蒸馏台') ||
      hay.includes('炼金台')
    ) {
      placeCategory = 'alchemy_alembic';
      actionType = 'brew-alchemy-alembic';
      voxelIconId = 'tool_alchemy_mortar_pestle';
      defaultBodyZh = '青石炼药蒸馏台';
    } else if (
      kindStr.includes('ore_vein') ||
      kindStr.includes('mine_vein') ||
      kindStr.includes('mineral_vein') ||
      kindStr.includes('mining_node') ||
      hay.includes('采掘矿脉') ||
      hay.includes('挥镐采掘') ||
      hay.includes('矿脉')
    ) {
      placeCategory = 'ore_vein';
      actionType = 'mine-ore-vein';
      voxelIconId = 'tool_iron_pickaxe';
      defaultBodyZh = '挥镐采掘矿脉';
    } else if (
      kindStr.includes('anvil') ||
      kindStr.includes('smithy') ||
      kindStr.includes('blacksmith') ||
      kindStr.includes('forge') ||
      hay.includes('铁匠') ||
      hay.includes('铁砧') ||
      hay.includes('锻炉')
    ) {
      placeCategory = 'smithy';
      actionType = 'use-blacksmith-anvil';
      voxelIconId = 'furn_blacksmith_iron_anvil';
      defaultBodyZh = `借${cleanText(raw.nameZh || '铁匠砧')}锻造淬火`;
    } else if (
      kindStr.includes('cook') ||
      kindStr.includes('campfire') ||
      kindStr.includes('stove') ||
      kindStr.includes('hearth') ||
      kindStr.includes('cauldron') ||
      hay.includes('篝火') ||
      hay.includes('灶台') ||
      hay.includes('铁锅') ||
      hay.includes('做饭')
    ) {
      placeCategory = 'cooking';
      actionType = 'use-cooking-hearth';
      voxelIconId = hay.includes('铁锅') ? 'food_scorpion_mushroom_hotpot' : 'furn_cooking_iron_hearth';
      defaultBodyZh = `借${cleanText(raw.nameZh || '篝火铁锅')}做饭`;
    } else if (
      kindStr.includes('guild') ||
      kindStr.includes('bounty') ||
      hay.includes('公会')
    ) {
      placeCategory = 'guild';
      actionType = 'open-guild-counter';
      voxelIconId = 'item_guild_plaque_a';
      defaultBodyZh = `在${cleanText(raw.nameZh || '公会前台')}接洽委托`;
    } else if (
      kindStr.includes('shop') ||
      kindStr.includes('store') ||
      kindStr.includes('merchant') ||
      kindStr.includes('vendor') ||
      kindStr.includes('trade') ||
      hay.includes('掌柜') ||
      hay.includes('杂货') ||
      hay.includes('商铺')
    ) {
      placeCategory = 'shop';
      actionType = 'trade-shopkeeper';
      voxelIconId = 'furn_oak_shop_counter';
      defaultBodyZh = `与${cleanText(raw.nameZh || '杂货掌柜')}交易`;
    } else {
      voxelIconId = resolveItemOrDishToVoxelIconId(raw.voxelIconId || raw.icon || raw.nameZh || 'furn_oak_shop_counter');
      defaultBodyZh = cleanText(raw.actionLabelZh || raw.nameZh || '实地交互');
    }

    if (raw.voxelIconId) {
      voxelIconId = resolveItemOrDishToVoxelIconId(raw.voxelIconId);
    }

    const explicitPrompt = cleanText(raw.promptZh || raw.promptTextZh || raw.actionPromptZh || '');
    const rawPromptBody = (explicitPrompt || defaultBodyZh)
      .replace(/^\[\s*F\s*\]\s*/i, '')
      .trim();
    const promptBodyZh = Array.from(rawPromptBody).slice(0, 12).join('');

    return {
      promptId: `place_${idx}_${targetId}`,
      placeCategory,
      actionType,
      targetId,
      voxelIconId,
      promptBodyZh,
      fullPromptZh: `[F] ${promptBodyZh}`,
      distanceMeters: Number.isFinite(Number(raw.distanceMeters ?? raw.distance ?? raw.dist))
        ? Number(raw.distanceMeters ?? raw.distance ?? raw.dist)
        : 1.8,
      payload: raw
    };
  }

  triggerContextualPlaceInteraction(promptId = '') {
    const entry =
      (promptId && this._proximityPayloadById.get(promptId)) ||
      this.state.activeContextualPlace ||
      this.state.proximityPrompts?.[0] ||
      null;
    if (!entry) return null;

    const raw = entry.payload || {};
    if (typeof raw.onInteract === 'function') {
      raw.onInteract(raw, entry);
      return entry;
    }
    if (typeof this.callbacks.onContextualPlaceInteract === 'function') {
      const handled = this.callbacks.onContextualPlaceInteract(entry, raw);
      if (handled === true) return entry;
    }

    switch (entry.placeCategory) {
      case 'tame':
        if (typeof this.callbacks.onTameWildCreature === 'function') {
          this.callbacks.onTameWildCreature(raw, entry.targetId);
        }
        break;
      case 'convoy':
        if (typeof this.callbacks.onHailRoadConvoy === 'function') {
          this.callbacks.onHailRoadConvoy(raw, entry.targetId);
        } else {
          this._dispatchV10ToolbarTrigger('trade', { bypassPlaceCheck: true });
        }
        break;
      case 'shop':
        this._dispatchV10ToolbarTrigger('trade', { bypassPlaceCheck: true });
        break;
      case 'guild':
        this._dispatchV10ToolbarTrigger('guild', { bypassPlaceCheck: true });
        break;
      case 'cooking':
        this._dispatchV10ToolbarTrigger('cooking', { bypassPlaceCheck: true });
        break;
      case 'smithy':
        this.state.atPhysicalSmithyAnvil = true;
        this.state.inventorySubTab = 'workshop';
        if (typeof this.callbacks.onOpenSmithy === 'function') {
          this.callbacks.onOpenSmithy(raw, entry);
        } else {
          this.openCodex('smithing', this.state.codexData);
        }
        break;
      case 'rent_sign':
        if (typeof this.callbacks.onInspectRentSign === 'function') {
          this.callbacks.onInspectRentSign(raw, entry);
        } else if (typeof this.callbacks.onRentProperty === 'function') {
          this.callbacks.onRentProperty(raw, entry);
        }
        break;
      case 'cashbox':
        if (typeof this.callbacks.onOpenCashbox === 'function') {
          this.callbacks.onOpenCashbox(raw, entry);
        } else if (typeof this.callbacks.onCollectShopRevenue === 'function') {
          this.callbacks.onCollectShopRevenue(raw, entry);
        }
        break;
      case 'harbor':
        if (typeof this.callbacks.onEmbarkShip === 'function') {
          this.callbacks.onEmbarkShip(raw, entry);
        } else if (typeof this.callbacks.onTalkHarborMaster === 'function') {
          this.callbacks.onTalkHarborMaster(raw, entry);
        }
        break;
      case 'tailor_boutique':
        if (typeof this.callbacks.onOpenSilkBoutique === 'function') {
          this.callbacks.onOpenSilkBoutique(raw, entry);
        } else {
          this.openPhysicalBoutiqueAndDyeBenchModal({
            venueMode: 'boutique',
            anchorType: raw.anchorType || 'tailor_boutique_counter',
            distanceM: entry.distanceMeters,
            venueNameZh: entry.promptBodyZh || '锦绣成衣庄'
          });
        }
        break;
      case 'tailor_loom':
        if (typeof this.callbacks.onOpenTailorLoomBench === 'function') {
          this.callbacks.onOpenTailorLoomBench(raw, entry);
        } else {
          this.openPhysicalBoutiqueAndDyeBenchModal({
            venueMode: 'tailor_loom',
            anchorType: raw.anchorType || 'tailoring_loom_bench',
            distanceM: entry.distanceMeters,
            venueNameZh: entry.promptBodyZh || '纺车与成衣裁剪台'
          });
        }
        break;
      case 'dye_vat':
        if (typeof this.callbacks.onOpenDyeVat === 'function') {
          this.callbacks.onOpenDyeVat(raw, entry);
        } else {
          this.openPhysicalBoutiqueAndDyeBenchModal({
            venueMode: 'dye_vat',
            anchorType: raw.anchorType || 'stone_dye_vat',
            distanceM: entry.distanceMeters,
            venueNameZh: entry.promptBodyZh || '石砌染布缸'
          });
        }
        break;
      case 'auction_house':
        if (typeof this.callbacks.onOpenRoyalAuction === 'function') {
          this.callbacks.onOpenRoyalAuction(raw, entry);
        }
        break;
      case 'luthier_music_shop':
        if (typeof this.callbacks.onOpenLuthierShop === 'function') {
          this.callbacks.onOpenLuthierShop(raw, entry);
        }
        break;
      case 'grand_restaurant':
        if (typeof this.callbacks.onOpenRestaurantMenu === 'function') {
          this.callbacks.onOpenRestaurantMenu(raw, entry);
        }
        break;
      case 'city_prison':
        if (typeof this.callbacks.onVisitCityPrison === 'function') {
          this.callbacks.onVisitCityPrison(raw, entry);
        }
        break;
      case 'flower_shop':
        if (typeof this.callbacks.onOpenFlowerShop === 'function') {
          this.callbacks.onOpenFlowerShop(raw, entry);
        }
        break;
      case 'pet_shop':
        if (typeof this.callbacks.onOpenPetShop === 'function') {
          this.callbacks.onOpenPetShop(raw, entry);
        }
        break;
      case 'furniture_shop':
        if (typeof this.callbacks.onOpenFurnitureShop === 'function') {
          this.callbacks.onOpenFurnitureShop(raw, entry);
        }
        break;
      case 'building_materials_yard':
        if (typeof this.callbacks.onOpenMaterialsYard === 'function') {
          this.callbacks.onOpenMaterialsYard(raw, entry);
        }
        break;
      case 'coach_post_station':
        if (typeof this.callbacks.onOpenCoachStation === 'function') {
          this.callbacks.onOpenCoachStation(raw, entry);
        }
        break;
      case 'blast_furnace':
        if (typeof this.callbacks.onOpenBlastFurnace === 'function') {
          this.callbacks.onOpenBlastFurnace(raw, entry);
        }
        break;
      case 'alchemy_alembic':
        if (typeof this.callbacks.onOpenAlchemyBench === 'function') {
          this.callbacks.onOpenAlchemyBench(raw, entry);
        }
        break;
      case 'ore_vein':
        if (typeof this.callbacks.onMineOreVein === 'function') {
          this.callbacks.onMineOreVein(raw, entry);
        }
        break;
      default:
        break;
    }
    return entry;
  }

  _handleContextualPlaceChipClick(triggerEl) {
    const promptId = triggerEl?.getAttribute?.('data-prompt-id') || '';
    return this.triggerContextualPlaceInteraction(promptId);
  }

  _normalizeTamePromptEntry(raw, idx = 0) {
    const targetId = cleanText(raw.id || raw.entityId || raw.creatureId || raw.speciesId || `wild_${idx}`);
    const species = String(raw.speciesId || raw.creatureId || raw.archetypeId || '').toLowerCase();
    let fallbackName = '野生小动物';
    if (species.includes('camel') || species.includes('驼')) fallbackName = '荒原双峰野驼';
    else if (species.includes('courser') || species.includes('steppe') || species.includes('追风')) fallbackName = '草原追风驹';
    else if (species.includes('donkey') || species.includes('驴')) fallbackName = '草甸灰耳驴';
    else if (species.includes('griffon') || species.includes('狮鹫')) fallbackName = '高崖狮鹫';
    else if (species.includes('stag') || species.includes('鹿')) fallbackName = '圣林牡鹿';
    const targetNameZh = cleanText(raw.nameZh || raw.name || raw.labelZh || fallbackName);
    return {
      promptId: `tame_${idx}_${targetId}`,
      actionType: 'tame-wild-creature',
      targetId,
      targetNameZh,
      actionLabelZh: cleanText(raw.actionLabelZh || '投喂驯服'),
      payload: raw
    };
  }

  _normalizeConvoyPromptEntry(raw, idx = 0) {
    const targetId = cleanText(raw.id || raw.convoyId || raw.caravanId || `convoy_${idx}`);
    const role = String(raw.role || raw.kind || raw.archetypeId || '').toLowerCase();
    const fallbackName =
      role.includes('camel') || role.includes('驼')
        ? '双峰驼商帮'
        : role.includes('donkey') || role.includes('peddler') || role.includes('货郎')
          ? '老货郎'
          : '行商车队';
    const targetNameZh = cleanText(raw.nameZh || raw.name || raw.titleZh || fallbackName);
    return {
      promptId: `convoy_${idx}_${targetId}`,
      actionType: 'hail-road-convoy',
      targetId,
      targetNameZh,
      actionLabelZh: cleanText(raw.actionLabelZh || `与${targetNameZh}交易`),
      payload: raw
    };
  }

  _handleTameWildCreatureAction(triggerEl) {
    return this._handleContextualPlaceChipClick(triggerEl);
  }

  _handleHailRoadConvoyAction(triggerEl) {
    return this._handleContextualPlaceChipClick(triggerEl);
  }

  _extractAtlasFlyoverPayload(el, isFastGoto = false) {
    const fx = Number(
      el.getAttribute('data-atlas-focus-x') ??
        el.getAttribute('data-fly-x') ??
        el.getAttribute('data-wx') ??
        0
    );
    const rawFy =
      el.getAttribute('data-atlas-focus-y') ??
      el.getAttribute('data-fly-y') ??
      el.getAttribute('data-wy');
    const fy = rawFy !== null && rawFy !== '' ? Number(rawFy) : undefined;
    const fz = Number(
      el.getAttribute('data-atlas-focus-z') ??
        el.getAttribute('data-fly-z') ??
        el.getAttribute('data-wz') ??
        0
    );
    const scale = cleanText(
      el.getAttribute('data-atlas-scale') || el.getAttribute('data-settlement-scale') || ''
    );
    const morphologyId = cleanText(
      el.getAttribute('data-atlas-morphology') ||
        el.getAttribute('data-atlas-morphology-fly') ||
        el.getAttribute('data-urban-plan') ||
        ''
    );
    const planningTier = cleanText(el.getAttribute('data-planning-tier') || '');
    const landformType = cleanText(
      el.getAttribute('data-atlas-landform') ||
        el.getAttribute('data-atlas-landform-fly') ||
        el.getAttribute('data-landform-type') ||
        ''
    );
    const domainId = cleanText(
      el.getAttribute('data-atlas-domain') ||
        el.getAttribute('data-atlas-domain-fly') ||
        el.getAttribute('data-faction-id') ||
        ''
    );
    const regionId = cleanText(el.getAttribute('data-region-id') || '');
    const rawDist = el.getAttribute('data-atlas-distance');
    const cameraDistance =
      rawDist !== null && rawDist !== '' && Number.isFinite(Number(rawDist))
        ? Number(rawDist)
        : undefined;
    const title = cleanText(
      el.getAttribute('data-focus-title') ||
        el.getAttribute('data-atlas-tip-title') ||
        morphologyId ||
        landformType ||
        regionId ||
        '选定舆图地标'
    );

    return {
      x: Number.isFinite(fx) ? fx : 0,
      y: Number.isFinite(fy) ? fy : undefined,
      z: Number.isFinite(fz) ? fz : 0,
      scale,
      morphologyId,
      urbanPlanId: morphologyId,
      planningTier,
      landformType,
      domainId,
      factionId: domainId,
      regionId,
      cameraDistance,
      title,
      isFastGoto: Boolean(isFastGoto)
    };
  }

  /**
   * Executes a Grand Cartographic Atlas cross-mountain-sea landform or 8-urban-morphology
   * one-click camera flyover, closing the Codex cleanly and forwarding rich spatial context.
   */
  setMacroWorld(macroWorld = null) {
    this.macroWorld = macroWorld || null;
    if (this.v11Panels && typeof this.v11Panels.setMacroWorld === 'function') {
      this.v11Panels.setMacroWorld(this.macroWorld);
    }
    this._renderJourneyQuickTourBar();
    return this;
  }

  getWorldTourPresets(macroWorld = null) {
    return resolveWorldTourPresets(macroWorld || this.macroWorld);
  }

  _renderJourneyQuickTourBar() {
    const host = this.els.journeyQuickTourBar;
    if (!host) return;
    const presets = this.getWorldTourPresets();
    const chipsHtml = presets
      .map(
        (p) => `
          <button
            type="button"
            class="v15-quick-tour-chip"
            data-quick-tour-id="${escapeHtml(p.id)}"
            data-fly-x="${Number(p.x).toFixed(1)}"
            data-fly-y="${Number(p.y).toFixed(1)}"
            data-fly-z="${Number(p.z).toFixed(1)}"
            title="${escapeHtml(p.titleZh)} (${Math.round(p.x)}m, ${Math.round(p.z)}m)"
          >
            <span>${escapeHtml(p.labelZh)}</span>
          </button>
        `
      )
      .join('');
    host.innerHTML = `
      <div class="v15-quick-tour-head">山海地貌与王都巡览直达</div>
      <div class="v15-quick-tour-grid" role="group" aria-label="快捷镜头巡览预设">${chipsHtml}</div>
    `;
  }

  triggerQuickLandmarkTour(presetIdOrTarget, extraCallbacks = {}) {
    const presets = this.getWorldTourPresets();
    let target = null;
    if (typeof presetIdOrTarget === 'string') {
      const key = presetIdOrTarget.trim();
      target =
        presets.find((p) => p.id === key || p.settlementId === key || p.domainId === key || p.factionId === key || p.enclaveId === key || p.neutralFactionId === key) ||
        presets[0];
    } else if (presetIdOrTarget && typeof presetIdOrTarget === 'object') {
      target = presetIdOrTarget;
    }
    if (!target) return null;
    return this.triggerAtlasCameraFlyover(
      {
        ...target,
        title: target.title || target.titleZh || target.labelZh
      },
      extraCallbacks
    );
  }


  /* ==========================================================================
   * V17 (W11-09): ZERO-BLUR TACTICAL SITUATION BADGES, REGIONAL DAY/NIGHT
   * CULTURAL ECOLOGY BRIEFING & FACTION PATROL ENCOUNTER ALERT STRIP
   * ========================================================================== */

  updateTacticalAdvantageBadges(tacticalData = null) {
    const rail = this.els.tacticalSituationBadgeStrip;
    if (!tacticalData) {
      this.state.tacticalBadgesState.visible = false;
      if (rail) {
        rail.classList.add('is-hidden');
        rail.innerHTML = '';
      }
      return this.state.tacticalBadgesState;
    }

    const elevDelta = Number(
      tacticalData.elevationDeltaMeters ??
        tacticalData.deltaY ??
        (tacticalData.highGround ? 2.6 : tacticalData.lowGround ? -2.6 : 0)
    ) || 0;

    let elevationLabelZh = cleanText(tacticalData.elevationLabelZh || '');
    let elevationTone = 'brass';
    if (!elevationLabelZh) {
      if (elevDelta >= 2.0 || tacticalData.highGround === true) {
        elevationLabelZh = `居高临下 +2 (${elevDelta >= 0 ? '+' : ''}${elevDelta.toFixed(1)}m)`;
        elevationTone = 'gold';
      } else if (elevDelta <= -2.0 || tacticalData.lowGround === true) {
        elevationLabelZh = `仰攻低地 -2 (${elevDelta.toFixed(1)}m)`;
        elevationTone = 'crimson';
      } else {
        elevationLabelZh = '平地交锋 ±0';
        elevationTone = 'brass';
      }
    } else if (elevationLabelZh.includes('+2') || elevationLabelZh.includes('高地')) {
      elevationTone = 'gold';
    } else if (elevationLabelZh.includes('-2') || elevationLabelZh.includes('低地')) {
      elevationTone = 'crimson';
    }

    const rawCover = String(tacticalData.coverType || tacticalData.cover || 'none').toLowerCase();
    let coverBonusAc = Number(tacticalData.coverBonusAc ?? 0);
    let coverLabelZh = cleanText(tacticalData.coverLabelZh || '');
    let coverTone = 'brass';
    if (!coverLabelZh) {
      if (rawCover.includes('three') || rawCover.includes('3/4') || coverBonusAc >= 5) {
        coverBonusAc = 5;
        coverLabelZh = '四分之三掩体 +5 AC';
        coverTone = 'emerald';
      } else if (rawCover.includes('half') || rawCover.includes('1/2') || rawCover.includes('shield') || coverBonusAc >= 2) {
        coverBonusAc = 2;
        coverLabelZh = '半身石木掩体 +2 AC';
        coverTone = 'emerald';
      } else {
        coverBonusAc = 0;
        coverLabelZh = '开阔无掩体 +0 AC';
        coverTone = 'brass';
      }
    } else if (coverLabelZh.includes('+5') || coverLabelZh.includes('+2') || coverLabelZh.includes('掩体')) {
      coverTone = coverLabelZh.includes('+0') ? 'brass' : 'emerald';
    }

    const chain = resolveTacticalSurfaceChainReaction(tacticalData);
    const surfaceChainLabelZh = cleanText(tacticalData.surfaceChainLabelZh || chain.badgeZh);
    const surfaceChainTone = tacticalData.surfaceChainTone || chain.tone || 'brass';
    const canShoveCliff = Boolean(tacticalData.canShoveCliff || tacticalData.nearCliff);

    const visible =
      tacticalData.visible !== undefined
        ? Boolean(tacticalData.visible)
        : Boolean(
            this.state.combatState?.active ||
              this.state.targetPlaqueInfo ||
              this.state.armedAbilityId ||
              tacticalData.forceShow
          );

    this.state.tacticalBadgesState = {
      visible,
      elevationDeltaMeters: Number(elevDelta.toFixed(2)),
      elevationLabelZh,
      elevationTone,
      coverType: rawCover,
      coverBonusAc,
      coverLabelZh,
      coverTone,
      surfaceChainId: chain.id,
      surfaceChainLabelZh,
      surfaceChainTone,
      canShoveCliff
    };

    if (rail) {
      if (!visible) {
        rail.classList.add('is-hidden');
        rail.innerHTML = '';
      } else {
        const inCombat = Boolean(this.state.combatState?.active || this.state.mode === 'combat');
        rail.classList.toggle('is-combat-dock', inCombat);
        const cliffTagHtml = canShoveCliff
          ? `<span class="v17-tac-medallion tone-crimson">${renderPolychromeUiIcon('icon_shove', 13)}<span>断崖推落就绪</span></span>`
          : '';
        rail.innerHTML = `
          <span class="v17-tac-medallion tone-${escapeHtml(elevationTone)}" data-tac-badge="elevation">
            ${renderPolychromeUiIcon('icon_bow', 13)}
            <span>${escapeHtml(elevationLabelZh)}</span>
          </span>
          <span class="v17-tac-medallion tone-${escapeHtml(coverTone)}" data-tac-badge="cover">
            ${renderPolychromeUiIcon('icon_shield', 13)}
            <span>${escapeHtml(coverLabelZh)}</span>
          </span>
          <span class="v17-tac-medallion tone-${escapeHtml(surfaceChainTone)}" data-tac-badge="surface-chain">
            ${renderPolychromeUiIcon(chain.icon || 'icon_fireball', 13)}
            <span>${escapeHtml(surfaceChainLabelZh)}</span>
          </span>
          ${cliffTagHtml}
        `;
        rail.classList.remove('is-hidden');
      }
    }
    return this.state.tacticalBadgesState;
  }

  getTacticalAdvantageState() {
    return { ...this.state.tacticalBadgesState };
  }

  _autoRefreshTacticalBadgesFromContext() {
    const inCombat = Boolean(this.state.combatState?.active || this.state.mode === 'combat');
    const target = this.state.targetPlaqueInfo;
    const actor = this.state.activeActor;
    if (!inCombat && !target && !this.state.armedAbilityId) {
      return this.updateTacticalAdvantageBadges(null);
    }

    const actorY = Number(actor?.y ?? actor?.worldY ?? actor?.position?.y ?? 0);
    const unitSrc = target?.unit || target || {};
    const targetY = Number(
      target?.y ?? target?.worldY ?? unitSrc?.y ?? unitSrc?.position?.y ?? actorY
    );
    const deltaY = Number.isFinite(actorY - targetY) ? actorY - targetY : 0;

    const conditions = Array.isArray(actor?.conditions) ? actor.conditions : [];
    const hasCoverCond = conditions.some((c) => {
      const id = String(typeof c === 'object' ? c.id : c).toLowerCase();
      return id.includes('cover') || id.includes('shield') || id.includes('掩体');
    });

    const sw = this.state.lastSeasonWeatherState || {};
    const weatherStr = String(
      sw.weatherId || sw.currentWeatherId || sw.weatherNameZh || sw.weatherLabel || ''
    );
    const armed = String(this.state.armedAbilityId || '');

    return this.updateTacticalAdvantageBadges({
      visible: true,
      elevationDeltaMeters: deltaY,
      highGround: Boolean(target?.highGround || deltaY >= 2.0),
      lowGround: Boolean(target?.lowGround || deltaY <= -2.0),
      coverType: target?.coverType || actor?.coverType || (hasCoverCond ? 'half' : 'none'),
      coverBonusAc: Number(target?.coverBonusAc ?? actor?.coverBonusAc ?? (hasCoverCond ? 2 : 0)),
      surfaceType: target?.surfaceType || combatSurfaceFromState(this.state.combatState) || weatherStr,
      elementType: armed,
      canShoveCliff: Boolean(target?.canShoveCliff || target?.nearCliff)
    });
  }

  _renderRegionalEcologyBarDom() {
    const bar = this.els.regionalEcologyBriefingBar;
    const merged = this.state.regionalEcologyState;
    if (!bar || !merged) return;
    const folded = Boolean(this.state.regionalEcologyFolded);
    const shortRegion = cleanText(merged.regionNameZh || '碎石水车峡谷').slice(0, 6);
    bar.classList.add('v19-eco-toast', 'crpg-location-ribbon-plaque');
    bar.classList.toggle('is-folded', folded);
    bar.setAttribute(
      'title',
      `${merged.regionNameZh} (${merged.timePhaseZh} | ${merged.weatherNameZh})：${merged.ecologyLineZh} | ${merged.weatherBuffZh}`
    );
    if (folded) {
      bar.innerHTML = `<span class="crpg-location-pin-wrap">${LOCATION_PLAQUE_PIN_SVG}</span><span class="v19-eco-region-short">${escapeHtml(shortRegion)}</span>`;
    } else {
      bar.innerHTML = `<span class="crpg-location-pin-wrap">${LOCATION_PLAQUE_PIN_SVG}</span><span class="v19-eco-toast-line">初抵 ${escapeHtml(shortRegion)}</span>`;
    }
  }

  foldRegionalEcologyBriefing() {
    if (this._ecologyAutoFoldTimer) {
      clearTimeout(this._ecologyAutoFoldTimer);
      this._ecologyAutoFoldTimer = null;
    }
    this.state.regionalEcologyFolded = true;
    this._renderRegionalEcologyBarDom();
    return this.getRegionalEcologyBriefingState();
  }

  updateRegionalEcologyBriefing(briefingInput = {}) {
    const prev = this.state.regionalEcologyState || {};
    const nextCtx = {
      regionNameZh: prev.regionNameZh,
      weatherNameZh: briefingInput?.weatherId ? '' : prev.weatherNameZh,
      ...(briefingInput || {})
    };
    const merged = resolveRegionalEcologyAndWeatherBriefing(nextCtx);
    this.state.regionalEcologyState = merged;

    const bar = this.els.regionalEcologyBriefingBar;
    if (!bar) return merged;

    if (briefingInput && briefingInput.visible === false) {
      if (this._ecologyAutoFoldTimer) {
        clearTimeout(this._ecologyAutoFoldTimer);
        this._ecologyAutoFoldTimer = null;
      }
      bar.classList.add('is-hidden');
      return merged;
    }

    const regionKey = cleanText(merged.regionNameZh || '碎石水车峡谷');
    const isNewRegion = regionKey !== this._lastEcologyRegionKey || Boolean(briefingInput?.forceToast);
    if (briefingInput?.folded === true) {
      this.state.regionalEcologyFolded = true;
      this._lastEcologyRegionKey = regionKey;
    } else if (isNewRegion) {
      this._lastEcologyRegionKey = regionKey;
      this.state.regionalEcologyFolded = false;
      if (this._ecologyAutoFoldTimer) {
        clearTimeout(this._ecologyAutoFoldTimer);
      }
      const holdMs = Math.max(400, Number(briefingInput?.autoFoldMs ?? 4000) || 4000);
      this._ecologyAutoFoldTimer = setTimeout(() => {
        this.foldRegionalEcologyBriefing();
      }, holdMs);
      this._ecologyAutoFoldTimer?.unref?.();
    }

    this._renderRegionalEcologyBarDom();
    bar.classList.remove('is-hidden');
    this.syncBottomBarWidgetAvoidance();
    return merged;
  }

  getRegionalEcologyBriefingState() {
    return { ...(this.state.regionalEcologyState || {}) };
  }

  _autoRefreshRegionalEcologyFromHudState(overrides = {}) {
    const sw = this.state.lastSeasonWeatherState || {};
    const coordText = this.els.compassCoords?.textContent || '';
    const inferredRegion = cleanText(coordText.split('[')[0]?.split('|')[0] || '');
    return this.updateRegionalEcologyBriefing({
      regionNameZh:
        overrides.regionNameZh ||
        inferredRegion ||
        this.state.regionalEcologyState?.regionNameZh ||
        '碎石水车峡谷',
      hourOfDay: sw.hourOfDay ?? sw.hour ?? sw.timeHours ?? 11,
      dayPhase: sw.dayPhase || sw.timeOfDayLabelZh || sw.phaseLabelZh || '',
      weatherId: sw.weatherId || sw.currentWeatherId || '',
      weatherNameZh: sw.weatherNameZh || sw.currentWeatherNameZh || sw.weatherLabel || '',
      weatherBuffZh: sw.tacticalModifierZh || sw.gameplayEffectZh || '',
      neutralFactionId:
        overrides.neutralFactionId !== undefined
          ? overrides.neutralFactionId
          : this.state.activeNeutralEnclaveKey,
      hostileFactionId:
        overrides.hostileFactionId !== undefined
          ? overrides.hostileFactionId
          : this.state.activeHostileDomainKey
    });
  }

  updateFactionPatrolEncounterAlert(alertInfo = null) {
    const strip = this.els.factionPatrolAlertStrip;
    if (!alertInfo || alertInfo.active === false) {
      this.state.factionPatrolAlertState = null;
      if (strip) {
        strip.classList.add('is-hidden');
        strip.innerHTML = '';
      }
      return null;
    }

    const stanceRaw = String(alertInfo.stance || alertInfo.attitude || 'patrol').toLowerCase();
    const tone =
      stanceRaw.includes('hostile') || stanceRaw.includes('enemy') || stanceRaw.includes('敌')
        ? 'hostile'
        : stanceRaw.includes('neutral') || stanceRaw.includes('caravan') || stanceRaw.includes('盟')
          ? 'neutral'
          : 'friendly';
    const titleZh = cleanText(
      alertInfo.titleZh ||
        alertInfo.patrolNameZh ||
        (tone === 'hostile' ? '敌方混编巡逻队迫近' : tone === 'neutral' ? '中立盟邦驼队途经' : '王国卫戍巡逻队')
    );
    const subtitleZh = cleanText(
      alertInfo.subtitleZh ||
        alertInfo.hintZh ||
        (tone === 'hostile'
          ? '侦测到前排盾卫与游骑斥候，可借高地设伏'
          : '道路畅通，可招手互市或探听边疆军情')
    );
    const dist = Number(alertInfo.distanceMeters ?? alertInfo.distance ?? 0);
    const distLabel = dist > 0 ? `${Math.round(dist)}m` : tone === 'hostile' ? '警戒圈内' : '视野内';

    const normalized = {
      stance: tone,
      factionId: cleanText(alertInfo.factionId || ''),
      titleZh,
      subtitleZh,
      distanceLabelZh: distLabel
    };
    this.state.factionPatrolAlertState = normalized;

    if (strip) {
      strip.className = `v17-patrol-encounter-strip v17-patrol-skirmish-alert tone-${tone}`;
      strip.innerHTML = `
        <div class="v17-patrol-head">
          <span>${escapeHtml(titleZh)}</span>
          <span class="v17-patrol-dist-pill tabular-nums">${escapeHtml(distLabel)}</span>
        </div>
        <div class="v17-patrol-sub">${escapeHtml(subtitleZh)}</div>
      `;
    }
    return normalized;
  }

  clearFactionPatrolEncounterAlert() {
    return this.updateFactionPatrolEncounterAlert(null);
  }

  getFactionPatrolAlertState() {
    return this.state.factionPatrolAlertState ? { ...this.state.factionPatrolAlertState } : null;
  }

  triggerAtlasCameraFlyover(flyTarget = {}, extraCallbacks = {}) {
    let resolvedTarget = flyTarget || {};
    if (typeof resolvedTarget === 'string') {
      return this.triggerQuickLandmarkTour(resolvedTarget, extraCallbacks);
    }
    if (
      resolvedTarget.x === undefined &&
      resolvedTarget.worldX === undefined &&
      (resolvedTarget.id || resolvedTarget.presetId || resolvedTarget.regionId)
    ) {
      const lookupId = resolvedTarget.presetId || resolvedTarget.id || resolvedTarget.regionId;
      const hitPreset = this.getWorldTourPresets().find(
        (p) => p.id === lookupId || p.settlementId === lookupId || p.domainId === lookupId
      );
      if (hitPreset) {
        resolvedTarget = { ...hitPreset, ...resolvedTarget };
      }
    }
    const x = Number(resolvedTarget.x ?? resolvedTarget.worldX ?? 0) || 0;
    const z = Number(resolvedTarget.z ?? resolvedTarget.worldZ ?? 0) || 0;
    const y = Number.isFinite(Number(resolvedTarget.y ?? resolvedTarget.worldY))
      ? Number(resolvedTarget.y ?? resolvedTarget.worldY)
      : undefined;
    const label = cleanText(
      resolvedTarget.title || resolvedTarget.titleZh || resolvedTarget.label || resolvedTarget.nameZh || '舆图巡览坐标'
    );
    const meta = {
      ...resolvedTarget,
      x,
      y,
      z,
      title: label
    };

    this.closeCodex();

    const flyFn =
      extraCallbacks.onAtlasCameraFlyover ||
      this.callbacks.onAtlasCameraFlyover ||
      extraCallbacks.onFocusAtlasPoint ||
      this.callbacks.onFocusAtlasPoint;
    if (typeof flyFn === 'function') {
      flyFn(x, z, label, meta);
    }
    return meta;
  }

  /* ==========================================================================
   * V18 (R1-10): 12-WEATHER 3-SHICHEN FORECAST FLOATER, LABYRINTH ECOLOGICAL
   * STRATUM & IRON CAULDRON SAFE-HOUSE COMPASS, SAGA ECHO TOAST & AABB AUDITOR
   * ========================================================================== */

  updateTwelveWeatherForecastHud(weatherInput = {}) {
    const baseState = {
      ...(this.state.lastSeasonWeatherState || {}),
      ...(weatherInput || {})
    };
    const entry = resolveTwelveWeatherEntry(baseState);
    const wetnessPct = Number(baseState.wetnessPct ?? baseState.surfaceWetnessPct ?? entry.wetnessPct ?? 0);
    const snowCm = Number(baseState.snowCm ?? baseState.snowDepthCm ?? entry.snowCm ?? 0);
    const manaDensity = Number(baseState.manaDensity ?? baseState.manaMultiplier ?? entry.manaDensity ?? 1.0);
    const nextThreeShichens = resolveNextThreeShichenForecast({
      ...baseState,
      weatherId: entry.id
    });

    const prev = this.state.twelveWeatherForecastState || {};
    const merged = {
      weatherId: entry.id,
      weatherNameZh: cleanText(baseState.weatherNameZh || entry.nameZh),
      wetnessPct,
      snowCm,
      manaDensity: Number(manaDensity.toFixed(2)),
      surfaceLabelZh: cleanText(baseState.surfaceLabelZh || entry.surfaceLabelZh),
      surfaceMicroZh: cleanText(baseState.surfaceMicroZh || entry.surfaceMicroZh),
      tacticalEffectZh: cleanText(baseState.tacticalEffectZh || entry.tacticalEffectZh),
      floaterOpen: Boolean(
        weatherInput.floaterOpen !== undefined ? weatherInput.floaterOpen : prev.floaterOpen
      ),
      floaterPinned: Boolean(
        weatherInput.floaterPinned !== undefined ? weatherInput.floaterPinned : prev.floaterPinned
      ),
      nextThreeShichens
    };
    this.state.twelveWeatherForecastState = merged;

    const floater = this.els.weatherForecastFloater;
    if (floater) {
      const shichenCardsHtml = nextThreeShichens
        .map(
          (slot) => `
            <div class="v18-wf-shichen-card" data-forecast-step="${slot.stepOffset}">
              <span class="v18-wf-shichen-time tabular-nums">${escapeHtml(slot.stepLabelZh)}</span>
              <span class="v18-weather-crest-svg-wrap">${renderVoxelIconImgHtml(resolveWeatherToVoxelIconId(slot.weatherId), 20, 'v19-forecast-voxel-icon')}</span>
              <span class="v18-wf-shichen-name">${escapeHtml(slot.weatherNameZh)}</span>
              <span class="v18-wf-shichen-prob tabular-nums">${slot.probabilityPct}% | ${escapeHtml(slot.surfacePreviewZh)}</span>
            </div>
          `
        )
        .join('');

      const snowOrWetValue =
        snowCm > 0 ? `积雪 ${snowCm}cm` : entry.ashCm ? `热灰 ${entry.ashCm}cm` : `湿度 ${wetnessPct}%`;

      floater.innerHTML = `
        <div class="v18-wf-head">
          <div class="v18-wf-current-main">
            <span class="v18-weather-crest-svg-wrap">${renderVoxelIconImgHtml(resolveWeatherToVoxelIconId(entry.id), 22, 'v19-forecast-voxel-icon')}</span>
            <div class="v18-wf-title-col">
              <strong>${escapeHtml(merged.weatherNameZh)} | ${escapeHtml(merged.surfaceLabelZh)}</strong>
              <span>${escapeHtml(merged.tacticalEffectZh)}</span>
            </div>
          </div>
          <button type="button" class="v18-saga-echo-dismiss" data-close-weather-floater="1" aria-label="收起天象预告">×</button>
        </div>
        <div class="v18-wf-metrics-row">
          <div class="v18-wf-metric-cell">
            <small>地表湿雪度</small>
            <strong class="tabular-nums">${escapeHtml(snowOrWetValue)}</strong>
          </div>
          <div class="v18-wf-metric-cell">
            <small>环境魔素浓度</small>
            <strong class="tabular-nums">${merged.manaDensity.toFixed(2)}x</strong>
          </div>
          <div class="v18-wf-metric-cell">
            <small>天象谱系</small>
            <strong>十二异界天象</strong>
          </div>
        </div>
        <div class="v18-wf-section-kicker">未来三时辰天象演化推演</div>
        <div class="v18-wf-shichen-grid">${shichenCardsHtml}</div>
      `;
      floater.classList.toggle('is-hidden', !merged.floaterOpen);
      if (this.els.uiLayer) {
        this.els.uiLayer.classList.toggle('has-v18-weather-floater', merged.floaterOpen);
      }
    }
    return merged;
  }

  openWeatherForecastFloater(pinOpen = false) {
    return this.updateTwelveWeatherForecastHud({
      floaterOpen: true,
      floaterPinned: Boolean(pinOpen || this.state.twelveWeatherForecastState?.floaterPinned)
    });
  }

  closeWeatherForecastFloater() {
    return this.updateTwelveWeatherForecastHud({
      floaterOpen: false,
      floaterPinned: false
    });
  }

  toggleWeatherForecastFloater(forceOpen = undefined) {
    const nextOpen =
      forceOpen !== undefined
        ? Boolean(forceOpen)
        : !Boolean(this.state.twelveWeatherForecastState?.floaterOpen);
    return this.updateTwelveWeatherForecastHud({
      floaterOpen: nextOpen,
      floaterPinned: nextOpen
    });
  }

  isWeatherForecastFloaterOpen() {
    return Boolean(this.state.twelveWeatherForecastState?.floaterOpen);
  }

  getTwelveWeatherForecastState() {
    return { ...(this.state.twelveWeatherForecastState || {}) };
  }

  /* ---- Widget B: Dungeon Meshi Underground Ecological Stratum & Iron Cauldron Safe-House Compass ---- */
  updateLabyrinthStratumHud(stratumData = null) {
    const banner = this.els.labyrinthStratumBanner;
    const isSurfaceDomain =
      !stratumData ||
      stratumData.active === false ||
      stratumData.visible === false ||
      stratumData.inLabyrinth === false ||
      stratumData.domain === 'surface_continent' ||
      stratumData.activeDomain === 'surface_continent';

    if (isSurfaceDomain) {
      this.state.labyrinthStratumState = null;
      if (banner) {
        banner.classList.add('is-hidden');
        banner.innerHTML = '';
      }
      if (this.els.uiLayer) {
        this.els.uiLayer.classList.remove('has-v18-stratum-banner');
      }
      return null;
    }

    const rawFloor = Number(
      stratumData.floorDepth ?? stratumData.currentFloor ?? stratumData.floor ?? 1
    );
    const floorDepth = Math.max(1, Math.round(Number.isFinite(rawFloor) ? rawFloor : 1));
    const clampedCatalogFloor = Math.min(6, Math.max(1, floorDepth));
    const canon = CANONICAL_F1_F6_STRATUM_HUD_PROFILES[clampedCatalogFloor];

    const floorLabelZh = cleanText(stratumData.floorLabelZh || `F${floorDepth} 地下${floorDepth}层`);
    const stratumNameZh = cleanText(
      stratumData.stratumNameZh ||
        stratumData.ecologicalStratum ||
        stratumData.themeNameZh ||
        canon.stratumNameZh
    );
    const elevDropRaw = Number(
      stratumData.elevationDropMeters ?? stratumData.elevationDrop ?? canon.elevationDropMeters
    );
    const elevDropVal = elevDropRaw > 0 ? -elevDropRaw : elevDropRaw;
    const elevationDropLabelZh = cleanText(
      stratumData.elevationDropLabelZh || `地形落差 ${Math.round(elevDropVal)}m`
    );

    const safeDist = Math.max(
      1,
      Math.round(Number(stratumData.safeHouseDistanceMeters ?? stratumData.safeHouseDist ?? canon.defaultSafeHouseDistM))
    );
    const bearingInfo = resolveCardinalBearingZh(
      stratumData.safeHouseBearingDeg ?? stratumData.bearingDeg ?? canon.defaultBearingDeg
    );
    const safeHouseNameZh = cleanText(stratumData.safeHouseNameZh || canon.safeHouseNameZh);
    const safeHouseCompassZh = cleanText(
      stratumData.safeHouseCompassZh ||
        `${safeHouseNameZh} ${safeDist}m ${bearingInfo.dirZh}`
    );

    const houseTitleZh = cleanText(
      stratumData.subterraneanHouseSummaryZh ||
        stratumData.sunkenHouseNameZh ||
        canon.sunkenHouseZh
    );
    const residentNpcZh = cleanText(
      stratumData.residentNpcSummaryZh ||
        stratumData.residentNpcNameZh ||
        canon.residentNpcZh
    );
    const houseAndNpcSummaryZh = cleanText(
      stratumData.houseAndNpcSummaryZh || `${houseTitleZh}｜${residentNpcZh}`
    );

    const mealSrc =
      stratumData.monsterMealBuff !== undefined
        ? stratumData.monsterMealBuff
        : this.state.activeMealBuff;
    const mealLabelZh = mealSrc
      ? cleanText(
          typeof mealSrc === 'string'
            ? mealSrc
            : `${mealSrc.dishName || mealSrc.name || mealSrc.nameZh || '走路菇魔物锅'}`
        )
      : '铁锅炊事';

    const normalized = {
      visible: true,
      domain: 'subterranean_stratum',
      pinnedIndependent: Boolean(stratumData.pinnedIndependent ?? true),
      floorDepth,
      stratumCode: `F${floorDepth}`,
      floorLabelZh,
      stratumNameZh,
      elevationDropMeters: elevDropVal,
      elevationDropLabelZh,
      safeHouseNameZh,
      safeHouseDistanceMeters: safeDist,
      safeHouseBearingDeg: bearingInfo.deg,
      safeHouseDirectionZh: bearingInfo.dirZh,
      safeHouseCompassZh,
      subterraneanHouseSummaryZh: houseTitleZh,
      residentNpcSummaryZh: residentNpcZh,
      houseAndNpcSummaryZh,
      mealBuffLabelZh: mealLabelZh
    };
    this.state.labyrinthStratumState = normalized;

    if (banner) {
      banner.classList.add('v19-singleline-stratum');
      banner.setAttribute(
        'title',
        `${normalized.floorLabelZh} ${normalized.stratumNameZh} (${normalized.elevationDropLabelZh}) | ${normalized.safeHouseCompassZh} | ${normalized.houseAndNpcSummaryZh}`
      );
      banner.innerHTML = LabyrinthStratumHudBanner.renderInnerMarkup(normalized);
      banner.classList.remove('is-hidden');
      if (this.els.uiLayer) {
        this.els.uiLayer.classList.add('has-v18-stratum-banner');
      }
    }
    return normalized;
  }

  showLabyrinthStratumHud(stratumData = {}) {
    return this.updateLabyrinthStratumHud({ ...stratumData, visible: true });
  }

  hideLabyrinthStratumHud() {
    return this.updateLabyrinthStratumHud(null);
  }

  getLabyrinthStratumHudState() {
    return this.state.labyrinthStratumState ? { ...this.state.labyrinthStratumState } : null;
  }

  /* ---- Widget C: Grass-Snake & Ash-Line Causal Saga Echo Toast (SagaEchoToast) ---- */
  triggerSagaEchoToast(echoPayload = {}) {
    const toast = this.els.sagaEchoToast;
    if (!echoPayload || echoPayload.active === false || echoPayload.visible === false) {
      return this.hideSagaEchoToast();
    }

    const triggerSourceZh = cleanText(
      echoPayload.triggerSourceZh || echoPayload.sourceTypeZh || '迷宫小屋手记'
    );
    const sagaVolumeTitleZh = cleanText(
      echoPayload.sagaVolumeTitleZh ||
        echoPayload.volumeTitleZh ||
        echoPayload.titleZh ||
        '卷三《灰星断剑与深渊食谱》'
    );
    const echoSummaryZh = cleanText(
      echoPayload.echoSummaryZh ||
        echoPayload.pastClueSummaryZh ||
        echoPayload.summaryZh ||
        '与过往「碎石峡谷遗落铁匠手札」草蛇灰线遥相呼应，已串联跨区域因果节点'
    );

    const normalized = {
      visible: true,
      sagaId: cleanText(echoPayload.sagaId || 'saga_cinder_echo'),
      clueId: cleanText(echoPayload.clueId || ''),
      triggerSourceZh,
      sagaVolumeTitleZh,
      echoSummaryZh
    };
    this.state.sagaEchoToastState = normalized;

    if (toast) {
      const waxSealSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#7f1d1d" stroke="#f6ce7e" stroke-width="1.4"/><path d="M7.5 12C9.5 8.5 14.5 15.5 16.5 12" stroke="#fde68a" stroke-width="1.5" stroke-linecap="round"/></svg>`;
      toast.innerHTML = `
        <div class="v18-saga-echo-head">
          <span class="v18-saga-echo-kicker">${waxSealSvg}<span>因果回响 | ${escapeHtml(triggerSourceZh)}</span></span>
          <button type="button" class="v18-saga-echo-dismiss" data-dismiss-saga-echo="1" aria-label="关闭因果回响提示">×</button>
        </div>
        <div class="v18-saga-echo-volume">${escapeHtml(sagaVolumeTitleZh)}</div>
        <div class="v18-saga-echo-summary">${escapeHtml(echoSummaryZh)}</div>
        <div class="v18-saga-echo-cta">点击检阅因果故事脉络卷 [J]</div>
      `;
      toast.classList.remove('is-hidden');
    }

    if (this._sagaEchoAutoTimer) {
      clearTimeout(this._sagaEchoAutoTimer);
      this._sagaEchoAutoTimer = null;
    }
    const autoHideMs = Number(echoPayload.autoHideMs ?? 0);
    if (autoHideMs > 0) {
      this._sagaEchoAutoTimer = setTimeout(() => this.hideSagaEchoToast(), autoHideMs);
    }
    return normalized;
  }

  showSagaEchoToast(echoPayload = {}) {
    return this.triggerSagaEchoToast(echoPayload);
  }

  hideSagaEchoToast() {
    if (this._sagaEchoAutoTimer) {
      clearTimeout(this._sagaEchoAutoTimer);
      this._sagaEchoAutoTimer = null;
    }
    this.state.sagaEchoToastState = null;
    if (this.els.sagaEchoToast) {
      this.els.sagaEchoToast.classList.add('is-hidden');
      this.els.sagaEchoToast.innerHTML = '';
    }
    return null;
  }

  getSagaEchoToastState() {
    return this.state.sagaEchoToastState ? { ...this.state.sagaEchoToastState } : null;
  }

  /**
   * Measures total visible character count across the persistent exploration HUD
   * (excluding .is-hidden modals/drawers/popovers/banners and aria-hidden decorative glyphs).
   */
  measureVisibleExplorationHudText() {
    const root = this.els?.uiLayer;
    if (!root) return { totalChars: 0, nonWhitespaceChars: 0, byWidget: {} };

    const collectVisibleText = (node) => {
      if (!node) return '';
      if (node.nodeType === 3) {
        return String(node.nodeValue || '');
      }
      if (node.nodeType !== 1) return '';
      const tag = String(node.tagName || '').toUpperCase();
      if (tag === 'STYLE' || tag === 'SCRIPT' || tag === 'SVG' || tag === 'DEFS') return '';
      if (node.classList?.contains?.('is-hidden')) return '';
      if (node.getAttribute?.('aria-hidden') === 'true') return '';
      const children = node.childNodes || [];
      let buf = '';
      for (let i = 0; i < children.length; i += 1) {
        buf += collectVisibleText(children[i]);
      }
      return buf;
    };

    const hudHooks = [
      'partyRail',
      'partyStatusStrip',
      'seasonWeatherCapsule',
      'labyrinthStratumBanner',
      'cornerCompass',
      'regionalEcologyBriefingBar',
      'proximityContextBar',
      'actionDeck',
      'combatTicker'
    ];
    const byWidget = {};
    let combined = '';
    for (const key of hudHooks) {
      const el = this.els[key];
      if (!el || el.classList?.contains?.('is-hidden')) continue;
      const cleaned = collectVisibleText(el).replace(/\s+/g, ' ').trim();
      byWidget[key] = cleaned;
      if (cleaned) combined += (combined ? ' ' : '') + cleaned;
    }
    const nonWhitespaceChars = Array.from(combined.replace(/\s+/g, '')).length;
    const totalChars = Array.from(combined).length;
    return {
      totalChars,
      nonWhitespaceChars,
      combinedText: combined,
      byWidget
    };
  }

  /* ==========================================================================
   * V19 R5-05: LOW-DENSITY 4-STEP CHARACTER CREATION & FACE-MORPH WIZARD,
   * 7-SLOT PORTABLE WARDROBE & ON-SITE BOUTIQUE / 36-COLOR DUAL-CHANNEL DYE VAT
   * ========================================================================== */

  _getCombinedCreatorMorphSpec() {
    return {
      raceId: this.ccRuleBuilder.raceId,
      subraceId: this.ccRuleBuilder.subraceId,
      originId: this.ccRuleBuilder.originId,
      factionId: this.ccRuleBuilder.factionId,
      genderPosture: this.state.ccGenderPosture || 'balanced_poise',
      ...this.state.ccMorphState,
      racialFeatures: { ...(this.state.ccMorphState?.racialFeatures || {}) }
    };
  }

  getCharacterCreationStudioRig3D() {
    if (!this.ccStudioRig3D) {
      this.ccStudioRig3D = createCharacterTurntableStudioRig3D({
        sculptor: this.ccSculptor
      });
    }
    return this.ccStudioRig3D;
  }

  _syncWizardStepCameraRig(stepNum, options = {}) {
    const rig = this.getCharacterCreationStudioRig3D();
    const stepFocusKeyMap = {
      1: 'step_1_race_body',
      2: 'step_2_face_hair',
      3: 'step_3_class_abilities',
      4: 'step_4_origin_faction'
    };
    const focusKey = stepFocusKeyMap[stepNum] || 'step_1_race_body';
    const expectedMode = stepNum === 2 ? 'bust_closeup' : 'full_body';
    if (!options.preserveManualCamera) {
      rig.focusSlotOrSection(focusKey, { immediate: Boolean(options.immediateCamera) });
      rig.setCameraMode(expectedMode, { immediate: Boolean(options.immediateCamera) });
      rig.update?.(0.05);
      if (this.ccSculptor) {
        this.ccSculptor.cameraMode = expectedMode;
      }
      this._lastAppliedWizardCameraStep = stepNum;
      if (typeof this.callbacks.onCreatorCameraModeChange === 'function') {
        this.callbacks.onCreatorCameraModeChange(expectedMode, stepNum, rig);
      }
    }
    return rig.getStudioSnapshot?.()?.cameraMode || this.ccSculptor?.cameraMode || expectedMode;
  }

  _syncCampaignDraft() {
    syncCampaignDraftFromCreatorState(
      this.campaignDraft,
      this.ccRuleBuilder,
      this.state.ccMorphState,
      {
        birthMode: this.state.ccBirthMode,
        homelandId: this.state.ccHomelandId
      }
    );
    this.state.ccBirthMode = this.campaignDraft.character.birthMode || 'recommended_homeland';
    this.state.ccHomelandId =
      this.state.ccBirthMode === 'custom_homeland'
        ? normalizeHomelandId(
            this.campaignDraft.character.homelandId || this.state.ccHomelandId,
            this.ccRuleBuilder.raceId,
            this.ccRuleBuilder.originId
          )
        : null;
    this.campaignDraft.goToStep(this.state.ccWizardStep || 1);
    return this.campaignDraft;
  }

  setCharacterCreationWizardStep(nextStep = 1, options = {}) {
    const clamped = Math.max(1, Math.min(4, Math.round(Number(nextStep) || 1)));
    this.state.ccWizardStep = clamped;
    this.campaignDraft.goToStep(clamped);
    this._syncWizardStepCameraRig(clamped, options);
    if (this.state.ccWizardOpen && options.rerender !== false) {
      this.renderCharacterCreationWizardModal({
        step: clamped,
        preserveManualCamera: true,
        mountToDom: true
      });
    }
    return clamped;
  }

  _rebuildCreator3DPreviewMesh() {
    if (!this.ccSculptor) return null;
    if (this.ccSculptor.activePreviewGroup) {
      this.ccSculptor.disposePreviewGroup(this.ccSculptor.activePreviewGroup);
    }
    const previewGroup = this.ccSculptor.buildCharacterPreview3D(this._getCombinedCreatorMorphSpec());
    const rig = this.getCharacterCreationStudioRig3D();
    if (rig && previewGroup) {
      rig.mountCharacterSubject(previewGroup);
    }
    return previewGroup;
  }

  isCharacterCreationWizardOpen() {
    return Boolean(
      this.state.ccWizardOpen &&
        this.els.characterCreationWizardModal &&
        !this.els.characterCreationWizardModal.classList.contains('is-hidden')
    );
  }

  closeCharacterCreationWizard(options = {}) {
    this.state.ccWizardOpen = false;
    this.hideTooltip();
    if (this.els.characterCreationWizardModal) {
      this.els.characterCreationWizardModal.classList.add('is-hidden');
      this.els.characterCreationWizardModal.innerHTML = '';
    }
    if (!options.enteringWorld) {
      if (options.returnToTitle || !this._hasEnteredWorldOnce) {
        this.setHudMode('title');
      } else {
        this.setHudMode(this.state.combatState?.active ? 'combat' : 'exploration');
      }
    }
    return this;
  }

  openCharacterCreationWizard(options = {}, callbacks = {}) {
    const targetStep =
      options.step !== undefined
        ? Math.max(1, Math.min(4, Math.round(Number(options.step) || 1)))
        : Math.max(1, Math.min(4, Math.round(Number(this.state.ccWizardStep) || 1)));
    this.state.ccWizardStep = targetStep;

    if (options.raceId) {
      this.ccRuleBuilder.setRace(options.raceId, options.subraceId || null);
    }
    if (options.classId) {
      this.ccRuleBuilder.setClass(options.classId, options.subclassId || null);
      if (options.applyRecommendedAbilities !== false) {
        this.ccRuleBuilder.applyRecommendedClassAllocation(options.classId);
      }
    }
    if (options.originId) this.ccRuleBuilder.setOrigin(options.originId);
    if (options.factionId || options.allegianceFactionId) {
      this.ccRuleBuilder.setAllegianceFaction(options.factionId || options.allegianceFactionId);
    }
    if (options.characterName || options.name) {
      this.ccRuleBuilder.characterName = cleanText(options.characterName || options.name) || '艾林';
    }
    if (options.seed) {
      this.campaignDraft.setSeed(options.seed);
      this.state.creatorForm.seed = this.campaignDraft.seed;
    }
    if (options.difficultyId) {
      this.campaignDraft.setDifficulty(options.difficultyId);
      this.state.difficultyMode = this.campaignDraft.difficultyId;
    }
    if (options.birthMode !== undefined) {
      this.state.ccBirthMode = normalizeBirthMode(options.birthMode);
    }
    if (options.homelandId !== undefined) {
      this.state.ccHomelandId = normalizeHomelandId(
        options.homelandId,
        this.ccRuleBuilder.raceId,
        this.ccRuleBuilder.originId
      );
    }

    this._syncCampaignDraft();

    this._ccWizardOnConfirm =
      callbacks.onConfirm ||
      options.onConfirm ||
      callbacks.onFinalize ||
      options.onFinalize ||
      null;

    this.state.ccWizardOpen = true;
    this.setHudMode('creator');
    this._rebuildCreator3DPreviewMesh();
    this._syncWizardStepCameraRig(this.state.ccWizardStep, { immediateCamera: false });
    const html = this.renderCharacterCreationWizardModal({
      ...options,
      step: this.state.ccWizardStep,
      preserveManualCamera: true,
      mountToDom: true
    });
    if (this.els.characterCreationWizardModal) {
      this.els.characterCreationWizardModal.classList.remove('is-hidden');
    }
    return html;
  }

  _clampWizardCardChars20(textZh = '', maxChars = 20) {
    const compact = cleanText(textZh).replace(/\s+/g, '');
    const chars = Array.from(compact);
    return chars.length <= maxChars ? compact : chars.slice(0, maxChars).join('');
  }

  renderCharacterCreationWizardModal(options = {}) {
    const step = Math.max(
      1,
      Math.min(4, Math.round(Number(options.step ?? this.state.ccWizardStep ?? 1)))
    );
    const stepChanged = this.state.ccWizardStep !== step || this._lastAppliedWizardCameraStep !== step;
    this.state.ccWizardStep = step;
    if (stepChanged && !options.preserveManualCamera) {
      this._syncWizardStepCameraRig(step);
    } else if (!this._lastAppliedWizardCameraStep && !options.preserveManualCamera) {
      this._syncWizardStepCameraRig(step);
    }

    this._syncCampaignDraft();

    const norm = this.ccSculptor.normalizeMorphSpec(this._getCombinedCreatorMorphSpec());
    const rig = this.getCharacterCreationStudioRig3D();
    const camMode =
      rig?.getStudioSnapshot?.()?.cameraMode ||
      this.ccSculptor.cameraMode ||
      (step === 2 ? 'bust_closeup' : 'full_body');

    const modalHtml = renderCreatorWizardHtml({
      draft: this.campaignDraft,
      ruleBuilder: this.ccRuleBuilder,
      normMorph: norm,
      cameraMode: camMode,
      renderVoxelIcon: renderVoxelIconImgHtml
    });

    if (options.mountToDom !== false && this.els.characterCreationWizardModal) {
      this.els.characterCreationWizardModal.innerHTML = modalHtml;
      this._bindCharacterCreationWizardDomEvents(this.els.characterCreationWizardModal);
    }
    return modalHtml;
  }

  submitCharacterCreationWizard(options = {}) {
    this._syncCampaignDraft();
    const canonicalDraftSnapshot = buildCanonicalCreatorSubmission(this.campaignDraft);

    this.state.creatorForm.heroName = canonicalDraftSnapshot.character.name;
    this.state.creatorForm.subraceId = canonicalDraftSnapshot.character.subraceId || '';
    this.state.creatorForm.classId = canonicalDraftSnapshot.character.classId;
    this.state.creatorForm.subclassId = canonicalDraftSnapshot.character.subclassId || '';
    this.state.creatorForm.birthMode =
      canonicalDraftSnapshot.character.birthMode || this.state.ccBirthMode || 'recommended_homeland';
    this.state.creatorForm.homelandId =
      canonicalDraftSnapshot.character.homelandId || this.state.ccHomelandId || '';
    this.state.creatorForm.seed = canonicalDraftSnapshot.seed;

    this.closeCharacterCreationWizard({ enteringWorld: true });
    this.setTitleVisible(false);

    const payload = options.legacyCallbackShape
      ? {
          ...canonicalDraftSnapshot,
          characterDraft: adaptLegacyCreatorSubmission(canonicalDraftSnapshot)
        }
      : canonicalDraftSnapshot;

    const cb =
      options.onConfirm ||
      this._ccWizardOnConfirm ||
      this.callbacks.onCreateCharacter ||
      this.callbacks.onStartGame;
    if (typeof cb === 'function') {
      cb(payload);
    }
    return payload;
  }

  _bindCharacterCreationWizardDomEvents(hostEl) {
    if (!hostEl) return;
    const rerender = (extraOpts = {}) =>
      this.renderCharacterCreationWizardModal({
        step: this.state.ccWizardStep,
        preserveManualCamera: true,
        mountToDom: true,
        ...extraOpts
      });

    hostEl.querySelectorAll('[data-wiz-tip-title]').forEach((cardEl) => {
      cardEl.addEventListener('pointerenter', () => {
        this.showWizardCardHoverTooltip(cardEl);
      });
      cardEl.addEventListener('pointerleave', (e) => {
        if (!cardEl.contains(e.relatedTarget)) {
          this.hideTooltip();
        }
      });
      cardEl.addEventListener('focusin', () => {
        this.showWizardCardHoverTooltip(cardEl);
      });
      cardEl.addEventListener('focusout', () => {
        this.hideTooltip();
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.hideTooltip();
        const nextStep = Number(btn.getAttribute('data-cc-wiz-step')) || 1;
        this.setCharacterCreationWizardStep(nextStep);
      });
    });

    const prevBtn = hostEl.querySelector('[data-cc-wiz-prev]');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        this.hideTooltip();
        this.setCharacterCreationWizardStep(Math.max(1, this.state.ccWizardStep - 1));
      });
    }
    const nextBtn = hostEl.querySelector('[data-cc-wiz-next]');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        this.hideTooltip();
        this.setCharacterCreationWizardStep(Math.min(4, this.state.ccWizardStep + 1));
      });
    }
    const closeBtn = hostEl.querySelector('[data-cc-wiz-close]');
    if (closeBtn) {
      closeBtn.addEventListener('click', () =>
        this.closeCharacterCreationWizard({ returnToTitle: true })
      );
    }
    const cancelBtn = hostEl.querySelector('[data-cc-wiz-cancel]');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () =>
        this.closeCharacterCreationWizard({ returnToTitle: true })
      );
    }

    hostEl.querySelectorAll('[data-cc-wiz-race]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ccRuleBuilder.setRace(btn.getAttribute('data-cc-wiz-race'));
        this.state.ccMorphState.racialFeatures = {};
        this._syncCampaignDraft();
        this._rebuildCreator3DPreviewMesh();
        rerender();
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-subrace]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ccRuleBuilder.setSubrace(btn.getAttribute('data-cc-wiz-subrace'));
        this._syncCampaignDraft();
        this._rebuildCreator3DPreviewMesh();
        rerender();
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-build]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const canonicalBuild = toCanonicalBodyBuildId(
          btn.getAttribute('data-cc-wiz-build') || 'balanced',
          { strict: false }
        );
        this.state.ccMorphState.bodyBuild = canonicalBuild;
        this.state.ccMorphState.bodyBuildId = canonicalBuild;
        this._syncCampaignDraft();
        this._rebuildCreator3DPreviewMesh();
        rerender();
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-rf]').forEach((slider) => {
      slider.addEventListener('input', (ev) => {
        const rfKey = slider.getAttribute('data-cc-wiz-rf');
        const val = Number(ev.target.value);
        if (rfKey && Number.isFinite(val)) {
          this.state.ccMorphState.racialFeatures = {
            ...(this.state.ccMorphState.racialFeatures || {}),
            [rfKey]: val
          };
          this._syncCampaignDraft();
          this._rebuildCreator3DPreviewMesh();
        }
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-face]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.ccMorphState.faceShapeId = btn.getAttribute('data-cc-wiz-face');
        this._syncCampaignDraft();
        this._rebuildCreator3DPreviewMesh();
        rerender();
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-hair]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.ccMorphState.hairstyleId = btn.getAttribute('data-cc-wiz-hair');
        this._syncCampaignDraft();
        this._rebuildCreator3DPreviewMesh();
        rerender();
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-haircol]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.ccMorphState.hairColorId = btn.getAttribute('data-cc-wiz-haircol');
        this._syncCampaignDraft();
        this._rebuildCreator3DPreviewMesh();
        rerender();
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-eye]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.ccMorphState.eyeStyleId = btn.getAttribute('data-cc-wiz-eye');
        this._syncCampaignDraft();
        this._rebuildCreator3DPreviewMesh();
        rerender();
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-mark]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.ccMorphState.facialMarkId = btn.getAttribute('data-cc-wiz-mark');
        this._syncCampaignDraft();
        this._rebuildCreator3DPreviewMesh();
        rerender();
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-skin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.ccMorphState.skinToneId = btn.getAttribute('data-cc-wiz-skin');
        this._syncCampaignDraft();
        this._rebuildCreator3DPreviewMesh();
        rerender();
      });
    });

    const heightSlider = hostEl.querySelector('[data-cc-wiz-height]');
    if (heightSlider) {
      heightSlider.addEventListener('input', (ev) => {
        const val = Number(ev.target.value);
        if (Number.isFinite(val)) {
          this.state.ccMorphState.heightScale = Math.max(
            HEIGHT_SCALE_MIN,
            Math.min(HEIGHT_SCALE_MAX, val)
          );
          this._syncCampaignDraft();
          this._rebuildCreator3DPreviewMesh();
          rerender();
        }
      });
    }

    hostEl.querySelectorAll('[data-cc-wiz-class]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-cc-wiz-class');
        this.ccRuleBuilder.setClass(cid);
        this.ccRuleBuilder.applyRecommendedClassAllocation(cid);
        this._syncCampaignDraft();
        rerender();
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-subclass]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ccRuleBuilder.setSubclass(btn.getAttribute('data-cc-wiz-subclass'));
        this._syncCampaignDraft();
        rerender();
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-ab-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ccRuleBuilder.setAbilityMode(btn.getAttribute('data-cc-wiz-ab-mode'));
        this._syncCampaignDraft();
        rerender();
      });
    });

    const recBtn = hostEl.querySelector('[data-cc-wiz-ab-rec]');
    if (recBtn) {
      recBtn.addEventListener('click', () => {
        this.ccRuleBuilder.applyRecommendedClassAllocation(this.ccRuleBuilder.classId);
        this._syncCampaignDraft();
        rerender();
      });
    }

    hostEl.querySelectorAll('[data-cc-wiz-ab-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.ccRuleBuilder.adjustAbility(btn.getAttribute('data-cc-wiz-ab-inc'), 1)) {
          this._syncCampaignDraft();
          rerender();
        }
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-ab-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.ccRuleBuilder.adjustAbility(btn.getAttribute('data-cc-wiz-ab-dec'), -1)) {
          this._syncCampaignDraft();
          rerender();
        }
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-origin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ccRuleBuilder.setOrigin(btn.getAttribute('data-cc-wiz-origin'));
        this._syncCampaignDraft();
        this._rebuildCreator3DPreviewMesh();
        rerender();
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-faction]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.ccRuleBuilder.setAllegianceFaction(btn.getAttribute('data-cc-wiz-faction'));
        this._syncCampaignDraft();
        this._rebuildCreator3DPreviewMesh();
        rerender();
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-birth-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = normalizeBirthMode(btn.getAttribute('data-cc-wiz-birth-mode'));
        this.state.ccBirthMode = nextMode;
        if (nextMode === 'custom_homeland') {
          this.state.ccHomelandId = normalizeHomelandId(
            this.state.ccHomelandId,
            this.ccRuleBuilder.raceId,
            this.ccRuleBuilder.originId
          );
        } else {
          this.state.ccHomelandId = null;
        }
        this._syncCampaignDraft();
        rerender();
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-homeland]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pickedHomeland = btn.getAttribute('data-cc-wiz-homeland');
        if (pickedHomeland) {
          this.state.ccBirthMode = 'custom_homeland';
          this.state.ccHomelandId = normalizeHomelandId(
            pickedHomeland,
            this.ccRuleBuilder.raceId,
            this.ccRuleBuilder.originId
          );
          this._syncCampaignDraft();
          rerender();
        }
      });
    });

    const nameInp = hostEl.querySelector('[data-cc-wiz-name]');
    if (nameInp) {
      nameInp.addEventListener('input', (ev) => {
        const cleaned = cleanText(ev.target.value);
        if (cleaned) {
          this.ccRuleBuilder.characterName = cleaned;
          this.state.creatorForm.heroName = cleaned;
          this.campaignDraft.updateStep4OriginAndIdentity({
            name: cleaned,
            birthMode: this.state.ccBirthMode,
            homelandId: this.state.ccHomelandId
          });
          if (this.campaignDraft.character.birthMode !== this.state.ccBirthMode) {
            this.campaignDraft.character = {
              ...this.campaignDraft.character,
              birthMode: this.state.ccBirthMode,
              homelandId: this.state.ccHomelandId
            };
          }
        }
      });
    }

    const randNameBtn = hostEl.querySelector('[data-cc-wiz-randname]');
    if (randNameBtn) {
      randNameBtn.addEventListener('click', () => {
        const pool = ['艾林', '沈青梭', '莱拉', '索林', '薇洛拉', '陆潮生', '林松弦'];
        this.ccRuleBuilder.characterName = pool[Math.floor(Math.random() * pool.length)];
        this.state.creatorForm.heroName = this.ccRuleBuilder.characterName;
        this._syncCampaignDraft();
        rerender();
      });
    }

    const advToggleBtn = hostEl.querySelector('[data-cc-wiz-toggle-adv]');
    if (advToggleBtn) {
      advToggleBtn.addEventListener('click', () => {
        this.campaignDraft.toggleAdvancedWorldSettings();
        rerender();
      });
    }

    hostEl.querySelectorAll('[data-cc-wiz-difficulty]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const diffId = btn.getAttribute('data-cc-wiz-difficulty') || 'balanced';
        this.campaignDraft.setDifficulty(diffId);
        this.state.difficultyMode = this.campaignDraft.difficultyId;
        rerender();
      });
    });

    const seedInp = hostEl.querySelector('[data-cc-wiz-seed-input]');
    if (seedInp) {
      seedInp.addEventListener('input', (ev) => {
        const nextSeed = cleanText(ev.target.value);
        if (nextSeed) {
          this.campaignDraft.setSeed(nextSeed);
          this.state.creatorForm.seed = this.campaignDraft.seed;
        }
      });
    }

    const rerollSeedBtn = hostEl.querySelector('[data-cc-wiz-reroll-seed]');
    if (rerollSeedBtn) {
      rerollSeedBtn.addEventListener('click', () => {
        this.campaignDraft.regenerateSeed();
        this.state.creatorForm.seed = this.campaignDraft.seed;
        rerender();
      });
    }

    hostEl.querySelectorAll('[data-cc-wiz-rot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delta = Number(btn.getAttribute('data-cc-wiz-rot')) || 24;
        const rig = this.getCharacterCreationStudioRig3D();
        rig.rotateByDragDeltaPx(delta);
      });
    });

    hostEl.querySelectorAll('[data-cc-wiz-cam]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextCam =
          btn.getAttribute('data-cc-wiz-cam') === 'bust_closeup' ? 'bust_closeup' : 'full_body';
        const rig = this.getCharacterCreationStudioRig3D();
        rig.setCameraMode(nextCam);
        rig.update?.(0.05);
        this.ccSculptor.cameraMode = nextCam;
        rerender({ preserveManualCamera: true });
      });
    });

    const randLookBtn = hostEl.querySelector('[data-cc-wiz-rand]');
    if (randLookBtn) {
      randLookBtn.addEventListener('click', () => {
        const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
        this.state.ccMorphState.faceShapeId = pick(FACE_JAW_SHAPES_12).id;
        this.state.ccMorphState.hairstyleId = pick(HAIRSTYLES_20).id;
        this.state.ccMorphState.hairColorId = pick(HAIR_COLORS_16).id;
        this.state.ccMorphState.eyeStyleId = pick(EYE_STYLES_AND_COLORS_12).id;
        this.state.ccMorphState.facialMarkId = pick(FACIAL_MARKS_AND_BEARDS_12).id;
        this.state.ccMorphState.skinToneId = pick(SKIN_TONES_10).id;
        this._syncCampaignDraft();
        this._rebuildCreator3DPreviewMesh();
        rerender();
      });
    }

    const confirmBtn = hostEl.querySelector('[data-cc-wiz-confirm]');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => {
        this.submitCharacterCreationWizard();
      });
    }
  }

  /* --------------------------------------------------------------------------
   * 7-Slot Portable Wardrobe + 8-Slot Lookbook Presets & Strict <=4.5m On-Site
   * Boutique / 44-Recipe Spinning Loom Tailoring / 36-Color Dual-Channel Dye Vat
   * ------------------------------------------------------------------------ */

  _resolveFashionSlotShortLabel(slotId) {
    const map = {
      headwear_hat: '冠帽',
      face_accessory: '面饰',
      upper_outfit: '上衣',
      lower_outfit: '下装',
      footwear_shoes: '鞋靴',
      cloak_backpiece: '披风背饰',
      waist_ornament: '腰饰'
    };
    return map[slotId] || '服饰';
  }

  _resolveFashionGarmentVoxelIconId(garmentOrBlueprint, fallbackSlotId = 'upper_outfit') {
    return resolveGarmentAtlasKey(garmentOrBlueprint, fallbackSlotId);
  }

  _resolveTailorMaterialVoxelIconId(matKey) {
    const meta = TAILORING_CANONICAL_RAW_MATERIALS[matKey];
    if (meta) {
      return resolveItemOrDishToVoxelIconId(meta.nameZh || matKey);
    }
    return resolveItemOrDishToVoxelIconId(matKey || '精品白羊毛');
  }

  _clampFashionFocusText25(textZh) {
    const clean = cleanText(textZh || '').replace(/\s+/g, '');
    const chars = Array.from(clean);
    return chars.length <= 25 ? clean : `${chars.slice(0, 24).join('')}…`;
  }

  _clampFashionFocusText28(textZh) {
    return this._clampFashionFocusText25(textZh);
  }

  _collectTailoringMaterialInventory(overrideInv = null) {
    if (overrideInv && typeof overrideInv === 'object') {
      return overrideInv;
    }
    if (
      this.state.boutiqueVenueContext?.materialInventory &&
      typeof this.state.boutiqueVenueContext.materialInventory === 'object'
    ) {
      return this.state.boutiqueVenueContext.materialInventory;
    }
    if (
      this.state.codexData?.tailoringMaterials &&
      typeof this.state.codexData.tailoringMaterials === 'object'
    ) {
      return this.state.codexData.tailoringMaterials;
    }
    if (!this.state.tailoringMaterialPouch || typeof this.state.tailoringMaterialPouch !== 'object') {
      this.state.tailoringMaterialPouch = Object.fromEntries(
        Object.keys(TAILORING_CANONICAL_RAW_MATERIALS).map((k) => [k, 6])
      );
    }
    return this.state.tailoringMaterialPouch;
  }

  _validateOnSiteFashionVenueGate(requiredKind = 'boutique', explicitContext = null) {
    const ctx = explicitContext || this.state.boutiqueVenueContext || null;
    const activePlace = this.state.activeContextualPlace;

    let dist = Number(ctx?.distanceM ?? ctx?.distanceMeters ?? activePlace?.distanceMeters ?? NaN);
    let anchor = String(
      ctx?.anchorType || ctx?.benchType || ctx?.placeCategory || activePlace?.placeCategory || ''
    ).toLowerCase();

    if (!ctx && !activePlace) {
      const reasonByKind = {
        dye_vat: '须赴石染缸4.5米内实地浸染',
        tailor_loom: '须赴木纺车或裁衣台4.5米内裁制',
        boutique: '须赴锦绣成衣庄4.5米内当面选购'
      };
      return {
        allowed: false,
        blockedByPlaceGate: true,
        reasonZh: reasonByKind[requiredKind] || reasonByKind.boutique
      };
    }

    if (!Number.isFinite(dist)) dist = 999;
    if (dist > DIEGETIC_TAILOR_INTERACTION_RADIUS_M) {
      const farReasonByKind = {
        dye_vat: '距石染缸超4.5米，请走近浸染',
        tailor_loom: '距纺车裁衣台超4.5米，请走近操作',
        boutique: '距成衣柜台超4.5米，请走近选购'
      };
      return {
        allowed: false,
        blockedByPlaceGate: true,
        distanceM: dist,
        reasonZh: farReasonByKind[requiredKind] || farReasonByKind.boutique
      };
    }

    const validBoutiqueAnchors = new Set([
      'tailor_boutique',
      'tailor_boutique_counter',
      'silk_boutique_shop',
      'boutique_cutting_table',
      'faction_quartermaster_desk',
      'faction_quartermaster_tailor',
      'wandering_peddler_pack',
      'wandering_peddler_find',
      'convoy',
      'boutique'
    ]);
    const validDyeAnchors = new Set([
      'dye_vat',
      'stone_dye_vat',
      'tailoring_loom_bench',
      'homestead_spinning_loom',
      'leased_workshop_tailor_table',
      'boutique_cutting_table',
      'leased_house_dye_vat',
      'homestead_dye_vat',
      'dye_bench',
      'tailor_boutique',
      'tailor_boutique_counter',
      'silk_boutique_shop'
    ]);
    const validTailorLoomAnchors = new Set([
      'tailor_loom',
      'spinning_loom',
      'tailoring_loom_bench',
      'homestead_spinning_loom',
      'leased_workshop_tailor_table',
      'boutique_cutting_table',
      'tailor_boutique',
      'tailor_boutique_counter',
      'silk_boutique_shop'
    ]);

    if (requiredKind === 'dye_vat' && !validDyeAnchors.has(anchor)) {
      return {
        allowed: false,
        blockedByPlaceGate: true,
        reasonZh: '此处并无石砌染布缸或织染台'
      };
    }
    if (requiredKind === 'tailor_loom' && !validTailorLoomAnchors.has(anchor)) {
      return {
        allowed: false,
        blockedByPlaceGate: true,
        reasonZh: '此处并无木纺车或成衣裁剪案'
      };
    }
    if (requiredKind === 'boutique' && !validBoutiqueAnchors.has(anchor)) {
      return {
        allowed: false,
        blockedByPlaceGate: true,
        reasonZh: '此处并非成衣庄、军需官或货郎'
      };
    }

    return { allowed: true, distanceM: dist, anchorType: anchor };
  }

  attemptPhysicalBoutiquePurchase(garmentId, venueContext = {}) {
    const gate = this._validateOnSiteFashionVenueGate('boutique', venueContext);
    if (!gate.allowed) {
      this.showPlaceRequirementToast(gate.reasonZh, 2000);
      return { ok: false, ...gate };
    }
    const playerGold = Number(
      venueContext.playerGoldGp ?? this.state.codexData?.gold ?? 420
    );
    let res;
    if (gate.anchorType.includes('peddler') || gate.anchorType === 'convoy') {
      res = this.wardrobeSystem.buyFromWanderingPeddlerOnSite(garmentId, {
        playerGoldGp: playerGold,
        distanceM: gate.distanceM,
        anchorType: 'wandering_peddler_pack'
      });
    } else if (gate.anchorType.includes('faction')) {
      res = this.wardrobeSystem.commissionFactionTailorOnSite(garmentId, {
        playerGoldGp: playerGold,
        distanceM: gate.distanceM,
        anchorType: 'faction_quartermaster_desk',
        demeanorTag: venueContext.demeanorTag || 'trusted_companion'
      });
    } else {
      res = this.wardrobeSystem.purchaseFromSilkBoutiqueOnSite(garmentId, {
        playerGoldGp: playerGold,
        distanceM: gate.distanceM,
        anchorType: 'tailor_boutique_counter'
      });
    }

    if (res.ok && this.state.codexData && Number.isFinite(res.remainingGoldGp)) {
      this.state.codexData.gold = res.remainingGoldGp;
    }
    this.state.lastWardrobeToastZh = this._clampFashionFocusText25(
      res.ok ? `已购入${res.instance.nameZh}` : res.reasonZh || '未能购入成衣'
    );
    return res;
  }

  attemptPhysicalTailorLoomCraft(garmentId, craftOptions = {}, venueContext = null) {
    const effectiveCtx = venueContext || this.state.boutiqueVenueContext || null;
    const gate = this._validateOnSiteFashionVenueGate('tailor_loom', effectiveCtx);
    if (!gate.allowed) {
      this.showPlaceRequirementToast(gate.reasonZh, 2000);
      return { ok: false, ...gate };
    }
    const validBenchKeys = Object.keys(PHYSICAL_TAILOR_BENCH_TYPES);
    const canonicalBench = PHYSICAL_TAILOR_BENCH_TYPES[gate.anchorType]
      ? gate.anchorType
      : gate.anchorType.includes('leased') && PHYSICAL_TAILOR_BENCH_TYPES.leased_workshop_tailor_table
        ? 'leased_workshop_tailor_table'
        : gate.anchorType.includes('boutique') && PHYSICAL_TAILOR_BENCH_TYPES.boutique_cutting_table
          ? 'boutique_cutting_table'
          : PHYSICAL_TAILOR_BENCH_TYPES.homestead_spinning_loom
            ? 'homestead_spinning_loom'
            : validBenchKeys[0];

    const matInv = this._collectTailoringMaterialInventory(
      craftOptions.materialInventory || effectiveCtx?.materialInventory || null
    );
    const res = this.wardrobeSystem.craftGarmentAtPhysicalTailorBench(garmentId, {
      materialInventory: matInv,
      benchType: canonicalBench,
      anchorType: canonicalBench,
      distanceM: gate.distanceM,
      primaryDyeId: craftOptions.primaryDyeId || undefined,
      accentDyeId: craftOptions.accentDyeId || undefined,
      autoEquipActorId: craftOptions.autoEquip ? 'player' : null
    });

    if (res.ok && res.remainingMaterials && matInv && typeof matInv === 'object') {
      for (const [mk, remQty] of Object.entries(res.remainingMaterials)) {
        if (mk in matInv || !(matInv instanceof Map)) {
          matInv[mk] = remQty;
        }
      }
      this.state.selectedWardrobeUid = res.instance?.uid || this.state.selectedWardrobeUid;
    }
    this.state.lastWardrobeToastZh = this._clampFashionFocusText25(
      res.ok ? `裁成${res.instance.nameZh}收入衣橱` : res.reasonZh || '布匹原料不足'
    );
    return res;
  }

  attemptPhysicalDyeVatApply(instanceUid, dyeSelection = {}, venueContext = {}) {
    const gate = this._validateOnSiteFashionVenueGate('dye_vat', venueContext);
    if (!gate.allowed) {
      this.showPlaceRequirementToast(gate.reasonZh, 2000);
      return { ok: false, ...gate };
    }
    const res = this.wardrobeSystem.dyeOwnedGarment(instanceUid, {
      primaryDyeId: dyeSelection.primaryDyeId || this.state.previewPrimaryDyeId,
      accentDyeId: dyeSelection.accentDyeId || this.state.previewAccentDyeId,
      consumeDyePouches: Boolean(dyeSelection.consumeDyePouches ?? false)
    });
    if (res.ok) {
      const pName = FASHION_DYES_36_CATALOG[res.primaryDyeId]?.nameZh || '';
      const aName = FASHION_DYES_36_CATALOG[res.accentDyeId]?.nameZh || '';
      this.state.lastWardrobeToastZh = this._clampFashionFocusText25(`固染完成：${pName}/${aName}`);
    } else {
      this.state.lastWardrobeToastZh = this._clampFashionFocusText25(res.reasonZh || '浸染未成');
    }
    return res;
  }

  isPhysicalBoutiqueAndDyeBenchModalOpen() {
    return Boolean(
      this.state.boutiqueModalOpen &&
        this.els.boutiqueAndDyeModal &&
        !this.els.boutiqueAndDyeModal.classList.contains('is-hidden')
    );
  }

  closePhysicalBoutiqueAndDyeBenchModal() {
    this.state.boutiqueModalOpen = false;
    this.state.boutiqueVenueContext = null;
    if (this.els.boutiqueAndDyeModal) {
      this.els.boutiqueAndDyeModal.classList.add('is-hidden');
      this.els.boutiqueAndDyeModal.innerHTML = '';
    }
    this.hudModeController?.syncModalVisibility?.(this.els);
    return this;
  }

  closePhysicalBoutiqueOrDyeModal() {
    return this.closePhysicalBoutiqueAndDyeBenchModal();
  }

  openPhysicalBoutiqueAndDyeBenchModal(venueContext = {}, callbacks = {}) {
    const rawAnchor = String(
      venueContext.anchorType || venueContext.benchType || venueContext.placeCategory || ''
    ).toLowerCase();
    let venueMode = 'boutique';
    if (
      venueContext.venueMode === 'tailor_loom' ||
      rawAnchor.includes('loom') ||
      rawAnchor.includes('tailor_table') ||
      rawAnchor.includes('cutting_table')
    ) {
      venueMode = 'tailor_loom';
    } else if (
      venueContext.venueMode === 'dye_vat' ||
      rawAnchor.includes('dye') ||
      String(venueContext.placeCategory || '') === 'dye_vat'
    ) {
      venueMode = 'dye_vat';
    }

    const gate = this._validateOnSiteFashionVenueGate(venueMode, venueContext);
    if (!gate.allowed) {
      this.closePhysicalBoutiqueAndDyeBenchModal();
      this.showPlaceRequirementToast(gate.reasonZh, 2000);
      return {
        ok: false,
        opened: false,
        blockedByPlaceGate: true,
        reasonZh: gate.reasonZh
      };
    }

    const mergedContext = {
      ...venueContext,
      venueMode,
      distanceM: gate.distanceM,
      anchorType: gate.anchorType
    };
    this.state.boutiqueModalOpen = true;
    this.state.boutiqueVenueMode = venueMode;
    this.state.boutiqueVenueContext = mergedContext;
    this._boutiqueCallbacks = callbacks;

    const canBoutique = this._validateOnSiteFashionVenueGate('boutique', mergedContext).allowed;
    const canTailorLoom = this._validateOnSiteFashionVenueGate('tailor_loom', mergedContext).allowed;
    const canDyeVat = this._validateOnSiteFashionVenueGate('dye_vat', mergedContext).allowed;

    const modeSwitchTabs = [];
    if (canBoutique) {
      modeSwitchTabs.push({ id: 'boutique', label: '成衣选购', icon: 'item_gold_coin_pouch' });
    }
    if (canTailorLoom) {
      modeSwitchTabs.push({ id: 'tailor_loom', label: `纺车裁衣(${TAILORING_LOOM_RECIPES_44.length})`, icon: 'arm_archmage_robe' });
    }
    if (canDyeVat) {
      modeSwitchTabs.push({ id: 'dye_vat', label: '双色石染(36)', icon: 'tool_alchemy_mortar_pestle' });
    }

    const panelMode =
      venueMode === 'dye_vat'
        ? 'physical_dye_vat'
        : venueMode === 'tailor_loom'
          ? 'physical_tailor_loom'
          : 'physical_boutique';

    const html = this.renderWardrobeAndDyeingPanel({
      mode: panelMode,
      venueContext: this.state.boutiqueVenueContext
    });

    if (this.els.boutiqueAndDyeModal) {
      const modeTabsHtml =
        modeSwitchTabs.length > 1
          ? `<nav class="v19-workshop-mode-tabs" role="tablist">${modeSwitchTabs
              .map(
                (t) => `
                <button
                  type="button"
                  class="v19-wiz-tag-chip ${t.id === venueMode ? 'is-selected' : ''}"
                  data-v19-workshop-mode="${t.id}"
                >
                  ${renderVoxelIconImgHtml(t.icon, 18)}
                  <span>${escapeHtml(t.label)}</span>
                </button>`
              )
              .join('')}</nav>`
          : '';

      const defaultTitleMap = {
        boutique: '锦绣绸缎成衣庄',
        tailor_loom: '木纺车与农矿裁衣案',
        dye_vat: '染布坊石砌双色染缸'
      };
      const headIconMap = {
        boutique: 'arm_archmage_robe',
        tailor_loom: 'arm_archmage_robe',
        dye_vat: 'tool_alchemy_mortar_pestle'
      };

      this.els.boutiqueAndDyeModal.innerHTML = `
        <div class="v19-boutique-modal-shell brass-etched-frame">
          <header class="v19-boutique-modal-head">
            <div class="v19-boutique-title-cluster">
              ${renderVoxelIconImgHtml(headIconMap[venueMode] || 'arm_archmage_robe', 26)}
              <strong>${escapeHtml(venueContext.venueNameZh || defaultTitleMap[venueMode])}</strong>
            </div>
            ${modeTabsHtml}
            <button type="button" class="crpg-close-medallion v19-wiz-close-btn" data-v19-boutique-close="1" title="离开工坊" aria-label="离开工坊"><svg class="crpg-close-cross" viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg></button>
          </header>
          <div class="v19-boutique-modal-body">${html}</div>
        </div>
      `;
      this.els.boutiqueAndDyeModal.classList.remove('is-hidden');
      this.hudModeController?.syncModalVisibility?.(this.els);
      this._bindPhysicalBoutiqueAndDyeEvents(this.els.boutiqueAndDyeModal);
    }

    return { ok: true, opened: true, venueMode, html };
  }

  renderWardrobeAndDyeingPanel(options = {}) {
    const mode = options.mode || 'portable_wardrobe';
    const summary = this.wardrobeSystem.getActorOutfitSummary('player');
    const ownedList = Array.from(this.wardrobeSystem.ownedGarments.values());

    if (mode === 'portable_wardrobe') {
      const activeSlot = FASHION_SLOTS_7[this.state.wardrobeActiveSlot]
        ? this.state.wardrobeActiveSlot
        : 'upper_outfit';

      const sevenSlotsHtml = FASHION_SLOT_IDS.map((slotId) => {
        const eqRec = summary.slots[slotId];
        const shortSlot = this._resolveFashionSlotShortLabel(slotId);
        const isSel = activeSlot === slotId;

        if (eqRec) {
          const card = buildGarmentDisplayCardModel(eqRec, { slotId });
          return `
            <button
              type="button"
              class="v19-wardrobe-slot-cell ${isSel ? 'is-selected' : ''} is-equipped"
              data-wardrobe-slot="${slotId}"
              data-garment-id="${escapeHtml(card.garmentId)}"
              data-atlas-key="${escapeHtml(card.atlasKey)}"
              style="${escapeHtml(card.cssVarsStyle)}"
              aria-label="${escapeHtml(shortSlot)}"
            >
              <span class="v19-wslot-label">${escapeHtml(shortSlot)}</span>
              ${renderGarmentAtlasThumbnailHtml(eqRec, 44, 'v19-wslot-voxel-48', { slotId })}
              <span class="v19-wslot-dye-pips">
                <i style="background:${card.primaryHex};"></i>
                <i style="background:${card.secondaryHex};"></i>
              </span>
            </button>`;
        }

        const emptyAtlasKey = resolveGarmentAtlasKey(null, slotId);
        return `
          <button
            type="button"
            class="v19-wardrobe-slot-cell ${isSel ? 'is-selected' : ''} is-empty"
            data-wardrobe-slot="${slotId}"
            data-atlas-key="${escapeHtml(emptyAtlasKey)}"
            aria-label="${escapeHtml(shortSlot)}"
          >
            <span class="v19-wslot-label">${escapeHtml(shortSlot)}</span>
            ${renderVoxelIconImgHtml(FASHION_SLOTS_7[slotId].iconKey, 44, 'v19-wslot-voxel-48')}
            <span class="v19-wslot-dye-pips">
              <i style="background:#575248;"></i>
              <i style="background:#cbb799;"></i>
            </span>
          </button>`;
      }).join('');

      const filteredOwned = ownedList.filter(
        (rec) => !options.filterByActiveSlotOnly || rec.slot === activeSlot
      );
      let focusedRec =
        ownedList.find((r) => r.uid === this.state.selectedWardrobeUid) ||
        summary.slots[activeSlot] ||
        filteredOwned[0] ||
        ownedList[0] ||
        null;
      if (focusedRec) {
        this.state.selectedWardrobeUid = focusedRec.uid;
      }

      const catalogList =
        options.showFull140Catalog === true
          ? listAll140GarmentDescriptors()
          : ownedList;

      const ownedGridHtml = catalogList
        .map((rec) => {
          const card = buildGarmentDisplayCardModel(rec);
          const uid = rec.uid || card.garmentId;
          const isWorn = Boolean(rec.uid && summary.slots[rec.slot]?.uid === rec.uid);
          const isSel = Boolean(focusedRec && (focusedRec.uid ? focusedRec.uid === rec.uid : focusedRec.garmentId === card.garmentId));
          return `
            <button
              type="button"
              class="v19-wardrobe-garment-tile ${isSel ? 'is-selected' : ''} ${isWorn ? 'is-worn' : ''}"
              data-wardrobe-equip-uid="${escapeHtml(uid)}"
              data-garment-id="${escapeHtml(card.garmentId)}"
              data-atlas-key="${escapeHtml(card.atlasKey)}"
              style="${escapeHtml(card.cssVarsStyle)}"
              title="${escapeHtml(card.name)}"
            >
              ${renderGarmentAtlasThumbnailHtml(rec, 44, 'v19-wgarment-voxel-48')}
              <span class="v19-wgarment-name-short">${escapeHtml(card.name)}</span>
              <span class="v19-wslot-dye-pips">
                <i style="background:${card.primaryHex};"></i>
                <i style="background:${card.secondaryHex};"></i>
              </span>
              ${isWorn ? '<span class="v19-worn-tag">已穿</span>' : ''}
            </button>`;
        })
        .join('');

      const savedPresetsList = this.wardrobeSystem.listOutfitLookbookPresets();
      const savedBySlot = new Map();
      for (const sp of savedPresetsList) {
        if (Number.isFinite(Number(sp.slotIndex))) {
          savedBySlot.set(Number(sp.slotIndex), sp);
        }
      }
      const selSlotNum = Math.max(
        1,
        Math.min(MAX_OUTFIT_LOOKBOOK_SLOTS, Number(this.state.selectedLookbookSlotIdx) || 1)
      );
      this.state.selectedLookbookSlotIdx = selSlotNum;
      const presets8 = Array.from({ length: MAX_OUTFIT_LOOKBOOK_SLOTS }, (_, idx) => {
        const slotNum = idx + 1;
        const found = savedBySlot.get(slotNum);
        return found
          ? { slotNum, occupied: true, nameZh: found.nameZh || `方案${slotNum}` }
          : { slotNum, occupied: false, nameZh: '' };
      });
      const lookbookSlotsHtml = presets8
        .map((slotRec) => {
          const slotNum = slotRec.slotNum;
          const isSel = slotNum === selSlotNum;
          const shortLbl = slotRec.occupied
            ? Array.from(cleanText(slotRec.nameZh || `方案${slotNum}`)).slice(0, 4).join('')
            : `空槽${slotNum}`;
          return `
            <button
              type="button"
              class="v19-lookbook-slot-chip ${isSel ? 'is-selected' : ''} ${slotRec.occupied ? 'is-occupied' : 'is-empty'}"
              data-lookbook-slot="${slotNum}"
              title="${escapeHtml(slotRec.occupied ? `点击换穿：${slotRec.nameZh}` : `槽位 ${slotNum}（选中后存入当前穿搭）`)}"
            >
              ${renderVoxelIconImgHtml(slotRec.occupied ? 'arm_archmage_robe' : 'hud_backpack_knapsack', 16)}
              <span>${escapeHtml(shortLbl)}</span>
            </button>`;
        })
        .join('');

      const activePresetRec = presets8[selSlotNum - 1] || { slotNum: selSlotNum, occupied: false };
      const socialImp = describeEquippedFashionSocialImpression(this.wardrobeSystem, 'player');
      const socialTag25 = this._clampFashionFocusText25(
        socialImp?.overallStyleHeadlineZh || socialImp?.impressionTagsZh?.[0] || '朴素整洁的行旅常服'
      );

      let inspectorHtml =
        '<div class="v19-wardrobe-focus-card"><p class="v19-wfocus-note" data-wardrobe-card-desc="1">衣橱暂无已购服饰</p></div>';
      if (focusedRec) {
        const focusedCard = buildGarmentDisplayCardModel(focusedRec);
        const isWorn = summary.slots[focusedRec.slot]?.uid === focusedRec.uid;
        const shortNote25 = this._clampFashionFocusText25(
          `主色${focusedCard.primaryDyeNameZh}，滚边${focusedCard.secondaryDyeNameZh}。`
        );
        inspectorHtml = `
          <div class="v19-wardrobe-focus-card" data-wardrobe-inspector="1" data-garment-id="${escapeHtml(focusedCard.garmentId)}" data-atlas-key="${escapeHtml(focusedCard.atlasKey)}" style="${escapeHtml(focusedCard.cssVarsStyle)}">
            <div class="v19-wfocus-head">
              ${renderGarmentAtlasThumbnailHtml(focusedRec, 48)}
              <div class="v19-wfocus-titles">
                <strong>${escapeHtml(focusedCard.name)}</strong>
                <span class="v19-wfocus-slot">${escapeHtml(this._resolveFashionSlotShortLabel(focusedRec.slot))}</span>
              </div>
            </div>
            <p class="v19-wfocus-note" data-wardrobe-card-desc="1">${escapeHtml(shortNote25)}</p>
            <div class="v19-wfocus-impression-pill">${escapeHtml(socialTag25)}</div>
            <div class="v19-wfocus-actions">
              ${
                isWorn
                  ? `<button type="button" class="crpg-brass-btn" data-wardrobe-unequip-slot="${escapeHtml(focusedRec.slot)}">卸下部位</button>`
                  : `<button type="button" class="crpg-brass-btn btn-crimson" data-wardrobe-wear-uid="${escapeHtml(focusedRec.uid)}">更换穿搭</button>`
              }
            </div>
            <div class="v19-wfocus-diegetic-hint">裁衣赴纺车，染色赴石染缸</div>
          </div>
        `;
      }

      return `
        <div class="v19-portable-wardrobe-wrap" data-wardrobe-mode="portable_wardrobe">
          <div class="v19-lookbook-preset-bar" aria-label="八槽穿搭方案预设栏">
            <div class="v19-lookbook-slots-row">${lookbookSlotsHtml}</div>
            <div class="v19-lookbook-actions-row">
              <button type="button" class="v19-wiz-tag-chip" data-lookbook-save="${selSlotNum}">存入槽${selSlotNum}</button>
              ${
                activePresetRec.occupied
                  ? `<button type="button" class="v19-wiz-tag-chip" data-lookbook-equip="${selSlotNum}">换穿</button><button type="button" class="v19-wiz-tag-chip" data-lookbook-delete="${selSlotNum}">清空</button>`
                  : ''
              }
            </div>
          </div>
          <div class="v19-portable-wardrobe-pane">
            <div class="v19-wardrobe-7slots-col" aria-label="七部位穿搭槽">
              ${sevenSlotsHtml}
            </div>
            <div class="v19-wardrobe-owned-col" aria-label="已拥有服饰网格">
              <div class="v19-wardrobe-owned-grid">${ownedGridHtml}</div>
            </div>
            <div class="v19-wardrobe-inspector-col">
              ${inspectorHtml}
            </div>
          </div>
        </div>
      `;
    }

    if (mode === 'physical_tailor_loom') {
      const loomGate = this._validateOnSiteFashionVenueGate('tailor_loom', options.venueContext);
      if (!loomGate.allowed) {
        return `<div class="v19-venue-blocked-notice">${escapeHtml(loomGate.reasonZh)}</div>`;
      }

      const activeLoomSlot =
        this.state.selectedTailorLoomSlot === 'all' || FASHION_SLOTS_7[this.state.selectedTailorLoomSlot]
          ? this.state.selectedTailorLoomSlot || 'all'
          : 'all';

      const slotFilterHtml = [
        `<button type="button" class="v19-wiz-tag-chip ${activeLoomSlot === 'all' ? 'is-selected' : ''}" data-loom-slot="all">${renderVoxelIconImgHtml('arm_archmage_robe', 18)}<span>全部(${TAILORING_LOOM_RECIPES_44.length})</span></button>`,
        ...FASHION_SLOT_IDS.map((sid) => {
          const lbl = this._resolveFashionSlotShortLabel(sid);
          return `<button type="button" class="v19-wiz-tag-chip ${sid === activeLoomSlot ? 'is-selected' : ''}" data-loom-slot="${sid}">${renderVoxelIconImgHtml(FASHION_SLOTS_7[sid].iconKey, 18)}<span>${escapeHtml(lbl)}</span></button>`;
        })
      ].join('');

      const filteredRecipes =
        activeLoomSlot === 'all'
          ? TAILORING_LOOM_RECIPES_44
          : TAILORING_LOOM_RECIPES_44.filter((r) => r.slot === activeLoomSlot);

      const selectedRecipe =
        filteredRecipes.find((r) => r.garmentId === this.state.selectedTailorRecipeGarmentId) ||
        filteredRecipes[0] ||
        TAILORING_LOOM_RECIPES_44[0];
      if (selectedRecipe) {
        this.state.selectedTailorRecipeGarmentId = selectedRecipe.garmentId;
      }

      const matInv = this._collectTailoringMaterialInventory(options.venueContext?.materialInventory);
      const isMapBag = matInv instanceof Map;
      const readRawKey = (k) => Math.max(0, Math.floor(Number(isMapBag ? matInv.get(k) : matInv?.[k]) || 0));
      const readOwnedQty = (mk) => {
        const direct = readRawKey(mk);
        if (direct > 0) return direct;
        const aliases = TAILORING_CANONICAL_RAW_MATERIALS[mk]?.aliases || [];
        for (const al of aliases) {
          const av = readRawKey(al);
          if (av > 0) return av;
        }
        return 0;
      };
      const normalizeReqList = (rec) => {
        if (Array.isArray(rec?.requiredMaterials)) return rec.requiredMaterials;
        if (rec?.materials && typeof rec.materials === 'object') {
          return Object.entries(rec.materials).map(([itemId, qty]) => ({
            itemId,
            nameZh: TAILORING_CANONICAL_RAW_MATERIALS[itemId]?.nameZh || itemId,
            qty: Number(qty) || 1
          }));
        }
        return [];
      };

      const recipeCardsHtml = filteredRecipes
        .map((rec) => {
          const bp = getGarmentDescriptor(rec.garmentId) || getFashionGarmentById(rec.garmentId) || rec;
          const card = buildGarmentDisplayCardModel(bp);
          const isSel = selectedRecipe?.garmentId === rec.garmentId;
          const reqList = normalizeReqList(rec);
          const matPillsHtml = reqList
            .map((req) => {
              const have = readOwnedQty(req.itemId);
              const shortMat = Array.from(
                req.nameZh || TAILORING_CANONICAL_RAW_MATERIALS[req.itemId]?.nameZh || '布料'
              )
                .slice(-2)
                .join('');
              return `<span class="v19-loom-mat-mini ${have >= req.qty ? 'is-ok' : 'is-lack'}">${renderVoxelIconImgHtml(this._resolveTailorMaterialVoxelIconId(req.itemId), 15)}<span>${escapeHtml(shortMat)}${have}/${req.qty}</span></span>`;
            })
            .join('');
          return `
            <button
              type="button"
              class="v19-boutique-rack-card v19-loom-recipe-card ${isSel ? 'is-selected' : ''}"
              data-loom-pick="${escapeHtml(rec.garmentId)}"
              data-garment-id="${escapeHtml(card.garmentId)}"
              data-atlas-key="${escapeHtml(card.atlasKey)}"
              style="${escapeHtml(card.cssVarsStyle)}"
            >
              ${renderGarmentAtlasThumbnailHtml(bp, 42)}
              <span class="v19-boutique-card-meta">
                <strong>${escapeHtml(rec.garmentNameZh || card.name)}</strong>
                <span class="v19-loom-mat-row tabular-nums">${matPillsHtml}</span>
              </span>
            </button>`;
        })
        .join('');

      let loomDetailHtml = '';
      if (selectedRecipe) {
        const bp =
          getGarmentDescriptor(selectedRecipe.garmentId) ||
          getFashionGarmentById(selectedRecipe.garmentId) ||
          selectedRecipe;
        const card = buildGarmentDisplayCardModel(bp);
        const reqList = normalizeReqList(selectedRecipe);
        const canCraftAll = reqList.every((req) => readOwnedQty(req.itemId) >= req.qty);
        const colShort = Array.from(FASHION_COLLECTIONS_8[selectedRecipe.collectionId]?.nameZh || '手工衣裳')
          .slice(0, 8)
          .join('');
        const desc25 = this._clampFashionFocusText25(
          selectedRecipe.craftNoteZh || `${colShort}，纺车农矿布料亲手裁制。`
        );
        const reqRowsHtml = reqList
          .map((req) => {
            const have = readOwnedQty(req.itemId);
            const fullMatZh = req.nameZh || TAILORING_CANONICAL_RAW_MATERIALS[req.itemId]?.nameZh || req.itemId;
            return `
              <div class="v19-loom-req-chip ${have >= req.qty ? 'is-ok' : 'is-lack'}">
                ${renderVoxelIconImgHtml(this._resolveTailorMaterialVoxelIconId(req.itemId), 20)}
                <span>${escapeHtml(fullMatZh)}</span>
                <strong class="tabular-nums">${have}/${req.qty}</strong>
              </div>`;
          })
          .join('');

        loomDetailHtml = `
          <aside class="v19-wardrobe-focus-card" data-loom-inspector="1" data-garment-id="${escapeHtml(card.garmentId)}" data-atlas-key="${escapeHtml(card.atlasKey)}" style="${escapeHtml(card.cssVarsStyle)}">
            <div class="v19-wfocus-head">
              ${renderGarmentAtlasThumbnailHtml(bp, 48)}
              <div class="v19-wfocus-titles">
                <strong>${escapeHtml(selectedRecipe.garmentNameZh || card.name)}</strong>
                <span class="v19-wfocus-slot">${escapeHtml(this._resolveFashionSlotShortLabel(selectedRecipe.slot))}</span>
              </div>
            </div>
            <p class="v19-wfocus-note" data-wardrobe-card-desc="1">${escapeHtml(desc25)}</p>
            <div class="v19-loom-req-list">${reqRowsHtml}</div>
            <button
              type="button"
              class="crpg-brass-btn btn-crimson"
              data-loom-craft="${escapeHtml(selectedRecipe.garmentId)}"
              title="${canCraftAll ? '纺车亲手裁制' : '农矿布料不足'}"
              aria-label="${canCraftAll ? '纺车亲手裁制' : '农矿布料不足'}"
              ${canCraftAll ? '' : 'disabled'}
            >
              ${renderVoxelIconImgHtml('arm_archmage_robe', 18)}
              <span>${canCraftAll ? '裁制衣饰' : '布料不足'}</span>
            </button>
            ${this.state.lastWardrobeToastZh ? `<div class="v19-wfocus-toast">${escapeHtml(this._clampFashionFocusText25(this.state.lastWardrobeToastZh))}</div>` : ''}
          </aside>
        `;
      }

      return `
        <div class="v19-physical-tailor-loom-pane" data-wardrobe-mode="physical_tailor_loom">
          <div class="v19-boutique-slot-bar">${slotFilterHtml}</div>
          <div class="v19-boutique-split">
            <div class="v19-boutique-rack-grid">${recipeCardsHtml}</div>
            ${loomDetailHtml}
          </div>
        </div>
      `;
    }

    if (mode === 'physical_boutique') {
      const gate = this._validateOnSiteFashionVenueGate('boutique', options.venueContext);
      if (!gate.allowed) {
        return `<div class="v19-venue-blocked-notice">${escapeHtml(gate.reasonZh)}</div>`;
      }

      const activeSlot = FASHION_SLOTS_7[this.state.selectedBoutiqueSlot]
        ? this.state.selectedBoutiqueSlot
        : 'upper_outfit';
      const channelFilter =
        gate.anchorType.includes('peddler') || gate.anchorType === 'convoy'
          ? 'wandering_peddler_find'
          : gate.anchorType.includes('faction')
            ? 'faction_quartermaster_tailor'
            : 'silk_boutique_shop';

      const slotTabsHtml = FASHION_SLOT_IDS.map((sid) => {
        const lbl = this._resolveFashionSlotShortLabel(sid);
        return `<button type="button" class="v19-wiz-tag-chip ${sid === activeSlot ? 'is-selected' : ''}" data-boutique-slot="${sid}">${renderVoxelIconImgHtml(FASHION_SLOTS_7[sid].iconKey, 20)}<span>${escapeHtml(lbl)}</span></button>`;
      }).join('');

      const rackItems = FASHION_GARMENTS_140_LIST.filter(
        (g) =>
          g.slot === activeSlot &&
          g.acquisitionChannels.some((c) => c.channelType === channelFilter)
      );

      const selectedBp =
        rackItems.find((g) => g.id === this.state.selectedBoutiqueGarmentId) ||
        rackItems[0] ||
        null;
      if (selectedBp) this.state.selectedBoutiqueGarmentId = selectedBp.id;

      const rackHtml = rackItems
        .map((bp) => {
          const route = bp.acquisitionChannels.find((c) => c.channelType === channelFilter);
          const priceGp = route?.priceGp ?? 48;
          const card = buildGarmentDisplayCardModel(bp, { priceGp });
          const isSel = selectedBp?.id === bp.id;
          return `
            <button
              type="button"
              class="v19-boutique-rack-card ${isSel ? 'is-selected' : ''}"
              data-boutique-pick="${escapeHtml(bp.id)}"
              data-garment-id="${escapeHtml(card.garmentId)}"
              data-atlas-key="${escapeHtml(card.atlasKey)}"
              style="${escapeHtml(card.cssVarsStyle)}"
            >
              ${renderGarmentAtlasThumbnailHtml(bp, 44)}
              <span class="v19-boutique-card-meta">
                <strong>${escapeHtml(card.name)}</strong>
                <span class="tabular-nums">${priceGp} 金币</span>
              </span>
              <span class="v19-wslot-dye-pips">
                <i style="background:${card.primaryHex};"></i>
                <i style="background:${card.secondaryHex};"></i>
              </span>
            </button>`;
        })
        .join('');

      let detailHtml = '';
      if (selectedBp) {
        const route = selectedBp.acquisitionChannels.find((c) => c.channelType === channelFilter);
        const priceGp = route?.priceGp ?? 48;
        const card = buildGarmentDisplayCardModel(selectedBp, { priceGp });
        const colName = Array.from(FASHION_COLLECTIONS_8[selectedBp.collectionId]?.nameZh || '成衣佳品')
          .slice(0, 10)
          .join('');
        const cardNote25 = this._clampFashionFocusText25(`${colName}，售${priceGp}金币。`);
        detailHtml = `
          <aside class="v19-wardrobe-focus-card" data-garment-id="${escapeHtml(card.garmentId)}" data-atlas-key="${escapeHtml(card.atlasKey)}" style="${escapeHtml(card.cssVarsStyle)}">
            <div class="v19-wfocus-head">
              ${renderGarmentAtlasThumbnailHtml(selectedBp, 48)}
              <div class="v19-wfocus-titles">
                <strong>${escapeHtml(card.name)}</strong>
                <span class="v19-wfocus-slot">${escapeHtml(this._resolveFashionSlotShortLabel(selectedBp.slot))}</span>
              </div>
            </div>
            <p class="v19-wfocus-note" data-wardrobe-card-desc="1">${escapeHtml(cardNote25)}</p>
            <button type="button" class="crpg-brass-btn btn-crimson" data-boutique-buy="${escapeHtml(selectedBp.id)}" title="当面购入 (${priceGp} GP)" aria-label="当面购入 (${priceGp} GP)">
              ${renderVoxelIconImgHtml('item_gold_coin_pouch', 18)}
              <span>购入 (${priceGp} GP)</span>
            </button>
            ${this.state.lastWardrobeToastZh ? `<div class="v19-wfocus-toast">${escapeHtml(this._clampFashionFocusText25(this.state.lastWardrobeToastZh))}</div>` : ''}
          </aside>
        `;
      }

      return `
        <div class="v19-physical-boutique-pane" data-wardrobe-mode="physical_boutique">
          <div class="v19-boutique-slot-bar">${slotTabsHtml}</div>
          <div class="v19-boutique-split">
            <div class="v19-boutique-rack-grid">${rackHtml}</div>
            ${detailHtml}
          </div>
        </div>
      `;
    }

    const dyeGate = this._validateOnSiteFashionVenueGate('dye_vat', options.venueContext);
    if (!dyeGate.allowed) {
      return `<div class="v19-venue-blocked-notice">${escapeHtml(dyeGate.reasonZh)}</div>`;
    }

    const targetGarment =
      ownedList.find((r) => r.uid === this.state.selectedWardrobeUid) ||
      ownedList[0] ||
      null;
    if (targetGarment) {
      this.state.selectedWardrobeUid = targetGarment.uid;
      if (!this.state.previewPrimaryDyeId) this.state.previewPrimaryDyeId = targetGarment.primaryDyeId;
      if (!this.state.previewAccentDyeId) this.state.previewAccentDyeId = targetGarment.accentDyeId;
    }

    const activeChannel = this.state.activeDyeChannel === 'accent' ? 'accent' : 'primary';
    const priEntry = resolveFashionDyeEntry(
      this.state.previewPrimaryDyeId || targetGarment?.primaryDyeId || 'dye_woad_indigo'
    );
    const accEntry = resolveFashionDyeEntry(
      this.state.previewAccentDyeId || targetGarment?.accentDyeId || 'dye_raw_flax_oat'
    );

    const ownedSelectorHtml = ownedList
      .map((rec) => {
        const isSel = targetGarment?.uid === rec.uid;
        const card = buildGarmentDisplayCardModel(rec);
        return `
          <button
            type="button"
            class="v19-wardrobe-garment-tile ${isSel ? 'is-selected' : ''}"
            data-dyevat-garment="${escapeHtml(rec.uid)}"
            data-garment-id="${escapeHtml(card.garmentId)}"
            data-atlas-key="${escapeHtml(card.atlasKey)}"
            style="${escapeHtml(card.cssVarsStyle)}"
            title="${escapeHtml(card.name)}"
          >
            ${renderGarmentAtlasThumbnailHtml(rec, 44)}
            <span class="v19-wgarment-name-short">${escapeHtml(card.name)}</span>
          </button>`;
      })
      .join('');

    const activeDyeIdForWheel = activeChannel === 'primary' ? priEntry.id : accEntry.id;
    const thirtySixColorWheelHtml = FASHION_DYES_36_LIST.map((dye) => {
      const isPicked = dye.id === activeDyeIdForWheel;
      return `
        <button
          type="button"
          class="v19-dye-circle-chip ${isPicked ? 'is-selected' : ''}"
          style="background:${dye.hex};"
          data-dyevat-pick-color="${escapeHtml(dye.id)}"
          title="${escapeHtml(dye.nameZh)}"
          aria-label="${escapeHtml(dye.nameZh)}"
        ></button>`;
    }).join('');

    const previewNote25 = this._clampFashionFocusText25(
      `主色${priEntry.nameZh}，辅色${accEntry.nameZh}。`
    );

    const previewCard = targetGarment
      ? buildGarmentDisplayCardModel(targetGarment, {
          primaryDyeId: priEntry.id,
          secondaryDyeId: accEntry.id
        })
      : null;

    return `
      <div class="v19-physical-dyevat-pane" data-wardrobe-mode="physical_dye_vat">
        <div class="v19-dyevat-left-garments">
          <div class="v19-wiz-sec-lbl">待染衣裳</div>
          <div class="v19-wardrobe-owned-grid">${ownedSelectorHtml}</div>
        </div>

        <div class="v19-dyevat-center-wheel">
          <div class="v19-dyevat-channel-tabs" role="tablist">
            <button
              type="button"
              class="v19-dyevat-ch-btn ${activeChannel === 'primary' ? 'is-active' : ''}"
              data-dyevat-channel="primary"
            >
              <span class="v19-dye-ch-dot" style="background:${priEntry.hex};"></span>
              <span>主面料色</span>
            </button>
            <button
              type="button"
              class="v19-dyevat-ch-btn ${activeChannel === 'accent' ? 'is-active' : ''}"
              data-dyevat-channel="accent"
            >
              <span class="v19-dye-ch-dot" style="background:${accEntry.hex};"></span>
              <span>滚边副色</span>
            </button>
          </div>

          <div class="v19-dye-36-grid" aria-label="三十六色植物矿物圆形色盘">
            ${thirtySixColorWheelHtml}
          </div>
        </div>

        <aside class="v19-wardrobe-focus-card" ${previewCard ? `data-garment-id="${escapeHtml(previewCard.garmentId)}" data-atlas-key="${escapeHtml(previewCard.atlasKey)}" style="${escapeHtml(previewCard.cssVarsStyle)}"` : ''}>
          ${
            targetGarment && previewCard
              ? `
              <div class="v19-wfocus-head">
                ${renderGarmentAtlasThumbnailHtml(targetGarment, 48, '', {
                  primaryDyeId: priEntry.id,
                  secondaryDyeId: accEntry.id
                })}
                <div class="v19-wfocus-titles">
                  <strong>${escapeHtml(previewCard.name)}</strong>
                  <span class="v19-dyevat-paste-row">
                    ${renderVoxelIconImgHtml('tool_alchemy_mortar_pestle', 22)}
                    <span>草木矿物染膏</span>
                  </span>
                </div>
              </div>
              <p class="v19-wfocus-note" data-wardrobe-card-desc="1">${escapeHtml(previewNote25)}</p>
              <button
                type="button"
                class="crpg-brass-btn btn-crimson"
                data-dyevat-apply="${escapeHtml(targetGarment.uid)}"
                title="浸缸双色固染"
                aria-label="浸缸双色固染"
              >
                ${renderVoxelIconImgHtml('tool_alchemy_mortar_pestle', 18)}
                <span>双色固染</span>
              </button>
              ${this.state.lastWardrobeToastZh ? `<div class="v19-wfocus-toast">${escapeHtml(this._clampFashionFocusText25(this.state.lastWardrobeToastZh))}</div>` : ''}
            `
              : '<p class="v19-wfocus-note" data-wardrobe-card-desc="1">尚无可浸染衣物</p>'
          }
        </aside>
      </div>
    `;
  }

  _bindPortableWardrobeEventsInScope(scopeEl, onRefresh) {
    if (!scopeEl) return;
    scopeEl.querySelectorAll('[data-wardrobe-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotId = btn.getAttribute('data-wardrobe-slot');
        this.state.wardrobeActiveSlot = slotId;
        const eq = this.wardrobeSystem.getActorOutfitSummary('player').slots[slotId];
        if (eq) this.state.selectedWardrobeUid = eq.uid;
        const rig = this.getCharacterCreationStudioRig3D();
        if (rig && STUDIO_WARDROBE_SLOT_CAMERA_MODE_MAP[slotId]) {
          rig.focusSlotOrSection(slotId);
          rig.update?.(0.05);
        }
        if (onRefresh) onRefresh();
      });
    });

    scopeEl.querySelectorAll('[data-wardrobe-equip-uid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-wardrobe-equip-uid');
        this.state.selectedWardrobeUid = uid;
        this.wardrobeSystem.equipGarment('player', uid);
        if (onRefresh) onRefresh();
      });
    });

    scopeEl.querySelectorAll('[data-wardrobe-wear-uid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-wardrobe-wear-uid');
        this.wardrobeSystem.equipGarment('player', uid);
        if (onRefresh) onRefresh();
      });
    });

    scopeEl.querySelectorAll('[data-wardrobe-unequip-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotId = btn.getAttribute('data-wardrobe-unequip-slot');
        this.wardrobeSystem.unequipSlot('player', slotId);
        if (onRefresh) onRefresh();
      });
    });

    scopeEl.querySelectorAll('[data-lookbook-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotNum = Number(btn.getAttribute('data-lookbook-slot')) || 1;
        this.state.selectedLookbookSlotIdx = slotNum;
        const saved = this.wardrobeSystem
          .listOutfitLookbookPresets()
          .find((p) => Number(p.slotIndex) === slotNum);
        if (saved) {
          this.wardrobeSystem.equipOutfitLookbookPreset(slotNum, 'player');
        }
        if (onRefresh) onRefresh();
      });
    });

    scopeEl.querySelectorAll('[data-lookbook-save]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotNum = Number(btn.getAttribute('data-lookbook-save')) || 1;
        this.state.selectedLookbookSlotIdx = slotNum;
        this.wardrobeSystem.saveOutfitLookbookPreset(slotNum, `方案${slotNum}`, 'player');
        if (onRefresh) onRefresh();
      });
    });

    scopeEl.querySelectorAll('[data-lookbook-equip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotNum = Number(btn.getAttribute('data-lookbook-equip')) || 1;
        this.state.selectedLookbookSlotIdx = slotNum;
        this.wardrobeSystem.equipOutfitLookbookPreset(slotNum, 'player');
        if (onRefresh) onRefresh();
      });
    });

    scopeEl.querySelectorAll('[data-lookbook-delete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotNum = Number(btn.getAttribute('data-lookbook-delete')) || 1;
        this.wardrobeSystem.deleteOutfitLookbookPreset(slotNum);
        if (onRefresh) onRefresh();
      });
    });
  }

  _bindPhysicalBoutiqueAndDyeEvents(modalEl) {
    if (!modalEl) return;
    const refreshModal = () => {
      if (!this.state.boutiqueModalOpen || !this.state.boutiqueVenueContext) return;
      this.openPhysicalBoutiqueAndDyeBenchModal(
        this.state.boutiqueVenueContext,
        this._boutiqueCallbacks || {}
      );
    };

    const closeBtn = modalEl.querySelector('[data-v19-boutique-close]');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.closePhysicalBoutiqueAndDyeBenchModal());
    }

    modalEl.querySelectorAll('[data-v19-workshop-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.getAttribute('data-v19-workshop-mode') || 'boutique';
        if (!this.state.boutiqueVenueContext) return;
        this.state.lastWardrobeToastZh = '';
        this.openPhysicalBoutiqueAndDyeBenchModal(
          {
            ...this.state.boutiqueVenueContext,
            venueMode: nextMode
          },
          this._boutiqueCallbacks || {}
        );
      });
    });

    modalEl.querySelectorAll('[data-boutique-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.selectedBoutiqueSlot = btn.getAttribute('data-boutique-slot');
        this.state.selectedBoutiqueGarmentId = null;
        refreshModal();
      });
    });

    modalEl.querySelectorAll('[data-boutique-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.selectedBoutiqueGarmentId = btn.getAttribute('data-boutique-pick');
        refreshModal();
      });
    });

    modalEl.querySelectorAll('[data-boutique-buy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gid = btn.getAttribute('data-boutique-buy');
        this.attemptPhysicalBoutiquePurchase(gid, this.state.boutiqueVenueContext);
        refreshModal();
      });
    });

    modalEl.querySelectorAll('[data-loom-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.selectedTailorLoomSlot = btn.getAttribute('data-loom-slot') || 'all';
        this.state.selectedTailorRecipeGarmentId = null;
        refreshModal();
      });
    });

    modalEl.querySelectorAll('[data-loom-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.selectedTailorRecipeGarmentId = btn.getAttribute('data-loom-pick');
        refreshModal();
      });
    });

    modalEl.querySelectorAll('[data-loom-craft]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gid = btn.getAttribute('data-loom-craft');
        this.attemptPhysicalTailorLoomCraft(gid, {}, this.state.boutiqueVenueContext);
        refreshModal();
      });
    });

    modalEl.querySelectorAll('[data-dyevat-garment]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-dyevat-garment');
        this.state.selectedWardrobeUid = uid;
        const rec = this.wardrobeSystem.ownedGarments.get(uid);
        if (rec) {
          this.state.previewPrimaryDyeId = rec.primaryDyeId;
          this.state.previewAccentDyeId = rec.accentDyeId;
        }
        refreshModal();
      });
    });

    modalEl.querySelectorAll('[data-dyevat-channel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.activeDyeChannel = btn.getAttribute('data-dyevat-channel') === 'accent' ? 'accent' : 'primary';
        refreshModal();
      });
    });

    modalEl.querySelectorAll('[data-dyevat-pick-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dyeId = btn.getAttribute('data-dyevat-pick-color');
        if (this.state.activeDyeChannel === 'accent') {
          this.state.previewAccentDyeId = dyeId;
        } else {
          this.state.previewPrimaryDyeId = dyeId;
        }
        refreshModal();
      });
    });

    modalEl.querySelectorAll('[data-dyevat-apply]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-dyevat-apply');
        this.attemptPhysicalDyeVatApply(
          uid,
          {
            primaryDyeId: this.state.previewPrimaryDyeId,
            accentDyeId: this.state.previewAccentDyeId
          },
          this.state.boutiqueVenueContext
        );
        refreshModal();
      });
    });
  }

  /* ---- Programmatic Peripheral HUD Bounding-Box Zero-Overlap Auditor ---- */
  auditHudElementBoundingBoxes(viewportWOrOptions = {}, maybeViewportH = undefined, extraOptions = {}) {
    return computeHudBoundingBoxAudit(this, viewportWOrOptions, maybeViewportH, extraOptions);
  }
}

export const CANONICAL_F1_F6_STRATUM_HUD_PROFILES = Object.freeze({
  1: Object.freeze({
    floor: 1,
    stratumNameZh: '采光天井墓廊与走路菇草坡',
    elevationDropMeters: -54,
    safeHouseNameZh: '天井篝火铁锅屋',
    defaultSafeHouseDistM: 26,
    defaultBearingDeg: 45,
    sunkenHouseZh: '石砌守墓人小屋',
    residentNpcZh: '芙兰驻留'
  }),
  2: Object.freeze({
    floor: 2,
    stratumNameZh: '荧光巨蕈林与沉钟净水暗渠',
    elevationDropMeters: -128,
    safeHouseNameZh: '石拱桥铁锅安全屋',
    defaultSafeHouseDistM: 38,
    defaultBearingDeg: 90,
    sunkenHouseZh: '净水闸守渠砖屋',
    residentNpcZh: '露妲驻留'
  }),
  3: Object.freeze({
    floor: 3,
    stratumNameZh: '迷雾地热花房与霜脊冰裂竖井',
    elevationDropMeters: -216,
    safeHouseNameZh: '地热暖泉铁锅屋',
    defaultSafeHouseDistM: 44,
    defaultBearingDeg: 135,
    sunkenHouseZh: '半塌玻璃温室石屋',
    residentNpcZh: '药师薇薇安驻留'
  }),
  4: Object.freeze({
    floor: 4,
    stratumNameZh: '矮人地热锻炉裂谷与沉陷卫戍堡',
    elevationDropMeters: -312,
    safeHouseNameZh: '旧锻炉余烬安全屋',
    defaultSafeHouseDistM: 52,
    defaultBearingDeg: 225,
    sunkenHouseZh: '玄武岩铁匠石屋',
    residentNpcZh: '格鲁姆·野椒驻留'
  }),
  5: Object.freeze({
    floor: 5,
    stratumNameZh: '沉没黄金乡田庄与青铜封门礼拜堂',
    elevationDropMeters: -425,
    safeHouseNameZh: '黄金古井铁锅安全屋',
    defaultSafeHouseDistM: 61,
    defaultBearingDeg: 315,
    sunkenHouseZh: '黄金乡石砌农舍',
    residentNpcZh: '杜拉汉·凯乌斯巡守'
  }),
  6: Object.freeze({
    floor: 6,
    stratumNameZh: '陨星观星坠落天坑与烬冠魔晶深渊',
    elevationDropMeters: -560,
    safeHouseNameZh: '星陨石龛铁锅安全屋',
    defaultSafeHouseDistM: 48,
    defaultBearingDeg: 0,
    sunkenHouseZh: '观星司残塔石庐',
    residentNpcZh: '星野·观星司驻留'
  })
});

export class LabyrinthStratumHudBanner {
  constructor(hud = null) {
    this.hud = hud;
  }

  static renderEightDirectionCompassSvg(bearingDeg = 45) {
    const deg = Number.isFinite(Number(bearingDeg)) ? Number(bearingDeg) : 45;
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9.6" fill="#0c1119" stroke="#e3b15a" stroke-width="1.25"/>
      <path d="M12 2.4V4.4M12 19.6V21.6M2.4 12H4.4M19.6 12H21.6M5.2 5.2L6.6 6.6M17.4 17.4L18.8 18.8M18.8 5.2L17.4 6.6M6.6 17.4L5.2 18.8" stroke="rgba(246,213,142,0.55)" stroke-width="1"/>
      <g transform="rotate(${deg.toFixed(1)} 12 12)">
        <path d="M12 3.4L14.8 12L12 10.3L9.2 12Z" fill="#4ade80"/>
        <path d="M12 20.6L14.3 12L12 13.7L9.7 12Z" fill="#9a7640"/>
      </g>
      <circle cx="12" cy="12" r="1.5" fill="#fef08a"/>
    </svg>`;
  }

  static renderInnerMarkup(state = {}) {
    const floorDepth = Math.max(1, Number(state.floorDepth || 1));
    const shortBiomeMap = {
      1: '采光墓廊',
      2: '暗河菌林',
      3: '地热花房',
      4: '矮人锻谷',
      5: '黄金田庄',
      6: '陨星深渊'
    };
    const rawBiome = cleanText(state.shortStratumNameZh || shortBiomeMap[floorDepth] || state.stratumNameZh || '迷宫地层').slice(0, 6);
    const elevVal = Math.round(Number(state.elevationDropMeters ?? -54));
    const elevSigned = elevVal > 0 ? -elevVal : elevVal;
    const capsuleText = `地下 F${floorDepth} ${rawBiome} | 落差 ${elevSigned}m`;
    return `
      ${renderVoxelIconImgHtml('hud_labyrinth_stone_gate', 18, 'v19-stratum-voxel-icon')}
      <span class="v19-stratum-capsule-text tabular-nums">${escapeHtml(capsuleText)}</span>
    `;
  }

  update(stratumData = null) {
    return this.hud ? this.hud.updateLabyrinthStratumHud(stratumData) : null;
  }

  foldForSurface() {
    return this.hud ? this.hud.hideLabyrinthStratumHud() : null;
  }
}

function evaluateSingleHudBoundingBoxPass(hud, options = {}) {
  const vw = Number(
    options.viewportWidth ||
      (typeof window !== 'undefined' && window.innerWidth ? window.innerWidth : 1440)
  );
  const vh = Number(
    options.viewportHeight ||
      (typeof window !== 'undefined' && window.innerHeight ? window.innerHeight : 900)
  );
  const viewportAreaPx2 = vw * vh;

  const els = hud?.els || {};
  const uiLayer = els.uiLayer;
  const activeHudMode = options.hudMode
    ? normalizeHudMode(options.hudMode)
    : hud?.getHudMode?.() || normalizeHudMode(hud?.state?.mode, 'exploration');

  const inTitleMode = Boolean(
    (activeHudMode === 'title' || uiLayer?.classList?.contains?.('mode-title')) &&
      !options.ignoreTitleMode &&
      !options.hudMode
  );

  const domainOverride = options.domainMode || options.mode || null;
  const forceSubterranean =
    domainOverride === 'subterranean' ||
    domainOverride === 'subterranean_stratum' ||
    domainOverride === 'labyrinth' ||
    activeHudMode === 'dungeon';
  const forceSurface =
    domainOverride === 'surface' ||
    domainOverride === 'surface_continent';

  const effectiveMode = forceSubterranean
    ? 'dungeon'
    : forceSurface && (activeHudMode === 'title' || activeHudMode === 'creator')
      ? 'exploration'
      : inTitleMode
        ? 'title'
        : activeHudMode === 'title' && options.ignoreTitleMode
          ? 'exploration'
          : activeHudMode;

  const liveHasStratum = Boolean(uiLayer?.classList?.contains?.('has-v18-stratum-banner'));
  const hasStratum = forceSubterranean ? true : forceSurface ? false : liveHasStratum;
  const hasFloater = forceSubterranean
    ? Boolean(options.includeWeatherFloater)
    : Boolean(uiLayer?.classList?.contains?.('has-v18-weather-floater'));

  hud?.syncBottomBarWidgetAvoidance?.();
  const bottomBarAvoidActive = Boolean(hud?.isBottomPlaybarOrDialogueActive?.());
  const isElVisible = (el) => {
    if (!el) return false;
    if (el.classList?.contains?.('is-hidden') || el.classList?.contains?.('is-bottom-avoided')) return false;
    if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
      try {
        const cs = window.getComputedStyle(el);
        if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
      } catch (_err) {
        // Ignore stub getComputedStyle limitations
      }
    }
    return true;
  };

  const hasBossEngaged = Boolean(
    !forceSurface && uiLayer?.classList?.contains?.('has-v18-boss-engaged')
  );
  const tickerCollapsed = Boolean(els.combatTicker?.classList?.contains?.('is-collapsed') ?? true);

  const fallbackRects = buildCanonicalWidgetRects(vw, vh, effectiveMode, {
    hasStratum,
    hasWeatherFloater: hasFloater,
    hasBossEngaged,
    tickerCollapsed
  });

  const minimapEl =
    options.minimapEl ||
    hud?.rootEl?.querySelector?.('.crpg-live-minimap') ||
    (typeof document !== 'undefined' ? document.querySelector?.('.crpg-live-minimap') : null);

  const patrolVis = options.simulateAllPeripheralWidgets ? true : isElVisible(els.factionPatrolAlertStrip);
  const sagaVis = options.simulateAllPeripheralWidgets ? true : isElVisible(els.sagaEchoToast);
  const ecoVis = bottomBarAvoidActive
    ? false
    : (options.simulateAllPeripheralWidgets ? true : isElVisible(els.regionalEcologyBriefingBar));
  const mountVis =
    effectiveMode === 'mounted' ||
    (!(forceSubterranean || bottomBarAvoidActive) &&
      isElVisible(els.mountFlightHud) &&
      (els.mountFlightHud?.innerHTML || '').trim().length > 0);

  const simStub = { classList: { contains: () => false }, _simulated: true };
  let candidateSpecs = [];

  if (effectiveMode === 'dialogue') {
    candidateSpecs = [['cinematicDialogue', els.cinematicDialogue || simStub]];
  } else if (effectiveMode === 'creator') {
    candidateSpecs = [['characterCreationWizardModal', els.characterCreationWizardModal || simStub]];
  } else if (effectiveMode === 'maritime') {
    candidateSpecs = [
      ['partyRail', els.partyRail || simStub],
      ['seasonWeatherCapsule', els.seasonWeatherCapsule || simStub],
      ['cornerCompass', els.cornerCompass || simStub],
      ['maritimeNavigationHud', els.maritimeNavigationHud || simStub]
    ];
    if (minimapEl || options.includeSimulatedMinimap !== false) {
      candidateSpecs.push(['liveMinimap', minimapEl || simStub]);
    }
  } else if (effectiveMode === 'bardic') {
    candidateSpecs = [
      ['partyRail', els.partyRail || simStub],
      ['bardicPerformanceHud', els.bardicPerformanceHud || simStub]
    ];
  } else {
    const isCombat = effectiveMode === 'combat';
    candidateSpecs = [
      ['partyRail', simStub],
      ...(isCombat ? [['initRibbon', simStub]] : [['partyStatusStrip', simStub]]),
      ...(!isCombat && !hasStratum ? [['seasonWeatherCapsule', simStub]] : []),
      ['labyrinthStratumBanner', forceSubterranean ? simStub : (forceSurface ? null : els.labyrinthStratumBanner)],
      ['weatherForecastFloater', hasFloater ? (els.weatherForecastFloater || simStub) : null],
      ['labyrinthOverlayHud', forceSubterranean ? simStub : (forceSurface ? null : els.labyrinthOverlayHud)],
      ['targetPlaque', els.targetPlaque],
      ['cornerCompass', simStub],
      ['factionPatrolAlertStrip', patrolVis ? (els.factionPatrolAlertStrip || simStub) : null],
      ['sagaEchoToast', sagaVis ? (els.sagaEchoToast || simStub) : null],
      ['mountFlightHud', mountVis ? simStub : null],
      ['regionalEcologyBriefingBar', ecoVis ? (els.regionalEcologyBriefingBar || simStub) : null],
      ['tacticalSituationBadgeStrip', els.tacticalSituationBadgeStrip],
      ['proximityContextBar', els.proximityContextBar],
      ['actionDeck', simStub],
      ['combatTicker', simStub]
    ];
    if (minimapEl || options.includeSimulatedMinimap !== false) {
      candidateSpecs.push(['liveMinimap', minimapEl || simStub]);
    }
  }

  const matchesLiveWindowViewport =
    !domainOverride &&
    !options.hudMode &&
    typeof window !== 'undefined' &&
    window.innerWidth === vw &&
    window.innerHeight === vh;

  const widgets = [];
  if (!inTitleMode) {
    for (const [id, el] of candidateSpecs) {
      if (!el) continue;
      if (!el._simulated && !isElVisible(el)) continue;
      if (
        (id === 'mountFlightHud' || id === 'labyrinthOverlayHud' || id === 'proximityContextBar') &&
        !el._simulated &&
        !(el.innerHTML || '').trim()
      ) {
        continue;
      }

      let box = null;
      if (matchesLiveWindowViewport && !el._simulated && typeof el.getBoundingClientRect === 'function') {
        const r = el.getBoundingClientRect();
        if (r && r.width > 0 && r.height > 0) {
          box = {
            left: Number(r.left.toFixed(2)),
            top: Number(r.top.toFixed(2)),
            right: Number((r.left + r.width).toFixed(2)),
            bottom: Number((r.top + r.height).toFixed(2)),
            width: Number(r.width.toFixed(2)),
            height: Number(r.height.toFixed(2))
          };
        }
      }
      if (!box && fallbackRects[id]) {
        const fb = fallbackRects[id];
        box = {
          left: Number(fb.left.toFixed(2)),
          top: Number(fb.top.toFixed(2)),
          right: Number((fb.left + fb.width).toFixed(2)),
          bottom: Number((fb.top + fb.height).toFixed(2)),
          width: Number(fb.width.toFixed(2)),
          height: Number(fb.height.toFixed(2))
        };
      }
      if (box && box.width > 0 && box.height > 0) {
        widgets.push({
          id,
          ...box,
          areaPx2: Number((box.width * box.height).toFixed(2))
        });
      }
    }
  }

  const { pairOverlaps, totalHudOverlapPx2 } = computePairwiseOverlaps(widgets);
  const rawSumAreaPx2 = Number(
    widgets.reduce((acc, w) => acc + (w.areaPx2 || w.width * w.height), 0).toFixed(2)
  );
  const unionAreaPx2 = computeRectanglesUnionAreaPx2(widgets, vw, vh);
  const rawSumCoverageRatio = Number((rawSumAreaPx2 / viewportAreaPx2).toFixed(6));
  const unionCoverageRatio = Number((unionAreaPx2 / viewportAreaPx2).toFixed(6));
  const budgetRatio = HUD_COVERAGE_BUDGETS[effectiveMode] ?? 0.25;

  const byId = Object.fromEntries(widgets.map((w) => [w.id, w]));
  let minMinimapGapPx = null;
  let minTopBarGapPx = null;
  if (byId.liveMinimap) {
    for (const urId of ['factionPatrolAlertStrip', 'sagaEchoToast']) {
      if (byId[urId]) {
        const gap = Number((byId.liveMinimap.left - byId[urId].right).toFixed(2));
        minMinimapGapPx = minMinimapGapPx === null ? gap : Math.min(minMinimapGapPx, gap);
      }
    }
  }
  if (byId.cornerCompass) {
    for (const urId of ['factionPatrolAlertStrip', 'sagaEchoToast', 'liveMinimap']) {
      if (byId[urId]) {
        const vGap = Number((byId[urId].top - byId.cornerCompass.bottom).toFixed(2));
        minTopBarGapPx = minTopBarGapPx === null ? vGap : Math.min(minTopBarGapPx, vGap);
      }
    }
  }

  return {
    viewport: { width: vw, height: vh },
    hudMode: effectiveMode,
    domainMode: hasStratum ? 'subterranean' : 'surface',
    widgetCount: widgets.length,
    widgets,
    rawSumAreaPx2,
    unionAreaPx2,
    rawSumCoverageRatio,
    unionCoverageRatio,
    budgetRatio,
    withinBudget: unionCoverageRatio <= budgetRatio && rawSumCoverageRatio <= budgetRatio,
    overlapCount: pairOverlaps.length,
    pairOverlaps,
    minMinimapGapPx,
    minTopBarGapPx,
    totalHudOverlapPx2
  };
}

export function computeHudBoundingBoxAudit(hud, viewportWOrOptions = {}, maybeViewportH = undefined, extraOptions = {}) {
  let opts;
  if (typeof viewportWOrOptions === 'number') {
    opts = {
      ...(extraOptions && typeof extraOptions === 'object' ? extraOptions : {}),
      viewportWidth: viewportWOrOptions,
      viewportHeight: typeof maybeViewportH === 'number' ? maybeViewportH : 900
    };
  } else {
    opts = { ...(viewportWOrOptions || {}) };
  }

  const primary = evaluateSingleHudBoundingBoxPass(hud, opts);

  if (!opts._skipMatrix) {
    const baseSimOpts = {
      ignoreTitleMode: opts.ignoreTitleMode ?? true,
      includeSimulatedMinimap: opts.includeSimulatedMinimap !== false,
      simulateAllPeripheralWidgets: opts.simulateAllPeripheralWidgets ?? false,
      _skipMatrix: true
    };
    const surface1440x900 = evaluateSingleHudBoundingBoxPass(hud, {
      ...baseSimOpts,
      viewportWidth: 1440,
      viewportHeight: 900,
      domainMode: 'surface'
    });
    const subterranean1440x900 = evaluateSingleHudBoundingBoxPass(hud, {
      ...baseSimOpts,
      viewportWidth: 1440,
      viewportHeight: 900,
      domainMode: 'subterranean'
    });
    const surface1280x800 = evaluateSingleHudBoundingBoxPass(hud, {
      ...baseSimOpts,
      viewportWidth: 1280,
      viewportHeight: 800,
      domainMode: 'surface'
    });
    const subterranean1280x800 = evaluateSingleHudBoundingBoxPass(hud, {
      ...baseSimOpts,
      viewportWidth: 1280,
      viewportHeight: 800,
      domainMode: 'subterranean'
    });
    const matrixTotalOverlapPx2 = Number(
      (
        surface1440x900.totalHudOverlapPx2 +
        subterranean1440x900.totalHudOverlapPx2 +
        surface1280x800.totalHudOverlapPx2 +
        subterranean1280x800.totalHudOverlapPx2
      ).toFixed(2)
    );
    primary.dualResolutionDomainMatrix = {
      surface_1440x900: surface1440x900,
      subterranean_1440x900: subterranean1440x900,
      surface_1280x800: surface1280x800,
      subterranean_1280x800: subterranean1280x800,
      matrixTotalOverlapPx2,
      allModesZeroOverlap: matrixTotalOverlapPx2 === 0
    };
  }

  return primary;
}

function injectV19CreatorAndWardrobeStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('v19-creator-wardrobe-styles')) return;
  const styleEl = document.createElement('style');
  styleEl.id = 'v19-creator-wardrobe-styles';
  styleEl.textContent = `
    .v19-cc-wizard-backdrop {
      position: fixed;
      inset: 0;
      z-index: 940;
      background: linear-gradient(90deg, rgba(11, 13, 18, 0.24) 0%, rgba(11, 13, 18, 0.42) 48%, rgba(16, 14, 12, 0.96) 58%, rgba(18, 15, 13, 0.98) 100%);
      display: flex;
      align-items: stretch;
      justify-content: stretch;
      color: #efe4cf;
    }
    .v19-cc-wizard-split {
      display: grid;
      grid-template-columns: minmax(340px, 1.15fr) minmax(390px, 500px);
      width: 100%;
      height: 100%;
    }
    .v19-cc-left-3d-stage {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 20px 26px;
      background: transparent;
    }
    .v19-cc-stage-badge {
      align-self: flex-start;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      border: 1px solid #9c7a44;
      border-radius: 999px;
      background: #171411;
      font-size: 13px;
      font-weight: 700;
      color: #f3dfb9;
    }
    .v19-cc-stage-canvas-mount {
      flex: 1;
      min-height: 320px;
    }
    .v19-cc-stage-orbit-bar {
      align-self: center;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      border-radius: 999px;
      border: 1px solid #8a6b3c;
      background: #161310;
    }
    .v19-wiz-stage-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid #69512e;
      background: #221c16;
      color: #e9d9b9;
      font-size: 12px;
      cursor: pointer;
    }
    .v19-wiz-stage-btn.is-active {
      border-color: #e4b968;
      background: #3d2e1b;
      color: #fff5dd;
    }
    .v19-cc-right-control-panel {
      display: grid;
      grid-template-rows: auto 1fr auto;
      background: #181411;
      border-left: 2px solid #96743f;
      padding: 14px 18px;
      overflow: hidden;
    }
    .v19-wiz-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(186, 148, 86, 0.32);
    }
    .v19-wiz-steps-nav {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .v19-wiz-step-pill {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid #6b5431;
      background: #231d17;
      color: #cbb894;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .v19-wiz-step-pill.is-active {
      border-color: #eab965;
      background: #47341d;
      color: #fff4da;
    }
    .v19-wiz-close-btn {
      border: 1px solid #755b35;
      background: #241c16;
      border-radius: 6px;
      padding: 4px;
      cursor: pointer;
    }
    .v19-wiz-body-host {
      overflow-y: auto;
      padding: 10px 2px;
    }
    .v19-wiz-sec-lbl {
      font-size: 12px;
      font-weight: 700;
      color: #dfb974;
      margin: 8px 0 5px;
    }
    .v19-wiz-race-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 6px;
    }
    .v19-wiz-badge-chip, .v19-wiz-eye-chip {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 5px 7px;
      border-radius: 7px;
      border: 1px solid #59462a;
      background: #221c17;
      color: #eadbc0;
      font-size: 12px;
      cursor: pointer;
    }
    .v19-wiz-badge-chip.is-selected, .v19-wiz-eye-chip.is-selected, .v19-wiz-tag-chip.is-selected {
      border-color: #eab964;
      background: #3e2e1b;
      color: #fff6e0;
    }
    .v19-wiz-chip-wrap {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }
    .v19-wiz-tag-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 9px;
      border-radius: 6px;
      border: 1px solid #5a472b;
      background: #231d17;
      color: #e5d5b7;
      font-size: 12px;
      cursor: pointer;
    }
    .v19-wiz-swatch-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .v19-wiz-color-swatch, .v19-dye-circle-chip {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 2px solid rgba(255, 245, 222, 0.35);
      cursor: pointer;
      padding: 0;
    }
    .v19-wiz-color-swatch.is-selected, .v19-dye-circle-chip.is-selected {
      border-color: #fff6da;
      transform: scale(1.14);
      box-shadow: 0 0 0 2px #d49b3d;
    }
    .v19-wiz-eye-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 5px;
    }
    .v19-wiz-iris-pip, .v19-dye-ch-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 1px solid #fff2d6;
      flex-shrink: 0;
    }
    .v19-wiz-slider-bar {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 12px;
    }
    .v19-wiz-slider-bar input[type="range"] {
      flex: 1;
      accent-color: #d8a248;
    }
    .v19-wiz-class-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px;
      margin-bottom: 8px;
    }
    .v19-wiz-class-chip {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 6px 8px;
      border-radius: 7px;
      border: 1px solid #594529;
      background: #221c16;
      color: #efe1c6;
      text-align: left;
      cursor: pointer;
    }
    .v19-wiz-class-chip.is-selected {
      border-color: #eab965;
      background: #3c2d1a;
    }
    .v19-wiz-class-copy {
      display: flex;
      flex-direction: column;
      font-size: 12px;
    }
    .v19-wiz-class-copy small {
      font-size: 11px;
      color: #bda988;
    }
    .v19-wiz-ability-capsule {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 10px;
      margin-top: 6px;
      border-radius: 999px;
      border: 1px solid #634d2e;
      background: #211b15;
    }
    .v19-wiz-ab-meta {
      display: flex;
      align-items: baseline;
      gap: 8px;
      font-size: 12.5px;
    }
    .v19-wiz-ab-meta small {
      font-size: 11px;
      color: #b7a485;
    }
    .v19-wiz-ab-stepper {
      display: inline-flex;
      align-items: center;
      gap: 7px;
    }
    .v19-wiz-pm-btn {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 1px solid #8c6d3e;
      background: #2e241b;
      color: #f4e4c3;
      font-weight: 700;
      cursor: pointer;
    }
    .v19-wiz-origin-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
    .v19-wiz-origin-card {
      border: 1px solid #5d482b;
      border-radius: 8px;
      background: #211b15;
      padding: 7px;
    }
    .v19-wiz-origin-card.is-selected {
      border-color: #ebb963;
      background: #382a19;
    }
    .v19-wiz-origin-pick {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 8px;
      border: none;
      background: transparent;
      color: inherit;
      text-align: left;
      padding: 0;
      cursor: pointer;
    }
    .v19-wiz-origin-main {
      display: flex;
      flex-direction: column;
      gap: 3px;
      font-size: 12px;
    }
    .v19-wiz-origin-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .v19-wiz-card-tagline {
      font-size: 11.5px;
      color: #cbb896;
    }
    .v19-lore-fold {
      margin-top: 5px;
      border-top: 1px dashed rgba(182, 145, 86, 0.28);
      padding-top: 4px;
      font-size: 11px;
      color: #bda884;
    }
    .v19-lore-fold summary {
      cursor: pointer;
      color: #d9b46e;
    }
    .v19-wiz-depart-box {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 12px;
      padding: 8px 10px;
      border-radius: 8px;
      border: 1px solid #755b35;
      background: #221b15;
    }
    .v19-wiz-name-field {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
    }
    .v19-wiz-name-input {
      flex: 1;
      padding: 5px 8px;
      border-radius: 5px;
      border: 1px solid #8a6c3e;
      background: #14110e;
      color: #f6ead2;
      font-size: 13px;
    }
    .v19-wiz-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 10px;
      border-top: 1px solid rgba(186, 148, 86, 0.32);
    }
    .v19-portable-wardrobe-pane {
      display: grid;
      grid-template-columns: 165px 1fr 230px;
      gap: 12px;
      align-items: start;
    }
    .v19-wardrobe-7slots-col {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px;
    }
    .v19-wardrobe-slot-cell, .v19-wardrobe-garment-tile {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      padding: 6px;
      border-radius: 8px;
      border: 1px solid #665030;
      background: #1f1914;
      color: #eadac0;
      cursor: pointer;
    }
    .v19-wardrobe-slot-cell.is-selected, .v19-wardrobe-garment-tile.is-selected {
      border-color: #ecc06c;
      background: #3b2c1a;
    }
    .v19-wslot-label {
      font-size: 11px;
      color: #d6b679;
    }
    .v19-wslot-dye-pips {
      display: inline-flex;
      gap: 3px;
    }
    .v19-wslot-dye-pips i {
      display: inline-block;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      border: 1px solid rgba(255, 245, 224, 0.6);
    }
    .v19-wardrobe-owned-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(66px, 1fr));
      gap: 7px;
    }
    .v19-worn-tag {
      position: absolute;
      top: 3px;
      right: 3px;
      font-size: 10px;
      padding: 1px 4px;
      border-radius: 4px;
      background: #6b4b1e;
      color: #fff3d4;
    }
    .v19-wardrobe-focus-card {
      padding: 12px;
      border-radius: 9px;
      border: 1px solid #7d6139;
      background: #1d1712;
      color: #efe1c6;
    }
    .v19-wfocus-head {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;
    }
    .v19-wfocus-titles {
      display: flex;
      flex-direction: column;
      gap: 3px;
      font-size: 13px;
    }
    .v19-wfocus-slot {
      font-size: 11px;
      color: #cfa968;
    }
    .v19-wfocus-note {
      font-size: 12px;
      color: #d7c5a4;
      margin: 6px 0 10px;
    }
    .v19-wfocus-diegetic-hint {
      margin-top: 8px;
      font-size: 11px;
      color: #a99574;
    }
    .v10-fullscreen-modal.v19-boutique-dye-modal {
      justify-content: flex-end !important;
      align-items: center !important;
      padding: 16px 0 !important;
      background: rgba(12, 10, 8, 0.18) !important;
    }
    .v19-boutique-modal-shell {
      width: min(680px, calc(100vw - 56px));
      max-width: 680px;
      max-height: min(668px, calc(100vh - 36px));
      margin-top: auto;
      margin-bottom: auto;
      margin-left: auto;
      margin-right: 28px;
      padding: 14px 16px;
      background: #191511;
      border: 2px solid #9e7b44;
      border-radius: 12px;
      color: #f0e2c8;
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-sizing: border-box;
      overflow-y: auto;
    }
    .v19-boutique-modal-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(188, 148, 84, 0.32);
      padding-bottom: 8px;
    }
    .v19-boutique-title-cluster {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 16px;
    }
    .v19-boutique-split {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 216px;
      gap: 12px;
      align-items: start;
    }
    .v19-boutique-rack-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(176px, 1fr));
      gap: 8px;
      max-height: 52vh;
      overflow-y: auto;
    }
    .v19-boutique-rack-card {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 7px 9px;
      border-radius: 8px;
      border: 1px solid #614b2d;
      background: #231d17;
      color: #efe1c6;
      text-align: left;
      cursor: pointer;
    }
    .v19-boutique-rack-card.is-selected {
      border-color: #ecc06b;
      background: #3c2d1b;
    }
    .v19-boutique-card-meta {
      flex: 1;
      display: flex;
      flex-direction: column;
      font-size: 12px;
    }
    .v19-physical-dyevat-pane {
      display: grid;
      grid-template-columns: 132px minmax(0, 1fr) 206px;
      gap: 10px;
      align-items: start;
    }
    .v19-dyevat-channel-tabs {
      display: flex;
      gap: 8px;
      margin-bottom: 10px;
    }
    .v19-dyevat-ch-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 999px;
      border: 1px solid #6b5331;
      background: #231c16;
      color: #e6d5b6;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
    }
    .v19-dyevat-ch-btn.is-active {
      border-color: #eec16c;
      background: #43321d;
      color: #fff5dc;
    }
    .v19-dye-36-grid {
      display: grid;
      grid-template-columns: repeat(9, 24px);
      gap: 6px;
      padding: 8px;
      justify-content: center;
      border-radius: 10px;
      border: 1px solid #5d482b;
      background: #15120f;
    }
    .v19-dyevat-paste-row {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11.5px;
      color: #d8b574;
    }
    .v19-portable-wardrobe-wrap {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .v19-lookbook-preset-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 8px;
      border: 1px solid #6b5331;
      background: #1a1510;
    }
    .v19-lookbook-slots-row,
    .v19-lookbook-actions-row,
    .v19-workshop-mode-tabs,
    .v19-boutique-slot-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }
    .v19-lookbook-slot-chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 8px;
      border-radius: 6px;
      border: 1px solid #5a4629;
      background: #221c16;
      color: #cbb796;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
    }
    .v19-lookbook-slot-chip.is-occupied {
      color: #f3dfb8;
      border-color: #8a6c3e;
    }
    .v19-lookbook-slot-chip.is-selected {
      border-color: #eec06b;
      background: #3d2e1b;
      color: #fff6df;
    }
    .v19-wfocus-impression-pill {
      display: inline-block;
      padding: 3px 8px;
      margin-bottom: 8px;
      border-radius: 999px;
      border: 1px solid rgba(218, 174, 98, 0.45);
      background: #14100c;
      color: #eed49f;
      font-size: 11px;
      font-weight: 700;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .v19-loom-mat-row {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-top: 3px;
    }
    .v19-loom-mat-mini {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 1px 5px;
      border-radius: 4px;
      background: #17130f;
      border: 1px solid rgba(196, 156, 88, 0.35);
      font-size: 10.5px;
      color: #dfd0b4;
    }
    .v19-loom-mat-mini.is-lack,
    .v19-loom-req-chip.is-lack {
      border-color: rgba(224, 102, 85, 0.65);
      color: #fecaca;
    }
    .v19-loom-req-list {
      display: flex;
      flex-direction: column;
      gap: 5px;
      margin-bottom: 10px;
    }
    .v19-loom-req-chip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 4px 8px;
      border-radius: 6px;
      background: #15110d;
      border: 1px solid rgba(196, 156, 88, 0.36);
      font-size: 11.5px;
      color: #eadac0;
    }
    .bg3-action-deck.is-explore-compact {
      max-width: 536px;
      min-height: 56px;
    }
    .bg3-action-deck.is-combat-expanded {
      max-width: 748px;
      min-height: 108px;
    }
    .v20-maritime-nav-hud,
    .v20-bardic-perf-hud {
      position: fixed;
      left: 50%;
      bottom: 14px;
      transform: translateX(-50%);
      padding: 8px 16px;
      border-radius: 8px;
      border: 1px solid #96734B;
      background: #191D20;
      color: #EFE6D3;
      pointer-events: auto;
      z-index: 42;
    }
    ${getTitleMenuStylesCss()}
    ${getCreatorWizardStylesCss()}
    ${getWardrobeGridStylesCss()}
  `;
  document.head.appendChild(styleEl);
}

export function renderCharacterCreationWizardModal(hudOrOptions = {}, maybeOptions = {}) {
  if (hudOrOptions && typeof hudOrOptions.renderCharacterCreationWizardModal === 'function') {
    return hudOrOptions.renderCharacterCreationWizardModal(maybeOptions);
  }
  const tempHud = new DiegeticHudController();
  return tempHud.renderCharacterCreationWizardModal(hudOrOptions);
}

export function renderWardrobeAndDyeingPanel(hudOrOptions = {}, maybeOptions = {}) {
  if (hudOrOptions && typeof hudOrOptions.renderWardrobeAndDyeingPanel === 'function') {
    return hudOrOptions.renderWardrobeAndDyeingPanel(maybeOptions);
  }
  const tempHud = new DiegeticHudController();
  return tempHud.renderWardrobeAndDyeingPanel(hudOrOptions);
}

export default DiegeticHudController;
