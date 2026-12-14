/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/landformSculptRecipes.js
 * 32 V2 sculpted 3D voxel desert-oasis, redrock-canyon yardang, and volcanic-scoria
 * landform recipes powered by VoxelCraftKernel for
 * `pack_c10_desert_oasis_and_volcanic_landforms` (`domain: 'biomes'`).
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
function sculptFruitingDatePalmClump(opts = {}) {
  const c = createLandformVoxelCollector(38, 52, 38, { ...opts, voxelSizeMeters: DSV_FLORA_VOXEL_M, gridScale: 0.40 });
  c.addOctSlab(0, 3, 19, 19, 13, 13, P.duneGold, 'oasis_sand_mound', 'sand_ripple', P.duneRippleLight);
  c.addOctSlab(3, 5, 19, 19, 8, 8, P.loamOasis, 'moist_root_collar');
  // Curved main leaning date-palm trunk + companion young palm trunk
  c.addTaperedSpine(
    [
      { x: 18, y: 4, z: 19, r: 2.6 },
      { x: 19, y: 15, z: 18, r: 2.1 },
      { x: 21, y: 27, z: 19, r: 1.8 },
      { x: 22, y: 38, z: 19, r: 1.6 },
    ],
    P.palmBarkDark,
    P.palmTrunk,
    'main_curved_palm_trunk'
  );
  c.addTaperedSpine(
    [
      { x: 15, y: 4, z: 20, r: 2.0 },
      { x: 13, y: 12, z: 21, r: 1.6 },
      { x: 11, y: 21, z: 21, r: 1.4 },
    ],
    P.palmBarkDark,
    P.palmTrunk,
    'young_palm_shoot'
  );
  // Radial arching palm fronds with natural droop on main crown
  const frondDirs = [
    [34, 37, 19, P.frondBright],
    [10, 37, 19, P.frondBright],
    [22, 37, 31, P.frondDeep],
    [22, 37, 7, P.frondDeep],
    [31, 39, 28, P.frondLime],
    [13, 39, 10, P.frondLime],
    [31, 38, 10, P.frondBright],
    [13, 38, 28, P.frondDeep],
  ];
  for (let i = 0; i < frondDirs.length; i += 1) {
    const [tx, ty, tz, col] = frondDirs[i];
    c.addThinMembrane(
      { x: 22, y: 38, z: 19 },
      { x: tx, y: ty, z: tz },
      (t) => (t < 0.2 ? 1 : t < 0.78 ? 1.5 : 0.6),
      P.frondDeep,
      col,
      3.4,
      `palm_frond_${i}`
    );
  }
  c.addDomeMound(22, 39, 19, 2.6, 2.2, 2.6, P.frondDeep, P.frondLime, 'main_crown_heart');
  // Young companion palm crown
  c.addThinMembrane({ x: 11, y: 21, z: 21 }, { x: 4, y: 21, z: 21 }, () => 1.1, P.frondDeep, P.frondBright, 2.2, 'young_frond_w');
  c.addThinMembrane({ x: 11, y: 21, z: 21 }, { x: 11, y: 21, z: 28 }, () => 1.1, P.frondDeep, P.frondLime, 2.2, 'young_frond_s');
  c.addDomeMound(11, 22, 21, 2.0, 1.8, 2.0, P.frondDeep, P.frondBright, 'young_crown_tuft');
  // Heavy hanging amber & crimson ripe date bunches attached under crown
  c.addBox(19, 32, 20, 22, 38, 23, P.dateAmber, 'date_bunch_sw');
  c.addBox(23, 32, 16, 26, 38, 19, P.dateCrimson, 'date_bunch_ne');
  c.dabList([
    [20, 31, 21, P.dateCrimson], [24, 31, 17, P.dateAmber],
    [22, 41, 19, P.poplarGold], [14, 5, 24, P.reedOlive],
    [25, 3, 25, P.wetSand], [22, 3, 11, P.sandstoneBuff],
    [13, 3, 14, P.duneShadow], [16, 5, 15, P.calicheWhite],
  ], 'ripe_dates_and_undergrowth');
  return c;
}

