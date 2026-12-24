/**
 * @file src/content/packs/buildings_civic/foundation_edge_kit/index.js
 * Lazy zero-Three.js aggregation pack (`pack_foundation_edge_kit`, 36 back-aligned foundation-edge, wall-drain, storefront spill-out and weathering kits, BLD-FOUNDATION-EDGE-36).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { PlaceableInteriorFurnishingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './fnd_edge_apothecary_herb_planter_trough.js';
import * as _m1 from './fnd_edge_ash_cinder_hearth_dump.js';
import * as _m2 from './fnd_edge_bakery_chalkboard_bread_basket.js';
import * as _m3 from './fnd_edge_basement_grate_lightwell.js';
import * as _m4 from './fnd_edge_blacksmith_slag_iron_scrap_bin.js';
import * as _m5 from './fnd_edge_bookshop_outdoor_folio_cart.js';
import * as _m6 from './fnd_edge_broken_flagstone_gravel_spill.js';
import * as _m7 from './fnd_edge_cafe_bistro_table_two_chairs.js';
import * as _m8 from './fnd_edge_cellar_bulkhead_oak_doors.js';
import * as _m9 from './fnd_edge_coal_chute_iron_hatch.js';
import * as _m10 from './fnd_edge_cobble_skirt_sloped_grade.js';
import * as _m11 from './fnd_edge_cooper_stave_hoop_bundle.js';
import * as _m12 from './fnd_edge_damp_fern_curb_tuft.js';
import * as _m13 from './fnd_edge_downspout_stone_splashblock.js';
import * as _m14 from './fnd_edge_empty_casks_chock_rack.js';
import * as _m15 from './fnd_edge_fallen_leaf_gutter_drift.js';
import * as _m16 from './fnd_edge_greengrocer_slanted_produce_bins.js';
import * as _m17 from './fnd_edge_guild_banner_planter_pair.js';
import * as _m18 from './fnd_edge_harbor_net_buoy_crate_cluster.js';
import * as _m19 from './fnd_edge_ivy_root_stone_base.js';
import * as _m20 from './fnd_edge_mason_cut_ashlar_blocks.js';
import * as _m21 from './fnd_edge_plinth_weathered_moss_skirt.js';
import * as _m22 from './fnd_edge_potter_terracotta_amphora_group.js';
import * as _m23 from './fnd_edge_rain_barrel_slate_stand.js';
import * as _m24 from './fnd_edge_rope_bound_crates_pallet.js';
import * as _m25 from './fnd_edge_rubble_brick_weed_corner.js';
import * as _m26 from './fnd_edge_salt_crust_harbor_plinth.js';
import * as _m27 from './fnd_edge_stacked_firewood_eave_rack.js';
import * as _m28 from './fnd_edge_stepped_boulder_foundation_shim.js';
import * as _m29 from './fnd_edge_stone_buttress_footing_corner.js';
import * as _m30 from './fnd_edge_tailor_fabric_bolt_stand.js';
import * as _m31 from './fnd_edge_tanner_bark_sack_stack.js';
import * as _m32 from './fnd_edge_tavern_entry_bootscraper_lantern.js';
import * as _m33 from './fnd_edge_timber_planks_leaning_wall.js';
import * as _m34 from './fnd_edge_vent_grille_masonry_skirt.js';
import * as _m35 from './fnd_edge_wildflower_wall_crevice_strip.js';

export const PACK_ID = 'pack_foundation_edge_kit';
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
  _m32,
  _m33,
  _m34,
  _m35,
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"fnd_edge_apothecary_herb_planter_trough","name":"药铺木槽草药种植箱","nameEn":"Apothecary Herb Planter Trough","vs":0.05,"subGroup":"storefront_spillout","bounds":{"min":{"x":-1.2,"y":0,"z":-0.45},"max":{"x":1.2,"y":1.25,"z":0.45}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":1,"id":"fnd_edge_ash_cinder_hearth_dump","name":"灶灰炉渣墙脚倾倒堆","nameEn":"Ash Cinder Hearth Dump","vs":0.05,"subGroup":"organic_grounding","bounds":{"min":{"x":-1.2,"y":0,"z":-0.5},"max":{"x":1.2,"y":0.7,"z":0.5}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":2,"id":"fnd_edge_bakery_chalkboard_bread_basket","name":"面包店门口粉笔牌与藤条筐","nameEn":"Bakery Chalkboard Bread Basket","vs":0.05,"subGroup":"storefront_spillout","bounds":{"min":{"x":-0.75,"y":0,"z":-0.475},"max":{"x":0.75,"y":1.1,"z":0.475}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":3,"id":"fnd_edge_basement_grate_lightwell","name":"半地下室采光铁栅井口","nameEn":"Basement Lightwell Cast-Iron Grate","vs":0.05,"subGroup":"wall_drain","bounds":{"min":{"x":-0.7,"y":0,"z":-0.5},"max":{"x":0.7,"y":0.8,"z":0.5}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":4,"id":"fnd_edge_blacksmith_slag_iron_scrap_bin","name":"铁匠铺墙外废铁料与矿渣槽","nameEn":"Blacksmith Slag and Iron Scrap Bin","vs":0.05,"subGroup":"craft_storage","bounds":{"min":{"x":-0.8,"y":0,"z":-0.475},"max":{"x":0.8,"y":0.95,"z":0.475}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":5,"id":"fnd_edge_bookshop_outdoor_folio_cart","name":"书店门外旧书推车书架","nameEn":"Bookshop Outdoor Folio Cart","vs":0.05,"subGroup":"storefront_spillout","bounds":{"min":{"x":-0.825,"y":0,"z":-0.4},"max":{"x":0.825,"y":1.7,"z":0.4}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":6,"id":"fnd_edge_broken_flagstone_gravel_spill","name":"碎裂石板与砾石散落带","nameEn":"Broken Flagstone Gravel Spill","vs":0.05,"subGroup":"organic_grounding","bounds":{"min":{"x":-1.2,"y":0,"z":-0.45},"max":{"x":1.2,"y":0.5,"z":0.45}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":7,"id":"fnd_edge_cafe_bistro_table_two_chairs","name":"咖啡馆路边小圆桌双椅","nameEn":"Cafe Bistro Table Two Chairs","vs":0.05,"subGroup":"storefront_spillout","bounds":{"min":{"x":-0.95,"y":0,"z":-0.5},"max":{"x":0.95,"y":1.05,"z":0.5}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":8,"id":"fnd_edge_cellar_bulkhead_oak_doors","name":"外凸斜开橡木地窖双扇门","nameEn":"Cellar Bulkhead Oak Double Doors","vs":0.05,"subGroup":"wall_drain","bounds":{"min":{"x":-0.85,"y":0,"z":-0.8},"max":{"x":0.85,"y":1.3,"z":0.8}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":9,"id":"fnd_edge_coal_chute_iron_hatch","name":"墙基铸铁卸煤口斜盖门","nameEn":"Foundation Cast-Iron Coal Chute Hatch","vs":0.05,"subGroup":"wall_drain","bounds":{"min":{"x":-0.6,"y":0,"z":-0.45},"max":{"x":0.6,"y":0.9,"z":0.45}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":10,"id":"fnd_edge_cobble_skirt_sloped_grade","name":"坡地建筑石基斜接碎石裙边","nameEn":"Sloped-Grade Cobblestone Foundation Skirt","vs":0.05,"subGroup":"wall_drain","bounds":{"min":{"x":-1,"y":0,"z":-0.6},"max":{"x":1,"y":0.9,"z":0.6}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":11,"id":"fnd_edge_cooper_stave_hoop_bundle","name":"箍桶匠墙脚桶板与铁箍捆","nameEn":"Cooper Stave Hoop Bundle","vs":0.05,"subGroup":"craft_storage","bounds":{"min":{"x":-0.65,"y":0,"z":-0.425},"max":{"x":0.65,"y":1.2,"z":0.425}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":12,"id":"fnd_edge_damp_fern_curb_tuft","name":"墙根潮湿蕨类丛与青苔","nameEn":"Damp Fern Curb Tuft","vs":0.05,"subGroup":"organic_grounding","bounds":{"min":{"x":-1.1,"y":0,"z":-0.4},"max":{"x":1.1,"y":0.75,"z":0.4}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":13,"id":"fnd_edge_downspout_stone_splashblock","name":"墙脚铜落水管与青石散水盘","nameEn":"Copper Downspout and Bluestone Splashblock","vs":0.05,"subGroup":"wall_drain","bounds":{"min":{"x":-0.5,"y":0,"z":-0.5},"max":{"x":0.5,"y":1.6,"z":0.5}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":14,"id":"fnd_edge_empty_casks_chock_rack","name":"酒馆外墙木楔垫架空橡木桶","nameEn":"Empty Casks Chock Rack","vs":0.05,"subGroup":"craft_storage","bounds":{"min":{"x":-0.75,"y":0,"z":-0.475},"max":{"x":0.75,"y":1.05,"z":0.475}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":15,"id":"fnd_edge_fallen_leaf_gutter_drift","name":"路沿墙根枯叶与苔石积堆","nameEn":"Fallen Leaf Gutter Drift","vs":0.05,"subGroup":"weathering","bounds":{"min":{"x":-0.9,"y":0,"z":-0.35},"max":{"x":0.9,"y":0.55,"z":0.35}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":16,"id":"fnd_edge_greengrocer_slanted_produce_bins","name":"蔬果店斜坡木格菜筐","nameEn":"Greengrocer Slanted Produce Bins","vs":0.05,"subGroup":"storefront_spillout","bounds":{"min":{"x":-1.25,"y":0,"z":-0.5},"max":{"x":1.25,"y":1.25,"z":0.5}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":17,"id":"fnd_edge_guild_banner_planter_pair","name":"公会门前双侧石花箱旗座","nameEn":"Guild Banner Planter Pair","vs":0.05,"subGroup":"storefront_spillout","bounds":{"min":{"x":-1.05,"y":0,"z":-0.35},"max":{"x":1.05,"y":2.2,"z":0.35}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":18,"id":"fnd_edge_harbor_net_buoy_crate_cluster","name":"港墙渔网浮标与木鱼筐堆","nameEn":"Harbor Net Buoy Crate Cluster","vs":0.05,"subGroup":"craft_storage","bounds":{"min":{"x":-0.75,"y":0,"z":-0.475},"max":{"x":0.75,"y":0.95,"z":0.475}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":19,"id":"fnd_edge_ivy_root_stone_base","name":"攀墙常春藤根部与石基","nameEn":"Ivy Root Stone Base","vs":0.05,"subGroup":"organic_grounding","bounds":{"min":{"x":-1.2,"y":0,"z":-0.4},"max":{"x":1.2,"y":1.1,"z":0.4}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":20,"id":"fnd_edge_mason_cut_ashlar_blocks","name":"石匠墙边预切方石料垛","nameEn":"Mason Cut Ashlar Blocks on Skids","vs":0.05,"subGroup":"craft_storage","bounds":{"min":{"x":-0.8,"y":0,"z":-0.425},"max":{"x":0.8,"y":0.95,"z":0.425}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":21,"id":"fnd_edge_plinth_weathered_moss_skirt","name":"湿润青苔石砌墙基护脚段","nameEn":"Weathered Mossy Ashlar Plinth Skirt","vs":0.05,"subGroup":"wall_drain","bounds":{"min":{"x":-0.8,"y":0,"z":-0.3},"max":{"x":0.8,"y":0.9,"z":0.3}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":22,"id":"fnd_edge_potter_terracotta_amphora_group","name":"陶艺铺陶罐陶瓮陈列组","nameEn":"Potter Terracotta Amphora Group","vs":0.05,"subGroup":"storefront_spillout","bounds":{"min":{"x":-0.9,"y":0,"z":-0.45},"max":{"x":0.9,"y":1.25,"z":0.45}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":23,"id":"fnd_edge_rain_barrel_slate_stand","name":"墙角石垫铁箍储雨橡木桶","nameEn":"Rain Barrel on Slate Stand (Empty Dry Shell)","vs":0.05,"subGroup":"wall_drain","bounds":{"min":{"x":-0.7,"y":0,"z":-0.65},"max":{"x":0.7,"y":1.4,"z":0.65}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":24,"id":"fnd_edge_rope_bound_crates_pallet","name":"木托盘绳捆货箱墙边堆垛","nameEn":"Rope-Bound Crates on Timber Pallet","vs":0.05,"subGroup":"craft_storage","bounds":{"min":{"x":-0.8,"y":0,"z":-0.475},"max":{"x":0.8,"y":1.2,"z":0.475}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":25,"id":"fnd_edge_rubble_brick_weed_corner","name":"墙角碎砖瓦砾与丛生野草","nameEn":"Wall-Corner Brick Rubble and Creeping Weeds","vs":0.05,"subGroup":"weathering","bounds":{"min":{"x":-0.8,"y":0,"z":-0.7},"max":{"x":0.8,"y":1.1,"z":0.7}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":26,"id":"fnd_edge_salt_crust_harbor_plinth","name":"港口盐渍藤壶石砌墙基","nameEn":"Salt Crust Harbor Plinth","vs":0.05,"subGroup":"weathering","bounds":{"min":{"x":-0.95,"y":0,"z":-0.3},"max":{"x":0.95,"y":1,"z":0.3}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":27,"id":"fnd_edge_stacked_firewood_eave_rack","name":"屋檐下码放劈柴木架","nameEn":"Stacked Firewood Eave Rack","vs":0.05,"subGroup":"artisan_spill","bounds":{"min":{"x":-0.9,"y":0,"z":-0.325},"max":{"x":0.9,"y":1.3,"z":0.325}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":28,"id":"fnd_edge_stepped_boulder_foundation_shim","name":"荒野木石屋基块石垫脚组","nameEn":"Stepped Boulder Foundation Shim","vs":0.05,"subGroup":"weathering","bounds":{"min":{"x":-0.95,"y":0,"z":-0.35},"max":{"x":0.95,"y":0.8,"z":0.35}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":29,"id":"fnd_edge_stone_buttress_footing_corner","name":"转角斜撑扶壁墙脚石座","nameEn":"Corner Stone Buttress Footing","vs":0.05,"subGroup":"wall_drain","bounds":{"min":{"x":-0.6,"y":0,"z":-0.6},"max":{"x":0.6,"y":1.5,"z":0.6}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":30,"id":"fnd_edge_tailor_fabric_bolt_stand","name":"裁缝铺门前布匹展示架","nameEn":"Tailor Fabric Bolt Stand","vs":0.05,"subGroup":"storefront_spillout","bounds":{"min":{"x":-1.15,"y":0,"z":-0.4},"max":{"x":1.15,"y":1.7,"z":0.4}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":31,"id":"fnd_edge_tanner_bark_sack_stack","name":"鞣革坊墙角树皮麻袋垛","nameEn":"Tanner Bark Burlap Sack Stack","vs":0.05,"subGroup":"craft_storage","bounds":{"min":{"x":-0.8,"y":0,"z":-0.45},"max":{"x":0.8,"y":0.85,"z":0.45}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":32,"id":"fnd_edge_tavern_entry_bootscraper_lantern","name":"酒馆门阶刮泥铁与地灯墩","nameEn":"Tavern Entry Bootscraper Lantern","vs":0.05,"subGroup":"storefront_spillout","bounds":{"min":{"x":-1.1,"y":0,"z":-0.5},"max":{"x":1.1,"y":1.4,"z":0.5}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":33,"id":"fnd_edge_timber_planks_leaning_wall","name":"靠墙斜放锯切橡木板材堆","nameEn":"Timber Planks Leaning Wall","vs":0.05,"subGroup":"artisan_spill","bounds":{"min":{"x":-0.85,"y":0,"z":-0.35},"max":{"x":0.85,"y":1.5,"z":0.35}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":34,"id":"fnd_edge_vent_grille_masonry_skirt","name":"地基石砌铸铁通风窗段","nameEn":"Masonry Foundation Skirt with Cast-Iron Vent Grille","vs":0.05,"subGroup":"wall_drain","bounds":{"min":{"x":-0.9,"y":0,"z":-0.45},"max":{"x":0.9,"y":1,"z":0.45}},"materialKeys":["stone","timber","iron","foliage"]},
  {"idx":35,"id":"fnd_edge_wildflower_wall_crevice_strip","name":"墙缝野花杂草狭长簇","nameEn":"Wildflower Wall Crevice Strip","vs":0.05,"subGroup":"organic_grounding","bounds":{"min":{"x":-1.3,"y":0,"z":-0.35},"max":{"x":1.3,"y":0.6,"z":0.35}},"materialKeys":["stone","timber","iron","foliage"]}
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
  const lore = `${name}（${nameEn}），墙脚接地模块构件，按 ${vs}m 微体素精雕，干式空壳，可直接贴地或贴墙摆放。`;
  const tags = Object.freeze(['foundation_edge_kit', 'bld_foundation_edge_36', 'prop', spec.subGroup]);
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
