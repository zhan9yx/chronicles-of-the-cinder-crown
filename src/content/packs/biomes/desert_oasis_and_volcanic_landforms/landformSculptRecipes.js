/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/landformSculptRecipes.js
 * 32 bespoke 3D micro-voxel desert-oasis, redrock-canyon yardang, and volcanic-scoria
 * landform sculpts for Wave 8 Round C10 Subagent 4
 * (`pack_c10_desert_oasis_and_volcanic_landforms`, domain: 'biomes').
 *
 * Groups:
 * - Group 1 (11): Desert Oasis Vitality Cluster (挂果椰枣树簇 .. 绿洲引水陶渠)
 * - Group 2 (10): Redrock Canyon & Wind-Eroded Yardang (风蚀红岩天拱 .. 红土白刺矮丛)
 * - Group 3 (11): Volcanic Scoria & Basalt Crystal Clusters (玄武六棱柱群 .. 火苔玄武岩块)
 *
 * Every recipe guarantees:
 * - Grounded plinth at iy === 0 (bounds.min.y === 0) with 6-BFS 0 floating voxels.
 * - Distinct sedimentary strata, stepped hexagonal basalt prisms, bright sulfur crystals,
 *   and sharp obsidian facet highlights (>= 12 exposed RGB tones per entry).
 */

import {
  DSV_FLORA_VOXEL_M,
  DSV_PROP_VOXEL_M,
  DSV_WONDER_VOXEL_M,
  LANDFORM_PALETTE as P,
  createLandformVoxelCollector,
} from './landformVoxelMesher.js';

// ============================================================================
// Group 1: 沙丘绿洲生机集群 (11 entries)
// ============================================================================

/** 1. 挂果椰枣树簇 (`flora`) */
function sculptFruitingDatePalmClump() {
  const c = createLandformVoxelCollector(24, 30, 24, { voxelSizeMeters: DSV_FLORA_VOXEL_M });
  c.addOctSlab(0, 2, 12, 12, 9, 9, P.duneGold, 'oasis_sand_mound', 'sand_ripple', P.duneRippleLight);
  c.addOctSlab(2, 3, 12, 12, 6, 6, P.loamOasis, 'moist_root_collar');
  // Main leaning scaled date-palm trunk + young companion shoot
  c.addBox(10, 3, 10, 14, 13, 14, P.palmTrunk, 'trunk_lower');
  c.addBox(11, 13, 10, 15, 22, 14, P.palmBarkDark, 'trunk_upper');
  c.addBox(7, 3, 11, 10, 11, 14, P.palmBarkDark, 'young_palm_shoot');
  c.addBox(5, 11, 10, 10, 14, 15, P.frondDeep, 'shoot_fronds');
  // Star-burst arching palm frond crown + heavy amber/crimson date clusters hanging below crown
  c.addBox(6, 22, 10, 20, 25, 14, P.frondBright, 'crown_span_ew');
  c.addBox(11, 22, 5, 15, 25, 19, P.frondDeep, 'crown_span_ns');
  c.addBox(9, 25, 9, 17, 27, 15, P.frondLime, 'crown_top_tuft');
  c.addBox(9, 19, 13, 11, 22, 15, P.dateAmber, 'date_bunch_sw');
  c.addBox(15, 19, 9, 17, 22, 11, P.dateCrimson, 'date_bunch_ne');
  c.dabList([
    [10, 20, 15, P.dateCrimson], [15, 20, 8, P.dateAmber],
    [6, 21, 12, P.frondLime], [19, 21, 12, P.frondLime],
    [8, 3, 15, P.reedOlive], [16, 2, 16, P.wetSand], [14, 2, 7, P.sandstoneBuff],
    [12, 27, 12, P.poplarGold],
  ], 'ripe_dates_and_undergrowth');
  return c;
}

