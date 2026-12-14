/**
 * @file src/assets/atlas/AtlasManifestLoader.js
 * WP-04-05 Runtime Offline Voxel & Garment IconManifest Demand Loader.
 *
 * Consumes `public/art/atlas/icon-manifest.json` and paginated `2048x2048` PNG atlas
 * sheets (`items-00..02.png`, `garments-00.png`, `garments-mask-00.png`) integrated with
 * `LazyAssetQueue` and `IconLoadPolicy`:
 * - Enforces zero Track 2 atlas page loads and zero voxel rasterizations during
 *   `BOOT_PRELOAD` and `TITLE_SCREEN` (`bootIconRasterizationsAllowed === 0`).
 * - Loads only visible `2048x2048` atlas pages on demand with bounded LRU page memory budget.
 * - Resolves exact CSS `background-image` + `background-position` + `background-size` UV
 *   slice descriptors for all 616 items and all 140 garments.
 * - Composites any of the 140 x 36 x 36 = 181,440 garment dual-dye combinations on demand
 *   for single requested tiles via `GarmentDyeTintCompositor` (0 WebGLRenderer instances).
 */

import { LazyAssetQueue } from '../LazyAssetQueue.js';
import {
  TRANSPARENT_GLYPH_PLACEHOLDER_SVG,
  ZERO_RASTER_LIFECYCLE_STATES,
} from '../IconLoadPolicy.js';
import {
  GarmentDyeTintCompositor,
  encodeTileRgbaToPngDataUrl,
  normalizeDyeHex,
  resampleTileRgba,
  sliceAtlasTileRgba,
} from './GarmentDyeTintCompositor.js';

export const ATLAS_PAGE_SIZE_PX = 2048;
export const ATLAS_TILE_SIZE_PX = 128;
export const ATLAS_TILE_GUTTER_PX = 4;
export const ATLAS_TILE_STRIDE_PX = ATLAS_TILE_SIZE_PX + ATLAS_TILE_GUTTER_PX; // 132
export const ATLAS_GRID_COLS = 15;
export const ATLAS_TILES_PER_PAGE = 225;
export const UNCOMPRESSED_RGBA8_PAGE_BYTES = ATLAS_PAGE_SIZE_PX * ATLAS_PAGE_SIZE_PX * 4; // 16 MiB

const EMBEDDED_GLYPHS = Object.freeze({
  "nav_new_game": {
    "id": "nav_new_game",
    "semantic": "new_game",
    "category": "navigation",
    "viewBox": 24,
    "source": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3l2.6 5.4L20 9.2l-4 3.9.9 5.6L12 16l-4.9 2.7.9-5.6-4-3.9 5.4-.8L12 3z\"/></svg>",
    "spriteSymbolId": "sym_nav_new_game",
    "labelKey": "ui.glyph.nav_new_game",
    "aliases": [],
    "revision": 1
  },
  "nav_continue": {
    "id": "nav_continue",
    "semantic": "continue",
    "category": "navigation",
    "viewBox": 24,
    "source": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 5l11 7-11 7V5z\"/></svg>",
    "spriteSymbolId": "sym_nav_continue",
    "labelKey": "ui.glyph.nav_continue",
    "aliases": [],
    "revision": 1
  },
  "nav_load_save": {
    "id": "nav_load_save",
    "semantic": "load_save",
    "category": "navigation",
    "viewBox": 24,
    "source": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 7h6l2 2h8v10H4V7zm8 5v5m-2.5-2.5L12 17l2.5-2.5\"/></svg>",
    "spriteSymbolId": "sym_nav_load_save",
    "labelKey": "ui.glyph.nav_load_save",
    "aliases": [],
    "revision": 1
  },
  "nav_settings": {
    "id": "nav_settings",
    "semantic": "settings",
    "category": "navigation",
    "viewBox": 24,
    "source": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"3.2\"/><path d=\"M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6\"/></svg>",
    "spriteSymbolId": "sym_nav_settings",
    "labelKey": "ui.glyph.nav_settings",
    "aliases": [],
    "revision": 1
  },
  "nav_credits": {
    "id": "nav_credits",
    "semantic": "credits",
    "category": "navigation",
    "viewBox": 24,
    "source": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 4h12v16H6V4zm3 4h6m-6 4h6m-6 4h4\"/></svg>",
    "spriteSymbolId": "sym_nav_credits",
    "labelKey": "ui.glyph.nav_credits",
    "aliases": [],
    "revision": 1
  },
  "nav_quit": {
    "id": "nav_quit",
    "semantic": "quit",
    "category": "navigation",
    "viewBox": 24,
    "source": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 4H5v16h5m4-12l5 4-5 4m5-4H9\"/></svg>",
    "spriteSymbolId": "sym_nav_quit",
    "labelKey": "ui.glyph.nav_quit",
    "aliases": [],
    "revision": 1
  },
  "nav_multiplayer": {
    "id": "nav_multiplayer",
    "semantic": "multiplayer",
    "category": "navigation",
    "viewBox": 24,
    "source": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"9\" cy=\"8\" r=\"2.6\"/><circle cx=\"16\" cy=\"9\" r=\"2.2\"/><path d=\"M4.5 18c0-2.5 2-4.5 4.5-4.5s4.5 2 4.5 4.5M13.5 18c.2-2 1.7-3.5 3.7-3.5 1.8 0 3.3 1.3 3.6 3.5\"/></svg>",
    "spriteSymbolId": "sym_nav_multiplayer",
    "labelKey": "ui.glyph.nav_multiplayer",
    "aliases": [],
    "revision": 1
  },
  "nav_back": {
    "id": "nav_back",
    "semantic": "back",
    "category": "navigation",
    "viewBox": 24,
    "source": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 6l-6 6 6 6M9 12h10\"/></svg>",
    "spriteSymbolId": "sym_nav_back",
    "labelKey": "ui.glyph.nav_back",
    "aliases": [],
    "revision": 1
  },
  "nav_confirm": {
    "id": "nav_confirm",
    "semantic": "confirm",
    "category": "navigation",
    "viewBox": 24,
    "source": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 12.5l4.5 4.5L19 7.5\"/></svg>",
    "spriteSymbolId": "sym_nav_confirm",
    "labelKey": "ui.glyph.nav_confirm",
    "aliases": [],
    "revision": 1
  },
  "nav_cancel": {
    "id": "nav_cancel",
    "semantic": "cancel",
    "category": "navigation",
    "viewBox": 24,
    "source": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg>",
    "spriteSymbolId": "sym_nav_cancel",
    "labelKey": "ui.glyph.nav_cancel",
    "aliases": [],
    "revision": 1
  },
  "nav_close": {
    "id": "nav_close",
    "semantic": "close",
    "category": "navigation",
    "viewBox": 24,
    "source": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg>",
    "spriteSymbolId": "sym_nav_close",
    "labelKey": "ui.glyph.nav_close",
    "aliases": [],
    "revision": 1
  },
  "glyph_crown_crest": {
    "id": "glyph_crown_crest",
    "semantic": "crown_crest",
    "category": "system",
    "viewBox": 24,
    "source": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 17l2-9 6 4 6-4 2 9H4zm0 2h16\"/></svg>",
    "spriteSymbolId": "sym_glyph_crown_crest",
    "labelKey": "ui.glyph.glyph_crown_crest",
    "aliases": [],
    "revision": 1
  },
  "glyph_audio": {
    "id": "glyph_audio",
    "semantic": "audio",
    "category": "system",
    "viewBox": 24,
    "source": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 10h4l5-4v12l-5-4H5v-4zm11.5-2.5a5 5 0 010 9m2.5-11.5a8.5 8.5 0 010 14\"/></svg>",
    "spriteSymbolId": "sym_glyph_audio",
    "labelKey": "ui.glyph.glyph_audio",
    "aliases": [],
    "revision": 1
  },
  "glyph_display": {
    "id": "glyph_display",
    "semantic": "display",
    "category": "system",
    "viewBox": 24,
    "source": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"12\" rx=\"1.5\"/><path d=\"M8 20h8m-4-4v4\"/></svg>",
    "spriteSymbolId": "sym_glyph_display",
    "labelKey": "ui.glyph.glyph_display",
    "aliases": [],
    "revision": 1
  },
  "glyph_controls": {
    "id": "glyph_controls",
    "semantic": "controls",
    "category": "system",
    "viewBox": 24,
    "source": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"7\" width=\"18\" height=\"10\" rx=\"3\"/><path d=\"M8 10v4m-2-2h4m5-1h.01M17 13h.01\"/></svg>",
    "spriteSymbolId": "sym_glyph_controls",
    "labelKey": "ui.glyph.glyph_controls",
    "aliases": [],
    "revision": 1
  },
  "glyph_accessibility": {
    "id": "glyph_accessibility",
    "semantic": "accessibility",
    "category": "system",
    "viewBox": 24,
    "source": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"5\" r=\"2\"/><path d=\"M5 9h14m-7 0v5m-3 6l3-6 3 6\"/></svg>",
    "spriteSymbolId": "sym_glyph_accessibility",
    "labelKey": "ui.glyph.glyph_accessibility",
    "aliases": [],
    "revision": 1
  }
});

const EMBEDDED_PAGES = Object.freeze({
  "items_00": {
    "pageId": "items_00",
    "kind": "items",
    "fileName": "items-00.png",
    "relativePath": "public/art/atlas/items-00.png",
    "width": 2048,
    "height": 2048,
    "format": "png",
    "estimatedBytes": 16777216,
    "compressedBytes": 996925,
    "sha256": "bdb11c0469e7000ea01c9d506c8e56a4261427e8c53a4c3ef181d28930e9a13a",
    "tileCount": 225
  },
  "items_01": {
    "pageId": "items_01",
    "kind": "items",
    "fileName": "items-01.png",
    "relativePath": "public/art/atlas/items-01.png",
    "width": 2048,
    "height": 2048,
    "format": "png",
    "estimatedBytes": 16777216,
    "compressedBytes": 945760,
    "sha256": "7dbd7c275df273cf1f486a9c2a9e6227bfdf81448f7970f5f0accaba214fc2eb",
    "tileCount": 225
  },
  "items_02": {
    "pageId": "items_02",
    "kind": "items",
    "fileName": "items-02.png",
    "relativePath": "public/art/atlas/items-02.png",
    "width": 2048,
    "height": 2048,
    "format": "png",
    "estimatedBytes": 16777216,
    "compressedBytes": 718394,
    "sha256": "9ac89dcc9bf70f6eb9bf943ee9695d13da4b29de91e82231fc057f4cd13b2f41",
    "tileCount": 166
  },
  "garments_00": {
    "pageId": "garments_00",
    "kind": "garments_base",
    "fileName": "garments-00.png",
    "relativePath": "public/art/atlas/garments-00.png",
    "width": 2048,
    "height": 2048,
    "format": "png",
    "estimatedBytes": 16777216,
    "compressedBytes": 702422,
    "sha256": "283e66b55b458c32a4a4c19918f1103883379d1e4b8604d18da683f616e8594d",
    "tileCount": 140,
    "maskPageId": "garments_mask_00",
    "maskFileName": "garments-mask-00.png"
  },
  "garments_mask_00": {
    "pageId": "garments_mask_00",
    "kind": "garments_mask",
    "fileName": "garments-mask-00.png",
    "relativePath": "public/art/atlas/garments-mask-00.png",
    "width": 2048,
    "height": 2048,
    "format": "png",
    "estimatedBytes": 16777216,
    "compressedBytes": 217312,
    "sha256": "17e1c5d7e5362c47c7bf71abf0b5753bb92593d2d3a054e79231d0a212a98842",
    "tileCount": 140
  }
});

const EMBEDDED_ALIASES = Object.freeze({
  "alchemist_bomb": "item_alchemist_fire_bomb",
  "campfire_rest": "hud_campfire_rest",
  "cooking_cauldron": "food_scorpion_mushroom_hotpot",
  "divine_smite": "hud_spell_divine_smite",
  "fishing_rod": "tool_bamboo_fishing_rod",
  "flame_cleave": "hud_spell_fireball",
  "gauntlet_shove": "hud_gauntlet_shove",
  "healing_potion": "item_potion_ruby_red",
  "icon_adamantine_wok_shield": "arm_adamantine_wok_shield",
  "icon_beeswax_earmuffs": "arm_muffled_plush_earmuffs",
  "icon_chilchuck_piton_lockpicks": "tool_lockpick_piton_kit",
  "icon_dimensional_storage_pouch": "item_dimensional_bag",
  "icon_dish_boiled_mimic_claw": "food_boiled_mimic_claw_platter",
  "icon_dish_roast_dragon_steak": "food_roast_red_dragon_steak",
  "icon_guild_metal_dogtag_set": "item_guild_plaque_a",
  "icon_guild_rank_a": "item_guild_plaque_a",
  "icon_guild_rank_b": "item_guild_plaque_b",
  "icon_guild_rank_c": "item_guild_plaque_c",
  "icon_guild_rank_d": "item_guild_plaque_d",
  "icon_guild_rank_e": "item_guild_plaque_e",
  "icon_guild_rank_f": "item_guild_plaque_f",
  "icon_guild_rank_s": "item_guild_plaque_s",
  "icon_guild_rank_ss": "item_guild_plaque_ss",
  "icon_guild_rank_sss": "item_guild_plaque_sss",
  "icon_hexagram_summoning_array": "item_hexagram_mana_core",
  "icon_hoshino_silver_pocketwatch": "tool_silver_pocketwatch",
  "icon_monster_abyssal_red_dragon": "pet_crimson_wyvern",
  "icon_monster_almiraj": "fash_cloak_ermine_winter_greatcape",
  "icon_monster_azure_core_slime": "ing_slime_jelly_core",
  "icon_monster_cockatrice": "ing_wild_fragrant_rice_sack",
  "icon_monster_hermit_mimic": "ing_mimic_giant_crab_claw",
  "icon_monster_living_armor": "food_living_armor_garlic_stirfry",
  "icon_monster_screaming_mandrake": "ing_screaming_mandrake_root",
  "icon_monster_walking_mushroom": "ing_walking_mushroom",
  "icon_silver_mirror_aegis_shield": "arm_silver_mirror_aegis",
  "icon_sky_01_clear_radiant": "hud_spell_divine_smite",
  "icon_sky_02_spring_sakura": "food_boiled_mimic_claw_platter",
  "icon_sky_03_sunshower_rainbow": "wpn_longbow",
  "icon_sky_04_monsoon_downpour": "food_blue_cheese_fondue",
  "icon_sky_05_thunder_tempest": "hud_spell_lightning",
  "icon_sky_06_autumn_maple_gale": "hud_world_map_scroll",
  "icon_sky_07_spirit_valley_fog": "drop_calico_whisker_lucky_charm",
  "icon_sky_08_summer_fireflies": "hud_spell_fireball",
  "icon_sky_09_winter_snow_flurry": "food_dryad_cheese_gratin",
  "icon_sky_10_alpine_blizzard": "hud_spell_ice_crystal",
  "icon_sky_11_volcanic_cinder_ash": "blank_silver_gilded_tableware",
  "icon_sky_12_mana_aurora_spore": "ing_dawn_strawberry_basket",
  "icon_sky_13_crimson_solar_eclipse": "dish_sizzling_granite_bibimbap",
  "icon_sky_14_starfall_meteor_shower": "florist_crimson_rose_bouquet",
  "icon_tripod_iron_hotpot": "food_scorpion_mushroom_hotpot",
  "icon_true_eye_appraisal_orb": "arm_true_eye_gold_monocle",
  "icon_wormwood_incense_censer": "ing_wormwood_incense_bundle",
  "labyrinth_portal": "hud_labyrinth_stone_gate",
  "melee_slash": "hud_attack_crossed_swords",
  "mount_griffon_call": "pet_royal_griffon",
  "ranged_bow": "wpn_longbow",
  "shield_bash": "hud_defend_aegis_shield",
  "spell_arcane_shield": "hud_defend_aegis_shield",
  "spell_eldritch_blast": "hud_spell_arcane_burst",
  "spell_entangle": "hud_spell_nature_vines",
  "spell_fireball": "hud_spell_fireball",
  "spell_healing_lotus": "hud_spell_healing_lotus",
  "spell_hunters_mark": "hud_spell_arcane_burst",
  "spell_ice_cone": "hud_spell_ice_crystal",
  "spell_lightning": "hud_spell_lightning",
  "spell_magic_missile": "hud_spell_arcane_burst",
  "spell_misty_step": "hud_spell_arcane_burst",
  "spell_necromancy": "hud_spell_arcane_burst",
  "spell_sacred_flame": "hud_spell_fireball",
  "spell_shatter": "hud_spell_arcane_burst",
  "spell_spirit_guardians": "hud_spell_arcane_burst",
  "sprint_dash": "drink_steppe_kumis_oxhorn_cup",
  "stealth_hood": "arm_ranger_hood",
  "sys_alchemy_flask": "item_potion_emerald_green",
  "sys_banquet_platter": "food_hundred_monster_royal_feast",
  "sys_camp_tent": "tool_camping_tent",
  "sys_chronicle_tome": "hud_chronicle_codex",
  "sys_golden_fish": "ing_golden_imperial_koi",
  "sys_guild_scroll": "item_wax_sealed_scroll",
  "sys_homestead_barn": "furn_homestead_red_barn",
  "sys_mercenary_banner": "hud_party_banner",
  "sys_overskill_scroll": "item_wax_sealed_scroll",
  "sys_rune_stone": "item_hexagram_mana_core",
  "sys_seasons_wheel": "hud_seasons_sun_wheel",
  "sys_smithing_anvil": "furn_blacksmith_iron_anvil",
  "sys_trade_scales": "tool_merchant_balance_scales",
  "sys_treasure_chest": "furn_ironbound_treasure_chest",
  "sys_turn_hourglass": "tool_hourglass_timer",
  "sys_winter_frost": "hud_spell_ice_crystal",
  "sys_world_compass": "tool_brass_compass",
  "thieves_tools": "tool_lockpick_piton_kit",
  "twin_daggers": "wpn_dagger_twin",
  "utensil_cast_iron_pot": "drink_spiced_mulled_wine_cinnamon_cup",
  "utensil_charcoal_grill": "drop_ferric_chitin_carapace",
  "utensil_copper_skillet": "wpn_glaive",
  "utensil_stone_oven": "dish_crispy_calamari_rings_basket",
  "winged_jump": "ing_flour_linen_sack",
  "wpn_crescent_greataxe": "wpn_battleaxe",
  "wpn_crimson_nodachi": "wpn_katana",
  "wpn_dragon_crystal_staff": "wpn_archmage_staff",
  "wpn_dwarven_tower_shield": "arm_tower_kite_shield",
  "wpn_elven_glaive": "wpn_glaive",
  "wpn_flamberge_greatsword": "wpn_greatsword",
  "wpn_flanged_mace_flail": "wpn_flail",
  "wpn_gear_crossbow": "wpn_heavy_crossbow",
  "wpn_knight_halberd": "wpn_halberd",
  "wpn_sapphire_wand": "wpn_arcane_wand",
  "wpn_silver_rapier": "wpn_rapier"
});

