/* ============================================================================
 * 《烬冠之门》Chronicles of the Cinder Crown — V18 Isekai Labyrinth Ecology & Ensemble Sagas
 * src/platform/SteamPlatformAndSaves.js
 *
 * 1. STEAM_ACHIEVEMENTS (68 Pure Vector <svg> Steam Achievements) & AchievementManager
 *    - 20 Core Tactical/Narrative Achievements + 10 V10 Flagship Achievements
 *      + 10 V11 Aincrad/Pastoral Achievements + 18 V16/V17 Continent/Diplomacy Achievements
 *      + 10 V18 Isekai Guild, True-Eye Appraisal, Dungeon Meshi Culinary & 12-Saga Achievements
 *    - Persistent local + Tauri 2 native Steamworks IPC bridge
 *    - Steam Friends Rich Presence synchronization
 * 2. SaveSlotManager (slot_1, slot_2, slot_3, autosave, quicksave)
 *    - V18 Full Cloud Save Serialization (SAVE_SCHEMA_VERSION = 18):
 *      dungeonMeshiCulinaryState, isekaiGuildAndAppraisalState,
 *      interconnectedSagaSnapshot, subterraneanLabyrinthState,
 *      ecologyAndHomesteadV18, plus all V7-V17 subsystems
 *    - 100% Lossless Backward-Compatible Migration from V7-V17 (incl. V12/V16/V17)
 *    - FNV-1a 32-bit Anti-Tamper Checksum Generation & Verification
 *    - Dual storage backend: Tauri Steam Cloud app_data_dir/saves/*.json
 *      with seamless try/catch localStorage & memory fallback
 *    - QuickSave (F5) / QuickLoad (F9) & JSON File Export / Import
 * 3. SteamDeckGamepadController
 *    - 60Hz HTML5 Gamepad polling for Steam Deck, Xbox, and DualSense
 *    - Radial deadzone filtering, edge-triggered buttons, DPad repeat
 * ============================================================================ */

import {
  HiddenAffinityEngine,
  CONCRETE_INTERACTION_MEMORY_CATALOG,
} from '../systems/HiddenAffinityAndNpcLifeAI.js';
import {
  FACE_JAW_SHAPES_12,
  HAIRSTYLES_20,
  HAIR_COLORS_16,
  EYE_STYLES_AND_COLORS_12,
  FACIAL_MARKS_AND_BEARDS_12,
  SKIN_TONES_10,
  BODY_BUILDS_3,
  ORIGIN_BACKGROUNDS_8,
  STARTING_ALLEGIANCE_FACTIONS_6,
  HEIGHT_SCALE_MIN,
  HEIGHT_SCALE_MAX,
  HEIGHT_SCALE_DEFAULT,
} from '../systems/CharacterCreationAndFaceMorph3D.js';
import {
  FASHION_SLOT_IDS,
  FASHION_DYES_36_CATALOG,
  FASHION_DYE_IDS,
  getFashionGarmentById,
} from '../systems/WardrobeFashionAndDyeSystem3D.js';
import {
  validateSaveSchemaVersion,
  validateSavePayloadSerializability,
  classifyStorageError,
  adaptAllFourV19Domains,
  adaptLegacyCapturePayload,
  extractRuntimeRestoreBundle,
  toCanonicalSaveEnvelope,
} from '../save/LegacySaveAdapter.js';
import {
  SaveSlotManager as CanonicalSaveSlotManager,
  createSaveSlotManager,
  sanitizeCampaignId,
} from '../save/SaveSlotManager.js';
import {
  SaveMigrationRegistry,
  registerMigration,
  migrateSaveEnvelope,
} from '../save/SaveMigrationRegistry.js';
import {
  IndexedDbSaveStore,
  createIndexedDbSaveStore,
  createMemoryIndexedDbFactory,
} from '../save/IndexedDbSaveStore.js';

const STORAGE_PREFIX = 'cinder_crown_v7';
const ACHIEVEMENT_STORAGE_KEY = `${STORAGE_PREFIX}_achievements_v1`;
const ACHIEVEMENT_COUNTER_KEY = `${STORAGE_PREFIX}_achievement_counters_v1`;
const LEGACY_SAVE_STORAGE_KEY = 'cinder_crown_v7_save_slot_1';
export const SAVE_SCHEMA_VERSION = 19;
export const LEGACY_SUPPORTED_SCHEMA_VERSIONS = Object.freeze([
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18
]);
export const SUPPORTED_SAVE_SCHEMA_VERSIONS = Object.freeze([
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19
]);

export const CANONICAL_FOUR_VESSEL_CLASSES_V19 = Object.freeze([
  'wooden_skiff',
  'lateen_cutter',
  'twin_mast_caravel',
  'dwarven_steam_paddle_ship',
]);

export const CANONICAL_EIGHT_OFFSHORE_ISLANDS_V19 = Object.freeze([
  'island_01_whitegull_lighthouse_key',
  'island_02_coral_siren_atoll',
  'island_03_basalt_guano_crag',
  'island_04_sunken_galleon_shoal',
  'island_05_ambergris_whale_isle',
  'island_06_monsoon_spice_archipelago',
  'island_07_starfall_astrolabe_reef',
  'island_08_cinder_volcanic_caldera_isle',
]);

export const CANONICAL_TWENTY_FOUR_ORE_VEIN_TYPES_V19 = Object.freeze([
  'ore_01_bog_iron',
  'ore_02_hematite_iron',
  'ore_03_cold_mountain_iron',
  'ore_04_malachite_copper',
  'ore_05_alluvial_tin',
  'ore_06_galena_lead_silver',
  'ore_07_native_silver',
  'ore_08_auriferous_quartz_gold',
  'ore_09_anthracite_coal',
  'ore_10_limestone_flux',
  'ore_11_cinnabar_mercury',
  'ore_12_lapis_lazuli',
  'ore_13_rock_salt_halite',
  'ore_14_brimstone_sulfur',
  'ore_15_saltpeter_nitre',
  'ore_16_obsidian_glass',
  'ore_17_amethyst_geode',
  'ore_18_emerald_beryl',
  'ore_19_ruby_corundum',
  'ore_20_sapphire_corundum',
  'ore_21_mithril_silver_vein',
  'ore_22_adamantine_deep_core',
  'ore_23_starfall_meteoric_iron',
  'ore_24_orichalcum_amber_lode',
]);

export const CANONICAL_THIRTY_EIGHT_HOMESTEAD_CROPS_V19 = Object.freeze([
  'crop_01_spring_wheat', 'crop_02_golden_barley', 'crop_03_black_rye', 'crop_04_sweet_oats',
  'crop_05_flax_linen', 'crop_06_hemp_fiber', 'crop_07_red_turnip', 'crop_08_honey_carrot',
  'crop_09_russet_potato', 'crop_10_yellow_onion', 'crop_11_braided_garlic', 'crop_12_green_cabbage',
  'crop_13_autumn_pumpkin', 'crop_14_trellis_pea', 'crop_15_broad_fava_bean', 'crop_16_sweet_corn',
  'crop_17_vine_tomato', 'crop_18_bell_pepper', 'crop_19_orchard_strawberry', 'crop_20_blueberry_bush',
  'crop_21_wine_grape', 'crop_22_cider_apple_dwarf', 'crop_23_brewer_hops', 'crop_24_sunflower_oilseed',
  'crop_25_woad_indigo_leaf', 'crop_26_madder_red_root', 'crop_27_marigold_dye_bloom', 'crop_28_lavender_herb',
  'crop_29_rosemary_sprig', 'crop_30_peppermint_leaf', 'crop_31_chamomile_flower', 'crop_32_sage_medicinal',
  'crop_v18_01_moonlight_mana_wheat',
  'crop_v18_02_stardew_tamed_mandrake_beet',
  'crop_v18_03_golden_country_ambrosia_tuber',
  'crop_v18_04_salamander_ember_chili',
  'crop_v18_05_frost_lotus_crystal_sprout',
  'crop_v18_06_slime_nectar_melon',
]);

export const CANONICAL_THIRTY_SIX_BARDIC_SCORES_V19 = Object.freeze(
  Array.from({ length: 36 }, (_, idx) => `score_v19_${String(idx + 1).padStart(2, '0')}`)
);

export const CANONICAL_TWELVE_MUSICAL_INSTRUMENTS_V19 = Object.freeze([
  'inst_01_pearwood_lute',
  'inst_02_concert_harpsichord_harp',
  'inst_03_shepherd_ash_flute',
  'inst_04_highland_war_bagpipe',
  'inst_05_steppe_morin_khuur',
  'inst_06_tavern_fiddle_violin',
  'inst_07_dwarven_brass_horn',
  'inst_08_bamboo_panpipes',
  'inst_09_tambourine_frame_drum',
  'inst_10_elven_silver_lyre',
  'inst_11_astral_glass_harmonica',
  'inst_12_clockwork_hurdy_gurdy',
]);

export const QUALITATIVE_PET_BOND_BANDS_V19 = Object.freeze([
  'shy_newly_met',
  'curious_sniffing',
  'playful_companion',
  'loyal_hearth_guardian',
  'inseparable_soul_friend',
]);

export const CANONICAL_SIX_NEUTRAL_FACTIONS_V17 = Object.freeze([
  Object.freeze({ id: 'enclave_greyharbor_freeport', nameZh: '灰港自由海商盟', enclaveCount: 3 }),
  Object.freeze({ id: 'sunken_bell_abbey', nameZh: '沉钟守夜苦修派', enclaveCount: 3 }),
  Object.freeze({ id: 'enclave_dune_caravan', nameZh: '瀚海双峰驼铃盟', enclaveCount: 3 }),
  Object.freeze({ id: 'enclave_frostspine_hunters', nameZh: '霜脊猎龙古寨盟', enclaveCount: 3 }),
  Object.freeze({ id: 'enclave_starfall_observatory', nameZh: '星陨观星秘法院', enclaveCount: 3 }),
  Object.freeze({ id: 'enclave_ashen_alchemists', nameZh: '灰燧炼金工匠盟', enclaveCount: 3 }),
]);

export const CANONICAL_TWELVE_MOUNT_IDS_V17 = Object.freeze([
  'mount_morningstar_warhorse',
  'mount_copperanvil_ram',
  'mount_emerald_stag',
  'mount_ironthorn_direwolf',
  'mount_royal_sky_griffon',
  'mount_frostspine_wyvern',
  'mount_bactrian_pack_camel',
  'mount_greyharbor_tide_courser',
  'mount_sunkenbell_ashen_steed',
  'mount_starfall_astral_pegasus',
  'mount_ashen_clockwork_strider',
  'mount_cinder_obsidian_drake',
]);

export const CANONICAL_FOURTEEN_MOUNT_IDS_V18 = Object.freeze([
  ...CANONICAL_TWELVE_MOUNT_IDS_V17,
  'mount_giant_jelly_slime',
  'mount_crimson_gliding_subdragon',
]);

export const BACTRIAN_CAMEL_CARRY_BONUS_KG = 105;

export const CANONICAL_SPATIAL_POUCH_CARRY_BONUS_V18 = Object.freeze({
  none: 0,
  tier1: 65,
  tier2: 130,
  tier3: 220,
});

export const CANONICAL_EIGHT_GUILD_RANKS_V18 = Object.freeze([
  Object.freeze({ rank: 'F', plateId: 'plate_f_grey_iron', nameZh: '灰铁铭牌', minGp: 0 }),
  Object.freeze({ rank: 'E', plateId: 'plate_e_bronze', nameZh: '青铜铭牌', minGp: 120 }),
  Object.freeze({ rank: 'D', plateId: 'plate_d_sterling_silver', nameZh: '白银铭牌', minGp: 320 }),
  Object.freeze({ rank: 'C', plateId: 'plate_c_crimson_gold', nameZh: '赤金铭牌', minGp: 680 }),
  Object.freeze({ rank: 'B', plateId: 'plate_b_mithril', nameZh: '秘银铭牌', minGp: 1250 }),
  Object.freeze({ rank: 'A', plateId: 'plate_a_adamantine', nameZh: '精金铭牌', minGp: 2100 }),
  Object.freeze({ rank: 'S', plateId: 'plate_s_starfall_platinum', nameZh: '星陨白金铭牌', minGp: 3400 }),
  Object.freeze({ rank: 'SSS', plateId: 'plate_sss_divine_orichalcum', nameZh: '神代山铜铭牌', minGp: 5200 }),
]);

export const CANONICAL_V18_MONSTER_INGREDIENT_IDS = Object.freeze([
  'ing_01_giant_scorpion_pincer',
  'ing_02_walking_mushroom_foot',
  'ing_03_slime_dried_gelatin',
  'ing_04_man_eating_plant_fruit',
  'ing_05_basilisk_breast_fillet',
  'ing_06_basilisk_roe_egg',
  'ing_07_mandrake_root_sliced',
  'ing_08_giant_bat_tenderloin',
  'ing_09_living_armor_mollusk',
  'ing_10_mimic_crab_claw',
  'ing_11_kelpie_marbled_loin',
  'ing_12_red_dragon_tail_steak',
  'ing_13_cockatrice_drumstick',
  'ing_14_undine_pure_broth',
  'ing_15_golem_mineral_herb_soil',
  'ing_16_harpy_golden_yolk',
  'ing_17_kraken_parasite_sashimi',
  'ing_18_barometz_lamb_fruit',
  'ing_19_dryad_sweet_bud_pumpkin',
  'ing_20_treasure_bug_coin_roe',
  'ing_21_ghost_ectoplasm_sorbet_base',
  'ing_22_griffon_prime_rib',
  'ing_23_hippogriff_marrow_bone',
  'ing_24_minotaur_fresh_cream',
  'ing_25_wyvern_smoked_jerky',
  'ing_26_ice_elemental_shaved_rime',
  'ing_27_magma_salamander_pepper_fat',
  'ing_28_cave_octopus_sucker',
  'ing_29_giant_frog_thigh',
  'ing_30_almiraj_rich_milk',
  'ing_31_cleaner_moss_seaweed',
  'ing_32_nightmare_clam_pearl_meat',
  'ing_33_orc_fermented_barley_miso',
  'ing_34_golden_country_aged_cheese',
  'ing_35_abyssal_eel_fillet',
  'ing_36_chimera_tri_cut_roast',
]);

export const CANONICAL_V18_DUNGEON_MESHI_DISH_IDS = Object.freeze([
  'dish_01_scorpion_walking_mushroom_hotpot',
  'dish_02_man_eating_plant_tart',
  'dish_03_roast_basilisk_with_mandrake',
  'dish_04_mandrake_and_bat_tempura',
  'dish_05_steamed_living_armor_stir_fry',
  'dish_06_boiled_mimic_claw_platter',
  'dish_07_golem_garden_herb_salad',
  'dish_08_treasure_bug_pearl_snacks',
  'dish_09_exorcism_ectoplasm_sorbet',
  'dish_10_undine_stewed_tentacle_ragout',
  'dish_11_giant_frog_cutlet_pasta',
  'dish_12_red_dragon_roast_steak',
  'dish_13_red_dragon_cheese_risotto',
  'dish_14_dryad_pumpkin_potage',
  'dish_15_cockatrice_stone_ward_oyakodon',
  'dish_16_harpy_omelette_souffle',
  'dish_17_kelpie_grilled_skewers',
  'dish_18_kraken_parasite_kabayaki',
  'dish_19_hippogriff_griffon_dumpling_soup',
  'dish_20_barometz_spiced_lamb_chop',
  'dish_21_nightmare_clam_chowder',
  'dish_22_minotaur_butter_ice_cream',
  'dish_23_salamander_blizzard_chili_pot',
  'dish_24_wyvern_highland_travel_pie',
  'dish_25_abyssal_eel_claypot_rice',
  'dish_26_almiraj_honey_custard_pudding',
  'dish_27_orc_miso_dungeon_ramen',
  'dish_28_golden_country_hundred_monster_feast',
]);

export const CANONICAL_V18_ISEKAI_RELIC_IDS = Object.freeze([
  'relic_01_hoshino_1924_pocketwatch',
  'relic_02_orichalcum_compass_astrolabe',
  'relic_03_dullahan_silver_lily_locket',
  'relic_04_golden_country_royal_signet',
  'relic_05_ancient_dwarven_dovetail_key',
  'relic_06_alchemist_philosopher_crucible',
  'relic_07_astral_summoning_calculus_slate',
  'relic_08_elven_songbird_music_box',
  'relic_09_abyss_navigator_prism_lantern',
  'relic_10_dragon_king_molted_scale_harp',
  'relic_11_chronicle_quill_of_log_horizon',
  'relic_12_frost_queen_eternal_hourglass',
  'relic_13_sunken_abbey_vesper_chalice',
  'relic_14_world_tree_amber_seed_core',
]);

export const CANONICAL_V18_ISEKAI_COMMISSION_IDS = Object.freeze([
  'comm_v18_01_slime_well_purification',
  'comm_v18_02_mandrake_beeswax_harvest',
  'comm_v18_03_mimic_chest_audit',
  'comm_v18_04_walking_mushroom_cull',
  'comm_v18_05_living_armor_corridor_sweep',
  'comm_v18_06_cleaner_keystone_inspection',
  'comm_v18_07_basilisk_petrify_rescue',
  'comm_v18_08_kelpie_ford_escort',
  'comm_v18_09_undine_sluice_restoration',
  'comm_v18_10_cockatrice_orchard_ward',
  'comm_v18_11_golem_terraced_soil_survey',
  'comm_v18_12_dullahan_vesper_vigil',
  'comm_v18_13_hoshino_observatory_decipher',
  'comm_v18_14_golden_pasture_provision',
  'comm_v18_15_crimson_subdragon_sky_beacon',
  'comm_v18_16_abyssal_crown_seal_expedition',
]);

export const CANONICAL_TWELVE_SAGA_DEFINITIONS_V18 = Object.freeze([
  Object.freeze({ id: 'saga_01', titleZh: '停在一九二四的星辰怀表' }),
  Object.freeze({ id: 'saga_02', titleZh: '无头骑士杜拉汉的百合晚祷' }),
  Object.freeze({ id: 'saga_03', titleZh: '地下五层黄金乡的牧歌餐桌' }),
  Object.freeze({ id: 'saga_04', titleZh: '矮人水车匠与清道夫拱心石之约' }),
  Object.freeze({ id: 'saga_05', titleZh: '灰港漂流瓶与跨海异界抄本' }),
  Object.freeze({ id: 'saga_06', titleZh: '瀚海双峰驼铃与失落绿洲星图' }),
  Object.freeze({ id: 'saga_07', titleZh: '霜脊龙裔守望者与绯红滑翔亚龙' }),
  Object.freeze({ id: 'saga_08', titleZh: '沉钟苦修院的三百年无声誓言' }),
  Object.freeze({ id: 'saga_09', titleZh: '灰燧炼金炉与贤者余烬残页' }),
  Object.freeze({ id: 'saga_10', titleZh: '向阳农庄魔力灵苗与净水史莱姆' }),
  Object.freeze({ id: 'saga_11', titleZh: '神代山铜铭牌与初代公会圆桌盟约' }),
  Object.freeze({ id: 'saga_12', titleZh: '烬冠深渊回响与万象归途终章' }),
]);

export const CANONICAL_TWELVE_SURFACE_STONE_GATES_V18 = Object.freeze([
  'labyrinth_gate_01_mill_gorge_sinkhole',
  'labyrinth_gate_02_sunken_abbey_crypt',
  'labyrinth_gate_03_greyharbor_sea_cavern',
  'labyrinth_gate_04_dune_oasis_well',
  'labyrinth_gate_05_frostspine_ice_fissure',
  'labyrinth_gate_06_starfall_crater_shaft',
  'labyrinth_gate_07_ashen_slag_tunnel',
  'labyrinth_gate_08_emerald_root_hollow',
  'labyrinth_gate_09_copperanvil_dwarven_sluice',
  'labyrinth_gate_10_morningstar_catacomb',
  'labyrinth_gate_11_ironthorn_basalt_maw',
  'labyrinth_gate_12_cinder_sanctum_abyss',
]);

export const CANONICAL_SIX_UNDERGROUND_STRATA_V18 = Object.freeze([
  'F1', 'F2', 'F3', 'F4', 'F5', 'F6'
]);

export const CANONICAL_TEN_SUBTERRANEAN_HOUSE_TYPES_V18 = Object.freeze([
  'house_01_mossy_safe_house_hearth',
  'house_02_dwarven_waterwheel_mill_quarters',
  'house_03_orc_barley_fermentation_cellar',
  'house_04_gnome_spore_lantern_workshop',
  'house_05_sunken_monastic_scriptorium',
  'house_06_hermit_herbalist_root_cabin',
  'house_07_golden_country_pastoral_cottage',
  'house_08_golden_country_banquet_rotunda',
  'house_09_ancient_observatory_summoning_vault',
  'house_10_abyssal_watchpost_reliquary',
]);

export const CANONICAL_EIGHTEEN_ECOLOGICAL_MECHANISMS_V18 = Object.freeze([
  'mech_v18_01_dwarven_dovetail_cleaner_keystone',
  'mech_v18_02_waterwheel_silt_sluice_gate',
  'mech_v18_03_luminescent_spore_pressure_vent',
  'mech_v18_04_golem_mineral_irrigation_furrow',
  'mech_v18_05_undine_thermal_steam_conduit',
  'mech_v18_06_living_armor_brood_bell_chime',
  'mech_v18_07_mimic_decoy_coin_scale',
  'mech_v18_08_slime_gel_filter_aqueduct',
  'mech_v18_09_mandrake_soundproof_loam_bed',
  'mech_v18_10_basilisk_mirror_perch_shutter',
  'mech_v18_11_magma_salamander_hearth_flue',
  'mech_v18_12_ice_rime_condenser_cistern',
  'mech_v18_13_starlight_shaft_heliostat',
  'mech_v18_14_golden_country_sun_seal_dial',
  'mech_v18_15_hoshino_hexagram_calculus_ring',
  'mech_v18_16_dullahan_lily_pedestal_lock',
  'mech_v18_17_subdragon_updraft_wind_chimney',
  'mech_v18_18_abyssal_crown_resonance_organ',
]);

export const CANONICAL_SIX_ISEKAI_MAGICAL_CROPS_V18 = Object.freeze([
  'crop_v18_01_moonlight_mana_wheat',
  'crop_v18_02_stardew_tamed_mandrake_beet',
  'crop_v18_03_golden_country_ambrosia_tuber',
  'crop_v18_04_salamander_ember_chili',
  'crop_v18_05_frost_lotus_crystal_sprout',
  'crop_v18_06_slime_nectar_melon',
]);

export const CANONICAL_TEN_REFINED_INDUSTRY_CHAINS_V18 = Object.freeze([
  'chain_ind_01_cold_iron_to_mithril_ingot',
  'chain_ind_02_dune_rock_salt_to_cured_monster_ham',
  'chain_ind_03_greyharbor_kelp_to_alchemical_iodine',
  'chain_ind_04_slime_gelatin_to_spatial_seal_wax',
  'chain_ind_05_beeswax_to_acoustic_mandrake_earmuffs',
  'chain_ind_06_starfall_quartz_to_appraisal_prism',
  'chain_ind_07_frostspine_down_to_blizzard_lined_cloak',
  'chain_ind_08_homestead_mana_wheat_to_guild_ration',
  'chain_ind_09_sunken_abbey_herbs_to_petrify_salve',
  'chain_ind_10_ashen_crucible_to_orichalcum_nameplate',
]);

/* ==========================================================================
 * SAFE STORAGE & TAURI 2 NATIVE IPC HELPERS (ZERO ALERT / TRY-CATCH WRAPPED)
 * ========================================================================== */

const memoryStorageFallback = new Map();

function safeStorageGet(key) {
  try {
    if (typeof localStorage !== 'undefined' && localStorage !== null) {
      const val = localStorage.getItem(key);
      if (val !== null) return val;
    }
  } catch (_err) {
    // Sandbox or private browsing restriction; fall back to memory map for non-critical metadata
  }
  return memoryStorageFallback.has(key) ? memoryStorageFallback.get(key) : null;
}

function safeStorageSet(key, value) {
  const strValue = String(value);
  memoryStorageFallback.set(key, strValue);
  try {
    if (typeof localStorage !== 'undefined' && localStorage !== null) {
      localStorage.setItem(key, strValue);
      return true;
    }
  } catch (_err) {
    // Quota exceeded or restricted storage; retained in memory fallback for non-critical metadata
  }
  return false;
}

function safeStorageRemove(key) {
  memoryStorageFallback.delete(key);
  try {
    if (typeof localStorage !== 'undefined' && localStorage !== null) {
      localStorage.removeItem(key);
      return true;
    }
  } catch (_err) {
    // Ignore storage removal errors
  }
  return false;
}

function getLocalStorageHandle() {
  try {
    if (
      typeof localStorage !== 'undefined' &&
      localStorage !== null &&
      typeof localStorage.getItem === 'function' &&
      typeof localStorage.setItem === 'function'
    ) {
      return localStorage;
    }
  } catch (err) {
    return { _accessError: err };
  }
  return null;
}

function readDurableLocalStorage(key) {
  const store = getLocalStorageHandle();
  if (!store) {
    return {
      ok: false,
      code: 'STORAGE_UNAVAILABLE',
      errorCode: 'STORAGE_UNAVAILABLE',
      message: 'localStorage is unavailable or disabled',
      errorMessage: 'localStorage is unavailable or disabled',
      value: null,
    };
  }
  if (store._accessError) {
    return {
      ...classifyStorageError(store._accessError, 'STORAGE_UNAVAILABLE'),
      value: null,
    };
  }
  try {
    const val = store.getItem(key);
    return { ok: true, value: val };
  } catch (err) {
    return {
      ...classifyStorageError(err, 'STORAGE_UNAVAILABLE'),
      value: null,
    };
  }
}

function writeDurableLocalStorage(key, jsonStr) {
  const store = getLocalStorageHandle();
  if (!store) {
    return {
      ok: false,
      code: 'STORAGE_UNAVAILABLE',
      errorCode: 'STORAGE_UNAVAILABLE',
      message: 'localStorage is unavailable or disabled',
      errorMessage: 'localStorage is unavailable or disabled',
      error: 'localStorage is unavailable or disabled',
      recoverable: false,
    };
  }
  if (store._accessError) {
    return classifyStorageError(store._accessError, 'STORAGE_UNAVAILABLE');
  }

  let previousValue = null;
  let hadPrevious = false;
  try {
    previousValue = store.getItem(key);
    hadPrevious = previousValue !== null;
  } catch (_err) {
    // Best effort pre-read for rollback on readback mismatch
  }

  try {
    store.setItem(key, jsonStr);
  } catch (err) {
    return classifyStorageError(err, 'ATOMIC_WRITE_FAILED');
  }

  try {
    const readBack = store.getItem(key);
    if (readBack !== jsonStr) {
      try {
        if (hadPrevious) {
          store.setItem(key, previousValue);
        } else if (typeof store.removeItem === 'function') {
          store.removeItem(key);
        }
      } catch (_rollbackErr) {
        // Best-effort rollback
      }
      const msg = 'Saved payload failed readback verification in localStorage';
      return {
        ok: false,
        code: 'READBACK_VERIFICATION_FAILED',
        errorCode: 'READBACK_VERIFICATION_FAILED',
        message: msg,
        errorMessage: msg,
        error: msg,
        recoverable: true,
      };
    }
  } catch (err) {
    return classifyStorageError(err, 'READBACK_VERIFICATION_FAILED');
  }

  return {
    ok: true,
    storageBackend: 'localStorage',
    bytesWritten: jsonStr.length,
  };
}

function removeDurableLocalStorage(key) {
  const store = getLocalStorageHandle();
  if (!store) {
    return {
      ok: false,
      code: 'STORAGE_UNAVAILABLE',
      errorCode: 'STORAGE_UNAVAILABLE',
      message: 'localStorage is unavailable or disabled',
      errorMessage: 'localStorage is unavailable or disabled',
    };
  }
  if (store._accessError) {
    return classifyStorageError(store._accessError, 'STORAGE_UNAVAILABLE');
  }
  try {
    if (typeof store.removeItem === 'function') {
      store.removeItem(key);
    }
    return { ok: true };
  } catch (err) {
    return classifyStorageError(err, 'ATOMIC_WRITE_FAILED');
  }
}

export function isTauriRuntime() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    typeof window.__TAURI__?.core?.invoke === 'function' ||
      typeof window.__TAURI_INTERNALS__?.invoke === 'function'
  );
}

async function invokeTauriCommandDetailed(command, args = {}) {
  if (typeof window === 'undefined') {
    return {
      ok: false,
      code: 'STORAGE_UNAVAILABLE',
      errorCode: 'STORAGE_UNAVAILABLE',
      errorMessage: 'Tauri runtime is not available',
      value: null,
    };
  }
  try {
    const invokeFn =
      window.__TAURI__?.core?.invoke || window.__TAURI_INTERNALS__?.invoke;
    if (typeof invokeFn !== 'function') {
      return {
        ok: false,
        code: 'STORAGE_UNAVAILABLE',
        errorCode: 'STORAGE_UNAVAILABLE',
        errorMessage: 'Tauri invoke bridge is missing',
        value: null,
      };
    }
    const value = await invokeFn(command, args);
    return { ok: true, value };
  } catch (err) {
    const msg = err?.message || String(err);
    return {
      ok: false,
      code: 'ATOMIC_WRITE_FAILED',
      errorCode: 'ATOMIC_WRITE_FAILED',
      errorMessage: `Tauri command "${command}" failed: ${msg}`,
      value: null,
    };
  }
}

export async function invokeTauriCommand(command, args = {}) {
  const res = await invokeTauriCommandDetailed(command, args);
  return res.ok ? res.value : null;
}

export async function toggleNativeFullscreen() {
  if (isTauriRuntime()) {
    const res = await invokeTauriCommand('toggle_fullscreen', {});
    if (typeof res === 'boolean') return res;
  }
  if (typeof document !== 'undefined') {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
        return true;
      }
      await document.exitFullscreen?.();
      return false;
    } catch (_err) {
      return false;
    }
  }
  return false;
}

export async function getSteamRuntimeStatus() {
  const nativeStatus = await invokeTauriCommand('steam_get_status', {});
  if (nativeStatus && typeof nativeStatus === 'object') {
    return nativeStatus;
  }
  return {
    tauriNative: isTauriRuntime(),
    steamFeatureCompiled: false,
    steamInitialized: false,
    appId: 0
  };
}

/* ==========================================================================
 * 1. STEAM_ACHIEVEMENTS (68 PURE VECTOR <svg> STEAM ACHIEVEMENTS, ZERO EMOJI)
 * ========================================================================== */

