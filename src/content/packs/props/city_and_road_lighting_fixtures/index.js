/**
 * @file src/content/packs/props/city_and_road_lighting_fixtures/index.js
 * Lazy zero-Three.js aggregation pack (`pack_city_and_road_lighting_fixtures`, 20 entries).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { PlaceableInteriorFurnishingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './mc_lit_arched_boulevard_streetlamp.js';
import * as _m1 from './mc_lit_bridge_parapet_stone_lamp.js';
import * as _m2 from './mc_lit_camp_stake_oil_lantern.js';
import * as _m3 from './mc_lit_canal_quay_ring_lamp_post.js';
import * as _m4 from './mc_lit_cottage_doorstep_post_lamp.js';
import * as _m5 from './mc_lit_dockside_crane_storm_lantern.js';
import * as _m6 from './mc_lit_eave_bracket_wall_sconce.js';
import * as _m7 from './mc_lit_gatehouse_stone_fire_bowl.js';
import * as _m8 from './mc_lit_glowing_apothecary_sign_post.js';
import * as _m9 from './mc_lit_glowing_smithy_sign_post.js';
import * as _m10 from './mc_lit_glowing_tavern_sign_post.js';
import * as _m11 from './mc_lit_harbor_stone_bollard_lamp.js';
import * as _m12 from './mc_lit_harbor_tall_beacon_pillar.js';
import * as _m13 from './mc_lit_market_catenary_lantern_span.js';
import * as _m14 from './mc_lit_plaza_tripod_iron_brazier.js';
import * as _m15 from './mc_lit_roadside_milestone_lantern.js';
import * as _m16 from './mc_lit_single_arm_iron_streetlamp.js';
import * as _m17 from './mc_lit_tavern_brass_wall_lantern.js';
import * as _m18 from './mc_lit_town_square_fourway_lamp_clock.js';
import * as _m19 from './mc_lit_wilderness_trail_cairn_lantern.js';

export const PACK_ID = 'pack_city_and_road_lighting_fixtures';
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
  _m10,
  _m11,
  _m12,
  _m13,
  _m14,
  _m15,
  _m16,
  _m17,
  _m18,
  _m19,
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"mc_lit_arched_boulevard_streetlamp","name":"Arched Boulevard Streetlamp","nameEn":"Arched Boulevard Streetlamp","vs":0.025,"bounds":{"min":{"x":-0.7625,"y":0,"z":-0.2625},"max":{"x":0.7625,"y":4.2,"z":0.2625}},"materialKeys":["glass","forged_metal","brass","emissive_rune","iron","stone","ashlar"],"mountMode":"ground_minY_0"},
  {"idx":1,"id":"mc_lit_bridge_parapet_stone_lamp","name":"Bridge Parapet Stone Lamp","nameEn":"Bridge Parapet Stone Lamp","vs":0.025,"bounds":{"min":{"x":-0.3375,"y":0,"z":-0.3375},"max":{"x":0.3375,"y":1.9,"z":0.3375}},"materialKeys":["brass","ashlar","emissive_rune","iron","stone","foliage"],"mountMode":"ground_minY_0"},
  {"idx":2,"id":"mc_lit_camp_stake_oil_lantern","name":"Camp Stake Oil Lantern","nameEn":"Camp Stake Oil Lantern","vs":0.025,"bounds":{"min":{"x":-0.3375,"y":0,"z":-0.2125},"max":{"x":0.3375,"y":1.6,"z":0.2125}},"materialKeys":["foliage","soil","forged_metal","iron","stone","brass","glass","emissive_rune"],"mountMode":"ground_minY_0"},
  {"idx":3,"id":"mc_lit_canal_quay_ring_lamp_post","name":"Canal Quay Ring Lamp Post","nameEn":"Canal Quay Ring Lamp Post","vs":0.025,"bounds":{"min":{"x":-0.2875,"y":0,"z":-0.2875},"max":{"x":0.2875,"y":2.25,"z":0.2875}},"materialKeys":["forged_metal","iron","brass","emissive_rune","ashlar","glass","stone"],"mountMode":"ground_minY_0"},
  {"idx":4,"id":"mc_lit_cottage_doorstep_post_lamp","name":"Cottage Doorstep Post Lamp","nameEn":"Cottage Doorstep Post Lamp","vs":0.025,"bounds":{"min":{"x":-0.4125,"y":0,"z":-0.2375},"max":{"x":0.4125,"y":2.3,"z":0.2375}},"materialKeys":["iron","foliage","brass","timber","ashlar","stone","glass","emissive_rune","soil"],"mountMode":"ground_minY_0"},
  {"idx":5,"id":"mc_lit_dockside_crane_storm_lantern","name":"Dockside Crane Storm Lantern","nameEn":"Dockside Crane Storm Lantern","vs":0.025,"bounds":{"min":{"x":-0.5125,"y":0,"z":-0.2625},"max":{"x":0.5125,"y":2.5,"z":0.2625}},"materialKeys":["fabric","stone","timber","forged_metal","iron","brass","glass","emissive_rune"],"mountMode":"ground_minY_0"},
  {"idx":6,"id":"mc_lit_eave_bracket_wall_sconce","name":"Eave Bracket Wall Sconce","nameEn":"Eave Bracket Wall Sconce","vs":0.025,"bounds":{"min":{"x":-0.1375,"y":-0.425,"z":0},"max":{"x":0.1375,"y":0.425,"z":0.525}},"materialKeys":["iron","forged_metal","brass","glass","emissive_rune"],"mountMode":"wall_mount_flush_z0"},
  {"idx":7,"id":"mc_lit_gatehouse_stone_fire_bowl","name":"Gatehouse Stone Fire Bowl","nameEn":"Gatehouse Stone Fire Bowl","vs":0.025,"bounds":{"min":{"x":-0.55,"y":0,"z":-0.55},"max":{"x":0.55,"y":1.75,"z":0.55}},"materialKeys":["stone","brass","ashlar","iron","forged_metal","emissive_rune"],"mountMode":"ground_minY_0"},
  {"idx":8,"id":"mc_lit_glowing_apothecary_sign_post","name":"Glowing Apothecary Sign Post","nameEn":"Glowing Apothecary Sign Post","vs":0.025,"bounds":{"min":{"x":-0.6375,"y":0,"z":-0.2125},"max":{"x":0.6375,"y":2.85,"z":0.2125}},"materialKeys":["ashlar","timber","brass","stone","foliage","iron","emissive_rune","glass"],"mountMode":"ground_minY_0"},
  {"idx":9,"id":"mc_lit_glowing_smithy_sign_post","name":"Glowing Smithy Sign Post","nameEn":"Glowing Smithy Sign Post","vs":0.025,"bounds":{"min":{"x":-0.675,"y":0,"z":-0.2625},"max":{"x":0.675,"y":2.875,"z":0.2625}},"materialKeys":["iron","forged_metal","brass","timber","ashlar","stone","emissive_rune","glass"],"mountMode":"ground_minY_0"},
  {"idx":10,"id":"mc_lit_glowing_tavern_sign_post","name":"Glowing Tavern Sign Post","nameEn":"Glowing Tavern Sign Post","vs":0.025,"bounds":{"min":{"x":-0.7,"y":0,"z":-0.2375},"max":{"x":0.7,"y":3,"z":0.2375}},"materialKeys":["brass","timber","forged_metal","iron","stone","ashlar","emissive_rune","glass"],"mountMode":"ground_minY_0"},
  {"idx":11,"id":"mc_lit_harbor_stone_bollard_lamp","name":"Harbor Stone Bollard Lamp","nameEn":"Harbor Stone Bollard Lamp","vs":0.025,"bounds":{"min":{"x":-0.3125,"y":0,"z":-0.3125},"max":{"x":0.3125,"y":1.5,"z":0.3125}},"materialKeys":["forged_metal","brass","iron","glass","stone","emissive_rune","ashlar"],"mountMode":"ground_minY_0"},
  {"idx":12,"id":"mc_lit_harbor_tall_beacon_pillar","name":"Harbor Tall Beacon Pillar","nameEn":"Harbor Tall Beacon Pillar","vs":0.03125,"bounds":{"min":{"x":-0.5469,"y":0,"z":-0.5469},"max":{"x":0.5469,"y":4.8125,"z":0.5469}},"materialKeys":["forged_metal","brass","glass","iron","emissive_rune","stone","ashlar"],"mountMode":"ground_minY_0"},
  {"idx":13,"id":"mc_lit_market_catenary_lantern_span","name":"Market Catenary Lantern Span","nameEn":"Market Catenary Lantern Span","vs":0.03125,"bounds":{"min":{"x":-2.875,"y":0,"z":-0.3281},"max":{"x":2.875,"y":5.3438,"z":0.3281}},"materialKeys":["brass","timber","forged_metal","iron","fabric","stone","ashlar","glass","emissive_rune"],"mountMode":"ground_minY_0"},
  {"idx":14,"id":"mc_lit_plaza_tripod_iron_brazier","name":"Plaza Tripod Iron Brazier","nameEn":"Plaza Tripod Iron Brazier","vs":0.025,"bounds":{"min":{"x":-0.425,"y":0,"z":-0.4125},"max":{"x":0.425,"y":1.4,"z":0.4125}},"materialKeys":["forged_metal","iron","brass","emissive_rune","stone"],"mountMode":"ground_minY_0"},
  {"idx":15,"id":"mc_lit_roadside_milestone_lantern","name":"Roadside Milestone Lantern","nameEn":"Roadside Milestone Lantern","vs":0.025,"bounds":{"min":{"x":-0.3375,"y":0,"z":-0.325},"max":{"x":0.3375,"y":1.95,"z":0.325}},"materialKeys":["soil","stone","iron","glass","foliage","emissive_rune","brass","ashlar"],"mountMode":"ground_minY_0"},
  {"idx":16,"id":"mc_lit_single_arm_iron_streetlamp","name":"Single Arm Iron Streetlamp","nameEn":"Single Arm Iron Streetlamp","vs":0.025,"bounds":{"min":{"x":-0.4375,"y":0,"z":-0.1875},"max":{"x":0.4375,"y":3.3,"z":0.1875}},"materialKeys":["iron","brass","forged_metal","ashlar","stone","glass","emissive_rune"],"mountMode":"ground_minY_0"},
  {"idx":17,"id":"mc_lit_tavern_brass_wall_lantern","name":"Tavern Brass Wall Lantern","nameEn":"Tavern Brass Wall Lantern","vs":0.025,"bounds":{"min":{"x":-0.1375,"y":-0.375,"z":0},"max":{"x":0.1375,"y":0.375,"z":0.475}},"materialKeys":["brass","iron","emissive_rune","forged_metal","glass"],"mountMode":"wall_mount_flush_z0"},
  {"idx":18,"id":"mc_lit_town_square_fourway_lamp_clock","name":"Town Square Fourway Lamp Clock","nameEn":"Town Square Fourway Lamp Clock","vs":0.025,"bounds":{"min":{"x":-0.7375,"y":0,"z":-0.7375},"max":{"x":0.7375,"y":4.525,"z":0.7375}},"materialKeys":["iron","brass","forged_metal","glass","emissive_rune","tile","ashlar","stone"],"mountMode":"ground_minY_0"},
  {"idx":19,"id":"mc_lit_wilderness_trail_cairn_lantern","name":"Wilderness Trail Cairn Lantern","nameEn":"Wilderness Trail Cairn Lantern","vs":0.025,"bounds":{"min":{"x":-0.3875,"y":0,"z":-0.3375},"max":{"x":0.3875,"y":1.45,"z":0.3375}},"materialKeys":["soil","timber","stone","foliage","iron","glass","fabric","emissive_rune","brass"],"mountMode":"ground_minY_0"}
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
  const lore = `${name} (${nameEn}), sculpted lighting fixture at ${vs} m micro-voxel precision.`;
  const tags = Object.freeze(["city_and_road_lighting_fixtures","lighting","wave26c","prop"]);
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
    ...(mountMode === 'wall_mount_flush_z0' ? { allowSubmergedBelowZero: true } : {}),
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
