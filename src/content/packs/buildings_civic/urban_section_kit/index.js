/**
 * @file src/content/packs/buildings_civic/urban_section_kit/index.js
 * Lazy zero-Three.js aggregation pack (`pack_urban_section_kit`, 32 modular street-section curb, drainage, greenbelt, harbor and road-transition kits, BLD-URBAN-SECTION-32).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { PlaceableInteriorFurnishingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './u_sec_alley_threshold_step_drain.js';
import * as _m1 from './u_sec_arcade_plinth_gutter_apron.js';
import * as _m2 from './u_sec_canal_parapet_endcap_lantern.js';
import * as _m3 from './u_sec_channel_stone_trough_dry.js';
import * as _m4 from './u_sec_curb_bollard_iron_pair.js';
import * as _m5 from './u_sec_curb_corner_90_basalt.js';
import * as _m6 from './u_sec_curb_corner_radius_limestone.js';
import * as _m7 from './u_sec_curb_drop_ramp_wagon.js';
import * as _m8 from './u_sec_curb_guardstone_corner.js';
import * as _m9 from './u_sec_curb_step_double_civic.js';
import * as _m10 from './u_sec_drain_catch_cover_brass.js';
import * as _m11 from './u_sec_drain_culvert_arch_headwall.js';
import * as _m12 from './u_sec_greenbelt_edging_timber_peg.js';
import * as _m13 from './u_sec_gutter_grate_cast_iron_straight.js';
import * as _m14 from './u_sec_gutter_grate_corner_basin.js';
import * as _m15 from './u_sec_harbor_iron_cleat_ring_block.js';
import * as _m16 from './u_sec_harbor_mooring_bollard_heavy.js';
import * as _m17 from './u_sec_harbor_quay_ladder_recessed.js';
import * as _m18 from './u_sec_harbor_rope_coil_winch_post.js';
import * as _m19 from './u_sec_harbor_stone_slipway_apron.js';
import * as _m20 from './u_sec_harbor_timber_fender_pile.js';
import * as _m21 from './u_sec_manhole_ornate_city_seal.js';
import * as _m22 from './u_sec_market_awning_anchor_socket.js';
import * as _m23 from './u_sec_planter_low_ashlar_hedgebox.js';
import * as _m24 from './u_sec_plaza_flowerbed_octagon_kerb.js';
import * as _m25 from './u_sec_road_crosswalk_granite_strip.js';
import * as _m26 from './u_sec_road_edge_milestone_kerb.js';
import * as _m27 from './u_sec_street_notice_plinth_stone.js';
import * as _m28 from './u_sec_treepit_iron_grille_square.js';
import * as _m29 from './u_sec_treepit_raised_granite_collar.js';
import * as _m30 from './u_sec_verge_moss_cobble_transition.js';
import * as _m31 from './u_sec_wagon_wheel_rub_guard_iron.js';

export const PACK_ID = 'pack_urban_section_kit';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'buildings_civic';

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
  _m24,
  _m25,
  _m26,
  _m27,
  _m28,
  _m29,
  _m30,
  _m31,
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"u_sec_alley_threshold_step_drain","name":"窄巷入口石门槛与横截水沟","nameEn":"Alley Threshold Step Drain","vs":0.05,"subGroup":"road_transition","bounds":{"min":{"x":-1.1,"y":0,"z":-0.6},"max":{"x":1.1,"y":0.4,"z":0.6}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":1,"id":"u_sec_arcade_plinth_gutter_apron","name":"拱廊柱础与排水石槽衔接台","nameEn":"Arcade Plinth Gutter Apron","vs":0.05,"subGroup":"road_transition","bounds":{"min":{"x":-1.2,"y":0,"z":-0.7},"max":{"x":1.2,"y":0.55,"z":0.7}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":2,"id":"u_sec_canal_parapet_endcap_lantern","name":"运河石栏收口墩与铁艺矮灯座","nameEn":"Canal Parapet Endcap Lantern","vs":0.05,"subGroup":"road_transition","bounds":{"min":{"x":-0.55,"y":0,"z":-0.55},"max":{"x":0.55,"y":1.65,"z":0.55}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":3,"id":"u_sec_channel_stone_trough_dry","name":"干式凿槽条石排雨浅渠","nameEn":"Channel Stone Trough Dry","vs":0.05,"subGroup":"drainage","bounds":{"min":{"x":-1.2,"y":0,"z":-0.4},"max":{"x":1.2,"y":0.25,"z":0.4}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":4,"id":"u_sec_curb_bollard_iron_pair","name":"铸铁链环路沿护柱双联","nameEn":"Curb Bollard Iron Pair","vs":0.05,"subGroup":"curb_step","bounds":{"min":{"x":-0.8,"y":0,"z":-0.25},"max":{"x":0.8,"y":0.95,"z":0.25}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":5,"id":"u_sec_curb_corner_90_basalt","name":"玄武岩直角路沿转角","nameEn":"Basalt 90-Degree Curb Corner","vs":0.05,"subGroup":"curb_step","bounds":{"min":{"x":-0.75,"y":0,"z":-0.75},"max":{"x":0.75,"y":0.35,"z":0.75}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":6,"id":"u_sec_curb_corner_radius_limestone","name":"石灰岩弧形路沿转角","nameEn":"Limestone Curved Radius Curb Corner","vs":0.05,"subGroup":"curb_step","bounds":{"min":{"x":-1,"y":0,"z":-1},"max":{"x":1,"y":0.35,"z":1}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":7,"id":"u_sec_curb_drop_ramp_wagon","name":"马车降坡石砌路沿坡道","nameEn":"Stone Wagon Drop-Curb Ramp","vs":0.05,"subGroup":"curb_step","bounds":{"min":{"x":-1.2,"y":0,"z":-0.7},"max":{"x":1.2,"y":0.35,"z":0.7}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":8,"id":"u_sec_curb_guardstone_corner","name":"防撞斜切青石转角护角石","nameEn":"Curb Guardstone Corner","vs":0.05,"subGroup":"curb_step","bounds":{"min":{"x":-0.4,"y":0,"z":-0.4},"max":{"x":0.4,"y":0.75,"z":0.4}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":9,"id":"u_sec_curb_step_double_civic","name":"双级市政雕花人行道石阶","nameEn":"Civic Carved Double Sidewalk Steps","vs":0.05,"subGroup":"curb_step","bounds":{"min":{"x":-1.2,"y":0,"z":-0.7},"max":{"x":1.2,"y":0.45,"z":0.7}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":10,"id":"u_sec_drain_catch_cover_brass","name":"铜嵌石框街口暗渠井盖","nameEn":"Drain Catch Cover Brass","vs":0.05,"subGroup":"drainage","bounds":{"min":{"x":-0.5,"y":0,"z":-0.5},"max":{"x":0.5,"y":0.2,"z":0.5}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":11,"id":"u_sec_drain_culvert_arch_headwall","name":"石拱排水暗涵出水口挡墙","nameEn":"Drain Culvert Arch Headwall","vs":0.05,"subGroup":"drainage","bounds":{"min":{"x":-1.1,"y":0,"z":-0.6},"max":{"x":1.1,"y":1.35,"z":0.6}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":12,"id":"u_sec_greenbelt_edging_timber_peg","name":"防腐木桩卵石绿化带镶边","nameEn":"Greenbelt Edging Timber Peg","vs":0.05,"subGroup":"greenbelt","bounds":{"min":{"x":-1.2,"y":0,"z":-0.35},"max":{"x":1.2,"y":0.4,"z":0.35}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":13,"id":"u_sec_gutter_grate_cast_iron_straight","name":"直段铸铁排水明沟格栅","nameEn":"Gutter Grate Cast Iron Straight","vs":0.05,"subGroup":"drainage","bounds":{"min":{"x":-1,"y":0,"z":-0.3},"max":{"x":1,"y":0.25,"z":0.3}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":14,"id":"u_sec_gutter_grate_corner_basin","name":"转角雨水集水井铸铁箅","nameEn":"Gutter Grate Corner Basin","vs":0.05,"subGroup":"drainage","bounds":{"min":{"x":-0.5,"y":0,"z":-0.5},"max":{"x":0.5,"y":0.35,"z":0.5}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":15,"id":"u_sec_harbor_iron_cleat_ring_block","name":"码头玄武岩嵌铁环系船墩","nameEn":"Harbor Iron Cleat Ring Block","vs":0.05,"subGroup":"harbor","bounds":{"min":{"x":-0.6,"y":0,"z":-0.6},"max":{"x":0.6,"y":0.65,"z":0.6}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":16,"id":"u_sec_harbor_mooring_bollard_heavy","name":"港口重型铸铁系缆蘑菇桩","nameEn":"Harbor Mooring Bollard Heavy","vs":0.05,"subGroup":"harbor","bounds":{"min":{"x":-0.5,"y":0,"z":-0.5},"max":{"x":0.5,"y":0.95,"z":0.5}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":17,"id":"u_sec_harbor_quay_ladder_recessed","name":"码头石壁内嵌铁梯登岸口","nameEn":"Harbor Quay Ladder Recessed","vs":0.05,"subGroup":"harbor","bounds":{"min":{"x":-0.7,"y":0,"z":-0.4},"max":{"x":0.7,"y":2.2,"z":0.4}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":18,"id":"u_sec_harbor_rope_coil_winch_post","name":"港岸盘缆木绞盘与铁链立柱","nameEn":"Harbor Rope Coil Winch Post","vs":0.05,"subGroup":"harbor","bounds":{"min":{"x":-0.725,"y":0,"z":-0.6},"max":{"x":0.725,"y":1.25,"z":0.6}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":19,"id":"u_sec_harbor_stone_slipway_apron","name":"防滑刻槽港口斜坡下水石台","nameEn":"Harbor Stone Slipway Apron","vs":0.05,"subGroup":"harbor","bounds":{"min":{"x":-1.5,"y":0,"z":-1.2},"max":{"x":1.5,"y":0.85,"z":1.2}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":20,"id":"u_sec_harbor_timber_fender_pile","name":"包铁橡木防撞护岸排桩","nameEn":"Harbor Timber Fender Pile","vs":0.05,"subGroup":"harbor","bounds":{"min":{"x":-0.9,"y":0,"z":-0.325},"max":{"x":0.9,"y":1.8,"z":0.325}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":21,"id":"u_sec_manhole_ornate_city_seal","name":"城徽浮雕重型铸铁窨井盖","nameEn":"Manhole Ornate City Seal","vs":0.05,"subGroup":"drainage","bounds":{"min":{"x":-0.6,"y":0,"z":-0.6},"max":{"x":0.6,"y":0.2,"z":0.6}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":22,"id":"u_sec_market_awning_anchor_socket","name":"集市石座铸铁遮阳篷地锚墩","nameEn":"Market Awning Anchor Socket","vs":0.05,"subGroup":"road_transition","bounds":{"min":{"x":-0.425,"y":0,"z":-0.425},"max":{"x":0.425,"y":0.55,"z":0.425}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":23,"id":"u_sec_planter_low_ashlar_hedgebox","name":"方石矮墙街边修剪灌木花池","nameEn":"Planter Low Ashlar Hedgebox","vs":0.05,"subGroup":"greenbelt","bounds":{"min":{"x":-1.4,"y":0,"z":-0.55},"max":{"x":1.4,"y":0.95,"z":0.55}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":24,"id":"u_sec_plaza_flowerbed_octagon_kerb","name":"八角石缘广场中心低矮花坛","nameEn":"Plaza Flowerbed Octagon Kerb","vs":0.05,"subGroup":"greenbelt","bounds":{"min":{"x":-1.3,"y":0,"z":-1.3},"max":{"x":1.3,"y":0.75,"z":1.3}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":25,"id":"u_sec_road_crosswalk_granite_strip","name":"浅色花岗岩条石过街斑马带","nameEn":"Road Crosswalk Granite Strip","vs":0.05,"subGroup":"road_transition","bounds":{"min":{"x":-1.6,"y":0,"z":-0.8},"max":{"x":1.6,"y":0.2,"z":0.8}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":26,"id":"u_sec_road_edge_milestone_kerb","name":"石砌路肩刻字里碑护墩","nameEn":"Road Edge Milestone Kerb","vs":0.05,"subGroup":"road_transition","bounds":{"min":{"x":-0.6,"y":0,"z":-0.45},"max":{"x":0.6,"y":1.15,"z":0.45}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":27,"id":"u_sec_street_notice_plinth_stone","name":"石基带檐街区指路告示矮碑","nameEn":"Street Notice Plinth Stone","vs":0.05,"subGroup":"road_transition","bounds":{"min":{"x":-0.7,"y":0,"z":-0.35},"max":{"x":0.7,"y":1.75,"z":0.35}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":28,"id":"u_sec_treepit_iron_grille_square","name":"方形雕花铸铁行道树池箅","nameEn":"Treepit Iron Grille Square","vs":0.05,"subGroup":"greenbelt","bounds":{"min":{"x":-0.9,"y":0,"z":-0.9},"max":{"x":0.9,"y":0.25,"z":0.9}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":29,"id":"u_sec_treepit_raised_granite_collar","name":"花岗岩抬高砌边行道树池","nameEn":"Treepit Raised Granite Collar","vs":0.05,"subGroup":"greenbelt","bounds":{"min":{"x":-1,"y":0,"z":-1},"max":{"x":1,"y":0.5,"z":1}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":30,"id":"u_sec_verge_moss_cobble_transition","name":"青苔鹅卵石路肩草地过渡带","nameEn":"Verge Moss Cobble Transition","vs":0.05,"subGroup":"greenbelt","bounds":{"min":{"x":-1.2,"y":0,"z":-0.6},"max":{"x":1.2,"y":0.3,"z":0.6}},"materialKeys":["stone","iron","brass","timber"]},
  {"idx":31,"id":"u_sec_wagon_wheel_rub_guard_iron","name":"拱门转角防轮毂刮擦铁护蹄","nameEn":"Wagon Wheel Rub Guard Iron","vs":0.05,"subGroup":"road_transition","bounds":{"min":{"x":-0.45,"y":0,"z":-0.45},"max":{"x":0.45,"y":0.85,"z":0.45}},"materialKeys":["stone","iron","brass","timber"]}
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
  const lore = `${name}（${nameEn}），街道断面模块构件，按 ${vs}m 微体素精雕，干式空壳，可直接贴地或贴墙摆放。`;
  const tags = Object.freeze(['urban_section_kit', 'bld_urban_section_32', 'prop', spec.subGroup]);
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
