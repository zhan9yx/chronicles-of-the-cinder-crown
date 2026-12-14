/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/clueSculptRecipes.js
 * 36 bespoke diegetic wilderness clue-site 3D micro-voxel sculpt recipes for
 * Wave 8 Round C9 Subagent 4 (`pack_c9_rare_encounter_clue_sites`, domain: 'biomes').
 *
 * 6 Anomaly Themes x 6 Clue Sites = 36 Sites:
 * 1. 古碑裂隙与地脉异象 (6): 微光裂隙残碑, 逆流结霜泉眼, 磁浮碎石石盘, 琉璃雷击沙坑, 双影错时日晷, 紫烟地脉石缝
 * 2. 失事商队与旅途悬案 (6): 倾覆鎏金马车, 折旗荒弃营地, 余温无人石灶, 断桥遗落行囊, 攒箭旧指路牌, 三重锁沉铁箱
 * 3. 隐秘祭坛与民俗禁忌 (6): 挂铃枯树祭坛, 熄灭石灯方阵, 苔衣无面石像, 红绳封口古井, 盐壳海神木雕, 彩绘兽骨洞门
 * 4. 巨兽痕迹与生态突变 (6): 半透巨蛇蜕皮, 焦痕巨爪古木, 晶化悬崖蜂巢, 余温巨兽石巢, 蓝菌覆骨兽冢, 金羽散落岩巢
 * 5. 尘封机关与地下秘门 (6): 藤链封锁古门, 半露黄铜齿井, 星图刻纹石盘, 涸溪暗窖铁盖, 嵌壁断崖吊笼, 浅滩微光铜闸
 * 6. 工匠遗迹与奇人隐居 (6): 自沸荒野药釜, 风鸣自奏木琴, 插石青纹古剑, 星图残破望楼, 异香无人果圃, 系筒传书木桩
 *
 * Every recipe exposes >= 13 distinct RGB colors and passes 6-BFS 0-floating-voxel verification.
 */

import {
  CLUE_PALETTE as P,
  CLUE_PROP_VOXEL_M,
  CLUE_WONDER_VOXEL_M,
  createClueVoxelCollector,
} from './clueVoxelMesher.js';

// ============================================================================
// Theme 1: 古碑裂隙与地脉异象 (6 sites)
// ============================================================================

