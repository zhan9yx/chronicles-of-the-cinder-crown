/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_furnishings_int_d01_rugs_curtains_tapestries, 36 assets, wave INT-D01).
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
import * as _m0 from './int_d01_apothecary_botanical_woven_rug.js';
import * as _m1 from './int_d01_arcane_constellation_tapestry.js';
import * as _m2 from './int_d01_bear_pelt_grand_rug.js';
import * as _m3 from './int_d01_carved_oak_door_pelmet.js';
import * as _m4 from './int_d01_copperanvil_bronze_rod_drape.js';
import * as _m5 from './int_d01_copperanvil_forge_tapestry.js';
import * as _m6 from './int_d01_copperanvil_geom_runner_l.js';
import * as _m7 from './int_d01_copperanvil_geom_runner_s.js';
import * as _m8 from './int_d01_cottage_linen_half_curtain.js';
import * as _m9 from './int_d01_crimson_stair_runner_strip.js';
import * as _m10 from './int_d01_emerald_sheer_vine_curtain.js';
import * as _m11 from './int_d01_emerald_vine_silk_rug_l.js';
import * as _m12 from './int_d01_emerald_vine_silk_rug_m.js';
import * as _m13 from './int_d01_emerald_worldtree_tapestry.js';
import * as _m14 from './int_d01_greyharbor_compass_carpet_m.js';
import * as _m15 from './int_d01_greyharbor_kraken_tapestry.js';
import * as _m16 from './int_d01_greyharbor_rope_nautical_mat.js';
import * as _m17 from './int_d01_greyharbor_sailcloth_drapes.js';
import * as _m18 from './int_d01_heavy_wool_draft_door_curtain.js';
import * as _m19 from './int_d01_ironthorn_wolf_banner_tapestry.js';
import * as _m20 from './int_d01_morningstar_sun_tapestry_l.js';
import * as _m21 from './int_d01_noble_crimson_velvet_drapes.js';
import * as _m22 from './int_d01_noble_emerald_velvet_drapes.js';
import * as _m23 from './int_d01_noble_goldthread_carpet_l.js';
import * as _m24 from './int_d01_noble_goldthread_carpet_m.js';
import * as _m25 from './int_d01_rustic_braided_oval_mat_m.js';
import * as _m26 from './int_d01_rustic_braided_oval_mat_s.js';
import * as _m27 from './int_d01_steppe_felt_arch_curtain.js';
import * as _m28 from './int_d01_steppe_horse_clan_tapestry.js';
import * as _m29 from './int_d01_tavern_harvest_festival_tapestry.js';
import * as _m30 from './int_d01_tavern_plaid_window_curtain.js';
import * as _m31 from './int_d01_tavern_wool_hearth_rug_l.js';
import * as _m32 from './int_d01_tavern_wool_hearth_rug_m.js';
import * as _m33 from './int_d01_tavern_wool_hearth_rug_s.js';
import * as _m34 from './int_d01_wolf_pelt_hearth_rug.js';
import * as _m35 from './int_d01_yak_fur_nomad_rug.js';

