/**
 * @file src/content/packs/furnishings/int_d04_room_customizer_arch_parts/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_furnishings_int_d04_room_customizer_arch_parts, 34 assets, wave INT-D04).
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
import * as _m0 from './int_d04_basalt_brass_foundry_hearth_mantel.js';
import * as _m1 from './int_d04_carved_limestone_wall_pilaster.js';
import * as _m2 from './int_d04_carved_stone_gallery_balustrade.js';
import * as _m3 from './int_d04_carved_stone_noble_hearth_mantel.js';
import * as _m4 from './int_d04_copperanvil_brass_banded_door.js';
import * as _m5 from './int_d04_copperanvil_bronze_grille_window.js';
import * as _m6 from './int_d04_copperanvil_riveted_arch_window.js';
import * as _m7 from './int_d04_copperanvil_riveted_iron_pillar.js';
import * as _m8 from './int_d04_cottage_louvered_interior_shutter_pair.js';
import * as _m9 from './int_d04_dressed_stone_arch_trim_header.js';
import * as _m10 from './int_d04_emerald_arch_carved_leaf_door.js';
import * as _m11 from './int_d04_emerald_bentwood_arch_header.js';
import * as _m12 from './int_d04_emerald_interlaced_wood_railing.js';
import * as _m13 from './int_d04_emerald_round_leaf_oculus_window.js';
import * as _m14 from './int_d04_emerald_tracery_vine_window.js';
import * as _m15 from './int_d04_fluted_oak_wall_pilaster.js';
import * as _m16 from './int_d04_forged_iron_scroll_balustrade.js';
import * as _m17 from './int_d04_gothic_oak_arch_trim_header.js';
import * as _m18 from './int_d04_greyharbor_brass_porthole_window.js';
import * as _m19 from './int_d04_greyharbor_half_glass_shop_door.js';
import * as _m20 from './int_d04_greyharbor_shuttered_casement_window.js';
import * as _m21 from './int_d04_heavy_oak_beam_tavern_mantel.js';
import * as _m22 from './int_d04_ironthorn_braced_pine_lodge_door.js';
import * as _m23 from './int_d04_ironthorn_deep_timber_shutter_window.js';
import * as _m24 from './int_d04_ironthorn_narrow_stone_lancet_window.js';
import * as _m25 from './int_d04_morningstar_arched_stained_window.js';
import * as _m26 from './int_d04_morningstar_leaded_window_frame.js';
import * as _m27 from './int_d04_morningstar_paneled_oak_door.js';
import * as _m28 from './int_d04_nautical_rope_post_loft_railing.js';
import * as _m29 from './int_d04_rustic_timber_cross_loft_railing.js';
import * as _m30 from './int_d04_steppe_lattice_carved_window.js';
import * as _m31 from './int_d04_tavern_iron_studded_plank_door.js';
import * as _m32 from './int_d04_timber_corbel_post_pilaster.js';
import * as _m33 from './int_d04_turned_oak_loft_balustrade.js';

export const PACK_ID = 'pack_furnishings_int_d04_room_customizer_arch_parts';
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
  {"idx":0,"id":"int_d04_basalt_brass_foundry_hearth_mantel","name":"玄武岩黄铜镶边壁炉架","nameEn":"Basalt and Brass Foundry Hearth Mantel","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"hearth_mantel","vs":0.0625,"bounds":{"min":{"x":-0.9375,"y":0,"z":-0.25},"max":{"x":0.9375,"y":1.5625,"z":0.25}},"materialKeys":["stone","brass","forged_metal"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["guild_hall","smithy_office","study"],"cultures":["ironvein"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["mantel_shelf"]}},
  {"idx":1,"id":"int_d04_carved_limestone_wall_pilaster","name":"石灰岩柱头室内壁柱","nameEn":"Carved Limestone Interior Wall Pilaster","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"pilaster","vs":0.0625,"bounds":{"min":{"x":-0.3437,"y":0,"z":-0.1875},"max":{"x":0.3438,"y":2.75,"z":0.1875}},"materialKeys":["stone","ashlar","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["manor_hall","chapel","guild_hall"],"cultures":["morningstar","ironvein"],"wealthTiers":[3],"roomCustomizerKind":"pillar","surfaceSlots":["wall_column"]}},
  {"idx":2,"id":"int_d04_carved_stone_gallery_balustrade","name":"石雕瓶柱回廊栏杆","nameEn":"Carved Stone Gallery Balustrade","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"balustrade","vs":0.0625,"bounds":{"min":{"x":-1,"y":0,"z":-0.1875},"max":{"x":1,"y":1.0625,"z":0.1875}},"materialKeys":["stone","ashlar","brass"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0,"roomTypes":["manor_hall","chapel","library"],"cultures":["morningstar"],"wealthTiers":[3],"roomCustomizerKind":"railing","surfaceSlots":["loft_edge","floor_edge"]}},
  {"idx":3,"id":"int_d04_carved_stone_noble_hearth_mantel","name":"精雕石质贵族壁炉架","nameEn":"Carved Stone Noble Hearth Mantel","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"hearth_mantel","vs":0.0625,"bounds":{"min":{"x":-0.9375,"y":0,"z":-0.25},"max":{"x":0.9375,"y":1.5625,"z":0.25}},"materialKeys":["stone","ashlar","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["parlor","manor_hall","study"],"cultures":["morningstar"],"wealthTiers":[3],"roomCustomizerKind":null,"surfaceSlots":["mantel_shelf"]}},
  {"idx":4,"id":"int_d04_copperanvil_brass_banded_door","name":"铜砧铜带铆钉厚重内门","nameEn":"Copperanvil Brass-Banded Heavy Door","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"door","vs":0.0625,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.1875},"max":{"x":0.625,"y":2.25,"z":0.1875}},"materialKeys":["ashlar","timber","brass","forged_metal"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["guild_hall","workshop","study"],"cultures":["ironvein"],"wealthTiers":[2,3],"roomCustomizerKind":"door","surfaceSlots":["door_opening"]}},
  {"idx":5,"id":"int_d04_copperanvil_bronze_grille_window","name":"铜砧青铜格栅工坊内窗","nameEn":"Copperanvil Bronze Grille Workshop Window","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"window","vs":0.0625,"bounds":{"min":{"x":-0.6875,"y":0,"z":-0.1875},"max":{"x":0.6875,"y":1.5,"z":0.1875}},"materialKeys":["timber","forged_metal","glass","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["workshop","smithy","study"],"cultures":["ironvein"],"wealthTiers":[2],"roomCustomizerKind":"window","surfaceSlots":["windowsill"]}},
  {"idx":6,"id":"int_d04_copperanvil_riveted_arch_window","name":"铜砧铆铁石拱内凹窗","nameEn":"Copperanvil Riveted Stone-Arch Window","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"window","vs":0.0625,"bounds":{"min":{"x":-0.6875,"y":0,"z":-0.1875},"max":{"x":0.6875,"y":1.5,"z":0.1875}},"materialKeys":["ashlar","forged_metal","glass","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["smithy","guild_hall","workshop"],"cultures":["ironvein"],"wealthTiers":[2,3],"roomCustomizerKind":"window","surfaceSlots":["windowsill"]}},
  {"idx":7,"id":"int_d04_copperanvil_riveted_iron_pillar","name":"铜砧铆接铁柱与铜箍","nameEn":"Copperanvil Riveted Iron Interior Pillar","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"pillar","vs":0.0625,"bounds":{"min":{"x":-0.3125,"y":0,"z":-0.3125},"max":{"x":0.3125,"y":2.75,"z":0.3125}},"materialKeys":["ashlar","iron","brass","forged_metal"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0,"roomTypes":["smithy","workshop","guild_hall"],"cultures":["ironvein"],"wealthTiers":[2,3],"roomCustomizerKind":"pillar","surfaceSlots":["wall_column"]}},
  {"idx":8,"id":"int_d04_cottage_louvered_interior_shutter_pair","name":"农舍双扇木质内百叶窗板","nameEn":"Cottage Louvered Interior Shutter Pair","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"shutter","vs":0.0625,"bounds":{"min":{"x":-0.6875,"y":0,"z":-0.1562},"max":{"x":0.6875,"y":1.375,"z":0.1563}},"materialKeys":["timber","iron","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["cottage","kitchen","inn_room"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":"shutter","surfaceSlots":["wall_opening"]}},
  {"idx":9,"id":"int_d04_dressed_stone_arch_trim_header","name":"整石拱券室内门洞饰框","nameEn":"Dressed Stone Interior Arch Trim Header","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"arch_header","vs":0.0625,"bounds":{"min":{"x":-0.9375,"y":0,"z":-0.1875},"max":{"x":0.9375,"y":1.125,"z":0.1875}},"materialKeys":["ashlar","stone","iron"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["tavern","cellar","guild_hall"],"cultures":["universal","ironvein"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["arch_header"]}},
  {"idx":10,"id":"int_d04_emerald_arch_carved_leaf_door","name":"翡翠拱顶雕叶木内门","nameEn":"Emerald Arched Carved-Leaf Interior Door","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"door","vs":0.0625,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.1875},"max":{"x":0.625,"y":2.25,"z":0.1875}},"materialKeys":["stone","timber","brass","foliage"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["sanctuary","library","parlor"],"cultures":["verdant"],"wealthTiers":[2,3],"roomCustomizerKind":"door","surfaceSlots":["door_opening"]}},
  {"idx":11,"id":"int_d04_emerald_bentwood_arch_header","name":"翡翠弯木枝蔓拱门饰框","nameEn":"Emerald Bentwood Vine Arch Header","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"arch_header","vs":0.0625,"bounds":{"min":{"x":-0.9375,"y":0,"z":-0.1875},"max":{"x":0.9375,"y":1.0625,"z":0.1875}},"materialKeys":["timber","foliage","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["sanctuary","parlor","apothecary"],"cultures":["verdant"],"wealthTiers":[2,3],"roomCustomizerKind":null,"surfaceSlots":["arch_header"]}},
  {"idx":12,"id":"int_d04_emerald_interlaced_wood_railing","name":"翡翠交织木藤阁楼护栏","nameEn":"Emerald Interlaced-Vine Wood Railing","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"balustrade","vs":0.0625,"bounds":{"min":{"x":-1,"y":0,"z":-0.1875},"max":{"x":1,"y":1.0625,"z":0.1875}},"materialKeys":["timber","brass","foliage"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0,"roomTypes":["sanctuary","library","parlor"],"cultures":["verdant"],"wealthTiers":[2,3],"roomCustomizerKind":"railing","surfaceSlots":["loft_edge","floor_edge"]}},
  {"idx":13,"id":"int_d04_emerald_round_leaf_oculus_window","name":"翡翠圆叶天目花窗","nameEn":"Emerald Round Leaf Oculus Window","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"window","vs":0.0625,"bounds":{"min":{"x":-0.5625,"y":0,"z":-0.1562},"max":{"x":0.5625,"y":1.1875,"z":0.1563}},"materialKeys":["timber","brass","foliage","glass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["sanctuary","apothecary","study"],"cultures":["verdant"],"wealthTiers":[2,3],"roomCustomizerKind":"window","surfaceSlots":["windowsill","wall_opening"]}},
  {"idx":14,"id":"int_d04_emerald_tracery_vine_window","name":"翡翠雕藤花窗内框","nameEn":"Emerald Carved-Vine Tracery Window","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"window","vs":0.0625,"bounds":{"min":{"x":-0.6875,"y":0,"z":-0.1875},"max":{"x":0.6875,"y":1.5,"z":0.1875}},"materialKeys":["timber","glass","foliage","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["sanctuary","parlor","library"],"cultures":["verdant"],"wealthTiers":[2,3],"roomCustomizerKind":"window","surfaceSlots":["windowsill"]}},
  {"idx":15,"id":"int_d04_fluted_oak_wall_pilaster","name":"凹槽雕纹橡木壁柱","nameEn":"Fluted Oak Interior Wall Pilaster","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"pilaster","vs":0.0625,"bounds":{"min":{"x":-0.3437,"y":0,"z":-0.1875},"max":{"x":0.3438,"y":2.75,"z":0.1875}},"materialKeys":["stone","timber","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["parlor","manor_hall","library"],"cultures":["morningstar"],"wealthTiers":[2,3],"roomCustomizerKind":"pillar","surfaceSlots":["wall_column"]}},
  {"idx":16,"id":"int_d04_forged_iron_scroll_balustrade","name":"锻铁卷草阁楼楼梯扶手","nameEn":"Forged-Iron Scrollwork Stair Balustrade","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"balustrade","vs":0.0625,"bounds":{"min":{"x":-1,"y":0,"z":-0.1875},"max":{"x":1,"y":1.0625,"z":0.1875}},"materialKeys":["ashlar","forged_metal","brass","timber"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0,"roomTypes":["manor_hall","guild_hall","smithy"],"cultures":["ironvein","morningstar"],"wealthTiers":[2,3],"roomCustomizerKind":"railing","surfaceSlots":["loft_edge","floor_edge"]}},
  {"idx":17,"id":"int_d04_gothic_oak_arch_trim_header","name":"哥特尖拱橡木门楣饰条","nameEn":"Gothic Pointed-Arch Oak Trim Header","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"arch_header","vs":0.0625,"bounds":{"min":{"x":-0.9375,"y":0,"z":-0.1875},"max":{"x":0.9375,"y":1.125,"z":0.1875}},"materialKeys":["timber","brass","endgrain"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["manor_hall","library","chapel"],"cultures":["morningstar"],"wealthTiers":[3],"roomCustomizerKind":null,"surfaceSlots":["arch_header"]}},
  {"idx":18,"id":"int_d04_greyharbor_brass_porthole_window","name":"灰港黄铜圆舷窗内框","nameEn":"Greyharbor Brass Porthole Interior Window","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"window","vs":0.0625,"bounds":{"min":{"x":-0.5,"y":0,"z":-0.1562},"max":{"x":0.5,"y":1.125,"z":0.1563}},"materialKeys":["stone","timber","brass","glass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["captain_cabin","harbor_inn","tavern"],"cultures":["freeport"],"wealthTiers":[2,3],"roomCustomizerKind":"window","surfaceSlots":["windowsill","wall_opening"]}},
  {"idx":19,"id":"int_d04_greyharbor_half_glass_shop_door","name":"灰港半玻格子商铺内门","nameEn":"Greyharbor Half-Glazed Shop Interior Door","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"door","vs":0.0625,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.1875},"max":{"x":0.625,"y":2.25,"z":0.1875}},"materialKeys":["stone","timber","brass","glass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["shop","harbor_inn","bakery"],"cultures":["freeport"],"wealthTiers":[2],"roomCustomizerKind":"door","surfaceSlots":["door_opening"]}},
  {"idx":20,"id":"int_d04_greyharbor_shuttered_casement_window","name":"灰港百叶木栓平开内窗","nameEn":"Greyharbor Shuttered Casement Window","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"window","vs":0.0625,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.1875},"max":{"x":0.625,"y":1.4375,"z":0.1875}},"materialKeys":["timber","glass","iron","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["harbor_inn","cottage","shop"],"cultures":["freeport"],"wealthTiers":[1,2],"roomCustomizerKind":"window","surfaceSlots":["windowsill"]}},
  {"idx":21,"id":"int_d04_heavy_oak_beam_tavern_mantel","name":"厚橡木横梁酒馆壁炉架","nameEn":"Heavy Oak Beam Tavern Hearth Mantel","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"hearth_mantel","vs":0.0625,"bounds":{"min":{"x":-0.9375,"y":0,"z":-0.25},"max":{"x":0.9375,"y":1.5,"z":0.25}},"materialKeys":["stone","timber","endgrain","iron"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["tavern","cottage","lodge"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":null,"surfaceSlots":["mantel_shelf"]}},
  {"idx":22,"id":"int_d04_ironthorn_braced_pine_lodge_door","name":"铁棘斜撑松木堡内门","nameEn":"Ironthorn Cross-Braced Pine Lodge Door","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"door","vs":0.0625,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.1875},"max":{"x":0.625,"y":2.25,"z":0.1875}},"materialKeys":["stone","timber","iron","forged_metal"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["lodge","barracks","cottage"],"cultures":["frosthold"],"wealthTiers":[1,2],"roomCustomizerKind":"door","surfaceSlots":["door_opening"]}},
  {"idx":23,"id":"int_d04_ironthorn_deep_timber_shutter_window","name":"铁棘厚木防寒内百叶窗","nameEn":"Ironthorn Heavy Timber Shuttered Window","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"window","vs":0.0625,"bounds":{"min":{"x":-0.6875,"y":0,"z":-0.1875},"max":{"x":0.6875,"y":1.5,"z":0.1875}},"materialKeys":["ashlar","timber","glass","iron"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["lodge","tavern","cottage"],"cultures":["frosthold"],"wealthTiers":[1,2],"roomCustomizerKind":"window","surfaceSlots":["windowsill"]}},
  {"idx":24,"id":"int_d04_ironthorn_narrow_stone_lancet_window","name":"铁棘狭长石框堡垒内窗","nameEn":"Ironthorn Narrow Stone Lancet Window","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"window","vs":0.0625,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.1875},"max":{"x":0.625,"y":1.75,"z":0.1875}},"materialKeys":["stone","ashlar","glass","iron"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["barracks","lodge","manor_hall"],"cultures":["frosthold"],"wealthTiers":[2,3],"roomCustomizerKind":"window","surfaceSlots":["windowsill"]}},
  {"idx":25,"id":"int_d04_morningstar_arched_stained_window","name":"晨星尖拱彩绘玻璃内窗","nameEn":"Morningstar Arched Stained-Glass Window","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"window","vs":0.0625,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.1875},"max":{"x":0.625,"y":1.75,"z":0.1875}},"materialKeys":["stone","ashlar","glass","iron"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["chapel","manor_hall","library"],"cultures":["morningstar"],"wealthTiers":[3],"roomCustomizerKind":"window","surfaceSlots":["windowsill"]}},
  {"idx":26,"id":"int_d04_morningstar_leaded_window_frame","name":"晨星铅条菱格内凹窗框","nameEn":"Morningstar Leaded Diamond Recessed Window","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"window","vs":0.0625,"bounds":{"min":{"x":-0.6875,"y":0,"z":-0.1875},"max":{"x":0.6875,"y":1.5,"z":0.1875}},"materialKeys":["ashlar","timber","glass","iron"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["parlor","tavern","manor_hall"],"cultures":["morningstar"],"wealthTiers":[2,3],"roomCustomizerKind":"window","surfaceSlots":["windowsill"]}},
  {"idx":27,"id":"int_d04_morningstar_paneled_oak_door","name":"晨星六格雕板橡木内门","nameEn":"Morningstar Six-Panel Oak Interior Door","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"door","vs":0.0625,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.1875},"max":{"x":0.625,"y":2.25,"z":0.1875}},"materialKeys":["stone","timber","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["parlor","manor_hall","bedroom"],"cultures":["morningstar"],"wealthTiers":[2,3],"roomCustomizerKind":"door","surfaceSlots":["door_opening"]}},
  {"idx":28,"id":"int_d04_nautical_rope_post_loft_railing","name":"灰港粗麻绳铜柱阁楼护栏","nameEn":"Greyharbor Rope-and-Post Loft Railing","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"balustrade","vs":0.0625,"bounds":{"min":{"x":-1,"y":0,"z":-0.1875},"max":{"x":1,"y":1.0625,"z":0.1875}},"materialKeys":["timber","iron","thatch","brass"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0,"roomTypes":["harbor_inn","tavern","captain_cabin"],"cultures":["freeport"],"wealthTiers":[1,2],"roomCustomizerKind":"railing","surfaceSlots":["loft_edge","floor_edge"]}},
  {"idx":29,"id":"int_d04_rustic_timber_cross_loft_railing","name":"乡间原木交叉阁楼护栏","nameEn":"Rustic Cross-Braced Timber Loft Railing","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"balustrade","vs":0.0625,"bounds":{"min":{"x":-1,"y":0,"z":-0.1875},"max":{"x":1,"y":1.0625,"z":0.1875}},"materialKeys":["timber","iron","endgrain"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0,"roomTypes":["cottage","tavern","lodge"],"cultures":["universal","frosthold"],"wealthTiers":[1,2],"roomCustomizerKind":"railing","surfaceSlots":["loft_edge","floor_edge"]}},
  {"idx":30,"id":"int_d04_steppe_lattice_carved_window","name":"草原雕木菱格内窗","nameEn":"Steppe Carved Lattice Interior Window","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"window","vs":0.0625,"bounds":{"min":{"x":-0.6875,"y":0,"z":-0.1875},"max":{"x":0.6875,"y":1.5,"z":0.1875}},"materialKeys":["timber","glass","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["lodge","inn_room","shop"],"cultures":["sunspire"],"wealthTiers":[1,2],"roomCustomizerKind":"window","surfaceSlots":["windowsill"]}},
  {"idx":31,"id":"int_d04_tavern_iron_studded_plank_door","name":"酒馆铁钉厚木板内门","nameEn":"Tavern Iron-Studded Plank Interior Door","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"door","vs":0.0625,"bounds":{"min":{"x":-0.625,"y":0,"z":-0.1875},"max":{"x":0.625,"y":2.25,"z":0.1875}},"materialKeys":["stone","timber","iron","brass"],"interiorPlacement":{"mountType":"wall_mounted","wallClearanceM":0,"roomTypes":["tavern","cellar","inn_room"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":"door","surfaceSlots":["door_opening"]}},
  {"idx":32,"id":"int_d04_timber_corbel_post_pilaster","name":"牛腿木撑酒馆室内立柱","nameEn":"Timber Corbel-Bracket Interior Post","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"pillar","vs":0.0625,"bounds":{"min":{"x":-0.4062,"y":0,"z":-0.3437},"max":{"x":0.4063,"y":2.75,"z":0.3438}},"materialKeys":["stone","iron","timber"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0,"roomTypes":["tavern","cottage","lodge"],"cultures":["universal"],"wealthTiers":[1,2],"roomCustomizerKind":"pillar","surfaceSlots":["wall_column"]}},
  {"idx":33,"id":"int_d04_turned_oak_loft_balustrade","name":"车木纺锤阁楼橡木栏杆","nameEn":"Turned-Oak Loft Balustrade Section","category":"furnishing","baseClass":"PlaceableInteriorFurnishingBase","subKind":"balustrade","vs":0.0625,"bounds":{"min":{"x":-1,"y":0,"z":-0.1875},"max":{"x":1,"y":1.0625,"z":0.1875}},"materialKeys":["timber","endgrain","brass"],"interiorPlacement":{"mountType":"floor_flat","wallClearanceM":0,"roomTypes":["tavern","inn_hall","parlor"],"cultures":["morningstar","universal"],"wealthTiers":[2,3],"roomCustomizerKind":"railing","surfaceSlots":["loft_edge","floor_edge"]}},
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
    : "__NAME__（__NAME_EN__），室内自定义装修用的窗框、门扉、壁炉架、立柱与楼梯栏杆构件。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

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
    i18nKey: `pack.int_d04_room_customizer.furnishings.${id}.name`,
    i18nLoreKey: `pack.int_d04_room_customizer.furnishings.${id}.lore`,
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
