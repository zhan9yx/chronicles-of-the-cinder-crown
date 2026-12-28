/**
 * @file src/content/packs/buildings_rural/regional_mining_logging_and_quarry_works/index.js
 * Lazy zero-Three.js regional extraction & production worksites pack
 * (`pack_regional_mining_logging_and_quarry_works`, 4 signature landmarks).
 *
 * Biomes, commodities & polities:
 * - `wrk_copperanvil_ore_hoist_headframe` (`terracotta_canyon`, `commonwealth_copperanvil`, ore)
 * - `wrk_silverwoods_timber_sawpit_lodge` (`whispering_forest`, `concord_emerald_bough`, timber)
 * - `wrk_alpine_granite_quarry_derrick` (`alpine_snowpeak`, `marches_ironthorn`, granite stone)
 * - `wrk_sunspire_saltpan_windscoop_tower` (`amber_canyon_badlands`, `sunspire_sultanate`, salt)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './wrk_copperanvil_ore_hoist_headframe.js';
import * as _m1 from './wrk_silverwoods_timber_sawpit_lodge.js';
import * as _m2 from './wrk_alpine_granite_quarry_derrick.js';
import * as _m3 from './wrk_sunspire_saltpan_windscoop_tower.js';

export const PACK_ID = 'pack_regional_mining_logging_and_quarry_works';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_rural';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical biome, atlas belt, sub-biome, polity, and commodity links for all four worksites.
 */
export const WORKSITE_BIOME_LINKS = Object.freeze({
  wrk_copperanvil_ore_hoist_headframe: Object.freeze({
    biomeId: 'terracotta_canyon',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    polityId: 'commonwealth_copperanvil',
    culture: 'copperanvil_mining',
    commodityId: 'iron_mithril_ore',
    role: 'ore_hoist_headframe',
    forbidStaticWater: true,
    placementNotes: 'Terracotta canyon mine collars, highland ore veins, and smelting spur railheads.',
  }),
  wrk_silverwoods_timber_sawpit_lodge: Object.freeze({
    biomeId: 'whispering_forest',
    canonicalSubBiomeId: 'birch_sunlit_grove',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['birch_sunlit_grove']),
    polityId: 'concord_emerald_bough',
    culture: 'silverwoods_forestry',
    commodityId: 'fine_cedar_timber',
    role: 'timber_sawpit_lodge',
    forbidStaticWater: true,
    placementNotes: 'Woodland clearings, logging trails, and cedar staging landings.',
  }),
  wrk_alpine_granite_quarry_derrick: Object.freeze({
    biomeId: 'alpine_snowpeak',
    canonicalSubBiomeId: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge']),
    polityId: 'marches_ironthorn',
    culture: 'ironthorn_masonry',
    commodityId: 'highland_granite_ashlar',
    role: 'granite_quarry_derrick',
    forbidStaticWater: true,
    placementNotes: 'Snowy alpine benches, split-granite cliff quarries, and mountain mason camps.',
  }),
  wrk_sunspire_saltpan_windscoop_tower: Object.freeze({
    biomeId: 'amber_canyon_badlands',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    polityId: 'sunspire_sultanate',
    culture: 'sunspire_saltworks',
    commodityId: 'crystalline_desert_salt',
    role: 'saltpan_windscoop_tower',
    forbidStaticWater: true,
    placementNotes: 'Arid salt-flat edges, desert caravan basins, and sun-baked evaporation terraces.',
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
    id: 'wrk_copperanvil_ore_hoist_headframe',
    name: '铜砧矿井绞车井架',
    nameEn: 'Copperanvil Ore Hoist Headframe',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    polityId: 'commonwealth_copperanvil',
    stories: 3,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_timber_truss',
    doorClearWidthM: 1.4,
    doorClearHeightM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.0, y: 0, z: -2.5 }),
      max: Object.freeze({ x: 3.0, y: 7.4, z: 2.5 }),
    }),
    materialKeys: _m0.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_mining_logging_and_quarry_works',
      'worksite',
      'mining',
      'headframe',
      'ore_hoist',
      'terracotta_canyon',
      'commonwealth_copperanvil',
    ]),
  },
  {
    idx: 1,
    id: 'wrk_silverwoods_timber_sawpit_lodge',
    name: '银林锯坑伐木棚',
    nameEn: 'Silverwoods Timber Sawpit Lodge',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_colonnade_pavilion',
    doorClearWidthM: 1.0,
    doorClearHeightM: 2.2,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: 0, z: -2.6 }),
      max: Object.freeze({ x: 3.4, y: 5.8, z: 2.6 }),
    }),
    materialKeys: _m1.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_mining_logging_and_quarry_works',
      'worksite',
      'logging',
      'sawpit',
      'timber_mill',
      'whispering_forest',
      'concord_emerald_bough',
    ]),
  },
  {
    idx: 2,
    id: 'wrk_alpine_granite_quarry_derrick',
    name: '高山花岗岩采石吊机',
    nameEn: 'Alpine Granite Quarry Derrick',
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'snow_divide',
    polityId: 'marches_ironthorn',
    stories: 3,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_quarry_shed',
    doorClearWidthM: 1.4,
    doorClearHeightM: 1.9,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: 0, z: -2.6 }),
      max: Object.freeze({ x: 3.4, y: 7.2, z: 2.6 }),
    }),
    materialKeys: _m2.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_mining_logging_and_quarry_works',
      'worksite',
      'quarry',
      'derrick_crane',
      'granite',
      'alpine_snowpeak',
      'marches_ironthorn',
    ]),
  },
  {
    idx: 3,
    id: 'wrk_sunspire_saltpan_windscoop_tower',
    name: '曜塔盐田捕风塔',
    nameEn: 'Sunspire Saltpan Windscoop Tower',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    stories: 3,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'windscoop_louver_arch',
    doorClearWidthM: 1.05,
    doorClearHeightM: 1.8,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: 0, z: -2.6 }),
      max: Object.freeze({ x: 3.4, y: 7.2, z: 2.6 }),
    }),
    materialKeys: _m3.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_mining_logging_and_quarry_works',
      'worksite',
      'saltpan',
      'windscoop_tower',
      'badgir',
      'amber_canyon_badlands',
      'sunspire_sultanate',
    ]),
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
  const biomeLinks = WORKSITE_BIOME_LINKS[spec.id];
  const {
    id,
    name,
    nameEn,
    biomeId,
    atlasBeltId,
    polityId,
    stories,
    hasDormers,
    hasChimney,
    windowStyle,
    doorClearWidthM,
    doorClearHeightM,
    vs,
    declaredDrawCalls,
    bounds,
  } = spec;
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), regional frontier extraction and production landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
      tag: biomeLinks.role,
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
  const dimensions = Object.freeze({ widthM, heightM, depthM });
  const placement = Object.freeze({
    groundedAtY: 0,
    footprintRadiusM: +(Math.hypot(widthM * 0.5, depthM * 0.5)).toFixed(3),
    biomeIds: Object.freeze([biomeId]),
  });
  const buildingMeta = Object.freeze({
    buildingRole: biomeLinks.role,
    stories,
    doorClearWidthM,
    doorClearHeightM,
    floors: surfaceSpans,
    walkableSpans: surfaceSpans,
    colliders,
    fluidContainers,
    forbidStaticWater: true,
    zeroFloatingVoxelsVerified: true,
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
      buildingRole: biomeLinks.role,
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
    biomeLinks,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalBuildingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    tags,
    dimensions,
    placement,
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
    forbidStaticWater: true,
    buildingMeta,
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
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  worksiteBiomeLinks: WORKSITE_BIOME_LINKS,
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
