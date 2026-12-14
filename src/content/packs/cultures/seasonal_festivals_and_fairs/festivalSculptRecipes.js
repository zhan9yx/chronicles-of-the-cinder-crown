/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/festivalSculptRecipes.js
 * 24 bespoke multi-color 3D V2 micro-voxel seasonal festival, harvest fair, lantern night,
 * and winter solstice interactive market stall & architectural pavilion sculpts for
 * `pack_c8_seasonal_festivals_and_fairs` (`domain: 'cultures'`).
 *
 * Groups across the 365-day calendar:
 * - Season 1 — 春耕百花祭 (6): 春耕彩旗门, 百花巡游车, 祈年风车架, 新茶品茗摊, 踏青秋千架, 彩绘花篮摊
 * - Season 2 — 夏夜河灯与海港夜市 (6): 河灯许愿埠, 夏夜烟火架, 冰镇果饮摊, 街头杂耍台, 面具夜市摊, 篝火舞会圈
 * - Season 3 — 秋收丰年祭与比武会 (6): 丰收麦垛坛, 百味试吃桌, 射箭套圈摊, 新酒开桶台, 南瓜灯笼廊, 力士角力台
 * - Season 4 — 冬至暖炉会与冰雪灯节 (6): 冬至暖炉亭, 冰雕琉璃柱, 热汤施粥棚, 松枝花环门, 雪橇礼盒堆, 迎新铜钟架
 */

import {
  FESTIVAL_BLD_VOXEL_M,
  FESTIVAL_FURN_VOXEL_M,
  FESTIVAL_PALETTE as P,
  FESTIVAL_PROP_VOXEL_M,
  createFestivalVoxelCollector,
} from './festivalVoxelMesher.js';

// ============================================================================
// Season 1: 春耕百花祭 (6 sets)
// ============================================================================

/**
 * 1. 春耕彩旗门 (ArchitecturalBuildingBase, category: 'building')
 * voxelSize = 0.12m, originY = -0.84m (iy=0..6 submerged skirt, iy=7 is y=0.0m).
 * Central clear walkthrough passage: ix=10..26 => 16 * 0.12 = 1.92m (>= 1.6m), iy=7..29 => 2.64m high.
 */
function sculptSpringBuntingGate() {
  const c = createFestivalVoxelCollector(36, 40, 20, {
    voxelSizeMeters: FESTIVAL_BLD_VOXEL_M,
    originY: -0.84,
  });
  // Anti-float submerged stone foundation skirt + ground threshold slab (iy: 0..7)
  c.addBox(3, 0, 4, 33, 7, 16, P.stoneDeep, 'anti_float_skirt', 'ashlar_course', P.stoneMid);
  // Twin dressed ashlar & timber gate piers leaving ix: 10..26 (1.92m) completely open above y=0
  c.addBox(4, 7, 6, 10, 11, 14, P.ashlarLight, 'pier_plinth_w', 'ashlar_course', P.ashlarWarm);
  c.addBox(26, 7, 6, 32, 11, 14, P.ashlarLight, 'pier_plinth_e', 'ashlar_course', P.ashlarWarm);
  c.addBox(5, 11, 7, 9, 29, 13, P.oakWarm, 'timber_pillar_w');
  c.addBox(27, 11, 7, 31, 29, 13, P.oakWarm, 'timber_pillar_e');
  // Carved timber corbel brackets & base moldings on outer pier faces
  c.addBox(4, 26, 8, 5, 29, 12, P.oakDark, 'corbel_outer_w');
  c.addBox(31, 26, 8, 32, 29, 12, P.oakDark, 'corbel_outer_e');
  c.addBox(6, 26, 6, 8, 29, 7, P.oakHoney, 'corbel_front_w');
  c.addBox(28, 26, 6, 30, 29, 7, P.oakHoney, 'corbel_front_e');
  c.addBox(6, 26, 13, 8, 29, 14, P.oakHoney, 'corbel_south_w');
  c.addBox(28, 26, 13, 30, 29, 14, P.oakHoney, 'corbel_south_e');
  // Flower planters flanking piers at ground level
  c.addBox(2, 7, 7, 4, 10, 13, P.oakDark, 'planter_w');
  c.addBox(32, 7, 7, 34, 10, 13, P.oakDark, 'planter_e');
  c.addBox(2, 10, 7, 4, 12, 13, P.leafMeadow, 'planter_foliage_w', 'bunting_checker', P.blossomPink);
  c.addBox(32, 10, 7, 34, 12, 13, P.leafMeadow, 'planter_foliage_e', 'bunting_checker', P.blossomLavender);
  // Crossbeam lintel, stepped spring tile eaves & golden grain-plow crest (iy: 29..39)
  c.addBox(3, 29, 6, 33, 32, 14, P.oakDark, 'arch_lintel_beam');
  c.addBox(2, 32, 5, 34, 34, 15, P.silkEmerald, 'spring_eave_lower', 'canopy_stripe_x', P.silkJade);
  c.addBox(5, 34, 6, 31, 36, 14, P.terracottaTile, 'spring_eave_upper', 'canopy_stripe_x', P.brickWarm);
  c.addBox(10, 36, 7, 26, 37, 13, P.oakDark, 'ridge_saddle_beam');
  c.addBox(14, 37, 8, 22, 39, 12, P.brassGold, 'plow_wheat_crest');
  // Multi-colored silk bunting pennants & side lanterns hanging under lintel (outside clear 2.64m door height)
  c.addBox(10, 27, 9, 14, 29, 11, P.silkCrimson, 'bunting_1');
  c.addBox(14, 28, 9, 18, 29, 11, P.silkSunYellow, 'bunting_2');
  c.addBox(18, 28, 9, 22, 29, 11, P.silkSky, 'bunting_3');
  c.addBox(22, 27, 9, 26, 29, 11, P.silkPlum, 'bunting_4');
  c.addBox(9, 23, 9, 10, 27, 11, P.lanternWarm, 'gate_lantern_w');
  c.addBox(26, 23, 9, 27, 27, 11, P.lanternWarm, 'gate_lantern_e');
  c.dabList([
    [17, 39, 10, P.wheatGold], [18, 39, 10, P.brassBright],
    [7, 16, 13, P.blossomWhite], [7, 20, 13, P.blossomRose], [7, 24, 13, P.leafSprout],
    [29, 16, 13, P.blossomPink], [29, 20, 13, P.blossomRose], [29, 24, 13, P.leafSprout],
    [7, 18, 6, P.blossomPink], [29, 18, 6, P.blossomLavender],
    [9, 25, 11, P.lanternCore], [26, 25, 11, P.lanternCore],
    [2, 31, 5, P.brassGold], [33, 31, 5, P.brassGold],
    [2, 31, 14, P.brassGold], [33, 31, 14, P.brassGold],
  ], 'gate_blossom_garlands');
  return c;
}

/**
 * 2. 百花巡游车 (IsekaiRelicAndGuildArtifactBase, category: 'prop')
 */
function sculptSpringBlossomParadeFloat() {
  const c = createFestivalVoxelCollector(28, 26, 20, {
    voxelSizeMeters: FESTIVAL_PROP_VOXEL_M,
    originY: 0,
  });
  // Four heavy wooden parade wheels grounded at iy=0 + iron axles connecting chassis
  c.addBox(4, 0, 2, 9, 5, 4, P.oakDark, 'wheel_nw');
  c.addBox(19, 0, 2, 24, 5, 4, P.oakDark, 'wheel_ne');
  c.addBox(4, 0, 16, 9, 5, 18, P.oakDark, 'wheel_sw');
  c.addBox(19, 0, 16, 24, 5, 18, P.oakDark, 'wheel_se');
  c.addBox(6, 2, 3, 7, 4, 17, P.ironForged, 'axle_west');
  c.addBox(21, 2, 3, 22, 4, 17, P.ironForged, 'axle_east');
  // Gilded wagon deck & silk-draped parade skirt (iy: 3..8)
  c.addBox(3, 3, 4, 25, 6, 16, P.oakHoney, 'float_deck');
  c.addBox(3, 3, 4, 25, 6, 5, P.silkCrimson, 'skirt_n');
  c.addBox(3, 3, 15, 25, 6, 16, P.silkCrimson, 'skirt_s');
  c.addBox(25, 4, 8, 28, 6, 12, P.oakWarm, 'drawbar_tongue');
  // Tiered floral garden pyramid & blossom arch on deck (iy: 6..23)
  c.addBox(5, 6, 5, 23, 10, 15, P.leafMeadow, 'floral_tier_1');
  c.addBox(7, 10, 6, 21, 14, 14, P.blossomPink, 'floral_tier_2');
  c.addBox(10, 14, 7, 18, 17, 13, P.blossomRose, 'floral_crown');
  // Overhead floral arch & silk ribbons
  c.addBox(12, 10, 5, 15, 21, 7, P.bambooFresh, 'arch_post_n');
  c.addBox(12, 10, 13, 15, 21, 15, P.bambooFresh, 'arch_post_s');
  c.addBox(11, 21, 5, 16, 23, 15, P.silkSunYellow, 'arch_floral_crest');
  c.addBox(12, 23, 9, 15, 25, 11, P.lanternWarm, 'arch_crest_finial');
  c.addBox(7, 12, 6, 10, 14, 14, P.silkSky, 'floral_ribbon_w');
  c.addBox(18, 12, 6, 21, 14, 14, P.silkJade, 'floral_ribbon_e');
  return c;
}