const EMBEDDED_ITEM_IDS_616 = Object.freeze([
  "food_scorpion_mushroom_hotpot",
  "food_boiled_mimic_claw_platter",
  "food_living_armor_garlic_stirfry",
  "food_mandrake_cockatrice_stew",
  "food_undine_tentacle_ragout",
  "food_salamander_chili_pot",
  "food_wraith_exorcism_herb_soup",
  "food_dryad_pumpkin_potage",
  "food_kelpie_brisket_kelp_pot",
  "food_hippogriff_dumpling_broth",
  "food_nightmare_clam_chowder",
  "food_butter_shroom_foot_pot",
  "food_blue_cheese_fondue",
  "food_golden_curry_cutlet_plate",
  "food_hundred_monster_royal_feast",
  "food_charred_mystery_stew",
  "food_roast_red_dragon_steak",
  "food_barometz_lamb_chop",
  "food_crispy_roast_whole_chicken",
  "food_grilled_fish_skewer",
  "food_salmon_sashimi_platter",
  "food_roast_basilisk_drumstick",
  "food_mandrake_bat_tempura",
  "food_kelpie_meat_skewers",
  "food_kabayaki_eel_rice_don",
  "food_abyssal_eel_claypot_rice",
  "food_griffon_marbled_sirloin",
  "food_monster_sausage_pancake",
  "food_basilisk_thick_tamagoyaki",
  "food_treasure_bug_roe_blini",
  "food_golem_garden_herb_salad",
  "food_cockatrice_oyakodon",
  "food_orc_miso_dungeon_ramen",
  "food_giant_frog_cutlet_pasta",
  "food_red_dragon_cheese_risotto",
  "food_layered_wheat_sandwich",
  "food_honey_butter_pancakes",
  "food_artisan_crusty_bread_loaf",
  "food_salamander_garlic_focaccia",
  "food_orc_cheese_hearth_pizza",
  "food_wyvern_highland_meat_pie",
  "food_man_eating_plant_tart",
  "food_harpy_oven_souffle",
  "food_dryad_cheese_gratin",
  "food_aged_cheese_platter",
  "food_almiraj_caramel_pudding",
  "food_minotaur_apple_bread_pudding",
  "food_shaved_ice_honey_parfait",
  "food_chilled_slime_nectar_goblet",
  "food_oak_ale_tankard",
  "ing_walking_mushroom",
  "ing_red_cap_toadstool",
  "ing_starfall_black_truffle",
  "ing_muddy_carrot_bunch",
  "ing_golden_sun_apple",
  "ing_homestead_red_apple",
  "ing_purple_grape_cluster",
  "ing_golden_wheat_sheaf",
  "ing_screaming_mandrake_root",
  "ing_emerald_sweet_cabbage",
  "ing_harvest_honey_pumpkin",
  "ing_crimson_tomato_cluster",
  "ing_ravencrown_potato_sack",
  "ing_windmill_garlic_onion",
  "ing_salamander_fire_chili",
  "ing_dawn_strawberry_basket",
  "ing_moonpetal_healing_herb",
  "ing_wormwood_incense_bundle",
  "ing_wild_fragrant_rice_sack",
  "ing_slime_jelly_core",
  "ing_dragon_marbled_raw_meat",
  "ing_cockatrice_plump_poultry",
  "ing_barometz_melon_pod",
  "ing_ancient_sunflower_head",
  "ing_silver_scale_bass",
  "ing_emerald_rainbow_trout",
  "ing_golden_imperial_koi",
  "ing_abyssal_crimson_lobster",
  "ing_heavy_armor_golden_crab",
  "ing_mimic_giant_crab_claw",
  "ing_blue_estuary_prawn",
  "ing_abyssal_eel_raw",
  "ing_pearl_clam_shell",
  "ing_kraken_tentacle_cut",
  "ing_wicker_egg_basket",
  "ing_ceramic_milk_jug",
  "ing_amber_honey_jar",
  "ing_aged_butter_wheel",
  "ing_flour_linen_sack",
  "ing_spice_salt_cellar",
  "wpn_greatsword",
  "wpn_longsword",
  "wpn_rapier",
  "wpn_scimitar",
  "wpn_dagger_twin",
  "wpn_katana",
  "wpn_battleaxe",
  "wpn_handaxe",
  "wpn_warhammer",
  "wpn_maul",
  "wpn_mace_flanged",
  "wpn_flail",
  "wpn_halberd",
  "wpn_spear",
  "wpn_glaive",
  "wpn_trident",
  "wpn_quarterstaff",
  "wpn_longbow",
  "wpn_shortbow",
  "wpn_heavy_crossbow",
  "wpn_hand_crossbow",
  "wpn_quiver_arrows",
  "wpn_archmage_staff",
  "wpn_druid_living_staff",
  "wpn_arcane_wand",
  "wpn_grimoire_tome",
  "wpn_lute_instrument",
  "wpn_holy_censer_mace",
  "arm_wooden_buckler",
  "arm_heraldic_iron_round_shield",
  "arm_tower_kite_shield",
  "arm_adamantine_wok_shield",
  "arm_silver_mirror_aegis",
  "arm_plate_cuirass",
  "arm_chainmail_hauberk",
  "arm_leather_brigandine",
  "arm_archmage_robe",
  "arm_knight_greathelm",
  "arm_ranger_hood",
  "arm_wizard_pointed_hat",
  "arm_iron_greaves_boots",
  "arm_traveler_leather_boots",
  "arm_gauntlet_gloves",
  "arm_muffled_plush_earmuffs",
  "arm_true_eye_gold_monocle",
  "arm_signet_ruby_ring",
  "arm_amulet_sun_medallion",
  "arm_travel_cloak_brooch",
  "tool_iron_pickaxe",
  "tool_lumber_axe",
  "tool_bamboo_fishing_rod",
  "tool_fishing_bobber",
  "tool_bug_catching_net",
  "tool_grappling_hook_rope",
  "tool_brass_spyglass",
  "tool_nautical_sextant",
  "tool_brass_compass",
  "tool_whetstone_block",
  "tool_watering_can",
  "tool_blacksmith_tongs_hammer",
  "tool_lockpick_piton_kit",
  "tool_torch_lit",
  "tool_storm_oil_lantern",
  "tool_camping_tent",
  "tool_alchemy_mortar_pestle",
  "tool_merchant_balance_scales",
  "tool_hourglass_timer",
  "tool_silver_pocketwatch",
  "item_potion_ruby_red",
  "item_potion_sapphire_blue",
  "item_potion_emerald_green",
  "item_alchemist_fire_bomb",
  "item_linen_bandage_roll",
  "item_pet_taming_jerky",
  "item_ornate_brass_key",
  "item_gold_coin_pouch",
  "item_dimensional_bag",
  "item_wax_sealed_scroll",
  "item_hexagram_mana_core",
  "item_warmstone_fertilizer",
  "item_guild_plaque_f",
  "item_guild_plaque_e",
  "item_guild_plaque_d",
  "item_guild_plaque_c",
  "item_guild_plaque_b",
  "item_guild_plaque_a",
  "item_guild_plaque_s",
  "item_guild_plaque_ss",
  "item_guild_plaque_sss",
  "item_d20_icosahedron_die",
  "furn_oak_shop_counter",
  "furn_stocked_wooden_shelf",
  "furn_blacksmith_iron_anvil",
  "furn_cozy_wooden_bed",
  "furn_dining_table_chair",
  "furn_ironbound_treasure_chest",
  "furn_for_rent_wooden_sign",
  "furn_stone_hearth_fireplace",
  "furn_alchemy_distiller_table",
  "furn_oak_ale_barrel",
  "furn_wooden_crate_cargo",
  "furn_bookshelf_library",
  "furn_cooking_iron_hearth",
  "furn_drying_meat_fish_rack",
  "furn_homestead_red_barn",
  "furn_caravan_covered_wagon",
  "ship_lateen_sloop",
  "ship_brigantine_galleon",
  "ship_steam_paddlewheeler",
  "ship_river_rowboat",
  "ship_drakkar_longship",
  "ship_iron_anchor",
  "ship_wooden_helm_wheel",
  "ship_harbor_lighthouse",
  "ship_cannon_broadside",
  "ship_cargo_bale_net",
  "pet_hound_dog",
  "pet_tabby_cat",
  "pet_crimson_fox",
  "pet_hunting_falcon",
  "pet_moss_rock_turtle",
  "pet_river_otter",
  "pet_royal_griffon",
  "pet_armored_warhorse",
  "pet_crimson_wyvern",
  "pet_golden_chocobo",
  "pet_dairy_cow",
  "pet_fluffy_sheep",
  "hud_attack_crossed_swords",
  "hud_defend_aegis_shield",
  "hud_spell_arcane_burst",
  "hud_spell_fireball",
  "hud_spell_lightning",
  "hud_spell_ice_crystal",
  "hud_spell_healing_lotus",
  "hud_spell_nature_vines",
  "hud_spell_divine_smite",
  "hud_spell_necromancy_skull",
  "hud_campfire_rest",
  "hud_labyrinth_stone_gate",
  "hud_world_map_scroll",
  "hud_backpack_knapsack",
  "hud_chronicle_codex",
  "hud_seasons_sun_wheel",
  "hud_party_banner",
  "hud_gear_settings",
  "hud_save_wax_tablet",
  "hud_crown_sovereign",
  "hud_eye_perception",
  "hud_boot_sprint_dash",
  "hud_gauntlet_shove",
  "hud_stealth_cloak_shadow",
  "hud_boss_throne_doors",
  "hud_astrolabe_deduction",
  "vessel_blue_white_soup_bowl",
  "vessel_walnut_charcuterie_board",
  "vessel_cast_iron_sizzle_skillet",
  "vessel_copper_charcoal_hotpot",
  "vessel_bamboo_double_steamer",
  "vessel_earthenware_casserole",
  "vessel_gilded_porcelain_dinner_plate",
  "vessel_hinoki_sashimi_boat",
  "vessel_three_tier_silver_dessert_stand",
  "vessel_lotus_leaf_bamboo_basket",
  "vessel_granite_bibimbap_stone_bowl",
  "vessel_bronze_footed_compote",
  "vessel_wicker_bread_basket",
  "vessel_oak_salad_bowl_with_spoon",
  "vessel_iron_hooped_oak_tankard",
  "vessel_chased_silver_wine_goblet",
  "vessel_crystal_champagne_flute",
  "vessel_red_clay_sealed_wine_jar_and_bowl",
  "vessel_swan_neck_glass_decanter",
  "vessel_dwarven_twin_ear_pewter_cup",
  "vessel_steppe_oxhorn_kumis_horn",
  "vessel_celadon_sake_flask_and_cups",
  "vessel_zisha_teapot_and_twin_cups",
  "vessel_sailor_brass_hip_flask",
  "dish_roast_suckling_pig_board",
  "dish_sizzling_tbone_skillet",
  "dish_rosemary_lamb_rack_skillet",
  "dish_applewood_roast_duck_plate",
  "dish_pork_knuckle_sauerkraut_board",
  "dish_beef_wellington_pastry_plate",
  "dish_red_wine_braised_brisket_pot",
  "dish_steppe_hand_pulled_mutton_board",
  "dish_charcoal_boar_skewers_board",
  "dish_dwarf_pepper_short_ribs_skillet",
  "dish_garlic_steamed_giant_lobster",
  "dish_hinoki_sea_urchin_sashimi_boat",
  "dish_steamed_roe_mud_crab_plate",
  "dish_seafood_saffron_paella_pan",
  "dish_brandy_gratin_scallops_plate",
  "dish_charcoal_garlic_oysters_board",
  "dish_golden_sour_spicy_fish_pot",
  "dish_lotus_steamed_river_eel_basket",
  "dish_crispy_calamari_rings_basket",
  "dish_chargrilled_octopus_pesto_plate",
  "dish_stone_pot_abalone_rice",
  "dish_white_wine_butter_clams_pot",
  "dish_copper_charcoal_spicy_hotpot",
  "dish_steppe_clear_copper_mutton_pot",
  "dish_bamboo_double_steamer_xiaolongbao",
  "dish_bamboo_steamer_jade_shumai",
  "dish_blue_white_beef_ramen_bowl",
  "dish_black_garlic_tonkotsu_ramen",
  "dish_stone_oven_margherita_pizza",
  "dish_sizzling_granite_bibimbap",
  "dish_squid_ink_seafood_spaghetti",
  "dish_lotus_leaf_sticky_rice_chicken",
  "dish_crispy_pan_fried_shengjian_buns",
  "dish_three_tier_silver_afternoon_tea",
  "dish_walnut_cheese_prosciutto_board",
  "dish_strawberry_cream_mille_feuille",
  "dish_molten_chocolate_lava_cake",
  "dish_matcha_azuki_crepe_cake",
  "dish_pistachio_raspberry_macarons",
  "dish_black_forest_cherry_cake",
  "dish_chilled_mango_pomelo_sago_bowl",
  "dish_crispy_golden_spring_rolls",
  "drink_stout_dark_oak_tankard",
  "drink_golden_wheat_witbier_tankard",
  "drink_amber_hop_ipa_tankard",
  "drink_abbey_dubbel_silver_chalice",
  "drink_wild_berry_sour_flute",
  "drink_cabernet_red_silver_goblet",
  "drink_glacier_icewine_gold_flute",
  "drink_rose_sparkling_champagne_flute",
  "drink_green_plum_orchard_celadon_cup",
  "drink_crisp_apple_cider_mug",
  "drink_spiced_mulled_wine_cinnamon_cup",
  "drink_mulberry_amethyst_decanter",
  "drink_amber_mead_horn_goblet",
  "drink_dwarven_peated_malt_pewter_cup",
  "drink_south_seas_dark_rum_flask",
  "drink_xo_amber_cognac_snifter",
  "drink_steppe_kumis_oxhorn_cup",
  "drink_sakura_ginjo_celadon_sake_set",
  "drink_red_clay_sorghum_sealed_jar",
  "drink_emerald_absinthe_sugar_goblet",
  "drink_dragonbreath_chili_fire_shot",
  "drink_velvet_cream_whiskey_liqueur",
  "drink_alpine_green_tea_zisha_set",
  "drink_wuyi_rock_oolong_gaiwan",
  "drink_iced_honey_lemon_sparkler",
  "drink_spiced_cinnamon_apple_hot_tea",
  "drink_fresh_pasture_warm_milk_pitcher",
  "drink_marshmallow_velvet_hot_cocoa",
  "drink_uji_matcha_velvet_latte_chawan",
  "drink_charcoal_latte_coffee_cup",
  "drink_steppe_butter_milk_tea_bowl",
  "drink_chilled_plum_osmanthus_pitcher",
  "fash_hat_admiral_tricorn",
  "fash_hat_plumed_cavalier",
  "fash_hat_bamboo_rain_kasa",
  "fash_hat_elven_silverleaf_wreath",
  "fash_hat_nomad_sable_ushanka",
  "fash_hat_astrolabe_spire_hat",
  "fash_face_noble_gold_monocle",
  "fash_face_scholar_round_glasses",
  "fash_face_brass_furnace_goggles",
  "fash_face_velvet_opera_mask",
  "fash_face_embroidered_silk_veil",
  "fash_upper_royal_velvet_tailcoat",
  "fash_upper_elven_leafvein_tunic",
  "fash_upper_sailor_striped_shirt",
  "fash_upper_blacksmith_leather_apron",
  "fash_upper_nomad_sable_deel",
  "fash_upper_tavern_bartender_vest",
  "fash_lower_velvet_pleated_skirt",
  "fash_lower_royal_riding_breeches",
  "fash_lower_forge_kneepad_trousers",
  "fash_lower_dwarf_plaid_kilt",
  "fash_shoe_cavalier_cuffed_boots",
  "fash_shoe_straw_woven_sandals",
  "fash_shoe_steeltoe_riveted_boots",
  "fash_shoe_court_buckle_brogues",
  "fash_shoe_nomad_cloudtip_boots",
  "fash_cloak_herbalist_bamboo_basket",
  "fash_cloak_bard_lute_cape",
  "fash_cloak_ermine_winter_greatcape",
  "fash_cloak_prospector_ore_creel",
  "fash_cloak_swallowtail_heraldic_cape",
  "fash_waist_brass_abacus_pendant",
  "fash_waist_embroidered_herb_sachet",
  "fash_waist_jade_sword_tassel",
  "fash_waist_rum_pewter_flask_belt",
  "fash_waist_alchemist_vial_holster",
  "florist_crimson_rose_bouquet",
  "florist_amethyst_violet_bouquet",
  "florist_golden_marigold_bouquet",
  "florist_coral_tulip_bouquet",
  "florist_blush_camellia_bouquet",
  "florist_lavender_herb_bundle",
  "dye_madder_crimson",
  "dye_cochineal_scarlet",
  "dye_pomegranate_ruby",
  "dye_camellia_blush",
  "dye_wild_rose_coral",
  "dye_safflower_peach",
  "dye_marigold_warm_yellow",
  "dye_turmeric_dark_gold",
  "dye_ochre_terracotta",
  "dye_amber_beeswax",
  "dye_autumn_maple_rust",
  "dye_sunflower_lemon",
  "dye_malachite_emerald",
  "dye_mugwort_sage",
  "dye_bamboo_celadon",
  "dye_pine_needle_forest",
  "dye_moss_olive",
  "dye_verdigris_mint",
  "dye_woad_indigo",
  "dye_lapis_royal_blue",
  "dye_gentian_sky_azure",
  "dye_hydrangea_mist_blue",
  "dye_deep_sea_navy",
  "dye_glacier_ice_cyan",
  "dye_violet_amethyst",
  "dye_lavender_lilac",
  "dye_mulberry_plum",
  "dye_iris_twilight",
  "dye_walnut_deep_brown",
  "dye_oak_bark_tan",
  "dye_chestnut_umber",
  "dye_raw_flax_oat",
  "dye_bone_porcelain_ivory",
  "dye_pearl_silver_grey",
  "dye_slate_ash_charcoal",
  "dye_obsidian_pitch_black",
  "inst_oak_lute",
  "inst_elven_gilded_harp",
  "inst_bamboo_transverse_flute",
  "inst_highland_plaid_bagpipe",
  "inst_steppe_morin_khuur",
  "inst_tavern_spruce_fiddle",
  "inst_sailor_button_accordion",
  "inst_pearwood_pipa",
  "inst_brass_hunting_horn",
  "inst_sheepskin_tambourine",
  "inst_pocket_silver_harmonica",
  "inst_crystal_glockenspiel",
  "score_tavern_folk_scroll",
  "score_maritime_shanty_scroll",
  "score_pastoral_ballad_scroll",
  "score_ancient_epic_tome_score",
  "ore_cuprite_copper",
  "ore_cassiterite_tin",
  "ore_hematite_iron",
  "ore_galena_sphalerite",
  "ore_native_silver",
  "ore_gold_quartz",
  "ore_deepwell_mithril",
  "ore_mantle_orichalcum",
  "fuel_anthracite_coal",
  "flux_limestone_chunk",
  "mineral_quartz_silica_sand",
  "mineral_native_sulfur",
  "mineral_saltpeter_frost",
  "mineral_halite_rock_salt",
  "mineral_obsidian_shard",
  "flux_borax_crystal",
  "pigment_ore_malachite",
  "pigment_ore_lapis_lazuli",
  "pigment_ore_cinnabar",
  "pigment_ore_red_ochre",
  "gem_amethyst_crystal",
  "gem_fluorite_glow",
  "gem_topaz_amber",
  "pigment_ore_white_chalk",
  "ingot_tin_pewter",
  "ingot_red_copper",
  "ingot_tin_bronze",
  "ingot_naval_brass",
  "ingot_sterling_silver",
  "ingot_fine_gold",
  "ingot_cast_pig_iron",
  "ingot_folded_fine_steel",
  "ingot_damascus_pattern_steel",
  "ingot_deepwell_mithril_alloy",
  "ingot_mantle_orichalcum",
  "blank_fine_steel_sword",
  "hardware_bronze_ship_rivets",
  "hardware_forged_horseshoes",
  "blank_silver_gilded_tableware",
  "glass_clear_apothecary_vials",
  "forge_bellows_crucible",
  "alch_swan_neck_alembic_retort",
  "pick_bronze_pickaxe",
  "pick_steel_pickaxe",
  "pick_mithril_pickaxe",
  "alch_styptic_healing_draught",
  "alch_herbal_restorative_dew",
  "alch_antidote_miasma_draught",
  "alch_nightvision_glow_eyedrops",
  "alch_frostward_warming_decoction",
  "alch_underwater_breath_pills",
  "alch_repellent_beeswax_balm",
  "alch_peppermint_smelling_salts",
  "alch_soothing_burn_unguent",
  "alch_featherfall_wind_draught",
  "alch_coagulant_golden_powder",
  "alch_silver_exorcism_blade_oil",
  "alch_antirust_honing_oil",
  "alch_pine_resin_fire_flask",
  "alch_black_powder_sapper_charge",
  "alch_magnesium_signal_flare",
  "alch_smoke_escape_pellet",
  "alch_toad_venom_edge_paste",
  "alch_climber_chalk_pouch",
  "drop_firefly_dew_vial",
  "drop_wild_honeycomb_beeswax",
  "drop_golden_sea_urchin_roe",
  "drop_coconut_crab_giant_claw",
  "drop_blind_river_white_shrimp",
  "drop_marsh_toad_antidote_dew",
  "drop_iridescent_wing_scale_dust",
  "drop_oak_stag_beetle_horn",
  "drop_spiral_tidal_conch_shell",
  "drop_wave_polished_nacre_shell",
  "drop_painted_terrapin_scute",
  "drop_alpine_snow_ginseng_root",
  "drop_brocade_koi_gold_scale",
  "drop_redtail_scorpion_venom_sac",
  "drop_shed_lizard_medicinal_tail",
  "drop_amber_midge_resin_drop",
  "drop_calcified_reef_starfish",
  "drop_warm_fire_flint_core",
  "drop_ferric_chitin_carapace",
  "drop_calico_whisker_lucky_charm",
  "crop_cloud_cotton_boll",
  "crop_silverstream_flax_bundle",
  "crop_cloudpeak_tea_leaves",
  "crop_dye_madder_woad_basket",
  "pet_alpine_dairy_goat",
  "pet_golden_laying_hen",
  "civic_royal_prison_iron_gate",
  "civic_auction_golden_gavel",
  "civic_fashion_boutique_mannequin",
  "civic_luthier_conservatory_crest",
  "civic_florist_garden_flower_cart",
  "civic_coaching_post_stables",
  "civic_banquet_three_story_tower",
  "civic_timber_stone_material_yard",
  "civic_village_well_barter_stall",
  "fac_windmill_grist_tower",
  "fac_wrought_iron_glass_greenhouse",
  "fac_apiary_grapevine_pergola",
  "fac_stone_cheese_wine_cellar",
  "fac_orchard_oak_cider_press",
  "pelagic_spruce_soundboard_plank",
  "pelagic_barnacle_shipwreck_coffer",
  "pelagic_ambergris_oak_cask",
  "pelagic_volcanic_pumice_block",
  "pelagic_astral_silver_string_spool",
  "pelagic_whalebone_bridge_blank",
  "mat_white_ash_ship_timber_log",
  "mat_pine_resin_black_pitch_pail",
  "mat_seasoned_oak_plank_bundle",
  "mat_chamfered_granite_ashlar_pallet",
  "mat_kiln_blue_grey_roof_tile_stack",
  "mat_retted_flax_tow_bundle",
  "mat_tanned_deerskin_yak_hide_roll",
  "mat_tarred_oakum_caulk_pack",
  "mat_albatross_pinion_chalk_box",
  "mat_ship_charter_wax_deed",
  "mat_pelagic_bluefin_tuna",
  "mat_pelagic_silver_swordfish",
  "mat_tempered_skylight_glass_frame",
  "mat_cedar_heartwood_beam_stack",
  "mat_black_iron_firebrick_crate",
  "mat_hardwood_charcoal_sack",
  "prop_gilded_auction_gavel_block",
  "prop_royal_prison_iron_keyring",
  "prop_wanted_bounty_poster_scroll",
  "prop_tailor_dress_mannequin_stand",
  "prop_three_tier_cedar_flower_buckets",
  "prop_two_tier_log_cat_climb_tower",
  "prop_coarse_stoneware_pickle_jar",
  "prop_patched_rough_wood_low_table",
  "prop_folding_artisan_codex_album",
  "prop_tailor_36_color_dye_chest",
  "prop_stone_indigo_dye_vat",
  "prop_blast_bellows_smelting_furnace",
  "prop_oak_hall_coat_hat_rack",
  "prop_brass_armillary_lectern",
  "prop_pulley_drafting_workbench",
  "prop_clockwork_hurdy_gurdy",
  "prop_brass_hammer_dulcimer",
  "prop_leaky_roof_old_wooden_tub",
  "prop_cracked_mud_hearth_stove",
  "prop_drying_corn_chili_rack",
  "prop_straw_burlap_sleeping_mat",
  "prop_iron_manacles_shackle_set",
  "prop_stagecoach_express_ticket",
  "prop_crimson_brocade_floor_rug",
  "prop_carved_cedar_folding_screen",
  "prop_terracotta_fern_bonsai_pot",
  "prop_wrought_iron_wall_chandelier",
  "prop_mounted_dragon_horn_trophy",
  "wpn_dwarven_flintlock_arquebus",
  "wpn_chef_mithril_cleaver",
  "wpn_scythe_polearm_reaper",
  "tool_two_man_felling_saw",
  "tool_curved_harvest_sickle",
  "tool_iron_wool_shears",
  "tool_brass_merchant_abacus",
  "relic_crystal_music_box",
  "relic_golden_banquet_spoon",
  "relic_crimson_mage_eyepatch",
  "relic_silver_ward_bell",
  "relic_coldiron_tuning_fork",
  "relic_leather_horse_saddle",
  "mat_plush_beast_pelt_fleece",
  "mat_iridescent_bird_pinion",
  "mat_curved_horn_antler_tusk",
  "seed_homestead_packet_pouch",
  "ing_aged_puerh_tea_brick",
  "ing_spring_water_tofu_plate",
  "ing_golden_sweet_corn_cob",
  "ing_citrus_yuzu_orange_basket",
  "ing_ripe_peach_plum_apricot",
  "ing_roasted_chestnut_walnut_bowl",
  "ing_golden_abalone_scallop_shell",
  "ing_bamboo_shoot_asparagus_bundle",
  "furn_hundred_arms_weapon_rack"
]);

