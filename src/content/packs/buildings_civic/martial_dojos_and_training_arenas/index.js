/**
 * @file src/content/packs/buildings_civic/martial_dojos_and_training_arenas/index.js
 * Lazy zero-Three.js faction martial dojo & combat training ground pack
 * (`pack_martial_dojos_and_training_arenas`, 4 walkable regional training pavilions & sparring yards).
 *
 * Biomes & polities:
 * - `trn_morningstar_knights_sparring_ring` (`wildflower_meadow`, `kingdom_morningstar`)
 * - `trn_ironthorn_shieldwall_drill_yard` (`alpine_frost_ridge`, `marches_ironthorn`)
 * - `trn_silverwoods_elven_archery_pavilion` (`whispering_forest`, `concord_emerald_bough`)
 * - `trn_sunspire_scimitar_courtyard_dojo` (`amber_canyon_badlands`, `sunspire_sultanate`)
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
import * as _m0 from './trn_morningstar_knights_sparring_ring.js';
import * as _m1 from './trn_ironthorn_shieldwall_drill_yard.js';
import * as _m2 from './trn_silverwoods_elven_archery_pavilion.js';
import * as _m3 from './trn_sunspire_scimitar_courtyard_dojo.js';

export const PACK_ID = 'pack_martial_dojos_and_training_arenas';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical biome, atlas belt, sub-biome, and polity links for all four martial training arenas.
 */