/** 2. 绿洲清澈石泉 (`biome_wonder`) */
function sculptOasisClearStoneFount() {
  const c = createLandformVoxelCollector(28, 20, 28, { voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 2, 14, 14, 12, 12, P.duneGold, 'dune_apron', 'sand_ripple', P.duneShadow);
  c.addOctSlab(2, 5, 14, 14, 10, 10, P.sandstoneBuff, 'travertine_basin_rim', 'sediment_layer', P.sandstoneOchre);
  // Crystal-clear turquoise fount pool + artesian bubbling center head & mossy rock outcrop
  c.addOctSlab(4, 6, 14, 14, 8, 8, P.oasisDeepTeal, 'deep_pool_bed');
  c.addOctSlab(5, 7, 14, 14, 7, 7, P.oasisTurquoise, 'clear_fount_water');
  c.addBox(7, 5, 6, 15, 14, 11, P.redrockVermilion, 'headwater_rock_ledge', 'sediment_layer', P.sandstoneCream);
  c.addBox(10, 7, 11, 13, 13, 13, P.waterFoam, 'fount_cascade_rill');
  c.addBox(18, 5, 16, 22, 10, 20, P.frondBright, 'waterside_fern_clump', 'foliage_dapple', P.frondDeep);
  c.dabList([
    [14, 7, 14, P.waterFoam], [11, 7, 13, P.waterFoam],
    [8, 14, 8, P.desertLichen], [19, 10, 18, P.cactusBloom],
    [6, 5, 16, P.wetSand], [16, 5, 7, P.pebbleGrey], [12, 5, 21, P.loamOasis],
  ], 'artesian_foam_and_moss');
  return c;
}

/** 3. 沙地仙人掌柱 (`flora`) */
function sculptDuneColumnarCactus() {
  const c = createLandformVoxelCollector(22, 28, 20, { voxelSizeMeters: DSV_FLORA_VOXEL_M });
  c.addOctSlab(0, 2, 11, 10, 8, 7, P.duneGold, 'sand_pedestal', 'sand_ripple', P.duneRippleLight);
  c.addBox(5, 2, 7, 9, 5, 12, P.sandstoneOchre, 'sunbaked_boulder');
  // Ribbed columnar saguaro trunk + two asymmetric upturned arms
  c.addSteppedHexPrism(11, 10, 2, 24, 2, P.cactusEmerald, P.frondLime, 'main_cactus_stem');
  c.addBox(11, 3, 8, 12, 23, 13, P.cactusRibDark, 'vertical_shade_rib');
  c.addBox(6, 11, 9, 10, 14, 12, P.cactusEmerald, 'west_arm_elbow');
  c.addBox(6, 14, 9, 9, 21, 12, P.cactusEmerald, 'west_arm_upright');
  c.addBox(13, 14, 9, 17, 17, 12, P.cactusEmerald, 'east_arm_elbow');
  c.addBox(14, 17, 9, 17, 23, 12, P.cactusRibDark, 'east_arm_upright');
  // Bright rose-crimson desert cactus blooms & white spine tufts at apices
  c.dabList([
    [11, 24, 10, P.cactusBloom], [11, 24, 11, P.poplarGold],
    [7, 21, 10, P.cactusBloom], [15, 23, 10, P.cactusBloom],
    [10, 18, 12, P.thornWhite], [11, 10, 12, P.thornWhite],
    [15, 2, 13, P.gravelTan], [7, 5, 9, P.desertLichen], [14, 2, 7, P.duneShadow],
    [10, 2, 13, P.calicheWhite], [12, 2, 13, P.tamariskRose], [8, 5, 10, P.redrockRust],
  ], 'crown_blooms_and_spines');
  return c;
}

/** 4. 沙漠红柳灌丛 (`flora`) */
function sculptDesertTamariskThicket() {
  const c = createLandformVoxelCollector(24, 20, 24, { voxelSizeMeters: DSV_FLORA_VOXEL_M });
  c.addOctSlab(0, 2, 12, 12, 10, 10, P.duneShadow, 'anchored_sand_hillock', 'sand_ripple', P.duneGold);
  c.addOctSlab(2, 4, 12, 12, 7, 7, P.wetSand, 'nebka_root_mound');
  // Multi-stemmed reddish-brown tamarisk branches & feathery pink-lilac flowering plumes
  c.addBox(10, 4, 10, 14, 10, 14, P.redrockCrimson, 'gnarled_tamarisk_rootstock');
  c.addBox(6, 7, 8, 11, 13, 13, P.reedOlive, 'foliage_west');
  c.addBox(13, 8, 10, 19, 14, 15, P.frondDeep, 'foliage_east');
  c.addBox(9, 10, 6, 15, 16, 12, P.tamariskRose, 'blossom_plume_north');
  c.addBox(8, 11, 12, 16, 17, 17, P.tamariskLilac, 'blossom_plume_south');
  c.dabList([
    [11, 17, 14, P.cactusBloom], [13, 16, 9, P.tamariskLilac],
    [7, 13, 10, P.frondLime], [17, 14, 12, P.tamariskRose],
    [5, 2, 14, P.duneRippleLight], [18, 2, 9, P.gravelTan],
    [15, 4, 16, P.brambleDry], [8, 4, 7, P.calicheWhite],
  ], 'tamarisk_flower_spikes');
  return c;
}

/** 5. 波纹风积沙脊 (`biome_wonder`) */
function sculptRippledSandDuneCrest() {
  const c = createLandformVoxelCollector(30, 18, 26, { voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addBox(1, 0, 2, 29, 3, 24, P.duneShadow, 'dune_plinth', 'sand_ripple', P.duneGold);
  // Asymmetric windward ripple slope (-Z) rising to a sharp S-stepped slip-face crest (+Z)
  c.addBox(3, 3, 4, 27, 6, 21, P.duneGold, 'windward_slope_low', 'sand_ripple', P.duneRippleLight);
  c.addBox(5, 6, 7, 25, 9, 19, P.duneRippleLight, 'windward_slope_mid', 'sand_ripple', P.duneGold);
  c.addBox(7, 9, 10, 23, 12, 17, P.duneGold, 'crest_shoulder');
  c.addBox(9, 12, 12, 21, 14, 15, P.duneRippleLight, 'razor_sand_ridge');
  // Half-buried ancient sandstone boundary block & dry desert grass tufts emerging from leeward sand
  c.addBox(5, 3, 16, 10, 8, 20, P.redrockRust, 'half_buried_ashlar', 'sediment_layer', P.sandstoneCream);
  c.addBox(20, 6, 15, 23, 10, 18, P.reedOlive, 'leeward_grass_tuft');
  c.dabList([
    [7, 8, 18, P.calicheWhite], [8, 7, 20, P.ironbandDark],
    [21, 10, 16, P.reedPlume], [14, 14, 13, P.sandstoneCream],
    [24, 3, 8, P.pebbleGrey], [15, 3, 22, P.wetSand], [4, 3, 7, P.gravelTan],
    [11, 3, 21, P.boneSunbleached], [18, 3, 21, P.redrockVermilion], [21, 9, 17, P.frondLime],
  ], 'buried_stone_and_crest_highlights');
  return c;
}

/** 6. 绿洲芦苇水塘 (`biome_wonder`) */
function sculptOasisReedWaterPond() {
  const c = createLandformVoxelCollector(28, 20, 28, { voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 2, 14, 14, 13, 13, P.duneGold, 'sandy_bank_base', 'sand_ripple', P.wetSand);
  c.addOctSlab(2, 4, 14, 14, 11, 11, P.loamOasis, 'fertile_mud_margin');
  // Calm emerald-turquoise oasis pond surface & stepping stones
  c.addOctSlab(3, 5, 14, 14, 9, 9, P.oasisDeepTeal, 'pond_shallows', 'foliage_dapple', P.oasisTurquoise);
  c.addBox(12, 5, 15, 16, 6, 19, P.sandstoneBuff, 'stepping_stone_south');
  // Tall swaying reed stands with feathery cream seed-plumes on north & west banks
  c.addBox(6, 4, 6, 11, 14, 10, P.reedOlive, 'reed_stand_nw', 'foliage_dapple', P.frondBright);
  c.addBox(7, 14, 7, 10, 17, 9, P.reedPlume, 'reed_plumes_nw');
  c.addBox(18, 4, 7, 22, 13, 12, P.frondDeep, 'reed_stand_ne');
  c.addBox(19, 13, 8, 21, 16, 11, P.reedPlume, 'reed_plumes_ne');
  c.dabList([
    [11, 5, 12, P.waterFoam], [15, 5, 11, P.frondLime], [16, 5, 12, P.cactusBloom],
    [5, 4, 15, P.sandstoneOchre], [22, 4, 17, P.pebbleGrey], [14, 2, 25, P.duneRippleLight],
  ], 'water_lilies_and_plumes');
  return c;
}

/** 7. 巨兽枯骨沙堆 (`prop`) */
function sculptBleachedBoneSandMound() {
  const c = createLandformVoxelCollector(26, 20, 22, { voxelSizeMeters: DSV_PROP_VOXEL_M });
  c.addOctSlab(0, 3, 13, 11, 11, 9, P.duneGold, 'windblown_bone_dune', 'sand_ripple', P.duneRippleLight);
  c.addBox(5, 3, 6, 21, 5, 16, P.duneShadow, 'drifted_sand_pocket');
  // Sun-bleached ancient desert leviathan skull (-X) & curved rib arches half-submerged in sand
  c.addBox(4, 5, 8, 10, 12, 15, P.boneSunbleached, 'sunbleached_skull');
  c.addBox(3, 9, 6, 7, 14, 8, P.boneShadow, 'tusk_horn_n');
  c.addBox(3, 9, 15, 7, 14, 17, P.boneShadow, 'tusk_horn_s');
  c.addBox(12, 5, 7, 14, 16, 16, P.boneSunbleached, 'rib_arch_1');
  c.addBox(16, 5, 7, 18, 15, 16, P.boneShadow, 'rib_arch_2');
  c.addBox(20, 5, 8, 22, 12, 15, P.boneSunbleached, 'rib_arch_3');
  // Desert thorny scrub & rust-red sandstone cobbles wedged under ribs
  c.addBox(13, 5, 10, 17, 8, 13, P.redrockRust, 'sandstone_drift_block');
  c.dabList([
    [6, 8, 15, P.canyonShadow], [15, 5, 15, P.reedOlive], [15, 6, 15, P.cactusBloom], [12, 5, 15, P.calicheWhite],
    [10, 5, 15, P.gravelTan], [22, 3, 14, P.wetSand], [8, 3, 5, P.pebbleGrey],
    [14, 8, 11, P.desertLichen],
  ], 'eye_sockets_and_desert_bloom');
  return c;
}

/** 8. 胡杨扭曲金树 (`flora`) */
function sculptTwistedGoldenPoplar() {
  const c = createLandformVoxelCollector(26, 28, 24, { voxelSizeMeters: DSV_FLORA_VOXEL_M });
  c.addOctSlab(0, 2, 13, 12, 10, 9, P.duneGold, 'arid_floodplain_sand', 'sand_ripple', P.gravelTan);
  c.addBox(8, 2, 8, 17, 4, 16, P.palmBarkDark, 'exposed_gnarled_roots');
  // Dramatic S-twisted weathered trunk & deadwood silver snag branch
  c.addBox(10, 4, 10, 15, 11, 14, P.palmTrunk, 'lower_twisted_bole');
  c.addBox(8, 11, 9, 13, 17, 13, P.palmBarkDark, 'mid_crooked_bend');
  c.addBox(13, 10, 11, 19, 15, 14, P.boneShadow, 'bleached_dead_limb');
  // Blazing autumn-gold & amber-bronze Euphrates poplar foliage crown
  c.addBox(5, 17, 7, 17, 22, 16, P.poplarGold, 'golden_canopy_main', 'foliage_dapple', P.poplarBronze);
  c.addBox(12, 15, 9, 21, 20, 16, P.poplarBronze, 'bronze_canopy_east');
  c.addBox(8, 22, 9, 15, 25, 14, P.sulfurBright, 'sunlit_gold_crest');
  c.dabList([
    [6, 2, 14, P.poplarGold], [18, 2, 15, P.poplarBronze], [11, 2, 17, P.duneShadow],
    [18, 14, 12, P.boneSunbleached], [8, 4, 10, P.desertLichen], [16, 4, 8, P.redrockRust],
    [9, 4, 10, P.calicheWhite], [14, 2, 17, P.reedOlive],
  ], 'fallen_gold_leaves');
  return c;
}

/** 9. 沙海骆驼刺丛 (`flora`) */
function sculptCamelthornScrubPatch() {
  const c = createLandformVoxelCollector(24, 16, 24, { voxelSizeMeters: DSV_FLORA_VOXEL_M });
  c.addOctSlab(0, 2, 12, 12, 10, 10, P.duneGold, 'dry_sand_hummock', 'sand_ripple', P.duneRippleLight);
  c.addBox(6, 2, 7, 18, 4, 17, P.wetSand, 'wind_trapped_silt');
  // Dense hemispherical thorny olive-green & dry-wood scrub domes studded with crimson-pink pea blooms
  c.addBox(5, 4, 8, 13, 10, 15, P.reedOlive, 'scrub_mound_west', 'foliage_dapple', P.brambleDry);
  c.addBox(11, 4, 9, 19, 11, 16, P.frondDeep, 'scrub_mound_east', 'foliage_dapple', P.reedOlive);
  c.addBox(8, 10, 10, 16, 13, 14, P.frondLime, 'scrub_upper_crown');
  c.addBox(15, 2, 5, 19, 5, 9, P.sandstoneOchre, 'embedded_desert_cobble');
  c.dabList([
    [7, 10, 11, P.thornWhite], [10, 13, 12, P.cactusBloom], [13, 13, 11, P.thornWhite],
    [16, 11, 13, P.dateCrimson], [9, 10, 14, P.tamariskRose], [17, 5, 7, P.calicheWhite],
    [5, 2, 16, P.pebbleGrey], [12, 2, 6, P.duneShadow],
  ], 'white_thorns_and_blooms');
  return c;
}

/** 10. 沙漠玫瑰石簇 (`prop`) */
function sculptDesertRoseGypsumCluster() {
  const c = createLandformVoxelCollector(24, 18, 24, { voxelSizeMeters: DSV_PROP_VOXEL_M });
  c.addOctSlab(0, 2, 12, 12, 10, 10, P.duneShadow, 'salt_pan_crust', 'sand_ripple', P.calicheWhite);
  c.addOctSlab(2, 4, 12, 12, 8, 8, P.duneGold, 'gypsum_sand_matrix');
  // Intersecting tabular rosette crystal blades of dusty rose, buff & pearl gypsum
  c.addBox(6, 4, 10, 18, 13, 13, P.gypsumRose, 'petal_blade_ew');
  c.addBox(10, 4, 6, 13, 14, 18, P.gypsumPetal, 'petal_blade_ns');
  c.addBox(7, 5, 7, 16, 11, 16, P.sandstoneBuff, 'diagonal_rosette_core', 'sediment_layer', P.gypsumRose);
  c.addBox(9, 13, 9, 15, 16, 14, P.sandstoneCream, 'rosette_upper_lip');
  c.addBox(16, 4, 14, 20, 9, 18, P.redrockVermilion, 'minor_rosette_bud');
  c.dabList([
    [11, 16, 11, P.calicheWhite], [13, 16, 12, P.boneSunbleached],
    [18, 9, 16, P.gypsumPetal], [6, 4, 7, P.pebbleGrey], [17, 4, 7, P.wetSand],
    [5, 2, 15, P.desertLichen], [12, 11, 16, P.dateAmber],
  ], 'crystalline_petal_edges');
  return c;
}

/** 11. 绿洲引水陶渠 (`prop`) */
function sculptOasisTerracottaFlume() {
  const c = createLandformVoxelCollector(26, 16, 20, { voxelSizeMeters: DSV_PROP_VOXEL_M });
  c.addBox(1, 0, 3, 25, 2, 17, P.duneGold, 'irrigated_sand_bed', 'sand_ripple', P.loamOasis);
  // Mud-brick & cut-stone aqueduct piers supporting U-shaped terracotta water channel
  c.addBox(3, 2, 6, 8, 7, 14, P.sandstoneOchre, 'pier_west', 'sediment_layer', P.clayMortar);
  c.addBox(11, 2, 6, 15, 7, 14, P.sandstoneOchre, 'pier_mid');
  c.addBox(18, 2, 6, 23, 7, 14, P.sandstoneOchre, 'pier_east', 'sediment_layer', P.clayMortar);
  c.addBox(2, 7, 6, 24, 9, 14, P.terracottaCanal, 'flume_trough_floor');
  c.addBox(2, 9, 6, 24, 12, 8, P.terracottaCanal, 'flume_wall_north');
  c.addBox(2, 9, 12, 24, 12, 14, P.terracottaCanal, 'flume_wall_south');
  // Flowing turquoise oasis water + wooden sluice paddle & lush moss seepage along base
  c.addBox(2, 9, 8, 24, 11, 12, P.oasisTurquoise, 'canal_water_stream', 'sand_ripple', P.oasisDeepTeal);
  c.addBox(12, 9, 7, 14, 15, 13, P.palmBarkDark, 'wooden_sluice_gate');
  c.dabList([
    [11, 11, 10, P.waterFoam], [15, 11, 9, P.waterFoam],
    [8, 2, 14, P.frondBright], [8, 3, 14, P.frondLime], [17, 2, 14, P.reedOlive],
    [4, 2, 5, P.duneRippleLight], [21, 2, 15, P.calicheWhite],
  ], 'seep_moss_and_water_foam');
  return c;
}

// ============================================================================
// Group 2: 红岩峡谷与风蚀雅丹 (10 entries)
// ============================================================================

/** 12. 风蚀红岩天拱 (`biome_wonder`) */
function sculptRedrockNaturalArch() {
  const c = createLandformVoxelCollector(32, 26, 22, { voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addBox(1, 0, 3, 31, 3, 19, P.gravelTan, 'canyon_talus_base', 'sand_ripple', P.redrockCrimson);
  // Twin wind-carved stratified redrock abutments & sweeping natural sandstone bridge span
  c.addBox(3, 3, 6, 11, 18, 16, P.redrockRust, 'arch_pier_west', 'sediment_layer', P.redrockVermilion);
  c.addBox(21, 3, 6, 29, 18, 16, P.redrockRust, 'arch_pier_east', 'sediment_layer', P.sandstoneOchre);
  c.addBox(8, 15, 7, 13, 19, 15, P.sandstoneOchre, 'haunch_west');
  c.addBox(19, 15, 7, 24, 19, 15, P.sandstoneOchre, 'haunch_east');
  c.addBox(9, 18, 7, 23, 22, 15, P.redrockVermilion, 'natural_arch_span', 'sediment_layer', P.sandstoneBuff);
  c.addBox(12, 22, 8, 20, 24, 14, P.sandstoneCream, 'caprock_crest');
  c.dabList([
    [6, 3, 16, P.reedOlive], [25, 3, 16, P.thornWhite],
    [15, 24, 11, P.calicheWhite], [5, 10, 16, P.shalePurple], [26, 11, 16, P.ironbandDark],
    [14, 3, 11, P.duneGold], [18, 3, 13, P.pebbleGrey],
  ], 'caprock_and_desert_scrub');
  return c;
}

/** 13. 层叠蘑菇砂岩 (`biome_wonder`) */
function sculptLayeredSandstoneHoodoo() {
  const c = createLandformVoxelCollector(24, 28, 24, { voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 3, 12, 12, 10, 10, P.redrockCrimson, 'hoodoo_pedestal_apron', 'sediment_layer', P.gravelTan);
  c.addOctSlab(3, 7, 12, 12, 7, 7, P.redrockRust, 'eroded_base_skirt', 'sediment_layer', P.shalePurple);
  // Narrow wind-abraded shale neck supporting an oversized overhanging hard-sandstone mushroom cap!
  c.addOctSlab(7, 15, 12, 12, 3, 3, P.shalePurple, 'narrow_wind_neck', 'sediment_layer', P.ironbandDark);
  c.addOctSlab(15, 18, 12, 12, 6, 6, P.sandstoneOchre, 'mushroom_under_collar');
  c.addOctSlab(18, 23, 12, 12, 8, 8, P.redrockVermilion, 'overhanging_mushroom_cap', 'sediment_layer', P.sandstoneBuff);
  c.addOctSlab(23, 25, 12, 12, 5, 5, P.sandstoneCream, 'pale_capstone_crown');
  c.dabList([
    [12, 25, 12, P.calicheWhite], [6, 3, 16, P.duneGold], [17, 3, 16, P.reedOlive],
    [18, 3, 8, P.pebbleGrey], [8, 20, 19, P.desertLichen],
  ], 'hoodoo_strata_accents');
  return c;
}

/** 14. 红岩一线狭谷 (`biome_wonder`) */
function sculptRedrockSlotSkyline() {
  const c = createLandformVoxelCollector(30, 30, 28, { voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addBox(1, 0, 1, 29, 3, 27, P.canyonShadow, 'slot_canyon_floor', 'sand_ripple', P.gravelTan);
  // Twin towering stratified redrock walls separated by a narrow winding 4-voxel slot gorge along Z
  c.addBox(2, 3, 2, 13, 27, 26, P.redrockRust, 'west_canyon_cliff', 'sediment_layer', P.redrockVermilion);
  c.addBox(17, 3, 2, 28, 28, 26, P.redrockVermilion, 'east_canyon_cliff', 'sediment_layer', P.sandstoneOchre);
  // Stepped undulating inner canyon ledges narrowing the slot skyward
  c.addBox(13, 10, 6, 14, 24, 22, P.sandstoneOchre, 'west_wave_rib');
  c.addBox(16, 14, 5, 17, 26, 23, P.redrockCrimson, 'east_wave_overhang');
  c.addBox(4, 27, 5, 11, 29, 23, P.sandstoneBuff, 'west_rim_cap');
  c.addBox(19, 28, 5, 26, 30, 23, P.sandstoneCream, 'east_rim_cap');
  c.dabList([
    [14, 3, 12, P.duneGold], [15, 3, 18, P.pebbleGrey], [15, 3, 8, P.wetSand],
    [12, 18, 25, P.shalePurple], [18, 20, 25, P.ironbandDark],
    [8, 29, 14, P.reedOlive], [22, 30, 15, P.calicheWhite],
  ], 'slot_sunbeam_and_strata');
  return c;
}

/** 15. 赭石阶梯台岩 (`biome_wonder`) */
function sculptOchreSteppedMesaRock() {
  const c = createLandformVoxelCollector(30, 24, 28, { voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addBox(1, 0, 2, 29, 3, 26, P.redrockCrimson, 'mesa_talus_skirt', 'sediment_layer', P.gravelTan);
  // Four distinct horizontal geological bench terraces rising to a flat mesa summit
  c.addBox(3, 3, 4, 27, 8, 24, P.redrockRust, 'bench_tier_1', 'sediment_layer', P.ironbandDark);
  c.addBox(6, 8, 6, 24, 13, 22, P.redrockVermilion, 'bench_tier_2', 'sediment_layer', P.shalePurple);
  c.addBox(9, 13, 8, 22, 18, 20, P.sandstoneOchre, 'bench_tier_3', 'sediment_layer', P.sandstoneBuff);
  c.addBox(11, 18, 10, 20, 22, 18, P.sandstoneCream, 'flat_mesa_tabletop');
  // Scree ramp & hardy mesa rim bush
  c.addBox(13, 3, 22, 18, 8, 25, P.duneGold, 'talus_scree_chute');
  c.dabList([
    [15, 22, 14, P.calicheWhite], [13, 22, 12, P.reedOlive], [17, 22, 15, P.desertLichen],
    [7, 13, 14, P.thornWhite], [25, 8, 18, P.pebbleGrey],
  ], 'mesa_cap_flora');
  return c;
}

/** 16. 峡谷干涸砾床 (`biome_wonder`) */
function sculptDryCanyonGravelWash() {
  const c = createLandformVoxelCollector(30, 16, 28, { voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addBox(1, 0, 1, 29, 2, 27, P.gravelTan, 'arroyo_gravel_bed', 'sand_ripple', P.pebbleGrey);
  // Flash-flood carved redrock banks on West & East flanking a braided boulder-strewn dry wash
  c.addBox(1, 2, 2, 8, 10, 26, P.redrockRust, 'wash_bank_west', 'sediment_layer', P.sandstoneOchre);
  c.addBox(22, 2, 2, 29, 12, 26, P.redrockVermilion, 'wash_bank_east', 'sediment_layer', P.redrockCrimson);
  c.addBox(10, 2, 7, 15, 6, 12, P.pebbleGrey, 'flood_boulder_1');
  c.addBox(15, 2, 16, 20, 7, 21, P.sandstoneBuff, 'flood_boulder_2');
  c.addBox(9, 2, 15, 17, 4, 18, P.palmTrunk, 'wedged_flashflood_log');
  c.dabList([
    [13, 2, 14, P.wetSand], [14, 2, 22, P.duneGold], [11, 2, 5, P.calicheWhite],
    [4, 10, 14, P.reedOlive], [25, 12, 11, P.thornWhite],
    [24, 12, 18, P.sandstoneCream], [6, 10, 20, P.ironbandDark],
  ], 'stranded_driftwood_and_cobbles');
  return c;
}

/** 17. 风蚀蜂窝孔岩 (`prop`) */
function sculptWindHoneycombTafoni() {
  const c = createLandformVoxelCollector(24, 24, 20, { voxelSizeMeters: DSV_PROP_VOXEL_M });
  c.addOctSlab(0, 2, 12, 10, 10, 8, P.duneGold, 'wind_scoured_sand_pad', 'sand_ripple', P.gravelTan);
  // Cavernous salt-and-wind-pitted sandstone tafoni outcrop with recessed shadow pockets
  c.addBox(4, 2, 6, 20, 19, 14, P.sandstoneOchre, 'tafoni_main_wall', 'tafoni_pits', P.canyonShadow);
  c.addBox(6, 19, 7, 18, 22, 13, P.sandstoneBuff, 'tafoni_brow_ridge', 'tafoni_pits', P.redrockRust);
  c.addBox(7, 6, 13, 10, 10, 15, P.canyonShadow, 'alcove_pocket_w');
  c.addBox(13, 11, 13, 17, 16, 15, P.ironbandDark, 'alcove_pocket_e');
  c.addBox(10, 4, 13, 13, 17, 15, P.sandstoneCream, 'honeycomb_septum_rib');
  c.dabList([
    [8, 6, 14, P.calicheWhite], [15, 11, 14, P.gypsumRose],
    [5, 2, 14, P.pebbleGrey], [18, 2, 15, P.reedOlive],
    [11, 22, 10, P.redrockVermilion], [16, 19, 13, P.desertLichen], [7, 2, 5, P.duneShadow],
  ], 'salt_weathering_cavities');
  return c;
}

/** 18. 赤壁悬垂荆丛 (`flora`) */
function sculptCliffDrapedBrambleBush() {
  const c = createLandformVoxelCollector(24, 26, 20, { voxelSizeMeters: DSV_FLORA_VOXEL_M });
  c.addBox(2, 0, 3, 22, 3, 17, P.gravelTan, 'cliff_toe_talus', 'sand_ripple', P.redrockCrimson);
  // Steep redrock cliff step (-Z) from which tough thorny desert brambles cascade down (+Z)
  c.addBox(3, 3, 3, 21, 24, 10, P.redrockRust, 'sheer_redrock_face', 'sediment_layer', P.redrockVermilion);
  c.addBox(5, 22, 5, 19, 25, 12, P.sandstoneOchre, 'cliff_crest_shelf');
  // Root knot anchored in rock crevice + cascading curtain of olive-brown thorny vines & blossoms
  c.addBox(9, 18, 10, 15, 22, 13, P.brambleDry, 'crevice_root_crown');
  c.addBox(7, 11, 10, 17, 18, 14, P.reedOlive, 'draped_bramble_upper', 'foliage_dapple', P.brambleDry);
  c.addBox(9, 5, 10, 15, 11, 13, P.frondDeep, 'draped_bramble_tail');
  c.dabList([
    [10, 15, 14, P.thornWhite], [14, 13, 14, P.cactusBloom], [12, 9, 13, P.thornWhite],
    [8, 17, 14, P.poplarGold], [11, 25, 8, P.sandstoneCream],
    [6, 3, 14, P.duneGold], [18, 3, 13, P.pebbleGrey], [16, 20, 10, P.shalePurple],
  ], 'cliff_thorns_and_flowers');
  return c;
}

/** 19. 砂岩风化孤柱 (`biome_wonder`) */
function sculptWeatheredSandstoneButte() {
  const c = createLandformVoxelCollector(24, 32, 24, { voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 3, 12, 12, 10, 10, P.redrockCrimson, 'butte_scree_talus', 'sediment_layer', P.duneGold);
  c.addOctSlab(3, 8, 12, 12, 7, 7, P.redrockRust, 'butte_pediment', 'sediment_layer', P.ironbandDark);
  // Tall slender stratified spire pillar + companion pinnacle tooth
  c.addOctSlab(8, 22, 11, 12, 4, 4, P.redrockVermilion, 'main_spire_shaft', 'sediment_layer', P.sandstoneOchre);
  c.addOctSlab(22, 29, 11, 12, 3, 3, P.sandstoneBuff, 'spire_upper_needle', 'sediment_layer', P.sandstoneCream);
  c.addBox(16, 8, 10, 19, 18, 14, P.sandstoneOchre, 'side_pinnacle_tooth');
  c.dabList([
    [11, 29, 12, P.calicheWhite], [17, 18, 12, P.sandstoneCream],
    [7, 8, 16, P.shalePurple], [15, 3, 18, P.reedOlive],
    [6, 3, 9, P.pebbleGrey], [18, 3, 8, P.duneRippleLight],
  ], 'butte_summit_cap');
  return c;
}

/** 20. 铁锈层理岩墙 (`biome_wonder`) */
function sculptRustBandedStrataWall() {
  const c = createLandformVoxelCollector(32, 24, 20, { voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addBox(1, 0, 4, 31, 3, 17, P.gravelTan, 'escarpment_foot', 'sand_ripple', P.duneGold);
  // Multi-banded iron-oxide crimson, purple-shale, ochre & cream cross-bedded cliff wall
  c.addBox(2, 3, 6, 30, 7, 15, P.ironbandDark, 'band_1_ironstone');
  c.addBox(3, 7, 6, 29, 11, 14, P.redrockRust, 'band_2_rust_sandstone');
  c.addBox(3, 11, 7, 28, 14, 14, P.shalePurple, 'band_3_purple_shale');
  c.addBox(4, 14, 7, 27, 18, 13, P.redrockVermilion, 'band_4_vermilion');
  c.addBox(5, 18, 7, 25, 21, 13, P.sandstoneOchre, 'band_5_ochre');
  c.addBox(7, 21, 8, 22, 23, 12, P.sandstoneCream, 'band_6_cream_cap');
  // Diagonal erosion buttress rib on front face (+Z)
  c.addBox(12, 3, 14, 17, 15, 16, P.sandstoneBuff, 'erosion_buttress');
  c.dabList([
    [8, 3, 15, P.reedOlive], [22, 3, 15, P.thornWhite],
    [14, 23, 10, P.calicheWhite], [19, 14, 13, P.hematiteMetallic], [25, 3, 16, P.pebbleGrey],
  ], 'iron_oxide_nodules');
  return c;
}

/** 21. 红土白刺矮丛 (`flora`) */
function sculptRedEarthWhiteThorn() {
  const c = createLandformVoxelCollector(24, 16, 24, { voxelSizeMeters: DSV_FLORA_VOXEL_M });
  c.addOctSlab(0, 2, 12, 12, 10, 10, P.redrockRust, 'cracked_red_clay_pad', 'sediment_layer', P.redrockVermilion);
  c.addBox(5, 2, 6, 11, 5, 11, P.sandstoneOchre, 'red_clay_clod');
  // Spiny silver-white & dry-bark desert thorn cushion shrubs hugging the red earth
  c.addBox(7, 2, 9, 18, 8, 17, P.brambleDry, 'woody_thorn_skeleton', 'foliage_dapple', P.thornWhite);
  c.addBox(9, 8, 10, 17, 12, 16, P.thornWhite, 'white_spine_crown', 'foliage_dapple', P.reedOlive);
  c.addBox(5, 5, 8, 10, 9, 13, P.desertLichen, 'side_succulent_clump');
  c.dabList([
    [11, 12, 13, P.poplarGold], [14, 12, 12, P.tamariskRose],
    [16, 8, 16, P.boneSunbleached], [7, 9, 10, P.frondLime],
    [18, 2, 8, P.calicheWhite], [6, 2, 16, P.ironbandDark], [14, 2, 6, P.duneGold],
  ], 'ivory_spines_and_buds');
  return c;
}

// ============================================================================
// Group 3: 火山焦土与玄武晶簇 (11 entries)
// ============================================================================

/** 22. 玄武六棱柱群 (`biome_wonder`) */
function sculptBasaltHexColumnCluster() {
  const c = createLandformVoxelCollector(28, 28, 28, { voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 2, 14, 14, 12, 12, P.scoriaBlack, 'scoria_apron', 'ember_crack', P.ashGrey);
  // Stepped organ-pipe cluster of 7 interlocking pseudo-hexagonal basalt columns at varied heights!
  c.addSteppedHexPrism(14, 12, 2, 26, 3, P.basaltColumnDark, P.basaltRimLight, 'hex_col_center');
  c.addSteppedHexPrism(9, 13, 2, 20, 3, P.basaltColumnMid, P.ashPale, 'hex_col_west');
  c.addSteppedHexPrism(19, 13, 2, 22, 3, P.basaltColumnDark, P.basaltRimLight, 'hex_col_east');
  c.addSteppedHexPrism(12, 18, 2, 15, 3, P.basaltColumnMid, P.basaltRimLight, 'hex_col_sw');
  c.addSteppedHexPrism(17, 18, 2, 12, 3, P.basaltColumnDark, P.ashGrey, 'hex_col_se');
  c.addSteppedHexPrism(10, 21, 2, 8, 2, P.basaltColumnMid, P.pumiceTan, 'hex_col_step_low');
  c.dabList([
    [14, 2, 22, P.magmaOrange], [15, 2, 21, P.emberCrimson],
    [8, 20, 13, P.fireMossGold], [19, 22, 14, P.fireMossOrange],
    [6, 2, 10, P.sulfurCrust], [21, 2, 9, P.fireMossOlive], [12, 15, 19, P.obsidianCyanEdge],
  ], 'column_joints_and_fire_moss');
  return c;
}

/** 23. 硫磺黄晶气孔 (`biome_wonder`) */
function sculptSulfurCrystalFumarole() {
  const c = createLandformVoxelCollector(26, 24, 26, { voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 3, 13, 13, 11, 11, P.scoriaBlack, 'volcanic_tuff_base', 'tafoni_pits', P.ashGrey);
  c.addOctSlab(3, 8, 13, 13, 8, 8, P.basaltColumnMid, 'fumarole_mound', 'sediment_layer', P.sulfurCrust);
  // Encrusted bright-yellow & lemon crystalline sulfur chimney collar + rising white-gold steam plume
  c.addOctSlab(8, 13, 13, 13, 5, 5, P.sulfurBright, 'sulfur_crystal_collar', 'obsidian_facet', P.sulfurLemon);
  c.addBox(11, 10, 11, 15, 14, 15, P.emberCrimson, 'superheated_vent_throat');
  c.addBox(12, 14, 12, 15, 21, 15, P.ashPale, 'steam_plume_column', 'obsidian_facet', P.sulfurLemon);
  // Secondary side sulfur crystal needles
  c.addBox(7, 8, 12, 10, 12, 15, P.sulfurCrust, 'side_sulfur_crust_w');
  c.addBox(16, 8, 11, 19, 13, 14, P.sulfurBright, 'side_sulfur_spire_e');
  c.dabList([
    [13, 21, 13, P.boneSunbleached], [13, 14, 15, P.magmaCore], [12, 13, 15, P.magmaOrange],
    [6, 8, 17, P.hematiteRed], [19, 8, 17, P.pumiceTan], [18, 8, 8, P.basaltColumnDark],
    [8, 8, 9, P.fireMossOrange], [17, 8, 9, P.obsidianCyanEdge],
  ], 'crystalline_sulfur_needles');
  return c;
}

/** 24. 黑曜锋利晶簇 (`prop`) */
function sculptObsidianBladeCluster() {
  const c = createLandformVoxelCollector(24, 26, 24, { voxelSizeMeters: DSV_PROP_VOXEL_M });
  c.addOctSlab(0, 3, 12, 12, 10, 10, P.scoriaBlack, 'volcanic_slag_matrix', 'tafoni_pits', P.ashGrey);
  c.addOctSlab(3, 5, 12, 12, 7, 7, P.basaltColumnDark, 'chilled_lava_collar');
  // Razor-edged stepped volcanic-glass blades with midnight-jet faces and cyan/violet conchoidal glints!
  c.addBox(10, 5, 10, 14, 24, 14, P.obsidianJet, 'central_obsidian_monolith', 'obsidian_facet', P.obsidianGlint);
  c.addBox(6, 5, 11, 10, 18, 14, P.obsidianViolet, 'obsidian_shard_west');
  c.addBox(14, 5, 9, 18, 20, 13, P.obsidianGlint, 'obsidian_shard_east');
  c.addBox(10, 5, 14, 14, 15, 17, P.obsidianViolet, 'obsidian_fin_south');
  c.addBox(11, 24, 11, 13, 26, 13, P.obsidianCyanEdge, 'razor_apex_edge');
  c.dabList([
    [10, 19, 14, P.obsidianCyanEdge], [17, 20, 11, P.obsidianCyanEdge],
    [7, 18, 12, P.boneSunbleached], [12, 5, 17, P.magmaOrange],
    [6, 3, 16, P.sulfurBright], [18, 3, 16, P.pumiceTan], [17, 3, 7, P.hematiteRed],
    [8, 5, 9, P.ashPale], [15, 5, 15, P.emberCrimson], [9, 3, 17, P.fireMossGold],
  ], 'conchoidal_glass_highlights');
  return c;
}

/** 25. 余烬暗红裂岩 (`biome_wonder`) */
function sculptEmberFissureScoriaRock() {
  const c = createLandformVoxelCollector(28, 20, 26, { voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 2, 14, 13, 12, 11, P.scoriaBlack, 'cooling_scoria_field', 'ember_crack', P.emberCrimson);
  // Cracked dark basaltic lava slabs separated by glowing incandescent magma seams!
  c.addBox(4, 2, 5, 13, 12, 13, P.basaltColumnDark, 'crust_block_nw', 'tafoni_pits', P.scoriaBlack);
  c.addBox(15, 2, 5, 24, 14, 14, P.basaltColumnMid, 'crust_block_ne', 'tafoni_pits', P.ashGrey);
  c.addBox(5, 2, 15, 14, 10, 22, P.basaltColumnMid, 'crust_block_sw');
  c.addBox(16, 2, 16, 23, 11, 22, P.basaltColumnDark, 'crust_block_se');
  // Intersecting incandescent magma fissures in the cross-trench
  c.addBox(13, 2, 6, 16, 8, 21, P.emberCrimson, 'magma_seam_ns', 'ember_crack', P.magmaOrange);
  c.addBox(6, 2, 13, 22, 7, 16, P.magmaOrange, 'magma_seam_ew', 'ember_crack', P.magmaCore);
  c.dabList([
    [14, 8, 14, P.magmaCore], [18, 14, 9, P.ashPale], [8, 12, 9, P.sulfurCrust],
    [22, 2, 15, P.sulfurBright], [7, 10, 19, P.hematiteRed], [20, 11, 19, P.pumiceTan],
  ], 'incandescent_magma_nodes');
  return c;
}

/** 26. 冷却绳纹熔壳 (`biome_wonder`) */
function sculptCooledRopyPahoehoeCrust() {
  const c = createLandformVoxelCollector(30, 16, 28, { voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addBox(1, 0, 2, 29, 2, 26, P.scoriaBlack, 'flow_margin_base', 'ember_crack', P.ashGrey);
  // Overlapping braided/ropy pahoehoe lava lobes advancing toward +Z
  c.addOctSlab(2, 5, 15, 16, 12, 9, P.basaltColumnDark, 'lower_lava_lobe', 'ropy_lava', P.basaltColumnMid);
  c.addOctSlab(5, 8, 14, 13, 9, 7, P.basaltColumnMid, 'mid_ropy_fold', 'ropy_lava', P.basaltRimLight);
  c.addOctSlab(8, 11, 15, 10, 6, 5, P.basaltColumnDark, 'upper_source_blister', 'ropy_lava', P.obsidianGlint);
  // Cracked pressure tumulus dome revealing warm orange glow inside
  c.addBox(13, 11, 9, 17, 13, 12, P.emberCrimson, 'tumulus_fissure_vent');
  c.dabList([
    [15, 13, 10, P.magmaOrange], [14, 13, 11, P.magmaCore],
    [9, 5, 22, P.obsidianJet], [20, 5, 21, P.sulfurCrust],
    [6, 2, 8, P.pumiceTan], [24, 2, 18, P.fireMossOrange], [23, 2, 19, P.fireMossOlive],
    [11, 8, 16, P.ashPale], [18, 8, 15, P.sulfurBright],
  ], 'tumulus_glow_and_glassy_skin');
  return c;
}

/** 27. 火山灰焦枯木 (`flora`) */
function sculptAshCharredSnagTrunk() {
  const c = createLandformVoxelCollector(24, 28, 22, { voxelSizeMeters: DSV_FLORA_VOXEL_M });
  c.addOctSlab(0, 2, 12, 11, 10, 9, P.ashGrey, 'tephra_ash_drift', 'sand_ripple', P.ashPale);
  c.addOctSlab(2, 4, 12, 11, 7, 6, P.scoriaBlack, 'charred_root_plate');
  // Split lightning-and-pyroclast charred snag with glowing internal coal hollow & pale ash blanket on windward side
  c.addBox(10, 4, 9, 15, 20, 14, P.scoriaBlack, 'charred_bole_outer');
  c.addBox(9, 6, 8, 11, 19, 12, P.ashPale, 'windward_ash_coating');
  c.addBox(11, 8, 13, 14, 16, 14, P.emberCrimson, 'smoldering_heart_hollow', 'ember_crack', P.magmaOrange);
  c.addBox(6, 15, 10, 10, 18, 12, P.basaltColumnDark, 'broken_stub_west');
  c.addBox(14, 18, 10, 19, 24, 13, P.scoriaBlack, 'jagged_spire_limb');
  // First pioneer fire-moss & sulfur lichen sprouting at base
  c.dabList([
    [12, 12, 14, P.magmaCore], [16, 24, 11, P.ashPale],
    [7, 4, 13, P.fireMossOrange], [8, 4, 14, P.fireMossGold], [16, 4, 13, P.fireMossOlive],
    [18, 4, 9, P.pumiceTan], [6, 4, 8, P.sulfurCrust], [15, 4, 15, P.hematiteRed],
    [9, 4, 15, P.sulfurBright], [14, 4, 7, P.basaltRimLight],
  ], 'smoldering_core_and_pioneer_moss');
  return c;
}

/** 28. 沸腾灰泥泡池 (`biome_wonder`) */
function sculptBubblingAshMudPot() {
  const c = createLandformVoxelCollector(28, 18, 28, { voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 2, 14, 14, 12, 12, P.ashGrey, 'sinter_crust_apron', 'sand_ripple', P.pumiceTan);
  c.addOctSlab(2, 6, 14, 14, 10, 10, P.ashPale, 'dried_mud_collar', 'sediment_layer', P.sulfurCrust);
  // Viscous dark geothermal mud cauldron with stepped bursting mud-bubble domes!
  c.addOctSlab(4, 6, 14, 14, 8, 8, P.mudBoilingDark, 'viscous_mud_surface', 'tafoni_pits', P.mudBubbleGrey);
  c.addOctSlab(6, 9, 12, 13, 3, 3, P.mudBubbleGrey, 'swelling_mud_bubble_a');
  c.addBox(16, 6, 14, 19, 10, 17, P.mudBoilingDark, 'bursting_mud_jet_b');
  c.addBox(11, 6, 17, 14, 8, 20, P.ashPale, 'steam_vent_bubble_c');
  c.dabList([
    [12, 9, 13, P.magmaOrange], [17, 10, 15, P.sulfurBright],
    [7, 6, 10, P.sulfurLemon], [20, 6, 11, P.hematiteRed],
    [8, 6, 19, P.scoriaBlack], [21, 2, 19, P.basaltColumnMid], [6, 2, 18, P.boneSunbleached],
    [15, 6, 10, P.magmaCore], [9, 2, 8, P.fireMossOlive],
  ], 'geothermal_mud_blisters');
  return c;
}

/** 29. 多孔浮石砾堆 (`prop`) */
function sculptPorousPumiceScreeHeap() {
  const c = createLandformVoxelCollector(24, 18, 24, { voxelSizeMeters: DSV_PROP_VOXEL_M });
  c.addOctSlab(0, 2, 12, 12, 10, 10, P.ashGrey, 'tephra_gravel_pad', 'sand_ripple', P.scoriaBlack);
  // Clustered vesicular pale-tan & warm-grey pumice boulders riddled with porous pockets
  c.addBox(5, 2, 7, 14, 11, 16, P.pumiceTan, 'pumice_block_main', 'tafoni_pits', P.pumicePore);
  c.addBox(13, 2, 9, 20, 9, 17, P.ashPale, 'pumice_block_east', 'tafoni_pits', P.ashGrey);
  c.addBox(8, 11, 9, 14, 15, 14, P.pumiceTan, 'pumice_crown_clast', 'tafoni_pits', P.calicheWhite);
  c.addBox(7, 2, 15, 12, 6, 19, P.basaltColumnMid, 'scoria_bomb_clast');
  c.dabList([
    [10, 15, 11, P.boneSunbleached], [15, 9, 12, P.sulfurCrust], [16, 9, 13, P.sulfurBright],
    [9, 6, 17, P.hematiteRed], [18, 2, 7, P.obsidianJet],
    [6, 2, 6, P.fireMossOlive], [19, 2, 18, P.sandstoneBuff],
  ], 'vesicular_pores_and_sulfur');
  return c;
}

/** 30. 赤铁裸露矿岩 (`prop`) */
function sculptHematiteVeinOutcrop() {
  const c = createLandformVoxelCollector(24, 22, 22, { voxelSizeMeters: DSV_PROP_VOXEL_M });
  c.addOctSlab(0, 2, 12, 11, 10, 9, P.redrockCrimson, 'iron_soil_apron', 'sediment_layer', P.scoriaBlack);
  // Craggy dark basaltic host rock split by gleaming metallic steel-grey & blood-red specular hematite ore seams!
  c.addBox(4, 2, 6, 19, 14, 16, P.basaltColumnDark, 'host_basalt_mass', 'sediment_layer', P.ironbandDark);
  c.addBox(7, 5, 5, 16, 17, 15, P.hematiteRed, 'hematite_red_saddle', 'obsidian_facet', P.hematiteMetallic);
  c.addBox(10, 10, 8, 18, 20, 14, P.hematiteMetallic, 'metallic_ore_crest', 'obsidian_facet', P.basaltRimLight);
  c.addBox(15, 2, 15, 20, 6, 19, P.hematiteRed, 'broken_ore_talus');
  c.dabList([
    [13, 20, 11, P.boneSunbleached], [11, 17, 14, P.magmaOrange], [7, 2, 15, P.calicheWhite],
    [8, 9, 15, P.sulfurBright], [17, 6, 17, P.sandstoneOchre],
    [5, 2, 15, P.ashPale], [19, 2, 7, P.fireMossGold],
  ], 'kidney_ore_metallic_glint');
  return c;
}

/** 31. 熔岩坍塌天窗 (`biome_wonder`) */
function sculptLavaCavernCollapsedSkylight() {
  const c = createLandformVoxelCollector(30, 20, 30, { voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 2, 15, 15, 13, 13, P.scoriaBlack, 'cavern_floor_slab');
  // Subterranean glowing magma stream visible down inside the collapsed central skylight pit!
  c.addBox(9, 2, 9, 21, 4, 21, P.emberCrimson, 'subterranean_lava_river', 'ember_crack', P.magmaOrange);
  c.addBox(13, 4, 12, 17, 5, 18, P.magmaCore, 'white_hot_lava_thread');
  // Four surrounding overhanging basaltic roof-crust walls forming the collapsed skylight rim (y: 2..16)
  c.addBox(3, 2, 3, 27, 14, 9, P.basaltColumnDark, 'roof_wall_north', 'ropy_lava', P.basaltColumnMid);
  c.addBox(3, 2, 21, 27, 13, 27, P.basaltColumnDark, 'roof_wall_south', 'ropy_lava', P.ashGrey);
  c.addBox(3, 2, 9, 9, 15, 21, P.basaltColumnMid, 'roof_wall_west');
  c.addBox(21, 2, 9, 27, 15, 21, P.basaltColumnMid, 'roof_wall_east');
  // Overhanging broken skylight lip ledges
  c.addBox(8, 12, 8, 12, 16, 12, P.basaltRimLight, 'overhang_lip_nw');
  c.addBox(18, 12, 18, 22, 16, 22, P.ashPale, 'overhang_lip_se');
  c.dabList([
    [10, 4, 10, P.obsidianJet], [19, 4, 19, P.pumiceTan],
    [6, 15, 14, P.sulfurBright], [24, 15, 15, P.fireMossOrange], [24, 15, 16, P.fireMossOlive],
  ], 'skylight_rim_crusts');
  return c;
}

/** 32. 火苔玄武岩块 (`flora`) */
function sculptFireMossBasaltBoulder() {
  const c = createLandformVoxelCollector(24, 18, 24, { voxelSizeMeters: DSV_FLORA_VOXEL_M });
  c.addOctSlab(0, 2, 12, 12, 10, 10, P.scoriaBlack, 'warm_ash_ground', 'sand_ripple', P.ashGrey);
  // Angular stepped dark basalt boulder warmed by hairline geothermal cracks
  c.addBox(5, 2, 6, 19, 11, 18, P.basaltColumnDark, 'basalt_core_boulder', 'sediment_layer', P.basaltColumnMid);
  c.addBox(7, 11, 8, 16, 14, 16, P.basaltColumnMid, 'boulder_upper_shoulder');
  // Thick thermophilic cushions of blazing orange, golden-amber & olive fire-moss carpeting top & flanks!
  c.addBox(8, 14, 9, 15, 16, 15, P.fireMossOrange, 'fire_moss_crest', 'foliage_dapple', P.fireMossGold);
  c.addBox(5, 8, 14, 12, 12, 19, P.fireMossOlive, 'thermophile_mat_sw', 'foliage_dapple', P.fireMossGold);
  c.addBox(15, 6, 7, 20, 10, 13, P.fireMossGold, 'thermophile_mat_ne');
  c.dabList([
    [11, 16, 12, P.sulfurLemon], [13, 16, 11, P.magmaCore],
    [13, 5, 18, P.emberCrimson], [14, 4, 18, P.magmaOrange],
    [6, 2, 17, P.pumiceTan], [18, 2, 17, P.ashPale], [7, 2, 5, P.sulfurCrust],
  ], 'spore_tufts_and_warm_vent');
  return c;
}

export const LANDFORM_RECIPE_MAP = Object.freeze({
  // Group 1: 沙丘绿洲生机集群 (11)
  c10_dsv_fruiting_date_palm_clump: sculptFruitingDatePalmClump,
  c10_dsv_oasis_clear_stone_fount: sculptOasisClearStoneFount,
  c10_dsv_dune_columnar_cactus: sculptDuneColumnarCactus,
  c10_dsv_desert_tamarisk_thicket: sculptDesertTamariskThicket,
  c10_dsv_rippled_sand_dune_crest: sculptRippledSandDuneCrest,
  c10_dsv_oasis_reed_water_pond: sculptOasisReedWaterPond,
  c10_dsv_bleached_bone_sand_mound: sculptBleachedBoneSandMound,
  c10_dsv_twisted_golden_poplar: sculptTwistedGoldenPoplar,
  c10_dsv_camelthorn_scrub_patch: sculptCamelthornScrubPatch,
  c10_dsv_desert_rose_gypsum_cluster: sculptDesertRoseGypsumCluster,
  c10_dsv_oasis_terracotta_flume: sculptOasisTerracottaFlume,

  // Group 2: 红岩峡谷与风蚀雅丹 (10)
  c10_dsv_redrock_natural_arch: sculptRedrockNaturalArch,
  c10_dsv_layered_sandstone_hoodoo: sculptLayeredSandstoneHoodoo,
  c10_dsv_redrock_slot_skyline: sculptRedrockSlotSkyline,
  c10_dsv_ochre_stepped_mesa_rock: sculptOchreSteppedMesaRock,
  c10_dsv_dry_canyon_gravel_wash: sculptDryCanyonGravelWash,
  c10_dsv_wind_honeycomb_tafoni: sculptWindHoneycombTafoni,
  c10_dsv_cliff_draped_bramble_bush: sculptCliffDrapedBrambleBush,
  c10_dsv_weathered_sandstone_butte: sculptWeatheredSandstoneButte,
  c10_dsv_rust_banded_strata_wall: sculptRustBandedStrataWall,
  c10_dsv_red_earth_white_thorn: sculptRedEarthWhiteThorn,

  // Group 3: 火山焦土与玄武晶簇 (11)
  c10_dsv_basalt_hex_column_cluster: sculptBasaltHexColumnCluster,
  c10_dsv_sulfur_crystal_fumarole: sculptSulfurCrystalFumarole,
  c10_dsv_obsidian_blade_cluster: sculptObsidianBladeCluster,
  c10_dsv_ember_fissure_scoria_rock: sculptEmberFissureScoriaRock,
  c10_dsv_cooled_ropy_pahoehoe_crust: sculptCooledRopyPahoehoeCrust,
  c10_dsv_ash_charred_snag_trunk: sculptAshCharredSnagTrunk,
  c10_dsv_bubbling_ash_mud_pot: sculptBubblingAshMudPot,
  c10_dsv_porous_pumice_scree_heap: sculptPorousPumiceScreeHeap,
  c10_dsv_hematite_vein_outcrop: sculptHematiteVeinOutcrop,
  c10_dsv_lava_cavern_collapsed_skylight: sculptLavaCavernCollapsedSkylight,
  c10_dsv_fire_moss_basalt_boulder: sculptFireMossBasaltBoulder,
});
