/**
 * src/world/PackWorldHydrator.js
 * Wave 8 Track B Round B6 (W8-B6-01): True Lazy Asset Pack World Hydrator
 *
 * Bridges Track C's lazy-loaded procedural micro-voxel asset packs (src/content/packs/**)
 * into live Three.js world scenes around player spawn plazas, cultural settlements,
 * neutral enclaves, and all 9 districts of Grand Neutral Freeport (hub_grand_freeport).
 *
 * Architectural Guarantees:
 *   1. ZERO static circular imports (never imports UnifiedOpenWorldDirector.js).
 *   2. Universal Track C POJO geometry materializer converting all pack buildVisual()
 *      buffer layouts (subMeshes, object3D.children, lod0, geometryData/lodLevels)
 *      into real THREE.Group / THREE.Mesh / THREE.BufferGeometry instances.
 *   3. Strict ResourceScope lifecycle: shared prototype buffers live in a dedicated
 *      prototype child scope; each hydrated settlement/district anchor owns a child
 *      ResourceScope that cleanly detaches and disposes with zero leaked handles.
 *   4. Headless / SwiftShader parity: never strips cultural buildings, trees, lanterns,
 *      market stalls, ground flora, or plaza NPCs in headless mode.
 *   5. ZERO Unicode emojis and ZERO spaced middle-dots anywhere.
 */

import * as THREE from 'three';
import { createPackRegistry } from '../content/packs/PackRegistry.js';
import { createPackLoader } from '../content/packs/PackLoader.js';
import {
  GRAND_HUB_ANCHORS,
  resolveHubAnchorByLegacyId,
  resolveCanonicalHubId,
} from '../core/GrandHubTopologySpec.js';
import { ResourceScope } from '../core/ResourceScope.js';

export const DEFAULT_HYDRATION_RADIUS_M = 60.0;
export const DEFAULT_UNLOAD_RADIUS_M = 92.0;
export const IMMEDIATE_PLAZA_FRAMING_RADIUS_M = 20.0;

const CORE_WORLD_HYDRATION_PACKS = Object.freeze([
  'pack_c6_homeland_spawns_villages',
  'pack_c7_homeland_micro_villages_b',
  'pack_c6_guild_and_frontier_halls',
  'pack_c7_territory_town_building_kits',
  'pack_c1_buildings_civic_landmarks',
  'pack_c1_buildings_rural_massing',
  'pack_c1_flora_instanced_botany',
  'pack_c7_seasonal_crops_orchards_fish',
  'pack_c1_furnishings_interior_fixtures',
  'pack_c6_isekai_slow_life_homestead',
  'pack_c6_wow_mounts_caravans_companions',
  'pack_c2_races_classes_builds',
]);

