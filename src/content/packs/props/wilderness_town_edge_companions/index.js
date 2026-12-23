/**
 * @file src/content/packs/props/wilderness_town_edge_companions/index.js
 * Lazy zero-Three.js aggregation pack (`pack_wilderness_town_edge_companions`, 10 entries).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { PlaceableInteriorFurnishingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './mc_wild_crossroads_notice_board_lamp.js';
import * as _m1 from './mc_wild_dry_stone_meadow_wall.js';
import * as _m2 from './mc_wild_granite_boulder_cluster_mossy.js';
import * as _m3 from './mc_wild_hay_wain_roadside_cart.js';
import * as _m4 from './mc_wild_limestone_outcrop_cliff_spur.js';
import * as _m5 from './mc_wild_meadow_wildflower_hedgerow.js';
import * as _m6 from './mc_wild_split_rail_pasture_fence.js';
import * as _m7 from './mc_wild_stacked_cordwood_shelter.js';
import * as _m8 from './mc_wild_wayside_timber_mile_shrine.js';
import * as _m9 from './mc_wild_wooden_footbridge_culvert.js';

export const PACK_ID = 'pack_wilderness_town_edge_companions';
export const packId = PACK_ID;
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

export const PACK_BASE_CLASSES_USED = Object.freeze(['PlaceableInteriorFurnishingBase']);

const CATEGORY = 'prop';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([
  _m0,
  _m1,
  _m2,
  _m3,
  _m4,
  _m5,
  _m6,
  _m7,
  _m8,
  _m9,
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"mc_wild_crossroads_notice_board_lamp","name":"Crossroads Notice Board Lamp","nameEn":"Crossroads Notice Board Lamp","vs":0.03125,"bounds":{"min":{"x":-0.8906,"y":0,"z":-0.4375},"max":{"x":0.8906,"y":2.625,"z":0.4375}},"materialKeys":["timber","brass","stone","ashlar","iron","fabric","forged_metal","glass","emissive_rune","tile"],"mountMode":"ground_minY_0"},
  {"idx":1,"id":"mc_wild_dry_stone_meadow_wall","name":"Dry Stone Meadow Wall","nameEn":"Dry Stone Meadow Wall","vs":0.04,"bounds":{"min":{"x":-1.48,"y":0,"z":-0.38},"max":{"x":1.48,"y":1.08,"z":0.38}},"materialKeys":["ashlar","stone","foliage","soil"],"mountMode":"ground_minY_0"},
  {"idx":2,"id":"mc_wild_granite_boulder_cluster_mossy","name":"Granite Boulder Cluster Mossy","nameEn":"Granite Boulder Cluster Mossy","vs":0.05,"bounds":{"min":{"x":-1.625,"y":0,"z":-1.225},"max":{"x":1.625,"y":1.75,"z":1.225}},"materialKeys":["foliage","stone","ashlar","soil"],"mountMode":"ground_minY_0"},
  {"idx":3,"id":"mc_wild_hay_wain_roadside_cart","name":"Hay Wain Roadside Cart","nameEn":"Hay Wain Roadside Cart","vs":0.03125,"bounds":{"min":{"x":-1.5781,"y":0,"z":-0.7031},"max":{"x":1.5781,"y":1.75,"z":0.7031}},"materialKeys":["timber","fabric","foliage","forged_metal","iron"],"mountMode":"ground_minY_0"},
  {"idx":4,"id":"mc_wild_limestone_outcrop_cliff_spur","name":"Limestone Outcrop Cliff Spur","nameEn":"Limestone Outcrop Cliff Spur","vs":0.0625,"bounds":{"min":{"x":-2.25,"y":0,"z":-1.4375},"max":{"x":2.25,"y":2.4375,"z":1.4375}},"materialKeys":["foliage","stone","soil","ashlar"],"mountMode":"ground_minY_0"},
  {"idx":5,"id":"mc_wild_meadow_wildflower_hedgerow","name":"Meadow Wildflower Hedgerow","nameEn":"Meadow Wildflower Hedgerow","vs":0.03125,"bounds":{"min":{"x":-1.6094,"y":0,"z":-0.5},"max":{"x":1.6094,"y":1.2813,"z":0.5}},"materialKeys":["foliage","soil","stone"],"mountMode":"ground_minY_0"},
  {"idx":6,"id":"mc_wild_split_rail_pasture_fence","name":"Split Rail Pasture Fence","nameEn":"Split Rail Pasture Fence","vs":0.03125,"bounds":{"min":{"x":-1.4688,"y":0,"z":-0.2656},"max":{"x":1.4688,"y":1.25,"z":0.2656}},"materialKeys":["foliage","soil","stone","timber","iron","forged_metal"],"mountMode":"ground_minY_0"},
  {"idx":7,"id":"mc_wild_stacked_cordwood_shelter","name":"Stacked Cordwood Shelter","nameEn":"Stacked Cordwood Shelter","vs":0.03125,"bounds":{"min":{"x":-1.3281,"y":0,"z":-0.5938},"max":{"x":1.3281,"y":1.8438,"z":0.5938}},"materialKeys":["timber","soil","stone","ashlar","tile","forged_metal","iron"],"mountMode":"ground_minY_0"},
  {"idx":8,"id":"mc_wild_wayside_timber_mile_shrine","name":"Wayside Timber Mile Shrine","nameEn":"Wayside Timber Mile Shrine","vs":0.03125,"bounds":{"min":{"x":-0.6094,"y":0,"z":-0.6094},"max":{"x":0.6094,"y":2.5,"z":0.6094}},"materialKeys":["timber","brass","iron","glass","emissive_rune","forged_metal","tile","foliage","ashlar","soil","stone"],"mountMode":"ground_minY_0"},
  {"idx":9,"id":"mc_wild_wooden_footbridge_culvert","name":"Wooden Footbridge Culvert","nameEn":"Wooden Footbridge Culvert","vs":0.04,"bounds":{"min":{"x":-2.16,"y":0,"z":-0.74},"max":{"x":2.16,"y":1.56,"z":0.74}},"materialKeys":["foliage","timber","forged_metal","iron","soil","stone","ashlar"],"mountMode":"ground_minY_0"}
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
  const ent = mod?.entry ?? (mod?.default && typeof mod.default === 'object' ? mod.default : {});
  const rawBuild =
    mod?.buildVisual ??
    mod?.build ??
    ent?.buildVisual ??
    ent?.build ??
    (typeof mod?.default === 'function' ? mod.default : null);
  const { id, name, nameEn, vs, mountMode } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = Math.max(0.25, bounds.max.x - bounds.min.x);
  const heightM = Math.max(0.25, bounds.max.y - bounds.min.y);
  const depthM = Math.max(0.25, bounds.max.z - bounds.min.z);
  const lore = `${name} (${nameEn}), sculpted wilderness and town-edge prop at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze(["wilderness_town_edge_companions","wilderness","wave26c","prop"]);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'prop',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: 48,
    maxVertices: cap.maxVertices,
    declaredVertices: 2400,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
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
  const lightSockets = mod?.lightSockets ?? ent?.lightSockets ?? null;
  const vfxAnchors = mod?.vfxAnchors ?? ent?.vfxAnchors ?? null;
  const fluidContainers = mod?.fluidContainers ?? ent?.fluidContainers ?? mod?.FLUID_CONTAINERS ?? null;
  const fluidSources = mod?.fluidSources ?? ent?.fluidSources ?? null;
  const hydroRotors = mod?.hydroRotors ?? ent?.hydroRotors ?? null;
  const atomicSpec = mod?.atomicSpec ?? ent?.atomicSpec ?? null;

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
    return new PlaceableInteriorFurnishingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      functionalSlotType: 'decor',
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
      voxelSize: vs,
      requiresFrontAccessClearance: false,
    });
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'PlaceableInteriorFurnishingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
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
    ...(mountMode ? { mountMode } : {}),
    ...(lightSockets ? { lightSockets } : {}),
    ...(vfxAnchors ? { vfxAnchors } : {}),
    ...(atomicSpec ? { atomicSpec } : {}),
    ...(fluidContainers ? { fluidContainers } : {}),
    ...(fluidSources ? { fluidSources } : {}),
    ...(hydroRotors ? { hydroRotors } : {}),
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
