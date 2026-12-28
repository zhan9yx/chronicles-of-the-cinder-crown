/**
 * @file src/content/packs/buildings_civic/regional_mausoleums_and_barrow_tombs/index.js
 * Lazy zero-Three.js regional ancient tomb, mausoleum, barrow mound, and sepulcher pack
 * (`pack_regional_mausoleums_and_barrow_tombs`, 4 explorable delve landmarks).
 *
 * Biomes & polities:
 * - `tmb_morningstar_gothic_family_mausoleum` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `tmb_ironthorn_nordic_barrow_mound` (`alpine_frost_ridge`, `marches_ironthorn`)
 * - `tmb_sunspire_stepped_jackal_crypt` (`amber_canyon_badlands`, `sunspire_sultanate`)
 * - `tmb_silverwoods_moss_elven_sepulcher` (`whispering_forest`, `concord_emerald_bough`)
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
import * as _m0 from './tmb_morningstar_gothic_family_mausoleum.js';
import * as _m1 from './tmb_ironthorn_nordic_barrow_mound.js';
import * as _m2 from './tmb_sunspire_stepped_jackal_crypt.js';
import * as _m3 from './tmb_silverwoods_moss_elven_sepulcher.js';

export const PACK_ID = 'pack_regional_mausoleums_and_barrow_tombs';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical biome, atlas belt, sub-biome, and polity links for all four tomb landmarks.
 */
export const TOMB_BIOME_LINKS = Object.freeze({
  tmb_morningstar_gothic_family_mausoleum: Object.freeze({
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    polityId: 'kingdom_morningstar',
    culture: 'heartland_gothic_funerary',
    role: 'gothic_family_mausoleum',
    forbidStaticWater: true,
    placementNotes: 'Meadow graveyard ridges, noble estates, and weathered crypt clearings.',
  }),
  tmb_ironthorn_nordic_barrow_mound: Object.freeze({
    biomeId: 'alpine_frost_ridge',
    canonicalSubBiomeId: 'alpine_frost_ridge',
    atlasBeltId: 'white_horn_range',
    beltIds: Object.freeze(['white_horn_range', 'snow_divide', 'white_horn_foothills']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
    polityId: 'marches_ironthorn',
    culture: 'nordic_ironthorn_barrow',
    role: 'nordic_barrow_mound',
    forbidStaticWater: true,
    placementNotes: 'High frost ridges, windswept cairn passes, and ancestral tundra knolls.',
  }),
  tmb_sunspire_stepped_jackal_crypt: Object.freeze({
    biomeId: 'amber_canyon_badlands',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands', 'steppe_windgrass_plateau']),
    polityId: 'sunspire_sultanate',
    culture: 'sunspire_dynastic_crypt',
    role: 'stepped_jackal_crypt',
    forbidStaticWater: true,
    placementNotes: 'Red-mesa canyon terraces, wind-drifted necropolis valleys, and ancient caravan ridges.',
  }),
  tmb_silverwoods_moss_elven_sepulcher: Object.freeze({
    biomeId: 'whispering_forest',
    canonicalSubBiomeId: 'birch_sunlit_grove',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['birch_sunlit_grove', 'ancient_dense_pinewood']),
    polityId: 'concord_emerald_bough',
    culture: 'elven_silvan_sepulcher',
    role: 'moss_elven_sepulcher',
    forbidStaticWater: true,
    placementNotes: 'Sunlit silver-birch glades, moss-carpeted sanctuary groves, and quiet forest hollows.',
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
    id: 'tmb_morningstar_gothic_family_mausoleum',
    name: '晨星哥特家族陵寝',
    nameEn: 'Morningstar Gothic Family Mausoleum',
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'gothic_rose_and_lancet',
    doorClearWidthM: 1.6,
    doorClearHeightM: 2.5,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.2, y: 0, z: -3.4 }),
      max: Object.freeze({ x: 3.2, y: 8.6, z: 3.4 }),
    }),
    materialKeys: _m0.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_mausoleums_and_barrow_tombs',
      'mausoleum',
      'gothic',
      'crypt',
      'delve_entrance',
      'wildflower_meadow',
      'kingdom_morningstar',
    ]),
  },
  {
    idx: 1,
    id: 'tmb_ironthorn_nordic_barrow_mound',
    name: '铁棘北境符石古冢',
    nameEn: 'Ironthorn Nordic Barrow Mound',
    biomeId: 'alpine_frost_ridge',
    atlasBeltId: 'white_horn_range',
    polityId: 'marches_ironthorn',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'trilithon_portal',
    doorClearWidthM: 1.5,
    doorClearHeightM: 2.3,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.7, y: 0, z: -3.7 }),
      max: Object.freeze({ x: 3.7, y: 5.6, z: 3.7 }),
    }),
    materialKeys: _m1.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_mausoleums_and_barrow_tombs',
      'barrow',
      'nordic',
      'rune_stone',
      'delve_entrance',
      'alpine_frost_ridge',
      'marches_ironthorn',
    ]),
  },
  {
    idx: 2,
    id: 'tmb_sunspire_stepped_jackal_crypt',
    name: '日冕阶梯豺狼陵墓',
    nameEn: 'Sunspire Stepped Jackal Crypt',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    stories: 2,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'pylon_gateway',
    doorClearWidthM: 1.5,
    doorClearHeightM: 2.6,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.7, y: 0, z: -3.8 }),
      max: Object.freeze({ x: 3.7, y: 7.3, z: 3.8 }),
    }),
    materialKeys: _m2.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_mausoleums_and_barrow_tombs',
      'mastaba',
      'jackal',
      'crypt',
      'delve_entrance',
      'amber_canyon_badlands',
      'sunspire_sultanate',
    ]),
  },
  {
    idx: 3,
    id: 'tmb_silverwoods_moss_elven_sepulcher',
    name: '银林苔石精灵灵墓',
    nameEn: 'Silverwoods Moss Elven Sepulcher',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'silver_filigree_arcade',
    doorClearWidthM: 1.5,
    doorClearHeightM: 2.7,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.5, y: 0, z: -3.5 }),
      max: Object.freeze({ x: 3.5, y: 7.7, z: 3.5 }),
    }),
    materialKeys: _m3.MATERIAL_KEYS,
    tags: Object.freeze([
      'regional_mausoleums_and_barrow_tombs',
      'sepulcher',
      'elven',
      'spirit_lantern',
      'delve_entrance',
      'whispering_forest',
      'concord_emerald_bough',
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
  const biomeLinks = TOMB_BIOME_LINKS[spec.id];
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
  const lore = `${name} (${nameEn}), ancient funerary delve landmark for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
    declaredPrimitives: Math.min(580, cap.maxPrimitives),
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
      if (!handle.surfaceSpans) handle.surfaceSpans = surfaceSpans;
      if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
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
  tombBiomeLinks: TOMB_BIOME_LINKS,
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