/**
 * 3. 祈年风车架 (IsekaiRelicAndGuildArtifactBase, category: 'prop')
 */
function sculptSpringPinwheelPrayerRack() {
  const c = createFestivalVoxelCollector(24, 28, 16, {
    voxelSizeMeters: FESTIVAL_PROP_VOXEL_M,
    originY: 0,
  });
  // Twin stone pedestals & bamboo-timber frame (iy: 0..24)
  c.addBox(3, 0, 4, 8, 3, 12, P.ashlarWarm, 'pedestal_w');
  c.addBox(16, 0, 4, 21, 3, 12, P.ashlarWarm, 'pedestal_e');
  c.addBox(5, 1, 7, 19, 3, 9, P.oakDark, 'tie_sill');
  c.addBox(5, 3, 7, 7, 24, 9, P.oakWarm, 'upright_w');
  c.addBox(17, 3, 7, 19, 24, 9, P.oakWarm, 'upright_e');
  // Three horizontal bamboo rails + pitched auspicious rooflet
  c.addBox(4, 9, 7, 20, 10, 9, P.bambooDry, 'rail_low');
  c.addBox(4, 15, 7, 20, 16, 9, P.bambooDry, 'rail_mid');
  c.addBox(4, 21, 7, 20, 22, 9, P.bambooDry, 'rail_high');
  c.addBox(3, 24, 5, 21, 26, 11, P.silkCrimson, 'prayer_roof_eave');
  // Hanging wooden prayer plaques on lower rail (iy: 6..9)
  c.addBox(8, 6, 8, 10, 9, 9, P.pinePale, 'plaque_1');
  c.addBox(11, 6, 8, 13, 9, 9, P.silkScarlet, 'plaque_2');
  c.addBox(14, 6, 8, 16, 9, 9, P.pinePale, 'plaque_3');
  // Multi-colored four-blade pinwheels mounted along middle & upper rails
  c.addBox(7, 14, 9, 10, 17, 10, P.silkSunYellow, 'pinwheel_a');
  c.addBox(11, 14, 9, 14, 17, 10, P.silkSky, 'pinwheel_b');
  c.addBox(15, 14, 9, 18, 17, 10, P.silkJade, 'pinwheel_c');
  c.addBox(8, 20, 9, 11, 23, 10, P.blossomRose, 'pinwheel_d');
  c.addBox(13, 20, 9, 16, 23, 10, P.silkPlum, 'pinwheel_e');
  c.dabList([
    [8, 15, 10, P.brassBright], [12, 15, 10, P.brassBright], [16, 15, 10, P.brassBright],
    [9, 21, 10, P.brassBright], [14, 21, 10, P.brassBright],
    [12, 26, 8, P.wheatGold], [6, 12, 9, P.leafSprout], [18, 12, 9, P.leafSprout],
  ], 'pinwheel_brass_axles');
  return c;
}

/**
 * 4. 新茶品茗摊 (PlaceableInteriorFurnishingBase, category: 'furnishing', slot: 'counter')
 */
function sculptSpringTeaTastingStall() {
  const c = createFestivalVoxelCollector(26, 26, 20, {
    voxelSizeMeters: FESTIVAL_FURN_VOXEL_M,
    originY: 0,
  });
  // Slatted timber floor deck & bamboo-paneled tea counter (iy: 0..11)
  c.addBox(2, 0, 2, 24, 1, 18, P.oakDark, 'stall_floor_mat');
  c.addBox(3, 1, 9, 23, 10, 15, P.bambooFresh, 'tea_counter_front', 'canopy_stripe_x', P.bambooDry);
  c.addBox(2, 10, 8, 24, 11, 16, P.oakWarm, 'tea_counter_top');
  // Four corner bamboo poles & jade-ivory striped spring awning (iy: 1..24)
  c.addBox(3, 1, 3, 5, 21, 5, P.oakWarm, 'pole_nw');
  c.addBox(21, 1, 3, 23, 21, 5, P.oakWarm, 'pole_ne');
  c.addBox(3, 1, 15, 5, 21, 17, P.oakWarm, 'pole_sw');
  c.addBox(21, 1, 15, 23, 21, 17, P.oakWarm, 'pole_se');
  c.addBox(2, 21, 2, 24, 23, 18, P.silkJade, 'tea_awning_lower', 'canopy_stripe_x', P.linenIvory);
  c.addBox(5, 23, 5, 21, 25, 15, P.silkEmerald, 'tea_awning_crest');
  // Clay charcoal tea stove, celadon kettle, bamboo leaf trays & white tasting cups on counter
  c.addBox(5, 11, 10, 8, 14, 13, P.terracottaTile, 'clay_tea_stove');
  c.addBox(5, 14, 10, 8, 17, 13, P.celadonGlaze, 'celadon_kettle');
  c.addBox(10, 11, 10, 16, 12, 14, P.wickerTan, 'new_leaf_tray');
  c.addBox(11, 12, 11, 15, 13, 13, P.teaJade, 'fresh_tea_buds', 'bunting_checker', P.leafSprout);
  c.addBox(18, 11, 10, 22, 15, 13, P.porcelainWhite, 'blossom_vase');
  // Rear tea-jar shelf
  c.addBox(5, 1, 3, 21, 12, 6, P.oakHoney, 'rear_tea_cabinet');
  c.dabList([
    [6, 12, 13, P.flameOrange], [6, 17, 11, P.brassGold],
    [11, 11, 15, P.porcelainWhite], [13, 11, 15, P.teaAmber], [15, 11, 15, P.porcelainWhite],
    [19, 15, 11, P.blossomPink], [19, 16, 11, P.blossomRose],
    [9, 12, 5, P.celadonGlaze], [14, 12, 5, P.silkCrimson],
  ], 'steeping_cups_and_peach_twig');
  return c;
}

/**
 * 5. 踏青秋千架 (PlaceableInteriorFurnishingBase, category: 'furnishing', slot: 'bed_rest')
 */
function sculptSpringOutingSwing() {
  const c = createFestivalVoxelCollector(26, 28, 18, {
    voxelSizeMeters: FESTIVAL_FURN_VOXEL_M,
    originY: 0,
  });
  // Meadow flower-bordered stone & timber ground frame (iy: 0..2)
  c.addBox(2, 0, 3, 24, 1, 15, P.leafMeadow, 'meadow_turf_pad', 'bunting_checker', P.leafSprout);
  c.addBox(3, 1, 4, 8, 3, 14, P.ashlarWarm, 'anchor_stone_w');
  c.addBox(18, 1, 4, 23, 3, 14, P.ashlarWarm, 'anchor_stone_e');
  // Twin timber A-frame uprights & carved wisteria crossbeam (iy: 3..26)
  c.addBox(4, 3, 7, 7, 24, 11, P.oakWarm, 'swing_pillar_w');
  c.addBox(19, 3, 7, 22, 24, 11, P.oakWarm, 'swing_pillar_e');
  c.addBox(3, 24, 6, 23, 26, 12, P.oakDark, 'swing_headbeam');
  c.addBox(5, 26, 7, 21, 27, 11, P.leafDeep, 'canopy_vine_crest', 'bunting_checker', P.blossomPink);
  // Continuous vertical hemp ropes descending from crossbeam (iy: 8..24) into suspended floral seat!
  c.addBox(9, 8, 8, 10, 24, 10, P.hempRope, 'swing_rope_w');
  c.addBox(16, 8, 8, 17, 24, 10, P.hempRope, 'swing_rope_e');
  c.addBox(8, 7, 7, 18, 9, 11, P.oakHoney, 'suspended_swing_plank');
  c.addBox(9, 9, 8, 17, 10, 10, P.silkCoral, 'floral_seat_cushion', 'canopy_stripe_x', P.linenIvory);
  // Cascading wisteria & spring blossoms wrapping pillars
  c.dabList([
    [9, 14, 10, P.blossomPink], [9, 18, 10, P.leafSprout],
    [16, 14, 10, P.blossomLavender], [16, 18, 10, P.leafSprout],
    [11, 24, 12, P.blossomLavender], [14, 24, 12, P.blossomRose],
    [5, 24, 12, P.lanternWarm], [20, 24, 12, P.lanternWarm],
    [10, 1, 12, P.silkSunYellow], [15, 1, 5, P.blossomWhite], [6, 10, 11, P.brassGold],
  ], 'wisteria_and_ribbons');
  return c;
}

/**
 * 6. 彩绘花篮摊 (PlaceableInteriorFurnishingBase, category: 'furnishing', slot: 'display_shelf')
 */
