/**
 * @file src/content/packs/flora/eco_canopy_clusters/index.js
 * Lazy zero-Three.js aggregation pack (`pack_eco_canopy_clusters`, 24 dry-shell true-scale ecological canopy and flora clusters, BLD-ECO-CANOPY-24).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { BiomeAndLandformBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './eco_can_alpine_krummholz_dwarf_pine.js';
import * as _m1 from './eco_can_birch_grove_slender_clump.js';
import * as _m2 from './eco_can_bramble_blackberry_thicket.js';
import * as _m3 from './eco_can_broadleaf_edge_sapling_trio.js';
import * as _m4 from './eco_can_cattail_sedge_reed_clump.js';
import * as _m5 from './eco_can_coastal_sea_buckthorn_windbent.js';
import * as _m6 from './eco_can_dune_marram_grass_tuft_cluster.js';
import * as _m7 from './eco_can_fallen_oak_log_bracket_fungi.js';
import * as _m8 from './eco_can_farmland_stone_hedge_corner.js';
import * as _m9 from './eco_can_frosted_pine_sapling_cluster.js';
import * as _m10 from './eco_can_hawthorn_hedgerow_dense.js';
import * as _m11 from './eco_can_highland_heather_gorse_patch.js';
import * as _m12 from './eco_can_hollow_stump_sprout_cluster.js';
import * as _m13 from './eco_can_juniper_low_rock_shrub.js';
import * as _m14 from './eco_can_mossy_deadwood_snag_tall.js';
import * as _m15 from './eco_can_orchard_apple_tree_gnarled.js';
import * as _m16 from './eco_can_scots_pine_windswept_crown.js';
import * as _m17 from './eco_can_snow_laden_fir_boughs.js';
import * as _m18 from './eco_can_spruce_conifer_tiered_tall.js';
import * as _m19 from './eco_can_steppe_sagebrush_tussock_group.js';
import * as _m20 from './eco_can_volcanic_ash_charred_snag.js';
import * as _m21 from './eco_can_volcanic_pioneer_fern_cinder.js';
import * as _m22 from './eco_can_wetland_willow_roots_dry_bank.js';
import * as _m23 from './eco_can_woodland_fern_moss_mound.js';

export const PACK_ID = 'pack_eco_canopy_clusters';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'flora';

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

export const PACK_BASE_CLASSES_USED = Object.freeze(['BiomeAndLandformBase']);

const CATEGORY = 'flora';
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
  {"idx":0,"id":"eco_can_alpine_krummholz_dwarf_pine","name":"林线矮曲风雕雪松丛","nameEn":"Alpine Krummholz Dwarf Pine","vs":0.0625,"subGroup":"snow_canopy","bounds":{"min":{"x":-1.9063,"y":0,"z":-1.4688},"max":{"x":1.9063,"y":2.125,"z":1.4688}},"materialKeys":["endgrain","foliage","sand","snow","soil","stone","timber"]},
  {"idx":1,"id":"eco_can_birch_grove_slender_clump","name":"细干白桦林缘树丛","nameEn":"Slender Birch Grove Clump","vs":0.0625,"subGroup":"forest_edge","bounds":{"min":{"x":-1.8438,"y":0,"z":-1.6563},"max":{"x":1.8438,"y":5.9375,"z":1.6563}},"materialKeys":["endgrain","foliage","sand","soil","stone","timber"]},
  {"idx":2,"id":"eco_can_bramble_blackberry_thicket","name":"林下黑莓荆棘灌木丛","nameEn":"Woodland Bramble Blackberry Thicket","vs":0.0625,"subGroup":"undergrowth","bounds":{"min":{"x":-1.7813,"y":0,"z":-1.5938},"max":{"x":1.7813,"y":2.1875,"z":1.5938}},"materialKeys":["endgrain","foliage","sand","snow","soil","stone","timber"]},
  {"idx":3,"id":"eco_can_broadleaf_edge_sapling_trio","name":"林缘阔叶幼树三株丛","nameEn":"Broadleaf Edge Sapling Trio","vs":0.0625,"subGroup":"forest_edge","bounds":{"min":{"x":-1.9063,"y":0,"z":-1.6875},"max":{"x":1.9063,"y":5.4375,"z":1.6875}},"materialKeys":["endgrain","foliage","soil","stone","timber"]},
  {"idx":4,"id":"eco_can_cattail_sedge_reed_clump","name":"干岸香蒲芦苇莎草簇","nameEn":"Cattail Sedge Reed Clump","vs":0.0625,"subGroup":"riparian","bounds":{"min":{"x":-1,"y":0,"z":-1.0625},"max":{"x":1,"y":2.9375,"z":1.0625}},"materialKeys":["foliage","sand","soil","stone","timber"]},
  {"idx":5,"id":"eco_can_coastal_sea_buckthorn_windbent","name":"海岸迎风沙棘矮灌木","nameEn":"Coastal Sea Buckthorn Windbent","vs":0.0625,"subGroup":"coastal_flora","bounds":{"min":{"x":-1.5313,"y":0,"z":-0.9688},"max":{"x":1.5313,"y":2.0625,"z":0.9688}},"materialKeys":["endgrain","foliage","sand","soil","stone","timber"]},
  {"idx":6,"id":"eco_can_dune_marram_grass_tuft_cluster","name":"沙丘滨草与鹅卵石簇","nameEn":"Dune Marram Grass Tuft Cluster","vs":0.0625,"subGroup":"coastal_flora","bounds":{"min":{"x":-1.2188,"y":0,"z":-0.9688},"max":{"x":1.2188,"y":1.8125,"z":0.9688}},"materialKeys":["foliage","sand","stone"]},
  {"idx":7,"id":"eco_can_fallen_oak_log_bracket_fungi","name":"倒伏橡木枯干与层孔菌","nameEn":"Fallen Hollow Oak Log with Bracket Fungi","vs":0.0625,"subGroup":"deadwood","bounds":{"min":{"x":-2.1563,"y":0,"z":-1.0313},"max":{"x":2.1563,"y":1.875,"z":1.0313}},"materialKeys":["endgrain","foliage","sand","snow","soil","stone","timber"]},
  {"idx":8,"id":"eco_can_farmland_stone_hedge_corner","name":"田埂矮石墙与野生灌木角","nameEn":"Farmland Stone Hedge Corner","vs":0.0625,"subGroup":"farmland","bounds":{"min":{"x":-1.4688,"y":0,"z":-1.4375},"max":{"x":1.4688,"y":1.875,"z":1.4375}},"materialKeys":["foliage","soil","stone","timber"]},
  {"idx":9,"id":"eco_can_frosted_pine_sapling_cluster","name":"霜雪覆盖高山小松丛","nameEn":"Frosted Pine Sapling Cluster","vs":0.0625,"subGroup":"snow_canopy","bounds":{"min":{"x":-1.7188,"y":0,"z":-1.4063},"max":{"x":1.7188,"y":3.8125,"z":1.4063}},"materialKeys":["endgrain","foliage","sand","snow","soil","stone","timber"]},
  {"idx":10,"id":"eco_can_hawthorn_hedgerow_dense","name":"乡野浓密山楂树篱段","nameEn":"Dense Country Hawthorn Hedgerow","vs":0.0625,"subGroup":"forest_edge","bounds":{"min":{"x":-2.125,"y":0,"z":-0.8438},"max":{"x":2.125,"y":3.3125,"z":0.8438}},"materialKeys":["endgrain","foliage","sand","soil","stone","timber"]},
  {"idx":11,"id":"eco_can_highland_heather_gorse_patch","name":"高地石楠与金雀花灌丛","nameEn":"Highland Heather and Gorse Patch","vs":0.0625,"subGroup":"moorland","bounds":{"min":{"x":-1.5625,"y":0,"z":-1.5313},"max":{"x":1.5625,"y":1.6875,"z":1.5313}},"materialKeys":["endgrain","foliage","sand","snow","soil","stone","timber"]},
  {"idx":12,"id":"eco_can_hollow_stump_sprout_cluster","name":"空心古树桩与新抽嫩枝","nameEn":"Hollow Ancient Stump & Sprouts","vs":0.0625,"subGroup":"deadwood","bounds":{"min":{"x":-1.4688,"y":0,"z":-1.5313},"max":{"x":1.4688,"y":3,"z":1.5313}},"materialKeys":["endgrain","foliage","soil","stone","timber"]},
  {"idx":13,"id":"eco_can_juniper_low_rock_shrub","name":"岩缝低矮匍匐桧柏丛","nameEn":"Low Rock Crevice Juniper Shrub","vs":0.0625,"subGroup":"conifer","bounds":{"min":{"x":-1.4063,"y":0,"z":-1.2188},"max":{"x":1.4063,"y":1.5625,"z":1.2188}},"materialKeys":["endgrain","foliage","sand","snow","soil","stone","timber"]},
  {"idx":14,"id":"eco_can_mossy_deadwood_snag_tall","name":"风化苔皮枯立木残干","nameEn":"Weathered Mossy Deadwood Snag","vs":0.0625,"subGroup":"deadwood","bounds":{"min":{"x":-1.2188,"y":0,"z":-1.0938},"max":{"x":1.2188,"y":5.5625,"z":1.0938}},"materialKeys":["endgrain","foliage","soil","stone","timber"]},
  {"idx":15,"id":"eco_can_orchard_apple_tree_gnarled","name":"农庄苍劲挂果苹果树","nameEn":"Gnarled Orchard Apple Tree","vs":0.0625,"subGroup":"farmland","bounds":{"min":{"x":-1.9375,"y":0,"z":-1.5},"max":{"x":1.9375,"y":4.625,"z":1.5}},"materialKeys":["endgrain","foliage","soil","stone","timber"]},
  {"idx":16,"id":"eco_can_scots_pine_windswept_crown","name":"迎风斜冠赤松古木","nameEn":"Windswept Scots Pine","vs":0.0625,"subGroup":"conifer","bounds":{"min":{"x":-2.1563,"y":0,"z":-1.5625},"max":{"x":2.1563,"y":5.1875,"z":1.5625}},"materialKeys":["endgrain","foliage","sand","snow","soil","stone","timber"]},
  {"idx":17,"id":"eco_can_snow_laden_fir_boughs","name":"覆雪冷杉垂枝针叶树","nameEn":"Snow-Laden Fir Boughs","vs":0.0625,"subGroup":"snow_canopy","bounds":{"min":{"x":-1.7813,"y":0,"z":-1.6875},"max":{"x":1.7813,"y":5.875,"z":1.6875}},"materialKeys":["endgrain","foliage","sand","snow","soil","stone","timber"]},
  {"idx":18,"id":"eco_can_spruce_conifer_tiered_tall","name":"高大层叠针叶云杉","nameEn":"Tall Tiered Spruce Conifer","vs":0.0625,"subGroup":"conifer","bounds":{"min":{"x":-1.4375,"y":0,"z":-1.5625},"max":{"x":1.4375,"y":6.5625,"z":1.5625}},"materialKeys":["endgrain","foliage","soil","stone","timber"]},
  {"idx":19,"id":"eco_can_steppe_sagebrush_tussock_group","name":"荒原蒿草与干草丛簇","nameEn":"Steppe Sagebrush and Bunchgrass Tussock Group","vs":0.0625,"subGroup":"moorland","bounds":{"min":{"x":-1.7813,"y":0,"z":-1.4375},"max":{"x":1.7813,"y":1.8125,"z":1.4375}},"materialKeys":["endgrain","foliage","sand","soil","stone","timber"]},
  {"idx":20,"id":"eco_can_volcanic_ash_charred_snag","name":"火山灰焦枯扭曲死木","nameEn":"Volcanic Ash Charred Twisted Snag","vs":0.0625,"subGroup":"volcanic_flora","bounds":{"min":{"x":-1.375,"y":0,"z":-1.4375},"max":{"x":1.375,"y":4.3125,"z":1.4375}},"materialKeys":["endgrain","soil","stone","timber"]},
  {"idx":21,"id":"eco_can_volcanic_pioneer_fern_cinder","name":"熔岩隙先锋蕨草簇","nameEn":"Volcanic Cinder Crevice Pioneer Fern Cluster","vs":0.0625,"subGroup":"volcanic_flora","bounds":{"min":{"x":-1.5,"y":0,"z":-1.5},"max":{"x":1.5,"y":1.875,"z":1.5}},"materialKeys":["foliage","soil","stone","timber"]},
  {"idx":22,"id":"eco_can_wetland_willow_roots_dry_bank","name":"湿岸垂柳盘根木丛","nameEn":"Wetland Willow Roots Dry Bank","vs":0.0625,"subGroup":"riparian","bounds":{"min":{"x":-2.2813,"y":0,"z":-1.8125},"max":{"x":2.2813,"y":5.25,"z":1.8125}},"materialKeys":["endgrain","foliage","sand","soil","stone","timber"]},
  {"idx":23,"id":"eco_can_woodland_fern_moss_mound","name":"林荫高蕨与苔藓土丘","nameEn":"Woodland Fern and Moss Mound","vs":0.0625,"subGroup":"undergrowth","bounds":{"min":{"x":-1.4375,"y":0,"z":-1.2813},"max":{"x":1.4375,"y":1.9375,"z":1.2813}},"materialKeys":["endgrain","foliage","sand","snow","soil","stone","timber"]}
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
  const lore = `${name}（${nameEn}），生态林冠与灌丛植被群落，按 ${vs}m 微体素精雕，干式自然接地，适配多群系生态分布。`;
  const tags = Object.freeze(['eco_canopy_clusters', 'bld_eco_canopy_24', 'flora', spec.subGroup]);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'flora_trunk_solid',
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
    declaredDrawCalls: 1,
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
    return new BiomeAndLandformBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      biomeKey: spec.subGroup,
      floraTypes: [id],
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
    baseClass: 'BiomeAndLandformBase',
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
