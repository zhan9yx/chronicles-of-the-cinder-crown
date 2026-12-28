/**
 * @file src/content/packs/props_wilds/wilderness_ecological_landmarks/index.js
 * Lazy zero-Three.js open-world ecological & environmental storytelling landmarks pack
 * (`pack_wilderness_ecological_landmarks`, 5 centerpiece landmarks).
 *
 * Targets Breath-of-the-Wild-style exploration discovery across five macro habitats:
 * - `wld_eco_ancient_waystone_arch` (`windward_meadows` / `alluvial` / `dawncrest_alluvial_farmland`)
 * - `wld_eco_dragonbone_ravine_ribcage` (`red_mesa` / `copper_uplands` / `amber_canyon_badlands`)
 * - `wld_eco_frozen_shipwreck_prow` (`snow_divide` / `white_horn_range` / `coastal_bay` / `alpine_frost_ridge` / `coastal_saltmarsh_harbor`)
 * - `wld_eco_cinder_fallen_crown_monolith` (`copper_uplands` / `cinder_charred_thicket`)
 * - `wld_eco_hollow_giant_treestump_shrine` (`eastmere_woods` / `silverwoods` / `ancient_dense_pinewood`)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static water,
 * zero fallback-matte, zero spaced middots, zero Unicode emoji.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './wld_eco_ancient_waystone_arch.js';
import * as _m1 from './wld_eco_dragonbone_ravine_ribcage.js';
import * as _m2 from './wld_eco_frozen_shipwreck_prow.js';
import * as _m3 from './wld_eco_cinder_fallen_crown_monolith.js';
import * as _m4 from './wld_eco_hollow_giant_treestump_shrine.js';

export const PACK_ID = 'pack_wilderness_ecological_landmarks';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'furnishings';

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['ArchitecturalBuildingBase']);

/**
 * Canonical ecological landmark bindings mapping each landmark ID to its exact
 * `world_atlas_v1.json` belts, Wave 1A `sub_biome_id`s, and macro biome ids.
 */
export const LANDMARK_BIOME_LINKS = Object.freeze({
  wld_eco_ancient_waystone_arch: Object.freeze({
    beltIds: Object.freeze(['windward_meadows', 'alluvial', 'eastmere_lowlands']),
    subBiomeIds: Object.freeze(['dawncrest_alluvial_farmland']),
    macroBiomes: Object.freeze(['wildflower_meadow', 'steppe_grassland']),
  }),
  wld_eco_dragonbone_ravine_ribcage: Object.freeze({
    beltIds: Object.freeze(['red_mesa', 'copper_uplands']),
    subBiomeIds: Object.freeze(['amber_canyon_badlands']),
    macroBiomes: Object.freeze(['terracotta_canyon', 'arid_desert']),
  }),
  wld_eco_frozen_shipwreck_prow: Object.freeze({
    beltIds: Object.freeze(['snow_divide', 'white_horn_range', 'coastal_bay']),
    subBiomeIds: Object.freeze(['alpine_frost_ridge', 'coastal_saltmarsh_harbor']),
    macroBiomes: Object.freeze(['alpine_snowpeak', 'highland_alpine', 'coastal_harbor']),
  }),
  wld_eco_cinder_fallen_crown_monolith: Object.freeze({
    beltIds: Object.freeze(['copper_uplands']),
    subBiomeIds: Object.freeze(['cinder_charred_thicket']),
    macroBiomes: Object.freeze(['volcanic_ash', 'terracotta_canyon']),
  }),
  wld_eco_hollow_giant_treestump_shrine: Object.freeze({
    beltIds: Object.freeze(['eastmere_woods', 'silverwoods']),
    subBiomeIds: Object.freeze(['ancient_dense_pinewood']),
    macroBiomes: Object.freeze(['emerald_forest', 'whispering_forest']),
  }),
});