function sculptSpringFlowerBasketStall() {
  const c = createFestivalVoxelCollector(26, 25, 20, {
    voxelSizeMeters: FESTIVAL_FURN_VOXEL_M,
    originY: 0,
  });
  // Timber base & 3-stepped floral display bench (iy: 0..12)
  c.addBox(2, 0, 3, 24, 2, 17, P.oakDark, 'stall_plinth');
  c.addBox(3, 2, 12, 23, 5, 16, P.oakHoney, 'step_tier_low');
  c.addBox(3, 2, 8, 23, 8, 12, P.oakWarm, 'step_tier_mid');
  c.addBox(3, 2, 4, 23, 11, 8, P.oakHoney, 'step_tier_high');
  // Canopy posts & coral-peach striped spring awning (iy: 2..24)
  c.addBox(3, 2, 4, 5, 21, 6, P.oakDark, 'post_nw');
  c.addBox(21, 2, 4, 23, 21, 6, P.oakDark, 'post_ne');
  c.addBox(3, 2, 15, 5, 19, 17, P.oakDark, 'post_sw');
  c.addBox(21, 2, 15, 23, 19, 17, P.oakDark, 'post_se');
  c.addBox(2, 19, 3, 24, 22, 18, P.silkCoral, 'floral_awning', 'canopy_stripe_x', P.linenIvory);
  // Painted wicker flower baskets brimming with multi-color bouquets across all 3 tiers
  c.addBox(5, 5, 13, 10, 8, 16, P.wickerTan, 'basket_low_1', 'canopy_stripe_x', P.silkJade);
  c.addBox(5, 8, 13, 10, 10, 16, P.blossomRose, 'bouquet_low_1', 'bunting_checker', P.blossomWhite);
  c.addBox(12, 5, 13, 17, 8, 16, P.wickerTan, 'basket_low_2', 'canopy_stripe_x', P.silkSky);
  c.addBox(12, 8, 13, 17, 10, 16, P.silkSunYellow, 'bouquet_low_2', 'bunting_checker', P.leafSprout);
  c.addBox(6, 8, 9, 12, 11, 12, P.wickerTan, 'basket_mid_1');
  c.addBox(6, 11, 9, 12, 13, 12, P.blossomLavender, 'bouquet_mid_1', 'bunting_checker', P.blossomPink);
  c.addBox(14, 8, 9, 20, 11, 12, P.wickerTan, 'basket_mid_2');
  c.addBox(14, 11, 9, 20, 13, 12, P.blossomPink, 'bouquet_mid_2', 'bunting_checker', P.silkSunYellow);
  c.addBox(8, 11, 5, 18, 15, 8, P.leafMeadow, 'top_garland_trough', 'bunting_checker', P.blossomRose);
  c.dabList([
    [18, 5, 14, P.silkCrimson], [18, 6, 14, P.brassBright],
    [12, 22, 10, P.blossomWhite], [4, 18, 17, P.lanternWarm], [22, 18, 17, P.lanternWarm],
  ], 'ribbon_spools_and_lanterns');
  return c;
}

// ============================================================================
// Season 2: 夏夜河灯与海港夜市 (6 sets)
// ============================================================================

/**
 * 7. 河灯许愿埠 (ArchitecturalBuildingBase, category: 'building')
 * voxelSize = 0.12m, originY = -0.84m (iy=0..6 submerged pier pilings, iy=7 is y=0.0m).
 * Clear central walkthrough lane: ix=8..26 => 18 * 0.12 = 2.16m (>= 1.6m), iy=9..29 => 2.40m high.
 */
function sculptSummerLanternPier() {
  const c = createFestivalVoxelCollector(34, 38, 30, {
    voxelSizeMeters: FESTIVAL_BLD_VOXEL_M,
    originY: -0.84,
  });
  // Anti-float submerged waterside stone pier pilings & water-edge apron (iy: 0..7)
  c.addBox(4, 0, 3, 30, 7, 27, P.stoneDeep, 'submerged_pier_skirt', 'ashlar_course', P.slateBlue);
  // Walkable teak plank pier deck (iy: 7..9) & stepped front water-release landing (+Z)
  c.addBox(4, 7, 3, 30, 9, 22, P.teakRich, 'pier_teak_deck', 'wood_plank', P.oakWarm);
  c.addBox(8, 6, 22, 26, 8, 25, P.ashlarWarm, 'water_step_upper');
  c.addBox(8, 5, 25, 26, 7, 27, P.iceDeepBlue, 'river_water_apron', 'ice_facet', P.iceAzure);
  // Four corner pavilion columns + carved stone bases + side balustrades leaving ix=8..26 (2.16m) wide open!
  c.addBox(5, 9, 5, 8, 11, 8, P.ashlarLight, 'pier_base_nw');
  c.addBox(26, 9, 5, 29, 11, 8, P.ashlarLight, 'pier_base_ne');
  c.addBox(5, 9, 17, 8, 11, 20, P.ashlarLight, 'pier_base_sw');
  c.addBox(26, 9, 17, 29, 11, 20, P.ashlarLight, 'pier_base_se');
  c.addBox(5, 11, 5, 8, 29, 8, P.oakDark, 'pier_col_nw');
  c.addBox(26, 11, 5, 29, 29, 8, P.oakDark, 'pier_col_ne');
  c.addBox(5, 11, 17, 8, 29, 20, P.oakDark, 'pier_col_sw');
  c.addBox(26, 11, 17, 29, 29, 20, P.oakDark, 'pier_col_se');
  c.addBox(5, 9, 8, 7, 13, 17, P.oakHoney, 'side_rail_w', 'canopy_stripe_z', P.oakWarm);
  c.addBox(27, 9, 8, 29, 13, 17, P.oakHoney, 'side_rail_e', 'canopy_stripe_z', P.oakWarm);
  // Side lantern preparation stands tucked against railings
  c.addBox(5, 13, 11, 7, 15, 14, P.lotusPinkGlow, 'rail_lotus_tray_w');
  c.addBox(27, 13, 11, 29, 15, 14, P.lotusPinkGlow, 'rail_lotus_tray_e');
  // Double-eave summer night pavilion roof (iy: 29..37)
  c.addBox(4, 28, 4, 30, 29, 21, P.oakWarm, 'pier_eave_collar_beam');
  c.addBox(3, 29, 3, 31, 31, 22, P.slateBlue, 'pier_eave_lower', 'canopy_stripe_x', P.celadonGlaze);
  c.addBox(7, 31, 6, 27, 34, 19, P.slateDark, 'pier_eave_mid');
  c.addBox(12, 34, 10, 22, 37, 15, P.brassGold, 'pier_ridge_finial');
  // Hanging river-wish lanterns at corners + floating pink/gold lotus lanterns on water apron
  c.addBox(8, 25, 19, 10, 28, 21, P.lanternWarm, 'eave_lantern_sw');
  c.addBox(24, 25, 19, 26, 28, 21, P.lanternWarm, 'eave_lantern_se');
  c.addBox(8, 25, 4, 10, 28, 6, P.lanternWarm, 'eave_lantern_nw');
  c.addBox(24, 25, 4, 26, 28, 6, P.lanternWarm, 'eave_lantern_ne');
  c.addBox(11, 7, 25, 14, 9, 27, P.lotusPinkGlow, 'floating_lotus_1');
  c.addBox(20, 7, 25, 23, 9, 27, P.lotusPinkGlow, 'floating_lotus_2');
  c.dabList([
    [12, 9, 26, P.lanternCore], [21, 9, 26, P.lanternCore],
    [6, 13, 10, P.silkCrimson], [28, 13, 10, P.silkSky],
    [6, 15, 12, P.lanternCore], [28, 15, 12, P.lanternCore],
    [9, 26, 21, P.silkScarlet], [25, 26, 21, P.silkScarlet],
    [3, 31, 3, P.brassBright], [30, 31, 3, P.brassBright],
    [3, 31, 21, P.brassBright], [30, 31, 21, P.brassBright],
  ], 'lotus_flames_and_wish_tags');
  return c;
}

/**
 * 8. 夏夜烟火架 (IsekaiRelicAndGuildArtifactBase, category: 'prop')
 */
function sculptSummerFireworkMortarRack() {
  const c = createFestivalVoxelCollector(24, 24, 18, {
    voxelSizeMeters: FESTIVAL_PROP_VOXEL_M,
    originY: 0,
  });
  // Fireproof slate blast pad & iron-braced oak cradle (iy: 0..6)
  c.addBox(2, 0, 3, 22, 2, 15, P.slateDark, 'fireproof_slate_base', 'ashlar_course', P.slateBlue);
  c.addBox(3, 2, 5, 6, 14, 13, P.oakDark, 'rack_cheek_w');
  c.addBox(18, 2, 5, 21, 14, 13, P.oakDark, 'rack_cheek_e');
  c.addBox(6, 3, 6, 18, 5, 12, P.ironForged, 'mortar_cross_bed');
  c.addBox(5, 10, 6, 19, 12, 12, P.brassGold, 'upper_guide_collar');
  // Two rows of crimson-lacquered copper & bamboo launch barrels (iy: 5..21)
  c.addBox(7, 5, 7, 9, 19, 9, P.silkCrimson, 'mortar_barrel_1');
  c.addBox(11, 5, 7, 13, 21, 9, P.copperRed, 'mortar_barrel_2');
  c.addBox(15, 5, 7, 17, 19, 9, P.silkCrimson, 'mortar_barrel_3');
  c.addBox(8, 5, 10, 10, 17, 12, P.bambooDry, 'mortar_barrel_4');
  c.addBox(14, 5, 10, 16, 17, 12, P.bambooDry, 'mortar_barrel_5');
  // Side wooden powder-shell crate & glowing ignition punk stand
  c.addBox(4, 2, 12, 10, 6, 15, P.oakWarm, 'shell_supply_box', 'wood_plank', P.oakHoney);
  c.addBox(15, 2, 12, 18, 7, 14, P.steelGrey, 'ignition_bucket');
  c.dabList([
    [8, 19, 8, P.silkSunYellow], [12, 21, 8, P.lanternCore], [16, 19, 8, P.silkSky],
    [9, 17, 11, P.silkJade], [15, 17, 11, P.silkPlum],
    [16, 7, 13, P.flameOrange], [7, 6, 13, P.brassBright], [12, 11, 12, P.hempRope],
  ], 'fuse_cords_and_star_caps');
  return c;
}

