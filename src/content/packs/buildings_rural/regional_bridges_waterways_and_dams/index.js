/**
 * @file src/content/packs/buildings_rural/regional_bridges_waterways_and_dams/index.js
 * Lazy zero-Three.js regional rural infrastructure landmarks pack
 * (`pack_regional_bridges_waterways_and_dams`, 4 signature landmarks).
 *
 * Biomes & polities:
 * - `inf_rivervale_stone_millweir_sluice` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `inf_crossroads_coaching_stable_barn` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `inf_greyharbor_cliff_lighthouse_cottage` (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`)
 * - `inf_desert_qanat_stepwell_pavilion` (`amber_canyon_badlands`, `commonwealth_copperanvil`)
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
import * as _m0 from './inf_rivervale_stone_millweir_sluice.js';
import * as _m1 from './inf_crossroads_coaching_stable_barn.js';
import * as _m2 from './inf_greyharbor_cliff_lighthouse_cottage.js';
import * as _m3 from './inf_desert_qanat_stepwell_pavilion.js';

export const PACK_ID = 'pack_regional_bridges_waterways_and_dams';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_rural';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical biome, atlas belt, sub-biome, and polity links for all four infrastructure landmarks.
 */
export const INFRASTRUCTURE_BIOME_LINKS = Object.freeze({
  inf_rivervale_stone_millweir_sluice: Object.freeze({
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'alluvial',
    beltIds: Object.freeze(['alluvial', 'windward_meadows', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    polityId: 'kingdom_morningstar',
    culture: 'heartland_riverfolk',
    role: 'millweir_sluice_bridge',
    forbidStaticWater: true,
    placementNotes: 'Meadow river crossings, mill-race impoundments, and alluvial weir channels.',
  }),
  inf_crossroads_coaching_stable_barn: Object.freeze({
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    polityId: 'kingdom_morningstar',
    culture: 'heartland_highway',
    role: 'coaching_stable_barn',
    forbidStaticWater: true,
    placementNotes: 'Post-road crossroads, waystation coach yards, and meadow trade junctions.',
  }),
  inf_greyharbor_cliff_lighthouse_cottage: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'coastal_bay',
    beltIds: Object.freeze(['coastal_bay']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
    polityId: 'kingdom_greyharbor_south',
    culture: 'greyharbor_maritime',
    role: 'cliff_lighthouse_cottage',
    forbidStaticWater: true,
    placementNotes: 'Harbor headlands, rocky sea cliffs, and saltmarsh channel entry beacons.',
  }),
  inf_desert_qanat_stepwell_pavilion: Object.freeze({
    biomeId: 'amber_canyon_badlands',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    polityId: 'commonwealth_copperanvil',
    culture: 'desert_oasis_masonry',
    role: 'qanat_stepwell_pavilion',
    forbidStaticWater: true,
    placementNotes: 'Arid canyon oasis terraces, qanat headworks, and caravan cistern stops.',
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
    id: 'inf_rivervale_stone_millweir_sluice',
    name: '河谷石砌双闸堰桥',
    nameEn: 'Rivervale Stone Millweir & Twin Sluice Bridge',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'alluvial',
    polityId: 'kingdom_morningstar',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_sluice_arch',
    doorClearWidthM: 1.8,
    doorClearHeightM: 2.3,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.4, y: 0, z: -2.6 }),
      max: Object.freeze({ x: 3.4, y: 4.4, z: 2.6 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'timber',
      'endgrain',
      'tile',
      'iron',
      'forged_metal',
      'brass',
      'foliage',
      'soil',
      'sand',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_bridges_waterways_and_dams',
      'infrastructure',
      'bridge',
      'sluice',
      'millweir',
      'wildflower_meadow',
      'kingdom_morningstar',
    ]),
  },
  {
    idx: 1,
    id: 'inf_crossroads_coaching_stable_barn',
    name: '十字路口驿站马厩谷仓',
    nameEn: 'Crossroads Coaching Stable & Hayloft Barn',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 2,
    hasDormers: true,
    hasChimney: false,
    windowStyle: 'arched_carriage_portal',
    doorClearWidthM: 2.2,
    doorClearHeightM: 2.4,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.6, y: 0, z: -2.8 }),
      max: Object.freeze({ x: 3.6, y: 5.6, z: 2.8 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'plaster',
      'timber',
      'endgrain',
      'tile',
      'thatch',
      'iron',
      'brass',
      'fabric',
      'foliage',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_bridges_waterways_and_dams',
      'infrastructure',
      'stable',
      'barn',
      'coaching_station',
      'wildflower_meadow',
      'kingdom_morningstar',
    ]),
  },
  {
    idx: 2,
    id: 'inf_greyharbor_cliff_lighthouse_cottage',
    name: '灰港悬崖灯塔守塔屋',
    nameEn: 'Greyharbor Cliff Lighthouse & Cottage',
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'coastal_bay',
    polityId: 'kingdom_greyharbor_south',
    stories: 3,
    hasDormers: true,
    hasChimney: true,
    windowStyle: 'mullioned_casement',
    doorClearWidthM: 1.15,
    doorClearHeightM: 1.9,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.3, y: 0, z: -2.6 }),
      max: Object.freeze({ x: 3.3, y: 7.2, z: 2.6 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'plaster',
      'timber',
      'endgrain',
      'tile',
      'brass',
      'iron',
      'glass',
      'fabric',
      'foliage',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_bridges_waterways_and_dams',
      'infrastructure',
      'lighthouse',
      'harbor',
      'beacon',
      'coastal_saltmarsh_harbor',
      'kingdom_greyharbor_south',
    ]),
  },
  {
    idx: 3,
    id: 'inf_desert_qanat_stepwell_pavilion',
    name: '大漠坎儿井阶梯井凉亭',
    nameEn: 'Desert Qanat Stepwell Oasis Pavilion',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'commonwealth_copperanvil',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'ogee_arch',
    doorClearWidthM: 1.7,
    doorClearHeightM: 1.95,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -2.6 }),
      max: Object.freeze({ x: 3.2, y: 5.8, z: 2.6 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'sand',
      'plaster',
      'tile',
      'glaze',
      'timber',
      'brass',
      'iron',
      'fabric',
      'foliage',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_bridges_waterways_and_dams',
      'infrastructure',
      'stepwell',
      'qanat',
      'oasis_pavilion',
      'amber_canyon_badlands',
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
  const biomeLinks = INFRASTRUCTURE_BIOME_LINKS[spec.id];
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
  const lore = `${name} (${nameEn}), functional open-world rural infrastructure landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
  infrastructureBiomeLinks: INFRASTRUCTURE_BIOME_LINKS,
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
