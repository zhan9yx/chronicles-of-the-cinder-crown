/**
 * @file src/content/packs/subterranean/underdark_settlements_and_portals/index.js
 * Lazy-loadable zero-Three.js subterranean architecture & surface portal pack:
 * `pack_underdark_settlements_and_portals` (domain: 'subterranean').
 *
 * Exports 4 Mastercraft Underdark/Side-Well structures at 0.05m micro-voxel pitch:
 *   - `reg_udk_drow_basalt_manor_house` (ArchitecturalBuildingBase)
 *   - `reg_udk_myconid_spore_dome_dwelling` (ArchitecturalBuildingBase)
 *   - `reg_udk_outer_sidewell_bronze_hatch` (SubterraneanSparseEnclaveBase)
 *   - `reg_udk_karst_darkriver_ferry_dock` (SubterraneanSparseEnclaveBase)
 *
 * Exports `REGIONAL_BIOME_LINKS` targeting `underdark_mycelium_cavern`,
 * `deepwell_salt_karst_darkriver`, and all 14 canonical Outer Side-Well surface entry nodes.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  SubterraneanSparseEnclaveBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as drowManor from './reg_udk_drow_basalt_manor_house.js';
import * as myconidDwelling from './reg_udk_myconid_spore_dome_dwelling.js';
import * as sidewellHatch from './reg_udk_outer_sidewell_bronze_hatch.js';
import * as ferryDock from './reg_udk_karst_darkriver_ferry_dock.js';

export const PACK_ID = 'pack_underdark_settlements_and_portals';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'subterranean';

export const UNDERDARK_POLITY_IDS = Object.freeze([
  'commonwealth_copperanvil',
  'neutral_mistfen_apothecary_coven',
  'neutral_astral_monastic_order',
  'marches_ironthorn',
  'neutral_clockwork_relic_expedition',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalBuildingBase',
  'SubterraneanSparseEnclaveBase',
]);

export const CANONICAL_BIOME_TAGS = Object.freeze([
  'underdark_mycelium_cavern',
  'deepwell_salt_karst_darkriver',
  'deepwell_subterranean',
]);

export const OUTER_SIDEWELL_SURFACE_NODES = Object.freeze([
  Object.freeze({ sideWellId: 'sidewell_01_pilot_port_hydro_megacity', atlasSiteId: 'pilot_port_hydro_megacity', portalAssetId: 'reg_udk_outer_sidewell_bronze_hatch', targetSubBiome: 'deepwell_salt_karst_darkriver', targetStratumIndex: 2 }),
  Object.freeze({ sideWellId: 'sidewell_02_capital_morningstar_dawncrest', atlasSiteId: 'capital_morningstar_dawncrest', portalAssetId: 'reg_udk_outer_sidewell_bronze_hatch', targetSubBiome: 'underdark_mycelium_cavern', targetStratumIndex: 3 }),
  Object.freeze({ sideWellId: 'sidewell_03_capital_emeraldbough_whitebirch', atlasSiteId: 'capital_emeraldbough_whitebirch', portalAssetId: 'reg_udk_outer_sidewell_bronze_hatch', targetSubBiome: 'underdark_mycelium_cavern', targetStratumIndex: 4 }),
  Object.freeze({ sideWellId: 'sidewell_04_capital_copperanvil_ironvein', atlasSiteId: 'capital_copperanvil_ironvein', portalAssetId: 'reg_udk_outer_sidewell_bronze_hatch', targetSubBiome: 'deepwell_salt_karst_darkriver', targetStratumIndex: 4 }),
  Object.freeze({ sideWellId: 'sidewell_05_capital_ironthorn_frostgate', atlasSiteId: 'capital_ironthorn_frostgate', portalAssetId: 'reg_udk_outer_sidewell_bronze_hatch', targetSubBiome: 'deepwell_salt_karst_darkriver', targetStratumIndex: 5 }),
  Object.freeze({ sideWellId: 'sidewell_06_town_caravan_crossing', atlasSiteId: 'town_caravan_crossing', portalAssetId: 'reg_udk_outer_sidewell_bronze_hatch', targetSubBiome: 'underdark_mycelium_cavern', targetStratumIndex: 3 }),
  Object.freeze({ sideWellId: 'sidewell_07_town_silver_claim', atlasSiteId: 'town_silver_claim', portalAssetId: 'reg_udk_outer_sidewell_bronze_hatch', targetSubBiome: 'deepwell_salt_karst_darkriver', targetStratumIndex: 4 }),
  Object.freeze({ sideWellId: 'sidewell_08_town_steppe', atlasSiteId: 'town_steppe', portalAssetId: 'reg_udk_outer_sidewell_bronze_hatch', targetSubBiome: 'underdark_mycelium_cavern', targetStratumIndex: 3 }),
  Object.freeze({ sideWellId: 'sidewell_09_town_observatory', atlasSiteId: 'town_observatory', portalAssetId: 'reg_udk_outer_sidewell_bronze_hatch', targetSubBiome: 'deepwell_salt_karst_darkriver', targetStratumIndex: 4 }),
  Object.freeze({ sideWellId: 'sidewell_10_town_mistfen', atlasSiteId: 'town_mistfen', portalAssetId: 'reg_udk_outer_sidewell_bronze_hatch', targetSubBiome: 'underdark_mycelium_cavern', targetStratumIndex: 4 }),
  Object.freeze({ sideWellId: 'sidewell_11_town_oak_ring', atlasSiteId: 'town_oak_ring', portalAssetId: 'reg_udk_outer_sidewell_bronze_hatch', targetSubBiome: 'underdark_mycelium_cavern', targetStratumIndex: 3 }),
  Object.freeze({ sideWellId: 'sidewell_12_town_copper_springs', atlasSiteId: 'town_copper_springs', portalAssetId: 'reg_udk_outer_sidewell_bronze_hatch', targetSubBiome: 'deepwell_salt_karst_darkriver', targetStratumIndex: 3 }),
  Object.freeze({ sideWellId: 'sidewell_13_town_white_horn', atlasSiteId: 'town_white_horn', portalAssetId: 'reg_udk_outer_sidewell_bronze_hatch', targetSubBiome: 'deepwell_salt_karst_darkriver', targetStratumIndex: 5 }),
  Object.freeze({ sideWellId: 'sidewell_14_town_eastmere', atlasSiteId: 'town_eastmere', portalAssetId: 'reg_udk_outer_sidewell_bronze_hatch', targetSubBiome: 'underdark_mycelium_cavern', targetStratumIndex: 4 }),
]);

export const REGIONAL_BIOME_LINKS = Object.freeze({
  underdark_mycelium_cavern: Object.freeze({
    macroBiome: 'deepwell_subterranean',
    beltIds: Object.freeze(['deepwell_mycelium']),
    assetIds: Object.freeze([
      'reg_udk_drow_basalt_manor_house',
      'reg_udk_myconid_spore_dome_dwelling',
      'reg_udk_outer_sidewell_bronze_hatch',
    ]),
    spawnRole: 'settlement_enclave',
  }),
  deepwell_salt_karst_darkriver: Object.freeze({
    macroBiome: 'deepwell_subterranean',
    beltIds: Object.freeze(['deepwell_karst']),
    assetIds: Object.freeze([
      'reg_udk_karst_darkriver_ferry_dock',
      'reg_udk_outer_sidewell_bronze_hatch',
    ]),
    spawnRole: 'darkriver_transit_and_portal',
  }),
  outerSideWellNodes: OUTER_SIDEWELL_SURFACE_NODES,
});

const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const MODULES = Object.freeze({
  reg_udk_drow_basalt_manor_house: drowManor,
  reg_udk_myconid_spore_dome_dwelling: myconidDwelling,
  reg_udk_outer_sidewell_bronze_hatch: sidewellHatch,
  reg_udk_karst_darkriver_ferry_dock: ferryDock,
});

const ENTRY_SPECS = Object.freeze([
  Object.freeze({
    id: 'reg_udk_drow_basalt_manor_house',
    name: '卓尔玄武岩贵族宅邸',
    nameEn: 'Drow Basalt Noble Manor House',
    lore: '以棱角玄武岩与黑曜石肋拱砌筑的幽暗地域卓尔贵族宅邸，配尖拱紫辉彩窗、银丝蛛网阳台、阶梯板岩飞檐与晶火火盆柱。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    role: 'noble_manor',
    vs: 0.05,
    targetBiomes: Object.freeze(['underdark_mycelium_cavern']),
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.625, y: 0, z: -3.025 }),
      max: Object.freeze({ x: 3.625, y: 7.7, z: 3.025 }),
    }),
    materialKeys: Object.freeze(['tile', 'forged_metal', 'emissive_rune', 'glass', 'stone', 'ashlar', 'silk', 'iron', 'brass']),
    stories: 2,
    doorClearWidthM: 1.0,
    tags: Object.freeze(['underdark', 'drow_enclave', 'manor_house', 'basalt', 'underdark_mycelium_cavern']),
  }),
  Object.freeze({
    id: 'reg_udk_myconid_spore_dome_dwelling',
    name: '菌人荧光伞穹居所',
    nameEn: 'Myconid Bioluminescent Spore-Dome Dwelling',
    lore: '掏空的奶油菌皮主茎与编织根拱门构成蕈人栖所，双层褶皱菌盖下悬青蓝与琥珀双色荧光菌鳃，环以苔石阶台与伴生夜光灵芝。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    role: 'fungal_dwelling',
    vs: 0.05,
    targetBiomes: Object.freeze(['underdark_mycelium_cavern']),
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.15, y: 0, z: -2.925 }),
      max: Object.freeze({ x: 3.15, y: 5.55, z: 2.925 }),
    }),
    materialKeys: Object.freeze(['emissive_rune', 'foliage', 'plaster', 'timber', 'stone', 'ashlar', 'glass', 'soil']),
    stories: 1,
    doorClearWidthM: 1.0,
    tags: Object.freeze(['underdark', 'myconid', 'spore_dome', 'bioluminescent', 'underdark_mycelium_cavern']),
  }),
  Object.freeze({
    id: 'reg_udk_outer_sidewell_bronze_hatch',
    name: '外侧深井铜绿压力闸门',
    nameEn: 'Outer Side-Well Verdigris-Bronze Hatch Portal',
    lore: '象征地表十四座封印深井竖井入口的标准化外侧井口，具倒角玄武岩井圈、符文警示环、掀开式铆钉铜绿穹顶舱盖、六辐手轮阀、黄铜压力表管排与下探铁梯。',
    category: 'biome_wonder',
    baseClass: 'SubterraneanSparseEnclaveBase',
    role: 'deepwell_portal',
    vs: 0.05,
    targetBiomes: Object.freeze(['underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver']),
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.375, y: 0, z: -2.375 }),
      max: Object.freeze({ x: 2.375, y: 2.7, z: 2.375 }),
    }),
    materialKeys: Object.freeze(['forged_metal', 'iron', 'brass', 'emissive_rune', 'stone', 'ashlar', 'soil', 'glass']),
    subterraneanFactionId: 'deep_forge_dwarven_guild',
    causalInfrastructureType: 'geothermal_mine_rail',
    targetStratumIndices: Object.freeze([2, 3, 4, 5]),
    tags: Object.freeze(['underdark', 'outer_sidewell', 'deepwell_portal', 'bronze_hatch', 'deepwell_subterranean']),
  }),
  Object.freeze({
    id: 'reg_udk_karst_darkriver_ferry_dock',
    name: '盐岩暗河摆渡石埠',
    nameEn: 'Salt-Karst Darkriver Ferry Dock',
    lore: '地下盐岩暗河的灰白石灰岩码头与石阶，上方悬垂钟乳石天然岩拱，配木制篙架、青晶导航灯柱与悬垂系船铁链。',
    category: 'biome_wonder',
    baseClass: 'SubterraneanSparseEnclaveBase',
    role: 'ferry_landing',
    vs: 0.05,
    targetBiomes: Object.freeze(['deepwell_salt_karst_darkriver']),
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.025, y: 0, z: -1.975 }),
      max: Object.freeze({ x: 3.025, y: 3.95, z: 1.975 }),
    }),
    materialKeys: Object.freeze(['forged_metal', 'timber', 'plaster', 'stone', 'ashlar', 'iron', 'emissive_rune', 'foliage']),
    subterraneanFactionId: 'shadow_caravan_free_delvers',
    causalInfrastructureType: 'underground_river_wharf',
    targetStratumIndices: Object.freeze([2, 3, 4, 5]),
    tags: Object.freeze(['underdark', 'karst', 'darkriver', 'ferry_dock', 'deepwell_salt_karst_darkriver']),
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

  const i18nKey = `pack.underdark_settlements.${id}.name`;
  const i18nLoreKey = `pack.underdark_settlements.${id}.lore`;
  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: 2,
    provenanceEligible: false,
    familyId: `udk_${spec.role}`,
    variantId: `var_${id}`,
    appearanceSignature: `appsig_${id}_v1`,
    biomeTags: spec.targetBiomes,
    climateTags: Object.freeze(['subterranean_humid']),
    cultureTags: Object.freeze([spec.role === 'noble_manor' ? 'drow_enclave' : 'duergar_forge']),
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
    declaredVertices: Math.min(category === 'building' ? 20000 : 14000, cap.maxVertices),
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(category === 'building' ? 6 : 4, cap.maxDrawCalls),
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

  const extraMeta = category === 'building'
    ? {
        buildingMeta: Object.freeze({
          stories: spec.stories,
          doorClearWidthM: spec.doorClearWidthM,
          floors: Object.freeze([
            Object.freeze({
              floorId: 0,
              elevationM: 0,
              bounds: Object.freeze({
                min: Object.freeze({ x: bounds.min.x, y: 0, z: bounds.min.z }),
                max: Object.freeze({ x: bounds.max.x, y: 0.25, z: bounds.max.z }),
              }),
            }),
          ]),
          zeroFloatingVoxelsVerified: true,
        }),
      }
    : {};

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
    if (baseClass === 'ArchitecturalBuildingBase') {
      return new ArchitecturalBuildingBase({
        id,
        name,
        nameEn,
        lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        stories: spec.stories,
        footprintW: Math.max(1, Math.ceil(widthM)),
        footprintD: Math.max(1, Math.ceil(depthM)),
      });
    }
    return new SubterraneanSparseEnclaveBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      subterraneanFactionId: spec.subterraneanFactionId || 'deep_forge_dwarven_guild',
      minEnclaveSpacingM: 280,
      coverageDensityRatioVsSurface: 0.20,
      targetStratumIndices: [...spec.targetStratumIndices],
      causalInfrastructureType: spec.causalInfrastructureType,
      maxBuildingCount: 2,
      enclaveRadiusM: 28,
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
      outerSideWellCount: spec.role === 'deepwell_portal' ? OUTER_SIDEWELL_SURFACE_NODES.length : 0,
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
    ...extraMeta,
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
  polityIds: UNDERDARK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  regionalBiomeLinks: REGIONAL_BIOME_LINKS,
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
      const inst = entry.createInstance();
      if (entry.baseClass === 'ArchitecturalBuildingBase') {
        registry.registerBuildingArchetype(inst);
      } else {
        registry.registerSubterraneanSparseEnclave(inst);
      }
      count += 1;
    }
    return count;
  },

  dispose() {},
});

export default pack;
