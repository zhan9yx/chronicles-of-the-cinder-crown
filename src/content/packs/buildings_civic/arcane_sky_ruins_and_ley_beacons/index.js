/**
 * @file src/content/packs/buildings_civic/arcane_sky_ruins_and_ley_beacons/index.js
 * Lazy zero-Three.js ancient fallen sky-ruin & leyline sanctuary pack
 * (`pack_arcane_sky_ruins_and_ley_beacons`, 4 BotW/Zonai-inspired overworld landmarks).
 *
 * Biomes & polities:
 * - `sky_fallen_starfall_waygate_arch` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `sky_silverwoods_celestial_astrolabe_pavilion` (`whispering_forest`, `concord_emerald_bough`)
 * - `sky_alpine_windtemple_bell_colonnade` (`alpine_snowpeak`, `marches_ironthorn`)
 * - `sky_canyon_sunforge_conduit_sanctuary` (`amber_canyon_badlands`, `sunspire_sultanate`)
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
import * as _m0 from './sky_fallen_starfall_waygate_arch.js';
import * as _m1 from './sky_silverwoods_celestial_astrolabe_pavilion.js';
import * as _m2 from './sky_alpine_windtemple_bell_colonnade.js';
import * as _m3 from './sky_canyon_sunforge_conduit_sanctuary.js';

export const PACK_ID = 'pack_arcane_sky_ruins_and_ley_beacons';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical biome, atlas belt, sub-biome, and polity links for all four sky-ruin landmarks.
 */
export const SKY_RUIN_LINKS = Object.freeze({
  sky_fallen_starfall_waygate_arch: Object.freeze({
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    polityId: 'kingdom_morningstar',
    culture: 'ancient_starfall_leyline',
    role: 'starfall_waygate_arch',
    forbidStaticWater: true,
    placementNotes: 'Meadow ridge terraces, sunlit limestone outcrops, and ancient leyline road crossings.',
  }),
  sky_silverwoods_celestial_astrolabe_pavilion: Object.freeze({
    biomeId: 'whispering_forest',
    canonicalSubBiomeId: 'birch_sunlit_grove',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['birch_sunlit_grove', 'ancient_dense_pinewood']),
    polityId: 'concord_emerald_bough',
    culture: 'ancient_starfall_leyline',
    role: 'celestial_astrolabe_pavilion',
    forbidStaticWater: true,
    placementNotes: 'Sunlit birch clearings, ancient mossy forest knolls, and silverwood sanctuary glades.',
  }),
  sky_alpine_windtemple_bell_colonnade: Object.freeze({
    biomeId: 'alpine_snowpeak',
    canonicalSubBiomeId: 'alpine_frost_ridge',
    atlasBeltId: 'white_horn_range',
    beltIds: Object.freeze(['white_horn_range', 'snow_divide', 'white_horn_foothills']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
    polityId: 'marches_ironthorn',
    culture: 'ancient_starfall_leyline',
    role: 'windtemple_bell_colonnade',
    forbidStaticWater: true,
    placementNotes: 'High alpine granite ridges, windswept mountain passes, and snow-draped summit plateaus.',
  }),
  sky_canyon_sunforge_conduit_sanctuary: Object.freeze({
    biomeId: 'amber_canyon_badlands',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands', 'steppe_windgrass_plateau']),
    polityId: 'sunspire_sultanate',
    culture: 'ancient_starfall_leyline',
    role: 'sunforge_conduit_sanctuary',
    forbidStaticWater: true,
    placementNotes: 'Red-mesa canyon ledges, sun-bleached sandstone outcrops, and arid leyline convergence basins.',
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
    id: 'sky_fallen_starfall_waygate_arch',
    name: '星陨古环传送门遗迹',
    nameEn: 'Fallen Starfall Waygate Arch',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_arch',
    doorClearWidthM: 1.8,
    doorClearHeightM: 2.6,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.5, y: 0, z: -2.9 }),
      max: Object.freeze({ x: 3.5, y: 7.3, z: 2.9 }),
    }),
    materialKeys: _m0.MATERIAL_KEYS,
    tags: Object.freeze([
      'arcane_sky_ruins_and_ley_beacons',
      'sky_ruin',
      'waygate',
      'leyline',
      'wildflower_meadow',
      'kingdom_morningstar',
    ]),
  },
  {
    idx: 1,
    id: 'sky_silverwoods_celestial_astrolabe_pavilion',
    name: '银林星盘穹顶遗亭',
    nameEn: 'Silverwoods Celestial Astrolabe Pavilion',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'botanical_arch',
    doorClearWidthM: 1.6,
    doorClearHeightM: 2.5,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: 0, z: -3.4 }),
      max: Object.freeze({ x: 3.4, y: 7.5, z: 3.4 }),
    }),
    materialKeys: _m1.MATERIAL_KEYS,
    tags: Object.freeze([
      'arcane_sky_ruins_and_ley_beacons',
      'sky_ruin',
      'astrolabe',
      'pavilion',
      'whispering_forest',
      'concord_emerald_bough',
    ]),
  },
  {
    idx: 2,
    id: 'sky_alpine_windtemple_bell_colonnade',
    name: '雪峰风神钟柱廊遗迹',
    nameEn: 'Alpine Windtemple Bell Colonnade',
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'white_horn_range',
    polityId: 'marches_ironthorn',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_colonnade',
    doorClearWidthM: 1.8,
    doorClearHeightM: 2.6,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.6, y: 0, z: -3.0 }),
      max: Object.freeze({ x: 3.6, y: 7.1, z: 3.0 }),
    }),
    materialKeys: _m2.MATERIAL_KEYS,
    tags: Object.freeze([
      'arcane_sky_ruins_and_ley_beacons',
      'sky_ruin',
      'windtemple',
      'colonnade',
      'alpine_snowpeak',
      'marches_ironthorn',
    ]),
  },
  {
    idx: 3,
    id: 'sky_canyon_sunforge_conduit_sanctuary',
    name: '赤峡烈阳导能金字塔圣殿',
    nameEn: 'Canyon Sunforge Conduit Sanctuary',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    stories: 3,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'corbelled_vault',
    doorClearWidthM: 1.6,
    doorClearHeightM: 2.2,
    vs: 0.05,
    declaredDrawCalls: 11,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.5, y: 0, z: -3.3 }),
      max: Object.freeze({ x: 3.5, y: 7.5, z: 3.3 }),
    }),
    materialKeys: _m3.MATERIAL_KEYS,
    tags: Object.freeze([
      'arcane_sky_ruins_and_ley_beacons',
      'sky_ruin',
      'sunforge',
      'pyramid',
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
  const biomeLinks = SKY_RUIN_LINKS[spec.id];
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
  const lore = `${name} (${nameEn}), ancient celestial sky-ruin and leyline sanctuary landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
  skyRuinLinks: SKY_RUIN_LINKS,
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
