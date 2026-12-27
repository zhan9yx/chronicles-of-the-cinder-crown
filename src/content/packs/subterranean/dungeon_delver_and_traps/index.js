/**
 * @file src/content/packs/subterranean/dungeon_delver_and_traps/index.js
 * Lazy-loadable zero-Three.js subterranean dungeon, delver camp & trap landmarks pack:
 * `pack_dungeon_delver_and_traps` (domain: 'subterranean').
 *
 * Exports 5 Mastercraft Deepwell delving structures at 0.05m micro-voxel pitch:
 *   - `dng_dlv_dwarven_steam_lift_cage` (SubterraneanSparseEnclaveBase)
 *   - `dng_dlv_ancient_seal_obelisk_gate` (SubterraneanSparseEnclaveBase)
 *   - `dng_dlv_pressure_plate_dart_pillar` (SubterraneanSparseEnclaveBase)
 *   - `dng_dlv_delver_camp_survey_tent` (SubterraneanSparseEnclaveBase)
 *   - `dng_dlv_cinder_forge_relic_pedestal` (SubterraneanSparseEnclaveBase)
 *
 * Exports `DEEPWELL_DUNGEON_LINKS` targeting `underdark_mycelium_cavern`,
 * `deepwell_salt_karst_darkriver`, and `cinder_charred_thicket`.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  SUBTERRANEAN_FOUR_FACTIONS,
  SubterraneanSparseEnclaveBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as steamLift from './dng_dlv_dwarven_steam_lift_cage.js';
import * as obeliskGate from './dng_dlv_ancient_seal_obelisk_gate.js';
import * as dartPillar from './dng_dlv_pressure_plate_dart_pillar.js';
import * as surveyTent from './dng_dlv_delver_camp_survey_tent.js';
import * as relicPedestal from './dng_dlv_cinder_forge_relic_pedestal.js';

export const PACK_ID = 'pack_dungeon_delver_and_traps';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'subterranean';

export const DUNGEON_DELVER_POLITY_IDS = Object.freeze([
  'commonwealth_copperanvil',
  'neutral_clockwork_relic_expedition',
  'marches_ironthorn',
  'neutral_astral_monastic_order',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'SubterraneanSparseEnclaveBase',
]);

export const CANONICAL_BIOME_TAGS = Object.freeze([
  'underdark_mycelium_cavern',
  'deepwell_salt_karst_darkriver',
  'cinder_charred_thicket',
  'deepwell_subterranean',
]);

export const DEEPWELL_DUNGEON_LINKS = Object.freeze({
  underdark_mycelium_cavern: Object.freeze({
    macroBiome: 'deepwell_subterranean',
    beltIds: Object.freeze(['deepwell_mycelium']),
    assetIds: Object.freeze([
      'dng_dlv_dwarven_steam_lift_cage',
      'dng_dlv_ancient_seal_obelisk_gate',
      'dng_dlv_delver_camp_survey_tent',
    ]),
    spawnRole: 'delving_shaft_gate_and_camp',
  }),
  deepwell_salt_karst_darkriver: Object.freeze({
    macroBiome: 'deepwell_subterranean',
    beltIds: Object.freeze(['deepwell_karst']),
    assetIds: Object.freeze([
      'dng_dlv_dwarven_steam_lift_cage',
      'dng_dlv_ancient_seal_obelisk_gate',
      'dng_dlv_pressure_plate_dart_pillar',
      'dng_dlv_delver_camp_survey_tent',
      'dng_dlv_cinder_forge_relic_pedestal',
    ]),
    spawnRole: 'dungeon_landmarks_traps_and_camps',
  }),
  cinder_charred_thicket: Object.freeze({
    macroBiome: 'volcanic_ash_margin',
    beltIds: Object.freeze(['cinder_vault_threshold']),
    assetIds: Object.freeze([
      'dng_dlv_pressure_plate_dart_pillar',
      'dng_dlv_delver_camp_survey_tent',
      'dng_dlv_cinder_forge_relic_pedestal',
    ]),
    spawnRole: 'relic_dais_trap_and_expedition_camp',
  }),
});

const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const MODULES = Object.freeze({
  dng_dlv_dwarven_steam_lift_cage: steamLift,
  dng_dlv_ancient_seal_obelisk_gate: obeliskGate,
  dng_dlv_pressure_plate_dart_pillar: dartPillar,
  dng_dlv_delver_camp_survey_tent: surveyTent,
  dng_dlv_cinder_forge_relic_pedestal: relicPedestal,
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'dng_dlv_dwarven_steam_lift_cage',
    name: '深炉矮人蒸汽升降井笼',
    nameEn: 'Dwarven Deepforge Steam Lift Cage',
    lore: '铜砧深炉矮人行会建造的铆接钢铁导向井架与黄铜蒸汽升降笼，顶部架设六辐铸铁滑轮与后置绞盘，侧挂黄铜压力罐、清晰表盘与矿工琥珀提灯。',
    category: 'biome_wonder',
    baseClass: 'SubterraneanSparseEnclaveBase',
    role: 'steam_mine_lift',
    rarityTier: 2,
    vs: 0.05,
    targetBiomes: Object.freeze(['underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver']),
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.875, y: 0, z: -1.875 }),
      max: Object.freeze({ x: 1.875, y: 5.8, z: 1.875 }),
    }),
    materialKeys: Object.freeze(['iron', 'forged_metal', 'emissive_rune', 'brass', 'stone', 'ashlar', 'timber', 'soil']),
    subterraneanFactionId: SUBTERRANEAN_FOUR_FACTIONS.DEEP_FORGE_DWARVEN_GUILD,
    causalInfrastructureType: 'geothermal_mine_rail',
    targetStratumIndices: Object.freeze([2, 3, 4, 5]),
    tags: Object.freeze(['subterranean', 'deepwell', 'dwarven', 'steam_lift', 'elevator_cage', 'underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver']),
  }),
  Object.freeze({
    id: 'dng_dlv_ancient_seal_obelisk_gate',
    name: '古封方尖碑地宫石门',
    nameEn: 'Ancient Seal Obelisk Vault Gate',
    lore: '沉冠遗民守望者镇守的古老地下宝库拱门，双侧立斜角铭文方尖碑，门楣镶青蓝琥珀双色发光封印符文，门柱设双面八辐青铜转轮锁盘。',
    category: 'biome_wonder',
    baseClass: 'SubterraneanSparseEnclaveBase',
    role: 'sealed_vault_gate',
    rarityTier: 3,
    vs: 0.05,
    targetBiomes: Object.freeze(['underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver']),
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.775, y: 0, z: -1.375 }),
      max: Object.freeze({ x: 2.775, y: 5.4, z: 1.375 }),
    }),
    materialKeys: Object.freeze(['brass', 'ashlar', 'emissive_rune', 'stone', 'forged_metal', 'iron', 'plaster', 'foliage', 'soil']),
    subterraneanFactionId: SUBTERRANEAN_FOUR_FACTIONS.SUNKEN_CROWN_REMNANT_WARDENS,
    causalInfrastructureType: 'karst_cistern_crossing',
    targetStratumIndices: Object.freeze([3, 4, 5]),
    tags: Object.freeze(['subterranean', 'deepwell', 'vault_gate', 'obelisk', 'seal_rune', 'underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver']),
  }),
  Object.freeze({
    id: 'dng_dlv_pressure_plate_dart_pillar',
    name: '踏板暗箭玄武石机关柱',
    nameEn: 'Pressure-Plate Dart Trap Pillar',
    lore: '阴暗地宫中常见的暗色玄武岩机关石柱，前方铺设下陷式石质感应踏板与青铜连杆，正面嵌青铜格栅箭孔与惨白骷髅警示浮雕，两侧裸露咬合青铜齿轮。',
    category: 'biome_wonder',
    baseClass: 'SubterraneanSparseEnclaveBase',
    role: 'dungeon_trap_pillar',
    rarityTier: 2,
    vs: 0.05,
    targetBiomes: Object.freeze(['deepwell_salt_karst_darkriver', 'cinder_charred_thicket']),
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.275, y: 0, z: -1.275 }),
      max: Object.freeze({ x: 1.275, y: 3.4, z: 1.275 }),
    }),
    materialKeys: Object.freeze(['stone', 'ashlar', 'forged_metal', 'brass', 'iron', 'emissive_rune', 'plaster', 'soil']),
    subterraneanFactionId: SUBTERRANEAN_FOUR_FACTIONS.SUNKEN_CROWN_REMNANT_WARDENS,
    causalInfrastructureType: 'karst_cistern_crossing',
    targetStratumIndices: Object.freeze([2, 3, 4, 5]),
    tags: Object.freeze(['subterranean', 'dungeon', 'trap', 'pressure_plate', 'dart_pillar', 'deepwell_salt_karst_darkriver', 'cinder_charred_thicket']),
  }),
  Object.freeze({
    id: 'dng_dlv_delver_camp_survey_tent',
    name: '自由探窟者勘测营帐',
    nameEn: 'Free Delver Camp Survey Tent',
    lore: '影商自由探窟者在地底深井前哨扎设的勘测庇护营地，包含铆接铁杆上蜡帆布人字帐篷、展开羊皮地图的折叠绘图木桌、盘绕攀索木绞盘与青晶勘测灯三脚架。',
    category: 'biome_wonder',
    baseClass: 'SubterraneanSparseEnclaveBase',
    role: 'delver_survey_camp',
    rarityTier: 1,
    vs: 0.05,
    targetBiomes: Object.freeze(['underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver', 'cinder_charred_thicket']),
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.125, y: 0, z: -1.675 }),
      max: Object.freeze({ x: 2.125, y: 2.8, z: 1.675 }),
    }),
    materialKeys: Object.freeze(['fabric', 'iron', 'fur', 'forged_metal', 'brass', 'emissive_rune', 'timber', 'soil', 'foliage', 'ashlar']),
    subterraneanFactionId: SUBTERRANEAN_FOUR_FACTIONS.SHADOW_CARAVAN_FREE_DELVERS,
    causalInfrastructureType: 'underground_river_wharf',
    targetStratumIndices: Object.freeze([1, 2, 3, 4]),
    tags: Object.freeze(['subterranean', 'delver_camp', 'expedition', 'survey_tent', 'underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver', 'cinder_charred_thicket']),
  }),
  Object.freeze({
    id: 'dng_dlv_cinder_forge_relic_pedestal',
    name: '烬炉古冠圣物青铜祭台',
    nameEn: 'Cinder-Forge Relic Crown Pedestal',
    lore: '黑化花岗岩砌筑的三层八角圣物高台，四具厚重弧形青铜爪状扶壁凌空托举镂空黄铜圣物笼灯，内燃璀璨赤金烬冠火心，四周设四角铁火盆与熔纹符槽。',
    category: 'biome_wonder',
    baseClass: 'SubterraneanSparseEnclaveBase',
    role: 'relic_altar_pedestal',
    rarityTier: 4,
    vs: 0.05,
    targetBiomes: Object.freeze(['cinder_charred_thicket', 'deepwell_salt_karst_darkriver']),
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.775, y: 0, z: -1.775 }),
      max: Object.freeze({ x: 1.775, y: 3.8, z: 1.775 }),
    }),
    materialKeys: Object.freeze(['emissive_rune', 'stone', 'brass', 'iron', 'forged_metal', 'ashlar', 'soil']),
    subterraneanFactionId: SUBTERRANEAN_FOUR_FACTIONS.DEEP_FORGE_DWARVEN_GUILD,
    causalInfrastructureType: 'geothermal_mine_rail',
    targetStratumIndices: Object.freeze([3, 4, 5]),
    tags: Object.freeze(['subterranean', 'relic', 'pedestal', 'cinder_forge', 'ember_crown', 'cinder_charred_thicket', 'deepwell_salt_karst_darkriver']),
  }),
]);

function bindScopeDispose(handle, scope) {
  if (!handle || typeof handle.dispose !== 'function') return handle;
  if (!scope || typeof scope.onDispose !== 'function' || scope.disposed) return handle;
  const rawDispose = handle.dispose.bind(handle);
  let disposed = false;
  let cancelScope = null;
  const safeDispose = () => {
    if (disposed) return;
    disposed = true;
    const cancel = cancelScope;
    cancelScope = null;
    cancel?.();
    rawDispose();
  };
  try {
    cancelScope = scope.onDispose(() => {
      cancelScope = null;
      safeDispose();
    });
  } catch (err) {
    safeDispose();
    throw err;
  }
  const desc = Object.getOwnPropertyDescriptor(handle, 'dispose');
  if (!desc || desc.writable) handle.dispose = safeDispose;
  return handle;
}

function normalizeEntry(spec) {
  const mod = MODULES[spec.id];
  const { id, name, nameEn, lore, category, baseClass, vs, bounds } = spec;
  const widthM = +(bounds.max.x - bounds.min.x).toFixed(4);
  const heightM = +(bounds.max.y - bounds.min.y).toFixed(4);
  const depthM = +(bounds.max.z - bounds.min.z).toFixed(4);
  const cap = ASSET_BUDGETS[category];

  const i18nKey = `pack.dungeon_delver_and_traps.${id}.name`;
  const i18nLoreKey = `pack.dungeon_delver_and_traps.${id}.lore`;
  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    familyId: `dng_dlv_${spec.role}`,
    variantId: `var_${id}`,
    appearanceSignature: `appsig_${id}_v1`,
    biomeTags: spec.targetBiomes,
    climateTags: Object.freeze(['subterranean_humid']),
    cultureTags: Object.freeze([spec.subterraneanFactionId]),
    blueprintEligible: false,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: category,
      bounds,
    }),
  ]);

  const budget = Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(48, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(14000, cap.maxVertices),
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(4, cap.maxDrawCalls),
    sharedMaterialKeys: spec.materialKeys,
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: GEOMETRY_PRIMITIVES,
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = mod.build(id, innerCtx);
    return bindScopeDispose(handle, scope);
  }

  function build(idOrCtx = id, ctx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual(idOrCtx);
    }
    return buildVisual(ctx);
  }

  function createInstance() {
    return new SubterraneanSparseEnclaveBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      subterraneanFactionId: spec.subterraneanFactionId,
      minEnclaveSpacingM: 280,
      coverageDensityRatioVsSurface: 0.18,
      targetStratumIndices: [...spec.targetStratumIndices],
      causalInfrastructureType: spec.causalInfrastructureType,
      maxBuildingCount: 2,
      enclaveRadiusM: 24,
    });
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    i18nKey,
    i18nLoreKey,
    name,
    nameEn,
    lore,
    category,
    domain: PACK_DOMAIN,
    baseClass,
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    role: spec.role,
    targetBiomes: spec.targetBiomes,
    dimensions: Object.freeze({ widthM, heightM, depthM }),
    placement: Object.freeze({
      groundedAtY: 0,
      preferredBiomes: spec.targetBiomes,
    }),
    tags: spec.tags,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: ZERO_PIVOT,
    bounds,
    colliders,
    budget,
    iconRecipe,
    discoveryMeta,
    voxelSizeMeters: vs,
    createInstance,
    buildVisual,
    build,
  });
}

export const ENTRIES = Object.freeze(ENTRY_SPECS.map(normalizeEntry));
export const entries = ENTRIES;

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: DUNGEON_DELVER_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  regionalBiomeLinks: DEEPWELL_DUNGEON_LINKS,
  entries: ENTRIES,

  async load(scope = null) {
    const activeEntries = Array.isArray(this?.entries) ? this.entries : ENTRIES;
    const instances = Object.freeze(activeEntries.map((entry) => entry.createInstance()));
    let disposed = false;
    let cancelScope = null;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      const cancel = cancelScope;
      cancelScope = null;
      cancel?.();
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      cancelScope = scope.onDispose(() => {
        cancelScope = null;
        dispose();
      });
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: activeEntries,
      instances,
      get disposed() {
        return disposed;
      },
      dispose,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('registerInto requires a valid WorldContentRegistry instance');
    }
    let count = 0;
    for (const entry of ENTRIES) {
      registry.registerSubterraneanSparseEnclave(entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {},
});

export default pack;
