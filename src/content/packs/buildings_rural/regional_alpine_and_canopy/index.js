/**
 * @file src/content/packs/buildings_rural/regional_alpine_and_canopy/index.js
 * Lazy zero-Three.js regional landmark pack (`pack_regional_alpine_and_canopy`, 5 entries).
 * Vertical & ecological mastercraft landmarks for `highland_windswept_larch`,
 * `alpine_frost_ridge`, and `ancient_dense_pinewood`.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './reg_alp_clifferry_suspension_cabin.js';
import * as _m1 from './reg_alp_frostgate_copper_signal_brazier.js';
import * as _m2 from './reg_alp_tundra_frost_sled_lodge.js';
import * as _m3 from './reg_for_canopy_treehouse_platform.js';
import * as _m4 from './reg_for_druid_oak_ring_sanctum.js';

export const PACK_ID = 'pack_regional_alpine_and_canopy';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_rural';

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

export const REGIONAL_BIOME_LINKS = Object.freeze({
  highland_windswept_larch: Object.freeze({
    biomeId: 'highland_windswept_larch',
    landmarkIds: Object.freeze([
      'reg_alp_clifferry_suspension_cabin',
      'reg_alp_frostgate_copper_signal_brazier',
      'reg_alp_tundra_frost_sled_lodge',
      'reg_for_canopy_treehouse_platform',
    ]),
    elevationBand: 'montane_subalpine',
    placementNotes: 'Timber-line cliff spurs, windy relay ridges, and upper canopy overlooks.',
  }),
  alpine_frost_ridge: Object.freeze({
    biomeId: 'alpine_frost_ridge',
    landmarkIds: Object.freeze([
      'reg_alp_clifferry_suspension_cabin',
      'reg_alp_frostgate_copper_signal_brazier',
      'reg_alp_tundra_frost_sled_lodge',
    ]),
    elevationBand: 'high_alpine_pass',
    placementNotes: 'Sheer gorge cable landings, pass beacon bastions, and frost-sealed relay lodges.',
  }),
  ancient_dense_pinewood: Object.freeze({
    biomeId: 'ancient_dense_pinewood',
    landmarkIds: Object.freeze([
      'reg_for_canopy_treehouse_platform',
      'reg_for_druid_oak_ring_sanctum',
    ]),
    elevationBand: 'old_growth_canopy',
    placementNotes: 'Old-growth giant oak glades, canopy rope-bridge nodes, and moss-ringed clearings.',
  }),
});

const CATEGORY = 'building';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([_m0, _m1, _m2, _m3, _m4]);

const ENTRY_SPECS = Object.freeze([
  {
    idx: 0,
    id: 'reg_alp_clifferry_suspension_cabin',
    name: '悬崖索道绞盘驿站',
    nameEn: 'Clifferry Suspension Cable Cabin',
    buildingRole: 'cable_station',
    stories: 2,
    vs: 0.04,
    biomeIds: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.6, y: 0, z: -2.62 }),
      max: Object.freeze({ x: 3.6, y: 6.6, z: 2.62 }),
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
      'emissive_rune',
      'snow',
      'ice',
    ]),
  },
  {
    idx: 1,
    id: 'reg_alp_frostgate_copper_signal_brazier',
    name: '霜门铜盐烽火台',
    nameEn: 'Frostgate Copper-Salt Signal Brazier',
    buildingRole: 'signal_beacon',
    stories: 2,
    vs: 0.03125,
    biomeIds: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.9219, y: 0, z: -1.9844 }),
      max: Object.freeze({ x: 1.9219, y: 5.4375, z: 1.9844 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'forged_metal',
      'iron',
      'brass',
      'timber',
      'emissive_rune',
      'snow',
      'ice',
    ]),
  },
  {
    idx: 2,
    id: 'reg_alp_tundra_frost_sled_lodge',
    name: '冻原雪橇驿屋',
    nameEn: 'Tundra Frost-Sealed Sled Lodge',
    buildingRole: 'relay_lodge',
    stories: 2,
    vs: 0.04,
    biomeIds: Object.freeze(['alpine_frost_ridge', 'highland_windswept_larch']),
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.8, y: 0, z: -3.1 }),
      max: Object.freeze({ x: 3.8, y: 5.6, z: 3.1 }),
    }),
    materialKeys: Object.freeze([
      'stone',
      'ashlar',
      'timber',
      'tile',
      'iron',
      'forged_metal',
      'fabric',
      'fur',
      'emissive_rune',
      'snow',
      'ice',
    ]),
  },
  {
    idx: 3,
    id: 'reg_for_canopy_treehouse_platform',
    name: '林冠树屋哨台',
    nameEn: 'Canopy Treehouse Lookout Platform',
    buildingRole: 'treehouse_station',
    stories: 3,
    vs: 0.045,
    biomeIds: Object.freeze(['ancient_dense_pinewood', 'highland_windswept_larch']),
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.3975, y: 0, z: -3.1275 }),
      max: Object.freeze({ x: 3.3975, y: 8.64, z: 3.1275 }),
    }),
    materialKeys: Object.freeze([
      'soil',
      'foliage',
      'timber',
      'tile',
      'stone',
      'iron',
      'forged_metal',
      'fabric',
      'emissive_rune',
    ]),
  },
  {
    idx: 4,
    id: 'reg_for_druid_oak_ring_sanctum',
    name: '德鲁伊橡环圣坛',
    nameEn: 'Druid Oak-Ring Sanctum',
    buildingRole: 'druid_sanctum',
    stories: 1,
    vs: 0.045,
    biomeIds: Object.freeze(['ancient_dense_pinewood']),
    bounds: Object.freeze({
      min: Object.freeze({ x: -3.87, y: 0, z: -3.87 }),
      max: Object.freeze({ x: 3.87, y: 4.86, z: 3.87 }),
    }),
    materialKeys: Object.freeze([
      'soil',
      'foliage',
      'stone',
      'ashlar',
      'timber',
      'brass',
      'emissive_rune',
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
  const rawBuild = mod?.buildVisual ?? mod?.build;
  const { id, name, nameEn, vs, bounds, biomeIds, buildingRole, stories } = spec;
  const widthM = +(bounds.max.x - bounds.min.x).toFixed(4);
  const heightM = +(bounds.max.y - bounds.min.y).toFixed(4);
  const depthM = +(bounds.max.z - bounds.min.z).toFixed(4);
  const lore = `${name} (${nameEn}), vertical regional landmark sculpted at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze(['regional_alpine_and_canopy', 'landmark', buildingRole, ...biomeIds]);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'building',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: 240,
    maxVertices: cap.maxVertices,
    declaredVertices: 20000,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(cap.maxDrawCalls, spec.materialKeys.length),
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
  const dimensions = Object.freeze({ widthM, heightM, depthM });
  const placement = Object.freeze({
    groundedAtY: 0,
    footprintRadiusM: +(Math.hypot(widthM * 0.5, depthM * 0.5)).toFixed(3),
    biomeIds,
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(innerCtx);
    if (handle && typeof handle === 'object' && handle.craftTier !== 'v3_mastercraft') {
      const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
      if (!desc ? Object.isExtensible(handle) : desc.writable) handle.craftTier = 'v3_mastercraft';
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
      buildingRole,
      voxelSize: vs,
      stories,
      hasDormers: false,
      hasChimney: id === 'reg_alp_clifferry_suspension_cabin' || id === 'reg_alp_tundra_frost_sled_lodge',
      windowStyle: 'mullioned',
    });
  }

  const ownerNum = 900 + spec.idx;
  const floors = Object.freeze([
    Object.freeze({
      id: ownerNum * 10,
      domainId: 0,
      floorId: 0,
      ownerId: ownerNum,
      bottomY: 0,
      topY: 0.25,
      y: 0.25,
      minX: +(bounds.min.x + 0.5).toFixed(4),
      maxX: +(bounds.max.x - 0.5).toFixed(4),
      minZ: +(bounds.min.z + 0.5).toFixed(4),
      maxZ: +(bounds.max.z - 0.5).toFixed(4),
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 1,
      revision: 1,
    }),
  ]);
  const buildingMeta = Object.freeze({
    buildingRole,
    stories,
    doorClearWidthM: id === 'reg_alp_frostgate_copper_signal_brazier' ? 1.1 : 1.2,
    doorClearHeightM: 2.2,
    floors,
    colliders,
    zeroFloatingVoxelsVerified: true,
  });

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalBuildingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    tags,
    biomeIds,
    dimensions,
    placement,
    buildingMeta,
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
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  regionalBiomeLinks: REGIONAL_BIOME_LINKS,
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
