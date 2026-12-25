/**
 * @file src/content/packs/buildings_civic/streetwall_connectors/index.js
 * Lazy zero-Three.js aggregation pack (`pack_streetwall_connectors`, 24 arcade, shopfront, corner-join, alley, sloped-entry, harbor and village streetwall connectors, BLD-STREETWALL-24).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { PlaceableInteriorFurnishingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './sw_conn_alley_arch_bridge_single.js';
import * as _m1 from './sw_conn_alley_timber_skybridge.js';
import * as _m2 from './sw_conn_arcade_bay_limestone_3m.js';
import * as _m3 from './sw_conn_arcade_corner_pier_chamfer.js';
import * as _m4 from './sw_conn_arcade_harbor_basalt_vault.js';
import * as _m5 from './sw_conn_arcade_timber_overhang_bay.js';
import * as _m6 from './sw_conn_blind_infill_wall_niche.js';
import * as _m7 from './sw_conn_corner_turret_plinth_cap.js';
import * as _m8 from './sw_conn_courtyard_gate_iron_arch.js';
import * as _m9 from './sw_conn_harbor_seawall_buttress_segment.js';
import * as _m10 from './sw_conn_harbor_warehouse_loading_bay.js';
import * as _m11 from './sw_conn_highcity_colonnade_link.js';
import * as _m12 from './sw_conn_highcity_grand_stair_landing.js';
import * as _m13 from './sw_conn_shopfront_bay_arched_glass.js';
import * as _m14 from './sw_conn_shopfront_bay_artisan_shutter.js';
import * as _m15 from './sw_conn_shopfront_bay_guild_counter.js';
import * as _m16 from './sw_conn_shopfront_bay_striped_awning.js';
import * as _m17 from './sw_conn_sloped_entry_stoop_left.js';
import * as _m18 from './sw_conn_sloped_entry_stoop_right.js';
import * as _m19 from './sw_conn_sloped_ramp_parapet_stone.js';
import * as _m20 from './sw_conn_sloped_retaining_wall_stepped.js';
import * as _m21 from './sw_conn_stepped_gable_party_wall.js';
import * as _m22 from './sw_conn_village_low_dry_stone_wall.js';
import * as _m23 from './sw_conn_village_wattle_gate_connector.js';

export const PACK_ID = 'pack_streetwall_connectors';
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
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"sw_conn_alley_arch_bridge_single","name":"窄巷跨街单拱连桥过道","nameEn":"Single-Arch Alley Bridge","vs":0.0625,"subGroup":"alley_connector","bounds":{"min":{"x":-3.25,"y":0,"z":-1.125},"max":{"x":3.25,"y":5.5,"z":1.125}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":1,"id":"sw_conn_alley_timber_skybridge","name":"木桁架二层跨巷空中连廊","nameEn":"Timber-Truss Alley Skybridge","vs":0.0625,"subGroup":"alley_connector","bounds":{"min":{"x":-3.5,"y":0,"z":-1.375},"max":{"x":3.5,"y":6.6875,"z":1.375}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":2,"id":"sw_conn_arcade_bay_limestone_3m","name":"石灰岩连续商街拱廊标准跨","nameEn":"Limestone Commercial Arcade Bay","vs":0.0625,"subGroup":"arcade","bounds":{"min":{"x":-2,"y":0,"z":-0.875},"max":{"x":2,"y":5.4375,"z":0.875}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":3,"id":"sw_conn_arcade_corner_pier_chamfer","name":"切角双面商街转角拱廊墩","nameEn":"Chamfered Dual-Face Arcade Corner Pier","vs":0.0625,"subGroup":"arcade","bounds":{"min":{"x":-2.0625,"y":0,"z":-2.0625},"max":{"x":2.0625,"y":5.4375,"z":2.0625}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":4,"id":"sw_conn_arcade_harbor_basalt_vault","name":"港区玄武岩重拱遮雨廊跨","nameEn":"Harbor Basalt Vaulted Arcade Span","vs":0.0625,"subGroup":"arcade","bounds":{"min":{"x":-2,"y":0,"z":-1},"max":{"x":2,"y":4.4375,"z":1}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":5,"id":"sw_conn_arcade_timber_overhang_bay","name":"半木构悬挑二层连廊跨","nameEn":"Half-Timbered Overhang Arcade Bay","vs":0.0625,"subGroup":"arcade","bounds":{"min":{"x":-2,"y":0,"z":-1},"max":{"x":2,"y":7.6875,"z":1}},"materialKeys":["stone","ashlar","plaster","timber","tile","iron","forged_metal","brass","glass","foliage","emissive_rune"]},
  {"idx":6,"id":"sw_conn_blind_infill_wall_niche","name":"街墙无缝填缝石壁带壁龛","nameEn":"Blind Infill Wall Niche","vs":0.0625,"subGroup":"alley_connector","bounds":{"min":{"x":-2,"y":0,"z":-0.625},"max":{"x":2,"y":7.8125,"z":0.625}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":7,"id":"sw_conn_corner_turret_plinth_cap","name":"街角八角石砌挑窗转角墙","nameEn":"Corner Turret Plinth Cap","vs":0.0625,"subGroup":"corner_join","bounds":{"min":{"x":-2.0313,"y":0,"z":-2.0313},"max":{"x":2.0313,"y":9.4375,"z":2.0313}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":8,"id":"sw_conn_courtyard_gate_iron_arch","name":"两楼间石拱熟铁院门连墙","nameEn":"Iron Arch Courtyard Gate Wall","vs":0.0625,"subGroup":"alley_connector","bounds":{"min":{"x":-3.25,"y":0,"z":-0.8438},"max":{"x":3.25,"y":5.4375,"z":0.8438}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":9,"id":"sw_conn_harbor_seawall_buttress_segment","name":"港区防波堤扶壁石砌连段","nameEn":"Harbor Seawall Buttress Segment","vs":0.0625,"subGroup":"harbor_wall","bounds":{"min":{"x":-3,"y":0,"z":-1.3438},"max":{"x":3,"y":3.875,"z":1.3438}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":10,"id":"sw_conn_harbor_warehouse_loading_bay","name":"港区仓库吊臂装卸临街跨","nameEn":"Harbor Warehouse Loading Bay","vs":0.0625,"subGroup":"harbor_wall","bounds":{"min":{"x":-2.375,"y":0,"z":-1.75},"max":{"x":2.375,"y":6,"z":1.75}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":11,"id":"sw_conn_highcity_colonnade_link","name":"高城古典石柱廊过渡连段","nameEn":"Highcity Colonnade Link","vs":0.0625,"subGroup":"corner_join","bounds":{"min":{"x":-2.375,"y":0,"z":-1.625},"max":{"x":2.375,"y":5.1875,"z":1.625}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":12,"id":"sw_conn_highcity_grand_stair_landing","name":"高城台地宽石阶休息平台","nameEn":"Highcity Grand Stair Landing","vs":0.0625,"subGroup":"corner_join","bounds":{"min":{"x":-2.25,"y":0,"z":-2.375},"max":{"x":2.25,"y":3.3125,"z":2.375}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":13,"id":"sw_conn_shopfront_bay_arched_glass","name":"拱顶彩框商铺展示橱窗段","nameEn":"Arched Painted-Frame Glass Shopfront Bay","vs":0.0625,"subGroup":"shopfront","bounds":{"min":{"x":-2,"y":0,"z":-0.875},"max":{"x":2,"y":4.125,"z":0.875}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":14,"id":"sw_conn_shopfront_bay_artisan_shutter","name":"可掀木板工坊临街作业门面","nameEn":"Shopfront Bay Artisan Shutter","vs":0.0625,"subGroup":"shopfront","bounds":{"min":{"x":-1.9375,"y":0,"z":-0.9688},"max":{"x":1.9375,"y":4.0625,"z":0.9688}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":15,"id":"sw_conn_shopfront_bay_guild_counter","name":"带外售窗台行会临街门面段","nameEn":"Shopfront Bay Guild Counter","vs":0.0625,"subGroup":"shopfront","bounds":{"min":{"x":-1.9375,"y":0,"z":-0.8438},"max":{"x":1.9375,"y":4.0625,"z":0.8438}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":16,"id":"sw_conn_shopfront_bay_striped_awning","name":"条纹帆布棚木格橱窗门面段","nameEn":"Striped Awning Timber-Mullion Shopfront Bay","vs":0.0625,"subGroup":"shopfront","bounds":{"min":{"x":-2,"y":0,"z":-1},"max":{"x":2,"y":3.75,"z":1}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":17,"id":"sw_conn_sloped_entry_stoop_left","name":"左倾坡地石阶入户门廊台","nameEn":"Sloped Entry Stoop Left","vs":0.0625,"subGroup":"sloped_entry","bounds":{"min":{"x":-2.0625,"y":0,"z":-1},"max":{"x":2.0625,"y":3.9375,"z":1}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":18,"id":"sw_conn_sloped_entry_stoop_right","name":"右倾坡地石阶入户门廊台","nameEn":"Sloped Entry Stone Stoop Right","vs":0.0625,"subGroup":"sloped_entry","bounds":{"min":{"x":-2,"y":0,"z":-1.25},"max":{"x":2,"y":2.75,"z":1.25}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":19,"id":"sw_conn_sloped_ramp_parapet_stone","name":"坡道石栏与建筑基座衔接段","nameEn":"Sloped Cobble Ramp Stone Parapet","vs":0.0625,"subGroup":"sloped_entry","bounds":{"min":{"x":-2.125,"y":0,"z":-1.1875},"max":{"x":2.125,"y":2.375,"z":1.1875}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":20,"id":"sw_conn_sloped_retaining_wall_stepped","name":"阶梯式坡地片石挡土连墙","nameEn":"Stepped Fieldstone Retaining Wall","vs":0.0625,"subGroup":"sloped_entry","bounds":{"min":{"x":-2.25,"y":0,"z":-0.875},"max":{"x":2.25,"y":2.625,"z":0.875}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":21,"id":"sw_conn_stepped_gable_party_wall","name":"阶梯山墙相邻建筑防火隔墙","nameEn":"Stepped Gable Party Wall","vs":0.0625,"subGroup":"corner_join","bounds":{"min":{"x":-2.125,"y":0,"z":-0.6875},"max":{"x":2.125,"y":9.1875,"z":0.6875}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":22,"id":"sw_conn_village_low_dry_stone_wall","name":"村镇干砌毛石院墙衔接段","nameEn":"Village Low Dry Stone Wall","vs":0.0625,"subGroup":"village_wall","bounds":{"min":{"x":-2.875,"y":0,"z":-0.5625},"max":{"x":2.875,"y":1.875,"z":0.5625}},"materialKeys":["stone","timber","iron","plaster"]},
  {"idx":23,"id":"sw_conn_village_wattle_gate_connector","name":"村镇木栅门与茅檐衔接墙","nameEn":"Village Wattle Gate Connector","vs":0.0625,"subGroup":"village_wall","bounds":{"min":{"x":-3.25,"y":0,"z":-0.9375},"max":{"x":3.25,"y":4.4375,"z":0.9375}},"materialKeys":["stone","timber","iron","plaster"]}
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
  const lore = `${name}（${nameEn}），沿街墙面连接构件，按 ${vs}m 微体素精雕，干式空壳，可直接贴地或贴墙摆放。`;
  const tags = Object.freeze(['streetwall_connectors', 'bld_streetwall_24', 'prop', spec.subGroup]);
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