/**
 * 9. 冰镇果饮摊 (PlaceableInteriorFurnishingBase, category: 'furnishing', slot: 'counter')
 */
function sculptSummerIcedFruitStall() {
  const c = createFestivalVoxelCollector(26, 26, 20, {
    voxelSizeMeters: FESTIVAL_FURN_VOXEL_M,
    originY: 0,
  });
  // Harbour boardwalk base & whitewashed azure counter (iy: 0..11)
  c.addBox(2, 0, 2, 24, 1, 18, P.pinePale, 'boardwalk_deck', 'wood_plank', P.oakHoney);
  c.addBox(3, 1, 9, 23, 10, 15, P.silkAzure, 'cooler_counter_body', 'canopy_stripe_x', P.porcelainWhite);
  c.addBox(2, 10, 8, 24, 11, 16, P.pinePale, 'counter_bar_top');
  // Four posts & sky-blue / sun-yellow harbor market canopy (iy: 1..25)
  c.addBox(3, 1, 3, 5, 21, 5, P.oakHoney, 'post_nw');
  c.addBox(21, 1, 3, 23, 21, 5, P.oakHoney, 'post_ne');
  c.addBox(3, 1, 15, 5, 21, 17, P.oakHoney, 'post_sw');
  c.addBox(21, 1, 15, 23, 21, 17, P.oakHoney, 'post_se');
  c.addBox(2, 21, 2, 24, 23, 18, P.silkSky, 'summer_canopy', 'canopy_stripe_x', P.linenIvory);
  c.addBox(6, 23, 5, 20, 25, 15, P.silkSunYellow, 'canopy_top_cap');
  // Crushed-ice cedar trough + ruby berry & golden citrus glass jars + sliced melon tray
  c.addBox(4, 11, 10, 13, 13, 14, P.oakWarm, 'ice_trough_frame');
  c.addBox(5, 13, 11, 12, 14, 13, P.iceCrystal, 'crushed_ice_bed', 'ice_facet', P.iceAzure);
  c.addBox(14, 11, 10, 17, 17, 13, P.juiceRuby, 'berry_punch_jar');
  c.addBox(18, 11, 10, 21, 17, 13, P.juiceCitrus, 'citrus_cooler_jar');
  c.addBox(6, 1, 3, 20, 11, 6, P.oakWarm, 'back_fruit_crate_rack');
  c.dabList([
    [15, 17, 11, P.porcelainWhite], [19, 17, 11, P.porcelainWhite],
    [7, 14, 12, P.silkCrimson], [9, 14, 12, P.leafSprout], [11, 14, 12, P.silkSunYellow],
    [15, 12, 13, P.brassGold], [19, 12, 13, P.brassGold],
    [10, 11, 5, P.pumpkinOrange], [15, 11, 5, P.silkJade],
  ], 'chilled_melon_and_taps');
  return c;
}

/**
 * 10. 街头杂耍台 (PlaceableInteriorFurnishingBase, category: 'furnishing', slot: 'decor')
 */
function sculptSummerJugglingStage() {
  const c = createFestivalVoxelCollector(28, 22, 26, {
    voxelSizeMeters: FESTIVAL_FURN_VOXEL_M,
    originY: 0,
  });
  // Octagonal timber stage platform & festive patterned carpet (iy: 0..5)
  c.addOctSlab(0, 3, 14, 13, 12, 11, P.oakDark, 'stage_subframe', 'wood_plank', P.oakWarm);
  c.addOctSlab(3, 4, 14, 13, 11, 10, P.oakHoney, 'stage_rim_deck');
  c.addOctSlab(4, 5, 14, 13, 9, 8, P.silkCrimson, 'stage_show_carpet', 'bunting_checker', P.silkSunYellow);
  // Front entry step (+Z)
  c.addBox(10, 0, 23, 18, 2, 25, P.oakWarm, 'front_step');
  // Two rear banner & lantern poles framing performer backdrop (-Z, iy: 3..21)
  c.addBox(5, 3, 4, 7, 20, 6, P.oakDark, 'stage_mast_w');
  c.addBox(21, 3, 4, 23, 20, 6, P.oakDark, 'stage_mast_e');
  c.addBox(7, 17, 4, 21, 19, 6, P.silkViolet, 'backdrop_valance', 'canopy_stripe_x', P.silkSaffron);
  c.addBox(5, 20, 4, 7, 22, 6, P.lanternWarm, 'mast_lantern_w');
  c.addBox(21, 20, 4, 23, 22, 6, P.lanternWarm, 'mast_lantern_e');
  // Acrobat prop trunk, stacked balancing cubes, juggling clubs & brass coin bowl on stage
  c.addBox(7, 5, 7, 12, 9, 10, P.teakRich, 'acrobat_prop_trunk');
  c.addBox(17, 5, 8, 20, 8, 11, P.silkAzure, 'balance_box_low');
  c.addBox(18, 8, 9, 20, 11, 11, P.silkJade, 'balance_box_high');
  c.addBox(13, 5, 19, 15, 7, 21, P.brassGold, 'coin_tip_basin');
  c.dabList([
    [9, 9, 8, P.brassBright], [10, 9, 9, P.silkSky], [11, 9, 8, P.silkCoral],
    [14, 7, 20, P.brassBright], [6, 21, 6, P.lanternCore], [22, 21, 6, P.lanternCore],
    [14, 5, 13, P.porcelainWhite],
  ], 'juggling_pins_and_tips');
  return c;
}

/**
 * 11. 面具夜市摊 (PlaceableInteriorFurnishingBase, category: 'furnishing', slot: 'display_shelf')
 */
function sculptSummerMaskBazaarStall() {
  const c = createFestivalVoxelCollector(26, 26, 18, {
    voxelSizeMeters: FESTIVAL_FURN_VOXEL_M,
    originY: 0,
  });
  // Dark teak night-market stall base, counter & tall mask display pegboard (iy: 0..24)
  c.addBox(2, 0, 2, 24, 1, 16, P.teakRich, 'bazaar_base');
  c.addBox(3, 1, 10, 23, 9, 15, P.oakDark, 'velvet_counter_base');
  c.addBox(3, 9, 10, 23, 10, 15, P.silkViolet, 'velvet_counter_cloth', 'canopy_stripe_x', P.silkPlum);
  c.addBox(3, 1, 3, 23, 20, 5, P.oakWarm, 'mask_backboard', 'wood_plank', P.teakRich);
  // Night-market violet & gold canopy + hanging paper lanterns
  c.addBox(3, 1, 14, 5, 21, 16, P.oakDark, 'front_post_w');
  c.addBox(21, 1, 14, 23, 21, 16, P.oakDark, 'front_post_e');
  c.addBox(2, 20, 2, 24, 23, 17, P.silkPlum, 'night_canopy', 'canopy_stripe_x', P.silkSaffron);
  c.addBox(5, 17, 15, 7, 20, 17, P.lanternWarm, 'bazaar_lantern_w');
  c.addBox(19, 17, 15, 21, 20, 17, P.lanternWarm, 'bazaar_lantern_e');
  // Rows of colorful painted festival masks mounted on backboard & counter stands
  c.addBox(6, 14, 5, 9, 18, 6, P.porcelainWhite, 'fox_mask_white');
  c.addBox(11, 14, 5, 15, 18, 6, P.silkAzure, 'tide_mask_azure');
  c.addBox(17, 14, 5, 20, 18, 6, P.brassGold, 'sun_mask_gold');
  c.addBox(7, 9, 5, 10, 13, 6, P.silkJade, 'forest_mask_jade');
  c.addBox(16, 9, 5, 19, 13, 6, P.silkCrimson, 'flame_mask_crimson');
  c.addBox(8, 10, 11, 11, 13, 13, P.lotusPinkGlow, 'counter_mask_pink');
  c.addBox(15, 10, 11, 18, 13, 13, P.veinsilver, 'counter_mask_silver');
  c.dabList([
    [7, 16, 6, P.silkCrimson], [13, 16, 6, P.brassBright], [18, 16, 6, P.silkScarlet],
    [6, 18, 16, P.lanternCore], [20, 18, 16, P.lanternCore],
  ], 'painted_mask_eyes');
  return c;
}

/**
 * 12. 篝火舞会圈 (PlaceableInteriorFurnishingBase, category: 'furnishing', slot: 'cooking_hearth')
 */
