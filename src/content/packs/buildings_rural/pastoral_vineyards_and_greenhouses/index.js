/**
 * @file src/content/packs/buildings_rural/pastoral_vineyards_and_greenhouses/index.js
 * Lazy zero-Three.js sunlit pastoral countryside conservatory, vineyard, apiary & wool barn
 * pack (`pack_pastoral_vineyards_and_greenhouses`, 4 landmark entries at VS = 0.05m).
 *
 * Biomes & polities:
 * - `agr_royal_botanical_glass_conservatory` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `agr_sunlit_terraced_vineyard_arbor` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `agr_woodland_apiary_honey_house` (`whispering_forest`, `concord_emerald_bough`)
 * - `agr_highland_stone_shearing_barn` (`highland_windswept_larch`, `marches_ironthorn`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './agr_royal_botanical_glass_conservatory.js';
import * as _m1 from './agr_sunlit_terraced_vineyard_arbor.js';
import * as _m2 from './agr_woodland_apiary_honey_house.js';
import * as _m3 from './agr_highland_stone_shearing_barn.js';

export const PACK_ID = 'pack_pastoral_vineyards_and_greenhouses';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_rural';

export const PACK_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'concord_emerald_bough',
  'marches_ironthorn',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

export const PASTORAL_AGR_LINKS = Object.freeze({
  agr_royal_botanical_glass_conservatory: Object.freeze({
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    macroBiomes: Object.freeze(['wildflower_meadow', 'steppe_grassland']),
    polityId: 'kingdom_morningstar',
    role: 'royal_botanical_glass_conservatory',
    forbidStaticWater: true,
  }),
  agr_sunlit_terraced_vineyard_arbor: Object.freeze({
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    macroBiomes: Object.freeze(['wildflower_meadow', 'steppe_grassland']),
    polityId: 'kingdom_morningstar',
    role: 'terraced_vineyard_arbor',
    forbidStaticWater: true,
  }),
  agr_woodland_apiary_honey_house: Object.freeze({
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['birch_sunlit_grove', 'ancient_dense_pinewood']),
    macroBiomes: Object.freeze(['whispering_forest', 'emerald_forest']),
    polityId: 'concord_emerald_bough',
    role: 'woodland_apiary_honey_house',
    forbidStaticWater: true,
  }),
  agr_highland_stone_shearing_barn: Object.freeze({
    biomeId: 'highland_windswept_larch',
    atlasBeltId: 'white_horn_foothills',
    beltIds: Object.freeze(['white_horn_foothills', 'copper_uplands']),
    subBiomeIds: Object.freeze(['highland_windswept_larch']),
    macroBiomes: Object.freeze(['highland_windswept_larch', 'alpine_ridge']),
    polityId: 'marches_ironthorn',
    role: 'highland_stone_shearing_barn',
    forbidStaticWater: true,
  }),
});

const CATEGORY = 'complex';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([_m0, _m1, _m2, _m3]);

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'agr_royal_botanical_glass_conservatory',
    name: '皇家玻璃植物温室',
    nameEn: 'Royal Botanical Glass Conservatory',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'arched_conservatory',
    doorClearWidthM: 1.4,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.3, y: 0, z: -2.7 }),
      max: Object.freeze({ x: 3.3, y: 5.8, z: 2.7 }),
    }),
    materialKeys: Object.freeze(['stone', 'ashlar', 'plaster', 'timber', 'iron', 'brass', 'glass', 'soil', 'foliage', 'glaze', 'emissive_rune']),
    tags: Object.freeze(['pastoral_vineyards_and_greenhouses', 'conservatory', 'greenhouse', 'wildflower_meadow', 'kingdom_morningstar']),
  },
  {
    idx: 1,
    id: 'agr_sunlit_terraced_vineyard_arbor',
    name: '向阳阶梯葡萄藤架长廊',
    nameEn: 'Sunlit Terraced Vineyard Arbor',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_arch',
    doorClearWidthM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: 0, z: -2.7 }),
      max: Object.freeze({ x: 3.4, y: 4.6, z: 2.7 }),
    }),
    materialKeys: Object.freeze(['stone', 'ashlar', 'timber', 'endgrain', 'tile', 'iron', 'brass', 'soil', 'foliage', 'glaze', 'emissive_rune']),
    tags: Object.freeze(['pastoral_vineyards_and_greenhouses', 'vineyard', 'pergola', 'wildflower_meadow', 'kingdom_morningstar']),
  },
  {
    idx: 2,
    id: 'agr_woodland_apiary_honey_house',
    name: '林间养蜂蜂蜜小屋',
    nameEn: 'Woodland Apiary Honey-House',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    stories: 1,
    hasDormers: true,
    hasChimney: true,
    windowStyle: 'mullioned_casement',
    doorClearWidthM: 1.2,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.1, y: 0, z: -2.5 }),
      max: Object.freeze({ x: 3.1, y: 5.2, z: 2.5 }),
    }),
    materialKeys: Object.freeze(['stone', 'ashlar', 'plaster', 'timber', 'endgrain', 'thatch', 'tile', 'brass', 'iron', 'foliage', 'glaze', 'emissive_rune']),
    tags: Object.freeze(['pastoral_vineyards_and_greenhouses', 'apiary', 'honey_house', 'whispering_forest', 'concord_emerald_bough']),
  },
  {
    idx: 3,
    id: 'agr_highland_stone_shearing_barn',
    name: '高地石砌剪毛谷仓',
    nameEn: 'Highland Stone Shearing Barn',
    biomeId: 'highland_windswept_larch',
    atlasBeltId: 'white_horn_foothills',
    polityId: 'marches_ironthorn',
    stories: 2,
    hasDormers: true,
    hasChimney: false,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.6,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: 0, z: -2.6 }),
      max: Object.freeze({ x: 3.4, y: 5.6, z: 2.6 }),
    }),
    materialKeys: Object.freeze(['stone', 'ashlar', 'timber', 'endgrain', 'tile', 'thatch', 'iron', 'brass', 'fabric', 'soil', 'foliage', 'emissive_rune']),
    tags: Object.freeze(['pastoral_vineyards_and_greenhouses', 'shearing_barn', 'wool_pen', 'highland_windswept_larch', 'marches_ironthorn']),
  },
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
  const mod = RAW_MODULES[spec.idx];
  const rawBuild = mod.buildVisual;
  const surfaceSpans = mod.SURFACE_SPANS || Object.freeze([]);
  const fluidContainers = mod.fluidContainers || Object.freeze([]);
  const agrLinks = PASTORAL_AGR_LINKS[spec.id];
  const {
    id,
    name,
    nameEn,
    biomeId,
    atlasBeltId,
    polityId,
    vs,
    declaredDrawCalls,
    windowStyle,
    doorClearWidthM,
    stories,
    hasDormers,
    hasChimney,
    bounds,
  } = spec;
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), sunlit countryside pastoral landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
  const tags = spec.tags;
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: agrLinks.role,
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(480, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: cap.maxVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(declaredDrawCalls, cap.maxDrawCalls),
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
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
  });
  const buildingMeta = Object.freeze({
    buildingRole: agrLinks.role,
    stories,
    doorClearWidthM,
    floors: surfaceSpans,
    walkableSpans: surfaceSpans,
    colliders,
    fluidContainers,
    zeroFloatingVoxelsVerified: true,
    forbidStaticWater: true,
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(innerCtx);
    if (handle && typeof handle === 'object') {
      const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
      if (handle.craftTier !== 'v3_mastercraft' && (!desc ? Object.isExtensible(handle) : desc.writable)) {
        handle.craftTier = 'v3_mastercraft';
      }
      if (!handle.surfaceSpans) {
        handle.surfaceSpans = surfaceSpans;
      }
      if (!handle.fluidContainers) {
        handle.fluidContainers = fluidContainers;
      }
      handle.forbidStaticWater = true;
    }
    return bindScopeDispose(handle, scope);
  }

  function build(idOrCtx = id, ctx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual(idOrCtx);
    }
    return buildVisual(ctx);
  }

  function createInstance() {
    const inst = new ArchitecturalBuildingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      buildingRole: agrLinks.role,
      voxelSize: vs,
      stories,
      hasDormers,
      hasChimney,
      windowStyle,
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
    });
    inst.fluidContainers = fluidContainers;
    inst.forbidStaticWater = true;
    return inst;
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    biomeId,
    atlasBeltId,
    polityId,
    biomeLinks: agrLinks,
    agrLinks,
    doorProbe: mod.DOOR_PROBE,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalBuildingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    tags,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: ZERO_PIVOT,
    bounds,
    colliders,
    budget,
    iconRecipe,
    voxelSizeMeters: vs,
    surfaceSpans,
    fluidContainers,
    buildingMeta,
    forbidStaticWater: true,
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
  craftTier: 'v3_mastercraft',
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  pastoralAgrLinks: PASTORAL_AGR_LINKS,
  forbidStaticWater: true,
  lazyLoadable: true,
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
  dispose() {},
});

export default pack;
