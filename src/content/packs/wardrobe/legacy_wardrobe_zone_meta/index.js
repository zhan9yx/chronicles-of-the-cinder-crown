/**
 * @file src/content/packs/wardrobe/legacy_wardrobe_zone_meta/index.js
 * Wave 7 Round C7 — Agent 3 Lazy-Loadable Asset Pack:
 * `pack_c7_legacy_wardrobe_zone_meta` (domain: 'wardrobe').
 *
 * Deliverables:
 * A. Complete rigid micro-voxel vs Route C soft-cloth partition index (`LEGACY_WARDROBE_ZONE_INDEX`
 *    & `resolveGarmentRigidSoftZones`) covering all 119 historical C1-C6 garments across the 50
 *    manifest packs, all 140 core 7-slot x 20-set wardrobe garments, and 20 new C7 garments,
 *    packaged into 4 slot-group `category: 'narrative'` atlas entries + direct module/pack exports.
 * B. 20 multi-cultural daily casual & occupational workwear 3D micro-voxel garments
 *    (`category: 'garment'`) across farming, culinary/brewing, forging/mining, alchemy/herbalism,
 *    commerce/wayfaring, and fishery/boatwork with dual-channel dyeing and `hybridRenderHints`.
 */

import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  LEGACY_WARDROBE_SLOT_DEFAULTS,
  LEGACY_WARDROBE_ZONE_INDEX,
  LEGACY_WARDROBE_ZONE_LIST,
  buildSlotGroupAtlasRecords,
  resolveGarmentRigidSoftZones,
} from './legacyWardrobeZoneIndex.js';
import {
  WORKWEAR_SHARED_MATERIAL_KEYS,
  buildWorkwearVisualHandle,
  buildZoneAtlasDataHandle,
  parseDyeHex,
} from './workwearVoxelMesher.js';
import { C7_DAILY_WORKWEAR_SPECS } from './dailyWorkwearSculptors.js';

export {
  LEGACY_WARDROBE_ZONE_INDEX,
  LEGACY_WARDROBE_ZONE_LIST,
  LEGACY_WARDROBE_SLOT_DEFAULTS,
  resolveGarmentRigidSoftZones,
  WORKWEAR_SHARED_MATERIAL_KEYS,
  parseDyeHex,
};

export const NINE_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

const ZERO_BOUNDS = Object.freeze({
  min: Object.freeze({ x: 0, y: 0, z: 0 }),
  max: Object.freeze({ x: 0, y: 0, z: 0 }),
});

const NARRATIVE_BUDGET = Object.freeze({
  category: 'narrative',
  geometryMode: 'procedural_data_only',
  maxPrimitives: 0,
  declaredPrimitives: 0,
  maxVertices: 0,
  declaredVertices: 0,
  maxDrawCalls: 0,
  declaredDrawCalls: 0,
  sharedMaterialKeys: Object.freeze([]),
  instanced: false,
  voxelSizeMeters: 0,
  usesSmoothPrimitives: false,
});