function sculptSummerBonfireDanceArena() {
  const c = createFestivalVoxelCollector(28, 22, 28, {
    voxelSizeMeters: FESTIVAL_FURN_VOXEL_M,
    originY: 0,
  });
  // Octagonal cobblestone festival plaza pad (iy: 0..2)
  c.addOctSlab(0, 1, 14, 14, 13, 13, P.stoneDeep, 'plaza_foundation', 'ashlar_course', P.stoneMid);
  c.addOctSlab(1, 2, 14, 14, 12, 12, P.ashlarWarm, 'dance_cobble_floor', 'bunting_checker', P.terracottaTile);
  // Four perimeter lantern & ribbon posts on cardinal edges (iy: 2..16)
  c.addBox(3, 2, 13, 5, 15, 15, P.oakWarm, 'dance_post_w');
  c.addBox(23, 2, 13, 25, 15, 15, P.oakWarm, 'dance_post_e');
  c.addBox(13, 2, 3, 15, 15, 5, P.oakWarm, 'dance_post_n');
  c.addBox(13, 2, 23, 15, 15, 25, P.oakWarm, 'dance_post_s');
  // Central stone firepit kerb, stacked oak logs & roaring multi-stage bonfire (iy: 2..19)
  c.addOctSlab(2, 5, 14, 14, 5, 5, P.stoneMid, 'firepit_stone_kerb');
  c.addOctSlab(3, 6, 14, 14, 4, 4, P.coalBlack, 'ember_bed', 'ember_spark', P.emberRed);
  c.addBox(11, 6, 12, 17, 9, 16, P.oakDark, 'crisscross_firewood');
  c.addBox(12, 9, 12, 16, 14, 16, P.flameOrange, 'bonfire_lower_flame', 'ember_spark', P.emberRed);
  c.addBox(13, 14, 13, 15, 18, 15, P.lanternWarm, 'bonfire_upper_flame');
  c.addBox(13, 18, 13, 14, 20, 14, P.lanternCore, 'bonfire_crest_spark');
  c.dabList([
    [4, 15, 14, P.lanternWarm], [24, 15, 14, P.lanternWarm],
    [14, 15, 4, P.lanternWarm], [14, 15, 24, P.lanternWarm],
    [4, 12, 14, P.silkCrimson], [24, 12, 14, P.silkSky],
    [14, 12, 4, P.silkJade], [14, 12, 24, P.silkSunYellow],
  ], 'post_lanterns_and_ribbons');
  return c;
}

// ============================================================================
// Season 3: 秋收丰年祭与比武会 (6 sets)
// ============================================================================

/**
 * 13. 丰收麦垛坛 (IsekaiRelicAndGuildArtifactBase, category: 'prop')
 */
function sculptAutumnHarvestSheafAltar() {
  const c = createFestivalVoxelCollector(26, 26, 26, {
    voxelSizeMeters: FESTIVAL_PROP_VOXEL_M,
    originY: 0,
  });
  // Two-stepped dressed ashlar harvest altar platform (iy: 0..5)
  c.addOctSlab(0, 2, 13, 13, 11, 11, P.stoneMid, 'altar_step_low');
  c.addOctSlab(2, 5, 13, 13, 9, 9, P.ashlarLight, 'altar_step_high');
  c.addOctSlab(5, 6, 13, 13, 8, 8, P.silkCrimson, 'harvest_altar_cloth');
  // Towering bound golden wheat sheaves & crimson sash belt (iy: 6..23)
  c.addOctSlab(6, 13, 13, 13, 6, 6, P.wheatGold, 'sheaf_base_stack');
  c.addOctSlab(13, 15, 13, 13, 5, 5, P.silkCrimson, 'crimson_sheaf_girdle');
  c.addOctSlab(15, 20, 13, 13, 4, 4, P.wheatStraw, 'sheaf_upper_crown');
  c.addBox(12, 20, 12, 14, 24, 14, P.brassBright, 'sun_ear_finial');
  // Pumpkins, apple baskets & grape offerings around the altar deck
  c.addBox(6, 6, 17, 10, 9, 20, P.pumpkinOrange, 'offering_pumpkin_sw');
  c.addBox(16, 6, 17, 20, 9, 20, P.pumpkinDeep, 'offering_pumpkin_se');
  c.addBox(6, 6, 6, 9, 9, 9, P.wickerTan, 'apple_basket_nw');
  c.addBox(17, 6, 6, 20, 9, 9, P.wickerTan, 'grape_basket_ne');
  c.addBox(6, 9, 6, 9, 10, 9, P.berryHolly, 'apple_pile_nw');
  c.addBox(17, 9, 6, 20, 10, 9, P.silkViolet, 'grape_pile_ne');
  return c;
}

/**
 * 14. 百味试吃桌 (PlaceableInteriorFurnishingBase, category: 'furnishing', slot: 'dining_table')
 */
function sculptAutumnTastingBanquetTable() {
  const c = createFestivalVoxelCollector(28, 18, 20, {
    voxelSizeMeters: FESTIVAL_FURN_VOXEL_M,
    originY: 0,
  });
  // Ground runner mat, oak trestle legs, side tasting benches & long banquet tabletop (iy: 0..10)
  c.addBox(2, 0, 2, 26, 1, 18, P.stoneMid, 'banquet_floor_runner');
  c.addBox(4, 1, 3, 24, 5, 5, P.oakWarm, 'bench_north');
  c.addBox(4, 1, 15, 24, 5, 17, P.oakWarm, 'bench_south');
  c.addBox(5, 1, 7, 8, 9, 13, P.oakDark, 'trestle_leg_w');
  c.addBox(20, 1, 7, 23, 9, 13, P.oakDark, 'trestle_leg_e');
  c.addBox(3, 9, 6, 25, 10, 14, P.oakHoney, 'banquet_plank_top', 'wood_plank', P.oakWarm);
  c.addBox(4, 10, 8, 24, 11, 12, P.linenIvory, 'embroidered_runner', 'canopy_stripe_x', P.silkSaffron);
  // Array of harvest tasting dishes: roast fowl, cheese block, pumpkin tureen, rye loaf & cider jug
  c.addBox(5, 11, 8, 9, 14, 12, P.copperRed, 'roast_fowl_platter');
  c.addBox(10, 11, 8, 13, 14, 11, P.silkSunYellow, 'aged_cheese_round');
  c.addBox(14, 11, 8, 18, 15, 12, P.pumpkinOrange, 'pumpkin_soup_tureen');
  c.addBox(19, 11, 9, 22, 13, 12, P.oakWarm, 'hearth_bread_loaf');
  c.addBox(22, 11, 7, 24, 16, 9, P.aleAmber, 'cider_jar');
  c.dabList([
    [16, 15, 10, P.porridgeCream], [7, 14, 10, P.brassBright],
    [11, 14, 9, P.silkCrimson], [6, 10, 13, P.porcelainWhite],
    [12, 10, 13, P.celadonGlaze], [18, 10, 13, P.porcelainWhite],
    [12, 11, 7, P.leafMeadow], [20, 13, 10, P.wheatGold],
  ], 'tasting_plates_and_garnish');
  return c;
}

/**
 * 15. 射箭套圈摊 (PlaceableInteriorFurnishingBase, category: 'furnishing', slot: 'counter')
 */
function sculptAutumnArcheryHoopStall() {
  const c = createFestivalVoxelCollector(26, 25, 22, {
    voxelSizeMeters: FESTIVAL_FURN_VOXEL_M,
    originY: 0,
  });
  // Timber game lane floor, front toss/bow counter & rear target/prize wall (iy: 0..23)
  c.addBox(2, 0, 2, 24, 1, 20, P.oakDark, 'lane_deck_floor');
  c.addBox(3, 1, 15, 23, 9, 19, P.oakHoney, 'throw_line_counter', 'canopy_stripe_x', P.silkSaffron);
  c.addBox(3, 1, 3, 23, 20, 5, P.oakWarm, 'target_back_wall', 'wood_plank', P.oakDark);
  // Corner posts & autumn saffron-crimson striped canopy
  c.addBox(3, 1, 17, 5, 20, 19, P.oakDark, 'front_pole_w');
  c.addBox(21, 1, 17, 23, 20, 19, P.oakDark, 'front_pole_e');
  c.addBox(2, 20, 2, 24, 23, 20, P.silkSaffron, 'game_awning', 'canopy_stripe_x', P.silkCrimson);
  // Two colorful square-stepped archery bullseye boards on rear wall (-Z)
  c.addBox(5, 11, 5, 11, 17, 6, P.linenIvory, 'target_board_w');
  c.addBox(6, 12, 6, 10, 16, 7, P.silkAzure, 'target_inner_w');
  c.addBox(15, 11, 5, 21, 17, 6, P.linenIvory, 'target_board_e');
  c.addBox(16, 12, 6, 20, 16, 7, P.silkCrimson, 'target_inner_e');
  // Prize peg shelf in middle + rattan toss hoops & quiver of arrows on front counter
  c.addBox(5, 1, 6, 21, 7, 9, P.oakHoney, 'prize_peg_stand');
  c.addBox(6, 9, 16, 9, 14, 18, P.terracottaTile, 'arrow_quiver');
  c.addBox(14, 9, 16, 20, 11, 18, P.wickerTan, 'rattan_toss_hoops', 'canopy_stripe_x', P.bambooDry);
  c.dabList([
    [8, 14, 7, P.silkSunYellow], [18, 14, 7, P.silkSunYellow],
    [8, 7, 7, P.silkJade], [13, 7, 7, P.brassBright], [18, 7, 7, P.silkPlum],
    [7, 14, 17, P.porcelainWhite], [8, 14, 17, P.silkScarlet],
  ], 'bullseyes_prizes_fletching');
  return c;
}

/**
 * 16. 新酒开桶台 (PlaceableInteriorFurnishingBase, category: 'furnishing', slot: 'counter')
 */