const CULTURAL_HYDRATION_PROFILES = Object.freeze({
  elven_sylvan: Object.freeze({
    profileId: 'elven_sylvan',
    polityKey: 'emerald_bough',
    lanternGlowHex: 0x9ef0d0,
    woodHex: 0x6f553b,
    stoneHex: 0xd4d8cc,
    canopyClothHexA: 0x3b7a57,
    canopyClothHexB: 0xd9d2b6,
    flowerPalette: Object.freeze([0x9bf6ff, 0xe9d5ff, 0xfef08a, 0x86efac]),
    grassPalette: Object.freeze([0x3d7a47, 0x4d8f53, 0x5ea35e]),
    buildings: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_elf_bough_cottage', radius: 5.8 },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_elf_root_teapost', radius: 5.6 },
      { packId: 'pack_c1_buildings_rural_massing', assetId: 'c1_rural_emeraldbough_apiary_curved_lodge', radius: 5.8 },
      { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_emeraldbough_conservatory_herbarium', radius: 6.8 },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_catfolk_canopy_walkway_house', radius: 5.4 },
      { packId: 'pack_c6_guild_and_frontier_halls', assetId: 'c6_guild_herb_kiln_drying_house', radius: 5.6 },
    ]),
    stallsAndMarkers: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_elf_vine_herb_stall', category: 'stall', radius: 2.6 },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_elf_moss_waystone', category: 'monument', radius: 1.8 },
      { packId: 'pack_c1_furnishings_interior_fixtures', assetId: 'c1_furn_carved_guild_standing_signboard', category: 'signboard', radius: 1.1 },
      { packId: 'pack_c6_isekai_slow_life_homestead', assetId: 'c6_home_wisteria_grape_trellis', category: 'prop', radius: 1.8 },
      { packId: 'pack_c6_isekai_slow_life_homestead', assetId: 'c6_home_patio_tea_table', category: 'prop', radius: 1.2 },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_antlered_stag_mount', category: 'mount', radius: 1.4 },
    ]),
    treesAndFlora: Object.freeze([
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_spring_blossom_cherry_tree', scale: 1.25 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_summer_canopy_white_oak', scale: 1.35 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c5_flr_golden_ginkgo_fan_canopy', scale: 1.28 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c5_flr_wisteria_vine_pergola_trellis', scale: 1.15 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_moonlight_orchid_clump', scale: 1.15 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_glen_nectar_tree', scale: 1.30 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_tender_green_tea_bush', scale: 1.18 },
    ]),
    npcs: Object.freeze([
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_wood_elf', roleZh: '林间巡林客' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_astral_high_elf', roleZh: '翠环草药师' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_diplomat_half_elf', roleZh: '茶亭行商' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_wood_elf', roleZh: '古树守卫' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_dawn_aasimar', roleZh: '星灯旅人' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_diplomat_half_elf', roleZh: '林歌乐师' },
    ]),
  }),

  dwarven_forge: Object.freeze({
    profileId: 'dwarven_forge',
    polityKey: 'copperanvil',
    lanternGlowHex: 0xffa94d,
    woodHex: 0x543b26,
    stoneHex: 0x626873,
    canopyClothHexA: 0x8c5832,
    canopyClothHexB: 0xc2b299,
    flowerPalette: Object.freeze([0xfbbf24, 0xf87171, 0xe2e8f0, 0xd97706]),
    grassPalette: Object.freeze([0x4d6b3c, 0x5c7844, 0x6b7f4e]),
    buildings: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_dwarf_greystone_house', radius: 5.8 },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_dwarf_copperfurnace_smithy', radius: 6.0 },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_gnome_cogwheel_horology', radius: 5.5 },
      { packId: 'pack_c1_buildings_rural_massing', assetId: 'c1_rural_copperanvil_kiln_t_stonehouse', radius: 5.8 },
      { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_copperanvil_blast_mint_armory', radius: 6.8 },
      { packId: 'pack_c6_guild_and_frontier_halls', assetId: 'c6_guild_blacksmith_forge_yard', radius: 6.0 },
    ]),
    stallsAndMarkers: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_dwarf_ore_market_stall', category: 'stall', radius: 2.6 },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_dwarf_anvil_marker', category: 'monument', radius: 1.8 },
      { packId: 'pack_c1_furnishings_interior_fixtures', assetId: 'c1_furn_carved_guild_standing_signboard', category: 'signboard', radius: 1.1 },
      { packId: 'pack_c6_isekai_slow_life_homestead', assetId: 'c6_home_brewing_oak_cask', category: 'prop', radius: 1.1 },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_ironclad_supply_cart', category: 'wagon', radius: 2.2 },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_ironhorn_battle_ram', category: 'mount', radius: 1.4 },
    ]),
    treesAndFlora: Object.freeze([
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_winter_snowladen_larch', scale: 1.22 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c5_flr_winter_rime_snow_spruce', scale: 1.25 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_autumn_crimson_maple_tree', scale: 1.18 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_frostspine_edelweiss_tuft', scale: 1.15 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_amber_chanterelle_cluster', scale: 1.15 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c5_flr_alpine_edelweiss_moss_outcrop', scale: 1.20 },
    ]),
    npcs: Object.freeze([
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_copperanvil_shield_dwarf', roleZh: '铜砧铁卫' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_deepforge_gold_dwarf', roleZh: '深炉矿商' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_clockwork_rock_gnome', roleZh: '发条匠师' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_copperanvil_shield_dwarf', roleZh: '铸铁炉工' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_deepforge_gold_dwarf', roleZh: '火酒掌柜' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_clockwork_rock_gnome', roleZh: '矿脉勘测员' },
    ]),
  }),

  coastal_clifferry: Object.freeze({
    profileId: 'coastal_clifferry',
    polityKey: 'greyharbor',
    lanternGlowHex: 0xffc966,
    woodHex: 0x6e4e34,
    stoneHex: 0xc2b59d,
    canopyClothHexA: 0x2b6cb0,
    canopyClothHexB: 0xf3ead8,
    flowerPalette: Object.freeze([0xfef08a, 0x93c5fd, 0xfca5a5, 0xfde68a]),
    grassPalette: Object.freeze([0x4c7c48, 0x5c8d52, 0x6f9959]),
    buildings: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_harbor_shipwood_cot', radius: 5.6 },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_harbor_hawser_waystation', radius: 5.8 },
      { packId: 'pack_c1_buildings_rural_massing', assetId: 'c1_rural_greyharbor_saltpan_fisher_cot', radius: 5.6 },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_catfolk_rattan_fish_terrace', radius: 5.5 },
      { packId: 'pack_c6_guild_and_frontier_halls', assetId: 'c6_guild_river_wharf_depot', radius: 6.0 },
      { packId: 'pack_c7_territory_town_building_kits', assetId: 'c7_town_tavern_t2', radius: 6.2 },
    ]),
    stallsAndMarkers: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_harbor_canvas_seafood_stall', category: 'stall', radius: 2.6 },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_harbor_bronze_anchor_stele', category: 'monument', radius: 1.8 },
      { packId: 'pack_c1_furnishings_interior_fixtures', assetId: 'c1_furn_carved_guild_standing_signboard', category: 'signboard', radius: 1.1 },
      { packId: 'pack_c6_isekai_slow_life_homestead', assetId: 'c6_home_net_drying_rack', category: 'prop', radius: 1.4 },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_merchant_four_wheel_wagon', category: 'wagon', radius: 2.3 },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_dapple_saddle_horse', category: 'mount', radius: 1.4 },
    ]),
    treesAndFlora: Object.freeze([
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_summer_canopy_white_oak', scale: 1.28 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_spring_blossom_cherry_tree', scale: 1.22 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_honey_peach_tree', scale: 1.28 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_dawn_briar_rose_bush', scale: 1.15 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c5_flr_streamside_cattail_reed_bed', scale: 1.15 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_sunflower_plot', scale: 1.18 },
    ]),
    npcs: Object.freeze([
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_astral_bladekin', roleZh: '崖渡司索匠' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_morningstar_human', roleZh: '海湾鱼商' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_astral_bladekin', roleZh: '悬渡巡岸卫' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_diplomat_half_elf', roleZh: '远洋领航员' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_rivervale_lightfoot_halfling', roleZh: '盐田摊主' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_steppe_nomad_human', roleZh: '码头搬运工' },
    ]),
  }),

  morningstar_pastoral: Object.freeze({
    profileId: 'morningstar_pastoral',
    polityKey: 'morningstar',
    lanternGlowHex: 0xffbf5e,
    woodHex: 0x63452c,
    stoneHex: 0xb2a898,
    canopyClothHexA: 0x8b3e36,
    canopyClothHexB: 0xe6dcc8,
    flowerPalette: Object.freeze([0xfde047, 0xf87171, 0xc084fc, 0xfef3c7]),
    grassPalette: Object.freeze([0x487a42, 0x588c4c, 0x6b9c56]),
    buildings: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_human_birch_farmhouse', radius: 5.8 },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_human_postroad_stable', radius: 6.0 },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_halfling_turf_archdoor_cot', radius: 5.4 },
      { packId: 'pack_c1_buildings_rural_massing', assetId: 'c1_rural_crossroad_jettied_waystation_inn', radius: 6.0 },
      { packId: 'pack_c7_territory_town_building_kits', assetId: 'c7_town_civic_well_pavilion', radius: 4.8 },
      { packId: 'pack_c6_guild_and_frontier_halls', assetId: 'c6_guild_bounty_board_hall', radius: 6.2 },
    ]),
    stallsAndMarkers: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_human_wheat_market_pavilion', category: 'stall', radius: 2.8 },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_human_bluestone_stele', category: 'monument', radius: 1.8 },
      { packId: 'pack_c1_furnishings_interior_fixtures', assetId: 'c1_furn_carved_guild_standing_signboard', category: 'signboard', radius: 1.1 },
      { packId: 'pack_c6_isekai_slow_life_homestead', assetId: 'c6_home_herb_wood_planter', category: 'prop', radius: 1.1 },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_merchant_four_wheel_wagon', category: 'wagon', radius: 2.3 },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_dapple_saddle_horse', category: 'mount', radius: 1.4 },
    ]),
    treesAndFlora: Object.freeze([
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_summer_canopy_white_oak', scale: 1.32 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_autumn_crimson_maple_tree', scale: 1.24 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_crisp_red_apple_tree', scale: 1.28 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_dawn_briar_rose_bush', scale: 1.15 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_sunflower_plot', scale: 1.18 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_golden_wheat_ridge_row', scale: 1.15 },
    ]),
    npcs: Object.freeze([
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_morningstar_human', roleZh: '晨星巡街卫' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_rivervale_lightfoot_halfling', roleZh: '麦香果酱商' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_dawn_aasimar', roleZh: '圣堂司铎' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_morningstar_human', roleZh: '驿路车夫' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_diplomat_half_elf', roleZh: '行会书吏' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_rivervale_lightfoot_halfling', roleZh: '农庄园丁' },
    ]),
  }),

  ironthorn_frontier: Object.freeze({
    profileId: 'ironthorn_frontier',
    polityKey: 'ironthorn',
    lanternGlowHex: 0xff8c42,
    woodHex: 0x4a3525,
    stoneHex: 0x5c6470,
    canopyClothHexA: 0x6e3239,
    canopyClothHexB: 0xb8ad9e,
    flowerPalette: Object.freeze([0xe2e8f0, 0xfbbf24, 0xf87171, 0x93c5fd]),
    grassPalette: Object.freeze([0x476844, 0x54754d, 0x648256]),
    buildings: Object.freeze([
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_giantkin_cedar_longhall', radius: 6.0 },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_dragon_basalt_dwelling', radius: 5.8 },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_tiefling_cinder_spice_tavern', radius: 5.8 },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_orc_hide_yurt_lodge', radius: 5.6 },
      { packId: 'pack_c1_buildings_rural_massing', assetId: 'c1_rural_ironthorn_larch_snowroof_cabin', radius: 5.6 },
      { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_ironthorn_bastion_magistrate_ward', radius: 6.6 },
    ]),
    stallsAndMarkers: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_orc_pelt_bazaar_stall', category: 'stall', radius: 2.6 },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_dragon_scale_pillar', category: 'monument', radius: 1.8 },
      { packId: 'pack_c1_furnishings_interior_fixtures', assetId: 'c1_furn_carved_guild_standing_signboard', category: 'signboard', radius: 1.1 },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_ironclad_supply_cart', category: 'wagon', radius: 2.2 },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_highland_pack_yak', category: 'mount', radius: 1.5 },
    ]),
    treesAndFlora: Object.freeze([
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_winter_snowladen_larch', scale: 1.28 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c5_flr_winter_rime_snow_spruce', scale: 1.28 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_frostspine_edelweiss_tuft', scale: 1.18 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c5_flr_alpine_edelweiss_moss_outcrop', scale: 1.18 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_hardy_winter_cabbage', scale: 1.20 },
    ]),
    npcs: Object.freeze([
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_ancient_dragonborn', roleZh: '霜关龙裔卫' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_cinder_tiefling', roleZh: '烬香药剂商' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_ironthorn_half_orc', roleZh: '边塞皮毛商' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_frostspine_goliath', roleZh: '山脊巡逻兵' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_steppe_nomad_human', roleZh: '高原驮队客' },
    ]),
  }),

  underlands_enclave: Object.freeze({
    profileId: 'underlands_enclave',
    polityKey: 'clockwork_underlands',
    lanternGlowHex: 0x7dd3fc,
    woodHex: 0x57483a,
    stoneHex: 0x8f826c,
    canopyClothHexA: 0x4c3d75,
    canopyClothHexB: 0xc4b59b,
    flowerPalette: Object.freeze([0x67e8f9, 0xc084fc, 0xfde047, 0x86efac]),
    grassPalette: Object.freeze([0x3e6b58, 0x4d7c64, 0x5f8d6e]),
    buildings: Object.freeze([
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_drow_fungal_stonehouse', radius: 5.6 },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_duergar_blackstone_kiln', radius: 5.6 },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_gnome_clockdrive_test_shed', radius: 5.6 },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_drow_glowcap_waypavilion', radius: 5.4 },
      { packId: 'pack_c7_homeland_micro_villages_b', assetId: 'c7_homeb_duergar_quench_hammer_forge', radius: 5.8 },
    ]),
    stallsAndMarkers: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_demon_crystal_sundry_stall', category: 'stall', radius: 2.6 },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_dwarf_anvil_marker', category: 'monument', radius: 1.8 },
      { packId: 'pack_c1_furnishings_interior_fixtures', assetId: 'c1_furn_carved_guild_standing_signboard', category: 'signboard', radius: 1.1 },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_ironclad_supply_cart', category: 'wagon', radius: 2.2 },
    ]),
    treesAndFlora: Object.freeze([
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_azure_spore_parasol_fungus', scale: 1.35 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_mithril_quartz_crystal_spire', scale: 1.25 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_amber_chanterelle_cluster', scale: 1.25 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_winter_snowladen_larch', scale: 1.18 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_crevice_glow_mushroom', scale: 1.30 },
    ]),
    npcs: Object.freeze([
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_underdark_drow', roleZh: '幽境织丝匠' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_clockwork_rock_gnome', roleZh: '遗迹机巧师' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_deepforge_gold_dwarf', roleZh: '灰岩矿冶师' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_sporelight_myconid_kin', roleZh: '荧光蕈行商' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_underdark_drow', roleZh: '裂谷哨卫' },
    ]),
  }),

  grand_freeport: Object.freeze({
    profileId: 'grand_freeport',
    polityKey: 'freeport',
    lanternGlowHex: 0xffcf6e,
    woodHex: 0x6b4c33,
    stoneHex: 0xc9bca4,
    canopyClothHexA: 0x1e6091,
    canopyClothHexB: 0xf5ebd6,
    flowerPalette: Object.freeze([0xfde047, 0x93c5fd, 0xf9a8d4, 0x86efac]),
    grassPalette: Object.freeze([0x4a7d4a, 0x5b8f55, 0x6da15f]),
    buildings: Object.freeze([
      { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_morningstar_stepped_vault_auction_hall', radius: 7.4 },
      { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_adventurer_guild_grand_headquarters', radius: 7.4 },
      { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_three_story_banquet_grand_tavern', radius: 6.8 },
      { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_brocade_silk_couture_atelier', radius: 6.2 },
      { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_master_luthier_music_conservatory', radius: 6.2 },
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_harbor_hawser_waystation', radius: 5.8 },
    ]),
    stallsAndMarkers: Object.freeze([
      { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_harbor_canvas_seafood_stall', category: 'stall', radius: 2.6 },
      { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c5_civ_griffin_basin_fountain_plaza_pavilion', category: 'monument', radius: 3.6 },
      { packId: 'pack_c1_furnishings_interior_fixtures', assetId: 'c1_furn_carved_guild_standing_signboard', category: 'signboard', radius: 1.1 },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_merchant_four_wheel_wagon', category: 'wagon', radius: 2.3 },
      { packId: 'pack_c6_wow_mounts_caravans_companions', assetId: 'c6_mnt_twin_hump_pack_camel', category: 'mount', radius: 1.5 },
    ]),
    treesAndFlora: Object.freeze([
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_spring_blossom_cherry_tree', scale: 1.28 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c5_flr_golden_ginkgo_fan_canopy', scale: 1.28 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_summer_canopy_white_oak', scale: 1.30 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c5_flr_wisteria_vine_pergola_trellis', scale: 1.16 },
      { packId: 'pack_c1_flora_instanced_botany', assetId: 'c1_flora_moonlight_orchid_clump', scale: 1.18 },
      { packId: 'pack_c7_seasonal_crops_orchards_fish', assetId: 'c7_life_honey_peach_tree', scale: 1.25 },
    ]),
    npcs: Object.freeze([
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_morningstar_human', roleZh: '自由港执政卫' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_diplomat_half_elf', roleZh: '拱廊拍卖官' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_copperanvil_shield_dwarf', roleZh: '御工锻造师' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_astral_high_elf', roleZh: '铭刻鉴宝师' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_rivervale_lightfoot_halfling', roleZh: '海港酒馆侍者' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_astral_bladekin', roleZh: '云泊领航官' },
      { packId: 'pack_c2_races_classes_builds', assetId: 'c2_rc_race_steppe_nomad_human', roleZh: '远洋香料商' },
    ]),
  }),
});

const FREEPORT_DISTRICT_LANDMARK_OVERRIDES = Object.freeze({
  freeport_lighthouse_sky_pier: { packId: 'pack_c6_homeland_spawns_villages', assetId: 'c6_homeland_harbor_hawser_waystation', radius: 6.0 },
  freeport_royal_auction_promenade: { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_morningstar_stepped_vault_auction_hall', radius: 7.4 },
  freeport_grand_adventurers_guild: { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_adventurer_guild_grand_headquarters', radius: 7.4 },
  freeport_deepwell_monument_plaza: { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c5_civ_griffin_basin_fountain_plaza_pavilion', radius: 5.5 },
  freeport_estate_embarkation_quay: { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_greyharbor_gantry_drydock_shipyard', radius: 7.2 },
  freeport_artisan_masterwork_row: { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_brocade_silk_couture_atelier', radius: 6.2 },
  freeport_hearth_tavern_amphitheater: { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_three_story_banquet_grand_tavern', radius: 6.8 },
  freeport_hall_of_provenance: { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_master_luthier_music_conservatory', radius: 6.2 },
  freeport_harbor_garden_walk: { packId: 'pack_c1_buildings_civic_landmarks', assetId: 'c1_civic_emeraldbough_conservatory_herbarium', radius: 6.2 },
});

function hashString32(str) {
  let h = 2166136261 >>> 0;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function hashCoords32(a, b, salt = 0) {
  let h = (Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ Math.imul(salt | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function extractTypedArray(attrOrArray) {
  if (!attrOrArray) return null;
  if (ArrayBuffer.isView(attrOrArray)) return attrOrArray;
  if (ArrayBuffer.isView(attrOrArray.array)) return attrOrArray.array;
  if (Array.isArray(attrOrArray)) return new Float32Array(attrOrArray);
  return null;
}

function buildBufferGeometryFromRawArrays({ positions, normals, colors, uvs, indices }) {
  const posArr = extractTypedArray(positions);
  if (!posArr || posArr.length < 9) return null;

  const geom = new THREE.BufferGeometry();
  const clonedPos = posArr instanceof Float32Array ? new Float32Array(posArr) : Float32Array.from(posArr);
  geom.setAttribute('position', new THREE.BufferAttribute(clonedPos, 3));

  const vertCount = (clonedPos.length / 3) | 0;
  const normArr = extractTypedArray(normals);
  if (normArr && normArr.length >= vertCount * 3) {
    const clonedNorm = normArr instanceof Float32Array ? new Float32Array(normArr) : Float32Array.from(normArr);
    geom.setAttribute('normal', new THREE.BufferAttribute(clonedNorm, 3));
  }

  const colArr = extractTypedArray(colors);
  if (colArr && colArr.length >= vertCount * 3) {
    const itemSize = colArr.length === vertCount * 4 ? 4 : 3;
    const clonedCol = colArr instanceof Float32Array ? new Float32Array(colArr) : Float32Array.from(colArr);
    geom.setAttribute('color', new THREE.BufferAttribute(clonedCol, itemSize));
  }

  const uvArr = extractTypedArray(uvs);
  if (uvArr && uvArr.length >= vertCount * 2) {
    const clonedUv = uvArr instanceof Float32Array ? new Float32Array(uvArr) : Float32Array.from(uvArr);
    geom.setAttribute('uv', new THREE.BufferAttribute(clonedUv, 2));
  }

  const idxArr = extractTypedArray(indices);
  if (idxArr && idxArr.length >= 3) {
    let clonedIdx;
    if (idxArr instanceof Uint32Array) {
      clonedIdx = vertCount <= 65535 ? Uint16Array.from(idxArr) : new Uint32Array(idxArr);
    } else if (idxArr instanceof Uint16Array) {
      clonedIdx = new Uint16Array(idxArr);
    } else {
      clonedIdx = vertCount <= 65535 ? Uint16Array.from(idxArr) : Uint32Array.from(idxArr);
    }
    geom.setIndex(new THREE.BufferAttribute(clonedIdx, 1));
  }

  if (!geom.getAttribute('normal')) {
    geom.computeVertexNormals();
  }
  geom.computeBoundingBox();
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Resolves the cultural hydration profile for a given settlement, race, homeland, or hub context.
 */
export function resolveCulturalHydrationProfile(context = {}) {
  const hubCandidate =
    resolveHubAnchorByLegacyId(context.hubId || context.settlementId || context.id || '') ||
    (context.isGrandFreeport ? GRAND_HUB_ANCHORS.hub_grand_freeport : null);
  if (
    hubCandidate?.hubId === 'hub_grand_freeport' ||
    resolveCanonicalHubId(context.settlementId || '') === 'hub_grand_freeport' ||
    String(context.settlementId || '').includes('greysail') ||
    String(context.homelandId || '').includes('freeport')
  ) {
    return CULTURAL_HYDRATION_PROFILES.grand_freeport;
  }

  const race = String(context.raceId || '').toLowerCase();
  const homeland = String(context.homelandId || '').toLowerCase();
  const polity = String(context.polityId || '').toLowerCase();
  const settlementId = String(context.settlementId || context.id || '').toLowerCase();
  const subtype = String(context.subtype || context.macroZone || '').toLowerCase();

  if (
    race === 'drow' ||
    race === 'duergar' ||
    race === 'deep_gnome' ||
    homeland.includes('under') ||
    settlementId.includes('clockwork') ||
    settlementId.includes('myconid')
  ) {
    return CULTURAL_HYDRATION_PROFILES.underlands_enclave;
  }

  if (
    race === 'githyanki' ||
    race === 'tabaxi' ||
    homeland.includes('clifferry') ||
    homeland.includes('coast') ||
    homeland.includes('harbor') ||
    subtype.includes('harbor') ||
    subtype.includes('ocean_coast') ||
    settlementId.includes('coralwatch') ||
    settlementId.includes('seagull') ||
    settlementId.includes('saltpan')
  ) {
    return CULTURAL_HYDRATION_PROFILES.coastal_clifferry;
  }

  if (
    race === 'elf' ||
    race === 'half_elf' ||
    race === 'firbolg' ||
    polity.includes('emerald') ||
    homeland.includes('emerald') ||
    homeland.includes('birch') ||
    settlementId.includes('birch') ||
    settlementId.includes('emeraldbough') ||
    settlementId.includes('tea_terrace')
  ) {
    return CULTURAL_HYDRATION_PROFILES.elven_sylvan;
  }

  if (
    race === 'dwarf' ||
    race === 'gnome' ||
    polity.includes('copperanvil') ||
    homeland.includes('copperanvil') ||
    settlementId.includes('copper') ||
    settlementId.includes('ironvein') ||
    settlementId.includes('mine')
  ) {
    return CULTURAL_HYDRATION_PROFILES.dwarven_forge;
  }

  if (
    race === 'dragonborn' ||
    race === 'tiefling' ||
    race === 'half_orc' ||
    race === 'goliath' ||
    polity.includes('ironthorn') ||
    homeland.includes('ironthorn') ||
    homeland.includes('frost') ||
    homeland.includes('steppe') ||
    settlementId.includes('ironthorn') ||
    settlementId.includes('frostgate') ||
    settlementId.includes('cloudbreak') ||
    settlementId.includes('galesteppe')
  ) {
    return CULTURAL_HYDRATION_PROFILES.ironthorn_frontier;
  }

  return CULTURAL_HYDRATION_PROFILES.morningstar_pastoral;
}

export class PackWorldHydrator {
  /**
   * @param {object} [options]
   * @param {THREE.Object3D} [options.scene]
   * @param {ResourceScope} [options.parentScope]
   * @param {object} [options.packRegistry]
   * @param {object} [options.packLoader]
   * @param {function(number, number): number} [options.sampleGroundY]
   * @param {function(): Array<object>} [options.getExclusionBoxes]
   * @param {number} [options.hydrationRadiusM=60]
   * @param {number} [options.unloadRadiusM=92]
   * @param {string} [options.seed='CINDER-2026-HORIZON']
   */
  constructor(options = {}) {
    this.scene = options.scene || null;
    this.seed = String(options.seed || 'CINDER-2026-HORIZON');
    this.hydrationRadiusM = Math.max(24, Number(options.hydrationRadiusM ?? DEFAULT_HYDRATION_RADIUS_M));
    this.unloadRadiusM = Math.max(
      this.hydrationRadiusM + 16,
      Number(options.unloadRadiusM ?? DEFAULT_UNLOAD_RADIUS_M)
    );
    this._sampleGroundYFn = typeof options.sampleGroundY === 'function' ? options.sampleGroundY : null;
    this._getExclusionBoxesFn =
      typeof options.getExclusionBoxes === 'function' ? options.getExclusionBoxes : null;

    this._zoneSeq = 0;
    this._rootScope = options.parentScope
      ? options.parentScope.createChildScope('PackWorldHydrator')
      : new ResourceScope('PackWorldHydrator');
    this._prototypeScope = this._rootScope.createChildScope('PackWorldHydratorPrototypes');

    this.registry = options.packRegistry || createPackRegistry();
    this.loader = options.packLoader || createPackLoader({ registry: this.registry });

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'PackWorldHydratorRoot3D';
    if (this.scene && typeof this.scene.add === 'function') {
      this.scene.add(this.rootGroup);
      this._rootScope.track(this.rootGroup, { kind: 'mesh', category: 'scene_root' });
    }

    this._materials = new Map();
    this._packEntryMapCache = new Map();
    this._packLoadPromises = new Map();
    this._prototypeTemplateCache = new Map();
    this._proceduralGeometryCache = new Map();
    this._hydratedZones = new Map();
    this._elapsedSec = 0;
    this._disposed = false;
  }

  get isDisposed() {
    return this._disposed;
  }

  _getOrCreateMaterial(matKey = 'matte_vertex', overrides = {}) {
    if (this._disposed) return null;
    const cacheKey = `${matKey}:${overrides.emissiveHex || 0}:${overrides.roughness ?? 0.86}:${overrides.metalness ?? 0.06}`;
    if (this._materials.has(cacheKey)) {
      return this._materials.get(cacheKey);
    }
    const isEmissive = Boolean(overrides.emissiveHex) || String(matKey).includes('emissive') || String(matKey).includes('glow');
    const isMetal = String(matKey).includes('metal') || String(matKey).includes('brass') || String(matKey).includes('iron');
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: overrides.vertexColors !== false,
      color: overrides.color !== undefined ? overrides.color : 0xffffff,
      roughness: overrides.roughness ?? (isMetal ? 0.42 : 0.86),
      metalness: overrides.metalness ?? (isMetal ? 0.62 : 0.06),
      emissive: new THREE.Color(overrides.emissiveHex || (isEmissive ? 0xffb347 : 0x000000)),
      emissiveIntensity: overrides.emissiveIntensity ?? (isEmissive ? 0.85 : 0.0),
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
    });
    mat.name = `pack_hydrator_mat_${matKey}`;
    this._prototypeScope.track(mat);
    this._materials.set(cacheKey, mat);
    return mat;
  }

  _sampleGroundY(wx, wz, fallbackY = 5.5) {
    if (this._sampleGroundYFn) {
      const y = this._sampleGroundYFn(wx, wz);
      if (typeof y === 'number' && Number.isFinite(y)) {
        return y;
      }
    }
    return fallbackY;
  }

  /**
   * Asynchronously loads and indexes a Track C pack module by packId.
   */
  async _ensurePackLoaded(packId) {
    if (this._disposed) return null;
    if (this._packEntryMapCache.has(packId)) {
      return this._packEntryMapCache.get(packId);
    }
    if (this._packLoadPromises.has(packId)) {
      return this._packLoadPromises.get(packId);
    }
    const p = this.loader
      .loadPack(packId)
      .then((mod) => {
        if (this._disposed) return null;
        const byId = new Map();
        const entries = Array.isArray(mod?.entries) ? mod.entries : [];
        for (const entry of entries) {
          const id = entry?.assetId || entry?.id;
          if (id) byId.set(id, entry);
        }
        this._packEntryMapCache.set(packId, byId);
        this._packLoadPromises.delete(packId);
        return byId;
      })
      .catch(() => {
        this._packLoadPromises.delete(packId);
        return null;
      });
    this._packLoadPromises.set(packId, p);
    return p;
  }

  /**
   * Preloads all core world hydration packs or a specific profile's packs.
   */
  async preloadPacks(packIds = CORE_WORLD_HYDRATION_PACKS) {
    if (this._disposed) return [];
    const unique = Array.from(new Set(packIds));
    return Promise.all(unique.map((id) => this._ensurePackLoaded(id)));
  }

  /**
   * Materializes any Track C entry.buildVisual() POJO output into a cached Three.js prototype template
   * whose BufferGeometries and Materials are tracked by this._prototypeScope, then returns a lightweight
   * clone sharing those scoped geometries/materials.
   */
  _instantiatePackAssetSync(packId, assetId, buildCtx = {}) {
    if (this._disposed) return null;
    const entryMap = this._packEntryMapCache.get(packId);
    if (!entryMap) return null;
    const entry = entryMap.get(assetId) || Array.from(entryMap.values())[0];
    if (!entry || typeof entry.buildVisual !== 'function') return null;

    const polityKey = String(buildCtx.polityId || 'morningstar');
    const variantSlot = Math.abs(Number(buildCtx.seed || 1)) % 3;
    const protoKey = `${packId}::${entry.assetId || assetId}::${polityKey}::${variantSlot}`;

    let template = this._prototypeTemplateCache.get(protoKey);
    if (!template) {
      let visual = null;
      try {
        visual = entry.buildVisual({
          seed: 101 + variantSlot * 37,
          polityId: polityKey,
          prosperityState: buildCtx.prosperityState || 'flourishing',
        });
      } catch (_err) {
        return null;
      }
      template = this._convertVisualHandleToTemplateGroup(visual, entry.assetId || assetId);
      if (typeof visual?.dispose === 'function') {
        try {
          visual.dispose();
        } catch (_e) {
          // Safe cleanup of raw POJO arrays after copying to THREE.BufferGeometry
        }
      }
      if (!template) return null;
      this._prototypeTemplateCache.set(protoKey, template);
    }

    return this._cloneTemplateGroup(template);
  }

  _convertVisualHandleToTemplateGroup(visual, labelId) {
    if (!visual) return null;
    const group = new THREE.Group();
    group.name = `pack_asset_${labelId}`;
    let totalVertices = 0;

    // Layout 1: Direct THREE.Object3D
    if (visual.isObject3D) {
      visual.traverse((node) => {
        if (node.isMesh && node.geometry) {
          this._prototypeScope.track(node.geometry);
          const pos = node.geometry.getAttribute('position');
          if (pos) totalVertices += pos.count;
        }
      });
      group.add(visual);
      group.userData.vertexCount = totalVertices;
      return totalVertices > 0 ? group : null;
    }

    // Layout 2: subMeshes array (c6 homeland villages, c7 town kits, c1 rural & civic buildings)
    const subMeshes = visual?.mesh?.subMeshes || visual?.object3D?.mesh?.subMeshes;
    if (Array.isArray(subMeshes) && subMeshes.length > 0) {
      for (let i = 0; i < subMeshes.length; i += 1) {
        const sm = subMeshes[i];
        const geom = buildBufferGeometryFromRawArrays({
          positions: sm.positions,
          normals: sm.normals,
          colors: sm.colors,
          uvs: sm.uvs,
          indices: sm.indices,
        });
        if (!geom) continue;
        this._prototypeScope.track(geom);
        const hasColors = Boolean(geom.getAttribute('color'));
        const mat = this._getOrCreateMaterial(sm.materialKey || 'submesh_matte', {
          vertexColors: hasColors,
        });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.name = `${labelId}_sub_${i}`;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        totalVertices += geom.getAttribute('position').count;
      }
      if (totalVertices > 0) {
        this._GroundNormalizeTemplateGroup(group);
        group.userData.vertexCount = totalVertices;
        return group;
      }
    }

    // Layout 3: object3D.children mock-mesh array (c7 micro villages b, c6 guild halls, c1 furnishings, c6 homestead)
    const mockChildren = visual?.object3D?.children;
    if (Array.isArray(mockChildren) && mockChildren.length > 0) {
      for (let i = 0; i < mockChildren.length; i += 1) {
        const ch = mockChildren[i];
        const attrs = ch?.geometry?.attributes;
        if (!attrs || !attrs.position) continue;
        const geom = buildBufferGeometryFromRawArrays({
          positions: attrs.position,
          normals: attrs.normal,
          colors: attrs.color,
          uvs: attrs.uv,
          indices: ch.geometry.index,
        });
        if (!geom) continue;
        this._prototypeScope.track(geom);
        const hasColors = Boolean(geom.getAttribute('color'));
        const chMat = ch.material || {};
        const mat = this._getOrCreateMaterial(chMat.key || chMat.name || 'child_matte', {
          vertexColors: hasColors,
          color: !hasColors && typeof chMat.color === 'number' ? chMat.color : 0xffffff,
          roughness: typeof chMat.roughness === 'number' ? chMat.roughness : 0.85,
          metalness: typeof chMat.metalness === 'number' ? chMat.metalness : 0.06,
          emissiveHex: typeof chMat.emissive === 'number' ? chMat.emissive : 0,
          emissiveIntensity: typeof chMat.emissiveIntensity === 'number' ? chMat.emissiveIntensity : 0,
        });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.name = ch.name || `${labelId}_part_${i}`;
        if (ch.position) {
          mesh.position.set(Number(ch.position.x || 0), Number(ch.position.y || 0), Number(ch.position.z || 0));
        }
        if (ch.rotation) {
          mesh.rotation.set(Number(ch.rotation.x || 0), Number(ch.rotation.y || 0), Number(ch.rotation.z || 0));
        }
        if (ch.scale) {
          mesh.scale.set(Number(ch.scale.x ?? 1), Number(ch.scale.y ?? 1), Number(ch.scale.z ?? 1));
        }
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        totalVertices += geom.getAttribute('position').count;
      }
      if (totalVertices > 0) {
        this._GroundNormalizeTemplateGroup(group);
        group.userData.vertexCount = totalVertices;
        return group;
      }
    }

    // Layout 4: object3D.lod0 (c1 flora instanced botany)
    const lod0 = visual?.object3D?.lod0;
    if (lod0?.attributes?.position) {
      const geom = buildBufferGeometryFromRawArrays({
        positions: lod0.attributes.position,
        normals: lod0.attributes.normal,
        colors: lod0.attributes.color,
        uvs: lod0.attributes.uv,
        indices: lod0.indices || lod0.index,
      });
      if (geom) {
        this._prototypeScope.track(geom);
        const mat = this._getOrCreateMaterial('flora_lod0', {
          vertexColors: Boolean(geom.getAttribute('color')),
          roughness: 0.88,
        });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.name = `${labelId}_lod0`;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        this._GroundNormalizeTemplateGroup(group);
        group.userData.vertexCount = geom.getAttribute('position').count;
        return group;
      }
    }

    // Layout 5: object3D.geometryData or lodLevels[0].geometryData (c7 seasonal crops, c6 mounts, c2 races)
    const gd = visual?.object3D?.geometryData || visual?.object3D?.lodLevels?.[0]?.geometryData || visual?.geometryData;
    if (gd?.positions) {
      const geom = buildBufferGeometryFromRawArrays({
        positions: gd.positions,
        normals: gd.normals,
        colors: gd.colors,
        uvs: gd.uvs,
        indices: gd.indices,
      });
      if (geom) {
        this._prototypeScope.track(geom);
        const mat = this._getOrCreateMaterial('geom_data_matte', {
          vertexColors: Boolean(geom.getAttribute('color')),
          roughness: 0.84,
        });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.name = `${labelId}_geom`;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        this._GroundNormalizeTemplateGroup(group);
        group.userData.vertexCount = geom.getAttribute('position').count;
        return group;
      }
    }

    return null;
  }

  _GroundNormalizeTemplateGroup(group) {
    const box = new THREE.Box3().setFromObject(group);
    if (!box.isEmpty() && Number.isFinite(box.min.y)) {
      // Preserve intentional shallow foundation skirts (-2.6m..0m), only lift if floating >0.05m or deeply offset
      if (box.min.y > 0.04 || box.min.y < -3.2) {
        for (const child of group.children) {
          child.position.y -= box.min.y;
        }
      }
      group.userData.localBounds = {
        minX: box.min.x,
        maxX: box.max.x,
        minY: box.min.y,
        maxY: box.max.y,
        minZ: box.min.z,
        maxZ: box.max.z,
      };
    }
  }

  _cloneTemplateGroup(template) {
    const clone = new THREE.Group();
    clone.name = template.name;
    clone.userData = { ...template.userData };
    for (const srcChild of template.children) {
      if (srcChild.isMesh) {
        const m = new THREE.Mesh(srcChild.geometry, srcChild.material);
        m.name = srcChild.name;
        m.position.copy(srcChild.position);
        m.rotation.copy(srcChild.rotation);
        m.scale.copy(srcChild.scale);
        m.castShadow = srcChild.castShadow;
        m.receiveShadow = srcChild.receiveShadow;
        m.userData = {
          ...srcChild.userData,
          sharedCachedGeometry: true,
          sharedCachedMaterial: true,
        };
        clone.add(m);
      } else if (srcChild.isObject3D) {
        clone.add(srcChild.clone(true));
      }
    }
    return clone;
  }

  /* ==========================================================================
   * Procedural Micro-Voxel Street Lanterns, Stalls, Well, Flora Tufts & Silhouettes
   * (Shared scoped BufferGeometries for immediate zero-latency plaza richness)
   * ========================================================================== */

  _getOrBuildScopedBoxGeometry(key, w, h, d, hexColor) {
    const fullKey = `${key}_${w}_${h}_${d}_${hexColor}`;
    if (this._proceduralGeometryCache.has(fullKey)) {
      return this._proceduralGeometryCache.get(fullKey);
    }
    const geom = new THREE.BoxGeometry(w, h, d);
    const count = geom.getAttribute('position').count;
    const col = new THREE.Color(hexColor);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this._prototypeScope.track(geom);
    this._proceduralGeometryCache.set(fullKey, geom);
    return geom;
  }

  _buildMicroVoxelStreetLantern(profile) {
    const g = new THREE.Group();
    g.name = 'hydrator_street_lantern';
    const matSolid = this._getOrCreateMaterial('lantern_solid');
    const matGlow = this._getOrCreateMaterial('lantern_glow', {
      emissiveHex: profile.lanternGlowHex,
      emissiveIntensity: 1.15,
      roughness: 0.25,
    });

    const addPart = (key, w, h, d, hex, x, y, z, mat = matSolid) => {
      const mesh = new THREE.Mesh(this._getOrBuildScopedBoxGeometry(key, w, h, d, hex), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = mat === matSolid;
      mesh.receiveShadow = true;
      mesh.userData = { sharedCachedGeometry: true, sharedCachedMaterial: true };
      g.add(mesh);
    };

    addPart('plinth', 0.62, 0.42, 0.62, profile.stoneHex, 0, 0.21, 0);
    addPart('post', 0.20, 2.75, 0.20, profile.woodHex, 0, 1.78, 0);
    addPart('arm', 0.82, 0.14, 0.16, profile.woodHex, 0.30, 3.05, 0);
    addPart('brace', 0.14, 0.36, 0.14, profile.woodHex, 0.16, 2.84, 0);
    addPart('cap', 0.40, 0.14, 0.40, 0x3b3530, 0.60, 2.86, 0);
    addPart('lamp', 0.28, 0.34, 0.28, profile.lanternGlowHex, 0.60, 2.62, 0, matGlow);
    addPart('base', 0.34, 0.08, 0.34, 0x3b3530, 0.60, 2.41, 0);
    g.userData.vertexCount = 7 * 24;
    return g;
  }

  _buildMicroVoxelMarketStall(profile, seedInt = 1) {
    const g = new THREE.Group();
    g.name = 'hydrator_market_stall';
    const mat = this._getOrCreateMaterial('stall_solid');
    const addPart = (key, w, h, d, hex, x, y, z) => {
      const mesh = new THREE.Mesh(this._getOrBuildScopedBoxGeometry(key, w, h, d, hex), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { sharedCachedGeometry: true, sharedCachedMaterial: true };
      g.add(mesh);
    };

    // Counter, posts, striped awning, and crates/wares
    addPart('counter', 2.40, 0.88, 0.92, profile.woodHex, 0, 0.44, 0);
    addPart('postFL', 0.14, 2.18, 0.14, profile.woodHex, -1.10, 1.09, 0.38);
    addPart('postFR', 0.14, 2.18, 0.14, profile.woodHex, 1.10, 1.09, 0.38);
    addPart('postBL', 0.14, 2.38, 0.14, profile.woodHex, -1.10, 1.19, -0.38);
    addPart('postBR', 0.14, 2.38, 0.14, profile.woodHex, 1.10, 1.19, -0.38);
    for (let s = 0; s < 4; s += 1) {
      const stripeHex = (s & 1) === 0 ? profile.canopyClothHexA : profile.canopyClothHexB;
      addPart(`awning_${s}`, 0.64, 0.14, 1.46, stripeHex, -0.96 + s * 0.64, 2.26, 0.04);
    }
    addPart('crateA', 0.48, 0.44, 0.48, 0x8c643b, -0.65, 1.10, 0.02);
    addPart('crateB', 0.42, 0.36, 0.42, 0xb8894e, 0.0, 1.06, 0.05);
    addPart('wareC', 0.44, 0.32, 0.38, profile.flowerPalette[seedInt % profile.flowerPalette.length], 0.62, 1.04, 0.02);
    addPart('barrelSide', 0.52, 0.68, 0.52, 0x734f2f, 1.52, 0.34, 0.18);
    g.userData.vertexCount = 13 * 24;
    return g;
  }

  _buildMicroVoxelPlazaWellOrFountain(profile) {
    const g = new THREE.Group();
    g.name = 'hydrator_plaza_well';
    const mat = this._getOrCreateMaterial('well_solid');
    const addPart = (key, w, h, d, hex, x, y, z) => {
      const mesh = new THREE.Mesh(this._getOrBuildScopedBoxGeometry(key, w, h, d, hex), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { sharedCachedGeometry: true, sharedCachedMaterial: true };
      g.add(mesh);
    };
    addPart('stepBase', 2.60, 0.22, 2.60, profile.stoneHex, 0, 0.11, 0);
    addPart('curbN', 1.84, 0.72, 0.28, profile.stoneHex, 0, 0.58, -0.78);
    addPart('curbS', 1.84, 0.72, 0.28, profile.stoneHex, 0, 0.58, 0.78);
    addPart('curbW', 0.28, 0.72, 1.28, profile.stoneHex, -0.78, 0.58, 0);
    addPart('curbE', 0.28, 0.72, 1.28, profile.stoneHex, 0.78, 0.58, 0);
    addPart('water', 1.28, 0.46, 1.28, 0x2d8fb8, 0, 0.45, 0);
    addPart('pillarW', 0.18, 1.65, 0.18, profile.woodHex, -0.76, 1.75, 0);
    addPart('pillarE', 0.18, 1.65, 0.18, profile.woodHex, 0.76, 1.75, 0);
    addPart('roof', 2.16, 0.34, 1.48, profile.canopyClothHexA, 0, 2.68, 0);
    g.userData.vertexCount = 9 * 24;
    return g;
  }

  _buildMicroVoxelFenceAndBarrelCluster(profile) {
    const g = new THREE.Group();
    g.name = 'hydrator_fence_barrels';
    const mat = this._getOrCreateMaterial('fence_solid');
    const addPart = (key, w, h, d, hex, x, y, z) => {
      const mesh = new THREE.Mesh(this._getOrBuildScopedBoxGeometry(key, w, h, d, hex), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { sharedCachedGeometry: true, sharedCachedMaterial: true };
      g.add(mesh);
    };
    addPart('p0', 0.16, 0.96, 0.16, profile.woodHex, -1.1, 0.48, 0);
    addPart('p1', 0.16, 0.96, 0.16, profile.woodHex, 0.0, 0.48, 0);
    addPart('p2', 0.16, 0.96, 0.16, profile.woodHex, 1.1, 0.48, 0);
    addPart('r0', 2.36, 0.10, 0.08, profile.woodHex, 0, 0.74, 0);
    addPart('r1', 2.36, 0.10, 0.08, profile.woodHex, 0, 0.38, 0);
    addPart('barrel', 0.50, 0.66, 0.50, 0x7a5432, -0.58, 0.33, 0.42);
    addPart('crate', 0.48, 0.48, 0.48, 0x946b42, 0.05, 0.24, 0.44);
    g.userData.vertexCount = 7 * 24;
    return g;
  }

  _buildMicroVoxelGroundFloraCluster(profile, variantSeed = 0) {
    const g = new THREE.Group();
    g.name = 'hydrator_ground_flora_tuft';
    const mat = this._getOrCreateMaterial('ground_tuft_solid');
    const grassHexA = profile.grassPalette[variantSeed % profile.grassPalette.length];
    const grassHexB = profile.grassPalette[(variantSeed + 1) % profile.grassPalette.length];
    const flowerHex = profile.flowerPalette[variantSeed % profile.flowerPalette.length];

    const addPart = (key, w, h, d, hex, x, y, z, rotY = 0) => {
      const mesh = new THREE.Mesh(this._getOrBuildScopedBoxGeometry(key, w, h, d, hex), mat);
      mesh.position.set(x, y, z);
      mesh.rotation.y = rotY;
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      mesh.userData = { sharedCachedGeometry: true, sharedCachedMaterial: true };
      g.add(mesh);
    };

    // 5 grass blades + 2 wildflower blooms + 1 mossy curb pebble
    addPart('blade0', 0.08, 0.30, 0.08, grassHexA, -0.18, 0.15, -0.10, 0.2);
    addPart('blade1', 0.08, 0.38, 0.08, grassHexB, 0.04, 0.19, 0.06, 0.5);
    addPart('blade2', 0.08, 0.26, 0.08, grassHexA, 0.22, 0.13, -0.14, -0.3);
    addPart('blade3', 0.08, 0.34, 0.08, grassHexB, -0.08, 0.17, 0.22, 0.7);
    addPart('blade4', 0.08, 0.24, 0.08, grassHexA, 0.26, 0.12, 0.18, 0.1);
    addPart('bloom0', 0.12, 0.12, 0.12, flowerHex, 0.04, 0.40, 0.06, 0.3);
    if ((variantSeed & 1) === 0) {
      addPart('bloom1', 0.11, 0.11, 0.11, flowerHex, -0.08, 0.36, 0.22, 0.6);
    }
    if ((variantSeed % 3) === 0) {
      addPart('pebble', 0.26, 0.14, 0.22, profile.stoneHex, -0.26, 0.07, 0.16, 0.4);
    }
    g.userData.vertexCount = g.children.length * 24;
    return g;
  }

  _buildMicroVoxelTreeFallback(profile, variantSeed = 0) {
    const g = new THREE.Group();
    g.name = 'hydrator_layered_tree';
    const mat = this._getOrCreateMaterial('tree_fallback_solid');
    const leafA = profile.grassPalette[0];
    const leafB = profile.grassPalette[1];
    const leafC = profile.grassPalette[2];
    const blossom = profile.flowerPalette[variantSeed % profile.flowerPalette.length];

    const addPart = (key, w, h, d, hex, x, y, z) => {
      const mesh = new THREE.Mesh(this._getOrBuildScopedBoxGeometry(key, w, h, d, hex), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { sharedCachedGeometry: true, sharedCachedMaterial: true };
      g.add(mesh);
    };

    addPart('trunkBase', 0.62, 0.90, 0.62, profile.woodHex, 0, 0.45, 0);
    addPart('trunkMid', 0.46, 2.20, 0.46, profile.woodHex, 0.06, 1.95, -0.04);
    addPart('canopyLow', 3.10, 1.05, 2.95, leafA, 0, 3.15, 0);
    addPart('canopyMid', 2.65, 1.10, 2.55, leafB, 0.18, 4.05, -0.12);
    addPart('canopyTop', 1.85, 0.92, 1.80, leafC, -0.10, 4.88, 0.08);
    if ((variantSeed & 1) === 0) {
      addPart('crownAccent', 0.75, 0.42, 0.75, blossom, 0.45, 4.45, 0.42);
    }
    g.userData.vertexCount = g.children.length * 24;
    return g;
  }

  _buildMicroVoxelTownspersonFallback(profile, variantSeed = 0) {
    const g = new THREE.Group();
    g.name = 'hydrator_townsperson_fallback';
    const mat = this._getOrCreateMaterial('npc_fallback_solid');
    const tunicHex = (variantSeed & 1) === 0 ? profile.canopyClothHexA : profile.woodHex;
    const cloakHex = profile.canopyClothHexB;
    const skinHex = 0xe8c39e;

    const addPart = (key, w, h, d, hex, x, y, z) => {
      const mesh = new THREE.Mesh(this._getOrBuildScopedBoxGeometry(key, w, h, d, hex), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { sharedCachedGeometry: true, sharedCachedMaterial: true };
      g.add(mesh);
    };

    addPart('legs', 0.34, 0.68, 0.22, 0x3b3530, 0, 0.34, 0);
    addPart('torso', 0.44, 0.62, 0.26, tunicHex, 0, 0.98, 0);
    addPart('cloak', 0.48, 0.74, 0.10, cloakHex, 0, 0.90, -0.16);
    addPart('head', 0.30, 0.32, 0.30, skinHex, 0, 1.46, 0);
    addPart('hair', 0.32, 0.14, 0.32, 0x4a3525, 0, 1.63, -0.02);
    g.userData.vertexCount = 5 * 24;
    return g;
  }

  _buildMicroVoxelCottageFallback(profile, variantSeed = 0) {
    const g = new THREE.Group();
    g.name = 'hydrator_cultural_house_fallback';
    const mat = this._getOrCreateMaterial('house_fallback_solid');
    const matGlow = this._getOrCreateMaterial('house_window_glow', {
      emissiveHex: profile.lanternGlowHex,
      emissiveIntensity: 0.9,
    });
    const addPart = (key, w, h, d, hex, x, y, z, m = mat) => {
      const mesh = new THREE.Mesh(this._getOrBuildScopedBoxGeometry(key, w, h, d, hex), m);
      mesh.position.set(x, y, z);
      mesh.castShadow = m === mat;
      mesh.receiveShadow = true;
      mesh.userData = { sharedCachedGeometry: true, sharedCachedMaterial: true };
      g.add(mesh);
    };

    const roofHex = (variantSeed & 1) === 0 ? profile.canopyClothHexA : profile.woodHex;
    addPart('plinth', 6.8, 1.2, 5.8, profile.stoneHex, 0, 0.1, 0);
    addPart('walls', 6.2, 3.2, 5.2, profile.canopyClothHexB, 0, 2.3, 0);
    addPart('beamL', 0.26, 3.25, 0.26, profile.woodHex, -3.02, 2.3, 2.52);
    addPart('beamR', 0.26, 3.25, 0.26, profile.woodHex, 3.02, 2.3, 2.52);
    addPart('roofLow', 7.2, 0.85, 6.2, roofHex, 0, 4.25, 0);
    addPart('roofMid', 5.4, 0.85, 5.8, roofHex, 0, 5.05, 0);
    addPart('roofRidge', 3.2, 0.72, 5.6, roofHex, 0, 5.78, 0);
    addPart('door', 1.05, 2.05, 0.18, profile.woodHex, 0, 1.72, 2.62);
    addPart('winL', 0.76, 0.82, 0.16, profile.lanternGlowHex, -1.75, 2.35, 2.62, matGlow);
    addPart('winR', 0.76, 0.82, 0.16, profile.lanternGlowHex, 1.75, 2.35, 2.62, matGlow);
    g.userData.vertexCount = 10 * 24;
    return g;
  }

  /* ==========================================================================
   * Zone Resolution, Anti-Overlap Placement & Scene Hydration
   * ========================================================================== */

  _resolveZoneDescriptor(worldPos, context = {}) {
    const px = Number(worldPos?.x ?? 0);
    const pz = Number(worldPos?.z ?? 0);

    // Check Grand Neutral Freeport hub anchor & its 9 districts
    const freeportHub = GRAND_HUB_ANCHORS?.hub_grand_freeport;
    const isFreeportContext =
      Boolean(context.isGrandFreeport) ||
      resolveCanonicalHubId(context.hubId || context.settlementId || '') === 'hub_grand_freeport' ||
      String(context.settlementId || '').includes('greysail');

    const centerX = Number(context.plazaCenterX ?? context.settlementCenterX ?? px);
    const centerZ = Number(context.plazaCenterZ ?? context.settlementCenterZ ?? pz);

    let districtId = context.districtId || null;
    if (!districtId && (isFreeportContext || Boolean(context.freeportOrigin)) && freeportHub) {
      const fOx = Number(context.freeportOrigin?.x ?? centerX);
      const fOz = Number(context.freeportOrigin?.z ?? centerZ);
      const localX = px - fOx;
      const localZ = pz - fOz;
      for (const dist of freeportHub.districts) {
        const b = dist.bounds || dist.localBounds;
        if (b && localX >= b.minX && localX <= b.maxX && localZ >= b.minZ && localZ <= b.maxZ) {
          districtId = dist.districtId;
          break;
        }
      }
      if (!districtId) {
        for (const dist of freeportHub.districts) {
          const b = dist.bounds || dist.localBounds;
          if (b && localX >= b.minX - 18 && localX <= b.maxX + 18 && localZ >= b.minZ - 18 && localZ <= b.maxZ + 18) {
            districtId = dist.districtId;
            break;
          }
        }
      }
      if (!districtId && freeportHub.districts.length > 0) {
        districtId = freeportHub.districts[0].districtId;
      }
    }

    const profile = resolveCulturalHydrationProfile({
      ...context,
      isGrandFreeport: isFreeportContext,
    });

    // Snap zone key to settlementId / districtId or 64m coarse grid cell so walking smoothly reuses hydrated zone
    const anchorKey = context.settlementId
      ? `settlement:${context.settlementId}${districtId ? `:${districtId}` : ''}`
      : `cell:${Math.round(centerX / 64)}_${Math.round(centerZ / 64)}:${profile.profileId}`;

    return {
      zoneKey: anchorKey,
      profile,
      districtId,
      isGrandFreeport: isFreeportContext || profile.profileId === 'grand_freeport',
      anchorX: centerX,
      anchorZ: centerZ,
      playerX: px,
      playerZ: pz,
    };
  }

  _collectExternalExclusionBoxes(anchorX, anchorZ, radiusM) {
    const boxes = [];
    if (this._getExclusionBoxesFn) {
      const raw = this._getExclusionBoxesFn(anchorX, anchorZ, radiusM) || [];
      for (const b of raw) {
        if (!b) continue;
        if (
          typeof b.minX === 'number' &&
          typeof b.maxX === 'number' &&
          typeof b.minZ === 'number' &&
          typeof b.maxZ === 'number'
        ) {
          boxes.push(b);
        } else if (typeof b.x === 'number' && typeof b.z === 'number') {
          const r = Number(b.r ?? b.radius ?? 4.0);
          boxes.push({ minX: b.x - r, maxX: b.x + r, minZ: b.z - r, maxZ: b.z + r });
        }
      }
    }
    return boxes;
  }

  _isCircleClear(wx, wz, radius, placedCircles, externalBoxes, playerX, playerZ, minPlayerClearance = 3.6) {
    if (Math.hypot(wx - playerX, wz - playerZ) < minPlayerClearance + radius * 0.35) {
      return false;
    }
    for (let i = 0; i < placedCircles.length; i += 1) {
      const c = placedCircles[i];
      const minSep = c.r + radius + 0.85;
      const dx = wx - c.x;
      const dz = wz - c.z;
      if (dx * dx + dz * dz < minSep * minSep) return false;
    }
    for (let i = 0; i < externalBoxes.length; i += 1) {
      const b = externalBoxes[i];
      if (
        wx + radius > b.minX &&
        wx - radius < b.maxX &&
        wz + radius > b.minZ &&
        wz - radius < b.maxZ
      ) {
        return false;
      }
    }
    return true;
  }

  /**
   * Synchronously hydrates (or refreshes once packs finish loading) the 60m world neighborhood
   * around `worldPos`, ensuring rich buildings, trees, ground flora, street lanterns, stalls,
   * and 4~8 townsfolk NPCs are mounted into Three.js even in headless / fastBoot mode.
   */
  ensureSceneMounted(targetScene = this.scene) {
    if (this._disposed || !targetScene || typeof targetScene.add !== 'function') return false;
    this.scene = targetScene;
    if (this.rootGroup.parent !== targetScene) {
      targetScene.add(this.rootGroup);
    }
    return true;
  }

  hydrateAroundWorldPos(worldPos, context = {}, options = {}) {
    if (this._disposed || !worldPos) return null;
    this.ensureSceneMounted(this.scene);
    const px = Number(worldPos.x ?? 0);
    const pz = Number(worldPos.z ?? 0);
    const py = Number(worldPos.y ?? 5.5);

    if (options.pruneDistant !== false) {
      this.pruneDistantZones(px, pz);
    }

    const desc = this._resolveZoneDescriptor(worldPos, context);
    const allCorePacksReady = CORE_WORLD_HYDRATION_PACKS.every((id) =>
      this._packEntryMapCache.has(id)
    );

    const existing = this._hydratedZones.get(desc.zoneKey);
    if (existing && (existing.packBacked || !allCorePacksReady)) {
      existing.lastTouchedSec = this._elapsedSec;
      if (!existing.packBacked && !existing.upgradeScheduled) {
        this._scheduleAsyncPackUpgrade(desc, { x: px, y: py, z: pz }, context);
      }
      return existing;
    }

    if (existing) {
      this.unloadZone(desc.zoneKey);
    }

    const builtZone = this._buildHydratedZone(desc, { x: px, y: py, z: pz }, context, allCorePacksReady);
    this._hydratedZones.set(desc.zoneKey, builtZone);

    if (!allCorePacksReady) {
      this._scheduleAsyncPackUpgrade(desc, { x: px, y: py, z: pz }, context);
    }

    return builtZone;
  }

  /**
   * Awaits all Track C packs first and immediately populates the 60m spawn plaza with
   * 100% real pack-derived buildings, trees, props, and 4~8 cultural NPCs.
   */
  async primeSpawnPlaza(worldPos, context = {}, options = {}) {
    if (this._disposed || !worldPos) return null;
    await this.preloadPacks(CORE_WORLD_HYDRATION_PACKS);
    if (this._disposed) return null;
    return this.hydrateAroundWorldPos(worldPos, context, options);
  }

  _scheduleAsyncPackUpgrade(desc, worldPos, context) {
    const zone = this._hydratedZones.get(desc.zoneKey);
    if (!zone || zone.upgradeScheduled) return;
    zone.upgradeScheduled = true;

    this.preloadPacks(CORE_WORLD_HYDRATION_PACKS).then(() => {
      if (this._disposed) return;
      const current = this._hydratedZones.get(desc.zoneKey);
      if (!current || current.packBacked) return;
      this.unloadZone(desc.zoneKey);
      const upgraded = this._buildHydratedZone(desc, worldPos, context, true);
      this._hydratedZones.set(desc.zoneKey, upgraded);
    });
  }

  _buildHydratedZone(desc, worldPos, context, useLoadedPacks) {
    this._zoneSeq += 1;
    const zoneScope = this._rootScope.createChildScope(`zone:${desc.zoneKey}:${this._zoneSeq}`);
    const zoneGroup = new THREE.Group();
    zoneGroup.name = `HydratedPackZone_${desc.zoneKey}`;
    this.rootGroup.add(zoneGroup);
    zoneScope.track(zoneGroup, { kind: 'mesh', category: 'zone_group' });

    const profile = desc.profile;
    const baseSeed = hashString32(`${this.seed}:${desc.zoneKey}:${profile.profileId}`);
    const cx = Number(worldPos.x);
    const cz = Number(worldPos.z);
    const fallbackY = Number(worldPos.y ?? 5.5);
    const plazaFocusX = Number(desc.anchorX ?? cx);
    const plazaFocusZ = Number(desc.anchorZ ?? cz);
    const usePlayerRing = Math.hypot(plazaFocusX - cx, plazaFocusZ - cz) > 22.0;
    const hubX = usePlayerRing ? cx : plazaFocusX;
    const hubZ = usePlayerRing ? cz : plazaFocusZ;

    const externalBoxes = this._collectExternalExclusionBoxes(hubX, hubZ, this.hydrationRadiusM);
    const placedCircles = [];
    const placements = {
      buildings: [],
      trees: [],
      props: [],
      lanterns: [],
      stalls: [],
      npcs: [],
      groundTufts: [],
    };
    const animatedActors = [];
    let totalVertices = 0;

    const mountEntity = (obj3d, wx, wz, yawRad, bucket, meta) => {
      if (!obj3d) return false;
      const wy = this._sampleGroundY(wx, wz, fallbackY);
      obj3d.position.set(wx, wy, wz);
      obj3d.rotation.y = yawRad;
      if (meta.scale && meta.scale !== 1) {
        obj3d.scale.multiplyScalar(meta.scale);
      }
      obj3d.userData = {
        ...obj3d.userData,
        hydratorZoneKey: desc.zoneKey,
        hydratorCategory: meta.category,
        assetId: meta.assetId,
        packId: meta.packId || 'procedural_micro_voxel',
        roleZh: meta.roleZh || null,
      };
      zoneGroup.add(obj3d);
      totalVertices += Number(obj3d.userData?.vertexCount || 120);
      const rec = {
        x: Number(wx.toFixed(2)),
        y: Number(wy.toFixed(2)),
        z: Number(wz.toFixed(2)),
        yaw: Number(yawRad.toFixed(4)),
        radius: meta.radius || 1.0,
        category: meta.category,
        assetId: meta.assetId,
        packId: meta.packId || 'procedural_micro_voxel',
        roleZh: meta.roleZh || null,
        packBacked: Boolean(meta.packBacked),
      };
      bucket.push(rec);
      if (meta.blockRadius > 0) {
        placedCircles.push({ x: wx, z: wz, r: meta.blockRadius });
      }
      return true;
    };

    // 1. Central / Plaza Hearth Monument or Stone Well (within 5.5m~12m of player)
    const wellSpecs = [
      { r: 6.4, ang: 0.45 },
      { r: 8.2, ang: 2.15 },
      { r: 10.5, ang: 3.95 },
    ];
    for (const ws of wellSpecs) {
      const wx = cx + Math.cos(ws.ang + (baseSeed % 100) * 0.01) * ws.r;
      const wz = cz + Math.sin(ws.ang + (baseSeed % 100) * 0.01) * ws.r;
      if (this._isCircleClear(wx, wz, 1.9, placedCircles, externalBoxes, cx, cz, 3.8)) {
        const monSpec = profile.stallsAndMarkers.find((m) => m.category === 'monument');
        const packMon =
          useLoadedPacks && monSpec
            ? this._instantiatePackAssetSync(monSpec.packId, monSpec.assetId, {
                seed: baseSeed + 3,
                polityId: profile.polityKey,
              })
            : null;
        const wellObj = packMon || this._buildMicroVoxelPlazaWellOrFountain(profile);
        mountEntity(wellObj, wx, wz, Math.atan2(cx - wx, cz - wz), placements.props, {
          category: 'plaza_well_monument',
          assetId: packMon ? monSpec.assetId : 'micro_voxel_plaza_well',
          packId: packMon ? monSpec.packId : null,
          radius: 1.9,
          blockRadius: 1.9,
          packBacked: Boolean(packMon),
        });
        break;
      }
    }

    // 2. Warm Street Lanterns & Wooden Directional Signboard (5~6 lanterns within 6.5m~24m)
    for (let i = 0; i < 6; i += 1) {
      const baseAng = (i / 6) * Math.PI * 2 + ((baseSeed >>> 3) % 31) * 0.05;
      const ringR = i < 4 ? 7.2 + (i % 2) * 3.8 : 17.5 + (i - 4) * 5.0;
      for (let nudge = 0; nudge < 5; nudge += 1) {
        const ang = baseAng + nudge * 0.24;
        const wx = cx + Math.cos(ang) * ringR;
        const wz = cz + Math.sin(ang) * ringR;
        if (this._isCircleClear(wx, wz, 0.85, placedCircles, externalBoxes, cx, cz, 3.4)) {
          const lantern = this._buildMicroVoxelStreetLantern(profile);
          mountEntity(lantern, wx, wz, Math.atan2(cx - wx, cz - wz), placements.lanterns, {
            category: 'street_lantern',
            assetId: 'micro_voxel_street_lantern',
            radius: 0.85,
            blockRadius: 0.85,
            packBacked: false,
          });
          placements.props.push(placements.lanterns[placements.lanterns.length - 1]);
          break;
        }
      }
    }

    // Wooden signboard near player plaza entrance (7m~13m)
    const signSpec = profile.stallsAndMarkers.find((m) => m.category === 'signboard');
    for (let a = 0; a < 8; a += 1) {
      const ang = 0.95 + a * 0.78;
      const wx = cx + Math.cos(ang) * 8.4;
      const wz = cz + Math.sin(ang) * 8.4;
      if (this._isCircleClear(wx, wz, 1.0, placedCircles, externalBoxes, cx, cz, 3.6)) {
        const packSign =
          useLoadedPacks && signSpec
            ? this._instantiatePackAssetSync(signSpec.packId, signSpec.assetId, {
                seed: baseSeed + 11,
                polityId: profile.polityKey,
              })
            : null;
        const signObj = packSign || this._buildMicroVoxelFenceAndBarrelCluster(profile);
        mountEntity(signObj, wx, wz, Math.atan2(cx - wx, cz - wz), placements.props, {
          category: 'wooden_signboard',
          assetId: packSign ? signSpec.assetId : 'micro_voxel_signpost',
          packId: packSign ? signSpec.packId : null,
          radius: 1.0,
          blockRadius: 1.0,
          packBacked: Boolean(packSign),
        });
        break;
      }
    }

    // 3. Cultural Buildings Ring (5~7 buildings across 13.5m~52m, ensuring >=2 within 19.5m!)
    const buildingSpecs = [...profile.buildings];
    if (desc.districtId && FREEPORT_DISTRICT_LANDMARK_OVERRIDES[desc.districtId]) {
      buildingSpecs.unshift(FREEPORT_DISTRICT_LANDMARK_OVERRIDES[desc.districtId]);
    }
    const buildingRings = [11.8, 15.2, 18.4, 24.0, 31.5, 39.5, 48.5];
    for (let bIdx = 0; bIdx < buildingRings.length; bIdx += 1) {
      const bSpec = buildingSpecs[bIdx % buildingSpecs.length];
      const targetR = buildingRings[bIdx];
      const baseAng = bIdx * 2.399963 + ((baseSeed >>> 5) % 64) * 0.09;
      let placed = false;
      for (let probe = 0; probe < 20 && !placed; probe += 1) {
        const ang = baseAng + probe * 0.314;
        const rad = targetR + (probe >= 14 ? 2.4 : 0.0);
        if (rad > this.hydrationRadiusM - 4.0) continue;
        const wx = cx + Math.cos(ang) * rad;
        const wz = cz + Math.sin(ang) * rad;
        const bRad = bIdx === 0 ? 2.8 : (bIdx <= 2 ? 3.8 : Math.max(4.4, Number(bSpec.radius || 5.6)));
        const minPlayerClr = bIdx === 0 ? 4.8 : 6.0;
        if (!this._isCircleClear(wx, wz, bRad, placedCircles, externalBoxes, cx, cz, minPlayerClr)) {
          continue;
        }
        const packBld = useLoadedPacks
          ? this._instantiatePackAssetSync(bSpec.packId, bSpec.assetId, {
              seed: baseSeed + bIdx * 19,
              polityId: profile.polityKey,
            })
          : null;
        const bldObj = packBld || this._buildMicroVoxelCottageFallback(profile, bIdx);
        const yaw = Math.atan2(cx - wx, cz - wz);
        placed = mountEntity(bldObj, wx, wz, yaw, placements.buildings, {
          category: 'cultural_building',
          assetId: packBld ? bSpec.assetId : 'micro_voxel_cultural_house',
          packId: packBld ? bSpec.packId : null,
          radius: bRad,
          blockRadius: bRad,
          packBacked: Boolean(packBld),
        });
      }
    }

    // 4. Canopied Market Stalls, Merchant Wagon, Pack Mount & Fence/Barrel Props (8.5m~30m)
    const stallSpec = profile.stallsAndMarkers.find((m) => m.category === 'stall');
    for (let sIdx = 0; sIdx < 3; sIdx += 1) {
      const targetR = 9.8 + sIdx * 4.4;
      const baseAng = 1.35 + sIdx * 2.08 + ((baseSeed >>> 7) % 19) * 0.06;
      for (let probe = 0; probe < 10; probe += 1) {
        const ang = baseAng + probe * 0.36;
        const wx = cx + Math.cos(ang) * targetR;
        const wz = cz + Math.sin(ang) * targetR;
        if (!this._isCircleClear(wx, wz, 2.3, placedCircles, externalBoxes, cx, cz, 4.2)) continue;
        const packStall =
          useLoadedPacks && stallSpec && sIdx === 0
            ? this._instantiatePackAssetSync(stallSpec.packId, stallSpec.assetId, {
                seed: baseSeed + 41,
                polityId: profile.polityKey,
              })
            : null;
        const stallObj = packStall || this._buildMicroVoxelMarketStall(profile, baseSeed + sIdx);
        mountEntity(stallObj, wx, wz, Math.atan2(cx - wx, cz - wz), placements.stalls, {
          category: 'market_stall',
          assetId: packStall ? stallSpec.assetId : 'micro_voxel_market_stall',
          packId: packStall ? stallSpec.packId : null,
          radius: 2.3,
          blockRadius: 2.3,
          packBacked: Boolean(packStall),
        });
        placements.props.push(placements.stalls[placements.stalls.length - 1]);
        break;
      }
    }

    // Wagon, Mount, and Fence/Barrel clusters
    const extraPropSpecs = profile.stallsAndMarkers.filter(
      (m) => m.category === 'wagon' || m.category === 'mount' || m.category === 'prop'
    );
    for (let pIdx = 0; pIdx < 4; pIdx += 1) {
      const spec = extraPropSpecs[pIdx % Math.max(1, extraPropSpecs.length)];
      const targetR = 11.5 + pIdx * 4.8;
      const baseAng = 0.42 + pIdx * 1.62;
      for (let probe = 0; probe < 8; probe += 1) {
        const ang = baseAng + probe * 0.42;
        const wx = cx + Math.cos(ang) * targetR;
        const wz = cz + Math.sin(ang) * targetR;
        const r = Number(spec?.radius || 1.6);
        if (!this._isCircleClear(wx, wz, r, placedCircles, externalBoxes, cx, cz, 4.2)) continue;
        const packProp =
          useLoadedPacks && spec
            ? this._instantiatePackAssetSync(spec.packId, spec.assetId, {
                seed: baseSeed + 71 + pIdx,
                polityId: profile.polityKey,
              })
            : null;
        const propObj = packProp || this._buildMicroVoxelFenceAndBarrelCluster(profile);
        mountEntity(propObj, wx, wz, Math.atan2(cx - wx, cz - wz) + 0.5, placements.props, {
          category: spec?.category || 'street_prop',
          assetId: packProp ? spec.assetId : 'micro_voxel_fence_barrels',
          packId: packProp ? spec.packId : null,
          radius: r,
          blockRadius: r,
          packBacked: Boolean(packProp),
        });
        break;
      }
    }

    // 5. Multi-Layered Trees, Orchard Flora & Shrubs (15 slots across 7.6m~54m, >=3 within 19m even in royal capitals)
    const floraSpecs = profile.treesAndFlora;
    for (let tIdx = 0; tIdx < 15; tIdx += 1) {
      const fSpec = floraSpecs[tIdx % floraSpecs.length];
      const targetR = tIdx < 6 ? 7.6 + tIdx * 1.9 : 21.5 + (tIdx - 6) * 3.6;
      const baseAng = tIdx * 2.399963 + 0.75;
      const treeClearR = tIdx < 6 ? 1.08 : 1.55;
      for (let probe = 0; probe < 20; probe += 1) {
        const ang = baseAng + probe * 0.314;
        const wx = cx + Math.cos(ang) * targetR;
        const wz = cz + Math.sin(ang) * targetR;
        if (!this._isCircleClear(wx, wz, treeClearR, placedCircles, externalBoxes, cx, cz, 3.5)) continue;
        const packTree = useLoadedPacks
          ? this._instantiatePackAssetSync(fSpec.packId, fSpec.assetId, {
              seed: baseSeed + 109 + tIdx,
              polityId: profile.polityKey,
            })
          : null;
        const treeObj = packTree || this._buildMicroVoxelTreeFallback(profile, tIdx);
        const yaw = ((hashCoords32(tIdx, baseSeed, 17) % 628) / 100);
        mountEntity(treeObj, wx, wz, yaw, placements.trees, {
          category: 'tree_or_shrub',
          assetId: packTree ? fSpec.assetId : 'micro_voxel_layered_tree',
          packId: packTree ? fSpec.packId : null,
          radius: 1.65,
          blockRadius: 1.45,
          scale: packTree ? (fSpec.scale || 1.15) : 1.0,
          packBacked: Boolean(packTree),
        });
        break;
      }
    }

    // 6. Visible Plaza Residents, Merchants & Town Guards (6 NPCs within 6.0m~18.5m, >=4 within 18m!)
    const npcSpecs = profile.npcs;
    const targetNpcCount = Math.min(7, Math.max(5, npcSpecs.length));
    for (let nIdx = 0; nIdx < targetNpcCount; nIdx += 1) {
      const nSpec = npcSpecs[nIdx % npcSpecs.length];
      const targetR = 6.0 + nIdx * 1.85;
      const baseAng = 0.28 + nIdx * 1.08 + ((baseSeed >>> 9) % 23) * 0.05;
      for (let probe = 0; probe < 22; probe += 1) {
        const ang = baseAng + probe * 0.285;
        const wx = cx + Math.cos(ang) * targetR;
        const wz = cz + Math.sin(ang) * targetR;
        if (!this._isCircleClear(wx, wz, 0.56, placedCircles, externalBoxes, cx, cz, 2.8)) continue;
        const packNpc = useLoadedPacks
          ? this._instantiatePackAssetSync(nSpec.packId, nSpec.assetId, {
              seed: baseSeed + 211 + nIdx,
              polityId: profile.polityKey,
            })
          : null;
        const npcObj = packNpc || this._buildMicroVoxelTownspersonFallback(profile, nIdx);
        const baseYaw = Math.atan2(cx - wx, cz - wz);
        const mounted = mountEntity(npcObj, wx, wz, baseYaw, placements.npcs, {
          category: 'town_npc',
          assetId: packNpc ? nSpec.assetId : 'micro_voxel_townsperson',
          packId: packNpc ? nSpec.packId : null,
          roleZh: nSpec.roleZh,
          radius: 0.72,
          blockRadius: 0.72,
          packBacked: Boolean(packNpc),
        });
        if (mounted) {
          animatedActors.push({
            obj: npcObj,
            baseY: npcObj.position.y,
            baseYaw,
            phase: nIdx * 1.37,
          });
        }
        break;
      }
    }

    // 7. High-Frequency 3D Micro-Voxel Grass Blade Tufts, Wildflowers & Curb Pebbles (42 clusters across 4.5m~54m)
    for (let gIdx = 0; gIdx < 42; gIdx += 1) {
      const t = gIdx / 41;
      const rad = 4.6 + t * 49.0;
      const ang = gIdx * 2.399963 + 1.19;
      const wx = cx + Math.cos(ang) * rad;
      const wz = cz + Math.sin(ang) * rad;
      if (!this._isCircleClear(wx, wz, 0.38, [], externalBoxes, cx, cz, 2.2)) continue;
      const tuft = this._buildMicroVoxelGroundFloraCluster(profile, baseSeed + gIdx);
      mountEntity(tuft, wx, wz, (gIdx * 1.7) % (Math.PI * 2), placements.groundTufts, {
        category: 'ground_micro_flora',
        assetId: 'micro_voxel_grass_flower_tuft',
        radius: 0.38,
        blockRadius: 0,
        packBacked: false,
      });
    }

    return {
      zoneKey: desc.zoneKey,
      profileId: profile.profileId,
      polityKey: profile.polityKey,
      districtId: desc.districtId,
      isGrandFreeport: desc.isGrandFreeport,
      anchorX: cx,
      anchorZ: cz,
      packBacked: Boolean(useLoadedPacks),
      upgradeScheduled: false,
      lastTouchedSec: this._elapsedSec,
      scope: zoneScope,
      group: zoneGroup,
      placements,
      animatedActors,
      totalVertices,
    };
  }

  /**
   * Per-frame lightweight tick: subtle idle breathing/head-turn for plaza NPCs + distant zone pruning.
   */
  tick(dt = 0.016, worldPos = null, context = null) {
    if (this._disposed) return;
    const safeDt = Math.max(0.001, Math.min(0.25, Number(dt) || 0.016));
    this._elapsedSec += safeDt;

    if (worldPos && typeof worldPos.x === 'number' && typeof worldPos.z === 'number') {
      this.pruneDistantZones(worldPos.x, worldPos.z);
      if (context) {
        this.hydrateAroundWorldPos(worldPos, context, { pruneDistant: false });
      }
    }

    for (const zone of this._hydratedZones.values()) {
      const actors = zone.animatedActors;
      for (let i = 0; i < actors.length; i += 1) {
        const a = actors[i];
        if (!a.obj) continue;
        a.obj.rotation.y = a.baseYaw + Math.sin(this._elapsedSec * 0.9 + a.phase) * 0.16;
      }
    }
  }

  /**
   * Queries all hydrated 3D entities within `radiusM` of `(wx, wz)`.
   */
  queryHydratedEntitiesNear(wx, wz, radiusM = this.hydrationRadiusM) {
    const rSq = radiusM * radiusM;
    const result = {
      buildings: [],
      trees: [],
      props: [],
      lanterns: [],
      stalls: [],
      npcs: [],
      groundTufts: [],
      totalCount: 0,
    };
    for (const zone of this._hydratedZones.values()) {
      for (const key of ['buildings', 'trees', 'props', 'lanterns', 'stalls', 'npcs', 'groundTufts']) {
        const arr = zone.placements[key] || [];
        for (let i = 0; i < arr.length; i += 1) {
          const item = arr[i];
          const dx = item.x - wx;
          const dz = item.z - wz;
          if (dx * dx + dz * dz <= rSq) {
            result[key].push(item);
          }
        }
      }
    }
    result.totalCount =
      result.buildings.length +
      result.trees.length +
      result.props.length +
      result.npcs.length +
      result.groundTufts.length;
    return result;
  }

  unloadZone(zoneKey) {
    const zone = this._hydratedZones.get(zoneKey);
    if (!zone) return false;
    this._hydratedZones.delete(zoneKey);
    zone.animatedActors.length = 0;
    zone.scope.dispose();
    return true;
  }

  pruneDistantZones(wx, wz, customUnloadRadiusM = this.unloadRadiusM) {
    const rSq = customUnloadRadiusM * customUnloadRadiusM;
    let unloaded = 0;
    for (const [zoneKey, zone] of Array.from(this._hydratedZones.entries())) {
      const dx = zone.anchorX - wx;
      const dz = zone.anchorZ - wz;
      if (dx * dx + dz * dz > rSq) {
        this.unloadZone(zoneKey);
        unloaded += 1;
      }
    }
    return unloaded;
  }

  getStats() {
    let buildings = 0;
    let trees = 0;
    let props = 0;
    let npcs = 0;
    let groundTufts = 0;
    let packBackedZones = 0;
    let totalVertices = 0;
    for (const z of this._hydratedZones.values()) {
      buildings += z.placements.buildings.length;
      trees += z.placements.trees.length;
      props += z.placements.props.length;
      npcs += z.placements.npcs.length;
      groundTufts += z.placements.groundTufts.length;
      totalVertices += z.totalVertices;
      if (z.packBacked) packBackedZones += 1;
    }
    return {
      activeZones: this._hydratedZones.size,
      packBackedZones,
      loadedPackCount: this._packEntryMapCache.size,
      cachedPrototypeCount: this._prototypeTemplateCache.size,
      buildings,
      trees,
      props,
      npcs,
      groundTufts,
      totalVertices,
      scopeStats: this._rootScope.getStats(),
    };
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    for (const key of Array.from(this._hydratedZones.keys())) {
      this.unloadZone(key);
    }
    this._hydratedZones.clear();
    this._prototypeTemplateCache.clear();
    this._proceduralGeometryCache.clear();
    this._materials.clear();
    this._packEntryMapCache.clear();
    this._packLoadPromises.clear();
    this._rootScope.dispose();
  }
}

export function createPackWorldHydrator(options = {}) {
  return new PackWorldHydrator(options);
}