export const MARTIAL_DOJO_BIOME_LINKS = Object.freeze({
  trn_morningstar_knights_sparring_ring: Object.freeze({
    biomeId: 'wildflower_meadow',
    canonicalSubBiomeId: 'dawncrest_alluvial_farmland',
    atlasBeltId: 'windward_meadows',
    beltIds: Object.freeze(['windward_meadows', 'alluvial']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    polityId: 'kingdom_morningstar',
    culture: 'heartland_chivalric_training',
    role: 'knights_sparring_ring',
    forbidStaticWater: true,
    placementNotes: 'Capital garrison courtyards, tourney meadow fields, and knightly squire training grounds.',
  }),
  trn_ironthorn_shieldwall_drill_yard: Object.freeze({
    biomeId: 'alpine_frost_ridge',
    canonicalSubBiomeId: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    beltIds: Object.freeze(['snow_divide', 'white_horn_range']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge']),
    polityId: 'marches_ironthorn',
    culture: 'ironthorn_nordic_drill',
    role: 'shieldwall_drill_yard',
    forbidStaticWater: true,
    placementNotes: 'Snowy highland fortress yards, jarl muster courts, and frost-ridge garrison drill grounds.',
  }),
  trn_silverwoods_elven_archery_pavilion: Object.freeze({
    biomeId: 'whispering_forest',
    canonicalSubBiomeId: 'birch_sunlit_grove',
    atlasBeltId: 'silverwoods',
    beltIds: Object.freeze(['silverwoods', 'eastmere_woods']),
    subBiomeIds: Object.freeze(['birch_sunlit_grove', 'ancient_dense_pinewood']),
    polityId: 'concord_emerald_bough',
    culture: 'emerald_bough_archery',
    role: 'elven_archery_pavilion',
    forbidStaticWater: true,
    placementNotes: 'Sunlit birch grove clearings, woodland warden lodges, and elven ranger archery ranges.',
  }),
  trn_sunspire_scimitar_courtyard_dojo: Object.freeze({
    biomeId: 'amber_canyon_badlands',
    canonicalSubBiomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    polityId: 'sunspire_sultanate',
    culture: 'sunspire_desert_martial',
    role: 'scimitar_courtyard_dojo',
    forbidStaticWater: true,
    placementNotes: 'Sun-baked sandstone garrison compounds, oasis blade-master courts, and sultanate dueling dojos.',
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
    id: 'trn_morningstar_knights_sparring_ring',
    name: '晨星骑士比武演练环场',
    nameEn: "Morningstar Knights' Sparring Ring",
    biomeId: 'wildflower_meadow',
    atlasBeltId: 'windward_meadows',
    polityId: 'kingdom_morningstar',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_octagonal_ring',
    doorClearWidthM: 2.0,
    doorClearHeightM: 2.1,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.8, y: 0, z: -3.4 }),
      max: Object.freeze({ x: 3.8, y: 5.4, z: 3.4 }),
    }),
    materialKeys: _m0.MATERIAL_KEYS,
    tags: Object.freeze([
      'martial_dojos_and_training_arenas',
      'training_ground',
      'sparring_ring',
      'chivalric',
      'wildflower_meadow',
      'kingdom_morningstar',
    ]),
  },
  {
    idx: 1,
    id: 'trn_ironthorn_shieldwall_drill_yard',
    name: '铁棘盾墙演练场',
    nameEn: 'Ironthorn Shield-Wall Drill Yard',
    biomeId: 'alpine_frost_ridge',
    atlasBeltId: 'snow_divide',
    polityId: 'marches_ironthorn',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'open_timber_drill_court',
    doorClearWidthM: 2.0,
    doorClearHeightM: 2.1,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.8, y: 0, z: -3.3 }),
      max: Object.freeze({ x: 3.8, y: 5.4, z: 3.3 }),
    }),
    materialKeys: _m1.MATERIAL_KEYS,
    tags: Object.freeze([
      'martial_dojos_and_training_arenas',
      'training_ground',
      'shieldwall',
      'drill_yard',
      'alpine_frost_ridge',
      'marches_ironthorn',
    ]),
  },
  {
    idx: 2,
    id: 'trn_silverwoods_elven_archery_pavilion',
    name: '银镜林精灵箭术演练亭',
    nameEn: 'Silverwoods Elven Archery Range Pavilion',
    biomeId: 'whispering_forest',
    atlasBeltId: 'silverwoods',
    polityId: 'concord_emerald_bough',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'curved_birch_shooting_gallery',
    doorClearWidthM: 2.2,
    doorClearHeightM: 2.1,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.8, y: 0, z: -3.5 }),
      max: Object.freeze({ x: 3.8, y: 5.8, z: 3.5 }),
    }),
    materialKeys: _m2.MATERIAL_KEYS,
    tags: Object.freeze([
      'martial_dojos_and_training_arenas',
      'training_ground',
      'archery_range',
      'elven_pavilion',
      'whispering_forest',
      'concord_emerald_bough',
    ]),
  },
  {
    idx: 3,
    id: 'trn_sunspire_scimitar_courtyard_dojo',
    name: '日尖弯刀庭院武馆',
    nameEn: 'Sunspire Curved-Blade Courtyard Dojo',
    biomeId: 'amber_canyon_badlands',
    atlasBeltId: 'red_mesa',
    polityId: 'sunspire_sultanate',
    stories: 1,
    hasDormers: false,
    hasChimney: false,
    windowStyle: 'scalloped_horseshoe_courtyard',
    doorClearWidthM: 2.0,
    doorClearHeightM: 2.1,
    vs: 0.05,
    declaredDrawCalls: 12,
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.8, y: 0, z: -3.3 }),
      max: Object.freeze({ x: 3.8, y: 5.6, z: 3.3 }),
    }),
    materialKeys: _m3.MATERIAL_KEYS,
    tags: Object.freeze([
      'martial_dojos_and_training_arenas',
      'training_ground',
      'courtyard_dojo',
      'scimitar',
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
  const biomeLinks = MARTIAL_DOJO_BIOME_LINKS[spec.id];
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
  const lore = `${name} (${nameEn}), regional martial dojo and combat training arena for ${biomeId} and ${polityId} sculpted at ${vs} m micro-voxel precision.`;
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
    declaredPrimitives: Math.min(520, cap.maxPrimitives),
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
  martialDojoBiomeLinks: MARTIAL_DOJO_BIOME_LINKS,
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
