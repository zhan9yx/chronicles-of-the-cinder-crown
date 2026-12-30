/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_furnishings_int_d02_wall_art_shelves_hanging, 36 assets, wave INT-D02).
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
import * as _m0 from './int_d02_alchemy_botanical_chart_pair.js';
import * as _m1 from './int_d02_armory_horizontal_weapon_rack.js';
import * as _m2 from './int_d02_bakery_bread_peel_wall_rack.js';
import * as _m3 from './int_d02_bounty_notice_pinboard.js';
import * as _m4 from './int_d02_carpenter_saw_plane_wall_rack.js';
import * as _m5 from './int_d02_celestial_orrery_wall_diagram.js';
import * as _m6 from './int_d02_ceramic_plate_display_rack.js';
import * as _m7 from './int_d02_copperanvil_gear_crest_plaque.js';
import * as _m8 from './int_d02_floating_bookshelf_tomes.js';
import * as _m9 from './int_d02_guild_crossed_swords_plaque.js';
import * as _m10 from './int_d02_hanging_arcane_brass_astrolabe.js';
import * as _m11 from './int_d02_hanging_cured_meats_sausage.js';
import * as _m12 from './int_d02_hanging_dried_flower_garland.js';
import * as _m13 from './int_d02_hanging_dried_herb_bundles.js';
import * as _m14 from './int_d02_hanging_garlic_onion_braids.js';
import * as _m15 from './int_d02_hanging_nautical_glass_floats.js';
import * as _m16 from './int_d02_hanging_tavern_pennant_string.js';
import * as _m17 from './int_d02_ironthorn_antler_trophy_plaque.js';
import * as _m18 from './int_d02_key_cabinet_innkeeper_board.js';
import * as _m19 from './int_d02_kitchen_hanging_pan_bar.js';
import * as _m20 from './int_d02_kitchen_spice_jar_shelf.js';
import * as _m21 from './int_d02_nautical_sea_chart_pinned.js';
import * as _m22 from './int_d02_oil_harbor_sunset_frame.js';
import * as _m23 from './int_d02_oil_lady_noble_portrait.js';
import * as _m24 from './int_d02_oil_lord_founder_portrait.js';
import * as _m25 from './int_d02_oil_still_life_fruit_frame.js';
import * as _m26 from './int_d02_oil_valley_landscape_frame.js';
import * as _m27 from './int_d02_packed_potion_wall_shelf.js';
import * as _m28 from './int_d02_realm_campaign_map_framed.js';
import * as _m29 from './int_d02_smithy_hammer_chisel_pegboard.js';
import * as _m30 from './int_d02_smithy_horseshoe_tong_rack.js';
import * as _m31 from './int_d02_suspended_copper_pot_rack.js';
import * as _m32 from './int_d02_tailor_dye_cloth_wall_rack.js';
import * as _m33 from './int_d02_tavern_chalk_menu_board.js';
import * as _m34 from './int_d02_tavern_liquor_mug_shelf.js';
import * as _m35 from './int_d02_wall_pendulum_clock_oak.js';