const EMBEDDED_GARMENT_TUPLES_140 = Object.freeze([
  [
    "hat_sunspire_velvet_cavalier",
    "headwear_hat",
    "headwear_hat__wide_feather_hat__plume_cockade",
    "headwear_hat__wide_feather_hat",
    "",
    "dye_lapis_royal_blue",
    "#1d3f8a",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "antique_brass",
    "晨辉丝绒白翎骑士宽檐帽"
  ],
  [
    "hat_sunspire_auric_laurel_coronet",
    "headwear_hat",
    "headwear_hat__coronet_circlet",
    "headwear_hat__coronet_circlet",
    "",
    "dye_pomegranate_ruby",
    "#7c1d2b",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "antique_brass",
    "金穗礼宾桂冠细环"
  ],
  [
    "hat_sunspire_chamberlain_beret",
    "headwear_hat",
    "headwear_hat__artisan_beret_cap",
    "headwear_hat__artisan_beret_cap",
    "",
    "dye_pomegranate_ruby",
    "#7c1d2b",
    "dye_marigold_warm_yellow",
    "#eab308",
    "antique_brass",
    "王廷内侍织金扁绒帽"
  ],
  [
    "hat_elven_silverleaf_wreath",
    "headwear_hat",
    "headwear_hat__coronet_circlet",
    "headwear_hat__coronet_circlet",
    "hat_sunspire_auric_laurel_coronet",
    "dye_malachite_emerald",
    "#1f8a5b",
    "dye_sunflower_lemon",
    "#f3cf55",
    "sterling_silver",
    "翠枝银叶晨露花环冠"
  ],
  [
    "hat_elven_canopy_stalker_hood",
    "headwear_hat",
    "headwear_hat__hood_cowl__cross_lacing",
    "headwear_hat__hood_cowl",
    "",
    "dye_pine_needle_forest",
    "#234832",
    "dye_bamboo_celadon",
    "#8ab07c",
    "celadon_jade_gold",
    "林冠巡林叶脉尖兜帽"
  ],
  [
    "hat_elven_reed_mist_kasa",
    "headwear_hat",
    "headwear_hat__straw_kasa",
    "headwear_hat__straw_kasa",
    "",
    "dye_bamboo_celadon",
    "#8ab07c",
    "dye_camellia_blush",
    "#e5989b",
    "natural_bamboo_straw",
    "灵泉香蒲细编遮雨笠"
  ],
  [
    "hat_dwarf_runebrass_guild_cap",
    "headwear_hat",
    "headwear_hat__artisan_beret_cap",
    "headwear_hat__artisan_beret_cap",
    "hat_sunspire_chamberlain_beret",
    "dye_walnut_deep_brown",
    "#4d3323",
    "dye_amber_beeswax",
    "#d99b38",
    "warm_copper",
    "铜砧匠师铜徽软皮帽"
  ],
  [
    "hat_dwarf_feast_horned_coronet",
    "headwear_hat",
    "headwear_hat__coronet_circlet",
    "headwear_hat__coronet_circlet",
    "hat_sunspire_auric_laurel_coronet",
    "dye_ochre_terracotta",
    "#c2592b",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "warm_copper",
    "麦酒盛宴琥珀麦穗额冠"
  ],
  [
    "hat_maritime_admiral_tricorn",
    "headwear_hat",
    "headwear_hat__tricorn_hat__plume_cockade",
    "headwear_hat__tricorn_hat",
    "",
    "dye_deep_sea_navy",
    "#16263d",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "antique_brass",
    "白鸥远洋船长金边三角帽"
  ],
  [
    "hat_maritime_storm_bosun_tricorn",
    "headwear_hat",
    "headwear_hat__tricorn_hat",
    "headwear_hat__tricorn_hat",
    "",
    "dye_slate_ash_charcoal",
    "#4c525a",
    "dye_madder_crimson",
    "#b8292f",
    "forged_iron",
    "雾角水手长防风油布三角帽"
  ],
  [
    "hat_maritime_sailor_striped_cap",
    "headwear_hat",
    "headwear_hat__artisan_beret_cap",
    "headwear_hat__artisan_beret_cap",
    "hat_sunspire_chamberlain_beret",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "dye_woad_indigo",
    "#264b77",
    "antique_brass",
    "港湾水手蓝白贝雷软帽"
  ],
  [
    "hat_nomad_sable_ushanka",
    "headwear_hat",
    "headwear_hat__nomad_fur_ushanka",
    "headwear_hat__nomad_fur_ushanka",
    "",
    "dye_ochre_terracotta",
    "#c2592b",
    "dye_walnut_deep_brown",
    "#4d3323",
    "warm_copper",
    "敕勒紫貂翻边暖耳冬帽"
  ],
  [
    "hat_nomad_snowfox_winter_cap",
    "headwear_hat",
    "headwear_hat__nomad_fur_ushanka__plume_cockade",
    "headwear_hat__nomad_fur_ushanka",
    "",
    "dye_gentian_sky_azure",
    "#4a8ec2",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "sterling_silver",
    "天山雪狐绒顶骑射帽"
  ],
  [
    "hat_troupe_plumage_cavalier",
    "headwear_hat",
    "headwear_hat__wide_feather_hat__plume_cockade",
    "headwear_hat__wide_feather_hat",
    "hat_sunspire_velvet_cavalier",
    "dye_violet_amethyst",
    "#6c3d8e",
    "dye_camellia_blush",
    "#e5989b",
    "sterling_silver",
    "夜莺剧团孔雀翎大宽檐帽"
  ],
  [
    "hat_troupe_harlequin_velvet_cap",
    "headwear_hat",
    "headwear_hat__artisan_beret_cap",
    "headwear_hat__artisan_beret_cap",
    "hat_sunspire_chamberlain_beret",
    "dye_cochineal_scarlet",
    "#d63a2f",
    "dye_marigold_warm_yellow",
    "#eab308",
    "antique_brass",
    "吟游弄臣双色菱格软帽"
  ],
  [
    "hat_academy_astrolabe_spire_hat",
    "headwear_hat",
    "headwear_hat__artisan_beret_cap__tall_wizard_spire",
    "headwear_hat__artisan_beret_cap",
    "",
    "dye_woad_indigo",
    "#264b77",
    "dye_pearl_silver_grey",
    "#aeb5be",
    "sterling_silver",
    "星院观星导师银纹尖顶帽"
  ],
  [
    "hat_academy_novice_cowl",
    "headwear_hat",
    "headwear_hat__hood_cowl",
    "headwear_hat__hood_cowl",
    "",
    "dye_iris_twilight",
    "#54457f",
    "dye_lavender_lilac",
    "#9d84b7",
    "sterling_silver",
    "星院抄经生静思风帽"
  ],
  [
    "hat_common_bamboo_rain_kasa",
    "headwear_hat",
    "headwear_hat__straw_kasa",
    "headwear_hat__straw_kasa",
    "hat_elven_reed_mist_kasa",
    "dye_raw_flax_oat",
    "#cbb799",
    "dye_woad_indigo",
    "#264b77",
    "natural_bamboo_straw",
    "青篾油纸农家避雨斗笠"
  ],
  [
    "hat_common_patched_linen_hood",
    "headwear_hat",
    "headwear_hat__hood_cowl__patchwork_wear",
    "headwear_hat__hood_cowl",
    "",
    "dye_oak_bark_tan",
    "#8c623f",
    "dye_raw_flax_oat",
    "#cbb799",
    "forged_iron",
    "风霜行客粗麻补丁兜帽"
  ],
  [
    "hat_common_baker_flat_cap",
    "headwear_hat",
    "headwear_hat__artisan_beret_cap",
    "headwear_hat__artisan_beret_cap",
    "hat_sunspire_chamberlain_beret",
    "dye_chestnut_umber",
    "#633d28",
    "dye_raw_flax_oat",
    "#cbb799",
    "forged_iron",
    "麦香坊市亚麻报童扁帽"
  ],
  [
    "face_sunspire_noble_gold_monocle",
    "face_accessory",
    "face_accessory__gold_monocle",
    "face_accessory__gold_monocle",
    "",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "dye_marigold_warm_yellow",
    "#eab308",
    "antique_brass",
    "王都鉴宝金丝垂链单片镜"
  ],
  [
    "face_sunspire_opera_gilded_mask",
    "face_accessory",
    "face_accessory__masquerade_half_mask",
    "face_accessory__masquerade_half_mask",
    "",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "antique_brass",
    "晨辉歌剧夜宴金纹半面具"
  ],
  [
    "face_sunspire_ruby_drop_earring",
    "face_accessory",
    "face_accessory__asymmetric_ear_pendant",
    "face_accessory__asymmetric_ear_pendant",
    "",
    "dye_pomegranate_ruby",
    "#7c1d2b",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "antique_brass",
    "绯红石榴石金托单边耳坠"
  ],
  [
    "face_elven_dewdrop_leaf_earring",
    "face_accessory",
    "face_accessory__asymmetric_ear_pendant",
    "face_accessory__asymmetric_ear_pendant",
    "face_sunspire_ruby_drop_earring",
    "dye_malachite_emerald",
    "#1f8a5b",
    "dye_bamboo_celadon",
    "#8ab07c",
    "celadon_jade_gold",
    "翠叶晨露翡翠单边耳坠"
  ],
  [
    "face_elven_mist_silk_veil",
    "face_accessory",
    "face_accessory__silk_face_veil",
    "face_accessory__silk_face_veil",
    "",
    "dye_bamboo_celadon",
    "#8ab07c",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "sterling_silver",
    "林雾蝉翼轻纱护颜面罩"
  ],
  [
    "face_dwarf_furnace_brass_goggles",
    "face_accessory",
    "face_accessory__windproof_goggles",
    "face_accessory__windproof_goggles",
    "",
    "dye_walnut_deep_brown",
    "#4d3323",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "warm_copper",
    "铜砧熔炉防溅黄铜护目镜"
  ],
  [
    "face_dwarf_appraiser_loupe_monocle",
    "face_accessory",
    "face_accessory__gold_monocle",
    "face_accessory__gold_monocle",
    "face_sunspire_noble_gold_monocle",
    "dye_amber_beeswax",
    "#d99b38",
    "dye_ochre_terracotta",
    "#c2592b",
    "warm_copper",
    "矿脉鉴晶精铜放大单片镜"
  ],
  [
    "face_maritime_squall_salt_goggles",
    "face_accessory",
    "face_accessory__windproof_goggles",
    "face_accessory__windproof_goggles",
    "face_dwarf_furnace_brass_goggles",
    "dye_deep_sea_navy",
    "#16263d",
    "dye_amber_beeswax",
    "#d99b38",
    "antique_brass",
    "白鸥破浪防盐雾皮框风镜"
  ],
  [
    "face_maritime_pearl_compass_earring",
    "face_accessory",
    "face_accessory__asymmetric_ear_pendant",
    "face_accessory__asymmetric_ear_pendant",
    "face_sunspire_ruby_drop_earring",
    "dye_glacier_ice_cyan",
    "#a8d0db",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "antique_brass",
    "南洋海珠金锚单边耳环"
  ],
  [
    "face_nomad_sandstorm_veil",
    "face_accessory",
    "face_accessory__silk_face_veil",
    "face_accessory__silk_face_veil",
    "face_elven_mist_silk_veil",
    "dye_ochre_terracotta",
    "#c2592b",
    "dye_marigold_warm_yellow",
    "#eab308",
    "warm_copper",
    "敕勒瀚海防风刺绣面纱"
  ],
  [
    "face_nomad_falconer_turquoise_earring",
    "face_accessory",
    "face_accessory__asymmetric_ear_pendant",
    "face_accessory__asymmetric_ear_pendant",
    "face_sunspire_ruby_drop_earring",
    "dye_verdigris_mint",
    "#48a999",
    "dye_gentian_sky_azure",
    "#4a8ec2",
    "sterling_silver",
    "苍狼绿松石银羽耳坠"
  ],
  [
    "face_nomad_glacier_snow_goggles",
    "face_accessory",
    "face_accessory__windproof_goggles",
    "face_accessory__windproof_goggles",
    "face_dwarf_furnace_brass_goggles",
    "dye_chestnut_umber",
    "#633d28",
    "dye_raw_flax_oat",
    "#cbb799",
    "forged_iron",
    "雪山牦皮防雪盲细缝护镜"
  ],
  [
    "face_troupe_phantom_velvet_mask",
    "face_accessory",
    "face_accessory__masquerade_half_mask",
    "face_accessory__masquerade_half_mask",
    "face_sunspire_opera_gilded_mask",
    "dye_violet_amethyst",
    "#6c3d8e",
    "dye_sunflower_lemon",
    "#f3cf55",
    "sterling_silver",
    "假面剧团紫羽半脸戏剧面具"
  ],
  [
    "face_troupe_rose_lace_veil",
    "face_accessory",
    "face_accessory__silk_face_veil",
    "face_accessory__silk_face_veil",
    "face_elven_mist_silk_veil",
    "dye_camellia_blush",
    "#e5989b",
    "dye_wild_rose_coral",
    "#d86c70",
    "antique_brass",
    "蔷薇歌姬金缕薄纱面帘"
  ],
  [
    "face_academy_silver_round_glasses",
    "face_accessory",
    "face_accessory__round_scholar_glasses",
    "face_accessory__round_scholar_glasses",
    "",
    "dye_pearl_silver_grey",
    "#aeb5be",
    "dye_woad_indigo",
    "#264b77",
    "sterling_silver",
    "星院典籍官银丝圆框眼镜"
  ],
  [
    "face_academy_astrolabe_monocle",
    "face_accessory",
    "face_accessory__gold_monocle",
    "face_accessory__gold_monocle",
    "face_sunspire_noble_gold_monocle",
    "dye_iris_twilight",
    "#54457f",
    "dye_pearl_silver_grey",
    "#aeb5be",
    "sterling_silver",
    "十九石星轨刻度单片金镜"
  ],
  [
    "face_academy_alchemist_fume_goggles",
    "face_accessory",
    "face_accessory__windproof_goggles",
    "face_accessory__windproof_goggles",
    "face_dwarf_furnace_brass_goggles",
    "dye_mulberry_plum",
    "#4a2346",
    "dye_pearl_silver_grey",
    "#aeb5be",
    "sterling_silver",
    "炼金蒸馏室耐酸琉璃护镜"
  ],
  [
    "face_common_tortoiseshell_glasses",
    "face_accessory",
    "face_accessory__round_scholar_glasses",
    "face_accessory__round_scholar_glasses",
    "face_academy_silver_round_glasses",
    "dye_walnut_deep_brown",
    "#4d3323",
    "dye_amber_beeswax",
    "#d99b38",
    "antique_brass",
    "老账房玳瑁铜框圆眼镜"
  ],
  [
    "face_common_linen_dust_kerchief",
    "face_accessory",
    "face_accessory__silk_face_veil__patchwork_wear",
    "face_accessory__silk_face_veil",
    "",
    "dye_raw_flax_oat",
    "#cbb799",
    "dye_slate_ash_charcoal",
    "#4c525a",
    "forged_iron",
    "行商驿路防尘粗麻面巾"
  ],
  [
    "face_common_copper_hoop_earring",
    "face_accessory",
    "face_accessory__asymmetric_ear_pendant",
    "face_accessory__asymmetric_ear_pendant",
    "face_sunspire_ruby_drop_earring",
    "dye_autumn_maple_rust",
    "#9e3f24",
    "dye_amber_beeswax",
    "#d99b38",
    "warm_copper",
    "水手市井红铜小圆耳环"
  ],
  [
    "upper_sunspire_velvet_tailcoat",
    "upper_outfit",
    "upper_outfit__tailcoat__stand_collar_pleats",
    "upper_outfit__tailcoat",
    "",
    "dye_lapis_royal_blue",
    "#1d3f8a",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "antique_brass",
    "晨辉宫廷丝绒金滚边燕尾礼服"
  ],
  [
    "upper_sunspire_duelist_doublet",
    "upper_outfit",
    "upper_outfit__doublet__stand_collar_pleats",
    "upper_outfit__doublet",
    "",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "dye_pomegranate_ruby",
    "#7c1d2b",
    "antique_brass",
    "王都剑术名门立领束腰礼袄"
  ],
  [
    "upper_sunspire_crimson_court_vest",
    "upper_outfit",
    "upper_outfit__doublet",
    "upper_outfit__doublet",
    "",
    "dye_pomegranate_ruby",
    "#7c1d2b",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "antique_brass",
    "绯绒鎏金排扣贵族马甲衫"
  ],
  [
    "upper_elven_leafvein_embroidered_tunic",
    "upper_outfit",
    "upper_outfit__tunic__cross_lacing",
    "upper_outfit__tunic",
    "",
    "dye_malachite_emerald",
    "#1f8a5b",
    "dye_bamboo_celadon",
    "#8ab07c",
    "celadon_jade_gold",
    "翠枝叶脉银线刺绣收腰短袄"
  ],
  [
    "upper_elven_warden_capelet_coat",
    "upper_outfit",
    "upper_outfit__hunter_capelet_jacket",
    "upper_outfit__hunter_capelet_jacket",
    "",
    "dye_pine_needle_forest",
    "#234832",
    "dye_moss_olive",
    "#616f39",
    "sterling_silver",
    "古树守林人苔绿披肩猎装"
  ],
  [
    "upper_dwarf_master_smith_apron",
    "upper_outfit",
    "upper_outfit__apron_vest",
    "upper_outfit__apron_vest",
    "",
    "dye_walnut_deep_brown",
    "#4d3323",
    "dye_raw_flax_oat",
    "#cbb799",
    "warm_copper",
    "铜砧宗师厚牛皮铆钉铁匠围裙衫"
  ],
  [
    "upper_dwarf_guildhall_banquet_doublet",
    "upper_outfit",
    "upper_outfit__doublet__fur_collar_trim",
    "upper_outfit__doublet",
    "",
    "dye_pomegranate_ruby",
    "#7c1d2b",
    "dye_amber_beeswax",
    "#d99b38",
    "warm_copper",
    "铜砧石厅宴会金扣重锦礼袄"
  ],
  [
    "upper_maritime_captain_tailcoat",
    "upper_outfit",
    "upper_outfit__tailcoat__stand_collar_pleats",
    "upper_outfit__tailcoat",
    "upper_sunspire_velvet_tailcoat",
    "dye_deep_sea_navy",
    "#16263d",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "antique_brass",
    "白鸥远洋船长双排铜扣航海礼服"
  ],
  [
    "upper_maritime_sailor_striped_shirt",
    "upper_outfit",
    "upper_outfit__sailor_striped_smock",
    "upper_outfit__sailor_striped_smock",
    "",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "dye_woad_indigo",
    "#264b77",
    "antique_brass",
    "海港水手蓝白横条纹海魂短衫"
  ],
  [
    "upper_maritime_squall_capelet_reefer",
    "upper_outfit",
    "upper_outfit__hunter_capelet_jacket",
    "upper_outfit__hunter_capelet_jacket",
    "upper_elven_warden_capelet_coat",
    "dye_slate_ash_charcoal",
    "#4c525a",
    "dye_hydrangea_mist_blue",
    "#7b9bb8",
    "forged_iron",
    "怒涛甲板防风油布披肩短大衣"
  ],
  [
    "upper_nomad_sable_collar_deel",
    "upper_outfit",
    "upper_outfit__tunic__fur_collar_trim",
    "upper_outfit__tunic",
    "",
    "dye_ochre_terracotta",
    "#c2592b",
    "dye_walnut_deep_brown",
    "#4d3323",
    "warm_copper",
    "敕勒貂毛翻领云纹织锦骑射袍"
  ],
  [
    "upper_nomad_steppe_falconer_jacket",
    "upper_outfit",
    "upper_outfit__hunter_capelet_jacket__cross_lacing_fur_collar_trim",
    "upper_outfit__hunter_capelet_jacket",
    "",
    "dye_gentian_sky_azure",
    "#4a8ec2",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "sterling_silver",
    "苍原训鹰人羊绒滚边皮夹克"
  ],
  [
    "upper_troupe_troubadour_tailcoat",
    "upper_outfit",
    "upper_outfit__tailcoat__stand_collar_pleats",
    "upper_outfit__tailcoat",
    "upper_sunspire_velvet_tailcoat",
    "dye_violet_amethyst",
    "#6c3d8e",
    "dye_sunflower_lemon",
    "#f3cf55",
    "sterling_silver",
    "吟游首席紫丝绒金绶燕尾华服"
  ],
  [
    "upper_troupe_acrobat_slashed_doublet",
    "upper_outfit",
    "upper_outfit__doublet__cross_lacing",
    "upper_outfit__doublet",
    "",
    "dye_wild_rose_coral",
    "#d86c70",
    "dye_safflower_peach",
    "#ec8f6a",
    "antique_brass",
    "剧团剑舞者绯杏拼色灯笼袖短袄"
  ],
  [
    "upper_academy_star_uniform_tunic",
    "upper_outfit",
    "upper_outfit__doublet__stand_collar_pleats",
    "upper_outfit__doublet",
    "upper_sunspire_duelist_doublet",
    "dye_woad_indigo",
    "#264b77",
    "dye_pearl_silver_grey",
    "#aeb5be",
    "sterling_silver",
    "星院高阶学徒银星立领制服上衣"
  ],
  [
    "upper_academy_herbology_capelet_smock",
    "upper_outfit",
    "upper_outfit__hunter_capelet_jacket",
    "upper_outfit__hunter_capelet_jacket",
    "upper_elven_warden_capelet_coat",
    "dye_lavender_lilac",
    "#9d84b7",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "sterling_silver",
    "星院草药学温室披肩实验袍衫"
  ],
  [
    "upper_common_tavern_bartender_vest",
    "upper_outfit",
    "upper_outfit__apron_vest",
    "upper_outfit__apron_vest",
    "upper_dwarf_master_smith_apron",
    "dye_mulberry_plum",
    "#4a2346",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "antique_brass",
    "临河酒保白衬卷袖亚麻马甲"
  ],
  [
    "upper_common_patchwork_hemp_smock",
    "upper_outfit",
    "upper_outfit__coarse_patched_shirt__patchwork_wear",
    "upper_outfit__coarse_patched_shirt",
    "",
    "dye_raw_flax_oat",
    "#cbb799",
    "dye_oak_bark_tan",
    "#8c623f",
    "forged_iron",
    "市井风霜粗麻双补丁短褐"
  ],
  [
    "upper_common_ranger_leather_capelet",
    "upper_outfit",
    "upper_outfit__hunter_capelet_jacket__cross_lacing",
    "upper_outfit__hunter_capelet_jacket",
    "",
    "dye_chestnut_umber",
    "#633d28",
    "dye_mugwort_sage",
    "#6d8b6a",
    "forged_iron",
    "驿路猎户防雨披肩粗呢夹克"
  ],
  [
    "upper_common_weathered_ronin_tunic",
    "upper_outfit",
    "upper_outfit__coarse_patched_shirt__cross_lacing_patchwork_wear",
    "upper_outfit__coarse_patched_shirt",
    "",
    "dye_slate_ash_charcoal",
    "#4c525a",
    "dye_raw_flax_oat",
    "#cbb799",
    "forged_iron",
    "落魄浪人褪色卷袖旧麻衣"
  ],
  [
    "lower_sunspire_court_riding_breeches",
    "lower_outfit",
    "lower_outfit__breeches",
    "lower_outfit__breeches",
    "",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "antique_brass",
    "晨辉皇家骑士金线修身马裤"
  ],
  [
    "lower_sunspire_velvet_pleated_skirt",
    "lower_outfit",
    "lower_outfit__pleated_skirt",
    "lower_outfit__pleated_skirt",
    "",
    "dye_lapis_royal_blue",
    "#1d3f8a",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "antique_brass",
    "王都舞会丝绒鎏金百褶长裙"
  ],
  [
    "lower_elven_glade_pleated_skirt",
    "lower_outfit",
    "lower_outfit__pleated_skirt",
    "lower_outfit__pleated_skirt",
    "lower_sunspire_velvet_pleated_skirt",
    "dye_bamboo_celadon",
    "#8ab07c",
    "dye_malachite_emerald",
    "#1f8a5b",
    "celadon_jade_gold",
    "翠枝花语林间百褶垂摆长裙"
  ],
  [
    "lower_elven_strider_breeches",
    "lower_outfit",
    "lower_outfit__breeches__cross_lacing",
    "lower_outfit__breeches",
    "",
    "dye_moss_olive",
    "#616f39",
    "dye_pine_needle_forest",
    "#234832",
    "sterling_silver",
    "林冠踏叶修身鹿绒猎裤"
  ],
  [
    "lower_elven_lily_wrap_culottes",
    "lower_outfit",
    "lower_outfit__sailor_wide_trousers",
    "lower_outfit__sailor_wide_trousers",
    "",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "dye_verdigris_mint",
    "#48a999",
    "celadon_jade_gold",
    "灵泉白睡莲宽摆行吟裙裤"
  ],
  [
    "lower_dwarf_forge_kneepad_trousers",
    "lower_outfit",
    "lower_outfit__work_kneepad_pants",
    "lower_outfit__work_kneepad_pants",
    "",
    "dye_slate_ash_charcoal",
    "#4c525a",
    "dye_amber_beeswax",
    "#d99b38",
    "warm_copper",
    "铜砧锻炉铆皮护膝重工装裤"
  ],
  [
    "lower_dwarf_thane_pleated_kilt",
    "lower_outfit",
    "lower_outfit__pleated_skirt",
    "lower_outfit__pleated_skirt",
    "lower_sunspire_velvet_pleated_skirt",
    "dye_pomegranate_ruby",
    "#7c1d2b",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "warm_copper",
    "铜砧氏族回纹重呢百褶战裙"
  ],
  [
    "lower_maritime_sailor_wide_pants",
    "lower_outfit",
    "lower_outfit__sailor_wide_trousers",
    "lower_outfit__sailor_wide_trousers",
    "lower_elven_lily_wrap_culottes",
    "dye_deep_sea_navy",
    "#16263d",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "antique_brass",
    "白鸥甲板水手排扣宽腿裤"
  ],
  [
    "lower_maritime_captain_breeches",
    "lower_outfit",
    "lower_outfit__breeches",
    "lower_outfit__breeches",
    "lower_sunspire_court_riding_breeches",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "dye_deep_sea_navy",
    "#16263d",
    "antique_brass",
    "远洋舰长白帆修身礼装马裤"
  ],
  [
    "lower_maritime_dockwright_kneepad_pants",
    "lower_outfit",
    "lower_outfit__work_kneepad_pants",
    "lower_outfit__work_kneepad_pants",
    "lower_dwarf_forge_kneepad_trousers",
    "dye_woad_indigo",
    "#264b77",
    "dye_oak_bark_tan",
    "#8c623f",
    "forged_iron",
    "船坞修船匠防沥青护膝帆布裤"
  ],
  [
    "lower_nomad_suede_riding_chaps",
    "lower_outfit",
    "lower_outfit__nomad_riding_chaps",
    "lower_outfit__nomad_riding_chaps",
    "",
    "dye_walnut_deep_brown",
    "#4d3323",
    "dye_ochre_terracotta",
    "#c2592b",
    "warm_copper",
    "敕勒草原麂皮内衬骑射靴裤"
  ],
  [
    "lower_nomad_festival_pleated_skirt",
    "lower_outfit",
    "lower_outfit__pleated_skirt",
    "lower_outfit__pleated_skirt",
    "lower_sunspire_velvet_pleated_skirt",
    "dye_gentian_sky_azure",
    "#4a8ec2",
    "dye_cochineal_scarlet",
    "#d63a2f",
    "sterling_silver",
    "那达慕彩云滚边旋舞百褶裙"
  ],
  [
    "lower_troupe_stage_striped_breeches",
    "lower_outfit",
    "lower_outfit__breeches",
    "lower_outfit__breeches",
    "lower_sunspire_court_riding_breeches",
    "dye_violet_amethyst",
    "#6c3d8e",
    "dye_camellia_blush",
    "#e5989b",
    "sterling_silver",
    "吟游剧团竖纹丝绸紧身马裤"
  ],
  [
    "lower_troupe_dancer_layered_skirt",
    "lower_outfit",
    "lower_outfit__pleated_skirt",
    "lower_outfit__pleated_skirt",
    "lower_sunspire_velvet_pleated_skirt",
    "dye_camellia_blush",
    "#e5989b",
    "dye_wild_rose_coral",
    "#d86c70",
    "antique_brass",
    "巡演舞娘山茶绯粉千褶长裙"
  ],
  [
    "lower_academy_pleated_uniform_skirt",
    "lower_outfit",
    "lower_outfit__pleated_skirt",
    "lower_outfit__pleated_skirt",
    "lower_sunspire_velvet_pleated_skirt",
    "dye_woad_indigo",
    "#264b77",
    "dye_pearl_silver_grey",
    "#aeb5be",
    "sterling_silver",
    "星院学园靛青银边百褶制服裙"
  ],
  [
    "lower_academy_scholar_tailored_slacks",
    "lower_outfit",
    "lower_outfit__breeches",
    "lower_outfit__breeches",
    "lower_sunspire_court_riding_breeches",
    "dye_obsidian_pitch_black",
    "#1c1e24",
    "dye_pearl_silver_grey",
    "#aeb5be",
    "sterling_silver",
    "星院讲席学者笔挺修身长裤"
  ],
  [
    "lower_common_patched_rolled_hemp_pants",
    "lower_outfit",
    "lower_outfit__ragged_rolled_linen_pants__patchwork_wear",
    "lower_outfit__ragged_rolled_linen_pants",
    "",
    "dye_raw_flax_oat",
    "#cbb799",
    "dye_chestnut_umber",
    "#633d28",
    "forged_iron",
    "破旧卷边草绳系腰粗麻裤"
  ],
  [
    "lower_common_carpenter_kneepad_pants",
    "lower_outfit",
    "lower_outfit__work_kneepad_pants",
    "lower_outfit__work_kneepad_pants",
    "lower_dwarf_forge_kneepad_trousers",
    "dye_oak_bark_tan",
    "#8c623f",
    "dye_walnut_deep_brown",
    "#4d3323",
    "forged_iron",
    "市井木匠厚帆布护膝工装裤"
  ],
  [
    "lower_common_country_linen_skirt",
    "lower_outfit",
    "lower_outfit__pleated_skirt",
    "lower_outfit__pleated_skirt",
    "lower_sunspire_velvet_pleated_skirt",
    "dye_hydrangea_mist_blue",
    "#7b9bb8",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "natural_bamboo_straw",
    "田园农庄碎花滚边亚麻长裙"
  ],
  [
    "lower_common_mudstained_wayfarer_pants",
    "lower_outfit",
    "lower_outfit__ragged_rolled_linen_pants__patchwork_wear",
    "lower_outfit__ragged_rolled_linen_pants",
    "lower_common_patched_rolled_hemp_pants",
    "dye_slate_ash_charcoal",
    "#4c525a",
    "dye_oak_bark_tan",
    "#8c623f",
    "forged_iron",
    "泥泞古道补丁挽腿行脚裤"
  ],
  [
    "shoe_sunspire_cavalier_riding_boots",
    "footwear_shoes",
    "footwear_shoes__cavalier_cuffed_boots__fur_collar_trim",
    "footwear_shoes__cavalier_cuffed_boots",
    "",
    "dye_walnut_deep_brown",
    "#4d3323",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "antique_brass",
    "晨辉皇家金马刺翻毛长筒马靴"
  ],
  [
    "shoe_sunspire_court_buckle_brogues",
    "footwear_shoes",
    "footwear_shoes__brogue_dress_shoes",
    "footwear_shoes__brogue_dress_shoes",
    "",
    "dye_obsidian_pitch_black",
    "#1c1e24",
    "dye_pomegranate_ruby",
    "#7c1d2b",
    "antique_brass",
    "王都宫廷金扣雕花漆皮礼鞋"
  ],
  [
    "shoe_elven_deerskin_leaf_boots",
    "footwear_shoes",
    "footwear_shoes__deerskin_ankle_boots__cross_lacing",
    "footwear_shoes__deerskin_ankle_boots",
    "",
    "dye_pine_needle_forest",
    "#234832",
    "dye_bamboo_celadon",
    "#8ab07c",
    "celadon_jade_gold",
    "翠枝无声踏苔轻便鹿皮短靴"
  ],
  [
    "shoe_elven_vine_woven_sandals",
    "footwear_shoes",
    "footwear_shoes__woven_straw_sandals",
    "footwear_shoes__woven_straw_sandals",
    "",
    "dye_malachite_emerald",
    "#1f8a5b",
    "dye_sunflower_lemon",
    "#f3cf55",
    "natural_bamboo_straw",
    "灵泉青藤绑带轻语凉鞋"
  ],
  [
    "shoe_dwarf_steeltoe_riveted_boots",
    "footwear_shoes",
    "footwear_shoes__riveted_artisan_boots",
    "footwear_shoes__riveted_artisan_boots",
    "",
    "dye_chestnut_umber",
    "#633d28",
    "dye_amber_beeswax",
    "#d99b38",
    "warm_copper",
    "铜砧包钢头双排铆钉工匠重靴"
  ],
  [
    "shoe_dwarf_guildmaster_brogues",
    "footwear_shoes",
    "footwear_shoes__brogue_dress_shoes",
    "footwear_shoes__brogue_dress_shoes",
    "shoe_sunspire_court_buckle_brogues",
    "dye_pomegranate_ruby",
    "#7c1d2b",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "warm_copper",
    "铜砧商会金铜方扣厚底礼鞋"
  ],
  [
    "shoe_maritime_captain_cuffed_sea_boots",
    "footwear_shoes",
    "footwear_shoes__cavalier_cuffed_boots",
    "footwear_shoes__cavalier_cuffed_boots",
    "",
    "dye_obsidian_pitch_black",
    "#1c1e24",
    "dye_deep_sea_navy",
    "#16263d",
    "antique_brass",
    "白鸥船长防浪翻口牛皮高筒靴"
  ],
  [
    "shoe_maritime_deckhand_rope_sandals",
    "footwear_shoes",
    "footwear_shoes__woven_straw_sandals",
    "footwear_shoes__woven_straw_sandals",
    "shoe_elven_vine_woven_sandals",
    "dye_woad_indigo",
    "#264b77",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "natural_bamboo_straw",
    "港湾水手防滑麻绳草编甲板鞋"
  ],
  [
    "shoe_maritime_harbor_riveted_waders",
    "footwear_shoes",
    "footwear_shoes__riveted_artisan_boots",
    "footwear_shoes__riveted_artisan_boots",
    "shoe_dwarf_steeltoe_riveted_boots",
    "dye_slate_ash_charcoal",
    "#4c525a",
    "dye_hydrangea_mist_blue",
    "#7b9bb8",
    "antique_brass",
    "船坞涉水铆铜厚油皮短靴"
  ],
  [
    "shoe_nomad_felt_lined_riding_boots",
    "footwear_shoes",
    "footwear_shoes__cavalier_cuffed_boots__fur_collar_trim",
    "footwear_shoes__cavalier_cuffed_boots",
    "shoe_sunspire_cavalier_riding_boots",
    "dye_ochre_terracotta",
    "#c2592b",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "warm_copper",
    "敕勒毛毡内衬云头翘尖马靴"
  ],
  [
    "shoe_nomad_steppe_suede_ankle_boots",
    "footwear_shoes",
    "footwear_shoes__deerskin_ankle_boots",
    "footwear_shoes__deerskin_ankle_boots",
    "",
    "dye_oak_bark_tan",
    "#8c623f",
    "dye_gentian_sky_azure",
    "#4a8ec2",
    "sterling_silver",
    "草原牧人轻软羊皮系带短靴"
  ],
  [
    "shoe_troupe_velvet_ribbon_brogues",
    "footwear_shoes",
    "footwear_shoes__brogue_dress_shoes",
    "footwear_shoes__brogue_dress_shoes",
    "shoe_sunspire_court_buckle_brogues",
    "dye_violet_amethyst",
    "#6c3d8e",
    "dye_camellia_blush",
    "#e5989b",
    "sterling_silver",
    "吟游剧团丝绒银扣舞台舞鞋"
  ],
  [
    "shoe_troupe_fencer_cuffed_boots",
    "footwear_shoes",
    "footwear_shoes__cavalier_cuffed_boots",
    "footwear_shoes__cavalier_cuffed_boots",
    "shoe_maritime_captain_cuffed_sea_boots",
    "dye_cochineal_scarlet",
    "#d63a2f",
    "dye_sunflower_lemon",
    "#f3cf55",
    "antique_brass",
    "剧团剑伶绯红翻檐轻骑长靴"
  ],
  [
    "shoe_academy_silver_buckle_loafers",
    "footwear_shoes",
    "footwear_shoes__brogue_dress_shoes",
    "footwear_shoes__brogue_dress_shoes",
    "shoe_sunspire_court_buckle_brogues",
    "dye_obsidian_pitch_black",
    "#1c1e24",
    "dye_pearl_silver_grey",
    "#aeb5be",
    "sterling_silver",
    "星院学园银扣黑革制服礼鞋"
  ],
  [
    "shoe_academy_field_expedition_boots",
    "footwear_shoes",
    "footwear_shoes__deerskin_ankle_boots__cross_lacing",
    "footwear_shoes__deerskin_ankle_boots",
    "shoe_elven_deerskin_leaf_boots",
    "dye_woad_indigo",
    "#264b77",
    "dye_lavender_lilac",
    "#9d84b7",
    "sterling_silver",
    "星院遗迹考察绑带防滑短靴"
  ],
  [
    "shoe_common_straw_wayfarer_sandals",
    "footwear_shoes",
    "footwear_shoes__woven_straw_sandals",
    "footwear_shoes__woven_straw_sandals",
    "shoe_elven_vine_woven_sandals",
    "dye_raw_flax_oat",
    "#cbb799",
    "dye_madder_crimson",
    "#b8292f",
    "natural_bamboo_straw",
    "稻草细编行脚麻耳草凉鞋"
  ],
  [
    "shoe_common_deerskin_walker_boots",
    "footwear_shoes",
    "footwear_shoes__deerskin_ankle_boots__cross_lacing",
    "footwear_shoes__deerskin_ankle_boots",
    "shoe_elven_deerskin_leaf_boots",
    "dye_oak_bark_tan",
    "#8c623f",
    "dye_raw_flax_oat",
    "#cbb799",
    "forged_iron",
    "旅途风霜软底鹿皮行路短靴"
  ],
  [
    "shoe_common_mason_hobnail_boots",
    "footwear_shoes",
    "footwear_shoes__riveted_artisan_boots",
    "footwear_shoes__riveted_artisan_boots",
    "shoe_dwarf_steeltoe_riveted_boots",
    "dye_walnut_deep_brown",
    "#4d3323",
    "dye_slate_ash_charcoal",
    "#4c525a",
    "forged_iron",
    "石匠铁掌铆钉耐摩重工靴"
  ],
  [
    "shoe_common_patched_canvas_shoes",
    "footwear_shoes",
    "footwear_shoes__deerskin_ankle_boots__patchwork_wear",
    "footwear_shoes__deerskin_ankle_boots",
    "",
    "dye_mugwort_sage",
    "#6d8b6a",
    "dye_raw_flax_oat",
    "#cbb799",
    "natural_bamboo_straw",
    "市井补丁布帮粗麻便鞋"
  ],
  [
    "shoe_common_merchant_clean_brogues",
    "footwear_shoes",
    "footwear_shoes__brogue_dress_shoes",
    "footwear_shoes__brogue_dress_shoes",
    "shoe_sunspire_court_buckle_brogues",
    "dye_chestnut_umber",
    "#633d28",
    "dye_amber_beeswax",
    "#d99b38",
    "antique_brass",
    "街坊掌柜擦亮铜扣体面皮鞋"
  ],
  [
    "cloak_sunspire_heraldic_swallowtail",
    "cloak_backpiece",
    "cloak_backpiece__swallowtail_dress_cape",
    "cloak_backpiece__swallowtail_dress_cape",
    "",
    "dye_lapis_royal_blue",
    "#1d3f8a",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "antique_brass",
    "晨辉王廷金绶双燕尾礼服披风"
  ],
  [
    "cloak_sunspire_ermine_winter_greatcape",
    "cloak_backpiece",
    "cloak_backpiece__fur_collared_greatcoat_cape__fur_collar_trim",
    "cloak_backpiece__fur_collared_greatcoat_cape",
    "",
    "dye_pomegranate_ruby",
    "#7c1d2b",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "antique_brass",
    "王都白鼬毛领御寒丝绒大氅"
  ],
  [
    "cloak_elven_leaf_mantle_short_cloak",
    "cloak_backpiece",
    "cloak_backpiece__short_travel_cloak",
    "cloak_backpiece__short_travel_cloak",
    "",
    "dye_malachite_emerald",
    "#1f8a5b",
    "dye_bamboo_celadon",
    "#8ab07c",
    "celadon_jade_gold",
    "翠枝银叶胸针林间轻行短斗篷"
  ],
  [
    "cloak_elven_apothecary_herb_basket",
    "cloak_backpiece",
    "cloak_backpiece__herbalist_bamboo_basket",
    "cloak_backpiece__herbalist_bamboo_basket",
    "",
    "dye_bamboo_celadon",
    "#8ab07c",
    "dye_marigold_warm_yellow",
    "#eab308",
    "natural_bamboo_straw",
    "翠谷灵草师青竹藤编采药背篓"
  ],
  [
    "cloak_elven_moonlight_swallowtail",
    "cloak_backpiece",
    "cloak_backpiece__swallowtail_dress_cape",
    "cloak_backpiece__swallowtail_dress_cape",
    "cloak_sunspire_heraldic_swallowtail",
    "dye_glacier_ice_cyan",
    "#a8d0db",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "sterling_silver",
    "星月林冠蝉翼燕尾长披风"
  ],
  [
    "cloak_dwarf_bearfur_thane_greatcape",
    "cloak_backpiece",
    "cloak_backpiece__fur_collared_greatcoat_cape__fur_collar_trim",
    "cloak_backpiece__fur_collared_greatcoat_cape",
    "cloak_sunspire_ermine_winter_greatcape",
    "dye_walnut_deep_brown",
    "#4d3323",
    "dye_chestnut_umber",
    "#633d28",
    "warm_copper",
    "铜砧岩熊厚毛领金扣御寒大氅"
  ],
  [
    "cloak_dwarf_prospector_ore_basket",
    "cloak_backpiece",
    "cloak_backpiece__herbalist_bamboo_basket",
    "cloak_backpiece__herbalist_bamboo_basket",
    "cloak_elven_apothecary_herb_basket",
    "dye_ochre_terracotta",
    "#c2592b",
    "dye_amber_beeswax",
    "#d99b38",
    "warm_copper",
    "铜砧勘矿师铁箍竹篾矿石背篓"
  ],
  [
    "cloak_maritime_admiral_storm_cape",
    "cloak_backpiece",
    "cloak_backpiece__swallowtail_dress_cape",
    "cloak_backpiece__swallowtail_dress_cape",
    "cloak_sunspire_heraldic_swallowtail",
    "dye_deep_sea_navy",
    "#16263d",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "antique_brass",
    "白鸥舰队司令金锚双尾挡风披风"
  ],
  [
    "cloak_maritime_watch_short_oilcape",
    "cloak_backpiece",
    "cloak_backpiece__short_travel_cloak",
    "cloak_backpiece__short_travel_cloak",
    "cloak_elven_leaf_mantle_short_cloak",
    "dye_slate_ash_charcoal",
    "#4c525a",
    "dye_madder_crimson",
    "#b8292f",
    "forged_iron",
    "雾角瞭望手防雨油布短斗篷"
  ],
  [
    "cloak_nomad_wolffur_blizzard_greatcape",
    "cloak_backpiece",
    "cloak_backpiece__fur_collared_greatcoat_cape__fur_collar_trim",
    "cloak_backpiece__fur_collared_greatcoat_cape",
    "cloak_sunspire_ermine_winter_greatcape",
    "dye_ochre_terracotta",
    "#c2592b",
    "dye_raw_flax_oat",
    "#cbb799",
    "warm_copper",
    "敕勒苍狼毛领暴雪行军大氅"
  ],
  [
    "cloak_nomad_horseman_short_mantle",
    "cloak_backpiece",
    "cloak_backpiece__short_travel_cloak",
    "cloak_backpiece__short_travel_cloak",
    "cloak_elven_leaf_mantle_short_cloak",
    "dye_gentian_sky_azure",
    "#4a8ec2",
    "dye_marigold_warm_yellow",
    "#eab308",
    "sterling_silver",
    "草原轻骑云纹迎风短披肩"
  ],
  [
    "cloak_troupe_bard_lute_shawl",
    "cloak_backpiece",
    "cloak_backpiece__bard_lute_shawl",
    "cloak_backpiece__bard_lute_shawl",
    "",
    "dye_violet_amethyst",
    "#6c3d8e",
    "dye_sunflower_lemon",
    "#f3cf55",
    "antique_brass",
    "游吟诗人丝绒披肩与斜背鲁特琴囊"
  ],
  [
    "cloak_troupe_ballad_crimson_lute_cape",
    "cloak_backpiece",
    "cloak_backpiece__bard_lute_shawl",
    "cloak_backpiece__bard_lute_shawl",
    "cloak_troupe_bard_lute_shawl",
    "dye_cochineal_scarlet",
    "#d63a2f",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "sterling_silver",
    "绯红歌伶斜裁琴囊半边披风"
  ],
  [
    "cloak_academy_stargazer_swallowtail",
    "cloak_backpiece",
    "cloak_backpiece__swallowtail_dress_cape",
    "cloak_backpiece__swallowtail_dress_cape",
    "cloak_sunspire_heraldic_swallowtail",
    "dye_woad_indigo",
    "#264b77",
    "dye_pearl_silver_grey",
    "#aeb5be",
    "sterling_silver",
    "星院观星学士星轨刺绣燕尾斗篷"
  ],
  [
    "cloak_academy_prefect_short_cape",
    "cloak_backpiece",
    "cloak_backpiece__short_travel_cloak",
    "cloak_backpiece__short_travel_cloak",
    "cloak_elven_leaf_mantle_short_cloak",
    "dye_iris_twilight",
    "#54457f",
    "dye_lavender_lilac",
    "#9d84b7",
    "sterling_silver",
    "星院巡查生银扣制服短披风"
  ],
  [
    "cloak_common_herbalist_bamboo_creel",
    "cloak_backpiece",
    "cloak_backpiece__herbalist_bamboo_basket",
    "cloak_backpiece__herbalist_bamboo_basket",
    "cloak_elven_apothecary_herb_basket",
    "dye_mugwort_sage",
    "#6d8b6a",
    "dye_raw_flax_oat",
    "#cbb799",
    "natural_bamboo_straw",
    "山野采药人青竹背篓与粗布铺盖卷"
  ],
  [
    "cloak_common_wayfarer_short_cloak",
    "cloak_backpiece",
    "cloak_backpiece__short_travel_cloak",
    "cloak_backpiece__short_travel_cloak",
    "cloak_elven_leaf_mantle_short_cloak",
    "dye_oak_bark_tan",
    "#8c623f",
    "dye_chestnut_umber",
    "#633d28",
    "forged_iron",
    "旅人铜针扣挡尘羊毛短斗篷"
  ],
  [
    "cloak_common_patchwork_rain_poncho",
    "cloak_backpiece",
    "cloak_backpiece__patchwork_vagabond_mantle__patchwork_wear",
    "cloak_backpiece__patchwork_vagabond_mantle",
    "",
    "dye_slate_ash_charcoal",
    "#4c525a",
    "dye_raw_flax_oat",
    "#cbb799",
    "forged_iron",
    "风霜浪人打补丁旧油布披风"
  ],
  [
    "cloak_common_shepherd_fleece_greatcape",
    "cloak_backpiece",
    "cloak_backpiece__fur_collared_greatcoat_cape__fur_collar_trim",
    "cloak_backpiece__fur_collared_greatcoat_cape",
    "cloak_sunspire_ermine_winter_greatcape",
    "dye_raw_flax_oat",
    "#cbb799",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "natural_bamboo_straw",
    "高地牧羊人未漂厚羊毛御寒披氅"
  ],
  [
    "cloak_common_street_busker_lute_wrap",
    "cloak_backpiece",
    "cloak_backpiece__bard_lute_shawl__patchwork_wear",
    "cloak_backpiece__bard_lute_shawl",
    "",
    "dye_autumn_maple_rust",
    "#9e3f24",
    "dye_raw_flax_oat",
    "#cbb799",
    "natural_bamboo_straw",
    "街头卖艺少年旧木琴粗麻披肩"
  ],
  [
    "waist_sunspire_heraldic_brass_belt",
    "waist_ornament",
    "waist_ornament__brass_buckle_belt",
    "waist_ornament__brass_buckle_belt",
    "",
    "dye_pomegranate_ruby",
    "#7c1d2b",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "antique_brass",
    "晨辉狮纹雕花黄铜扣宽皮腰带"
  ],
  [
    "waist_sunspire_royal_jade_tassel",
    "waist_ornament",
    "waist_ornament__jade_tassel_pendant",
    "waist_ornament__jade_tassel_pendant",
    "",
    "dye_lapis_royal_blue",
    "#1d3f8a",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "celadon_jade_gold",
    "王廷白玉双穗礼剑佩饰"
  ],
  [
    "waist_elven_fragrant_herb_sachet",
    "waist_ornament",
    "waist_ornament__embroidered_sachet_pouch",
    "waist_ornament__embroidered_sachet_pouch",
    "",
    "dye_malachite_emerald",
    "#1f8a5b",
    "dye_sunflower_lemon",
    "#f3cf55",
    "celadon_jade_gold",
    "翠枝月瓣安神刺绣香囊荷包"
  ],
  [
    "waist_elven_celadon_jade_pendant",
    "waist_ornament",
    "waist_ornament__jade_tassel_pendant",
    "waist_ornament__jade_tassel_pendant",
    "waist_sunspire_royal_jade_tassel",
    "dye_bamboo_celadon",
    "#8ab07c",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "celadon_jade_gold",
    "古树青玉剑穗流苏腰佩"
  ],
  [
    "waist_dwarf_master_tool_holster",
    "waist_ornament",
    "waist_ornament__artisan_tool_holster",
    "waist_ornament__artisan_tool_holster",
    "",
    "dye_walnut_deep_brown",
    "#4d3323",
    "dye_amber_beeswax",
    "#d99b38",
    "warm_copper",
    "铜砧匠师挂钳铆铜工具腰带"
  ],
  [
    "waist_dwarf_darkale_pewter_flask",
    "waist_ornament",
    "waist_ornament__pewter_hip_flask",
    "waist_ornament__pewter_hip_flask",
    "",
    "dye_chestnut_umber",
    "#633d28",
    "dye_pomegranate_ruby",
    "#7c1d2b",
    "sterling_silver",
    "铜砧矮人烈麦酒锤纹锡酒壶挂带"
  ],
  [
    "waist_dwarf_gold_abacus_ledger_belt",
    "waist_ornament",
    "waist_ornament__shopkeeper_mini_abacus",
    "waist_ornament__shopkeeper_mini_abacus",
    "",
    "dye_pomegranate_ruby",
    "#7c1d2b",
    "dye_turmeric_dark_gold",
    "#c88a1e",
    "warm_copper",
    "铜砧金库掌柜红铜五珠小算盘腰挂"
  ],
  [
    "waist_maritime_anchor_buckle_belt",
    "waist_ornament",
    "waist_ornament__brass_buckle_belt",
    "waist_ornament__brass_buckle_belt",
    "waist_sunspire_heraldic_brass_belt",
    "dye_deep_sea_navy",
    "#16263d",
    "dye_bone_porcelain_ivory",
    "#efeae0",
    "antique_brass",
    "白鸥海锚黄铜方扣水手宽皮带"
  ],
  [
    "waist_maritime_rum_hip_flask",
    "waist_ornament",
    "waist_ornament__pewter_hip_flask",
    "waist_ornament__pewter_hip_flask",
    "waist_dwarf_darkale_pewter_flask",
    "dye_woad_indigo",
    "#264b77",
    "dye_madder_crimson",
    "#b8292f",
    "warm_copper",
    "远洋水手御寒朗姆铜扁壶腰带"
  ],
  [
    "waist_nomad_kumis_silver_flask",
    "waist_ornament",
    "waist_ornament__pewter_hip_flask",
    "waist_ornament__pewter_hip_flask",
    "waist_dwarf_darkale_pewter_flask",
    "dye_ochre_terracotta",
    "#c2592b",
    "dye_gentian_sky_azure",
    "#4a8ec2",
    "sterling_silver",
    "敕勒马奶酒银雕扁壶皮腰带"
  ],
  [
    "waist_nomad_steppe_spice_sachet",
    "waist_ornament",
    "waist_ornament__embroidered_sachet_pouch",
    "waist_ornament__embroidered_sachet_pouch",
    "waist_elven_fragrant_herb_sachet",
    "dye_gentian_sky_azure",
    "#4a8ec2",
    "dye_cochineal_scarlet",
    "#d63a2f",
    "warm_copper",
    "草原百里香流苏织锦荷包带"
  ],
  [
    "waist_troupe_rose_perfume_sachet",
    "waist_ornament",
    "waist_ornament__embroidered_sachet_pouch",
    "waist_ornament__embroidered_sachet_pouch",
    "waist_elven_fragrant_herb_sachet",
    "dye_camellia_blush",
    "#e5989b",
    "dye_violet_amethyst",
    "#6c3d8e",
    "antique_brass",
    "夜莺歌姬蔷薇香粉金线荷包"
  ],
  [
    "waist_troupe_duelist_sword_tassel",
    "waist_ornament",
    "waist_ornament__jade_tassel_pendant",
    "waist_ornament__jade_tassel_pendant",
    "waist_sunspire_royal_jade_tassel",
    "dye_violet_amethyst",
    "#6c3d8e",
    "dye_sunflower_lemon",
    "#f3cf55",
    "celadon_jade_gold",
    "剧团剑舞者紫金流苏玉佩腰绶"
  ],
  [
    "waist_academy_astrolabe_scroll_belt",
    "waist_ornament",
    "waist_ornament__brass_buckle_belt",
    "waist_ornament__brass_buckle_belt",
    "waist_sunspire_heraldic_brass_belt",
    "dye_woad_indigo",
    "#264b77",
    "dye_pearl_silver_grey",
    "#aeb5be",
    "sterling_silver",
    "星院学徒银星圆扣典籍挂带"
  ],
  [
    "waist_academy_alchemist_vial_holster",
    "waist_ornament",
    "waist_ornament__artisan_tool_holster",
    "waist_ornament__artisan_tool_holster",
    "waist_dwarf_master_tool_holster",
    "dye_mulberry_plum",
    "#4a2346",
    "dye_lavender_lilac",
    "#9d84b7",
    "sterling_silver",
    "星院药剂师多格试剂皮挂带"
  ],
  [
    "waist_common_shopkeeper_abacus_pendant",
    "waist_ornament",
    "waist_ornament__shopkeeper_mini_abacus",
    "waist_ornament__shopkeeper_mini_abacus",
    "waist_dwarf_gold_abacus_ledger_belt",
    "dye_walnut_deep_brown",
    "#4d3323",
    "dye_madder_crimson",
    "#b8292f",
    "antique_brass",
    "街坊掌柜黄杨木小算盘与账房钥匙挂件"
  ],
  [
    "waist_common_brass_buckle_leather_belt",
    "waist_ornament",
    "waist_ornament__brass_buckle_belt",
    "waist_ornament__brass_buckle_belt",
    "waist_sunspire_heraldic_brass_belt",
    "dye_oak_bark_tan",
    "#8c623f",
    "dye_amber_beeswax",
    "#d99b38",
    "antique_brass",
    "厚实牛皮黄铜方扣日常腰带"
  ],
  [
    "waist_common_mugwort_mosquito_sachet",
    "waist_ornament",
    "waist_ornament__embroidered_sachet_pouch",
    "waist_ornament__embroidered_sachet_pouch",
    "waist_elven_fragrant_herb_sachet",
    "dye_mugwort_sage",
    "#6d8b6a",
    "dye_madder_crimson",
    "#b8292f",
    "natural_bamboo_straw",
    "农家端午艾草驱虫粗布香囊"
  ],
  [
    "waist_common_wayfarer_tin_water_flask",
    "waist_ornament",
    "waist_ornament__pewter_hip_flask__patchwork_wear",
    "waist_ornament__pewter_hip_flask",
    "",
    "dye_raw_flax_oat",
    "#cbb799",
    "dye_slate_ash_charcoal",
    "#4c525a",
    "forged_iron",
    "驿路行客粗皮带挂锡水壶"
  ],
  [
    "waist_common_carpenter_plier_holster",
    "waist_ornament",
    "waist_ornament__artisan_tool_holster",
    "waist_ornament__artisan_tool_holster",
    "waist_dwarf_master_tool_holster",
    "dye_chestnut_umber",
    "#633d28",
    "dye_raw_flax_oat",
    "#cbb799",
    "forged_iron",
    "修屋木匠挂锤皮套腰带"
  ]
]);

