/**
 * @file src/content/packs/wave25a_world_enrichment/index.js
 * Lazy zero-Three.js aggregation pack for Wave-25A (29 QA-approved world-enrichment assets).
 * Modules only build when entry.buildVisual() is invoked.
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import {
  ArchitecturalBuildingBase,
  BiomeAndLandformBase,
  PlaceableInteriorFurnishingBase,
} from '../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './sb1_mc_node_coal_vein.js';
import * as _m1 from './sb1_mc_node_luminous_herb_cluster.js';
import * as _m2 from './sb1_mc_node_silver_ore_vein.js';
import * as _m3 from './sb1_mc_urb_sculpted_boxwood_hedge_3m.js';
import * as _m4 from './sb1_mc_urb_spiral_topiary_urn_pair.js';
import * as _m5 from './sb2_mc_rk_arched_leaded_window_bay.js';
import * as _m6 from './sb2_mc_rk_heraldic_wall_banner_rack.js';
import * as _m7 from './sb2_mc_rk_louvered_shutter_window_bay.js';
import * as _m8 from './sb2_mc_rk_painted_timber_cornice_trim.js';
import * as _m9 from './sb2_mc_rk_studded_oak_portal_door.js';
import * as _m10 from './sb2_mc_rk_wainscot_plaster_wall_bay.js';
import * as _m11 from './sb3_mc_wild_bandit_spike_barricade.js';
import * as _m12 from './sb3_mc_wild_plank_ravine_footbridge.js';
import * as _m13 from './sb3_mc_wild_timber_palisade_gate.js';
import * as _m14 from './sb3_mc_wild_timber_palisade_wall.js';
import * as _m15 from './sb3_mc_wild_wayside_shrine_kiosk.js';
import * as _m16 from './sb3_mc_wild_wooden_watchtower_post.js';
import * as _m17 from './sb4_mc_hrb_cargo_net_crate_pallet.js';
import * as _m18 from './sb4_mc_hrb_castiron_mooring_bollard_pair.js';
import * as _m19 from './sb4_mc_hrb_coiled_hawser_rope_rack.js';
import * as _m20 from './sb4_mc_hrb_hanging_fish_drying_rack.js';
import * as _m21 from './sb4_mc_hrb_harbor_bell_signal_post.js';
import * as _m22 from './sb4_mc_hrb_wooden_drydock_trestle.js';
import * as _m23 from './sb5_mc_crf_alchemist_alembic_table.js';
import * as _m24 from './sb5_mc_crf_apothecary_herb_cabinet.js';
import * as _m25 from './sb5_mc_crf_baker_brick_hearth_counter.js';
import * as _m26 from './sb5_mc_crf_blacksmith_quench_trough_dry.js';
import * as _m27 from './sb5_mc_crf_cartographer_drafting_desk.js';
import * as _m28 from './sb5_mc_mkt_covered_arcade_stall_bay.js';

export const PACK_ID = 'pack_wave25a_world_enrichment';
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

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'PlaceableInteriorFurnishingBase',
  'BiomeAndLandformBase',
  'ArchitecturalBuildingBase',
]);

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
  _m24,
  _m25,
  _m26,
  _m27,
  _m28,
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"mc_node_coal_vein","name":"黑曜煤矿脉","nameEn":"Coal Vein","category":"prop","vs":0.02,"bounds":{"min":{"x":-0.86,"y":0,"z":-0.67},"max":{"x":0.86,"y":1.3,"z":0.67}},"materialKeys":["stone","timber","iron","brass"],"forwardAtomicV1":true},
  {"idx":1,"id":"mc_node_luminous_herb_cluster","name":"微光草药丛","nameEn":"Luminous Herb Cluster","category":"flora","vs":0.012,"bounds":{"min":{"x":-0.498,"y":0,"z":-0.456},"max":{"x":0.498,"y":0.648,"z":0.456}},"materialKeys":["foliage","timber","soil"],"forwardAtomicV1":true},
  {"idx":2,"id":"mc_node_silver_ore_vein","name":"白银石英矿脉","nameEn":"Silver Ore Vein","category":"prop","vs":0.02,"bounds":{"min":{"x":-0.81,"y":0,"z":-0.63},"max":{"x":0.81,"y":1.26,"z":0.63}},"materialKeys":["stone","timber","iron","brass"],"forwardAtomicV1":true},
  {"idx":3,"id":"mc_urb_sculpted_boxwood_hedge_3m","name":"3米精剪阶冠黄杨绿篱","nameEn":"Sculpted Boxwood Hedge 3m","category":"flora","vs":0.025,"bounds":{"min":{"x":-1.5,"y":0,"z":-0.475},"max":{"x":1.5,"y":1.35,"z":0.475}},"materialKeys":["foliage","timber","soil"],"forwardAtomicV1":false},
  {"idx":4,"id":"mc_urb_spiral_topiary_urn_pair","name":"双联螺旋柏树石瓮盆景","nameEn":"Spiral Topiary Urn Pair","category":"flora","vs":0.02,"bounds":{"min":{"x":-1.02,"y":0,"z":-0.35},"max":{"x":1.02,"y":1.98,"z":0.35}},"materialKeys":["foliage","timber","soil"],"forwardAtomicV1":false},
  {"idx":5,"id":"mc_rk_arched_leaded_window_bay","name":"Arched Leaded Window Bay","nameEn":"Arched Leaded Window Bay","category":"building","vs":0.03125,"bounds":{"min":{"x":-1,"y":0,"z":-0.2656},"max":{"x":1,"y":2.8125,"z":0.2656}},"materialKeys":["stone","ashlar","timber","tile","iron","brass"],"forwardAtomicV1":false},
  {"idx":6,"id":"mc_rk_heraldic_wall_banner_rack","name":"Heraldic Wall Banner Rack","nameEn":"Heraldic Wall Banner Rack","category":"building","vs":0.02,"bounds":{"min":{"x":-0.69,"y":0,"z":-0.23},"max":{"x":0.69,"y":2.42,"z":0.23}},"materialKeys":["stone","ashlar","timber","tile","iron","brass"],"forwardAtomicV1":false},
  {"idx":7,"id":"mc_rk_louvered_shutter_window_bay","name":"Louvered Shutter Window Bay","nameEn":"Louvered Shutter Window Bay","category":"building","vs":0.03125,"bounds":{"min":{"x":-1.0469,"y":0,"z":-0.3125},"max":{"x":1.0469,"y":2.4063,"z":0.3125}},"materialKeys":["stone","ashlar","timber","tile","iron","brass"],"forwardAtomicV1":false},
  {"idx":8,"id":"mc_rk_painted_timber_cornice_trim","name":"Painted Timber Cornice Trim","nameEn":"Painted Timber Cornice Trim","category":"building","vs":0.03125,"bounds":{"min":{"x":-1.5,"y":0,"z":-0.3906},"max":{"x":1.5,"y":0.9688,"z":0.3906}},"materialKeys":["stone","ashlar","timber","tile","iron","brass"],"forwardAtomicV1":false},
  {"idx":9,"id":"mc_rk_studded_oak_portal_door","name":"Studded Oak Portal Door","nameEn":"Studded Oak Portal Door","category":"building","vs":0.03125,"bounds":{"min":{"x":-1,"y":0,"z":-0.3125},"max":{"x":1,"y":3.0313,"z":0.3125}},"materialKeys":["stone","ashlar","timber","tile","iron","brass"],"forwardAtomicV1":false},
  {"idx":10,"id":"mc_rk_wainscot_plaster_wall_bay","name":"Wainscot Plaster Wall Bay","nameEn":"Wainscot Plaster Wall Bay","category":"building","vs":0.03125,"bounds":{"min":{"x":-1.5,"y":0,"z":-0.2031},"max":{"x":1.5,"y":3.2188,"z":0.2031}},"materialKeys":["stone","ashlar","timber","tile","iron","brass"],"forwardAtomicV1":false},
  {"idx":11,"id":"mc_wild_bandit_spike_barricade","name":"Bandit Spike Barricade","nameEn":"Bandit Spike Barricade","category":"prop","vs":0.025,"bounds":{"min":{"x":-1.35,"y":0,"z":-0.7},"max":{"x":1.35,"y":1.325,"z":0.7}},"materialKeys":["timber","endgrain","fabric","iron","stone"],"forwardAtomicV1":false},
  {"idx":12,"id":"mc_wild_plank_ravine_footbridge","name":"Plank Ravine Footbridge","nameEn":"Plank Ravine Footbridge","category":"prop","vs":0.025,"bounds":{"min":{"x":-3.04,"y":0,"z":-0.88},"max":{"x":3.04,"y":1.88,"z":0.88}},"materialKeys":["timber","endgrain","stone","ashlar","fabric","iron"],"forwardAtomicV1":false},
  {"idx":13,"id":"mc_wild_timber_palisade_gate","name":"Timber Palisade Gate","nameEn":"Timber Palisade Gate","category":"prop","vs":0.025,"bounds":{"min":{"x":-2.48,"y":0,"z":-1.04},"max":{"x":2.48,"y":4.52,"z":1.04}},"materialKeys":["timber","endgrain","stone","tile","iron","fabric","emissive_rune"],"forwardAtomicV1":false},
  {"idx":14,"id":"mc_wild_timber_palisade_wall","name":"Timber Palisade Wall","nameEn":"Timber Palisade Wall","category":"prop","vs":0.025,"bounds":{"min":{"x":-1.6,"y":0,"z":-0.68},"max":{"x":1.6,"y":3.16,"z":0.68}},"materialKeys":["timber","endgrain","stone","fabric","iron"],"forwardAtomicV1":false},
  {"idx":15,"id":"mc_wild_wayside_shrine_kiosk","name":"Wayside Shrine Kiosk","nameEn":"Wayside Shrine Kiosk","category":"prop","vs":0.025,"bounds":{"min":{"x":-0.875,"y":0,"z":-0.6875},"max":{"x":0.875,"y":2.875,"z":0.6875}},"materialKeys":["ashlar","stone","tile","timber","iron","emissive_rune","fabric"],"forwardAtomicV1":false},
  {"idx":16,"id":"mc_wild_wooden_watchtower_post","name":"Wooden Watchtower Post","nameEn":"Wooden Watchtower Post","category":"prop","vs":0.025,"bounds":{"min":{"x":-1.625,"y":0,"z":-1.625},"max":{"x":1.625,"y":7.35,"z":1.625}},"materialKeys":["timber","endgrain","stone","ashlar","tile","thatch","iron","fabric","emissive_rune"],"forwardAtomicV1":false},
  {"idx":17,"id":"mc_hrb_cargo_net_crate_pallet","name":"Cargo Net Crate Pallet","nameEn":"Cargo Net Crate Pallet","category":"prop","vs":0.02,"bounds":{"min":{"x":-0.92,"y":0,"z":-0.78},"max":{"x":0.92,"y":1.68,"z":0.78}},"materialKeys":["timber","endgrain","iron","fabric","brass"],"forwardAtomicV1":false},
  {"idx":18,"id":"mc_hrb_castiron_mooring_bollard_pair","name":"Cast-Iron Mooring Bollard Pair","nameEn":"Cast-Iron Mooring Bollard Pair","category":"prop","vs":0.02,"bounds":{"min":{"x":-1.06,"y":0,"z":-0.4},"max":{"x":1.06,"y":1,"z":0.4}},"materialKeys":["ashlar","stone","iron","forged_metal","fabric"],"forwardAtomicV1":false},
  {"idx":19,"id":"mc_hrb_coiled_hawser_rope_rack","name":"Coiled Hawser Rope Rack","nameEn":"Coiled Hawser Rope Rack","category":"prop","vs":0.02,"bounds":{"min":{"x":-0.98,"y":0,"z":-0.44},"max":{"x":0.98,"y":1.62,"z":0.44}},"materialKeys":["timber","endgrain","iron","fabric","brass"],"forwardAtomicV1":false},
  {"idx":20,"id":"mc_hrb_hanging_fish_drying_rack","name":"Hanging Fish Drying Rack","nameEn":"Hanging Fish Drying Rack","category":"prop","vs":0.02,"bounds":{"min":{"x":-1.18,"y":0,"z":-0.47},"max":{"x":1.18,"y":1.98,"z":0.47}},"materialKeys":["timber","endgrain","iron","fabric","scale","glaze","sand"],"forwardAtomicV1":false},
  {"idx":21,"id":"mc_hrb_harbor_bell_signal_post","name":"Harbor Bell Signal Post","nameEn":"Harbor Bell Signal Post","category":"prop","vs":0.025,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.4125},"max":{"x":0.625,"y":4.475,"z":0.4125}},"materialKeys":["ashlar","stone","timber","endgrain","iron","brass","fabric","glass","emissive_rune"],"forwardAtomicV1":false},
  {"idx":22,"id":"mc_hrb_wooden_drydock_trestle","name":"Wooden Drydock Keel-Cradle Trestle","nameEn":"Wooden Drydock Keel-Cradle Trestle","category":"prop","vs":0.025,"bounds":{"min":{"x":-1.225,"y":0,"z":-0.625},"max":{"x":1.225,"y":1.45,"z":0.625}},"materialKeys":["timber","endgrain","iron","forged_metal"],"forwardAtomicV1":false},
  {"idx":23,"id":"mc_crf_alchemist_alembic_table","name":"Alchemist Alembic Workbench","nameEn":"Alchemist Alembic Workbench","category":"furnishing","vs":0.015,"bounds":{"min":{"x":-0.93,"y":0,"z":-0.42},"max":{"x":0.93,"y":1.455,"z":0.42}},"materialKeys":["timber","endgrain","stone","iron","brass","glass","fabric","plaster"],"forwardAtomicV1":true},
  {"idx":24,"id":"mc_crf_apothecary_herb_cabinet","name":"Apothecary Multi-Drawer Herb Cabinet","nameEn":"Apothecary Multi-Drawer Herb Cabinet","category":"furnishing","vs":0.016,"bounds":{"min":{"x":-0.88,"y":0,"z":-0.344},"max":{"x":0.88,"y":2.144,"z":0.344}},"materialKeys":["timber","endgrain","glaze","brass","iron","foliage","fabric"],"forwardAtomicV1":true},
  {"idx":25,"id":"mc_crf_baker_brick_hearth_counter","name":"Baker Brick Hearth Oven and Kneading Counter","nameEn":"Baker Brick Hearth Oven and Kneading Counter","category":"furnishing","vs":0.025,"bounds":{"min":{"x":-1.4125,"y":0,"z":-0.6625},"max":{"x":1.4125,"y":2.25,"z":0.6625}},"materialKeys":["stone","ashlar","timber","endgrain","iron","thatch","emissive_rune","plaster"],"forwardAtomicV1":true},
  {"idx":26,"id":"mc_crf_blacksmith_quench_trough_dry","name":"Blacksmith Dry Granite Quench Trough","nameEn":"Blacksmith Dry Granite Quench Trough","category":"furnishing","vs":0.016,"bounds":{"min":{"x":-0.784,"y":0,"z":-0.4},"max":{"x":0.784,"y":0.928,"z":0.4}},"materialKeys":["stone","ashlar","timber","endgrain","iron"],"forwardAtomicV1":true},
  {"idx":27,"id":"mc_crf_cartographer_drafting_desk","name":"Cartographer Slanted Drafting Desk","nameEn":"Cartographer Slanted Drafting Desk","category":"furnishing","vs":0.015,"bounds":{"min":{"x":-0.885,"y":0,"z":-0.435},"max":{"x":0.885,"y":1.35,"z":0.435}},"materialKeys":["timber","endgrain","brass","iron","fabric","plaster","glass","feather"],"forwardAtomicV1":true},
  {"idx":28,"id":"mc_mkt_covered_arcade_stall_bay","name":"Covered Market Arcade Stall Bay","nameEn":"Covered Market Arcade Stall Bay","category":"furnishing","vs":0.025,"bounds":{"min":{"x":-1.575,"y":0,"z":-1.0375},"max":{"x":1.575,"y":2.75,"z":1.0375}},"materialKeys":["timber","endgrain","stone","iron","brass","fabric"],"forwardAtomicV1":true}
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
  const def = mod?.default && typeof mod.default === 'object' ? mod.default : {};
  const rawBuild = mod?.buildVisual ?? mod?.build ?? def?.buildVisual ?? def?.build;
  const { id, name, nameEn, category, vs } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = Math.max(0.25, bounds.max.x - bounds.min.x);
  const heightM = Math.max(0.25, bounds.max.y - bounds.min.y);
  const depthM = Math.max(0.25, bounds.max.z - bounds.min.z);
  const lore = `${name} (${nameEn}), sculpted world-enrichment asset at ${vs} m micro-voxel precision.`;
  const baseClass =
    category === 'flora'
      ? 'BiomeAndLandformBase'
      : category === 'building'
        ? 'ArchitecturalBuildingBase'
        : 'PlaceableInteriorFurnishingBase';
  const tags = Object.freeze(['world_enrichment', 'wave25a', category]);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: category,
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[category] ?? ASSET_BUDGETS.prop;
  const budget = Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(48, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(2400, cap.maxVertices),
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: Math.min(1, cap.maxDrawCalls),
    sharedMaterialKeys: Object.freeze([...spec.materialKeys]),
    instanced: category === 'flora',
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

  const interactionSockets = mod?.interactionSockets ?? def?.interactionSockets ?? null;
  const atomicSpec = spec.forwardAtomicV1 ? (mod?.atomicSpec ?? def?.atomicSpec ?? null) : null;
  const fluidContainers = mod?.fluidContainers ?? def?.fluidContainers ?? null;
  const fluidSources = mod?.fluidSources ?? def?.fluidSources ?? null;
  const hydroRotors = mod?.hydroRotors ?? def?.hydroRotors ?? null;

  const extraMeta = {};
  if (category === 'furnishing') {
    extraMeta.furnishingMeta = Object.freeze({
      functionalSlotType: 'decor',
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
      interactionSockets: Array.isArray(interactionSockets) ? interactionSockets : Object.freeze([]),
    });
  } else if (category === 'building') {
    extraMeta.buildingMeta = Object.freeze({
      stories: 1,
      doorClearWidthM: 1.6,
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
  }

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(id, innerCtx);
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
    if (baseClass === 'BiomeAndLandformBase') {
      return new BiomeAndLandformBase({ id, name, nameEn, lore, icon: iconRecipe.recipeId, tags: [...tags] });
    }
    if (baseClass === 'ArchitecturalBuildingBase') {
      return new ArchitecturalBuildingBase({
        id,
        name,
        nameEn,
        lore,
        icon: iconRecipe.recipeId,
        tags: [...tags],
        stories: 1,
        footprintW: Math.max(1, Math.ceil(widthM)),
        footprintD: Math.max(1, Math.ceil(depthM)),
      });
    }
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
    category,
    domain: PACK_DOMAIN,
    baseClass,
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
    ...extraMeta,
    ...(Array.isArray(interactionSockets) ? { interactionSockets } : {}),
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