function sculptAutumnNewCaskTappingBar() {
  const c = createFestivalVoxelCollector(26, 24, 20, {
    voxelSizeMeters: FESTIVAL_FURN_VOXEL_M,
    originY: 0,
  });
  // Heavy timber skid platform, front serving bar & elevated rear barrel cradle (iy: 0..10)
  c.addBox(2, 0, 2, 24, 2, 18, P.oakDark, 'bar_foundation_skid');
  c.addBox(3, 2, 12, 23, 10, 16, P.oakWarm, 'tapping_bar_front', 'wood_plank', P.oakHoney);
  c.addBox(2, 10, 11, 24, 11, 17, P.pinePale, 'bar_oak_countertop');
  c.addBox(4, 2, 4, 22, 8, 10, P.oakDark, 'rear_cask_cradle');
  // Two hefty brass-banded harvest oak casks on cradle (iy: 8..18)
  c.addBox(5, 8, 4, 12, 17, 11, P.oakHoney, 'harvest_cask_w', 'canopy_stripe_z', P.brassGold);
  c.addBox(14, 8, 4, 21, 17, 11, P.oakHoney, 'harvest_cask_e', 'canopy_stripe_z', P.copperRed);
  // Overhead hop-vine timber sign beam (iy: 2..22)
  c.addBox(3, 2, 4, 5, 20, 6, P.oakDark, 'sign_post_w');
  c.addBox(21, 2, 4, 23, 20, 6, P.oakDark, 'sign_post_e');
  c.addBox(3, 20, 3, 23, 23, 7, P.slateDark, 'vintage_signboard');
  // Wooden tapping mallet, brass spigots & foamy amber ale mugs on counter
  c.addBox(6, 11, 13, 9, 14, 15, P.aleAmber, 'foam_mug_1');
  c.addBox(10, 11, 13, 13, 14, 15, P.aleAmber, 'foam_mug_2');
  c.addBox(16, 11, 13, 20, 13, 15, P.oakDark, 'tapping_mallet');
  c.dabList([
    [7, 14, 14, P.aleFoam], [11, 14, 14, P.aleFoam],
    [8, 11, 11, P.brassBright], [17, 11, 11, P.brassBright],
    [8, 17, 8, P.silkCrimson], [17, 17, 8, P.silkCrimson],
    [10, 21, 7, P.wheatGold], [14, 21, 7, P.leafSprout],
  ], 'ale_foam_spigots_and_hops');
  return c;
}

/**
 * 17. 南瓜灯笼廊 (ArchitecturalBuildingBase, category: 'building')
 * voxelSize = 0.12m, originY = -0.84m (iy=0..6 submerged cobble skirt, iy=7 is y=0.0m).
 * Central clear walkthrough pergola corridor: ix=9..25 => 16 * 0.12 = 1.92m (>= 1.6m), iy=7..28 => 2.52m high.
 */
function sculptAutumnPumpkinArcade() {
  const c = createFestivalVoxelCollector(34, 36, 30, {
    voxelSizeMeters: FESTIVAL_BLD_VOXEL_M,
    originY: -0.84,
  });
  // Anti-float submerged harvest cobble foundation skirt (iy: 0..7)
  c.addBox(4, 0, 2, 30, 7, 28, P.stoneDeep, 'arcade_skirt', 'ashlar_course', P.stoneMid);
  // Twin colonnades of 3 oak pergola posts per side leaving ix=9..25 (1.92m) completely clear!
  for (const zBase of [4, 13, 22]) {
    c.addBox(5, 7, zBase, 9, 10, zBase + 4, P.ashlarLight, `col_plinth_w_${zBase}`);
    c.addBox(25, 7, zBase, 29, 10, zBase + 4, P.ashlarLight, `col_plinth_e_${zBase}`);
    c.addBox(5, 10, zBase, 9, 28, zBase + 4, P.oakDark, `col_w_${zBase}`);
    c.addBox(25, 10, zBase, 29, 28, zBase + 4, P.oakDark, `col_e_${zBase}`);
  }
  // Low stone curbs & stacked harvest pumpkins along side colonnades
  c.addBox(5, 7, 8, 8, 10, 13, P.ashlarWarm, 'curb_nw');
  c.addBox(5, 7, 17, 8, 10, 22, P.ashlarWarm, 'curb_sw');
  c.addBox(26, 7, 8, 29, 10, 13, P.ashlarWarm, 'curb_ne');
  c.addBox(26, 7, 17, 29, 10, 22, P.ashlarWarm, 'curb_se');
  c.addBox(6, 10, 9, 9, 13, 12, P.pumpkinOrange, 'ground_pumpkin_w');
  c.addBox(25, 10, 18, 28, 13, 21, P.pumpkinDeep, 'ground_pumpkin_e');
  // Overhead pergola beams, transverse trellis rafters, autumn vine lattice & saffron harvest crest (iy: 28..35)
  c.addBox(4, 28, 2, 30, 30, 28, P.oakWarm, 'pergola_rafters', 'wood_plank', P.oakHoney);
  c.addBox(6, 30, 3, 28, 32, 27, P.leafMeadow, 'autumn_vine_canopy', 'bunting_checker', P.silkSaffron);
  c.addBox(12, 32, 11, 22, 35, 19, P.silkCrimson, 'harvest_arcade_crest', 'canopy_stripe_x', P.wheatGold);
  // Hanging carved glowing pumpkin lanterns along outer eaves (clear of 2.52m door height!)
  c.addBox(9, 25, 6, 12, 28, 9, P.pumpkinOrange, 'hanging_pumpkin_nw');
  c.addBox(22, 25, 6, 25, 28, 9, P.pumpkinOrange, 'hanging_pumpkin_ne');
  c.addBox(9, 25, 21, 12, 28, 24, P.pumpkinOrange, 'hanging_pumpkin_sw');
  c.addBox(22, 25, 21, 25, 28, 24, P.pumpkinOrange, 'hanging_pumpkin_se');
  c.dabList([
    [10, 26, 9, P.lanternCore], [23, 26, 9, P.lanternCore],
    [10, 26, 24, P.lanternCore], [23, 26, 24, P.lanternCore],
    [7, 13, 10, P.leafDeep], [26, 13, 19, P.leafDeep],
    [17, 35, 15, P.brassBright],
  ], 'glowing_pumpkin_faces');
  return c;
}

/**
 * 18. 力士角力台 (PlaceableInteriorFurnishingBase, category: 'furnishing', slot: 'decor')
 */
function sculptAutumnStrongmanBoutStage() {
  const c = createFestivalVoxelCollector(28, 20, 28, {
    voxelSizeMeters: FESTIVAL_FURN_VOXEL_M,
    originY: 0,
  });
  // Heavy stone-and-timber raised bout platform + front stairs (iy: 0..6)
  c.addBox(3, 0, 3, 25, 4, 24, P.stoneMid, 'bout_stone_plinth', 'ashlar_course', P.oakDark);
  c.addBox(4, 4, 4, 24, 5, 23, P.oakWarm, 'bout_wood_curb');
  c.addBox(5, 5, 5, 23, 6, 22, P.canvasCream, 'padded_bout_canvas');
  c.addBox(11, 5, 11, 17, 6, 16, P.silkCrimson, 'bout_center_emblem', 'bunting_checker', P.silkSaffron);
  c.addBox(10, 0, 24, 18, 3, 27, P.oakWarm, 'bout_entry_stairs');
  // Four corner rope posts & taut hemp boundary ropes on North, West, East sides (iy: 5..15)
  c.addBox(4, 5, 4, 6, 15, 6, P.oakDark, 'corner_post_nw');
  c.addBox(22, 5, 4, 24, 15, 6, P.oakDark, 'corner_post_ne');
  c.addBox(4, 5, 21, 6, 15, 23, P.oakDark, 'corner_post_sw');
  c.addBox(22, 5, 21, 24, 15, 23, P.oakDark, 'corner_post_se');
  c.addBox(6, 10, 4, 22, 11, 5, P.hempRope, 'rope_north');
  c.addBox(4, 10, 6, 5, 11, 21, P.hempRope, 'rope_west');
  c.addBox(23, 10, 6, 24, 11, 21, P.hempRope, 'rope_east');
  // Champion bronze belt & trophy goblet pedestal at rear (-Z)
  c.addBox(12, 6, 5, 16, 10, 8, P.teakRich, 'trophy_pedestal');
  c.addBox(13, 10, 6, 15, 13, 7, P.brassBright, 'champion_goblet');
  c.dabList([
    [5, 15, 5, P.silkCrimson], [23, 15, 5, P.silkSaffron],
    [5, 15, 22, P.silkSaffron], [23, 15, 22, P.silkCrimson],
    [14, 9, 8, P.bronzeAged], [14, 5, 13, P.brassGold],
  ], 'corner_pennants_and_belt');
  return c;
}

// ============================================================================
// Season 4: 冬至暖炉会与冰雪灯节 (6 sets)
// ============================================================================

/**
 * 19. 冬至暖炉亭 (ArchitecturalBuildingBase, category: 'building')
 * voxelSize = 0.12m, originY = -0.84m (iy=0..6 submerged granite skirt, iy=7 is y=0.0m).
 * Central clear walkthrough passage along Z & X: ix=9..25 => 16 * 0.12 = 1.92m (>= 1.6m), iy=8..28 => 2.40m high.
 */