const ATLAS_SUBPATH = 'art/atlas';

function resolveDefaultAtlasBaseUrl() {
  const rawBase =
    typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL
      ? String(import.meta.env.BASE_URL)
      : '/';
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  return `${normalizedBase}${ATLAS_SUBPATH}`;
}

function normalizeAtlasUrlForBase(rawUrl, atlasBaseUrl) {
  if (typeof rawUrl !== 'string') return rawUrl;
  const trimmed = rawUrl.startsWith('/') ? rawUrl.slice(1) : rawUrl;
  if (!rawUrl.startsWith('/') || !trimmed.startsWith(`${ATLAS_SUBPATH}/`)) {
    return rawUrl;
  }
  const cleanBase = String(atlasBaseUrl || resolveDefaultAtlasBaseUrl()).replace(/\/+$/, '');
  return `${cleanBase}/${trimmed.slice(ATLAS_SUBPATH.length + 1)}`;
}

function normalizeManifestPageUrls(manifest, atlasBaseUrl) {
  if (!manifest || typeof manifest !== 'object' || !manifest.pages) {
    return manifest;
  }
  const cleanBase = String(atlasBaseUrl || resolveDefaultAtlasBaseUrl()).replace(/\/+$/, '');
  if (cleanBase === `/${ATLAS_SUBPATH}`) {
    return manifest;
  }
  const pages = {};
  for (const [pid, page] of Object.entries(manifest.pages)) {
    if (!page || typeof page !== 'object') {
      pages[pid] = page;
      continue;
    }
    const nextPage = { ...page };
    if (typeof nextPage.url === 'string') {
      nextPage.url = normalizeAtlasUrlForBase(nextPage.url, cleanBase);
    }
    if (typeof nextPage.maskUrl === 'string') {
      nextPage.maskUrl = normalizeAtlasUrlForBase(nextPage.maskUrl, cleanBase);
    }
    pages[pid] = nextPage;
  }
  return { ...manifest, pages };
}

