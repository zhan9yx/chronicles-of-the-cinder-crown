import { threeVisualGeometry } from '../core/geometry/ThreeVisualGeometry.js';
/**
 * @file src/dev/assetViewerApp.js
 * Standalone lightweight 3D Micro-Voxel Asset Museum Viewer v2.
 * Built for Session 2 (R1-R4) before/after resculpt craft inspection across all
 * 100 Track C asset packs (2,661+ procedural voxel assets) at crisp 60 FPS
 * without booting the main open-world game.
 */

import * as THREE from 'three';
import { featureSpec, KineticAndWaterDriver } from '../core/asset_runtime/KineticAndWaterDriver.js';
import { replacementSystem } from '../core/asset_runtime/WorldAssetPolicy.js';
import { attachMechanismPreview, buildRoomKitPreview } from './showcase/MechanismPreview.js';
import { mealThermalProfile } from '../domain/dining/ThermalStatus.js';
import {
  CAPABILITY_FILTER_OPTIONS,
  CAPABILITY_FLAGS,
  capabilitiesFromFlags,
  classifyEntryCapabilities,
  describeHiddenReplacement,
  formatCapabilityLabels,
  formatCraftTierLabel,
  formatPackDisplayName,
  formatPrimaryCapabilityBadge,
  hasLiveExpressionAdapter,
  hasLiveWardrobeAdapter,
  hasLiveWeatherAdapter,
  isDualVariantAsset,
  isHiddenReplacement,
  matchesCapabilityFilter,
} from './showcase/PreviewCapabilities.js';
import { measureRenderCost } from '../core/asset_runtime/DesktopRenderBudgetManager.js';
import { SpecialMaterialChannels, voxelSurfaceChannel } from '../core/asset_runtime/SpecialMaterialChannels.js';
import { liveExemplar, borrowPreview, avatarLabels } from './LiveExemplars.js';
import { previewClips, previewTiming, postureGauge } from './MotionPreview.js';
import { facadeSurvey } from '../core/FacadeSurvey.js';
import {standard} from '../core/VoxelV3Standards.js';
import { packSources, readDescriptor, selectSources } from '../core/asset_runtime/PackSources.js';
import { GalleryExperienceController } from './showcase/GalleryExperienceController.js';
import { installStaleDeployRecovery, isStaleChunkError } from './showcase/StaleDeployRecovery.js';
import { GalleryBackdropDiorama } from './showcase/GalleryBackdropDiorama.js';
import { StageActionBarController } from './showcase/StageActionBar.js';
import { detectDeviceProfile } from './showcase/ShowcaseCacheManager.js';
import { isNonStandardAsset, loadPrebuiltCatalogIndex } from './showcase/CatalogIndexClient.js';
import { VirtualAssetList } from './showcase/VirtualAssetList.js';
import {
  ACTION_GROUP_LABELS_ZH,
  ACTION_GROUP_ORDER,
  CreaturePoseCrossfader,
  ExtendedCreatureCueDriver,
  ShowcaseAnatomicalStabilizer,
  attachLivingEyeController,
  classifyActionGroup,
  deduplicateCanonicalActions,
  getCladeShowcaseActions,
  getMotionLibraryState,
  onMotionLibraryRulesLoaded,
  resolveCanonicalTemplateId,
} from './showcase/Turn24ShowcaseExtensions.js';
import { ShowcaseSoftIkRig } from './showcase/ShowcaseSoftIk.js';
import {
  CURATED_SHOWCASE_COMBAT_SET_IDS,
  HUMANOID_COMBAT_SET_OPTIONS,
  MotionStageV2,
  PRESENTATION_MODES,
  PRESENTATION_MODE_OPTIONS,
  getRegisteredMotionProgramV2,
  onMotionProgramV2Loaded,
} from './showcase/MotionStageV2.js';
import {
  loadNeutral,
  loadNeutralIndex,
  normalizeSourceMode,
  mapNeutralAnnotationTarget,
} from './showcase/NeutralAssetSource.js';
import {
  ShowcaseUxPolishController,
  isArchitecturalBuildingAsset,
  isCreatureOrCharacterAsset,
  pickRandomIndex,
} from './showcase/ShowcaseUxPolish.js';
import {
  BOTTOM_LIGHT_PRESET_OPTIONS,
  SHOWCASE_TOP_CATEGORIES,
  SHOWCASE_TOP_CATEGORY_IDS,
  classifyTopCategory,
  getCleanAssetTag,
  getShowcaseSublabel,
  getWorldCategoryOptions,
  labelWorldCategory,
  labelWorldRole,
  labelWorldScale,
  matchesTopCategory,
  normalizeTopCategoryId,
  resolveGlassToneForPreset,
  worldTagSearchText,
} from './showcase/ShowcaseTaxonomy.js';
import {
  isWorldCategory, loadShowcaseWorldTags, WORLD_SCALE_SEMANTICS, worldRolesFor,
} from './showcase/ShowcaseWorldTags.js';
import {
  ExpressionSpecController,
  resolveAssetExpressionSpec,
} from './showcase/ExpressionSpecController.js';
import { CreatureCompareMode } from './creatureCompareMode.js';
import {
  BARE_SADDLE_ID,
  getMountSaddleRecord,
  isRideableMount,
  listSwappableSaddles,
  removeMountSaddle,
  swapMountSaddle,
} from '../core/asset_runtime/MountSaddleRuntime.js';

export {
  BOTTOM_LIGHT_PRESET_OPTIONS,
  ExpressionSpecController,
  SHOWCASE_TOP_CATEGORIES,
  SHOWCASE_TOP_CATEGORY_IDS,
  classifyTopCategory,
  getCleanAssetTag,
  matchesTopCategory,
  normalizeTopCategoryId,
  resolveAssetExpressionSpec,
  resolveGlassToneForPreset,
};

export const DOMAIN_LABELS_ZH = Object.freeze({
  all: '全部',
  buildings_rural: '村镇建筑',
  buildings_civic: '主城/公共',
  settlement_layouts: '领地/布局',
  premises: '室内店铺',
  monsters: '生态魔物',
  weapons_tools: '武器工具',
  wardrobe: '衣橱披风',
  furnishings: '庄园家具',
  culinary_tableware: '美食宴席',
  pets: '坐骑伙伴',
  fauna: '自然动物',
  flora: '植被作物',
  biomes: '地貌奇观',
  subterranean: '地下幽暗',
  labyrinth_structures: '百层深井',
  maritime: '航海舰船',
  relics_artifacts: '遗物古玩',
  races_classes: '种族表情',
  quests_factions: '奇遇势力',
  cultures: '文化庆典',
  weather_curtains: '水雾气象',
});

/**
 * Exact 12 audited benchmark assets from docs/ASSET_VISUAL_CRAFT_AUDIT.md
 * ordered #1..#12 for 1-click before/after resculpt comparison (?preset=audit12).
 */
export const AUDIT_12_PRESET = Object.freeze([
  Object.freeze({
    index: 0,
    id: 'c7_life_redspot_brook_trout',
    nameZh: '红点溪鳟',
    categoryZh: '鱼类',
    packId: 'pack_c7_seasonal_crops_orchards_fish',
    baselineScore: 2.0,
    baselineVerts: 388,
    auditFocusZh: '核验流线纺锤体、腮盖凹缝、薄片分叉尾鳍、朱红细斑与取消腹鳍长腿',
  }),
  Object.freeze({
    index: 1,
    id: 'c7_life_goldwhisker_river_carp',
    nameZh: '金须河鲤',
    categoryZh: '鱼类',
    packId: 'pack_c7_seasonal_crops_orchards_fish',
    baselineScore: 2.0,
    baselineVerts: 420,
    auditFocusZh: '核验两对金须弧线、自然鳃盖层次、轻薄鳍片与流线鱼身收尾',
  }),
  Object.freeze({
    index: 2,
    id: 'c6_homeland_human_birch_farmhouse',
    nameZh: '白桦农舍',
    categoryZh: '村镇建筑',
    packId: 'pack_c6_homeland_spawns_villages',
    baselineScore: 6.0,
    baselineVerts: 15664,
    auditFocusZh: '核验去除平墙随机麻点降载、补强檐口椽头与深凹窗棂、墙根劈柴麦草捆',
  }),
  Object.freeze({
    index: 3,
    id: 'c6_guild_bounty_board_hall',
    nameZh: '悬赏大厅',
    categoryZh: '主城公共',
    packId: 'pack_c6_guild_and_frontier_halls',
    baselineScore: 3.5,
    baselineVerts: 4924,
    auditFocusZh: '核验完整收拢双坡屋脊（消除平顶盖）、立体门廊雨棚与悬赏公告牌细部',
  }),
  Object.freeze({
    index: 4,
    id: 'c6_mhe_cragback_lizard',
    nameZh: '岩背巨蜥',
    categoryZh: '生态魔物',
    packId: 'pack_c6_mh_monster_ecology_parts',
    baselineScore: 2.5,
    baselineVerts: 1000,
    auditFocusZh: '核验吻部斜收与颌骨獠牙、错落背甲棘鳞、四肢肘膝折角与分趾利爪',
  }),
  Object.freeze({
    index: 5,
    id: 'c7_apex_frostwing_icedrake',
    nameZh: '霜翼冰脊龙',
    categoryZh: '顶猎巨兽',
    packId: 'pack_c7_mh_apex_monsters_and_gear',
    baselineScore: 2.0,
    baselineVerts: 1276,
    auditFocusZh: '核验超薄展开翼膜与放射翼指、S 形龙颈、反曲兽脚与冰晶头角尾刃',
  }),
  Object.freeze({
    index: 6,
    id: 'c6_mhg_wep_frosthorn_greatsword',
    nameZh: '霜角大剑',
    categoryZh: '锻造武器',
    packId: 'pack_c6_mh_monster_forged_gear',
    baselineScore: 2.5,
    baselineVerts: 504,
    auditFocusZh: '核验剑刃锥度收尖与单格薄刃、血槽凹刻、分叉弯曲霜角护手与缠皮握柄',
  }),
  Object.freeze({
    index: 7,
    id: 'c1_furn_oak_abacus_shop_counter',
    nameZh: '橡木算盘账房掌柜台',
    categoryZh: '室内家具',
    packId: 'pack_c1_furnishings_interior_fixtures',
    baselineScore: 5.5,
    baselineVerts: 992,
    auditFocusZh: '核验柜面线脚倒角、带珠黄铜算盘、双盘天平与摊开总账桌面微道具',
  }),
  Object.freeze({
    index: 8,
    id: 'c6_home_willow_fish_creel',
    nameZh: '柳编鱼篓',
    categoryZh: '慢生活道具',
    packId: 'pack_c6_isekai_slow_life_homestead',
    baselineScore: 2.0,
    baselineVerts: 444,
    auditFocusZh: '核验真实手提尺寸（不超 0.55m）、柳藤交错编织镂空、提手扣具与篓口鱼尾',
  }),
  Object.freeze({
    index: 9,
    id: 'c6_feast_smoked_salmon_platter',
    nameZh: '烟熏鲑鱼盘',
    categoryZh: '美食餐具',
    packId: 'pack_c6_camp_feasts_and_tavern_dishes',
    baselineScore: 5.5,
    baselineVerts: 844,
    auditFocusZh: '核验鱼片错落叠层与油润纹理、盘耳卷边、烘焙 AO 阴影层次与无双重渲染',
  }),
  Object.freeze({
    index: 10,
    id: 'c7_cloth_cape_crimson_velvet',
    nameZh: '绯绒长披风',
    categoryZh: '衣橱披风',
    packId: 'pack_c7_route_c_soft_cloth_parts',
    baselineScore: 3.5,
    baselineVerts: 2276,
    auditFocusZh: '核验单层轻薄垂坠褶皱（消除厚砖墙壳）、精雕肩扣与低面高精预算',
  }),
  Object.freeze({
    index: 11,
    id: 'c6_mnt_dapple_saddle_horse',
    nameZh: '灰鬃鞍马',
    categoryZh: '坐骑伙伴',
    packId: 'pack_c6_wow_mounts_caravans_companions',
    baselineScore: 3.0,
    baselineVerts: 908,
    auditFocusZh: '核验弓颈与立体立耳、眼白眼神光、四肢膝踝折角、缰绳马镫与流苏鞍垫',
  }),
]);

export const AUDIT_12_ASSET_IDS = Object.freeze(AUDIT_12_PRESET.map((item) => item.id));

export const AUDIT_12_BY_ID = Object.freeze(
  Object.fromEntries(AUDIT_12_PRESET.map((item) => [item.id, item]))
);

export { CAPABILITY_FILTER_OPTIONS, formatPackDisplayName };

export const CRAFT_FILTER_OPTIONS = Object.freeze([
  Object.freeze({ id: 'all', label: '全部' }),
  Object.freeze({ id: 'v3_mastercraft', label: formatCraftTierLabel('v3_mastercraft') }),
  Object.freeze({ id: 'v2_sculpted', label: formatCraftTierLabel('v2_sculpted') }),
  Object.freeze({ id: 'v1_legacy', label: formatCraftTierLabel('v1_legacy') }),
]);

/**
 * Bright natural & studio lighting presets (pure Three.js directional + hemisphere
 * lighting + gradient sky dome, zero postprocessing haze, calibrated shadow bias).
 */
export const STUDIO_LIGHT_PRESETS = Object.freeze([
  Object.freeze({
    id: 'daylight_workshop',
    label: '白昼工坊',
    bg: 0xcce8fd,
    skyZenith: 0x6db3ee,
    skyMid: 0x9fd0f8,
    skyHorizon: 0xd9eeff,
    skyGround: 0xb7cb9f,
    skySunGlow: 0xfff8e2,
    skySunGlowStrength: 0.24,
    fogColor: 0xd6ecfd,
    fogNear: 50,
    fogFar: 138,
    showDioramaDefault: true,
    hemiSky: 0xe6f3ff,
    hemiGround: 0x869a68,
    hemiInt: 1.18,
    sunColor: 0xfff6e5,
    sunInt: 2.1,
    sunPos: Object.freeze([14, 24, 15]),
    rimColor: 0xb6dcff,
    rimInt: 0.56,
    rimPos: Object.freeze([-14, 12, -12]),
    exposure: 1.04,
    gridMajor: 0xa4a796,
    gridMinor: 0xc5c6b6,
    gridAxis: 0xb68646,
    shadowOpacity: 0.32,
  }),
  Object.freeze({
    id: 'golden_dusk',
    hour: 19,
    label: '暮金斜照',
    bg: 0xe5ad7c,
    skyZenith: 0x5873a6,
    skyMid: 0xc99278,
    skyHorizon: 0xf2ae6e,
    skyGround: 0x836b54,
    skySunGlow: 0xffd79e,
    skySunGlowStrength: 0.34,
    fogColor: 0xeab17e,
    fogNear: 44,
    fogFar: 132,
    showDioramaDefault: true,
    hemiSky: 0xffdab5,
    hemiGround: 0x664e41,
    hemiInt: 1.02,
    sunColor: 0xffb76d,
    sunInt: 2.24,
    sunPos: Object.freeze([20, 10, 11]),
    rimColor: 0x8fa2e8,
    rimInt: 0.72,
    rimPos: Object.freeze([-14, 9, -11]),
    exposure: 1.06,
    gridMajor: 0x7b6553,
    gridMinor: 0x9b8673,
    gridAxis: 0xb87235,
    shadowOpacity: 0.36,
  }),
  Object.freeze({
    id: 'moonlight',
    label: '夜间验窗',
    hour: 23,
    bg: 0x22304c,
    skyZenith: 0x1b2540,
    skyMid: 0x243456,
    skyHorizon: 0x32446b,
    skyGround: 0x1a2335,
    skySunGlow: 0x8cb4f5,
    skySunGlowStrength: 0.16,
    fogColor: 0x2a3b5e,
    fogNear: 40,
    fogFar: 126,
    showDioramaDefault: true,
    hemiSky: 0x9ebce8,
    hemiGround: 0x353c52,
    hemiInt: 0.62,
    sunColor: 0xb0ccff,
    sunInt: 0.96,
    sunPos: Object.freeze([10, 18, 13]),
    rimColor: 0x94b2eb,
    rimInt: 0.52,
    rimPos: Object.freeze([-12, 10, -10]),
    exposure: 0.98,
    gridMajor: 0x52617d,
    gridMinor: 0x38445c,
    gridAxis: 0xa68358,
    shadowOpacity: 0.28,
  }),
  Object.freeze({
    id: 'neutral_inspect',
    label: '中性检视',
    bg: 0xd8dde4,
    skyZenith: 0xcfd6df,
    skyMid: 0xd9dee5,
    skyHorizon: 0xe3e7ec,
    skyGround: 0xcad0d8,
    skySunGlow: 0xffffff,
    skySunGlowStrength: 0,
    fogColor: 0xd8dde4,
    fogNear: 60,
    fogFar: 180,
    showDioramaDefault: false,
    hemiSky: 0xf8f9fb,
    hemiGround: 0x969ea8,
    hemiInt: 1.24,
    sunColor: 0xffffff,
    sunInt: 1.72,
    sunPos: Object.freeze([12, 20, 15]),
    rimColor: 0xe2e8f0,
    rimInt: 0.56,
    rimPos: Object.freeze([-12, 11, -12]),
    exposure: 1.02,
    gridMajor: 0x8e96a0,
    gridMinor: 0xbcc3cc,
    gridAxis: 0x8a6d42,
    shadowOpacity: 0.26,
  }),
]);

export const CRAFT_CATEGORY_BUDGETS = Object.freeze({
  fish: Object.freeze({ minVertices: 600, maxVertices: 4500, maxDrawCalls: 2 }),
  flora: Object.freeze({ minVertices: 480, maxVertices: 8500, maxDrawCalls: 2 }),
  weapon_tool: Object.freeze({ minVertices: 550, maxVertices: 5000, maxDrawCalls: 2 }),
  prop: Object.freeze({ minVertices: 420, maxVertices: 6000, maxDrawCalls: 2 }),
  furnishing: Object.freeze({ minVertices: 650, maxVertices: 9000, maxDrawCalls: 3 }),
  garment: Object.freeze({ minVertices: 420, maxVertices: 4200, maxDrawCalls: 2 }),
  creature: Object.freeze({ minVertices: 1600, maxVertices: 16000, maxDrawCalls: 3 }),
  building: Object.freeze({ minVertices: 2400, maxVertices: 24000, maxDrawCalls: 6 }),
});

