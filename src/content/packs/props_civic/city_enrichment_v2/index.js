/**
 * @file src/content/packs/props_civic/city_enrichment_v2/index.js
 * Lazy zero-Three.js aggregation pack (`pack_city_enrichment_v2`, 24 entries).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { PlaceableInteriorFurnishingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './w24_civ_covered_busk_kiosk.js';
import * as _m1 from './w24_civ_curved_plaza_bench_pair.js';
import * as _m2 from './w24_civ_dry_tiered_lion_fountain.js';
import * as _m3 from './w24_civ_dry_wall_spout_basin.js';
import * as _m4 from './w24_civ_statue_founder_equestrian.js';
import * as _m5 from './w24_civ_statue_guild_smith_plinth.js';
import * as _m6 from './w24_civ_statue_harbor_navigator.js';
import * as _m7 from './w24_loot_bandit_ironbound_chest.js';
import * as _m8 from './w24_loot_gilded_noble_coffer.js';
import * as _m9 from './w24_loot_harbor_smuggler_cache.js';
import * as _m10 from './w24_loot_runic_deepwell_reliquary.js';
import * as _m11 from './w24_loot_supply_barrel_stash.js';
import * as _m12 from './w24_loot_wooden_wayfarer_chest.js';
import * as _m13 from './w24_urb_canal_balustrade_4m.js';
import * as _m14 from './w24_urb_canal_flower_trough_empty.js';
import * as _m15 from './w24_urb_canal_railing_iron_4m.js';
import * as _m16 from './w24_urb_crosswalk_flagstone_4m.js';
import * as _m17 from './w24_urb_curb_corner_ramp_2m.js';
import * as _m18 from './w24_urb_curb_straight_4m.js';
import * as _m19 from './w24_urb_manhole_brass_cover.js';
import * as _m20 from './w24_urb_modular_stair_trim_4m.js';
import * as _m21 from './w24_urb_plaza_compass_medallion_6m.js';
import * as _m22 from './w24_civ_park_iron_gazebo_5m.js';
import * as _m23 from './w24_urb_castiron_tree_grate_pit.js';

export const PACK_ID = 'pack_city_enrichment_v2';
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
  _m20,
  _m21,
  _m22,
  _m23,
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"mc_civ_covered_busk_kiosk","name":"Covered Busk Kiosk","nameEn":"Covered Busk Kiosk","vs":0.03125,"bounds":{"min":{"x":-1.5,"y":0,"z":-1.3281},"max":{"x":1.5,"y":3.2813,"z":1.3281}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":1,"id":"mc_civ_curved_plaza_bench_pair","name":"Curved Plaza Bench Pair","nameEn":"Curved Plaza Bench Pair","vs":0.02,"bounds":{"min":{"x":-1.15,"y":0,"z":-1.45},"max":{"x":1.15,"y":1,"z":1.45}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":2,"id":"mc_civ_dry_tiered_lion_fountain","name":"Dry Tiered Lion Fountain","nameEn":"Dry Tiered Lion Fountain","vs":0.03125,"bounds":{"min":{"x":-1.5,"y":0,"z":-1.5},"max":{"x":1.5,"y":2.875,"z":1.5}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":3,"id":"mc_civ_dry_wall_spout_basin","name":"Dry Wall Spout Basin","nameEn":"Dry Wall Spout Basin","vs":0.02,"bounds":{"min":{"x":-0.68,"y":0,"z":-0.42},"max":{"x":0.68,"y":1.94,"z":0.42}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":4,"id":"mc_civ_statue_founder_equestrian","name":"Founder Equestrian Statue","nameEn":"Founder Equestrian Statue","vs":0.02,"bounds":{"min":{"x":-0.73,"y":0,"z":-1.17},"max":{"x":0.73,"y":4.68,"z":1.17}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":5,"id":"mc_civ_statue_guild_smith_plinth","name":"Guild Smith Statue Plinth","nameEn":"Guild Smith Statue Plinth","vs":0.016,"bounds":{"min":{"x":-0.632,"y":0,"z":-0.536},"max":{"x":0.632,"y":3.2,"z":0.536}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":6,"id":"mc_civ_statue_harbor_navigator","name":"Harbor Navigator Statue","nameEn":"Harbor Navigator Statue","vs":0.016,"bounds":{"min":{"x":-0.552,"y":0,"z":-0.552},"max":{"x":0.552,"y":3.056,"z":0.552}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":7,"id":"mc_loot_bandit_ironbound_chest","name":"Bandit Ironbound Chest","nameEn":"Bandit Ironbound Chest","vs":0.01,"bounds":{"min":{"x":-0.485,"y":0,"z":-0.275},"max":{"x":0.485,"y":0.6,"z":0.275}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":8,"id":"mc_loot_gilded_noble_coffer","name":"Gilded Noble Coffer","nameEn":"Gilded Noble Coffer","vs":0.01,"bounds":{"min":{"x":-0.455,"y":0,"z":-0.235},"max":{"x":0.455,"y":0.67,"z":0.235}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":9,"id":"mc_loot_harbor_smuggler_cache","name":"Harbor Smuggler Cache","nameEn":"Harbor Smuggler Cache","vs":0.01,"bounds":{"min":{"x":-0.495,"y":0,"z":-0.255},"max":{"x":0.495,"y":0.51,"z":0.255}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":10,"id":"mc_loot_runic_deepwell_reliquary","name":"Runic Deepwell Reliquary","nameEn":"Runic Deepwell Reliquary","vs":0.012,"bounds":{"min":{"x":-0.474,"y":0,"z":-0.33},"max":{"x":0.474,"y":0.924,"z":0.33}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":11,"id":"mc_loot_supply_barrel_stash","name":"Supply Barrel Stash","nameEn":"Supply Barrel Stash","vs":0.012,"bounds":{"min":{"x":-0.408,"y":0,"z":-0.3},"max":{"x":0.408,"y":0.864,"z":0.3}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":12,"id":"mc_loot_wooden_wayfarer_chest","name":"Wooden Wayfarer Chest","nameEn":"Wooden Wayfarer Chest","vs":0.012,"bounds":{"min":{"x":-0.45,"y":0,"z":-0.264},"max":{"x":0.45,"y":0.696,"z":0.264}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":13,"id":"mc_urb_canal_balustrade_4m","name":"Canal Stone Balustrade 4m","nameEn":"Canal Stone Balustrade 4m","vs":0.02,"bounds":{"min":{"x":-2,"y":0,"z":-0.28},"max":{"x":2,"y":1.24,"z":0.28}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":14,"id":"mc_urb_canal_flower_trough_empty","name":"Canal Stone Flower Trough Empty","nameEn":"Canal Stone Flower Trough Empty","vs":0.016,"bounds":{"min":{"x":-0.912,"y":0,"z":-0.328},"max":{"x":0.912,"y":0.624,"z":0.328}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":15,"id":"mc_urb_canal_railing_iron_4m","name":"Canal Wrought-Iron Railing 4m","nameEn":"Canal Wrought-Iron Railing 4m","vs":0.02,"bounds":{"min":{"x":-2,"y":0,"z":-0.23},"max":{"x":2,"y":1.22,"z":0.23}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":16,"id":"mc_urb_crosswalk_flagstone_4m","name":"Civic Crosswalk Flagstone (4m)","nameEn":"Civic Crosswalk Flagstone (4m)","vs":0.02,"bounds":{"min":{"x":-2,"y":0,"z":-2},"max":{"x":2,"y":0.22,"z":2}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":17,"id":"mc_urb_curb_corner_ramp_2m","name":"Curved Granite Corner Curb Ramp (2m)","nameEn":"Curved Granite Corner Curb Ramp (2m)","vs":0.02,"bounds":{"min":{"x":-1,"y":0,"z":-1},"max":{"x":1,"y":0.24,"z":1}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":18,"id":"mc_urb_curb_straight_4m","name":"Dressed Granite Straight Curb with Drainage Slot (4m)","nameEn":"Dressed Granite Straight Curb with Drainage Slot (4m)","vs":0.02,"bounds":{"min":{"x":-2,"y":0,"z":-0.56},"max":{"x":2,"y":0.24,"z":0.56}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":19,"id":"mc_urb_manhole_brass_cover","name":"Aged Brass Manhole Cover","nameEn":"Aged Brass Manhole Cover","vs":0.01,"bounds":{"min":{"x":-0.68,"y":0,"z":-0.68},"max":{"x":0.68,"y":0.15,"z":0.68}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":20,"id":"mc_urb_modular_stair_trim_4m","name":"Modular Civic Stone Stair Trim (4m)","nameEn":"Modular Civic Stone Stair Trim (4m)","vs":0.025,"bounds":{"min":{"x":-2,"y":0,"z":-1.1},"max":{"x":2,"y":1.275,"z":1.1}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":21,"id":"mc_urb_plaza_compass_medallion_6m","name":"Plaza Compass Medallion (6m)","nameEn":"Plaza Compass Medallion (6m)","vs":0.025,"bounds":{"min":{"x":-2.95,"y":0,"z":-2.95},"max":{"x":2.95,"y":0.375,"z":2.95}},"materialKeys":["stone","timber","iron","brass"]},
  {"idx":22,"id":"mc_civ_park_iron_gazebo_5m","name":"Wrought-Iron Park Gazebo (5m)","nameEn":"Wrought-Iron Park Gazebo (5m)","vs":0.03125,"bounds":{"min":{"x":-2.4063,"y":0,"z":-2.4063},"max":{"x":2.4063,"y":4.375,"z":2.4063}},"materialKeys":["stone","timber","iron","brass","copper"]},
  {"idx":23,"id":"mc_urb_castiron_tree_grate_pit","name":"Cast-Iron Tree Grate Pit","nameEn":"Cast-Iron Tree Grate Pit","vs":0.025,"bounds":{"min":{"x":-1.1,"y":0,"z":-1.1},"max":{"x":1.1,"y":0.325,"z":1.1}},"materialKeys":["stone","iron","brass"]}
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
  const tags = Object.freeze(['city_enrichment_v2', 'wave25c2', 'prop']);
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