function buildDeterministicManifestIndex(atlasBaseUrl = resolveDefaultAtlasBaseUrl()) {
  const cleanBase = String(atlasBaseUrl || resolveDefaultAtlasBaseUrl()).replace(/\/+$/, '');
  const pages = {};
  for (const [pid, p] of Object.entries(EMBEDDED_PAGES)) {
    const { fileName, maskFileName, ...rest } = p;
    pages[pid] = {
      ...rest,
      url: `${cleanBase}/${fileName}`,
      ...(maskFileName ? { maskUrl: `${cleanBase}/${maskFileName}` } : {}),
    };
  }

  const assets = {};
  for (let i = 0; i < EMBEDDED_ITEM_IDS_616.length; i += 1) {
    const assetId = EMBEDDED_ITEM_IDS_616[i];
    const pageIndex = Math.floor(i / ATLAS_TILES_PER_PAGE);
    const slotInPage = i % ATLAS_TILES_PER_PAGE;
    const rx = ATLAS_TILE_GUTTER_PX + (slotInPage % ATLAS_GRID_COLS) * ATLAS_TILE_STRIDE_PX;
    const ry = ATLAS_TILE_GUTTER_PX + Math.floor(slotInPage / ATLAS_GRID_COLS) * ATLAS_TILE_STRIDE_PX;
    const pageId = `items_${String(pageIndex).padStart(2, '0')}`;
    assets[assetId] = {
      assetId,
      kind: 'item',
      page: pageId,
      rect: [rx, ry, ATLAS_TILE_SIZE_PX, ATLAS_TILE_SIZE_PX],
      geometryId: `voxel_item__${assetId}`,
      pivot: [0.5, 0.5],
      tintChannels: ['fixed'],
      revision: 1,
    };
  }

  for (let i = 0; i < EMBEDDED_GARMENT_TUPLES_140.length; i += 1) {
    const [
      assetId,
      slot,
      geometryId,
      archetypeId,
      variantOf,
      defaultPrimaryDyeId,
      defaultPrimaryHex,
      defaultSecondaryDyeId,
      defaultSecondaryHex,
      hardwarePalette,
      labelZh,
    ] = EMBEDDED_GARMENT_TUPLES_140[i];
    const rx = ATLAS_TILE_GUTTER_PX + (i % ATLAS_GRID_COLS) * ATLAS_TILE_STRIDE_PX;
    const ry = ATLAS_TILE_GUTTER_PX + Math.floor(i / ATLAS_GRID_COLS) * ATLAS_TILE_STRIDE_PX;
    const rect = [rx, ry, ATLAS_TILE_SIZE_PX, ATLAS_TILE_SIZE_PX];
    assets[assetId] = {
      assetId,
      kind: 'garment',
      labelZh,
      page: 'garments_00',
      rect,
      maskPage: 'garments_mask_00',
      maskRect: rect,
      slot,
      geometryId,
      archetypeId,
      pivot: [0.5, 0.5],
      tintChannels: ['primary', 'secondary', 'fixed'],
      ...(variantOf ? { variantOf } : {}),
      hardwarePalette,
      defaultPrimaryDyeId,
      defaultPrimaryHex,
      defaultSecondaryDyeId,
      defaultSecondaryHex,
      revision: 1,
    };
  }

  return {
    version: 1,
    contractVersion: 1,
    renderSpec: {
      projection: 'orthographic',
      azimuthDeg: 45,
      elevationDeg: 35.264,
      bakeResolutionPx: 256,
      outputSizePx: 128,
      tileGutterPx: 4,
      pageWidth: 2048,
      pageHeight: 2048,
      neutralFabricLinearRef: 0.50,
    },
    glyphs: { ...EMBEDDED_GLYPHS },
    pages,
    assets,
    aliases: { ...EMBEDDED_ALIASES },
  };
}