export const PACK_ID = 'pack_furnishings_int_d02_wall_art_shelves_hanging';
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
  _m34,
  _m35,
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"int_d02_alchemy_botanical_chart_pair","name":"炼金草本双联挂图","nameEn":"Alchemy Botanical Wall Chart Pair","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.0781},"max":{"x":0.625,"y":0.9688,"z":0.0781}},"materialKeys":["brass","timber","fabric","foliage"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.03,"roomTypes":["apothecary","study","library"],"cultures":["verdant"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":1,"id":"int_d02_armory_horizontal_weapon_rack","name":"兵械库壁挂长剑短斧架","nameEn":"Armory Horizontal Wall Weapon Rack","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.5781,"y":0,"z":-0.125},"max":{"x":0.5781,"y":0.9063,"z":0.125}},"materialKeys":["timber","forged_metal","brass","fur"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.08,"roomTypes":["barracks","guild_hall","smithy"],"cultures":["universal"],"wealthTiers":[2],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":2,"id":"int_d02_bakery_bread_peel_wall_rack","name":"烘焙坊木铲烤盘壁架","nameEn":"Bakery Bread Peel and Pan Wall Rack","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.6094,"y":0,"z":-0.1094},"max":{"x":0.6094,"y":0.9063,"z":0.1094}},"materialKeys":["timber","forged_metal","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.12,"roomTypes":["bakery","kitchen"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":3,"id":"int_d02_bounty_notice_pinboard","name":"冒险者悬赏公告软木板","nameEn":"Adventurer Bounty Notice Pinboard","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.6562,"y":0,"z":-0.1094},"max":{"x":0.6563,"y":1,"z":0.1094}},"materialKeys":["timber","thatch","fabric","iron"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.05,"roomTypes":["tavern","guild_hall","shop"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":"signboard","surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":4,"id":"int_d02_carpenter_saw_plane_wall_rack","name":"木匠锯刨工具挂架","nameEn":"Carpenter Saw and Plane Wall Rack","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.5469,"y":0,"z":-0.125},"max":{"x":0.5469,"y":0.8438,"z":0.125}},"materialKeys":["timber","iron","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.07,"roomTypes":["workshop","cottage"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":5,"id":"int_d02_celestial_orrery_wall_diagram","name":"星象黄道铜框挂图","nameEn":"Celestial Orrery Brass-Framed Diagram","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.5781,"y":0,"z":-0.0937},"max":{"x":0.5781,"y":1.1563,"z":0.0938}},"materialKeys":["timber","brass","fabric","emissive_rune"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.03,"roomTypes":["study","library","sanctuary"],"cultures":["morningstar","ironvein"],"wealthTiers":[3],"roomCustomizerKind":null,"surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":6,"id":"int_d02_ceramic_plate_display_rack","name":"彩绘瓷盘壁挂陈列架","nameEn":"Painted Ceramic Plate Display Rack","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.5781,"y":0,"z":-0.1406},"max":{"x":0.5781,"y":0.9688,"z":0.1406}},"materialKeys":["timber","brass","glaze"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.14,"roomTypes":["kitchen","dining_room","parlor"],"cultures":["morningstar","freeport"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":7,"id":"int_d02_copperanvil_gear_crest_plaque","name":"铜砧精工齿轮浮雕徽章","nameEn":"Copperanvil Gear Crest Wall Plaque","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4844,"y":0,"z":-0.1094},"max":{"x":0.4844,"y":0.9688,"z":0.1094}},"materialKeys":["stone","forged_metal","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.06,"roomTypes":["smithy","guild_hall","workshop"],"cultures":["ironvein"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":8,"id":"int_d02_floating_bookshelf_tomes","name":"精装典籍浮空书架","nameEn":"Loaded Floating Tome Bookshelf","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.6562,"y":0,"z":-0.1562},"max":{"x":0.6563,"y":0.6563,"z":0.1563}},"materialKeys":["timber","stone","fabric","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.2,"roomTypes":["study","library","parlor"],"cultures":["universal"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":9,"id":"int_d02_guild_crossed_swords_plaque","name":"公会交叉双剑纹章盾牌","nameEn":"Guild Crossed-Swords Heraldic Plaque","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.3594,"y":0,"z":-0.1094},"max":{"x":0.3594,"y":0.9688,"z":0.1094}},"materialKeys":["timber","brass","fabric","forged_metal"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.06,"roomTypes":["guild_hall","tavern","barracks"],"cultures":["morningstar","universal"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":10,"id":"int_d02_hanging_arcane_brass_astrolabe","name":"悬顶黄铜星盘秘法吊饰","nameEn":"Suspended Arcane Brass Astrolabe","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.3437,"y":0,"z":-0.3437},"max":{"x":0.3438,"y":1.0625,"z":0.3438}},"materialKeys":["forged_metal","brass","emissive_rune"],"interiorPlacement":{"mountType":"ceiling_hanging","wallClearanceM":0,"roomTypes":["study","library","sanctuary"],"cultures":["morningstar","ironvein"],"wealthTiers":[3],"roomCustomizerKind":null,"surfaceSlots":["ceiling_beam"]}},
  {"idx":11,"id":"int_d02_hanging_cured_meats_sausage","name":"梁下熏火腿与香肠串","nameEn":"Ceiling Hanging Cured Hams and Sausages","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.5312,"y":0,"z":-0.125},"max":{"x":0.5313,"y":0.9688,"z":0.125}},"materialKeys":["thatch","glaze","iron","timber"],"interiorPlacement":{"mountType":"ceiling_hanging","wallClearanceM":0,"roomTypes":["tavern","kitchen","cellar"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["ceiling_beam"]}},
  {"idx":12,"id":"int_d02_hanging_dried_flower_garland","name":"梁下干花香草彩带花环","nameEn":"Ceiling Hanging Dried Flower Garland","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.5625,"y":0,"z":-0.1562},"max":{"x":0.5625,"y":0.7813,"z":0.1563}},"materialKeys":["silk","foliage","timber"],"interiorPlacement":{"mountType":"ceiling_hanging","wallClearanceM":0,"roomTypes":["cottage","apothecary","parlor"],"cultures":["verdant","universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["ceiling_beam"]}},
  {"idx":13,"id":"int_d02_hanging_dried_herb_bundles","name":"梁下倒挂干草药束组","nameEn":"Ceiling Hanging Dried Herb Bundles","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.5312,"y":0,"z":-0.1406},"max":{"x":0.5313,"y":0.9063,"z":0.1406}},"materialKeys":["foliage","thatch","iron","timber"],"interiorPlacement":{"mountType":"ceiling_hanging","wallClearanceM":0,"roomTypes":["apothecary","kitchen","cottage"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["ceiling_beam"]}},
  {"idx":14,"id":"int_d02_hanging_garlic_onion_braids","name":"梁下大蒜红葱编辫串","nameEn":"Ceiling Hanging Garlic and Onion Braids","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4375,"y":0,"z":-0.1406},"max":{"x":0.4375,"y":0.9688,"z":0.1406}},"materialKeys":["fabric","plaster","thatch","timber"],"interiorPlacement":{"mountType":"ceiling_hanging","wallClearanceM":0,"roomTypes":["kitchen","cottage","tavern"],"cultures":["universal"],"wealthTiers":[1],"roomCustomizerKind":null,"surfaceSlots":["ceiling_beam"]}},
  {"idx":15,"id":"int_d02_hanging_nautical_glass_floats","name":"灰港渔网玻璃浮球吊饰","nameEn":"Greyharbor Netted Glass Float Hanging","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.2344,"y":0,"z":-0.1719},"max":{"x":0.2344,"y":1.0313,"z":0.1719}},"materialKeys":["thatch","glass","brass"],"interiorPlacement":{"mountType":"ceiling_hanging","wallClearanceM":0,"roomTypes":["harbor_inn","tavern","shop"],"cultures":["freeport"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["ceiling_beam"]}},
  {"idx":16,"id":"int_d02_hanging_tavern_pennant_string","name":"酒馆横梁彩旗串饰","nameEn":"Ceiling Tavern Pennant Bunting String","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.8437,"y":0,"z":-0.1094},"max":{"x":0.8438,"y":0.7188,"z":0.1094}},"materialKeys":["fabric","silk","thatch","timber"],"interiorPlacement":{"mountType":"ceiling_hanging","wallClearanceM":0,"roomTypes":["tavern","guild_hall","shop"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["ceiling_beam"]}},
  {"idx":17,"id":"int_d02_ironthorn_antler_trophy_plaque","name":"铁棘鹿角狩猎盾牌","nameEn":"Ironthorn Stag Antler Trophy Plaque","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.5312,"y":0,"z":-0.1875},"max":{"x":0.5313,"y":1,"z":0.1875}},"materialKeys":["timber","iron","fur","plaster"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.12,"roomTypes":["lodge","tavern","manor_hall"],"cultures":["frosthold"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":18,"id":"int_d02_key_cabinet_innkeeper_board","name":"旅店掌柜黄铜钥匙挂板","nameEn":"Innkeeper Brass Room-Key Board","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4219,"y":0,"z":-0.1094},"max":{"x":0.4219,"y":0.9688,"z":0.1094}},"materialKeys":["timber","fabric","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.05,"roomTypes":["tavern","inn_hall"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":19,"id":"int_d02_kitchen_hanging_pan_bar","name":"厨房铸铁锅勺壁挂横杆","nameEn":"Kitchen Hanging Pan and Ladle Bar","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.5937,"y":0,"z":-0.125},"max":{"x":0.5938,"y":0.875,"z":0.125}},"materialKeys":["forged_metal","brass","timber"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.12,"roomTypes":["kitchen","tavern","cottage"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":20,"id":"int_d02_kitchen_spice_jar_shelf","name":"厨房香料罐双层壁架","nameEn":"Kitchen Spice Jar Double Wall Shelf","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.5625,"y":0,"z":-0.1406},"max":{"x":0.5625,"y":0.8125,"z":0.1406}},"materialKeys":["iron","timber","glaze","fabric"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.16,"roomTypes":["kitchen","cottage","bakery"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":21,"id":"int_d02_nautical_sea_chart_pinned","name":"钉墙航海海图卷轴","nameEn":"Pinned Nautical Sea Chart Board","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.6562,"y":0,"z":-0.0937},"max":{"x":0.6563,"y":0.9375,"z":0.0938}},"materialKeys":["timber","fabric","iron","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.03,"roomTypes":["harbor_inn","captain_cabin","study"],"cultures":["freeport"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":22,"id":"int_d02_oil_harbor_sunset_frame","name":"海港落日镶框油画","nameEn":"Framed Harbor Sunset Oil Painting","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.5937,"y":0,"z":-0.0937},"max":{"x":0.5938,"y":0.875,"z":0.0938}},"materialKeys":["timber","brass","fabric"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.04,"roomTypes":["harbor_inn","parlor","captain_cabin"],"cultures":["freeport"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":23,"id":"int_d02_oil_lady_noble_portrait","name":"贵族夫人肖像油画","nameEn":"Noble Lady Portrait Painting","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4375,"y":0,"z":-0.0781},"max":{"x":0.4375,"y":1.1875,"z":0.0781}},"materialKeys":["timber","brass","silk","fabric"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.04,"roomTypes":["parlor","manor_hall","bedroom"],"cultures":["morningstar"],"wealthTiers":[3],"roomCustomizerKind":null,"surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":24,"id":"int_d02_oil_lord_founder_portrait","name":"领主先祖肖像油画","nameEn":"Lord Founder Portrait Painting","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4531,"y":0,"z":-0.0937},"max":{"x":0.4531,"y":1.1875,"z":0.0938}},"materialKeys":["timber","brass","fabric"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.04,"roomTypes":["manor_hall","study","library"],"cultures":["morningstar"],"wealthTiers":[3],"roomCustomizerKind":null,"surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":25,"id":"int_d02_oil_still_life_fruit_frame","name":"餐室静物果篮油画","nameEn":"Dining Still-Life Fruit Oil Painting","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4687,"y":0,"z":-0.0781},"max":{"x":0.4688,"y":0.8125,"z":0.0781}},"materialKeys":["timber","brass","fabric"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.04,"roomTypes":["tavern","dining_room","kitchen"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":26,"id":"int_d02_oil_valley_landscape_frame","name":"金框山谷风景油画","nameEn":"Gilt-Framed Valley Landscape Oil Painting","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.0937},"max":{"x":0.625,"y":0.9063,"z":0.0938}},"materialKeys":["timber","brass","fabric"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.04,"roomTypes":["parlor","manor_hall","inn_room"],"cultures":["morningstar","universal"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":27,"id":"int_d02_packed_potion_wall_shelf","name":"满载彩色药剂壁挂架","nameEn":"Packed Potion Phial Wall Shelf","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.5781,"y":0,"z":-0.1406},"max":{"x":0.5781,"y":0.8438,"z":0.1406}},"materialKeys":["timber","glass","brass","endgrain"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.18,"roomTypes":["apothecary","study","shop"],"cultures":["universal"],"wealthTiers":[2],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":28,"id":"int_d02_realm_campaign_map_framed","name":"装裱王国疆域舆图","nameEn":"Framed Realm Campaign Map","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.7187,"y":0,"z":-0.0937},"max":{"x":0.7188,"y":1.0625,"z":0.0938}},"materialKeys":["timber","brass","fabric"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.04,"roomTypes":["study","guild_hall","barracks"],"cultures":["morningstar","universal"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":29,"id":"int_d02_smithy_hammer_chisel_pegboard","name":"铁匠锻锤凿具壁挂板","nameEn":"Blacksmith Hammer and Chisel Pegboard","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.5781,"y":0,"z":-0.0937},"max":{"x":0.5781,"y":0.8438,"z":0.0938}},"materialKeys":["timber","brass","forged_metal"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.07,"roomTypes":["smithy","workshop"],"cultures":["ironvein","universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":30,"id":"int_d02_smithy_horseshoe_tong_rack","name":"铁匠铺马蹄铁与火钳挂架","nameEn":"Blacksmith Horseshoe and Tong Wall Rack","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.5469,"y":0,"z":-0.1094},"max":{"x":0.5469,"y":0.75,"z":0.1094}},"materialKeys":["timber","forged_metal","iron"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.08,"roomTypes":["smithy","workshop"],"cultures":["ironvein","universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":31,"id":"int_d02_suspended_copper_pot_rack","name":"吊顶红铜厨锅悬挂架","nameEn":"Suspended Copper Pot Ceiling Rack","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4687,"y":0,"z":-0.2656},"max":{"x":0.4688,"y":0.9375,"z":0.2656}},"materialKeys":["brass","forged_metal","iron"],"interiorPlacement":{"mountType":"ceiling_hanging","wallClearanceM":0,"roomTypes":["kitchen","tavern","manor_kitchen"],"cultures":["universal"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["ceiling_beam"]}},
  {"idx":32,"id":"int_d02_tailor_dye_cloth_wall_rack","name":"裁缝染布匹壁挂长架","nameEn":"Tailor Dyed-Cloth Roll Wall Rack","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.6562,"y":0,"z":-0.1406},"max":{"x":0.6563,"y":0.9688,"z":0.1406}},"materialKeys":["timber","fabric","brass","silk"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.18,"roomTypes":["shop","workshop"],"cultures":["universal"],"wealthTiers":[2],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":33,"id":"int_d02_tavern_chalk_menu_board","name":"酒馆粉笔今日菜单黑板","nameEn":"Tavern Chalk Daily Menu Board","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4844,"y":0,"z":-0.0937},"max":{"x":0.4844,"y":1.1563,"z":0.0938}},"materialKeys":["timber","brass","plaster","stone"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.04,"roomTypes":["tavern","bakery","shop"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":"signboard","surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":34,"id":"int_d02_tavern_liquor_mug_shelf","name":"酒馆烈酒瓶与陶杯壁架","nameEn":"Tavern Liquor Bottle and Mug Shelf","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.1562},"max":{"x":0.625,"y":0.875,"z":0.1563}},"materialKeys":["timber","brass","glaze","glass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.2,"roomTypes":["tavern","kitchen"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":35,"id":"int_d02_wall_pendulum_clock_oak","name":"雕花橡木挂墙摆钟","nameEn":"Carved Oak Wall Pendulum Clock","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.25,"y":0,"z":-0.1406},"max":{"x":0.25,"y":1.0625,"z":0.1406}},"materialKeys":["timber","brass","glass","plaster"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.1,"roomTypes":["parlor","study","tavern"],"cultures":["morningstar","ironvein"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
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
    : "__NAME__（__NAME_EN__），室内壁挂画框、搁板、挂架与梁下垂吊装饰件。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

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
    i18nKey: `pack.int_d02_wall_art.furnishings.${id}.name`,
    i18nLoreKey: `pack.int_d02_wall_art.furnishings.${id}.lore`,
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