/** 2. 绿洲清澈石泉 (`biome_wonder`) */
function sculptOasisClearStoneFount(opts = {}) {
  const c = createLandformVoxelCollector(52, 38, 52, { ...opts, voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 3, 26, 26, 23, 23, P.duneGold, 'dune_apron', 'sand_ripple', P.duneShadow);
  c.addBasinPool(
    3,
    10,
    9,
    27,
    27,
    18,
    18,
    3.5,
    P.sandstoneBuff,
    P.sandstoneOchre,
    P.oasisDeepTeal,
    P.oasisTurquoise,
    'travertine_fount_basin'
  );
  // Stratified redrock headwater outcrop & cascading artesian foam waterfall rill
  c.addDomeMound(18, 12, 15, 7.5, 9.5, 5.5, P.redrockRust, P.redrockVermilion, 'headwater_outcrop');
  c.addOctSlab(18, 22, 18, 15, 5, 3.5, P.sandstoneCream, 'headwater_cap_ledge', 'sediment_layer', P.sandstoneBuff);
  c.addBox(19, 9, 18, 23, 19, 22, P.oasisTurquoise, 'cascade_water_sheet');
  c.addBox(20, 9, 21, 22, 18, 23, P.waterFoam, 'fount_cascade_foam');
  // Lush waterside fern & oasis reed cluster along southeast bank
  c.addDomeMound(38, 11, 33, 4.5, 4.0, 4.5, P.frondDeep, P.frondBright, 'waterside_fern_mound');
  c.addBox(26, 9, 26, 29, 10, 29, P.waterFoam, 'artesian_bubble_center');
  c.dabList([
    [18, 22, 15, P.desertLichen], [39, 14, 33, P.cactusBloom],
    [37, 13, 35, P.frondLime], [14, 10, 29, P.wetSand],
    [33, 10, 14, P.pebbleGrey], [24, 10, 41, P.loamOasis],
    [16, 20, 15, P.calicheWhite],
  ], 'artesian_foam_and_moss');
  return c;
}

/** 3. 沙地仙人掌柱 (`flora`) */
function sculptDuneColumnarCactus(opts = {}) {
  const c = createLandformVoxelCollector(34, 48, 32, { ...opts, voxelSizeMeters: DSV_FLORA_VOXEL_M });
  c.addOctSlab(0, 3, 17, 16, 12, 11, P.duneGold, 'sand_pedestal', 'sand_ripple', P.duneRippleLight);
  c.addDomeMound(10, 4, 15, 3.5, 2.8, 3.5, P.redrockRust, P.sandstoneOchre, 'sunbaked_boulder');
  // Ribbed columnar saguaro trunk + two curved asymmetric upturned arms
  c.addSteppedHexPrism(17, 16, 3, 41, 3.2, P.cactusEmerald, P.frondLime, 'main_cactus_stem');
  c.addBox(17, 4, 13, 18, 39, 20, P.cactusRibDark, 'vertical_shade_rib_ns');
  c.addBox(14, 4, 16, 21, 39, 17, P.cactusRibDark, 'vertical_shade_rib_ew');
  c.addTaperedSpine(
    [
      { x: 15, y: 18, z: 16, r: 2.1 },
      { x: 10, y: 19, z: 16, r: 2.0 },
      { x: 9, y: 26, z: 16, r: 1.9 },
      { x: 9, y: 33, z: 16, r: 1.6 },
    ],
    P.cactusRibDark,
    P.cactusEmerald,
    'west_curved_arm'
  );
  c.addTaperedSpine(
    [
      { x: 19, y: 23, z: 16, r: 2.1 },
      { x: 24, y: 24, z: 16, r: 2.0 },
      { x: 25, y: 31, z: 16, r: 1.9 },
      { x: 25, y: 37, z: 16, r: 1.6 },
    ],
    P.cactusEmerald,
    P.frondBright,
    'east_curved_arm'
  );
  // Desert blooms & white spine tufts at all three apices
  c.addBox(16, 41, 15, 19, 43, 18, P.cactusBloom, 'apex_bloom_main');
  c.dabList([
    [17, 43, 16, P.poplarGold], [9, 34, 16, P.cactusBloom], [25, 38, 16, P.cactusBloom],
    [17, 30, 20, P.thornWhite], [17, 16, 20, P.thornWhite],
    [22, 3, 20, P.gravelTan], [10, 6, 15, P.desertLichen],
    [21, 3, 11, P.duneShadow], [15, 3, 21, P.calicheWhite], [19, 3, 21, P.tamariskRose],
  ], 'crown_blooms_and_spines');
  return c;
}

/** 4. 沙漠红柳灌丛 (`flora`) */
function sculptDesertTamariskThicket(opts = {}) {
  const c = createLandformVoxelCollector(38, 34, 38, { ...opts, voxelSizeMeters: DSV_FLORA_VOXEL_M });
  c.addOctSlab(0, 3, 19, 19, 15, 15, P.duneShadow, 'anchored_sand_hillock', 'sand_ripple', P.duneGold);
  c.addDomeMound(19, 4, 19, 10, 2.8, 10, P.wetSand, P.calicheWhite, 'nebka_salt_mound');
  // Gnarled crimson-bark tamarisk branches fanning outward
  c.addTaperedSpine(
    [{ x: 19, y: 4, z: 19, r: 2.4 }, { x: 13, y: 12, z: 16, r: 1.5 }, { x: 10, y: 18, z: 14, r: 1.1 }],
    P.redrockCrimson,
    P.brambleDry,
    'tamarisk_branch_nw'
  );
  c.addTaperedSpine(
    [{ x: 19, y: 4, z: 19, r: 2.4 }, { x: 25, y: 13, z: 22, r: 1.5 }, { x: 28, y: 19, z: 24, r: 1.1 }],
    P.redrockCrimson,
    P.brambleDry,
    'tamarisk_branch_se'
  );
  c.addTaperedSpine(
    [{ x: 19, y: 4, z: 19, r: 2.2 }, { x: 19, y: 15, z: 22, r: 1.4 }, { x: 18, y: 23, z: 24, r: 1.0 }],
    P.palmBarkDark,
    P.redrockCrimson,
    'tamarisk_branch_center'
  );
  // Feathery olive needle-foliage & rose-lilac flower plumes
  c.addDomeMound(11, 18, 15, 5.5, 3.8, 5.0, P.reedOlive, P.tamariskRose, 'plume_nw');
  c.addDomeMound(27, 19, 23, 5.5, 4.0, 5.0, P.frondDeep, P.tamariskLilac, 'plume_se');
  c.addDomeMound(19, 22, 20, 6.5, 4.5, 6.0, P.tamariskRose, P.tamariskLilac, 'plume_crown');
  c.dabList([
    [19, 26, 20, P.cactusBloom], [27, 23, 23, P.tamariskRose],
    [11, 21, 15, P.frondLime], [9, 3, 22, P.duneRippleLight],
    [28, 3, 13, P.gravelTan], [23, 5, 25, P.brambleDry], [14, 5, 13, P.calicheWhite],
  ], 'tamarisk_flower_spikes');
  return c;
}

/** 5. 波纹风积沙脊 (`biome_wonder`) */
function sculptRippledSandDuneCrest(opts = {}) {
  const c = createLandformVoxelCollector(56, 32, 48, { ...opts, voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 3, 28, 24, 26, 21, P.duneShadow, 'dune_plinth', 'sand_ripple', P.duneGold);
  // Sweeping windward sand-ripple terraces rising to a curved razor S-ridge crest
  c.addOctSlab(3, 7, 28, 23, 23, 18, P.duneGold, 'windward_slope_1', 'sand_ripple', P.duneRippleLight);
  c.addOctSlab(7, 11, 28, 24, 20, 14, P.duneRippleLight, 'windward_slope_2', 'sand_ripple', P.duneGold);
  c.addOctSlab(11, 15, 28, 25, 17, 10, P.duneGold, 'crest_shoulder');
  c.addTaperedSpine(
    [
      { x: 10, y: 15, z: 23, r: 3.2 },
      { x: 22, y: 19, z: 26, r: 3.0 },
      { x: 34, y: 21, z: 24, r: 2.8 },
      { x: 45, y: 16, z: 27, r: 2.4 },
    ],
    P.duneGold,
    P.duneRippleLight,
    'razor_s_dune_crest'
  );
  // Half-buried ancient redrock boundary block & hardy leeward desert grass
  c.addBox(12, 3, 33, 20, 12, 39, P.redrockRust, 'half_buried_ashlar', 'sediment_layer', P.sandstoneCream);
  c.addDomeMound(40, 9, 32, 3.2, 3.5, 3.2, P.reedOlive, P.reedPlume, 'leeward_grass_tuft');
  c.dabList([
    [15, 12, 36, P.calicheWhite], [17, 10, 39, P.ironbandDark],
    [40, 12, 32, P.reedPlume], [33, 23, 24, P.sandstoneCream],
    [44, 3, 14, P.pebbleGrey], [28, 3, 40, P.wetSand],
    [10, 3, 14, P.gravelTan], [21, 3, 38, P.boneSunbleached],
    [19, 11, 38, P.redrockVermilion], [41, 11, 33, P.frondLime],
  ], 'buried_stone_and_crest_highlights');
  return c;
}

/** 6. 绿洲芦苇水塘 (`biome_wonder`) */
function sculptOasisReedWaterPond(opts = {}) {
  const c = createLandformVoxelCollector(52, 38, 52, { ...opts, voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 3, 26, 26, 24, 24, P.duneGold, 'sandy_bank_base', 'sand_ripple', P.wetSand);
  c.addBasinPool(
    3,
    8,
    7,
    26,
    27,
    20,
    19,
    3.5,
    P.loamOasis,
    P.wetSand,
    P.oasisDeepTeal,
    P.oasisTurquoise,
    'oasis_reed_pond_basin'
  );
  // Stepping stones across shallow south margin
  c.addOctSlab(7, 9, 24, 33, 3.2, 2.6, P.sandstoneBuff, 'stepping_stone_1');
  c.addOctSlab(7, 9, 31, 31, 2.6, 2.2, P.sandstoneOchre, 'stepping_stone_2');
  // Tall swaying reed clumps with cream seed plumes along north bank
  const reedStalks = [
    [15, 13, 28, P.reedOlive],
    [18, 12, 31, P.frondBright],
    [21, 13, 27, P.reedOlive],
    [33, 14, 29, P.frondDeep],
    [36, 16, 26, P.reedOlive],
  ];
  for (let i = 0; i < reedStalks.length; i += 1) {
    const [rx, rz, topY, col] = reedStalks[i];
    c.addTaperedSpine(
      [
        { x: rx, y: 7, z: rz, r: 1.8 },
        { x: rx + (i % 2 === 0 ? 1 : -1), y: 18, z: rz, r: 1.4 },
        { x: rx + (i % 2 === 0 ? 2 : -1), y: topY, z: rz + 1, r: 1.2 },
      ],
      col,
      P.reedPlume,
      `reed_clump_${i}`
    );
  }
  c.dabList([
    [22, 7, 24, P.waterFoam], [28, 7, 22, P.frondLime], [29, 7, 23, P.cactusBloom],
    [11, 8, 28, P.sandstoneOchre], [41, 8, 30, P.pebbleGrey],
    [26, 3, 46, P.duneRippleLight], [18, 3, 10, P.calicheWhite],
  ], 'water_lilies_and_plumes');
  return c;
}

/** 7. 巨兽枯骨沙堆 (`prop`) */
function sculptBleachedBoneSandMound(opts = {}) {
  const c = createLandformVoxelCollector(46, 34, 38, { ...opts, voxelSizeMeters: DSV_PROP_VOXEL_M, gridScale: 0.45 });
  c.addOctSlab(0, 3, 23, 19, 20, 16, P.duneGold, 'windblown_bone_dune', 'sand_ripple', P.duneRippleLight);
  c.addOctSlab(3, 6, 23, 19, 15, 12, P.duneShadow, 'drifted_sand_pocket');
  // Sunbleached behemoth skull with eye sockets & twin curved horn tusks
  c.addDomeMound(12, 11, 19, 5.5, 5.5, 5.2, P.boneShadow, P.boneSunbleached, 'sunbleached_skull');
  c.clearBox(9, 10, 13, 12, 13, 16);
  c.clearBox(9, 10, 22, 12, 13, 25);
  c.addTaperedSpine(
    [{ x: 10, y: 11, z: 14, r: 1.8 }, { x: 6, y: 15, z: 10, r: 1.4 }, { x: 4, y: 20, z: 9, r: 1.0 }],
    P.boneShadow,
    P.boneSunbleached,
    'tusk_horn_north'
  );
  c.addTaperedSpine(
    [{ x: 10, y: 11, z: 24, r: 1.8 }, { x: 6, y: 15, z: 28, r: 1.4 }, { x: 4, y: 20, z: 29, r: 1.0 }],
    P.boneShadow,
    P.boneSunbleached,
    'tusk_horn_south'
  );
  // Three curved overarching rib arches emerging from drifted golden sand
  const ribXs = [21, 28, 35];
  const ribHeights = [27, 25, 21];
  for (let i = 0; i < 3; i += 1) {
    const rx = ribXs[i];
    const rh = ribHeights[i];
    c.addTaperedSpine(
      [
        { x: rx, y: 2, z: 11, r: 1.8 },
        { x: rx + 1, y: rh, z: 19, r: 1.5 },
        { x: rx, y: 2, z: 27, r: 1.8 },
      ],
      P.boneShadow,
      P.boneSunbleached,
      `leviathan_rib_arch_${i}`
    );
  }
  c.addDomeMound(25, 7, 19, 3.2, 2.5, 3.0, P.redrockRust, P.sandstoneOchre, 'sandstone_drift_block');
  c.dabList([
    [11, 10, 15, P.canyonShadow], [27, 6, 25, P.reedOlive],
    [27, 7, 25, P.cactusBloom], [21, 6, 26, P.calicheWhite],
    [18, 6, 25, P.gravelTan], [38, 3, 24, P.wetSand],
    [14, 3, 8, P.pebbleGrey], [25, 9, 19, P.desertLichen],
  ], 'eye_sockets_and_desert_bloom');
  return c;
}

/** 8. 胡杨扭曲金树 (`flora`) */
function sculptTwistedGoldenPoplar(opts = {}) {
  const c = createLandformVoxelCollector(40, 48, 38, { ...opts, voxelSizeMeters: DSV_FLORA_VOXEL_M });
  c.addOctSlab(0, 3, 20, 19, 15, 14, P.duneGold, 'arid_floodplain_sand', 'sand_ripple', P.gravelTan);
  c.addOctSlab(3, 5, 20, 19, 9, 8, P.palmBarkDark, 'exposed_gnarled_roots');
  // Dramatic S-twisted weathered Euphrates poplar trunk + bleached silver deadwood snag arm
  c.addTaperedSpine(
    [
      { x: 20, y: 4, z: 19, r: 3.2 },
      { x: 16, y: 13, z: 17, r: 2.6 },
      { x: 21, y: 22, z: 20, r: 2.2 },
      { x: 18, y: 31, z: 19, r: 1.8 },
    ],
    P.palmBarkDark,
    P.palmTrunk,
    'twisted_poplar_bole'
  );
  c.addTaperedSpine(
    [
      { x: 20, y: 16, z: 19, r: 1.8 },
      { x: 27, y: 20, z: 21, r: 1.4 },
      { x: 32, y: 24, z: 22, r: 1.0 },
    ],
    P.boneShadow,
    P.boneSunbleached,
    'bleached_deadwood_limb'
  );
  // Blazing autumn-gold & amber-bronze dome canopy clusters
  c.addDomeMound(17, 34, 19, 8.5, 6.0, 7.5, P.poplarBronze, P.poplarGold, 'golden_canopy_main');
  c.addDomeMound(24, 30, 21, 6.0, 4.5, 5.5, P.poplarBronze, P.dateAmber, 'bronze_canopy_east');
  c.addDomeMound(16, 39, 19, 5.5, 3.8, 5.0, P.poplarGold, P.sulfurBright, 'sunlit_gold_crest');
  c.dabList([
    [10, 3, 22, P.poplarGold], [28, 3, 24, P.poplarBronze], [18, 3, 27, P.duneShadow],
    [14, 5, 16, P.desertLichen], [25, 5, 14, P.redrockRust],
    [16, 5, 15, P.calicheWhite], [22, 3, 27, P.reedOlive],
  ], 'fallen_gold_leaves');
  return c;
}

/** 9. 沙海骆驼刺丛 (`flora`) */
function sculptCamelthornScrubPatch(opts = {}) {
  const c = createLandformVoxelCollector(38, 28, 38, { ...opts, voxelSizeMeters: DSV_FLORA_VOXEL_M });
  c.addOctSlab(0, 3, 19, 19, 15, 15, P.duneGold, 'dry_sand_hummock', 'sand_ripple', P.duneRippleLight);
  c.addOctSlab(3, 5, 19, 19, 11, 10, P.wetSand, 'wind_trapped_silt');
  // Interlocking thorny olive-green & dry-wood cushion domes
  c.addDomeMound(14, 10, 18, 6.5, 6.0, 6.0, P.brambleDry, P.reedOlive, 'scrub_cushion_west');
  c.addDomeMound(23, 11, 20, 7.0, 6.8, 6.5, P.frondDeep, P.reedOlive, 'scrub_cushion_east');
  c.addDomeMound(19, 15, 19, 5.5, 4.5, 5.0, P.reedOlive, P.frondLime, 'scrub_upper_crown');
  c.addDomeMound(27, 5, 11, 3.2, 2.5, 3.0, P.redrockRust, P.sandstoneOchre, 'embedded_desert_cobble');
  c.dabList([
    [12, 15, 18, P.thornWhite], [18, 19, 19, P.cactusBloom], [21, 19, 18, P.thornWhite],
    [25, 16, 21, P.dateCrimson], [15, 14, 22, P.tamariskRose],
    [27, 7, 11, P.calicheWhite], [9, 3, 24, P.pebbleGrey], [19, 3, 9, P.duneShadow],
  ], 'white_thorns_and_blooms');
  return c;
}

/** 10. 沙漠玫瑰石簇 (`prop`) */
function sculptDesertRoseGypsumCluster(opts = {}) {
  const c = createLandformVoxelCollector(38, 30, 38, { ...opts, voxelSizeMeters: DSV_PROP_VOXEL_M });
  c.addOctSlab(0, 3, 19, 19, 15, 15, P.duneShadow, 'salt_pan_crust', 'sand_ripple', P.calicheWhite);
  c.addOctSlab(3, 6, 19, 19, 11, 11, P.duneGold, 'gypsum_sand_matrix');
  // Central gypsum rosette core + 6 intersecting tabular rose/buff/pearl crystal petal plates
  c.addDomeMound(19, 11, 19, 5.5, 6.0, 5.5, P.gypsumRose, P.sandstoneBuff, 'rosette_core');
  const petals = [
    [7, 21, 19, P.gypsumPetal],
    [31, 21, 19, P.gypsumPetal],
    [19, 22, 7, P.sandstoneCream],
    [19, 22, 31, P.sandstoneCream],
    [10, 20, 10, P.gypsumRose],
    [28, 20, 28, P.gypsumRose],
    [28, 19, 10, P.sandstoneBuff],
    [10, 19, 28, P.sandstoneBuff],
  ];
  for (let i = 0; i < petals.length; i += 1) {
    const [tx, ty, tz, tipCol] = petals[i];
    c.addThinMembrane(
      { x: 19, y: 6, z: 19 },
      { x: tx, y: ty, z: tz },
      (t) => (t < 0.82 ? 3.2 : 1.8),
      P.gypsumRose,
      tipCol,
      -1.2,
      `gypsum_petal_plate_${i}`
    );
  }
  c.addDomeMound(27, 8, 25, 3.2, 3.2, 3.2, P.redrockVermilion, P.gypsumPetal, 'minor_rosette_bud');
  c.dabList([
    [19, 17, 19, P.calicheWhite], [20, 17, 20, P.boneSunbleached],
    [11, 6, 12, P.pebbleGrey], [26, 6, 12, P.wetSand],
    [9, 3, 24, P.desertLichen], [19, 14, 24, P.dateAmber],
  ], 'crystalline_petal_edges');
  return c;
}

/** 11. 绿洲引水陶渠 (`prop`) */
function sculptOasisTerracottaFlume(opts = {}) {
  const c = createLandformVoxelCollector(44, 28, 34, { ...opts, voxelSizeMeters: DSV_PROP_VOXEL_M });
  c.addBox(2, 0, 5, 42, 3, 29, P.duneGold, 'irrigated_sand_bed', 'sand_ripple', P.loamOasis);
  // Three cut-sandstone piers with stepped capitals carrying a hollow U-shaped terracotta water trough
  for (const [px0, px1, tag] of [[5, 13, 'pier_west'], [18, 26, 'pier_mid'], [31, 39, 'pier_east']]) {
    c.addBox(px0, 3, 10, px1, 11, 24, P.sandstoneOchre, tag, 'sediment_layer', P.clayMortar);
    c.addBox(px0 - 1, 11, 9, px1 + 1, 13, 25, P.sandstoneBuff, `${tag}_cap`);
  }
  c.addBox(3, 13, 10, 41, 15, 24, P.terracottaCanal, 'flume_trough_floor');
  c.addBox(3, 15, 10, 41, 20, 13, P.terracottaCanal, 'flume_wall_north', 'sediment_layer', P.redrockVermilion);
  c.addBox(3, 15, 21, 41, 20, 24, P.terracottaCanal, 'flume_wall_south', 'sediment_layer', P.redrockVermilion);
  // Flowing turquoise oasis water + wooden sluice gate frame & paddle
  c.addBox(3, 15, 13, 41, 18, 21, P.oasisTurquoise, 'canal_water_stream', 'sand_ripple', P.oasisDeepTeal);
  c.addBox(21, 15, 9, 23, 25, 12, P.palmBarkDark, 'sluice_post_n');
  c.addBox(21, 15, 22, 23, 25, 25, P.palmBarkDark, 'sluice_post_s');
  c.addBox(21, 23, 9, 23, 25, 25, P.palmTrunk, 'sluice_crossbar');
  c.addBox(21, 16, 13, 23, 23, 21, P.palmBarkDark, 'sluice_paddle_board');
  c.dabList([
    [19, 18, 17, P.waterFoam], [24, 18, 16, P.waterFoam],
    [13, 3, 24, P.frondBright], [13, 4, 24, P.frondLime],
    [29, 3, 24, P.reedOlive], [7, 3, 8, P.duneRippleLight], [36, 3, 26, P.calicheWhite],
  ], 'seep_moss_and_water_foam');
  return c;
}

// ============================================================================
// Group 2: 红岩峡谷与风蚀雅丹 (10 entries)
// ============================================================================

/** 12. 风蚀红岩天拱 (`biome_wonder`) */
function sculptRedrockNaturalArch(opts = {}) {
  const c = createLandformVoxelCollector(60, 48, 38, { ...opts, voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 4, 30, 19, 28, 16, P.gravelTan, 'canyon_talus_base', 'sand_ripple', P.redrockCrimson);
  // Stratified redrock west & east abutments
  c.addOctSlab(4, 18, 12, 19, 8, 9, P.redrockRust, 'arch_abutment_west_low', 'sediment_layer', P.ironbandDark);
  c.addOctSlab(18, 30, 14, 19, 6.5, 7.5, P.redrockVermilion, 'arch_abutment_west_up', 'sediment_layer', P.sandstoneOchre);
  c.addOctSlab(4, 18, 48, 19, 8, 9, P.redrockRust, 'arch_abutment_east_low', 'sediment_layer', P.shalePurple);
  c.addOctSlab(18, 30, 46, 19, 6.5, 7.5, P.redrockVermilion, 'arch_abutment_east_up', 'sediment_layer', P.sandstoneOchre);
  // Sweeping wind-carved natural sandstone bridge arch spanning between the two abutments
  c.addTaperedSpine(
    [
      { x: 13, y: 27, z: 19, r: 5.2 },
      { x: 22, y: 36, z: 19, r: 4.4 },
      { x: 30, y: 39, z: 19, r: 4.0 },
      { x: 38, y: 36, z: 19, r: 4.4 },
      { x: 47, y: 27, z: 19, r: 5.2 },
    ],
    P.redrockVermilion,
    P.sandstoneBuff,
    'natural_redrock_arch_span'
  );
  c.addOctSlab(41, 44, 30, 19, 9, 3.8, P.sandstoneCream, 'caprock_caliche_crest');
  c.dabList([
    [10, 4, 28, P.reedOlive], [49, 4, 28, P.thornWhite],
    [30, 44, 19, P.calicheWhite], [26, 4, 19, P.duneGold], [34, 4, 21, P.pebbleGrey],
  ], 'caprock_and_desert_scrub');
  return c;
}

/** 13. 层叠蘑菇砂岩 (`biome_wonder`) */
function sculptLayeredSandstoneHoodoo(opts = {}) {
  const c = createLandformVoxelCollector(44, 52, 44, { ...opts, voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 4, 22, 22, 18, 18, P.redrockCrimson, 'hoodoo_pedestal_apron', 'sediment_layer', P.gravelTan);
  c.addOctSlab(4, 11, 22, 22, 12, 12, P.redrockRust, 'eroded_base_skirt', 'sediment_layer', P.shalePurple);
  // Slender wind-abraded purple-shale neck + dramatic overhanging stratified vermilion-cream mushroom cap
  c.addOctSlab(11, 27, 22, 22, 4.5, 4.5, P.shalePurple, 'narrow_wind_neck', 'sediment_layer', P.ironbandDark);
  c.addOctSlab(27, 32, 22, 22, 9.5, 9.5, P.sandstoneOchre, 'mushroom_under_collar');
  c.addOctSlab(32, 41, 22, 22, 14.5, 14.0, P.redrockVermilion, 'overhanging_mushroom_cap', 'sediment_layer', P.sandstoneBuff);
  c.addOctSlab(41, 46, 22, 22, 9.5, 9.0, P.sandstoneCream, 'pale_capstone_crown');
  c.dabList([
    [22, 46, 22, P.calicheWhite], [11, 4, 29, P.duneGold],
    [31, 4, 29, P.reedOlive], [32, 4, 14, P.pebbleGrey], [15, 41, 30, P.desertLichen],
  ], 'hoodoo_strata_accents');
  return c;
}

/** 14. 红岩一线狭谷 (`biome_wonder`) */
function sculptRedrockSlotSkyline(opts = {}) {
  const c = createLandformVoxelCollector(52, 54, 48, { ...opts, voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addBox(2, 0, 2, 50, 4, 46, P.canyonShadow, 'slot_canyon_floor', 'sand_ripple', P.gravelTan);
  // Twin towering stratified redrock walls with undulating wave ribs flanking a narrow winding slot passage
  c.addBox(3, 4, 4, 21, 46, 44, P.redrockRust, 'west_canyon_cliff', 'sediment_layer', P.redrockVermilion);
  c.addBox(31, 4, 4, 49, 48, 44, P.redrockVermilion, 'east_canyon_cliff', 'sediment_layer', P.sandstoneOchre);
  c.addBox(21, 14, 10, 24, 40, 38, P.sandstoneOchre, 'west_wave_rib', 'sediment_layer', P.shalePurple);
  c.addBox(28, 20, 8, 31, 44, 40, P.redrockCrimson, 'east_wave_overhang', 'sediment_layer', P.ironbandDark);
  c.addOctSlab(46, 50, 12, 24, 8, 17, P.sandstoneBuff, 'west_rim_cap');
  c.addOctSlab(48, 52, 40, 24, 8, 17, P.sandstoneCream, 'east_rim_cap');
  c.dabList([
    [25, 4, 20, P.duneGold], [27, 4, 30, P.pebbleGrey], [26, 4, 12, P.wetSand],
    [12, 50, 24, P.reedOlive], [40, 52, 24, P.calicheWhite],
  ], 'slot_sunbeam_and_strata');
  return c;
}

/** 15. 赭石阶梯台岩 (`biome_wonder`) */
function sculptOchreSteppedMesaRock(opts = {}) {
  const c = createLandformVoxelCollector(54, 44, 50, { ...opts, voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 4, 27, 25, 25, 23, P.redrockCrimson, 'mesa_talus_skirt', 'sediment_layer', P.gravelTan);
  // Four clean horizontal geological bench terraces rising to a flat mesa summit
  c.addOctSlab(4, 13, 27, 25, 21, 19, P.redrockRust, 'bench_tier_1', 'sediment_layer', P.ironbandDark);
  c.addOctSlab(13, 22, 27, 25, 17, 15, P.redrockVermilion, 'bench_tier_2', 'sediment_layer', P.shalePurple);
  c.addOctSlab(22, 31, 27, 24, 13, 11, P.sandstoneOchre, 'bench_tier_3', 'sediment_layer', P.sandstoneBuff);
  c.addOctSlab(31, 39, 27, 24, 9.5, 8, P.sandstoneCream, 'flat_mesa_tabletop');
  c.addBox(23, 4, 39, 31, 13, 45, P.duneGold, 'talus_scree_chute', 'sand_ripple', P.duneRippleLight);
  c.dabList([
    [27, 39, 24, P.calicheWhite], [24, 39, 22, P.reedOlive], [30, 39, 26, P.desertLichen],
    [13, 22, 25, P.thornWhite], [43, 13, 30, P.pebbleGrey],
  ], 'mesa_cap_flora');
  return c;
}

/** 16. 峡谷干涸砾床 (`biome_wonder`) */
function sculptDryCanyonGravelWash(opts = {}) {
  const c = createLandformVoxelCollector(54, 28, 50, { ...opts, voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addBox(2, 0, 2, 52, 3, 48, P.gravelTan, 'arroyo_gravel_bed', 'sand_ripple', P.pebbleGrey);
  // Flash-flood carved redrock banks flanking a boulder-and-driftwood strewn dry wash
  c.addBox(2, 3, 4, 14, 18, 46, P.redrockRust, 'wash_bank_west', 'sediment_layer', P.sandstoneOchre);
  c.addBox(40, 3, 4, 52, 21, 46, P.redrockVermilion, 'wash_bank_east', 'sediment_layer', P.redrockCrimson);
  c.addDomeMound(21, 6, 16, 4.5, 4.0, 4.2, P.pebbleGrey, P.calicheWhite, 'flood_boulder_1');
  c.addDomeMound(31, 7, 32, 5.0, 4.5, 4.5, P.sandstoneOchre, P.sandstoneBuff, 'flood_boulder_2');
  c.addTaperedSpine(
    [{ x: 17, y: 4, z: 27, r: 2.0 }, { x: 25, y: 5, z: 29, r: 1.7 }, { x: 33, y: 4, z: 30, r: 1.3 }],
    P.palmBarkDark,
    P.palmTrunk,
    'wedged_flashflood_log'
  );
  c.dabList([
    [24, 3, 24, P.wetSand], [26, 3, 40, P.duneGold],
    [8, 18, 25, P.reedOlive], [45, 21, 20, P.thornWhite],
    [44, 21, 32, P.sandstoneCream], [10, 18, 35, P.ironbandDark],
  ], 'stranded_driftwood_and_cobbles');
  return c;
}

/** 17. 风蚀蜂窝孔岩 (`prop`) */
function sculptWindHoneycombTafoni(opts = {}) {
  const c = createLandformVoxelCollector(40, 40, 34, { ...opts, voxelSizeMeters: DSV_PROP_VOXEL_M });
  c.addOctSlab(0, 3, 20, 17, 17, 14, P.duneGold, 'wind_scoured_sand_pad', 'sand_ripple', P.gravelTan);
  // Stratified ochre sandstone monolith carved with real 3D recessed tafoni honeycomb cavities!
  c.addDomeMound(20, 18, 17, 13, 16, 9, P.sandstoneOchre, P.sandstoneBuff, 'tafoni_main_mass');
  c.addOctSlab(30, 35, 20, 17, 9, 6, P.sandstoneCream, 'tafoni_brow_cap', 'sediment_layer', P.redrockRust);
  // Carve recessed honeycomb pockets into front (+Z) & rear (-Z) faces while lining cavity backs dark
  const cavities = [
    [11, 9, 21, 17, 16, 27, P.canyonShadow],
    [22, 12, 21, 29, 20, 27, P.ironbandDark],
    [14, 20, 20, 21, 27, 26, P.redrockCrimson],
    [15, 10, 7, 24, 19, 13, P.canyonShadow],
  ];
  for (let i = 0; i < cavities.length; i += 1) {
    const [x0, y0, z0, x1, y1, z1, backCol] = cavities[i];
    c.clearBox(x0, y0, z0, x1, y1, z1);
    const backZ = z0 > 17 ? z0 : z1 - 1;
    c.addBox(x0, y0, backZ, x1, y1, backZ + 1, backCol, `cavity_lining_${i}`);
  }
  c.dabList([
    [18, 14, 23, P.calicheWhite], [22, 19, 22, P.gypsumRose],
    [9, 3, 23, P.pebbleGrey], [30, 3, 24, P.reedOlive],
    [20, 35, 17, P.redrockVermilion], [26, 30, 20, P.desertLichen], [12, 3, 9, P.duneShadow],
  ], 'salt_weathering_cavities');
  return c;
}

/** 18. 赤壁悬垂荆丛 (`flora`) */
function sculptCliffDrapedBrambleBush(opts = {}) {
  const c = createLandformVoxelCollector(38, 46, 34, { ...opts, voxelSizeMeters: DSV_FLORA_VOXEL_M });
  c.addOctSlab(0, 3, 19, 17, 16, 14, P.gravelTan, 'cliff_toe_talus', 'sand_ripple', P.redrockCrimson);
  // Sheer stratified redrock cliff step (-Z) + overhanging sandstone brow ledge
  c.addBox(5, 3, 5, 33, 40, 16, P.redrockRust, 'sheer_redrock_face', 'sediment_layer', P.redrockVermilion);
  c.addOctSlab(38, 43, 19, 12, 13, 7, P.sandstoneOchre, 'cliff_crest_shelf', 'sediment_layer', P.sandstoneCream);
  // Crevice root crown & 3 cascading thorny bramble vine curtains draping down the hot cliff face
  c.addDomeMound(19, 35, 17, 6.0, 3.5, 3.5, P.brambleDry, P.reedOlive, 'crevice_root_crown');
  c.addTaperedSpine(
    [{ x: 15, y: 34, z: 17, r: 2.4 }, { x: 14, y: 22, z: 18, r: 2.0 }, { x: 15, y: 10, z: 17, r: 1.3 }],
    P.brambleDry,
    P.frondDeep,
    'draped_vine_west'
  );
  c.addTaperedSpine(
    [{ x: 20, y: 34, z: 17, r: 2.6 }, { x: 20, y: 20, z: 19, r: 2.1 }, { x: 19, y: 7, z: 17, r: 1.2 }],
    P.reedOlive,
    P.frondDeep,
    'draped_vine_center'
  );
  c.addTaperedSpine(
    [{ x: 24, y: 34, z: 17, r: 2.2 }, { x: 25, y: 24, z: 18, r: 1.8 }, { x: 24, y: 14, z: 17, r: 1.2 }],
    P.brambleDry,
    P.reedOlive,
    'draped_vine_east'
  );
  c.dabList([
    [15, 23, 20, P.thornWhite], [20, 21, 21, P.cactusBloom], [19, 13, 18, P.thornWhite],
    [25, 25, 19, P.poplarGold], [19, 43, 12, P.calicheWhite],
    [10, 3, 23, P.duneGold], [28, 3, 22, P.pebbleGrey], [26, 32, 16, P.shalePurple],
  ], 'cliff_thorns_and_flowers');
  return c;
}

/** 19. 砂岩风化孤柱 (`biome_wonder`) */
function sculptWeatheredSandstoneButte(opts = {}) {
  const c = createLandformVoxelCollector(44, 58, 44, { ...opts, voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 4, 22, 22, 19, 19, P.redrockCrimson, 'butte_scree_talus', 'sediment_layer', P.duneGold);
  c.addOctSlab(4, 13, 22, 22, 13, 13, P.redrockRust, 'butte_pediment', 'sediment_layer', P.ironbandDark);
  // Tall slender banded red-and-buff spire shaft + companion side pinnacle tooth
  c.addOctSlab(13, 38, 20, 22, 6.5, 6.5, P.redrockVermilion, 'main_spire_shaft', 'sediment_layer', P.sandstoneOchre);
  c.addOctSlab(38, 52, 20, 22, 4.5, 4.5, P.sandstoneBuff, 'spire_upper_needle', 'sediment_layer', P.sandstoneCream);
  c.addTaperedSpine(
    [{ x: 30, y: 12, z: 22, r: 3.6 }, { x: 31, y: 23, z: 22, r: 2.5 }, { x: 31, y: 33, z: 22, r: 1.5 }],
    P.redrockRust,
    P.sandstoneCream,
    'side_pinnacle_tooth'
  );
  c.dabList([
    [20, 52, 22, P.calicheWhite], [13, 13, 29, P.shalePurple],
    [28, 4, 32, P.reedOlive], [11, 4, 15, P.pebbleGrey], [33, 4, 14, P.duneRippleLight],
  ], 'butte_summit_cap');
  return c;
}

/** 20. 铁锈层理岩墙 (`biome_wonder`) */
function sculptRustBandedStrataWall(opts = {}) {
  const c = createLandformVoxelCollector(58, 44, 36, { ...opts, voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 4, 29, 18, 27, 15, P.gravelTan, 'escarpment_foot', 'sand_ripple', P.duneGold);
  // Six horizontal iron-oxide, rust-sandstone, purple-shale, vermilion, ochre & cream sedimentary cliff bands
  c.addBox(4, 4, 10, 54, 11, 25, P.ironbandDark, 'band_1_ironstone');
  c.addBox(6, 11, 10, 52, 18, 24, P.redrockRust, 'band_2_rust_sandstone');
  c.addBox(7, 18, 11, 50, 24, 24, P.shalePurple, 'band_3_purple_shale');
  c.addBox(9, 24, 11, 48, 31, 23, P.redrockVermilion, 'band_4_vermilion');
  c.addBox(11, 31, 12, 45, 37, 22, P.sandstoneOchre, 'band_5_ochre');
  c.addBox(14, 37, 13, 41, 41, 21, P.sandstoneCream, 'band_6_cream_cap');
  // Projecting weathered front erosion buttress rib
  c.addTaperedSpine(
    [{ x: 26, y: 4, z: 27, r: 4.0 }, { x: 27, y: 18, z: 25, r: 3.0 }, { x: 27, y: 31, z: 23, r: 2.0 }],
    P.redrockRust,
    P.sandstoneBuff,
    'front_erosion_buttress'
  );
  c.dabList([
    [14, 4, 26, P.reedOlive], [40, 4, 26, P.thornWhite],
    [27, 41, 17, P.calicheWhite], [35, 24, 23, P.hematiteMetallic], [46, 4, 27, P.pebbleGrey],
  ], 'iron_oxide_nodules');
  return c;
}

/** 21. 红土白刺矮丛 (`flora`) */
function sculptRedEarthWhiteThorn(opts = {}) {
  const c = createLandformVoxelCollector(38, 26, 38, { ...opts, voxelSizeMeters: DSV_FLORA_VOXEL_M });
  c.addOctSlab(0, 3, 19, 19, 15, 15, P.redrockRust, 'cracked_red_clay_pad', 'sediment_layer', P.redrockVermilion);
  c.addDomeMound(11, 5, 13, 4.0, 3.0, 4.0, P.redrockCrimson, P.sandstoneOchre, 'red_clay_clod');
  // Bone-white spiny desert cushion shrub & grey-green succulent mat hugging red clay
  c.addDomeMound(21, 9, 20, 8.0, 6.5, 7.0, P.brambleDry, P.thornWhite, 'white_thorn_cushion');
  c.addDomeMound(21, 15, 20, 5.5, 4.2, 5.0, P.reedOlive, P.thornWhite, 'white_spine_crown');
  c.addDomeMound(12, 8, 19, 4.5, 3.8, 4.5, P.frondDeep, P.desertLichen, 'succulent_leaf_pad');
  c.dabList([
    [20, 19, 20, P.poplarGold], [23, 18, 19, P.tamariskRose],
    [26, 12, 25, P.boneSunbleached], [12, 12, 19, P.frondLime],
    [29, 3, 13, P.calicheWhite], [10, 3, 26, P.ironbandDark], [22, 3, 10, P.duneGold],
  ], 'ivory_spines_and_buds');
  return c;
}

// ============================================================================
// Group 3: 火山焦土与玄武晶簇 (11 entries)
// ============================================================================

/** 22. 玄武六棱柱群 (`biome_wonder`) */
function sculptBasaltHexColumnCluster(opts = {}) {
  const c = createLandformVoxelCollector(52, 52, 52, { ...opts, voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 3, 26, 26, 22, 22, P.scoriaBlack, 'scoria_apron', 'ember_crack', P.ashGrey);
  // Organ-pipe array of 9 interlocking true 6-sided hexagonal basalt columns at stepped heights
  const hexCols = [
    [26, 22, 48, 5.2, P.basaltColumnDark, P.basaltRimLight],
    [17, 23, 38, 4.8, P.basaltColumnMid, P.ashPale],
    [35, 23, 41, 4.8, P.basaltColumnDark, P.basaltRimLight],
    [21, 31, 29, 4.8, P.basaltColumnMid, P.basaltRimLight],
    [31, 31, 24, 4.8, P.basaltColumnDark, P.ashGrey],
    [26, 13, 33, 4.5, P.basaltColumnMid, P.ashPale],
    [13, 31, 18, 4.2, P.basaltColumnDark, P.pumiceTan],
    [38, 32, 15, 4.2, P.basaltColumnMid, P.basaltRimLight],
    [26, 38, 11, 4.0, P.basaltColumnDark, P.pumiceTan],
  ];
  for (let i = 0; i < hexCols.length; i += 1) {
    const [hx, hz, topY, rad, bodyC, capC] = hexCols[i];
    c.addSteppedHexPrism(hx, hz, 3, topY, rad, bodyC, capC, `hex_basalt_col_${i}`);
  }
  c.dabList([
    [26, 3, 43, P.magmaOrange], [27, 3, 42, P.emberCrimson],
    [17, 38, 23, P.fireMossGold], [35, 41, 24, P.fireMossOrange],
    [11, 3, 18, P.sulfurCrust], [39, 3, 16, P.fireMossOlive], [21, 29, 33, P.obsidianCyanEdge],
  ], 'column_joints_and_fire_moss');
  return c;
}

/** 23. 硫磺黄晶气孔 (`biome_wonder`) */
function sculptSulfurCrystalFumarole(opts = {}) {
  const c = createLandformVoxelCollector(48, 46, 48, { ...opts, voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 4, 24, 24, 20, 20, P.scoriaBlack, 'volcanic_tuff_base', 'tafoni_pits', P.ashGrey);
  c.addDomeMound(24, 9, 24, 14, 8, 14, P.basaltColumnDark, P.basaltColumnMid, 'fumarole_scoria_mound');
  // Bright lemon-yellow crystalline sulfur chimney collar + glowing vent throat & rising steam plume
  c.addBasinPool(
    13,
    22,
    18,
    24,
    24,
    9,
    9,
    2.8,
    P.sulfurCrust,
    P.sulfurBright,
    P.emberCrimson,
    P.magmaOrange,
    'sulfur_vent_chimney'
  );
  c.addTaperedSpine(
    [
      { x: 24, y: 18, z: 24, r: 3.0 },
      { x: 25, y: 29, z: 24, r: 3.4 },
      { x: 23, y: 40, z: 25, r: 4.0 },
    ],
    P.sulfurLemon,
    P.ashPale,
    'fumarole_steam_plume'
  );
  // Radial needle-like sulfur crystal spires crusting the vent rim
  c.addTaperedSpine([{ x: 15, y: 13, z: 24, r: 2.2 }, { x: 12, y: 22, z: 24, r: 1.0 }], P.sulfurCrust, P.sulfurLemon, 'sulfur_needle_w');
  c.addTaperedSpine([{ x: 33, y: 13, z: 23, r: 2.2 }, { x: 36, y: 23, z: 22, r: 1.0 }], P.sulfurBright, P.sulfurLemon, 'sulfur_needle_e');
  c.dabList([
    [23, 41, 25, P.boneSunbleached], [24, 18, 24, P.magmaCore],
    [12, 10, 31, P.hematiteRed], [34, 10, 31, P.pumiceTan],
    [15, 11, 16, P.fireMossOrange], [32, 11, 16, P.obsidianCyanEdge],
  ], 'crystalline_sulfur_needles');
  return c;
}

/** 24. 黑曜锋利晶簇 (`prop`) */
function sculptObsidianBladeCluster(opts = {}) {
  const c = createLandformVoxelCollector(40, 46, 40, { ...opts, voxelSizeMeters: DSV_PROP_VOXEL_M });
  c.addOctSlab(0, 3, 20, 20, 16, 16, P.scoriaBlack, 'volcanic_slag_matrix', 'tafoni_pits', P.ashGrey);
  c.addOctSlab(3, 6, 20, 20, 11, 11, P.basaltColumnDark, 'chilled_lava_collar');
  // Razor-edged volcanic-glass central monolith + 4 slanted bevel-edged obsidian blades
  c.addTaperedSpine(
    [
      { x: 20, y: 6, z: 20, r: 4.2 },
      { x: 20, y: 25, z: 20, r: 2.8 },
      { x: 20, y: 43, z: 20, r: 1.1 },
    ],
    P.obsidianJet,
    P.obsidianGlint,
    'central_obsidian_spire'
  );
  const blades = [
    [9, 31, 19, P.obsidianViolet, P.obsidianCyanEdge],
    [31, 34, 18, P.obsidianGlint, P.obsidianCyanEdge],
    [19, 28, 31, P.obsidianJet, P.obsidianViolet],
    [21, 26, 9, P.obsidianGlint, P.boneSunbleached],
  ];
  for (let i = 0; i < blades.length; i += 1) {
    const [tx, ty, tz, cBase, cTip] = blades[i];
    c.addThinMembrane(
      { x: 20, y: 6, z: 20 },
      { x: tx, y: ty, z: tz },
      (t) => (t < 0.72 ? 2.6 : 1.2),
      cBase,
      cTip,
      0,
      `obsidian_razor_blade_${i}`
    );
  }
  c.dabList([
    [20, 44, 20, P.obsidianCyanEdge], [20, 6, 28, P.magmaOrange],
    [11, 3, 26, P.sulfurBright], [29, 3, 26, P.pumiceTan],
    [28, 3, 12, P.hematiteRed], [13, 6, 15, P.ashPale],
    [25, 6, 25, P.emberCrimson], [15, 3, 28, P.fireMossGold],
  ], 'conchoidal_glass_highlights');
  return c;
}

/** 25. 余烬暗红裂岩 (`biome_wonder`) */
function sculptEmberFissureScoriaRock(opts = {}) {
  const c = createLandformVoxelCollector(52, 36, 48, { ...opts, voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 3, 26, 24, 23, 21, P.scoriaBlack, 'cooling_scoria_field', 'ember_crack', P.emberCrimson);
  // Glowing incandescent cross-fissure magma bed surrounded by four heaved dark basaltic crust blocks
  c.addOctSlab(3, 11, 26, 24, 17, 15, P.emberCrimson, 'incandescent_magma_bed', 'ember_crack', P.magmaOrange);
  c.addBox(24, 11, 10, 28, 13, 38, P.magmaOrange, 'magma_fissure_ns');
  c.addBox(10, 11, 22, 42, 13, 26, P.magmaCore, 'magma_fissure_ew');
  c.addDomeMound(16, 14, 15, 8.0, 9.0, 7.0, P.scoriaBlack, P.basaltColumnDark, 'crust_block_nw');
  c.addDomeMound(36, 16, 15, 8.5, 11.0, 7.5, P.basaltColumnDark, P.basaltColumnMid, 'crust_block_ne');
  c.addDomeMound(16, 13, 33, 8.0, 7.5, 7.0, P.basaltColumnMid, P.ashGrey, 'crust_block_sw');
  c.addDomeMound(36, 14, 33, 7.5, 8.5, 7.0, P.scoriaBlack, P.basaltColumnDark, 'crust_block_se');
  c.dabList([
    [26, 13, 24, P.magmaCore], [36, 27, 15, P.ashPale], [16, 23, 15, P.sulfurCrust],
    [41, 3, 24, P.sulfurBright], [14, 20, 33, P.hematiteRed], [37, 22, 33, P.pumiceTan],
  ], 'incandescent_magma_nodes');
  return c;
}

/** 26. 冷却绳纹熔壳 (`biome_wonder`) */
function sculptCooledRopyPahoehoeCrust(opts = {}) {
  const c = createLandformVoxelCollector(54, 30, 50, { ...opts, voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 3, 27, 25, 25, 23, P.scoriaBlack, 'flow_margin_base', 'ember_crack', P.ashGrey);
  // Overlapping braided ropy pahoehoe lava lobes & glowing cracked pressure tumulus dome
  c.addOctSlab(3, 8, 27, 28, 21, 16, P.basaltColumnDark, 'lower_lava_lobe', 'ropy_lava', P.basaltColumnMid);
  c.addOctSlab(8, 13, 26, 23, 16, 12, P.basaltColumnMid, 'mid_ropy_fold', 'ropy_lava', P.basaltRimLight);
  c.addDomeMound(27, 16, 18, 10, 6.5, 8.5, P.basaltColumnDark, P.obsidianGlint, 'tumulus_pressure_dome');
  c.addBox(25, 19, 16, 29, 23, 21, P.emberCrimson, 'tumulus_fissure_vent');
  c.dabList([
    [27, 23, 18, P.magmaOrange], [26, 23, 19, P.magmaCore],
    [16, 8, 39, P.obsidianJet], [36, 8, 38, P.sulfurCrust],
    [11, 3, 14, P.pumiceTan], [43, 3, 32, P.fireMossOrange], [42, 3, 33, P.fireMossOlive],
    [20, 13, 28, P.ashPale], [33, 13, 27, P.sulfurBright],
  ], 'tumulus_glow_and_glassy_skin');
  return c;
}

/** 27. 火山灰焦枯木 (`flora`) */
function sculptAshCharredSnagTrunk(opts = {}) {
  const c = createLandformVoxelCollector(38, 48, 36, { ...opts, voxelSizeMeters: DSV_FLORA_VOXEL_M });
  c.addOctSlab(0, 3, 19, 18, 15, 14, P.ashGrey, 'tephra_ash_drift', 'sand_ripple', P.ashPale);
  c.addOctSlab(3, 6, 19, 18, 10, 9, P.scoriaBlack, 'charred_root_plate');
  // Jagged lightning-split charred tree bole + pale windward ash drape & smoldering ember hollow
  c.addTaperedSpine(
    [
      { x: 19, y: 5, z: 18, r: 3.8 },
      { x: 18, y: 18, z: 18, r: 3.1 },
      { x: 20, y: 31, z: 18, r: 2.3 },
      { x: 23, y: 42, z: 19, r: 1.2 },
    ],
    P.scoriaBlack,
    P.basaltColumnDark,
    'charred_main_snag'
  );
  c.addTaperedSpine(
    [{ x: 17, y: 23, z: 18, r: 2.0 }, { x: 11, y: 28, z: 17, r: 1.2 }],
    P.basaltColumnDark,
    P.ashPale,
    'broken_west_limb'
  );
  c.addBox(15, 8, 15, 17, 30, 19, P.ashPale, 'windward_ash_coating');
  c.addBox(18, 12, 20, 21, 24, 21, P.emberCrimson, 'smoldering_heart_hollow', 'ember_crack', P.magmaOrange);
  c.dabList([
    [19, 18, 21, P.magmaCore], [13, 6, 21, P.fireMossOrange],
    [14, 6, 22, P.fireMossGold], [25, 6, 21, P.fireMossOlive],
    [27, 6, 14, P.pumiceTan], [11, 6, 14, P.sulfurCrust],
    [23, 6, 23, P.hematiteRed], [15, 6, 23, P.sulfurBright], [22, 6, 12, P.basaltRimLight],
  ], 'smoldering_core_and_pioneer_moss');
  return c;
}

/** 28. 沸腾灰泥泡池 (`biome_wonder`) */
function sculptBubblingAshMudPot(opts = {}) {
  const c = createLandformVoxelCollector(52, 32, 52, { ...opts, voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 3, 26, 26, 23, 23, P.ashGrey, 'sinter_crust_apron', 'sand_ripple', P.pumiceTan);
  c.addBasinPool(
    3,
    11,
    9,
    26,
    26,
    19,
    19,
    3.5,
    P.ashPale,
    P.sulfurCrust,
    P.mudBoilingDark,
    P.mudBubbleGrey,
    'acid_mud_cauldron'
  );
  // Three swelling & bursting geothermal mud-bubble domes inside the boiling mud pool
  c.addDomeMound(22, 11, 24, 4.5, 4.5, 4.5, P.mudBoilingDark, P.mudBubbleGrey, 'mud_bubble_a');
  c.addDomeMound(31, 12, 28, 3.5, 5.5, 3.5, P.mudBubbleGrey, P.ashPale, 'bursting_mud_jet_b');
  c.addDomeMound(25, 10, 32, 3.0, 3.5, 3.0, P.mudBoilingDark, P.sulfurLemon, 'mud_blister_c');
  c.dabList([
    [22, 15, 24, P.magmaOrange], [31, 17, 28, P.sulfurBright],
    [14, 11, 18, P.sulfurLemon], [37, 11, 20, P.hematiteRed],
    [16, 11, 35, P.scoriaBlack], [38, 3, 35, P.basaltColumnMid],
    [12, 3, 33, P.boneSunbleached], [27, 9, 20, P.magmaCore], [17, 3, 15, P.fireMossOlive],
  ], 'geothermal_mud_blisters');
  return c;
}

/** 29. 多孔浮石砾堆 (`prop`) */
function sculptPorousPumiceScreeHeap(opts = {}) {
  const c = createLandformVoxelCollector(38, 30, 38, { ...opts, voxelSizeMeters: DSV_PROP_VOXEL_M });
  c.addOctSlab(0, 3, 19, 19, 16, 16, P.ashGrey, 'tephra_gravel_pad', 'sand_ripple', P.scoriaBlack);
  // Clustered vesicular pale-tan & warm-grey pumice boulders with carved porous pockets
  c.addDomeMound(15, 9, 18, 7.5, 8.5, 7.5, P.pumicePore, P.pumiceTan, 'pumice_boulder_main');
  c.addDomeMound(25, 7, 21, 6.0, 6.5, 6.0, P.ashGrey, P.ashPale, 'pumice_boulder_east');
  c.addDomeMound(18, 16, 19, 5.0, 4.8, 4.8, P.pumiceTan, P.calicheWhite, 'pumice_crown_clast');
  c.addDomeMound(15, 5, 27, 4.2, 3.8, 3.8, P.scoriaBlack, P.basaltColumnMid, 'scoria_bomb_clast');
  c.dabList([
    [18, 23, 19, P.boneSunbleached], [25, 15, 21, P.sulfurCrust], [26, 15, 22, P.sulfurBright],
    [15, 10, 27, P.hematiteRed], [28, 3, 12, P.obsidianJet],
    [10, 3, 11, P.fireMossOlive], [29, 3, 28, P.sandstoneBuff],
  ], 'vesicular_pores_and_sulfur');
  return c;
}

/** 30. 赤铁裸露矿岩 (`prop`) */
function sculptHematiteVeinOutcrop(opts = {}) {
  const c = createLandformVoxelCollector(38, 36, 36, { ...opts, voxelSizeMeters: DSV_PROP_VOXEL_M });
  c.addOctSlab(0, 3, 19, 18, 16, 15, P.redrockCrimson, 'iron_soil_apron', 'sediment_layer', P.scoriaBlack);
  // Dark basaltic host rock split diagonally by gleaming blood-red & steel-grey specular hematite ore ridges
  c.addDomeMound(18, 13, 18, 11, 11, 9, P.basaltColumnDark, P.ironbandDark, 'host_basalt_mass');
  c.addTaperedSpine(
    [
      { x: 11, y: 6, z: 16, r: 4.5 },
      { x: 18, y: 18, z: 18, r: 4.2 },
      { x: 24, y: 29, z: 19, r: 2.6 },
    ],
    P.hematiteRed,
    P.hematiteMetallic,
    'specular_hematite_ore_vein'
  );
  c.addThinMembrane(
    { x: 14, y: 10, z: 18 },
    { x: 27, y: 32, z: 18 },
    () => 2.4,
    P.hematiteMetallic,
    P.basaltRimLight,
    0,
    'metallic_mirror_crest'
  );
  c.addDomeMound(27, 6, 26, 3.8, 3.5, 3.5, P.hematiteRed, P.hematiteMetallic, 'broken_ore_talus');
  c.dabList([
    [25, 32, 18, P.boneSunbleached], [18, 22, 22, P.magmaOrange], [12, 3, 25, P.calicheWhite],
    [13, 14, 24, P.sulfurBright], [27, 9, 26, P.sandstoneOchre],
    [9, 3, 24, P.ashPale], [29, 3, 12, P.fireMossGold],
  ], 'kidney_ore_metallic_glint');
  return c;
}

/** 31. 熔岩坍塌天窗 (`biome_wonder`) */
function sculptLavaCavernCollapsedSkylight(opts = {}) {
  const c = createLandformVoxelCollector(54, 34, 54, { ...opts, voxelSizeMeters: DSV_WONDER_VOXEL_M });
  c.addOctSlab(0, 3, 27, 27, 24, 24, P.scoriaBlack, 'cavern_floor_slab');
  // Collapsed basaltic lava-cavern roof crust surrounding a glowing subterranean magma river pit!
  c.addBasinPool(
    3,
    24,
    8,
    27,
    27,
    21,
    21,
    6.5,
    P.basaltColumnDark,
    P.basaltColumnMid,
    P.emberCrimson,
    P.magmaOrange,
    'collapsed_lava_skylight_wall'
  );
  // White-hot flowing subterranean lava thread at pit floor + overhanging broken basalt rim shelves
  c.addTaperedSpine(
    [{ x: 18, y: 8, z: 24, r: 2.2 }, { x: 27, y: 8, z: 27, r: 2.5 }, { x: 36, y: 8, z: 30, r: 2.0 }],
    P.magmaOrange,
    P.magmaCore,
    'white_hot_lava_thread'
  );
  c.addOctSlab(22, 27, 17, 17, 6.5, 5.5, P.basaltRimLight, 'overhang_lip_nw', 'ropy_lava', P.ashGrey);
  c.addOctSlab(22, 27, 37, 37, 6.5, 5.5, P.ashPale, 'overhang_lip_se', 'ropy_lava', P.basaltColumnMid);
  c.dabList([
    [20, 8, 20, P.obsidianJet], [34, 8, 34, P.pumiceTan],
    [11, 24, 26, P.sulfurBright], [43, 24, 27, P.fireMossOrange], [43, 24, 28, P.fireMossOlive],
  ], 'skylight_rim_crusts');
  return c;
}

/** 32. 火苔玄武岩块 (`flora`) */
function sculptFireMossBasaltBoulder(opts = {}) {
  const c = createLandformVoxelCollector(38, 30, 38, { ...opts, voxelSizeMeters: DSV_FLORA_VOXEL_M });
  c.addOctSlab(0, 3, 19, 19, 15, 15, P.scoriaBlack, 'warm_ash_ground', 'sand_ripple', P.ashGrey);
  // Angular stepped dark basalt boulder warmed by geothermal cracks & carpeted in orange-gold-olive fire moss
  c.addDomeMound(19, 11, 19, 11, 9.5, 10, P.basaltColumnDark, P.basaltColumnMid, 'basalt_core_boulder');
  c.addDomeMound(19, 20, 19, 7.0, 3.8, 6.5, P.fireMossOrange, P.fireMossGold, 'fire_moss_crest');
  c.addDomeMound(12, 13, 24, 5.5, 3.5, 4.5, P.fireMossOlive, P.fireMossGold, 'thermophile_mat_sw');
  c.addDomeMound(26, 12, 14, 5.0, 3.5, 4.5, P.fireMossOrange, P.fireMossGold, 'thermophile_mat_ne');
  c.dabList([
    [19, 24, 19, P.sulfurLemon], [21, 23, 18, P.magmaCore],
    [21, 7, 28, P.emberCrimson], [22, 6, 28, P.magmaOrange],
    [10, 3, 26, P.pumiceTan], [28, 3, 26, P.ashPale], [12, 3, 9, P.sulfurCrust],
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
