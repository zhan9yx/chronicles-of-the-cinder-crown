/**
 * @file src/content/packs/furnishings/int_d03_lighting_hearth_seating/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_furnishings_int_d03_lighting_hearth_seating, 34 assets, wave INT-D03).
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
import * as _m0 from './int_d03_brass_mirror_back_wall_sconce.js';
import * as _m1 from './int_d03_brass_three_arm_candelabra.js';
import * as _m2 from './int_d03_brass_umbrella_cane_stand.js';
import * as _m3 from './int_d03_caged_oil_wall_lantern.js';
import * as _m4 from './int_d03_cast_iron_hearth_kettle_crane.js';
import * as _m5 from './int_d03_copperanvil_foundry_cage_chandelier.js';
import * as _m6 from './int_d03_corner_coat_cloak_stand_rack.js';
import * as _m7 from './int_d03_cottage_oak_rocking_chair.js';
import * as _m8 from './int_d03_cottage_three_leg_milking_stool.js';
import * as _m9 from './int_d03_embroidered_folding_room_screen.js';
import * as _m10 from './int_d03_emerald_carved_reading_chair.js';
import * as _m11 from './int_d03_emerald_leaf_glass_sconce.js';
import * as _m12 from './int_d03_emerald_vine_moonlight_chandelier.js';
import * as _m13 from './int_d03_gilt_standing_cheval_mirror.js';
import * as _m14 from './int_d03_greyharbor_ship_lantern_chandelier.js';
import * as _m15 from './int_d03_hearth_filigree_spark_screen.js';
import * as _m16 from './int_d03_hearth_iron_tool_stand_set.js';
import * as _m17 from './int_d03_hearth_leather_brass_bellows.js';
import * as _m18 from './int_d03_hearth_split_firewood_basket.js';
import * as _m19 from './int_d03_iron_wheel_tavern_chandelier.js';
import * as _m20 from './int_d03_ironthorn_antler_ring_chandelier.js';
import * as _m21 from './int_d03_lattice_timber_parlor_divider.js';
import * as _m22 from './int_d03_leather_tufted_club_armchair.js';
import * as _m23 from './int_d03_noble_brass_crystal_chandelier.js';
import * as _m24 from './int_d03_noble_velvet_wingback_armchair.js';
import * as _m25 from './int_d03_oak_hall_mirror_console_table.js';
import * as _m26 from './int_d03_round_clawfoot_side_end_table.js';
import * as _m27 from './int_d03_rustic_plank_bedside_nightstand.js';
import * as _m28 from './int_d03_scholar_green_glass_desk_lamp.js';
import * as _m29 from './int_d03_tallow_dripping_bottle_candle.js';
import * as _m30 from './int_d03_tavern_turned_oak_bar_stool.js';
import * as _m31 from './int_d03_upholstered_hall_entry_bench.js';
import * as _m32 from './int_d03_velvet_button_tufted_ottoman.js';
import * as _m33 from './int_d03_wrought_iron_double_wall_sconce.js';

export const PACK_ID = 'pack_furnishings_int_d03_lighting_hearth_seating';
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
  _m30,
  _m31,
  _m32,
  _m33,
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"int_d03_brass_mirror_back_wall_sconce","name":"黄铜反光镜面壁灯","nameEn":"Brass Reflector Wall Sconce","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.1719,"y":0,"z":-0.125},"max":{"x":0.1719,"y":0.5625,"z":0.125}},"materialKeys":["brass","glass","plaster","iron"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.14,"roomTypes":["parlor","manor_hall","study"],"cultures":["morningstar","ironvein"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":1,"id":"int_d03_brass_three_arm_candelabra","name":"黄铜三臂桌台烛台","nameEn":"Brass Three-Arm Tabletop Candelabra","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.2031,"y":0,"z":-0.1094},"max":{"x":0.2031,"y":0.5313,"z":0.1094}},"materialKeys":["brass","plaster","iron"],"interiorPlacement":{"mountType":"tabletop_clutter","wallClearanceM":0,"roomTypes":["parlor","dining_room","study"],"cultures":["morningstar","universal"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["tabletop","countertop"]}},
  {"idx":2,"id":"int_d03_brass_umbrella_cane_stand","name":"黄铜伞筒手杖立桶","nameEn":"Brass Umbrella and Walking-Cane Stand","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.1875,"y":0,"z":-0.1562},"max":{"x":0.1875,"y":0.7813,"z":0.1563}},"materialKeys":["brass","timber","iron","fabric"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.1,"roomTypes":["inn_hall","parlor","manor_hall"],"cultures":["morningstar","freeport"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["floor_center"]}},
  {"idx":3,"id":"int_d03_caged_oil_wall_lantern","name":"铁笼防风油灯壁挂灯","nameEn":"Caged Storm Oil Wall Lantern","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.1094,"y":0,"z":-0.1562},"max":{"x":0.1094,"y":0.5938,"z":0.1563}},"materialKeys":["forged_metal","brass","glass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.16,"roomTypes":["harbor_inn","smithy","corridor"],"cultures":["freeport","universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":4,"id":"int_d03_cast_iron_hearth_kettle_crane","name":"壁炉悬臂铸铁烧水壶","nameEn":"Cast-Iron Hearth Kettle and Crane","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.3437,"y":0,"z":-0.1406},"max":{"x":0.3438,"y":0.9375,"z":0.1406}},"materialKeys":["forged_metal","iron","brass"],"defaultRecipe":"hearth_boiling_water","interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.05,"roomTypes":["cottage","kitchen","tavern"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["floor_hearth_apron","floor_center"]}},
  {"idx":5,"id":"int_d03_copperanvil_foundry_cage_chandelier","name":"铜砧锻造铁笼齿轮吊灯","nameEn":"Copperanvil Foundry Cage Chandelier","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4062,"y":0,"z":-0.4062},"max":{"x":0.4063,"y":0.9375,"z":0.4063}},"materialKeys":["forged_metal","brass","glass"],"interiorPlacement":{"mountType":"ceiling_hanging","wallClearanceM":0,"roomTypes":["smithy","guild_hall","workshop"],"cultures":["ironvein"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["ceiling_beam"]}},
  {"idx":6,"id":"int_d03_corner_coat_cloak_stand_rack","name":"墙角挂衣披风立架","nameEn":"Corner Wooden Coat and Cloak Stand","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.0625,"bounds":{"min":{"x":-0.2812,"y":0,"z":-0.2812},"max":{"x":0.2813,"y":1.875,"z":0.2813}},"materialKeys":["timber","brass","fabric"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.15,"roomTypes":["inn_hall","cottage","parlor","tavern"],"cultures":["universal"],"wealthTiers":[1,2,3],"roomCustomizerKind":null,"surfaceSlots":["floor_center"]}},
  {"idx":7,"id":"int_d03_cottage_oak_rocking_chair","name":"村舍橡木摇椅","nameEn":"Cottage Oak Rocking Chair","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.0625,"bounds":{"min":{"x":-0.3125,"y":0,"z":-0.3437},"max":{"x":0.3125,"y":1.0625,"z":0.3438}},"materialKeys":["timber","fabric","brass"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.25,"roomTypes":["cottage","inn_room","lodge"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["floor_center"]}},
  {"idx":8,"id":"int_d03_cottage_three_leg_milking_stool","name":"农舍三足矮木凳","nameEn":"Cottage Three-Leg Wooden Stool","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.0625,"bounds":{"min":{"x":-0.25,"y":0,"z":-0.2187},"max":{"x":0.25,"y":0.4375,"z":0.2188}},"materialKeys":["timber","iron","endgrain"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.15,"roomTypes":["cottage","kitchen","workshop"],"cultures":["universal"],"wealthTiers":[1],"roomCustomizerKind":null,"surfaceSlots":["floor_center"]}},
  {"idx":9,"id":"int_d03_embroidered_folding_room_screen","name":"刺绣三折木框屏风","nameEn":"Embroidered Three-Panel Folding Screen","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.0625,"bounds":{"min":{"x":-0.75,"y":0,"z":-0.1875},"max":{"x":0.75,"y":1.75,"z":0.1875}},"materialKeys":["brass","timber","fabric","silk"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.15,"roomTypes":["bedroom","parlor","inn_room"],"cultures":["morningstar","verdant"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["floor_center"]}},
  {"idx":10,"id":"int_d03_emerald_carved_reading_chair","name":"翡翠雕藤软垫阅读椅","nameEn":"Emerald Carved-Vine Reading Chair","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.0625,"bounds":{"min":{"x":-0.3437,"y":0,"z":-0.3437},"max":{"x":0.3438,"y":1.0625,"z":0.3438}},"materialKeys":["timber","silk","foliage"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.2,"roomTypes":["library","sanctuary","parlor"],"cultures":["verdant"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["floor_center"]}},
  {"idx":11,"id":"int_d03_emerald_leaf_glass_sconce","name":"翡翠叶纹彩玻壁灯","nameEn":"Emerald Leaf Stained-Glass Wall Sconce","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.1719,"y":0,"z":-0.125},"max":{"x":0.1719,"y":0.5625,"z":0.125}},"materialKeys":["brass","foliage","glass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.14,"roomTypes":["sanctuary","parlor","corridor"],"cultures":["verdant"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":12,"id":"int_d03_emerald_vine_moonlight_chandelier","name":"翡翠藤蔓月光晶石吊灯","nameEn":"Emerald Vine Moonlight Chandelier","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4375,"y":0,"z":-0.4375},"max":{"x":0.4375,"y":0.9375,"z":0.4375}},"materialKeys":["glass","brass","timber","foliage"],"interiorPlacement":{"mountType":"ceiling_hanging","wallClearanceM":0,"roomTypes":["sanctuary","parlor","library"],"cultures":["verdant"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["ceiling_beam"]}},
  {"idx":13,"id":"int_d03_gilt_standing_cheval_mirror","name":"镀金立式穿衣镜","nameEn":"Gilt Standing Cheval Hall Mirror","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.0625,"bounds":{"min":{"x":-0.3437,"y":0,"z":-0.25},"max":{"x":0.3438,"y":1.75,"z":0.25}},"materialKeys":["brass","timber","glass"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.15,"roomTypes":["bedroom","parlor","shop"],"cultures":["morningstar"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["floor_center"]}},
  {"idx":14,"id":"int_d03_greyharbor_ship_lantern_chandelier","name":"灰港船灯铜环吊灯","nameEn":"Greyharbor Ship-Lantern Brass Chandelier","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4062,"y":0,"z":-0.4062},"max":{"x":0.4063,"y":0.9063,"z":0.4063}},"materialKeys":["brass","glass","timber","thatch"],"interiorPlacement":{"mountType":"ceiling_hanging","wallClearanceM":0,"roomTypes":["harbor_inn","captain_cabin","tavern"],"cultures":["freeport"],"wealthTiers":[2],"roomCustomizerKind":null,"surfaceSlots":["ceiling_beam"]}},
  {"idx":15,"id":"int_d03_hearth_filigree_spark_screen","name":"壁炉镂空铁艺防火屏","nameEn":"Hearth Filigree Iron Spark Screen","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.5781,"y":0,"z":-0.125},"max":{"x":0.5781,"y":0.8125,"z":0.125}},"materialKeys":["forged_metal","brass"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.12,"roomTypes":["parlor","manor_hall","study"],"cultures":["morningstar","ironvein"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["floor_hearth_apron","floor_center"]}},
  {"idx":16,"id":"int_d03_hearth_iron_tool_stand_set","name":"壁炉锻铁火钳拨火棍架","nameEn":"Hearth Forged-Iron Tool Stand Set","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.1406,"y":0,"z":-0.1406},"max":{"x":0.1406,"y":0.7813,"z":0.1406}},"materialKeys":["forged_metal","timber","brass"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.1,"roomTypes":["tavern","cottage","parlor","manor_hall"],"cultures":["universal"],"wealthTiers":[1,2,3],"roomCustomizerKind":null,"surfaceSlots":["floor_hearth_apron","floor_center"]}},
  {"idx":17,"id":"int_d03_hearth_leather_brass_bellows","name":"壁炉牛皮黄铜手风箱","nameEn":"Hearth Leather and Brass Bellows","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.1719,"y":0,"z":-0.1406},"max":{"x":0.1719,"y":0.7188,"z":0.1406}},"materialKeys":["brass","timber","fur"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.08,"roomTypes":["tavern","cottage","smithy"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["floor_hearth_apron","floor_center"]}},
  {"idx":18,"id":"int_d03_hearth_split_firewood_basket","name":"壁炉劈柴藤编木柴筐","nameEn":"Hearth Wicker Split Firewood Basket","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.3125,"y":0,"z":-0.2187},"max":{"x":0.3125,"y":0.5313,"z":0.2188}},"materialKeys":["thatch","endgrain","iron","timber"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.1,"roomTypes":["tavern","cottage","lodge"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["floor_hearth_apron","floor_center"]}},
  {"idx":19,"id":"int_d03_iron_wheel_tavern_chandelier","name":"酒馆锻铁车轮蜡烛吊灯","nameEn":"Forged-Iron Wheel Tavern Chandelier","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4687,"y":0,"z":-0.4687},"max":{"x":0.4688,"y":0.9063,"z":0.4688}},"materialKeys":["iron","forged_metal","timber","plaster"],"interiorPlacement":{"mountType":"ceiling_hanging","wallClearanceM":0,"roomTypes":["tavern","guild_hall","dining_room"],"cultures":["morningstar","universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["ceiling_beam"]}},
  {"idx":20,"id":"int_d03_ironthorn_antler_ring_chandelier","name":"铁棘鹿角环烛吊灯","nameEn":"Ironthorn Antler Ring Chandelier","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4687,"y":0,"z":-0.4687},"max":{"x":0.4688,"y":0.8438,"z":0.4688}},"materialKeys":["iron","plaster"],"interiorPlacement":{"mountType":"ceiling_hanging","wallClearanceM":0,"roomTypes":["lodge","tavern","manor_hall"],"cultures":["frosthold"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["ceiling_beam"]}},
  {"idx":21,"id":"int_d03_lattice_timber_parlor_divider","name":"木格栅客厅隔断屏风","nameEn":"Lattice Timber Parlor Room Divider","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.0625,"bounds":{"min":{"x":-0.75,"y":0,"z":-0.1875},"max":{"x":0.75,"y":1.8125,"z":0.1875}},"materialKeys":["timber","brass","fabric"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.15,"roomTypes":["tavern","parlor","shop"],"cultures":["universal"],"wealthTiers":[2],"roomCustomizerKind":null,"surfaceSlots":["floor_center"]}},
  {"idx":22,"id":"int_d03_leather_tufted_club_armchair","name":"铆钉旧革扶手安乐椅","nameEn":"Tufted Worn-Leather Club Armchair","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.0625,"bounds":{"min":{"x":-0.4687,"y":0,"z":-0.4375},"max":{"x":0.4688,"y":0.875,"z":0.4375}},"materialKeys":["timber","fur","brass"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.2,"roomTypes":["study","guild_hall","lodge"],"cultures":["ironvein","frosthold"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["floor_center"]}},
  {"idx":23,"id":"int_d03_noble_brass_crystal_chandelier","name":"贵族黄铜水晶多臂吊灯","nameEn":"Noble Brass Crystal Grand Chandelier","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4844,"y":0,"z":-0.4844},"max":{"x":0.4844,"y":1.0625,"z":0.4844}},"materialKeys":["glass","brass","plaster","iron"],"interiorPlacement":{"mountType":"ceiling_hanging","wallClearanceM":0,"roomTypes":["manor_hall","parlor","ballroom"],"cultures":["morningstar"],"wealthTiers":[3],"roomCustomizerKind":null,"surfaceSlots":["ceiling_beam"]}},
  {"idx":24,"id":"int_d03_noble_velvet_wingback_armchair","name":"贵族天鹅绒高背扶手椅","nameEn":"Noble Velvet Wingback Armchair","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.0625,"bounds":{"min":{"x":-0.375,"y":0,"z":-0.375},"max":{"x":0.375,"y":1.125,"z":0.375}},"materialKeys":["brass","timber","fabric"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.2,"roomTypes":["parlor","study","manor_hall"],"cultures":["morningstar"],"wealthTiers":[3],"roomCustomizerKind":null,"surfaceSlots":["floor_center"]}},
  {"idx":25,"id":"int_d03_oak_hall_mirror_console_table","name":"橡木玄关镜面边桌","nameEn":"Oak Hall Mirror and Console Table","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.0625,"bounds":{"min":{"x":-0.5625,"y":0,"z":-0.25},"max":{"x":0.5625,"y":1.75,"z":0.25}},"materialKeys":["timber","brass","glass"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.05,"roomTypes":["inn_hall","manor_hall","parlor"],"cultures":["morningstar","universal"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["floor_center"]}},
  {"idx":26,"id":"int_d03_round_clawfoot_side_end_table","name":"圆面兽足客厅边几","nameEn":"Round Clawfoot Side End-Table","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.0625,"bounds":{"min":{"x":-0.3437,"y":0,"z":-0.3437},"max":{"x":0.3438,"y":0.6875,"z":0.3438}},"materialKeys":["brass","timber","endgrain"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.1,"roomTypes":["parlor","study","bedroom"],"cultures":["morningstar","universal"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["floor_center"]}},
  {"idx":27,"id":"int_d03_rustic_plank_bedside_nightstand","name":"乡间松木床头小柜","nameEn":"Rustic Pine Bedside Nightstand","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.0625,"bounds":{"min":{"x":-0.2812,"y":0,"z":-0.25},"max":{"x":0.2813,"y":0.6875,"z":0.25}},"materialKeys":["timber","fabric","iron"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.05,"roomTypes":["bedroom","inn_room","cottage"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["floor_center"]}},
  {"idx":28,"id":"int_d03_scholar_green_glass_desk_lamp","name":"学者绿玻黄铜油台灯","nameEn":"Scholar Green-Glass Brass Desk Lamp","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.2031,"y":0,"z":-0.1406},"max":{"x":0.2031,"y":0.5313,"z":0.1406}},"materialKeys":["brass","iron","glass"],"interiorPlacement":{"mountType":"tabletop_clutter","wallClearanceM":0,"roomTypes":["study","library","apothecary"],"cultures":["ironvein","morningstar"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["tabletop","countertop"]}},
  {"idx":29,"id":"int_d03_tallow_dripping_bottle_candle","name":"酒瓶滴蜡农舍台烛","nameEn":"Dripping Bottle Tallow Table Candle","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.1406,"y":0,"z":-0.1406},"max":{"x":0.1406,"y":0.4688,"z":0.1406}},"materialKeys":["brass","glass","plaster","iron"],"interiorPlacement":{"mountType":"tabletop_clutter","wallClearanceM":0,"roomTypes":["tavern","cottage","inn_room"],"cultures":["universal"],"wealthTiers":[1],"roomCustomizerKind":null,"surfaceSlots":["tabletop","countertop"]}},
  {"idx":30,"id":"int_d03_tavern_turned_oak_bar_stool","name":"酒馆车木高脚吧台凳","nameEn":"Tavern Turned-Oak Bar Stool","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.0625,"bounds":{"min":{"x":-0.2187,"y":0,"z":-0.2187},"max":{"x":0.2188,"y":0.75,"z":0.2188}},"materialKeys":["iron","timber","endgrain"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.15,"roomTypes":["tavern","harbor_inn"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["floor_center"]}},
  {"idx":31,"id":"int_d03_upholstered_hall_entry_bench","name":"玄关软垫储物长凳","nameEn":"Upholstered Entryway Storage Bench","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.0625,"bounds":{"min":{"x":-0.5937,"y":0,"z":-0.2187},"max":{"x":0.5938,"y":0.625,"z":0.2188}},"materialKeys":["timber","brass","fabric"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.05,"roomTypes":["inn_hall","cottage","parlor"],"cultures":["universal"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["floor_center"]}},
  {"idx":32,"id":"int_d03_velvet_button_tufted_ottoman","name":"丝绒拉扣脚凳圆墩","nameEn":"Velvet Button-Tufted Footstool Ottoman","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.0625,"bounds":{"min":{"x":-0.3437,"y":0,"z":-0.3437},"max":{"x":0.3438,"y":0.4375,"z":0.3438}},"materialKeys":["brass","timber","silk","fabric"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0.15,"roomTypes":["parlor","bedroom","manor_hall"],"cultures":["morningstar"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["floor_center"]}},
  {"idx":33,"id":"int_d03_wrought_iron_double_wall_sconce","name":"锻铁双烛壁灯","nameEn":"Wrought-Iron Double Candle Wall Sconce","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.2031,"y":0,"z":-0.125},"max":{"x":0.2031,"y":0.5625,"z":0.125}},"materialKeys":["forged_metal","brass","plaster","iron"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.14,"roomTypes":["tavern","corridor","cellar"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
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
  const garmentMeta = mod?.garmentMeta ?? mod?.GARMENT_DESCRIPTOR ?? ent?.garmentMeta ?? mod?.presetMeta ?? null;
  const isTwoHand = (weaponMeta?.gripMode ?? spec.gripMode) === 'two_hand';

  const rawLore = typeof ent?.lore === 'string' && ent.lore.trim().length > 0
    ? ent.lore.replace(/\s*·\s*/g, '、').replace(/\p{Extended_Pictographic}/gu, '').trim()
    : "__NAME__（__NAME_EN__），室内吊灯、壁灯、壁炉铁件与雅致坐具陈设。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

  // Keep registry tags concise and semantic so full_catalog_registry.json stays comfortably under 2 MB.
  const tagSet = new Set(["interior_decor", category, subKind]);
  if (isEmptyVessel) tagSet.add('empty_vessel');
  if (spec.interiorPlacement?.mountType) tagSet.add(spec.interiorPlacement.mountType);
  if (spec.interiorPlacement?.roomCustomizerKind) tagSet.add('room_customizer');
  const tags = Object.freeze([...tagSet].filter((t) => typeof t === 'string' && /^[a-z][a-z0-9_]{0,63}$/.test(t)));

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
        functionalSlotType: 'decor',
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
    i18nKey: `pack.int_d03_lighting_hearth.furnishings.${id}.name`,
    i18nLoreKey: `pack.int_d03_lighting_hearth.furnishings.${id}.lore`,
    packId: PACK_ID,
    name,
    nameEn,
    lore: rawLore,
    category,
    domain: PACK_DOMAIN,
    baseClass,
    subKind,
    everydayStarterTier: "interior_decor",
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
      weaponClass: weaponMeta.weaponClass ?? spec.weaponClass ?? 'tool_1h',
      attackClass: weaponMeta.attackClass ?? weaponMeta.weaponClass ?? spec.weaponClass ?? 'tool_1h',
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
      cageId: garmentMeta.cageId ?? 'teardown_v7_option3',
      allowedAgeCohorts: garmentMeta.allowedAgeCohorts ?? mod?.allowedAgeCohorts ?? mod?.ALLOWED_AGE_COHORTS,
      allowedSexes: garmentMeta.allowedSexes ?? mod?.allowedSexes ?? mod?.ALLOWED_SEXES,
      allowedRaces: Object.freeze(['human']),
      garmentMeta: Object.freeze({
        ...garmentMeta,
        allowedRaces: Object.freeze(['human']),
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
    ...(spec.interiorPlacement ? { interiorPlacement: Object.freeze({ ...spec.interiorPlacement }) } : {}),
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
    ...(mod?.gripSockets ? { gripSockets: mod.gripSockets } : {}),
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