export const PACK_ID = 'pack_furnishings_int_d01_rugs_curtains_tapestries';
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
  {"idx":0,"id":"int_d01_apothecary_botanical_woven_rug","name":"药师草本织纹圆地毯","nameEn":"Apothecary Botanical Round Rug","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.7656,"y":0,"z":-0.7656},"max":{"x":0.7656,"y":0.0938,"z":0.7656}},"materialKeys":["silk","fabric"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.15,"roomTypes":["apothecary","study","cottage"],"cultures":["verdant"],"wealthTiers":[2],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
  {"idx":1,"id":"int_d01_arcane_constellation_tapestry","name":"秘法星穹深蓝挂毯","nameEn":"Arcane Constellation Indigo Tapestry","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.6562,"y":0,"z":-0.0937},"max":{"x":0.6563,"y":2,"z":0.0938}},"materialKeys":["silk","brass","fabric","emissive_rune"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.03,"roomTypes":["study","library","apothecary"],"cultures":["morningstar","universal"],"wealthTiers":[2,3],"roomCustomizerKind":"banner","surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":2,"id":"int_d01_bear_pelt_grand_rug","name":"棕熊整张毛皮大地毯","nameEn":"Brown Bear Pelt Grand Rug","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.8437,"y":0,"z":-1},"max":{"x":0.8438,"y":0.3438,"z":1}},"materialKeys":["fabric","plaster","fur","glaze"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.25,"roomTypes":["lodge","guild_hall","manor_hall"],"cultures":["frosthold"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
  {"idx":3,"id":"int_d01_carved_oak_door_pelmet","name":"雕花橡木门楣帷幔","nameEn":"Carved Oak Door Pelmet Valance","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.7031,"y":0,"z":-0.1562},"max":{"x":0.7031,"y":2.0625,"z":0.1563}},"materialKeys":["silk","fabric","brass","timber"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.05,"roomTypes":["parlor","tavern","manor_hall"],"cultures":["morningstar","universal"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":4,"id":"int_d01_copperanvil_bronze_rod_drape","name":"铜砧青铜杆厚绒帘","nameEn":"Copperanvil Bronze-Rod Heavy Drape","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.7187,"y":0,"z":-0.1406},"max":{"x":0.7188,"y":1.9063,"z":0.1406}},"materialKeys":["fabric","brass","forged_metal"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.04,"roomTypes":["guild_hall","study","manor_hall"],"cultures":["ironvein"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":5,"id":"int_d01_copperanvil_forge_tapestry","name":"铜砧锻炉齿轮纹挂毯","nameEn":"Copperanvil Forge Emblem Tapestry","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.6875,"y":0,"z":-0.0937},"max":{"x":0.6875,"y":1.9375,"z":0.0938}},"materialKeys":["brass","fabric","forged_metal"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.03,"roomTypes":["guild_hall","smithy_office","tavern"],"cultures":["ironvein"],"wealthTiers":[2,3],"roomCustomizerKind":"banner","surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":6,"id":"int_d01_copperanvil_geom_runner_l","name":"铜砧几何纹长廊毯","nameEn":"Copperanvil Geometric Runner Long","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4844,"y":0,"z":-1.4219},"max":{"x":0.4844,"y":0.125,"z":1.4219}},"materialKeys":["fabric","forged_metal","brass"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.15,"roomTypes":["corridor","guild_hall","manor_hall"],"cultures":["ironvein"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
  {"idx":7,"id":"int_d01_copperanvil_geom_runner_s","name":"铜砧几何纹窄廊毯","nameEn":"Copperanvil Geometric Runner Short","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4219,"y":0,"z":-1},"max":{"x":0.4219,"y":0.0938,"z":1}},"materialKeys":["fabric","forged_metal","brass"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.1,"roomTypes":["corridor","smithy_office","tavern"],"cultures":["ironvein"],"wealthTiers":[2],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
  {"idx":8,"id":"int_d01_cottage_linen_half_curtain","name":"村舍亚麻半高窗帘","nameEn":"Cottage Linen Cafe Half-Curtain","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.6094,"y":0,"z":-0.125},"max":{"x":0.6094,"y":1.1563,"z":0.125}},"materialKeys":["timber","fabric","iron"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.03,"roomTypes":["cottage","kitchen","bakery"],"cultures":["universal"],"wealthTiers":[1],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":9,"id":"int_d01_crimson_stair_runner_strip","name":"绯红金边楼梯长毯","nameEn":"Crimson Gold-Trim Stair Runner","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4219,"y":0,"z":-1.3594},"max":{"x":0.4219,"y":0.125,"z":1.3594}},"materialKeys":["fabric","brass","silk"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.05,"roomTypes":["corridor","manor_hall","inn_hall"],"cultures":["morningstar"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
  {"idx":10,"id":"int_d01_emerald_sheer_vine_curtain","name":"翡翠薄纱藤绣窗帘","nameEn":"Emerald Sheer Vine Embroidered Curtain","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.7187,"y":0,"z":-0.1406},"max":{"x":0.7188,"y":1.9375,"z":0.1406}},"materialKeys":["silk","foliage","timber"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.03,"roomTypes":["sanctuary","parlor","bedroom"],"cultures":["verdant"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":11,"id":"int_d01_emerald_vine_silk_rug_l","name":"翡翠藤纹丝绸大厅毯","nameEn":"Emerald Vine Silk Rug Grand","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-1.3281,"y":0,"z":-0.9219},"max":{"x":1.3281,"y":0.125,"z":0.9219}},"materialKeys":["fabric","silk","brass"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.25,"roomTypes":["sanctuary","manor_hall","library"],"cultures":["verdant"],"wealthTiers":[3],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
  {"idx":12,"id":"int_d01_emerald_vine_silk_rug_m","name":"翡翠藤纹丝绸地毯中号","nameEn":"Emerald Vine Silk Rug Medium","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.9219,"y":0,"z":-0.6719},"max":{"x":0.9219,"y":0.0938,"z":0.6719}},"materialKeys":["fabric","silk"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.2,"roomTypes":["parlor","study","sanctuary"],"cultures":["verdant"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
  {"idx":13,"id":"int_d01_emerald_worldtree_tapestry","name":"翡翠世界树丝织挂毯","nameEn":"Emerald Worldtree Silk Tapestry","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.6562,"y":0,"z":-0.0937},"max":{"x":0.6563,"y":2.0625,"z":0.0938}},"materialKeys":["silk","fabric","timber"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.03,"roomTypes":["sanctuary","library","parlor"],"cultures":["verdant"],"wealthTiers":[2,3],"roomCustomizerKind":"banner","surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":14,"id":"int_d01_greyharbor_compass_carpet_m","name":"灰港罗盘纹羊毛毯","nameEn":"Greyharbor Compass Wool Carpet","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.9219,"y":0,"z":-0.7344},"max":{"x":0.9219,"y":0.0938,"z":0.7344}},"materialKeys":["fabric","silk","brass"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.2,"roomTypes":["captain_cabin","guild_hall","parlor"],"cultures":["freeport"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
  {"idx":15,"id":"int_d01_greyharbor_kraken_tapestry","name":"灰港航海巨兽挂毯","nameEn":"Greyharbor Nautical Kraken Tapestry","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.6875,"y":0,"z":-0.0937},"max":{"x":0.6875,"y":1.9375,"z":0.0938}},"materialKeys":["silk","brass","fabric","timber"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.03,"roomTypes":["harbor_inn","guild_hall","captain_cabin"],"cultures":["freeport"],"wealthTiers":[2,3],"roomCustomizerKind":"banner","surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":16,"id":"int_d01_greyharbor_rope_nautical_mat","name":"灰港麻绳航海门垫","nameEn":"Greyharbor Coir Rope Nautical Mat","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.6406,"y":0,"z":-0.4219},"max":{"x":0.6406,"y":0.0938,"z":0.4219}},"materialKeys":["fabric","thatch","brass"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.1,"roomTypes":["harbor_inn","tavern","shop"],"cultures":["freeport"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
  {"idx":17,"id":"int_d01_greyharbor_sailcloth_drapes","name":"灰港帆布蓝白窗帘","nameEn":"Greyharbor Sailcloth Window Drapes","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.6875,"y":0,"z":-0.1406},"max":{"x":0.6875,"y":1.5313,"z":0.1406}},"materialKeys":["fabric","thatch","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.03,"roomTypes":["harbor_inn","shop","cottage"],"cultures":["freeport"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":18,"id":"int_d01_heavy_wool_draft_door_curtain","name":"防风厚羊毛门帘","nameEn":"Heavy Wool Draft Door Curtain","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.5937,"y":0,"z":-0.1562},"max":{"x":0.5938,"y":1.9688,"z":0.1563}},"materialKeys":["fur","fabric","forged_metal"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.04,"roomTypes":["tavern","lodge","cottage"],"cultures":["frosthold","universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":19,"id":"int_d01_ironthorn_wolf_banner_tapestry","name":"铁棘霜狼战旗挂毯","nameEn":"Ironthorn Frostwolf Banner Tapestry","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.6875,"y":0,"z":-0.0937},"max":{"x":0.6875,"y":2,"z":0.0938}},"materialKeys":["fur","fabric","iron","timber"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.03,"roomTypes":["lodge","barracks","guild_hall"],"cultures":["frosthold"],"wealthTiers":[2,3],"roomCustomizerKind":"banner","surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":20,"id":"int_d01_morningstar_sun_tapestry_l","name":"晨星旭日纹大型挂毯","nameEn":"Morningstar Sunburst Grand Tapestry","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.7812,"y":0,"z":-0.0937},"max":{"x":0.7813,"y":2.125,"z":0.0938}},"materialKeys":["brass","silk","fabric","timber"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.03,"roomTypes":["manor_hall","guild_hall","chapel"],"cultures":["morningstar"],"wealthTiers":[2,3],"roomCustomizerKind":"banner","surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":21,"id":"int_d01_noble_crimson_velvet_drapes","name":"贵族绯红天鹅绒落地帘","nameEn":"Noble Crimson Velvet Drapes","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.7812,"y":0,"z":-0.1562},"max":{"x":0.7813,"y":2.0625,"z":0.1563}},"materialKeys":["silk","fabric","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.04,"roomTypes":["parlor","manor_hall","bedroom"],"cultures":["morningstar"],"wealthTiers":[3],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":22,"id":"int_d01_noble_emerald_velvet_drapes","name":"贵族祖母绿丝绒窗帘","nameEn":"Noble Emerald Velvet Drapes","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.75,"y":0,"z":-0.1562},"max":{"x":0.75,"y":2.0938,"z":0.1563}},"materialKeys":["silk","fabric","brass","timber"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.04,"roomTypes":["parlor","study","library"],"cultures":["morningstar","verdant"],"wealthTiers":[3],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":23,"id":"int_d01_noble_goldthread_carpet_l","name":"贵族金线宫廷大地毯","nameEn":"Noble Gold-Thread Palace Carpet Grand","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-1.375,"y":0,"z":-0.9062},"max":{"x":1.375,"y":0.125,"z":0.9063}},"materialKeys":["fabric","brass","silk"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.3,"roomTypes":["manor_hall","throne_room","parlor"],"cultures":["morningstar"],"wealthTiers":[3],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
  {"idx":24,"id":"int_d01_noble_goldthread_carpet_m","name":"贵族金线锦毯中号","nameEn":"Noble Gold-Thread Carpet Medium","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.9687,"y":0,"z":-0.6562},"max":{"x":0.9688,"y":0.0938,"z":0.6563}},"materialKeys":["fabric","brass","silk"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.2,"roomTypes":["parlor","manor_hall","study"],"cultures":["morningstar"],"wealthTiers":[3],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
  {"idx":25,"id":"int_d01_rustic_braided_oval_mat_m","name":"乡间编织椭圆地毯中号","nameEn":"Rustic Braided Oval Rug Medium","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.8125,"y":0,"z":-0.5312},"max":{"x":0.8125,"y":0.0938,"z":0.5313}},"materialKeys":["fabric","thatch"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.15,"roomTypes":["cottage","inn_room"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
  {"idx":26,"id":"int_d01_rustic_braided_oval_mat_s","name":"乡间编织椭圆地垫小号","nameEn":"Rustic Braided Oval Mat Small","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.5781,"y":0,"z":-0.375},"max":{"x":0.5781,"y":0.0938,"z":0.375}},"materialKeys":["fabric","thatch"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.1,"roomTypes":["cottage","kitchen","bedroom"],"cultures":["universal"],"wealthTiers":[1],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
  {"idx":27,"id":"int_d01_steppe_felt_arch_curtain","name":"草原彩毡门拱挂帘","nameEn":"Steppe Patterned Felt Arch Curtain","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.6875,"y":0,"z":-0.1094},"max":{"x":0.6875,"y":1.9375,"z":0.1094}},"materialKeys":["fur","fabric","brass","timber"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.04,"roomTypes":["lodge","inn_room","shop"],"cultures":["sunspire"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":28,"id":"int_d01_steppe_horse_clan_tapestry","name":"草原骏马部族织锦挂毯","nameEn":"Steppe Horse-Clan Woven Tapestry","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.6562,"y":0,"z":-0.0937},"max":{"x":0.6563,"y":1.8125,"z":0.0938}},"materialKeys":["silk","brass","fabric","timber"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.03,"roomTypes":["lodge","tavern","shop"],"cultures":["sunspire"],"wealthTiers":[1,2],"roomCustomizerKind":"banner","surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":29,"id":"int_d01_tavern_harvest_festival_tapestry","name":"酒馆丰收庆典窄挂毯","nameEn":"Tavern Harvest Festival Wall Tapestry","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.4687,"y":0,"z":-0.0937},"max":{"x":0.4688,"y":1.75,"z":0.0938}},"materialKeys":["thatch","fabric","brass","timber"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.03,"roomTypes":["tavern","inn_room","kitchen"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":"banner","surfaceSlots":["wall_upper","wall_mid"]}},
  {"idx":30,"id":"int_d01_tavern_plaid_window_curtain","name":"酒馆格纹双开窗帘","nameEn":"Tavern Plaid Window Curtains","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.6562,"y":0,"z":-0.1406},"max":{"x":0.6563,"y":1.4063,"z":0.1406}},"materialKeys":["fabric","iron","timber"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0.03,"roomTypes":["tavern","inn_room"],"cultures":["morningstar","universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["wall_mid","wall_upper"]}},
  {"idx":31,"id":"int_d01_tavern_wool_hearth_rug_l","name":"酒馆长厅羊毛大地毯","nameEn":"Tavern Hall Wool Rug Grand","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-1.2812,"y":0,"z":-0.8437},"max":{"x":1.2813,"y":0.0938,"z":0.8438}},"materialKeys":["fabric","silk","brass"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.25,"roomTypes":["tavern","guild_hall"],"cultures":["morningstar","universal"],"wealthTiers":[2],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
  {"idx":32,"id":"int_d01_tavern_wool_hearth_rug_m","name":"酒馆暖炉羊毛中地毯","nameEn":"Tavern Hearth Wool Rug Medium","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.9219,"y":0,"z":-0.6562},"max":{"x":0.9219,"y":0.0938,"z":0.6563}},"materialKeys":["fabric","brass","silk"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.2,"roomTypes":["tavern","common_hall"],"cultures":["morningstar","universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
  {"idx":33,"id":"int_d01_tavern_wool_hearth_rug_s","name":"酒馆暖炉羊毛小地毯","nameEn":"Tavern Hearth Wool Rug Small","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.6562,"y":0,"z":-0.4531},"max":{"x":0.6563,"y":0.0938,"z":0.4531}},"materialKeys":["fabric","fur","brass"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.15,"roomTypes":["tavern","inn_room","cottage"],"cultures":["morningstar","universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
  {"idx":34,"id":"int_d01_wolf_pelt_hearth_rug","name":"灰狼毛皮炉前地毯","nameEn":"Grey Wolf Pelt Hearth Rug","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.8594},"max":{"x":0.625,"y":0.2813,"z":0.8594}},"materialKeys":["fabric","plaster","fur","glaze"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.2,"roomTypes":["tavern","lodge","cottage"],"cultures":["frosthold","sunspire"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
  {"idx":35,"id":"int_d01_yak_fur_nomad_rug","name":"高原牦牛毛编织地毯","nameEn":"Highland Yak Fur Nomad Rug","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"furnishing","vs":0.03125,"bounds":{"min":{"x":-0.9375,"y":0,"z":-0.6562},"max":{"x":0.9375,"y":0.125,"z":0.6563}},"materialKeys":["fabric","fur","brass"],"interiorPlacement":{"mountType":"floor_rug","wallClearanceM":0.2,"roomTypes":["lodge","inn_room","cottage"],"cultures":["sunspire","frosthold"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["floor_center","floor_hearth_apron"]}},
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
    : "__NAME__（__NAME_EN__），室内地面、窗框与墙面陈设用的织物地毯、垂帘与挂毯软装。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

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
    i18nKey: `pack.int_d01_rugs_tapestries.furnishings.${id}.name`,
    i18nLoreKey: `pack.int_d01_rugs_tapestries.furnishings.${id}.lore`,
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