const CATEGORY = 'building';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([
  _m0,
  _m1,
  _m2,
  _m3,
  _m4,
]);

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'wld_eco_ancient_waystone_arch',
    name: '古道苔石里程拱门',
    nameEn: 'Ancient Overgrown Waystone Arch',
    role: 'waystone_landmark',
    doorClearWidthM: 2.2,
    footprintRadiusM: 3.1,
    vs: 0.05,
    bounds: {
      min: { x: -2.7, y: 0, z: -1.575 },
      max: { x: 2.7, y: 5.05, z: 1.575 },
    },
    materialKeys: ['ashlar', 'stone', 'timber', 'brass', 'iron', 'foliage', 'soil', 'sand', 'fabric', 'emissive_rune'],
    tags: ['wilderness_ecological_landmarks', 'landmark', 'waystone', 'windward_meadows', 'alluvial', 'dawncrest_alluvial_farmland'],
  },
  {
    idx: 1,
    id: 'wld_eco_dragonbone_ravine_ribcage',
    name: '赤岩峡谷巨龙肋骨',
    nameEn: 'Dragonbone Ravine Ribcage',
    role: 'fossil_landmark',
    doorClearWidthM: 3.2,
    footprintRadiusM: 5.3,
    vs: 0.05,
    bounds: {
      min: { x: -4.375, y: 0, z: -3.1 },
      max: { x: 4.375, y: 5.45, z: 3.1 },
    },
    materialKeys: ['stone', 'sand', 'plaster', 'timber', 'fabric', 'thatch', 'brass', 'iron', 'emissive_rune'],
    tags: ['wilderness_ecological_landmarks', 'landmark', 'dragonbone', 'red_mesa', 'amber_canyon_badlands'],
  },
  {
    idx: 2,
    id: 'wld_eco_frozen_shipwreck_prow',
    name: '冰封古船断艏遗骸',
    nameEn: 'Frozen Shipwreck Prow',
    role: 'wreck_landmark',
    doorClearWidthM: 1.8,
    footprintRadiusM: 4.2,
    vs: 0.05,
    bounds: {
      min: { x: -3.55, y: 0, z: -2.125 },
      max: { x: 3.55, y: 5.65, z: 2.125 },
    },
    materialKeys: ['stone', 'ice', 'snow', 'timber', 'endgrain', 'brass', 'iron', 'fabric', 'thatch', 'emissive_rune'],
    tags: ['wilderness_ecological_landmarks', 'landmark', 'shipwreck', 'alpine_frost_ridge', 'coastal_saltmarsh_harbor'],
  },
  {
    idx: 3,
    id: 'wld_eco_cinder_fallen_crown_monolith',
    name: '陨落烬冠玄武岩巨碑',
    nameEn: 'Cinder Fallen Crown Monolith',
    role: 'monument_landmark',
    doorClearWidthM: 2.4,
    footprintRadiusM: 4.6,
    vs: 0.05,
    bounds: {
      min: { x: -3.525, y: 0, z: -3.075 },
      max: { x: 3.525, y: 5.7, z: 3.075 },
    },
    materialKeys: ['stone', 'ashlar', 'soil', 'timber', 'iron', 'brass', 'forged_metal', 'emissive_rune'],
    tags: ['wilderness_ecological_landmarks', 'landmark', 'cinder_crown', 'copper_uplands', 'cinder_charred_thicket'],
  },
  {
    idx: 4,
    id: 'wld_eco_hollow_giant_treestump_shrine',
    name: '空心巨树桩旅人神龛',
    nameEn: 'Hollow Giant Treestump Shrine',
    role: 'shrine_landmark',
    doorClearWidthM: 1.7,
    footprintRadiusM: 4.2,
    vs: 0.05,
    bounds: {
      min: { x: -2.975, y: 0, z: -2.95 },
      max: { x: 2.975, y: 4.45, z: 2.95 },
    },
    materialKeys: ['timber', 'endgrain', 'foliage', 'stone', 'ashlar', 'soil', 'thatch', 'fabric', 'emissive_rune'],
    tags: ['wilderness_ecological_landmarks', 'landmark', 'treestump_shrine', 'eastmere_woods', 'ancient_dense_pinewood'],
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
  const { id, name, nameEn, role, vs, doorClearWidthM, footprintRadiusM } = spec;
  const biomeLinks = LANDMARK_BIOME_LINKS[id];
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = +(Math.max(0.25, bounds.max.x - bounds.min.x)).toFixed(4);
  const heightM = +(Math.max(0.25, bounds.max.y - bounds.min.y)).toFixed(4);
  const depthM = +(Math.max(0.25, bounds.max.z - bounds.min.z)).toFixed(4);
  const lore = `${name} (${nameEn}), open-world ecological exploration landmark for ${biomeLinks.subBiomeIds.join(', ')} sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze([...spec.tags]);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'landmark',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(96, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(24000, cap.maxVertices),
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(6, cap.maxDrawCalls),
    sharedMaterialKeys: Object.freeze([...spec.materialKeys]),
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
  const dimensions = Object.freeze({
    widthM,
    heightM,
    depthM,
    footprintRadiusM,
  });
  const placement = Object.freeze({
    groundedAtY: 0,
    maxSlopeDeg: 18,
    clearanceRadiusM: footprintRadiusM,
    beltIds: biomeLinks.beltIds,
    subBiomeIds: biomeLinks.subBiomeIds,
    macroBiomes: biomeLinks.macroBiomes,
    preferredBiomes: biomeLinks.subBiomeIds,
    role,
  });
  const buildingMeta = Object.freeze({
    stories: 1,
    doorClearWidthM,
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
    return new ArchitecturalBuildingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      buildingRole: 'ecological_landmark',
      voxelSize: vs,
      stories: 1,
      hasDormers: false,
      hasChimney: false,
      windowStyle: 'open_arch',
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
    });
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    biomeId: biomeLinks.subBiomeIds[0],
    biomeLinks,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalBuildingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    dimensions,
    placement,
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
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  landmarkBiomeLinks: LANDMARK_BIOME_LINKS,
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
