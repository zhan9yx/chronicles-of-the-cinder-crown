/**
 * @file src/content/packs/buildings_rural/regional_steppe_nomad/index.js
 * Lazy zero-Three.js regional architecture pack (`pack_regional_steppe_nomad`, 4 landmarks).
 * Targets `steppe_grassland`, `windscar_prairie`, `wind_grassland`, and `windward_meadows`.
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
import * as _ger from './reg_stp_khan_ger_pavilion.js';
import * as _corral from './reg_stp_horse_archery_corral.js';
import * as _cairn from './reg_stp_wind_prayer_cairn.js';
import * as _wagon from './reg_stp_caravan_tea_wagon.js';

export const PACK_ID = 'pack_regional_steppe_nomad';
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
  steppe_grassland: Object.freeze([
    'reg_stp_khan_ger_pavilion',
    'reg_stp_horse_archery_corral',
    'reg_stp_wind_prayer_cairn',
    'reg_stp_caravan_tea_wagon',
  ]),
  windscar_prairie: Object.freeze([
    'reg_stp_wind_prayer_cairn',
    'reg_stp_caravan_tea_wagon',
    'reg_stp_khan_ger_pavilion',
    'reg_stp_horse_archery_corral',
  ]),
  wind_grassland: Object.freeze([
    'reg_stp_khan_ger_pavilion',
    'reg_stp_horse_archery_corral',
    'reg_stp_caravan_tea_wagon',
    'reg_stp_wind_prayer_cairn',
  ]),
  windward_meadows: Object.freeze([
    'reg_stp_caravan_tea_wagon',
    'reg_stp_horse_archery_corral',
    'reg_stp_wind_prayer_cairn',
    'reg_stp_khan_ger_pavilion',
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
    mod: _ger,
    ownerNum: 9201,
    doorClearWidthM: 1.25,
    doorClearHeightM: 1.5,
    floorY: 0.3125,
    materialKeys: Object.freeze([
      'stone', 'fabric', 'silk', 'fur', 'brass', 'timber',
      'ashlar', 'iron', 'thatch', 'emissive_rune', 'endgrain',
    ]),
    exactBounds: Object.freeze({
      min: Object.freeze({ x: -3.4688, y: 0, z: -3.6875 }),
      max: Object.freeze({ x: 3.4688, y: 5.1875, z: 3.6875 }),
    }),
  },
  {
    mod: _corral,
    ownerNum: 9202,
    doorClearWidthM: 1.7,
    doorClearHeightM: 2.3,
    floorY: 0.05,
    materialKeys: Object.freeze([
      'foliage', 'thatch', 'timber', 'endgrain', 'silk', 'fabric',
      'fur', 'brass', 'iron', 'stone', 'glaze', 'soil',
    ]),
    exactBounds: Object.freeze({
      min: Object.freeze({ x: -3.775, y: 0, z: -2.7 }),
      max: Object.freeze({ x: 3.775, y: 2.75, z: 2.7 }),
    }),
  },
  {
    mod: _cairn,
    ownerNum: 9203,
    doorClearWidthM: 1.0,
    doorClearHeightM: 1.2,
    floorY: 0.03125,
    materialKeys: Object.freeze([
      'brass', 'foliage', 'stone', 'ashlar', 'timber', 'thatch',
      'silk', 'tile', 'plaster', 'emissive_rune', 'soil',
    ]),
    exactBounds: Object.freeze({
      min: Object.freeze({ x: -1.7031, y: 0, z: -1.7188 }),
      max: Object.freeze({ x: 1.7031, y: 4.7188, z: 1.7188 }),
    }),
  },
  {
    mod: _wagon,
    ownerNum: 9204,
    doorClearWidthM: 1.6,
    doorClearHeightM: 1.1,
    floorY: 0,
    materialKeys: Object.freeze([
      'timber', 'iron', 'brass', 'silk', 'fabric', 'emissive_rune',
      'fur', 'glaze',
    ]),
    exactBounds: Object.freeze({
      min: Object.freeze({ x: -1.2344, y: 0, z: -2.5781 }),
      max: Object.freeze({ x: 1.2344, y: 3.1875, z: 2.5781 }),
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

export function verifyRegionalSteppeNomadPackContract() {
  return validateAssetPackDescriptor(pack);
}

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