export const ACHIEVEMENT_SVG_PATHS = Object.freeze({
  icon_eye:
    '<path d="M2.2 12C4.4 7.6 8 5.5 12 5.5S19.6 7.6 21.8 12c-2.2 4.4-5.8 6.5-9.8 6.5S4.4 16.4 2.2 12z" /><polygon points="12,8.5 14.2,12 12,15.5 9.8,12" />',
  icon_shove:
    '<path d="M4 8v8" /><path d="M8 12h11" /><path d="M14.5 7.5L19.5 12l-5 4.5" /><path d="M8 8.5h4M8 15.5h4" />',
  icon_link:
    '<path d="M10 14a3.5 3.5 0 0 1 0-5l2.5-2.5a3.5 3.5 0 0 1 5 5L16 13" /><path d="M14 10a3.5 3.5 0 0 1 0 5l-2.5 2.5a3.5 3.5 0 0 1-5-5L8 11" />',
  icon_bow:
    '<path d="M6 3c7 1.5 13 7.5 14.5 14.5" /><path d="M6 3L17.5 14.5" /><path d="M4.5 19.5L19 5" /><path d="M15 5h4v4" /><path d="M4 17l3 3" />',
  icon_fireball:
    '<path d="M12 2.5c1.5 3.2 5.5 5 5.5 10a5.5 5.5 0 1 1-11 0c0-2.6 1.3-4.8 2.8-6.4 0 1.8 1.2 2.9 2.2 3.2-.4-2.4.2-4.8 1.5-6.8z" /><circle cx="12" cy="14" r="2.2" />',
  icon_anvil:
    '<path d="M3 9.5h5V7h11v4c-2.5 0-4 1.5-4 3.5V17h2.5v3H6.5v-3H9v-2.5C9 12.2 6.5 11.5 3 9.5z" /><path d="M12 4l4 3" />',
  icon_shield:
    '<path d="M12 2.5L4.5 5.5v6c0 5.2 3.4 8.7 7.5 10.2 4.1-1.5 7.5-5 7.5-10.2v-6L12 2.5z" /><path d="M12 6v12M8 10.5h8" />',
  icon_crown:
    '<polygon points="3.5,17.5 5,7.5 9.2,12 12,5 14.8,12 19,7.5 20.5,17.5" /><path d="M3.5 20h17" /><circle cx="12" cy="14.5" r="1" />',
  icon_d20:
    '<polygon points="12,2 20.8,7 20.8,17 12,22 3.2,17 3.2,7" /><polygon points="12,6.2 17,15.2 7,15.2" /><path d="M12 2v4.2M20.8 7L17 15.2M20.8 17H17M12 22l5-6.8M12 22l-5-6.8M3.2 17H7M3.2 7L7 15.2M3.2 7L12 6.2M20.8 7L12 6.2" />',
  icon_dip:
    '<path d="M16.5 3.5L9.5 10.5l4 4 7-7-4-4z" /><path d="M9.5 10.5L7 13l4 4 2.5-2.5" /><path d="M4 17.5c2 1.8 5.2 1.8 7.5 0 2.3 1.8 5.5 1.8 8.5 0" /><path d="M5.5 20.5h13" />',
  icon_scroll:
    '<path d="M6.5 4h11a2 2 0 0 1 2 2v11.5a2.5 2.5 0 0 1-2.5 2.5H6a2 2 0 0 1-2-2V6.5A2.5 2.5 0 0 1 6.5 4z" /><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4.5" />',
  icon_frost:
    '<path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17" /><path d="M10 4.5L12 6.5l2-2M10 19.5l2-2 2 2" /><polygon points="12,8.5 15,12 12,15.5 9,12" />',
  icon_lightning:
    '<polygon points="13.5,2 5.5,13 11.5,13 9.5,22 18.5,10.5 12.5,10.5" />',
  icon_hide:
    '<path d="M12 4L5 9.5V19h14V9.5L12 4z" /><path d="M9 13.5a3 3 0 0 0 6 0" /><path d="M3.5 5.5l17 13" />',
  icon_misty:
    '<path d="M5 18c2.5-1.5 5.5-1.5 8 0s5.5 1.5 6 0" /><path d="M4 14c3-1.5 6-1.5 9 0s5 1.5 7 0" /><circle cx="12" cy="7.5" r="3" stroke-dasharray="2.2 1.8" /><path d="M9 10.5l-2 3M15 10.5l2 3" />',
  icon_camp:
    '<path d="M12 4c2 2.4 4 4.6 4 7.5a4 4 0 0 1-8 0C8 8.6 10 6.4 12 4z" /><path d="M4.5 19.5l15-4.5M4.5 15l15 4.5" />',
  icon_chalice:
    '<path d="M7 4h10v4a5 5 0 0 1-10 0V4z" /><path d="M12 13v5" /><path d="M8.5 20h7" /><path d="M5 5h2v2a2 2 0 0 1-2-2zm14 0h-2v2a2 2 0 0 0 2-2z" />',
  icon_map:
    '<polygon points="3,5.5 9,3.5 15,5.5 21,3.5 21,18.5 15,20.5 9,18.5 3,20.5" /><path d="M9 3.5v15M15 5.5v15" /><path d="M11.2 10.8l1.6 1.6M12.8 10.8l-1.6 1.6" />',
  icon_book:
    '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v16H6.5A2.5 2.5 0 0 0 4 21.5V5.5z" /><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v16h5.5a2.5 2.5 0 0 1 2.5 2.5V5.5z" />',
  icon_medal:
    '<circle cx="12" cy="14.5" r="5" /><polygon points="9,3 12,8.5 15,3" /><path d="M6.5 3h11M12 12v5M9.8 14.5h4.4" />',
  icon_guild_crest:
    '<polygon points="12,2.5 14.6,8.2 20.8,8.8 16,12.9 17.4,19 12,15.8 6.6,19 8,12.9 3.2,8.8 9.4,8.2" /><path d="M6 21l12-12M18 21L6 9" />',
  icon_orichalcum_plate:
    '<rect x="5" y="4" width="14" height="17" rx="2.5" /><circle cx="12" cy="7.2" r="1.2" /><polygon points="12,10 13.8,13.4 17.5,13.9 14.8,16.4 15.5,20 12,18.2 8.5,20 9.2,16.4 6.5,13.9 10.2,13.4" />',
  icon_fish_hook:
    '<path d="M14 3v9.5a3.8 3.8 0 1 1-7.6 0V11" /><polygon points="6.4,11 9.2,13.2 6.4,13.2" /><circle cx="14" cy="3" r="1.3" /><path d="M3.5 18.5c2.4-1.4 5.2-1.4 7.6 0s5.2 1.4 9.4 0" />',
  icon_crown_fish:
    '<path d="M3.5 13.5c3.2-4.2 8.8-4.5 13.2-1.2l3.8-2.6-1.2 3.8 1.2 3.8-3.8-2.6c-4.4 3.3-10 3-13.2-1.2z" /><polygon points="8.5,7.5 10,4.2 12,6.4 14,4.2 15.5,7.5" /><circle cx="7.5" cy="13" r="0.9" />',
  icon_chef_cauldron:
    '<path d="M5 11h14l-1.2 6.5a4 4 0 0 1-3.9 3.2h-3.8a4 4 0 0 1-3.9-3.2L5 11z" /><path d="M3.5 11h17M7 20.8l-1.5 1.7M17 20.8l1.5 1.7" /><path d="M9 7.5c0-1.5 1.2-2.2 1.2-3.5M12 8c0-1.5 1.2-2.2 1.2-3.5M15 7.5c0-1.5 1.2-2.2 1.2-3.5" />',
  icon_recipe_spark:
    '<path d="M6 3.5h9.5L19 7v13.5H6V3.5z" /><path d="M15 3.5V7h3.5" /><polygon points="12.5,10 13.7,12.6 16.5,13 14.4,14.9 14.9,17.6 12.5,16.2 10.1,17.6 10.6,14.9 8.5,13 11.3,12.6" />',
  icon_trade_scale:
    '<path d="M12 3v17M7 20h10M4.5 7.5h15" /><polygon points="4.5,7.5 2.5,13.5 6.5,13.5" /><polygon points="19.5,7.5 17.5,13.5 21.5,13.5" />',
  icon_silver_tongue:
    '<path d="M4 5.5h16a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H9.5L5 20.5v-4H4A1.5 1.5 0 0 1 2.5 15V7A1.5 1.5 0 0 1 4 5.5z" /><polygon points="12,8.2 13.4,10.8 16.2,11.2 14.1,13.1 14.6,15.8 12,14.5 9.4,15.8 9.9,13.1 7.8,11.2 10.6,10.8" />',
  icon_poise_break:
    '<path d="M12 2.5L4.5 5.5v6c0 5.2 3.4 8.7 7.5 10.2 4.1-1.5 7.5-5 7.5-10.2v-6L12 2.5z" /><polyline points="13.2,4.5 10.2,10.8 13.8,12.2 10.4,19.5" />',
  icon_crown_slime:
    '<path d="M5 15.5c0-4.2 3.1-7.2 7-7.2s7 3 7 7.2c0 2.6-2.4 4.5-7 4.5s-7-1.9-7-4.5z" /><polygon points="7.5,8.2 9,4 12,6.4 15,4 16.5,8.2" /><circle cx="9.6" cy="14.2" r="1" /><circle cx="14.4" cy="14.2" r="1" />',
  // --- V11 10 Expansion Achievement Icons ---
  icon_labyrinth_gate:
    '<path d="M4 20V9a8 8 0 0 1 16 0v11" /><path d="M7.5 20v-9.5a4.5 4.5 0 0 1 9 0V20" /><polygon points="12,8.5 13.8,12.5 12,16.5 10.2,12.5" /><path d="M2.5 20h19" />',
  icon_dual_odachi:
    '<path d="M4 19.5L19.5 4M15.5 4h4v4" /><path d="M5.5 15.5l3 3" /><path d="M20 19.5L4.5 4M8.5 4h-4v4" /><path d="M18.5 15.5l-3 3" />',
  icon_blizzard_peak:
    '<polygon points="3,19.5 9.5,7.5 13.5,14 16.5,10 21,19.5" /><circle cx="7" cy="5" r="1" /><circle cx="12.5" cy="4" r="1" /><circle cx="18" cy="5.5" r="1" /><path d="M4 21h16" />',
  icon_griffon_wing:
    '<path d="M3 16c3-7 8.5-11 18-12-2.8 4.2-4.5 6.8-8.5 8.5 2.4.2 4.6-.2 6.5-1.2-2.6 3.5-6.2 5.4-11 5.7L4.5 20 3 16z" />',
  icon_wheat_star:
    '<path d="M12 21V9" /><path d="M12 12c-2.5-.5-4-2.2-4-4.5 2.3 0 4 1.7 4 4.5z" /><path d="M12 12c2.5-.5 4-2.2 4-4.5-2.3 0-4 1.7-4 4.5z" /><path d="M12 16.5c-2.5-.5-4-2.2-4-4.5 2.3 0 4 1.7 4 4.5z" /><path d="M12 16.5c2.5-.5 4-2.2 4-4.5-2.3 0-4 1.7-4 4.5z" /><polygon points="12,2.5 13,4.8 15.5,5 13.6,6.6 14.2,9 12,7.7 9.8,9 10.4,6.6 8.5,5 11,4.8" />',
  icon_pasture_bell:
    '<path d="M7.5 10a4.5 4.5 0 0 1 9 0l1.5 6.5H6L7.5 10z" /><path d="M10 16.5a2 2 0 0 0 4 0" /><circle cx="12" cy="4.2" r="1.3" />',
  icon_banquet_cloche:
    '<path d="M4 16a8 8 0 0 1 16 0H4z" /><circle cx="12" cy="6.8" r="1.2" /><path d="M2.5 18.5h19" /><path d="M7 21h10" />',
  icon_roundtable_contract:
    '<circle cx="12" cy="12" r="8.5" /><polygon points="12,6.5 13.6,10.2 17.5,10.6 14.5,13.2 15.4,17 12,15 8.6,17 9.5,13.2 6.5,10.6 10.4,10.2" />',
  icon_citadel_banner:
    '<path d="M4 20V8h4v2h3V6h5v14" /><path d="M2.5 20h19" /><path d="M16 6V3l4 1.5L16 6z" /><rect x="8.5" y="14" width="3" height="6" />',
  icon_seasonal_leviathan:
    '<path d="M3 14c2.8-5.2 9.4-6.4 14.2-2.2L21 9l-1.4 4.2L21 17.5l-3.8-2.8C12.4 18.8 5.8 17.6 3 14z" /><circle cx="7.5" cy="12.8" r="1" /><path d="M10.5 7.2L12 3.5l1.8 3.4" />',
  // --- V16/V17 18 Full-Dimension Expansion Achievement Icons ---
  icon_ninety_six_towns:
    '<polygon points="2.5,19.5 6.5,9 10.5,13.5 14.5,6.5 21.5,19.5" /><rect x="5" y="14.5" width="3" height="5" /><rect x="13" y="13" width="3.5" height="6.5" /><path d="M2 20h20" />',
  icon_creature_den:
    '<path d="M3 19.5C4.2 11 8 6 12 6s7.8 5 9 13.5H3z" /><path d="M8.5 19.5c.5-4.2 1.8-6.5 3.5-6.5s3 2.3 3.5 6.5" /><circle cx="10.4" cy="15.2" r="0.8" /><circle cx="13.6" cy="15.2" r="0.8" />',
  icon_fortress_siege:
    '<path d="M3.5 20V7h3v2.5h2.5V7h6v2.5H17.5V7h3v13" /><path d="M9.5 20v-5.5a2.5 2.5 0 0 1 5 0V20" /><path d="M6 3.5l6 3 6-3" />',
  icon_six_enclaves_seal:
    '<polygon points="12,2.5 19.5,6.8 19.5,17.2 12,21.5 4.5,17.2 4.5,6.8" /><circle cx="12" cy="12" r="3.5" /><path d="M12 2.5V8.5M19.5 6.8l-4.5 3.2M19.5 17.2l-4.5-3.2M12 21.5v-6M4.5 17.2L9 14M4.5 6.8l4.5 3.2" />',
  icon_treaty_olive:
    '<path d="M7 14.5l5 5 5-5" /><path d="M4.5 9.5C7 6.5 10.5 6 12 8.5 13.5 6 17 6.5 19.5 9.5" /><circle cx="12" cy="4.5" r="1.5" /><path d="M5 19.5h14" />',
  icon_grand_concord:
    '<circle cx="12" cy="12" r="9" /><polygon points="12,4.5 14.2,9.8 19.5,12 14.2,14.2 12,19.5 9.8,14.2 4.5,12 9.8,9.8" />',
  icon_bactrian_camel:
    '<path d="M3.5 14.5h2l1.8-4.5c.8-1.8 2.4-1.8 3.2 0l.7 1.5.8-1.8c.8-1.8 2.5-1.8 3.3 0l1.5 3.8h2.2l1.5-2.5" /><path d="M6.5 14.5V20M9.8 14.5V20M14.5 14.5V20M17.5 14.5V20" /><circle cx="20.5" cy="10.2" r="1.1" />',
  icon_barter_ledger:
    '<path d="M4 7.5h12.5M13.5 4.5l3.5 3-3.5 3" /><path d="M20 16.5H7.5M10.5 13.5l-3.5 3 3.5 3" /><circle cx="6" cy="7.5" r="1.3" /><circle cx="18" cy="16.5" r="1.3" />',
  icon_spice_caravan:
    '<rect x="4" y="9" width="13" height="7" rx="1.5" /><path d="M4 9c2.5-3.5 10.5-3.5 13 0" /><circle cx="7.5" cy="18.2" r="2.2" /><circle cx="14" cy="18.2" r="2.2" /><path d="M17 13.5h4" />',
  icon_twelve_mounts:
    '<path d="M5 19.5c0-5 2.5-9.5 7-12l3.5-3 1.5 3.5 3 1.5-3.5 2.5c-1.5 1-2.5 4-2.5 7.5" /><path d="M8.5 13.5c2 0 4-.8 5.5-2.5" /><circle cx="14.5" cy="8.2" r="0.9" />',
  icon_soul_bridle:
    '<path d="M12 20.5s-7-4.4-7-10.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7 3.3c0 5.8-7 10.2-7 10.2z" /><circle cx="12" cy="12" r="2.2" />',
  icon_fauna_codex:
    '<path d="M5 4h14v16H5z" /><circle cx="12" cy="10.5" r="3" /><path d="M9.5 7.2L8 5.5M14.5 7.2L16 5.5M9 16.5h6" />',
  icon_astrolabe_puzzle:
    '<circle cx="12" cy="12" r="8.5" /><ellipse cx="12" cy="12" rx="8.5" ry="3.5" transform="rotate(32 12 12)" /><ellipse cx="12" cy="12" rx="8.5" ry="3.5" transform="rotate(-32 12 12)" /><circle cx="12" cy="12" r="1.6" />',
  icon_relic_loupe:
    '<circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5.5 5.5" /><polygon points="10.5,6.8 12.6,10.5 10.5,14.2 8.4,10.5" />',
  icon_crypt_cipher:
    '<rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /><circle cx="12" cy="15" r="1.4" /><path d="M12 16.4v2" />',
  icon_armor_set_crest:
    '<path d="M8 4l4 2 4-2 4 3.5-2 4.5h-2v8H8v-8H6L4 7.5 8 4z" /><polygon points="12,9.2 13.5,12 12,14.8 10.5,12" />',
  icon_twelve_arsenal:
    '<path d="M4.5 19.5L19.5 4.5M15.5 4.5h4v4" /><path d="M19.5 19.5L4.5 4.5M8.5 4.5h-4v4" /><circle cx="12" cy="12" r="3.2" />',
  icon_phalanx_shatter:
    '<path d="M4 6.5l8-3 8 3v5.5c0 4.8-3.4 8-8 9.5-4.6-1.5-8-4.7-8-9.5V6.5z" /><path d="M8.5 5.5l4.5 6-3 2 4.5 6.5" />',
  // --- V18 10 Isekai Guild, Dungeon Meshi Culinary & 12-Saga Bespoke Vector Icons ---
  icon_v18_dungeon_meshi_hotpot:
    '<path d="M4.5 11.5h15l-1.3 5.8a4.2 4.2 0 0 1-4.1 3.2H9.9a4.2 4.2 0 0 1-4.1-3.2L4.5 11.5z" /><path d="M3 11.5h18M7.5 20.2L5.5 22.2M12 20.5v2M16.5 20.2l2 2" /><path d="M7.5 11.5C7.5 8.8 9.2 7.5 11 8.5M14.2 11.5V9.2a2.2 2.2 0 0 1 3.6 0" /><path d="M10.2 5.8c0-1.2.9-1.8.9-2.8M13.5 5.8c0-1.2.9-1.8.9-2.8" />',
  icon_v18_golden_banquet_roundtable:
    '<circle cx="12" cy="13" r="7.8" /><circle cx="12" cy="13" r="3.4" /><polygon points="8.5,4.8 10.2,2.5 12,4.4 13.8,2.5 15.5,4.8" /><circle cx="12" cy="7.4" r="0.9" /><circle cx="17.6" cy="13" r="0.9" /><circle cx="12" cy="18.6" r="0.9" /><circle cx="6.4" cy="13" r="0.9" />',
  icon_v18_omniscient_true_eye:
    '<polygon points="12,2.2 19.5,6.6 19.5,17.4 12,21.8 4.5,17.4 4.5,6.6" /><path d="M5.8 12C7.6 9 9.7 7.6 12 7.6S16.4 9 18.2 12c-1.8 3-3.9 4.4-6.2 4.4S7.6 15 5.8 12z" /><circle cx="12" cy="12" r="1.9" /><path d="M12 4.4v1.8M12 17.8v1.8" />',
  icon_v18_sss_orichalcum_tag:
    '<path d="M7 5.5h10l2 2.5v11a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 19V8l2-2.5z" /><circle cx="12" cy="5.2" r="2.2" /><polygon points="12,9.2 13.5,12.3 16.9,12.8 14.4,15.1 15,18.5 12,16.9 9,18.5 9.6,15.1 7.1,12.8 10.5,12.3" /><path d="M8.2 19.5h7.6" />',
  icon_v18_hoshino_pocketwatch:
    '<circle cx="12" cy="13.2" r="7.5" /><path d="M10 3.2h4M12 3.2v2.5M17.4 7.8l1.6-1.6" /><polyline points="12,9.2 12,13.2 15.2,14.8" /><polygon points="12,8 15.6,15.4 8.4,15.4" opacity="0.7" /><polygon points="12,18.2 15.6,10.8 8.4,10.8" opacity="0.7" />',
  icon_v18_dullahan_lily_sword:
    '<path d="M12 3v14.5M9 6.5h6" /><path d="M6.5 18.5h11l1.2 3H5.3l1.2-3z" /><path d="M12 12.2c-2.8-1.6-4.8-.4-5.2 2 2.2.4 4-.4 5.2-2z" /><path d="M12 10.6c2.8-1.6 4.8-.4 5.2 2-2.2.4-4-.4-5.2-2z" /><path d="M4.5 4.8l2.2 1.4M19.5 4.8l-2.2 1.4" />',
  icon_v18_cleaner_keystone_arch:
    '<path d="M3.5 20.5V11a8.5 8.5 0 0 1 17 0v9.5" /><path d="M7.5 20.5v-9a4.5 4.5 0 0 1 9 0v9" /><polygon points="9.2,2.8 14.8,2.8 13.6,7.4 10.4,7.4" /><path d="M3.5 15h4M16.5 15h4M2.5 20.5h19" />',
  icon_v18_mandrake_earmuffs:
    '<path d="M5 13v-2a7 7 0 0 1 14 0v2" /><rect x="3.2" y="12" width="3.2" height="5.5" rx="1.4" /><rect x="17.6" y="12" width="3.2" height="5.5" rx="1.4" /><path d="M12 10.2c-1.5-2.2-.8-4.2 0-5.2.8 1 1.5 3 0 5.2z" /><path d="M10.2 14c0-1.5.8-2.6 1.8-2.6s1.8 1.1 1.8 2.6v2.8l-1.8 3.2-1.8-3.2V14z" /><path d="M8.8 15.2l1.4 1M15.2 15.2l-1.4 1" />',
  icon_v18_giant_slime_trampoline:
    '<path d="M4.5 15.2c0-4.4 3.3-7.6 7.5-7.6s7.5 3.2 7.5 7.6c0 2.5-2.6 4.1-7.5 4.1s-7.5-1.6-7.5-4.1z" /><circle cx="9.6" cy="13.5" r="0.9" /><circle cx="14.4" cy="13.5" r="0.9" /><polygon points="12,10.2 13.3,11.8 12,13.4 10.7,11.8" /><path d="M12 2.5v3.8M9.6 4.4L12 2.5l2.4 1.9" /><path d="M3 21.2c2.5-1.3 5.5-1.3 9 0 3.5-1.3 6.5-1.3 9 0" />',
  icon_v18_twelve_sagas_tapestry:
    '<circle cx="12" cy="12" r="9.2" /><circle cx="12" cy="12" r="4.2" /><polygon points="12,2.8 14.3,9.7 21.2,12 14.3,14.3 12,21.2 9.7,14.3 2.8,12 9.7,9.7" /><path d="M5.5 5.5l13 13M18.5 5.5l-13 13" />',
  // --- V19 12 Worldly Livelihoods, Seafaring, Fashion, Premises & Bardic Vector Icons ---
  icon_v19_whitegull_caravel_sail:
    '<path d="M3 17.5h18l-2.4 3H5.4L3 17.5z" /><path d="M12 3v14.5" /><polygon points="12,4 19.5,14.5 12,14.5" /><polygon points="10.5,6.5 4.5,14.5 10.5,14.5" />',
  icon_v19_leased_shop_signboard:
    '<path d="M4 10l8-6 8 6v10H4V10z" /><rect x="9.5" y="14" width="5" height="6" /><path d="M15.5 5.5h5v4h-5z" />',
  icon_v19_seven_dye_brocade:
    '<path d="M8 4l4 2 4-2 4 3.5-2.2 3.5H16v9H8v-9H6.2L4 7.5 8 4z" /><circle cx="9.5" cy="14.5" r="1.3" /><circle cx="14.5" cy="14.5" r="1.3" /><circle cx="12" cy="11" r="1.3" />',
  icon_v19_tavern_lute_ballads:
    '<ellipse cx="9.5" cy="15.5" rx="4.5" ry="5" /><path d="M12.8 12.2L19.5 5.5" /><path d="M17.5 4.2l2.8 2.8" /><circle cx="9.5" cy="15.5" r="1.4" />',
  icon_v19_blast_furnace_steel:
    '<path d="M5 20V7a7 7 0 0 1 14 0v13H5z" /><path d="M9 20v-5a3 3 0 0 1 6 0v5" /><path d="M12 8.5c1.4 1.5 2 2.8 1.2 4.2-.8 1.1-2.4.8-2.4-.8 0-1.2.6-2.2 1.2-3.4z" />',
  icon_v19_royal_auction_gavel:
    '<rect x="10.5" y="3.8" width="7.5" height="4.2" rx="1" transform="rotate(35 14.2 5.9)" /><path d="M12.5 8.5L5 16" /><path d="M4 19.8h11" />',
  icon_v19_firefly_pet_bond:
    '<circle cx="10" cy="13.5" r="4.2" /><path d="M7.2 10.2L5.8 6.8l3.2 1.6M12.8 10.2l1.4-3.4-3.2 1.6" /><circle cx="17.8" cy="7.2" r="1.8" /><path d="M17.8 3.8v1.2M20.8 7.2h-1.2" />',
  icon_v19_coaching_post_wheel:
    '<circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="2.2" /><path d="M12 3.5v6.3M12 14.2v6.3M3.5 12h6.3M14.2 12h6.3M6 6l4.4 4.4M13.6 13.6L18 18M18 6l-4.4 4.4M10.4 13.6L6 18" />',
  icon_v19_forty_two_furniture_hearth:
    '<rect x="4" y="9" width="16" height="8" rx="1.5" /><path d="M6 17v3.5M18 17v3.5M6.5 9V6.5h11V9" /><path d="M4 13h16" />',
  icon_v19_oak_vintage_barrel:
    '<ellipse cx="12" cy="6" rx="6" ry="2.2" /><path d="M6 6c-1.5 4-1.5 8 0 12 2 1.8 10 1.8 12 0 1.5-4 1.5-8 0-12" /><path d="M5.1 10.2h13.8M5.1 14h13.8" />',
  icon_v19_twenty_four_ore_veins:
    '<polygon points="12,3 19.5,8.5 17,19.5 7,19.5 4.5,8.5" /><polyline points="12,3 12,12 19.5,8.5" /><polyline points="4.5,8.5 12,12 7,19.5" /><line x1="12" y1="12" x2="17" y2="19.5" />',
  icon_v19_coop_twin_helms:
    '<circle cx="8.5" cy="9" r="3" /><circle cx="15.5" cy="9" r="3" /><path d="M3.5 19.5c0-2.8 2.2-5 5-5s5 2.2 5 5" /><path d="M11.5 19.5c.4-2.4 2.2-4.5 4.5-4.5 2.5 0 4.5 2 4.5 4.5" />'
});