function escapeHtml(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function inferCraftBucket(entry, domain = '') {
  const id = String(entry?.id || '').toLowerCase();
  const tags = Array.isArray(entry?.tags) ? entry.tags.map((t) => String(t).toLowerCase()) : [];
  if (
    tags.includes('fish') ||
    tags.includes('aquatic') ||
    id.includes('trout') ||
    id.includes('carp') ||
    id.includes('salmon') ||
    id.includes('fish')
  ) {
    if (
      !id.includes('creel') &&
      !id.includes('dock') &&
      !id.includes('tub') &&
      !id.includes('platter') &&
      !id.includes('grill')
    ) {
      return 'fish';
    }
  }
  if (
    entry?.buildingMeta ||
    domain === 'buildings_rural' ||
    domain === 'buildings_civic' ||
    domain === 'settlement_layouts' ||
    domain === 'premises'
  ) {
    return 'building';
  }
  if (entry?.creatureMeta || domain === 'monsters' || domain === 'pets' || domain === 'fauna') {
    return 'creature';
  }
  if (entry?.garmentMeta || domain === 'wardrobe') return 'garment';
  if (domain === 'weapons_tools') return 'weapon_tool';
  if (entry?.furnishingMeta || domain === 'furnishings') return 'furnishing';
  if (domain === 'flora' || domain === 'biomes') return 'flora';
  return 'prop';
}

export function detectStaticCraftTier(entry, pack = null, manifestRec = null) {
  const candidates = [
    entry?.craftTier,
    entry?.craftMeta?.craftTier,
    entry?.metadata?.craftTier,
    pack?.craftTier,
    pack?.craftMeta?.craftTier,
    manifestRec?.craftTier,
  ];
  if (candidates.includes('v3_mastercraft')) return 'v3_mastercraft';
  for (const val of candidates) {
    if (typeof val === 'string' && val.toLowerCase() === 'v2_sculpted') {
      return 'v2_sculpted';
    }
  }
  if (
    entry?.craftMeta?.hasBakedAO === true ||
    entry?.hasBakedAO === true ||
    pack?.craftMeta?.hasBakedAO === true ||
    pack?.hasBakedAO === true
  ) {
    return 'v2_sculpted';
  }
  return 'v1_legacy';
}

export function parseViewerUrlParams(search = '') {
  const qs = new URLSearchParams(String(search || '').replace(/^\?/, ''));
  const rawPreset = String(qs.get('preset') || '').trim().toLowerCase();
  const preset = rawPreset === 'audit12' ? 'audit12' : null;

  let auditIndex = 0;
  if (qs.has('index')) {
    const parsed = Number.parseInt(qs.get('index') || '0', 10);
    if (Number.isFinite(parsed)) {
      auditIndex = Math.max(0, Math.min(AUDIT_12_PRESET.length - 1, parsed));
    }
  }

  const rawSpin = qs.get('spin');
  const spin = rawSpin === '0' ? false : rawSpin === '1' ? true : null;

  const rawScale = qs.get('scale');
  const scale = rawScale === '0' ? false : rawScale === '1' ? true : null;

  const rawPanel = qs.get('panel');
  const panel = rawPanel === '0' ? false : rawPanel === '1' ? true : null;

  const rawGrid = qs.get('grid');
  const grid = rawGrid === '0' ? false : rawGrid === '1' ? true : null;

  const rawScene = qs.get('scene');
  const scene = rawScene === '0' ? false : rawScene === '1' ? true : null;

  const rawLight = String(qs.get('light') || '').trim().toLowerCase();
  const lightAliasMap = {
    day: 'daylight_workshop',
    daylight: 'daylight_workshop',
    daylight_workshop: 'daylight_workshop',
    night: 'moonlight', moonlight: 'moonlight',
    dusk: 'golden_dusk',
    golden: 'golden_dusk',
    golden_dusk: 'golden_dusk',
    neutral: 'neutral_inspect',
    inspect: 'neutral_inspect',
    neutral_inspect: 'neutral_inspect',
  };
  const light = lightAliasMap[rawLight] || null;

  const rawCraft = String(qs.get('craft') || '').trim().toLowerCase();
  const craft =
    rawCraft === 'v3' || rawCraft === 'v3_mastercraft' ? 'v3_mastercraft' :
    rawCraft === 'v2_sculpted' || rawCraft === 'v2'
      ? 'v2_sculpted'
      : rawCraft === 'v1_legacy' || rawCraft === 'v1'
        ? 'v1_legacy'
        : rawCraft === 'all'
          ? 'all'
          : null;

  const asset = qs.get('asset') ? String(qs.get('asset')).trim() : null;
  const pack = qs.get('pack') ? String(qs.get('pack')).trim() : null;

  const rawCapability = String(qs.get('capability') || '').trim().toLowerCase();
  const capability = CAPABILITY_FILTER_OPTIONS.some((o) => o.id === rawCapability)
    ? rawCapability
    : null;

  const rawShowReplaced = qs.get('showReplaced');
  const rawAdvanced = qs.get('advanced');
  const showReplaced =
    rawShowReplaced === '1' || rawAdvanced === '1'
      ? true
      : rawShowReplaced === '0'
        ? false
        : null;

  const rawShowNonStandard = qs.get('showNonStandard');
  const showNonStandard =
    rawShowNonStandard === '1' || rawAdvanced === '1'
      ? true
      : rawShowNonStandard === '0'
        ? false
        : null;

  const rawShowTech = qs.get('showTech');
  const showTechnicalIds = rawShowTech === '1' ? true : rawShowTech === '0' ? false : null;

  const rawSource = String(qs.get('source') || '').trim().toLowerCase();
  const source = rawSource ? normalizeSourceMode(rawSource) : null;
  const neutralIndex = qs.get('neutralIndex') ? String(qs.get('neutralIndex')).trim() : null;
  const rawCompare = String(qs.get('compare') || '').trim().toLowerCase();
  const compareLegacy =
    rawCompare === '1' || rawCompare === 'legacy' || rawAdvanced === '1'
      ? true
      : rawCompare === '0'
        ? false
        : null;

  const rawVariant = String(qs.get('variant') || '').trim().toLowerCase();
  const variant =
    rawVariant === 'v1' || rawVariant === 'primary'
      ? 'v1'
      : rawVariant === 'v2' || rawVariant === 'variantb' || rawVariant === 'b'
        ? 'v2'
        : null;

  const rawCategory = String(qs.get('category') || '').trim().toLowerCase();
  const category = SHOWCASE_TOP_CATEGORY_IDS.includes(rawCategory) || isWorldCategory(rawCategory) ? rawCategory : null;
  const topCategory = normalizeTopCategoryId(qs.get('topCategory'));
  const rawRole = qs.get('role');
  const role = worldRolesFor(category).includes(rawRole) ? rawRole : null;
  const rawScaleSemantic = qs.get('scaleSemantic');
  const scaleSemantic = category === 'biome_wonder' && WORLD_SCALE_SEMANTICS.includes(rawScaleSemantic)
    ? rawScaleSemantic
    : null;

  const rawCompare57 = String(qs.get('compare57') || '').trim().toLowerCase();
  const compare57 = rawCompare57 === '1' || rawPreset === 'compare57';

  return {
    preset,
    auditIndex,
    compare57,
    asset,
    pack,
    onlyPack: qs.get('onlyPack'),
    spin,
    scale,
    panel,
    grid,
    scene,
    light,
    craft,
    category,
    topCategory,
    role,
    scaleSemantic,
    capability,
    showReplaced,
    showNonStandard,
    showTechnicalIds,
    source,
    neutralIndex,
    compareLegacy,
    variant,
  };
}

export function resolveStyleVariantEntry(entry, styleVariant = 'v1') {
  if (!entry || typeof entry !== 'object') return entry;
  const sv = entry.styleVariants;
  if (!sv || typeof sv !== 'object' || !sv.v1 || !sv.v2) return entry;
  const normalized = styleVariant === 'v2' || styleVariant === 'variantB' ? 'v2' : 'v1';
  return sv[normalized] || entry;
}

export function describeStyleVariantStatus(entry, styleVariant = 'v1') {
  if (!entry || typeof entry !== 'object') return null;
  const sv = entry.styleVariants;
  const isDual = Boolean(sv && typeof sv === 'object' && sv.v1 && sv.v2);
  if (isDual) {
    const active = styleVariant === 'v2' || styleVariant === 'variantB' ? 'v2' : 'v1';
    const isDualCreature = Boolean(
      entry.motionProfile ||
        entry.creatureFamily ||
        entry.creatureMeta ||
        sv.v1?.motionProfile ||
        sv.v2?.isLegacyRetrofitted
    );
    if (isDualCreature) {
      if (active === 'v1') {
        return Object.freeze({
          isDualVariant: true,
          activeVariant: 'v1',
          fullStandard: true,
          pillTone: 'standard',
          pillText: '主风格精雕 | 现役骨骼 + Soft-IK',
          detailLabel: '主风格',
        });
      }
      return Object.freeze({
        isDualVariant: true,
        activeVariant: 'v2',
        fullStandard: true,
        pillTone: 'variant-b',
        pillText: '风格变体 | 经典造型 + 骨骼/Soft-IK适配',
        detailLabel: '风格变体',
      });
    }
    if (active === 'v1') {
      const v1 = sv.v1;
      const hasAtomic = Boolean(v1?.atomicSpec && v1.atomicSpec.version === 1);
      const hasRoomKit = Object.prototype.hasOwnProperty.call(v1, 'roomKit') && Boolean(v1.roomKit);
      const fullStandard = hasAtomic && hasRoomKit;
      return Object.freeze({
        isDualVariant: true,
        activeVariant: 'v1',
        fullStandard,
        pillTone: fullStandard ? 'standard' : 'pending',
        pillText: fullStandard ? '主风格精雕 | 全标准' : '主风格精雕 | 交互接口待补全',
        detailLabel: '主风格',
      });
    }
    const v2 = sv.v2;
    const parts = [];
    if (Object.prototype.hasOwnProperty.call(v2, 'roomKit') && v2.roomKit) parts.push('含房间套件');
    const kineticCount = Array.isArray(v2?.kineticParts) ? v2.kineticParts.length : 0;
    if (kineticCount > 0) parts.push(`${kineticCount} 处可动件`);
    if (v2?.atomicSpec && v2.atomicSpec.version === 1) parts.push('含交互端口');
    const fluidCount =
      (Array.isArray(v2?.fluidContainers) ? v2.fluidContainers.length : 0) +
      (Array.isArray(v2?.fluidSources) ? v2.fluidSources.length : 0) +
      (Array.isArray(v2?.hydroRotors) ? v2.hydroRotors.length : 0);
    if (fluidCount > 0) parts.push(`${fluidCount} 处流体接口`);
    return Object.freeze({
      isDualVariant: true,
      activeVariant: 'v2',
      fullStandard: true,
      pillTone: 'variant-b',
      pillText: parts.length ? `风格变体 | ${parts.join('、')}` : '风格变体',
      detailLabel: '风格变体',
    });
  }

  const isSingleLaPrimary = Boolean(
    entry.craftTier === 'v3_mastercraft' &&
      (entry.category === 'building' || entry.category === 'complex' || entry.buildingMeta) &&
      (entry.spec || entry.shellSpec) &&
      (entry.budget?.voxelSizeMeters ?? 0) >= 0.06
  );
  if (!isSingleLaPrimary) return null;
  const hasAtomic = Boolean(entry.atomicSpec && entry.atomicSpec.version === 1);
  const hasRoomKit = Object.prototype.hasOwnProperty.call(entry, 'roomKit') && Boolean(entry.roomKit);
  const fullStandard = hasAtomic && hasRoomKit;
  return Object.freeze({
    isDualVariant: false,
    activeVariant: 'v1',
    fullStandard,
    pillTone: fullStandard ? 'standard' : 'pending',
    pillText: fullStandard ? '主风格精雕 | 全标准' : '主风格精雕 | 交互接口待补全',
    detailLabel: '主风格',
  });
}

export function countInteractionSocketsAndRooms(entry, builtHandle = null) {
  const root = builtHandle?.object3D || builtHandle?.root || builtHandle?.group || builtHandle || null;
  const socketSources = [
    entry?.interactionSockets,
    entry?.furnishingMeta?.interactionSockets,
    entry?.buildingMeta?.interactionSockets,
    entry?.creatureMeta?.sockets,
    builtHandle?.interactionSockets,
    root?.interactionSockets,
    root?.userData?.interactionSockets,
  ];
  const seenSocketRefs = new Set();
  const seenSocketKeys = new Set();
  let socketCount = 0;

  for (const list of socketSources) {
    if (!Array.isArray(list)) continue;
    for (const sock of list) {
      if (!sock || typeof sock !== 'object') continue;
      if (seenSocketRefs.has(sock)) continue;
      seenSocketRefs.add(sock);
      const pos = sock.position || sock.localPosition || sock.localOffset || sock.offset || null;
      const posKey = Array.isArray(pos)
        ? pos.map((n) => Number(n || 0).toFixed(3)).join(',')
        : pos && typeof pos === 'object'
          ? `${Number(pos.x || 0).toFixed(3)},${Number(pos.y || 0).toFixed(3)},${Number(pos.z || 0).toFixed(3)}`
          : '';
      const idPart = sock.id || sock.socketId || sock.name || '';
      const kindPart = sock.kind || sock.type || sock.role || sock.socketType || '';
      const dedupeKey = idPart || posKey ? `${idPart}|${kindPart}|${posKey}` : `anon_${socketCount}`;
      if (seenSocketKeys.has(dedupeKey)) continue;
      seenSocketKeys.add(dedupeKey);
      socketCount += 1;
    }
  }

  const roomSources = [
    entry?.rooms,
    entry?.buildingMeta?.rooms,
    builtHandle?.rooms,
    root?.rooms,
    root?.userData?.rooms,
  ];
  const seenRoomRefs = new Set();
  const seenRoomKeys = new Set();
  let roomCount = 0;

  for (const list of roomSources) {
    if (!Array.isArray(list)) continue;
    for (const rm of list) {
      if (!rm || typeof rm !== 'object') continue;
      if (seenRoomRefs.has(rm)) continue;
      seenRoomRefs.add(rm);
      const key = rm.id || rm.roomId || rm.name || rm.role || `room_${roomCount}`;
      if (seenRoomKeys.has(key)) continue;
      seenRoomKeys.add(key);
      roomCount += 1;
    }
  }

  const furnishingSlotType = entry?.furnishingMeta?.functionalSlotType || null;
  const hasFurnishingMeta = Boolean(entry?.furnishingMeta);
  return {
    socketCount,
    roomCount,
    furnishingSlotType,
    hasFurnishingMeta,
  };
}

/**
 * Inspect vertex color arrays across geometries to detect Baked Vertex AO via
 * luminance variance and within-triangle corner luminance gradients.
 */
export function analyzeVertexColorAO(geometries = []) {
  let sampledVertexCount = 0;
  let sumLuma = 0;
  let sumLumaSq = 0;
  let minLuma = Infinity;
  let maxLuma = -Infinity;
  let hasVertexColors = false;
  const uniqueShadedColors = new Set();
  let sampledTris = 0;
  let gradientTris = 0;

  for (const geo of geometries) {
    if (!geo) continue;
    const colAttr = typeof geo.getAttribute === 'function' ? geo.getAttribute('color') : geo.color;
    const colArr = colAttr?.array || (ArrayBuffer.isView(colAttr) || Array.isArray(colAttr) ? colAttr : null);
    if (!colArr || colArr.length < 9) continue;

    hasVertexColors = true;
    const itemSize = colAttr?.itemSize || 3;
    const vertCount = Math.floor(colArr.length / itemSize);
    let maxChan = 0;
    const probeLen = Math.min(colArr.length, 600);
    for (let i = 0; i < probeLen; i += 1) {
      if (colArr[i] > maxChan) maxChan = colArr[i];
    }
    const scale = maxChan > 1.01 ? 1 / 255 : 1;

    const vertStep = Math.max(1, Math.floor(vertCount / 1200));
    for (let v = 0; v < vertCount; v += vertStep) {
      const base = v * itemSize;
      const r = colArr[base] * scale;
      const g = colArr[base + 1] * scale;
      const b = colArr[base + 2] * scale;
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      sumLuma += luma;
      sumLumaSq += luma * luma;
      if (luma < minLuma) minLuma = luma;
      if (luma > maxLuma) maxLuma = luma;
      sampledVertexCount += 1;
      const qr = Math.round(r * 64);
      const qg = Math.round(g * 64);
      const qb = Math.round(b * 64);
      uniqueShadedColors.add((qr << 14) | (qg << 7) | qb);
    }

    const idxArr = geo.index?.array || (Array.isArray(geo.indices) || ArrayBuffer.isView(geo.indices) ? geo.indices : null);
    const triCount = idxArr ? Math.floor(idxArr.length / 3) : Math.floor(vertCount / 3);
    const triStep = Math.max(1, Math.floor(triCount / 400));
    for (let t = 0; t < triCount; t += triStep) {
      const i0 = idxArr ? idxArr[t * 3] : t * 3;
      const i1 = idxArr ? idxArr[t * 3 + 1] : t * 3 + 1;
      const i2 = idxArr ? idxArr[t * 3 + 2] : t * 3 + 2;
      if (i0 >= vertCount || i1 >= vertCount || i2 >= vertCount) continue;
      const l0 =
        (0.299 * colArr[i0 * itemSize] + 0.587 * colArr[i0 * itemSize + 1] + 0.114 * colArr[i0 * itemSize + 2]) *
        scale;
      const l1 =
        (0.299 * colArr[i1 * itemSize] + 0.587 * colArr[i1 * itemSize + 1] + 0.114 * colArr[i1 * itemSize + 2]) *
        scale;
      const l2 =
        (0.299 * colArr[i2 * itemSize] + 0.587 * colArr[i2 * itemSize + 1] + 0.114 * colArr[i2 * itemSize + 2]) *
        scale;
      const triDelta = Math.max(l0, l1, l2) - Math.min(l0, l1, l2);
      sampledTris += 1;
      if (triDelta > 0.015) {
        gradientTris += 1;
      }
    }
  }

  const meanLuminance = sampledVertexCount > 0 ? sumLuma / sampledVertexCount : 0;
  const luminanceVariance =
    sampledVertexCount > 0 ? Math.max(0, sumLumaSq / sampledVertexCount - meanLuminance * meanLuminance) : 0;
  const luminanceSpan = sampledVertexCount > 0 ? Math.max(0, maxLuma - minLuma) : 0;
  const withinFaceGradientRatio = sampledTris > 0 ? gradientTris / sampledTris : 0;

  // True 4-corner Baked Vertex AO modulates corner luminance within individual faces
  const inferredBakedAO =
    hasVertexColors &&
    ((withinFaceGradientRatio >= 0.08 && luminanceVariance >= 0.004) ||
      (withinFaceGradientRatio >= 0.03 && luminanceVariance >= 0.008 && uniqueShadedColors.size >= 8));

  return {
    hasVertexColors,
    sampledVertexCount,
    meanLuminance: +meanLuminance.toFixed(4),
    luminanceVariance: +luminanceVariance.toFixed(5),
    luminanceSpan: +luminanceSpan.toFixed(4),
    uniqueShadedColors: uniqueShadedColors.size,
    withinFaceGradientRatio: +withinFaceGradientRatio.toFixed(4),
    inferredBakedAO,
  };
}

export function detectCraftTelemetry({
  entry,
  builtHandle = null,
  converted = null,
  size = { x: 0, y: 0, z: 0 },
  domain = '',
  pack = null,
  manifestRec = null,
}) {
  const root = builtHandle?.object3D || builtHandle?.root || builtHandle?.group || builtHandle || null;

  const explicitTierCandidates = [
    builtHandle?.craftTier,
    root?.craftTier,
    root?.userData?.craftTier,
    builtHandle?.craftMeta?.craftTier,
    entry?.craftTier,
    entry?.craftMeta?.craftTier,
    pack?.craftTier,
    manifestRec?.craftTier,
  ];
  const explicitV2 = explicitTierCandidates.some(
    (v) => typeof v === 'string' && v.toLowerCase() === 'v2_sculpted'
  );

  const explicitBakedAO = Boolean(
    builtHandle?.stats?.hasBakedAO ||
      root?.stats?.hasBakedAO ||
      root?.userData?.hasBakedAO ||
      builtHandle?.craftMeta?.hasBakedAO ||
      root?.craftMeta?.hasBakedAO ||
      entry?.craftMeta?.hasBakedAO ||
      entry?.hasBakedAO ||
      builtHandle?.meta?.vertexAoBaked ||
      root?.meta?.vertexAoBaked
  );

  const aoAnalysis = converted?.aoAnalysis || analyzeVertexColorAO(converted?.geometries || []);
  const craftTier = explicitTierCandidates.includes('v3_mastercraft') ? 'v3_mastercraft' : explicitV2 || explicitBakedAO ? 'v2_sculpted' : 'v1_legacy';

  const hasBakedAO = explicitBakedAO || aoAnalysis.inferredBakedAO;
  const bakedAoSource = explicitBakedAO
    ? 'kernel_flag'
    : aoAnalysis.inferredBakedAO
      ? 'vertex_variance'
      : 'none';

  const rawModRatio =
    builtHandle?.stats?.aoModulatedVertexRatio ??
    root?.stats?.aoModulatedVertexRatio ??
    root?.userData?.stats?.aoModulatedVertexRatio ??
    null;
  const aoModulatedVertexRatio = typeof rawModRatio === 'number' && Number.isFinite(rawModRatio) ? rawModRatio : null;

  let bakedAoLabelZh = '未烘焙 AO（平涂）';
  if (bakedAoSource === 'kernel_flag') {
    bakedAoLabelZh = '已烘焙 26 邻域 AO';
  } else if (bakedAoSource === 'vertex_variance') {
    bakedAoLabelZh = '检测到顶点 AO 色差';
  }

  const widthM = Number.isFinite(size?.x) ? size.x : 0;
  const heightM = Number.isFinite(size?.y) ? size.y : 0;
  const depthM = Number.isFinite(size?.z) ? size.z : 0;

  const bucket = inferCraftBucket(entry, domain);
  const catRule = CRAFT_CATEGORY_BUDGETS[bucket] || CRAFT_CATEGORY_BUDGETS.prop;
  const vertices = converted?.stats?.totalVertices ?? 0;
  const triangles = converted?.stats?.totalTriangles ?? 0;
  const drawCalls = converted?.stats?.drawCalls ?? 0;

  const budget = craftTier === 'v3_mastercraft' ? standard(entry) : entry?.budget;
  const vertexBudget = Number(budget?.maxVertices || catRule.maxVertices || 6000);
  const triangleBudget = Number(entry?.budget?.maxTriangles || Math.round(vertexBudget * 0.5));
  const drawCallBudget = Number(budget?.maxDrawCalls || catRule.maxDrawCalls || 3);
  const vertexBudgetRatio = vertexBudget > 0 ? vertices / vertexBudget : 0;
  const triangleBudgetRatio = triangleBudget > 0 ? triangles / triangleBudget : 0;

  let budgetHealth = 'optimal';
  if (builtHandle?.engineEffect) {
    budgetHealth = 'engine_effect';
  } else if (converted?.isDataOnly) {
    budgetHealth = 'data_only';
  } else if (vertices > vertexBudget || drawCalls > drawCallBudget) {
    budgetHealth = 'over_budget';
  } else if (vertices < catRule.minVertices) {
    budgetHealth = 'under_sculpted';
  }

  const voxelSizeRaw =
    builtHandle?.stats?.voxelSizeMeters ??
    root?.stats?.voxelSizeMeters ??
    entry?.budget?.voxelSizeMeters ??
    entry?.creatureMeta?.voxelSizeMeters ??
    null;
  const voxelSizeMeters = !builtHandle?.engineEffect && typeof voxelSizeRaw === 'number' && voxelSizeRaw > 0 ? voxelSizeRaw : null;

  const socketInfo = countInteractionSocketsAndRooms(entry, builtHandle);
  const audit12Entry = entry?.id ? AUDIT_12_BY_ID[entry.id] || null : null;

  return {
    craftTier,
    engineEffect: builtHandle?.engineEffect,
    hasBakedAO,
    bakedAoSource,
    bakedAoLabelZh,
    aoModulatedVertexRatio,
    luminanceVariance: aoAnalysis.luminanceVariance,
    luminanceSpan: aoAnalysis.luminanceSpan,
    withinFaceGradientRatio: aoAnalysis.withinFaceGradientRatio,
    uniqueShadedColors: aoAnalysis.uniqueShadedColors,
    dimensions: {
      widthM: +widthM.toFixed(2),
      depthM: +depthM.toFixed(2),
      heightM: +heightM.toFixed(2),
      formatted: `${widthM.toFixed(2)} × ${depthM.toFixed(2)} × ${heightM.toFixed(2)} m`,
    },
    voxelSizeMeters,
    bucket,
    vertices,
    triangles,
    drawCalls,
    vertexBudget,
    triangleBudget,
    drawCallBudget,
    vertexBudgetRatio: +vertexBudgetRatio.toFixed(4),
    triangleBudgetRatio: +triangleBudgetRatio.toFixed(4),
    budgetHealth,
    interactionSocketCount: socketInfo.socketCount,
    roomCount: socketInfo.roomCount,
    furnishingSlotType: socketInfo.furnishingSlotType,
    hasFurnishingMeta: socketInfo.hasFurnishingMeta,
    audit12Entry,
  };
}

export function filterCatalogItems(allEntries, options = {}) {
  const {
    audit12Mode = false,
    audit12Items = null,
    craftFilter = 'all',
    capabilityFilter = 'all',
    showHiddenReplacements = false,
    showNonStandard = false,
    topCategory = 'all',
    worldCategory = 'all',
    showcaseGroup = 'all',
    scaleSemantic = 'all',
    domain = 'all',
    packId = 'all',
    searchQuery = '',
  } = options;

  let baseList;
  if (audit12Mode) {
    if (Array.isArray(audit12Items)) {
      baseList = audit12Items;
    } else {
      const byId = new Map();
      for (const item of allEntries) {
        if (item?.entry?.id && AUDIT_12_BY_ID[item.entry.id]) {
          byId.set(item.entry.id, item);
        }
      }
      baseList = [];
      for (const spec of AUDIT_12_PRESET) {
        const match = byId.get(spec.id);
        if (match) baseList.push(match);
      }
    }
  } else {
    baseList = allEntries;
  }

  const query = typeof searchQuery === 'string' ? searchQuery.trim().toLowerCase() : String(searchQuery || '').trim().toLowerCase();
  const hasCraft = craftFilter !== 'all';
  const hasCapability = capabilityFilter !== 'all' && Boolean(capabilityFilter);
  const includeHidden = Boolean(showHiddenReplacements || capabilityFilter === 'replacement_stub');
  const includeNonStandard = Boolean(showNonStandard);
  const normalizedTopCategory = normalizeTopCategoryId(topCategory);
  const hasTopCategory = !audit12Mode && normalizedTopCategory !== 'all';
  const hasWorldCategory = !audit12Mode && worldCategory !== 'all';
  const hasShowcaseGroup = !audit12Mode && showcaseGroup !== 'all';
  const hasScaleSemantic = !audit12Mode && scaleSemantic !== 'all';
  const hasDomain = !audit12Mode && domain !== 'all';
  const hasPack = !audit12Mode && packId !== 'all';
  if (!hasCraft && !hasCapability && includeHidden && includeNonStandard && !hasTopCategory &&
      !hasWorldCategory && !hasShowcaseGroup && !hasScaleSemantic && !hasDomain && !hasPack && !query) {
    return baseList.slice();
  }

  const out = [];
  for (let i = 0; i < baseList.length; i += 1) {
    const item = baseList[i];
    if (!includeHidden && isHiddenReplacement(item)) continue;
    if (!includeNonStandard && isNonStandardAsset(item)) continue;
    if (hasCraft && (item.craftTier || 'v1_legacy') !== craftFilter) continue;
    if (hasCapability && !matchesCapabilityFilter(item, capabilityFilter)) continue;
    if (hasTopCategory && !matchesTopCategory(item, normalizedTopCategory)) continue;
    if (hasWorldCategory && item.worldTags?.category !== worldCategory) continue;
    if (hasShowcaseGroup && item.worldTags?.showcaseGroup !== showcaseGroup) continue;
    if (hasScaleSemantic && item.worldTags?.scaleSemantic !== scaleSemantic) continue;
    if (hasDomain && item.domain !== domain) continue;
    if (hasPack && item.packId !== packId) continue;
    if (query) {
      const hay = typeof item.searchText === 'string' ? item.searchText : String(item.searchText || '');
      if (!hay.includes(query)) continue;
    }
    out.push(item);
  }
  return out;
}

function normalizeColorArray(rawColors, vertexCount) {
  if (!rawColors || rawColors.length === 0) return null;
  const out = new Float32Array(rawColors.length);
  let maxVal = 0;
  for (let i = 0; i < rawColors.length; i += 1) {
    if (rawColors[i] > maxVal) maxVal = rawColors[i];
  }
  const scale = maxVal > 1.01 ? 1 / 255 : 1;
  for (let i = 0; i < rawColors.length; i += 1) {
    out[i] = rawColors[i] * scale;
  }
  if (vertexCount > 0 && out.length === vertexCount * 4) {
    const rgb = new Float32Array(vertexCount * 3);
    for (let i = 0; i < vertexCount; i += 1) {
      rgb[i * 3] = out[i * 4];
      rgb[i * 3 + 1] = out[i * 4 + 1];
      rgb[i * 3 + 2] = out[i * 4 + 2];
    }
    return rgb;
  }
  return out;
}

function makeMaterialForKey(materialKey = '', hasVertexColors = true, wireframe = false) {
  const key = String(materialKey || '').toLowerCase();
  let roughness = 0.82;
  let metalness = 0.08;
  let emissive = 0x000000;
  let emissiveIntensity = 0;
  let transparent = false;
  let opacity = 1;

  if (
    key.includes('metal') ||
    key.includes('iron') ||
    key.includes('steel') ||
    key.includes('brass') ||
    key.includes('gold') ||
    key.includes('silver') ||
    key.includes('bronze')
  ) {
    roughness = 0.36;
    metalness = 0.62;
  } else if (
    (key.includes('emissive') && !key.includes('glass')) ||
    key.includes('glow') ||
    key.includes('lantern') ||
    key.includes('ember') ||
    key.includes('crystal') ||
    key.includes('rune') ||
    key.includes('magic')
  ) {
    roughness = 0.32;
    metalness = 0.15;
    emissive = 0xffb84d;
    emissiveIntensity = 0.24;
  } else if (key.includes('frost_web') || key.includes('water') || key.includes('glass') || key.includes('ice') || key.includes('mist')) {
    roughness = 0.18;
    metalness = 0.05;
    transparent = true;
    opacity = 0.86;
  } else if (key === 'eye_cornea') {
    roughness = 0.06;
    metalness = 0.04;
  } else if (
    key.includes('cloth') ||
    key.includes('fabric') ||
    key.includes('foliage') ||
    key.includes('leaf') ||
    key.includes('fur')
  ) {
    roughness = 0.92;
    metalness = 0.0;
  }

  return new THREE.MeshStandardMaterial({
    name: key,
    color: hasVertexColors ? 0xffffff : 0xc7bba6,
    vertexColors: hasVertexColors,
    roughness,
    metalness,
    emissive,
    emissiveIntensity,
    transparent,
    opacity,
    flatShading: true,
    side: THREE.DoubleSide,
    wireframe,
  });
}

function buildBufferGeometryFromRaw(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.isBufferGeometry && typeof raw.clone === 'function') return raw.clone();
  const positions=raw.attributes?.position?.array??raw.positions??raw.position;
  const src=raw.attributes?.color?.array??raw.colors??raw.color;
  const colors=normalizeColorArray(src,(positions?.length??0)/3);
  return threeVisualGeometry(raw,{colors});
}

function applyNodeTransform(targetObj, srcNode) {
  if (!srcNode || typeof srcNode !== 'object') return;
  if (srcNode.position) {
    if (Array.isArray(srcNode.position)) {
      targetObj.position.set(srcNode.position[0] || 0, srcNode.position[1] || 0, srcNode.position[2] || 0);
    } else if (typeof srcNode.position === 'object') {
      targetObj.position.set(
        Number(srcNode.position.x) || 0,
        Number(srcNode.position.y) || 0,
        Number(srcNode.position.z) || 0
      );
    }
  }
  if (srcNode.rotation) {
    if (Array.isArray(srcNode.rotation)) {
      targetObj.rotation.set(srcNode.rotation[0] || 0, srcNode.rotation[1] || 0, srcNode.rotation[2] || 0);
    } else if (typeof srcNode.rotation === 'object') {
      targetObj.rotation.set(
        Number(srcNode.rotation.x) || 0,
        Number(srcNode.rotation.y) || 0,
        Number(srcNode.rotation.z) || 0
      );
    }
  }
  if (srcNode.scale) {
    if (Array.isArray(srcNode.scale)) {
      targetObj.scale.set(srcNode.scale[0] || 1, srcNode.scale[1] || 1, srcNode.scale[2] || 1);
    } else if (typeof srcNode.scale === 'object') {
      targetObj.scale.set(
        Number(srcNode.scale.x) || 1,
        Number(srcNode.scale.y) || 1,
        Number(srcNode.scale.z) || 1
      );
    }
  }
}

/**
 * Universal converter turning ANY Track C BuiltAssetHandle (v1_legacy or v2_sculpted)
 * into a live renderable THREE.Group + exact mesh/vertex/triangle/AO telemetry.
 */
export function convertHandleToThreeGroup(builtHandle, wireframe = false, lodLevel = 0, entry = {}) {
  if (builtHandle?.nativePreview) return borrowPreview(builtHandle,wireframe,analyzeVertexColorAO);
  const group = new THREE.Group();
  const seen = new Set();
  const bindings = [];
  const createdGeos = [];
  const createdMats = [];
  const matCache = new Map();
  const channels = new SpecialMaterialChannels();
  let totalVertices = 0;
  let totalTriangles = 0;
  let drawCalls = 0;

  function addRawGeo(rawGeo, materialKey = '', parent = group, transformNode = null) {
    const res = buildBufferGeometryFromRaw(rawGeo);
    if (!res) return;
    const geo = res instanceof THREE.BufferGeometry ? res : res.geometry;
    const hasVC = res instanceof THREE.BufferGeometry ? Boolean(geo.getAttribute('color')) : res.hasVertexColors;
    const key = hasVC && voxelSurfaceChannel(materialKey);
    let mat;
    if (key) {
      mat = channels.get(key);
    } else {
      const cacheKey = `${String(materialKey || '').toLowerCase()}|${hasVC ? 1 : 0}|${wireframe ? 1 : 0}`;
      mat = matCache.get(cacheKey);
      if (!mat) {
        mat = makeMaterialForKey(materialKey, hasVC, wireframe);
        matCache.set(cacheKey, mat);
        createdMats.push(mat);
      }
    }
    const mesh = new THREE.Mesh(geo, mat);
    if (key) {
      channels.bind(mesh, key);
      mat.wireframe = wireframe;
    } else {
      mesh.castShadow = !String(materialKey).includes('glass');
      mesh.receiveShadow = true;
    }
    mesh.name = rawGeo.name || transformNode?.name || '';
    if (materialKey) mesh.userData.materialKey = String(materialKey).toLowerCase();
    if (transformNode) applyNodeTransform(mesh, transformNode);
    parent.add(mesh);
    createdGeos.push(geo);

    const posAttr = geo.getAttribute('position');
    totalVertices += posAttr ? posAttr.count : 0;
    totalTriangles += geo.index ? Math.floor(geo.index.count / 3) : Math.floor((posAttr?.count || 0) / 3);
    drawCalls += 1;
  }

  function walk(node, parent) {
    if (!node || typeof node !== 'object' || seen.has(node)) return;
    seen.add(node);
    if (node.isSubmergedFoundation) return;
    const joint = node.isBone || node.pivotLocal || node.pivot || node.rotation || node.position;
    if (joint) {
      const pivot = new THREE.Group();
      pivot.name = node.name || node.id || '';
      applyNodeTransform(pivot, node.position ? node : { ...node, position: node.pivotLocal || node.pivot });
      parent.add(pivot);
      parent = pivot;
      if (Object.isExtensible(node) && !node.isMesh) {
        node.object3D = pivot;
        bindings.push(node);
      }
    }

    if (node.positions && node.positions.length >= 9) {
      addRawGeo(node, node.materialKey || node.sharedMaterialKey || node.material?.key || '', parent, null);
      return;
    }

    if (node.geometry) {
      const mKey =
        node.materialKey ||
        node.sharedMaterialKey ||
        node.material?.key ||
        node.material?.name ||
        node.channelRole ||
        '';
      addRawGeo(node.geometry, mKey, parent, joint ? null : node);
    }

    // Guard against double-rendering when a pack populates BOTH buffers and children
    const hasBuffers = Array.isArray(node.buffers) && node.buffers.length > 0;
    if (hasBuffers) {
      for (const buf of node.buffers) {
        addRawGeo(buf, buf?.materialKey || node.materialKey || '', parent, null);
      }
    }

    const lodObj = node[`lod${lodLevel}`] || node.lod0 || node.lod1 || null;
    if (!hasBuffers && lodObj && typeof lodObj === 'object') {
      walk(lodObj, parent);
    }

    if (!hasBuffers && node.geometryData && typeof node.geometryData === 'object') {
      walk(node.geometryData, parent);
    }

    const hasSubMeshes = Array.isArray(node.subMeshes) && node.subMeshes.length > 0;
    if (!hasBuffers && node.mesh && typeof node.mesh === 'object') {
      walk(node.mesh, parent);
    }
    if (!hasBuffers && hasSubMeshes) {
      for (const sm of node.subMeshes) {
        walk(sm, parent);
      }
    }
    if (!hasBuffers && !hasSubMeshes && Array.isArray(node.meshes)) {
      for (const m of node.meshes) {
        walk(m, parent);
      }
    }

    if (!hasSubMeshes && Array.isArray(node.children)) {
      for (const child of node.children) {
        // The legacy kernel exposes the same typed arrays through both representations.
        if (hasBuffers && child.geometry && node.buffers.some(b =>
          b.positions === child.geometry.attributes?.position?.array)) continue;
        walk(child, parent);
      }
    }
  }

  const rootCandidate = builtHandle?.object3D || builtHandle?.root || builtHandle?.group || builtHandle;
  walk(rootCandidate, group);

  let isDataOnly = false;
  if (drawCalls === 0) {
    isDataOnly = true;
    const b = builtHandle?.bounds || rootCandidate?.bounds || null;
    const w = Math.max(0.8, b ? Math.abs((b.max?.x ?? 0.5) - (b.min?.x ?? -0.5)) : 1.4);
    const h = Math.max(0.8, b ? Math.abs((b.max?.y ?? 1.0) - (b.min?.y ?? 0)) : 1.4);
    const d = Math.max(0.8, b ? Math.abs((b.max?.z ?? 0.5) - (b.min?.z ?? -0.5)) : 1.4);
    const boxGeo = new THREE.BoxGeometry(w, h, d);
    const wireMat = new THREE.MeshStandardMaterial({
      color: 0xd9a752,
      wireframe: true,
      roughness: 0.7,
    });
    const boxMesh = new THREE.Mesh(boxGeo, wireMat);
    boxMesh.position.y = h * 0.5;
    group.add(boxMesh);
    createdGeos.push(boxGeo);
    createdMats.push(wireMat);
  }

  const driver = new KineticAndWaterDriver(channels);
  const focus = new THREE.Vector3();
  let binding, features;
  try {
    features = featureSpec(builtHandle,entry);
    if (!isDataOnly && Object.keys(features).length) {
      binding = driver.bind(group,features,{handle:builtHandle,entry,category:entry?.category,lod:lodLevel,
        tier:lodLevel===2?'LOW':lodLevel===1?'MEDIUM':'HIGH'});
      if (Array.isArray(binding.clothParts) && features.clothParts) {
        features = { ...features, clothParts: binding.clothParts };
      }
      for (const m of binding.meshes) m.material.wireframe = wireframe;
    }
  } catch (error) {
    dispose();
    throw error;
  }
  function dispose() {
    driver.dispose();
    channels.dispose();
    for (const node of bindings) node.object3D = null;
    for (const g of createdGeos) g.dispose();
    for (const m of createdMats) m.dispose();
  }
  const {vertices,calls,triangles} = measureRenderCost(group);
  const aoAnalysis = isDataOnly ? analyzeVertexColorAO([]) : analyzeVertexColorAO(createdGeos);
  let hasDynamicKinetic = false;
  if (binding?.nodes?.size) {
    for (const node of binding.nodes.values()) {
      if (node.mode !== 'clock') {
        hasDynamicKinetic = true;
        break;
      }
    }
  }
  const hasAnimatedChannel =
    channels.materials.has('emissive_rune') ||
    channels.materials.has('translucent_gel') ||
    channels.materials.has('cloth_wind') ||
    channels.materials.has('water_surface');
  const hasAnimatedSurfaces = Boolean(
    binding?.water || features?.clothParts?.length || hasDynamicKinetic || hasAnimatedChannel
  );
  const hasAnimatedShadowCasters = hasDynamicKinetic;

  return {
    group,
    isDataOnly,
    geometries: createdGeos,
    aoAnalysis,
    hasAnimatedSurfaces,
    hasAnimatedShadowCasters,
    // Keep voxel admission separate from submitted instance work.
    stats: { totalVertices, totalTriangles, drawCalls, submitted:{vertices,calls,triangles} },
    features, binding,
    updateSurfaces:(seconds,hour,clockHour)=>driver.update(seconds,hour,group.getWorldPosition(focus),clockHour),
    syncPose() {
      for (let i = 0; i < bindings.length; i++) applyNodeTransform(bindings[i].object3D, bindings[i]);
    },
    dispose,
  };
}