const GROUND_TRUTH_BUDGETS = Object.freeze({
  c7_wzone_farm_hemp_shirt: { prims: 18, verts: 1484, maxY: 0.45 },
  c7_wzone_farm_straw_sunhat: { prims: 15, verts: 1836, maxY: 0.264 },
  c7_wzone_farm_felt_shepherd_vest: { prims: 15, verts: 1200, maxY: 0.425 },
  c7_wzone_farm_mudguard_puttees: { prims: 21, verts: 1692, maxY: 0.575 },
  c7_wzone_cook_white_chef_coat: { prims: 18, verts: 1464, maxY: 0.45 },
  c7_wzone_cook_double_button_apron: { prims: 14, verts: 1064, maxY: 0.432 },
  c7_wzone_cook_cellar_dampcoat: { prims: 14, verts: 1384, maxY: 0.546 },
  c7_wzone_forge_oxhide_apron: { prims: 14, verts: 824, maxY: 0.45 },
  c7_wzone_forge_heatguard_shirt: { prims: 19, verts: 1548, maxY: 0.45 },
  c7_wzone_forge_miner_canvas_suit: { prims: 16, verts: 1192, maxY: 0.575 },
  c7_wzone_alch_multipocket_robe: { prims: 14, verts: 1256, maxY: 0.5 },
  c7_wzone_alch_splashguard_bib: { prims: 15, verts: 924, maxY: 0.475 },
  c7_wzone_alch_forager_light_tunic: { prims: 26, verts: 1636, maxY: 0.45 },
  c7_wzone_trade_silk_collar_coat: { prims: 18, verts: 1496, maxY: 0.475 },
  c7_wzone_trade_multibutton_clerk_vest: { prims: 18, verts: 1476, maxY: 0.432 },
  c7_wzone_trade_caravan_windrobe: { prims: 13, verts: 1172, maxY: 0.546 },
  c7_wzone_trade_courier_short_jacket: { prims: 19, verts: 1472, maxY: 0.408 },
  c7_wzone_fish_tungoil_slicker: { prims: 16, verts: 1488, maxY: 0.546 },
  c7_wzone_fish_highwaist_waders: { prims: 15, verts: 1360, maxY: 0.6 },
  c7_wzone_fish_boatman_coarse_smock: { prims: 23, verts: 1840, maxY: 0.45 },
});

const ZONE_ATLAS_NARRATIVE_SPECS = Object.freeze([
  {
    id: 'c7_wzone_atlas_head_face',
    name: '冠帽面饰分区',
    nameEn: 'Headwear and Face Accessory Rigid-Soft Partition Codex',
    lore: '收录全境冠帽兜帽与镜框面具的刚体帽檐同飘带面纱边界，确保硬质金银箍件稳固不变形，丝绸羽饰随风轻摆。',
    slotGroup: ['headwear_hat', 'face_accessory'],
    tags: ['wardrobe', 'zone_atlas', 'headwear_hat', 'face_accessory', 'route_c_meta'],
  },
  {
    id: 'c7_wzone_atlas_upper_torso',
    name: '上装胸甲分区',
    nameEn: 'Upper Garment and Cuirass Rigid-Soft Partition Codex',
    lore: '梳理各族胸甲肩板与常服短袄的软硬裁片分界，铆铜护胸与前臂护箍保持微体素刚性，袍摆围巾可切换柔体摆动。',
    slotGroup: ['upper_outfit'],
    tags: ['wardrobe', 'zone_atlas', 'upper_outfit', 'cuirass_meta', 'route_c_meta'],
  },
  {
    id: 'c7_wzone_atlas_lower_foot',
    name: '下装鞋靴分区',
    nameEn: 'Lower Trousers Skirt and Footwear Partition Codex',
    lore: '标定长裤褶裙与工匠铁靴的骨骼锚点分区，护膝绑腿与防滑厚靴底严守硬质轮廓，百褶裙裾在迈步时自然舒展。',
    slotGroup: ['lower_outfit', 'footwear_shoes'],
    tags: ['wardrobe', 'zone_atlas', 'lower_outfit', 'footwear_shoes', 'route_c_meta'],
  },
  {
    id: 'c7_wzone_atlas_cloak_waist',
    name: '披风腰饰分区',
    nameEn: 'Cloak Backpiece and Waist Ornament Partition Codex',
    lore: '划清远行大氅背篓与束腰围裙的物理摆幅权重，领口胸针背架同腰带铜扣稳锁躯干，披风垂尾与腰绶顺风飘拂。',
    slotGroup: ['cloak_backpiece', 'waist_ornament'],
    tags: ['wardrobe', 'zone_atlas', 'cloak_backpiece', 'waist_ornament', 'route_c_meta'],
  },
]);

