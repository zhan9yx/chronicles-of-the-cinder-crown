/**
 * @file src/content/packs/props/micro_garnish_floaters/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_props_micro_garnish_floaters, 40 assets, wave MAT-G01).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  IsekaiRelicAndGuildArtifactBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './prop_univ_bath_toy_paper_boat.js';
import * as _m1 from './prop_univ_bath_toy_wood_duck.js';
import * as _m2 from './prop_univ_beeswax_stub_float.js';
import * as _m3 from './prop_univ_blood_orange_wheel.js';
import * as _m4 from './prop_univ_blossom_petal_scatter.js';
import * as _m5 from './prop_univ_cinnamon_bundle_pair.js';
import * as _m6 from './prop_univ_cinnamon_stick_quill.js';
import * as _m7 from './prop_univ_clove_spice_pinch.js';
import * as _m8 from './prop_univ_cork_stopper_float.js';
import * as _m9 from './prop_univ_dumpling_pleated_pair.js';
import * as _m10 from './prop_univ_grain_oat_cluster.js';
import * as _m11 from './prop_univ_ice_block_chilled.js';
import * as _m12 from './prop_univ_ice_cube_faceted.js';
import * as _m13 from './prop_univ_ice_shard_cluster.js';
import * as _m14 from './prop_univ_lemon_slice_wheel.js';
import * as _m15 from './prop_univ_lemon_wedge_rim.js';
import * as _m16 from './prop_univ_lily_pad_bloom_set.js';
import * as _m17 from './prop_univ_lily_pad_notched.js';
import * as _m18 from './prop_univ_lime_slice_wheel.js';
import * as _m19 from './prop_univ_lotus_petal_float.js';
import * as _m20 from './prop_univ_marshmallow_charred_trio.js';
import * as _m21 from './prop_univ_marshmallow_cube_single.js';
import * as _m22 from './prop_univ_marshmallow_mini_cluster.js';
import * as _m23 from './prop_univ_marshmallow_swirl_puff.js';
import * as _m24 from './prop_univ_mint_crown_cluster.js';
import * as _m25 from './prop_univ_mint_sprig_twin.js';
import * as _m26 from './prop_univ_noodle_ribbon_coil.js';
import * as _m27 from './prop_univ_orange_slice_half.js';
import * as _m28 from './prop_univ_parsley_leaf_tuft.js';
import * as _m29 from './prop_univ_rosemary_twig_garnish.js';
import * as _m30 from './prop_univ_star_anise_whole.js';
import * as _m31 from './prop_univ_stew_beef_cube_chunk.js';
import * as _m32 from './prop_univ_stew_carrot_coin_pair.js';
import * as _m33 from './prop_univ_stew_mushroom_cap_slice.js';
import * as _m34 from './prop_univ_stew_potato_wedge_set.js';
import * as _m35 from './prop_univ_tallow_candle_stub.js';
import * as _m36 from './prop_univ_thyme_sprig_small.js';
import * as _m37 from './prop_univ_water_lantern_lotus_paper.js';
import * as _m38 from './prop_univ_water_lantern_square_frame.js';
import * as _m39 from './prop_univ_water_lantern_wax_cup.js';

export const PACK_ID = 'pack_props_micro_garnish_floaters';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'culinary_tableware';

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

export const PACK_BASE_CLASSES_USED = Object.freeze(["IsekaiRelicAndGuildArtifactBase"]);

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
  _m36,
  _m37,
  _m38,
  _m39,
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"prop_univ_bath_toy_paper_boat","name":"折纸小船浮具","nameEn":"Folded Paper Float Boat","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"cork_bath_toy","vs":0.008,"bounds":{"min":{"x":-0.088,"y":0,"z":-0.048},"max":{"x":0.088,"y":0.08,"z":0.048}},"materialKeys":["fabric","timber"]},
  {"idx":1,"id":"prop_univ_bath_toy_wood_duck","name":"木雕沐浴小鸭","nameEn":"Carved Wooden Bath Duck","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"cork_bath_toy","vs":0.008,"bounds":{"min":{"x":-0.072,"y":0,"z":-0.048},"max":{"x":0.072,"y":0.104,"z":0.048}},"materialKeys":["timber","glaze"]},
  {"idx":2,"id":"prop_univ_beeswax_stub_float","name":"浮水蜂蜡短烛","nameEn":"Floating Beeswax Stub Candle","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"floating_candle","vs":0.00625,"bounds":{"min":{"x":-0.0375,"y":0,"z":-0.0406},"max":{"x":0.0375,"y":0.075,"z":0.0406}},"materialKeys":["plaster","emissive_rune","fabric"]},
  {"idx":3,"id":"prop_univ_blood_orange_wheel","name":"红橙薄片装饰","nameEn":"Blood Orange Wheel Slice","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"citrus_slice","vs":0.00625,"bounds":{"min":{"x":-0.0625,"y":0,"z":-0.0625},"max":{"x":0.0625,"y":0.025,"z":0.0625}},"materialKeys":["foliage","glaze"]},
  {"idx":4,"id":"prop_univ_blossom_petal_scatter","name":"落花漂浮花瓣组","nameEn":"Floating Blossom Petal Scatter","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"water_botanical","vs":0.00625,"bounds":{"min":{"x":-0.0469,"y":0,"z":-0.0375},"max":{"x":0.0469,"y":0.0188,"z":0.0375}},"materialKeys":["foliage"]},
  {"idx":5,"id":"prop_univ_cinnamon_bundle_pair","name":"双支肉桂香料束","nameEn":"Paired Cinnamon Stick Bundle","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"spice_dry","vs":0.00625,"bounds":{"min":{"x":-0.0469,"y":0,"z":-0.0594},"max":{"x":0.0469,"y":0.05,"z":0.0594}},"materialKeys":["timber","fabric"]},
  {"idx":6,"id":"prop_univ_cinnamon_stick_quill","name":"卷筒肉桂干棒","nameEn":"Rolled Cinnamon Stick","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"spice_dry","vs":0.00625,"bounds":{"min":{"x":-0.0281,"y":0,"z":-0.0625},"max":{"x":0.0281,"y":0.0438,"z":0.0625}},"materialKeys":["timber","endgrain"]},
  {"idx":7,"id":"prop_univ_clove_spice_pinch","name":"丁香花蕾散粒","nameEn":"Clove Bud Spice Pinch","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"spice_dry","vs":0.00625,"bounds":{"min":{"x":-0.0313,"y":0,"z":-0.0375},"max":{"x":0.0313,"y":0.05,"z":0.0375}},"materialKeys":["endgrain","soil"]},
  {"idx":8,"id":"prop_univ_cork_stopper_float","name":"软木瓶塞浮块","nameEn":"Floating Cork Bottle Stopper","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"cork_bath_toy","vs":0.00625,"bounds":{"min":{"x":-0.0406,"y":0,"z":-0.0313},"max":{"x":0.0406,"y":0.0625,"z":0.0313}},"materialKeys":["endgrain","timber"]},
  {"idx":9,"id":"prop_univ_dumpling_pleated_pair","name":"褶边水饺双枚","nameEn":"Pleated Dumpling Pair","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"noodle_dumpling","vs":0.00625,"bounds":{"min":{"x":-0.0438,"y":0,"z":-0.0406},"max":{"x":0.0438,"y":0.0438,"z":0.0406}},"materialKeys":["plaster","fabric"]},
  {"idx":10,"id":"prop_univ_grain_oat_cluster","name":"燕麦糊顶层谷粒","nameEn":"Oat Porridge Topping Cluster","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"noodle_dumpling","vs":0.00625,"bounds":{"min":{"x":-0.0438,"y":0,"z":-0.0406},"max":{"x":0.0438,"y":0.0375,"z":0.0406}},"materialKeys":["thatch","plaster"]},
  {"idx":11,"id":"prop_univ_ice_block_chilled","name":"微融方正大冰块","nameEn":"Chilled Large Ice Block","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"ice_cube","vs":0.00625,"bounds":{"min":{"x":-0.0438,"y":0,"z":-0.0438},"max":{"x":0.0438,"y":0.0813,"z":0.0438}},"materialKeys":["ice"]},
  {"idx":12,"id":"prop_univ_ice_cube_faceted","name":"晶透切面冰块","nameEn":"Faceted Ice Cube","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"ice_cube","vs":0.00625,"bounds":{"min":{"x":-0.0406,"y":0,"z":-0.0406},"max":{"x":0.0406,"y":0.075,"z":0.0406}},"materialKeys":["ice","glass"]},
  {"idx":13,"id":"prop_univ_ice_shard_cluster","name":"碎冰浮层簇","nameEn":"Crushed Ice Shard Cluster","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"ice_cube","vs":0.00625,"bounds":{"min":{"x":-0.0469,"y":0,"z":-0.0375},"max":{"x":0.0469,"y":0.0938,"z":0.0375}},"materialKeys":["ice","snow"]},
  {"idx":14,"id":"prop_univ_lemon_slice_wheel","name":"鲜切柠檬圆片","nameEn":"Fresh Lemon Wheel Slice","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"citrus_slice","vs":0.00625,"bounds":{"min":{"x":-0.0625,"y":0,"z":-0.0594},"max":{"x":0.0625,"y":0.0313,"z":0.0594}},"materialKeys":["foliage","glaze"]},
  {"idx":15,"id":"prop_univ_lemon_wedge_rim","name":"杯沿柠檬月牙瓣","nameEn":"Rim-Clip Lemon Wedge","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"citrus_slice","vs":0.00625,"bounds":{"min":{"x":-0.0563,"y":0,"z":-0.0313},"max":{"x":0.0562,"y":0.0625,"z":0.0313}},"materialKeys":["foliage","glaze"]},
  {"idx":16,"id":"prop_univ_lily_pad_bloom_set","name":"盛开睡莲叶花组","nameEn":"Blooming Lily Pad Set","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"water_botanical","vs":0.00625,"bounds":{"min":{"x":-0.0813,"y":0,"z":-0.0813},"max":{"x":0.0813,"y":0.0688,"z":0.0813}},"materialKeys":["foliage","glaze"]},
  {"idx":17,"id":"prop_univ_lily_pad_notched","name":"缺口睡莲圆叶","nameEn":"Notched Lily Pad","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"water_botanical","vs":0.00625,"bounds":{"min":{"x":-0.0813,"y":0,"z":-0.0781},"max":{"x":0.0813,"y":0.0313,"z":0.0781}},"materialKeys":["foliage"]},
  {"idx":18,"id":"prop_univ_lime_slice_wheel","name":"青柠薄圆片","nameEn":"Thin Lime Wheel Slice","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"citrus_slice","vs":0.00625,"bounds":{"min":{"x":-0.05,"y":0,"z":-0.0531},"max":{"x":0.05,"y":0.025,"z":0.0531}},"materialKeys":["foliage","glaze"]},
  {"idx":19,"id":"prop_univ_lotus_petal_float","name":"莲瓣水面浮片","nameEn":"Floating Lotus Petal","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"water_botanical","vs":0.00625,"bounds":{"min":{"x":-0.0563,"y":0,"z":-0.025},"max":{"x":0.0562,"y":0.025,"z":0.025}},"materialKeys":["foliage","silk"]},
  {"idx":20,"id":"prop_univ_marshmallow_charred_trio","name":"焦糖微烤棉花糖组","nameEn":"Charred Marshmallow Trio","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"marshmallow","vs":0.00625,"bounds":{"min":{"x":-0.05,"y":0,"z":-0.0375},"max":{"x":0.05,"y":0.0625,"z":0.0375}},"materialKeys":["plaster","soil"]},
  {"idx":21,"id":"prop_univ_marshmallow_cube_single","name":"单颗烤棉花糖方","nameEn":"Single Toasted Marshmallow Cube","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"marshmallow","vs":0.00625,"bounds":{"min":{"x":-0.0438,"y":0,"z":-0.0438},"max":{"x":0.0438,"y":0.0813,"z":0.0438}},"materialKeys":["plaster","glaze"]},
  {"idx":22,"id":"prop_univ_marshmallow_mini_cluster","name":"迷你棉花糖浮簇","nameEn":"Mini Marshmallow Cluster","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"marshmallow","vs":0.00625,"bounds":{"min":{"x":-0.0406,"y":0,"z":-0.0375},"max":{"x":0.0406,"y":0.0563,"z":0.0375}},"materialKeys":["plaster","glaze"]},
  {"idx":23,"id":"prop_univ_marshmallow_swirl_puff","name":"双色棉花糖圆团","nameEn":"Swirl Marshmallow Puff","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"marshmallow","vs":0.00625,"bounds":{"min":{"x":-0.05,"y":0,"z":-0.05},"max":{"x":0.05,"y":0.0938,"z":0.05}},"materialKeys":["plaster","glaze"]},
  {"idx":24,"id":"prop_univ_mint_crown_cluster","name":"薄荷叶冠顶饰","nameEn":"Mint Crown Leaf Cluster","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"herb_sprig","vs":0.00625,"bounds":{"min":{"x":-0.0594,"y":0,"z":-0.0594},"max":{"x":0.0594,"y":0.0688,"z":0.0594}},"materialKeys":["foliage"]},
  {"idx":25,"id":"prop_univ_mint_sprig_twin","name":"双叶鲜薄荷嫩梢","nameEn":"Twin-Leaf Mint Sprig","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"herb_sprig","vs":0.00625,"bounds":{"min":{"x":-0.0594,"y":0,"z":-0.0281},"max":{"x":0.0594,"y":0.075,"z":0.0281}},"materialKeys":["foliage"]},
  {"idx":26,"id":"prop_univ_noodle_ribbon_coil","name":"手工面条浮卷","nameEn":"Hand-Cut Noodle Coil","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"noodle_dumpling","vs":0.00625,"bounds":{"min":{"x":-0.0406,"y":0,"z":-0.0344},"max":{"x":0.0406,"y":0.05,"z":0.0344}},"materialKeys":["plaster","glaze"]},
  {"idx":27,"id":"prop_univ_orange_slice_half","name":"半月甜橙切片","nameEn":"Half-Moon Orange Slice","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"citrus_slice","vs":0.00625,"bounds":{"min":{"x":-0.0625,"y":0,"z":-0.0125},"max":{"x":0.0625,"y":0.0688,"z":0.0125}},"materialKeys":["foliage","glaze"]},
  {"idx":28,"id":"prop_univ_parsley_leaf_tuft","name":"碎叶欧芹浮饰簇","nameEn":"Curled Parsley Leaf Tuft","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"herb_sprig","vs":0.00625,"bounds":{"min":{"x":-0.0469,"y":0,"z":-0.0406},"max":{"x":0.0469,"y":0.0688,"z":0.0406}},"materialKeys":["foliage"]},
  {"idx":29,"id":"prop_univ_rosemary_twig_garnish","name":"迷迭香针叶细枝","nameEn":"Rosemary Herb Twig","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"herb_sprig","vs":0.00625,"bounds":{"min":{"x":-0.0281,"y":0,"z":-0.0594},"max":{"x":0.0281,"y":0.0563,"z":0.0594}},"materialKeys":["foliage","timber"]},
  {"idx":30,"id":"prop_univ_star_anise_whole","name":"八角茴香整果","nameEn":"Whole Star Anise Pod","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"spice_dry","vs":0.00625,"bounds":{"min":{"x":-0.0594,"y":0,"z":-0.0594},"max":{"x":0.0594,"y":0.0375,"z":0.0594}},"materialKeys":["endgrain","timber"]},
  {"idx":31,"id":"prop_univ_stew_beef_cube_chunk","name":"炖肉方块料","nameEn":"Braised Meat Stew Cube","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"stew_chunk","vs":0.00625,"bounds":{"min":{"x":-0.0438,"y":0,"z":-0.0438},"max":{"x":0.0438,"y":0.0688,"z":0.0438}},"materialKeys":["skin_living","soil"]},
  {"idx":32,"id":"prop_univ_stew_carrot_coin_pair","name":"熟炖胡萝卜圆片","nameEn":"Cooked Carrot Coin Pair","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"stew_chunk","vs":0.00625,"bounds":{"min":{"x":-0.0563,"y":0,"z":-0.0438},"max":{"x":0.0562,"y":0.0563,"z":0.0438}},"materialKeys":["foliage","glaze"]},
  {"idx":33,"id":"prop_univ_stew_mushroom_cap_slice","name":"林菌切半炖料","nameEn":"Halved Mushroom Stew Cap","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"stew_chunk","vs":0.00625,"bounds":{"min":{"x":-0.05,"y":0,"z":-0.0219},"max":{"x":0.05,"y":0.075,"z":0.0219}},"materialKeys":["soil","plaster"]},
  {"idx":34,"id":"prop_univ_stew_potato_wedge_set","name":"炖煮土豆切块","nameEn":"Simmered Potato Wedge Set","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"stew_chunk","vs":0.00625,"bounds":{"min":{"x":-0.0531,"y":0,"z":-0.0406},"max":{"x":0.0531,"y":0.0563,"z":0.0406}},"materialKeys":["plaster","soil"]},
  {"idx":35,"id":"prop_univ_tallow_candle_stub","name":"牛油短残烛芯","nameEn":"Tallow Stub Candle","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"floating_candle","vs":0.00625,"bounds":{"min":{"x":-0.0344,"y":0,"z":-0.0344},"max":{"x":0.0344,"y":0.0688,"z":0.0344}},"materialKeys":["plaster","fabric","emissive_rune"]},
  {"idx":36,"id":"prop_univ_thyme_sprig_small","name":"百里香细叶嫩枝","nameEn":"Small Thyme Sprig","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"herb_sprig","vs":0.00625,"bounds":{"min":{"x":-0.0375,"y":0,"z":-0.0625},"max":{"x":0.0375,"y":0.0375,"z":0.0625}},"materialKeys":["foliage","timber"]},
  {"idx":37,"id":"prop_univ_water_lantern_lotus_paper","name":"折纸莲花河灯","nameEn":"Paper Lotus Water Lantern","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"water_lantern","vs":0.008,"bounds":{"min":{"x":-0.08,"y":0,"z":-0.08},"max":{"x":0.08,"y":0.08,"z":0.08}},"materialKeys":["fabric","emissive_rune","timber"]},
  {"idx":38,"id":"prop_univ_water_lantern_square_frame","name":"木框糊纸浮灯","nameEn":"Timber-Frame Paper Float Lantern","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"water_lantern","vs":0.008,"bounds":{"min":{"x":-0.072,"y":0,"z":-0.072},"max":{"x":0.072,"y":0.128,"z":0.072}},"materialKeys":["timber","fabric","emissive_rune"]},
  {"idx":39,"id":"prop_univ_water_lantern_wax_cup","name":"浮水蜡杯小灯","nameEn":"Floating Wax Cup Lantern","category":"prop","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"water_lantern","vs":0.008,"bounds":{"min":{"x":-0.072,"y":0,"z":-0.072},"max":{"x":0.072,"y":0.072,"z":0.072}},"materialKeys":["glaze","emissive_rune","plaster"]},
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
    : "__NAME__（__NAME_EN__），用于热饮、汤锅、浴盆与餐盘表层漂浮渲染的微体素配料与小件点缀。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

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
    return new IsekaiRelicAndGuildArtifactBase({
      id,
      name,
      nameEn,
      lore: rawLore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'F',
      appraisalDifficultyDc: 6,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: name,
        maskedLoreZh: rawLore,
        apparentRarity: 'common',
        disguisedStats: {
          weightKg: isTwoHand ? 2.0 : 0.8,
          suggestedRarityTier: 1,
        },
        suspiciousAuraHintZh: '寻常素制日用器物，无附魔灵光',
      },
      revealedTrueState: {
        trueNameZh: name,
        trueLoreZh: rawLore,
        alignmentAspect: 'neutral',
        trueRarity: 'common',
        trueStats: {
          equipmentSlot: garmentMeta?.hostSlot ?? (isTwoHand ? 'two_hand' : 'main_hand'),
          handedness: isTwoHand ? 'two_hand' : 'one_hand',
          weightKg: isTwoHand ? 2.0 : 0.8,
          suggestedRarityTier: 1,
        },
        passivePowers: [],
        otherworldInscriptionZh: '城镇集市与行旅营地常见素款',
      },
    });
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
    i18nKey: `pack.mat_g01.culinary_tableware.${id}.name`,
    i18nLoreKey: `pack.mat_g01.culinary_tableware.${id}.lore`,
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