export function renderAchievementIconSvg(iconKey, size = 24) {
  const inner = ACHIEVEMENT_SVG_PATHS[iconKey] || ACHIEVEMENT_SVG_PATHS.icon_crown;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Number(size)}" height="${Number(size)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

export const V18_STEAM_ACHIEVEMENTS = Object.freeze([
  Object.freeze({
    id: 'ach_v18_first_dungeon_meshi_hotpot',
    title: '迷宫里的第一锅热汤',
    bookTitleZh: '《迷宫里的第一锅热汤》',
    description: '首次在地下安全屋用三脚黑铁锅烹调大蝎子与走路菇史莱姆浓汤，在幽深地脉中盛起第一碗暖胃热汤。',
    iconKey: 'icon_v18_dungeon_meshi_hotpot',
    category: 'culinary',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v18_golden_country_banquet_master',
    title: '黄金乡的百魔圆桌盛宴',
    bookTitleZh: '《黄金乡的百魔圆桌盛宴》',
    description: '深入地下五层田园村落并完成全部二十八道《迷宫饭》魔物名菜品鉴，摆出跨越地上与深渊的百魔圆桌盛宴。',
    iconKey: 'icon_v18_golden_banquet_roundtable',
    category: 'culinary',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v18_omniscient_true_eye_appraiser',
    title: '万物真眼·异界拾遗人',
    bookTitleZh: '《万物真眼·异界拾遗人》',
    description: '借公会鉴定水晶或高等真眼术全数破译十四件蒙尘未鉴定异界遗物的真名与身世。',
    iconKey: 'icon_v18_omniscient_true_eye',
    category: 'isekai_guild',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v18_orichalcum_guild_legend',
    title: '神代山铜冒险者',
    bookTitleZh: '《神代山铜冒险者》',
    description: '在冒险者公会从 F 阶灰铁一路历练晋升至最高 SSS 阶神代山铜铭牌。',
    iconKey: 'icon_v18_sss_orichalcum_tag',
    category: 'isekai_guild',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v18_hoshino_1924_pocketwatch',
    title: '停在一九二四的星辰怀表',
    bookTitleZh: '《停在一九二四的星辰怀表》',
    description: '解开异界穿越者星野的六芒微积分召唤阵与停在一九二四年的星辰怀表三百年守望真相。',
    iconKey: 'icon_v18_hoshino_pocketwatch',
    category: 'saga',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v18_dullahan_lily_vespers',
    title: '守夜已毕·晨曦归来',
    bookTitleZh: '《守夜已毕·晨曦归来》',
    description: '在圣剑石座前献上白银百合晚祷，见证无头骑士杜拉汉延续百年的卸甲归乡礼。',
    iconKey: 'icon_v18_dullahan_lily_sword',
    category: 'saga',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v18_never_move_cleaner_keystone',
    title: '千万别动那块拱心石！',
    bookTitleZh: '《千万别动那块拱心石！》',
    description: '识破地下回廊的共生秩序，以矮人燕尾榫口令礼貌请开迷宫清道夫拟态砖墙。',
    iconKey: 'icon_v18_cleaner_keystone_arch',
    category: 'labyrinth_ecology',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v18_beeswax_earmuff_herbalist',
    title: '温柔本草与双层蜂蜡耳罩',
    bookTitleZh: '《温柔本草与双层蜂蜡耳罩》',
    description: '佩戴双层蜂蜡隔音耳罩循本草古法松土安抚，零尖啸伤害活采百年人形曼德拉参王。',
    iconKey: 'icon_v18_mandrake_earmuffs',
    category: 'labyrinth_ecology',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v18_giant_slime_abyss_trampoline',
    title: '果冻史莱姆深渊蹦床',
    bookTitleZh: '《果冻史莱姆深渊蹦床》',
    description: '骑乘驯化巨型果冻史莱姆从高处无伤弹跳着陆并横渡地下剧毒沼泽。',
    iconKey: 'icon_v18_giant_slime_trampoline',
    category: 'taming',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v18_twelve_sagas_grand_tapestry',
    title: '草蛇灰线·万象群像大团圆',
    bookTitleZh: '《草蛇灰线·万象群像大团圆》',
    description: '完整串联并收束全部十二条跨大陆遥相呼应的群像因果长歌。',
    iconKey: 'icon_v18_twelve_sagas_tapestry',
    category: 'saga',
    hidden: false
  })
]);

export const V19_STEAM_ACHIEVEMENTS = Object.freeze([
  Object.freeze({
    id: 'ach_v19_set_sail_whitegull_bay',
    title: '扬帆白鸥湾',
    bookTitleZh: '《扬帆白鸥湾》',
    description: '自白鸥海港解缆扬帆，驾船首赴外海群岛。',
    iconKey: 'icon_v19_whitegull_caravel_sail',
    category: 'maritime',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v19_grand_shop_opening',
    title: '新铺开张大吉',
    bookTitleZh: '《新铺开张大吉》',
    description: '签约盘下首间临街铺面，摆齐货架开门迎客。',
    iconKey: 'icon_v19_leased_shop_signboard',
    category: 'premises',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v19_seven_slot_brocade_dandy',
    title: '七彩锦衣客',
    bookTitleZh: '《七彩锦衣客》',
    description: '集齐七部位时装并以天然草木染膏双色浸染。',
    iconKey: 'icon_v19_seven_dye_brocade',
    category: 'wardrobe',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v19_tavern_thirty_six_ballads',
    title: '酒馆三十六曲',
    bookTitleZh: '《酒馆三十六曲》',
    description: '习得三十六首吟游曲谱并在酒馆炉火旁献艺。',
    iconKey: 'icon_v19_tavern_lute_ballads',
    category: 'bardic',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v19_blast_furnace_hundred_steel',
    title: '高炉千度百炼钢',
    bookTitleZh: '《高炉千度百炼钢》',
    description: '亲手鼓风控温冶炼矿石，锻出上乘百炼精钢。',
    iconKey: 'icon_v19_blast_furnace_steel',
    category: 'crafting',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v19_royal_auction_champion',
    title: '皇家拍卖夺魁',
    bookTitleZh: '《皇家拍卖夺魁》',
    description: '在王都穹顶大拍卖行举牌竞价拍得压轴奇珍。',
    iconKey: 'icon_v19_royal_auction_gavel',
    category: 'commerce',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v19_glimmer_firefly_friend',
    title: '微光流萤之友',
    bookTitleZh: '《微光流萤之友》',
    description: '与伴侣萌宠朝夕相伴，缔结默契深厚的心灵羁绊。',
    iconKey: 'icon_v19_firefly_pet_bond',
    category: 'companions',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v19_nine_polities_coaching_wayfarer',
    title: '良驹驿路通九邦',
    bookTitleZh: '《良驹驿路通九邦》',
    description: '借城门车马驿站游历九大文化政体专精市集。',
    iconKey: 'icon_v19_coaching_post_wheel',
    category: 'commerce',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v19_cozy_home_forty_two_furnishings',
    title: '巧手安居四十二器',
    bookTitleZh: '《巧手安居四十二器》',
    description: '在租赁居所亲手布置床榻桌椅屏风打造雅舍。',
    iconKey: 'icon_v19_forty_two_furniture_hearth',
    category: 'premises',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v19_oak_barrel_vintage_cellarer',
    title: '橡木桶陈酿岁华',
    bookTitleZh: '《橡木桶陈酿岁华》',
    description: '以橡木酒桶封存佳酿，静候岁月陈化开坛飘香。',
    iconKey: 'icon_v19_oak_vintage_barrel',
    category: 'brewing',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v19_twenty_four_ore_veins_prospector',
    title: '深岩二十四脉勘师',
    bookTitleZh: '《深岩二十四脉勘师》',
    description: '勘明二十四类矿脉并在地质再生后可持续采掘。',
    iconKey: 'icon_v19_twenty_four_ore_veins',
    category: 'ecology',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v19_fellowship_same_deck_voyagers',
    title: '同舟共济远征客',
    bookTitleZh: '《同舟共济远征客》',
    description: '与同行伙伴结伴协作，共掌帆舵经营尘世百业。',
    iconKey: 'icon_v19_coop_twin_helms',
    category: 'multiplayer',
    hidden: false
  })
]);

export const STEAM_ACHIEVEMENTS = Object.freeze([
  // --- Original 20 Core Tactical, Exploration & Narrative Achievements ---
  Object.freeze({
    id: 'ACH_FIRST_CLUE',
    title: '初探暗渠',
    description: '在碎石水车峡谷搜获第一件现场物证，揭开冷铁货契延误背后的暗流。',
    iconKey: 'icon_eye',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_CLIFF_SHOVE',
    title: '断崖坠星',
    description: '借战术推撞之力，将敌手自双层断崖石拱桥或霜松高台推入深谷。',
    iconKey: 'icon_shove',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_DEDUCE_CROWN',
    title: '裂冠真名',
    description: '在推演卷宗板上串联关键物证锁链，拼合裂冠秘铸司潜藏的阴谋全貌。',
    iconKey: 'icon_link',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_HIGH_GROUND_ACE',
    title: '居高临下',
    description: '占据高地优势发动远程箭矢或奥术射线打击，累计十次精准命中目标。',
    iconKey: 'icon_bow',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_BARREL_CHAIN',
    title: '火油连环',
    description: '引燃火油桶或油脂地表触发连环爆燃，单次行动波及三名以上敌军。',
    iconKey: 'icon_fireball',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_REFORGE_MASTER',
    title: '秘银重铸',
    description: '在峡谷冷铁锻坊引燃炉火，以秘银矿脉重铸一件传世兵刃或甲胄。',
    iconKey: 'icon_anvil',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_FULL_PARTY',
    title: '灰烬同盟',
    description: '集结峡谷中的志同道合者，组建满编四人远征小队共赴深渊。',
    iconKey: 'icon_shield',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_SANCTUM_VICTOR',
    title: '圣堂破冕',
    description: '踏入裂冠深渊圣堂击败终幕首领，令失控的余烬冠冕重归寂静。',
    iconKey: 'icon_crown',
    hidden: true
  }),
  Object.freeze({
    id: 'ACH_NAT_TWENTY',
    title: '命运天成',
    description: '在二十面骰属性检定或战斗攻击检定中掷出天然二十点大成功。',
    iconKey: 'icon_d20',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_DIP_BLADE',
    title: '淬火锋芒',
    description: '利用附赠动作将武器浸入火盆或毒液地表，并以附魔锋刃击倒强敌。',
    iconKey: 'icon_dip',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_ABBEY_KEEPER',
    title: '沉钟守夜',
    description: '勘破沉钟修道院藏经阁与古冢石室的不死迷雾，履行守夜派的古老誓约。',
    iconKey: 'icon_scroll',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_FROST_FREEZE',
    title: '寒渊凝滞',
    description: '在黑水浅滩或分水铁闸以寒霜法术冻结水面，令踏足其上的敌军失衡倒地。',
    iconKey: 'icon_frost',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_LIGHTNING_CONDUCT',
    title: '雷鸣暗渠',
    description: '向积水洼地或泻槽水脉导入电弧法术，借导电激流重创潜伏之敌。',
    iconKey: 'icon_lightning',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_SHADOW_INFILTRATOR',
    title: '雾林潜影',
    description: '在未被敌方哨卫识破的隐匿姿态下，悄然潜越雾林烧炭窑或南峡哨卡。',
    iconKey: 'icon_hide',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_MISTY_VANGUARD',
    title: '迷踪掠影',
    description: '施展迷踪步跨越断崖裂隙，在单回合内夺取制高点并完成奇袭。',
    iconKey: 'icon_misty',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_CAMPFIRE_CHRONICLER',
    title: '篝火纪事',
    description: '在荒野篝火旁完成休整，倾听同伴追忆往昔断誓与星灰旧事。',
    iconKey: 'icon_camp',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_FEAT_ASCENDANT',
    title: '传奇专长',
    description: '在战役历练中晋升角色等级，习得一项五版核心战术专长。',
    iconKey: 'icon_chalice',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_WAYFARER_ATLAS',
    title: '峡谷全图志',
    description: '踏足自碎石水车泻槽至裂冠深渊圣堂的各处边疆聚落地标锚点。',
    iconKey: 'icon_map',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_LORE_SCHOLAR',
    title: '博古抄书人',
    description: '翻阅并收录散落于剑湾聚落与古墓地城中的古老典籍与密信残卷。',
    iconKey: 'icon_book',
    hidden: false
  }),
  Object.freeze({
    id: 'ACH_FACTION_ALLY',
    title: '生死盟誓',
    description: '周旋于剑湾十方势力之间，与一方边塞阵营建立深厚信任与盟约声望。',
    iconKey: 'icon_medal',
    hidden: false
  }),

  // --- 10 Flagship V10 Steam 1.0 Achievements (30 Cumulative) ---
  Object.freeze({
    id: 'ach_guild_registered',
    title: '灰星新锐',
    description: '注册成为灰星冒险者公会正式成员并接取首份火漆委托。',
    iconKey: 'icon_guild_crest',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_guild_s_rank',
    title: '奥哈钢王牌',
    description: '在灰星冒险者公会晋升至 S 阶或更高阶级。',
    iconKey: 'icon_orichalcum_plate',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_first_catch',
    title: '碧波初钓',
    description: '在剑湾水域亲手钓起第一尾鲜鱼。',
    iconKey: 'icon_fish_hook',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_crown_fish_king',
    title: '剑湾钓神',
    description: '钓获金冠尺寸记录大鱼或传说级鱼王。',
    iconKey: 'icon_crown_fish',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_master_chef',
    title: '铁锅三星主厨',
    description: '在营火铁锅中烹出大成功星级料理并让全队享用。',
    iconKey: 'icon_chef_cauldron',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_culinary_inventor',
    title: '味觉开拓者',
    description: '通过自由投入食材成功研发出一道新食谱。',
    iconKey: 'icon_recipe_spark',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_trade_arbitrage',
    title: '黄金商路大亨',
    description: '通过跨区域低买高卖特产套利或完成商队押运契约。',
    iconKey: 'icon_trade_scale',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_haggle_master',
    title: '巧舌如簧',
    description: '在贸易议价检定中成功说服商人给出优厚折扣。',
    iconKey: 'icon_silver_tongue',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_poise_breaker',
    title: '碎盾破势',
    description: '利用弱点属性攻击击碎强敌韧性护盾触发 BREAK 破防。',
    iconKey: 'icon_poise_break',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_metal_slime_hunter',
    title: '秘银王冠猎手',
    description: '在野外奇遇并成功击败稀有的秘银皇冠金属史莱姆或野生传奇魔兽。',
    iconKey: 'icon_crown_slime',
    hidden: false
  }),

  // --- 10 V11 Aincrad Labyrinth & Pastoral Kingdoms Achievements (40 Cumulative) ---
  Object.freeze({
    id: 'ach_labyrinth_floor_clear',
    title: '艾恩葛朗特破层先锋',
    description: '踏入随机裂隙迷宫，推开王座青铜巨门点燃八座圣火盆并讨伐阶层守关主宰。',
    iconKey: 'icon_labyrinth_gate',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_aincrad_phase2_slayer',
    title: '拔刀觉醒讨伐者',
    description: '在伊尔方格或闪耀魔眼等阶层主宰进入半血二阶段拔野太刀觉醒后将其正面击溃。',
    iconKey: 'icon_dual_odachi',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_winter_blizzard_witness',
    title: '凛冬极寒见证人',
    description: '亲历凛冬时节与极寒暴风雪天象交汇，见证山川松林与聚落屋顶银装素裹。',
    iconKey: 'icon_blizzard_peak',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_skyriding_griffon_apex',
    title: '苍穹巡天羽翼',
    description: '驾驭皇家巡天白羽狮鹫或飞行坐骑振翼拔地升空，翱翔高空俯瞰剑湾山河。',
    iconKey: 'icon_griffon_wing',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_homestead_gold_harvest',
    title: '向阳田园金穗主',
    description: '在向阳河湾农庄悉心耕作浇灌与施肥，首次收获金星品质的时令农作物。',
    iconKey: 'icon_wheat_star',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_pasture_supreme_rancher',
    title: '牧歌满羁绊牧主',
    description: '抚育牧场家畜至满亲密度或收获至臻品质的鲜牛奶、金鸡蛋与高山绒毛。',
    iconKey: 'icon_pasture_bell',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_three_course_banquet',
    title: '圆桌美食交响主厨',
    description: '集齐前菜汤品、主菜与烘焙甜点摆出三道式全席盛宴，触发圆桌美食交响共鸣。',
    iconKey: 'icon_banquet_cloche',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_log_horizon_diplomat',
    title: '地平线契约破局者',
    description: '通过手作料理味觉外交或圆桌金镑契约买断圆满破解一项地平线动态世界奇遇。',
    iconKey: 'icon_roundtable_contract',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_kingdom_prosperity_rebuilder',
    title: '四国兴邦筑城师',
    description: '借奇遇援助与商贸契约推动破败或萧条的王国聚落重建晋升，焕发繁华彩旗盛景。',
    iconKey: 'icon_citadel_banner',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_seasonal_mythic_fish_king',
    title: '四时神话钓圣',
    description: '顺应四季流转与黄金跃水鱼潮，成功钓获一尾季节专属神话级鱼王。',
    iconKey: 'icon_seasonal_leviathan',
    hidden: false
  }),

  // --- 18 V16/V17 Full-Dimension Exploration, Diplomacy, Caravan, Taming, Puzzle & Tactical Achievements (58 Cumulative) ---
  Object.freeze({
    id: 'ach_v17_ninety_six_towns_wayfarer',
    title: '九十六城踏勘使',
    description: '足迹遍及剑湾大陆四大王国与边疆山河的城镇聚落，点亮广域舆图巡览版图。',
    iconKey: 'icon_ninety_six_towns',
    category: 'exploration',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v17_creature_den_naturalist',
    title: '二十四巢穴勘猎师',
    description: '深入荒野森林、雪山与裂谷勘破多处立体生物巢穴，采集珍稀魔兽鳞羽与生态标本。',
    iconKey: 'icon_creature_den',
    category: 'exploration',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v17_twenty_fortress_conqueror',
    title: '二十军塞拔旗者',
    description: '攻克盘踞于险要关隘的敌对设防军塞，瓦解私兵铁卫与邪教据点的外围封锁线。',
    iconKey: 'icon_fortress_siege',
    category: 'exploration',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v17_six_enclaves_pact',
    title: '六盟立约执印人',
    description: '与灰港、沉钟、瀚海驼铃、霜脊、星陨及灰燧六大中立盟邦缔结互信通行与秘宝盟约。',
    iconKey: 'icon_six_enclaves_seal',
    category: 'diplomacy',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v17_neutral_treaty_peacemaker',
    title: '边疆止戈调停官',
    description: '在中立盟邦飞地与王国戍卫的摩擦争端中折冲樽俎，以和平条约化解武装冲突。',
    iconKey: 'icon_treaty_olive',
    category: 'diplomacy',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v17_continent_grand_concord',
    title: '剑湾万邦共荣录',
    description: '在四大王国与十八座中立盟邦镇寨均赢得崇敬声望，促成跨大陆守望互助同盟。',
    iconKey: 'icon_grand_concord',
    category: 'diplomacy',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v17_bactrian_camel_heavy_caravan',
    title: '百钧驼铃越瀚海',
    description: '解锁并启用负重加成达 105 千克的双峰重装驮驼，满载大宗特产横跨长途商路。',
    iconKey: 'icon_bactrian_camel',
    category: 'trade',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v17_barter_and_relic_magnate',
    title: '百货易物博古商',
    description: '以农庄金星作物、荒野采集琥珀与巢穴猎获在盟邦秘宝商处完成高阶以物易物交割。',
    iconKey: 'icon_barter_ledger',
    category: 'trade',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v17_transcontinental_trade_baron',
    title: '四政体丝铁总商头',
    description: '串联军需官、中立秘宝商、奇物鉴定师与游方货郎完成全产业链万银商贸周转。',
    iconKey: 'icon_spice_caravan',
    category: 'trade',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v17_twelve_mounts_grand_stable',
    title: '十二骏羽万兽厩主',
    description: '集齐战马、山羊、灵鹿、恐狼、狮鹫、飞龙、双峰驮驼等全部十二种陆空坐骑。',
    iconKey: 'icon_twelve_mounts',
    category: 'taming',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v17_apex_mount_soul_bond',
    title: '灵犀同乘满羁绊',
    description: '通过悉心饲喂与并肩驰骋，将至少一匹爱骑培育至最高羁绊等级与满饱食默契。',
    iconKey: 'icon_soul_bridle',
    category: 'taming',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v17_eighty_four_fauna_chronicler',
    title: '八十四灵博物志',
    description: '在剑湾山川河海间观察、驯抚或记录八十四种野生动物与奇幻生灵习性。',
    iconKey: 'icon_fauna_codex',
    category: 'taming',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v17_ancient_mechanism_savant',
    title: '古环浑仪破机师',
    description: '不靠蛮力损毁，凭巧手与奥术推演解开古遗迹星盘齿轮与分水压力石板机关。',
    iconKey: 'icon_astrolabe_puzzle',
    category: 'puzzle',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v17_relic_truth_appraiser',
    title: '蒙尘圣物慧眼人',
    description: '携迷宫深层与古墓发掘的未鉴定封蜡奇物交予古遗迹鉴定师，开出传世神话遗宝。',
    iconKey: 'icon_relic_loupe',
    category: 'puzzle',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v17_crypt_cipher_breaker',
    title: '地宫符锁无声客',
    description: '连续破解多座高难度带毒陷阱石棺与秘铅暗锁宝匣而未触发任何警报反噬。',
    iconKey: 'icon_crypt_cipher',
    category: 'puzzle',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v17_faction_set_awakened',
    title: '传奇纹章套装觉醒',
    description: '穿戴整齐四国或六大中立盟邦传奇甲胄套装与披风纹章，激活完整套装共鸣之力。',
    iconKey: 'icon_armor_set_crest',
    category: 'tactical',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v17_twelve_weapons_arsenal',
    title: '十二兵道百战宗师',
    description: '熟练披挂并施展剑盾、重巨剑、角弓、长戟、法杖、双刃与矮人燧发火铳等十二系兵刃。',
    iconKey: 'icon_twelve_arsenal',
    category: 'tactical',
    hidden: false
  }),
  Object.freeze({
    id: 'ach_v17_tactical_phalanx_breaker',
    title: '铁壁方阵粉碎者',
    description: '在单场军塞攻坚战中协同高低差、元素地表与破韧重击，正面击溃敌方重盾战阵。',
    iconKey: 'icon_phalanx_shatter',
    category: 'tactical',
    hidden: false
  }),

  // --- 10 V18 Isekai Guild, Dungeon Meshi Culinary, Subterranean Ecology & 12-Saga Achievements (68 Cumulative) ---
  ...V18_STEAM_ACHIEVEMENTS,

  // --- 12 V19 Worldly Livelihoods, Seafaring, Dye Wardrobe, Leased Shops & Bardic Achievements (80 Total) ---
  ...V19_STEAM_ACHIEVEMENTS
]);

export const STEAM_ACHIEVEMENT_MAP = Object.freeze(
  STEAM_ACHIEVEMENTS.reduce((acc, ach) => {
    acc[ach.id] = ach;
    return acc;
  }, {})
);

const CASE_INSENSITIVE_ACH_ID_MAP = Object.freeze(
  STEAM_ACHIEVEMENTS.reduce((acc, ach) => {
    acc[ach.id.toLowerCase()] = ach.id;
    return acc;
  }, {})
);

function resolveCanonicalAchievementId(rawId) {
  if (!rawId) return null;
  const s = String(rawId).trim();
  if (STEAM_ACHIEVEMENT_MAP[s]) return s;
  return CASE_INSENSITIVE_ACH_ID_MAP[s.toLowerCase()] || null;
}

const COUNTER_THRESHOLDS = Object.freeze({
  high_ground_hits: { threshold: 10, achId: 'ACH_HIGH_GROUND_ACE' },
  visited_landmarks: { threshold: 16, achId: 'ACH_WAYFARER_ATLAS' },
  lore_books_read: { threshold: 3, achId: 'ACH_LORE_SCHOLAR' },
  towns_visited_v17: { threshold: 24, achId: 'ach_v17_ninety_six_towns_wayfarer' },
  creature_dens_explored_v17: { threshold: 6, achId: 'ach_v17_creature_den_naturalist' },
  hostile_fortresses_cleared_v17: { threshold: 5, achId: 'ach_v17_twenty_fortress_conqueror' },
  neutral_enclave_pacts_v17: { threshold: 6, achId: 'ach_v17_six_enclaves_pact' },
  barter_deals_completed_v17: { threshold: 3, achId: 'ach_v17_barter_and_relic_magnate' },
  relics_appraised_v17: { threshold: 1, achId: 'ach_v17_relic_truth_appraiser' },
  mounts_unlocked_v17: { threshold: 12, achId: 'ach_v17_twelve_mounts_grand_stable' },
  fauna_species_logged_v17: { threshold: 24, achId: 'ach_v17_eighty_four_fauna_chronicler' },
  ruin_puzzles_solved_v17: { threshold: 3, achId: 'ach_v17_ancient_mechanism_savant' },
  cipher_chests_cracked_v17: { threshold: 5, achId: 'ach_v17_crypt_cipher_breaker' },
  weapon_families_mastered_v17: { threshold: 12, achId: 'ach_v17_twelve_weapons_arsenal' },
  // V18 Counter Thresholds
  dungeon_meshi_first_hotpot_v18: { threshold: 1, achId: 'ach_v18_first_dungeon_meshi_hotpot' },
  dungeon_meshi_dishes_tasted_v18: { threshold: 28, achId: 'ach_v18_golden_country_banquet_master' },
  isekai_relics_appraised_v18: { threshold: 14, achId: 'ach_v18_omniscient_true_eye_appraiser' },
  cleaner_keystone_polite_open_v18: { threshold: 1, achId: 'ach_v18_never_move_cleaner_keystone' },
  peaceful_mandrake_harvest_v18: { threshold: 1, achId: 'ach_v18_beeswax_earmuff_herbalist' },
  giant_slime_abyss_bounce_v18: { threshold: 1, achId: 'ach_v18_giant_slime_abyss_trampoline' },
  interconnected_sagas_completed_v18: { threshold: 12, achId: 'ach_v18_twelve_sagas_grand_tapestry' },
  // V19 Counter Thresholds
  maritime_voyages_launched_v19: { threshold: 1, achId: 'ach_v19_set_sail_whitegull_bay' },
  leased_shops_opened_v19: { threshold: 1, achId: 'ach_v19_grand_shop_opening' },
  dyed_full_seven_slots_v19: { threshold: 1, achId: 'ach_v19_seven_slot_brocade_dandy' },
  bardic_scores_learned_v19: { threshold: 36, achId: 'ach_v19_tavern_thirty_six_ballads' },
  high_furnace_steel_forged_v19: { threshold: 1, achId: 'ach_v19_blast_furnace_hundred_steel' },
  royal_auction_lots_won_v19: { threshold: 1, achId: 'ach_v19_royal_auction_champion' },
  deep_pet_bond_forged_v19: { threshold: 1, achId: 'ach_v19_glimmer_firefly_friend' },
  cultural_polities_coached_v19: { threshold: 9, achId: 'ach_v19_nine_polities_coaching_wayfarer' },
  premises_furniture_placed_v19: { threshold: 12, achId: 'ach_v19_cozy_home_forty_two_furnishings' },
  oak_barrel_vintages_aged_v19: { threshold: 1, achId: 'ach_v19_oak_barrel_vintage_cellarer' },
  ore_vein_types_prospected_v19: { threshold: 24, achId: 'ach_v19_twenty_four_ore_veins_prospector' },
  coop_sessions_completed_v19: { threshold: 1, achId: 'ach_v19_fellowship_same_deck_voyagers' },
});

export class AchievementManager {
  constructor(options = {}) {
    this.storageKey = options.storageKey || ACHIEVEMENT_STORAGE_KEY;
    this.counterKey = options.counterKey || ACHIEVEMENT_COUNTER_KEY;
    this.onUnlockToast =
      typeof options.onUnlockToast === 'function' ? options.onUnlockToast : null;
    this.unlockedRecords = this._loadUnlockedRecords();
    this.counters = this._loadCounters();
    this.lastRichPresence = '';
  }

  _loadUnlockedRecords() {
    const raw = safeStorageGet(this.storageKey);
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return {};
      const normalized = {};
      for (const [k, v] of Object.entries(parsed)) {
        const canonical = resolveCanonicalAchievementId(k) || k;
        normalized[canonical] = v;
      }
      return normalized;
    } catch (_err) {
      return {};
    }
  }

  _persistUnlockedRecords() {
    try {
      safeStorageSet(this.storageKey, JSON.stringify(this.unlockedRecords));
    } catch (_err) {
      // Ignore serialization error
    }
  }

  _loadCounters() {
    const raw = safeStorageGet(this.counterKey);
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_err) {
      return {};
    }
  }

  _persistCounters() {
    try {
      safeStorageSet(this.counterKey, JSON.stringify(this.counters));
    } catch (_err) {
      // Ignore serialization error
    }
  }

  setUnlockToastHandler(handler) {
    this.onUnlockToast = typeof handler === 'function' ? handler : null;
  }

  isUnlocked(achId) {
    const canonical = resolveCanonicalAchievementId(achId) || achId;
    return Boolean(this.unlockedRecords[canonical]);
  }

  getUnlockedIds() {
    return Object.keys(this.unlockedRecords).filter((id) =>
      Boolean(STEAM_ACHIEVEMENT_MAP[id])
    );
  }

  restoreUnlockedIds(achIds = [], savedTimestamp = null) {
    if (!Array.isArray(achIds)) return 0;
    let added = 0;
    const ts = Number(savedTimestamp || Date.now());
    const iso = new Date(ts).toISOString();
    for (const rawId of achIds) {
      const canonical = resolveCanonicalAchievementId(rawId);
      if (canonical && !this.unlockedRecords[canonical]) {
        this.unlockedRecords[canonical] = {
          unlockedAt: ts,
          unlockedAtIso: iso,
          syncedSteam: false
        };
        added += 1;
      }
    }
    if (added > 0) {
      this._persistUnlockedRecords();
    }
    return added;
  }

  resetAll() {
    this.unlockedRecords = {};
    this.counters = {};
    safeStorageRemove(this.storageKey);
    safeStorageRemove(this.counterKey);
  }

  getAllWithStatus() {
    return STEAM_ACHIEVEMENTS.map((ach) => {
      const rec = this.unlockedRecords[ach.id] || null;
      return {
        ...ach,
        unlocked: Boolean(rec),
        unlockedAt: rec ? rec.unlockedAt : null,
        iconSvg: renderAchievementIconSvg(ach.iconKey, 24)
      };
    });
  }

  getProgressSummary() {
    const totalCount = STEAM_ACHIEVEMENTS.length;
    const unlockedCount = this.getUnlockedIds().length;
    const percent =
      totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;
    return { unlockedCount, totalCount, percent };
  }

  async unlock(achId) {
    const canonicalId = resolveCanonicalAchievementId(achId);
    const achievement = canonicalId ? STEAM_ACHIEVEMENT_MAP[canonicalId] : null;
    if (!achievement) {
      return {
        unlocked: false,
        alreadyUnlocked: false,
        error: `未知的成就标识符: ${String(achId)}`
      };
    }

    if (this.unlockedRecords[canonicalId]) {
      return {
        unlocked: false,
        alreadyUnlocked: true,
        achievement
      };
    }

    const record = {
      unlockedAt: Date.now(),
      unlockedAtIso: new Date().toISOString(),
      syncedSteam: false
    };
    this.unlockedRecords[canonicalId] = record;
    this._persistUnlockedRecords();

    const toastPayload = {
      ...achievement,
      icon: achievement.iconKey,
      unlockedAt: record.unlockedAt,
      iconSvg: renderAchievementIconSvg(achievement.iconKey, 28)
    };

    if (this.onUnlockToast) {
      try {
        this.onUnlockToast(toastPayload);
      } catch (_err) {
        // Prevent UI callback failure from interrupting achievement persistence
      }
    }

    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      try {
        window.dispatchEvent(
          new CustomEvent('cinder-crown:achievement-unlocked', {
            detail: toastPayload
          })
        );
      } catch (_err) {
        // Ignore custom event dispatch errors in headless contexts
      }
    }

    if (isTauriRuntime()) {
      const ipcResult = await invokeTauriCommand('steam_unlock_achievement', {
        achId: canonicalId
      });
      if (ipcResult && ipcResult.synced) {
        this.unlockedRecords[canonicalId].syncedSteam = true;
        this._persistUnlockedRecords();
      }
    }

    return {
      unlocked: true,
      alreadyUnlocked: false,
      achievement: toastPayload
    };
  }

  async incrementCounter(counterName, delta = 1) {
    const current = Number(this.counters[counterName] || 0);
    const next = current + Number(delta || 1);
    this.counters[counterName] = next;
    this._persistCounters();

    const rule = COUNTER_THRESHOLDS[counterName];
    if (rule && next >= rule.threshold && !this.isUnlocked(rule.achId)) {
      await this.unlock(rule.achId);
    }
    return next;
  }

  async setRichPresence(statusText) {
    const cleanText = String(statusText || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 120);
    if (!cleanText || cleanText === this.lastRichPresence) {
      return { updated: false, statusText: this.lastRichPresence };
    }
    this.lastRichPresence = cleanText;

    if (isTauriRuntime()) {
      const ipcRes = await invokeTauriCommand('steam_set_rich_presence', {
        statusText: cleanText
      });
      return {
        updated: true,
        statusText: cleanText,
        steamSynced: Boolean(ipcRes && ipcRes.synced)
      };
    }

    return {
      updated: true,
      statusText: cleanText,
      steamSynced: false
    };
  }

  async syncAllUnlockedToSteam() {
    if (!isTauriRuntime()) return 0;
    let syncedCount = 0;
    for (const achId of this.getUnlockedIds()) {
      const res = await invokeTauriCommand('steam_unlock_achievement', { achId });
      if (res && res.synced) {
        this.unlockedRecords[achId].syncedSteam = true;
        syncedCount += 1;
      }
    }
    if (syncedCount > 0) {
      this._persistUnlockedRecords();
    }
    return syncedCount;
  }
}

/* ==========================================================================
 * 2. SAVE SLOT MANAGER (5 CLOUD SLOTS + V18 FULL LOSSLESS SERIALIZATION)
 * ========================================================================== */

export const SAVE_SLOT_DEFINITIONS = Object.freeze([
  Object.freeze({ id: 'slot_1', label: '手动卷宗壹', kind: 'manual' }),
  Object.freeze({ id: 'slot_2', label: '手动卷宗贰', kind: 'manual' }),
  Object.freeze({ id: 'slot_3', label: '手动卷宗叁', kind: 'manual' }),
  Object.freeze({ id: 'autosave', label: '自动纪事卷宗', kind: 'auto' }),
  Object.freeze({ id: 'quicksave', label: '速存纪事卷宗', kind: 'quick' })
]);

export const VALID_SAVE_SLOT_IDS = Object.freeze(
  SAVE_SLOT_DEFINITIONS.map((s) => s.id)
);

function sanitizeSlotId(slotId) {
  const raw = String(slotId || 'slot_1').trim().toLowerCase();
  if (VALID_SAVE_SLOT_IDS.includes(raw)) return raw;
  const cleaned = raw.replace(/[^a-z0-9_-]/g, '');
  return cleaned || 'slot_1';
}

function getSlotLabel(slotId) {
  const found = SAVE_SLOT_DEFINITIONS.find((s) => s.id === slotId);
  return found ? found.label : `卷宗 (${slotId})`;
}