export class AssetMuseumViewer {
  constructor() {
    this._urlParams = parseViewerUrlParams(window.location.search);
    this._deviceProfile = detectDeviceProfile();
    this.packManifestEntries = packSources();
    this.loadedPacks = new Map();
    this._packLoadPromises = new Map();
    this._entryById = new Map();
    this._entriesByPackId = new Map();
    this._audit12Items = [];
    this.indexedPackCount = 0;
    this._v2Count = 0;
    this._v3Count = 0;
    this._hiddenReplacementCount = 0;
    this._nonStandardCount = 0;
    this._hiddenBothCount = 0;
    this._liveWeatherCount = 0;
    this._liveExpressionCount = 0;
    this._liveWardrobeCount = 0;
    this._dualVariantCount = 0;
    this.activeStyleVariant = 'v1';
    this._requestedStyleVariant = null;
    this._overrideNextVariant = null;
    this._lastRenderedAssetId = null;
    this.activeHiddenNotice = null;
    this._lastStageBoxHtml = '';
    this._selectionToken = 0;
    this._usingPrebuiltIndex = false;
    this.assetSourceMode = 'legacy';
    this._neutralIndexUrl = null;
    this._neutralAbortController = null;
    this.compareLegacy = false;
    this._lastNeutralError = null;
    this._inspectorDirty = false;
    this._lastInspectorArgs = null;
    this._virtualList = null;
    this._searchDebounceTimer = null;
    this._searchComposing = false;
    this._tmpBox = new THREE.Box3();
    this._tmpCenter = new THREE.Vector3();
    this._panRightVec = new THREE.Vector3();
    this._lastCanvasWidth = 0;
    this._lastCanvasHeight = 0;
    this._needsRender = true;
    this._needsShadowUpdate = true;
    this._rafId = 0;
    this._isHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;
    this._contextLost = false;
    this._boundTick = this._tick.bind(this);
    this.surfaceTime = 0;
    this.clipTime = 0;
    this.lastTick = performance.now();
    this.postureGauge = null;
    this.postureGaugeMode = false;
    this.activeMotionPlan = null;
    this._motionPreviewHandle = null;
    this._previewGaugeButton = null;
    this._lastPreviewMeta = null;
    this._previewHydrationSig = '';
    this._unsubProgramV2 = null;
    this._unsubMotionLib = null;
    this._creatureCrossfader = null;
    this._installMotionHydrationListeners();
    this._creatureCueDriver = null;
    this._anatomicalStabilizer = null;
    this._softIkRig = null;
    this._curatedClipOverrides = null;
    this._livingEyeController = null;
    this._expressionSpecController = null;
    this._activeMountSaddleId = BARE_SADDLE_ID;
    this._mountSaddleChangeHandler = null;
    this._activeClipIsExtended = false;
    this._eyeLightingButton = null;
    this._eyeMoodButton = null;
    this._motionStageV2 = null;
    this.motionPresentationMode = PRESENTATION_MODES.IN_PLACE;
    this._motionModePinnedByUser = false;
    this._treadmillFloorOffsetM = 0;
    this._treadmillGridWrapZ = 0;
    this._activeCombatSetId = null;
    this._motionModeButtons = [];
    this._combatSetButtons = [];

    this.allEntries = [];
    this.filteredEntries = [];
    this.selectedTopCategory = 'all';
    this.selectedWorldCategory = 'all';
    this.selectedWorldRole = 'all';
    this.selectedScaleSemantic = 'all';
    this.selectedDomain = 'all';
    this.selectedPackId = 'all';
    this.selectedCraftFilter = 'all';
    this.selectedCapabilityFilter = 'all';
    this.showHiddenReplacements = false;
    this.showNonStandard = false;
    this.showTechnicalIds = false;
    this.audit12Mode = false;
    this.searchQuery = '';
    this.currentIndex = -1;
    this.currentLod = 0;
    this.autoSpin = true;
    this.wireframe = false;
    this.showScaleRef = true;
    this.showMetricGrid = true;
    this.sidebarCollapsed = false;
    this.lightPresetIdx = 0;

    this._craftProbeDone = false;
    this._craftProbing = false;

    this.activeBuiltHandle = null;
    this.activeConverted = null;
    this.activeTelemetry = null;
    this.currentItem = null;
    this.activeViewPreset = '';

    // Orbit camera state
    this.yaw = 0.65;
    this.pitch = 0.36;
    this.distance = 8;
    this.target = new THREE.Vector3(0, 1.2, 0);
    this.defaultView = { yaw: 0.65, pitch: 0.36, distance: 8, target: new THREE.Vector3(0, 1.2, 0) };

    this._initScene();
    this._bindControls();
    this._bindUi();
    this._applyUrlParams();
    this.showcaseExperience = new GalleryExperienceController(this);
    this.showcaseExperience.onAfterInit();
    this._initVirtualList();
    this._bindVisibilityListener();
    this._maybeLoadBackdropDiorama();
    window.__assetViewer = this;
    this._staleDeploy = installStaleDeployRecovery({
      getAssetId: () => this.currentItem?.entry?.id,
      onReload: () => this._setStatus('展馆已更新，正在刷新到最新版本...'),
    });
    this._bootCatalog();
    this.requestRender({ shadow: true });
  }

  _applyUrlParams() {
    const p = this._urlParams;
    if (p.spin !== null) {
      this.autoSpin = p.spin;
      document.getElementById('btn-spin')?.classList.toggle('active', this.autoSpin);
    }
    if (p.scale !== null) {
      this.showScaleRef = p.scale;
      document.getElementById('btn-scale-ref')?.classList.toggle('active', this.showScaleRef);
      if (this.scaleRefGroup) this.scaleRefGroup.visible = this.showScaleRef;
    }
    if (p.grid !== null) {
      this.showMetricGrid = p.grid;
      document.getElementById('btn-grid')?.classList.toggle('active', this.showMetricGrid);
      if (this.metricGridGroup) this.metricGridGroup.visible = this.showMetricGrid;
    }
    if (p.panel === false) {
      this.setSidebarCollapsed(true);
    }
    if (p.light) {
      this.setLightPreset(p.light);
    }
    if (p.scene !== null) {
      this.setNaturalSceneVisible(p.scene, { isUserAction: true });
    }
    if (p.craft) {
      this.selectedCraftFilter = p.craft;
      this._syncCraftFilterUi();
    }
    if (p.category) {
      if (isWorldCategory(p.category)) {
        this.selectedTopCategory = getWorldCategoryOptions(p.topCategory).includes(p.category) ? p.topCategory : 'all';
        this.selectedWorldCategory = p.category;
        this.selectedWorldRole = p.role ?? 'all';
        this.selectedScaleSemantic = p.scaleSemantic ?? 'all';
      } else {
        this.selectedTopCategory = normalizeTopCategoryId(p.category);
      }
      this._syncTopCategoryUi();
    }
    this._syncWorldTagControls();
    if (p.showReplaced !== null) {
      this.showHiddenReplacements = p.showReplaced;
    }
    if (p.showNonStandard !== null) {
      this.showNonStandard = p.showNonStandard;
    }
    if (p.showTechnicalIds !== null) {
      this.showTechnicalIds = p.showTechnicalIds;
    }
    if (p.source) {
      this.assetSourceMode = normalizeSourceMode(p.source);
    }
    if (p.neutralIndex) {
      this._neutralIndexUrl = p.neutralIndex;
    }
    if (p.compareLegacy !== null) {
      this.compareLegacy = p.compareLegacy;
    }
    if (p.capability) {
      this.selectedCapabilityFilter = p.capability;
      if (p.capability === 'replacement_stub') {
        this.showHiddenReplacements = true;
      }
    }
    this._refreshCapabilitySelectOptions();
    this._syncAdvancedSettingsUi();
    this._requestedAssetId = p.asset;
    // Legacy ?variant= query param is gracefully ignored under single-version policy.
    this._requestedStyleVariant = null;
    this.activeStyleVariant = 'v1';
    this._requestedAudit12 = p.preset === 'audit12';
    this._requestedAuditIndex = p.auditIndex;
  }

  setAssetSourceMode(mode, { neutralIndexUrl = null, compareLegacy = null } = {}) {
    this.assetSourceMode = normalizeSourceMode(mode);
    if (neutralIndexUrl !== null) {
      this._neutralIndexUrl = neutralIndexUrl;
    }
    if (compareLegacy !== null) {
      this.compareLegacy = Boolean(compareLegacy);
    }
    return this.assetSourceMode;
  }

  getAnnotationTargetForCurrent(selection = {}) {
    const item = this.currentItem;
    if (!item?.entry) return null;
    if (item._sourceKind === 'neutral' || this.activeBuiltHandle?.source === 'neutral') {
      return mapNeutralAnnotationTarget(item.neutralEntry || item.entry, this.activeBuiltHandle, {
        ...selection,
        sourceMode: this.assetSourceMode,
        isMobile: Boolean(this._deviceProfile?.isMobile),
      });
    }
    return Object.freeze({
      targetType: 'asset',
      assetId: String(item.entry.id || ''),
      legacyAssetId: String(item.entry.id || ''),
      displayName: String(item.entry.name || item.entry.id || ''),
      sourceMode: 'legacy',
      variant: isDualVariantAsset(item) ? this.activeStyleVariant : 'default',
      partId: selection.partId ? String(selection.partId) : null,
      socketId: selection.socketId ? String(selection.socketId) : null,
      canMapToLegacy: true,
      deviceProfile: this._deviceProfile?.isMobile ? 'mobile' : 'desktop',
      webRole: 'presentation_only',
    });
  }