function createZoneAtlasNarrativeEntry(spec) {
  const records = buildSlotGroupAtlasRecords(spec.slotGroup);
  const softToggleCount = records.filter((r) => r.canToggleRouteC).length;

  const zoneAtlasMeta = Object.freeze({
    atlasId: spec.id,
    coveredSlots: Object.freeze([...spec.slotGroup]),
    totalRecords: records.length,
    routeCToggleableCount: softToggleCount,
    pureRigidCount: records.length - softToggleCount,
    records,
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 35,
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const i18nKey = `pack.c7.wardrobe.${spec.id}.name`;
  const i18nLoreKey = `pack.c7.wardrobe.${spec.id}.lore`;

  const entry = Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    i18nKey,
    i18nLoreKey,
    category: 'narrative',
    domain: 'wardrobe',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: ZERO_BOUNDS,
    colliders: Object.freeze([]),
    budget: NARRATIVE_BUDGET,
    iconRecipe,
    zoneAtlasMeta,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        artifactCategory: 'ancient_guild_codex',
        requiredGuildPlateRank: 'F',
        appraisalDifficultyDc: 10,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: spec.name,
          maskedLoreZh: spec.lore,
          apparentRarity: 'uncommon',
          disguisedStats: { coveredSlots: spec.slotGroup.length, totalRecords: records.length },
          suspiciousAuraHintZh: '纸页绘满精确裁片边界与针脚铜扣标尺',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'neutral_balance',
          trueRarity: 'rare',
          trueStats: {
            coveredSlots: spec.slotGroup.length,
            totalRecords: records.length,
            routeCToggleableCount: softToggleCount,
          },
          passivePowers: ['tailor_zone_partition_reference'],
        },
      });
      inst.zoneAtlasMeta = zoneAtlasMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildZoneAtlasDataHandle(entry, ctx);
    },
  });

  return entry;
}