export function computeCrc32Checksum(text) {
  let crc = 0xffffffff;
  const str = String(text ?? '');
  for (let i = 0; i < str.length; i += 1) {
    crc ^= str.charCodeAt(i) & 0xff;
    for (let b = 0; b < 8; b += 1) {
      const mask = -(crc & 1);
      crc = (crc >>> 1) ^ (0xedb88320 & mask);
    }
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

export function computeFnv1aChecksum(text) {
  let hash = 0x811c9dc5;
  const str = String(text ?? '');
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function verifySaveChecksum(snapshotOrJson) {
  let parsed = snapshotOrJson;
  if (typeof snapshotOrJson === 'string') {
    try {
      parsed = JSON.parse(snapshotOrJson);
    } catch (_err) {
      return {
        validJson: false,
        hasChecksum: false,
        checksumVerified: false,
        crc32Verified: false,
        tamperDetected: true,
        expectedChecksum: null,
        providedChecksum: null,
        expectedCrc32: null,
        providedCrc32: null
      };
    }
  }
  if (!parsed || typeof parsed !== 'object') {
    return {
      validJson: false,
      hasChecksum: false,
      checksumVerified: false,
      crc32Verified: false,
      tamperDetected: true,
      expectedChecksum: null,
      providedChecksum: null,
      expectedCrc32: null,
      providedCrc32: null
    };
  }
  const hasFnv = typeof parsed.checksum === 'string';
  const hasCrc = typeof parsed.crc32Signature === 'string';
  if (!hasFnv && !hasCrc) {
    return {
      validJson: true,
      hasChecksum: false,
      checksumVerified: true,
      crc32Verified: true,
      tamperDetected: false,
      expectedChecksum: null,
      providedChecksum: null,
      expectedCrc32: null,
      providedCrc32: null
    };
  }
  const { checksum, _loadedFromBackend, ...restWithCrc } = parsed;
  const expectedChecksum = hasFnv ? computeFnv1aChecksum(JSON.stringify(restWithCrc)) : null;
  const fnvOk = !hasFnv || expectedChecksum === checksum;

  let expectedCrc32 = null;
  let crcOk = true;
  if (hasCrc) {
    const { crc32Signature, ...restWithoutCrc } = restWithCrc;
    expectedCrc32 = computeCrc32Checksum(JSON.stringify(restWithoutCrc));
    crcOk = expectedCrc32 === crc32Signature;
  }

  const checksumVerified = fnvOk && crcOk;
  return {
    validJson: true,
    hasChecksum: true,
    checksumVerified,
    crc32Verified: crcOk,
    tamperDetected: !checksumVerified,
    expectedChecksum,
    providedChecksum: hasFnv ? checksum : null,
    expectedCrc32,
    providedCrc32: hasCrc ? parsed.crc32Signature : null
  };
}

function clonePosition(pos, fallback = { x: 0, y: 0, z: 0 }) {
  if (!pos || typeof pos !== 'object') return { ...fallback };
  return {
    x: Number(pos.x ?? fallback.x) || 0,
    y: Number(pos.y ?? fallback.y) || 0,
    z: Number(pos.z ?? fallback.z) || 0
  };
}

function safeCloneJson(obj, fallback = null) {
  if (obj === undefined || obj === null) return fallback;
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch (_err) {
    return fallback;
  }
}

function uniqueStringArray(arr) {
  if (!Array.isArray(arr)) return [];
  const out = [];
  const seen = new Set();
  for (const item of arr) {
    if (item === undefined || item === null) continue;
    const str = String(typeof item === 'object' ? item.id || item.relicId || item.dishId || '' : item).trim();
    if (str && !seen.has(str)) {
      seen.add(str);
      out.push(str);
    }
  }
  return out;
}

const MOUNT_ID_ALIAS_MAP_V18 = Object.freeze({
  giant_jelly_slime: 'mount_giant_jelly_slime',
  mount_giant_slime: 'mount_giant_jelly_slime',
  jelly_slime_mount: 'mount_giant_jelly_slime',
  crimson_gliding_wyvern: 'mount_crimson_gliding_subdragon',
  crimson_gliding_subdragon: 'mount_crimson_gliding_subdragon',
  mount_crimson_gliding_wyvern: 'mount_crimson_gliding_subdragon',
  bactrian_pack_camel: 'mount_bactrian_pack_camel',
  bactrian_camel: 'mount_bactrian_pack_camel',
});

function resolveCanonicalMountIdV18(rawId) {
  const key = String(rawId || '').trim();
  if (!key) return '';
  return MOUNT_ID_ALIAS_MAP_V18[key] || key;
}

function finiteNumberOr(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function normalizePartyMember(unit, index = 0) {
  if (!unit || typeof unit !== 'object') return null;
  const maxHp = Math.max(1, finiteNumberOr(unit.maxHp, Math.max(1, finiteNumberOr(unit.hp, 12))));
  const hp = Math.max(0, finiteNumberOr(unit.hp, maxHp));
  const maxPoise = Math.max(0, finiteNumberOr(unit.maxPoise, 45));
  const poise = Math.max(0, finiteNumberOr(unit.poise, maxPoise));

  const member = {
    id: String(unit.id || `party_${index}`),
    name: String(unit.name || '无名远征者'),
    raceId: String(unit.raceId || unit.originId || 'human'),
    subraceId: unit.subraceId ? String(unit.subraceId) : null,
    raceName: unit.raceName ? String(unit.raceName) : '',
    classId: String(unit.classId || 'fighter'),
    subclassId: unit.subclassId ? String(unit.subclassId) : null,
    className: unit.className ? String(unit.className) : '',
    backgroundId: String(unit.backgroundId || unit.relicId || 'wayfarer'),
    level: Math.min(12, Math.max(1, Math.floor(finiteNumberOr(unit.level, 1)))),
    xp: Math.max(0, finiteNumberOr(unit.xp, 0)),
    hp,
    maxHp,
    tempHp: Math.max(0, finiteNumberOr(unit.tempHp, 0)),
    ac: finiteNumberOr(unit.ac ?? unit.baseAC, 13),
    poise,
    maxPoise,
    weaknesses: Array.isArray(unit.weaknesses) ? [...unit.weaknesses] : [],
    abilities:
      unit.abilities && typeof unit.abilities === 'object'
        ? { ...unit.abilities }
        : { STR: 12, DEX: 12, CON: 12, INT: 12, WIS: 12, CHA: 12 },
    feats: Array.isArray(unit.feats) ? [...unit.feats] : [],
    knownActions: Array.isArray(unit.knownActions) ? [...unit.knownActions] : [],
    equipped:
      unit.equipped && typeof unit.equipped === 'object'
        ? safeCloneJson(unit.equipped, {})
        : unit.equipment && typeof unit.equipment === 'object'
          ? safeCloneJson(unit.equipment, {})
          : {},
    equippedAffixItems:
      unit.equippedAffixItems && typeof unit.equippedAffixItems === 'object'
        ? safeCloneJson(unit.equippedAffixItems, {})
        : null,
    spellSlots:
      unit.spellSlots && typeof unit.spellSlots === 'object'
        ? { ...unit.spellSlots }
        : {},
    maxSpellSlots:
      unit.maxSpellSlots && typeof unit.maxSpellSlots === 'object'
        ? { ...unit.maxSpellSlots }
        : {},
    isPactMagic: Boolean(unit.isPactMagic),
    pactSlots: Math.max(0, finiteNumberOr(unit.pactSlots, 0)),
    maxPactSlots: Math.max(0, finiteNumberOr(unit.maxPactSlots, 0)),
    pactSlotLevel: Math.max(0, finiteNumberOr(unit.pactSlotLevel, 1)),
    mysticArcanumLv6: unit.mysticArcanumLv6 ? safeCloneJson(unit.mysticArcanumLv6) : null,
    activeMealBuff: unit.activeMealBuff ? safeCloneJson(unit.activeMealBuff) : null,
    activeMonsterCuisineBuff: unit.activeMonsterCuisineBuff
      ? safeCloneJson(unit.activeMonsterCuisineBuff)
      : null,
    guildRankBonus: unit.guildRankBonus ? safeCloneJson(unit.guildRankBonus) : null,
    overskillBonuses: unit.overskillBonuses ? safeCloneJson(unit.overskillBonuses) : null,
    activeElixirBuff: unit.activeElixirBuff ? safeCloneJson(unit.activeElixirBuff) : null,
    activeWeaponOil: unit.activeWeaponOil ? safeCloneJson(unit.activeWeaponOil) : null,
    voxelMorph: unit.voxelMorph ? safeCloneJson(unit.voxelMorph) : null,
    isGuildMercenary: Boolean(unit.isGuildMercenary),
    mercenaryId: unit.mercenaryId ? String(unit.mercenaryId) : null,
    paperdollVisualLoadout: unit.paperdollVisualLoadout
      ? safeCloneJson(unit.paperdollVisualLoadout, null)
      : null,
    activeArmorSetAwakening: unit.activeArmorSetAwakening
      ? safeCloneJson(unit.activeArmorSetAwakening, null)
      : null,
    cloakCrestId: unit.cloakCrestId ? String(unit.cloakCrestId) : null,
    bondedMountId: unit.bondedMountId
      ? resolveCanonicalMountIdV18(unit.bondedMountId)
      : null,
    equipment:
      unit.equipment && typeof unit.equipment === 'object'
        ? safeCloneJson(unit.equipment, {})
        : unit.equipped && typeof unit.equipped === 'object'
          ? safeCloneJson(unit.equipped, {})
          : {},
    conditions: Array.isArray(unit.conditions) ? safeCloneJson(unit.conditions, []) : [],
    position: clonePosition(unit.position)
  };

  if (unit.v19AppearanceSpec && typeof unit.v19AppearanceSpec === 'object') {
    member.v19AppearanceSpec = scrubForbiddenAffinityNumbersDeep(
      safeCloneJson(unit.v19AppearanceSpec, {})
    );
  }
  if (unit.appearanceMorph && typeof unit.appearanceMorph === 'object') {
    member.appearanceMorph = scrubForbiddenAffinityNumbersDeep(
      safeCloneJson(unit.appearanceMorph, {})
    );
  }
  if (typeof unit.originId === 'string' && unit.originId.trim()) {
    member.originId = unit.originId.trim();
  }
  if (typeof unit.originBackgroundId === 'string' && unit.originBackgroundId.trim()) {
    member.originBackgroundId = unit.originBackgroundId.trim();
  }
  if (typeof unit.allegianceFactionId === 'string' && unit.allegianceFactionId.trim()) {
    member.allegianceFactionId = unit.allegianceFactionId.trim();
  }
  if (typeof unit.isAlive === 'boolean') {
    member.isAlive = unit.isAlive;
  }
  if (typeof unit.isDead === 'boolean') {
    member.isDead = unit.isDead;
  }
  if (typeof unit.isDowned === 'boolean') {
    member.isDowned = unit.isDowned;
  }
  if (unit.deathSaves && typeof unit.deathSaves === 'object') {
    member.deathSaves = safeCloneJson(unit.deathSaves, null);
  }

  return member;
}

function normalizeNeutralEnclaveDiplomacyState(rawDiplomacy = null) {
  const defaultFactions = {};
  for (const f of CANONICAL_SIX_NEUTRAL_FACTIONS_V17) {
    defaultFactions[f.id] = {
      factionId: f.id,
      nameZh: f.nameZh,
      reputation: 0,
      treatyTier: 'neutral',
      tradePassActive: false,
      mutualDefensePact: false,
      enclavesTrustedCount: 0,
    };
  }

  if (!rawDiplomacy || typeof rawDiplomacy !== 'object') {
    return {
      schemaRev: 18,
      factions: defaultFactions,
      enclaveStates: {},
      signedTreaties: [],
      lastDiplomaticEnvoyDay: 1,
    };
  }

  const incomingFactions = rawDiplomacy.factions && typeof rawDiplomacy.factions === 'object'
    ? rawDiplomacy.factions
    : {};
  const mergedFactions = { ...defaultFactions };
  for (const [fId, fVal] of Object.entries(incomingFactions)) {
    if (!fVal || typeof fVal !== 'object') {
      const numRep = Math.max(-100, Math.min(100, Number(fVal) || 0));
      mergedFactions[fId] = {
        ...(mergedFactions[fId] || { factionId: fId, nameZh: fId }),
        reputation: numRep,
        treatyTier: numRep >= 75 ? 'sworn_pact' : numRep >= 35 ? 'trade_accord' : numRep <= -35 ? 'embargo' : 'neutral',
        tradePassActive: numRep >= 25,
        mutualDefensePact: numRep >= 75,
        enclavesTrustedCount: numRep >= 35 ? 1 : 0,
      };
    } else {
      const rep = Math.max(-100, Math.min(100, Number(fVal.reputation ?? 0)));
      mergedFactions[fId] = {
        ...(mergedFactions[fId] || { factionId: fId, nameZh: fVal.nameZh || fId }),
        ...safeCloneJson(fVal, {}),
        reputation: rep,
        treatyTier: String(
          fVal.treatyTier ||
            (rep >= 75 ? 'sworn_pact' : rep >= 35 ? 'trade_accord' : rep <= -35 ? 'embargo' : 'neutral')
        ),
        tradePassActive: Boolean(fVal.tradePassActive ?? rep >= 25),
        mutualDefensePact: Boolean(fVal.mutualDefensePact ?? rep >= 75),
      };
    }
  }

  return {
    schemaRev: 18,
    factions: mergedFactions,
    enclaveStates:
      rawDiplomacy.enclaveStates && typeof rawDiplomacy.enclaveStates === 'object'
        ? safeCloneJson(rawDiplomacy.enclaveStates, {})
        : {},
    signedTreaties: Array.isArray(rawDiplomacy.signedTreaties)
      ? safeCloneJson(rawDiplomacy.signedTreaties, [])
      : [],
    lastDiplomaticEnvoyDay: Math.max(1, Number(rawDiplomacy.lastDiplomaticEnvoyDay ?? 1)),
  };
}

function normalizeMountBondAndPackState(
  rawMountBond = null,
  legacyMountStable = null,
  rawEcologyV18 = null
) {
  const rawMountRecords = {};
  const ingestRecordSource = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    for (const [k, v] of Object.entries(obj)) {
      const canonicalKey = resolveCanonicalMountIdV18(k);
      if (!canonicalKey) continue;
      if (v && typeof v === 'object') {
        rawMountRecords[canonicalKey] = {
          ...(rawMountRecords[canonicalKey] || {}),
          ...v
        };
      } else if (typeof v === 'boolean') {
        rawMountRecords[canonicalKey] = {
          ...(rawMountRecords[canonicalKey] || {}),
          unlocked: v
        };
      }
    }
  };

  if (legacyMountStable && typeof legacyMountStable.stableRecords === 'object') {
    ingestRecordSource(legacyMountStable.stableRecords);
  }
  if (Array.isArray(legacyMountStable?.unlockedMountIds)) {
    for (const mId of legacyMountStable.unlockedMountIds) {
      const canonicalKey = resolveCanonicalMountIdV18(mId);
      if (canonicalKey) {
        rawMountRecords[canonicalKey] = {
          ...(rawMountRecords[canonicalKey] || {}),
          unlocked: true
        };
      }
    }
  }
  if (rawMountBond && typeof rawMountBond.mounts === 'object') {
    ingestRecordSource(rawMountBond.mounts);
  }
  if (Array.isArray(rawEcologyV18?.tamedMountIds)) {
    for (const mId of rawEcologyV18.tamedMountIds) {
      const canonicalKey = resolveCanonicalMountIdV18(mId);
      if (canonicalKey) {
        rawMountRecords[canonicalKey] = {
          ...(rawMountRecords[canonicalKey] || {}),
          unlocked: true
        };
      }
    }
  }
  if (rawEcologyV18?.giantJellySlimeTamed || rawEcologyV18?.fourteenMountsLedger?.giantJellySlimeTamed) {
    rawMountRecords.mount_giant_jelly_slime = {
      ...(rawMountRecords.mount_giant_jelly_slime || {}),
      unlocked: true
    };
  }
  if (
    rawEcologyV18?.crimsonGlidingSubdragonTamed ||
    rawEcologyV18?.fourteenMountsLedger?.crimsonGlidingSubdragonTamed
  ) {
    rawMountRecords.mount_crimson_gliding_subdragon = {
      ...(rawMountRecords.mount_crimson_gliding_subdragon || {}),
      unlocked: true
    };
  }

  const mounts = {};
  for (const mId of CANONICAL_FOURTEEN_MOUNT_IDS_V18) {
    const raw = rawMountRecords[mId] || {};
    const isCamel = mId === 'mount_bactrian_pack_camel';
    const isStarter = mId === 'mount_morningstar_warhorse';
    mounts[mId] = {
      mountId: mId,
      unlocked: Boolean(raw.unlocked ?? isStarter),
      bondLevel: Math.max(1, Math.min(10, Number(raw.bondLevel ?? 1))),
      bondXp: Math.max(0, Number(raw.bondXp ?? 0)),
      satiety: Math.max(0, Math.min(100, Number(raw.satiety ?? 80))),
      carryCapacityBonusKg: Number(
        raw.carryCapacityBonusKg ?? (isCamel ? BACTRIAN_CAMEL_CARRY_BONUS_KG : 0)
      ),
      timesSummoned: Math.max(0, Number(raw.timesSummoned ?? 0)),
      distanceRiddenMeters: Math.max(0, Number(raw.distanceRiddenMeters ?? 0)),
    };
  }

  for (const [extraId, raw] of Object.entries(rawMountRecords)) {
    if (!mounts[extraId] && raw && typeof raw === 'object') {
      mounts[extraId] = {
        mountId: extraId,
        unlocked: Boolean(raw.unlocked),
        bondLevel: Math.max(1, Math.min(10, Number(raw.bondLevel ?? 1))),
        bondXp: Math.max(0, Number(raw.bondXp ?? 0)),
        satiety: Math.max(0, Math.min(100, Number(raw.satiety ?? 80))),
        carryCapacityBonusKg: Number(raw.carryCapacityBonusKg ?? 0),
        timesSummoned: Math.max(0, Number(raw.timesSummoned ?? 0)),
        distanceRiddenMeters: Math.max(0, Number(raw.distanceRiddenMeters ?? 0)),
      };
    }
  }

  const activePackMountId = resolveCanonicalMountIdV18(
    rawMountBond?.activePackMountId ||
      (mounts.mount_bactrian_pack_camel?.unlocked ? 'mount_bactrian_pack_camel' : '')
  );
  if (activePackMountId === 'mount_bactrian_pack_camel' && mounts.mount_bactrian_pack_camel) {
    mounts.mount_bactrian_pack_camel.unlocked = true;
  }
  const camelActive =
    activePackMountId === 'mount_bactrian_pack_camel' &&
    Boolean(mounts.mount_bactrian_pack_camel?.unlocked);

  return {
    schemaRev: 18,
    activeMountId: resolveCanonicalMountIdV18(
      rawMountBond?.activeMountId ||
        legacyMountStable?.selectedMountId ||
        'mount_morningstar_warhorse'
    ),
    activePackMountId: activePackMountId || null,
    packDonkeyActive: Boolean(rawMountBond?.packDonkeyActive ?? true),
    totalCarryCapacityBonusKg: Number(
      rawMountBond?.totalCarryCapacityBonusKg ??
        (camelActive ? BACTRIAN_CAMEL_CARRY_BONUS_KG : 0)
    ),
    bactrianCamelPackCargo: Array.isArray(rawMountBond?.bactrianCamelPackCargo)
      ? safeCloneJson(rawMountBond.bactrianCamelPackCargo, [])
      : [],
    mounts,
  };
}

function normalizeArmorSetAwakeningState(rawSetState = null, normalizedParty = []) {
  const unlockedSets = new Set(Array.isArray(rawSetState?.unlockedSetIds) ? rawSetState.unlockedSetIds : []);
  const awakenedByUnit =
    rawSetState?.awakenedByUnit && typeof rawSetState.awakenedByUnit === 'object'
      ? safeCloneJson(rawSetState.awakenedByUnit, {})
      : {};

  for (const member of normalizedParty) {
    if (member?.activeArmorSetAwakening?.setId) {
      unlockedSets.add(member.activeArmorSetAwakening.setId);
      awakenedByUnit[member.id] = safeCloneJson(member.activeArmorSetAwakening, null);
    }
  }

  return {
    schemaRev: 18,
    unlockedSetIds: Array.from(unlockedSets),
    masteredWeaponFamilies: Array.isArray(rawSetState?.masteredWeaponFamilies)
      ? [...new Set(rawSetState.masteredWeaponFamilies.map(String))]
      : [],
    unlockedCloakCrests: Array.isArray(rawSetState?.unlockedCloakCrests)
      ? [...new Set(rawSetState.unlockedCloakCrests.map(String))]
      : [],
    awakenedByUnit,
  };
}

function normalizeWorldEvolutionState(rawWorldEvo = null) {
  if (!rawWorldEvo || typeof rawWorldEvo !== 'object') {
    return {
      schemaRev: 18,
      townStates: {},
      neutralEnclaveAndDenStates: {},
      hostileFortressStates: {},
      merchantRotationDay: 1,
      wanderingPeddlerStopIndex: 0,
      barterLedgerCount: 0,
      appraisedRelicHistory: [],
    };
  }
  return {
    schemaRev: 18,
    townStates:
      rawWorldEvo.townStates && typeof rawWorldEvo.townStates === 'object'
        ? safeCloneJson(rawWorldEvo.townStates, {})
        : {},
    neutralEnclaveAndDenStates:
      rawWorldEvo.neutralEnclaveAndDenStates && typeof rawWorldEvo.neutralEnclaveAndDenStates === 'object'
        ? safeCloneJson(rawWorldEvo.neutralEnclaveAndDenStates, {})
        : {},
    hostileFortressStates:
      rawWorldEvo.hostileFortressStates && typeof rawWorldEvo.hostileFortressStates === 'object'
        ? safeCloneJson(rawWorldEvo.hostileFortressStates, {})
        : {},
    merchantRotationDay: Math.max(1, Number(rawWorldEvo.merchantRotationDay ?? 1)),
    wanderingPeddlerStopIndex: Math.max(0, Number(rawWorldEvo.wanderingPeddlerStopIndex ?? 0)),
    barterLedgerCount: Math.max(0, Number(rawWorldEvo.barterLedgerCount ?? 0)),
    appraisedRelicHistory: Array.isArray(rawWorldEvo.appraisedRelicHistory)
      ? safeCloneJson(rawWorldEvo.appraisedRelicHistory, [])
      : [],
  };
}

/* ==========================================================================
 * V18 CORE SUBSYSTEM NORMALIZERS (100% LOSSLESS V12~V17 MIGRATION)
 * ========================================================================== */

function normalizeDungeonMeshiCulinaryState(
  rawCulinary = null,
  legacyFishingCooking = null,
  legacyActiveMealBuff = null
) {
  const src = rawCulinary && typeof rawCulinary === 'object' ? rawCulinary : {};
  const preppedIngredientStocks = {};
  for (const ingId of CANONICAL_V18_MONSTER_INGREDIENT_IDS) {
    preppedIngredientStocks[ingId] = 0;
  }

  const incomingStocks =
    (src.preppedIngredientStocks && typeof src.preppedIngredientStocks === 'object' && src.preppedIngredientStocks) ||
    (src.ingredientStocks && typeof src.ingredientStocks === 'object' && src.ingredientStocks) ||
    {};
  for (const [k, qty] of Object.entries(incomingStocks)) {
    const cleanKey = String(k || '').trim();
    if (!cleanKey) continue;
    preppedIngredientStocks[cleanKey] = Math.max(0, Math.floor(Number(qty) || 0));
  }

  const unlockedSet = new Set([
    ...uniqueStringArray(src.unlockedDishIds),
    ...uniqueStringArray(src.unlockedDishes),
  ]);
  const tastedSet = new Set([
    ...uniqueStringArray(src.tastedDishIds),
    ...uniqueStringArray(src.cookedDishIds),
  ]);

  if (Array.isArray(legacyFishingCooking?.unlockedMonsterRecipes)) {
    for (const rId of uniqueStringArray(legacyFishingCooking.unlockedMonsterRecipes)) {
      unlockedSet.add(rId);
    }
  }

  const incomingCodex =
    src.cookedDishCodex && typeof src.cookedDishCodex === 'object'
      ? src.cookedDishCodex
      : {};
  const cookedDishCodex = {};
  const allKnownDishIds = new Set([
    ...CANONICAL_V18_DUNGEON_MESHI_DISH_IDS,
    ...Object.keys(incomingCodex),
    ...unlockedSet,
    ...tastedSet,
  ]);

  let computedCookedMeals = 0;
  for (const dishId of allKnownDishIds) {
    const rawEntry = incomingCodex[dishId] && typeof incomingCodex[dishId] === 'object'
      ? incomingCodex[dishId]
      : {};
    const cookedCount = Math.max(0, Math.floor(Number(rawEntry.cookedCount ?? (tastedSet.has(dishId) ? 1 : 0))));
    const tasted = Boolean(rawEntry.tasted ?? (cookedCount > 0 || tastedSet.has(dishId)));
    const unlocked = Boolean(rawEntry.unlocked ?? (tasted || unlockedSet.has(dishId)));
    if (unlocked) unlockedSet.add(dishId);
    if (tasted) tastedSet.add(dishId);
    computedCookedMeals += cookedCount;
    cookedDishCodex[dishId] = {
      dishId,
      unlocked,
      tasted,
      cookedCount,
      bestStarRating: Math.max(0, Math.min(5, Number(rawEntry.bestStarRating ?? (tasted ? 3 : 0)))),
      firstCookedDay: rawEntry.firstCookedDay ? Math.max(1, Number(rawEntry.firstCookedDay)) : null,
    };
  }

  let totalPreppedUnits = 0;
  let stockedIngredientTypesCount = 0;
  for (const qty of Object.values(preppedIngredientStocks)) {
    if (qty > 0) {
      stockedIngredientTypesCount += 1;
      totalPreppedUnits += qty;
    }
  }

  const rawBuffs = Array.isArray(src.activeMonsterCuisineBuffs)
    ? src.activeMonsterCuisineBuffs
    : Array.isArray(src.activeBuffs)
      ? src.activeBuffs
      : [];
  const activeMonsterCuisineBuffs = rawBuffs
    .filter((b) => b && typeof b === 'object')
    .map((b, idx) => ({
      buffId: String(b.buffId || b.id || `monster_meal_buff_${idx}`),
      dishId: String(b.dishId || 'dish_01_scorpion_walking_mushroom_hotpot'),
      labelZh: String(b.labelZh || b.nameZh || '迷宫魔物热汤暖胃增益'),
      remainingTurns: Math.max(0, Number(b.remainingTurns ?? 12)),
      blizzardColdResistPct: Math.max(0, Math.min(100, Number(b.blizzardColdResistPct ?? 0))),
      petrificationResistPct: Math.max(0, Math.min(100, Number(b.petrificationResistPct ?? 0))),
      poisonMiasmaResistPct: Math.max(0, Math.min(100, Number(b.poisonMiasmaResistPct ?? 0))),
      statModifiers: b.statModifiers && typeof b.statModifiers === 'object'
        ? safeCloneJson(b.statModifiers, {})
        : {},
    }));

  if (
    activeMonsterCuisineBuffs.length === 0 &&
    legacyActiveMealBuff &&
    typeof legacyActiveMealBuff === 'object' &&
    legacyActiveMealBuff.isDungeonMeshi
  ) {
    activeMonsterCuisineBuffs.push({
      buffId: String(legacyActiveMealBuff.id || 'legacy_monster_meal_buff'),
      dishId: String(legacyActiveMealBuff.dishId || 'dish_01_scorpion_walking_mushroom_hotpot'),
      labelZh: String(legacyActiveMealBuff.nameZh || legacyActiveMealBuff.title || '迷宫魔物料理增益'),
      remainingTurns: Math.max(0, Number(legacyActiveMealBuff.remainingTurns ?? 10)),
      blizzardColdResistPct: Math.max(0, Number(legacyActiveMealBuff.blizzardColdResistPct ?? 25)),
      petrificationResistPct: Math.max(0, Number(legacyActiveMealBuff.petrificationResistPct ?? 25)),
      poisonMiasmaResistPct: Math.max(0, Number(legacyActiveMealBuff.poisonMiasmaResistPct ?? 0)),
      statModifiers: safeCloneJson(legacyActiveMealBuff.statModifiers, {}),
    });
  }

  const maxBlizzardRes = activeMonsterCuisineBuffs.reduce(
    (m, b) => Math.max(m, b.blizzardColdResistPct || 0),
    Number(src.activeResistances?.blizzardColdResistPct ?? src.blizzardColdResistPct ?? 0)
  );
  const maxPetrifyRes = activeMonsterCuisineBuffs.reduce(
    (m, b) => Math.max(m, b.petrificationResistPct || 0),
    Number(src.activeResistances?.petrificationResistPct ?? src.petrificationResistPct ?? 0)
  );
  const maxPoisonRes = activeMonsterCuisineBuffs.reduce(
    (m, b) => Math.max(m, b.poisonMiasmaResistPct || 0),
    Number(src.activeResistances?.poisonMiasmaResistPct ?? src.poisonMiasmaResistPct ?? 0)
  );

  const unlockedDishIds = Array.from(unlockedSet);
  const tastedDishIds = Array.from(tastedSet);
  const safeHouseCauldronMealsCooked = Math.max(
    computedCookedMeals,
    Math.floor(Number(src.safeHouseCauldronMealsCooked ?? src.totalCookedMealsCount ?? 0))
  );

  return {
    schemaRev: 18,
    catalogIngredientCapacity: 36,
    catalogDishCapacity: 28,
    preppedIngredientStocks,
    stockedIngredientTypesCount,
    totalPreppedUnits,
    unlockedDishIds,
    tastedDishIds,
    cookedDishCodex,
    safeHouseCauldronMealsCooked,
    firstHotpotCooked: Boolean(
      src.firstHotpotCooked ||
        safeHouseCauldronMealsCooked > 0 ||
        tastedSet.has('dish_01_scorpion_walking_mushroom_hotpot')
    ),
    allTwentyEightDishesCompleted: tastedDishIds.length >= 28,
    satietyPoints: Math.max(0, Math.min(120, Number(src.satietyPoints ?? src.satiety ?? 100))),
    activeMonsterCuisineBuffs,
    activeResistances: {
      blizzardColdResistPct: Math.max(0, Math.min(100, maxBlizzardRes)),
      petrificationResistPct: Math.max(0, Math.min(100, maxPetrifyRes)),
      poisonMiasmaResistPct: Math.max(0, Math.min(100, maxPoisonRes)),
      abyssSanityWardPct: Math.max(
        0,
        Math.min(100, Number(src.activeResistances?.abyssSanityWardPct ?? 0))
      ),
    },
  };
}

const LEGACY_GUILD_RANK_MAP_V18 = Object.freeze({
  F: 'F',
  E: 'E',
  D: 'D',
  C: 'C',
  B: 'B',
  A: 'A',
  S: 'S',
  SS: 'SSS',
  SSS: 'SSS',
  IRON: 'F',
  GREY_IRON: 'F',
  BRONZE: 'E',
  SILVER: 'D',
  GOLD: 'C',
  PLATINUM: 'S',
  MITHRIL: 'B',
  ADAMANTINE: 'A',
  ORICHALCUM: 'SSS',
});

function detectSpatialPouchTierFromInventory(inventory = []) {
  if (!Array.isArray(inventory)) return 'none';
  let best = 'none';
  const rank = { none: 0, tier1: 1, tier2: 2, tier3: 3 };
  for (const entry of inventory) {
    const itemId = String(typeof entry === 'string' ? entry : entry?.id || entry?.itemId || '').toLowerCase();
    if (!itemId) continue;
    if (itemId.includes('tier3') && (itemId.includes('spatial') || itemId.includes('pouch') || itemId.includes('bag'))) {
      best = 'tier3';
    } else if (
      rank[best] < 2 &&
      itemId.includes('tier2') &&
      (itemId.includes('spatial') || itemId.includes('pouch') || itemId.includes('bag'))
    ) {
      best = 'tier2';
    } else if (
      rank[best] < 1 &&
      (itemId.includes('spatial_pouch') || itemId.includes('dimensional_pouch') || itemId.includes('holding_bag'))
    ) {
      best = 'tier1';
    }
  }
  return best;
}

function normalizeIsekaiGuildAndAppraisalState(
  rawIsekai = null,
  legacyGuildState = null,
  worldEvolutionState = null,
  inventory = []
) {
  const src = rawIsekai && typeof rawIsekai === 'object' ? rawIsekai : {};
  const leg = legacyGuildState && typeof legacyGuildState === 'object' ? legacyGuildState : {};

  const isRegistered = Boolean(src.isRegistered ?? leg.isRegistered ?? Boolean(src.currentRank || leg.currentRank));
  const rawRankStr = String(src.currentRank || leg.currentRank || (isRegistered ? 'F' : 'F'))
    .trim()
    .toUpperCase();
  const currentRank = LEGACY_GUILD_RANK_MAP_V18[rawRankStr] || 'F';
  const rankMeta =
    CANONICAL_EIGHT_GUILD_RANKS_V18.find((r) => r.rank === currentRank) ||
    CANONICAL_EIGHT_GUILD_RANKS_V18[0];

  const gpMeritPoints = Math.max(
    0,
    Math.floor(
      Number(
        src.gpMeritPoints ??
          src.guildPoints ??
          leg.gpMeritPoints ??
          leg.guildPoints ??
          leg.meritPoints ??
          rankMeta.minGp
      ) || 0
    )
  );

  const decipheredSet = new Set([
    ...uniqueStringArray(src.decipheredRelicIds),
    ...uniqueStringArray(src.appraisedRelicIds),
    ...uniqueStringArray(leg.decipheredRelicIds),
    ...uniqueStringArray(worldEvolutionState?.appraisedRelicHistory),
  ]);
  const decipheredRelicIds = Array.from(decipheredSet);

  const rawTier = String(
    src.spatialStoragePouchTier ||
      leg.spatialStoragePouchTier ||
      detectSpatialPouchTierFromInventory(inventory) ||
      'none'
  )
    .trim()
    .toLowerCase();
  const spatialStoragePouchTier = Object.prototype.hasOwnProperty.call(
    CANONICAL_SPATIAL_POUCH_CARRY_BONUS_V18,
    rawTier
  )
    ? rawTier
    : 'none';

  const spatialCarryCapacityBonusKg = Math.max(
    CANONICAL_SPATIAL_POUCH_CARRY_BONUS_V18[spatialStoragePouchTier] || 0,
    Number(src.spatialCarryCapacityBonusKg ?? leg.spatialCarryCapacityBonusKg ?? 0) || 0
  );

  const settledCommissionIds = uniqueStringArray([
    ...(Array.isArray(src.settledCommissionIds) ? src.settledCommissionIds : []),
    ...(Array.isArray(leg.settledIsekaiCommissionIds) ? leg.settledIsekaiCommissionIds : []),
    ...(Array.isArray(leg.completedIsekaiCommissions) ? leg.completedIsekaiCommissions : []),
  ]);

  const storyEchoStamps = uniqueStringArray([
    ...(Array.isArray(src.storyEchoStamps) ? src.storyEchoStamps : []),
    ...(Array.isArray(leg.storyEchoStamps) ? leg.storyEchoStamps : []),
  ]);

  const incomingLedger =
    (src.monsterCoreExchangeLedger && typeof src.monsterCoreExchangeLedger === 'object' && src.monsterCoreExchangeLedger) ||
    (leg.monsterCoreExchangeLedger && typeof leg.monsterCoreExchangeLedger === 'object' && leg.monsterCoreExchangeLedger) ||
    {};

  return {
    schemaRev: 18,
    isRegistered,
    currentRank,
    metalPlateId: String(src.metalPlateId || rankMeta.plateId),
    metalPlateNameZh: String(src.metalPlateNameZh || rankMeta.nameZh),
    gpMeritPoints,
    monsterCoreExchangeLedger: {
      totalCoresExchanged: Math.max(0, Math.floor(Number(incomingLedger.totalCoresExchanged ?? 0))),
      totalGoldEarned: Math.max(0, Math.floor(Number(incomingLedger.totalGoldEarned ?? 0))),
      byRankTier:
        incomingLedger.byRankTier && typeof incomingLedger.byRankTier === 'object'
          ? safeCloneJson(incomingLedger.byRankTier, {})
          : {},
    },
    totalRelicsCatalogCount: 14,
    decipheredRelicIds,
    allFourteenRelicsDeciphered: decipheredRelicIds.length >= 14,
    appraisalHistory: Array.isArray(src.appraisalHistory)
      ? safeCloneJson(src.appraisalHistory, [])
      : [],
    spatialStoragePouchTier,
    spatialCarryCapacityBonusKg,
    totalIsekaiCommissionsCatalogCount: 16,
    settledCommissionIds,
    storyEchoStamps,
  };
}

function normalizeInterconnectedSagaSnapshot(
  rawSagaSnap = null,
  worldFlags = {},
  sideQuestStates = {},
  legacyEncounterState = null
) {
  const src = rawSagaSnap && typeof rawSagaSnap === 'object' ? rawSagaSnap : {};
  const incomingSagas = src.sagas && typeof src.sagas === 'object' ? src.sagas : {};
  const sagas = {};
  const completedSet = new Set(uniqueStringArray(src.completedSagaIds));

  for (const def of CANONICAL_TWELVE_SAGA_DEFINITIONS_V18) {
    const rawEntry = incomingSagas[def.id] && typeof incomingSagas[def.id] === 'object'
      ? incomingSagas[def.id]
      : {};
    const flagCompleted = Boolean(
      worldFlags?.[`${def.id}_completed`] || worldFlags?.[`v18_${def.id}_complete`]
    );
    const seq = uniqueStringArray(
      rawEntry.triggeredNodeSequence || rawEntry.visitedNodes || []
    );
    const outOfOrderEchoes = uniqueStringArray(
      rawEntry.outOfOrderEchoes || rawEntry.outOfOrderIntertextualFlags || []
    );
    let status = String(rawEntry.status || '').trim();
    if (!status) {
      if (completedSet.has(def.id) || flagCompleted) {
        status = 'completed';
      } else if (seq.length > 0 || outOfOrderEchoes.length > 0) {
        status = 'in_progress';
      } else {
        status = 'unstarted';
      }
    }
    if (status === 'completed') {
      completedSet.add(def.id);
    }
    sagas[def.id] = {
      sagaId: def.id,
      titleZh: String(rawEntry.titleZh || def.titleZh),
      status,
      triggeredNodeSequence: seq,
      outOfOrderEchoes,
      epilogueUnlocked: Boolean(rawEntry.epilogueUnlocked ?? status === 'completed'),
      completedAtDay: rawEntry.completedAtDay ? Math.max(1, Number(rawEntry.completedAtDay)) : null,
    };
  }

  for (const [extraId, rawEntry] of Object.entries(incomingSagas)) {
    if (!sagas[extraId] && rawEntry && typeof rawEntry === 'object') {
      const status = String(rawEntry.status || 'in_progress');
      if (status === 'completed') completedSet.add(extraId);
      sagas[extraId] = {
        sagaId: extraId,
        titleZh: String(rawEntry.titleZh || extraId),
        status,
        triggeredNodeSequence: uniqueStringArray(rawEntry.triggeredNodeSequence || []),
        outOfOrderEchoes: uniqueStringArray(rawEntry.outOfOrderEchoes || []),
        epilogueUnlocked: Boolean(rawEntry.epilogueUnlocked ?? status === 'completed'),
        completedAtDay: rawEntry.completedAtDay ? Math.max(1, Number(rawEntry.completedAtDay)) : null,
      };
    }
  }

  const incomingChains =
    src.questChainProgress && typeof src.questChainProgress === 'object'
      ? src.questChainProgress
      : {};
  const questChainProgress = {};
  for (let i = 1; i <= 38; i += 1) {
    const chainId = `quest_chain_${String(i).padStart(2, '0')}`;
    const rawChain = incomingChains[chainId];
    if (rawChain && typeof rawChain === 'object') {
      questChainProgress[chainId] = {
        chainId,
        status: String(rawChain.status || 'active'),
        currentStep: Math.max(0, Number(rawChain.currentStep ?? 0)),
        chosenBranchId: rawChain.chosenBranchId ? String(rawChain.chosenBranchId) : null,
        visitedSteps: uniqueStringArray(rawChain.visitedSteps || []),
      };
    } else {
      const legacyQuestStatus = sideQuestStates?.[chainId];
      questChainProgress[chainId] = {
        chainId,
        status: legacyQuestStatus ? String(legacyQuestStatus) : 'unstarted',
        currentStep: legacyQuestStatus === 'completed' ? 3 : 0,
        chosenBranchId: null,
        visitedSteps: [],
      };
    }
  }
  for (const [k, v] of Object.entries(incomingChains)) {
    if (!questChainProgress[k] && v && typeof v === 'object') {
      questChainProgress[k] = {
        chainId: k,
        status: String(v.status || 'active'),
        currentStep: Math.max(0, Number(v.currentStep ?? 0)),
        chosenBranchId: v.chosenBranchId ? String(v.chosenBranchId) : null,
        visitedSteps: uniqueStringArray(v.visitedSteps || []),
      };
    }
  }

  const rawIntertextual = Array.isArray(src.intertextualEchoRecords)
    ? src.intertextualEchoRecords
    : Array.isArray(src.forwardAndReverseIntertextualLog)
      ? src.forwardAndReverseIntertextualLog
      : Array.isArray(legacyEncounterState?.sagaEchoLog)
        ? legacyEncounterState.sagaEchoLog
        : [];

  const completedSagaIds = Array.from(completedSet);

  return {
    schemaRev: 18,
    totalSagasCatalogCount: 12,
    totalQuestChainsCatalogCount: 38,
    sagas,
    completedSagaIds,
    allTwelveSagasCompleted: completedSagaIds.length >= 12,
    intertextualEchoRecords: safeCloneJson(rawIntertextual, []),
    questChainProgress,
  };
}

function normalizeSubterraneanLabyrinthState(
  rawSubLabyrinth = null,
  legacyLabyrinthState = null,
  legacyMechanisms = null
) {
  const src = rawSubLabyrinth && typeof rawSubLabyrinth === 'object' ? rawSubLabyrinth : {};
  const leg = legacyLabyrinthState && typeof legacyLabyrinthState === 'object' ? legacyLabyrinthState : {};

  const exploredSurfaceGateIds = uniqueStringArray([
    ...(Array.isArray(src.exploredSurfaceGateIds) ? src.exploredSurfaceGateIds : []),
    ...(Array.isArray(src.exploredStoneGates) ? src.exploredStoneGates : []),
    ...(Array.isArray(leg.discoveredEntrances) ? leg.discoveredEntrances : []),
    ...(Array.isArray(leg.unlockedEntranceIds) ? leg.unlockedEntranceIds : []),
  ]);

  const incomingStrata =
    src.strataProgress && typeof src.strataProgress === 'object' ? src.strataProgress : {};
  const strataProgress = {};
  let deepestIndex = 0;

  CANONICAL_SIX_UNDERGROUND_STRATA_V18.forEach((stratumId, idx) => {
    const rawFloor = incomingStrata[stratumId] && typeof incomingStrata[stratumId] === 'object'
      ? incomingStrata[stratumId]
      : {};
    const legacyFloorCleared = Number(leg.highestClearedFloor || 0) >= idx + 1;
    const unlocked = Boolean(rawFloor.unlocked ?? (idx === 0 || legacyFloorCleared));
    const cleared = Boolean(rawFloor.cleared ?? legacyFloorCleared);
    if (unlocked || cleared) {
      deepestIndex = Math.max(deepestIndex, idx + 1);
    }
    strataProgress[stratumId] = {
      stratumId,
      unlocked,
      cleared,
      exploredRatio: Math.max(0, Math.min(1, Number(rawFloor.exploredRatio ?? (cleared ? 1 : 0)))),
      safeHouseLit: Boolean(rawFloor.safeHouseLit ?? cleared),
      ecologicalHarmonyScore: Math.max(
        0,
        Math.min(100, Number(rawFloor.ecologicalHarmonyScore ?? 50))
      ),
    };
  });

  const discoveredHouseTypeIds = uniqueStringArray(
    src.discoveredHouseTypeIds || src.discoveredHouseTypes || []
  );
  const readResidentialJournalIds = uniqueStringArray(
    src.readResidentialJournalIds || src.readJournals || []
  );
  const solvedEcologicalMechanismIds = uniqueStringArray([
    ...(Array.isArray(src.solvedEcologicalMechanismIds) ? src.solvedEcologicalMechanismIds : []),
    ...(Array.isArray(src.solvedMechanisms) ? src.solvedMechanisms : []),
    ...(Array.isArray(legacyMechanisms?.solvedEcologicalIds)
      ? legacyMechanisms.solvedEcologicalIds
      : []),
  ]);

  const defaultDeepest = deepestIndex > 0 ? `F${deepestIndex}` : 'surface';
  const deepestStratumId = String(src.deepestStratumId || defaultDeepest);

  return {
    schemaRev: 18,
    totalSurfaceGatesCatalogCount: 12,
    totalStrataCount: 6,
    totalHouseTypesCatalogCount: 10,
    totalEcologicalMechanismsCatalogCount: 18,
    exploredSurfaceGateIds,
    currentStratumId: String(src.currentStratumId || 'surface'),
    deepestStratumId,
    strataProgress,
    discoveredHouseTypeIds,
    readResidentialJournalIds,
    solvedEcologicalMechanismIds,
    cleanerKeystonePolitelyOpened: Boolean(
      src.cleanerKeystonePolitelyOpened ||
        solvedEcologicalMechanismIds.includes('mech_v18_01_dwarven_dovetail_cleaner_keystone')
    ),
  };
}

function normalizeEcologyAndHomesteadV18(
  rawEcoHomestead = null,
  mountBondAndPackState = null,
  legacyHomesteadFarming = null
) {
  const src = rawEcoHomestead && typeof rawEcoHomestead === 'object' ? rawEcoHomestead : {};

  const monsterWeaknessNotes =
    src.monsterWeaknessNotes && typeof src.monsterWeaknessNotes === 'object'
      ? safeCloneJson(src.monsterWeaknessNotes, {})
      : src.monsterObservationNotes && typeof src.monsterObservationNotes === 'object'
        ? safeCloneJson(src.monsterObservationNotes, {})
        : {};

  const incomingCrops =
    src.transplantedIsekaiCrops && typeof src.transplantedIsekaiCrops === 'object'
      ? src.transplantedIsekaiCrops
      : {};
  const transplantedIsekaiCrops = {};
  for (const cropId of CANONICAL_SIX_ISEKAI_MAGICAL_CROPS_V18) {
    const rawCrop = incomingCrops[cropId] && typeof incomingCrops[cropId] === 'object'
      ? incomingCrops[cropId]
      : {};
    transplantedIsekaiCrops[cropId] = {
      cropId,
      unlocked: Boolean(rawCrop.unlocked),
      plantedPlots: Math.max(0, Math.floor(Number(rawCrop.plantedPlots ?? 0))),
      harvestedCount: Math.max(0, Math.floor(Number(rawCrop.harvestedCount ?? 0))),
      goldStarCount: Math.max(0, Math.floor(Number(rawCrop.goldStarCount ?? 0))),
    };
  }
  for (const [extraCropId, rawCrop] of Object.entries(incomingCrops)) {
    if (!transplantedIsekaiCrops[extraCropId] && rawCrop && typeof rawCrop === 'object') {
      transplantedIsekaiCrops[extraCropId] = {
        cropId: extraCropId,
        unlocked: Boolean(rawCrop.unlocked),
        plantedPlots: Math.max(0, Math.floor(Number(rawCrop.plantedPlots ?? 0))),
        harvestedCount: Math.max(0, Math.floor(Number(rawCrop.harvestedCount ?? 0))),
        goldStarCount: Math.max(0, Math.floor(Number(rawCrop.goldStarCount ?? 0))),
      };
    }
  }

  const rawCompanions =
    src.homesteadMagicalCompanions && typeof src.homesteadMagicalCompanions === 'object'
      ? src.homesteadMagicalCompanions
      : {};
  const rawSlime = rawCompanions.waterPurifyingSlime || {};
  const rawAlmiraj = rawCompanions.hornedAlmiraj || {};
  const homesteadMagicalCompanions = {
    waterPurifyingSlime: {
      adopted: Boolean(rawSlime.adopted ?? legacyHomesteadFarming?.hasPurifyingSlime ?? false),
      bondLevel: Math.max(1, Math.min(10, Number(rawSlime.bondLevel ?? 1))),
      irrigationPurityPct: Math.max(0, Math.min(100, Number(rawSlime.irrigationPurityPct ?? 100))),
    },
    hornedAlmiraj: {
      adopted: Boolean(rawAlmiraj.adopted ?? legacyHomesteadFarming?.hasAlmiraj ?? false),
      bondLevel: Math.max(1, Math.min(10, Number(rawAlmiraj.bondLevel ?? 1))),
      pestWardActive: Boolean(rawAlmiraj.pestWardActive ?? Boolean(rawAlmiraj.adopted)),
      foragedHerbsCount: Math.max(0, Math.floor(Number(rawAlmiraj.foragedHerbsCount ?? 0))),
    },
  };

  const unlockedMountSet = new Set();
  if (mountBondAndPackState?.mounts && typeof mountBondAndPackState.mounts === 'object') {
    for (const [mId, rec] of Object.entries(mountBondAndPackState.mounts)) {
      if (rec?.unlocked) unlockedMountSet.add(resolveCanonicalMountIdV18(mId));
    }
  }
  for (const mId of uniqueStringArray(
    src.tamedMountIds || src.fourteenMountsLedger?.unlockedMountIds || []
  )) {
    unlockedMountSet.add(resolveCanonicalMountIdV18(mId));
  }
  if (src.giantJellySlimeTamed || src.fourteenMountsLedger?.giantJellySlimeTamed) {
    unlockedMountSet.add('mount_giant_jelly_slime');
  }
  if (src.crimsonGlidingSubdragonTamed || src.fourteenMountsLedger?.crimsonGlidingSubdragonTamed) {
    unlockedMountSet.add('mount_crimson_gliding_subdragon');
  }

  const unlockedMountIds = Array.from(unlockedMountSet);
  const fourteenMountsLedger = {
    totalCatalogMounts: 14,
    unlockedMountIds,
    giantJellySlimeTamed: unlockedMountSet.has('mount_giant_jelly_slime'),
    crimsonGlidingSubdragonTamed: unlockedMountSet.has('mount_crimson_gliding_subdragon'),
    slimeAbyssTrampolineJumps: Math.max(
      0,
      Math.floor(
        Number(
          src.fourteenMountsLedger?.slimeAbyssTrampolineJumps ??
            src.slimeAbyssTrampolineJumps ??
            0
        )
      )
    ),
  };

  const incomingChains =
    src.refinedIndustryChainLedgers && typeof src.refinedIndustryChainLedgers === 'object'
      ? src.refinedIndustryChainLedgers
      : {};
  const refinedIndustryChainLedgers = {};
  for (const chainId of CANONICAL_TEN_REFINED_INDUSTRY_CHAINS_V18) {
    const rawChain = incomingChains[chainId] && typeof incomingChains[chainId] === 'object'
      ? incomingChains[chainId]
      : {};
    refinedIndustryChainLedgers[chainId] = {
      chainId,
      unlocked: Boolean(rawChain.unlocked),
      batchesCompleted: Math.max(0, Math.floor(Number(rawChain.batchesCompleted ?? 0))),
      totalSilverVolume: Math.max(0, Math.floor(Number(rawChain.totalSilverVolume ?? 0))),
      partnerPolities: uniqueStringArray(rawChain.partnerPolities || []),
    };
  }
  for (const [extraChainId, rawChain] of Object.entries(incomingChains)) {
    if (!refinedIndustryChainLedgers[extraChainId] && rawChain && typeof rawChain === 'object') {
      refinedIndustryChainLedgers[extraChainId] = {
        chainId: extraChainId,
        unlocked: Boolean(rawChain.unlocked),
        batchesCompleted: Math.max(0, Math.floor(Number(rawChain.batchesCompleted ?? 0))),
        totalSilverVolume: Math.max(0, Math.floor(Number(rawChain.totalSilverVolume ?? 0))),
        partnerPolities: uniqueStringArray(rawChain.partnerPolities || []),
      };
    }
  }

  return {
    schemaRev: 18,
    totalTransplantedCropsCatalogCount: 6,
    totalRefinedIndustryChainsCatalogCount: 10,
    monsterWeaknessNotes,
    peacefulMandrakeHarvestCount: Math.max(
      0,
      Math.floor(Number(src.peacefulMandrakeHarvestCount ?? 0))
    ),
    transplantedIsekaiCrops,
    homesteadMagicalCompanions,
    fourteenMountsLedger,
    refinedIndustryChainLedgers,
  };
}


/* ==========================================================================
 * V19 EIGHT PERSISTENT STATE DOMAINS & ZERO-LEAKAGE CCB19 AFFINITY VAULT
 * ========================================================================== */

const _FORBIDDEN_NUMERIC_AFFINITY_KEY_RE = /^(affinity|affinityScore|affinityPct|affinityPercent|favorability|bondScore|bondPoints|lovePoints|relationshipScore|npcAffinity|hiddenScore|rapportScore)$/i;

function scrubForbiddenAffinityNumbersDeep(input) {
  if (Array.isArray(input)) {
    return input.map((item) => scrubForbiddenAffinityNumbersDeep(item));
  }
  if (!input || typeof input !== 'object') {
    return input;
  }
  const clean = {};
  for (const [k, v] of Object.entries(input)) {
    if (_FORBIDDEN_NUMERIC_AFFINITY_KEY_RE.test(k)) {
      continue;
    }
    clean[k] = scrubForbiddenAffinityNumbersDeep(v);
  }
  return clean;
}

const LEGACY_BACKGROUND_TO_V19_ORIGIN = Object.freeze({
  wayfarer: 'origin_border_hunter',
  outlander: 'origin_border_hunter',
  hunter: 'origin_border_hunter',
  guild_artisan: 'origin_smith_apprentice',
  smith: 'origin_smith_apprentice',
  sailor: 'origin_south_sea_sailor',
  monastery_scribe: 'origin_fallen_scholar',
  sage: 'origin_fallen_scholar',
  hermit: 'origin_wandering_herbalist',
  urchin: 'origin_street_urchin',
  criminal: 'origin_street_urchin',
  scout: 'origin_woodland_scout',
  soldier: 'origin_woodland_scout',
  merchant: 'origin_caravan_clerk',
  noble: 'origin_caravan_clerk',
});

function pickValidCatalogId(catalogList, rawId, fallbackIndex = 0) {
  const str = typeof rawId === 'string' ? rawId.trim() : '';
  if (str) return str;
  if (!Array.isArray(catalogList) || catalogList.length === 0) return '';
  return catalogList[Math.max(0, Math.min(catalogList.length - 1, fallbackIndex))].id;
}

function normalizeCharacterFaceMorphAndOriginV19(rawFaceOrigin = null, hero = null) {
  const src = rawFaceOrigin && typeof rawFaceOrigin === 'object' ? scrubForbiddenAffinityNumbersDeep(rawFaceOrigin) : {};
  const heroMorph = hero?.voxelMorph && typeof hero.voxelMorph === 'object' ? hero.voxelMorph : {};

  const raceId = String(src.raceId || hero?.raceId || 'human');
  const subraceId = src.subraceId !== undefined ? (src.subraceId ? String(src.subraceId) : null) : (hero?.subraceId || null);
  const classId = String(src.classId || hero?.classId || 'fighter');

  const faceShapeId = pickValidCatalogId(FACE_JAW_SHAPES_12, src.faceShapeId || heroMorph.faceShapeId, 0);
  const hairstyleId = pickValidCatalogId(HAIRSTYLES_20, src.hairstyleId || heroMorph.hairstyleId, 0);
  const hairColorId = pickValidCatalogId(HAIR_COLORS_16, src.hairColorId || heroMorph.hairColorId, 1);
  const eyeStyleId = pickValidCatalogId(EYE_STYLES_AND_COLORS_12, src.eyeStyleId || heroMorph.eyeStyleId, 0);
  const facialMarkId = pickValidCatalogId(FACIAL_MARKS_AND_BEARDS_12, src.facialMarkId || heroMorph.facialMarkId, 0);
  const skinToneId = pickValidCatalogId(SKIN_TONES_10, src.skinToneId || heroMorph.skinToneId, 2);
  const bodyBuild = pickValidCatalogId(BODY_BUILDS_3, src.bodyBuild || heroMorph.bodyBuild, 1);

  const rawHeight = Number(src.heightScale ?? heroMorph.heightScale ?? HEIGHT_SCALE_DEFAULT);
  const heightScale = Number(
    Math.min(HEIGHT_SCALE_MAX, Math.max(HEIGHT_SCALE_MIN, Number.isFinite(rawHeight) ? rawHeight : HEIGHT_SCALE_DEFAULT)).toFixed(3)
  );

  const rfSrc = src.racialFeatures && typeof src.racialFeatures === 'object'
    ? src.racialFeatures
    : heroMorph.racialFeatures && typeof heroMorph.racialFeatures === 'object'
      ? heroMorph.racialFeatures
      : {};
  const racialFeatures = {
    ...safeCloneJson(rfSrc, {}),
    elfEarLength: Number((Number(rfSrc.elfEarLength ?? (raceId.includes('elf') ? 0.72 : 0)) || 0).toFixed(3)),
    beastEarScale: Number((Number(rfSrc.beastEarScale ?? (raceId.startsWith('beastkin_') ? 0.75 : 0)) || 0).toFixed(3)),
    tailFluffiness: Number((Number(rfSrc.tailFluffiness ?? ((raceId.startsWith('beastkin_') || raceId === 'tiefling') ? 0.7 : 0)) || 0).toFixed(3)),
    beardRingCount: Math.max(0, Math.min(6, Math.floor(Number(rfSrc.beardRingCount ?? (raceId === 'dwarf' ? 2 : 0)) || 0))),
    hornCurvature: Math.max(0, Math.min(4, Math.floor(Number(rfSrc.hornCurvature ?? (raceId === 'tiefling' ? 2 : 0)) || 0))),
  };

  const mappedLegacyOrigin = LEGACY_BACKGROUND_TO_V19_ORIGIN[String(hero?.backgroundId || '').toLowerCase()] || 'origin_border_hunter';
  const originId = pickValidCatalogId(ORIGIN_BACKGROUNDS_8, src.originId || mappedLegacyOrigin, 0);
  const originMeta = ORIGIN_BACKGROUNDS_8.find((o) => o.id === originId) || ORIGIN_BACKGROUNDS_8[0];

  const allegianceFactionId = pickValidCatalogId(
    STARTING_ALLEGIANCE_FACTIONS_6,
    src.allegianceFactionId || src.factionId || 'faction_dawncrown_realm',
    0
  );
  const factionMeta = STARTING_ALLEGIANCE_FACTIONS_6.find((f) => f.id === allegianceFactionId) || STARTING_ALLEGIANCE_FACTIONS_6[0];

  const abilityKeys = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];
  const rawBase = src.baseAbilities && typeof src.baseAbilities === 'object' ? src.baseAbilities : null;
  const rawBonuses = src.racialAbilityBonuses && typeof src.racialAbilityBonuses === 'object' ? src.racialAbilityBonuses : null;
  const rawFinal = src.finalAbilities && typeof src.finalAbilities === 'object'
    ? src.finalAbilities
    : hero?.abilities && typeof hero.abilities === 'object'
      ? hero.abilities
      : { STR: 14, DEX: 14, CON: 14, INT: 12, WIS: 12, CHA: 10 };

  const baseAbilities = {};
  const racialAbilityBonuses = {};
  const finalAbilities = {};
  for (const k of abilityKeys) {
    const fin = Math.min(17, Math.max(8, Math.round(Number(rawFinal[k] ?? 12) || 12)));
    const bon = Math.min(3, Math.max(0, Math.round(Number(rawBonuses?.[k] ?? (rawBase ? fin - Number(rawBase[k] ?? fin) : 0)) || 0)));
    const bas = rawBase && Number.isFinite(Number(rawBase[k]))
      ? Math.min(15, Math.max(8, Math.round(Number(rawBase[k]))))
      : Math.min(15, Math.max(8, fin - bon));
    baseAbilities[k] = bas;
    racialAbilityBonuses[k] = bon;
    finalAbilities[k] = fin;
  }

  const abilityMode = src.abilityMode === 'standard_array' ? 'standard_array' : 'point_buy_27';
  const pointBuyBudget = 27;
  const spentPoints = Math.min(27, Math.max(0, Math.round(Number(src.spentPoints ?? 27))));

  return {
    ...src,
    schemaRev: 19,
    raceId,
    subraceId,
    classId,
    faceShapeId,
    hairstyleId,
    hairColorId,
    eyeStyleId,
    facialMarkId,
    skinToneId,
    bodyBuild,
    heightScale,
    racialFeatures,
    abilityMode,
    pointBuyBudget,
    spentPoints,
    baseAbilities,
    racialAbilityBonuses,
    finalAbilities,
    originId,
    originTitleZh: String(src.originTitleZh || originMeta.fullNameZh),
    allegianceFactionId,
    allegianceFactionNameZh: String(src.allegianceFactionNameZh || factionMeta.fullNameZh),
    startingSettlementId: String(src.startingSettlementId || factionMeta.startingSettlementId),
  };
}

const ORIGIN_STARTER_OUTFIT_PRESETS_V19 = Object.freeze({
  origin_border_hunter: ['upper_common_patchwork_hemp_smock', 'lower_common_patched_rolled_hemp_pants', 'shoe_common_deerskin_walker_boots', 'waist_common_brass_buckle_leather_belt'],
  origin_smith_apprentice: ['upper_common_patchwork_hemp_smock', 'lower_common_patched_rolled_hemp_pants', 'shoe_common_deerskin_walker_boots', 'waist_common_brass_buckle_leather_belt'],
  origin_south_sea_sailor: ['hat_common_bamboo_rain_kasa', 'upper_common_patchwork_hemp_smock', 'lower_common_patched_rolled_hemp_pants', 'shoe_common_straw_wayfarer_sandals', 'waist_common_brass_buckle_leather_belt'],
  origin_fallen_scholar: ['face_common_tortoiseshell_glasses', 'upper_common_patchwork_hemp_smock', 'lower_common_patched_rolled_hemp_pants', 'shoe_common_deerskin_walker_boots', 'waist_common_brass_buckle_leather_belt'],
  origin_wandering_herbalist: ['hat_common_bamboo_rain_kasa', 'upper_common_patchwork_hemp_smock', 'lower_common_patched_rolled_hemp_pants', 'shoe_common_straw_wayfarer_sandals', 'cloak_common_herbalist_bamboo_creel'],
  origin_street_urchin: ['upper_common_patchwork_hemp_smock', 'lower_common_patched_rolled_hemp_pants', 'shoe_common_straw_wayfarer_sandals', 'waist_common_brass_buckle_leather_belt'],
  origin_woodland_scout: ['upper_common_patchwork_hemp_smock', 'lower_common_patched_rolled_hemp_pants', 'shoe_common_deerskin_walker_boots', 'waist_common_brass_buckle_leather_belt'],
  origin_caravan_clerk: ['upper_common_tavern_bartender_vest', 'lower_common_patched_rolled_hemp_pants', 'shoe_common_deerskin_walker_boots', 'waist_common_shopkeeper_abacus_pendant'],
});

function resolveValidDyeIdV19(rawDyeId, fallback = 'dye_raw_flax_oat') {
  const key = typeof rawDyeId === 'string' ? rawDyeId.trim() : '';
  if (key) return key;
  return FASHION_DYES_36_CATALOG[fallback] ? fallback : FASHION_DYE_IDS[0];
}

function normalizeWardrobeFashionAndDyesV19(rawWardrobe = null, faceOrigin = null) {
  const hasExplicit = Boolean(rawWardrobe && typeof rawWardrobe === 'object');
  const src = hasExplicit ? scrubForbiddenAffinityNumbersDeep(rawWardrobe) : {};

  let ownedGarments = [];
  if (Array.isArray(src.ownedGarments) && src.ownedGarments.length > 0) {
    ownedGarments = src.ownedGarments
      .filter((g) => g && typeof g === 'object' && (g.garmentId || g.id))
      .map((g, idx) => {
        const garmentId = String(g.garmentId || g.id);
        const bp = getFashionGarmentById(garmentId);
        const slot = String(g.slot || bp?.slot || 'upper_outfit');
        const primaryDyeId = resolveValidDyeIdV19(g.primaryDyeId || bp?.defaultPrimaryDye, 'dye_raw_flax_oat');
        const accentDyeId = resolveValidDyeIdV19(g.accentDyeId || bp?.defaultAccentDye, 'dye_oak_bark_tan');
        return {
          ...safeCloneJson(g, {}),
          uid: String(g.uid || `fash_${idx + 1}_${garmentId}`),
          garmentId,
          slot,
          primaryDyeId,
          accentDyeId,
          acquiredVia: String(g.acquiredVia || 'starter_wayfarer_kit'),
          acquiredTimestamp: Number(g.acquiredTimestamp || 1735689600000),
        };
      });
  } else if (!hasExplicit) {
    const originKey = faceOrigin?.originId || 'origin_border_hunter';
    const presetIds = ORIGIN_STARTER_OUTFIT_PRESETS_V19[originKey] || ORIGIN_STARTER_OUTFIT_PRESETS_V19.origin_border_hunter;
    ownedGarments = presetIds.map((gid, idx) => {
      const bp = getFashionGarmentById(gid);
      return {
        uid: `fash_${idx + 1}_${gid}`,
        garmentId: gid,
        nameZh: bp?.nameZh || gid,
        slot: bp?.slot || 'upper_outfit',
        collectionId: bp?.collectionId || 'commoner_artisan_wayfarer',
        primaryDyeId: resolveValidDyeIdV19(bp?.defaultPrimaryDye, 'dye_raw_flax_oat'),
        accentDyeId: resolveValidDyeIdV19(bp?.defaultAccentDye, 'dye_oak_bark_tan'),
        acquiredVia: 'legacy_origin_civilian_kit',
        acquiredTimestamp: 1735689600000,
      };
    });
  }

  const unlockedSet = new Set(uniqueStringArray(src.unlockedGarmentIds || []));
  for (const inst of ownedGarments) {
    unlockedSet.add(inst.garmentId);
  }
  const unlockedGarmentIds = Array.from(unlockedSet);

  const rawSlots =
    (src.equippedSlots7 && typeof src.equippedSlots7 === 'object' && src.equippedSlots7) ||
    (src.equippedByActor?.player && typeof src.equippedByActor.player === 'object' && src.equippedByActor.player) ||
    null;

  const equippedSlots7 = {};
  for (const slotId of FASHION_SLOT_IDS) {
    if (rawSlots && Object.prototype.hasOwnProperty.call(rawSlots, slotId)) {
      equippedSlots7[slotId] = rawSlots[slotId] ? String(rawSlots[slotId]) : null;
    } else if (!hasExplicit) {
      const starterHit = ownedGarments.find((g) => g.slot === slotId);
      equippedSlots7[slotId] = starterHit ? starterHit.uid : null;
    } else {
      equippedSlots7[slotId] = null;
    }
  }

  const equippedByActor =
    src.equippedByActor && typeof src.equippedByActor === 'object'
      ? safeCloneJson(src.equippedByActor, { player: { ...equippedSlots7 } })
      : { player: { ...equippedSlots7 } };
  if (!equippedByActor.player) {
    equippedByActor.player = { ...equippedSlots7 };
  }

  const garmentDyeOverrides = {};
  const rawOverrides = src.garmentDyeOverrides && typeof src.garmentDyeOverrides === 'object'
    ? src.garmentDyeOverrides
    : {};
  for (const inst of ownedGarments) {
    garmentDyeOverrides[inst.uid] = {
      primaryDyeId: inst.primaryDyeId,
      accentDyeId: inst.accentDyeId,
    };
  }
  for (const [k, ov] of Object.entries(rawOverrides)) {
    if (ov && typeof ov === 'object') {
      garmentDyeOverrides[k] = {
        primaryDyeId: resolveValidDyeIdV19(ov.primaryDyeId, 'dye_raw_flax_oat'),
        accentDyeId: resolveValidDyeIdV19(ov.accentDyeId, 'dye_oak_bark_tan'),
      };
    }
  }

  const rawDyes =
    (src.dyePasteInventory && typeof src.dyePasteInventory === 'object' && src.dyePasteInventory) ||
    (src.dyeInventory && typeof src.dyeInventory === 'object' && src.dyeInventory) ||
    null;
  const dyePasteInventory = {};
  if (rawDyes) {
    for (const [dyeId, qty] of Object.entries(rawDyes)) {
      const n = Math.max(0, Math.floor(Number(qty) || 0));
      if (n > 0 || Object.prototype.hasOwnProperty.call(rawDyes, dyeId)) {
        dyePasteInventory[dyeId] = n;
      }
    }
  } else {
    dyePasteInventory.dye_woad_indigo = 2;
    dyePasteInventory.dye_madder_crimson = 2;
    dyePasteInventory.dye_marigold_warm_yellow = 2;
  }

  return {
    ...src,
    schemaRev: 19,
    uidCounter: Math.max(ownedGarments.length + 1, Math.floor(Number(src.uidCounter || ownedGarments.length + 1))),
    unlockedGarmentIds,
    ownedGarments,
    equippedSlots7,
    equippedByActor,
    garmentDyeOverrides,
    dyePasteInventory,
    dyeInventory: { ...dyePasteInventory },
    completedMilestones: uniqueStringArray(src.completedMilestones || []),
  };
}

function snapToHalfMeterGrid(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Number((Math.round(n * 2) / 2).toFixed(2));
}

function normalizeLeasedPremisesAndStaffV19(rawPremises = null) {
  const src = rawPremises && typeof rawPremises === 'object' ? scrubForbiddenAffinityNumbersDeep(rawPremises) : {};
  const rawList = Array.isArray(src.leasedPremises)
    ? src.leasedPremises
    : Array.isArray(src.contracts)
      ? src.contracts
      : [];

  const leasedPremises = rawList
    .filter((p) => p && typeof p === 'object')
    .map((p, idx) => {
      const furnitureList = Array.isArray(p.placedFurnitureGrid)
        ? p.placedFurnitureGrid.map((f, fIdx) => ({
            ...safeCloneJson(f, {}),
            instanceId: String(f.instanceId || `furn_${idx + 1}_${fIdx + 1}`),
            furnitureId: String(f.furnitureId || 'oak_dining_table'),
            gridX: snapToHalfMeterGrid(f.gridX ?? f.x ?? 0),
            gridZ: snapToHalfMeterGrid(f.gridZ ?? f.z ?? 0),
            elevationY: Number((Number(f.elevationY ?? f.y ?? 0) || 0).toFixed(3)),
            yawRad: Number((Number(f.yawRad ?? f.rotationY ?? 0) || 0).toFixed(4)),
          }))
        : [];

      const shelfStock = Array.isArray(p.displayShelfStock)
        ? p.displayShelfStock.map((s, sIdx) => ({
            ...safeCloneJson(s, {}),
            slotId: String(s.slotId || `shelf_${sIdx + 1}`),
            itemId: String(s.itemId || ''),
            quantity: Math.max(0, Math.floor(Number(s.quantity ?? 1))),
            askingPriceGold: Math.max(0, Math.floor(Number(s.askingPriceGold ?? 10))),
          }))
        : [];

      const staffContracts = Array.isArray(p.staffContracts)
        ? p.staffContracts.map((st) => {
            const cleanStaff = scrubForbiddenAffinityNumbersDeep(safeCloneJson(st, {}));
            return {
              ...cleanStaff,
              npcId: String(st.npcId || ''),
              npcNameZh: String(st.npcNameZh || '街坊帮工'),
              roleId: String(st.roleId || 'shop_clerk'),
              contractKind: st.contractKind === 'friendship_invited' ? 'friendship_invited' : 'hired_wage',
              dailyWageGold: Math.max(0, Math.floor(Number(st.dailyWageGold ?? 8))),
              assignedStationId: String(st.assignedStationId || 'front_counter'),
              active: st.active !== false,
            };
          })
        : [];

      return {
        ...safeCloneJson(p, {}),
        leaseId: String(p.leaseId || `lease_${idx + 1}`),
        premisesId: String(p.premisesId || p.leaseId || `premises_${idx + 1}`),
        premisesArchetypeId: String(p.premisesArchetypeId || 'riverside_hearth_tavern'),
        premisesNameZh: String(p.premisesNameZh || '临街木廊酒馆'),
        settlementId: String(p.settlementId || 'mill_gorge_outpost'),
        signedDay: Math.max(1, Math.floor(Number(p.signedDay ?? 1))),
        leaseExpiryDay: Math.max(1, Math.floor(Number(p.leaseExpiryDay ?? 30))),
        weeklyRentGold: Math.max(0, Math.floor(Number(p.weeklyRentGold ?? 85))),
        autoRenew: Boolean(p.autoRenew),
        gridSnapStepM: 0.5,
        placedFurnitureGrid: furnitureList,
        displayShelfStock: shelfStock,
        staffContracts,
        ironCashboxPendingGold: Math.max(0, Math.floor(Number(p.ironCashboxPendingGold ?? 0))),
      };
    });

  const totalPendingCashboxGold = leasedPremises.reduce(
    (sum, lp) => sum + (lp.ironCashboxPendingGold || 0),
    0
  );

  return {
    ...src,
    schemaRev: 19,
    furnitureGridUnitM: 0.5,
    totalFurnitureCatalogCount: 42,
    leasedPremises,
    totalPendingCashboxGold,
  };
}

function normalizeCompanionPetsStateV19(rawPets = null) {
  const src = rawPets && typeof rawPets === 'object' ? scrubForbiddenAffinityNumbersDeep(rawPets) : {};
  const validDeployModes = new Set(['following', 'ship_bow_lookout', 'guarding_leased_cottage']);

  const adoptedPets = Array.isArray(src.adoptedPets)
    ? src.adoptedPets
        .filter((pet) => pet && typeof pet === 'object')
        .map((pet, idx) => {
          const cleanPet = scrubForbiddenAffinityNumbersDeep(safeCloneJson(pet, {}));
          delete cleanPet.bondLevel;
          delete cleanPet.intimacy;
          const rawQual = cleanPet.qualitativeBondSnapshot && typeof cleanPet.qualitativeBondSnapshot === 'object'
            ? scrubForbiddenAffinityNumbersDeep(cleanPet.qualitativeBondSnapshot)
            : {};
          const band = QUALITATIVE_PET_BOND_BANDS_V19.includes(rawQual.bondDemeanorBand)
            ? rawQual.bondDemeanorBand
            : 'playful_companion';
          const deploymentMode = validDeployModes.has(cleanPet.deploymentMode)
            ? cleanPet.deploymentMode
            : 'following';

          return {
            ...cleanPet,
            petUid: String(cleanPet.petUid || `pet_${idx + 1}`),
            speciesId: String(cleanPet.speciesId || 'orange_tabby_cat'),
            nicknameZh: String(cleanPet.nicknameZh || '橘团子'),
            coatVariantId: String(cleanPet.coatVariantId || 'ginger_mackerel_stripe'),
            adoptedDay: Math.max(1, Math.floor(Number(cleanPet.adoptedDay ?? 1))),
            deploymentMode,
            assignedTargetId: cleanPet.assignedTargetId ? String(cleanPet.assignedTargetId) : null,
            qualitativeBondSnapshot: {
              ...rawQual,
              bondDemeanorBand: band,
              postureCueZh: String(rawQual.postureCueZh || '竖起耳朵轻蹭裤脚，尾巴欢快晃动'),
              sharedMemoryTags: uniqueStringArray(rawQual.sharedMemoryTags || ['fed_fresh_fish']),
            },
          };
        })
    : [];

  const activeFollowingPetUid = src.activeFollowingPetUid !== undefined
    ? (src.activeFollowingPetUid ? String(src.activeFollowingPetUid) : null)
    : (adoptedPets.find((p) => p.deploymentMode === 'following')?.petUid || null);
  const shipBowPetUid = src.shipBowPetUid !== undefined
    ? (src.shipBowPetUid ? String(src.shipBowPetUid) : null)
    : (adoptedPets.find((p) => p.deploymentMode === 'ship_bow_lookout')?.petUid || null);
  const homeGuardPetUids = Array.isArray(src.homeGuardPetUids)
    ? uniqueStringArray(src.homeGuardPetUids)
    : adoptedPets.filter((p) => p.deploymentMode === 'guarding_leased_cottage').map((p) => p.petUid);

  return {
    ...src,
    schemaRev: 19,
    adoptedPets,
    activeFollowingPetUid,
    shipBowPetUid,
    homeGuardPetUids,
  };
}

function normalizeMaritimeSeafaringStateV19(rawMaritime = null) {
  const src = rawMaritime && typeof rawMaritime === 'object' ? scrubForbiddenAffinityNumbersDeep(rawMaritime) : {};
  const validClasses = new Set(CANONICAL_FOUR_VESSEL_CLASSES_V19);

  const ownedOrCharteredVessels = Array.isArray(src.ownedOrCharteredVessels)
    ? src.ownedOrCharteredVessels
        .filter((v) => v && typeof v === 'object')
        .map((v, idx) => {
          const vesselClassId = validClasses.has(v.vesselClassId) ? v.vesselClassId : 'twin_mast_caravel';
          const rawCoords = v.oceanCoords && typeof v.oceanCoords === 'object' ? v.oceanCoords : {};
          const holdCargoCrates = Array.isArray(v.holdCargoCrates)
            ? v.holdCargoCrates.map((c, cIdx) => ({
                ...safeCloneJson(c, {}),
                crateId: String(c.crateId || `crate_${idx + 1}_${cIdx + 1}`),
                commodityId: String(c.commodityId || 'spiced_tea_chest'),
                quantity: Math.max(0, Math.floor(Number(c.quantity ?? 1))),
                weightKg: Math.max(0, Number((Number(c.weightKg ?? 25) || 0).toFixed(2))),
              }))
            : [];
          return {
            ...safeCloneJson(v, {}),
            vesselUid: String(v.vesselUid || `ship_${idx + 1}`),
            vesselClassId,
            vesselNameZh: String(v.vesselNameZh || '白鸥远航号'),
            ownershipKind: v.ownershipKind === 'chartered' ? 'chartered' : 'owned',
            charterExpiryDay: v.charterExpiryDay !== undefined && v.charterExpiryDay !== null
              ? Math.max(1, Math.floor(Number(v.charterExpiryDay)))
              : null,
            mooredHarborId: v.mooredHarborId ? String(v.mooredHarborId) : null,
            oceanCoords: {
              ...safeCloneJson(rawCoords, {}),
              worldX: Number((Number(rawCoords.worldX ?? 0) || 0).toFixed(2)),
              worldZ: Number((Number(rawCoords.worldZ ?? 0) || 0).toFixed(2)),
              longitudeDeg: Number((Number(rawCoords.longitudeDeg ?? 122.45) || 0).toFixed(4)),
              latitudeDeg: Number((Number(rawCoords.latitudeDeg ?? 28.60) || 0).toFixed(4)),
              headingRad: Number((Number(rawCoords.headingRad ?? 0) || 0).toFixed(4)),
            },
            holdCargoCrates,
          };
        })
    : [];

  const discoveredOffshoreIslandIds = uniqueStringArray(src.discoveredOffshoreIslandIds || []);
  const rawSeaPos = src.openSeaCoordinates && typeof src.openSeaCoordinates === 'object'
    ? src.openSeaCoordinates
    : null;
  const openSeaCoordinates = rawSeaPos
    ? {
        ...safeCloneJson(rawSeaPos, {}),
        worldX: Number((Number(rawSeaPos.worldX ?? 0) || 0).toFixed(2)),
        worldZ: Number((Number(rawSeaPos.worldZ ?? 0) || 0).toFixed(2)),
        longitudeDeg: Number((Number(rawSeaPos.longitudeDeg ?? 0) || 0).toFixed(4)),
        latitudeDeg: Number((Number(rawSeaPos.latitudeDeg ?? 0) || 0).toFixed(4)),
        headingRad: Number((Number(rawSeaPos.headingRad ?? 0) || 0).toFixed(4)),
      }
    : {
        worldX: 320,
        worldZ: 746,
        longitudeDeg: 118.25,
        latitudeDeg: 24.8,
        headingRad: 0,
      };

  const cargoHoldManifest = Array.isArray(src.cargoHoldManifest)
    ? src.cargoHoldManifest.map((c, idx) => ({
        ...safeCloneJson(c, {}),
        crateId: String(c.crateId || `hold_crate_${idx + 1}`),
        commodityId: String(c.commodityId || 'salt_fish_barrel'),
        quantity: Math.max(0, Math.floor(Number(c.quantity ?? 1))),
        weightKg: Math.max(0, Number((Number(c.weightKg ?? 20) || 0).toFixed(2))),
      }))
    : [];

  return {
    ...src,
    schemaRev: 19,
    totalOffshoreIslandsCatalogCount: 8,
    ownedOrCharteredVessels,
    activeVesselUid: src.activeVesselUid !== undefined
      ? (src.activeVesselUid ? String(src.activeVesselUid) : null)
      : (ownedOrCharteredVessels[0]?.vesselUid || null),
    navigationStatus: ['moored_in_port', 'at_open_sea', 'anchored_off_island'].includes(src.navigationStatus)
      ? src.navigationStatus
      : 'moored_in_port',
    currentHarborId: src.currentHarborId !== undefined
      ? (src.currentHarborId ? String(src.currentHarborId) : null)
      : 'harbor_01_seagull_estuary_port',
    openSeaCoordinates,
    cargoHoldManifest,
    discoveredOffshoreIslandIds,
  };
}

export function restoreHiddenAffinityEngineFromSave(snapshotOrCipherBlob, seedFallback = 'CINDER-V19-HIDDEN-BOND') {
  const token = typeof snapshotOrCipherBlob === 'string'
    ? snapshotOrCipherBlob
    : snapshotOrCipherBlob?.hiddenNpcAffinityCipherBlob;
  const seed = (typeof snapshotOrCipherBlob === 'object' && snapshotOrCipherBlob?.worldSeed)
    ? String(snapshotOrCipherBlob.worldSeed)
    : String(seedFallback || 'CINDER-V19-HIDDEN-BOND');
  const engine = new HiddenAffinityEngine({ seed });
  if (typeof token === 'string' && token.startsWith('CCB19.')) {
    engine.restoreOpaqueBondSnapshot(token);
  }
  return engine;
}

function normalizeHiddenNpcAffinityCipherBlobV19(rawState = {}, worldSeed = 'CINDER-7042-GORGE', completedQuests = []) {
  // 1. Live HiddenAffinityEngine instance passed directly
  if (
    rawState?.hiddenAffinityEngine &&
    typeof rawState.hiddenAffinityEngine.serializeOpaqueBondSnapshot === 'function'
  ) {
    const token = rawState.hiddenAffinityEngine.serializeOpaqueBondSnapshot();
    if (typeof token === 'string' && token.startsWith('CCB19.')) {
      return token;
    }
  }

  // 2. Existing CCB19 obfuscated cipher token (verify CRC32 + XOR round-trip via HiddenAffinityEngine)
  const candidateToken = rawState?.hiddenNpcAffinityCipherBlob;
  if (typeof candidateToken === 'string' && candidateToken.startsWith('CCB19.')) {
    const verifier = new HiddenAffinityEngine({ seed: worldSeed });
    if (verifier.restoreOpaqueBondSnapshot(candidateToken)) {
      return candidateToken;
    }
  }

  // 3. Legacy V1..V18 migration or concrete deed list -> synthesize genuine CCB19 cipher token with 0 plain-text numbers
  const engine = new HiddenAffinityEngine({ seed: worldSeed });
  if (Array.isArray(rawState?.initialAffinityDeeds)) {
    for (const entry of rawState.initialAffinityDeeds) {
      if (entry && entry.npcId && entry.deedTag && CONCRETE_INTERACTION_MEMORY_CATALOG[entry.deedTag]) {
        engine.recordPlayerInteractionDeed(entry.npcId, entry.deedTag, {
          dayIndex: Number(entry.dayIndex || 1),
          targetLabelZh: String(entry.targetLabelZh || ''),
        });
      }
    }
  } else if (Array.isArray(completedQuests) && completedQuests.length > 0) {
    engine.recordPlayerInteractionDeed('npc_mill_gorge_innkeeper', 'polite_daily_chat', { dayIndex: 1 });
  }
  return engine.serializeOpaqueBondSnapshot();
}

function normalizeProductionAndEcologyStateV19(rawProd = null, legacyHomestead = null) {
  const src = rawProd && typeof rawProd === 'object' ? scrubForbiddenAffinityNumbersDeep(rawProd) : {};

  // 1. 24 Depleted Ore Vein Geological Respawn Timers (defaults to 0 depleted = all 24 veins 100% full on legacy migration!)
  const rawVeins = src.depletedOreVeinRespawns && typeof src.depletedOreVeinRespawns === 'object'
    ? src.depletedOreVeinRespawns
    : {};
  const depletedOreVeinRespawns = {};
  for (const [veinNodeId, rec] of Object.entries(rawVeins)) {
    if (!rec || typeof rec !== 'object') continue;
    depletedOreVeinRespawns[veinNodeId] = {
      ...safeCloneJson(rec, {}),
      veinNodeId: String(rec.veinNodeId || veinNodeId),
      oreTypeId: String(rec.oreTypeId || CANONICAL_TWENTY_FOUR_ORE_VEIN_TYPES_V19[0]),
      depletedAtWorldHour: Math.max(0, Number((Number(rec.depletedAtWorldHour ?? 0) || 0).toFixed(2))),
      remainingRegenHours: Math.max(0, Number((Number(rec.remainingRegenHours ?? 48) || 0).toFixed(2))),
      totalRegenHours: Math.max(1, Number((Number(rec.totalRegenHours ?? 72) || 72).toFixed(2))),
    };
  }

  // 2. 38 Homestead Crop Furrow Moisture, Fertility & Rotation Stages
  let cropFurrowPlots = [];
  if (Array.isArray(src.cropFurrowPlots)) {
    cropFurrowPlots = src.cropFurrowPlots
      .filter((p) => p && typeof p === 'object')
      .map((p, idx) => ({
        ...safeCloneJson(p, {}),
        plotId: String(p.plotId || `furrow_${idx + 1}`),
        cropId: p.cropId ? String(p.cropId) : null,
        growthStage: Math.max(0, Math.min(5, Math.floor(Number(p.growthStage ?? 0)))),
        growthProgressRatio: Number(Math.min(1, Math.max(0, Number(p.growthProgressRatio ?? 0) || 0)).toFixed(3)),
        soilMoistureRatio: Number(Math.min(1, Math.max(0, Number(p.soilMoistureRatio ?? 0.65) || 0)).toFixed(3)),
        soilFertilityRatio: Number(Math.min(1.5, Math.max(0, Number(p.soilFertilityRatio ?? 1.0) || 0)).toFixed(3)),
        rotationStageId: String(p.rotationStageId || 'legume_nitrogen_restored'),
        previousCropId: p.previousCropId ? String(p.previousCropId) : null,
      }));
  } else if (Array.isArray(legacyHomestead?.plots)) {
    cropFurrowPlots = legacyHomestead.plots.map((lp, idx) => ({
      plotId: String(lp?.id || `furrow_${idx + 1}`),
      cropId: lp?.cropId ? String(lp.cropId) : null,
      growthStage: Math.max(0, Math.min(5, Math.floor(Number(lp?.stage ?? 0)))),
      growthProgressRatio: Number(Math.min(1, Math.max(0, Number(lp?.progress ?? 0) || 0)).toFixed(3)),
      soilMoistureRatio: lp?.watered ? 0.85 : 0.5,
      soilFertilityRatio: lp?.fertilized ? 1.2 : 1.0,
      rotationStageId: 'fallow_loam_ready',
      previousCropId: null,
    }));
  }

  // 3. Sheep Shearing Wool Regrowth Timers
  const sheepWoolRegrowthTimers = Array.isArray(src.sheepWoolRegrowthTimers)
    ? src.sheepWoolRegrowthTimers
        .filter((s) => s && typeof s === 'object')
        .map((s, idx) => ({
          ...safeCloneJson(s, {}),
          sheepUid: String(s.sheepUid || `sheep_${idx + 1}`),
          breedId: String(s.breedId || 'highland_fleece_ewe'),
          remainingRegrowthHours: Math.max(0, Number((Number(s.remainingRegrowthHours ?? 0) || 0).toFixed(2))),
          fleeceReady: Boolean(s.fleeceReady ?? (Number(s.remainingRegrowthHours ?? 0) <= 0)),
        }))
    : [];

  // 4. Oak Barrel Aging & Brewing Batches
  const oakBarrelBrewingBatches = Array.isArray(src.oakBarrelBrewingBatches)
    ? src.oakBarrelBrewingBatches
        .filter((b) => b && typeof b === 'object')
        .map((b, idx) => ({
          ...safeCloneJson(b, {}),
          barrelId: String(b.barrelId || `oak_barrel_${idx + 1}`),
          brewRecipeId: String(b.brewRecipeId || 'brew_amber_honey_mead'),
          beverageNameZh: String(b.beverageNameZh || '橡木陈酿琥珀蜜酒'),
          elapsedAgingHours: Math.max(0, Number((Number(b.elapsedAgingHours ?? 0) || 0).toFixed(2))),
          targetAgingHours: Math.max(1, Number((Number(b.targetAgingHours ?? 72) || 72).toFixed(2))),
          agingStage: String(b.agingStage || 'cellar_maturing'),
          bottleYield: Math.max(1, Math.floor(Number(b.bottleYield ?? 6))),
        }))
    : [];

  // 5. 36 Learned Bardic Scores & 12 Owned Musical Instruments
  const learnedBardicScoreIds = uniqueStringArray(src.learnedBardicScoreIds || []);
  const ownedInstrumentIds = uniqueStringArray(src.ownedInstrumentIds || []);
  const activeInstrumentId = src.activeInstrumentId !== undefined
    ? (src.activeInstrumentId ? String(src.activeInstrumentId) : null)
    : (ownedInstrumentIds[0] || null);

  return {
    ...src,
    schemaRev: 19,
    totalOreVeinTypesCatalogCount: 24,
    totalHomesteadCropsCatalogCount: 38,
    totalBardicScoresCatalogCount: 36,
    totalMusicalInstrumentsCatalogCount: 12,
    depletedOreVeinRespawns,
    prospectedOreVeinTypeIds: uniqueStringArray(src.prospectedOreVeinTypeIds || []),
    cropFurrowPlots,
    sheepWoolRegrowthTimers,
    oakBarrelBrewingBatches,
    learnedBardicScoreIds,
    ownedInstrumentIds,
    activeInstrumentId,
  };
}

function normalizeMultiplayerSessionPrefsV19(rawMp = null, worldSeed = 'CINDER-7042-GORGE') {
  const src = rawMp && typeof rawMp === 'object' ? scrubForbiddenAffinityNumbersDeep(rawMp) : {};
  const validChannels = new Set(['webrtc_p2p', 'broadcast_channel_local', 'lan_websocket_relay']);
  const validRoles = new Set([
    'vanguard_frontline',
    'quartermaster_artisan',
    'navigator_helmsman',
    'bard_support',
    'all_rounder',
  ]);

  const fallbackPeerHash = computeFnv1aChecksum(`v19_peer_${worldSeed}`);
  const persistentPeerId = String(src.persistentPeerId || `peer_cc19_${fallbackPeerHash}`);
  const preferredTransportChannel = validChannels.has(src.preferredTransportChannel)
    ? src.preferredTransportChannel
    : 'webrtc_p2p';
  const coopDutyRole = validRoles.has(src.coopDutyRole)
    ? src.coopDutyRole
    : 'all_rounder';

  return {
    ...src,
    schemaRev: 19,
    persistentPeerId,
    preferredTransportChannel,
    coopDutyRole,
    allowFriendDropIn: src.allowFriendDropIn !== false,
    shareLeasedPremisesAccess: Boolean(src.shareLeasedPremisesAccess ?? true),
  };
}

export class SaveSlotManager {
  constructor(options = {}) {
    this.storagePrefix = options.storagePrefix || `${STORAGE_PREFIX}_slot_`;
    this.achievementManager = options.achievementManager || null;
    this.allowMemoryFallback = options.allowMemoryFallback === true;
    this._memorySlots = new Map();
    this.lastLoadError = null;
    this.activeCampaignId = options.campaignId ? sanitizeCampaignId(options.campaignId) : null;
    this._canonicalOptions = options.canonicalOptions || null;
    this._canonicalManager =
      options.canonicalManager instanceof CanonicalSaveSlotManager
        ? options.canonicalManager
        : null;
    this.sessionStartedAt = Date.now();
    this.accumulatedPlaySeconds = Math.max(
      0,
      finiteNumberOr(options.initialPlayTimeSeconds, 0)
    );
  }

  setActiveCampaignId(campaignId) {
    this.activeCampaignId = campaignId ? sanitizeCampaignId(campaignId) : null;
    return this.activeCampaignId;
  }

  getActiveCampaignId() {
    return this.activeCampaignId;
  }

  /**
   * Returns (lazily instantiating) the WP-02-05 canonical multi-campaign atomic
   * V20 SaveSlotManager (src/save/SaveSlotManager.js) bridged to this suite.
   */
  getCanonicalSaveSlotManager(overrides = {}) {
    if (!this._canonicalManager || (overrides && Object.keys(overrides).length > 0)) {
      const created = createSaveSlotManager({
        allowMemoryFallback: this.allowMemoryFallback,
        ...(this._canonicalOptions || {}),
        ...(overrides || {}),
      });
      if (!overrides || Object.keys(overrides).length === 0) {
        this._canonicalManager = created;
      }
      return created;
    }
    return this._canonicalManager;
  }

  async saveCampaignScopedSlot(campaignId, slotId, stateOrEnvelope, options = {}) {
    const mgr = this.getCanonicalSaveSlotManager();
    const targetCampaign = sanitizeCampaignId(campaignId || this.activeCampaignId || 'default_campaign');
    const normalizedInput =
      stateOrEnvelope && typeof stateOrEnvelope === 'object' && stateOrEnvelope.contractVersion === 1
        ? stateOrEnvelope
        : this.buildNormalizedSnapshot(stateOrEnvelope || {}, slotId);
    return mgr.saveCampaignState(targetCampaign, slotId, normalizedInput, options);
  }

  async loadCampaignScopedSlot(campaignId, slotId, options = {}) {
    const mgr = this.getCanonicalSaveSlotManager();
    const targetCampaign = campaignId
      ? sanitizeCampaignId(campaignId)
      : this.activeCampaignId || undefined;
    return mgr.load(slotId, targetCampaign, options);
  }

  async autoSaveCampaign(campaignId, stateOrEnvelope, options = {}) {
    const mgr = this.getCanonicalSaveSlotManager();
    const targetCampaign = sanitizeCampaignId(campaignId || this.activeCampaignId || 'default_campaign');
    return mgr.autoSave(targetCampaign, stateOrEnvelope, options);
  }

  async quickSaveCampaign(campaignId, stateOrEnvelope, options = {}) {
    const mgr = this.getCanonicalSaveSlotManager();
    const targetCampaign = sanitizeCampaignId(campaignId || this.activeCampaignId || 'default_campaign');
    return mgr.quickSave(targetCampaign, stateOrEnvelope, options);
  }

  async listCampaignSummaries(campaignId = undefined) {
    const mgr = this.getCanonicalSaveSlotManager();
    return mgr.listSummaries(campaignId ?? this.activeCampaignId ?? undefined);
  }

  async getMostRecentValidCampaignSummary(campaignId = undefined) {
    const mgr = this.getCanonicalSaveSlotManager();
    return mgr.getMostRecentValidSummary(campaignId ?? this.activeCampaignId ?? undefined);
  }

  _inspectExistingSlotForFutureVersion(safeSlot) {
    const readRes = readDurableLocalStorage(this._localKey(safeSlot));
    if (!readRes.ok || typeof readRes.value !== 'string' || readRes.value.trim().length === 0) {
      return null;
    }
    try {
      const existing = JSON.parse(readRes.value);
      if (existing && typeof existing === 'object' && !Array.isArray(existing)) {
        const verCheck = validateSaveSchemaVersion(existing, {
          maxVersion: SAVE_SCHEMA_VERSION,
        });
        if (!verCheck.ok && verCheck.code === 'FUTURE_SCHEMA_VERSION') {
          return {
            ok: false,
            slotId: safeSlot,
            code: 'FUTURE_SCHEMA_VERSION',
            errorCode: 'FUTURE_SCHEMA_VERSION',
            message: `Slot "${safeSlot}" holds a newer schemaVersion (${verCheck.detectedVersion}); refusing downgrade-overwrite`,
            errorMessage: `Slot "${safeSlot}" holds a newer schemaVersion (${verCheck.detectedVersion}); refusing downgrade-overwrite`,
            error: `Slot "${safeSlot}" holds a newer schemaVersion (${verCheck.detectedVersion}); refusing downgrade-overwrite`,
            detectedVersion: verCheck.detectedVersion,
            recoverable: false,
            storageBackend: 'none',
          };
        }
      }
    } catch (_err) {
      // Existing slot is not valid future JSON; safe to overwrite
    }
    return null;
  }

  _localKey(slotId) {
    return `${this.storagePrefix}${sanitizeSlotId(slotId)}`;
  }

  getElapsedPlayTimeSeconds() {
    const sessionSec = Math.max(
      0,
      Math.floor((Date.now() - this.sessionStartedAt) / 1000)
    );
    return this.accumulatedPlaySeconds + sessionSec;
  }

  setBasePlayTimeSeconds(seconds) {
    this.accumulatedPlaySeconds = Math.max(0, Math.floor(Number(seconds) || 0));
    this.sessionStartedAt = Date.now();
  }

  migrateSavePayloadToV19(rawState = {}, slotId = 'slot_1') {
    return this.buildNormalizedSnapshot(rawState, slotId);
  }

  migrateSaveToV18(rawState = {}, slotId = 'slot_1') {
    return this.buildNormalizedSnapshot(rawState, slotId);
  }

  buildNormalizedSnapshot(rawState = {}, slotId = 'slot_1') {
    const safeSlot = sanitizeSlotId(slotId);
    const now = Date.now();
    const versionProbe = validateSaveSchemaVersion(rawState, {
      maxVersion: SAVE_SCHEMA_VERSION,
    });
    const detectedSourceVersion = versionProbe.ok
      ? versionProbe.sourceVersion
      : SAVE_SCHEMA_VERSION;

    const partyList = Array.isArray(rawState.party)
      ? rawState.party.map((u, idx) => normalizePartyMember(u, idx)).filter(Boolean)
      : [];

    const heroNormalized = rawState.hero
      ? normalizePartyMember(rawState.hero, 0)
      : partyList[0] || {
          id: 'hero_0',
          name: '艾尔文·星烬',
          raceId: 'elf',
          subraceId: 'high_elf',
          classId: 'wizard',
          subclassId: 'evocation',
          backgroundId: 'monastery_scribe',
          level: 3,
          xp: 900,
          hp: 20,
          maxHp: 20,
          tempHp: 0,
          ac: 13,
          poise: 45,
          maxPoise: 45,
          weaknesses: [],
          abilities: { STR: 10, DEX: 14, CON: 14, INT: 16, WIS: 12, CHA: 10 },
          feats: [],
          knownActions: [],
          equipped: {},
          equipment: {},
          equippedAffixItems: null,
          spellSlots: {},
          maxSpellSlots: {},
          conditions: [],
          position: { x: 0, y: 0, z: 0 }
        };

    const finalParty = partyList.length > 0 ? partyList : [heroNormalized];
    const currentPosition = clonePosition(
      rawState.currentPosition || heroNormalized.position
    );
    const worldSeed = String(
      rawState.worldSeed ?? rawState.seed ?? rawState.world?.seed ?? 'CINDER-7042-GORGE'
    );
    const deductionExhibits = Array.isArray(rawState.deductionBoardExhibits)
      ? [...rawState.deductionBoardExhibits]
      : Array.isArray(rawState.clues)
        ? [...rawState.clues]
        : [];

    const xpAndProgression = finalParty.map((member) => ({
      id: member.id,
      name: member.name,
      level: member.level,
      xp: member.xp,
      feats: [...member.feats]
    }));

    const defeatedList = Array.isArray(rawState.defeatedEnemyIds)
      ? [...rawState.defeatedEnemyIds]
      : Array.isArray(rawState.defeatedEnemies)
        ? [...rawState.defeatedEnemies]
        : [];

    const lootedList = Array.isArray(rawState.lootedChestIds)
      ? [...rawState.lootedChestIds]
      : Array.isArray(rawState.lootedChests)
        ? [...rawState.lootedChests]
        : [];

    const normalizedInventory = Array.isArray(rawState.inventory)
      ? rawState.inventory.map((item) =>
          item && typeof item === 'object' ? safeCloneJson(item, item) : item
        )
      : [];

    const normalizedWorldFlags =
      rawState.worldFlags && typeof rawState.worldFlags === 'object'
        ? { ...rawState.worldFlags }
        : {};

    const normalizedSideQuestStates =
      rawState.sideQuestStates && typeof rawState.sideQuestStates === 'object'
        ? { ...rawState.sideQuestStates }
        : Array.isArray(rawState.completedQuests)
          ? rawState.completedQuests.reduce((acc, qid) => {
              acc[qid] = 'completed';
              return acc;
            }, {})
          : {};

    // V10 Subsystem Snapshots (Backward-compatible null fallback for V7-V9 saves)
    const guildState = safeCloneJson(
      rawState.guildState ?? rawState.guildSystem ?? null,
      null
    );
    const fishingCookingState = safeCloneJson(
      rawState.fishingCookingState ?? rawState.fishingCookingManager ?? null,
      null
    );
    const tradeState = safeCloneJson(
      rawState.tradeState ?? rawState.tradeSystem ?? null,
      null
    );
    const activeMealBuff = safeCloneJson(rawState.activeMealBuff ?? null, null);
    const difficultyMode = String(rawState.difficultyMode || 'balanced');
    const affixItems = Array.isArray(rawState.affixItems)
      ? safeCloneJson(rawState.affixItems, [])
      : [];
    const craftingMaterials =
      rawState.craftingMaterials && typeof rawState.craftingMaterials === 'object'
        ? safeCloneJson(rawState.craftingMaterials, {})
        : {};

    // V11 Subsystem Snapshots (100% Backward-Compatible null/empty fallback for V7-V10 saves)
    const labyrinthState = safeCloneJson(
      rawState.labyrinthState ?? rawState.labyrinthController ?? null,
      null
    );
    const seasonWeatherState = safeCloneJson(
      rawState.seasonWeatherState ?? null,
      null
    );
    const kingdomSettlementsState = safeCloneJson(
      rawState.kingdomSettlementsState ?? rawState.kingdomDirector ?? null,
      null
    );
    const mountStableState = safeCloneJson(
      rawState.mountStableState ?? rawState.mountController ?? null,
      null
    );
    const homesteadFarmingState = safeCloneJson(
      rawState.homesteadFarmingState ?? rawState.farmingSystem ?? null,
      null
    );
    const logHorizonEncounterState = safeCloneJson(
      rawState.logHorizonEncounterState ?? rawState.encounterDirector ?? null,
      null
    );
    const learnedOverskills = Array.isArray(rawState.learnedOverskills)
      ? safeCloneJson(rawState.learnedOverskills, [])
      : [];

    // V16/V17 Full-Dimension Subsystem Snapshots (100% Backward-Compatible migration from V7-V16 saves)
    const neutralEnclaveDiplomacyState = normalizeNeutralEnclaveDiplomacyState(
      rawState.neutralEnclaveDiplomacyState ?? rawState.neutralDiplomacy ?? null
    );
    const mountBondAndPackState = normalizeMountBondAndPackState(
      rawState.mountBondAndPackState ?? null,
      mountStableState,
      rawState.ecologyAndHomesteadV18 ?? null
    );
    const armorSetAwakeningState = normalizeArmorSetAwakeningState(
      rawState.armorSetAwakeningState ?? null,
      finalParty
    );
    const worldEvolutionState = normalizeWorldEvolutionState(
      rawState.worldEvolutionState ?? null
    );

    // V18 Five Full-Dimension Subsystem Snapshots (100% Lossless Migration from V7-V17 saves)
    const dungeonMeshiCulinaryState = normalizeDungeonMeshiCulinaryState(
      rawState.dungeonMeshiCulinaryState ?? rawState.dungeonMeshiState ?? null,
      fishingCookingState,
      activeMealBuff
    );
    const isekaiGuildAndAppraisalState = normalizeIsekaiGuildAndAppraisalState(
      rawState.isekaiGuildAndAppraisalState ?? null,
      guildState,
      worldEvolutionState,
      normalizedInventory
    );
    const interconnectedSagaSnapshot = normalizeInterconnectedSagaSnapshot(
      rawState.interconnectedSagaSnapshot ?? null,
      normalizedWorldFlags,
      normalizedSideQuestStates,
      logHorizonEncounterState
    );
    const subterraneanLabyrinthState = normalizeSubterraneanLabyrinthState(
      rawState.subterraneanLabyrinthState ?? null,
      labyrinthState,
      rawState.mechanisms ?? null
    );
    const ecologyAndHomesteadV18 = normalizeEcologyAndHomesteadV18(
      rawState.ecologyAndHomesteadV18 ?? null,
      mountBondAndPackState,
      homesteadFarmingState
    );

    // V19 Eight Full-Dimension Worldly Livelihood, Seafaring, Wardrobe & Obfuscated Affinity Domains
    const completedQuestsResolved = Array.isArray(rawState.completedQuests)
      ? [...rawState.completedQuests]
      : Object.entries(normalizedSideQuestStates)
          .filter(([, status]) => status === 'completed')
          .map(([id]) => id);

    // Bidirectional WP-00-04 adaptation of the 4 V19 fidelity marker domains
    // (Appearance, Wardrobe, Maritime, Leased Premises) supporting BOTH legacy
    // main.js field names (v19*) and canonical platform/contract field names.
    const adaptedV19 = adaptAllFourV19Domains(rawState, heroNormalized, {
      detectedSourceVersion,
    });
    const {
      characterFaceMorphAndOrigin,
      v19AppearanceSpec,
      wardrobeFashionAndDyes,
      v19WardrobeState,
      leasedPremisesAndStaff,
      v19LeasedPremisesState,
      maritimeSeafaringState,
      v19MaritimeState,
      v19Fidelity,
      extensions,
    } = adaptedV19;

    // Keep heroNormalized.v19AppearanceSpec synchronized when explicit appearance data exists
    if (
      rawState.v19AppearanceSpec ||
      rawState.hero?.v19AppearanceSpec ||
      rawState.characterFaceMorphAndOrigin ||
      rawState.character?.appearanceMorph
    ) {
      heroNormalized.v19AppearanceSpec = safeCloneJson(v19AppearanceSpec, {});
      if (finalParty[0] && finalParty[0].id === heroNormalized.id) {
        finalParty[0].v19AppearanceSpec = safeCloneJson(v19AppearanceSpec, {});
      }
    }

    const companionPetsState = normalizeCompanionPetsStateV19(
      rawState.companionPetsState ?? null
    );
    const hiddenNpcAffinityCipherBlob = normalizeHiddenNpcAffinityCipherBlobV19(
      rawState,
      worldSeed,
      completedQuestsResolved
    );
    const productionAndEcologyState = normalizeProductionAndEcologyStateV19(
      rawState.productionAndEcologyState ?? null,
      homesteadFarmingState
    );
    const multiplayerSessionPrefs = normalizeMultiplayerSessionPrefsV19(
      rawState.multiplayerSessionPrefs ?? null,
      worldSeed
    );

    const unlockedAchievements = Array.isArray(rawState.unlockedAchievements)
      ? uniqueStringArray(
          rawState.unlockedAchievements.map(
            (id) => resolveCanonicalAchievementId(id) || String(id || '').trim()
          )
        )
      : this.achievementManager
        ? this.achievementManager.getUnlockedIds()
        : [];

    const resolvedSavedAt = finiteNumberOr(rawState.savedAt, now);
    const resolvedDayCount =
      rawState.dayCount !== undefined &&
      rawState.dayCount !== null &&
      Number.isFinite(Number(rawState.dayCount))
        ? Math.max(0, Number(rawState.dayCount))
        : 1;
    const resolvedGold = Math.max(
      0,
      finiteNumberOr(
        rawState.gold ?? rawState.goldGp ?? rawState.character?.goldGp,
        180
      )
    );
    const resolvedMithrilOre = Math.max(0, finiteNumberOr(rawState.mithrilOre, 3));
    const resolvedPlayTime = Math.max(
      0,
      Math.floor(
        finiteNumberOr(rawState.playTimeSeconds, this.getElapsedPlayTimeSeconds())
      )
    );
    const resolvedRegionIdx = Math.max(0, finiteNumberOr(rawState.currentRegionIdx, 0));

    const corePayload = {
      version: SAVE_SCHEMA_VERSION,
      schemaVersion: SAVE_SCHEMA_VERSION,
      legacySourceVersion: detectedSourceVersion,
      migratedFromLegacy: detectedSourceVersion < SAVE_SCHEMA_VERSION,
      slotId: safeSlot,
      slotLabel: getSlotLabel(safeSlot),
      savedAt: resolvedSavedAt,
      savedAtIso: new Date(resolvedSavedAt).toISOString(),
      worldSeed,
      seed: worldSeed,
      dayCount: resolvedDayCount,
      timeOfDay: String(rawState.timeOfDay || 'golden_hour'),
      difficultyMode,
      playTimeSeconds: resolvedPlayTime,
      currentRegionIdx: resolvedRegionIdx,
      currentRegionName: String(
        rawState.currentRegionName || rawState.regionName || '碎石水车峡谷驿'
      ),
      regionName: String(
        rawState.regionName || rawState.currentRegionName || '碎石水车峡谷驿'
      ),
      currentPosition,
      gold: resolvedGold,
      mithrilOre: resolvedMithrilOre,
      hero: heroNormalized,
      party: finalParty,
      inventory: normalizedInventory,
      equipped:
        rawState.equipped && typeof rawState.equipped === 'object'
          ? safeCloneJson(rawState.equipped, {})
          : heroNormalized.equipped || {},
      affixItems,
      craftingMaterials,
      activeMealBuff,
      guildState,
      fishingCookingState,
      tradeState,
      // V11 Persisted Subsystems
      labyrinthState,
      seasonWeatherState,
      kingdomSettlementsState,
      mountStableState,
      homesteadFarmingState,
      logHorizonEncounterState,
      learnedOverskills,
      // V16/V17 Persisted Subsystems
      neutralEnclaveDiplomacyState,
      mountBondAndPackState,
      armorSetAwakeningState,
      worldEvolutionState,
      // V18 Persisted Subsystems
      dungeonMeshiCulinaryState,
      isekaiGuildAndAppraisalState,
      interconnectedSagaSnapshot,
      subterraneanLabyrinthState,
      ecologyAndHomesteadV18,
      // V19 Eight Persisted Subsystems (Canonical Platform Fields)
      characterFaceMorphAndOrigin,
      wardrobeFashionAndDyes,
      leasedPremisesAndStaff,
      companionPetsState,
      maritimeSeafaringState,
      hiddenNpcAffinityCipherBlob,
      productionAndEcologyState,
      multiplayerSessionPrefs,
      // V19 Runtime Mirror Fields (Lossless Bidirectional Fidelity with src/main.js)
      v19AppearanceSpec,
      v19WardrobeState,
      v19MaritimeState,
      v19LeasedPremisesState,
      v19Fidelity,
      extensions,
      xpAndProgression,
      defeatedEnemyIds: defeatedList,
      defeatedEnemies: defeatedList,
      lootedChestIds: lootedList,
      lootedChests: lootedList,
      visitedLocations: Array.isArray(rawState.visitedLocations)
        ? [...rawState.visitedLocations]
        : ['anchor_mill_gorge'],
      worldFlags: scrubForbiddenAffinityNumbersDeep(normalizedWorldFlags),
      loreAndBounties: rawState.loreAndBounties
        ? scrubForbiddenAffinityNumbersDeep(safeCloneJson(rawState.loreAndBounties, null))
        : null,
      mechanisms: rawState.mechanisms
        ? safeCloneJson(rawState.mechanisms, null)
        : null,
      sideQuestStates: normalizedSideQuestStates,
      completedQuests: completedQuestsResolved,
      deductionBoardExhibits: deductionExhibits,
      clues: deductionExhibits
        .map((ex) => (typeof ex === 'string' ? ex : String(ex?.id || '')))
        .filter(Boolean),
      unlockedAchievements
    };

    const crc32Signature = computeCrc32Checksum(JSON.stringify(corePayload));
    const signedPayload = {
      ...corePayload,
      crc32Signature
    };
    const checksum = computeFnv1aChecksum(JSON.stringify(signedPayload));
    return {
      ...signedPayload,
      checksum
    };
  }

  captureSnapshotFromGame(gameApp, slotId = 'slot_1') {
    if (!gameApp || typeof gameApp !== 'object') {
      return this.buildNormalizedSnapshot({}, slotId);
    }

    if (typeof gameApp._captureSavePayload === 'function') {
      const captured = gameApp._captureSavePayload() || {};
      return this.buildNormalizedSnapshot(
        {
          ...captured,
          neutralEnclaveDiplomacyState:
            captured.neutralEnclaveDiplomacyState ??
            gameApp.neutralDiplomacy?.serialize?.() ??
            gameApp.neutralEnclaveDiplomacyState ??
            null,
          mountBondAndPackState:
            captured.mountBondAndPackState ??
            gameApp.mountBondAndPackState ??
            gameApp.mountController?.serializeBondAndPackState?.() ??
            null,
          armorSetAwakeningState:
            captured.armorSetAwakeningState ?? gameApp.armorSetAwakeningState ?? null,
          worldEvolutionState:
            captured.worldEvolutionState ??
            gameApp.worldEvolutionState ??
            gameApp.worldDirector?.serializeWorldEvolutionState?.() ??
            null,
          dungeonMeshiCulinaryState:
            captured.dungeonMeshiCulinaryState ??
            gameApp.dungeonMeshiCulinaryState ??
            gameApp.dungeonMeshiSystem?.serialize?.() ??
            null,
          isekaiGuildAndAppraisalState:
            captured.isekaiGuildAndAppraisalState ??
            gameApp.isekaiGuildAndAppraisalState ??
            gameApp.guildSystem?.serializeIsekaiGuildState?.() ??
            null,
          interconnectedSagaSnapshot:
            captured.interconnectedSagaSnapshot ??
            gameApp.interconnectedSagaSnapshot ??
            gameApp.sagaDirector?.serialize?.() ??
            null,
          subterraneanLabyrinthState:
            captured.subterraneanLabyrinthState ??
            gameApp.subterraneanLabyrinthState ??
            gameApp.labyrinthController?.serializeSubterraneanState?.() ??
            null,
          ecologyAndHomesteadV18:
            captured.ecologyAndHomesteadV18 ??
            gameApp.ecologyAndHomesteadV18 ??
            gameApp.farmingSystem?.serializeEcologyV18?.() ??
            null,
          characterFaceMorphAndOrigin:
            captured.characterFaceMorphAndOrigin ??
            gameApp.characterFaceMorphAndOrigin ??
            null,
          v19AppearanceSpec:
            captured.v19AppearanceSpec ??
            gameApp.party?.[0]?.v19AppearanceSpec ??
            null,
          wardrobeFashionAndDyes:
            captured.wardrobeFashionAndDyes ??
            gameApp.wardrobeFashionAndDyes ??
            null,
          v19WardrobeState:
            captured.v19WardrobeState ??
            gameApp.wardrobeSystem?.serializeWardrobeState?.() ??
            null,
          leasedPremisesAndStaff:
            captured.leasedPremisesAndStaff ??
            gameApp.premisesSystem?.serialize?.() ??
            gameApp.leasedPremisesAndStaff ??
            null,
          v19LeasedPremisesState:
            captured.v19LeasedPremisesState ??
            gameApp.leasedPremisesManager?.serializeLeasedPremisesState?.() ??
            null,
          companionPetsState:
            captured.companionPetsState ??
            gameApp.petSystem?.serialize?.() ??
            gameApp.companionPetsState ??
            null,
          maritimeSeafaringState:
            captured.maritimeSeafaringState ??
            gameApp.maritimeSystem?.serialize?.() ??
            gameApp.maritimeSeafaringState ??
            null,
          v19MaritimeState:
            captured.v19MaritimeState ??
            gameApp.maritimeDirector?.serializeState?.() ??
            null,
          hiddenNpcAffinityCipherBlob:
            captured.hiddenNpcAffinityCipherBlob ??
            gameApp.hiddenAffinityEngine?.serializeOpaqueBondSnapshot?.() ??
            gameApp.npcLifeDirector?.affinityEngine?.serializeOpaqueBondSnapshot?.() ??
            gameApp.hiddenNpcAffinityCipherBlob ??
            null,
          productionAndEcologyState:
            captured.productionAndEcologyState ??
            gameApp.productionAndEcologyState ??
            null,
          multiplayerSessionPrefs:
            captured.multiplayerSessionPrefs ??
            gameApp.multiplayerCoordinator?.serializeSessionPrefs?.() ??
            gameApp.multiplayerSessionPrefs ??
            null,
        },
        slotId
      );
    }

    const narrativeSnap =
      typeof gameApp.narrative?.getNarrativeSnapshot === 'function'
        ? gameApp.narrative.getNarrativeSnapshot()
        : null;
    const exhibits = narrativeSnap?.deductionBoard?.exhibits || [];

    const sideQuestStates = {};
    if (typeof gameApp.narrative?.getAllSideQuests === 'function') {
      for (const q of gameApp.narrative.getAllSideQuests()) {
        if (q && q.id) {
          sideQuestStates[q.id] = q.status || 'active';
        }
      }
    }

    const defeatedEnemyIds =
      gameApp.defeatedEnemyIds instanceof Set
        ? Array.from(gameApp.defeatedEnemyIds)
        : Array.isArray(gameApp.defeatedEnemyIds)
          ? gameApp.defeatedEnemyIds
          : [];

    const lootedChestIds =
      gameApp.lootedChestIds instanceof Set
        ? Array.from(gameApp.lootedChestIds)
        : Array.isArray(gameApp.lootedChestIds)
          ? gameApp.lootedChestIds
          : [];

    const guildSerialized =
      typeof gameApp.guildSystem?.serializeState === 'function'
        ? gameApp.guildSystem.serializeState()
        : typeof gameApp.guildSystem?.serialize === 'function'
          ? gameApp.guildSystem.serialize()
          : null;

    const weatherSnap = gameApp.weather3d?.getState?.() || null;

    return this.buildNormalizedSnapshot(
      {
        worldSeed: gameApp.seed || 'CINDER-7042-GORGE',
        dayCount: gameApp.dayCount ?? 1,
        timeOfDay: weatherSnap?.preset || gameApp.timeOfDay || 'golden_hour',
        difficultyMode: gameApp.difficultyMode || gameApp.combat?.difficultyMode || 'balanced',
        playTimeSeconds: this.getElapsedPlayTimeSeconds(),
        currentRegionIdx: gameApp.currentRegionIdx ?? 0,
        currentRegionName: gameApp.currentRegionName || '碎石水车峡谷驿',
        currentPosition: gameApp.party?.[0]?.position,
        gold: gameApp.gold ?? 180,
        mithrilOre: gameApp.mithrilOre ?? 3,
        hero: gameApp.party?.[0] || null,
        party: gameApp.party || [],
        inventory: gameApp.inventory || [],
        equipped: gameApp.equipped || {},
        affixItems: gameApp.affixItems || [],
        craftingMaterials: gameApp.craftingMaterials || {},
        activeMealBuff:
          gameApp.activeMealBuff ||
          gameApp.fishingCookingManager?.cooking?.activeMealBuff ||
          null,
        guildState: guildSerialized,
        fishingCookingState: gameApp.fishingCookingManager?.serialize?.() || null,
        tradeState: gameApp.tradeSystem?.serialize?.() || null,
        labyrinthState: gameApp.labyrinthController?.serialize?.() || null,
        seasonWeatherState: weatherSnap,
        kingdomSettlementsState:
          gameApp.worldDirector?.kingdomDirector?.serializeState?.() || null,
        mountStableState: gameApp.mountController?.serialize?.() || null,
        homesteadFarmingState: gameApp.farmingSystem?.serialize?.() || null,
        logHorizonEncounterState: gameApp.encounterDirector?.serialize?.() || null,
        learnedOverskills: gameApp.encounterDirector?.getLearnedOverskills?.() || [],
        neutralEnclaveDiplomacyState:
          gameApp.neutralDiplomacy?.serialize?.() || gameApp.neutralEnclaveDiplomacyState || null,
        mountBondAndPackState:
          gameApp.mountBondAndPackState || gameApp.mountController?.serializeBondAndPackState?.() || null,
        armorSetAwakeningState: gameApp.armorSetAwakeningState || null,
        worldEvolutionState:
          gameApp.worldEvolutionState || gameApp.worldDirector?.serializeWorldEvolutionState?.() || null,
        dungeonMeshiCulinaryState:
          gameApp.dungeonMeshiCulinaryState ||
          gameApp.dungeonMeshiSystem?.serialize?.() ||
          null,
        isekaiGuildAndAppraisalState:
          gameApp.isekaiGuildAndAppraisalState ||
          gameApp.guildSystem?.serializeIsekaiGuildState?.() ||
          null,
        interconnectedSagaSnapshot:
          gameApp.interconnectedSagaSnapshot ||
          gameApp.sagaDirector?.serialize?.() ||
          null,
        subterraneanLabyrinthState:
          gameApp.subterraneanLabyrinthState ||
          gameApp.labyrinthController?.serializeSubterraneanState?.() ||
          null,
        ecologyAndHomesteadV18:
          gameApp.ecologyAndHomesteadV18 ||
          gameApp.farmingSystem?.serializeEcologyV18?.() ||
          null,
        characterFaceMorphAndOrigin: gameApp.characterFaceMorphAndOrigin ?? null,
        v19AppearanceSpec: gameApp.party?.[0]?.v19AppearanceSpec ?? null,
        wardrobeFashionAndDyes: gameApp.wardrobeFashionAndDyes ?? null,
        v19WardrobeState: gameApp.wardrobeSystem?.serializeWardrobeState?.() ?? null,
        leasedPremisesAndStaff:
          gameApp.premisesSystem?.serialize?.() ??
          gameApp.leasedPremisesAndStaff ??
          null,
        v19LeasedPremisesState:
          gameApp.leasedPremisesManager?.serializeLeasedPremisesState?.() ?? null,
        companionPetsState:
          gameApp.petSystem?.serialize?.() ??
          gameApp.companionPetsState ??
          null,
        maritimeSeafaringState:
          gameApp.maritimeSystem?.serialize?.() ??
          gameApp.maritimeSeafaringState ??
          null,
        v19MaritimeState: gameApp.maritimeDirector?.serializeState?.() ?? null,
        hiddenNpcAffinityCipherBlob:
          gameApp.hiddenAffinityEngine?.serializeOpaqueBondSnapshot?.() ??
          gameApp.npcLifeDirector?.affinityEngine?.serializeOpaqueBondSnapshot?.() ??
          gameApp.hiddenNpcAffinityCipherBlob ??
          null,
        productionAndEcologyState: gameApp.productionAndEcologyState ?? null,
        multiplayerSessionPrefs:
          gameApp.multiplayerCoordinator?.serializeSessionPrefs?.() ??
          gameApp.multiplayerSessionPrefs ??
          null,
        defeatedEnemyIds,
        lootedChestIds,
        sideQuestStates,
        deductionBoardExhibits: exhibits.map((e) => (typeof e === 'string' ? e : e.id))
      },
      slotId
    );
  }

  _extractSummary(snapshot, slotId, storageBackend = 'localStorage', extra = {}) {
    const safeSlot = sanitizeSlotId(slotId);
    if (!snapshot || typeof snapshot !== 'object') {
      return {
        slotId: safeSlot,
        slotLabel: getSlotLabel(safeSlot),
        exists: Boolean(extra.exists),
        corrupted: Boolean(extra.corrupted),
        checksumVerified: extra.checksumVerified ?? false,
        errorCode: extra.errorCode ?? null,
        errorMessage: extra.errorMessage ?? null,
        savedAt: null,
        heroName: '',
        heroClass: '',
        level: 0,
        guildRank: 'UNREGISTERED',
        difficultyMode: 'balanced',
        regionName: '',
        dayCount: 0,
        timeOfDay: '',
        season: '',
        weather: '',
        playTimeSeconds: 0,
        gold: 0,
        worldSeed: '',
        storageBackend: extra.exists ? storageBackend : 'none'
      };
    }

    const guildRank =
      snapshot.isekaiGuildAndAppraisalState?.isRegistered &&
      snapshot.isekaiGuildAndAppraisalState?.currentRank
        ? snapshot.isekaiGuildAndAppraisalState.currentRank
        : snapshot.guildState?.isRegistered && snapshot.guildState?.currentRank
          ? snapshot.guildState.currentRank
          : 'UNREGISTERED';

    const mountCarryKg = finiteNumberOr(snapshot.mountBondAndPackState?.totalCarryCapacityBonusKg, 0);
    const spatialCarryKg = finiteNumberOr(
      snapshot.isekaiGuildAndAppraisalState?.spatialCarryCapacityBonusKg,
      0
    );

    const leasedPremisesCount = Array.isArray(snapshot.leasedPremisesAndStaff?.leasedPremises)
      ? snapshot.leasedPremisesAndStaff.leasedPremises.length
      : Array.isArray(snapshot.v19LeasedPremisesState?.leases)
        ? snapshot.v19LeasedPremisesState.leases.length
        : 0;
    const ownedVesselsCount = Array.isArray(snapshot.maritimeSeafaringState?.ownedOrCharteredVessels)
      ? snapshot.maritimeSeafaringState.ownedOrCharteredVessels.length
      : Array.isArray(snapshot.v19MaritimeState?.ownedVesselIds)
        ? snapshot.v19MaritimeState.ownedVesselIds.length
        : 0;
    const discoveredIslandsCount = Array.isArray(snapshot.maritimeSeafaringState?.discoveredOffshoreIslandIds)
      ? snapshot.maritimeSeafaringState.discoveredOffshoreIslandIds.length
      : Array.isArray(snapshot.v19MaritimeState?.discoveredIslandIds)
        ? snapshot.v19MaritimeState.discoveredIslandIds.length
        : 0;

    return {
      slotId: safeSlot,
      slotLabel: snapshot.slotLabel || getSlotLabel(safeSlot),
      exists: true,
      corrupted: Boolean(extra.corrupted),
      checksumVerified: extra.checksumVerified ?? true,
      savedAt: finiteNumberOr(snapshot.savedAt, 0),
      savedAtIso: snapshot.savedAtIso || '',
      heroName: String(snapshot.hero?.name || '艾尔文·星烬'),
      heroClass: String(snapshot.hero?.classId || 'wizard'),
      level: finiteNumberOr(snapshot.hero?.level, 1),
      guildRank,
      difficultyMode: String(snapshot.difficultyMode || 'balanced'),
      regionName: String(snapshot.currentRegionName || snapshot.regionName || '碎石水车峡谷驿'),
      dayCount: finiteNumberOr(snapshot.dayCount, 1),
      timeOfDay: String(snapshot.timeOfDay || 'golden_hour'),
      season: String(snapshot.seasonWeatherState?.season || 'autumn'),
      weather: String(
        snapshot.seasonWeatherState?.canonicalWeather ||
          snapshot.seasonWeatherState?.weather ||
          'falling_leaves'
      ),
      playTimeSeconds: finiteNumberOr(snapshot.playTimeSeconds, 0),
      gold: finiteNumberOr(snapshot.gold ?? snapshot.goldGp, 0),
      worldSeed: String(snapshot.worldSeed || snapshot.seed || ''),
      partySize: Array.isArray(snapshot.party) ? snapshot.party.length : 1,
      carryCapacityBonusKg: mountCarryKg,
      spatialCarryCapacityBonusKg: spatialCarryKg,
      combinedCarryCapacityBonusKg: mountCarryKg + spatialCarryKg,
      awakenedSetsCount: Array.isArray(snapshot.armorSetAwakeningState?.unlockedSetIds)
        ? snapshot.armorSetAwakeningState.unlockedSetIds.length
        : 0,
      signedTreatiesCount: Array.isArray(snapshot.neutralEnclaveDiplomacyState?.signedTreaties)
        ? snapshot.neutralEnclaveDiplomacyState.signedTreaties.length
        : 0,
      dungeonMeshiDishesCount: Array.isArray(snapshot.dungeonMeshiCulinaryState?.tastedDishIds)
        ? snapshot.dungeonMeshiCulinaryState.tastedDishIds.length
        : 0,
      decipheredRelicsCount: Array.isArray(
        snapshot.isekaiGuildAndAppraisalState?.decipheredRelicIds
      )
        ? snapshot.isekaiGuildAndAppraisalState.decipheredRelicIds.length
        : 0,
      completedSagasCount: Array.isArray(snapshot.interconnectedSagaSnapshot?.completedSagaIds)
        ? snapshot.interconnectedSagaSnapshot.completedSagaIds.length
        : 0,
      deepestStratumId: String(
        snapshot.subterraneanLabyrinthState?.deepestStratumId || 'surface'
      ),
      originId: String(
        snapshot.characterFaceMorphAndOrigin?.originId ||
          snapshot.v19AppearanceSpec?.originId ||
          'origin_border_hunter'
      ),
      unlockedFashionCount: Array.isArray(snapshot.wardrobeFashionAndDyes?.unlockedGarmentIds)
        ? snapshot.wardrobeFashionAndDyes.unlockedGarmentIds.length
        : 0,
      leasedPremisesCount,
      adoptedPetsCount: Array.isArray(snapshot.companionPetsState?.adoptedPets)
        ? snapshot.companionPetsState.adoptedPets.length
        : 0,
      ownedVesselsCount,
      discoveredIslandsCount,
      learnedBardicScoresCount: Array.isArray(snapshot.productionAndEcologyState?.learnedBardicScoreIds)
        ? snapshot.productionAndEcologyState.learnedBardicScoreIds.length
        : 0,
      schemaVersion: finiteNumberOr(snapshot.schemaVersion ?? snapshot.version, SAVE_SCHEMA_VERSION),
      storageBackend
    };
  }

  async saveSlot(slotId, campaignState) {
    const safeSlot = sanitizeSlotId(slotId);

    // 1. Pre-validate serializability BEFORE touching any storage (prevents silent data loss / clobber)
    const serialCheck = validateSavePayloadSerializability(campaignState);
    if (!serialCheck.ok) {
      return {
        ...serialCheck,
        slotId: safeSlot,
        storageBackend: 'none',
      };
    }

    // 2. Validate source schema version (reject future >19 or invalid/unknown versions)
    const verCheck = validateSaveSchemaVersion(campaignState, {
      maxVersion: SAVE_SCHEMA_VERSION,
    });
    if (!verCheck.ok) {
      return {
        ...verCheck,
        slotId: safeSlot,
        storageBackend: 'none',
      };
    }

    // 3. Protect existing future-schema slots from accidental downgrade-overwrite
    const futureProtection = this._inspectExistingSlotForFutureVersion(safeSlot);
    if (futureProtection) {
      return futureProtection;
    }

    // 4. Build normalized snapshot and serialize cleanly
    let snapshot = null;
    let jsonStr = '';
    try {
      snapshot = this.buildNormalizedSnapshot(campaignState, safeSlot);
      jsonStr = JSON.stringify(snapshot, null, 2);
    } catch (err) {
      const msg = `Save snapshot serialization failed: ${err?.message || String(err)}`;
      return {
        ok: false,
        slotId: safeSlot,
        code: 'VALIDATION_FAILED',
        errorCode: 'VALIDATION_FAILED',
        message: msg,
        errorMessage: msg,
        error: msg,
        recoverable: false,
        storageBackend: 'none',
      };
    }

    // 5. Attempt durable persistence (Tauri Steam Cloud and/or localStorage with readback check)
    //    NEVER destructively overwrite LEGACY_SAVE_STORAGE_KEY!
    const inTauri = isTauriRuntime();
    let nativeOk = false;
    let nativePath = null;
    let nativeError = null;

    if (inTauri) {
      const tauriRes = await invokeTauriCommandDetailed('save_campaign_slot', {
        slotName: safeSlot,
        payloadJson: jsonStr,
      });
      if (tauriRes.ok) {
        const nativeRes = tauriRes.value;
        if (nativeRes && typeof nativeRes === 'object' && nativeRes.ok !== false && (nativeRes.path || nativeRes.saved || nativeRes.ok === true)) {
          nativeOk = true;
          nativePath = nativeRes.path || null;
        } else if (typeof nativeRes === 'string' && nativeRes.trim().length > 0) {
          nativeOk = true;
          nativePath = nativeRes;
        } else {
          nativeError =
            (nativeRes && typeof nativeRes === 'object' && (nativeRes.error || nativeRes.message)) ||
            'Native Tauri save returned an empty or failed response';
        }
      } else {
        nativeError = tauriRes.errorMessage;
      }
    }

    const localWrite = writeDurableLocalStorage(this._localKey(safeSlot), jsonStr);

    if (inTauri) {
      if (nativeOk) {
        return {
          ok: true,
          slotId: safeSlot,
          nativePath,
          storageBackend: 'tauri_steam_cloud',
          checksum: snapshot.checksum,
          crc32Signature: snapshot.crc32Signature,
          summary: this._extractSummary(snapshot, safeSlot, 'tauri_steam_cloud'),
          snapshot,
        };
      }
      if (localWrite.ok) {
        return {
          ok: true,
          slotId: safeSlot,
          nativePath: null,
          storageBackend: 'localStorage',
          nativeFallbackUsed: true,
          nativeError,
          checksum: snapshot.checksum,
          crc32Signature: snapshot.crc32Signature,
          summary: this._extractSummary(snapshot, safeSlot, 'localStorage'),
          snapshot,
        };
      }
      const failCode =
        localWrite.code === 'STORAGE_QUOTA_EXCEEDED'
          ? 'STORAGE_QUOTA_EXCEEDED'
          : 'ATOMIC_WRITE_FAILED';
      const failMsg = `Native Tauri save failed (${nativeError || 'unknown error'}) and localStorage fallback failed (${localWrite.errorMessage})`;
      return {
        ok: false,
        slotId: safeSlot,
        code: failCode,
        errorCode: failCode,
        message: failMsg,
        errorMessage: failMsg,
        error: failMsg,
        recoverable: localWrite.recoverable ?? true,
        storageBackend: 'none',
        nativeError,
        localError: localWrite.errorMessage,
      };
    }

    if (localWrite.ok) {
      return {
        ok: true,
        slotId: safeSlot,
        nativePath: null,
        storageBackend: 'localStorage',
        checksum: snapshot.checksum,
        crc32Signature: snapshot.crc32Signature,
        summary: this._extractSummary(snapshot, safeSlot, 'localStorage'),
        snapshot,
      };
    }

    if (this.allowMemoryFallback === true) {
      this._memorySlots.set(this._localKey(safeSlot), jsonStr);
      return {
        ok: true,
        ephemeralMemoryOnly: true,
        storageWarning: localWrite.errorMessage,
        slotId: safeSlot,
        nativePath: null,
        storageBackend: 'memory',
        checksum: snapshot.checksum,
        crc32Signature: snapshot.crc32Signature,
        summary: this._extractSummary(snapshot, safeSlot, 'memory'),
        snapshot,
      };
    }

    return {
      ok: false,
      slotId: safeSlot,
      code: localWrite.code,
      errorCode: localWrite.errorCode,
      message: localWrite.errorMessage,
      errorMessage: localWrite.errorMessage,
      error: localWrite.errorMessage,
      recoverable: Boolean(localWrite.recoverable),
      storageBackend: 'none',
    };
  }

  async loadSlotDetailed(slotId, options = {}) {
    const safeSlot = sanitizeSlotId(slotId);
    let rawJson = null;
    let backend = 'localStorage';
    let readError = null;

    if (isTauriRuntime()) {
      const nativePayload = await invokeTauriCommand('load_campaign_slot', {
        slotName: safeSlot,
      });
      if (typeof nativePayload === 'string' && nativePayload.trim().length > 0) {
        rawJson = nativePayload;
        backend = 'tauri_steam_cloud';
      }
    }

    if (rawJson === null) {
      const primaryRead = readDurableLocalStorage(this._localKey(safeSlot));
      if (primaryRead.ok) {
        rawJson = primaryRead.value;
        backend = 'localStorage';
        // Read-only legacy fallback ONLY when primary slot_1 key is genuinely absent (null)
        if (rawJson === null && safeSlot === 'slot_1') {
          const legacyRead = readDurableLocalStorage(LEGACY_SAVE_STORAGE_KEY);
          if (legacyRead.ok && legacyRead.value !== null) {
            rawJson = legacyRead.value;
            backend = 'localStorage';
          }
        }
      } else {
        readError = primaryRead;
        if (this.allowMemoryFallback === true && this._memorySlots.has(this._localKey(safeSlot))) {
          rawJson = this._memorySlots.get(this._localKey(safeSlot));
          backend = 'memory';
          readError = null;
        }
      }
    }

    if (readError && rawJson === null) {
      const fail = {
        ok: false,
        slotId: safeSlot,
        code: readError.code || 'STORAGE_UNAVAILABLE',
        errorCode: readError.errorCode || readError.code || 'STORAGE_UNAVAILABLE',
        message: readError.errorMessage || 'Storage unavailable',
        errorMessage: readError.errorMessage || 'Storage unavailable',
        error: readError.errorMessage || 'Storage unavailable',
        recoverable: false,
        storageBackend: 'none',
      };
      this.lastLoadError = fail;
      return fail;
    }

    if (rawJson === null) {
      const notFoundMsg = `Save slot "${safeSlot}" does not exist`;
      const fail = {
        ok: false,
        slotId: safeSlot,
        code: 'SLOT_NOT_FOUND',
        errorCode: 'SLOT_NOT_FOUND',
        message: notFoundMsg,
        errorMessage: notFoundMsg,
        error: notFoundMsg,
        recoverable: true,
        storageBackend: backend,
      };
      this.lastLoadError = fail;
      return fail;
    }

    const parsedResult = this.importSaveFromJsonString(rawJson, null, options);
    if (!parsedResult.ok) {
      const fail = {
        ...parsedResult,
        slotId: safeSlot,
        storageBackend: backend,
      };
      this.lastLoadError = fail;
      return fail;
    }

    this.lastLoadError = null;

    if (
      this.achievementManager &&
      Array.isArray(parsedResult.snapshot.unlockedAchievements) &&
      parsedResult.snapshot.unlockedAchievements.length > 0
    ) {
      this.achievementManager.restoreUnlockedIds(
        parsedResult.snapshot.unlockedAchievements,
        parsedResult.snapshot.savedAt
      );
    }

    this.setBasePlayTimeSeconds(parsedResult.snapshot.playTimeSeconds ?? 0);
    const loadedSnap = { ...parsedResult.snapshot };
    Object.defineProperty(loadedSnap, '_loadedFromBackend', {
      value: backend,
      enumerable: false,
      configurable: true,
      writable: true,
    });

    return {
      ok: true,
      slotId: safeSlot,
      storageBackend: backend,
      checksumVerified: parsedResult.checksumVerified,
      migratedFromVersion: parsedResult.migratedFromVersion,
      snapshot: loadedSnap,
      envelope: toCanonicalSaveEnvelope(loadedSnap),
    };
  }

  async load(slotId, options = {}) {
    return this.loadSlotDetailed(slotId, options);
  }

  async loadSlot(slotId, options = {}) {
    const detailed = await this.loadSlotDetailed(slotId, options);
    if (!detailed.ok) {
      return null;
    }
    return detailed.snapshot;
  }

  async listSlots() {
    const nativeMap = new Map();
    if (isTauriRuntime()) {
      const nativeList = await invokeTauriCommand('list_campaign_slots', {});
      if (Array.isArray(nativeList)) {
        for (const item of nativeList) {
          if (item && item.slotName) {
            nativeMap.set(sanitizeSlotId(item.slotName), item);
          }
        }
      }
    }

    const summaries = [];
    for (const def of SAVE_SLOT_DEFINITIONS) {
      const nativeMeta = nativeMap.get(def.id);
      if (nativeMeta && nativeMeta.exists) {
        summaries.push({
          slotId: def.id,
          slotLabel: def.label,
          exists: true,
          corrupted: false,
          checksumVerified: true,
          savedAt: finiteNumberOr(nativeMeta.savedAt, 0),
          savedAtIso: nativeMeta.savedAt
            ? new Date(Number(nativeMeta.savedAt)).toISOString()
            : '',
          heroName: String(nativeMeta.heroName || '艾尔文·星烬'),
          heroClass: String(nativeMeta.heroClass || 'wizard'),
          level: finiteNumberOr(nativeMeta.level, 1),
          guildRank: String(nativeMeta.guildRank || 'UNREGISTERED'),
          difficultyMode: String(nativeMeta.difficultyMode || 'balanced'),
          regionName: String(nativeMeta.regionName || '碎石水车峡谷驿'),
          dayCount: finiteNumberOr(nativeMeta.dayCount, 1),
          timeOfDay: String(nativeMeta.timeOfDay || 'golden_hour'),
          season: String(nativeMeta.season || 'autumn'),
          weather: String(nativeMeta.weather || 'falling_leaves'),
          playTimeSeconds: finiteNumberOr(nativeMeta.playTimeSeconds, 0),
          gold: finiteNumberOr(nativeMeta.gold, 0),
          worldSeed: String(nativeMeta.worldSeed || ''),
          fileSizeBytes: finiteNumberOr(nativeMeta.fileSizeBytes, 0),
          storageBackend: 'tauri_steam_cloud'
        });
        continue;
      }

      let localRaw = null;
      let localBackend = 'localStorage';
      const primaryRead = readDurableLocalStorage(this._localKey(def.id));
      if (primaryRead.ok) {
        localRaw = primaryRead.value;
        if (localRaw === null && def.id === 'slot_1') {
          const legacyRead = readDurableLocalStorage(LEGACY_SAVE_STORAGE_KEY);
          if (legacyRead.ok && legacyRead.value !== null) {
            localRaw = legacyRead.value;
          }
        }
      } else if (this.allowMemoryFallback === true && this._memorySlots.has(this._localKey(def.id))) {
        localRaw = this._memorySlots.get(this._localKey(def.id));
        localBackend = 'memory';
      }

      if (localRaw !== null) {
        const probe = this.importSaveFromJsonString(localRaw, null);
        if (probe.ok) {
          summaries.push(
            this._extractSummary(probe.snapshot, def.id, localBackend, {
              corrupted: false,
              checksumVerified: probe.checksumVerified,
            })
          );
          continue;
        }
        summaries.push(
          this._extractSummary(null, def.id, localBackend, {
            exists: true,
            corrupted: true,
            checksumVerified: false,
            errorCode: probe.errorCode || probe.code,
            errorMessage: probe.errorMessage || probe.message,
          })
        );
        continue;
      }

      summaries.push(this._extractSummary(null, def.id, 'none'));
    }

    return summaries;
  }

  async deleteSlot(slotId) {
    const safeSlot = sanitizeSlotId(slotId);
    const localDel = removeDurableLocalStorage(this._localKey(safeSlot));
    const memHad = this._memorySlots.delete(this._localKey(safeSlot));
    let nativeOk = false;
    if (isTauriRuntime()) {
      const tauriRes = await invokeTauriCommandDetailed('delete_campaign_slot', {
        slotName: safeSlot,
      });
      nativeOk = tauriRes.ok;
    }
    if (!localDel.ok && !nativeOk && !memHad && !this.allowMemoryFallback) {
      return {
        ok: false,
        slotId: safeSlot,
        code: localDel.code || 'STORAGE_UNAVAILABLE',
        errorCode: localDel.errorCode || localDel.code || 'STORAGE_UNAVAILABLE',
        message: localDel.errorMessage || 'Storage unavailable',
        errorMessage: localDel.errorMessage || 'Storage unavailable',
        error: localDel.errorMessage || 'Storage unavailable',
        recoverable: false,
      };
    }
    return { ok: true, slotId: safeSlot };
  }

  async autoSave(campaignState) {
    return this.saveSlot('autosave', campaignState);
  }

  async quickSave(campaignState) {
    return this.saveSlot('quicksave', campaignState);
  }

  async quickLoad() {
    const quick = await this.loadSlot('quicksave');
    if (quick) return quick;
    return this.loadSlot('autosave');
  }

  bindQuickSaveHotkeys(handlers = {}) {
    if (typeof window === 'undefined') {
      return () => {};
    }
    const {
      onQuickSave,
      onQuickLoad,
      getCampaignState,
      onQuickSaveDone,
      onQuickLoadDone,
      isBlocked
    } = handlers;

    const onKeyDown = async (event) => {
      if (typeof isBlocked === 'function' && isBlocked()) return;
      const tag = event.target?.tagName?.toLowerCase?.() || '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (event.key === 'F5') {
        event.preventDefault();
        if (typeof onQuickSave === 'function') {
          await onQuickSave();
          return;
        }
        const state =
          typeof getCampaignState === 'function' ? getCampaignState() : {};
        const result = await this.quickSave(state);
        if (typeof onQuickSaveDone === 'function') {
          onQuickSaveDone(result);
        }
      } else if (event.key === 'F9') {
        event.preventDefault();
        if (typeof onQuickLoad === 'function') {
          await onQuickLoad();
          return;
        }
        const loaded = await this.quickLoad();
        if (typeof onQuickLoadDone === 'function') {
          onQuickLoadDone(loaded);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }

  async exportSaveToJsonFile(slotId = 'slot_1', snapshotOverride = null) {
    const safeSlot = sanitizeSlotId(slotId);
    const loadedOrBuilt = snapshotOverride
      ? this.buildNormalizedSnapshot(snapshotOverride, safeSlot)
      : await this.loadSlot(safeSlot);

    if (!loadedOrBuilt) {
      return {
        ok: false,
        error: `卷宗槽位 ${safeSlot} 尚无有效存档可供导出`
      };
    }

    const { _loadedFromBackend, ...cleanSnapshot } = loadedOrBuilt;
    const dateStamp = new Date(cleanSnapshot.savedAt || Date.now())
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, '');
    const filename = `cinder_crown_v19_${safeSlot}_${dateStamp}.json`;
    const jsonString = JSON.stringify(cleanSnapshot, null, 2);

    if (
      typeof document !== 'undefined' &&
      typeof Blob !== 'undefined' &&
      typeof URL !== 'undefined' &&
      typeof URL.createObjectURL === 'function'
    ) {
      try {
        const blob = new Blob([jsonString], {
          type: 'application/json;charset=utf-8'
        });
        const objectUrl = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = objectUrl;
        anchor.download = filename;
        anchor.style.display = 'none';
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
      } catch (_err) {
        // Headless or restricted DOM; caller can still read returned jsonString
      }
    }

    return {
      ok: true,
      slotId: safeSlot,
      filename,
      jsonString,
      checksum: cleanSnapshot.checksum
    };
  }

  importSaveFromJsonString(jsonStr, targetSlotId = null, options = {}) {
    if (typeof jsonStr !== 'string' || jsonStr.trim().length === 0) {
      const msg = '导入的存档内容为空';
      return {
        ok: false,
        code: 'CORRUPTED_JSON',
        errorCode: 'CORRUPTED_JSON',
        message: msg,
        errorMessage: msg,
        error: msg,
        recoverable: false,
      };
    }

    let parsed = null;
    try {
      parsed = JSON.parse(jsonStr);
    } catch (_err) {
      const msg = '存档 JSON 语法解析失败，文件可能已损坏或被截断';
      return {
        ok: false,
        code: 'CORRUPTED_JSON',
        errorCode: 'CORRUPTED_JSON',
        message: msg,
        errorMessage: msg,
        error: msg,
        recoverable: false,
      };
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      const msg = '存档结构无效：根对象不存在';
      return {
        ok: false,
        code: 'CORRUPTED_JSON',
        errorCode: 'CORRUPTED_JSON',
        message: msg,
        errorMessage: msg,
        error: msg,
        recoverable: false,
      };
    }

    const verCheck = validateSaveSchemaVersion(parsed, {
      maxVersion: SAVE_SCHEMA_VERSION,
    });
    if (!verCheck.ok) {
      return {
        ...verCheck,
        slotId: targetSlotId ? sanitizeSlotId(targetSlotId) : sanitizeSlotId(parsed.slotId || 'slot_1'),
      };
    }

    const hasValidIdentity = Boolean(
      parsed.seed ||
        parsed.worldSeed ||
        parsed.world?.seed ||
        parsed.hero ||
        parsed.character ||
        Array.isArray(parsed.party)
    );
    if (!hasValidIdentity) {
      const msg = '非《烬冠之门》有效战役卷宗：缺少世界界铭或远征队字段';
      return {
        ok: false,
        code: 'VALIDATION_FAILED',
        errorCode: 'VALIDATION_FAILED',
        message: msg,
        errorMessage: msg,
        error: msg,
        recoverable: false,
      };
    }

    const integrity = verifySaveChecksum(parsed);
    const resolvedSlot = targetSlotId
      ? sanitizeSlotId(targetSlotId)
      : sanitizeSlotId(parsed.slotId || 'slot_1');

    if (integrity.tamperDetected && options?.allowTampered !== true) {
      const msg = '存档 FNV-1a/CRC32 校验和不匹配，检测到存档数据损坏或篡改';
      return {
        ok: false,
        slotId: resolvedSlot,
        code: 'CHECKSUM_MISMATCH',
        errorCode: 'CHECKSUM_MISMATCH',
        message: msg,
        errorMessage: msg,
        error: msg,
        recoverable: false,
        checksumVerified: false,
        tamperDetected: true,
        expectedChecksum: integrity.expectedChecksum,
        providedChecksum: integrity.providedChecksum,
      };
    }

    const normalized = this.buildNormalizedSnapshot(parsed, resolvedSlot);
    let persistedBackend = 'none';

    if (targetSlotId) {
      const futureProtection = this._inspectExistingSlotForFutureVersion(resolvedSlot);
      if (futureProtection) {
        return futureProtection;
      }

      const serialized = JSON.stringify(normalized, null, 2);
      const localWrite = writeDurableLocalStorage(this._localKey(resolvedSlot), serialized);

      if (localWrite.ok) {
        persistedBackend = 'localStorage';
      } else if (this.allowMemoryFallback === true) {
        this._memorySlots.set(this._localKey(resolvedSlot), serialized);
        persistedBackend = 'memory';
      } else {
        return {
          ok: false,
          slotId: resolvedSlot,
          code: localWrite.code,
          errorCode: localWrite.errorCode,
          message: localWrite.errorMessage,
          errorMessage: localWrite.errorMessage,
          error: localWrite.errorMessage,
          recoverable: Boolean(localWrite.recoverable),
          storageBackend: 'none',
        };
      }

      if (isTauriRuntime()) {
        invokeTauriCommand('save_campaign_slot', {
          slotName: resolvedSlot,
          payloadJson: serialized,
        });
      }
      if (this.achievementManager && Array.isArray(normalized.unlockedAchievements)) {
        this.achievementManager.restoreUnlockedIds(
          normalized.unlockedAchievements,
          normalized.savedAt
        );
      }
    }

    return {
      ok: true,
      slotId: resolvedSlot,
      storageBackend: persistedBackend,
      checksumVerified: integrity.checksumVerified,
      tamperDetected: integrity.tamperDetected,
      expectedChecksum: integrity.expectedChecksum,
      providedChecksum: integrity.providedChecksum,
      migratedFromVersion: normalized.legacySourceVersion,
      snapshot: normalized,
      rawState: parsed
    };
  }

  async importSaveFromFile(file, targetSlotId = 'slot_1', options = {}) {
    if (!file || typeof file.text !== 'function') {
      return { ok: false, error: '未提供可读取的存档文件对象' };
    }
    try {
      const content = await file.text();
      return this.importSaveFromJsonString(content, targetSlotId, options);
    } catch (_err) {
      return { ok: false, error: '读取本地存档文件流失败' };
    }
  }
}

export function migrateSavePayloadToV19(rawState = {}, slotId = 'slot_1') {
  const manager = new SaveSlotManager();
  return manager.buildNormalizedSnapshot(rawState, slotId);
}

export function migrateLegacySaveToV18(rawState = {}, slotId = 'slot_1') {
  return migrateSavePayloadToV19(rawState, slotId);
}

export {
  adaptLegacyCapturePayload,
  extractRuntimeRestoreBundle,
  toCanonicalSaveEnvelope,
  CanonicalSaveSlotManager,
  createSaveSlotManager,
  SaveMigrationRegistry,
  registerMigration,
  migrateSaveEnvelope,
  IndexedDbSaveStore,
  createIndexedDbSaveStore,
  createMemoryIndexedDbFactory,
};

/* ==========================================================================
 * 3. STEAM DECK / XBOX / DUALSENSE HTML5 GAMEPAD CONTROLLER
 * ========================================================================== */

export const GAMEPAD_STANDARD_BUTTONS = Object.freeze({
  A: 0,
  B: 1,
  X: 2,
  Y: 3,
  LB: 4,
  RB: 5,
  LT: 6,
  RT: 7,
  VIEW_SELECT: 8,
  MENU_START: 9,
  L3: 10,
  R3: 11,
  DPAD_UP: 12,
  DPAD_DOWN: 13,
  DPAD_LEFT: 14,
  DPAD_RIGHT: 15
});

function applyRadialDeadzone(rawX, rawY, deadzone = 0.16) {
  const x = Number(rawX) || 0;
  const y = Number(rawY) || 0;
  const magnitude = Math.hypot(x, y);
  if (magnitude <= deadzone) {
    return { x: 0, y: 0, magnitude: 0 };
  }
  const clampedMag = Math.min(1, magnitude);
  const rescaled = (clampedMag - deadzone) / (1 - deadzone);
  const nx = (x / magnitude) * rescaled;
  const ny = (y / magnitude) * rescaled;
  return {
    x: nx,
    y: ny,
    magnitude: rescaled
  };
}

function detectControllerProfile(gamepadId = '') {
  const lower = String(gamepadId).toLowerCase();
  if (lower.includes('steam') || lower.includes('valve') || lower.includes('neptune')) {
    return 'steam_deck';
  }
  if (
    lower.includes('dualsense') ||
    lower.includes('dualshock') ||
    lower.includes('054c') ||
    lower.includes('wireless controller')
  ) {
    return 'dualsense';
  }
  if (lower.includes('xbox') || lower.includes('xinput') || lower.includes('045e')) {
    return 'xbox';
  }
  return 'generic';
}

export class SteamDeckGamepadController {
  constructor(callbacks = {}, options = {}) {
    this.callbacks = { ...callbacks };
    this.leftDeadzone = Number(options.leftDeadzone ?? 0.16);
    this.rightDeadzone = Number(options.rightDeadzone ?? 0.16);
    this.buttonThreshold = Number(options.buttonThreshold ?? 0.5);
    this.yawSensitivity = Number(options.yawSensitivity ?? 2.35);
    this.pitchSensitivity = Number(options.pitchSensitivity ?? 1.45);
    this.hotbarMinSlot = 1;
    this.hotbarMaxSlot = Math.max(1, Number(options.hotbarSlotCount ?? 18));
    this.activeHotbarSlot = Math.min(
      this.hotbarMaxSlot,
      Math.max(1, Number(options.initialHotbarSlot ?? 1))
    );

    this.prevButtons = new Array(18).fill(false);
    this.dpadHoldTimers = { left: 0, right: 0 };
    this.dpadInitialDelay = 0.34;
    this.dpadRepeatInterval = 0.11;

    this.connected = false;
    this.activeGamepadIndex = -1;
    this.activeGamepadId = '';
    this.controllerProfile = 'steam_deck';

    this._rafId = null;
    this._lastFrameTime = 0;
    this._boundOnConnect = (e) => this._handleConnect(e);
    this._boundOnDisconnect = (e) => this._handleDisconnect(e);

    if (typeof window !== 'undefined') {
      window.addEventListener('gamepadconnected', this._boundOnConnect);
      window.addEventListener('gamepaddisconnected', this._boundOnDisconnect);
    }
  }

  _handleConnect(event) {
    const pad = event?.gamepad;
    if (!pad) return;
    this.connected = true;
    this.activeGamepadIndex = pad.index;
    this.activeGamepadId = pad.id || '';
    this.controllerProfile = detectControllerProfile(this.activeGamepadId);
    if (typeof this.callbacks.onConnectionChange === 'function') {
      this.callbacks.onConnectionChange({
        connected: true,
        profile: this.controllerProfile,
        id: this.activeGamepadId
      });
    }
  }

  _handleDisconnect(event) {
    const pad = event?.gamepad;
    if (pad && pad.index === this.activeGamepadIndex) {
      this.connected = false;
      this.activeGamepadIndex = -1;
      this.prevButtons.fill(false);
      if (typeof this.callbacks.onConnectionChange === 'function') {
        this.callbacks.onConnectionChange({
          connected: false,
          profile: this.controllerProfile,
          id: pad.id || ''
        });
      }
    }
  }

  setCallbacks(nextCallbacks = {}) {
    this.callbacks = { ...this.callbacks, ...nextCallbacks };
  }

  setActiveHotbarSlot(slotNumber) {
    const clamped = Math.min(
      this.hotbarMaxSlot,
      Math.max(this.hotbarMinSlot, Math.floor(Number(slotNumber) || 1))
    );
    this.activeHotbarSlot = clamped;
    return this.activeHotbarSlot;
  }

  getGlyphProfile() {
    if (this.controllerProfile === 'dualsense') {
      return {
        profile: 'dualsense',
        confirm: 'Cross',
        cancel: 'Circle',
        inspect: 'Square',
        endTurn: 'Triangle',
        prevMember: 'L1',
        nextMember: 'R1',
        codex: 'Create',
        settings: 'Options'
      };
    }
    return {
      profile: this.controllerProfile,
      confirm: 'A',
      cancel: 'B',
      inspect: 'X',
      endTurn: 'Y',
      prevMember: 'LB',
      nextMember: 'RB',
      codex: 'View',
      settings: 'Menu'
    };
  }

  _selectActiveGamepad() {
    if (
      typeof navigator === 'undefined' ||
      typeof navigator.getGamepads !== 'function'
    ) {
      return null;
    }
    let pads = null;
    try {
      pads = navigator.getGamepads();
    } catch (_err) {
      return null;
    }
    if (!pads) return null;

    if (
      this.activeGamepadIndex >= 0 &&
      pads[this.activeGamepadIndex] &&
      pads[this.activeGamepadIndex].connected
    ) {
      return pads[this.activeGamepadIndex];
    }

    for (let i = 0; i < pads.length; i += 1) {
      const candidate = pads[i];
      if (candidate && candidate.connected) {
        this.connected = true;
        this.activeGamepadIndex = candidate.index;
        this.activeGamepadId = candidate.id || '';
        this.controllerProfile = detectControllerProfile(this.activeGamepadId);
        return candidate;
      }
    }
    return null;
  }

  _isButtonDown(pad, buttonIdx) {
    const btn = pad.buttons?.[buttonIdx];
    if (!btn) return false;
    if (typeof btn === 'object') {
      return Boolean(btn.pressed || Number(btn.value || 0) >= this.buttonThreshold);
    }
    return Number(btn) >= this.buttonThreshold;
  }

  _cycleHotbar(direction) {
    const span = this.hotbarMaxSlot - this.hotbarMinSlot + 1;
    const zeroBased =
      (this.activeHotbarSlot - this.hotbarMinSlot + direction + span) % span;
    this.activeHotbarSlot = this.hotbarMinSlot + zeroBased;
    if (typeof this.callbacks.onCycleHotbarSlot === 'function') {
      this.callbacks.onCycleHotbarSlot(this.activeHotbarSlot, direction);
    } else if (typeof this.callbacks.onCycleHotbar === 'function') {
      this.callbacks.onCycleHotbar(direction);
    }
  }

  poll(dtSeconds = 1 / 60) {
    const dt = Math.min(0.1, Math.max(0.001, Number(dtSeconds) || 1 / 60));
    const pad = this._selectActiveGamepad();
    if (!pad) return false;

    const inCombat =
      typeof this.callbacks.isInCombat === 'function'
        ? Boolean(this.callbacks.isInCombat())
        : false;

    // 1. Left Stick
    const leftStick = applyRadialDeadzone(
      pad.axes?.[0] ?? 0,
      pad.axes?.[1] ?? 0,
      this.leftDeadzone
    );
    if (leftStick.magnitude > 0) {
      if (inCombat && typeof this.callbacks.onCombatCursorPan === 'function') {
        this.callbacks.onCombatCursorPan({
          x: leftStick.x,
          y: leftStick.y,
          magnitude: leftStick.magnitude,
          dt
        });
      } else if (typeof this.callbacks.onMoveVector === 'function') {
        this.callbacks.onMoveVector({
          x: leftStick.x,
          y: leftStick.y,
          magnitude: leftStick.magnitude,
          inCombat,
          dt
        });
      } else if (typeof this.callbacks.onMoveStick === 'function') {
        this.callbacks.onMoveStick(leftStick.x, leftStick.y, dt);
      }
    } else if (typeof this.callbacks.onMoveIdle === 'function') {
      this.callbacks.onMoveIdle({ inCombat, dt });
    }

    // 2. Right Stick
    const rightStick = applyRadialDeadzone(
      pad.axes?.[2] ?? 0,
      pad.axes?.[3] ?? 0,
      this.rightDeadzone
    );
    if (rightStick.magnitude > 0) {
      if (typeof this.callbacks.onCameraOrbit === 'function') {
        const yawDelta = -rightStick.x * this.yawSensitivity * dt;
        const pitchDelta = rightStick.y * this.pitchSensitivity * dt;
        const zoomDelta = rightStick.y * 8.5 * dt;
        this.callbacks.onCameraOrbit({
          yawDelta,
          pitchDelta,
          zoomDelta,
          rawX: rightStick.x,
          rawY: rightStick.y,
          magnitude: rightStick.magnitude,
          dt
        });
      } else if (typeof this.callbacks.onCameraStick === 'function') {
        this.callbacks.onCameraStick(rightStick.x, rightStick.y, dt);
      }
    }

    // 3. Edge-triggered button dispatch
    const currentButtons = new Array(18).fill(false);
    for (let idx = 0; idx < 18; idx += 1) {
      currentButtons[idx] = this._isButtonDown(pad, idx);
    }
    const justPressed = (idx) => currentButtons[idx] && !this.prevButtons[idx];

    if (justPressed(GAMEPAD_STANDARD_BUTTONS.LB)) {
      this.callbacks.onCyclePartyMember?.(-1);
      this.callbacks.onCycleParty?.(-1);
    }
    if (justPressed(GAMEPAD_STANDARD_BUTTONS.RB)) {
      this.callbacks.onCyclePartyMember?.(1);
      this.callbacks.onCycleParty?.(1);
    }

    if (justPressed(GAMEPAD_STANDARD_BUTTONS.DPAD_LEFT)) {
      this.dpadHoldTimers.left = this.dpadInitialDelay;
      this._cycleHotbar(-1);
    } else if (currentButtons[GAMEPAD_STANDARD_BUTTONS.DPAD_LEFT]) {
      this.dpadHoldTimers.left -= dt;
      if (this.dpadHoldTimers.left <= 0) {
        this.dpadHoldTimers.left = this.dpadRepeatInterval;
        this._cycleHotbar(-1);
      }
    } else {
      this.dpadHoldTimers.left = 0;
    }

    if (justPressed(GAMEPAD_STANDARD_BUTTONS.DPAD_RIGHT)) {
      this.dpadHoldTimers.right = this.dpadInitialDelay;
      this._cycleHotbar(1);
    } else if (currentButtons[GAMEPAD_STANDARD_BUTTONS.DPAD_RIGHT]) {
      this.dpadHoldTimers.right -= dt;
      if (this.dpadHoldTimers.right <= 0) {
        this.dpadHoldTimers.right = this.dpadRepeatInterval;
        this._cycleHotbar(1);
      }
    } else {
      this.dpadHoldTimers.right = 0;
    }

    if (justPressed(GAMEPAD_STANDARD_BUTTONS.A)) {
      this.callbacks.onPrimaryConfirm?.({
        activeHotbarSlot: this.activeHotbarSlot,
        inCombat
      });
      this.callbacks.onConfirm?.();
    }

    if (justPressed(GAMEPAD_STANDARD_BUTTONS.B)) {
      this.callbacks.onCancelOrClose?.({ inCombat });
      this.callbacks.onCancel?.();
    }

    if (justPressed(GAMEPAD_STANDARD_BUTTONS.X)) {
      this.callbacks.onTacticalInspectOrLog?.({ inCombat });
      this.callbacks.onToggleLog?.();
    }

    if (justPressed(GAMEPAD_STANDARD_BUTTONS.Y)) {
      if (inCombat && typeof this.callbacks.onEndTurn === 'function') {
        this.callbacks.onEndTurn();
      } else if (!inCombat && typeof this.callbacks.onShortRest === 'function') {
        this.callbacks.onShortRest();
      }
      this.callbacks.onEndTurnOrShortRest?.({ inCombat });
      this.callbacks.onEndTurnOrRest?.();
    }

    if (justPressed(GAMEPAD_STANDARD_BUTTONS.VIEW_SELECT)) {
      this.callbacks.onToggleCodex?.();
    }

    if (justPressed(GAMEPAD_STANDARD_BUTTONS.MENU_START)) {
      this.callbacks.onToggleSettingsMenu?.();
      this.callbacks.onToggleSettings?.();
    }

    this.prevButtons = currentButtons;
    return true;
  }

  async triggerHapticPulse(durationMs = 70, weakMagnitude = 0.25, strongMagnitude = 0.45) {
    const pad = this._selectActiveGamepad();
    const actuator = pad?.vibrationActuator;
    if (!actuator || typeof actuator.playEffect !== 'function') return false;
    try {
      await actuator.playEffect('dual-rumble', {
        startDelay: 0,
        duration: Math.max(10, Math.min(500, Number(durationMs) || 70)),
        weakMagnitude: Math.max(0, Math.min(1, Number(weakMagnitude) || 0.25)),
        strongMagnitude: Math.max(0, Math.min(1, Number(strongMagnitude) || 0.45))
      });
      return true;
    } catch (_err) {
      return false;
    }
  }

  startLoop() {
    if (this._rafId !== null || typeof requestAnimationFrame !== 'function') {
      return;
    }
    this._lastFrameTime =
      typeof performance !== 'undefined' ? performance.now() : Date.now();
    const step = (now) => {
      const dt = (now - this._lastFrameTime) / 1000;
      this._lastFrameTime = now;
      this.poll(dt);
      this._rafId = requestAnimationFrame(step);
    };
    this._rafId = requestAnimationFrame(step);
  }

  stopLoop() {
    if (this._rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  destroy() {
    this.stopLoop();
    if (typeof window !== 'undefined') {
      window.removeEventListener('gamepadconnected', this._boundOnConnect);
      window.removeEventListener('gamepaddisconnected', this._boundOnDisconnect);
    }
  }
}

export function createSteamPlatformSuite(options = {}) {
  const achievements = new AchievementManager({
    onUnlockToast: options.onUnlockToast
  });
  const saves = new SaveSlotManager({
    achievementManager: achievements,
    initialPlayTimeSeconds: options.initialPlayTimeSeconds || 0
  });
  const gamepad = new SteamDeckGamepadController(
    options.gamepadCallbacks || {},
    options.gamepadOptions || {}
  );
  return {
    achievements,
    saves,
    gamepad,
    toggleFullscreen: toggleNativeFullscreen,
    getSteamStatus: getSteamRuntimeStatus
  };
}