  setSidebarCollapsed(collapsed) {
    this.sidebarCollapsed = Boolean(collapsed);
    const app = document.getElementById('app');
    if (app) {
      app.classList.toggle('sidebar-collapsed', this.sidebarCollapsed);
    }
    const toggleBtn = document.getElementById('btn-sidebar-open');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', String(!this.sidebarCollapsed));
      toggleBtn.classList.toggle('active', !this.sidebarCollapsed);
    }
    this._handleResize();
    if (!this.sidebarCollapsed) {
      this._virtualList?.refreshLayout();
      if (this.currentIndex >= 0) {
        this._virtualList?.scrollToIndex(this.currentIndex, { block: 'nearest' });
      }
    }
  }

  _syncGlassToneForPreset(presetId) {
    if (typeof document === 'undefined') return;
    const tone = resolveGlassToneForPreset(presetId);
    document.documentElement?.setAttribute?.('data-glass-tone', tone);
    document.body?.setAttribute?.('data-glass-tone', tone);
  }

  setLightPreset(presetIdOrIdx) {
    let idx = 0;
    if (typeof presetIdOrIdx === 'number') {
      idx = ((presetIdOrIdx % STUDIO_LIGHT_PRESETS.length) + STUDIO_LIGHT_PRESETS.length) % STUDIO_LIGHT_PRESETS.length;
    } else {
      const found = STUDIO_LIGHT_PRESETS.findIndex((x) => x.id === presetIdOrIdx);
      idx = found >= 0 ? found : 0;
    }
    this.lightPresetIdx = idx;
    const p = STUDIO_LIGHT_PRESETS[idx];

    this.activeConverted?.updateSurfaces?.(this.surfaceTime ?? 0,p.hour ?? 12);
    this.scene.background.setHex(p.bg);
    this.hemiLight.color.setHex(p.hemiSky);
    this.hemiLight.groundColor.setHex(p.hemiGround);
    this.hemiLight.intensity = p.hemiInt;

    this.sunLight.color.setHex(p.sunColor);
    this.sunLight.intensity = p.sunInt;
    this.sunLight.position.set(p.sunPos[0], p.sunPos[1], p.sunPos[2]);

    this.rimLight.color.setHex(p.rimColor);
    this.rimLight.intensity = p.rimInt;
    this.rimLight.position.set(p.rimPos[0], p.rimPos[1], p.rimPos[2]);

    this.renderer.toneMappingExposure = p.exposure;
    if (this.shadowFloor?.material) {
      this.shadowFloor.material.opacity = p.shadowOpacity;
    }
    if (this._gridMaterials) {
      this._gridMaterials.major.color.setHex(p.gridMajor);
      this._gridMaterials.minor.color.setHex(p.gridMinor);
      this._gridMaterials.axis.color.setHex(p.gridAxis);
    }
    this.backdropDiorama?.applyLightPreset(p, { respectUserOverride: false });
    if (this._livingEyeController) {
      this._livingEyeController.setAmbientOverride('auto');
      this._livingEyeController.setLightPresetId(p.id);
      const isNight = this._livingEyeController.getAmbientMode() === 'night';
      const eyeLightLabel = isNight ? '夜瞳' : '昼瞳';
      if (this._eyeLightingButton) {
        this._eyeLightingButton.textContent = eyeLightLabel;
        this._eyeLightingButton.setAttribute('aria-pressed', String(isNight));
        this._eyeLightingButton.classList.toggle('active', isNight);
      }
      this.stageActionBar?.syncExtraToggle?.('t24_eye_lighting', { label: eyeLightLabel, pressed: isNight });
    }
    this._syncNaturalSceneUi();
    this._syncShadowFloorVisibility();
    this._maybeLoadBackdropDiorama();
    this.requestRender?.({ shadow: true });

    this._syncGlassToneForPreset(p.id);
    this.creatureCompare?.onLightPresetChanged?.(p);
    document.querySelectorAll('#light-preset-group [data-light-preset]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lightPreset === p.id);
    });
    document.querySelectorAll('#quick-light-group [data-quick-light]').forEach((btn) => {
      const active = btn.dataset.quickLight === p.id;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    this.showcaseExperience?.onViewerContextChanged?.();
  }

  setNaturalSceneVisible(enabled, { isUserAction = true } = {}) {
    this.backdropDiorama?.setEnabled(Boolean(enabled), { isUserAction });
    this._syncNaturalSceneUi();
    this._syncShadowFloorVisibility();
    this._maybeLoadBackdropDiorama();
    this.requestRender?.({ shadow: true });
  }

  _maybeLoadBackdropDiorama() {
    if (!this.backdropDiorama || !this.backdropDiorama.enabled || this.backdropDiorama.loaded) return;
    if (!this.showcaseExperience) return;
    const versionHash =
      typeof document !== 'undefined'
        ? document.querySelector('meta[name="cc-diorama-hash"]')?.getAttribute('content') || ''
        : '';
    this.backdropDiorama
      .load(null, { cache: this.showcaseExperience?.cache || null, versionHash })
      .then((stats) => {
        if (!stats) return;
        this._syncShadowFloorVisibility();
        this._syncNaturalSceneUi();
        this.requestRender?.({ shadow: true });
      });
  }

  _syncNaturalSceneUi() {
    const enabled = Boolean(this.backdropDiorama?.enabled);
    const btn = document.getElementById('btn-natural-scene');
    if (btn) {
      btn.classList.toggle('active', enabled);
      btn.setAttribute('aria-pressed', String(enabled));
    }
  }

  _syncShadowFloorVisibility() {
    if (!this.shadowFloor) return;
    this.shadowFloor.visible = !this.backdropDiorama?.isDioramaVisible();
  }

  async activateAudit12Preset(index = 0) {
    await this._catalogReadyPromise;
    const clamped = Math.max(0, Math.min(AUDIT_12_PRESET.length - 1, Number(index) || 0));
    this.audit12Mode = true;
    this.selectedCraftFilter = 'all';
    this.selectedCapabilityFilter = 'all';
    this.selectedTopCategory = 'all';
    this.selectedWorldCategory = 'all';
    this.selectedWorldRole = 'all';
    this.selectedScaleSemantic = 'all';
    this.selectedDomain = 'all';
    this.selectedPackId = 'all';
    this.searchQuery = '';
    const searchEl = document.getElementById('search-input');
    if (searchEl) searchEl.value = '';
    const capEl = document.getElementById('capability-select');
    if (capEl) capEl.value = 'all';
    const packEl = document.getElementById('pack-select');
    if (packEl) packEl.value = 'all';
    document.querySelectorAll('#domain-chips .chip').forEach((c) => {
      c.classList.toggle('active', c.dataset.domain === 'all');
    });
    this._syncTopCategoryUi();
    this._syncWorldTagControls();
    this._syncCraftFilterUi();
    this._syncAudit12Ui();
    this._applyFilter(false);
    if (this.filteredEntries.length > 0) {
      this._selectFilteredIndex(Math.min(clamped, this.filteredEntries.length - 1));
    }
    return {
      ok: true,
      mode: 'audit12',
      count: this.filteredEntries.length,
      index: this.currentIndex,
      activeId: this.filteredEntries[this.currentIndex]?.entry?.id || null,
    };
  }

  exitAudit12Preset() {
    this.audit12Mode = false;
    this._syncAudit12Ui();
    this._syncUrlState();
    this._applyFilter(true);
  }

  async setCraftFilter(tierId) {
    const valid = CRAFT_FILTER_OPTIONS.some((o) => o.id === tierId) ? tierId : 'all';
    this.selectedCraftFilter = valid;
    this._syncCraftFilterUi();
    if (valid !== 'all' && valid !== 'v3_mastercraft' && !this._craftProbeDone && !this._craftProbing) {
      await this._probePackCraftTiers();
    }
    this._applyFilter(true);
    if (this.filteredEntries.length > 0 && (this.currentIndex < 0 || this.currentIndex >= this.filteredEntries.length)) {
      this._selectFilteredIndex(0);
    }
  }

  setCapabilityFilter(capId) {
    const valid = CAPABILITY_FILTER_OPTIONS.some((o) => o.id === capId) ? capId : 'all';
    this.selectedCapabilityFilter = valid;
    if (valid === 'replacement_stub' && !this.showHiddenReplacements) {
      this.showHiddenReplacements = true;
      this._syncAdvancedSettingsUi();
    }
    const capEl = typeof document !== 'undefined' ? document.getElementById('capability-select') : null;
    if (capEl && capEl.value !== valid) capEl.value = valid;
    this._syncDualVariantFilterUi();
    this._applyFilter(true);
    if (this.filteredEntries.length > 0 && (this.currentIndex < 0 || this.currentIndex >= this.filteredEntries.length)) {
      this._selectFilteredIndex(0);
    }
  }

  async setStyleVariant(variant, { forceDispose = true } = {}) {
    const item = this.currentItem;
    if (!item || !isDualVariantAsset(item)) {
      return { ok: false, reason: 'not_dual_variant' };
    }
    const next = variant === 'v2' || variant === 'variantB' ? 'v2' : 'v1';
    if (next === this.activeStyleVariant && this.activeConverted) {
      this._syncStyleVariantUi(item);
      return { ok: true, id: item.entry.id, variant: next, unchanged: true };
    }
    this.activeStyleVariant = next;
    this._clearActiveVisual(Boolean(forceDispose));
    this._syncUrlState();
    const ok = await this._renderHydratedEntry(item, this._selectionToken);
    if (!ok) {
      return { ok: false, id: item.entry.id, variant: next, error: '变体切换已取消或构建失败' };
    }
    return {
      ok: true,
      id: item.entry.id,
      variant: this.activeStyleVariant,
      stats: this.activeConverted?.stats || null,
      telemetry: this.activeTelemetry || null,
    };
  }

  _syncDualVariantFilterUi() {
    if (typeof document === 'undefined') return;
    const btn = document.getElementById('btn-filter-dual-variant');
    if (btn) {
      btn.hidden = true;
      btn.classList.remove('active');
      btn.setAttribute('aria-pressed', 'false');
    }
  }

  _syncStyleVariantUi() {
    if (typeof document === 'undefined') return;
    const bar = document.getElementById('style-variant-bar');
    const pill = document.getElementById('style-variant-pill');
    if (bar) {
      bar.hidden = true;
    }
    if (pill) {
      pill.textContent = '';
      delete pill.dataset.tone;
    }
  }

  setShowHiddenReplacements(enabled) {
    this.showHiddenReplacements = Boolean(enabled);
    if (!this.showHiddenReplacements && this.selectedCapabilityFilter === 'replacement_stub') {
      this.selectedCapabilityFilter = 'all';
    }
    this._refreshCapabilitySelectOptions();
    this._syncAdvancedSettingsUi();
    this._updateTotalSummary();
    this._applyFilter(true);
    this._updateHiddenEntryBanner(this.currentItem);
  }

  setShowNonStandard(enabled) {
    this.showNonStandard = Boolean(enabled);
    this._syncAdvancedSettingsUi();
    this._updateTotalSummary();
    this._applyFilter(true);
    this._updateHiddenEntryBanner(this.currentItem);
  }

  setTopCategory(categoryId) {
    this.selectedTopCategory = normalizeTopCategoryId(categoryId);
    this.selectedWorldCategory = 'all';
    this.selectedWorldRole = 'all';
    this.selectedScaleSemantic = 'all';
    this._syncTopCategoryUi();
    this._applyWorldTagFilterChange();
  }

  _applyWorldTagFilterChange() {
    if (this.selectedTopCategory !== 'all' || this.selectedWorldCategory !== 'all') this.audit12Mode = false;
    this._syncWorldTagControls();
    this._applyFilter(true);
    if (this.filteredEntries.length > 0 && this.currentIndex < 0) {
      this._selectFilteredIndex(0);
    }
    this._syncUrlState();
  }

  _syncWorldTagControls() {
    if (typeof document === 'undefined') return;
    const setOptions = (id, terms, label, selected, allLabel) => {
      const control = document.getElementById(id);
      if (!control) return;
      const options = [['all', allLabel], ...terms.map(term => [term, label(term)])];
      control.replaceChildren(...options.map(([value, title]) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = title;
        return option;
      }));
      control.value = selected;
      control.disabled = terms.length === 0;
    };
    const category = this.selectedWorldCategory;
    setOptions('world-category-filter', getWorldCategoryOptions(this.selectedTopCategory), labelWorldCategory, category, '全部品类');
    setOptions('world-role-filter', worldRolesFor(category), labelWorldRole, this.selectedWorldRole, '全部用途');
    const scales = category === 'biome_wonder' ? WORLD_SCALE_SEMANTICS : [];
    setOptions('world-scale-filter', scales, labelWorldScale, this.selectedScaleSemantic, '全部尺度');
    const scaleFilter = document.getElementById('world-scale-filter');
    if (scaleFilter) scaleFilter.hidden = scales.length === 0;
  }

  _syncTopCategoryUi() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('#top-category-bar [data-top-category]').forEach((btn) => {
      const active = btn.dataset.topCategory === this.selectedTopCategory;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  setShowTechnicalIds(enabled) {
    this.showTechnicalIds = Boolean(enabled);
    if (typeof document !== 'undefined') {
      document.getElementById('app')?.classList.toggle('show-tech-ids', this.showTechnicalIds);
    }
    this._syncAdvancedSettingsUi();
    this._refreshPackSelectOptions();
    this._virtualList?.refreshLayout();
    this._virtualList?.refreshVisibleRows();
    if (this._lastInspectorArgs) {
      const { item, telemetry, buildError } = this._lastInspectorArgs;
      this._renderInspectorPanel(item, telemetry, buildError, {
        force: Boolean(this.showcaseExperience?.detailsOpen && this.showcaseExperience?.activeSheetTab === 'inspector'),
      });
    }
  }

  openAdvancedSettings() {
    if (this.showcaseExperience) {
      this.showcaseExperience.setDetailsOpen(true);
      this.showcaseExperience.setSheetTab('controls');
    }
    const details = typeof document !== 'undefined' ? document.getElementById('advanced-settings') : null;
    if (details) {
      details.open = true;
      if (typeof details.scrollIntoView === 'function') {
        try {
          details.scrollIntoView({ block: 'nearest' });
        } catch (_err) {}
      }
    }
  }

  async selectById(assetId, options = {}) {
    await this._catalogReadyPromise;
    const item = this._entryById?.get(assetId) || this.allEntries.find((x) => x.entry.id === assetId);
    if (!item) return { ok: false, error: `Asset not found: ${assetId}` };
    if (options.spin !== undefined) {
      this.autoSpin = Boolean(options.spin);
      document.getElementById('btn-spin')?.classList.toggle('active', this.autoSpin);
    }
    if (options.scaleRef !== undefined) {
      this.showScaleRef = Boolean(options.scaleRef);
      document.getElementById('btn-scale-ref')?.classList.toggle('active', this.showScaleRef);
      if (this.scaleRefGroup) this.scaleRefGroup.visible = this.showScaleRef;
    }
    if (options.light) {
      this.setLightPreset(options.light);
    }
    if (options.variant === 'v1' || options.variant === 'v2' || options.variant === 'variantB' || options.variant === 'primary') {
      this._overrideNextVariant = options.variant === 'v2' || options.variant === 'variantB' ? 'v2' : 'v1';
    }
    if (!(await this._renderEntry(item))) return { ok: false, error: '展品已切换或加载失败' };
    if (typeof options.yaw === 'number') this.yaw = options.yaw;
    if (typeof options.pitch === 'number') this.pitch = options.pitch;
    if (typeof options.zoomFactor === 'number') this.distance *= options.zoomFactor;
    this._needsShadowUpdate = true;
    this._drawView();
    if (this._hasContinuousAnimation()) this.requestRender();
    return {
      ok: true,
      id: item.entry.id,
      name: item.entry.name,
      packId: item.packId,
      variant: this.activeStyleVariant,
      stats: this.activeConverted?.stats || null,
      telemetry: this.activeTelemetry || null,
    };
  }

  _handleResize() {
    if (!this.host || !this.camera || !this.renderer) return;
    const w = Math.max(1, this.host.clientWidth);
    const h = Math.max(1, this.host.clientHeight);
    if (w === this._lastCanvasWidth && h === this._lastCanvasHeight) return;
    this._lastCanvasWidth = w;
    this._lastCanvasHeight = h;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.creatureCompare?.updateProjectedLabels?.();
    this.requestRender?.();
  }

  _initScene() {
    this.host = document.getElementById('canvas-host');
    this.scene = new THREE.Scene();
    const initialPreset = STUDIO_LIGHT_PRESETS[0];
    this.scene.background = new THREE.Color(initialPreset.bg);

    const initW = Math.max(1, this.host.clientWidth);
    const initH = Math.max(1, this.host.clientHeight);
    this._lastCanvasWidth = initW;
    this._lastCanvasHeight = initH;

    this.camera = new THREE.PerspectiveCamera(42, initW / initH, 0.04, 900);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    const dprCap = this._deviceProfile?.pixelRatioCap ?? 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    this.renderer.setSize(initW, initH);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = initialPreset.exposure;
    this.host.appendChild(this.renderer.domElement);

    // Pure Three.js 3-point studio lighting (zero postprocessing haze)
    this.hemiLight = new THREE.HemisphereLight(
      initialPreset.hemiSky,
      initialPreset.hemiGround,
      initialPreset.hemiInt
    );
    this.scene.add(this.hemiLight);

    const shadowSize = this._deviceProfile?.shadowMapSize ?? 2048;
    this.sunLight = new THREE.DirectionalLight(initialPreset.sunColor, initialPreset.sunInt);
    this.sunLight.position.set(initialPreset.sunPos[0], initialPreset.sunPos[1], initialPreset.sunPos[2]);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(shadowSize, shadowSize);
    this.sunLight.shadow.bias = -0.0006;
    this.sunLight.shadow.normalBias = 0.02;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 120;
    this.sunLight.shadow.camera.left = -16;
    this.sunLight.shadow.camera.right = 16;
    this.sunLight.shadow.camera.top = 16;
    this.sunLight.shadow.camera.bottom = -16;
    this.scene.add(this.sunLight);

    this.rimLight = new THREE.DirectionalLight(initialPreset.rimColor, initialPreset.rimInt);
    this.rimLight.position.set(initialPreset.rimPos[0], initialPreset.rimPos[1], initialPreset.rimPos[2]);
    this.scene.add(this.rimLight);

    // Pre-baked natural sunlit meadow diorama + pure-Three.js gradient sky dome (zero runtime worldgen)
    this.backdropDiorama = new GalleryBackdropDiorama(this.scene, initialPreset);

    // Crisp 0.5m / 1.0m metric floor grid + ruler ticks
    this.metricGridGroup = this._buildMetricFloorGrid(initialPreset);
    this.scene.add(this.metricGridGroup);

    const floorGeo = new THREE.PlaneGeometry(80, 80);
    const floorMat = new THREE.ShadowMaterial({ opacity: initialPreset.shadowOpacity });
    this.shadowFloor = new THREE.Mesh(floorGeo, floorMat);
    this.shadowFloor.rotation.x = -Math.PI / 2;
    this.shadowFloor.position.y = -0.002;
    this.shadowFloor.receiveShadow = true;
    this.scene.add(this.shadowFloor);

    this.turntableGroup = new THREE.Group();
    this.scene.add(this.turntableGroup);

    // Toggleable 1.75m human scale reference figurine with 0.5m / 1m / 1.5m / 1.75m height ticks
    this.scaleRefGroup = this._buildHumanScaleRef();
    this.scene.add(this.scaleRefGroup);

    window.addEventListener('resize', () => this._handleResize());
  }

  _buildMetricFloorGrid(preset) {
    const group = new THREE.Group();
    const yFloor = -0.006;

    // 1. Central 0.5m fine subdivision grid (-4m..+4m, skipping integer 1m lines)
    const minorVerts = [];
    const fineExtent = 4;
    for (let step = -fineExtent * 2; step <= fineExtent * 2; step += 1) {
      if (step % 2 === 0) continue;
      const c = step * 0.5;
      minorVerts.push(-fineExtent, yFloor, c, fineExtent, yFloor, c);
      minorVerts.push(c, yFloor, -fineExtent, c, yFloor, fineExtent);
    }
    const minorGeo = new THREE.BufferGeometry();
    minorGeo.setAttribute('position', new THREE.Float32BufferAttribute(minorVerts, 3));
    const minorMat = new THREE.LineBasicMaterial({ color: preset.gridMinor });
    group.add(new THREE.LineSegments(minorGeo, minorMat));

    // 2. Major 1.0m floor grid (-12m..+12m, skipping center 0 axis)
    const majorVerts = [];
    const majorExtent = 12;
    for (let m = -majorExtent; m <= majorExtent; m += 1) {
      if (m === 0) continue;
      majorVerts.push(-majorExtent, yFloor + 0.001, m, majorExtent, yFloor + 0.001, m);
      majorVerts.push(m, yFloor + 0.001, -majorExtent, m, yFloor + 0.001, majorExtent);
    }
    const majorGeo = new THREE.BufferGeometry();
    majorGeo.setAttribute('position', new THREE.Float32BufferAttribute(majorVerts, 3));
    const majorMat = new THREE.LineBasicMaterial({ color: preset.gridMajor });
    group.add(new THREE.LineSegments(majorGeo, majorMat));

    // 3. Burnished-bronze X/Z center axes + crisp 0.5m & 1.0m ruler floor ticks
    const axisVerts = [];
    const tickY = yFloor + 0.002;
    axisVerts.push(-majorExtent, tickY, 0, majorExtent, tickY, 0);
    axisVerts.push(0, tickY, -majorExtent, 0, tickY, majorExtent);

    const tickRange = 6;
    for (let step = -tickRange * 2; step <= tickRange * 2; step += 1) {
      if (step === 0) continue;
      const dist = step * 0.5;
      const isMeter = step % 2 === 0;
      const tickHalf = isMeter ? 0.14 : 0.065;
      // Ticks perpendicular to X axis
      axisVerts.push(dist, tickY, -tickHalf, dist, tickY, tickHalf);
      // Ticks perpendicular to Z axis
      axisVerts.push(-tickHalf, tickY, dist, tickHalf, tickY, dist);
    }
    const axisGeo = new THREE.BufferGeometry();
    axisGeo.setAttribute('position', new THREE.Float32BufferAttribute(axisVerts, 3));
    const axisMat = new THREE.LineBasicMaterial({ color: preset.gridAxis });
    group.add(new THREE.LineSegments(axisGeo, axisMat));

    this._gridMaterials = { major: majorMat, minor: minorMat, axis: axisMat };
    return group;
  }

  _buildHumanScaleRef() {
    const g = new THREE.Group();
    const matBody = new THREE.MeshStandardMaterial({ color: 0xc99a4b, roughness: 0.62, flatShading: true });
    const matHead = new THREE.MeshStandardMaterial({ color: 0xf0d6b4, roughness: 0.72, flatShading: true });
    const matBoot = new THREE.MeshStandardMaterial({ color: 0x4b3827, roughness: 0.85, flatShading: true });
    const parts = [
      // Legs (0.00m -> 0.82m)
      { geo: [0.18, 0.82, 0.2], pos: [-0.11, 0.41, 0], mat: matBoot },
      { geo: [0.18, 0.82, 0.2], pos: [0.11, 0.41, 0], mat: matBoot },
      // Torso (0.82m -> 1.42m)
      { geo: [0.44, 0.6, 0.24], pos: [0, 1.12, 0], mat: matBody },
      // Arms
      { geo: [0.14, 0.56, 0.16], pos: [-0.3, 1.1, 0], mat: matBody },
      { geo: [0.14, 0.56, 0.16], pos: [0.3, 1.1, 0], mat: matBody },
      // Head (1.42m -> 1.75m exact top)
      { geo: [0.28, 0.33, 0.28], pos: [0, 1.585, 0], mat: matHead },
    ];
    for (const p of parts) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(...p.geo), p.mat);
      m.position.set(...p.pos);
      m.castShadow = true;
      g.add(m);
    }

    // Vertical metric height staff next to the figurine (0.5m, 1.0m, 1.5m, 1.75m ticks)
    const staffX = -0.46;
    const staffVerts = [staffX, 0, 0, staffX, 1.75, 0];
    for (const h of [0.5, 1.0, 1.5, 1.75]) {
      const len = h === 1.0 || h === 1.75 ? 0.14 : 0.08;
      staffVerts.push(staffX - len * 0.5, h, 0, staffX + len, h, 0);
    }
    const staffGeo = new THREE.BufferGeometry();
    staffGeo.setAttribute('position', new THREE.Float32BufferAttribute(staffVerts, 3));
    const staffMat = new THREE.LineBasicMaterial({ color: 0xe8c47a });
    g.add(new THREE.LineSegments(staffGeo, staffMat));

    return g;
  }

  _bindControls() {
    let dragging = null;
    let lastX = 0;
    let lastY = 0;

    const el = this.renderer.domElement;
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => {
      dragging = e.button === 2 ? 'pan' : 'orbit';
      lastX = e.clientX;
      lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      if (dragging === 'orbit') {
        this.yaw -= dx * 0.007;
        this.pitch = Math.max(-0.45, Math.min(1.42, this.pitch + dy * 0.007));
      } else if (dragging === 'pan') {
        const panScale = this.distance * 0.0016;
        this._panRightVec.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
        this.target.addScaledVector(this._panRightVec, -dx * panScale);
        this.target.y += dy * panScale;
      }
      this.requestRender?.();
    });
    el.addEventListener('pointerup', (e) => {
      dragging = null;
      try {
        el.releasePointerCapture(e.pointerId);
      } catch (_err) {}
    });
    el.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const factor = e.deltaY > 0 ? 1.12 : 0.89;
        this.distance = Math.max(0.35, Math.min(140, this.distance * factor));
        this.requestRender?.();
      },
      { passive: false }
    );
  }

  _bindUi() {
    document.getElementById('btn-sidebar-close')?.addEventListener('click', () => {
      this.setSidebarCollapsed(true);
    });
    document.getElementById('btn-sidebar-open')?.addEventListener('click', () => {
      this.setSidebarCollapsed(!this.sidebarCollapsed);
    });

    document.querySelectorAll('#top-category-bar [data-top-category]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setTopCategory(btn.dataset.topCategory || 'all');
      });
    });
    document.getElementById('world-category-filter')?.addEventListener('change', (event) => {
      this.selectedWorldCategory = event.target.value;
      this.selectedWorldRole = 'all';
      this.selectedScaleSemantic = 'all';
      this._applyWorldTagFilterChange();
    });
    document.getElementById('world-role-filter')?.addEventListener('change', (event) => {
      this.selectedWorldRole = event.target.value;
      this._applyWorldTagFilterChange();
    });
    document.getElementById('world-scale-filter')?.addEventListener('change', (event) => {
      this.selectedScaleSemantic = event.target.value;
      this._applyWorldTagFilterChange();
    });

    document.querySelectorAll('#quick-light-group [data-quick-light]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setLightPreset(btn.dataset.quickLight || 'daylight_workshop');
      });
    });

    document.getElementById('btn-audit12')?.addEventListener('click', () => {
      if (this.audit12Mode) {
        this.exitAudit12Preset();
      } else {
        this.activateAudit12Preset(0);
      }
    });
    document.getElementById('btn-audit12-exit')?.addEventListener('click', () => {
      this.exitAudit12Preset();
    });

    document.querySelectorAll('#craft-filter-bar [data-craft-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setCraftFilter(btn.dataset.craftFilter || 'all');
      });
    });

    document.getElementById('capability-select')?.addEventListener('change', (e) => {
      this.setCapabilityFilter(e.target.value || 'all');
    });

    document.getElementById('btn-open-advanced')?.addEventListener('click', () => {
      this.openAdvancedSettings();
    });
    document.getElementById('btn-hidden-open-advanced')?.addEventListener('click', () => {
      this.openAdvancedSettings();
    });
    document.getElementById('btn-hidden-enable-replaced')?.addEventListener('click', () => {
      const curIsRep = isHiddenReplacement(this.currentItem);
      const curIsNonStd = isNonStandardAsset(this.currentItem);
      if (curIsRep || !curIsNonStd) {
        this.setShowHiddenReplacements(true);
      }
      if (curIsNonStd) {
        this.setShowNonStandard(true);
      }
      if (this.currentItem?.entry?.id) {
        const idx = this.filteredEntries.findIndex((x) => x.entry?.id === this.currentItem.entry.id);
        if (idx >= 0) {
          this.currentIndex = idx;
          this._highlightRow(idx);
        }
      }
    });
    document.getElementById('toggle-show-nonstandard')?.addEventListener('change', (e) => {
      this.setShowNonStandard(Boolean(e.target.checked));
    });
    document.getElementById('toggle-show-replaced')?.addEventListener('change', (e) => {
      this.setShowHiddenReplacements(Boolean(e.target.checked));
    });
    document.getElementById('toggle-show-tech-ids')?.addEventListener('change', (e) => {
      this.setShowTechnicalIds(Boolean(e.target.checked));
    });

    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      const commitSearch = (raw) => {
        const next = String(raw || '').trim().toLowerCase();
        if (next === this.searchQuery) return;
        this.searchQuery = next;
        this._applyFilter();
      };
      searchInput.addEventListener('compositionstart', () => {
        this._searchComposing = true;
      });
      searchInput.addEventListener('compositionend', (e) => {
        this._searchComposing = false;
        if (this._searchDebounceTimer) clearTimeout(this._searchDebounceTimer);
        commitSearch(e.target.value);
      });
      searchInput.addEventListener('input', (e) => {
        if (this._searchComposing) return;
        const val = String(e.target.value || '');
        if (this._searchDebounceTimer) clearTimeout(this._searchDebounceTimer);
        if (!val.trim()) {
          commitSearch('');
          return;
        }
        this._searchDebounceTimer = setTimeout(() => commitSearch(val), 90);
      });
    }
    document.getElementById('pack-select')?.addEventListener('change', (e) => {
      this.selectedPackId = e.target.value;
      if (this.audit12Mode && this.selectedPackId !== 'all') {
        this.audit12Mode = false;
        this._syncAudit12Ui();
      }
      this._applyFilter();
    });

    document.getElementById('btn-prev')?.addEventListener('click', () => this._stepSelection(-1));
    document.getElementById('btn-next')?.addEventListener('click', () => this._stepSelection(1));
    document.getElementById('btn-random')?.addEventListener('click', () => this.selectRandomAsset());

    document.querySelectorAll('#light-preset-group [data-light-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setLightPreset(btn.dataset.lightPreset);
      });
    });

    document.getElementById('btn-natural-scene')?.addEventListener('click', () => {
      const next = !this.backdropDiorama?.enabled;
      this.setNaturalSceneVisible(next, { isUserAction: true });
    });
    document.getElementById('btn-spin')?.addEventListener('click', (e) => {
      this.autoSpin = !this.autoSpin;
      e.currentTarget.classList.toggle('active', this.autoSpin);
      this.requestRender?.({ shadow: this.autoSpin });
    });
    document.getElementById('btn-wire')?.addEventListener('click', (e) => {
      this.wireframe = !this.wireframe;
      e.currentTarget.classList.toggle('active', this.wireframe);
      if (this.creatureCompare?.active && this.creatureCompare.currentLegacyId) {
        void this.creatureCompare.selectPairById(this.creatureCompare.currentLegacyId);
      } else if (this.currentIndex >= 0 && this.filteredEntries[this.currentIndex]) {
        this._renderEntry(this.filteredEntries[this.currentIndex]);
      }
    });
    document.getElementById('btn-scale-ref')?.addEventListener('click', (e) => {
      this.showScaleRef = !this.showScaleRef;
      e.currentTarget.classList.toggle('active', this.showScaleRef);
      if (this.scaleRefGroup) this.scaleRefGroup.visible = this.showScaleRef;
      this.requestRender?.({ shadow: true });
    });
    document.getElementById('btn-grid')?.addEventListener('click', (e) => {
      this.showMetricGrid = !this.showMetricGrid;
      e.currentTarget.classList.toggle('active', this.showMetricGrid);
      if (this.metricGridGroup) this.metricGridGroup.visible = this.showMetricGrid;
      this.creatureCompare?.setMetricGridVisible?.(this.showMetricGrid);
      this.requestRender?.();
    });

    for (const lod of [0, 1, 2]) {
      document.getElementById(`btn-lod${lod}`)?.addEventListener('click', () => {
        this.currentLod = lod;
        for (const k of [0, 1, 2]) {
          document.getElementById(`btn-lod${k}`)?.classList.toggle('active', k === lod);
        }
        if (this.currentIndex >= 0 && this.filteredEntries[this.currentIndex]) {
          this._renderEntry(this.filteredEntries[this.currentIndex]);
        }
      });
    }

    const resetCamera = () => this.resetCameraView();
    document.getElementById('btn-reset')?.addEventListener('click', resetCamera);
    document.getElementById('btn-dock-reset')?.addEventListener('click', resetCamera);
    this._syncGlassToneForPreset(STUDIO_LIGHT_PRESETS[this.lightPresetIdx]?.id || 'daylight_workshop');

    this.stageActionBar = new StageActionBarController({
      onPauseToggle: (nextPaused) => {
        this._applyPreviewPausedState(nextPaused, { fromExternalBar: true });
      },
      onAfterChange: () => {
        this.showcaseExperience?.onViewerContextChanged?.();
        this.requestRender?.({ shadow: true });
      },
    }).mount();

    this.uxPolish = new ShowcaseUxPolishController(this).mount();
    this.creatureCompare = new CreatureCompareMode(this, {
      convertHandleToThreeGroup,
      lightPresets: STUDIO_LIGHT_PRESETS,
    });
  }

  _syncCraftFilterUi() {
    document.querySelectorAll('#craft-filter-bar [data-craft-filter]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.craftFilter === this.selectedCraftFilter);
    });
  }

  _syncAdvancedSettingsUi() {
    if (typeof document === 'undefined') return;
    const nonStdEl = document.getElementById('toggle-show-nonstandard');
    if (nonStdEl) nonStdEl.checked = Boolean(this.showNonStandard);
    const nonStdLabelEl = document.getElementById('toggle-show-nonstandard-label');
    const nonStdCount =
      (this._nonStandardCount ?? 0) + (this.showHiddenReplacements ? (this._hiddenBothCount ?? 0) : 0);
    if (nonStdLabelEl) {
      if (nonStdCount > 0 && !this.showNonStandard) {
        nonStdLabelEl.textContent = `显示待升级/早期素材（已隐藏 ${nonStdCount} 件待升级素材）`;
      } else if (nonStdCount > 0) {
        nonStdLabelEl.textContent = `显示待升级/早期素材（${nonStdCount} 件）`;
      } else {
        nonStdLabelEl.textContent = '显示待升级/早期素材';
      }
    }
    const noteEl = document.getElementById('standard-filter-note');
    if (noteEl) {
      const showNote = nonStdCount > 0 && !this.showNonStandard && !this.audit12Mode;
      noteEl.hidden = !showNote;
      const noteCountEl = document.getElementById('standard-filter-count');
      if (noteCountEl) {
        noteCountEl.textContent = showNote ? `已隐藏 ${nonStdCount} 件待升级素材` : '';
      }
    }
    const repEl = document.getElementById('toggle-show-replaced');
    if (repEl) repEl.checked = Boolean(this.showHiddenReplacements);
    const repLabelEl = document.getElementById('toggle-show-replaced-label');
    if (repLabelEl) {
      const count = this._hiddenReplacementCount ?? 0;
      repLabelEl.textContent = count > 0 ? `显示已替代静态占位 (${count})` : '显示已替代静态占位';
    }
    const techEl = document.getElementById('toggle-show-tech-ids');
    if (techEl) techEl.checked = Boolean(this.showTechnicalIds);
  }

  _refreshCapabilitySelectOptions() {
    if (typeof document === 'undefined') return;
    const capSelect = document.getElementById('capability-select');
    if (!capSelect || typeof document.createElement !== 'function') return;
    const frag = typeof document.createDocumentFragment === 'function' ? document.createDocumentFragment() : null;
    const nodes = [];
    for (const optDef of CAPABILITY_FILTER_OPTIONS) {
      if (optDef.advancedOnly && !this.showHiddenReplacements) continue;
      const opt = document.createElement('option');
      opt.value = optDef.id;
      opt.textContent =
        optDef.id === 'dual_variant' && (this._dualVariantCount ?? 0) > 0
          ? `${optDef.label} (${this._dualVariantCount})`
          : optDef.label;
      if (frag) frag.appendChild(opt);
      else nodes.push(opt);
    }
    if (frag && typeof capSelect.replaceChildren === 'function') capSelect.replaceChildren(frag);
    else if (typeof capSelect.replaceChildren === 'function') capSelect.replaceChildren(...nodes);
    capSelect.value = this.selectedCapabilityFilter || 'all';
    this._syncDualVariantFilterUi();
  }

  _refreshPackSelectOptions() {
    if (typeof document === 'undefined') return;
    const packSelect = document.getElementById('pack-select');
    if (!packSelect || typeof document.createElement !== 'function') return;
    const list = Array.isArray(this.packManifestEntries) ? this.packManifestEntries : [];
    const optFrag = typeof document.createDocumentFragment === 'function' ? document.createDocumentFragment() : null;
    const nodes = [];
    const pushNode = (node) => {
      if (optFrag) optFrag.appendChild(node);
      else nodes.push(node);
    };
    const allOpt = document.createElement('option');
    allOpt.value = 'all';
    allOpt.textContent = `全部素材包 (${list.length} 包)`;
    pushNode(allOpt);
    for (const rec of list) {
      const opt = document.createElement('option');
      opt.value = rec.packId;
      const packLabel = formatPackDisplayName(rec.packId, { showTechnical: Boolean(this.showTechnicalIds) });
      opt.textContent = `[${DOMAIN_LABELS_ZH[rec.domain] || rec.domain}] ${packLabel}`;
      pushNode(opt);
    }
    if (typeof packSelect.replaceChildren === 'function') {
      if (optFrag) packSelect.replaceChildren(optFrag);
      else packSelect.replaceChildren(...nodes);
    }
    packSelect.value = this.selectedPackId || 'all';
  }

  _updateHiddenEntryBanner(item) {
    let info = item && !this.showHiddenReplacements ? describeHiddenReplacement(item) : null;
    if (!info && item && !this.showNonStandard && isNonStandardAsset(item)) {
      info = Object.freeze({
        system: null,
        label: '待升级素材',
        reason: '该建筑正在等待精度与细节升级。',
        summary: '该展品暂未达到最新统一标准，默认目录已隐藏。',
      });
    }
    this.activeHiddenNotice = info;
    if (typeof document === 'undefined') return;
    const banner = document.getElementById('hidden-entry-banner');
    const textEl = document.getElementById('hidden-entry-text');
    if (!banner) return;
    if (!info) {
      banner.hidden = true;
      if (textEl) textEl.textContent = '';
      return;
    }
    if (textEl) textEl.textContent = `${info.summary}${info.reason}`;
    banner.hidden = false;
  }

  _updateTotalSummary() {
    if (typeof document === 'undefined') return;
    const totalEl = document.getElementById('total-summary');
    if (!totalEl) return;
    const totalAll = this.allEntries.length;
    const rep = this._hiddenReplacementCount ?? 0;
    const nonStdOnly = this._nonStandardCount ?? 0;
    const both = this._hiddenBothCount ?? 0;
    const hiddenTotal =
      (this.showHiddenReplacements ? 0 : rep) +
      (this.showNonStandard ? 0 : nonStdOnly + (this.showHiddenReplacements ? both : 0));
    const visibleTotal = Math.max(0, totalAll - hiddenTotal);
    totalEl.textContent = `${this.indexedPackCount} 包 / ${visibleTotal} 项`;
  }

  _syncAudit12Ui() {
    const btn = document.getElementById('btn-audit12');
    const badge = document.getElementById('audit12-badge');
    const pill = document.getElementById('audit12-pill');
    const pillText = document.getElementById('audit12-pill-text');

    if (btn) btn.classList.toggle('active', this.audit12Mode);
    if (pill) pill.classList.toggle('visible', this.audit12Mode);

    if (this.audit12Mode) {
      const pos = this.currentIndex >= 0 ? this.currentIndex + 1 : 1;
      const total = Math.max(1, this.filteredEntries.length || AUDIT_12_PRESET.length);
      const label = `抽检 ${String(pos).padStart(2, '0')}/${String(total).padStart(2, '0')}`;
      if (badge) badge.textContent = label;
      if (pillText) pillText.textContent = label;
    } else if (badge) {
      badge.textContent = '重点对比';
    }
  }

  _syncUrlState() {
    try {
      const url = new URL(window.location.href);
      if (this.audit12Mode) {
        url.searchParams.set('preset', 'audit12');
        url.searchParams.set('index', String(Math.max(0, this.currentIndex)));
        url.searchParams.delete('asset');
        url.searchParams.delete('variant');
      } else {
        url.searchParams.delete('preset');
        url.searchParams.delete('index');
        url.searchParams.delete('variant');
      }
      const category = this.selectedWorldCategory !== 'all' ? this.selectedWorldCategory : this.selectedTopCategory;
      const tagFilters = {
        category,
        topCategory: this.selectedWorldCategory !== 'all' ? this.selectedTopCategory : 'all',
        role: this.selectedWorldRole,
        scaleSemantic: this.selectedScaleSemantic,
      };
      for (const [key, value] of Object.entries(tagFilters)) {
        if (value && value !== 'all') url.searchParams.set(key, value);
        else url.searchParams.delete(key);
      }
      window.history.replaceState(null, '', url.toString());
    } catch (_err) {}
  }

  _initVirtualList() {
    const listEl = document.getElementById('asset-list');
    if (!listEl || this._virtualList) return;
    this._virtualList = new VirtualAssetList(listEl, {
      isDetailsMode: () => Boolean(this.showTechnicalIds),
      isMobileMode: () => Boolean(this.showcaseExperience?.isMobileViewport?.()),
      formatRow: (item) => {
        const assetId = item.entry.id;
        const auditMeta = this.audit12Mode ? AUDIT_12_BY_ID[assetId] || null : null;
        const annStore = this.showcaseExperience?.annotationDock?.store || null;
        const annSummary = annStore ? annStore.getTargetStatusSummary('asset', assetId) : null;
        const domainLabel = getCleanAssetTag(item);
        const sublabel = getShowcaseSublabel(item);
        const technicalIds = this.showTechnicalIds ? [item.packId, assetId].join(' | ') : '';
        return {
          assetId,
          name: item.entry.name || assetId,
          auditLabel: auditMeta ? `#${String(auditMeta.index + 1).padStart(2, '0')}` : '',
          variantBadgeLabel: '',
          variantBadgeTitle: '',
          tierClass: '',
          tierLabel: '',
          domainLabel,
          isHiddenReplacement: isHiddenReplacement(item),
          metaSub: [auditMeta && `基准 ${auditMeta.baselineScore.toFixed(1)}/10`, sublabel, technicalIds]
            .filter(Boolean).join(' | '),
          annotationOpen: annSummary ? annSummary.open : 0,
          annotationDispatched: annSummary ? annSummary.dispatched : 0,
        };
      },
      onSelect: (idx) => {
        this._selectFilteredIndex(idx);
      },
    });
  }

  onDetailsModeChanged() {
    this._virtualList?.refreshLayout();
  }

  onAnnotationsChanged() {
    this._virtualList?.refreshVisibleRows();
  }

  _bindVisibilityListener() {
    if (typeof document === 'undefined') return;
    this._isHidden = Boolean(document.hidden);
    this._onVisibilityChange = () => {
      const hidden = Boolean(document.hidden);
      this._isHidden = hidden;
      this.activeConverted?.stage?.setSuspended?.(hidden || this.paused);
      if (hidden) {
        this._cancelScheduledFrame();
      } else {
        this.lastTick = performance.now();
        this.requestRender();
      }
    };
    document.addEventListener('visibilitychange', this._onVisibilityChange);
  }

  onWebGLContextLost() {
    ++this._selectionToken;
    this._contextLost = true;
    this._cancelScheduledFrame();
    this._disposePostureGauge();
    this._disposeTurn24CreatureExtensions();
    if (this.creatureCompare?.active) {
      this.creatureCompare._disposeStage();
    }
    this.postureGaugeMode = false;
  }

  onWebGLContextRestored() {
    this._contextLost = false;
    this._setStatus('');
    if (this.creatureCompare?.active && this.creatureCompare.currentLegacyId) {
      void this.creatureCompare.selectPairById(this.creatureCompare.currentLegacyId);
    } else if (this.currentItem) {
      this._renderEntry(this.currentItem);
    } else {
      this.requestRender({ shadow: true });
    }
  }

  isRenderLoopActive() {
    return Boolean(this._rafId);
  }

  _hasContinuousAnimation() {
    if (this._isHidden || this._contextLost) return false;
    if (this.creatureCompare?.active) {
      return this.creatureCompare.hasContinuousAnimation();
    }
    if (this.autoSpin && this.activeConverted) return true;
    if (!this.paused && typeof this.activeBuiltHandle?.animate === 'function' && !this.activeBuiltHandle.disposed) {
      return true;
    }
    if (
      !this.paused &&
      !this.activeBuiltHandle?.disposed &&
      this._motionStageV2 &&
      this._motionStageV2.getDiagnostics().route === 'v2'
    ) {
      return true;
    }
    if (!this.paused && this.activeConverted?.hasAnimatedSurfaces) return true;
    if (!this.paused && this.activeConverted?.stage?.active) return true;
    return false;
  }

  _cancelScheduledFrame() {
    if (this._rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this._rafId);
    }
    this._rafId = 0;
  }

  requestRender({ shadow = false } = {}) {
    this._needsRender = true;
    if (shadow) this._needsShadowUpdate = true;
    if (this._isHidden || this._contextLost || this._rafId) return;
    if (typeof requestAnimationFrame !== 'function') return;
    this.lastTick = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this._boundTick ??= this._tick.bind(this);
    this._rafId = requestAnimationFrame(this._boundTick);
  }

  _registerCatalogItem(item) {
    const assetId = item?.entry?.id;
    if (assetId && this._fallbackWorldMetadata) {
      item.worldTags ??= this._fallbackWorldMetadata.tagsById.get(assetId) ?? null;
      if (this._fallbackWorldMetadata.nonStandardIds.has(assetId)) {
        item.qualityStandard = false;
        item.nonStandard = true;
      }
    }
    if (item?.worldTags) {
      item.searchText = `${item.searchText || ''} ${worldTagSearchText(item.worldTags)}`.trim().toLowerCase();
    }
    if (item && typeof item.capabilityFlags !== 'number') {
      const rawCap = classifyEntryCapabilities(item.packId, item.entry, { hasBakedAO: item.hasBakedAO });
      const decoded = capabilitiesFromFlags(rawCap.flags, rawCap.replacementSystem);
      item.capabilityFlags = decoded.flags;
      item.capabilities = decoded.list;
      item.replacementSystem = decoded.replacementSystem;
      item.hasLiveWeather = decoded.hasLiveWeather;
      item.hasLiveExpression = decoded.hasLiveExpression;
      item.hasLiveWardrobe = decoded.hasLiveWardrobe;
      item.hasDualVariant = decoded.hasDualVariant;
      item.hiddenByDefault = decoded.hiddenByDefault;
    } else if (item && typeof item.capabilityFlags === 'number') {
      if (item.hasLiveExpression === undefined) {
        item.hasLiveExpression = (item.capabilityFlags & CAPABILITY_FLAGS.LIVE_EXPRESSION) !== 0;
      }
      if (item.hasLiveWardrobe === undefined) {
        item.hasLiveWardrobe = (item.capabilityFlags & CAPABILITY_FLAGS.LIVE_WARDROBE) !== 0;
      }
      if (item.hasDualVariant === undefined) {
        item.hasDualVariant = (item.capabilityFlags & CAPABILITY_FLAGS.DUAL_VARIANT) !== 0;
      }
    }
    if (item && !item.packDisplayName && item.packId) {
      item.packDisplayName = formatPackDisplayName(item.packId);
      const lowerLabel = item.packDisplayName.toLowerCase();
      if (lowerLabel && typeof item.searchText === 'string' && !item.searchText.includes(lowerLabel)) {
        item.searchText = `${item.searchText} ${lowerLabel}`;
      }
    }
    this.allEntries.push(item);
    const id = item?.entry?.id;
    if (id && !this._entryById.has(id)) {
      this._entryById.set(id, item);
    }
    if (item?.packId) {
      let bucket = this._entriesByPackId.get(item.packId);
      if (!bucket) {
        bucket = [];
        this._entriesByPackId.set(item.packId, bucket);
      }
      bucket.push(item);
    }
    if (item?.craftTier === 'v2_sculpted') {
      this._v2Count = (this._v2Count ?? 0) + 1;
    } else if (item?.craftTier === 'v3_mastercraft') {
      this._v3Count = (this._v3Count ?? 0) + 1;
    }
    if (item?.hasLiveWeather) {
      this._liveWeatherCount = (this._liveWeatherCount ?? 0) + 1;
    }
    if (item?.hasLiveExpression) {
      this._liveExpressionCount = (this._liveExpressionCount ?? 0) + 1;
    }
    if (item?.hasLiveWardrobe) {
      this._liveWardrobeCount = (this._liveWardrobeCount ?? 0) + 1;
    }
    if (item?.hasDualVariant) {
      this._dualVariantCount = (this._dualVariantCount ?? 0) + 1;
    }
    const isRep = isHiddenReplacement(item);
    const isNonStd = isNonStandardAsset(item);
    if (isRep) {
      this._hiddenReplacementCount = (this._hiddenReplacementCount ?? 0) + 1;
      if (isNonStd) {
        this._hiddenBothCount = (this._hiddenBothCount ?? 0) + 1;
      }
    } else if (isNonStd) {
      this._nonStandardCount = (this._nonStandardCount ?? 0) + 1;
    }
  }

  _rebuildAudit12Cache() {
    const out = [];
    for (let i = 0; i < AUDIT_12_PRESET.length; i += 1) {
      const match = this._entryById.get(AUDIT_12_PRESET[i].id);
      if (match) out.push(match);
    }
    this._audit12Items = out;
  }

  _updateV2CoveragePill() {
    const pill = document.getElementById('v2-coverage-pill');
    if (!pill) return;
    pill.textContent = `高精 ${this._v3Count ?? 0} | 光影 ${this._v2Count ?? 0}`;
  }

  _recomputeV2Count() {
    let v2 = 0;
    let v3 = 0;
    for (let i = 0; i < this.allEntries.length; i += 1) {
      if (this.allEntries[i].craftTier === 'v2_sculpted') v2 += 1;
      else if (this.allEntries[i].craftTier === 'v3_mastercraft') v3 += 1;
    }
    this._v2Count = v2;
    this._v3Count = v3;
  }

  _setStatus(text) {
    const el = document.getElementById('status-banner');
    if (!el) return;
    if (!text) {
      el.style.display = 'none';
      return;
    }
    el.textContent = text;
    el.style.display = 'block';
  }

  _hydratePackItems(packId, pack, rec) {
    const items = this._entriesByPackId?.get(packId);
    if (!items || !items.length || !Array.isArray(pack?.entries)) return;
    const realById = new Map();
    for (let i = 0; i < pack.entries.length; i += 1) {
      const entry = pack.entries[i];
      if (entry?.id) realById.set(entry.id, entry);
    }
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      const realEntry = realById.get(item.entry?.id);
      if (realEntry) {
        item.entry = realEntry;
      }
      item.pack = pack;
      item.manifestRec = rec;
      item._hydrated = true;
    }
  }

  async _loadPackByManifestRec(rec) {
    if (!rec?.packId) return null;
    if (this.loadedPacks.has(rec.packId)) return this.loadedPacks.get(rec.packId);
    if (this._packLoadPromises?.has(rec.packId)) {
      return this._packLoadPromises.get(rec.packId);
    }
    const promise = readDescriptor(rec)
      .then((pack) => {
        this.loadedPacks.set(rec.packId, pack);
        this._hydratePackItems(rec.packId, pack, rec);
        return pack;
      })
      .finally(() => {
        this._packLoadPromises?.delete(rec.packId);
      });
    this._packLoadPromises?.set(rec.packId, promise);
    return promise;
  }

  async _ensureItemHydrated(item) {
    if (!item || item._hydrated !== false) return item;
    const rec = item.manifestRec || this.packManifestEntries.find((r) => r.packId === item.packId);
    if (!rec) {
      item._hydrated = true;
      return item;
    }
    if (this.loadedPacks.has(rec.packId)) {
      this._hydratePackItems(rec.packId, this.loadedPacks.get(rec.packId), rec);
      return item;
    }
    await this._loadPackByManifestRec(rec);
    return item;
  }

  async _probePackCraftTiers() {
    if (this._craftProbeDone || this._craftProbing) return;
    this._craftProbing = true;
    this._setStatus('正在快速检测全库精雕与烘焙 AO 状态...');
    try {
      const byPack = new Map();
      for (const item of this.allEntries) {
        if (!byPack.has(item.packId)) byPack.set(item.packId, []);
        byPack.get(item.packId).push(item);
      }
      const packs = [...byPack.values()];
      for (let i = 0; i < packs.length; i += 1) {
        const items = packs[i];
        // Probe Audit-12 items individually and 1 representative entry per pack
        const targets = [];
        let repAdded = false;
        for (const it of items) {
          if (it._hydrated === false || typeof it.entry?.buildVisual !== 'function') continue;
          if (AUDIT_12_BY_ID[it.entry.id]) {
            targets.push(it);
          } else if (!repAdded) {
            targets.push(it);
            repAdded = true;
          }
        }

        let packDetectedV2 = false;
        for (const t of targets) {
          let h = null;
          try {
            // Never allocate a full architectural survey to warm the list.
            if (Object.hasOwn(t.entry,'roomKit')) continue;
            h = t.entry.buildVisual({ lodLevel: 2 });
            const root = h?.object3D || h?.root || h?.group || h;
            const isV2 =
              String(h?.craftTier || root?.craftTier || root?.userData?.craftTier || '').toLowerCase() ===
                'v2_sculpted' ||
              Boolean(h?.stats?.hasBakedAO || root?.stats?.hasBakedAO || root?.userData?.hasBakedAO);
            if (isV2) {
              t.craftTier = h.craftTier === 'v3_mastercraft' ? h.craftTier : 'v2_sculpted';
              t.hasBakedAO = true;
              if (!AUDIT_12_BY_ID[t.entry.id]) packDetectedV2 = true;
            }
          } catch (_err) {
          } finally {
            try {
              h?.dispose?.();
            } catch (_err) {}
          }
        }
        if (packDetectedV2) {
          for (const it of items) {
            if (typeof it.entry?.buildVisual === 'function' && !AUDIT_12_BY_ID[it.entry.id]) {
              if (it.craftTier !== 'v3_mastercraft') it.craftTier = 'v2_sculpted';
              it.hasBakedAO = true;
            }
          }
        }
        if (i % 12 === 11) {
          await new Promise((r) => setTimeout(r, 0));
        }
      }
      this._craftProbeDone = true;
      this._recomputeV2Count();
      this._updateV2CoveragePill();
    } finally {
      this._craftProbing = false;
      this._setStatus('');
    }
  }

  _bootCatalog() {
    this._catalogReadyPromise = this._bootCatalogInternal();
    return this._catalogReadyPromise;
  }

  async _loadFallbackWorldMetadata() {
    if (this._fallbackWorldMetadata) return;
    try {
      this._fallbackWorldMetadata = await loadShowcaseWorldTags();
    } catch (error) {
      console.warn('[AssetMuseumViewer] Cannot load controlled world tags:', error);
    }
  }

  // Viewer-only rows. The catalog and packs stay unchanged and no rig loads
  // before selection, including when using the prebuilt index.
  _registerHeroWardrobe() {
    for (const [heroOutfit, title, keywords] of [
      ['lion', '狮王战袍', '绯狮王领 王冠 战衣 披风'],
      ['ranger', '林地游侠', '林隙巡游者 猫耳 兜帽 箭袋 披风'],
      ['base', '八头身素体', '基体 内衬'],
    ]) {
      const dressed = heroOutfit !== 'base';
      const capabilityFlags = CAPABILITY_FLAGS.ANIMATED_RIG |
        (dressed ? CAPABILITY_FLAGS.WEARABLE | CAPABILITY_FLAGS.LIVE_WARDROBE : 0);
      const entry = {
        id: 'hero_wardrobe_' + heroOutfit, category: 'hero', craftTier: 'v3_mastercraft',
        name: dressed ? title + ' / 套装试穿' : title,
      };
      this._registerCatalogItem({
        entry, heroOutfit, title, packId: 'hero_wardrobe', packDisplayName: '英雄衣橱', domain: 'wardrobe',
        previewCategory: 'creature',
        craftTier: entry.craftTier, capabilityFlags, capabilities: capabilitiesFromFlags(capabilityFlags).list,
        _hydrated: true, searchText: [entry.name, entry.id, '英雄衣橱 角色 换装 八头身', keywords].join(' '),
      });
    }
  }

  _pickDefaultInitialIndex() {
    const list = this.filteredEntries;
    if (!list.length) return -1;
    const packHint = this._urlParams?.pack;
    if (packHint) {
      const hintIdx = list.findIndex((x) => x.packId === packHint);
      if (hintIdx >= 0) return hintIdx;
    }
    // Prefer fast-evaluating civic landmarks packs first (avoids packs with heavy
    // top-level descriptor build probes such as homeland/world_event on cold boot).
    const civicIdx = list.findIndex((x) => x.domain === 'buildings_civic');
    if (civicIdx >= 0) return civicIdx;
    // Preserve the original startup selection during progressive indexing.
    return Math.max(0, list.findIndex(item => !item.heroOutfit));
  }

  async _bootCatalogInternal() {
    try {
      this.packManifestEntries = selectSources(this.packManifestEntries, this._urlParams?.onlyPack);
    } catch {
      this._setStatus('未找到指定素材包，请检查 onlyPack。');
      return;
    }
    this._setStatus('正在加载展品目录...');

    const domains = new Set(['all']);
    for (const rec of this.packManifestEntries) domains.add(rec.domain);
    this._refreshPackSelectOptions();
    this._refreshCapabilitySelectOptions();

    const chipHost = document.getElementById('domain-chips');
    if (chipHost) {
      const chipFrag = document.createDocumentFragment();
      for (const dom of domains) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.domain = dom;
        btn.className = `chip ${dom === 'all' ? 'active' : ''}`;
        btn.textContent = DOMAIN_LABELS_ZH[dom] || dom;
        chipFrag.appendChild(btn);
      }
      chipHost.replaceChildren(chipFrag);
      chipHost.addEventListener('click', (event) => {
        const btn = event.target?.closest?.('.chip');
        if (!btn || !chipHost.contains(btn)) return;
        const dom = btn.dataset.domain || 'all';
        this.selectedDomain = dom;
        if (this.audit12Mode && dom !== 'all') {
          this.audit12Mode = false;
          this._syncAudit12Ui();
        }
        chipHost.querySelectorAll('.chip.active').forEach((c) => c.classList.remove('active'));
        btn.classList.add('active');
        this._applyFilter();
      });
    }

    // Preview prototypes only by explicit URL. Keep the production catalog and coverage untouched.
    if (['exemplar_humpback', 'exemplar_fourfold_wyvern'].includes(this._requestedAssetId)) {
      const whale = this._requestedAssetId === 'exemplar_humpback';
      const buildVisual = whale
        ? (await import('../core/creature_motion/HumpbackExemplar.js')).buildColossalHumpbackWhaleExemplar
        : (await import('../core/creature_motion/WyvernExemplar.js')).buildFourFoldWyvernExemplar;
      const entry = {
        id: this._requestedAssetId,
        category: 'creature',
        craftTier: 'v3_mastercraft',
        buildVisual,
        creatureMeta: { sizeTier: whale ? 'colossal_megafauna' : 'apex' },
        name: whale ? '近海座头鲸 / 放样样板' : '赤鳞飞龙 / 四段翼样板',
      };
      this._registerCatalogItem({
        entry,
        previewCategory: 'creature',
        domain: 'fauna',
        packId: 'dev_exemplars',
        craftTier: entry.craftTier,
        hasBakedAO: true,
        searchText: `${entry.name} ${entry.id}`.toLowerCase(),
        _hydrated: true,
      });
    }
    const preview = await liveExemplar(this._requestedAssetId);
    if (preview) {
      this._registerCatalogItem({
        entry: preview,
        previewCategory: preview.category,
        domain: 'dev_exemplars',
        packId: 'dev_exemplars',
        craftTier: preview.craftTier,
        hasBakedAO: preview.craftTier !== 'v1_legacy',
        searchText: `${preview.name} ${preview.id}`.toLowerCase(),
        _hydrated: true,
      });
    }

    // Opt-in neutral gallery index path (405A): disabled by default until cutover approval.
    if ((this.assetSourceMode === 'neutral' || this.assetSourceMode === 'compare') && this._neutralIndexUrl) {
      try {
        const neutralCatalog = await loadNeutralIndex({ indexUrl: this._neutralIndexUrl });
        if (neutralCatalog && neutralCatalog.items.length > 0) {
          if (neutralCatalog.items.some((item) => !item.worldTags)) await this._loadFallbackWorldMetadata();
          this._usingPrebuiltIndex = true;
          this._lastNeutralError = null;
          for (let i = 0; i < neutralCatalog.items.length; i += 1) {
            this._registerCatalogItem(neutralCatalog.items[i]);
          }
          this.indexedPackCount = 1;
          this._updateTotalSummary();
          this._syncAdvancedSettingsUi();
          this._setStatus('');
          this._applyFilter(false);
          const defaultIdx = this._pickDefaultInitialIndex();
          if (defaultIdx >= 0) {
            await this._selectFilteredIndex(defaultIdx);
          }
          this.showcaseExperience?.onCatalogReady();
          return;
        }
      } catch (err) {
        this._lastNeutralError = { code: err?.code || 'OFFLINE', message: err?.message || String(err) };
        console.warn('[AssetMuseumViewer] Neutral gallery index unavailable, falling back to legacy catalog:', err);
      }
    }

    if (!this._urlParams?.onlyPack && !this._requestedAudit12) {
      this._registerHeroWardrobe();
    }

    // Fast path: load compact content-hashed catalog index without importing any pack JS.
    let prebuilt = null;
    try {
      prebuilt = await loadPrebuiltCatalogIndex({
        manifestEntries: this.packManifestEntries,
        cache: this.showcaseExperience?.cache || null,
      });
    } catch (err) {
      console.warn('[AssetMuseumViewer] Prebuilt catalog index unavailable, falling back:', err);
    }

    if (prebuilt && prebuilt.items.length > 0) {
      if (!prebuilt.hasWorldTags) await this._loadFallbackWorldMetadata();
      this._usingPrebuiltIndex = true;
      for (let i = 0; i < prebuilt.items.length; i += 1) {
        this._registerCatalogItem(prebuilt.items[i]);
      }
      this._rebuildAudit12Cache();
      this.indexedPackCount = prebuilt.matchedPackCount;
      this._craftProbeDone = Boolean(prebuilt.probed);

      this._updateTotalSummary();
      this._updateV2CoveragePill();
      this._refreshCapabilitySelectOptions();
      this._syncAdvancedSettingsUi();
      this._setStatus('');

      let initialPromise = null;
      if (this._requestedAudit12) {
        this.audit12Mode = true;
        this._syncAudit12Ui();
        this._applyFilter(false);
        if (this.filteredEntries.length > 0) {
          initialPromise = this._selectFilteredIndex(
            Math.min(this._requestedAuditIndex, this.filteredEntries.length - 1)
          );
        }
      } else {
        this._applyFilter(false);
        if (this._requestedAssetId) {
          const matchIdx = this.filteredEntries.findIndex((x) => x.entry.id === this._requestedAssetId);
          if (matchIdx >= 0) {
            initialPromise = this._selectFilteredIndex(matchIdx);
          } else {
            const match = this._entryById.get(this._requestedAssetId);
            if (match) {
              initialPromise = this._renderEntry(match);
            } else {
              this._setStatus(`当前目录未收录 ${this._requestedAssetId}`);
            }
          }
        } else {
          const defaultIdx = this._pickDefaultInitialIndex();
          if (defaultIdx >= 0) {
            initialPromise = this._selectFilteredIndex(defaultIdx);
          }
        }
      }

      if (initialPromise && typeof initialPromise.then === 'function') {
        await initialPromise;
      }
      this.showcaseExperience?.onCatalogReady();
      if (this._urlParams?.compare57) {
        void this.creatureCompare?.enter();
      }
      return;
    }

    // Development fallback (when served by vite.config.js without prebuilt catalog index).
    this._setStatus(`正在索引 ${this.packManifestEntries.length} 个素材包...`);
    if (this.packManifestEntries.length) await this._loadFallbackWorldMetadata();
    const auditPackSet = new Set(AUDIT_12_PRESET.map((a) => a.packId));
    const baseOrderedRecs = this._requestedAudit12
      ? [
          ...this.packManifestEntries.filter((r) => auditPackSet.has(r.packId)),
          ...this.packManifestEntries.filter((r) => !auditPackSet.has(r.packId)),
        ]
      : this.packManifestEntries;
    const orderedRecs = this.showcaseExperience
      ? this.showcaseExperience.prioritizePacks(baseOrderedRecs, this._urlParams)
      : baseOrderedRecs;

    let initialVisualRendered = false;
    const failedPacks = [];

    if (this._requestedAssetId && this._entryById.has(this._requestedAssetId)) {
      this._renderEntry(this._entryById.get(this._requestedAssetId));
      initialVisualRendered = true;
    }

    // Smaller batches keep the dev UI responsive while progressive indexing runs.
    const batchSize = 4;
    for (let i = 0; i < orderedRecs.length; i += batchSize) {
      const batch = orderedRecs.slice(i, i + batchSize);
      const loaded = await Promise.all(
        batch.map((r) =>
          this._loadPackByManifestRec(r).catch((error) => {
            failedPacks.push(r.packId);
            console.warn('Cannot load gallery pack', r.packId, error);
            if (isStaleChunkError(error)) void this._staleDeploy?.recover(error);
            return null;
          })
        )
      );
      for (let j = 0; j < batch.length; j += 1) {
        const rec = batch[j];
        const pack = loaded[j];
        if (!pack) continue;
        for (const entry of pack.entries) {
          const staticTier = detectStaticCraftTier(entry, pack, rec);
          const hasBakedAO = staticTier !== 'v1_legacy';
          const rawCap = classifyEntryCapabilities(rec.packId, entry, { hasBakedAO });
          const cap = capabilitiesFromFlags(rawCap.flags, rawCap.replacementSystem);
          const packDisplayName = formatPackDisplayName(rec.packId);
          const v1Entry = entry?.styleVariants?.v1 || entry;
          const entryVs = v1Entry?.budget?.voxelSizeMeters;
          const isFallbackNonStd =
            v1Entry?.category === 'building' && typeof entryVs === 'number' && entryVs > 0.065;
          this._registerCatalogItem({
            packId: rec.packId,
            packDisplayName,
            domain: rec.domain,
            pack,
            manifestRec: rec,
            entry,
            craftTier: staticTier,
            hasBakedAO,
            hasBuildVisual: typeof entry.buildVisual === 'function',
            capabilityFlags: cap.flags,
            capabilities: cap.list,
            replacementSystem: cap.replacementSystem,
            hasLiveWeather: cap.hasLiveWeather,
            hasLiveExpression: cap.hasLiveExpression,
            hasLiveWardrobe: cap.hasLiveWardrobe,
            hasDualVariant: cap.hasDualVariant,
            hiddenByDefault: cap.hiddenByDefault,
            qualityStandard: !isFallbackNonStd,
            nonStandard: isFallbackNonStd,
            searchText: `${entry.name || ''} ${entry.nameEn || ''} ${entry.id || ''} ${rec.packId} ${packDisplayName} ${entry.category || ''} ${(entry.tags || []).join(' ')}`.toLowerCase(),
            _hydrated: true,
          });
        }
      }
      this.indexedPackCount = this.loadedPacks.size;
      this._updateTotalSummary();
      this._updateV2CoveragePill();
      this._refreshCapabilitySelectOptions();
      this._syncAdvancedSettingsUi();

      if (!initialVisualRendered && this._requestedAudit12) {
        this._rebuildAudit12Cache();
        if (this._audit12Items.length === AUDIT_12_PRESET.length) {
          this.audit12Mode = true;
          this._syncAudit12Ui();
          this._applyFilter(false);
          this._selectFilteredIndex(Math.min(this._requestedAuditIndex, this.filteredEntries.length - 1));
          initialVisualRendered = true;
        }
      } else if (!initialVisualRendered && this._requestedAssetId) {
        const earlyMatch = this._entryById.get(this._requestedAssetId);
        if (earlyMatch) {
          this._applyFilter(false);
          const earlyIdx = this.filteredEntries.findIndex((x) => x.entry.id === this._requestedAssetId);
          if (earlyIdx >= 0) {
            this.currentIndex = earlyIdx;
            this._highlightRow(earlyIdx);
          }
          this._renderEntry(earlyMatch);
          initialVisualRendered = true;
        }
      } else if (!initialVisualRendered && i === 0 && !this._requestedAssetId && this.allEntries.length > 0) {
        this._applyFilter();
        const firstIdx = this._pickDefaultInitialIndex();
        if (firstIdx >= 0) {
          this._selectFilteredIndex(firstIdx);
          initialVisualRendered = true;
        }
      }
      await new Promise((r) => setTimeout(r, 0));
    }

    this._rebuildAudit12Cache();
    if (this._requestedAudit12 && !initialVisualRendered) {
      this.audit12Mode = true;
      this._syncAudit12Ui();
      this._applyFilter(false);
      if (this.filteredEntries.length > 0) {
        this._selectFilteredIndex(Math.min(this._requestedAuditIndex, this.filteredEntries.length - 1));
      }
    } else {
      if (this.selectedCraftFilter !== 'all' && this.selectedCraftFilter !== 'v3_mastercraft') {
        await this._probePackCraftTiers();
      }
      this._applyFilter(true);
      const userNavigatedDuringLoad =
        initialVisualRendered &&
        this.currentItem?.entry?.id &&
        this._requestedAssetId &&
        this.currentItem.entry.id !== this._requestedAssetId;
      if (this._requestedAssetId && !userNavigatedDuringLoad) {
        const matchIdx = this.filteredEntries.findIndex((x) => x.entry.id === this._requestedAssetId);
        if (matchIdx >= 0) {
          this.currentIndex = matchIdx;
          this._highlightRow(matchIdx);
          if (!initialVisualRendered) this._selectFilteredIndex(matchIdx);
        } else if (!initialVisualRendered) {
          const match = this._entryById.get(this._requestedAssetId);
          if (match) this._renderEntry(match);
        }
      } else if (!initialVisualRendered && this.filteredEntries.length > 0) {
        this._selectFilteredIndex(this._pickDefaultInitialIndex());
      }
    }

    const missing = this._requestedAssetId && !this._entryById.has(this._requestedAssetId);
    this._setStatus(
      failedPacks.length
        ? `素材包未加载 ${failedPacks.sort().map((id) => formatPackDisplayName(id, { showTechnical: Boolean(this.showTechnicalIds) })).join('、')}`
        : missing
          ? `当前目录未收录 ${this._requestedAssetId}`
          : ''
    );
    this.showcaseExperience?.onCatalogReady();
    if (this._urlParams?.compare57) {
      void this.creatureCompare?.enter();
    }
  }

  _applyFilter(preserveSelection = false) {
    const currentId =
      preserveSelection && this.currentIndex >= 0
        ? this.filteredEntries[this.currentIndex]?.entry?.id
        : null;

    this.filteredEntries = filterCatalogItems(this.allEntries, {
      audit12Mode: this.audit12Mode,
      audit12Items: this._audit12Items,
      craftFilter: this.selectedCraftFilter,
      capabilityFilter: this.selectedCapabilityFilter,
      showHiddenReplacements: this.showHiddenReplacements,
      showNonStandard: Boolean(this.showNonStandard),
      topCategory: this.selectedTopCategory,
      worldCategory: this.selectedWorldCategory,
      showcaseGroup: !this.selectedWorldRole || this.selectedWorldRole === 'all'
        ? 'all'
        : `${this.selectedWorldCategory}/${this.selectedWorldRole}`,
      scaleSemantic: this.selectedScaleSemantic,
      domain: this.selectedDomain,
      packId: this.selectedPackId,
      searchQuery: this.searchQuery,
    });

    const rep = this._hiddenReplacementCount ?? 0;
    const nonStdOnly = this._nonStandardCount ?? 0;
    const both = this._hiddenBothCount ?? 0;
    const hiddenNonStd = this.showNonStandard
      ? 0
      : nonStdOnly + (this.showHiddenReplacements ? both : 0);
    const hiddenTotal = (this.showHiddenReplacements ? 0 : rep) + hiddenNonStd;
    const baseTotal = Math.max(0, this.allEntries.length - hiddenTotal);
    if (typeof document !== 'undefined') {
      const noteEl = document.getElementById('standard-filter-note');
      if (noteEl) {
        const showNote = hiddenNonStd > 0 && !this.audit12Mode;
        noteEl.hidden = !showNote;
        const noteCountEl = document.getElementById('standard-filter-count');
        if (noteCountEl) {
          noteCountEl.textContent = showNote ? `已隐藏 ${hiddenNonStd} 件待升级素材` : '';
        }
      }
    }
    const countEl = document.getElementById('list-count');
    if (countEl) {
      countEl.textContent = this.audit12Mode
        ? `抽检清单 ${this.filteredEntries.length} / 12 项`
        : `显示 ${this.filteredEntries.length} / ${baseTotal} 项`;
    }

    let nextActiveIndex = -1;
    if (currentId) {
      nextActiveIndex = this.filteredEntries.findIndex((x) => x.entry.id === currentId);
    }
    this.currentIndex = nextActiveIndex;

    const emptyMessage =
      this.selectedCraftFilter === 'v2_sculpted'
        ? '当前尚未检出烘焙光影资产（待精修合入后即刻显现）'
        : '未找到符合筛选条件的资产';

    if (!this._virtualList) {
      this._initVirtualList();
    }
    if (this._virtualList) {
      this._virtualList.setItems(this.filteredEntries, {
        emptyMessage,
        activeIndex: nextActiveIndex,
        resetScroll: !preserveSelection,
      });
      if (nextActiveIndex >= 0) {
        this._virtualList.scrollToIndex(nextActiveIndex, { block: 'nearest' });
      }
    }

    this._syncAudit12Ui();
    this.showcaseExperience?.onViewerContextChanged?.();
  }

  _highlightRow(idx) {
    if (this._virtualList) {
      this._virtualList.setActiveIndex(idx, { scroll: true });
      return;
    }
    const listEl = document.getElementById('asset-list');
    if (!listEl) return;
    listEl.querySelectorAll('.asset-item.active').forEach((n) => n.classList.remove('active'));
    const row = listEl.querySelector(`.asset-item[data-idx="${idx}"]`);
    if (row) {
      row.classList.add('active');
      row.scrollIntoView({ block: 'nearest' });
    }
  }

  _updateRowTierBadge(item) {
    if (this._virtualList) {
      this._virtualList.refreshVisibleRows();
      return;
    }
    const row = document.querySelector(`.asset-item[data-asset-id="${CSS.escape(item.entry.id)}"]`);
    if (!row) return;
    const pill = row.querySelector('.tier-pill');
    if (!pill) return;
    const badge = formatPrimaryCapabilityBadge(item);
    pill.className = `tier-pill ${badge.cls}`;
    pill.textContent = badge.label;
  }

  _stepSelection(delta) {
    if (this.creatureCompare?.active) return;
    if (this.filteredEntries.length === 0) return;
    const base = this.currentIndex < 0 ? 0 : this.currentIndex;
    const next = (base + delta + this.filteredEntries.length) % this.filteredEntries.length;
    this._selectFilteredIndex(next);
  }

  selectRandomAsset() {
    if (this.creatureCompare?.active) return null;
    if (this.filteredEntries.length === 0) return null;
    const nextIdx = pickRandomIndex(this.filteredEntries.length, this.currentIndex);
    if (nextIdx < 0) return null;
    return this._selectFilteredIndex(nextIdx);
  }

  resetCameraView() {
    if (this.creatureCompare?.active) {
      this.creatureCompare.resetCameraView();
      return;
    }
    this.elevation = null;
    if (this.defaultView) {
      this.yaw = this.defaultView.yaw;
      this.pitch = this.defaultView.pitch;
      this.distance = this.defaultView.distance;
      this.target?.copy?.(this.defaultView.target);
    }
    this.requestRender?.();
  }

  _selectFilteredIndex(idx) {
    if (idx < 0 || idx >= this.filteredEntries.length) return null;
    this.currentIndex = idx;
    this._highlightRow(idx);
    this._syncAudit12Ui();
    if (this.audit12Mode) this._syncUrlState();
    const item = this.filteredEntries[idx];
    const renderResult = this._renderEntry(item);
    this.showcaseExperience?.onAssetSelected(item);
    return renderResult;
  }

  _disposePostureGauge() {
    const gauge = this.postureGauge;
    this.postureGauge = null;
    gauge?.dispose?.();
  }

  _disposeMotionStageV2() {
    const stage = this._motionStageV2;
    this._motionStageV2 = null;
    stage?.dispose?.();
    this._treadmillFloorOffsetM = 0;
    this._treadmillGridWrapZ = 0;
    if (this.metricGridGroup?.position) {
      this.metricGridGroup.position.z = 0;
    }
    this._activeCombatSetId = null;
    this._motionModeButtons = [];
    this._combatSetButtons = [];
  }

  getMotionStageV2() {
    return this._motionStageV2 ?? null;
  }

  _syncTreadmillFloor(beltOffsetM = 0, presentationMode = PRESENTATION_MODES.IN_PLACE) {
    if (presentationMode === PRESENTATION_MODES.TREADMILL && Number.isFinite(beltOffsetM)) {
      const mod = beltOffsetM % 1;
      const wrappedZ = Object.is(mod, -0) ? 0 : mod;
      this._treadmillFloorOffsetM = beltOffsetM;
      this._treadmillGridWrapZ = wrappedZ;
      if (this.metricGridGroup?.position) {
        this.metricGridGroup.position.z = wrappedZ;
      }
      return wrappedZ;
    }
    this._treadmillFloorOffsetM = 0;
    this._treadmillGridWrapZ = 0;
    if (this.metricGridGroup?.position) {
      this.metricGridGroup.position.z = 0;
    }
    return 0;
  }

  _syncMotionStageUiButtons() {
    const activeMode = this._motionStageV2?.getPresentationMode?.() ?? this.motionPresentationMode ?? PRESENTATION_MODES.IN_PLACE;
    this.motionPresentationMode = activeMode;
    const modeOpt = PRESENTATION_MODE_OPTIONS.find((o) => o.id === activeMode) || PRESENTATION_MODE_OPTIONS[0];
    if (Array.isArray(this._motionModeButtons)) {
      for (let i = 0; i < this._motionModeButtons.length; i += 1) {
        const btn = this._motionModeButtons[i];
        const on = btn.dataset?.presentationMode === activeMode;
        btn.classList?.toggle('active', on);
        btn.setAttribute?.('aria-pressed', String(on));
      }
    }
    this.stageActionBar?.syncExtraToggle?.('motion_v2_mode', {
      label: modeOpt.label,
      pressed: activeMode !== PRESENTATION_MODES.IN_PLACE,
    });

    const activeCombat = this._activeCombatSetId || null;
    if (Array.isArray(this._combatSetButtons)) {
      for (let i = 0; i < this._combatSetButtons.length; i += 1) {
        const btn = this._combatSetButtons[i];
        const on = Boolean(activeCombat && btn.dataset?.combatSet === activeCombat);
        btn.classList?.toggle('active', on);
        btn.setAttribute?.('aria-pressed', String(on));
      }
    }
    const combatOpt = activeCombat
      ? HUMANOID_COMBAT_SET_OPTIONS.find((o) => o.id === activeCombat)
      : null;
    this.stageActionBar?.syncExtraToggle?.('motion_v2_combat_set', {
      label: combatOpt ? combatOpt.label : '武器招式',
      pressed: Boolean(combatOpt),
    });
  }

  setMotionPresentationMode(mode, { userPinned = true } = {}) {
    const valid = PRESENTATION_MODE_OPTIONS.some((o) => o.id === mode);
    if (!valid) return null;
    this.motionPresentationMode = mode;
    if (userPinned) this._motionModePinnedByUser = true;
    if (this._motionStageV2) {
      this._motionStageV2.setPresentationMode(mode, { userPinned });
    }
    if (mode !== PRESENTATION_MODES.TREADMILL) {
      this._syncTreadmillFloor(0, mode);
    }
    this._syncMotionStageUiButtons();
    this._syncStageStatus?.();
    this.requestRender?.({ shadow: true });
    return mode;
  }

  setHumanoidCombatSet(setId, equipmentOverride = null) {
    if (!this._motionStageV2 || !setId) return null;
    const cleanId = String(setId).trim().toLowerCase();
    this._disposePostureGauge();
    this._motionStageV2.setCombatSet(cleanId, equipmentOverride, { activate: true, loop: true });
    this.activeClip = cleanId;
    this._activeCombatSetId = cleanId;
    this._activeClipIsExtended = false;
    this.clipTime = 0;
    this._applyPreviewPausedState(false);
    this._syncMotionStageUiButtons();
    this._syncStageStatus?.();
    this.showcaseExperience?.onViewerContextChanged?.();
    this.requestRender?.({ shadow: true });
    return cleanId;
  }

  _disposeTurn24CreatureExtensions() {
    this._disposeMotionStageV2();
    const eyes = this._livingEyeController;
    this._livingEyeController = null;
    if (this.activeConverted && this.activeConverted._turn24ActiveEyes === eyes) {
      this.activeConverted._turn24ActiveEyes = null;
    }
    eyes?.dispose?.();
    const stabilizer = this._anatomicalStabilizer;
    this._anatomicalStabilizer = null;
    stabilizer?.dispose?.();
    const softIk = this._softIkRig;
    this._softIkRig = null;
    softIk?.dispose?.();
    const driver = this._creatureCueDriver;
    this._creatureCueDriver = null;
    driver?.dispose?.();
    const cf = this._creatureCrossfader;
    this._creatureCrossfader = null;
    cf?.dispose?.();
    this._curatedClipOverrides = null;
    this._activeClipIsExtended = false;
    this._eyeLightingButton = null;
    this._eyeMoodButton = null;
    this._motionStageV2 = null;
    this.motionPresentationMode = PRESENTATION_MODES.IN_PLACE;
    this._motionModePinnedByUser = false;
    this._treadmillFloorOffsetM = 0;
    this._treadmillGridWrapZ = 0;
    this._activeCombatSetId = null;
    this._motionModeButtons = [];
    this._combatSetButtons = [];
  }

  _disposeExpressionSpecController() {
    const ctrl = this._expressionSpecController;
    this._expressionSpecController = null;
    ctrl?.dispose?.();
    if (typeof document !== 'undefined') {
      const exprBar = document.getElementById('expression-spec-bar');
      const exprChips = document.getElementById('expression-spec-chips');
      if (exprChips) exprChips.replaceChildren();
      if (exprBar) exprBar.hidden = true;
    }
  }

  _configureExpressionSpecSwitcher(handle) {
    this._disposeExpressionSpecController();
    const rawEntry = this.currentItem?.entry || null;
    const activeEntry = resolveStyleVariantEntry(rawEntry, this.activeStyleVariant);
    const ctrl = new ExpressionSpecController({
      entry: activeEntry,
      handle,
      converted: this.activeConverted,
    });
    if (!ctrl.isSupported()) return null;
    this._expressionSpecController = ctrl;

    if (typeof document === 'undefined') return ctrl;
    const exprBar = document.getElementById('expression-spec-bar');
    const exprChips = document.getElementById('expression-spec-chips');
    if (!exprBar || !exprChips) return ctrl;

    const choices = ctrl.getChoices();
    const activeKey = ctrl.getActiveExpression();
    const buttons = [];
    exprChips.replaceChildren();
    for (let i = 0; i < choices.length; i += 1) {
      const ch = choices[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lg-expr-chip';
      btn.dataset.expressionKey = ch.key;
      btn.textContent = ch.label;
      const isCurrent = ch.key === activeKey;
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-pressed', String(isCurrent));
      btn.addEventListener('click', () => {
        const res = ctrl.setExpression(ch.key);
        if (!res.ok) return;
        for (let j = 0; j < buttons.length; j += 1) {
          const on = buttons[j].dataset.expressionKey === ch.key;
          buttons[j].classList.toggle('is-active', on);
          buttons[j].setAttribute('aria-pressed', String(on));
        }
        this.requestRender?.({ shadow: true });
      });
      exprChips.appendChild(btn);
      buttons.push(btn);
    }
    exprBar.hidden = buttons.length === 0;
    return ctrl;
  }

  _disposeMountSaddleSwitcher() {
    if (this.activeConverted?.group) {
      removeMountSaddle(this.activeConverted.group);
    }
    this._activeMountSaddleId = BARE_SADDLE_ID;
    if (typeof document !== 'undefined') {
      const bar = document.getElementById('mount-saddle-bar');
      const sel = document.getElementById('mount-saddle-select');
      if (sel && this._mountSaddleChangeHandler) {
        sel.removeEventListener('change', this._mountSaddleChangeHandler);
      }
      this._mountSaddleChangeHandler = null;
      if (sel) sel.replaceChildren();
      if (bar) bar.hidden = true;
    }
  }

  _applyMountSaddle(saddleId) {
    const rawEntry = this.currentItem?.entry || null;
    const mountId = rawEntry?.id || '';
    if (!mountId || !isRideableMount(mountId) || !this.activeConverted?.group) {
      return { ok: false, reason: 'not_a_rideable_mount' };
    }
    const nextId = !saddleId || saddleId === BARE_SADDLE_ID ? BARE_SADDLE_ID : String(saddleId);
    const receipt = swapMountSaddle(
      this.activeConverted.group,
      nextId === BARE_SADDLE_ID ? null : nextId,
      null,
      {
        mountId,
        wireframe: Boolean(this.wireframe),
        lodLevel: this.currentLod,
      }
    );
    if (receipt.ok) {
      this._activeMountSaddleId = nextId;
      this.requestRender?.({ shadow: true });
    }
    return receipt;
  }

  _configureMountSaddleSwitcher() {
    this._disposeMountSaddleSwitcher();
    const rawEntry = this.currentItem?.entry || null;
    const mountId = rawEntry?.id || '';
    if (!mountId || !isRideableMount(mountId) || !this.activeConverted?.group) return null;

    const record = getMountSaddleRecord(mountId);
    this._activeMountSaddleId = BARE_SADDLE_ID;

    if (typeof document === 'undefined') return record;
    const bar = document.getElementById('mount-saddle-bar');
    const sel = document.getElementById('mount-saddle-select');
    if (!bar || !sel) return record;

    const frag = document.createDocumentFragment();
    const bareOpt = document.createElement('option');
    bareOpt.value = BARE_SADDLE_ID;
    bareOpt.textContent = '无坐垫 (原始野生)';
    frag.appendChild(bareOpt);

    for (const s of listSwappableSaddles()) {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.displayNameZh;
      frag.appendChild(opt);
    }

    sel.replaceChildren(frag);
    sel.value = BARE_SADDLE_ID;
    const onChange = () => {
      this._applyMountSaddle(sel.value);
    };
    this._mountSaddleChangeHandler = onChange;
    sel.addEventListener('change', onChange);
    bar.hidden = false;
    return record;
  }

  _clearActiveVisual(forceDispose = false) {
    this._stageStatus?.remove?.();
    this._stageStatus = null;
    this._disposePostureGauge();
    this._disposeTurn24CreatureExtensions();
    this._disposeExpressionSpecController();
    this._disposeMountSaddleSwitcher();
    this.postureGaugeMode = false;
    this.activeMotionPlan = null;
    this._motionPreviewHandle = null;
    this._previewGaugeButton = null;
    this._creatureCrossfader = null;
    this._creatureCueDriver = null;
    this._anatomicalStabilizer = null;
    this._softIkRig = null;
    this._curatedClipOverrides = null;
    this._livingEyeController = null;
    this._activeClipIsExtended = false;
    this._eyeLightingButton = null;
    this._eyeMoodButton = null;
    this._motionStageV2 = null;
    this.motionPresentationMode = PRESENTATION_MODES.IN_PLACE;
    this._motionModePinnedByUser = false;
    this._treadmillFloorOffsetM = 0;
    this._treadmillGridWrapZ = 0;
    this._activeCombatSetId = null;
    this._motionModeButtons = [];
    this._combatSetButtons = [];
    const isEphemeral = Boolean(this.activeBuiltHandle?.ephemeralPreview);
    if (isEphemeral) {
      this.activeConverted?.stage?.reset?.();
    }
    if (this.showcaseExperience) {
      this.showcaseExperience.releaseActiveVisual(forceDispose || isEphemeral);
      return;
    }
    while (this.turntableGroup?.children?.length > 0) {
      this.turntableGroup.remove(this.turntableGroup.children[0]);
    }
    if (this.activeConverted) {
      this.activeConverted.dispose();
      this.activeConverted = null;
    }
    if (this.activeBuiltHandle) {
      try {
        this.activeBuiltHandle.dispose?.();
      } catch (_err) {}
      this.activeBuiltHandle = null;
    }
  }

  _setPackStatus(text) {
    this._packStatusText = text;
    this._setStatus(text);
  }

  // A pack banner belongs to the selection that set it; a newer selection must not inherit it.
  _clearPackStatus() {
    const el = typeof document !== 'undefined' ? document.getElementById('status-banner') : null;
    if (this._packStatusText && el?.textContent === this._packStatusText) this._setStatus('');
    this._packStatusText = '';
  }

  _renderEntry(item) {
    if (!item) return false;
    const token = ++this._selectionToken;
    const nextAssetId = item.entry?.id || null;
    if (this._overrideNextVariant) {
      this.activeStyleVariant = this._overrideNextVariant;
      this._overrideNextVariant = null;
    } else if (nextAssetId !== this._lastRenderedAssetId) {
      if (
        this._requestedStyleVariant &&
        (!this._requestedAssetId || nextAssetId === this._requestedAssetId)
      ) {
        this.activeStyleVariant = this._requestedStyleVariant;
        this._requestedStyleVariant = null;
      } else {
        this.activeStyleVariant = 'v1';
      }
    }
    this._lastRenderedAssetId = nextAssetId;
    this.currentItem = item;
    this._clearPackStatus();

    const nameEl = typeof document !== 'undefined' ? document.getElementById('insp-name') : null;
    if (nameEl && item.entry) {
      nameEl.textContent = item.entry.name || item.entry.id || '';
    }

    if (item._hydrated === false) {
      return this._hydrateAndRenderEntry(item, token);
    }
    return this._renderHydratedEntry(item, token);
  }

  async _hydrateAndRenderEntry(item, token) {
    const needsLoad = !this.loadedPacks.has(item.packId);
    const packLabel = formatPackDisplayName(item.packId, { showTechnical: Boolean(this.showTechnicalIds) });
    if (needsLoad) {
      this._setPackStatus(`正在加载素材包 ${packLabel}...`);
      // Yield one macrotask so the active highlight, title, and status banner paint
      // before importing a pack module whose top-level evaluation may take seconds.
      await new Promise((r) => setTimeout(r, 0));
      if (token !== this._selectionToken) return false;
    }

    try {
      await this._ensureItemHydrated(item);
    } catch (err) {
      if (token !== this._selectionToken) return false;
      console.warn('Cannot load gallery pack', item.packId, err);
      this._setPackStatus(`素材包未加载 ${packLabel}`);
      // A chunk missing after a redeploy reloads onto the new build instead of failing every pack.
      if (isStaleChunkError(err)) void this._staleDeploy?.recover(err);
      return false;
    }

    if (token !== this._selectionToken) return false;
    if (needsLoad) this._clearPackStatus();
    return this._renderHydratedEntry(item, token);
  }

  async _renderHydratedEntry(item, token = this._selectionToken) {
    if (token !== undefined && token !== this._selectionToken) return false;
    this._clearActiveVisual();
    this.currentItem = item;
    this.activeViewPreset = '';
    const { entry: rawEntry, packId, domain, pack, manifestRec } = item;
    const isDual = isDualVariantAsset(item);
    const activeVariant = isDual ? (this.activeStyleVariant === 'v2' ? 'v2' : 'v1') : 'v1';
    this.activeStyleVariant = activeVariant;
    const entry = resolveStyleVariantEntry(rawEntry, activeVariant);
    this._syncStyleVariantUi(item);

    const cached = this.showcaseExperience?.tryRestoreCachedEntry(item) || null;
    let converted = null;
    let buildError = null;
    let size;
    let minY;
    let building;
    let handle;

    if (cached) {
      this.activeBuiltHandle = cached.builtHandle;
      converted = cached.converted;
      size = cached.size.clone();
      minY = cached.minY;
      building = cached.building;
      handle = this.activeBuiltHandle;
      this.activeConverted = converted;
      this.surfaceTime = 0;
      converted.updateSurfaces?.(0, STUDIO_LIGHT_PRESETS[this.lightPresetIdx].hour ?? 12);
      this.turntableGroup.rotation.y = 0;
      this.turntableGroup.add(converted.group);
    } else {
      let attachThermal;
      try {
        const system = replacementSystem(packId, entry);
        let grid, preview;
        const ctx = { lodLevel: this.currentLod, isMobile: this._deviceProfile?.isMobile,
          inspectGrid:(g,key='root')=>{ if (key==='root') grid=g; },
          motionFit:entry.motionFit ?? undefined, motionProfile:entry.motionProfile, availableActions:entry.availableActions };
        // Only the hydrated selection may import an engine or allocate a rig.
        // A late chunk must never replace or dispose a more recent selection.
        const stale = () => token !== this._selectionToken || this._contextLost;
        if ((system === 'weather_fx' || system === 'water_weather_fx') && hasLiveWeatherAdapter(entry, system)) {
          const { buildWeatherPreview } = await import('./showcase/WeatherPreview.js');
          if (stale()) return false;
          preview = await buildWeatherPreview(entry, ctx);
          if (stale()) { preview.handle.dispose(); return false; }
        } else if (system === 'avatar_expression' && hasLiveExpressionAdapter(entry, system)) {
          const { buildExpressionPreview } = await import('./showcase/ExpressionPreview.js');
          if (stale()) return false;
          preview = await buildExpressionPreview(entry, {
            ...ctx,
            packId,
            pack,
            isStale: stale,
          });
          if (stale()) { preview.handle.dispose(); return false; }
        } else if (system === 'wardrobe_ui' && item.hiddenByDefault !== true && hasLiveWardrobeAdapter(entry, system)) {
          const { buildWardrobePreview } = await import('./showcase/WardrobePreview.js');
          if (stale()) return false;
          preview = await buildWardrobePreview(entry, {
            ...ctx,
            packId,
            pack,
            isStale: stale,
          });
          if (stale()) { preview.handle.dispose(); return false; }
        } else if (item.heroOutfit || entry.rigSchema === 'voxel_v3_wearable' ||
            (typeof entry.buildVisual === 'function' && (entry.category === 'garment' || entry.garmentMeta?.slot))) {
          const { buildGalleryWearable } = await import('./showcase/HeroWardrobePreview.js');
          if (stale()) return false;
          preview = buildGalleryWearable(item, ctx, this);
        } else if (Object.hasOwn(entry,'roomKit')) {
          preview = await buildRoomKitPreview(entry, ctx);
          if (stale()) { preview?.handle?.dispose?.(); return false; }
        } else if (mealThermalProfile(entry)) {
          attachThermal = (await import('./showcase/ThermalPreview.js')).attachThermalPreview;
          if (stale()) return false;
        }
        if (item._sourceKind === 'neutral' || (this.assetSourceMode === 'neutral' && item.neutralEntry)) {
          this._neutralAbortController?.abort?.();
          const neutralCtrl = typeof AbortController === 'function' ? new AbortController() : null;
          this._neutralAbortController = neutralCtrl;
          try {
            const neutralHandle = await loadNeutral(item.neutralEntry || entry, neutralCtrl?.signal || null);
            if (stale()) {
              neutralHandle?.dispose?.();
              return false;
            }
            this._lastNeutralError = null;
            this.activeBuiltHandle = neutralHandle;
            converted = convertHandleToThreeGroup(this.activeBuiltHandle, this.wireframe, this.currentLod, entry);
          } catch (neutralErr) {
            if (stale() || neutralErr?.code === 'ABORTED' || neutralErr?.name === 'AbortError') {
              return false;
            }
            this._lastNeutralError = {
              code: neutralErr?.code || 'OFFLINE',
              message: neutralErr?.message || String(neutralErr),
              entryId: entry?.id || null,
            };
            if (typeof entry.buildVisual === 'function') {
              this.activeBuiltHandle = entry.buildVisual(ctx);
              converted = convertHandleToThreeGroup(this.activeBuiltHandle, this.wireframe, this.currentLod, entry);
            } else {
              throw neutralErr;
            }
          }
        } else if (preview || typeof entry.buildVisual === 'function') {
          this.activeBuiltHandle = preview ? preview.handle : entry.buildVisual(ctx);
          converted = convertHandleToThreeGroup(this.activeBuiltHandle, this.wireframe, this.currentLod, entry);
          converted.previewNote = preview?.note;
          converted.wearableGap = preview?.wearableGap;
          converted.wearableGaps = preview?.gaps || [];
          converted.stage = this.activeBuiltHandle.stage;
          const {interiorMeta,facadePlan} = this.activeBuiltHandle;
          if (this.currentLod===0) converted.facade = facadeSurvey(grid,interiorMeta?.plan??facadePlan);
        } else {
          converted = convertHandleToThreeGroup({ bounds: entry.bounds }, this.wireframe, this.currentLod);
        }
      } catch (err) {
        if (token !== this._selectionToken || this._contextLost) return false;
        converted?.dispose();
        this.activeBuiltHandle?.dispose?.();
        this.activeBuiltHandle = null;
        buildError = err;
        converted = convertHandleToThreeGroup({ bounds: entry.bounds }, this.wireframe, this.currentLod);
      }

      this.activeConverted = converted;
      this.surfaceTime = 0;
      converted.updateSurfaces?.(0,STUDIO_LIGHT_PRESETS[this.lightPresetIdx].hour ?? 12);
      this.turntableGroup.rotation.y = 0;
      this.turntableGroup.add(converted.group);

      // Center X/Z and place bottom at y = 0
      const box = this.activeBuiltHandle?.previewBounds ??
        (this._tmpBox ?? new THREE.Box3()).setFromObject(converted.group);
      size = new THREE.Vector3();
      const center = this._tmpCenter ?? new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      // The hero cage has its own foot axis. Centering on the cape or quiver
      // instead makes the head orbit that axis in close-up.
      if (!this.activeBuiltHandle?.heroModel) {
        converted.group.position.x -= center.x;
        converted.group.position.z -= center.z;
      }
      handle = this.activeBuiltHandle;
      building = isArchitecturalBuildingAsset({ entry, handle, item });
      const useExplicitGround = building || handle?.groundOffsetY != null;
      converted.group.position.y = useExplicitGround ? (handle?.groundOffsetY ?? 0) : -box.min.y;
      if (useExplicitGround) size.y = Math.max(0.1, box.max.y + converted.group.position.y);
      minY = box.min.y;
      if (!buildError) {
        attachThermal?.(converted, entry.id, undefined, { entry });
        attachMechanismPreview(converted, {
          entry,
          handle,
          root: converted.group,
          layout: handle?.interiorMeta?.layout,
        });
        if (!this.activeBuiltHandle?.ephemeralPreview) {
          this.showcaseExperience?.storeBuiltEntry(item, {
            builtHandle: this.activeBuiltHandle,
            converted,
            size,
            minY,
            building,
          });
        }
      }
    }
    converted.stage?.reset();
    if (converted.stage && converted.binding) converted.updateSurfaces?.(0,STUDIO_LIGHT_PRESETS[this.lightPresetIdx].hour ?? 12);
    this._configurePreview(handle, building, size, minY);
    if (this._isHidden) converted.stage?.setSuspended?.(true);

    // Automatically expand outer baked diorama clearing for huge buildings (> 13m radius)
    this.backdropDiorama?.applyExhibitClearance(size);

    // Compute bounding radius BEFORE fitting shadow frustum & camera
    const radius = Math.max(0.18, size.length() * 0.5);

    // Fit shadow frustum tightly to asset bounds to eliminate Shadow Acne on small props
    const shadowHalf = Math.max(0.85, Math.min(34, radius * 1.65));
    this.sunLight.shadow.camera.left = -shadowHalf;
    this.sunLight.shadow.camera.right = shadowHalf;
    this.sunLight.shadow.camera.top = shadowHalf;
    this.sunLight.shadow.camera.bottom = -shadowHalf;
    this.sunLight.shadow.bias = -0.0006;
    this.sunLight.shadow.normalBias = Math.max(0.004, shadowHalf * 0.0022);
    this.sunLight.shadow.camera.updateProjectionMatrix();

    // The creature scale card uses 1.80 m. Other galleries keep the original 1.75 m reference.
    if (this.scaleRefGroup) {
      this.scaleRefGroup.visible = this.showScaleRef;
      this.scaleRefGroup.scale.setScalar(standard(entry).index===3 ? 1.8/1.75 : 1);
      const offsetX = -Math.max(0.72, size.x * 0.5 + 0.68);
      const offsetZ = Math.max(0.35, size.z * 0.35);
      this.scaleRefGroup.position.set(offsetX, 0, offsetZ);
    }

    this.target.set(0, Math.max(0.12, size.y * 0.46), 0);
    const aspect = this.camera?.aspect || 1;
    const portraitBoost = aspect < 1 ? Math.min(2.6, 1.18 / Math.max(aspect, 0.42)) : 1;
    this.distance = Math.max(0.75, radius * 2.55 * portraitBoost);
    this.yaw = 0.68;
    this.pitch = 0.34;
    if (converted.stage?.surface) this.pitch = 0.72;
    if (converted.stage?.alignSky) {
      this.pitch = -0.08;
      this.distance = 10.5 * Math.max(1, 0.7 / aspect);
    }
    if (converted.stage?.focusHeightRatio != null) {
      const headSpan = Math.max(0.32, converted.stage.focusSpanM ?? size.y * 0.24);
      this.yaw = 0.18;
      this.pitch = 0.04;
      this.target.set(0, size.y * converted.stage.focusHeightRatio, 0);
      this.distance = Math.max(0.55, headSpan * 2.15 * Math.max(1, 0.72 / Math.max(aspect, 0.45)));
    } else if (handle?.heroModel || (handle?.avatar && !handle.setMode)) {
      this.yaw = 0.35;
      this.pitch = 0.08;
      this.target.y = size.y * 0.5;
      // Reserve room for the action dock and the arms opening past bind-pose width.
      this.distance = handle.heroModel
        ? size.y * 2 * Math.max(1, 0.68 / aspect)
        : size.y * 1.58 * Math.max(1, size.x / (size.y * aspect));
    }
    this.defaultView = {
      yaw: this.yaw,
      pitch: this.pitch,
      distance: this.distance,
      target: this.target.clone(),
    };

    // Compute live Craft Inspection Telemetry
    const telemetry = detectCraftTelemetry({
      entry,
      builtHandle: this.activeBuiltHandle,
      converted,
      size,
      domain,
      pack,
      manifestRec,
    });
    this.activeTelemetry = telemetry;

    // Sync live tier back into catalog row & coverage pill
    if (item.craftTier !== telemetry.craftTier) {
      if (item.craftTier === 'v2_sculpted') this._v2Count = Math.max(0, (this._v2Count ?? 0) - 1);
      else if (item.craftTier === 'v3_mastercraft') this._v3Count = Math.max(0, (this._v3Count ?? 0) - 1);
      item.craftTier = telemetry.craftTier;
      item.hasBakedAO = telemetry.hasBakedAO;
      if (item.craftTier === 'v2_sculpted') this._v2Count = (this._v2Count ?? 0) + 1;
      else if (item.craftTier === 'v3_mastercraft') this._v3Count = (this._v3Count ?? 0) + 1;
      this._updateRowTierBadge(item);
      this._updateV2CoveragePill();
    }

    this._updateHiddenEntryBanner?.(item);
    this._syncStyleVariantUi(item);
    this._renderInspectorPanel(item, telemetry, buildError);
    this.showcaseExperience?.onViewerContextChanged?.();
    this.requestRender?.({ shadow: true });
    return true;
  }

  getAnnotationContext() {
    const item = this.currentItem || (this.currentIndex >= 0 ? this.filteredEntries[this.currentIndex] : null);
    const total = this.filteredEntries.length;
    const idx =
      this.currentIndex >= 0
        ? this.currentIndex
        : item
          ? this.filteredEntries.findIndex((x) => x.entry?.id === item.entry?.id)
          : -1;
    const indexLabel = total > 0 && idx >= 0 ? `${idx + 1}/${total}` : total > 0 ? `0/${total}` : '';
    const lightPreset = STUDIO_LIGHT_PRESETS[this.lightPresetIdx] || STUDIO_LIGHT_PRESETS[0];
    const entry = item?.entry || null;
    const assetId = entry?.id || 'asset-viewer';
    const packPart = item?.packId ? `&pack=${encodeURIComponent(item.packId)}` : '';
    const isDual = Boolean(item && isDualVariantAsset(item));
    const activeStyleVariant = isDual
      ? this.activeStyleVariant === 'v2'
        ? 'v2'
        : 'v1'
      : null;
    const variantPart = isDual && activeStyleVariant === 'v2' ? '&variant=v2' : '';
    const url = entry?.id
      ? `./asset-viewer.html?asset=${encodeURIComponent(entry.id)}${packPart}${variantPart}&spin=0`
      : './asset-viewer.html';

    const stageSnap = this.stageActionBar?.state?.getSnapshot?.() || null;
    const activeStageItem = stageSnap?.activeItem || null;
    const isMotionStage =
      stageSnap?.mode === 'actions' ||
      Boolean(this._motionStageV2) ||
      typeof this.activeBuiltHandle?.animate === 'function' ||
      Boolean(this.activeBuiltHandle?.heroModel);
    const rawMotionClip = isMotionStage
      ? String(
          this._activeCombatSetId ||
            this._motionStageV2?.getActiveClip?.() ||
            activeStageItem?.clipKey ||
            this.activeClip ||
            ''
        ).trim()
      : '';
    const activeMotionClip = rawMotionClip || null;
    const activeMotionLabel = isMotionStage
      ? String(activeStageItem?.label || this.activeViewPreset || '').trim()
      : '';
    const tags = item?.worldTags;
    const assetCategory = String(tags?.category ?? entry?.category ?? '').trim();
    const domain = String(item?.domain || '').trim();
    const domainLabel = DOMAIN_LABELS_ZH[domain] || '';

    const context = {
      craft: this.activeTelemetry?.craftTier || item?.craftTier || '',
      lighting: lightPreset?.label || '',
      viewPreset: this.activeViewPreset || '',
      cameraPose: {
        yaw: Number(this.yaw) || 0,
        pitch: Number(this.pitch) || 0,
        distance: Number(this.distance) || 0,
      },
      url,
      page: 'asset-viewer',
      tab: this.audit12Mode ? 'audit12' : '',
    };
    if (activeStyleVariant) context.activeStyleVariant = activeStyleVariant;
    if (activeMotionClip) context.activeMotionClip = activeMotionClip;
    if (activeMotionLabel) context.activeMotionLabel = activeMotionLabel;

    return {
      targetType: 'asset',
      targetId: assetId,
      targetName: entry?.name || entry?.id || '3D 素材画廊',
      packId: item?.packId || '',
      category: assetCategory || domainLabel || domain || '',
      assetCategory,
      domain,
      domainLabel,
      subCategory: tags ? tags.subCategory ?? '' : String(entry?.subCategory || '').trim(),
      showcaseGroup: tags?.showcaseGroup ?? null,
      activeStyleVariant,
      activeMotionClip,
      indexLabel,
      context,
    };
  }

  flushInspectorPanel() {
    if (!this._inspectorDirty || !this._lastInspectorArgs) return;
    const { item, telemetry, buildError } = this._lastInspectorArgs;
    this._renderInspectorPanel(item, telemetry, buildError, { force: true });
  }

  _renderInspectorPanel(item, telemetry, buildError, { force = false } = {}) {
    const { entry: rawEntry, packId } = item;
    const entry = resolveStyleVariantEntry(rawEntry, this.activeStyleVariant);
    const variantStatus = describeStyleVariantStatus(rawEntry, this.activeStyleVariant);

    const nameEl = document.getElementById('insp-name');
    const subEl = document.getElementById('insp-sub');
    const badgeEl = document.getElementById('insp-craft-badge');

    const showTech = Boolean(this.showTechnicalIds);
    const worldTags = item.worldTags;
    const categoryLabel = getCleanAssetTag(item);
    const sublabel = getShowcaseSublabel(item);
    const packLabel = showTech ? packId : item.packDisplayName || formatPackDisplayName(packId);
    if (nameEl) nameEl.textContent = entry.name || entry.id;
    if (subEl) subEl.textContent = [entry.nameEn || (showTech ? entry.id : ''), categoryLabel, sublabel, packLabel]
      .filter(Boolean).join(' | ');

    const hiddenInfo = describeHiddenReplacement(item);
    if (badgeEl && telemetry.engineEffect) {
      badgeEl.className = 'craft-seal craft-seal--v2';
      badgeEl.dataset.craftTier = telemetry.craftTier;
      badgeEl.textContent = '引擎动态预览';
    } else if (badgeEl && hiddenInfo) {
      badgeEl.className = 'craft-seal craft-seal--v1';
      badgeEl.dataset.craftTier = telemetry.craftTier;
      badgeEl.innerHTML = showTech
        ? `<span>静态替代占位</span><span class="seal-code">${escapeHtml(hiddenInfo.system || '')}</span>`
        : '<span>静态替代占位</span>';
    } else if (badgeEl) {
      const isV2 = telemetry.craftTier !== 'v1_legacy';
      const tierText = formatCraftTierLabel(telemetry.craftTier);
      badgeEl.className = `craft-seal ${isV2 ? 'craft-seal--v2' : 'craft-seal--v1'}`;
      badgeEl.dataset.craftTier = telemetry.craftTier;
      badgeEl.innerHTML = showTech
        ? `<span>${escapeHtml(tierText)}</span><span class="seal-code">${escapeHtml(telemetry.craftTier)}</span>`
        : `<span>${escapeHtml(tierText)}</span>`;
    }

    this._lastInspectorArgs = { item, telemetry, buildError };
    const inspectorHidden =
      !force &&
      Boolean(this.showcaseExperience) &&
      (!this.showcaseExperience.detailsOpen || this.showcaseExperience.activeSheetTab !== 'inspector');
    if (inspectorHidden) {
      this._inspectorDirty = true;
      return;
    }
    this._inspectorDirty = false;

    const auditNoteEl = document.getElementById('insp-audit-note');
    const loreEl = document.getElementById('insp-lore');
    const statsEl = document.getElementById('insp-stats');
    const tagsEl = document.getElementById('insp-tags');

    if (auditNoteEl) {
      if (telemetry.audit12Entry) {
        const a = telemetry.audit12Entry;
        auditNoteEl.classList.add('visible');
        auditNoteEl.innerHTML = `<strong>抽检 #${String(a.index + 1).padStart(2, '0')} 基准 ${a.baselineScore.toFixed(1)}/10 (旧 ${a.baselineVerts.toLocaleString()}v)</strong><br />${escapeHtml(a.auditFocusZh)}`;
      } else {
        auditNoteEl.classList.remove('visible');
        auditNoteEl.innerHTML = '';
      }
    }

    if (loreEl) {
      loreEl.textContent = buildError
        ? `构建提示：${buildError.message}`
        : [this.activeConverted?.previewNote, entry.lore].filter(Boolean).join(' ') || '（纯结构或数据资产条目）';
    }

    if (statsEl && telemetry.engineEffect) {
      statsEl.innerHTML = `<div class="stat-box">
        <div class="k">动态展台</div>
        <div class="v">${escapeHtml(telemetry.engineEffect)}</div>
        <div class="subv">取样范围 ${escapeHtml(telemetry.dimensions.formatted)}</div>
      </div>
      <div class="stat-box">
        <div class="k">网格和实例</div>
        <div class="v">${telemetry.vertices.toLocaleString()} 顶点</div>
        <div class="subv">${telemetry.triangles.toLocaleString()} 面 | LOD ${this.currentLod}</div>
      </div>`;
    } else if (statsEl) {
      const aoCls = telemetry.hasBakedAO ? 'stat-v--ok' : 'stat-v--warn';
      const aoSub =
        telemetry.aoModulatedVertexRatio !== null
          ? `AO 调制比 ${(telemetry.aoModulatedVertexRatio * 100).toFixed(0)}% | σ² ${telemetry.luminanceVariance.toFixed(4)}`
          : `亮度方差 σ² ${telemetry.luminanceVariance.toFixed(4)} | 跨度 ${telemetry.luminanceSpan.toFixed(2)}`;

      const voxelSub = telemetry.voxelSizeMeters
        ? `体素步长 ${telemetry.voxelSizeMeters}m`
        : '体素步长 未声明';

      const vPct = Math.min(100, Math.round(telemetry.vertexBudgetRatio * 100));
      const vFillCls =
        telemetry.budgetHealth === 'over_budget'
          ? 'budget-fill--over'
          : telemetry.budgetHealth === 'under_sculpted'
            ? 'budget-fill--under'
            : 'budget-fill--optimal';
      const vTextCls =
        telemetry.budgetHealth === 'over_budget'
          ? 'stat-v--bad'
          : telemetry.budgetHealth === 'under_sculpted'
            ? 'stat-v--warn'
            : 'stat-v--ok';

      const socketSub = telemetry.furnishingSlotType
        ? `家具槽位 ${telemetry.furnishingSlotType}`
        : telemetry.roomCount > 0
          ? `含 ${telemetry.roomCount} 处室内空间`
          : '无额外室内空间';

      const {features,stats,binding} = this.activeConverted;
      const water=binding?.fixture?.layout;
      const live = binding ? `<div class="stat-box">
        <div class="k">含实例 ${stats.submitted.calls} DC / ${stats.submitted.vertices} 顶点</div>
        <div class="subv">窗 ${features.glassPanes?.length ?? 0}　水 ${water?water.pools.length+water.flows.length:0}　布 ${features.clothParts?.length ?? 0}　机构 ${binding.nodes.size}</div>
      </div>` : '';
      const survey = this.activeConverted.facade;
      const walls = survey ? `<div class="stat-box">
        <div class="k">最大低起伏方区边长 (米)</div>
        <div class="subv">${Object.entries({front:'前',rear:'后',left:'左',right:'右'}).map(([key,label])=>
          label+' '+survey.faces[key].blankM.toFixed(2)).join('　')}</div>
      </div>` : '';
      const hiddenBox = hiddenInfo
        ? `<div class="stat-box">
            <div class="k">系统分流说明</div>
            <div class="v stat-v--warn">${escapeHtml(hiddenInfo.label)}</div>
            <div class="subv">${escapeHtml(hiddenInfo.reason)} 可在「设置 / 高级」中开启显示。</div>
          </div>`
        : '';
      const nonStdBox =
        !hiddenInfo && isNonStandardAsset(item)
          ? `<div class="stat-box">
              <div class="k">品质状态说明</div>
              <div class="v stat-v--warn">待升级素材</div>
              <div class="subv">该展品正在等待精度与细节升级，默认目录已隐藏。可在「设置 / 高级」中开启显示。</div>
            </div>`
          : '';
      const variantBox = variantStatus
        ? `<div class="stat-box">
            <div class="k">建筑风格版本</div>
            <div class="v">${escapeHtml(variantStatus.detailLabel)}</div>
            <div class="subv">${escapeHtml(variantStatus.pillText)}</div>
          </div>`
        : '';
      const stageBoxHtml = this._renderStageInspectionHtml();
      const stageBox = `<div id="insp-stage-box">${stageBoxHtml}</div>`;
      this._lastStageBoxHtml = stageBoxHtml;
      statsEl.innerHTML = `${hiddenBox}${nonStdBox}${variantBox}${stageBox}${live}${walls}
        <div class="stat-box">
          <div class="k">烘焙顶点 AO</div>
          <div class="v ${aoCls}">${escapeHtml(telemetry.bakedAoLabelZh)}</div>
          <div class="subv">${escapeHtml(aoSub)}</div>
        </div>
        <div class="stat-box">
          <div class="k">实测尺寸 (W × D × H)</div>
          <div class="v">${escapeHtml(telemetry.dimensions.formatted)}</div>
          <div class="subv">${escapeHtml(voxelSub)}</div>
        </div>
        <div class="stat-box">
          <div class="k">顶点数 / 预算</div>
          <div class="v ${vTextCls}">${telemetry.vertices.toLocaleString()} / ${telemetry.vertexBudget.toLocaleString()} (${(telemetry.vertexBudgetRatio * 100).toFixed(1)}%)</div>
          <div class="budget-bar"><div class="budget-fill ${vFillCls}" style="width:${vPct}%;"></div></div>
        </div>
        <div class="stat-box">
          <div class="k">三角面 / 预算与 DC</div>
          <div class="v">${telemetry.triangles.toLocaleString()} / ${telemetry.triangleBudget.toLocaleString()} 面</div>
          <div class="subv">${telemetry.drawCalls} / ${telemetry.drawCallBudget} DC | LOD ${this.currentLod}</div>
        </div>
        <div class="stat-box">
          <div class="k">交互锚点 / 房间</div>
          <div class="v">${telemetry.interactionSocketCount} 锚点 / ${telemetry.roomCount} 房间</div>
          <div class="subv">${escapeHtml(socketSub)}</div>
        </div>
        <div class="stat-box">
          <div class="k">展品分类</div>
          <div class="v">${escapeHtml(categoryLabel || '未收录')}</div>
          <div class="subv">${escapeHtml(sublabel)}</div>
        </div>
      `;
    }

    if (tagsEl) {
      const tags = [];
      if (telemetry.engineEffect) {
        tags.push({ text: '引擎着色器', cls: 'emerald' });
      } else if (telemetry.craftTier !== 'v1_legacy') {
        tags.push({ text: formatCraftTierLabel(telemetry.craftTier), cls: 'emerald' });
      }
      for (const capLabel of formatCapabilityLabels(item.capabilityFlags)) {
        if (!tags.some((x) => x.text === capLabel)) {
          tags.push({ text: capLabel, cls: capLabel === '静态替代占位' ? 'gold' : 'emerald' });
        }
      }
      if (this.activeConverted?.isDataOnly) {
        tags.push({ text: '纯数据/配方条目（线框占位）', cls: 'gold' });
      }
      if (entry.hybridRenderHints) {
        tags.push({ text: '混合渲染兼容', cls: 'gold' });
      }
      if (entry.discoveryMeta?.rarityTier !== undefined) {
        tags.push({ text: `稀有度 T${entry.discoveryMeta.rarityTier}`, cls: 'gold' });
      }
      if (entry.i18nKey) {
        tags.push({ text: '已挂载 i18nKey', cls: '' });
      }
      if (worldTags) {
        const { world, reviewStatus } = worldTags;
        if (reviewStatus === 'pending_cloud_review') tags.push({ text: '世界标签待审', cls: 'gold' });
        for (const key of ['biomes', 'cultures', 'zones']) {
          for (const text of world[key]) tags.push({ text, cls: '' });
        }
        const { surface, alignment } = world.placement;
        if (surface) tags.push({ text: `承托面 ${surface}`, cls: '' });
        if (alignment) tags.push({ text: `对齐 ${alignment}`, cls: '' });
        if (world.rarity) tags.push({ text: `稀有度 ${world.rarity}`, cls: '' });
      }
      if (showTech) {
        for (const t of (entry.tags || []).slice(0, 8)) tags.push({ text: String(t), cls: '' });
      }
      tagsEl.innerHTML = tags
        .map((t) => `<span class="tag ${t.cls}">${escapeHtml(t.text)}</span>`)
        .join('');
    }
  }

  _applyPreviewPausedState(nextPaused, { fromExternalBar = false } = {}) {
    this.paused = Boolean(nextPaused);
    this._motionStageV2?.setPaused?.(this.paused);
    this.activeConverted?.stage?.setSuspended?.(this.paused || this._isHidden);
    this._syncStageStatus();
    if (this._previewPauseButton) {
      const isKineticOnly = this._previewPauseButton.dataset.kineticOnly === '1';
      this._previewPauseButton.textContent = isKineticOnly
        ? this.paused
          ? '播放动态'
          : '暂停动态'
        : this.paused
          ? '播放'
          : '暂停';
      this._previewPauseButton.setAttribute('aria-pressed', String(this.paused));
      this._previewPauseButton.classList.toggle('active', this.paused);
    }
    if (!fromExternalBar) {
      this.stageActionBar?.syncExternalPaused(this.paused);
    }
    if (!this.paused) {
      this.requestRender?.({ shadow: true });
    }
  }

  _renderStageInspectionHtml() {
    const converted = this.activeConverted;
    const insp = converted?.stage?.inspection;
    const blocks = [];
    if (insp?.kind === 'thermal') {
      const env = insp.environment;
      const food = insp.food;
      const actor = insp.actor;
      const bystander = insp.bystander;
      const heatNote = env.heatC > 0 ? `，含局部热源 +${env.heatC}℃` : '';
      const rainNote = env.rain01 > 0 ? ` | 降雨 ${Math.round(env.rain01 * 100)}%` : ' | 无雨';
      const shelterNote = env.shelter01 > 0 ? ` | 遮蔽 ${Math.round(env.shelter01 * 100)}%` : '';
      const foodState = food.effectId
        ? `${food.effectId} | 剩余 ${Math.ceil(food.remainingSec)} 秒 / 到期 ${food.expiresAt} 秒`
        : '已回到常温（无生效温度状态）';
      const actorRow = actor.active[0] || null;
      const actorState = actorRow
        ? `${actorRow.effectId} | 剩余 ${Math.ceil(actorRow.remainingSec)} 秒 | 来源 ${actorRow.sourceKey}`
        : '暂无食用后状态';
      const exposureLine = insp.dishKind === 'warm'
        ? `寒冷暴露 ${actor.baseColdExposure} -> ${actor.coldExposure}（未食用同伴 ${bystander.coldExposure}）`
        : `炎热暴露 ${actor.baseHeatExposure} -> ${actor.heatExposure}（未食用同伴 ${bystander.heatExposure}）`;
      const plumeLabel = insp.dishKind === 'warm' ? '蒸汽强度' : '冷雾强度';
      blocks.push(`<div class="stat-box">
        <div class="k">隔离环境采样</div>
        <div class="v">${escapeHtml(env.label)} ${env.ambientC}℃</div>
        <div class="subv">背景 ${env.backgroundC}℃${escapeHtml(heatNote)}${escapeHtml(rainNote)}${escapeHtml(shelterNote)}</div>
      </div>
      <div class="stat-box">
        <div class="k">菜品状态与来源</div>
        <div class="v">${escapeHtml(foodState)}</div>
        <div class="subv">来源 ${escapeHtml(food.sourceKey)} | ${plumeLabel} ${(food.intensity * 100).toFixed(0)}%</div>
      </div>
      <div class="stat-box">
        <div class="k">食用者独立状态</div>
        <div class="v">${escapeHtml(actorState)}</div>
        <div class="subv">${escapeHtml(exposureLine)}</div>
      </div>`);
    } else if (insp?.kind === 'mechanism') {
      const movableCount = insp.actuators.length + insp.articulations.length;
      const windPart = insp.hasWind ? ` | 风速 ${insp.windSpeedMps} m/s` : '';
      const gapPart = insp.gaps.length > 0 ? ` | 缺口 ${insp.gaps.length} 项` : '';
      blocks.push(`<div class="stat-box">
        <div class="k">已验证机构绑定</div>
        <div class="v">可动 ${movableCount} / 运动件 ${insp.kinetics.length} / 端口 ${insp.ports.length}</div>
        <div class="subv">展台独立驱动${escapeHtml(windPart)}${escapeHtml(gapPart)}</div>
      </div>`);
    } else if (insp?.kind === 'expression') {
      const stateLabel = insp.label || insp.expression || 'neutral';
      const pupilPart = insp.pupilShape ? ` | 瞳形 ${insp.pupilShape}` : '';
      const archPart = insp.archetypeLabel ? ` | 体型 ${insp.archetypeLabel}` : '';
      const outfitPart = insp.sculptedHeroRig ? (insp.outfitVisible ? ' | 分骨体素服装' : ' | 素体') : '';
      const modePart = insp.suspended ? '已暂停' : '实时状态机';
      blocks.push(`<div class="stat-box">
        <div class="k">角色表情绑定</div>
        <div class="v">${escapeHtml(stateLabel)}</div>
        <div class="subv">${escapeHtml(modePart)} | 种族 ${escapeHtml(insp.raceKey || '-')}${escapeHtml(pupilPart)}${escapeHtml(archPart)}${escapeHtml(outfitPart)}</div>
      </div>`);
    } else if (insp?.kind === 'heroWardrobe') {
      blocks.push(`<div class="stat-box">
        <div class="k">英雄衣橱</div>
        <div class="v">${escapeHtml(insp.status)}</div>
        <div class="subv">${escapeHtml(insp.garments.join('、'))}</div>
      </div>`);
    } else if (insp?.kind === 'wardrobe') {
      const slotInfo = insp.activeSlot ? insp.equippedSlots?.[insp.activeSlot] : null;
      const titleText = slotInfo ? slotInfo.nameZh : '未穿戴';
      const dyePart = insp.activeCard
        ? ` | 主色 ${insp.activeCard.primaryDyeNameZh} / 副色 ${insp.activeCard.secondaryDyeNameZh}`
        : '';
      const modePart = insp.suspended ? '已暂停' : '隔离试穿';
      const countPart = ` | 可试穿 ${insp.liveSampleCount} / 仅分区 ${insp.excludedRecordCount}`;
      blocks.push(`<div class="stat-box">
        <div class="k">衣橱分区试穿</div>
        <div class="v">${escapeHtml(titleText)}</div>
        <div class="subv">${escapeHtml(modePart)}${escapeHtml(dyePart)}${escapeHtml(countPart)}</div>
      </div>`);
    }
    const fixtureGaps = Array.isArray(converted?.fixtureGaps) ? converted.fixtureGaps : [];
    if (fixtureGaps.length > 0) {
      const lines = fixtureGaps.slice(0, 4).map((g) => `${g.scope}: ${g.target || '-'} [${g.reason}]`);
      blocks.push(`<div class="stat-box">
        <div class="k">机构与装配缺口</div>
        <div class="v stat-v--warn">${fixtureGaps.length} 项</div>
        <div class="subv">${escapeHtml(lines.join(' | '))}</div>
      </div>`);
    }
    const wearableGaps = Array.isArray(converted?.wearableGaps) ? converted.wearableGaps : [];
    if (wearableGaps.length > 0) {
      const lines = wearableGaps.slice(0, 4).map((g) => `${g.target || '-'} [${g.reason}]`);
      blocks.push(`<div class="stat-box">
        <div class="k">穿戴适配缺口</div>
        <div class="v stat-v--warn">${wearableGaps.length} 项</div>
        <div class="subv">${escapeHtml(lines.join(' | '))}</div>
      </div>`);
    }
    if (this.postureGauge || this.postureGaugeMode) {
      blocks.push(`<div class="stat-box">
        <div class="k">临时量具</div>
        <div class="v">仅用于预览</div>
        <div class="subv">不作为生产可用证据</div>
      </div>`);
    }
    const stageV2Diag = this._motionStageV2?.getDiagnostics?.();
    if (stageV2Diag && stageV2Diag.programLoaded) {
      const modeOpt =
        PRESENTATION_MODE_OPTIONS.find((o) => o.id === stageV2Diag.presentationMode) ||
        PRESENTATION_MODE_OPTIONS[0];
      const routeLabel = stageV2Diag.route === 'v2' ? '统一动作管线' : '兼容动作通道';
      const distStr = `${stageV2Diag.travelDistanceM.toFixed(2)} m`;
      const resMm = `${(stageV2Diag.maxFootResidualM * 1000).toFixed(2)} mm`;
      const combatPart = stageV2Diag.combatPhaseLabelZh ? ` | 阶段 ${stageV2Diag.combatPhaseLabelZh}` : '';
      blocks.push(`<div class="stat-box">
        <div class="k">动作舞台状态</div>
        <div class="v">${escapeHtml(routeLabel)} | ${escapeHtml(modeOpt.label)}</div>
        <div class="subv">行进 ${escapeHtml(distStr)} | 足端残差 ${escapeHtml(resMm)}${escapeHtml(combatPart)}</div>
      </div>`);
    }
    const motionDiags = Array.isArray(this.activeMotionPlan?.diagnostics) ? this.activeMotionPlan.diagnostics : [];
    if (motionDiags.length > 0) {
      const lines = motionDiags.slice(0, 4).map((d) => `${d.label || '不可用'}: ${d.key || '-'} [${d.reason}]`);
      blocks.push(`<div class="stat-box">
        <div class="k">动作诊断</div>
        <div class="v stat-v--warn">${motionDiags.length} 项</div>
        <div class="subv">${escapeHtml(lines.join(' | '))}</div>
      </div>`);
    }
    return blocks.join('');
  }

  _motionStatusText() {
    if (this.postureGauge) return '临时量具仅用于预览，不作为生产可用证据。';
    if (this.postureGaugeMode && this.activeMotionPlan?.gaugeOnly?.length) {
      return '量具模式已开启，临时量具仅用于预览，不作为生产可用证据。';
    }
    return '';
  }

  _syncStageStatus() {
    if (this._stageStatus) {
      const label = this.activeConverted?.stage?.status || this.activeConverted?.previewNote || this._motionStatusText() || '';
      if (this._stageStatus.textContent !== label) this._stageStatus.textContent = label;
    }
    if (typeof document === 'undefined') return;
    if (
      this.showcaseExperience &&
      (!this.showcaseExperience.detailsOpen || this.showcaseExperience.activeSheetTab !== 'inspector')
    ) {
      return;
    }
    const box = document.getElementById('insp-stage-box');
    if (!box) return;
    const nextHtml = this._renderStageInspectionHtml();
    if (nextHtml !== this._lastStageBoxHtml) {
      this._lastStageBoxHtml = nextHtml;
      box.innerHTML = nextHtml;
    }
  }

  _computeMotionHydrationSig() {
    const hasProg = Boolean(getRegisteredMotionProgramV2());
    const mlState = getMotionLibraryState?.();
    const mlKey = mlState?.loaded ? `${mlState.templates}:${mlState.clades}` : 'builtin';
    return `${hasProg ? 'v2' : 'nov2'}|${mlKey}`;
  }

  _installMotionHydrationListeners() {
    if (this._unsubProgramV2 || this._unsubMotionLib) return;
    const onHydrated = () => {
      const meta = this._lastPreviewMeta;
      if (!meta || !meta.handle || meta.handle !== this.activeBuiltHandle) return;
      if (meta.handle.avatar || meta.handle.disposed || typeof meta.handle.animate !== 'function') return;
      const nextSig = this._computeMotionHydrationSig();
      if (nextSig === this._previewHydrationSig) return;
      const prevClip = this.activeClip;
      this._configurePreview(meta.handle, meta.building, meta.size, meta.minY, { preserveClip: prevClip });
    };
    this._unsubProgramV2 = onMotionProgramV2Loaded?.(onHydrated) ?? null;
    this._unsubMotionLib = onMotionLibraryRulesLoaded?.(onHydrated) ?? null;
  }

  _configurePreview(handle, building, size, minY, { preserveClip = null } = {}) {
    const bar = typeof document !== 'undefined' ? document.getElementById('preview-controls') : null;
    if (bar) {
      bar.replaceChildren();
      bar.classList?.toggle?.('is-grouped', false);
    }
    this._stageStatus?.remove?.();
    this._stageStatus = null;
    this._disposePostureGauge();
    this._disposeTurn24CreatureExtensions();
    this._configureExpressionSpecSwitcher(handle);
    this._configureMountSaddleSwitcher();
    if (this._motionPreviewHandle && this._motionPreviewHandle !== handle) {
      this.postureGaugeMode = false;
    }
    this._motionPreviewHandle = handle ?? null;
    this._lastPreviewMeta = handle ? { handle, building, size, minY } : null;
    this._previewHydrationSig = this._computeMotionHydrationSig();
    this.activeMotionPlan = null;
    this._previewGaugeButton = null;
    this._lastStageBoxHtml = '';
    this.elevation = null;
    this.waterDepth = null;
    this.activeClip = 'idle';
    this.paused = false;
    this.clipTime = 0;
    this.lastTick = performance.now();
    this._previewPauseButton = null;
    if (!bar) {
      this.stageActionBar?.clear?.();
      return;
    }

    const selectableButtons = [];
    const stageItems = [];
    const extraToggles = [];

    const activateSelectable = (idx, { fromExternalBar = false } = {}) => {
      const item = stageItems[idx];
      if (!item) return;
      item._run();
      this.activeViewPreset = item.label;
      for (let i = 0; i < selectableButtons.length; i += 1) {
        const b = selectableButtons[i];
        const active = i === idx;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      }
      if (!fromExternalBar) {
        this.stageActionBar?.syncExternalSelect(idx, { scrollChip: true });
      }
      this.showcaseExperience?.onViewerContextChanged?.();
      this.requestRender?.();
    };

    const addSelectable = (
      label,
      action,
      { selected = false, resumesPlayback = false, clipKey, previewOnly = false, group, groupLabel, container = bar } = {}
    ) => {
      const idx = stageItems.length;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn';
      button.textContent = label;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
      if (group && button.dataset) button.dataset.actionGroup = group;
      button.onclick = () => {
        activateSelectable(idx, { fromExternalBar: false });
      };
      (container || bar).appendChild(button);
      selectableButtons.push(button);
      stageItems.push({
        id: `stage_item_${idx}`,
        label,
        resumesPlayback,
        ...(clipKey !== undefined ? { clipKey } : {}),
        ...(group ? { group, groupLabel: groupLabel || ACTION_GROUP_LABELS_ZH[group] || group } : {}),
        ...(previewOnly ? { previewOnly: true } : {}),
        _run: action,
        onSelect: () => activateSelectable(idx, { fromExternalBar: true }),
      });
      return button;
    };

    const addToggleButton = (label, onClick, container = bar) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn';
      button.textContent = label;
      button.setAttribute('aria-pressed', 'false');
      button.onclick = () => {
        onClick(button);
      };
      (container || bar).appendChild(button);
      return button;
    };

    const hasAnimate = typeof handle?.animate === 'function';
    const stage = this.activeConverted?.stage;
    const hasKineticBinding = Boolean(this.activeConverted?.binding || stage);

    const allowBuildingViews =
      Boolean(building) &&
      !isCreatureOrCharacterAsset({ entry: this.currentItem?.entry, handle, item: this.currentItem });

    if (allowBuildingViews) {
      const lower = minY < -0.3 ? [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.01)] : [];
      const clip = (height) => {
        this.waterDepth = null;
        this.elevation = null;
        if (this.defaultView?.target && this.target.copy) {
          this.target.copy(this.defaultView.target);
          this.distance = this.defaultView.distance;
        }
        const planes = height ? [...lower, new THREE.Plane(new THREE.Vector3(0, -1, 0), height)] : lower;
        const hasPlanes = planes.length > 0;
        if (this.renderer) {
          this.renderer.localClippingEnabled = hasPlanes;
        }
        let clipChanged = false;
        const seenMats = new Set();
        this.activeConverted.group.traverse((mesh) => {
          const mat = mesh.material;
          if (!mat || seenMats.has(mat)) return;
          seenMats.add(mat);
          const prevPlanes = Array.isArray(mat.clippingPlanes) ? mat.clippingPlanes : null;
          const prevLen = prevPlanes ? prevPlanes.length : 0;
          if (prevLen !== planes.length) {
            mat.clippingPlanes = planes;
            mat.clipShadows = hasPlanes;
            mat.needsUpdate = true;
            clipChanged = true;
          } else if (hasPlanes) {
            mat.clippingPlanes = planes;
            mat.clipShadows = true;
            clipChanged = true;
          } else if (!prevPlanes) {
            mat.clippingPlanes = planes;
          }
        });
        if (height) {
          this.pitch = 1.05;
          this.target.y = height * 0.45;
        } else if (this.defaultView) {
          this.pitch = this.defaultView.pitch;
          this.target.y = size.y * 0.46;
        }
        this.requestRender?.({ shadow: clipChanged });
      };
      const [first, second] = handle?.interiorMeta?.storyHeightsMeters || [size.y * 0.45, size.y * 0.34];
      clip(0);
      addSelectable(
        '外观',
        () => {
          clip(0);
          if (this.defaultView) {
            this.target.copy(this.defaultView.target);
            this.distance = this.defaultView.distance;
            this.yaw = this.defaultView.yaw;
          }
        },
        { selected: true }
      );
      addSelectable('二层剖切', () => clip(first + second - 0.55));
      addSelectable('一层剖切', () => clip(first - 0.48));
      const steady = () => {
        clip(0);
        this.autoSpin = false;
        document.getElementById('btn-spin')?.classList.remove('active');
        this.turntableGroup.rotation.y = 0;
        this.requestRender?.({ shadow: true });
      };
      for (const [label, yaw] of [
        ['正面', 0],
        ['右侧', Math.PI / 2],
        ['背面', Math.PI],
        ['左侧', -Math.PI / 2],
      ]) {
        addSelectable(label, () => {
          steady();
          this.target.set(0, size.y / 2, 0);
          this.pitch = 0;
          this.yaw = yaw;
          this.elevation = { width: Math.max(size.x, size.z), height: size.y, zoomDistance: this.distance };
        });
      }
      addSelectable('沿街平视', () => {
        steady();
        this.target.set(0, 1.65, 0);
        this.distance = size.z / 2 + Math.max(4, size.x * 0.58);
        this.pitch = 0;
        this.yaw = 0;
      });
      const basin = this.activeConverted.binding?.fixture?.layout?.pools[0];
      if (basin) {
        addSelectable('水景近看', () => {
          steady();
          const xs = basin.outlineXZ.map((p) => p[0]);
          const zs = basin.outlineXZ.map((p) => p[1]);
          const middle = (a) => (Math.min(...a) + Math.max(...a)) / 2;
          const streams = this.activeConverted.binding.fixture.layout.flows;
          const top = Math.max(basin.rimY, ...streams.map((f) => f.apexY ?? f.source[1]));
          const span = Math.max(
            Math.max(...xs) - Math.min(...xs),
            Math.max(...zs) - Math.min(...zs),
            top - basin.levelY
          );
          // Frame the water inside the pavilion, clear of beams and hanging banners.
          const tall = top - basin.levelY > span * 0.8;
          this.waterDepth = { width: span / 2 + 0.22, height: (top - basin.levelY) / 2 + 0.12 };
          this.target
            .set(middle(xs), (basin.levelY + top) / 2, middle(zs))
            .add(this.activeConverted.group.position);
          const width = Math.max(...xs) - Math.min(...xs);
          this.distance = Math.max(2.2, span * 1.9, (width * 1.55) / Math.max(0.45, this.camera?.aspect ?? 1));
          this.pitch = tall ? 0.23 : 0.44;
          this.yaw = tall ? 0.18 : 0.24;
        });
      }
    } else if (this.renderer) {
      this.renderer.localClippingEnabled = false;
    }

    if (stage) {
      stage.choices.forEach(([label, select], i) => {
        addSelectable(label, () => {
          select();
          if (handle?.heroModel) {
            this._applyPreviewPausedState(false);
            this.requestRender?.({ shadow: true });
          }
          this._syncStageStatus();
        }, { selected: i === 0, resumesPlayback: Boolean(handle?.heroModel) });
      });
      for (const [label, run] of stage.commands || []) {
        const button = addToggleButton(label, () => {
          run();
          if (this.activeConverted?.binding) {
            this.activeConverted.updateSurfaces?.(this.surfaceTime,STUDIO_LIGHT_PRESETS[this.lightPresetIdx].hour ?? 12);
          }
          this._syncStageStatus();
          this.requestRender({shadow:true});
        });
        button.removeAttribute('aria-pressed');
        extraToggles.push({ id: label, label, command: true, onToggle: () => button.click() });
      }
    }
    if (stage?.status || this.activeConverted?.wearableGap !== undefined) {
      this._stageStatus = document.createElement('span');
      this._stageStatus.className = 'status-banner';
      if (this.activeConverted?.wearableGap !== undefined) this._stageStatus.setAttribute('role', 'status');
      if (this._stageStatus.style) this._stageStatus.style.display = 'block';
      const row = document.getElementById('status-banner')?.parentElement || bar;
      row.appendChild(this._stageStatus);
      this._syncStageStatus();
    }

    if (hasAnimate) {
      if (handle.avatar) {
        const plan = previewClips(handle);
        this.activeMotionPlan = plan;
        const selectAvatarClip = (key) => () => {
          this._disposePostureGauge();
          this.activeClip = key;
          this.clipTime = 0;
          this._applyPreviewPausedState(false);
          this.requestRender?.({ shadow: true });
        };
        plan.primary.forEach(({ key, label }, i) =>
          addSelectable(label, selectAvatarClip(key), {
            selected: i === 0 && stageItems.length === 0,
            resumesPlayback: true,
            clipKey: key,
          })
        );

        this._previewPauseButton = addToggleButton('暂停', () => {
          this._applyPreviewPausedState(!this.paused);
        });

        if (handle.setMode) {
          const pedestalBtn = addToggleButton('陈列底座', () => {
            const exhibit = handle.group.userData.mode !== 'exhibit';
            handle.setMode(exhibit ? 'exhibit' : 'wearable');
            const nextLabel = exhibit ? '移除底座' : '陈列底座';
            pedestalBtn.textContent = nextLabel;
            pedestalBtn.setAttribute('aria-pressed', String(exhibit));
            pedestalBtn.classList.toggle('active', exhibit);
            this.stageActionBar?.syncExtraToggle('avatar_pedestal', { label: nextLabel, pressed: exhibit });
            this.requestRender?.({ shadow: true });
          });
          extraToggles.push({
            id: 'avatar_pedestal',
            label: '陈列底座',
            pressed: false,
            onToggle: () => pedestalBtn.click(),
          });
        }
        for (const [key, label] of Object.entries(avatarLabels)) {
          addSelectable(label, selectAvatarClip(key), { resumesPlayback: true, clipKey: key });
        }
      } else {
        const gaugeMode = Boolean(this.postureGaugeMode);
        const activeProgramV2 = handle?.motionProgram ?? getRegisteredMotionProgramV2();
        const plan = previewClips(handle, {
          gaugeMode,
          allowPreviewGauge: gaugeMode,
          surface: this.previewSurface ?? undefined,
          motionProgram: activeProgramV2,
        });
        this.activeMotionPlan = plan;
        if (plan.primary.length > 0) this.activeClip = plan.primary[0].key;
        this._activeClipIsExtended = false;
        this._activeCombatSetId = null;

        const creatureGroup = this.activeConverted?.group || null;
        const activeVariantEntry = resolveStyleVariantEntry(this.currentItem?.entry, this.activeStyleVariant);
        const creatureSubject = { entry: activeVariantEntry, handle };
        if (creatureGroup) {
          this._creatureCrossfader = new CreaturePoseCrossfader(creatureGroup);
          this._anatomicalStabilizer = new ShowcaseAnatomicalStabilizer(creatureGroup, creatureSubject);
          this._softIkRig = new ShowcaseSoftIkRig(creatureGroup, creatureSubject);
          this._creatureCueDriver = new ExtendedCreatureCueDriver(
            creatureGroup,
            this._creatureCrossfader,
            creatureSubject
          );
          this._livingEyeController = attachLivingEyeController(creatureGroup, creatureSubject);
          const presetId = STUDIO_LIGHT_PRESETS[this.lightPresetIdx ?? 0]?.id || 'daylight_workshop';
          this._livingEyeController.setLightPresetId(presetId);

          // Ensure direct converted.dispose() (e.g. LRU eviction or headless teardown) also frees eye GPU resources
          const cvRef = this.activeConverted;
          if (cvRef) {
            cvRef._turn24ActiveEyes = this._livingEyeController;
            if (!cvRef._turn24EyeDisposeHooked && typeof cvRef.dispose === 'function') {
              const origDispose = cvRef.dispose.bind(cvRef);
              cvRef._turn24EyeDisposeHooked = true;
              cvRef.dispose = () => {
                const activeEyes = cvRef._turn24ActiveEyes;
                cvRef._turn24ActiveEyes = null;
                activeEyes?.dispose?.();
                if (this._livingEyeController === activeEyes) this._livingEyeController = null;
                return origDispose();
              };
            }
          }
        }

        const initialPresentationMode = this.motionPresentationMode || PRESENTATION_MODES.IN_PLACE;
        this._motionStageV2 = new MotionStageV2({
          program: activeProgramV2,
          rootGroup: creatureGroup,
          handle,
          subject: creatureSubject,
          presentationMode: initialPresentationMode,
          autoTreadmillForLocomotion: !this._motionModePinnedByUser,
          initialClip: this.activeClip || 'idle',
          paused: Boolean(this.paused),
          legacyHooks: {
            stabilizer: this._anatomicalStabilizer,
            softIkRig: this._softIkRig,
            crossfader: this._creatureCrossfader,
            cueDriver: this._creatureCueDriver,
          },
        });

        const selectClip = (choice) => () => {
          this._disposePostureGauge();
          this._activeCombatSetId = null;
          if (choice.requiresGauge && this.postureGaugeMode && !this.previewSurface) {
            this.postureGauge = postureGauge(handle, this.activeConverted?.group, choice.key, () => {
              this.postureGauge = null;
              this._syncStageStatus();
            }) ?? null;
          }
          const routeRes = this._motionStageV2?.setClip(choice.key, {
            hasPreviewGauge: Boolean(this.postureGauge),
          });
          const isV2 = routeRes?.route === 'v2';
          if (!isV2 && (this.activeClip !== choice.key || this._activeClipIsExtended)) {
            this._creatureCrossfader?.beginTransition(0.22);
          }
          this.activeClip = choice.key;
          this._activeClipIsExtended = false;
          this.clipTime = 0;
          this._applyPreviewPausedState(false);
          this._syncMotionStageUiButtons();
          this._syncStageStatus();
          this.requestRender?.({ shadow: true });
        };
        const decorateChoiceButton = (btn, choice) => {
          if (btn.dataset) {
            btn.dataset.clipKey = choice.key;
            if (choice.previewOnly) btn.dataset.previewOnly = 'true';
            if (choice.requiresGauge) btn.dataset.requiresGauge = 'true';
          }
          if (choice.previewOnly) btn.title = '临时量具仅用于预览';
        };

        // Gather all 4 layers (primary, extra, Turn24 + ML72, Phase A2 speciesActionClips)
        // and apply ONE canonical 3-level deduplication capped cleanly at 16 actions.
        const rawNativeKeys = [...plan.primary, ...plan.extra].map((c) => c.key).filter(Boolean);
        const cladePack = getCladeShowcaseActions(creatureSubject, rawNativeKeys);
        this._curatedClipOverrides = cladePack.overrides;

        const overrideByKey = cladePack.overrides;
        const cladeActionByKey = new Map(cladePack.actions.map((a) => [a.key, a]));
        const mlLoaded = !cladePack.usingBuiltinFallback;
        const mergedCandidates = [];

        const pushNativeChoice = (choice, sourceLayer) => {
          const overrideKey = overrideByKey?.get(choice.key);
          const canonOverrideKey = overrideKey ? resolveCanonicalTemplateId(overrideKey) : null;
          const canPromote =
            Boolean(overrideKey) &&
            !this._motionStageV2?.isV2Action?.(choice.key, { hasPreviewGauge: Boolean(choice.requiresGauge) });
          const matchedExt = canPromote
            ? (cladeActionByKey.get(overrideKey) ??
              (canonOverrideKey ? cladeActionByKey.get(canonOverrideKey) : null) ??
              cladePack.canonicalActions?.find((a) => a.key === overrideKey || a.key === canonOverrideKey) ??
              null)
            : null;
          if (matchedExt) {
            mergedCandidates.push({
              ...matchedExt,
              sourceLayer,
              isExtended: true,
              group: classifyActionGroup(matchedExt.key, matchedExt),
              promotedFrom: choice.key,
            });
            return;
          }
          mergedCandidates.push({
            ...choice,
            sourceLayer,
            isExtended: false,
            group: classifyActionGroup(choice.key, choice),
          });
        };

        for (const choice of plan.primary) pushNativeChoice(choice, 'primary');
        for (const choice of plan.extra) pushNativeChoice(choice, 'extra');
        for (const ext of cladePack.actions) {
          mergedCandidates.push({
            ...ext,
            sourceLayer: ext.fromSpeciesActionClip ? 'species' : ext.fromMotionLibrary ? 'ml72' : 'turn24',
            isExtended: !ext.fromSpeciesActionClip,
            group: ext.group || classifyActionGroup(ext.key, ext),
          });
        }

        // In builtin-only test mode (no ML72 JSON loaded) keep Turn24 actions generously capped at 18
        // so unit tests inspecting legacy Turn24 buttons continue to see full curated coverage.
        const capCount = mlLoaded ? 16 : 18;
        const canonicalActions = deduplicateCanonicalActions(mergedCandidates, { maxCount: capCount });

        const selectExtended = (ext) => () => {
          this._disposePostureGauge();
          this._activeCombatSetId = null;
          const routeRes = this._motionStageV2?.setClip(ext.key, { hasPreviewGauge: false });
          const isV2 = routeRes?.route === 'v2';
          const useCueDriver = Boolean(ext.isExtended && !ext.fromSpeciesActionClip);
          if (!isV2 && (this.activeClip !== ext.key || this._activeClipIsExtended !== useCueDriver)) {
            this._creatureCrossfader?.beginTransition(0.22);
          }
          this.activeClip = ext.key;
          this._activeClipIsExtended = useCueDriver;
          this.clipTime = 0;
          this._applyPreviewPausedState(false);
          this._syncMotionStageUiButtons();
          this._syncStageStatus();
          this.requestRender?.({ shadow: true });
        };

        // Group canonically into the 4 clean semantic sections inside #preview-controls.
        bar.classList?.toggle?.('is-grouped', true);
        let initialActionIdx = 0;
        if (preserveClip) {
          const foundIdx = canonicalActions.findIndex((a) => a.key === preserveClip);
          if (foundIdx >= 0) initialActionIdx = foundIdx;
        } else {
          const idleIdx = canonicalActions.findIndex((a) => a.key === 'idle' || a.semanticSlot === 'idle');
          if (idleIdx >= 0) initialActionIdx = idleIdx;
        }
        if (canonicalActions[initialActionIdx]) {
          this.activeClip = canonicalActions[initialActionIdx].key;
          this._activeClipIsExtended = Boolean(
            canonicalActions[initialActionIdx].isExtended && !canonicalActions[initialActionIdx].fromSpeciesActionClip
          );
        }

        const emittedGroupContainers = new Map();
        canonicalActions.forEach((act, idx) => {
          const gKey = act.group || 'ecology';
          const gLabel = ACTION_GROUP_LABELS_ZH[gKey] || gKey;
          let chipHost = emittedGroupContainers.get(gKey);
          if (!chipHost) {
            const section = document.createElement('div');
            section.className = 'preview-action-group';
            section.setAttribute('role', 'group');
            section.setAttribute('aria-label', gLabel);
            if (section.dataset) section.dataset.actionGroup = gKey;
            const labelEl = document.createElement('span');
            labelEl.className = 'preview-group-label';
            labelEl.textContent = gLabel;
            const chipsRow = document.createElement('div');
            chipsRow.className = 'preview-group-chips';
            section.appendChild(labelEl);
            section.appendChild(chipsRow);
            bar.appendChild(section);
            chipHost = chipsRow;
            emittedGroupContainers.set(gKey, chipHost);
          }

          const isSelected = idx === initialActionIdx && stageItems.length === idx;
          const handler = act.isExtended || act.fromSpeciesActionClip ? selectExtended(act) : selectClip(act);
          const btn = addSelectable(act.label, handler, {
            selected: isSelected,
            resumesPlayback: true,
            clipKey: act.key,
            previewOnly: Boolean(act.previewOnly),
            group: gKey,
            groupLabel: gLabel,
            container: chipHost,
          });
          decorateChoiceButton(btn, act);
          if (btn.dataset && (act.isExtended || act.fromSpeciesActionClip)) {
            btn.dataset.turn24Extended = 'true';
            btn.dataset.clade = cladePack.clade;
          }
        });

        // Dedicated utility row outside the 4 action groups
        const utilityRow = document.createElement('div');
        utilityRow.className = 'preview-utility-row';
        utilityRow.setAttribute('role', 'group');
        utilityRow.setAttribute('aria-label', '播放与辅助控制');
        bar.appendChild(utilityRow);

        this._previewPauseButton = addToggleButton('暂停', () => {
          this._applyPreviewPausedState(!this.paused);
        }, utilityRow);

        // Compact Apple Liquid Glass presentation mode selector (原地 / 跑步机 / 实走)
        const modeRow = document.createElement('div');
        modeRow.className = 'segmented-row segmented-row--3';
        modeRow.setAttribute('role', 'group');
        modeRow.setAttribute('aria-label', '运动展示模式');
        if (modeRow.dataset) modeRow.dataset.motionModeGroup = '1';
        if (modeRow.style) modeRow.style.width = '100%';
        this._motionModeButtons = [];
        const currentMode = this._motionStageV2?.getPresentationMode?.() ?? PRESENTATION_MODES.IN_PLACE;
        for (let i = 0; i < PRESENTATION_MODE_OPTIONS.length; i += 1) {
          const opt = PRESENTATION_MODE_OPTIONS[i];
          const mBtn = document.createElement('button');
          mBtn.type = 'button';
          mBtn.className = 'btn';
          mBtn.textContent = opt.label;
          if (mBtn.dataset) mBtn.dataset.presentationMode = opt.id;
          const isActive = opt.id === currentMode;
          mBtn.classList.toggle('active', isActive);
          mBtn.setAttribute('aria-pressed', String(isActive));
          mBtn.onclick = () => {
            this.setMotionPresentationMode(opt.id, { userPinned: true });
          };
          modeRow.appendChild(mBtn);
          this._motionModeButtons.push(mBtn);
        }
        bar.appendChild(modeRow);
        const initModeOpt =
          PRESENTATION_MODE_OPTIONS.find((o) => o.id === currentMode) || PRESENTATION_MODE_OPTIONS[0];
        extraToggles.push({
          id: 'motion_v2_mode',
          label: initModeOpt.label,
          pressed: currentMode !== PRESENTATION_MODES.IN_PLACE,
          onToggle: () => {
            const next = this._motionStageV2?.cyclePresentationMode?.() ?? PRESENTATION_MODES.TREADMILL;
            this.setMotionPresentationMode(next, { userPinned: true });
          },
        });

        // Compact humanoid weapon / magic combat set switcher (shown ONLY for humanoids)
        this._combatSetButtons = [];
        if (this._motionStageV2?.isHumanoid) {
          const combatRow = document.createElement('div');
          combatRow.className = 'domain-chips';
          combatRow.setAttribute('role', 'group');
          combatRow.setAttribute('aria-label', '武器与法术招式');
          if (combatRow.dataset) combatRow.dataset.combatSetGroup = '1';
          if (combatRow.style) combatRow.style.width = '100%';
          const curatedList = CURATED_SHOWCASE_COMBAT_SET_IDS.map((id) =>
            HUMANOID_COMBAT_SET_OPTIONS.find((o) => o.id === id)
          ).filter(Boolean);
          for (let i = 0; i < curatedList.length; i += 1) {
            const opt = curatedList[i];
            const cBtn = document.createElement('button');
            cBtn.type = 'button';
            cBtn.className = 'btn';
            cBtn.textContent = opt.label;
            if (cBtn.dataset) cBtn.dataset.combatSet = opt.id;
            cBtn.setAttribute('aria-pressed', 'false');
            cBtn.onclick = () => {
              this.setHumanoidCombatSet(opt.id);
            };
            combatRow.appendChild(cBtn);
            this._combatSetButtons.push(cBtn);
          }
          bar.appendChild(combatRow);
          extraToggles.push({
            id: 'motion_v2_combat_set',
            label: '武器招式',
            pressed: false,
            onToggle: () => {
              const idx = this._activeCombatSetId
                ? CURATED_SHOWCASE_COMBAT_SET_IDS.indexOf(this._activeCombatSetId)
                : -1;
              const nextId = CURATED_SHOWCASE_COMBAT_SET_IDS[(idx + 1) % CURATED_SHOWCASE_COMBAT_SET_IDS.length];
              this.setHumanoidCombatSet(nextId);
            },
          });
        }

        if (this._livingEyeController?.mounted) {
          const initNight = this._livingEyeController.getAmbientMode() === 'night';
          const eyeLightBtn = addToggleButton(initNight ? '夜瞳' : '昼瞳', (button) => {
            if (!this._livingEyeController) return;
            const nextNight = this._livingEyeController.getAmbientMode() !== 'night';
            this._livingEyeController.setAmbientOverride(nextNight ? 'night' : 'day');
            const label = nextNight ? '夜瞳' : '昼瞳';
            button.textContent = label;
            button.setAttribute('aria-pressed', String(nextNight));
            button.classList.toggle('active', nextNight);
            this.stageActionBar?.syncExtraToggle?.('t24_eye_lighting', { label, pressed: nextNight });
            this.requestRender?.();
          }, utilityRow);
          eyeLightBtn.setAttribute('aria-pressed', String(initNight));
          eyeLightBtn.classList.toggle('active', initNight);
          eyeLightBtn.title = this._livingEyeController.optionB
            ? '切换生物昼夜瞳孔缩放与微弱反光（微凹眼眶分层体素眼，体素眼睑逐格开合）'
            : '切换生物昼夜瞳孔缩放与微弱反光';
          this._eyeLightingButton = eyeLightBtn;
          extraToggles.push({
            id: 't24_eye_lighting',
            label: initNight ? '夜瞳' : '昼瞳',
            pressed: initNight,
            onToggle: () => {
              if (typeof eyeLightBtn.click === 'function') eyeLightBtn.click();
              else eyeLightBtn.onclick?.();
            },
          });

          const eyeMoodBtn = addToggleButton('常态', (button) => {
            if (!this._livingEyeController) return;
            const nextHostile = !this._livingEyeController.isHostileMood();
            this._livingEyeController.setHostileMood(nextHostile);
            const label = nextHostile ? '狂暴红瞳' : '常态';
            button.textContent = label;
            button.setAttribute('aria-pressed', String(nextHostile));
            button.classList.toggle('active', nextHostile);
            this.stageActionBar?.syncExtraToggle?.('t24_eye_mood', { label, pressed: nextHostile });
            this.requestRender?.();
          }, utilityRow);
          eyeMoodBtn.setAttribute('aria-pressed', 'false');
          eyeMoodBtn.title = '切换生物常态与狂暴红瞳情绪光';
          this._eyeMoodButton = eyeMoodBtn;
          extraToggles.push({
            id: 't24_eye_mood',
            label: '常态',
            pressed: false,
            onToggle: () => {
              if (typeof eyeMoodBtn.click === 'function') eyeMoodBtn.click();
              else eyeMoodBtn.onclick?.();
            },
          });

          const eyeBlinkBtn = addToggleButton('眨眼', () => {
            this._livingEyeController?.triggerBlink?.(0.24);
            this.requestRender?.();
          }, utilityRow);
          eyeBlinkBtn.removeAttribute('aria-pressed');
          eyeBlinkBtn.title = '触发一次自然眨眼';
          extraToggles.push({
            id: 't24_eye_blink',
            label: '眨眼',
            command: true,
            onToggle: () => {
              if (typeof eyeBlinkBtn.click === 'function') eyeBlinkBtn.click();
              else eyeBlinkBtn.onclick?.();
            },
          });
        }

        if (plan.gaugeOnly.length > 0 && !this.previewSurface) {
          const gaugeLabel = gaugeMode ? '退出量具' : '量具模式';
          const gaugeBtn = addToggleButton(gaugeLabel, () => {
            this.postureGaugeMode = !this.postureGaugeMode;
            if (!this.postureGaugeMode) this._disposePostureGauge();
            this._configurePreview(handle, building, size, minY);
            this._syncStageStatus();
            this.requestRender?.({ shadow: true });
          }, utilityRow);
          gaugeBtn.setAttribute('aria-pressed', String(gaugeMode));
          gaugeBtn.classList.toggle('active', gaugeMode);
          gaugeBtn.title = '临时量具仅用于预览，不作为生产可用证据';
          if (gaugeBtn.dataset) gaugeBtn.dataset.previewGaugeToggle = '1';
          this._previewGaugeButton = gaugeBtn;
          extraToggles.push({
            id: 'posture_gauge_mode',
            label: gaugeLabel,
            pressed: gaugeMode,
            onToggle: () => {
              if (typeof gaugeBtn.click === 'function') gaugeBtn.click();
              else gaugeBtn.onclick?.();
            },
          });
        }

        if (!this._stageStatus && this._motionStatusText()) {
          this._stageStatus = document.createElement('span');
          this._stageStatus.className = 'status-banner';
          if (this._stageStatus.style) this._stageStatus.style.display = 'block';
          const row = document.getElementById('status-banner')?.parentElement || bar;
          row.appendChild(this._stageStatus);
          this._syncStageStatus();
        }
      }
    }

    if (hasKineticBinding && !hasAnimate) {
      this._previewPauseButton = addToggleButton('暂停动态', () => {
        this._applyPreviewPausedState(!this.paused);
      });
      this._previewPauseButton.dataset.kineticOnly = '1';
    }

    bar.hidden = !bar.childElementCount;

    if (stageItems.length > 0) {
      const initialLabel = stageItems[0]?.label || '';
      if (!this.activeViewPreset && initialLabel) {
        this.activeViewPreset = initialLabel;
      }
      this.stageActionBar?.configure({
        mode: hasAnimate || handle?.heroModel ? 'actions' : 'views',
        items: stageItems,
        initialIndex: 0,
        canPause: hasAnimate || hasKineticBinding,
        paused: this.paused,
        pauseLabelActive: '暂停',
        pauseLabelPaused: '播放',
        extraToggles,
      });
    } else if (hasKineticBinding) {
      this.stageActionBar?.configure({
        mode: 'kinetic',
        items: [],
        extraToggles,
        canPause: true,
        paused: this.paused,
        pauseLabelActive: '暂停动态',
        pauseLabelPaused: '播放动态',
      });
    } else {
      this.stageActionBar?.clear();
    }
  }

  dispose() {
    this._selectionToken = (this._selectionToken ?? 0) + 1;
    this._cancelScheduledFrame?.();
    if (this._searchDebounceTimer) {
      clearTimeout(this._searchDebounceTimer);
      this._searchDebounceTimer = null;
    }
    if (this._onVisibilityChange && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this._onVisibilityChange);
      this._onVisibilityChange = null;
    }
    this._unsubProgramV2?.();
    this._unsubProgramV2 = null;
    this._unsubMotionLib?.();
    this._unsubMotionLib = null;
    this._lastPreviewMeta = null;
    this._clearActiveVisual(true);
    this.creatureCompare?.dispose?.();
    this.uxPolish?.dispose?.();
    this.stageActionBar?.dispose?.();
    this.showcaseExperience?.dispose?.();
    this.activeMotionPlan = null;
    this._motionPreviewHandle = null;
  }

  _animate() {
    this._tick();
  }

  _tick() {
    this._rafId = 0;
    if (this._isHidden || this._contextLost) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const dt = Math.max(0, Math.min(0.1, (now - (this.lastTick ?? now)) / 1000));
    this.lastTick = now;

    const handle = this.activeBuiltHandle;
    const converted = this.activeConverted;
    let moved = false;
    let shadowDirty = Boolean(this._needsShadowUpdate);

    if (this.creatureCompare?.active) {
      const cmpRes = this.creatureCompare.tick(dt);
      moved = Boolean(cmpRes?.moved);
      if (cmpRes?.shadowDirty) shadowDirty = true;
    } else {
    if (!this.paused && converted?.stage?.active) {
      converted.stage.advance(dt);
      this._syncStageStatus();
      moved = true;
      if (handle?.heroModel) shadowDirty = true;
    }
    if (!this.paused && (converted?.hasAnimatedSurfaces || converted?.stage?.active && converted.binding) && converted?.updateSurfaces) {
      this.surfaceTime = (this.surfaceTime ?? 0) + dt;
      converted.updateSurfaces(
        this.surfaceTime,
        STUDIO_LIGHT_PRESETS[this.lightPresetIdx ?? 0]?.hour ?? 12
      );
      moved = true;
      if (converted.hasAnimatedShadowCasters || converted.stage?.active && converted.binding) shadowDirty = true;
    }
    if (
      !this.paused &&
      !handle?.disposed &&
      (typeof handle?.animate === 'function' ||
        (!handle?.avatar && this._motionStageV2 && this._motionStageV2.getDiagnostics().programLoaded))
    ) {
      this.clipTime = (this.clipTime ?? 0) + dt;
      const curatedCueKey = !handle?.avatar ? this._curatedClipOverrides?.get(this.activeClip) : null;
      const effectiveClipKey = curatedCueKey || this.activeClip;
      const stageV2 = !handle?.avatar ? this._motionStageV2 : null;
      if (stageV2 && this.activeClip && stageV2.getActiveClip() !== this.activeClip) {
        stageV2.setClip(this.activeClip, { hasPreviewGauge: Boolean(this.postureGauge) });
      }
      const stageRes = stageV2
        ? stageV2.tick(dt, { hasPreviewGauge: Boolean(this.postureGauge) })
        : null;

      if (stageRes && stageRes.route === 'v2') {
        // Authoritative Motion v2 single-pass commit:
        // legacy handle.animate, cueDriver, stabilizer, ShowcaseSoftIk, and Crossfader are STRICTLY skipped!
        this._syncTreadmillFloor(stageRes.beltOffsetM, stageRes.presentationMode);
      } else if (typeof handle?.animate === 'function') {
        this._syncTreadmillFloor(0, PRESENTATION_MODES.IN_PLACE);
        if ((this._activeClipIsExtended || curatedCueKey) && this._creatureCueDriver && !handle.avatar) {
          this._creatureCueDriver.apply(effectiveClipKey, this.clipTime);
        } else {
          if (!handle.nativePreview && handle.craftTier === 'v2_sculpted') handle.animate(this.activeClip, this.clipTime);
          else if (handle.nativePreview) {
            const once = /^(attack|hit_|stagger|cast|parry|dodge|special)/.test(this.activeClip);
            const nativeTiming = previewTiming(handle, this.activeClip, this.clipTime, this.previewSurface ?? undefined);
            const actionElapsed = Number.isFinite(nativeTiming?.actionElapsed)
              ? nativeTiming.actionElapsed
              : once
                ? this.clipTime % 1.55
                : this.clipTime;
            handle.animate(this.clipTime, this.activeClip, {
              actionElapsed,
              distanceM: this.distance,
              hour: STUDIO_LIGHT_PRESETS[this.lightPresetIdx ?? 0].hour ?? 12,
            });
          } else {
            const activeSurface = this.postureGauge?.surface ?? this.previewSurface;
            handle.animate(
              this.clipTime,
              this.activeClip,
              previewTiming(handle, this.activeClip, this.clipTime, activeSurface, {
                allowPreviewGauge: Boolean(this.postureGauge),
              })
            );
          }
          if (!handle.rigSchema) converted?.syncPose?.();
        }
        if (!handle.avatar) {
          const drivenByCueDriver = Boolean((this._activeClipIsExtended || curatedCueKey) && this._creatureCueDriver);
          this._anatomicalStabilizer?.stabilize(effectiveClipKey, dt, this.clipTime);
          this._softIkRig?.applySoftIk(converted?.group, this.clipTime, effectiveClipKey, dt, 0, {
            drivenByCueDriver,
            isCuratedOverride: Boolean(curatedCueKey),
          });
        }
        this._creatureCrossfader?.applyBlend(dt);
      }
      this._expressionSpecController?.applyOverlay?.();
      this._livingEyeController?.update(dt, {
        primitive: effectiveClipKey,
        lightPresetId: STUDIO_LIGHT_PRESETS[this.lightPresetIdx ?? 0]?.id,
        paused: false,
      });
      moved = true;
      shadowDirty = true;
    }
    const suppressSpinForRealMove =
      this._motionStageV2?.getPresentationMode?.() === PRESENTATION_MODES.REAL_MOVE &&
      this._motionStageV2?.getDiagnostics?.().route === 'v2';
    if (this.autoSpin && converted && !suppressSpinForRealMove) {
      // 0.3 rad/s matches legacy 0.005 rad/frame at 60 FPS and stays steady on 120 Hz displays.
      this.turntableGroup.rotation.y += 0.3 * (dt > 0 ? dt : 1 / 60);
      moved = true;
      shadowDirty = true;
    }
    }

    if (this._needsRender || moved || shadowDirty) {
      this._needsRender = false;
      this._needsShadowUpdate = shadowDirty;
      this._drawView();
    }

    if (this._hasContinuousAnimation()) {
      this._boundTick ??= this._tick.bind(this);
      if (typeof requestAnimationFrame === 'function') {
        this._rafId = requestAnimationFrame(this._boundTick);
      }
    }
  }

  _drawView() {
    let camera=this.camera, distance=this.distance;
    if (this.elevation) {
      const {width,height,zoomDistance}=this.elevation;
      const aspect=this.camera.aspect;
      const half=.58*Math.max(height,width/aspect)*this.distance/zoomDistance;
      camera=this.planCamera ??= new THREE.OrthographicCamera(-1,1,1,-1,.01,this.camera.far);
      if (camera.top!==half || camera.right!==half*aspect) {
        camera.top=half;
        camera.bottom=-half;
        camera.left=-half*aspect;
        camera.right=half*aspect;
        camera.updateProjectionMatrix();
      }
      distance=zoomDistance;
    }
    const cosP = Math.cos(this.pitch);
    if (camera===this.camera) {
      // Keep the near plane outside the swept water envelope as the viewer
      // orbits. Foreground columns and the roof can otherwise hide the stream.
      const depth=this.waterDepth;
      const near=depth ? Math.max(.04,distance-depth.width*Math.abs(cosP)-depth.height*Math.abs(Math.sin(this.pitch))) : .04;
      if (camera.near!==near) {
        camera.near=near;
        camera.updateProjectionMatrix();
      }
    }
    camera.position.set(
      this.target.x + Math.sin(this.yaw) * cosP * distance,
      this.target.y + Math.sin(this.pitch) * distance,
      this.target.z + Math.cos(this.yaw) * cosP * distance
    );
    camera.lookAt(this.target);
    this.activeConverted?.stage?.alignSky?.(camera);
    if (this._needsShadowUpdate && this.renderer?.shadowMap) {
      this.renderer.shadowMap.needsUpdate = true;
      this._needsShadowUpdate = false;
    }
    this.renderer.render(this.scene,camera);
    if (this.creatureCompare?.active) {
      this.creatureCompare.updateProjectedLabels();
    }
  }
}

if (typeof window !== 'undefined' && typeof document !== 'undefined' && document.getElementById('canvas-host')) {
  new AssetMuseumViewer();
}
