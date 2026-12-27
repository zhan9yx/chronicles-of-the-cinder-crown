/**
 * @file src/content/packs/buildings_civic/regional_castles_and_keeps/index.js
 * Lazy zero-Three.js regional bastion keeps and faction citadel towers pack
 * (`pack_regional_castles_and_keeps`, 4 iconic capital/border fortress landmarks).
 *
 * Biomes & polities:
 * - `kst_morningstar_dawn_knight_bastion` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `kst_ironthorn_blackstone_border_keep` (`alpine_snowpeak`, `marches_ironthorn`)
 * - `kst_silverwoods_starspire_elven_citadel` (`whispering_forest`, `concord_emerald_bough`)
 * - `kst_greyharbor_admiralty_sea_fort` (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`)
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
import * as _m0 from './kst_morningstar_dawn_knight_bastion.js';
import * as _m1 from './kst_ironthorn_blackstone_border_keep.js';
import * as _m2 from './kst_silverwoods_starspire_elven_citadel.js';
import * as _m3 from './kst_greyharbor_admiralty_sea_fort.js';

export const PACK_ID = 'pack_regional_castles_and_keeps';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical biome, atlas belt, sub-biome, and polity links for all four keeps.
 */
export const CASTLE_KEEP_LINKS = Object.freeze({
  kst_morningstar_dawn_knight_bastion: Object.freeze({
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    polityId: 'kingdom_morningstar',
    culture: 'heartland_civic',
    role: 'dawn_knight_bastion_keep',
    forbidStaticWater: true,
    placementNotes: 'Meadow royal approaches, sunlit town citadels, and noble knightly bastion hills.',
  }),
  kst_ironthorn_blackstone_border_keep: Object.freeze({
    biomeId: 'alpine_snowpeak',
    canonicalSubBiomeId: 'alpine_frost_ridge',
    atlasBeltId: 'white_horn_range',
    beltIds: Object.freeze(['white_horn_range', 'snow_divide', 'white_horn_foothills']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
    polityId: 'marches_ironthorn',
    culture: 'ironthorn_march',
    role: 'blackstone_border_keep',
    forbidStaticWater: true,
    placementNotes: 'High alpine ridges, northern border passes, and windswept crag strongholds.',
  }),
  kst_silverwoods_starspire_elven_citadel: Object.freeze({
    biomeId: 'whispering_forest',
    canonicalSubBiomeId: 'birch_sunlit_grove',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['birch_sunlit_grove', 'ancient_dense_pinewood']),
    polityId: 'concord_emerald_bough',
    culture: 'elven_silvan',
    role: 'starspire_elven_citadel',
    forbidStaticWater: true,
    placementNotes: 'Sunlit birch ridges, emerald forest clearings, and sacred elven sanctuary hills.',
  }),
  kst_greyharbor_admiralty_sea_fort: Object.freeze({
    biomeId: 'coastal_saltmarsh_harbor',
    canonicalSubBiomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    beltIds: Object.freeze(['eastmere_lowlands', 'mist_marsh']),
    subBiomeIds: Object.freeze(['coastal_saltmarsh_harbor', 'mistfen_willow_mire']),
    polityId: 'kingdom_greyharbor_south',
    culture: 'maritime_admiralty',
    role: 'admiralty_sea_fort',
    forbidStaticWater: true,
    placementNotes: 'Dry harbor headlands, breakwater jetties, and admiralty coastal channel mouths.',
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
    id: 'kst_morningstar_dawn_knight_bastion',
    name: '晨星黎明骑士堡垒',
    nameEn: 'Morningstar Dawn Knight Bastion',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 3,
    hasDormers: false,
    hasChimney: true,
    windowStyle: 'lancet_arch',
    doorClearWidthM: 1.4,
    doorClearHeightM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.5, y: 0, z: -3.2 }),
      max: Object.freeze({ x: 3.5, y: 7.4, z: 3.2 }),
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
      'silk',
      'foliage',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_castles_and_keeps',
      'castle',
      'keep',
      'bastion',
      'wildflower_meadow',
      'kingdom_morningstar',
    ]),
  },
  {
    idx: 1,
    id: 'kst_ironthorn_blackstone_border_keep',
    name: '铁棘黑石边境要塞',
    nameEn: 'Ironthorn Blackstone Border Keep',
    biomeId: 'alpine_snowpeak',
    atlasBeltId: 'white_horn_range',
    polityId: 'marches_ironthorn',
    stories: 3,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'lancet_arch',
    doorClearWidthM: 1.4,
    doorClearHeightM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.5, y: 0, z: -3.2 }),
      max: Object.freeze({ x: 3.5, y: 7.2, z: 3.2 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'timber',
      'tile',
      'iron',
      'forged_metal',
      'brass',
      'fabric',
      'snow',
      'ice',
      'foliage',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_castles_and_keeps',
      'castle',
      'keep',
      'border_fort',
      'alpine_snowpeak',
      'marches_ironthorn',
    ]),
  },
  {
    idx: 2,
    id: 'kst_silverwoods_starspire_elven_citadel',
    name: '银林星尖精灵要塞',
    nameEn: 'Silverwoods Starspire Elven Citadel',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    stories: 3,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'botanical_arch',
    doorClearWidthM: 1.4,
    doorClearHeightM: 2.1,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.3, y: 0, z: -3.2 }),
      max: Object.freeze({ x: 3.3, y: 7.6, z: 3.2 }),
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
      'silk',
      'foliage',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_castles_and_keeps',
      'castle',
      'citadel',
      'elven',
      'whispering_forest',
      'concord_emerald_bough',
    ]),
  },
  {
    idx: 3,
    id: 'kst_greyharbor_admiralty_sea_fort',
    name: '灰港海军部海防要塞',
    nameEn: 'Greyharbor Admiralty Sea Fort',
    biomeId: 'coastal_saltmarsh_harbor',
    atlasBeltId: 'eastmere_lowlands',
    polityId: 'kingdom_greyharbor_south',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'lancet_arch',
    doorClearWidthM: 1.4,
    doorClearHeightM: 2.0,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.5, y: 0, z: -3.2 }),
      max: Object.freeze({ x: 3.5, y: 6.8, z: 3.2 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'timber',
      'tile',
      'brass',
      'iron',
      'forged_metal',
      'glass',
      'fabric',
      'silk',
      'foliage',
      'emissive_rune',
    ]),
    tags: Object.freeze([
      'regional_castles_and_keeps',
      'castle',
      'sea_fort',
      'admiralty',
      'coastal_saltmarsh_harbor',
      'kingdom_greyharbor_south',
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
  const biomeLinks = CASTLE_KEEP_LINKS[spec.id];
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
  const lore = `${name} (${nameEn}), heroic regional bastion keep landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
  castleKeepLinks: CASTLE_KEEP_LINKS,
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
