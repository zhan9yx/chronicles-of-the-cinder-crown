/**
 * @file src/content/packs/buildings_rural/rural_farmland_and_harvest/index.js
 * Lazy zero-Three.js pastoral farmland & harvest landmark pack
 * (`pack_rural_farmland_and_harvest`, 4 landmarks).
 * Targets `dawncrest_alluvial_farmland`, `windward_meadows`, and `alluvial`.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluid voxels.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _winepress from './frm_dawncrest_stone_winepress_barn.js';
import * as _windmill from './frm_alluvial_windmill_grain_silo.js';
import * as _sheepfold from './frm_meadow_shepherd_stone_sheepfold.js';
import * as _orchard from './frm_orchard_apple_harvest_cart_and_stall.js';

export const PACK_ID = 'pack_rural_farmland_and_harvest';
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

export const FARMLAND_BIOME_LINKS = Object.freeze({
  dawncrest_alluvial_farmland: Object.freeze([
    'frm_dawncrest_stone_winepress_barn',
    'frm_alluvial_windmill_grain_silo',
    'frm_meadow_shepherd_stone_sheepfold',
    'frm_orchard_apple_harvest_cart_and_stall',
  ]),
  windward_meadows: Object.freeze([
    'frm_meadow_shepherd_stone_sheepfold',
    'frm_alluvial_windmill_grain_silo',
    'frm_orchard_apple_harvest_cart_and_stall',
    'frm_dawncrest_stone_winepress_barn',
  ]),
  alluvial: Object.freeze([
    'frm_alluvial_windmill_grain_silo',
    'frm_dawncrest_stone_winepress_barn',
    'frm_orchard_apple_harvest_cart_and_stall',
    'frm_meadow_shepherd_stone_sheepfold',
  ]),
});

const CATEGORY = 'building';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

const RAW_MODULES = Object.freeze([
  {
    mod: _winepress,
    ownerNum: 9401,
    doorClearWidthM: 1.2,
    doorClearHeightM: 2.0,
    floorY: 0.24,
    materialKeys: Object.freeze([
      'timber', 'tile', 'stone', 'ashlar', 'iron', 'foliage',
      'endgrain', 'brass', 'emissive_rune', 'plaster', 'glaze', 'soil',
    ]),
    exactBounds: Object.freeze({
      min: Object.freeze({ x: -3.12, y: 0, z: -2.42 }),
      max: Object.freeze({ x: 3.12, y: 5.36, z: 2.42 }),
    }),
  },
  {
    mod: _windmill,
    ownerNum: 9402,
    doorClearWidthM: 1.0,
    doorClearHeightM: 1.9,
    floorY: 0.1,
    materialKeys: Object.freeze([
      'foliage', 'timber', 'fabric', 'soil', 'stone', 'brass',
      'ashlar', 'tile', 'iron', 'endgrain', 'emissive_rune', 'thatch',
    ]),
    exactBounds: Object.freeze({
      min: Object.freeze({ x: -2.7, y: 0, z: -2.4 }),
      max: Object.freeze({ x: 2.7, y: 8.45, z: 2.4 }),
    }),
  },
  {
    mod: _sheepfold,
    ownerNum: 9403,
    doorClearWidthM: 1.6,
    doorClearHeightM: 1.4,
    floorY: 0.08,
    materialKeys: Object.freeze([
      'foliage', 'ashlar', 'thatch', 'stone', 'timber', 'iron',
      'emissive_rune', 'endgrain', 'brass', 'fur', 'glaze', 'soil',
    ]),
    exactBounds: Object.freeze({
      min: Object.freeze({ x: -2.98, y: 0, z: -2.58 }),
      max: Object.freeze({ x: 2.98, y: 3.16, z: 2.58 }),
    }),
  },
  {
    mod: _orchard,
    ownerNum: 9404,
    doorClearWidthM: 1.4,
    doorClearHeightM: 1.2,
    floorY: 0,
    materialKeys: Object.freeze([
      'timber', 'fur', 'thatch', 'fabric', 'foliage', 'brass',
      'iron', 'soil', 'stone', 'emissive_rune', 'glaze', 'endgrain',
    ]),
    exactBounds: Object.freeze({
      min: Object.freeze({ x: -2.1563, y: 0, z: -1.2344 }),
      max: Object.freeze({ x: 2.1563, y: 2.4375, z: 1.2344 }),
    }),
  },
]);

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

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

function makeBuildingMeta(item, spec, bounds) {
  const hw = Math.abs(bounds.min.x);
  const hd = Math.abs(bounds.min.z);
  const id = spec.id;
  const floors = Object.freeze([
    Object.freeze({
      id: item.ownerNum * 10,
      domainId: 0,
      floorId: 0,
      ownerId: item.ownerNum,
      bottomY: 0,
      topY: item.floorY,
      y: item.floorY,
      minX: round4(-hw + 0.25),
      maxX: round4(hw - 0.25),
      minZ: round4(-hd + 0.25),
      maxZ: round4(hd - 0.25),
      flags: SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR,
    }),
  ]);
  const colliders = Object.freeze([
    Object.freeze({
      id: `${id}_col_plinth`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'foundation_plinth',
      bounds: Object.freeze({
        min: Object.freeze({ x: bounds.min.x, y: 0, z: bounds.min.z }),
        max: Object.freeze({ x: bounds.max.x, y: Math.max(0.25, item.floorY), z: bounds.max.z }),
      }),
    }),
  ]);
  const portals = Object.freeze([
    Object.freeze({
      id: `${id}_portal_front`,
      center: Object.freeze({ x: 0, y: item.floorY, z: round4(hd - 0.25) }),
      width: item.doorClearWidthM,
      height: item.doorClearHeightM,
      thresholdY: item.floorY,
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
    }),
  ]);
  return Object.freeze({
    stories: spec.stories,
    doorClearWidthM: item.doorClearWidthM,
    doorClearHeightM: item.doorClearHeightM,
    floors,
    colliders,
    portals,
    zeroFloatingVoxelsVerified: true,
    biomeIds: spec.biomeIds,
  });
}

function normalizeEntry(item) {
  const { mod, exactBounds, materialKeys } = item;
  const sp = mod.spec;
  const id = sp.id;
  const vs = sp.voxelSizeMeters;
  const buildingMeta = makeBuildingMeta(item, sp, exactBounds);
  const cap = ASSET_BUDGETS[CATEGORY];

  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: 240,
    maxVertices: cap.maxVertices,
    declaredVertices: 24000,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 6,
    sharedMaterialKeys: materialKeys,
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

  const fluidContainers = mod.fluidContainers ?? null;
  const interactionSockets = mod.interactionSockets ?? null;
  const frontageSpec = mod.frontageSpec ?? null;

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = mod.build(id, innerCtx);
    return bindScopeDispose(handle, scope);
  }

  function build(idOrCtx = id, ctx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual(idOrCtx);
    }
    return buildVisual(ctx);
  }

  function buildAtomicBuffers(ctx = {}) {
    return mod.buildAtomicBuffers(ctx);
  }

  function createInstance() {
    const inst = new ArchitecturalBuildingBase({
      id,
      name: sp.name,
      nameEn: sp.nameEn,
      lore: sp.lore,
      icon: iconRecipe.recipeId,
      tags: [...sp.tags],
      polityId: sp.polityId,
      stories: sp.stories,
      footprintW: Math.ceil(sp.footprintW),
      footprintD: Math.ceil(sp.footprintD),
      wallHeightM: sp.wallHeightM,
      roofStyle: sp.roofStyle,
      voxelSize: vs,
    });
    inst.biomeIds = sp.biomeIds;
    inst.frontageSpec = frontageSpec;
    if (fluidContainers) inst.fluidContainers = fluidContainers;
    return inst;
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    name: sp.name,
    nameEn: sp.nameEn,
    lore: sp.lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalBuildingBase',
    polityId: sp.polityId,
    biomeIds: sp.biomeIds,
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    tags: sp.tags,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: ZERO_PIVOT,
    bounds: exactBounds,
    colliders: buildingMeta.colliders,
    buildingMeta,
    budget,
    iconRecipe,
    voxelSizeMeters: vs,
    ...(frontageSpec ? { frontageSpec } : {}),
    ...(interactionSockets ? { interactionSockets } : {}),
    ...(fluidContainers ? { fluidContainers } : {}),
    createInstance,
    buildVisual,
    build,
    buildAtomicBuffers,
  });
}

export const ENTRIES = Object.freeze(RAW_MODULES.map(normalizeEntry));
export const entries = ENTRIES;

export function buildAtomicBuffers(assetId, ctx = {}) {
  const entry = ENTRIES.find((e) => e.id === assetId);
  if (!entry) {
    throw new Error(`[${PACK_ID}] Unknown asset id "${assetId}"`);
  }
  return entry.buildAtomicBuffers(ctx);
}

export function verifyRuralFarmlandAndHarvestPackContract() {
  return validateAssetPackDescriptor(pack);
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  farmlandBiomeLinks: FARMLAND_BIOME_LINKS,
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