function sculptWinterSolsticePavilion() {
  const c = createFestivalVoxelCollector(34, 42, 34, {
    voxelSizeMeters: FESTIVAL_BLD_VOXEL_M,
    originY: -0.84,
  });
  // Anti-float submerged granite skirt & walkable snow-trimmed hearth floor (iy: 0..8)
  c.addBox(4, 0, 4, 30, 7, 30, P.stoneDeep, 'solstice_granite_skirt', 'ashlar_course', P.slateBlue);
  c.addBox(4, 7, 4, 30, 8, 30, P.ashlarWarm, 'pavilion_stone_floor');
  // Four corner stone-and-pine piers + side warming braziers leaving ix=9..25 (1.92m) clear walkthrough!
  c.addBox(5, 8, 5, 9, 28, 9, P.brickWarm, 'hearth_pier_nw', 'ashlar_course', P.ashlarLight);
  c.addBox(25, 8, 5, 29, 28, 9, P.brickWarm, 'hearth_pier_ne', 'ashlar_course', P.ashlarLight);
  c.addBox(5, 8, 25, 9, 28, 29, P.brickWarm, 'hearth_pier_sw', 'ashlar_course', P.ashlarLight);
  c.addBox(25, 8, 25, 29, 28, 29, P.brickWarm, 'hearth_pier_se', 'ashlar_course', P.ashlarLight);
  // Twin side stone hand-warming hearth braziers tucked inside west/east bays (outside central 1.92m aisle)
  c.addBox(5, 8, 14, 9, 13, 20, P.ironForged, 'warming_brazier_w');
  c.addBox(25, 8, 14, 29, 13, 20, P.ironForged, 'warming_brazier_e');
  c.addBox(6, 13, 15, 8, 15, 19, P.flameOrange, 'brazier_fire_w', 'ember_spark', P.emberRed);
  c.addBox(26, 13, 15, 28, 15, 19, P.flameOrange, 'brazier_fire_e', 'ember_spark', P.emberRed);
  // Snow-mantled double-tier slate roof & central copper chimney lantern cupola (iy: 28..41)
  c.addBox(3, 28, 3, 31, 30, 31, P.oakDark, 'solstice_eave_beam');
  c.addBox(2, 30, 2, 32, 32, 32, P.snowPure, 'snow_eave_lower', 'canopy_stripe_x', P.slateBlue);
  c.addBox(7, 32, 7, 27, 35, 27, P.slateDark, 'slate_roof_mid');
  c.addBox(8, 35, 8, 26, 36, 26, P.snowPure, 'snow_cap_upper');
  c.addBox(14, 36, 14, 20, 41, 20, P.copperRed, 'copper_chimney_cupola');
  // Pine-holly lintel garlands & warm amber lanterns
  c.addBox(9, 26, 27, 25, 28, 29, P.pineNeedle, 'front_pine_garland');
  c.addBox(9, 26, 5, 25, 28, 7, P.pineNeedle, 'north_pine_garland');
  c.dabList([
    [13, 27, 29, P.berryHolly], [17, 27, 29, P.brassBright], [21, 27, 29, P.berryHolly],
    [9, 24, 27, P.lanternWarm], [24, 24, 27, P.lanternWarm],
    [17, 39, 20, P.lanternCore], [7, 15, 17, P.lanternCore], [27, 15, 17, P.lanternCore],
  ], 'holly_lanterns_and_embers');
  return c;
}

/**
 * 20. 冰雕琉璃柱 (IsekaiRelicAndGuildArtifactBase, category: 'prop')
 */
function sculptWinterIceGlazedPillar() {
  const c = createFestivalVoxelCollector(20, 32, 20, {
    voxelSizeMeters: FESTIVAL_PROP_VOXEL_M,
    originY: 0,
  });
  // Carved white marble & snow octagonal pedestal (iy: 0..6)
  c.addOctSlab(0, 3, 10, 10, 8, 8, P.marbleSnow, 'marble_plinth_low', 'ashlar_course', P.slateBlue);
  c.addOctSlab(3, 6, 10, 10, 6, 6, P.snowPure, 'snow_plinth_collar');
  // Multi-tiered faceted ice-crystal & colored-glass luminous pillar (iy: 6..30)
  c.addOctSlab(6, 14, 10, 10, 5, 5, P.iceAzure, 'ice_shaft_lower', 'ice_facet', P.iceCrystal);
  c.addBox(8, 9, 14, 12, 13, 15, P.lanternWarm, 'glazed_inlay_s');
  c.addBox(8, 9, 5, 12, 13, 6, P.lotusPinkGlow, 'glazed_inlay_n');
  c.addOctSlab(14, 16, 10, 10, 6, 6, P.brassGold, 'gilded_mid_cornice');
  c.addOctSlab(16, 24, 10, 10, 4, 4, P.iceCrystal, 'ice_shaft_upper', 'ice_facet', P.iceDeepBlue);
  c.addBox(9, 18, 13, 11, 22, 14, P.lanternCore, 'upper_gem_window_s');
  c.addOctSlab(24, 27, 10, 10, 3, 3, P.iceAzure, 'ice_crown_tier');
  c.addBox(9, 27, 9, 11, 31, 11, P.snowPure, 'crystal_spire_tip');
  c.dabList([
    [10, 31, 10, P.brassBright], [14, 11, 10, P.silkJade], [5, 11, 10, P.silkViolet],
    [6, 6, 10, P.pineNeedle], [13, 6, 10, P.berryHolly],
  ], 'glazed_prism_accents');
  return c;
}

/**
 * 21. 热汤施粥棚 (PlaceableInteriorFurnishingBase, category: 'furnishing', slot: 'cooking_hearth')
 */
function sculptWinterHotPorridgeShed() {
  const c = createFestivalVoxelCollector(28, 26, 22, {
    voxelSizeMeters: FESTIVAL_FURN_VOXEL_M,
    originY: 0,
  });
  // Stone hearth slab, brick twin-cauldron stove & timber serving counter (iy: 0..11)
  c.addBox(2, 0, 2, 26, 2, 20, P.stoneMid, 'shed_stone_pad');
  c.addBox(4, 2, 4, 15, 9, 11, P.brickWarm, 'brick_hearth_stove', 'ashlar_course', P.terracottaTile);
  c.addBox(7, 3, 11, 11, 6, 12, P.coalBlack, 'stove_fire_mouth', 'ember_spark', P.flameOrange);
  c.addBox(3, 2, 13, 25, 10, 18, P.oakWarm, 'serving_counter', 'wood_plank', P.oakDark);
  // Two big iron & copper cauldrons brimming with hot grain porridge & spiced soup (iy: 9..14)
  c.addBox(5, 9, 5, 9, 13, 10, P.ironForged, 'porridge_cauldron');
  c.addBox(6, 12, 6, 8, 14, 9, P.porridgeCream, 'hot_grain_porridge');
  c.addBox(10, 9, 5, 14, 13, 10, P.copperRed, 'broth_cauldron');
  c.addBox(11, 12, 6, 13, 14, 9, P.teaAmber, 'spiced_root_broth');
  // Four timber shed posts & snow-covered pitched crimson roof (iy: 2..25)
  c.addBox(3, 2, 3, 5, 21, 5, P.oakDark, 'shed_post_nw');
  c.addBox(23, 2, 3, 25, 21, 5, P.oakDark, 'shed_post_ne');
  c.addBox(3, 2, 17, 5, 20, 19, P.oakDark, 'shed_post_sw');
  c.addBox(23, 2, 17, 25, 20, 19, P.oakDark, 'shed_post_se');
  c.addBox(2, 20, 2, 26, 22, 20, P.silkCrimson, 'shed_roof_eave');
  c.addBox(4, 22, 4, 24, 24, 18, P.snowPure, 'shed_roof_snow_blanket');
  // Stacks of ceramic bowls, grain sack & warm red lanterns
  c.addBox(17, 2, 5, 22, 8, 10, P.hempRope, 'millet_grain_sacks');
  c.addBox(15, 10, 14, 19, 13, 17, P.porcelainWhite, 'stacked_soup_bowls');
  c.dabList([
    [4, 18, 19, P.lanternWarm], [23, 18, 19, P.lanternWarm],
    [20, 10, 15, P.celadonGlaze], [21, 10, 15, P.brassGold],
    [8, 4, 11, P.emberRed], [9, 24, 11, P.pineNeedle],
  ], 'bowls_ladle_and_lanterns');
  return c;
}

/**
 * 22. 松枝花环门 (PlaceableInteriorFurnishingBase, category: 'furnishing', slot: 'lighting')
 */
function sculptWinterPineWreathArch() {
  const c = createFestivalVoxelCollector(28, 28, 14, {
    voxelSizeMeters: FESTIVAL_FURN_VOXEL_M,
    originY: 0,
  });
  // Twin snow-dusted stone plinths leaving central walkthrough clear (ix=8..20 open from iy=0..20!)
  c.addBox(2, 0, 3, 8, 4, 11, P.ashlarLight, 'arch_plinth_w', 'ashlar_course', P.stoneMid);
  c.addBox(20, 0, 3, 26, 4, 11, P.ashlarLight, 'arch_plinth_e', 'ashlar_course', P.stoneMid);
  c.addBox(4, 4, 5, 7, 21, 9, P.oakDark, 'arch_timber_core_w');
  c.addBox(21, 4, 5, 24, 21, 9, P.oakDark, 'arch_timber_core_e');
  // Lush evergreen pine-bough wrapping & stepped winter wreath crown (iy: 4..27)
  c.addBox(3, 4, 4, 8, 21, 10, P.pineNeedle, 'pine_wrap_w', 'bunting_checker', P.leafDeep);
  c.addBox(20, 4, 4, 25, 21, 10, P.pineNeedle, 'pine_wrap_e', 'bunting_checker', P.leafDeep);
  c.addBox(4, 21, 4, 24, 24, 10, P.pineNeedle, 'pine_arch_span', 'bunting_checker', P.leafMeadow);
  c.addBox(8, 24, 5, 20, 26, 9, P.snowPure, 'snow_arch_crest');
  // Big crimson silk bow, golden solstice bell & twin frost-proof lanterns
  c.addBox(12, 22, 10, 16, 25, 11, P.silkCrimson, 'center_crimson_bow');
  c.addBox(13, 19, 6, 15, 21, 8, P.brassBright, 'hanging_solstice_bell');
  c.addBox(8, 17, 6, 10, 21, 8, P.lanternWarm, 'arch_lantern_w');
  c.addBox(18, 17, 6, 20, 21, 8, P.lanternWarm, 'arch_lantern_e');
  c.dabList([
    [5, 10, 10, P.berryHolly], [5, 15, 10, P.silkSunYellow], [6, 18, 10, P.snowPure],
    [22, 10, 10, P.berryHolly], [22, 15, 10, P.silkSunYellow], [21, 18, 10, P.snowPure],
    [10, 23, 10, P.berryHolly], [17, 23, 10, P.berryHolly],
    [9, 19, 8, P.lanternCore], [19, 19, 8, P.lanternCore],
  ], 'holly_berries_and_bows');
  return c;
}