function createWorkwearGarmentEntry(spec) {
  const zoneRecord = resolveGarmentRigidSoftZones(spec.id);
  if (!zoneRecord) {
    throw new Error(`[pack_c7_legacy_wardrobe_zone_meta] Missing zone index entry for "${spec.id}"`);
  }

  const metrics = GROUND_TRUTH_BUDGETS[spec.id];
  const clearanceByRegion = {};
  for (const region of spec.bodyMask) {
    clearanceByRegion[region] = spec.shellOffsetMeters;
  }

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: spec.slot === 'cloak_backpiece' ? 145 : 34,
    elevationDeg: 24,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([WORKWEAR_SHARED_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([WORKWEAR_SHARED_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([WORKWEAR_SHARED_MATERIAL_KEYS[1]]),
    canonicalBodyProfile: 'human_balanced_v1',
  });

  const hybridRenderHints = Object.freeze({
    routeVersion: 'route_c_v1',
    canToggleRouteC: zoneRecord.canToggleRouteC,
    rigidMicroVoxelZones: zoneRecord.rigidMicroVoxelZones,
    softClothZones: zoneRecord.routeCSoftClothZones,
    anchorSockets: Object.freeze([...spec.requiredBones]),
    materialFinish: spec.materialFinish,
    dualDyeMaskReady: true,
  });

  const dyeMaskChannels = Object.freeze({
    primaryChannel: spec.defaultPrimaryDyeId,
    secondaryChannel: spec.defaultSecondaryDyeId,
    fixedTrimChannel: WORKWEAR_SHARED_MATERIAL_KEYS[1],
  });

  const garmentMeta = Object.freeze({
    slot: spec.slot,
    shellLayer: spec.shellLayer,
    shellOffsetMeters: spec.shellOffsetMeters,
    bodyMask: Object.freeze([...spec.bodyMask]),
    preserveMask: Object.freeze([...spec.preserveMask]),
    requiredBones: Object.freeze([...spec.requiredBones]),
    clearanceByRegion: Object.freeze(clearanceByRegion),
    incompatibleTags: Object.freeze([...spec.incompatibleTags]),
    dyeChannels: Object.freeze({
      primary: true,
      secondary: true,
      hardwareFixed: true,
    }),
    dyeMaskChannels,
    defaultPrimaryDyeId: spec.defaultPrimaryDyeId,
    defaultSecondaryDyeId: spec.defaultSecondaryDyeId,
    collectionId: spec.collectionId,
    acquisitionChannels: Object.freeze([...spec.acquisitionChannels]),
    hybridRenderHints,
    iconRecipe,
  });

  const bounds = Object.freeze({
    min: Object.freeze({ x: -spec.boundsHalfW, y: 0, z: -spec.boundsHalfD }),
    max: Object.freeze({ x: spec.boundsHalfW, y: metrics.maxY, z: spec.boundsHalfD }),
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_pickup`,
      kind: 'aabb',
      layerMask: 0,
      isTrigger: true,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: `garment_${spec.slot}`,
      bounds,
    }),
  ]);

  const cap = ASSET_BUDGETS.garment;
  const budget = Object.freeze({
    category: 'garment',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: metrics.prims,
    maxVertices: cap.maxVertices,
    declaredVertices: metrics.verts,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: WORKWEAR_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const frozenSpec = Object.freeze({
    ...spec,
    hybridRenderHints,
  });

  const i18nKey = `pack.c7.wardrobe.${spec.id}.name`;
  const i18nLoreKey = `pack.c7.wardrobe.${spec.id}.lore`;

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    i18nKey,
    i18nLoreKey,
    occupationGroup: spec.occupationGroup,
    category: 'garment',
    domain: 'wardrobe',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    garmentMeta,
    hybridRenderHints,
    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: spec.guildRank,
        appraisalDifficultyDc: 10,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: spec.name,
          maskedLoreZh: spec.lore,
          apparentRarity: 'common',
          disguisedStats: { slot: spec.slot, shellLayer: spec.shellLayer },
          suspiciousAuraHintZh: '针脚结实细密，五金扣件专为日常劳作加固',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: 'uncommon',
          trueStats: {
            slot: spec.slot,
            shellLayer: spec.shellLayer,
            shellOffsetMeters: spec.shellOffsetMeters,
            polityId: spec.polityId,
            canToggleRouteC: zoneRecord.canToggleRouteC,
          },
          passivePowers: [`workwear_comfort_${spec.occupationGroup}`],
        },
      });
    },
    buildVisual(ctx = {}) {
      const grid = spec.sculptFn();
      return buildWorkwearVisualHandle(frozenSpec, grid, ctx);
    },
  });
}

export const ZONE_ATLAS_NARRATIVE_ENTRIES = Object.freeze(
  ZONE_ATLAS_NARRATIVE_SPECS.map((spec) => createZoneAtlasNarrativeEntry(spec))
);

export const DAILY_WORKWEAR_GARMENT_ENTRIES = Object.freeze(
  C7_DAILY_WORKWEAR_SPECS.map((spec) => createWorkwearGarmentEntry(spec))
);

export const LEGACY_WARDROBE_PACK_ENTRIES = Object.freeze([
  ...ZONE_ATLAS_NARRATIVE_ENTRIES,
  ...DAILY_WORKWEAR_GARMENT_ENTRIES,
]);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c7_legacy_wardrobe_zone_meta',
  packVersion: '1.0.0',
  domain: 'wardrobe',
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: LEGACY_WARDROBE_PACK_ENTRIES,
  legacyWardrobeZoneIndex: LEGACY_WARDROBE_ZONE_INDEX,
  resolveGarmentRigidSoftZones,

  async load(scope = null) {
    const instances = Object.freeze(
      LEGACY_WARDROBE_PACK_ENTRIES.map((entry) => entry.createInstance())
    );
    let disposed = false;
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      scope.onDispose(disposeLoaded);
    }
    return Object.freeze({
      packId: 'pack_c7_legacy_wardrobe_zone_meta',
      entries: LEGACY_WARDROBE_PACK_ENTRIES,
      instances,
      legacyWardrobeZoneIndex: LEGACY_WARDROBE_ZONE_INDEX,
      resolveGarmentRigidSoftZones,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

export default pack;
