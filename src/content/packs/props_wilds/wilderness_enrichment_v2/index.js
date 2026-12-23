/**
 * @file src/content/packs/props_wilds/wilderness_enrichment_v2/index.js
 * Lazy zero-Three.js aggregation pack (`pack_wilderness_enrichment_v2`, 8 entries).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { PlaceableInteriorFurnishingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './w24_node_ember_crystal_cluster.js';
import * as _m1 from './w24_wild_bandit_hide_leanto.js';
import * as _m2 from './w24_wild_campfire_log_ring_kit.js';
import * as _m3 from './w24_wild_explorer_canvas_tent.js';
import * as _m4 from './w24_wild_heraldic_field_pavilion_tent.js';
import * as _m5 from './w24_wild_ruined_archway_frame.js';
import * as _m6 from './w24_node_copper_ore_vein.js';
import * as _m7 from './w24_node_iron_ore_vein.js';

export const PACK_ID = 'pack_wilderness_enrichment_v2';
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
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"mc_node_ember_crystal_cluster","name":"Ember Crystal Cluster Node","nameEn":"Ember Crystal Cluster Node","vs":0.02,"bounds":{"min":{"x":-0.8,"y":0,"z":-0.73},"max":{"x":0.8,"y":1.98,"z":0.73}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":1,"id":"mc_wild_bandit_hide_leanto","name":"Bandit Hide Lean-To","nameEn":"Bandit Hide Lean-To","vs":0.02,"bounds":{"min":{"x":-1.55,"y":0,"z":-1.06},"max":{"x":1.55,"y":1.98,"z":1.06}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":2,"id":"mc_wild_campfire_log_ring_kit","name":"Wilderness Campfire Log Ring Kit","nameEn":"Wilderness Campfire Log Ring Kit","vs":0.02,"bounds":{"min":{"x":-1.85,"y":0,"z":-1.82},"max":{"x":1.85,"y":1.8,"z":1.82}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":3,"id":"mc_wild_explorer_canvas_tent","name":"Explorer Canvas Tent","nameEn":"Explorer Canvas Tent","vs":0.02,"bounds":{"min":{"x":-1.67,"y":0,"z":-1.83},"max":{"x":1.67,"y":2.3,"z":1.83}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":4,"id":"mc_wild_heraldic_field_pavilion_tent","name":"Heraldic Field Pavilion Tent","nameEn":"Heraldic Field Pavilion Tent","vs":0.03125,"bounds":{"min":{"x":-2.2344,"y":0,"z":-2.2344},"max":{"x":2.2344,"y":4.4063,"z":2.2344}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":5,"id":"mc_wild_ruined_archway_frame","name":"Ruined Stone Archway Frame","nameEn":"Ruined Stone Archway Frame","vs":0.03125,"bounds":{"min":{"x":-2.1875,"y":0,"z":-1.1563},"max":{"x":2.1875,"y":3.75,"z":1.1563}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":6,"id":"mc_node_copper_ore_vein","name":"Copper Ore Vein Outcrop","nameEn":"Copper Ore Vein Outcrop","vs":0.02,"bounds":{"min":{"x":-0.8,"y":0,"z":-0.625},"max":{"x":0.8,"y":1,"z":0.625}},"materialKeys":["stone","copper"]},
  {"idx":7,"id":"mc_node_iron_ore_vein","name":"Iron Ore Vein Outcrop","nameEn":"Iron Ore Vein Outcrop","vs":0.02,"bounds":{"min":{"x":-0.825,"y":0,"z":-0.625},"max":{"x":0.825,"y":1.25,"z":0.625}},"materialKeys":["stone","iron"]}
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
  const { id, name, nameEn, vs } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = Math.max(0.25, bounds.max.x - bounds.min.x);
  const heightM = Math.max(0.25, bounds.max.y - bounds.min.y);
  const depthM = Math.max(0.25, bounds.max.z - bounds.min.z);
  const lore = `${name} (${nameEn}), sculpted prop at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze(['wilderness_enrichment_v2', 'wave25c2', 'prop']);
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
  const fluidContainers = mod?.fluidContainers ?? ent?.fluidContainers ?? mod?.FLUID_CONTAINERS ?? null;
  const fluidSources = mod?.fluidSources ?? ent?.fluidSources ?? null;
  const hydroRotors = mod?.hydroRotors ?? ent?.hydroRotors ?? null;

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
