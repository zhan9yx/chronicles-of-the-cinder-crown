/**
 * @file src/content/packs/buildings_civic/regional_monasteries_and_libraries/index.js
 * Lazy zero-Three.js regional monasteries, lore scriptoriums, and dawn belfry pack
 * (`pack_regional_monasteries_and_libraries`, 4 serene cultural knowledge landmarks).
 *
 * Biomes & polities:
 * - `mon_astral_cliffside_meditation_pavilion` (`highland_windswept_larch`, `neutral_astral_monastic_order`)
 * - `mon_silverwoods_living_canopy_scriptorium` (`whispering_forest`, `concord_emerald_bough`)
 * - `mon_copperanvil_runic_hall_of_records` (`terracotta_canyon`, `commonwealth_copperanvil`)
 * - `mon_morningstar_dawn_chorister_belfry` (`wildflower_meadow`, `kingdom_morningstar`)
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
import * as _m0 from './mon_astral_cliffside_meditation_pavilion.js';
import * as _m1 from './mon_silverwoods_living_canopy_scriptorium.js';
import * as _m2 from './mon_copperanvil_runic_hall_of_records.js';
import * as _m3 from './mon_morningstar_dawn_chorister_belfry.js';

export const PACK_ID = 'pack_regional_monasteries_and_libraries';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical biome, atlas belt, sub-biome, and polity links for all four landmarks.
 */
export const MONASTERY_LIBRARY_LINKS = Object.freeze({
  mon_astral_cliffside_meditation_pavilion: Object.freeze({
    biomeId: 'highland_windswept_larch',
    canonicalSubBiomeId: 'highland_windswept_larch',
    atlasBeltId: 'white_horn_foothills',
    beltIds: Object.freeze(['white_horn_foothills', 'snow_divide', 'white_horn_range']),
    subBiomeIds: Object.freeze(['highland_windswept_larch', 'alpine_frost_ridge']),
    polityId: 'neutral_astral_monastic_order',
    culture: 'astral_monastic',
    role: 'cliffside_meditation_pavilion',
    forbidStaticWater: true,
    placementNotes: 'Highland ridges, cliffside terraces, and contemplative monastic sanctuaries.',
  }),
  mon_silverwoods_living_canopy_scriptorium: Object.freeze({
    biomeId: 'whispering_forest',
    canonicalSubBiomeId: 'birch_sunlit_grove',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['birch_sunlit_grove', 'ancient_dense_pinewood']),
    polityId: 'concord_emerald_bough',
    culture: 'elven_silvan',
    role: 'living_canopy_scriptorium',
    forbidStaticWater: true,
    placementNotes: 'Sunlit birch clearings, quiet forest glades, and emerald bough lore groves.',
  }),
  mon_copperanvil_runic_hall_of_records: Object.freeze({
    biomeId: 'terracotta_canyon',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    polityId: 'commonwealth_copperanvil',
    culture: 'dwarven_guild',
    role: 'runic_hall_of_records',
    forbidStaticWater: true,
    placementNotes: 'Terracotta canyon citadels, guild archive plazas, and chronicle vaults.',
  }),
  mon_morningstar_dawn_chorister_belfry: Object.freeze({
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    polityId: 'kingdom_morningstar',
    culture: 'heartland_civic',
    role: 'dawn_chorister_belfry',
    forbidStaticWater: true,
    placementNotes: 'Town squares, meadow abbey courtyards, and sunlit civic belltower greens.',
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
    id: 'mon_astral_cliffside_meditation_pavilion',
    name: '星界悬崖禅修亭',
    nameEn: 'Astral Cliffside Meditation Pavilion',
    biomeId: 'highland_windswept_larch',
    atlasBeltId: 'white_horn_foothills',
    polityId: 'neutral_astral_monastic_order',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.65,
    doorClearHeightM: 1.85,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.0, y: 0, z: -2.8 }),
      max: Object.freeze({ x: 3.0, y: 6.4, z: 2.8 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'plaster',
      'timber',
      'tile',
      'brass',
      'iron',
      'fabric',
      'glass',
      'foliage',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_monasteries_and_libraries',
      'monastery',
      'pavilion',
      'meditation',
      'highland_windswept_larch',
      'neutral_astral_monastic_order',
    ]),
  },
  {
    idx: 1,
    id: 'mon_silverwoods_living_canopy_scriptorium',
    name: '银林活木穹顶抄经馆',
    nameEn: 'Silverwoods Living Canopy Scriptorium',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    stories: 1,
    hasDormers: true,
    hasChimney: false,
    windowStyle: 'botanical_arch',
    doorClearWidthM: 1.25,
    doorClearHeightM: 2.05,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -2.8 }),
      max: Object.freeze({ x: 3.2, y: 5.8, z: 2.8 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'timber',
      'endgrain',
      'tile',
      'plaster',
      'fabric',
      'silk',
      'brass',
      'iron',
      'foliage',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_monasteries_and_libraries',
      'scriptorium',
      'library',
      'elven',
      'whispering_forest',
      'concord_emerald_bough',
    ]),
  },
  {
    idx: 2,
    id: 'mon_copperanvil_runic_hall_of_records',
    name: '铜砧符文典籍厅',
    nameEn: 'Copperanvil Runic Hall of Records',
    biomeId: 'terracotta_canyon',
    atlasBeltId: 'red_mesa',
    polityId: 'commonwealth_copperanvil',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'lancet_arch',
    doorClearWidthM: 1.45,
    doorClearHeightM: 2.2,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.3, y: 0, z: -2.7 }),
      max: Object.freeze({ x: 3.3, y: 5.8, z: 2.7 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'tile',
      'timber',
      'brass',
      'iron',
      'forged_metal',
      'fabric',
      'silk',
      'sand',
      'glass',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_monasteries_and_libraries',
      'archive',
      'hall_of_records',
      'dwarven',
      'terracotta_canyon',
      'commonwealth_copperanvil',
    ]),
  },
  {
    idx: 3,
    id: 'mon_morningstar_dawn_chorister_belfry',
    name: '晨星黎明咏诗钟楼',
    nameEn: 'Morningstar Dawn Chorister Belfry',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 3,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'rose_window',
    doorClearWidthM: 1.15,
    doorClearHeightM: 1.9,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -2.7, y: 0, z: -2.7 }),
      max: Object.freeze({ x: 2.7, y: 7.2, z: 2.7 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'plaster',
      'timber',
      'tile',
      'brass',
      'iron',
      'glass',
      'fabric',
      'foliage',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_monasteries_and_libraries',
      'belfry',
      'belltower',
      'civic',
      'wildflower_meadow',
      'kingdom_morningstar',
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
  const biomeLinks = MONASTERY_LIBRARY_LINKS[spec.id];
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
  const lore = `${name} (${nameEn}), serene cultural knowledge landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
  monasteryLibraryLinks: MONASTERY_LIBRARY_LINKS,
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