function isNodeEnvironment() {
  return (
    typeof process !== 'undefined' &&
    Boolean(process.versions && process.versions.node) &&
    typeof window === 'undefined'
  );
}

// Lazy Node built-in module handles (0 file I/O at import time, @vite-ignore for Safari14/Rollup builds)
let _nodeFs = null;
let _nodeZlib = null;
let _nodePath = null;
let _nodeUrl = null;
let _nodeModulesPromise = null;

function ensureNodeBuiltinsAsync() {
  if (!isNodeEnvironment()) return Promise.resolve(false);
  if (_nodeFs && _nodeZlib && _nodePath && _nodeUrl) return Promise.resolve(true);
  if (!_nodeModulesPromise) {
    const fsSpec = 'node:' + 'fs';
    const zlibSpec = 'node:' + 'zlib';
    const pathSpec = 'node:' + 'path';
    const urlSpec = 'node:' + 'url';
    _nodeModulesPromise = Promise.all([
      import(/* @vite-ignore */ fsSpec),
      import(/* @vite-ignore */ zlibSpec),
      import(/* @vite-ignore */ pathSpec),
      import(/* @vite-ignore */ urlSpec),
    ])
      .then(([fsMod, zlibMod, pathMod, urlMod]) => {
        _nodeFs = fsMod.default || fsMod;
        _nodeZlib = zlibMod.default || zlibMod;
        _nodePath = pathMod.default || pathMod;
        _nodeUrl = urlMod.default || urlMod;
        return true;
      })
      .catch(() => false);
  }
  return _nodeModulesPromise;
}