/**
 * 23. 雪橇礼盒堆 (IsekaiRelicAndGuildArtifactBase, category: 'prop')
 */
function sculptWinterSleighGiftMound() {
  const c = createFestivalVoxelCollector(26, 20, 20, {
    voxelSizeMeters: FESTIVAL_PROP_VOXEL_M,
    originY: 0,
  });
  // Snow-dusted cobble base & forged iron sleigh runners with curled prows (iy: 0..5)
  c.addBox(2, 0, 3, 24, 1, 17, P.snowPure, 'snow_ground_drift', 'ice_facet', P.iceCrystal);
  c.addBox(4, 1, 5, 21, 2, 7, P.ironForged, 'sleigh_runner_n');
  c.addBox(4, 1, 13, 21, 2, 15, P.ironForged, 'sleigh_runner_s');
  c.addBox(21, 2, 5, 23, 5, 7, P.brassGold, 'runner_curl_n');
  c.addBox(21, 2, 13, 23, 5, 15, P.brassGold, 'runner_curl_s');
  c.addBox(7, 2, 5, 9, 4, 15, P.oakDark, 'sleigh_strut_w');
  c.addBox(17, 2, 5, 19, 4, 15, P.oakDark, 'sleigh_strut_e');
  // Crimson-lacquered carved timber sleigh body with gold trim (iy: 4..10)
  c.addBox(4, 4, 4, 21, 7, 16, P.silkCrimson, 'sleigh_hull', 'canopy_stripe_x', P.oakWarm);
  c.addBox(4, 7, 4, 7, 11, 16, P.silkCrimson, 'sleigh_high_backrest');
  c.addBox(4, 11, 4, 7, 12, 16, P.brassGold, 'backrest_gold_rail');
  // Mound of colorful ribbon-wrapped winter gift boxes & evergreen sprigs (iy: 7..17)
  c.addBox(7, 7, 5, 13, 12, 11, P.silkEmerald, 'gift_box_emerald', 'canopy_stripe_x', P.brassBright);
  c.addBox(13, 7, 6, 19, 11, 11, P.silkAzure, 'gift_box_azure', 'canopy_stripe_z', P.veinsilver);
  c.addBox(8, 7, 11, 15, 12, 15, P.silkSunYellow, 'gift_box_gold', 'canopy_stripe_x', P.silkScarlet);
  c.addBox(15, 7, 11, 20, 10, 15, P.silkViolet, 'gift_box_violet');
  c.addBox(10, 12, 8, 15, 16, 13, P.silkScarlet, 'gift_box_top_crown', 'canopy_stripe_z', P.linenIvory);
  c.dabList([
    [12, 16, 10, P.brassBright], [10, 12, 7, P.silkCrimson],
    [17, 10, 13, P.silkSunYellow], [19, 7, 8, P.pineNeedle], [20, 7, 12, P.berryHolly],
  ], 'gift_ribbon_bows');
  return c;
}

/**
 * 24. 迎新铜钟架 (PlaceableInteriorFurnishingBase, category: 'furnishing', slot: 'decor')
 */
function sculptWinterNewyearBellFrame() {
  const c = createFestivalVoxelCollector(26, 28, 20, {
    voxelSizeMeters: FESTIVAL_FURN_VOXEL_M,
    originY: 0,
  });
  // Stepped granite belfry dais (iy: 0..4)
  c.addBox(2, 0, 3, 24, 2, 17, P.stoneDeep, 'belfry_plinth_low', 'ashlar_course', P.stoneMid);
  c.addBox(4, 2, 4, 22, 4, 16, P.ashlarLight, 'belfry_plinth_high');
  // Heavy dark-oak belfry pillars, cross-beam & snow-dusted crimson ridge roof (iy: 4..27)
  c.addBox(5, 4, 8, 8, 22, 12, P.oakDark, 'belfry_pillar_w');
  c.addBox(18, 4, 8, 21, 22, 12, P.oakDark, 'belfry_pillar_e');
  c.addBox(4, 22, 7, 22, 24, 13, P.oakWarm, 'belfry_head_beam');
  c.addBox(3, 24, 6, 23, 26, 14, P.silkCrimson, 'belfry_roof_eave', 'canopy_stripe_x', P.brassGold);
  c.addBox(6, 26, 7, 20, 27, 13, P.snowPure, 'belfry_snow_ridge');
  // Massive cast-bronze & gilded ceremonial bell suspended from head-beam via iron shackle (iy: 10..22)
  c.addBox(12, 19, 9, 14, 22, 11, P.ironForged, 'bell_iron_shackle');
  c.addOctSlab(14, 19, 13, 10, 3, 3, P.bronzeAged, 'bell_upper_shoulder');
  c.addOctSlab(10, 14, 13, 10, 4, 4, P.brassGold, 'bell_flared_skirt', 'canopy_stripe_x', P.bronzeAged);
  c.addBox(12, 9, 9, 14, 10, 11, P.brassBright, 'bell_clapper_tip');
  // Suspended horizontal wooden striking ram connected via ropes from east post/beam (+Z/+X)
  c.addBox(18, 12, 13, 21, 22, 14, P.hempRope, 'ram_sling_rope');
  c.addBox(14, 12, 13, 22, 14, 15, P.oakHoney, 'timber_striking_beam');
  c.dabList([
    [5, 20, 12, P.silkCrimson], [20, 20, 12, P.silkCrimson],
    [6, 21, 12, P.lanternWarm], [19, 21, 12, P.lanternWarm],
    [13, 15, 13, P.brassBright], [14, 13, 14, P.silkScarlet],
    [8, 4, 14, P.pineNeedle], [9, 4, 14, P.berryHolly],
  ], 'auspicious_ribbons_and_lanterns');
  return c;
}

export const FESTIVAL_RECIPE_MAP = Object.freeze({
  // Season 1: 春耕百花祭 (6)
  c8_fest_spring_bunting_gate: sculptSpringBuntingGate,
  c8_fest_spring_blossom_parade_float: sculptSpringBlossomParadeFloat,
  c8_fest_spring_pinwheel_prayer_rack: sculptSpringPinwheelPrayerRack,
  c8_fest_spring_tea_tasting_stall: sculptSpringTeaTastingStall,
  c8_fest_spring_outing_swing: sculptSpringOutingSwing,
  c8_fest_spring_flower_basket_stall: sculptSpringFlowerBasketStall,

  // Season 2: 夏夜河灯与海港夜市 (6)
  c8_fest_summer_lantern_pier: sculptSummerLanternPier,
  c8_fest_summer_firework_mortar_rack: sculptSummerFireworkMortarRack,
  c8_fest_summer_iced_fruit_stall: sculptSummerIcedFruitStall,
  c8_fest_summer_juggling_stage: sculptSummerJugglingStage,
  c8_fest_summer_mask_bazaar_stall: sculptSummerMaskBazaarStall,
  c8_fest_summer_bonfire_dance_arena: sculptSummerBonfireDanceArena,

  // Season 3: 秋收丰年祭与比武会 (6)
  c8_fest_autumn_harvest_sheaf_altar: sculptAutumnHarvestSheafAltar,
  c8_fest_autumn_tasting_banquet_table: sculptAutumnTastingBanquetTable,
  c8_fest_autumn_archery_hoop_stall: sculptAutumnArcheryHoopStall,
  c8_fest_autumn_new_cask_tapping_bar: sculptAutumnNewCaskTappingBar,
  c8_fest_autumn_pumpkin_arcade: sculptAutumnPumpkinArcade,
  c8_fest_autumn_strongman_bout_stage: sculptAutumnStrongmanBoutStage,

  // Season 4: 冬至暖炉会与冰雪灯节 (6)
  c8_fest_winter_solstice_pavilion: sculptWinterSolsticePavilion,
  c8_fest_winter_ice_glazed_pillar: sculptWinterIceGlazedPillar,
  c8_fest_winter_hot_porridge_shed: sculptWinterHotPorridgeShed,
  c8_fest_winter_pine_wreath_arch: sculptWinterPineWreathArch,
  c8_fest_winter_sleigh_gift_mound: sculptWinterSleighGiftMound,
  c8_fest_winter_newyear_bell_frame: sculptWinterNewyearBellFrame,
});
