/**
 * @file src/content/packs/furnishings/common_humble_furniture/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_furnishings_common_humble_furniture, 30 assets, wave COMMON-09).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './furn_univ_empty_oak_keg_stand.js';
import * as _m1 from './furn_univ_firewood_wicker_basket.js';
import * as _m2 from './furn_univ_humble_serving_counter.js';
import * as _m3 from './furn_univ_open_pine_cupboard.js';
import * as _m4 from './furn_univ_plain_broom_corner_rack.js';
import * as _m5 from './furn_univ_plain_clay_storage_jar.js';
import * as _m6 from './furn_univ_plain_hearth_bench.js';
import * as _m7 from './furn_univ_plain_stool_ladder.js';
import * as _m8 from './furn_univ_plain_wood_chest.js';
import * as _m9 from './furn_univ_plain_wooden_shelf.js';
import * as _m10 from './furn_univ_rag_patch_runner_rug.js';
import * as _m11 from './furn_univ_rough_chair_straight.js';
import * as _m12 from './furn_univ_rough_coat_peg_rail.js';
import * as _m13 from './furn_univ_scarred_pine_table.js';
import * as _m14 from './furn_univ_simple_hat_coat_rack.js';
import * as _m15 from './furn_univ_simple_iron_cauldron_stand.js';
import * as _m16 from './furn_univ_simple_plank_bedframe.js';
import * as _m17 from './furn_univ_simple_plank_bench.js';
import * as _m18 from './furn_univ_slatted_supply_crate.js';
import * as _m19 from './furn_univ_small_bread_cupboard.js';
import * as _m20 from './furn_univ_small_round_side_table.js';
import * as _m21 from './furn_univ_square_pine_stool.js';
import * as _m22 from './furn_univ_straw_stuffed_cot.js';
import * as _m23 from './furn_univ_tall_pickling_crock.js';
import * as _m24 from './furn_univ_tavern_long_bench.js';
import * as _m25 from './furn_univ_three_leg_stool.js';
import * as _m26 from './furn_univ_trestle_work_table.js';
import * as _m27 from './furn_univ_wood_flour_bin.js';
import * as _m28 from './furn_univ_wooden_washbasin_stand.js';
import * as _m29 from './furn_univ_woven_reed_floor_mat.js';

export const PACK_ID = 'pack_furnishings_common_humble_furniture';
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

export const PACK_BASE_CLASSES_USED = Object.freeze(["PlaceableInteriorFurnishingBase"]);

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
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"furn_univ_empty_oak_keg_stand","name":"木架横置旧橡木桶","nameEn":"Oak Keg on Wooden Stand","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"storage_vessel","vs":0.015625,"bounds":{"min":{"x":-0.2813,"y":0,"z":-0.3984},"max":{"x":0.2813,"y":0.7031,"z":0.3984}},"materialKeys":["timber","iron"],"defaultRecipe":"amber_tavern_ale"},
  {"idx":1,"id":"furn_univ_firewood_wicker_basket","name":"粗编柴薪提篮","nameEn":"Woven Firewood Basket","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"storage","vs":0.015625,"bounds":{"min":{"x":-0.2813,"y":0,"z":-0.2188},"max":{"x":0.2813,"y":0.5156,"z":0.2188}},"materialKeys":["thatch","timber"]},
  {"idx":2,"id":"furn_univ_humble_serving_counter","name":"朴素木板小柜台","nameEn":"Plain Plank Service Counter","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"counter","vs":0.015625,"bounds":{"min":{"x":-0.8281,"y":0,"z":-0.3281},"max":{"x":0.8281,"y":0.8125,"z":0.3281}},"materialKeys":["timber","endgrain","iron"]},
  {"idx":3,"id":"furn_univ_open_pine_cupboard","name":"敞开松木碗碟架","nameEn":"Open Pine Dish Shelf","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"storage","vs":0.015625,"bounds":{"min":{"x":-0.5469,"y":0,"z":-0.2656},"max":{"x":0.5469,"y":1.6563,"z":0.2656}},"materialKeys":["timber","endgrain"]},
  {"idx":4,"id":"furn_univ_plain_broom_corner_rack","name":"靠墙粗木工具架","nameEn":"Simple Wall Tool Rack","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"storage","vs":0.015625,"bounds":{"min":{"x":-0.3281,"y":0,"z":-0.2188},"max":{"x":0.3281,"y":1.0313,"z":0.2188}},"materialKeys":["timber","iron"]},
  {"idx":5,"id":"furn_univ_plain_clay_storage_jar","name":"素陶大肚储粮缸","nameEn":"Plain Clay Storage Jar","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"storage_vessel","vs":0.015625,"bounds":{"min":{"x":-0.3047,"y":0,"z":-0.2891},"max":{"x":0.3047,"y":0.6094,"z":0.2891}},"materialKeys":["tile","endgrain"],"defaultRecipe":"grain_heap"},
  {"idx":6,"id":"furn_univ_plain_hearth_bench","name":"壁炉前矮木长凳","nameEn":"Hearthside Low Bench","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"seating","vs":0.015625,"bounds":{"min":{"x":-0.6719,"y":0,"z":-0.1875},"max":{"x":0.6719,"y":0.4063,"z":0.1875}},"materialKeys":["timber","soil"]},
  {"idx":7,"id":"furn_univ_plain_stool_ladder","name":"双级粗木矮梯凳","nameEn":"Two-Step Wooden Stool Ladder","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"utility","vs":0.015625,"bounds":{"min":{"x":-0.2344,"y":0,"z":-0.2344},"max":{"x":0.2344,"y":0.6094,"z":0.2344}},"materialKeys":["timber","iron"]},
  {"idx":8,"id":"furn_univ_plain_wood_chest","name":"铁皮角素木箱","nameEn":"Plain Iron-Strapped Chest","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"storage","vs":0.015625,"bounds":{"min":{"x":-0.4688,"y":0,"z":-0.2813},"max":{"x":0.4688,"y":0.5781,"z":0.2813}},"materialKeys":["timber","iron"]},
  {"idx":9,"id":"furn_univ_plain_wooden_shelf","name":"双层素木置物架","nameEn":"Plain Wooden Wall Shelf","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"storage","vs":0.015625,"bounds":{"min":{"x":-0.5469,"y":0,"z":-0.2344},"max":{"x":0.5469,"y":0.5625,"z":0.2344}},"materialKeys":["timber","iron"]},
  {"idx":10,"id":"furn_univ_rag_patch_runner_rug","name":"碎布编织长条垫","nameEn":"Braided Rag Runner Rug","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"rug","vs":0.015625,"bounds":{"min":{"x":-0.8594,"y":0,"z":-0.3438},"max":{"x":0.8594,"y":0.0313,"z":0.3438}},"materialKeys":["fabric"]},
  {"idx":11,"id":"furn_univ_rough_chair_straight","name":"直背硬木农家椅","nameEn":"Plain Straight-Back Chair","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"seating","vs":0.015625,"bounds":{"min":{"x":-0.25,"y":0,"z":-0.2656},"max":{"x":0.25,"y":0.9375,"z":0.2656}},"materialKeys":["timber","thatch"]},
  {"idx":12,"id":"furn_univ_rough_coat_peg_rail","name":"粗木墙钉挂衣排","nameEn":"Rough Coat Peg Rail","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"wall_fixture","vs":0.015625,"bounds":{"min":{"x":-0.5625,"y":0,"z":-0.2031},"max":{"x":0.5625,"y":0.4688,"z":0.2031}},"materialKeys":["timber","endgrain","iron"]},
  {"idx":13,"id":"furn_univ_scarred_pine_table","name":"刻痕旧松木方桌","nameEn":"Scarred Pine Table","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"table","vs":0.015625,"bounds":{"min":{"x":-0.6719,"y":0,"z":-0.4375},"max":{"x":0.6719,"y":0.75,"z":0.4375}},"materialKeys":["timber","endgrain"]},
  {"idx":14,"id":"furn_univ_simple_hat_coat_rack","name":"落地十字木衣帽架","nameEn":"Simple Standing Coat Rack","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"storage","vs":0.015625,"bounds":{"min":{"x":-0.2734,"y":0,"z":-0.2734},"max":{"x":0.2734,"y":1.7188,"z":0.2734}},"materialKeys":["timber","endgrain"]},
  {"idx":15,"id":"furn_univ_simple_iron_cauldron_stand","name":"铁架挂空炖大锅","nameEn":"Hearth Iron Cauldron Shell","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"basin_furniture","vs":0.015625,"bounds":{"min":{"x":-0.375,"y":0,"z":-0.2656},"max":{"x":0.375,"y":0.8594,"z":0.2656}},"materialKeys":["iron","forged_metal"],"defaultRecipe":"simmering_herb_stew"},
  {"idx":16,"id":"furn_univ_simple_plank_bedframe","name":"朴素木架粗麻床","nameEn":"Simple Plank Bedframe","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"bed","vs":0.015625,"bounds":{"min":{"x":-0.4844,"y":0,"z":-1},"max":{"x":0.4844,"y":0.7969,"z":1}},"materialKeys":["timber","fabric"]},
  {"idx":17,"id":"furn_univ_simple_plank_bench","name":"双撑朴素长板凳","nameEn":"Simple Plank Bench","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"seating","vs":0.015625,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.1875},"max":{"x":0.625,"y":0.4531,"z":0.1875}},"materialKeys":["timber","endgrain"]},
  {"idx":18,"id":"furn_univ_slatted_supply_crate","name":"条板粗木储物箱","nameEn":"Slatted Wooden Crate","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"storage","vs":0.015625,"bounds":{"min":{"x":-0.3906,"y":0,"z":-0.2813},"max":{"x":0.3906,"y":0.5781,"z":0.2813}},"materialKeys":["timber","endgrain"]},
  {"idx":19,"id":"furn_univ_small_bread_cupboard","name":"纱窗透气木食橱","nameEn":"Mesh-Panel Bread Cupboard","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"storage","vs":0.015625,"bounds":{"min":{"x":-0.3906,"y":0,"z":-0.2656},"max":{"x":0.3906,"y":0.9688,"z":0.2656}},"materialKeys":["timber","iron","fabric"]},
  {"idx":20,"id":"furn_univ_small_round_side_table","name":"小圆木头边几","nameEn":"Small Rough Round Side Table","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"table","vs":0.015625,"bounds":{"min":{"x":-0.3203,"y":0,"z":-0.3203},"max":{"x":0.3203,"y":0.7188,"z":0.3203}},"materialKeys":["timber","endgrain"]},
  {"idx":21,"id":"furn_univ_square_pine_stool","name":"简陋松木方矮凳","nameEn":"Simple Pine Square Stool","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"seating","vs":0.015625,"bounds":{"min":{"x":-0.2031,"y":0,"z":-0.1875},"max":{"x":0.2031,"y":0.4531,"z":0.1875}},"materialKeys":["timber","iron"]},
  {"idx":22,"id":"furn_univ_straw_stuffed_cot","name":"铺草粗木单人床","nameEn":"Straw-Stuffed Wooden Cot","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"bed","vs":0.015625,"bounds":{"min":{"x":-0.4531,"y":0,"z":-1},"max":{"x":0.4531,"y":0.5938,"z":1}},"materialKeys":["timber","thatch","fabric"]},
  {"idx":23,"id":"furn_univ_tall_pickling_crock","name":"粗陶带盖腌菜坛","nameEn":"Tall Clay Pickling Crock","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"storage_vessel","vs":0.015625,"bounds":{"min":{"x":-0.2656,"y":0,"z":-0.2344},"max":{"x":0.2656,"y":0.625,"z":0.2344}},"materialKeys":["tile","glaze"],"defaultRecipe":"brine_water"},
  {"idx":24,"id":"furn_univ_tavern_long_bench","name":"酒馆厚板长坐凳","nameEn":"Worn Tavern Long Bench","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"seating","vs":0.015625,"bounds":{"min":{"x":-0.875,"y":0,"z":-0.2031},"max":{"x":0.875,"y":0.4688,"z":0.2031}},"materialKeys":["timber","iron"]},
  {"idx":25,"id":"furn_univ_three_leg_stool","name":"粗制三脚圆木凳","nameEn":"Rough Three-Legged Stool","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"seating","vs":0.015625,"bounds":{"min":{"x":-0.2031,"y":0,"z":-0.2031},"max":{"x":0.2031,"y":0.4531,"z":0.2031}},"materialKeys":["timber","endgrain"]},
  {"idx":26,"id":"furn_univ_trestle_work_table","name":"简架木工长台桌","nameEn":"Plain Trestle Work Table","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"table","vs":0.015625,"bounds":{"min":{"x":-0.8438,"y":0,"z":-0.4219},"max":{"x":0.8438,"y":0.7813,"z":0.4219}},"materialKeys":["timber","iron"]},
  {"idx":27,"id":"furn_univ_wood_flour_bin","name":"斜盖松木面粉柜","nameEn":"Slanted-Lid Flour Bin","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"storage_vessel","vs":0.015625,"bounds":{"min":{"x":-0.3906,"y":0,"z":-0.2656},"max":{"x":0.3906,"y":0.9844,"z":0.2656}},"materialKeys":["timber","iron"],"defaultRecipe":"flour_heap"},
  {"idx":28,"id":"furn_univ_wooden_washbasin_stand","name":"木架空盆洗漱台","nameEn":"Simple Wooden Washbasin Stand","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"basin_furniture","vs":0.015625,"bounds":{"min":{"x":-0.3281,"y":0,"z":-0.2813},"max":{"x":0.3281,"y":0.8125,"z":0.2813}},"materialKeys":["timber","tile","iron"],"defaultRecipe":"wash_water"},
  {"idx":29,"id":"furn_univ_woven_reed_floor_mat","name":"平织粗芦苇地垫","nameEn":"Woven Reed Floor Mat","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"rug","vs":0.015625,"bounds":{"min":{"x":-0.7656,"y":0,"z":-0.4688},"max":{"x":0.7656,"y":0.0469,"z":0.4688}},"materialKeys":["thatch","fabric"]},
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

function normalizeFluidContainers(rawList, fallbackRecipe) {
  if (!Array.isArray(rawList) || rawList.length === 0) return null;
  return Object.freeze(
    rawList.map((fc) => {
      const recipe = fc.defaultRecipe ?? fallbackRecipe ?? null;
      const rimY = fc.rimY ?? fc.rim_y ?? (Array.isArray(fc.max) ? fc.max[1] : null);
      const bottomY = fc.bottomY ?? (Array.isArray(fc.min) ? fc.min[1] : null);
      const capacityL = Number.isFinite(fc.capacityL)
        ? fc.capacityL
        : Number.isFinite(fc.capacity_ml)
          ? Number((fc.capacity_ml / 1000).toFixed(4))
          : null;
      const cavityShape = fc.cavityShape ?? fc.shape ?? null;
      const allowedKinds =
        Array.isArray(fc.allowedKinds) && fc.allowedKinds.length > 0
          ? Object.freeze([...fc.allowedKinds])
          : Object.freeze(['water', 'beverage', 'broth']);
      return Object.freeze({
        ...fc,
        closedShell: fc.closedShell === true,
        initialMass: 0,
        initialVolumeLiters: 0,
        ...(rimY !== null ? { rimY, rim_y: rimY } : {}),
        ...(bottomY !== null ? { bottomY } : {}),
        ...(capacityL !== null ? { capacityL } : {}),
        ...(cavityShape ? { cavityShape } : {}),
        ...(recipe ? { defaultRecipe: recipe } : {}),
        allowedKinds,
      });
    })
  );
}

function normalizeEntry(spec) {
  const mod = RAW_MODULES[spec.idx];
  const ent = mod?.entry ?? mod?.ASSET_ENTRY ?? (mod?.default && typeof mod.default === 'object' ? mod.default : {});
  const rawBuild =
    mod?.build ??
    mod?.buildVisual ??
    ent?.build ??
    ent?.buildVisual ??
    (typeof mod?.default === 'function' ? mod.default : null);
  const { id, name, nameEn, vs, subKind, category, baseClass } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const defaultRecipe = mod?.defaultRecipe ?? mod?.DEFAULT_RECIPE ?? ent?.defaultRecipe ?? spec.defaultRecipe ?? null;
  const fluidContainers = normalizeFluidContainers(
    mod?.fluidContainers ?? ent?.fluidContainers ?? null,
    defaultRecipe
  );
  const isEmptyVessel = Boolean(fluidContainers && fluidContainers.length > 0);
  const weaponMeta = mod?.weaponMeta ?? ent?.weaponMeta ?? null;
  const garmentMeta = mod?.garmentMeta ?? mod?.GARMENT_DESCRIPTOR ?? ent?.garmentMeta ?? null;
  const isTwoHand = (weaponMeta?.gripMode ?? spec.gripMode) === 'two_hand';

  const rawLore = typeof ent?.lore === 'string' && ent.lore.trim().length > 0
    ? ent.lore.replace(/\s*·\s*/g, '、').replace(/\p{Extended_Pictographic}/gu, '').trim()
    : "__NAME__（__NAME_EN__），寻常农舍、民居与平价客栈常见的原木桌凳、床架与储物柜。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

  const rawAtomicTags = Array.isArray(mod?.atomicSpec?.item?.tags) ? mod.atomicSpec.item.tags : [];
  const rawEntryTags = Array.isArray(ent?.tags) ? ent.tags : (Array.isArray(ent?.worldTags) ? ent.worldTags : []);
  const tagSet = new Set(['common_everyday', category, subKind, ...rawAtomicTags, ...rawEntryTags]);
  if (isEmptyVessel) tagSet.add('empty_vessel');
  const tags = Object.freeze([...tagSet].filter((t) => typeof t === 'string' && t.trim().length > 0));

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}_body`,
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

  const cap = ASSET_BUDGETS[category];
  const sharedMaterialKeys = Object.freeze([...spec.materialKeys]);
  const budget = Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(32, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(1800, cap.maxVertices),
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 1,
    sharedMaterialKeys,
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
    azimuthDeg: 36,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
    primaryMaterialIds: sharedMaterialKeys,
    secondaryMaterialIds: sharedMaterialKeys,
    fixedMaterialIds: sharedMaterialKeys,
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(id, innerCtx);
    if (innerCtx.mode === 'wearable') {
      return handle;
    }
    if (handle && typeof handle === 'object') {
      const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
      if (handle.craftTier !== 'v3_mastercraft' && (!desc ? Object.isExtensible(handle) : desc.writable)) {
        handle.craftTier = 'v3_mastercraft';
      }
      if (fluidContainers && Object.isExtensible(handle)) {
        handle.fluidContainers = fluidContainers;
        if (defaultRecipe) handle.defaultRecipe = defaultRecipe;
      }
    }
    return bindScopeDispose(handle, scope);
  }

  function build(idOrCtx = id, maybeOpts = {}, maybeCtx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual({ ...idOrCtx, ...(maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {}) });
    }
    const merged = {
      ...(maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {}),
      ...(maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {}),
    };
    return buildVisual(merged);
  }

  const sizeX = Math.max(0.01, Number((bounds.max.x - bounds.min.x).toFixed(4)));
  const sizeY = Math.max(0.01, Number((bounds.max.y - bounds.min.y).toFixed(4)));
  const sizeZ = Math.max(0.01, Number((bounds.max.z - bounds.min.z).toFixed(4)));
  const sizeM = Object.freeze([sizeX, sizeY, sizeZ]);

  function createInstance() {
    if (baseClass === 'PlaceableInteriorFurnishingBase') {
      return new PlaceableInteriorFurnishingBase({
        id,
        name,
        nameEn,
        lore: rawLore,
        icon: iconRecipe.recipeId,
        tags: [...tags],
        functionalSlotType: category === 'furnishing' ? 'decor' : 'decor',
        footprintW: Math.max(1, Math.ceil(sizeX)),
        footprintD: Math.max(1, Math.ceil(sizeZ)),
        heightM: Math.max(0.25, sizeY),
        voxelSize: vs,
        purchaseCostGp: 4,
      });
    }
  }

  const atomicTagList = [...new Set(tags.filter((t) => typeof t === 'string' && /^[a-z][a-z0-9_]{0,95}$/.test(t)))];
  const atomicSpec = Object.freeze({
    version: 1,
    item: Object.freeze({
      tags: Object.freeze(atomicTagList.length ? atomicTagList : [category]),
      mounts: Object.freeze([
        Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM }),
        Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM }),
      ]),
    }),
  });

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    i18nKey: `pack.common_furniture.furnishings.${id}.name`,
    i18nLoreKey: `pack.common_furniture.furnishings.${id}.lore`,
    packId: PACK_ID,
    name,
    nameEn,
    lore: rawLore,
    category,
    domain: PACK_DOMAIN,
    baseClass,
    subKind,
    everydayStarterTier: 'common_everyday',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    dryShell: true,
    dryShellOnly: true,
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
    atomicSpec,
    ...(weaponMeta ? {
      standardId: weaponMeta.standardId ?? 'weapon.melee',
      weaponClass: weaponMeta.weaponClass ?? spec.weaponClass ?? 'sword_1h',
      attackClass: weaponMeta.attackClass ?? weaponMeta.weaponClass ?? spec.weaponClass ?? 'sword_1h',
      gripMode: weaponMeta.gripMode ?? spec.gripMode ?? 'one_hand',
      delivery: weaponMeta.delivery ?? 'physical',
      weaponMeta,
      gripSocket: weaponMeta.gripSocket,
      tipPoint: weaponMeta.tipPoint,
    } : {}),
    ...(garmentMeta ? {
      standardId: garmentMeta.standardId ?? `garment.${subKind}`,
      targetStandard: garmentMeta.targetStandard ?? 'teardown_v7_option3',
      hostSlot: garmentMeta.hostSlot ?? spec.hostSlot,
      mountSlot: garmentMeta.mountSlot ?? spec.mountSlot,
      layer: garmentMeta.layer ?? spec.layer ?? 2,
      rigSchema: garmentMeta.rigSchema ?? 'voxel_v3_wearable',
      cageId: garmentMeta.cageId ?? 'body_cage_8head_v1',
      allowedAgeCohorts: garmentMeta.allowedAgeCohorts,
      allowedSexes: garmentMeta.allowedSexes,
      allowedRaces: garmentMeta.allowedRaces,
      garmentMeta: Object.freeze({
        ...garmentMeta,
        slot: (['headwear_hat','face_accessory','upper_outfit','lower_outfit','footwear_shoes','cloak_backpiece','waist_ornament'].includes(garmentMeta.slot ?? garmentMeta.hostSlot ?? spec.hostSlot) ? (garmentMeta.slot ?? garmentMeta.hostSlot ?? spec.hostSlot) : 'upper_outfit'),
        shellLayer: [1, 2, 3, 4].includes(garmentMeta.shellLayer ?? garmentMeta.layer ?? spec.layer)
          ? (garmentMeta.shellLayer ?? garmentMeta.layer ?? spec.layer)
          : 2,
        shellOffsetMeters: garmentMeta.shellOffsetMeters ?? 0.025,
        bodyMask: Object.freeze(Array.isArray(garmentMeta.bodyMask) ? garmentMeta.bodyMask : []),
        requiredBones: Object.freeze(
          Array.isArray(garmentMeta.requiredBones) && garmentMeta.requiredBones.length
            ? garmentMeta.requiredBones
            : (spec.requiredBones ?? ['chest'])
        ),
        iconRecipe,
      }),
    } : {}),
    ...(category === 'furnishing'
      ? {
          furnishingMeta: Object.freeze({
            ...(mod?.furnishingMeta || {}),
            functionalSlotType: 'decor',
            footprintW: Math.max(1, Math.ceil(sizeX)),
            footprintD: Math.max(1, Math.ceil(sizeZ)),
            heightM: Math.max(0.25, sizeY),
            interactionSockets: Object.freeze(
              Array.isArray(mod?.furnishingMeta?.interactionSockets) ? mod.furnishingMeta.interactionSockets : []
            ),
          }),
        }
      : (mod?.furnishingMeta ? { furnishingMeta: mod.furnishingMeta } : {})),
    ...(category === 'building'
      ? {
          buildingMeta: Object.freeze({
            stories: 1,
            doorClearWidthM: 1.2,
            floors: Object.freeze([Object.freeze({ floorId: 0, elevationY: 0, bounds })]),
            zeroFloatingVoxelsVerified: true,
          }),
        }
      : {}),
    ...(mod?.buoyancy ? { buoyancy: mod.buoyancy } : {}),
    ...(mod?.suggestedRecipeTags ? { suggestedRecipeTags: mod.suggestedRecipeTags } : {}),
    ...(mod?.modularKit ? { modularKit: mod.modularKit } : {}),
    ...(mod?.pierMeta ? { pierMeta: mod.pierMeta } : {}),
    ...(fluidContainers ? { fluidContainers, initialVolumeLiters: 0 } : {}),
    ...(defaultRecipe ? { defaultRecipe } : {}),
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
      domain: PACK_DOMAIN,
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