if (isNodeEnvironment()) {
  // Resolve module handles only (strictly 0 disk reads and 0 PNG decodes on import!)
  ensureNodeBuiltinsAsync();
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePngWithNodeZlib(pngBuf, zlibMod) {
  const buf = Buffer.isBuffer(pngBuf) ? pngBuf : Buffer.from(pngBuf);
  let offset = 8;
  let width = 0;
  let height = 0;
  const idat = [];

  while (offset + 8 <= buf.length) {
    const len = buf.readUInt32BE(offset);
    const type = buf.toString('ascii', offset + 4, offset + 8);
    const start = offset + 8;
    const end = start + len;
    if (type === 'IHDR') {
      width = buf.readUInt32BE(start);
      height = buf.readUInt32BE(start + 4);
    } else if (type === 'IDAT') {
      idat.push(buf.subarray(start, end));
    } else if (type === 'IEND') {
      break;
    }
    offset = end + 4;
  }

  const raw = zlibMod.inflateSync(Buffer.concat(idat));
  const rowBytes = width * 4;
  const rgba = new Uint8Array(width * height * 4);

  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (rowBytes + 1)];
    const srcOff = y * (rowBytes + 1) + 1;
    const dstOff = y * rowBytes;
    if (filter === 0) {
      rgba.set(raw.subarray(srcOff, srcOff + rowBytes), dstOff);
      continue;
    }
    const prevOff = (y - 1) * rowBytes;

    for (let i = 0; i < rowBytes; i += 1) {
      const xb = raw[srcOff + i];
      const left = i >= 4 ? rgba[dstOff + i - 4] : 0;
      const up = y > 0 ? rgba[prevOff + i] : 0;
      const upLeft = y > 0 && i >= 4 ? rgba[prevOff + i - 4] : 0;
      let val = xb;
      if (filter === 1) val = (xb + left) & 0xff;
      else if (filter === 2) val = (xb + up) & 0xff;
      else if (filter === 3) val = (xb + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) val = (xb + paeth(left, up, upLeft)) & 0xff;
      rgba[dstOff + i] = val;
    }
  }

  return { width, height, rgba };
}

function decodePngWithNodeZlibAsync(pngBuf, zlibMod) {
  return new Promise((resolve, reject) => {
    const buf = Buffer.isBuffer(pngBuf) ? pngBuf : Buffer.from(pngBuf);
    let offset = 8;
    let width = 0;
    let height = 0;
    const idat = [];
    while (offset + 8 <= buf.length) {
      const len = buf.readUInt32BE(offset);
      const type = buf.toString('ascii', offset + 4, offset + 8);
      const start = offset + 8;
      const end = start + len;
      if (type === 'IHDR') {
        width = buf.readUInt32BE(start);
        height = buf.readUInt32BE(start + 4);
      } else if (type === 'IDAT') {
        idat.push(buf.subarray(start, end));
      } else if (type === 'IEND') {
        break;
      }
      offset = end + 4;
    }
    zlibMod.inflate(Buffer.concat(idat), (err, raw) => {
      if (err) {
        reject(err);
        return;
      }
      const rowBytes = width * 4;
      const rgba = new Uint8Array(width * height * 4);
      for (let y = 0; y < height; y += 1) {
        const filter = raw[y * (rowBytes + 1)];
        const srcOff = y * (rowBytes + 1) + 1;
        const dstOff = y * rowBytes;
        if (filter === 0) {
          rgba.set(raw.subarray(srcOff, srcOff + rowBytes), dstOff);
          continue;
        }
        const prevOff = (y - 1) * rowBytes;
        for (let i = 0; i < rowBytes; i += 1) {
          const xb = raw[srcOff + i];
          const left = i >= 4 ? rgba[dstOff + i - 4] : 0;
          const up = y > 0 ? rgba[prevOff + i] : 0;
          const upLeft = y > 0 && i >= 4 ? rgba[prevOff + i - 4] : 0;
          let val = xb;
          if (filter === 1) val = (xb + left) & 0xff;
          else if (filter === 2) val = (xb + up) & 0xff;
          else if (filter === 3) val = (xb + ((left + up) >> 1)) & 0xff;
          else if (filter === 4) val = (xb + paeth(left, up, upLeft)) & 0xff;
          rgba[dstOff + i] = val;
        }
      }
      resolve({ width, height, rgba });
    });
  });
}