/** 1. 微光裂隙残碑 (`biome_wonder`) */
function sculptGlowingFissureStele() {
  const c = createClueVoxelCollector(28, 30, 26, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addOctSlab(0, 2, 14, 13, 12, 11, P.soilDark, 'grounded_earth_apron', 'turf_mottle', P.turfDeep);
  c.addOctSlab(2, 4, 14, 13, 10, 9, P.turfMid, 'moss_pedestal', 'turf_mottle', P.mossBright);
  c.addBox(7, 4, 9, 20, 7, 17, P.graniteMid, 'sunken_stele_socket', 'strata_band', P.slateGrey);
  c.addBox(8, 7, 10, 14, 24, 15, P.basaltBlack, 'stele_west_half', 'strata_band', P.basaltDark);
  c.addBox(14, 7, 11, 19, 21, 16, P.basaltDark, 'stele_east_half');
  c.addBox(13, 8, 10, 15, 22, 16, P.riftCyan, 'glowing_ley_fissure', 'rift_vein', P.riftAzure);
  c.addBox(9, 24, 11, 13, 27, 14, P.basaltBlack, 'jagged_stele_crest');
  c.addBox(19, 4, 15, 23, 6, 19, P.basaltDark, 'fallen_rune_shard');
  c.addBox(5, 4, 14, 9, 5, 18, P.frostIce, 'frost_burn_patch', 'turf_mottle', P.lichenPale);
  c.dabList([
    [14, 15, 16, P.lanternCore], [14, 19, 16, P.goldLeaf], [13, 11, 16, P.lanternAmber],
    [21, 6, 17, P.riftCyan], [11, 16, 15, P.brassGilded], [16, 13, 16, P.brassTarnished],
    [6, 4, 9, P.flowerWhite], [21, 4, 10, P.amethystCrystal],
  ], 'fissure_sparks_and_glyphs');
  // V2 recessed diagonal leyline fissure channel & carved horizontal rune grooves
  for (let seg = 0; seg < 6; seg += 1) {
    const fy0 = 24 + seg * 7;
    const fx = 39 + (seg >> 1);
    c.carveFineBox(fx, fy0, 46, fx + 3, fy0 + 7, 51);
    c.carveFineBox(fx, fy0, 30, fx + 3, fy0 + 7, 32);
    c.fineBox(fx, fy0, 44, fx + 3, fy0 + 7, 46, (seg & 1) ? P.lanternCore : P.riftCyan, 'recessed_fissure_core');
  }
  for (const gy of [30, 42, 54, 64]) {
    c.carveFineBox(27, gy, 44, 37, gy + 1, 45);
    c.carveFineBox(45, gy - 3, 47, 54, gy - 2, 48);
  }
  return c;
}

/** 2. 逆流结霜泉眼 (`biome_wonder`) */
function sculptUpflowFrostFount() {
  const c = createClueVoxelCollector(28, 28, 28, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addOctSlab(0, 2, 14, 14, 12, 12, P.pebbleWet, 'wet_rock_plinth', 'turf_mottle', P.turfDeep);
  c.addOctSlab(2, 5, 14, 14, 10, 10, P.slateGrey, 'fount_stone_rim', 'strata_band', P.basaltDark);
  c.addOctSlab(4, 6, 14, 14, 8, 8, P.waterShoal, 'chilled_pool_surface', 'turf_mottle', P.frostDeep);
  // Radial rime-frost shelves & upward-climbing reverse-flow ice columns
  c.addBox(4, 2, 12, 8, 6, 16, P.frostIce, 'frost_shelf_w', 'rift_vein', P.saltCrust);
  c.addBox(20, 2, 12, 24, 6, 16, P.frostIce, 'frost_shelf_e', 'rift_vein', P.frostDeep);
  c.addBox(12, 6, 12, 16, 20, 16, P.frostDeep, 'upflow_water_column', 'rift_vein', P.riftCyan);
  c.addBox(13, 20, 13, 15, 25, 15, P.frostIce, 'upflow_crest_plume');
  c.addBox(9, 6, 10, 11, 14, 12, P.saltCrust, 'ice_stalagmite_nw');
  c.addBox(17, 6, 16, 19, 15, 18, P.frostIce, 'ice_stalagmite_se');
  // Frozen expedition canteen & moss contrast on rim
  c.addBox(7, 5, 18, 10, 8, 21, P.copperWarm, 'frozen_copper_canteen');
  c.dabList([
    [14, 25, 14, P.riftCyan], [12, 14, 16, P.lanternCore], [15, 18, 15, P.silverBright],
    [8, 8, 19, P.brassGilded], [5, 5, 8, P.mossBright], [21, 5, 20, P.turfMid],
    [19, 5, 8, P.lichenPale], [11, 6, 18, P.flowerWhite],
  ], 'frozen_droplets_and_canteen');
  return c;
}

/** 3. 磁浮碎石石盘 (`biome_wonder`) */
function sculptLodestoneHoverArray() {
  const c = createClueVoxelCollector(28, 28, 28, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addOctSlab(0, 2, 14, 14, 12, 12, P.gravelDry, 'gravel_plinth', 'turf_mottle', P.soilDark);
  c.addOctSlab(2, 5, 14, 14, 10, 10, P.basaltBlack, 'magnetite_slab', 'strata_band', P.ironForged);
  // Inward-arching magnetite claws & azure magnetic flux tethers supporting hovering ore blocks
  c.addBox(6, 5, 12, 9, 15, 16, P.basaltDark, 'magnet_tooth_w');
  c.addBox(19, 5, 12, 22, 15, 16, P.basaltDark, 'magnet_tooth_e');
  c.addBox(12, 5, 6, 16, 14, 9, P.ironForged, 'magnet_tooth_n');
  c.addBox(13, 5, 13, 15, 16, 15, P.riftAzure, 'central_flux_filament', 'rift_vein', P.riftCyan);
  c.addBox(9, 13, 13, 11, 17, 15, P.riftCyan, 'flux_arc_w');
  c.addBox(17, 13, 13, 19, 17, 15, P.riftCyan, 'flux_arc_e');
  // Suspended iron-veined ore boulders held mid-air at y: 16..23
  c.addBox(11, 16, 11, 17, 22, 17, P.slateGrey, 'hovering_core_boulder', 'rift_vein', P.silverBright);
  c.addBox(8, 17, 12, 11, 20, 15, P.ochreCliff, 'hovering_shard_w');
  c.addBox(17, 17, 13, 20, 20, 16, P.graniteMid, 'hovering_shard_e');
  // Dropped explorer brass compass & stuck steel dagger pulled sideways on slab
  c.addBox(13, 5, 20, 16, 7, 23, P.brassGilded, 'dropped_brass_compass');
  c.addBox(9, 5, 18, 12, 7, 20, P.steelClean, 'magnetized_dagger');
  c.dabList([
    [14, 7, 21, P.cordCrimson], [14, 22, 14, P.amethystCrystal],
    [12, 19, 17, P.goldLeaf], [6, 2, 20, P.mossBright], [21, 2, 8, P.lichenPale],
  ], 'compass_needle_and_ore_glint');
  return c;
}

/** 4. 琉璃雷击沙坑 (`biome_wonder`) */
function sculptVitrifiedLightningPit() {
  const c = createClueVoxelCollector(28, 24, 28, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addOctSlab(0, 2, 14, 14, 13, 13, P.sandOchre, 'desert_sand_apron', 'turf_mottle', P.sandScorched);
  // Raised scorched crater rim & blackened vitrified pit bowl
  c.addOctSlab(2, 5, 14, 14, 11, 11, P.sandScorched, 'crater_rim');
  c.addOctSlab(2, 3, 14, 14, 8, 8, P.charredStone, 'blackened_pit_floor', 'ember_pulse', P.emberRed);
  // Branching translucent emerald-and-amber fulgurite lightning glass spires
  c.addBox(12, 3, 12, 16, 9, 16, P.ironForged, 'meteoric_iron_knot', 'ember_pulse', P.emberOrange);
  c.addBox(13, 9, 13, 15, 20, 15, P.fulguriteEmerald, 'fulgurite_main_spire', 'rift_vein', P.fulguriteGlass);
  c.addBox(8, 3, 10, 11, 13, 13, P.fulguriteEmerald, 'fulgurite_branch_nw');
  c.addBox(17, 3, 15, 20, 14, 18, P.amberHoney, 'amber_glass_rib_se', 'rift_vein', P.lanternAmber);
  c.addBox(9, 3, 16, 12, 11, 19, P.fulguriteGlass, 'glass_fin_sw');
  c.addBox(16, 3, 9, 19, 10, 12, P.riftCyan, 'ionized_quartz_ne');
  c.dabList([
    [14, 20, 14, P.lanternCore], [9, 13, 11, P.fulguriteGlass], [18, 14, 16, P.sulfurYellow],
    [7, 5, 14, P.boneBleached], [21, 5, 13, P.slateGrey], [14, 5, 23, P.brassTarnished],
    [5, 2, 8, P.turfDeep],
  ], 'glass_tips_and_singed_debris');
  return c;
}

/** 5. 双影错时日晷 (`prop`) */
function sculptTwinShadowSundial() {
  const c = createClueVoxelCollector(24, 22, 24, { voxelSizeMeters: CLUE_PROP_VOXEL_M, gridScale: 2 });
  c.addOctSlab(0, 2, 12, 12, 10, 10, P.turfDeep, 'mossy_turf_base', 'turf_mottle', P.mossBright);
  c.addOctSlab(2, 4, 12, 12, 8, 8, P.limestoneLight, 'carved_step_plinth', 'strata_band', P.graniteMid);
  c.addOctSlab(4, 10, 12, 12, 4, 4, P.marbleWhite, 'fluted_sundial_pedestal');
  // Wide octagonal dial plate inlaid with paradoxical opposing shadow tracks (obsidian vs gold)
  c.addOctSlab(10, 12, 12, 12, 8, 8, P.marbleWhite, 'marble_dial_table');
  c.addBox(5, 12, 11, 12, 13, 13, P.basaltBlack, 'night_shadow_inlay_w');
  c.addBox(12, 12, 11, 19, 13, 13, P.goldLeaf, 'noon_ray_inlay_e');
  // Angled verdigris-bronze gnomon blade & twin melted candle stubs
  c.addBox(11, 12, 10, 13, 19, 14, P.bronzeVerdigris, 'bronze_gnomon_fin', 'strata_band', P.brassGilded);
  c.addBox(11, 19, 12, 13, 21, 14, P.brassGilded, 'gnomon_sun_sight');
  c.addBox(11, 12, 6, 13, 15, 8, P.parchmentPage, 'melted_candle_n');
  c.addBox(16, 4, 16, 19, 6, 19, P.indigoChart, 'almanac_slate_tablet');
  c.dabList([
    [12, 15, 7, P.emberOrange], [12, 12, 17, P.riftCyan],
    [8, 12, 8, P.copperWarm], [16, 12, 8, P.waxSealRed],
    [17, 6, 17, P.silverBright], [6, 4, 16, P.lichenPale],
  ], 'hour_studs_and_wax');
  return c;
}

/** 6. 紫烟地脉石缝 (`prop`) */
function sculptVioletFumeRockSeam() {
  const c = createClueVoxelCollector(24, 24, 22, { voxelSizeMeters: CLUE_PROP_VOXEL_M, gridScale: 2 });
  c.addOctSlab(0, 2, 12, 11, 10, 9, P.soilDark, 'scorched_earth_pad', 'turf_mottle', P.gravelDry);
  // Split slate outcrop jaws flanking glowing mineral vent
  c.addBox(4, 2, 6, 11, 12, 16, P.slateGrey, 'fissure_jaw_west', 'strata_band', P.basaltDark);
  c.addBox(13, 2, 6, 20, 11, 16, P.basaltDark, 'fissure_jaw_east', 'strata_band', P.graniteMid);
  c.addBox(10, 2, 8, 14, 9, 14, P.amethystCrystal, 'mineral_throat');
  // Rising stepped plumes of dense violet-plum vapor (6-connected solid plume column!)
  c.addBox(11, 9, 9, 14, 16, 13, P.fumeViolet, 'violet_vapor_lower', 'rift_vein', P.fumePlum);
  c.addBox(10, 16, 10, 13, 21, 13, P.fumePlum, 'violet_vapor_upper');
  // Bright sulfur-yellow crystal crusts, bleached dead brambles & left-behind glass sample phial
  c.addBox(8, 12, 9, 11, 14, 13, P.sulfurYellow, 'sulfur_lip_west');
  c.addBox(13, 11, 10, 16, 13, 14, P.sulfurYellow, 'sulfur_lip_east');
  c.addBox(4, 2, 16, 8, 6, 18, P.deadwoodBleached, 'bleached_bramble');
  c.addBox(16, 2, 16, 19, 5, 18, P.leatherSaddle, 'alchemist_tool_roll');
  c.dabList([
    [11, 21, 11, P.lanternCore], [12, 9, 14, P.emberOrange],
    [17, 5, 17, P.frostIce], [18, 5, 17, P.waxSealRed],
    [6, 2, 4, P.turfMid], [18, 2, 5, P.mossBright],
  ], 'sulfur_needles_and_sample_vial');
  return c;
}

// ============================================================================
// Theme 2: 失事商队与旅途悬案 (6 sites)
// ============================================================================

/** 7. 倾覆鎏金马车 (`biome_wonder`) */
function sculptOverturnedGildedCoach() {
  const c = createClueVoxelCollector(30, 24, 26, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addBox(2, 0, 2, 28, 2, 24, P.mudRut, 'muddy_road_verge', 'turf_mottle', P.turfDeep);
  c.addBox(6, 2, 6, 21, 13, 16, P.cordCrimson, 'toppled_coach_cabin', 'plank_grain', P.oakDark);
  c.addBox(6, 12, 6, 21, 14, 16, P.brassGilded, 'gilded_roof_rail');
  c.addBox(11, 6, 16, 16, 11, 17, P.bannerNavy, 'shattered_velvet_door');
  c.addBox(8, 13, 8, 14, 19, 10, P.oakWarm, 'skyward_spoked_wheel');
  c.addBox(10, 10, 9, 12, 14, 11, P.ironForged, 'exposed_iron_axle');
  c.addBox(21, 2, 15, 26, 4, 20, P.oakDark, 'broken_wheel_in_mud');
  c.addBox(8, 2, 18, 13, 6, 22, P.ironForged, 'pried_strongbox');
  c.addBox(20, 2, 8, 25, 6, 13, P.cedarWeathered, 'scattered_cargo_crate', 'plank_grain', P.oakWarm);
  c.addBox(14, 2, 18, 19, 3, 22, P.parchmentPage, 'spilled_account_ledgers');
  c.dabList([
    [15, 3, 19, P.waxSealRed], [17, 3, 20, P.waxSealRed],
    [11, 6, 20, P.goldLeaf], [13, 2, 17, P.goldLeaf], [12, 2, 22, P.silverBright],
    [11, 16, 9, P.brassGilded], [4, 2, 10, P.mossBright], [25, 2, 7, P.gravelDry],
  ], 'scattered_ledgers_and_coins');
  // V2 open spoked wheel quadrants + fractured upper rim & recessed coach window
  c.carveFineBox(26, 41, 24, 32, 47, 30);
  c.carveFineBox(34, 41, 24, 40, 47, 30);
  c.carveFineBox(26, 49, 24, 32, 55, 30);
  c.carveFineBox(35, 50, 24, 42, 57, 30); // snapped wheel rim gap!
  c.fineBox(31, 46, 23, 35, 50, 31, P.brassGilded, 'wheel_axle_cap');
  // Mud wheel spoke hollows
  c.carveFineBox(65, 6, 47, 70, 12, 52);
  c.carveFineBox(72, 6, 53, 76, 12, 58);
  // Recessed coach side window & pried crate lid gap
  c.carveFineBox(35, 21, 47, 46, 31, 51);
  c.fineBox(35, 21, 46, 46, 31, 47, P.bannerNavy, 'velvet_cabin_interior');
  return c;
}

/** 8. 折旗荒弃营地 (`biome_wonder`) */
function sculptSnappedBannerCamp() {
  const c = createClueVoxelCollector(28, 24, 26, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addOctSlab(0, 2, 14, 13, 12, 11, P.turfDeep, 'trampled_camp_turf', 'turf_mottle', P.mudRut);
  // Half-collapsed canvas ridge tent & snapped timber ridgepole
  c.addBox(5, 2, 6, 16, 9, 15, P.canvasTorn, 'collapsed_tent_canvas', 'plank_grain', P.cedarWeathered);
  c.addBox(7, 9, 9, 14, 11, 12, P.oakWarm, 'broken_ridge_beam');
  // Snapped regimental navy-and-gold banner pole leaning diagonally
  c.addBox(17, 2, 8, 19, 17, 10, P.oakDark, 'splintered_flagstaff');
  c.addBox(18, 10, 10, 24, 16, 12, P.bannerNavy, 'torn_heraldic_banner', 'rift_vein', P.goldLeaf);
  // Cold ash fire-pit, overturned ration crate & abandoned steel halberd
  c.addBox(11, 2, 17, 16, 4, 21, P.charredStone, 'cold_ash_pit', 'turf_mottle', P.gravelDry);
  c.addBox(18, 2, 16, 23, 6, 20, P.oakWarm, 'overturned_supply_crate');
  c.addBox(6, 2, 17, 10, 4, 19, P.steelClean, 'dropped_halberd_head');
  c.dabList([
    [18, 17, 9, P.brassGilded], [21, 13, 12, P.cordCrimson],
    [13, 4, 19, P.emberRed], [20, 6, 18, P.parchmentPage],
    [8, 4, 18, P.silverBright], [5, 2, 20, P.lichenPale],
  ], 'regimental_crest_and_clues');
  return c;
}

/** 9. 余温无人石灶 (`prop`) */
function sculptWarmUnattendedHearth() {
  const c = createClueVoxelCollector(24, 20, 24, { voxelSizeMeters: CLUE_PROP_VOXEL_M, gridScale: 2 });
  c.addOctSlab(0, 2, 12, 12, 10, 10, P.turfMid, 'roadside_clearing', 'turf_mottle', P.soilDark);
  // River-cobble hearth kerb with live glowing embers & suspended copper stew kettle
  c.addOctSlab(2, 5, 11, 11, 5, 5, P.pebbleWet, 'river_stone_hearth', 'strata_band', P.graniteMid);
  c.addBox(9, 3, 9, 13, 6, 13, P.charredStone, 'live_charcoal_bed', 'ember_pulse', P.emberOrange);
  c.addBox(7, 5, 10, 8, 15, 12, P.ironForged, 'pot_trammel_post_w');
  c.addBox(14, 5, 10, 15, 15, 12, P.ironForged, 'pot_trammel_post_e');
  c.addBox(7, 14, 10, 15, 15, 12, P.ironForged, 'pot_crossbar');
  c.addBox(9, 8, 9, 13, 14, 13, P.copperWarm, 'simmer_copper_pot');
  c.addBox(10, 12, 10, 12, 13, 12, P.amberHoney, 'hot_stew_surface');
  // Split cedar sitting log with two half-eaten bowls & dropped silver cloak brooch
  c.addBox(6, 2, 17, 18, 5, 20, P.cedarWeathered, 'log_bench', 'plank_grain', P.oakWarm);
  c.addBox(16, 2, 9, 20, 6, 14, P.leatherSaddle, 'unstrapped_bedroll');
  c.dabList([
    [10, 6, 11, P.emberRed], [11, 6, 12, P.lanternCore],
    [9, 5, 18, P.parchmentPage], [14, 5, 18, P.parchmentPage],
    [12, 5, 19, P.silverBright], [17, 6, 11, P.cordCrimson], [5, 2, 7, P.mossBright],
  ], 'half_full_bowls_and_brooch');
  return c;
}

/** 10. 断桥遗落行囊 (`biome_wonder`) */
function sculptSeveredBridgeSatchel() {
  const c = createClueVoxelCollector(28, 26, 26, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addBox(2, 0, 2, 26, 4, 18, P.ochreCliff, 'gorge_ledge_bedrock', 'strata_band', P.graniteMid);
  c.addBox(3, 4, 3, 25, 6, 15, P.turfDeep, 'cliff_verge_turf', 'turf_mottle', P.mossBright);
  // Twin stone-and-timber suspension bridge bollards at chasm edge (+Z)
  c.addBox(5, 6, 11, 9, 18, 15, P.oakDark, 'bridge_bollard_w');
  c.addBox(19, 6, 11, 23, 18, 15, P.oakDark, 'bridge_bollard_e');
  c.addBox(6, 13, 15, 8, 15, 21, P.hempCord, 'clean_cut_cable_w');
  c.addBox(20, 13, 15, 22, 15, 20, P.hempCord, 'clean_cut_cable_e');
  // Broken bridge planks dangling against cliff lip + snagged courier leather satchel!
  c.addBox(9, 4, 15, 19, 6, 20, P.oakWarm, 'splintered_deck_planks', 'plank_grain', P.cedarWeathered);
  c.addBox(12, 2, 18, 17, 5, 22, P.vineGreen, 'cliff_root_snag');
  c.addBox(13, 5, 19, 17, 9, 22, P.leatherSaddle, 'snagged_courier_satchel');
  // Knife-slash evidence & dropped brass spyglass near bollard
  c.addBox(9, 6, 8, 13, 8, 11, P.limestoneLight, 'warning_milepost');
  c.dabList([
    [15, 8, 22, P.brassGilded], [14, 9, 21, P.waxSealRed], [16, 9, 20, P.parchmentPage],
    [7, 15, 20, P.tasselScarlet], [18, 6, 12, P.silverBright], [22, 6, 7, P.flowerWhite],
  ], 'satchel_buckle_and_cut_fray');
  return c;
}

/** 11. 攒箭旧指路牌 (`prop`) */
function sculptArrowRiddledSignpost() {
  const c = createClueVoxelCollector(22, 28, 22, { voxelSizeMeters: CLUE_PROP_VOXEL_M, gridScale: 2 });
  c.addOctSlab(0, 2, 11, 11, 9, 9, P.gravelDry, 'crossroads_cairn_pad', 'turf_mottle', P.turfDeep);
  c.addOctSlab(2, 6, 11, 11, 5, 5, P.graniteMid, 'milestone_stone_collar', 'strata_band', P.slateGrey);
  // Tall weathered oak signpost with two directional arms & tilted iron lantern
  c.addBox(10, 6, 10, 13, 25, 13, P.oakDark, 'oak_sign_mast');
  c.addBox(4, 19, 10, 12, 22, 12, P.cedarWeathered, 'west_road_arm');
  c.addBox(12, 16, 11, 20, 19, 13, P.oakWarm, 'east_road_arm');
  c.addBox(8, 13, 13, 11, 17, 15, P.ironForged, 'dented_crossroad_lantern');
  // Torn wax-sealed parchment notice pinned to post by black- and red-fletched iron arrows!
  c.addBox(10, 11, 13, 13, 15, 14, P.parchmentPage, 'pinned_bounty_notice');
  c.addBox(11, 13, 14, 12, 14, 18, P.ironRusted, 'arrow_shaft_1');
  c.addBox(6, 20, 12, 7, 21, 17, P.ironRusted, 'arrow_shaft_2');
  c.addBox(16, 17, 13, 17, 18, 18, P.steelClean, 'arrow_shaft_3');
  c.dabList([
    [11, 13, 18, P.tasselScarlet], [6, 20, 17, P.basaltBlack], [16, 17, 18, P.sulfurYellow],
    [12, 12, 14, P.waxSealRed], [9, 15, 15, P.lanternAmber],
    [11, 25, 11, P.brassTarnished], [6, 2, 14, P.mossBright],
  ], 'arrow_fletchings_and_seal');
  return c;
}

/** 12. 三重锁沉铁箱 (`prop`) */
function sculptTripleLockedIronChest() {
  const c = createClueVoxelCollector(24, 18, 22, { voxelSizeMeters: CLUE_PROP_VOXEL_M, gridScale: 2 });
  c.addBox(2, 0, 2, 22, 3, 20, P.mudRut, 'sunken_bog_mud', 'turf_mottle', P.turfDeep);
  c.addBox(4, 2, 4, 20, 4, 17, P.pebbleWet, 'stone_settle_bed');
  // Heavy black-iron coffer bound in crisscrossed brass chains
  c.addBox(6, 4, 6, 18, 11, 15, P.ironForged, 'black_iron_coffer', 'strata_band', P.basaltDark);
  c.addBox(6, 11, 6, 18, 13, 15, P.basaltBlack, 'domed_coffer_lid');
  c.addBox(8, 4, 5, 10, 13, 16, P.brassTarnished, 'chain_strap_west');
  c.addBox(14, 4, 5, 16, 13, 16, P.brassTarnished, 'chain_strap_east');
  // Three distinct colored warded padlocks across the front clasp (+Z)
  c.addBox(8, 8, 15, 10, 11, 17, P.copperWarm, 'padlock_copper');
  c.addBox(11, 8, 15, 13, 11, 17, P.silverBright, 'padlock_veinsilver');
  c.addBox(14, 8, 15, 16, 11, 17, P.bronzeVerdigris, 'padlock_jade_bronze');
  // Snapped steel crowbar & oilskin map corner beside chest
  c.addBox(16, 3, 16, 21, 5, 18, P.steelClean, 'snapped_crowbar');
  c.dabList([
    [12, 10, 17, P.riftCyan], [15, 10, 17, P.jadeFlame], [9, 10, 17, P.goldLeaf],
    [5, 3, 16, P.parchmentPage], [6, 3, 17, P.waxSealRed],
    [4, 3, 6, P.mossBright], [19, 3, 6, P.lichenPale],
  ], 'lock_runes_and_pried_bar');
  return c;
}

// ============================================================================
// Theme 3: 隐秘祭坛与民俗禁忌 (6 sites)
// ============================================================================

/** 13. 挂铃枯树祭坛 (`biome_wonder`) */
function sculptBellHungWitheredAltar() {
  const c = createClueVoxelCollector(28, 30, 26, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addOctSlab(0, 2, 14, 13, 12, 11, P.turfDeep, 'forest_glade_base', 'turf_mottle', P.soilDark);
  c.addOctSlab(2, 6, 14, 13, 8, 8, P.graniteMid, 'dry_stone_altar_cairn', 'strata_band', P.slateGrey);
  c.addBox(12, 6, 11, 16, 20, 15, P.deadwoodBleached, 'gnarled_trunk', 'plank_grain', P.boneAged);
  c.addBox(6, 18, 11, 13, 21, 14, P.deadwoodBleached, 'limb_west');
  c.addBox(15, 19, 12, 22, 22, 15, P.deadwoodBleached, 'limb_east');
  c.addBox(12, 20, 7, 15, 26, 12, P.boneAged, 'limb_north_crown');
  c.addBox(7, 14, 12, 9, 18, 13, P.cordCrimson, 'bell_cord_w1');
  c.addBox(7, 12, 12, 9, 14, 14, P.brassGilded, 'hanging_bell_w1');
  c.addBox(19, 15, 13, 21, 19, 14, P.cordCrimson, 'bell_cord_e1');
  c.addBox(19, 13, 13, 21, 15, 15, P.brassTarnished, 'hanging_bell_e1');
  c.addBox(12, 6, 15, 16, 8, 19, P.marbleWhite, 'cracked_offering_basin');
  c.dabList([
    [13, 16, 15, P.tasselScarlet], [14, 15, 15, P.cordCrimson],
    [13, 22, 7, P.brassGilded], [14, 8, 17, P.emberRed],
    [9, 6, 17, P.parchmentPage], [6, 2, 18, P.mossBright], [21, 2, 9, P.lichenPale],
  ], 'scarlet_ribbons_and_ash');
  // V2 forked deadwood twigs, hollow trunk knot, flared bronze bell skirts & fluttering crimson ribbons
  c.carveFineBox(39, 28, 42, 44, 38, 45);
  c.fineBox(39, 28, 41, 44, 38, 42, P.charredBark, 'hollow_trunk_interior');
  c.fineBox(15, 61, 33, 20, 68, 37, P.boneAged, 'forked_twig_west_up');
  c.fineBox(63, 64, 37, 68, 72, 41, P.boneAged, 'forked_twig_east_up');
  // Flared bell skirts + clappers + dangling scarlet silk tails
  c.fineBox(20, 34, 35, 28, 37, 43, P.brassGilded, 'flared_bell_rim_w');
  c.fineBox(23, 31, 38, 25, 34, 40, P.goldLeaf, 'bell_clapper_w');
  c.fineBox(23, 25, 39, 25, 31, 40, P.tasselScarlet, 'bell_ribbon_tail_w');
  c.fineBox(56, 37, 38, 64, 40, 46, P.bronzeVerdigris, 'flared_bell_rim_e');
  c.fineBox(59, 34, 41, 61, 37, 43, P.goldLeaf, 'bell_clapper_e');
  c.fineBox(59, 28, 42, 61, 34, 43, P.cordCrimson, 'bell_ribbon_tail_e');
  c.carveFineBox(38, 21, 47, 46, 27, 55);
  c.fineBox(41, 21, 50, 44, 23, 53, P.emberRed, 'basin_ember_ash');
  return c;
}

/** 14. 熄灭石灯方阵 (`biome_wonder`) */
function sculptSnuffedStoneLanterns() {
  const c = createClueVoxelCollector(28, 22, 28, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addBox(2, 0, 2, 26, 2, 26, P.turfDeep, 'moss_court_earth', 'turf_mottle', P.mossBright);
  c.addBox(4, 2, 4, 24, 4, 24, P.slateGrey, 'flagstone_paving', 'turf_mottle', P.graniteMid);
  // Four outer granite pillar lanterns choked with black soot + one central jade-lit stone lantern!
  for (const [lx, lz, tag] of [
    [6, 6, 'nw'],
    [19, 6, 'ne'],
    [6, 19, 'sw'],
    [19, 19, 'se'],
  ]) {
    c.addBox(lx, 4, lz, lx + 3, 11, lz + 3, P.graniteMid, `lantern_shaft_${tag}`);
    c.addBox(lx, 11, lz, lx + 3, 14, lz + 3, P.charredStone, `snuffed_firebox_${tag}`);
    c.addBox(lx - 1, 14, lz - 1, lx + 4, 16, lz + 4, P.limestoneLight, `lantern_cap_${tag}`);
  }
  // Central taller shrine lantern burning cold jade-green!
  c.addBox(12, 4, 12, 16, 13, 16, P.limestoneLight, 'center_lantern_pedestal');
  c.addBox(12, 13, 12, 16, 17, 16, P.jadeFlame, 'eerie_jade_wick_chamber', 'rift_vein', P.fulguriteEmerald);
  c.addBox(11, 17, 11, 17, 19, 17, P.slateGrey, 'center_pagoda_eave');
  c.dabList([
    [13, 19, 13, P.brassTarnished], [14, 4, 19, P.cordCrimson],
    [10, 4, 14, P.saltCrust], [17, 4, 14, P.saltCrust],
    [7, 12, 9, P.boneAged], [20, 12, 22, P.lichenPale], [14, 15, 16, P.lanternCore],
  ], 'soot_salt_and_jade_wick');
  return c;
}

/** 15. 苔衣无面石像 (`biome_wonder`) */
function sculptFacelessMossStatues() {
  const c = createClueVoxelCollector(28, 24, 28, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addOctSlab(0, 2, 14, 14, 12, 12, P.turfDeep, 'sunken_hollow_turf', 'turf_mottle', P.mossBright);
  c.addOctSlab(2, 4, 14, 14, 9, 9, P.slateGrey, 'sunken_altar_basin');
  // Four inward-facing kneeling limestone statues with flat chiselled-off faces & moss cloaks
  c.addBox(5, 4, 12, 9, 16, 16, P.limestoneLight, 'statue_west', 'strata_band', P.mossBright);
  c.addBox(19, 4, 12, 23, 16, 16, P.limestoneLight, 'statue_east', 'strata_band', P.mossBright);
  c.addBox(12, 4, 5, 16, 17, 9, P.limestoneLight, 'statue_north', 'strata_band', P.turfMid);
  c.addBox(12, 4, 19, 16, 15, 23, P.graniteMid, 'statue_south_broken');
  // Smooth chiselled flat face planes (marbleWhite) facing center
  c.addBox(9, 12, 13, 10, 15, 15, P.marbleWhite, 'flat_face_w');
  c.addBox(18, 12, 13, 19, 15, 15, P.marbleWhite, 'flat_face_e');
  c.addBox(13, 13, 9, 15, 16, 10, P.marbleWhite, 'flat_face_n');
  // Central stone offering table with fresh white wildflowers, iron chisel & brass coin
  c.addBox(12, 4, 12, 16, 7, 16, P.basaltDark, 'central_offering_block');
  c.dabList([
    [13, 7, 13, P.flowerWhite], [14, 7, 14, P.flowerWhite], [15, 7, 13, P.cordCrimson],
    [11, 4, 15, P.steelClean], [16, 4, 11, P.brassGilded],
    [7, 16, 14, P.lichenPale], [14, 17, 7, P.vineGreen], [14, 4, 17, P.lanternAmber],
  ], 'fresh_flowers_and_chisel');
  return c;
}

/** 16. 红绳封口古井 (`prop`) */
function sculptRedCordSealedWell() {
  const c = createClueVoxelCollector(24, 22, 24, { voxelSizeMeters: CLUE_PROP_VOXEL_M, gridScale: 2 });
  c.addOctSlab(0, 2, 12, 12, 10, 10, P.pebbleWet, 'damp_well_courtyard', 'turf_mottle', P.mossBright);
  // Octagonal lichen-spotted granite wellhead wall (y: 2..10)
  c.addOctSlab(2, 10, 12, 12, 7, 7, P.graniteMid, 'ancient_well_curb', 'strata_band', P.slateGrey);
  // Heavy weathered oak cover planks & crisscrossed crimson binding ropes + lead seals
  c.addBox(6, 10, 6, 18, 12, 18, P.oakDark, 'sealed_well_planks', 'plank_grain', P.cedarWeathered);
  c.addBox(6, 12, 11, 18, 13, 13, P.cordCrimson, 'red_rope_ew');
  c.addBox(11, 12, 6, 13, 13, 18, P.cordCrimson, 'red_rope_ns');
  // Timber windlass arch frame above well with frayed rope & nailed paper talismans
  c.addBox(5, 10, 11, 7, 20, 13, P.oakWarm, 'windlass_post_w');
  c.addBox(17, 10, 11, 19, 20, 13, P.oakWarm, 'windlass_post_e');
  c.addBox(5, 19, 10, 19, 21, 14, P.oakDark, 'windlass_crossbeam');
  c.dabList([
    [12, 13, 12, P.brassGilded], [9, 12, 18, P.parchmentPage], [15, 11, 18, P.parchmentPage],
    [9, 11, 18, P.waxSealRed], [14, 12, 14, P.riftCyan],
    [12, 18, 12, P.hempCord], [6, 15, 13, P.ironRusted], [4, 2, 15, P.turfDeep],
  ], 'talismans_and_seep_glow');
  return c;
}

/** 17. 盐壳海神木雕 (`prop`) */
function sculptSaltCrustedTotemPile() {
  const c = createClueVoxelCollector(24, 26, 22, { voxelSizeMeters: CLUE_PROP_VOXEL_M, gridScale: 2 });
  c.addOctSlab(0, 2, 12, 11, 10, 9, P.sandOchre, 'shingle_beach_base', 'turf_mottle', P.pebbleWet);
  c.addBox(5, 2, 6, 19, 5, 16, P.basaltDark, 'wave_worn_reef_plinth');
  // Weathered driftwood sea-deity totem encrusted half-way in white sea-salt crystals
  c.addBox(9, 5, 8, 15, 22, 13, P.cedarWeathered, 'sea_totem_core', 'plank_grain', P.oakWarm);
  c.addBox(8, 7, 8, 16, 13, 14, P.saltCrust, 'crystalline_salt_crust', 'turf_mottle', P.marbleWhite);
  c.addBox(7, 16, 9, 17, 19, 12, P.bannerNavy, 'faded_painted_wings', 'rift_vein', P.bronzeVerdigris);
  c.addBox(10, 22, 9, 14, 25, 12, P.brassTarnished, 'trident_crown_crest');
  // Rusted iron anchor fluke & turquoise glass fisherman floats at base
  c.addBox(5, 5, 12, 9, 9, 15, P.ironRusted, 'rusted_anchor_fluke');
  c.addBox(15, 5, 13, 18, 8, 16, P.celadonBlade, 'glass_net_float', 'rift_vein', P.riftAzure);
  c.dabList([
    [10, 19, 13, P.goldLeaf], [13, 19, 13, P.goldLeaf],
    [16, 8, 14, P.hempCord], [7, 5, 7, P.cordCrimson],
    [18, 2, 15, P.waterShoal], [6, 2, 16, P.lichenPale],
  ], 'totem_eyes_and_floats');
  return c;
}

/** 18. 彩绘兽骨洞门 (`biome_wonder`) */
function sculptPaintedBoneCaveArch() {
  const c = createClueVoxelCollector(30, 28, 24, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addBox(2, 0, 3, 28, 3, 21, P.ochreCliff, 'cave_threshold_rock', 'strata_band', P.soilDark);
  // Dark rock-shelter cliff mouth at rear (-Z)
  c.addBox(4, 3, 4, 26, 22, 11, P.basaltDark, 'cliff_mouth_mass', 'strata_band', P.slateGrey);
  c.addBox(10, 3, 9, 20, 16, 12, P.charredStone, 'dark_cave_throat');
  // Giant bleached beast-rib arches painted in vermilion, ochre & indigo stripes framing portal!
  c.addBox(6, 3, 12, 10, 21, 16, P.boneBleached, 'painted_rib_pier_w', 'strata_band', P.cordCrimson);
  c.addBox(20, 3, 12, 24, 21, 16, P.boneBleached, 'painted_rib_pier_e', 'strata_band', P.indigoChart);
  c.addBox(8, 20, 11, 22, 24, 16, P.boneAged, 'interlocked_jaw_lintel', 'rift_vein', P.tasselScarlet);
  c.addBox(12, 24, 12, 18, 27, 15, P.boneBleached, 'horned_crest_skull');
  // Feathered bone chimes & ochre fire bowl at threshold
  c.addBox(7, 3, 17, 10, 6, 20, P.copperWarm, 'ochre_paint_bowl');
  c.dabList([
    [13, 26, 15, P.sulfurYellow], [16, 26, 15, P.sulfurYellow],
    [11, 19, 15, P.goldLeaf], [18, 19, 15, P.riftCyan],
    [8, 6, 18, P.emberOrange], [22, 3, 18, P.turfMid], [5, 3, 18, P.mossBright],
  ], 'totem_stripes_and_chimes');
  return c;
}

// ============================================================================
// Theme 4: 巨兽痕迹与生态突变 (6 sites)
// ============================================================================

/** 19. 半透巨蛇蜕皮 (`biome_wonder`) */
function sculptTranslucentSerpentSlough() {
  const c = createClueVoxelCollector(30, 20, 26, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addBox(2, 0, 2, 28, 2, 24, P.turfDeep, 'crushed_fern_glade', 'turf_mottle', P.mossBright);
  c.addBox(5, 2, 7, 12, 11, 14, P.graniteMid, 'scrape_boulder_w', 'strata_band', P.slateGrey);
  c.addBox(17, 2, 11, 24, 10, 18, P.slateGrey, 'scrape_boulder_e');
  c.addBox(4, 2, 14, 11, 6, 19, P.serpentScalePale, 'slough_tail_coil', 'rift_vein', P.serpentScaleIrid);
  c.addBox(8, 6, 10, 18, 13, 15, P.serpentScaleIrid, 'slough_arched_torso', 'claw_gash', P.frostIce);
  c.addBox(16, 10, 12, 23, 15, 17, P.serpentScalePale, 'slough_hood_crest', 'rift_vein', P.sulfurYellow);
  c.addBox(21, 5, 15, 26, 11, 20, P.frostIce, 'split_jaw_husk');
  c.dabList([
    [12, 13, 12, P.sulfurYellow], [15, 13, 13, P.sulfurYellow], [19, 15, 14, P.amberHoney],
    [24, 9, 19, P.riftCyan], [7, 11, 9, P.lichenPale],
    [14, 2, 19, P.flowerWhite], [20, 2, 6, P.vineGreen], [9, 2, 5, P.soilDark],
  ], 'iridescent_dorsal_scales');
  // V2 curved tapered scale spine + carved hollow tubular husk cavity & split jaw opening
  c.sculptSpine(
    [
      { x: 18, y: 11, z: 50, rx: 4.0, ry: 3.5, rz: 4.0, color: P.serpentScalePale },
      { x: 35, y: 29, z: 38, rx: 5.0, ry: 4.5, rz: 5.0, color: P.serpentScaleIrid },
      { x: 56, y: 36, z: 43, rx: 5.2, ry: 4.5, rz: 5.0, color: P.serpentScalePale },
      { x: 70, y: 22, z: 53, rx: 5.0, ry: 4.5, rz: 5.0, color: P.frostIce },
    ],
    { stepsPerSeg: 6 },
    'curved_serpent_husk_tube'
  );
  // Carve hollow shed-skin tunnel cavity & dorsal emergence split seam
  c.carveFineBox(66, 17, 49, 78, 28, 59);
  c.carveFineBox(51, 33, 41, 63, 42, 46);
  c.carveFineBox(29, 26, 36, 48, 35, 41);
  c.carveFineBox(12, 8, 47, 22, 15, 53);
  return c;
}

/** 20. 焦痕巨爪古木 (`biome_wonder`) */
function sculptClawCharredGreatTrunk() {
  const c = createClueVoxelCollector(28, 28, 26, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addOctSlab(0, 2, 14, 13, 12, 11, P.soilDark, 'forest_root_earth', 'turf_mottle', P.turfDeep);
  c.addOctSlab(2, 5, 14, 13, 9, 9, P.oakDark, 'buttress_roots', 'plank_grain', P.mossBright);
  // Massive ancient cedar stump riven cleanly at top, fronted by 3 smoldering diagonal claw trenches!
  c.addBox(8, 5, 8, 20, 22, 18, P.oakWarm, 'great_cedar_bole', 'plank_grain', P.cedarWeathered);
  c.addBox(10, 12, 9, 18, 25, 16, P.parchmentPage, 'splintered_heartwood');
  c.addBox(8, 7, 17, 19, 19, 19, P.charredBark, 'scorched_claw_face', 'claw_gash', P.emberRed);
  // Three glowing parallel claw gouges + crystallized amber sap & wedged talon shard
  c.addBox(9, 9, 18, 11, 17, 19, P.emberOrange, 'claw_furrow_1');
  c.addBox(13, 8, 18, 15, 18, 19, P.emberRed, 'claw_furrow_2');
  c.addBox(17, 10, 18, 19, 17, 19, P.emberOrange, 'claw_furrow_3');
  c.addBox(14, 11, 18, 16, 13, 20, P.boneBleached, 'embedded_talon_tip');
  c.dabList([
    [8, 8, 18, P.amberHoney], [12, 7, 18, P.amberHoney], [16, 6, 18, P.lanternAmber],
    [14, 14, 19, P.lanternCore], [6, 5, 13, P.fungusGlow], [21, 2, 16, P.turfMid],
  ], 'crystallized_sap_and_talon');
  return c;
}

/** 21. 晶化悬崖蜂巢 (`prop`) */
function sculptCrystallizedCliffHive() {
  const c = createClueVoxelCollector(24, 28, 22, { voxelSizeMeters: CLUE_PROP_VOXEL_M, gridScale: 2 });
  c.addBox(2, 0, 2, 22, 3, 20, P.graniteMid, 'crag_foot_ledge', 'strata_band', P.turfDeep);
  // Steep rock cliff face & upper overhang (-Z, y: 3..26)
  c.addBox(4, 3, 3, 20, 26, 10, P.slateGrey, 'cliff_wall', 'strata_band', P.basaltDark);
  c.addBox(4, 21, 10, 20, 26, 16, P.graniteMid, 'cliff_overhang_brow');
  // Tiered crystallized amber-gold & amethyst-violet honeycomb clusters hanging under brow (6-connected!)
  c.addBox(7, 13, 10, 17, 21, 15, P.amberHoney, 'upper_crystal_comb', 'claw_gash', P.lanternAmber);
  c.addBox(9, 8, 10, 15, 13, 14, P.goldLeaf, 'lower_honey_spire', 'rift_vein', P.amethystCrystal);
  // Solidified golden resin pool & purple wildflower cluster on rock shelf below
  c.addBox(8, 3, 11, 16, 5, 16, P.amberHoney, 'solid_nectar_pool', 'turf_mottle', P.goldLeaf);
  c.addBox(16, 3, 13, 20, 6, 17, P.fumePlum, 'mutated_cliff_flora', 'turf_mottle', P.mossBright);
  c.dabList([
    [11, 16, 15, P.lanternCore], [14, 18, 15, P.amethystCrystal],
    [6, 3, 14, P.parchmentPage], [7, 3, 15, P.steelClean],
    [12, 5, 14, P.sulfurYellow], [5, 3, 17, P.lichenPale],
  ], 'resin_drips_and_smoker_can');
  return c;
}

/** 22. 余温巨兽石巢 (`prop`) */
function sculptSteamingUnhatchedEgg() {
  const c = createClueVoxelCollector(24, 22, 24, { voxelSizeMeters: CLUE_PROP_VOXEL_M, gridScale: 2 });
  c.addOctSlab(0, 2, 12, 12, 10, 10, P.ochreCliff, 'volcanic_gravel_pad', 'turf_mottle', P.soilDark);
  // Bordered nest of interwoven charred branches, warm river pebbles & down feathers
  c.addOctSlab(2, 6, 12, 12, 8, 8, P.oakDark, 'woven_bough_nest', 'plank_grain', P.charredBark);
  c.addOctSlab(4, 7, 12, 12, 6, 6, P.pebbleWet, 'heated_nest_pebbles', 'strata_band', P.emberRed);
  // Waist-high obsidian-and-crimson speckled beast egg pulsing with golden heat bands (y: 7..19)
  c.addOctSlab(7, 16, 12, 12, 4, 4, P.basaltBlack, 'egg_lower_shell', 'strata_band', P.cordCrimson);
  c.addOctSlab(16, 19, 12, 12, 3, 3, P.cordCrimson, 'egg_crown_dome', 'strata_band', P.goldLeaf);
  c.addBox(11, 19, 11, 13, 20, 13, P.lanternAmber, 'egg_apex_crest');
  c.dabList([
    [12, 12, 16, P.lanternCore], [13, 14, 16, P.emberOrange], [9, 11, 15, P.goldLeaf],
    [16, 6, 15, P.boneBleached], [7, 6, 15, P.sulfurYellow],
    [18, 2, 17, P.brassGilded], [5, 2, 8, P.mossBright],
  ], 'heat_veins_and_shell_flecks');
  return c;
}

/** 23. 蓝菌覆骨兽冢 (`biome_wonder`) */
function sculptBlueFungusBoneMound() {
  const c = createClueVoxelCollector(30, 24, 26, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addOctSlab(0, 2, 15, 13, 13, 11, P.turfDeep, 'spore_damp_turf', 'turf_mottle', P.fungusBlue);
  c.addOctSlab(2, 4, 15, 13, 10, 9, P.soilDark, 'peat_mound_bed', 'turf_mottle', P.mossBright);
  // Giant horned behemoth skull (-X) & three towering rib arches along X
  c.addBox(5, 4, 9, 11, 12, 17, P.boneBleached, 'behemoth_skull', 'strata_band', P.boneAged);
  c.addBox(4, 10, 7, 8, 15, 9, P.boneAged, 'horn_north');
  c.addBox(4, 10, 17, 8, 15, 19, P.boneAged, 'horn_south');
  c.addBox(13, 4, 8, 15, 17, 18, P.boneBleached, 'rib_arch_1');
  c.addBox(17, 4, 8, 19, 16, 18, P.boneAged, 'rib_arch_2');
  c.addBox(21, 4, 9, 23, 14, 17, P.boneBleached, 'rib_arch_3');
  // Terraced bioluminescent cobalt & cyan shelf fungi sprouting from ribs & spine!
  c.addBox(12, 9, 16, 17, 11, 20, P.fungusBlue, 'shelf_fungus_s1', 'turf_mottle', P.fungusGlow);
  c.addBox(16, 12, 7, 21, 14, 10, P.fungusGlow, 'shelf_fungus_n2', 'turf_mottle', P.riftCyan);
  c.addBox(10, 4, 11, 22, 8, 15, P.fungusBlue, 'spine_mycelium_cluster', 'rift_vein', P.fungusGlow);
  c.dabList([
    [14, 11, 19, P.lanternCore], [18, 14, 8, P.riftCyan],
    [8, 4, 19, P.jadeFlame], [23, 4, 16, P.fumePlum],
    [24, 4, 11, P.ironRusted], [7, 12, 13, P.charredStone],
  ], 'glowing_spore_caps');
  return c;
}

/** 24. 金羽散落岩巢 (`prop`) */
function sculptGoldPlumeCragEyrie() {
  const c = createClueVoxelCollector(24, 24, 24, { voxelSizeMeters: CLUE_PROP_VOXEL_M, gridScale: 2 });
  c.addOctSlab(0, 4, 12, 12, 10, 10, P.graniteMid, 'crag_pinnacle_base', 'strata_band', P.slateGrey);
  c.addOctSlab(4, 9, 12, 12, 8, 8, P.ochreCliff, 'crag_upper_table', 'strata_band', P.limestoneLight);
  // Thick woven pine-branch eyrie bowl atop crag (y: 9..14)
  c.addOctSlab(9, 13, 12, 12, 7, 7, P.cedarWeathered, 'eyrie_branch_wall', 'plank_grain', P.oakDark);
  c.addOctSlab(10, 12, 12, 12, 5, 5, P.bambooAged, 'dry_grass_lining');
  // Gleaming metallic gold primary feathers, cracked turquoise eggshell & regurgitated silver armor!
  c.addBox(7, 12, 10, 12, 16, 12, P.goldLeaf, 'giant_golden_plume_1', 'rift_vein', P.lanternAmber);
  c.addBox(13, 12, 13, 18, 17, 15, P.brassGilded, 'giant_golden_plume_2', 'rift_vein', P.goldLeaf);
  c.addBox(10, 12, 12, 14, 15, 15, P.celadonBlade, 'cracked_turquoise_shell');
  c.addBox(12, 12, 8, 16, 14, 11, P.silverBright, 'regurgitated_pauldron');
  c.dabList([
    [16, 17, 14, P.lanternCore], [8, 15, 11, P.amberHoney],
    [6, 4, 17, P.goldLeaf], [18, 4, 16, P.goldLeaf],
    [9, 13, 9, P.boneBleached], [14, 14, 9, P.cordCrimson], [5, 4, 7, P.lichenPale],
  ], 'fallen_plumes_and_buckles');
  return c;
}

// ============================================================================
// Theme 5: 尘封机关与地下秘门 (6 sites)
// ============================================================================

/** 25. 藤链封锁古门 (`biome_wonder`) */
function sculptChainedVineVaultDoor() {
  const c = createClueVoxelCollector(30, 28, 22, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addBox(2, 0, 2, 28, 3, 20, P.turfDeep, 'hillside_threshold', 'turf_mottle', P.slateGrey);
  // Earthen hillside bank & carved ancient ashlar portal frame (-Z, y: 3..25)
  c.addBox(3, 3, 3, 27, 22, 10, P.soilDark, 'hillside_earth_bank', 'turf_mottle', P.turfMid);
  c.addBox(6, 3, 9, 10, 23, 14, P.limestoneLight, 'portal_pilaster_w', 'strata_band', P.graniteMid);
  c.addBox(20, 3, 9, 24, 23, 14, P.limestoneLight, 'portal_pilaster_e', 'strata_band', P.graniteMid);
  c.addBox(5, 22, 8, 25, 26, 15, P.graniteMid, 'carved_pediment_lintel');
  // Recessed bronze-and-stone double vault doors barred by heavy iron chains & flowering vines
  c.addBox(10, 3, 10, 20, 22, 12, P.basaltDark, 'sealed_double_doors', 'strata_band', P.bronzeVerdigris);
  c.addBox(9, 11, 12, 21, 13, 14, P.ironRusted, 'heavy_cross_chain_1');
  c.addBox(10, 15, 12, 20, 17, 13, P.ironForged, 'heavy_cross_chain_2');
  c.addBox(7, 8, 13, 12, 22, 15, P.vineGreen, 'creeping_ivy_curtain', 'turf_mottle', P.mossBright);
  c.dabList([
    [15, 12, 14, P.silverBright], [16, 12, 14, P.silverBright],
    [14, 10, 12, P.brassGilded], [9, 17, 15, P.flowerWhite], [10, 20, 15, P.tasselScarlet],
    [18, 3, 16, P.steelClean], [15, 25, 15, P.riftCyan],
  ], 'hacksawed_link_and_keyhole');
  return c;
}

/** 26. 半露黄铜齿井 (`biome_wonder`) */
function sculptHalfExposedGearShaft() {
  const c = createClueVoxelCollector(28, 22, 28, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addOctSlab(0, 3, 14, 14, 12, 12, P.turfMid, 'collapsed_meadow_rim', 'turf_mottle', P.soilDark);
  c.addOctSlab(2, 6, 14, 14, 9, 9, P.slateGrey, 'exposed_masonry_collar', 'strata_band', P.basaltDark);
  // Sunken shaft housing giant interlocking tarnished-brass & steel cogwheels jammed by fallen rock
  c.addOctSlab(4, 8, 12, 13, 5, 5, P.brassGilded, 'giant_horizontal_cog', 'claw_gash', P.brassTarnished);
  c.addBox(15, 5, 11, 19, 17, 17, P.steelClean, 'vertical_drive_wheel', 'strata_band', P.ironForged);
  c.addBox(11, 7, 12, 15, 12, 16, P.graniteMid, 'wedged_granite_block');
  c.addBox(8, 5, 14, 11, 14, 17, P.copperWarm, 'steam_exhaust_standpipe');
  c.dabList([
    [15, 11, 16, P.riftCyan], [15, 12, 17, P.lanternCore],
    [9, 14, 15, P.fumePlum], [10, 8, 10, P.amberHoney],
    [20, 6, 18, P.leatherSaddle], [7, 3, 20, P.mossBright], [21, 3, 8, P.flowerWhite],
  ], 'jam_sparks_and_oil_sheen');
  return c;
}

/** 27. 星图刻纹石盘 (`prop`) */
function sculptStarEngravedStoneDial() {
  const c = createClueVoxelCollector(24, 16, 24, { voxelSizeMeters: CLUE_PROP_VOXEL_M, gridScale: 2 });
  c.addOctSlab(0, 2, 12, 12, 11, 11, P.turfDeep, 'highland_turf_apron', 'turf_mottle', P.lichenPale);
  // Three concentric stepped basalt & indigo-slate rotatable star tiers
  c.addOctSlab(2, 5, 12, 12, 9, 9, P.basaltDark, 'outer_zodiac_table', 'strata_band', P.slateGrey);
  c.addOctSlab(5, 8, 12, 12, 7, 7, P.indigoChart, 'middle_star_turntable', 'rift_vein', P.brassTarnished);
  c.addOctSlab(8, 11, 12, 12, 4, 4, P.basaltBlack, 'inner_astrolabe_hub');
  c.addBox(11, 11, 11, 13, 14, 13, P.brassGilded, 'polar_gnomon_pin');
  // Freshly scraped clean alignment notch (+Z) & explorer chalk notebook
  c.addBox(11, 5, 18, 13, 8, 20, P.silverBright, 'scraped_alignment_latch');
  c.addBox(17, 2, 17, 21, 4, 20, P.parchmentPage, 'chalk_sketch_pad');
  c.dabList([
    [12, 14, 12, P.riftCyan], [9, 8, 12, P.goldLeaf], [15, 8, 12, P.goldLeaf],
    [12, 8, 9, P.fungusGlow], [12, 8, 15, P.lanternCore],
    [18, 4, 18, P.cordCrimson], [6, 5, 16, P.mossBright],
  ], 'constellation_pegs');
  return c;
}

/** 28. 涸溪暗窖铁盖 (`prop`) */
function sculptDryRiverbedTrapdoor() {
  const c = createClueVoxelCollector(24, 16, 24, { voxelSizeMeters: CLUE_PROP_VOXEL_M, gridScale: 2 });
  c.addBox(2, 0, 2, 22, 3, 22, P.gravelDry, 'cracked_streambed', 'turf_mottle', P.sandOchre);
  c.addBox(3, 3, 3, 9, 6, 10, P.pebbleWet, 'stream_boulder_nw');
  c.addBox(16, 3, 15, 21, 5, 20, P.deadwoodBleached, 'stranded_driftwood');
  // Flush riveted iron vault hatch half-cleared of river silt with shiny brass hand-wheel!
  c.addBox(7, 3, 7, 17, 5, 17, P.slateGrey, 'masonry_hatch_coaming');
  c.addBox(8, 5, 8, 16, 7, 16, P.ironForged, 'riveted_iron_trapdoor', 'strata_band', P.ironRusted);
  c.addBox(11, 7, 11, 14, 9, 14, P.brassGilded, 'shiny_valve_handwheel');
  // Silt brush pile, iron shovel & faint amber light leaking from cracked corner seam
  c.addBox(5, 3, 15, 9, 5, 19, P.mudRut, 'brushed_silt_heap');
  c.dabList([
    [15, 7, 15, P.lanternAmber], [15, 6, 16, P.lanternCore],
    [9, 7, 9, P.silverBright], [15, 7, 9, P.silverBright], [9, 7, 15, P.silverBright],
    [7, 5, 17, P.steelClean], [8, 5, 17, P.oakWarm], [19, 3, 6, P.turfMid],
  ], 'seam_light_and_rivets');
  return c;
}

/** 29. 嵌壁断崖吊笼 (`biome_wonder`) */
function sculptCliffRecessedLiftCage() {
  const c = createClueVoxelCollector(26, 32, 24, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addBox(2, 0, 3, 24, 3, 21, P.graniteMid, 'cliff_landing_apron', 'strata_band', P.turfDeep);
  // Tall vertical crag niche & top timber winch headframe (-Z, y: 3..31)
  c.addBox(4, 3, 3, 22, 28, 10, P.ochreCliff, 'recessed_cliff_shaft', 'strata_band', P.slateGrey);
  c.addBox(8, 27, 8, 18, 30, 16, P.oakDark, 'winch_headframe_beam');
  c.addBox(11, 28, 11, 15, 31, 15, P.brassTarnished, 'copper_cable_drum');
  // Taut copper hoist cable suspending jammed wrought-iron lift cage above landing (6-connected!)
  c.addBox(12, 18, 12, 14, 28, 14, P.copperWarm, 'taut_hoist_cable');
  c.addBox(9, 8, 10, 17, 18, 17, P.ironForged, 'jammed_iron_lift_cage', 'claw_gash', P.ironRusted);
  c.addBox(10, 9, 11, 16, 11, 16, P.oakWarm, 'cage_floor_crate');
  // Side stone gear-lever box at landing (+X)
  c.addBox(18, 3, 13, 22, 9, 17, P.basaltDark, 'cliff_control_box');
  c.dabList([
    [20, 9, 15, P.cordCrimson], [19, 8, 17, P.jadeFlame],
    [13, 16, 17, P.lanternAmber], [13, 15, 17, P.lanternCore],
    [6, 3, 16, P.mossBright], [7, 3, 18, P.parchmentPage], [21, 3, 19, P.silverBright],
  ], 'cage_lantern_and_lever');
  return c;
}

/** 30. 浅滩微光铜闸 (`biome_wonder`) */
function sculptSubmergedBronzeSluice() {
  const c = createClueVoxelCollector(28, 24, 26, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addBox(2, 0, 2, 26, 3, 24, P.pebbleWet, 'shoal_gravel_bed', 'turf_mottle', P.waterShoal);
  c.addBox(4, 2, 11, 24, 4, 23, P.waterShoal, 'clear_shoal_pool', 'turf_mottle', P.frostDeep);
  // Sunken ashlar abutment piers framing verdigris-green bronze sluice gate (-Z)
  c.addBox(4, 3, 4, 9, 19, 12, P.slateGrey, 'sluice_abutment_w', 'strata_band', P.limestoneLight);
  c.addBox(19, 3, 4, 24, 19, 12, P.slateGrey, 'sluice_abutment_e', 'strata_band', P.limestoneLight);
  c.addBox(4, 19, 4, 24, 22, 12, P.graniteMid, 'sluice_headwall_arch');
  c.addBox(9, 4, 6, 19, 19, 10, P.bronzeVerdigris, 'verdigris_sluice_gate', 'strata_band', P.copperWarm);
  // Warm amber subterranean glow seeping from lower bronze grate slats into shoal water!
  c.addBox(10, 4, 10, 18, 8, 12, P.lanternAmber, 'grate_amber_seep', 'rift_vein', P.lanternCore);
  c.addBox(12, 22, 6, 16, 24, 10, P.brassGilded, 'top_screw_capstan');
  c.dabList([
    [9, 6, 11, P.saltCrust], [18, 7, 11, P.saltCrust],
    [6, 19, 12, P.mossBright], [21, 19, 12, P.turfMid],
    [14, 4, 16, P.riftCyan], [7, 4, 18, P.boneBleached],
  ], 'barnacles_and_underwater_glow');
  return c;
}

// ============================================================================
// Theme 6: 工匠遗迹与奇人隐居 (6 sites)
// ============================================================================

/** 31. 自沸荒野药釜 (`prop`) */
function sculptBoilingAlchemyCauldron() {
  const c = createClueVoxelCollector(24, 22, 24, { voxelSizeMeters: CLUE_PROP_VOXEL_M, gridScale: 2 });
  c.addOctSlab(0, 2, 12, 12, 10, 10, P.turfDeep, 'herb_clearing_pad');
  c.addBox(5, 2, 14, 9, 3, 18, P.mossBright, 'herb_moss_patch');
  c.addBox(6, 2, 6, 16, 4, 16, P.slateGrey, 'cold_unlit_hearth_stones');
  c.addBox(7, 6, 7, 15, 12, 15, P.ironForged, 'alchemy_cauldron_belly');
  c.addBox(7, 9, 7, 15, 10, 15, P.copperWarm, 'copper_rune_hoop');
  c.addBox(8, 12, 8, 14, 14, 14, P.potionEmerald, 'self_boiling_brew');
  c.addBox(10, 14, 10, 13, 16, 13, P.lanternCore, 'rising_bubble_crest');
  c.addBox(16, 2, 7, 21, 9, 11, P.oakWarm, 'reagent_bottle_rack');
  c.addBox(16, 2, 14, 20, 7, 18, P.cedarWeathered, 'notes_tree_stump');
  c.addBox(16, 7, 14, 20, 8, 18, P.parchmentPage, 'open_alchemy_notes');
  c.dabList([
    [17, 9, 8, P.cordCrimson], [19, 9, 8, P.riftAzure], [20, 9, 9, P.amethystCrystal],
    [18, 8, 16, P.waxSealRed], [7, 3, 17, P.sulfurYellow], [5, 2, 9, P.flowerWhite],
  ], 'reagent_vials_and_journal');
  // V2 tripod cast-iron cauldron legs, side carry lugs & multi-tier bubbling emerald potion domes
  c.fineBox(15, 8, 15, 18, 12, 18, P.ironForged, 'tripod_leg_nw');
  c.fineBox(26, 8, 15, 29, 12, 18, P.ironForged, 'tripod_leg_ne');
  c.fineBox(20, 8, 26, 24, 12, 29, P.ironForged, 'tripod_leg_s');
  c.fineBox(12, 20, 20, 14, 23, 24, P.brassTarnished, 'cauldron_ear_handle_w');
  c.fineBox(30, 20, 20, 32, 23, 24, P.brassTarnished, 'cauldron_ear_handle_e');
  c.fineBox(18, 28, 22, 21, 31, 25, P.jadeFlame, 'emerald_foam_dome_1');
  return c;
}

/** 32. 风鸣自奏木琴 (`prop`) */
function sculptWindSelfPlayingHarp() {
  const c = createClueVoxelCollector(24, 26, 20, { voxelSizeMeters: CLUE_PROP_VOXEL_M, gridScale: 2 });
  c.addOctSlab(0, 4, 12, 10, 10, 8, P.graniteMid, 'windy_ridge_boulder', 'strata_band', P.mossBright);
  // Carved walnut soundboard & tall curved-stepped harp pillar bolted onto boulder
  c.addBox(5, 4, 8, 19, 8, 12, P.oakDark, 'walnut_soundbox', 'plank_grain', P.oakWarm);
  c.addBox(5, 8, 9, 8, 23, 11, P.oakWarm, 'harp_forepillar');
  c.addBox(16, 8, 9, 19, 17, 11, P.oakWarm, 'harp_rear_post');
  c.addBox(5, 21, 9, 14, 23, 11, P.brassGilded, 'harmonic_neck_curve');
  c.addBox(12, 17, 9, 19, 21, 11, P.brassGilded, 'harmonic_neck_lower');
  // Taut silver strings & wind-driven copper vane rotor at side
  c.addBox(9, 8, 10, 11, 21, 11, P.silverBright, 'silver_strings_west');
  c.addBox(13, 8, 10, 15, 19, 11, P.celadonBlade, 'celadon_strings_east');
  c.addBox(18, 13, 7, 21, 18, 13, P.copperWarm, 'wind_vane_wheel', 'rift_vein', P.goldLeaf);
  // Unfurled indigo music score pinned under river pebble
  c.addBox(8, 4, 13, 15, 5, 17, P.parchmentPage, 'open_music_scroll');
  c.dabList([
    [10, 5, 15, P.indigoChart], [13, 5, 15, P.waxSealRed],
    [6, 23, 10, P.tasselScarlet], [7, 4, 6, P.flowerWhite], [18, 4, 15, P.turfMid],
  ], 'wind_vanes_and_score');
  return c;
}

/** 33. 插石青纹古剑 (`prop`) */
function sculptUnrustedStoneBlade() {
  const c = createClueVoxelCollector(22, 28, 22, { voxelSizeMeters: CLUE_PROP_VOXEL_M, gridScale: 2 });
  c.addOctSlab(0, 3, 11, 11, 9, 9, P.turfDeep, 'mountain_knoll_turf', 'turf_mottle', P.mossBright);
  // Lichened split granite boulder gripping the buried blade
  c.addOctSlab(3, 11, 11, 11, 6, 6, P.graniteMid, 'split_sword_boulder', 'strata_band', P.slateGrey);
  c.addBox(10, 8, 6, 12, 12, 16, P.basaltBlack, 'boulder_cleft_seam');
  // Spotless celadon-veined broadsword rising from cleft + bronze crossguard & scarlet silk tassel
  c.addBox(10, 11, 9, 12, 21, 13, P.celadonBlade, 'unrusted_celadon_blade', 'rift_vein', P.silverBright);
  c.addBox(8, 20, 8, 14, 22, 14, P.bronzeVerdigris, 'winged_bronze_guard', 'strata_band', P.brassGilded);
  c.addBox(10, 22, 10, 12, 26, 12, P.leatherSaddle, 'cord_wrapped_grip');
  c.addBox(10, 26, 10, 12, 27, 12, P.goldLeaf, 'pommel_cap');
  c.addBox(12, 18, 13, 14, 21, 15, P.tasselScarlet, 'fluttering_sword_tassel');
  // Offerings left by visiting swordsmen: whetstone & two white wine cups
  c.addBox(7, 3, 16, 11, 5, 18, P.limestoneLight, 'fine_whetstone');
  c.dabList([
    [13, 3, 17, P.marbleWhite], [15, 3, 17, P.marbleWhite], [13, 4, 17, P.amberHoney],
    [11, 15, 13, P.riftCyan], [6, 11, 11, P.lichenPale], [16, 3, 7, P.flowerWhite],
  ], 'wine_cups_and_blade_vein');
  return c;
}

/** 34. 星图残破望楼 (`biome_wonder`) */
function sculptStarChartRuinedTower() {
  const c = createClueVoxelCollector(30, 28, 28, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addOctSlab(0, 3, 15, 14, 13, 12, P.turfDeep, 'hilltop_ruin_base', 'turf_mottle', P.graniteMid);
  // Half-crumbled octagonal-stepped stone watchtower wall & timber observation deck (y: 3..16)
  c.addOctSlab(3, 12, 15, 14, 10, 10, P.limestoneLight, 'ruined_tower_drum', 'strata_band', P.slateGrey);
  c.addBox(7, 12, 6, 15, 18, 10, P.graniteMid, 'standing_parapet_nw');
  c.addOctSlab(11, 13, 15, 14, 8, 8, P.oakWarm, 'observatory_wood_deck', 'plank_grain', P.oakDark);
  // Tilted brass sighting telescope on iron tripod + oak chart table covered in indigo star maps!
  c.addBox(16, 13, 13, 19, 18, 16, P.ironForged, 'telescope_tripod');
  c.addBox(15, 18, 12, 21, 22, 19, P.brassGilded, 'tilted_brass_spy_tube', 'strata_band', P.copperWarm);
  c.addBox(9, 13, 13, 15, 16, 18, P.oakDark, 'chart_desk');
  c.addBox(9, 16, 13, 15, 17, 18, P.indigoChart, 'unfurled_star_charts', 'rift_vein', P.goldLeaf);
  // Exterior stone stair remnant (+Z)
  c.addBox(12, 3, 22, 18, 8, 26, P.slateGrey, 'broken_entry_steps');
  c.dabList([
    [20, 21, 19, P.frostIce], [11, 17, 15, P.parchmentPage], [13, 17, 16, P.waxSealRed],
    [10, 17, 17, P.lanternAmber], [6, 3, 20, P.mossBright], [23, 3, 19, P.flowerWhite],
  ], 'lens_glass_and_charts');
  return c;
}

/** 35. 异香无人果圃 (`biome_wonder`) */
function sculptCenturyFragrantOrchard() {
  const c = createClueVoxelCollector(28, 26, 28, { voxelSizeMeters: CLUE_WONDER_VOXEL_M, gridScale: 3 });
  c.addOctSlab(0, 2, 14, 14, 12, 12, P.turfMid, 'orchard_terrace_pad', 'turf_mottle', P.mossBright);
  // Low dry-stone garden wall enclosing rich loam bed
  c.addOctSlab(2, 5, 14, 14, 10, 10, P.limestoneLight, 'dry_stone_kerb', 'strata_band', P.graniteMid);
  c.addOctSlab(3, 5, 14, 14, 8, 8, P.soilDark, 'tended_loam_bed', 'turf_mottle', P.turfDeep);
  // Gnarled century dwarf fruit tree laden with glowing golden-scarlet pears (y: 5..23)
  c.addBox(12, 5, 12, 16, 14, 16, P.oakWarm, 'gnarled_orchard_trunk', 'plank_grain', P.oakDark);
  c.addOctSlab(14, 20, 14, 14, 7, 7, P.vineGreen, 'lush_canopy_lower', 'turf_mottle', P.mossBright);
  c.addOctSlab(20, 23, 14, 14, 5, 5, P.turfMid, 'lush_canopy_crown', 'turf_mottle', P.flowerWhite);
  // Stone garden bench, clean steel pruning shears & glazed celadon watering jars
  c.addBox(7, 5, 17, 13, 8, 20, P.marbleWhite, 'garden_stone_bench');
  c.addBox(17, 5, 16, 20, 9, 19, P.celadonBlade, 'glazed_watering_jar');
  c.dabList([
    [9, 15, 19, P.pearGolden], [18, 16, 19, P.pearGolden], [14, 15, 20, P.tasselScarlet],
    [10, 17, 9, P.pearGolden], [18, 18, 10, P.lanternAmber], [14, 23, 14, P.flowerWhite],
    [9, 8, 18, P.steelClean], [11, 8, 18, P.copperWarm], [18, 9, 17, P.waterShoal],
  ], 'glowing_pears_and_shears');
  return c;
}

/** 36. 系筒传书木桩 (`prop`) */
function sculptLetterTubeOldPost() {
  const c = createClueVoxelCollector(20, 28, 20, { voxelSizeMeters: CLUE_PROP_VOXEL_M, gridScale: 2 });
  c.addOctSlab(0, 2, 10, 10, 8, 8, P.turfDeep, 'trail_verge_turf', 'turf_mottle', P.gravelDry);
  c.addOctSlab(2, 5, 10, 10, 5, 5, P.slateGrey, 'cairn_collar_stones', 'strata_band', P.graniteMid);
  // Weathered cedar post wrapped in faded scarlet trail-scarf under a pitched copper shingle cap
  c.addBox(8, 5, 8, 12, 23, 12, P.cedarWeathered, 'old_cedar_post', 'plank_grain', P.oakWarm);
  c.addBox(8, 14, 8, 12, 17, 13, P.cordCrimson, 'wrapped_trail_scarf', 'rift_vein', P.tasselScarlet);
  c.addBox(6, 18, 9, 15, 20, 11, P.oakDark, 'tube_cross_arm');
  c.addBox(6, 23, 7, 14, 26, 13, P.copperWarm, 'copper_rain_hood', 'strata_band', P.bronzeVerdigris);
  // Three wax-sealed brass & bamboo cipher message tubes hanging from cross-arm
  c.addBox(6, 14, 10, 8, 18, 11, P.brassGilded, 'cipher_tube_west');
  c.addBox(13, 13, 10, 15, 18, 11, P.bambooAged, 'cipher_tube_east');
  c.dabList([
    [7, 14, 11, P.waxSealRed], [14, 13, 11, P.waxSealRed],
    [10, 11, 12, P.saltCrust], [10, 9, 12, P.riftCyan],
    [10, 26, 10, P.goldLeaf], [13, 5, 13, P.parchmentPage], [6, 2, 14, P.flowerWhite],
  ], 'cipher_tubes_and_chalk_sign');
  return c;
}

export const CLUE_RECIPE_MAP = Object.freeze({
  // Theme 1 (6)
  c9_clu_glowing_fissure_stele: sculptGlowingFissureStele,
  c9_clu_upflow_frost_fount: sculptUpflowFrostFount,
  c9_clu_lodestone_hover_array: sculptLodestoneHoverArray,
  c9_clu_vitrified_lightning_pit: sculptVitrifiedLightningPit,
  c9_clu_twin_shadow_sundial: sculptTwinShadowSundial,
  c9_clu_violet_fume_rock_seam: sculptVioletFumeRockSeam,

  // Theme 2 (6)
  c9_clu_overturned_gilded_coach: sculptOverturnedGildedCoach,
  c9_clu_snapped_banner_camp: sculptSnappedBannerCamp,
  c9_clu_warm_unattended_hearth: sculptWarmUnattendedHearth,
  c9_clu_severed_bridge_satchel: sculptSeveredBridgeSatchel,
  c9_clu_arrow_riddled_signpost: sculptArrowRiddledSignpost,
  c9_clu_triple_locked_iron_chest: sculptTripleLockedIronChest,

  // Theme 3 (6)
  c9_clu_bell_hung_withered_altar: sculptBellHungWitheredAltar,
  c9_clu_snuffed_stone_lanterns: sculptSnuffedStoneLanterns,
  c9_clu_faceless_moss_statues: sculptFacelessMossStatues,
  c9_clu_red_cord_sealed_well: sculptRedCordSealedWell,
  c9_clu_salt_crusted_totem_pile: sculptSaltCrustedTotemPile,
  c9_clu_painted_bone_cave_arch: sculptPaintedBoneCaveArch,

  // Theme 4 (6)
  c9_clu_translucent_serpent_slough: sculptTranslucentSerpentSlough,
  c9_clu_claw_charred_great_trunk: sculptClawCharredGreatTrunk,
  c9_clu_crystallized_cliff_hive: sculptCrystallizedCliffHive,
  c9_clu_steaming_unhatched_egg: sculptSteamingUnhatchedEgg,
  c9_clu_blue_fungus_bone_mound: sculptBlueFungusBoneMound,
  c9_clu_gold_plume_crag_eyrie: sculptGoldPlumeCragEyrie,

  // Theme 5 (6)
  c9_clu_chained_vine_vault_door: sculptChainedVineVaultDoor,
  c9_clu_half_exposed_gear_shaft: sculptHalfExposedGearShaft,
  c9_clu_star_engraved_stone_dial: sculptStarEngravedStoneDial,
  c9_clu_dry_riverbed_trapdoor: sculptDryRiverbedTrapdoor,
  c9_clu_cliff_recessed_lift_cage: sculptCliffRecessedLiftCage,
  c9_clu_submerged_bronze_sluice: sculptSubmergedBronzeSluice,

  // Theme 6 (6)
  c9_clu_boiling_alchemy_cauldron: sculptBoilingAlchemyCauldron,
  c9_clu_wind_self_playing_harp: sculptWindSelfPlayingHarp,
  c9_clu_unrusted_stone_blade: sculptUnrustedStoneBlade,
  c9_clu_star_chart_ruined_tower: sculptStarChartRuinedTower,
  c9_clu_century_fragrant_orchard: sculptCenturyFragrantOrchard,
  c9_clu_letter_tube_old_post: sculptLetterTubeOldPost,
});