function buildSvgViewportSliceDataUrl(pageUrl, pageWidth, pageHeight, rect, displaySizePx = 64) {
  const [rx, ry, rw, rh] = rect;
  const sz = Math.max(12, Math.round(Number(displaySizePx) || 64));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${rx} ${ry} ${rw} ${rh}" width="${sz}" height="${sz}"><image href="${pageUrl}" width="${pageWidth}" height="${pageHeight}" style="image-rendering:pixelated"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export class AtlasManifestLoader {
  /**
   * @param {object} [options]
   * @param {string} [options.manifestUrl='/art/atlas/icon-manifest.json']
   * @param {string} [options.atlasBaseUrl='/art/atlas']
   * @param {LazyAssetQueue} [options.queue]
   * @param {object | null} [options.policy=null] Optional IconLoadPolicy instance
   * @param {GarmentDyeTintCompositor} [options.dyeCompositor]
   * @param {string} [options.initialLifecycleState='IN_GAME']
   * @param {number} [options.maxResidentPages=6]
   * @param {(url: string, signal?: AbortSignal) => Promise<object>} [options.manifestFetcher]
   * @param {(pageInfo: object, signal?: AbortSignal) => Promise<{ width: number, height: number, rgba: Uint8Array }>} [options.pageLoader]
   */
  constructor(options = {}) {
    const defaultAtlasBaseUrl = resolveDefaultAtlasBaseUrl();
    this._atlasBaseUrl = String(options.atlasBaseUrl || defaultAtlasBaseUrl).replace(/\/+$/, '');
    this._manifestUrl = String(options.manifestUrl || `${this._atlasBaseUrl}/icon-manifest.json`);
    this._ownsQueue = !(options.queue instanceof LazyAssetQueue);
    this._queue = this._ownsQueue
      ? new LazyAssetQueue({
          maxConcurrency: 3,
          frameBudgetMs: 2.0,
          cacheCapacity: 12,
        })
      : options.queue;

    this._policy = options.policy || null;
    this._lifecycleState =
      this._policy && typeof this._policy.getLifecycleState === 'function'
        ? this._policy.getLifecycleState()
        : String(options.initialLifecycleState || 'IN_GAME');

    this._compositor =
      options.dyeCompositor instanceof GarmentDyeTintCompositor
        ? options.dyeCompositor
        : new GarmentDyeTintCompositor({
            maxEntries: options.maxDyeCacheEntries || 256,
            neutralFabricLinearRef: 0.50,
          });

    this._maxResidentPages = Math.max(2, Math.floor(Number(options.maxResidentPages || 6)));
    this._manifestFetcher = typeof options.manifestFetcher === 'function' ? options.manifestFetcher : null;
    this._customPageLoader = typeof options.pageLoader === 'function' ? options.pageLoader : null;

    this._manifest = options.manifest
      ? normalizeManifestPageUrls(options.manifest, this._atlasBaseUrl)
      : buildDeterministicManifestIndex(this._atlasBaseUrl);
    this._manifestLoadedFromDiskOrNet = Boolean(options.manifest);
    this._manifestLoadPromise = null;

    /** @type {Map<string, { pageId: string, width: number, height: number, rgba: Uint8Array | null, image?: unknown, estimatedBytes: number }>} */
    this._residentPages = new Map();
    /** @type {Map<string, string>} itemCacheKey -> PNG DataURL */
    this._slicedItemDataUrlCache = new Map();
    this._maxSlicedItemCache = 256;

    this._disposed = false;
    this._stats = {
      manifestLoads: 0,
      pageLoads: 0,
      pageLoadCacheHits: 0,
      pageEvictions: 0,
      blockedBootPageLoads: 0,
      itemSpriteResolutions: 0,
      garmentSpriteResolutions: 0,
      glyphResolutions: 0,
      webglRenderersCreated: 0,
    };

    if (this._policy && typeof this._policy.setManifest === 'function') {
      this._policy.setManifest(this._manifest, (pageInfo, signal) =>
        this._executePageLoad(pageInfo, signal)
      );
    }
  }

  get compositor() {
    return this._compositor;
  }

  get queue() {
    return this._queue;
  }

  getLifecycleState() {
    if (this._policy && typeof this._policy.getLifecycleState === 'function') {
      return this._policy.getLifecycleState();
    }
    return this._lifecycleState;
  }

  setLifecycleState(nextState) {
    this._lifecycleState = String(nextState || 'IN_GAME').trim();
    if (this._policy && typeof this._policy.setLifecycleState === 'function') {
      this._policy.setLifecycleState(this._lifecycleState);
    }
    return this.getLifecycleState();
  }

  bindPolicy(policy) {
    this._policy = policy || null;
    if (this._policy) {
      if (typeof this._policy.getLifecycleState === 'function') {
        this._lifecycleState = this._policy.getLifecycleState();
      }
      if (typeof this._policy.setManifest === 'function') {
        this._policy.setManifest(this._manifest, (pageInfo, signal) =>
          this._executePageLoad(pageInfo, signal)
        );
      }
    }
    return this;
  }

  isZeroRasterPhase() {
    if (this._policy && typeof this._policy.isZeroRasterPhase === 'function') {
      return this._policy.isZeroRasterPhase();
    }
    return ZERO_RASTER_LIFECYCLE_STATES.includes(this._lifecycleState);
  }

  getManifestSync() {
    return this._manifest;
  }

  setManifest(manifest) {
    if (manifest && typeof manifest === 'object' && manifest.contractVersion === 1) {
      this._manifest = normalizeManifestPageUrls(manifest, this._atlasBaseUrl);
      this._manifestLoadedFromDiskOrNet = true;
      if (this._policy && typeof this._policy.setManifest === 'function') {
        this._policy.setManifest(this._manifest, (pageInfo, signal) =>
          this._executePageLoad(pageInfo, signal)
        );
      }
    }
    return this._manifest;
  }

  async loadManifest(options = {}) {
    if (this._manifestLoadedFromDiskOrNet && !options.forceReload) {
      return this._manifest;
    }
    if (this._manifestLoadPromise && !options.forceReload) {
      return this._manifestLoadPromise;
    }

    this._manifestLoadPromise = (async () => {
      let loaded = null;
      if (this._manifestFetcher) {
        loaded = await this._manifestFetcher(this._manifestUrl, options.signal);
      } else if (isNodeEnvironment()) {
        await ensureNodeBuiltinsAsync();
        if (_nodeFs && _nodePath && _nodeUrl) {
          const here = _nodePath.dirname(_nodeUrl.fileURLToPath(import.meta.url));
          const repoRoot = _nodePath.resolve(here, '../../..');
          const absManifest = _nodePath.join(repoRoot, 'public', 'art', 'atlas', 'icon-manifest.json');
          if (_nodeFs.existsSync(absManifest)) {
            loaded = JSON.parse(_nodeFs.readFileSync(absManifest, 'utf8'));
          }
        }
      } else if (typeof fetch === 'function') {
        const res = await fetch(this._manifestUrl, { signal: options.signal });
        if (!res.ok) {
          throw new Error(`Failed to fetch IconManifest ${this._manifestUrl}: HTTP ${res.status}`);
        }
        loaded = await res.json();
      }

      if (loaded && loaded.contractVersion === 1) {
        this.setManifest(loaded);
        this._stats.manifestLoads += 1;
      }
      this._manifestLoadPromise = null;
      return this._manifest;
    })();

    return this._manifestLoadPromise;
  }

  resolveGlyph(glyphId) {
    const id = String(glyphId || '').trim();
    const g = this._manifest.glyphs?.[id];
    if (!g) return null;
    this._stats.glyphResolutions += 1;
    return g;
  }

  resolveCanonicalAssetId(rawId) {
    if (typeof rawId !== 'string') return null;
    const key = rawId.trim();
    if (!key) return null;
    if (this._manifest.assets?.[key]) return key;
    const low = key.toLowerCase();
    if (this._manifest.assets?.[low]) return low;
    if (this._manifest.aliases?.[key]) return this._manifest.aliases[key];
    if (this._manifest.aliases?.[low]) return this._manifest.aliases[low];
    return null;
  }

  resolveAssetEntry(rawId) {
    const canonical = this.resolveCanonicalAssetId(rawId);
    return canonical ? this._manifest.assets[canonical] || null : null;
  }

  isGarmentAsset(rawId) {
    const entry = this.resolveAssetEntry(rawId);
    return Boolean(entry && entry.kind === 'garment');
  }

  getResidentPageIds() {
    return Array.from(this._residentPages.keys());
  }

  isPageLoaded(pageId) {
    return this._residentPages.has(String(pageId || '').trim());
  }

  _touchResidentPage(pageId, record) {
    if (this._residentPages.has(pageId)) {
      this._residentPages.delete(pageId);
    } else if (this._residentPages.size >= this._maxResidentPages) {
      const oldestPageId = this._residentPages.keys().next().value;
      if (oldestPageId !== undefined) {
        this._residentPages.delete(oldestPageId);
        if (typeof this._queue.deleteCached === "function") this._queue.deleteCached(`atlas_page:${oldestPageId}`);
        this._stats.pageEvictions += 1;
      }
    }
    this._residentPages.set(pageId, record);
  }

  async _executePageLoad(pageInfo, signal) {
    const pageId = pageInfo.pageId;
    if (this._residentPages.has(pageId)) {
      const hit = this._residentPages.get(pageId);
      this._touchResidentPage(pageId, hit);
      this._stats.pageLoadCacheHits += 1;
      return hit;
    }

    let decoded = null;
    if (this._customPageLoader) {
      decoded = await this._customPageLoader(pageInfo, signal);
    } else if (isNodeEnvironment()) {
      await ensureNodeBuiltinsAsync();
      if (!_nodeFs || !_nodeZlib || !_nodePath || !_nodeUrl) {
        throw new Error('Node fs/zlib unavailable for offline atlas PNG decoding');
      }
      const here = _nodePath.dirname(_nodeUrl.fileURLToPath(import.meta.url));
      const repoRoot = _nodePath.resolve(here, '../../..');
      const rel = pageInfo.relativePath || `public${pageInfo.url}`;
      const absPng = _nodePath.join(repoRoot, rel);
      const buf = await _nodeFs.promises.readFile(absPng, { signal });
      decoded = await decodePngWithNodeZlibAsync(buf, _nodeZlib);
    } else if (typeof document !== 'undefined' && typeof Image !== 'undefined') {
      decoded = await new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        const onAbort = () => {
          img.src = '';
          reject(signal?.reason || new Error('Atlas page load aborted'));
        };
        if (signal) {
          if (signal.aborted) {
            onAbort();
            return;
          }
          signal.addEventListener('abort', onAbort, { once: true });
        }
        img.onload = () => {
          if (signal) signal.removeEventListener('abort', onAbort);
          try {
            const c = document.createElement('canvas');
            c.width = img.naturalWidth || pageInfo.width || ATLAS_PAGE_SIZE_PX;
            c.height = img.naturalHeight || pageInfo.height || ATLAS_PAGE_SIZE_PX;
            const ctx = c.getContext('2d');
            ctx.drawImage(img, 0, 0);
            const rgba = new Uint8Array(ctx.getImageData(0, 0, c.width, c.height).data.buffer);
            resolve({ width: c.width, height: c.height, rgba, image: img });
          } catch (_e) {
            resolve({
              width: img.naturalWidth || ATLAS_PAGE_SIZE_PX,
              height: img.naturalHeight || ATLAS_PAGE_SIZE_PX,
              rgba: null,
              image: img,
            });
          }
        };
        img.onerror = () => {
          if (signal) signal.removeEventListener('abort', onAbort);
          reject(new Error(`Failed to load atlas image ${pageInfo.url}`));
        };
        img.src = pageInfo.url;
      });
    } else {
      throw new Error(`No page loader available for ${pageId}`);
    }

    const record = {
      pageId,
      url: pageInfo.url,
      width: decoded.width || ATLAS_PAGE_SIZE_PX,
      height: decoded.height || ATLAS_PAGE_SIZE_PX,
      rgba: decoded.rgba || null,
      image: decoded.image || null,
      estimatedBytes: pageInfo.estimatedBytes || UNCOMPRESSED_RGBA8_PAGE_BYTES,
    };

    this._touchResidentPage(pageId, record);
    this._stats.pageLoads += 1;
    return record;
  }

  _tryLoadNodePageSync(pageId) {
    if (this.isZeroRasterPhase()) {
      this._stats.blockedBootPageLoads += 1;
      return null;
    }
    if (this._residentPages.has(pageId)) {
      const hit = this._residentPages.get(pageId);
      this._touchResidentPage(pageId, hit);
      this._stats.pageLoadCacheHits += 1;
      return hit;
    }
    if (!isNodeEnvironment() || this._customPageLoader || !_nodeFs || !_nodeZlib || !_nodePath || !_nodeUrl) {
      return null;
    }
    const pageInfo = this._manifest.pages?.[pageId];
    if (!pageInfo) return null;

    const here = _nodePath.dirname(_nodeUrl.fileURLToPath(import.meta.url));
    const repoRoot = _nodePath.resolve(here, '../../..');
    const rel = pageInfo.relativePath || `public${pageInfo.url}`;
    const absPng = _nodePath.join(repoRoot, rel);
    if (!_nodeFs.existsSync(absPng)) return null;

    const buf = _nodeFs.readFileSync(absPng);
    const decoded = decodePngWithNodeZlib(buf, _nodeZlib);
    const record = {
      pageId,
      url: pageInfo.url,
      width: decoded.width,
      height: decoded.height,
      rgba: decoded.rgba,
      image: null,
      estimatedBytes: pageInfo.estimatedBytes || UNCOMPRESSED_RGBA8_PAGE_BYTES,
    };
    this._touchResidentPage(pageId, record);
    this._stats.pageLoads += 1;
    return record;
  }

  /**
   * Loads a single 2048x2048 atlas page on demand via LazyAssetQueue.
   * Strictly blocked during BOOT_PRELOAD and TITLE_SCREEN.
   */
  async loadPage(pageId, options = {}) {
    if (this.isZeroRasterPhase()) {
      this._stats.blockedBootPageLoads += 1;
      return null;
    }
    const pid = String(pageId || '').trim();
    const pageInfo = this._manifest.pages?.[pid];
    if (!pageInfo) {
      throw new Error(`Unknown atlas pageId "${pid}"`);
    }
    if (this._residentPages.has(pid)) {
      const hit = this._residentPages.get(pid);
      this._touchResidentPage(pid, hit);
      this._stats.pageLoadCacheHits += 1;
      return hit;
    }

    const priority = options.priority || 'high';
    const ownerId = options.ownerId || null;
    return this._queue.enqueue(
      `atlas_page:${pid}`,
      (signal) => this._executePageLoad(pageInfo, signal),
      priority,
      ownerId ? { ownerId, skipCache: true } : { skipCache: true }
    );
  }

  /**
   * Schedules ONLY the 2048x2048 atlas pages containing visibleIds (plus bounded maxPrefetch
   * adjacent items at idle priority), leaving unreferenced pages unloaded.
   */
  scheduleVisiblePanelPages({
    panelId,
    visibleIds = [],
    offscreenIds = [],
    maxPrefetch = 16,
  }) {
    if (this.isZeroRasterPhase()) {
      this._stats.blockedBootPageLoads += 1;
      return {
        panelId,
        visiblePages: [],
        prefetchPages: [],
        whenVisiblePagesReady: Promise.resolve([]),
      };
    }

    const collectPages = (ids, includeMask = false) => {
      const pages = new Set();
      for (const id of ids) {
        const entry = this.resolveAssetEntry(id);
        if (!entry) continue;
        pages.add(entry.page);
        if (includeMask && entry.maskPage) {
          pages.add(entry.maskPage);
        }
      }
      return Array.from(pages);
    };

    const visiblePages = collectPages(visibleIds, true);
    const visibleSet = new Set(visiblePages);
    const boundedOffscreen = offscreenIds.slice(0, Math.max(0, Number(maxPrefetch) || 0));
    const prefetchPages = collectPages(boundedOffscreen, false).filter((p) => !visibleSet.has(p));

    const visPromises = visiblePages.map((pid) =>
      this.loadPage(pid, { priority: 'high', ownerId: panelId })
    );
    for (const pid of prefetchPages) {
      this.loadPage(pid, { priority: 'idle', ownerId: panelId }).catch(() => null);
    }

    return {
      panelId,
      visiblePages,
      prefetchPages,
      whenVisiblePagesReady: Promise.all(visPromises),
    };
  }

  closePanel(panelId) {
    if (this._policy && typeof this._policy.onPanelClosed === 'function') {
      this._policy.onPanelClosed(panelId);
    }
    return this._queue.cancelByOwner(panelId);
  }

  releasePage(pageId) {
    const pid = String(pageId || '').trim();
    if (typeof this._queue.deleteCached === "function") this._queue.deleteCached(`atlas_page:${pid}`);
    return this._residentPages.delete(pid);
  }

  /**
   * Resolves a CSS UV slice descriptor for any of the 616 benchmark item icons (or aliases).
   */
  resolveItemAtlasSprite(itemIdOrKey, options = {}) {
    const entry = this.resolveAssetEntry(itemIdOrKey) || this._manifest.assets.food_scorpion_mushroom_hotpot;
    const pageInfo = this._manifest.pages[entry.page];
    const [rx, ry, rw, rh] = entry.rect;
    const displaySizePx = Math.max(12, Math.round(Number(options.displaySizePx) || 64));
    const scale = displaySizePx / rw;

    const bgW = Number((pageInfo.width * scale).toFixed(3));
    const bgH = Number((pageInfo.height * scale).toFixed(3));
    const posX = Number((-rx * scale).toFixed(3));
    const posY = Number((-ry * scale).toFixed(3));

    const backgroundImage = `url('${pageInfo.url}')`;
    const backgroundPosition = `${posX}px ${posY}px`;
    const backgroundSize = `${bgW}px ${bgH}px`;
    const cssStyle = `width:${displaySizePx}px;height:${displaySizePx}px;background-image:${backgroundImage};background-position:${backgroundPosition};background-size:${backgroundSize};background-repeat:no-repeat;image-rendering:pixelated;`;

    this._stats.itemSpriteResolutions += 1;
    return {
      assetId: entry.assetId,
      kind: entry.kind,
      pageId: entry.page,
      pageUrl: pageInfo.url,
      pageWidth: pageInfo.width,
      pageHeight: pageInfo.height,
      rect: [...entry.rect],
      geometryId: entry.geometryId,
      displaySizePx,
      backgroundImage,
      backgroundPosition,
      backgroundSize,
      cssStyle,
      svgViewportDataUrl: buildSvgViewportSliceDataUrl(
        pageInfo.url,
        pageInfo.width,
        pageInfo.height,
        entry.rect,
        displaySizePx
      ),
    };
  }

  /**
   * Resolves a garment sprite descriptor for any of the 140 garments, with optional
   * synchronous or on-demand dual-channel dye compositing (0 x 181,440 pre-baked textures, 0 WebGLRenderer).
   */
  resolveGarmentAtlasSprite(
    garmentId,
    primaryHexOrDyeId = null,
    secondaryHexOrDyeId = null,
    options = {}
  ) {
    const gid = String(garmentId || '').trim();
    const entry = this._manifest.assets?.[gid];
    if (!entry || entry.kind !== 'garment') {
      throw new Error(`Unknown garmentId "${gid}" in offline IconManifest`);
    }

    const basePageInfo = this._manifest.pages[entry.page];
    const maskPageInfo = this._manifest.pages[entry.maskPage];
    const [rx, ry, rw, rh] = entry.rect;
    const displaySizePx = Math.max(12, Math.round(Number(options.displaySizePx) || 64));
    const scale = displaySizePx / rw;

    const primaryHex = normalizeDyeHex(
      primaryHexOrDyeId || entry.defaultPrimaryHex || entry.defaultPrimaryDyeId,
      entry.defaultPrimaryHex || '#cbb799'
    );
    const secondaryHex = normalizeDyeHex(
      secondaryHexOrDyeId || entry.defaultSecondaryHex || entry.defaultSecondaryDyeId,
      entry.defaultSecondaryHex || '#c88a1e'
    );

    const bgW = Number((basePageInfo.width * scale).toFixed(3));
    const bgH = Number((basePageInfo.height * scale).toFixed(3));
    const posX = Number((-rx * scale).toFixed(3));
    const posY = Number((-ry * scale).toFixed(3));

    const backgroundImage = `url('${basePageInfo.url}')`;
    const backgroundPosition = `${posX}px ${posY}px`;
    const backgroundSize = `${bgW}px ${bgH}px`;
    const cssStyle = `width:${displaySizePx}px;height:${displaySizePx}px;background-image:${backgroundImage};background-position:${backgroundPosition};background-size:${backgroundSize};background-repeat:no-repeat;image-rendering:pixelated;`;

    let tintedDataUrl = null;
    if (options.compositeSync !== false && !this.isZeroRasterPhase()) {
      const basePage = this._residentPages.get(entry.page) || this._tryLoadNodePageSync(entry.page);
      const maskPage =
        this._residentPages.get(entry.maskPage) || this._tryLoadNodePageSync(entry.maskPage);
      if (basePage?.rgba && maskPage?.rgba) {
        const baseTile = sliceAtlasTileRgba(basePage.rgba, basePage.width, entry.rect);
        const maskTile = sliceAtlasTileRgba(
          maskPage.rgba,
          maskPage.width,
          entry.maskRect || entry.rect
        );
        const comp = this._compositor.compositeTile({
          garmentId: gid,
          baseTileRgba: baseTile,
          maskTileRgba: maskTile,
          tileWidth: rw,
          tileHeight: rh,
          primaryHex,
          secondaryHex,
          outputSizePx: displaySizePx,
          encodeDataUrl: true,
        });
        tintedDataUrl = comp.dataUrl;
      }
    }

    this._stats.garmentSpriteResolutions += 1;
    return {
      assetId: entry.assetId,
      garmentId: entry.assetId,
      kind: 'garment',
      slot: entry.slot,
      geometryId: entry.geometryId,
      archetypeId: entry.archetypeId,
      variantOf: entry.variantOf || null,
      hardwarePalette: entry.hardwarePalette,
      pageId: entry.page,
      pageUrl: basePageInfo.url,
      maskPageId: entry.maskPage,
      maskPageUrl: maskPageInfo.url,
      rect: [...entry.rect],
      maskRect: [...(entry.maskRect || entry.rect)],
      primaryHex,
      secondaryHex,
      displaySizePx,
      backgroundImage,
      backgroundPosition,
      backgroundSize,
      cssStyle,
      tintedDataUrl,
      svgViewportDataUrl: buildSvgViewportSliceDataUrl(
        basePageInfo.url,
        basePageInfo.width,
        basePageInfo.height,
        entry.rect,
        displaySizePx
      ),
    };
  }

  /**
   * Asynchronously loads ONLY garments_00 + garments_mask_00 (if not already resident)
   * and composites a single dual-dyed garment tile DataURL & RGBA8 buffer.
   */
  async compositeGarmentIconAsync(
    garmentId,
    primaryHexOrDyeId = null,
    secondaryHexOrDyeId = null,
    options = {}
  ) {
    if (this.isZeroRasterPhase()) {
      this._stats.blockedBootPageLoads += 1;
      return null;
    }
    const gid = String(garmentId || '').trim();
    const entry = this._manifest.assets?.[gid];
    if (!entry || entry.kind !== 'garment') {
      throw new Error(`Unknown garmentId "${gid}" in offline IconManifest`);
    }

    const displaySizePx = Math.max(16, Math.round(Number(options.displaySizePx) || 128));
    const primaryHex = normalizeDyeHex(
      primaryHexOrDyeId || entry.defaultPrimaryHex || entry.defaultPrimaryDyeId,
      entry.defaultPrimaryHex || '#cbb799'
    );
    const secondaryHex = normalizeDyeHex(
      secondaryHexOrDyeId || entry.defaultSecondaryHex || entry.defaultSecondaryDyeId,
      entry.defaultSecondaryHex || '#c88a1e'
    );

    const [basePage, maskPage] = await Promise.all([
      this.loadPage(entry.page, { priority: options.priority || 'high', ownerId: options.ownerId }),
      this.loadPage(entry.maskPage, {
        priority: options.priority || 'high',
        ownerId: options.ownerId,
      }),
    ]);

    if (!basePage?.rgba || !maskPage?.rgba) {
      throw new Error(`Atlas pages for garment "${gid}" lack readable RGBA buffers`);
    }

    const [, , rw, rh] = entry.rect;
    const baseTile = sliceAtlasTileRgba(basePage.rgba, basePage.width, entry.rect);
    const maskTile = sliceAtlasTileRgba(
      maskPage.rgba,
      maskPage.width,
      entry.maskRect || entry.rect
    );

    return this._compositor.compositeTile({
      garmentId: gid,
      baseTileRgba: baseTile,
      maskTileRgba: maskTile,
      tileWidth: rw,
      tileHeight: rh,
      primaryHex,
      secondaryHex,
      outputSizePx: displaySizePx,
      encodeDataUrl: options.encodeDataUrl !== false,
    });
  }

  /**
   * Synchronous DataURL accessor backed strictly by offline atlas pages (0 3D voxel rasterizations!).
   */
  getTileDataUrlSync(assetId, displaySizePx = 64, dyeOptions = null) {
    if (this.isZeroRasterPhase()) {
      const glyph = this.resolveGlyph(assetId);
      if (glyph?.source) {
        return `data:image/svg+xml;utf8,${encodeURIComponent(glyph.source)}`;
      }
      this._stats.blockedBootPageLoads += 1;
      return TRANSPARENT_GLYPH_PLACEHOLDER_SVG;
    }

    const entry = this.resolveAssetEntry(assetId);
    if (!entry) return null;

    const sz = Math.max(16, Math.round(Number(displaySizePx) || 64));

    if (entry.kind === 'garment') {
      const sprite = this.resolveGarmentAtlasSprite(
        entry.assetId,
        dyeOptions?.primaryHex || dyeOptions?.primaryDyeId || null,
        dyeOptions?.secondaryHex || dyeOptions?.secondaryDyeId || null,
        { displaySizePx: sz, compositeSync: true }
      );
      if (sprite.tintedDataUrl) {
        return sprite.tintedDataUrl;
      }
      this.loadPage(entry.page, { priority: 'normal' }).catch(() => null);
      this.loadPage(entry.maskPage, { priority: 'normal' }).catch(() => null);
      return sprite.svgViewportDataUrl;
    }

    const cacheKey = `${entry.assetId}@${sz}`;
    if (this._slicedItemDataUrlCache.has(cacheKey)) {
      const hit = this._slicedItemDataUrlCache.get(cacheKey);
      this._slicedItemDataUrlCache.delete(cacheKey);
      this._slicedItemDataUrlCache.set(cacheKey, hit);
      return hit;
    }

    const page = this._residentPages.get(entry.page) || this._tryLoadNodePageSync(entry.page);
    if (page?.rgba) {
      const [, , rw, rh] = entry.rect;
      const rawTile = sliceAtlasTileRgba(page.rgba, page.width, entry.rect);
      const sizedTile =
        sz === rw && sz === rh ? rawTile : resampleTileRgba(rawTile, rw, rh, sz);
      const pngUrl = encodeTileRgbaToPngDataUrl(sizedTile, sz, sz);
      if (this._slicedItemDataUrlCache.size >= this._maxSlicedItemCache) {
        const oldest = this._slicedItemDataUrlCache.keys().next().value;
        if (oldest !== undefined) this._slicedItemDataUrlCache.delete(oldest);
      }
      this._slicedItemDataUrlCache.set(cacheKey, pngUrl);
      this._stats.itemSpriteResolutions += 1;
      return pngUrl;
    }

    this.loadPage(entry.page, { priority: 'normal' }).catch(() => null);
    return this.resolveItemAtlasSprite(entry.assetId, { displaySizePx: sz }).svgViewportDataUrl;
  }

  getStats() {
    let residentEstimatedGpuBytes = 0;
    for (const p of this._residentPages.values()) {
      residentEstimatedGpuBytes += p.estimatedBytes || UNCOMPRESSED_RGBA8_PAGE_BYTES;
    }
    return {
      ...this._stats,
      lifecycleState: this.getLifecycleState(),
      residentPageCount: this._residentPages.size,
      residentPageIds: this.getResidentPageIds(),
      residentEstimatedGpuBytes,
      maxResidentPages: this._maxResidentPages,
      dyeCompositor: this._compositor.getStats(),
    };
  }

  clearTileCaches() {
    this._slicedItemDataUrlCache.clear();
    this._compositor.clear();
  }

  clearCaches() {
    this._residentPages.clear();
    this._slicedItemDataUrlCache.clear();
    this._compositor.clear();
    this._queue.clearCache();
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this.clearCaches();
    if (this._ownsQueue) {
      this._queue.dispose();
    }
  }
}

export const SHARED_ATLAS_MANIFEST_LOADER = new AtlasManifestLoader();

export function resolveItemAtlasSprite(itemIdOrKey, options = {}) {
  return SHARED_ATLAS_MANIFEST_LOADER.resolveItemAtlasSprite(itemIdOrKey, options);
}

export function resolveGarmentAtlasSprite(
  garmentId,
  primaryHexOrDyeId = null,
  secondaryHexOrDyeId = null,
  options = {}
) {
  return SHARED_ATLAS_MANIFEST_LOADER.resolveGarmentAtlasSprite(
    garmentId,
    primaryHexOrDyeId,
    secondaryHexOrDyeId,
    options
  );
}
