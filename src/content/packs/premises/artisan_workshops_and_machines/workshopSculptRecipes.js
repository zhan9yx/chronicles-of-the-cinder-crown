/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/workshopSculptRecipes.js
 * 32 high-precision 3D micro-voxel artisan workshop machines, kilns, looms, presses,
 * stills, and enterable workshop buildings for Wave 8 Round C11 Subagent 3
 * (`pack_c11_artisan_workshops_and_machines`, domain: 'premises').
 *
 * Groups:
 * - Group 1 (11): Metallurgy, Glassblowing & Horology Machines (水力重落锻锤 .. 金属板碾平辊)
 * - Group 2 (10): Textile, Dyeing, Printing & Luthier Machines (双层木提花机 .. 陶艺脚踏坯轮)
 * - Group 3 (11): Milling, Oil-Pressing, Brewing & Food Machines (双盘花岗磨坊 .. 冰窖滑轮吊机)
 */

import {
  MCH_BLD_SKIRT_MIN_Y,
  MCH_BLD_VOXEL_M,
  MCH_FURN_VOXEL_M,
  MCH_PROP_VOXEL_M,
  WORKSHOP_PALETTE as P,
  createWorkshopVoxelCollector,
} from './workshopVoxelMesher.js';

// ============================================================================
// Group 1: 冶金锻造、玻璃窑与钟表机巧设备 (11 entries)
// ============================================================================

/** 1. 水力重落锻锤 (`furnishing`) */
function sculptWaterDropForgeHammer() {
  const c = createWorkshopVoxelCollector(30, 28, 24, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(2, 0, 3, 28, 3, 21, P.stonePlinth, 'granite_bedplate', 'brick_bond', P.stoneFoundation);
  // Water-flume trough & stepped paddle waterwheel on -X driving main cam shaft
  c.addBox(2, 3, 5, 7, 12, 19, P.oakDeep, 'wheel_race_trough');
  c.addBox(3, 4, 6, 6, 6, 18, P.waterWheelBlue, 'tailrace_water');
  c.addSteppedGearYZ(3, 6, 13, 12, 6, P.oakBeam, P.ironCast, 'paddle_waterwheel');
  c.addBox(6, 12, 11, 20, 14, 13, P.steelShaft, 'cam_drive_axle');
  c.addSteppedGearYZ(13, 15, 13, 12, 4, P.brassGear, P.steelBright, 'cam_tappet_wheel');
  // Heavy timber trip-hammer A-frame, pivoted oak helve & forged drop tup over glowing billet anvil
  c.addBox(9, 3, 7, 12, 24, 10, P.oakDeep, 'gantry_post_nw');
  c.addBox(9, 3, 14, 12, 24, 17, P.oakDeep, 'gantry_post_sw');
  c.addBox(9, 22, 7, 25, 25, 17, P.oakBeam, 'overhead_recoil_beam');
  c.addBox(12, 16, 10, 25, 19, 14, P.oakHoney, 'hammer_helve_arm');
  c.addBox(21, 11, 10, 25, 16, 14, P.ironCast, 'heavy_drop_tup');
  c.addBox(20, 3, 9, 26, 9, 15, P.ironAnvil, 'die_anvil_block');
  c.addBox(21, 9, 10, 25, 11, 14, P.furnaceOrange, 'red_hot_billet', 'ember_bed', P.moltenGold);
  c.dabList([
    [23, 10, 14, P.flameCore], [20, 9, 14, P.emberCrimson],
    [4, 6, 17, P.glassClear], [18, 3, 18, P.copperPipe], [26, 3, 17, P.steelBright],
  ], 'forge_sparks_and_spray');
  return c;
}

/** 2. 双齿风箱熔炉 (`furnishing`) */
function sculptTwinGearBellowsForge() {
  const c = createWorkshopVoxelCollector(28, 28, 24, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(2, 0, 3, 26, 2, 21, P.stoneFoundation, 'hearth_floor_slab');
  // Twin interlocking brass & oak cogwheels (-X) cranking pleated leather double-bellows
  c.addBox(3, 2, 6, 12, 14, 18, P.oakDeep, 'bellows_rack_frame');
  c.addSteppedGearXY(18, 20, 6, 10, 4, P.brassGear, P.steelBright, 'drive_gear_large');
  c.addSteppedGearXY(18, 20, 11, 13, 3, P.oakHoney, P.brassBright, 'pinion_gear_small');
  c.addBox(5, 6, 8, 13, 12, 16, P.leatherBelt, 'pleated_leather_bellows', 'screw_thread', P.oakBeam);
  c.addBox(12, 7, 11, 15, 9, 13, P.copperPipe, 'tuyere_blast_nozzle');
  // Red-brick blast smelting furnace with arched fire mouth & chimney hood (+X)
  c.addBox(14, 2, 5, 25, 17, 19, P.kilnBrickRed, 'brick_furnace_body', 'brick_bond', P.kilnBrickDark);
  c.addBox(16, 17, 7, 23, 26, 17, P.kilnBrickDark, 'furnace_chimney_hood');
  c.addBox(17, 5, 18, 22, 11, 20, P.coalChar, 'arched_fire_mouth', 'ember_bed', P.furnaceOrange);
  c.addBox(18, 11, 18, 21, 13, 20, P.ashlarWarm, 'keystone_arch');
  c.dabList([
    [19, 7, 19, P.moltenGold], [20, 8, 19, P.flameCore], [18, 6, 19, P.emberCrimson],
    [19, 26, 12, P.smokePlume], [24, 2, 19, P.ironAnvil], [15, 2, 19, P.steelShaft],
  ], 'tuyere_glow_and_tongs');
  return c;
}

/** 3. 红砖吹玻璃窑 (`furnishing`) */
function sculptRedbrickGlassKiln() {
  const c = createWorkshopVoxelCollector(28, 28, 26, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addOctSlab(0, 2, 14, 13, 12, 11, P.stonePlinth, 'kiln_masonry_pad', 'brick_bond', P.stoneFoundation);
  // Domed stepped red-brick glory-hole glassblowing furnace + annealing lehr tunnel & central flue
  c.addOctSlab(2, 13, 13, 12, 9, 8, P.kilnBrickRed, 'brick_drum_lower', 'brick_bond', P.mortarCream);
  c.addOctSlab(13, 19, 13, 12, 7, 6, P.kilnBrickDark, 'brick_dome_upper', 'brick_bond', P.kilnBrickRed);
  c.addOctSlab(19, 26, 13, 12, 3, 3, P.ironCast, 'iron_flue_stack');
  // Blazing golden glory-hole port (+Z) + marvering steel table & blown glass vessels
  c.addBox(10, 7, 19, 16, 12, 21, P.moltenGold, 'glory_hole_mouth', 'ember_bed', P.furnaceOrange);
  c.addBox(9, 12, 19, 17, 14, 21, P.ashlarLight, 'refractory_lintel');
  c.addBox(19, 2, 14, 25, 9, 21, P.oakBeam, 'marver_bench');
  c.addBox(19, 9, 14, 25, 10, 21, P.steelBright, 'steel_marver_slab');
  c.addBox(14, 9, 20, 22, 10, 21, P.steelShaft, 'blowpipe_rod');
  c.dabList([
    [13, 9, 20, P.flameCore], [22, 10, 16, P.glassClear], [23, 10, 18, P.gemSapphire],
    [20, 10, 19, P.gemEmerald], [21, 10, 15, P.gemRuby], [7, 2, 20, P.copperPipe],
    [13, 26, 12, P.smokePlume],
  ], 'molten_gather_and_blown_vases');
  return c;
}

/** 4. 走刀精密车床 (`furnishing`) */
function sculptLeadscrewPrecisionLathe() {
  const c = createWorkshopVoxelCollector(28, 22, 20, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  // Cast-iron twin A-legs, oak chip tray & precision ground steel lathe ways (y: 0..12)
  c.addBox(3, 0, 4, 8, 10, 16, P.ironCast, 'lathe_leg_west');
  c.addBox(20, 0, 4, 25, 10, 16, P.ironCast, 'lathe_leg_east');
  c.addBox(3, 1, 7, 25, 3, 13, P.oakDeep, 'foot_treadle_bar');
  c.addBox(3, 9, 5, 25, 11, 15, P.oakBeam, 'oil_chip_pan');
  c.addBox(3, 11, 7, 25, 13, 13, P.steelShaft, 'precision_bed_ways');
  c.addBox(8, 11, 13, 22, 12, 14, P.brassGear, 'threaded_leadscrew', 'screw_thread', P.brassBright);
  // Geared headstock (-X), sliding tool-post carriage, tailstock (+X) & brass workpiece
  c.addBox(4, 13, 7, 9, 19, 13, P.ironAnvil, 'headstock_housing');
  c.addSteppedGearYZ(2, 4, 16, 10, 4, P.brassGear, P.steelBright, 'change_gear_train');
  c.addBox(9, 15, 9, 18, 17, 11, P.copperHighlight, 'turned_spindle_workpiece');
  c.addBox(12, 13, 9, 16, 16, 15, P.ironCast, 'cross_slide_carriage');
  c.addBox(19, 13, 8, 24, 18, 12, P.ironAnvil, 'tailstock_quill');
  c.dabList([
    [14, 14, 15, P.brassBright], [24, 15, 10, P.brassBright],
    [6, 19, 10, P.copperPipe], [13, 11, 14, P.veinsilver],
    [16, 11, 6, P.leatherBelt], [5, 2, 15, P.oakHoney], [21, 11, 14, P.gemRuby],
  ], 'handwheels_and_curled_swarf');
  return c;
}

/** 5. 淬火导烟油槽 (`furnishing`) */
function sculptQuenchFumeHoodTrough() {
  const c = createWorkshopVoxelCollector(26, 28, 22, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(2, 0, 3, 24, 2, 19, P.stonePlinth, 'fireproof_plinth');
  // Riveted heavy black-iron oil quench trough with side cooling fins & dark shimmering oil bath
  c.addBox(3, 2, 7, 23, 10, 17, P.ironCast, 'riveted_quench_tank', 'brick_bond', P.ironAnvil);
  c.addBox(4, 9, 8, 22, 11, 16, P.quenchOilDark, 'mineral_quench_oil', 'ember_bed', P.celadonSheen);
  // Rear iron stanchions supporting copper-trimmed sheet-iron exhaust hood & duct stack (y: 2..27)
  c.addBox(4, 2, 4, 7, 19, 7, P.ironAnvil, 'hood_stanchion_w');
  c.addBox(19, 2, 4, 22, 19, 7, P.ironAnvil, 'hood_stanchion_e');
  c.addBox(3, 18, 4, 23, 21, 16, P.steelShaft, 'sloped_fume_canopy');
  c.addBox(3, 17, 15, 23, 18, 16, P.copperPipe, 'copper_drip_valence');
  c.addBox(10, 21, 5, 16, 27, 11, P.ironCast, 'exhaust_flue_duct');
  // Glowing red-hot blade plunged halfway into oil bath + rising white oil-vapor wisp
  c.addBox(11, 11, 11, 14, 16, 13, P.furnaceOrange, 'plunged_hot_blade', 'ember_bed', P.emberCrimson);
  c.addBox(12, 16, 11, 13, 18, 12, P.smokePlume, 'captured_fume_stream');
  c.dabList([
    [12, 11, 13, P.flameCore], [13, 11, 10, P.steamWhite],
    [6, 6, 17, P.brassGear], [19, 6, 17, P.brassGear],
    [20, 2, 17, P.oakBeam], [5, 2, 17, P.leatherBelt],
  ], 'quench_flare_and_drain_cocks');
  return c;
}

/** 6. 铜丝拉拔绞机 (`furnishing`) */
function sculptCopperWireDrawbench() {
  const c = createWorkshopVoxelCollector(28, 22, 20, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(2, 0, 4, 26, 2, 16, P.oakDeep, 'drawbench_floor_skid');
  // Heavy oak drawbench beam, hardened steel die-plate upright, & geared capstan winch drum (+X)
  c.addBox(3, 2, 7, 7, 11, 13, P.oakBeam, 'bench_leg_w');
  c.addBox(20, 2, 7, 24, 11, 13, P.oakBeam, 'bench_leg_e');
  c.addBox(3, 10, 6, 25, 13, 14, P.oakHoney, 'drawbench_bed', 'wood_plank', P.oakBeam);
  // Supply swift reel of thick copper rod (-X), tungsten-steel draw-die block, & taut drawn copper wire
  c.addOctSlab(13, 17, 6, 10, 3, 3, P.copperPipe, 'copper_coil_swift');
  c.addBox(11, 13, 7, 13, 18, 13, P.ironAnvil, 'hardened_draw_die_plate');
  c.addBox(8, 15, 9, 20, 16, 11, P.copperHighlight, 'taut_drawn_wire');
  c.addBox(15, 13, 9, 18, 17, 11, P.steelBright, 'wire_gripping_dogs');
  // Geared capstan drum & brass crank wheel at +X
  c.addBox(19, 13, 7, 23, 19, 13, P.oakDeep, 'winch_winding_drum');
  c.addSteppedGearXY(14, 16, 21, 15, 4, P.brassGear, P.steelShaft, 'winch_ratchet_gear');
  c.dabList([
    [12, 16, 13, P.brassBright], [12, 15, 7, P.veinsilver],
    [6, 17, 10, P.oakDeep], [9, 13, 13, P.butterCream],
    [4, 2, 14, P.stonePlinth], [23, 2, 14, P.ironCast], [17, 13, 7, P.leatherBelt],
  ], 'tallow_lube_pot_and_dies');
  return c;
}

/** 7. 宝石水轮磨台 (`furnishing`) */
function sculptGemCuttingWaterBench() {
  const c = createWorkshopVoxelCollector(26, 24, 22, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(2, 0, 3, 24, 2, 19, P.stonePlinth, 'lapidary_floor_mat');
  // Walnut lapidary workbench with splash basin, brass dop-arm quadrant & copper water dripper tank
  c.addBox(3, 2, 6, 23, 11, 17, P.walnutRich, 'lapidary_cabinet', 'wood_plank', P.oakBeam);
  c.addBox(2, 11, 5, 24, 12, 18, P.beechPale, 'lapidary_tabletop');
  // Side miniature overshot water-wheel (-X) driving horizontal lap polishing disc
  c.addSteppedGearYZ(2, 5, 13, 11, 5, P.oakHoney, P.waterWheelBlue, 'mini_drive_wheel');
  c.addOctSlab(12, 14, 11, 11, 4, 4, P.leadType, 'horizontal_lap_plate', 'mill_grooves', P.veinsilver);
  c.addBox(14, 12, 7, 17, 21, 10, P.copperPipe, 'elevated_water_drip_can');
  c.addBox(11, 16, 8, 15, 17, 9, P.brassGear, 'drip_spout_arm');
  // Gem dop-stick jig + tray of faceted rubies, sapphires & emeralds (+X)
  c.addBox(17, 12, 11, 22, 14, 16, P.yarnIvory, 'velvet_gem_tray');
  c.dabList([
    [11, 14, 11, P.gemSapphire], [18, 14, 12, P.gemRuby],
    [20, 14, 13, P.gemEmerald], [19, 14, 15, P.brassBright],
    [11, 15, 8, P.glassClear], [7, 12, 15, P.celadonSheen], [22, 2, 17, P.ironCast],
  ], 'faceted_gems_and_drip');
  return c;
}

/** 8. 青纹银精炼埚 (`prop`) */
function sculptVeinsilverAssayCrucible() {
  const c = createWorkshopVoxelCollector(24, 26, 24, { voxelSizeMeters: MCH_PROP_VOXEL_M });
  c.addOctSlab(0, 3, 12, 12, 10, 10, P.stoneFoundation, 'assay_stone_hearth', 'brick_bond', P.stonePlinth);
  // Refractory white-clay & iron-hooped cupellation furnace with blue-white charcoal bed
  c.addOctSlab(3, 11, 12, 12, 7, 7, P.mortarCream, 'cupel_furnace_wall', 'brick_bond', P.ashlarWarm);
  c.addOctSlab(6, 7, 12, 12, 8, 8, P.ironCast, 'reinforcing_iron_band');
  // Graphite crucible glowing with molten celadon-veined veinsilver & pouring tilt-cradle
  c.addOctSlab(11, 18, 12, 12, 5, 5, P.ironAnvil, 'graphite_crucible');
  c.addOctSlab(17, 19, 12, 12, 4, 4, P.veinsilver, 'molten_veinsilver_pool', 'ember_bed', P.celadonSheen);
  c.addBox(4, 3, 11, 7, 17, 13, P.steelShaft, 'tilt_trunnion_w');
  c.addBox(17, 3, 11, 20, 17, 13, P.steelShaft, 'tilt_trunnion_e');
  c.addSteppedGearYZ(20, 22, 15, 12, 3, P.brassGear, P.brassBright, 'pour_worm_wheel');
  // Cast ingot mold on front stone step (+Z) with shimmering veinsilver bar
  c.addBox(9, 3, 18, 15, 6, 21, P.ironCast, 'ingot_chill_mold');
  c.dabList([
    [11, 6, 19, P.veinsilver], [13, 6, 19, P.celadonSheen],
    [12, 5, 19, P.flameCore], [12, 6, 5, P.furnaceOrange], [11, 6, 5, P.emberCrimson],
    [6, 3, 18, P.copperPipe], [17, 3, 18, P.oakBeam],
  ], 'veinsilver_ingot_and_vents');
  return c;
}

/** 9. 钟表齿轮校架 (`prop`) */
function sculptClockworkChimeCalibrator() {
  const c = createWorkshopVoxelCollector(24, 28, 20, { voxelSizeMeters: MCH_PROP_VOXEL_M });
  c.addBox(3, 0, 4, 21, 3, 16, P.walnutRich, 'mahogany_index_base', 'wood_plank', P.oakDeep);
  c.addBox(4, 3, 5, 20, 4, 15, P.brassGear, 'engraved_degree_plate');
  // Twin turned brass-and-steel pillar uprights & upper chime bell bridge (y: 4..26)
  c.addBox(5, 4, 8, 7, 23, 12, P.steelBright, 'calibrator_pillar_w');
  c.addBox(17, 4, 8, 19, 23, 12, P.steelBright, 'calibrator_pillar_e');
  c.addBox(4, 23, 7, 20, 25, 13, P.brassGear, 'escapement_top_bridge');
  // Three meshing precision clockwork gear trains + bronze tuning bell & ruby jewel bearings
  c.addSteppedGearXY(9, 11, 9, 11, 4, P.brassBright, P.gemRuby, 'great_wheel');
  c.addSteppedGearXY(10, 12, 14, 15, 3, P.copperHighlight, P.gemSapphire, 'escape_wheel');
  c.addBox(11, 7, 11, 13, 23, 12, P.steelShaft, 'pendulum_verge_arbor');
  c.addOctSlab(25, 27, 12, 10, 3, 3, P.bronzeBell, 'reference_chime_bell');
  c.dabList([
    [12, 27, 10, P.brassBright], [12, 8, 12, P.moltenGold],
    [7, 4, 13, P.glassClear], [16, 4, 13, P.ironAnvil],
    [9, 4, 6, P.yarnIvory], [15, 4, 6, P.celadonSheen],
  ], 'jewel_pivots_and_loupe');
  return c;
}

/** 10. 铸币螺旋冲机 (`prop`) */
function sculptMintScrewCoiningPress() {
  const c = createWorkshopVoxelCollector(28, 28, 22, { voxelSizeMeters: MCH_PROP_VOXEL_M });
  c.addOctSlab(0, 4, 14, 11, 10, 8, P.graniteMill, 'massive_granite_plinth', 'brick_bond', P.stoneFoundation);
  // Heavy cast-iron closed arch frame & bronze female nut block (y: 4..22)
  c.addBox(7, 4, 8, 11, 21, 14, P.ironCast, 'press_cheek_west');
  c.addBox(17, 4, 8, 21, 21, 14, P.ironCast, 'press_cheek_east');
  c.addBox(7, 18, 7, 21, 22, 15, P.ironAnvil, 'press_arch_crown');
  // Multi-start vertical steel power screw & wide twin-ball weighted fly-bar at top (y: 10..27)
  c.addBox(12, 10, 9, 16, 25, 13, P.steelBright, 'vertical_power_screw', 'screw_thread', P.steelShaft);
  c.addBox(2, 24, 10, 26, 26, 12, P.ironCast, 'fly_momentum_arm');
  c.addBox(1, 22, 9, 4, 27, 13, P.leadType, 'fly_weight_ball_w');
  c.addBox(24, 22, 9, 27, 27, 13, P.leadType, 'fly_weight_ball_e');
  // Coining die bolster & trays of blank vs freshly struck gold/veinsilver coins
  c.addBox(11, 4, 8, 17, 10, 14, P.bronzeBell, 'coining_die_bolster');
  c.addBox(5, 4, 14, 10, 6, 18, P.oakHoney, 'coin_catch_box_w');
  c.addBox(18, 4, 14, 23, 6, 18, P.oakBeam, 'blank_flan_tray_e');
  c.dabList([
    [7, 6, 16, P.brassBright], [8, 6, 16, P.moltenGold],
    [20, 6, 16, P.veinsilver], [21, 6, 16, P.copperHighlight],
    [14, 8, 14, P.brassGear], [14, 20, 15, P.yarnCrimson],
  ], 'struck_crowns_and_dies');
  return c;
}

/** 11. 金属板碾平辊 (`furnishing`) */
function sculptSheetMetalFlattener() {
  const c = createWorkshopVoxelCollector(28, 24, 22, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(3, 0, 4, 25, 2, 18, P.oakDeep, 'mill_timber_sill');
  // Twin heavy cast-iron mill housings & top pressure-adjusting brass handscrews (y: 2..23)
  c.addBox(5, 2, 7, 9, 20, 15, P.ironCast, 'mill_stand_west');
  c.addBox(19, 2, 7, 23, 20, 15, P.ironCast, 'mill_stand_east');
  c.addBox(6, 20, 10, 8, 23, 12, P.brassGear, 'screwdown_west');
  c.addBox(20, 20, 10, 22, 23, 12, P.brassGear, 'screwdown_east');
  // Hardened polished upper & lower steel flattening rolls + side synchronizer gears & copper sheet
  c.addBox(9, 9, 9, 19, 13, 13, P.steelShaft, 'lower_work_roll');
  c.addBox(9, 14, 9, 19, 18, 13, P.steelBright, 'upper_work_roll');
  c.addSteppedGearYZ(23, 25, 11, 11, 3, P.brassGear, P.ironAnvil, 'sync_gear_low');
  c.addSteppedGearYZ(23, 25, 16, 11, 3, P.ironAnvil, P.brassBright, 'sync_gear_high');
  // Copper & veinsilver sheet feeding across front/back roller tables (z: 3..19, y: 12..14)
  c.addBox(10, 12, 3, 18, 14, 19, P.copperHighlight, 'rolled_copper_sheet', 'warp_weft', P.copperPipe);
  c.addBox(3, 9, 11, 5, 16, 17, P.oakHoney, 'hand_crank_lever');
  c.dabList([
    [13, 14, 17, P.veinsilver], [15, 14, 5, P.brassBright],
    [7, 23, 11, P.brassBright], [21, 23, 11, P.brassBright],
    [6, 2, 16, P.stonePlinth], [22, 2, 16, P.quenchOilDark],
  ], 'sheet_sheen_and_oil_cup');
  return c;
}

// ============================================================================
// Group 2: 纺织印染、造纸印刷与木工制琴设备 (10 entries)
// ============================================================================

/** 12. 双层木提花机 (`furnishing`) */
function sculptTwoTierJacquardLoom() {
  const c = createWorkshopVoxelCollector(26, 30, 26, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(2, 0, 2, 24, 2, 24, P.oakDeep, 'loom_base_rails');
  // Four tall beech-and-oak corner posts + upper Jacquard punch-card gantry tower (y: 2..29)
  c.addBox(3, 2, 3, 6, 21, 6, P.oakBeam, 'loom_post_nw');
  c.addBox(20, 2, 3, 23, 21, 6, P.oakBeam, 'loom_post_ne');
  c.addBox(3, 2, 20, 6, 21, 23, P.oakBeam, 'loom_post_sw');
  c.addBox(20, 2, 20, 23, 21, 23, P.oakBeam, 'loom_post_se');
  c.addBox(3, 20, 3, 23, 22, 23, P.oakHoney, 'upper_cap_frame');
  c.addBox(7, 22, 8, 19, 29, 16, P.walnutRich, 'jacquard_head_tower');
  // Cascading perforated ivory punch-cards (-X) + golden harness cords & colorful brocade cloth
  c.addBox(4, 14, 9, 7, 28, 15, P.paperPulp, 'perforated_punch_cards', 'brick_bond', P.oakDeep);
  c.addBox(9, 13, 10, 17, 22, 14, P.hempRope, 'jacquard_harness_cords');
  c.addBox(6, 10, 5, 20, 12, 20, P.yarnCrimson, 'brocade_warp_sheet', 'warp_weft', P.yarnSaffron);
  c.addBox(6, 5, 19, 20, 8, 22, P.oakHoney, 'weaver_bench');
  c.dabList([
    [11, 12, 17, P.yarnIndigo], [13, 12, 17, P.yarnEmerald], [15, 12, 17, P.brassBright],
    [10, 2, 15, P.beechPale], [15, 2, 15, P.beechPale], [13, 29, 12, P.brassGear],
  ], 'brocade_pattern_and_pedals');
  return c;
}

/** 13. 脚踏飞梭织机 (`furnishing`) */
function sculptTreadleShuttleLoom() {
  const c = createWorkshopVoxelCollector(26, 24, 26, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(3, 0, 3, 23, 2, 23, P.oakBeam, 'treadle_frame_sills');
  // Side timber cheeks, warp beam (-Z), cloth roller (+Z), & overhead reed beater batten
  c.addBox(3, 2, 4, 6, 19, 21, P.oakHoney, 'side_frame_west', 'wood_plank', P.oakBeam);
  c.addBox(20, 2, 4, 23, 19, 21, P.oakHoney, 'side_frame_east', 'wood_plank', P.oakBeam);
  c.addBox(6, 18, 9, 20, 21, 15, P.oakDeep, 'heddle_pulley_arch');
  c.addBox(6, 9, 4, 20, 12, 7, P.yarnIvory, 'rear_warp_beam');
  c.addBox(6, 10, 7, 20, 11, 19, P.yarnIndigo, 'tensioned_warp_threads', 'warp_weft', P.yarnIvory);
  c.addBox(6, 8, 18, 20, 11, 21, P.yarnEmerald, 'woven_cloth_beam', 'warp_weft', P.yarnSaffron);
  // Foot treadle levers at bottom + polished hardwood flying shuttle & pull cord
  c.addBox(9, 2, 10, 17, 4, 18, P.beechPale, 'foot_treadle_pedals', 'warp_weft', P.oakDeep);
  c.addBox(5, 11, 12, 21, 14, 14, P.walnutRich, 'swinging_beater_race');
  c.dabList([
    [13, 14, 13, P.brassBright], [14, 14, 13, P.yarnCrimson],
    [11, 21, 12, P.hempRope], [15, 21, 12, P.brassGear],
    [4, 2, 22, P.stonePlinth], [21, 2, 22, P.copperPipe],
  ], 'flying_shuttle_and_spools');
  return c;
}

/** 14. 四缸阶梯染槽 (`furnishing`) */
function sculptFourVatSteppedDyeworks() {
  const c = createWorkshopVoxelCollector(28, 24, 24, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(2, 0, 2, 26, 2, 22, P.stonePlinth, 'drainage_stone_deck', 'brick_bond', P.stoneFoundation);
  // Two-tier stepped brick & timber dye platform holding 4 botanical dye vats (indigo, madder, saffron, weld-green)
  c.addBox(3, 2, 3, 25, 8, 12, P.kilnBrickRed, 'upper_tier_masonry', 'brick_bond', P.mortarCream);
  // Upper two oak-stave dye vats: Indigo & Madder Crimson
  c.addOctSlab(8, 15, 8, 8, 4, 4, P.oakDeep, 'vat_nw_staves');
  c.addOctSlab(14, 16, 8, 8, 3, 3, P.yarnIndigo, 'indigo_dye_liquor');
  c.addOctSlab(8, 15, 19, 8, 4, 4, P.oakDeep, 'vat_ne_staves');
  c.addOctSlab(14, 16, 19, 8, 3, 3, P.yarnCrimson, 'madder_dye_liquor');
  // Lower two copper-hooped dye vats (+Z): Saffron Gold & Botanical Emerald
  c.addOctSlab(2, 10, 8, 17, 4, 4, P.oakBeam, 'vat_sw_staves');
  c.addOctSlab(9, 11, 8, 17, 3, 3, P.yarnSaffron, 'saffron_dye_liquor');
  c.addOctSlab(2, 10, 19, 17, 4, 4, P.oakBeam, 'vat_se_staves');
  c.addOctSlab(9, 11, 19, 17, 3, 3, P.yarnEmerald, 'emerald_dye_liquor');
  // Overhead bamboo drying rail with draped multi-colored dyed silk skeins
  c.addBox(4, 15, 5, 6, 22, 7, P.oakBeam, 'dry_post_w');
  c.addBox(22, 15, 5, 24, 22, 7, P.oakBeam, 'dry_post_e');
  c.addBox(4, 21, 5, 24, 23, 7, P.bambooScreen, 'bamboo_drip_bar');
  c.dabList([
    [9, 20, 6, P.yarnIndigo], [13, 20, 6, P.yarnSaffron], [17, 20, 6, P.yarnCrimson],
    [8, 6, 21, P.copperPipe], [19, 6, 21, P.brassGear], [13, 2, 17, P.yarnIvory],
  ], 'draped_silk_skeins');
  return c;
}

/** 15. 活字铅版印架 (`furnishing`) */
function sculptMovableLeadTypePress() {
  const c = createWorkshopVoxelCollector(26, 28, 22, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(3, 0, 3, 23, 2, 19, P.oakDeep, 'press_floor_feet');
  // Massive H-frame walnut press cheeks, cap beam, & sliding platen carriage
  c.addBox(5, 2, 8, 8, 25, 13, P.walnutRich, 'press_cheek_w');
  c.addBox(18, 2, 8, 21, 25, 13, P.walnutRich, 'press_cheek_e');
  c.addBox(4, 24, 7, 22, 27, 14, P.oakDeep, 'press_crown_head');
  c.addBox(5, 9, 5, 21, 11, 19, P.oakHoney, 'sliding_coffin_bed');
  // Composed movable lead-type chase, brass screw spindle, iron pull-bar & crisp printed sheets
  c.addBox(8, 11, 11, 18, 13, 17, P.leadType, 'movable_lead_type_bed', 'mill_grooves', P.steelBright);
  c.addBox(12, 16, 9, 14, 24, 12, P.brassGear, 'bronze_press_screw', 'screw_thread', P.brassBright);
  c.addBox(9, 14, 8, 17, 16, 13, P.ironCast, 'hanging_iron_platen');
  c.addBox(13, 18, 12, 22, 19, 14, P.steelShaft, 'rounce_pull_lever');
  // Hinged tympan frame tilted at +Z with fresh black-and-red printed folio page
  c.addBox(9, 12, 17, 17, 18, 19, P.paperPulp, 'printed_vellum_sheet');
  c.dabList([
    [11, 16, 19, P.yarnCrimson], [13, 15, 19, P.coalChar], [15, 14, 19, P.coalChar],
    [20, 11, 7, P.coalChar], [6, 11, 6, P.copperPipe], [13, 27, 10, P.brassBright],
  ], 'rubricated_folio_and_ink_balls');
  return c;
}

/** 16. 竹帘抄纸压槽 (`furnishing`) */
function sculptBambooScreenPaperVat() {
  const c = createWorkshopVoxelCollector(28, 24, 22, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(2, 0, 3, 26, 2, 19, P.stonePlinth, 'wet_stone_floor');
  // Left stone-and-timber pulp suspension vat (-X) + tilted fine bamboo deckle screen
  c.addBox(3, 2, 5, 15, 11, 17, P.oakBeam, 'pulp_vat_walls', 'wood_plank', P.oakDeep);
  c.addBox(4, 9, 6, 14, 11, 16, P.paperPulp, 'milky_fiber_pulp_bath', 'warp_weft', P.glassClear);
  c.addBox(5, 11, 8, 13, 14, 15, P.bambooScreen, 'bamboo_deckle_mould', 'warp_weft', P.oakHoney);
  // Right screw post press (+X) squeezing a thick post of wet handmade paper & felt
  c.addBox(17, 2, 6, 25, 4, 16, P.graniteMill, 'press_drain_stone');
  c.addBox(17, 4, 9, 19, 21, 13, P.oakDeep, 'press_upright_w');
  c.addBox(23, 4, 9, 25, 21, 13, P.oakDeep, 'press_upright_e');
  c.addBox(17, 20, 8, 25, 23, 14, P.oakBeam, 'press_nut_beam');
  c.addBox(19, 4, 8, 23, 12, 14, P.paperPulp, 'wet_paper_post_stack', 'screw_thread', P.yarnSaffron);
  c.addBox(20, 12, 10, 22, 20, 12, P.ironAnvil, 'paper_press_screw');
  c.dabList([
    [21, 23, 11, P.brassGear], [18, 4, 15, P.waterWheelBlue],
    [8, 14, 11, P.paperPulp], [4, 11, 16, P.copperPipe], [14, 2, 17, P.yarnEmerald],
  ], 'water_runoff_and_felts');
  return c;
}

/** 17. 制琴蒸木弯台 (`furnishing`) */
function sculptLuthierSteamRibBender() {
  const c = createWorkshopVoxelCollector(28, 22, 20, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(2, 0, 3, 26, 2, 17, P.oakDeep, 'luthier_floor_rails');
  // Joiner beechwood bench with tool shelf (y: 2..12)
  c.addBox(3, 2, 5, 25, 10, 15, P.oakHoney, 'luthier_bench_frame', 'wood_plank', P.walnutRich);
  c.addBox(2, 10, 4, 26, 12, 16, P.beechPale, 'maple_planing_top');
  // Charcoal-heated copper steam boiler (-X) feeding steam box & heated brass bending iron
  c.addBox(4, 12, 6, 9, 18, 11, P.copperPipe, 'copper_steam_boiler');
  c.addBox(5, 12, 11, 8, 14, 12, P.furnaceOrange, 'spirit_burner_flame');
  c.addBox(9, 14, 7, 17, 17, 11, P.oakBeam, 'oak_steam_chest');
  c.addBox(18, 12, 7, 21, 18, 10, P.brassGear, 'heated_bending_iron');
  // Waisted violin/lute rib mold clamped with brass screw-clamps (+X/+Z)
  c.addBox(13, 12, 11, 22, 15, 15, P.walnutRich, 'cello_rib_form_mold');
  c.dabList([
    [16, 17, 9, P.steamWhite], [16, 18, 9, P.steamWhite],
    [14, 15, 14, P.brassBright], [20, 15, 14, P.brassBright],
    [6, 18, 8, P.steelBright], [10, 12, 14, P.yarnCrimson], [23, 12, 13, P.ironAnvil],
  ], 'steam_wisps_and_clamps');
  return c;
}

/** 18. 水力圆锯剖台 (`furnishing`) */
function sculptWaterDrivenRipSawmill() {
  const c = createWorkshopVoxelCollector(30, 22, 22, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(2, 0, 2, 28, 2, 20, P.stonePlinth, 'mill_pit_curb', 'brick_bond', P.stoneFoundation);
  // Water-race flume (-Z), stepped paddle waterwheel, & transverse drive axle linking into saw carriage
  c.addBox(4, 2, 2, 14, 7, 8, P.oakBeam, 'water_flume_box');
  c.addBox(5, 4, 3, 13, 6, 7, P.waterWheelBlue, 'flume_tailrace');
  c.addSteppedGearXY(3, 6, 9, 10, 6, P.oakBeam, P.ironCast, 'sawmill_waterwheel');
  c.addBox(8, 9, 6, 16, 11, 12, P.ironAnvil, 'transverse_arbor_shaft');
  c.addBox(3, 2, 8, 27, 10, 16, P.oakDeep, 'carriage_track_bed');
  c.addBox(4, 10, 8, 26, 11, 16, P.steelShaft, 'iron_log_rails');
  // Stepped polygonal micro-voxel toothed steel rip-saw disc rising above table kerf
  c.addSteppedGearXY(11, 13, 15, 13, 6, P.steelBright, P.brassGear, 'toothed_rip_saw_blade');
  // Rough bark-on timber log half-split along X revealing fresh pale heartwood & sawdust pile
  c.addBox(5, 11, 9, 15, 15, 15, P.oakDeep, 'unsplit_bark_log');
  c.addBox(15, 11, 9, 24, 15, 12, P.beechPale, 'sawn_plank_north');
  c.addBox(15, 11, 13, 24, 15, 15, P.oakHoney, 'sawn_plank_south');
  c.dabList([
    [15, 2, 17, P.yarnSaffron], [16, 2, 17, P.beechPale],
    [8, 6, 6, P.glassClear], [25, 11, 14, P.brassBright],
    [11, 11, 7, P.leatherBelt], [20, 15, 10, P.copperPipe], [6, 15, 12, P.yarnCrimson],
  ], 'fresh_sawdust_and_dogs');
  return c;
}

/** 19. 皮革鞣制转桶 (`furnishing`) */
function sculptLeatherTanningTumbler() {
  const c = createWorkshopVoxelCollector(28, 24, 22, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(2, 0, 3, 26, 2, 19, P.stonePlinth, 'wet_tannery_slab', 'brick_bond', P.stoneFoundation);
  c.addBox(5, 2, 6, 23, 4, 16, P.kilnBrickDark, 'bark_liquor_catch_pit');
  // Twin heavy A-frame oak trestles supporting a horizontal iron-hooped rotating oak tanning drum
  c.addBox(4, 2, 8, 7, 17, 14, P.oakDeep, 'trestle_west');
  c.addBox(21, 2, 8, 24, 17, 14, P.oakDeep, 'trestle_east');
  c.addBox(7, 8, 6, 21, 19, 16, P.oakHoney, 'rotating_tanning_drum', 'wood_plank', P.leatherBelt);
  c.addBox(9, 7, 5, 11, 20, 17, P.ironCast, 'drum_hoop_west');
  c.addBox(17, 7, 5, 19, 20, 17, P.ironCast, 'drum_hoop_east');
  // Brass latch inspection hatch on front + exterior spur gear & draped supple tanned hides
  c.addBox(12, 12, 16, 16, 16, 17, P.brassGear, 'drum_hatch_clasp');
  c.addSteppedGearYZ(24, 26, 13, 11, 5, P.ironAnvil, P.brassBright, 'drum_bull_gear');
  c.addBox(3, 4, 15, 8, 9, 18, P.leatherBelt, 'folded_tanned_hides');
  c.dabList([
    [14, 14, 17, P.brassBright], [6, 9, 16, P.beechPale],
    [14, 4, 15, P.maltRoasted], [20, 2, 17, P.copperPipe], [22, 17, 11, P.steelBright],
  ], 'oak_bark_tan_and_hides');
  return c;
}

/** 20. 裁缝蒸汽熨台 (`furnishing`) */
function sculptTailorSteamPressBoard() {
  const c = createWorkshopVoxelCollector(26, 22, 20, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(2, 0, 3, 24, 2, 17, P.walnutRich, 'tailor_floor_mat');
  // Tapered padded linen pressing table on turned oak trestle + side copper coal-steam kettle
  c.addBox(4, 2, 7, 17, 11, 13, P.oakBeam, 'press_trestle_cabinet');
  c.addBox(3, 11, 6, 19, 13, 14, P.yarnIvory, 'padded_buck_board');
  // Draped indigo & crimson velvet coat panel being pressed by heavy brass-handled goose iron
  c.addBox(7, 11, 13, 15, 14, 16, P.yarnIndigo, 'draped_velvet_garment', 'warp_weft', P.yarnCrimson);
  c.addBox(11, 13, 9, 15, 16, 12, P.ironCast, 'heavy_goose_iron');
  // Copper steam generator boiler on brick firebox (+X) feeding braided steam hose
  c.addBox(18, 2, 6, 23, 6, 14, P.kilnBrickRed, 'steam_stove_base');
  c.addBox(18, 6, 7, 23, 15, 13, P.copperPipe, 'copper_steam_drum', 'screw_thread', P.copperHighlight);
  c.addBox(15, 14, 9, 18, 16, 11, P.leatherBelt, 'armored_steam_conduit');
  c.dabList([
    [13, 16, 10, P.brassBright], [12, 15, 12, P.steamWhite],
    [20, 15, 10, P.brassGear], [20, 4, 14, P.furnaceOrange],
    [5, 13, 9, P.yarnSaffron], [6, 13, 11, P.steelBright],
  ], 'tailor_shears_chalk_and_steam');
  return c;
}

/** 21. 陶艺脚踏坯轮 (`furnishing`) */
function sculptPotteryKickThrowWheel() {
  const c = createWorkshopVoxelCollector(24, 20, 24, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addOctSlab(0, 2, 12, 12, 10, 10, P.stonePlinth, 'potter_clay_floor');
  // Timber splash crib frame, heavy lower stone kick-flywheel, vertical steel spindle & wheelhead
  c.addBox(4, 2, 5, 20, 11, 7, P.oakBeam, 'crib_wall_n');
  c.addBox(4, 2, 5, 6, 11, 17, P.oakBeam, 'crib_wall_w');
  c.addBox(18, 2, 5, 20, 11, 17, P.oakBeam, 'crib_wall_e');
  c.addBox(15, 9, 7, 18, 11, 14, P.walnutRich, 'glaze_tool_shelf');
  c.addOctSlab(3, 5, 12, 11, 6, 6, P.graniteMill, 'heavy_kick_flywheel');
  c.addBox(11, 5, 10, 13, 13, 12, P.steelShaft, 'wheel_spindle');
  c.addOctSlab(11, 13, 12, 11, 4, 4, P.brassGear, 'bronze_wheel_head');
  // Freshly thrown wet terracotta amphora vase centered on wheelhead + potter stool (+Z) & glaze bowls
  c.addOctSlab(13, 18, 12, 11, 2, 2, P.clayWet, 'thrown_wet_amphora');
  c.addBox(9, 2, 17, 15, 9, 21, P.oakHoney, 'potter_work_stool');
  c.addBox(6, 9, 7, 9, 12, 10, P.waterWheelBlue, 'slip_water_bucket');
  c.dabList([
    [16, 11, 8, P.celadonSheen], [17, 11, 10, P.yarnCrimson],
    [16, 11, 12, P.yarnIvory], [5, 11, 13, P.bambooScreen],
    [12, 18, 11, P.copperHighlight], [12, 9, 19, P.beechPale],
  ], 'glaze_jars_and_rib_tools');
  return c;
}

// ============================================================================
// Group 3: 磨坊榨油、酿造分馏与生活加工机械 (11 entries)
// ============================================================================

/**
 * 22. 双盘花岗磨坊 (`building`, `LeasablePremisesArchetypeBase`)
 * voxelSize = 0.25m, originY = -2.25m (iy=0..8 is -2.25m..0.0m anti-float skirt, iy=9 is y=0.0m floor).
 * Clear front entrance at +Z: ix=12..20 => 8 * 0.25 = 2.0m (>= 1.8m), iy=10..20 => 2.5m high.
 * Sculpted with >= 10 architectural relief layers on all 4 facades (+X, -X, +Z, -Z).
 */
function sculptTwinGraniteStoneMill() {
  const c = createWorkshopVoxelCollector(32, 34, 32, {
    voxelSizeMeters: MCH_BLD_VOXEL_M,
    originY: MCH_BLD_SKIRT_MIN_Y,
  });
  // 1. Submerged -2.25m stone foundation skirt + ground floor slab (iy: 0..10)
  c.addBox(4, 0, 4, 28, 9, 28, P.stoneFoundation, 'submerged_foundation_skirt', 'brick_bond', P.stonePlinth);
  c.addBox(3, 9, 3, 29, 10, 29, P.graniteMill, 'mill_ground_floor_slab');
  // 2. Main dressed-ashlar & timber-framed mill walls (iy: 10..23)
  c.addBox(4, 10, 4, 28, 23, 28, P.ashlarLight, 'exterior_masonry_shell', 'brick_bond', P.ashlarWarm);
  c.carveBox(6, 10, 6, 26, 23, 26, 'interior_mill_hall');
  // 3. Carve >= 2.0m (8-voxel) unobstructed front doorway (+Z) & 4-sided window bays
  c.carveBox(12, 10, 26, 20, 20, 29, 'front_main_doorway_2m');
  c.carveBox(7, 13, 3, 11, 18, 5, 'back_window_w');
  c.carveBox(21, 13, 3, 25, 18, 5, 'back_window_e');
  c.carveBox(3, 13, 13, 5, 18, 19, 'west_mill_window');
  c.carveBox(27, 13, 13, 29, 18, 19, 'east_mill_window');
  // 4. Multi-depth exterior architectural relief across all 4 sides (+X, -X, +Z, -Z)
  c.addBox(3, 10, 3, 5, 23, 5, P.stonePlinth, 'quoin_nw');
  c.addBox(27, 10, 3, 29, 23, 5, P.stonePlinth, 'quoin_ne');
  c.addBox(3, 10, 27, 5, 23, 29, P.stonePlinth, 'quoin_sw');
  c.addBox(27, 10, 27, 29, 23, 29, P.stonePlinth, 'quoin_se');
  // -X water-race flume & giant exterior timber waterwheel
  c.addBox(0, 9, 8, 4, 13, 24, P.stoneFoundation, 'millrace_flume_wall');
  c.addBox(1, 10, 9, 3, 12, 23, P.waterWheelBlue, 'millrace_stream');
  c.addSteppedGearYZ(1, 3, 16, 16, 5, P.oakDeep, P.brassGear, 'exterior_mill_waterwheel');
  // +X covered grain-sack loading porch & stepped buttresses
  c.addBox(28, 10, 8, 30, 17, 12, P.stonePlinth, 'east_buttress_n');
  c.addBox(28, 10, 20, 31, 15, 24, P.oakHoney, 'east_sack_loading_dock');
  c.addBox(28, 12, 12, 30, 13, 20, P.oakBeam, 'east_window_sill');
  // -Z rear sluice gate buttress & timber bay projection
  c.addBox(13, 10, 1, 19, 19, 4, P.stonePlinth, 'rear_gear_bay');
  c.addBox(6, 12, 2, 12, 13, 4, P.oakBeam, 'rear_sill_w');
  c.addBox(20, 12, 2, 26, 13, 4, P.oakBeam, 'rear_sill_e');
  // +Z front entrance porch canopy, signboard bracket & upper sack-hoist lucarne
  c.addBox(10, 10, 28, 12, 21, 30, P.oakDeep, 'porch_pillar_w');
  c.addBox(20, 10, 28, 22, 21, 30, P.oakDeep, 'porch_pillar_e');
  c.addBox(9, 20, 28, 23, 22, 31, P.oakBeam, 'porch_lintel_hood');
  c.addBox(14, 24, 28, 18, 26, 32, P.oakDeep, 'gable_sack_hoist_beam');
  // 5. Interior twin grooved granite millstone vats & overhead wooden crown gear (inside y>=10)
  c.addOctSlab(10, 14, 10, 12, 3, 3, P.graniteMill, 'twin_millstone_west', 'mill_grooves', P.graniteGroove);
  c.addOctSlab(10, 14, 22, 12, 3, 3, P.graniteMill, 'twin_millstone_east', 'mill_grooves', P.graniteGroove);
  c.addBox(9, 14, 11, 11, 22, 13, P.oakBeam, 'stone_spindle_w');
  c.addBox(21, 14, 11, 23, 22, 13, P.oakBeam, 'stone_spindle_e');
  c.addBox(7, 10, 7, 12, 13, 9, P.grainWheat, 'wheat_flour_bins');
  // 6. Stepped double-pitched slate gable roof & terracotta ridge (iy: 23..33)
  c.addBox(2, 23, 2, 30, 25, 30, P.slateRoofDark, 'roof_eave_tier_1');
  c.addBox(5, 25, 3, 27, 28, 29, P.slateRoofMid, 'roof_slope_tier_2');
  c.addBox(8, 28, 4, 24, 30, 28, P.slateRoofDark, 'roof_slope_tier_3');
  c.addBox(11, 30, 4, 21, 32, 28, P.slateRoofMid, 'roof_upper_tier_4');
  c.addBox(14, 32, 3, 18, 33, 29, P.terracottaRidge, 'roof_ridge_crest');
  c.dabList([
    [9, 18, 29, P.moltenGold], [22, 18, 29, P.moltenGold],
    [16, 23, 30, P.brassBright], [29, 15, 22, P.hempRope], [15, 14, 2, P.copperPipe],
  ], 'mill_lanterns_and_hoist_pulley');
  return c;
}

/** 23. 橡木螺旋榨机 (`furnishing`) */
function sculptOakScrewWinePress() {
  const c = createWorkshopVoxelCollector(26, 28, 26, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addOctSlab(0, 3, 13, 13, 10, 10, P.graniteMill, 'press_catch_basin_stone');
  // Slatted oak-stave basket cage bound with brass hoops & filled with crushed burgundy grape must
  c.addOctSlab(3, 5, 13, 13, 8, 8, P.grapeMust, 'juice_runoff_channel');
  c.addOctSlab(5, 16, 13, 13, 6, 6, P.oakHoney, 'slatted_oak_cage', 'warp_weft', P.oakDeep);
  c.addOctSlab(7, 8, 13, 13, 6, 6, P.ironCast, 'cage_hoop_low');
  c.addOctSlab(13, 14, 13, 13, 6, 6, P.ironCast, 'cage_hoop_high');
  c.addOctSlab(15, 17, 13, 13, 5, 5, P.oakBeam, 'half_moon_press_blocks');
  // Twin tall oak press posts, heavy cross-head, central steel screw & long capstan lever
  c.addBox(4, 3, 11, 7, 24, 15, P.oakDeep, 'press_post_west');
  c.addBox(19, 3, 11, 22, 24, 15, P.oakDeep, 'press_post_east');
  c.addBox(4, 22, 10, 22, 25, 16, P.oakBeam, 'press_crosshead');
  c.addBox(11, 17, 11, 15, 27, 15, P.steelShaft, 'central_press_screw', 'screw_thread', P.brassGear);
  c.addBox(11, 18, 15, 21, 20, 17, P.beechPale, 'capstan_turn_bar');
  // Spout pouring crimson wine into front oak bucket (+Z)
  c.addBox(11, 2, 21, 15, 7, 24, P.oakBeam, 'must_receiving_tub');
  c.dabList([
    [13, 7, 22, P.grapeMust], [13, 4, 21, P.yarnCrimson],
    [10, 16, 17, P.oliveGreen], [16, 16, 9, P.yarnViolet],
    [13, 27, 13, P.brassBright], [6, 3, 19, P.copperPipe],
  ], 'flowing_must_and_grapes');
  return c;
}

/** 24. 炼金铜分馏塔 (`prop`) */
function sculptAlchemyCopperStillTower() {
  const c = createWorkshopVoxelCollector(26, 30, 22, { voxelSizeMeters: MCH_PROP_VOXEL_M });
  c.addBox(2, 0, 3, 24, 2, 19, P.stonePlinth, 'distillery_stone_pad');
  // Left brick firebox & stepped red-copper boiling pot (-X, y: 2..27)
  c.addOctSlab(2, 8, 8, 11, 5, 5, P.kilnBrickRed, 'still_brick_furnace', 'brick_bond', P.kilnBrickDark);
  c.addBox(7, 3, 15, 10, 6, 17, P.furnaceOrange, 'furnace_fire_door', 'ember_bed', P.moltenGold);
  c.addOctSlab(8, 16, 8, 11, 5, 5, P.copperPipe, 'copper_boiler_pot', 'screw_thread', P.copperHighlight);
  c.addOctSlab(16, 25, 8, 11, 3, 3, P.copperHighlight, 'fractionating_rectifier_column');
  c.addBox(7, 19, 13, 10, 21, 14, P.glassClear, 'sight_glass_lens');
  // Overhead swan-neck copper vapor bridge feeding right-hand water-cooled condenser tub (+X)
  c.addBox(8, 25, 10, 19, 27, 12, P.copperPipe, 'overhead_lyne_arm');
  c.addOctSlab(2, 16, 18, 11, 4, 4, P.oakDeep, 'condenser_worm_tub', 'wood_plank', P.brassGear);
  c.addOctSlab(15, 17, 18, 11, 3, 3, P.waterWheelBlue, 'cooling_water_top');
  c.addBox(17, 17, 10, 20, 25, 12, P.copperHighlight, 'condenser_downpipe');
  // Crystal spirit receiver carboy at front (+Z)
  c.addBox(16, 2, 15, 20, 7, 19, P.glassClear, 'spirit_receiver_flask');
  c.dabList([
    [18, 5, 18, P.gemEmerald], [18, 7, 17, P.brassBright],
    [8, 22, 14, P.brassGear], [9, 27, 11, P.brassBright],
    [5, 2, 16, P.coalChar], [13, 2, 15, P.veinsilver],
  ], 'distillate_and_pressure_gauges');
  return c;
}

/** 25. 麦芽烘焙翻炉 (`furnishing`) */
function sculptMaltRoastStirKiln() {
  const c = createWorkshopVoxelCollector(26, 26, 26, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addOctSlab(0, 2, 13, 13, 11, 11, P.stoneFoundation, 'kiln_hearth_pad');
  // Brick hot-air furnace base with iron stoking door & perforated wire-mesh malt roasting floor
  c.addOctSlab(2, 10, 13, 13, 9, 9, P.kilnBrickRed, 'malt_kiln_drum', 'brick_bond', P.mortarCream);
  c.addBox(11, 3, 21, 15, 7, 23, P.ironCast, 'stoking_firebox_door');
  c.addOctSlab(10, 13, 13, 13, 8, 8, P.grainWheat, 'roasting_malt_grain_bed', 'mill_grooves', P.maltRoasted);
  // Central vertical bevel-geared iron stirrer shaft & rotating brass rake arms turning the malt
  c.addBox(12, 10, 12, 14, 23, 14, P.steelShaft, 'central_stir_spindle');
  c.addBox(7, 13, 12, 19, 14, 14, P.brassGear, 'malt_turner_rake_arm');
  c.addBox(4, 10, 12, 6, 22, 14, P.ironAnvil, 'bridge_leg_w');
  c.addBox(20, 10, 12, 22, 22, 14, P.ironAnvil, 'bridge_leg_e');
  c.addBox(4, 21, 11, 22, 23, 15, P.oakDeep, 'overhead_gear_bridge');
  c.addSteppedGearYZ(22, 24, 22, 13, 3, P.brassBright, P.ironCast, 'hand_drive_bevel_gear');
  c.dabList([
    [13, 5, 22, P.furnaceOrange], [12, 4, 22, P.flameCore],
    [13, 23, 13, P.copperPipe], [7, 2, 21, P.hempRope],
    [8, 3, 21, P.grainWheat], [18, 2, 21, P.oakHoney],
  ], 'malt_sacks_and_ember_peep');
  return c;
}

/** 26. 橄榄石碾油槽 (`furnishing`) */
function sculptOliveStoneEdgePress() {
  const c = createWorkshopVoxelCollector(26, 24, 26, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addOctSlab(0, 3, 13, 13, 11, 11, P.stonePlinth, 'oil_mill_plinth', 'brick_bond', P.ashlarWarm);
  // Raised octagonal-stepped ashlar crushing basin filled with crushed green olives & golden oil
  c.addOctSlab(3, 9, 13, 13, 9, 9, P.ashlarLight, 'stone_crushing_trough');
  c.addOctSlab(7, 10, 13, 13, 7, 7, P.oliveGreen, 'crushed_olive_paste', 'mill_grooves', P.oliveOilGold);
  // Central oak king-post & horizontal axle carrying twin vertical granite edge-runner wheels
  c.addBox(12, 9, 12, 14, 22, 14, P.oakDeep, 'central_kingpost');
  c.addBox(6, 13, 12, 22, 15, 14, P.oakHoney, 'sweep_push_beam');
  c.addSteppedGearYZ(7, 10, 14, 13, 5, P.graniteMill, P.ironCast, 'vertical_millstone_w');
  c.addSteppedGearYZ(16, 19, 14, 13, 5, P.graniteGroove, P.ironCast, 'vertical_millstone_e');
  // Brass decanting spout & terracotta olive-oil amphora at front (+Z)
  c.addBox(12, 6, 21, 14, 8, 23, P.brassGear, 'oil_decant_spout');
  c.addBox(11, 2, 21, 15, 6, 24, P.terracottaRidge, 'oil_catch_amphora');
  c.dabList([
    [13, 6, 22, P.oliveOilGold], [13, 22, 13, P.brassBright],
    [6, 3, 20, P.oakBeam], [7, 4, 20, P.oliveGreen], [19, 3, 20, P.copperPipe],
  ], 'virgin_oil_stream_and_basket');
  return c;
}

/** 27. 甘蔗铁辊榨机 (`furnishing`) */
function sculptCaneIronRollerCrusher() {
  const c = createWorkshopVoxelCollector(26, 24, 22, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(3, 0, 4, 23, 2, 18, P.stonePlinth, 'crusher_base_slab');
  c.addBox(4, 2, 6, 22, 8, 16, P.oakDeep, 'heavy_timber_stand', 'wood_plank', P.oakBeam);
  // Sloped copper juice pan + three vertical fluted cast-iron crushing rollers & top meshing crown gears
  c.addBox(5, 8, 7, 21, 10, 17, P.copperPipe, 'sloped_juice_collector');
  c.addBox(7, 10, 9, 10, 18, 13, P.ironAnvil, 'fluted_roller_west', 'screw_thread', P.steelShaft);
  c.addBox(11, 10, 9, 15, 18, 13, P.ironCast, 'fluted_roller_center', 'screw_thread', P.steelBright);
  c.addBox(16, 10, 9, 19, 18, 13, P.ironAnvil, 'fluted_roller_east', 'screw_thread', P.steelShaft);
  c.addBox(6, 18, 8, 20, 20, 14, P.brassGear, 'top_synchronizer_gears', 'warp_weft', P.ironCast);
  c.addBox(12, 20, 10, 14, 23, 12, P.oakHoney, 'sweep_capstan_socket');
  // Bundle of fresh green sugarcane stalks feeding into rollers (-Z/+Z) & frothy juice bucket
  c.addBox(10, 11, 4, 15, 14, 10, P.caneGreen, 'fresh_sugarcane_bundle');
  c.addBox(11, 2, 17, 15, 7, 20, P.oakHoney, 'juice_wooden_pail');
  c.dabList([
    [13, 7, 18, P.yarnIvory], [13, 9, 17, P.butterCream],
    [8, 20, 11, P.brassBright], [17, 20, 11, P.brassBright],
    [12, 10, 15, P.beechPale], [6, 2, 16, P.terracottaRidge],
  ], 'cane_juice_and_bagasse');
  return c;
}

/** 28. 黄油手摇搅桶 (`furnishing`) */
function sculptHandCrankButterChurn() {
  const c = createWorkshopVoxelCollector(24, 24, 20, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(3, 0, 4, 21, 2, 16, P.oakDeep, 'dairy_floor_skid');
  // Scrubbed beechwood dairy table supporting brass-hooped oak barrel churn & hand-crank bevel gear
  c.addBox(4, 2, 6, 20, 9, 15, P.beechPale, 'dairy_work_table', 'wood_plank', P.oakHoney);
  c.addOctSlab(9, 19, 9, 10, 4, 4, P.oakHoney, 'oak_churn_barrel');
  c.addOctSlab(11, 12, 9, 10, 4, 4, P.brassGear, 'brass_churn_hoop_low');
  c.addOctSlab(16, 17, 9, 10, 4, 4, P.brassGear, 'brass_churn_hoop_high');
  c.addBox(7, 19, 8, 11, 21, 12, P.ironAnvil, 'top_bevel_gearbox');
  c.addSteppedGearYZ(13, 15, 16, 10, 3, P.brassBright, P.ironCast, 'side_crank_wheel');
  // Molded golden butter blocks, wooden butter paddles & white ceramic milk jug on table (+X)
  c.addBox(15, 9, 7, 19, 12, 11, P.butterCream, 'stamped_butter_pats');
  c.addBox(16, 9, 11, 19, 14, 14, P.paperPulp, 'ceramic_cream_pitcher');
  c.dabList([
    [15, 16, 10, P.walnutRich], [9, 21, 10, P.steelBright],
    [17, 12, 9, P.moltenGold], [6, 2, 15, P.copperPipe],
    [18, 2, 15, P.waterWheelBlue], [12, 9, 13, P.bambooScreen],
  ], 'butter_paddles_and_crocks');
  return c;
}

/** 29. 香料风选筛机 (`furnishing`) */
function sculptSpiceWindWinnowSifter() {
  const c = createWorkshopVoxelCollector(28, 26, 20, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(2, 0, 4, 26, 2, 16, P.oakDeep, 'winnower_skid_rails');
  // Enclosed red-painted & oak wind-tunnel housing, octagonal fan drum (-X), & top feed hopper
  c.addBox(4, 2, 6, 23, 16, 14, P.oakHoney, 'sifter_body_housing', 'wood_plank', P.kilnBrickRed);
  c.addOctSlab(6, 17, 7, 10, 5, 4, P.oakBeam, 'rotary_fan_drum');
  c.addSteppedGearXY(14, 16, 7, 11, 3, P.brassGear, P.steelBright, 'fan_crank_gear');
  c.addBox(9, 16, 6, 19, 23, 14, P.oakDeep, 'trapezoid_feed_hopper');
  c.addBox(10, 21, 7, 18, 24, 13, P.yarnSaffron, 'uncleaned_spice_grain', 'mill_grooves', P.yarnCrimson);
  // Vibrating brass wire-mesh sieve trays & two separate discharge chutes (+X & +Z)
  c.addBox(12, 9, 14, 19, 12, 16, P.bambooScreen, 'oscillating_brass_sieve');
  c.addBox(21, 2, 8, 26, 7, 13, P.hempRope, 'chaff_catch_basket');
  c.addBox(13, 2, 15, 18, 6, 19, P.walnutRich, 'clean_spice_chest');
  c.dabList([
    [15, 6, 17, P.moltenGold], [16, 6, 17, P.yarnCrimson],
    [23, 7, 10, P.beechPale], [7, 11, 16, P.ironCast], [19, 16, 12, P.copperPipe],
  ], 'sorted_saffron_peppercorns');
  return c;
}

/**
 * 30. 腊肉果木熏房 (`building`, `LeasablePremisesArchetypeBase`)
 * voxelSize = 0.25m, originY = -2.25m (iy=0..8 is -2.25m..0.0m anti-float skirt, iy=9 is y=0.0m floor).
 * Clear front entrance at +Z: ix=12..20 => 8 * 0.25 = 2.0m (>= 1.8m), iy=10..20 => 2.5m high.
 * Sculpted with >= 10 architectural relief layers on all 4 facades (+X, -X, +Z, -Z).
 */
function sculptFruitwoodCuredSmokehouse() {
  const c = createWorkshopVoxelCollector(32, 34, 32, {
    voxelSizeMeters: MCH_BLD_VOXEL_M,
    originY: MCH_BLD_SKIRT_MIN_Y,
  });
  // 1. Submerged -2.25m dark stone foundation skirt + brick hearth floor (iy: 0..10)
  c.addBox(4, 0, 4, 28, 9, 28, P.stoneFoundation, 'smokehouse_skirt', 'brick_bond', P.stonePlinth);
  c.addBox(3, 9, 3, 29, 10, 29, P.kilnBrickDark, 'brick_curing_floor');
  // 2. Warm red-brick & dark-oak half-timbered exterior walls (iy: 10..23)
  c.addBox(4, 10, 4, 28, 23, 28, P.kilnBrickRed, 'smokehouse_brick_shell', 'brick_bond', P.mortarCream);
  c.carveBox(6, 10, 6, 26, 23, 26, 'interior_smoking_chamber');
  // 3. Unobstructed 2.0m (8-voxel) front entrance doorway (+Z) & louvered smoke vents
  c.carveBox(12, 10, 26, 20, 20, 29, 'front_doorway_2m');
  c.carveBox(3, 15, 13, 5, 19, 19, 'west_louver_opening');
  c.carveBox(27, 15, 13, 29, 19, 19, 'east_louver_opening');
  c.carveBox(13, 15, 3, 19, 19, 5, 'north_louver_opening');
  // 4. Multi-depth 4-sided relief projections (+X, -X, +Z, -Z)
  c.addBox(3, 10, 3, 5, 23, 5, P.oakDeep, 'timber_quoin_nw');
  c.addBox(27, 10, 3, 29, 23, 5, P.oakDeep, 'timber_quoin_ne');
  c.addBox(3, 10, 27, 5, 23, 29, P.oakDeep, 'timber_quoin_sw');
  c.addBox(27, 10, 27, 29, 23, 29, P.oakDeep, 'timber_quoin_se');
  // -X applewood & cherrywood cordwood lean-to rack
  c.addBox(1, 10, 8, 4, 16, 24, P.oakHoney, 'applewood_log_stack', 'wood_plank', P.beechPale);
  c.addBox(0, 16, 7, 4, 18, 25, P.slateRoofDark, 'woodshed_lean_roof');
  // +X salt-curing barrel deck & hanging spice rack
  c.addBox(28, 10, 8, 31, 12, 24, P.stonePlinth, 'east_curing_veranda');
  c.addBox(28, 12, 10, 30, 16, 14, P.oakBeam, 'brine_cask_n');
  c.addBox(28, 12, 18, 31, 15, 22, P.oakHoney, 'brine_cask_s');
  // -Z external smoke-pit firebox & tall stepped red-brick chimney stack
  c.addBox(12, 10, 0, 20, 16, 4, P.kilnBrickDark, 'rear_external_firebox');
  c.addBox(14, 16, 1, 18, 34, 4, P.kilnBrickRed, 'rear_tall_chimney');
  c.addBox(7, 13, 2, 11, 18, 4, P.ashlarWarm, 'rear_buttress_w');
  c.addBox(21, 13, 2, 25, 18, 4, P.ashlarWarm, 'rear_buttress_e');
  // +Z front timber canopy, hanging cured-ham sign & stone threshold fenders
  c.addBox(9, 10, 28, 12, 21, 30, P.oakBeam, 'front_pier_w');
  c.addBox(20, 10, 28, 23, 21, 30, P.oakBeam, 'front_pier_e');
  c.addBox(8, 21, 28, 24, 23, 31, P.terracottaRidge, 'front_porch_pent_roof');
  c.addBox(7, 13, 28, 10, 18, 32, P.ashlarLight, 'front_window_bay_w');
  // 5. Interior glowing fruitwood smoke pit & hanging racks of smoked hams and bacon slabs
  c.addBox(13, 10, 9, 19, 12, 14, P.coalChar, 'interior_smoke_hearth', 'ember_bed', P.emberCrimson);
  c.addBox(7, 10, 10, 11, 19, 13, P.smokedPork, 'hanging_ham_rack_w', 'screw_thread', P.oakDeep);
  c.addBox(21, 10, 10, 25, 19, 13, P.smokedPork, 'hanging_ham_rack_e', 'screw_thread', P.yarnSaffron);
  // 6. Stepped ventilated clerestory smoke-louver roof (iy: 23..33)
  c.addBox(2, 23, 2, 30, 25, 30, P.slateRoofDark, 'smoke_eave_1');
  c.addBox(5, 25, 4, 27, 28, 28, P.terracottaRidge, 'smoke_roof_2');
  c.addBox(9, 28, 7, 23, 31, 25, P.oakDeep, 'clerestory_smoke_louver', 'warp_weft', P.oakHoney);
  c.addBox(8, 31, 6, 24, 33, 26, P.slateRoofMid, 'louver_cap_roof');
  c.dabList([
    [15, 34, 2, P.smokePlume], [16, 12, 11, P.furnaceOrange],
    [10, 19, 30, P.brassBright], [21, 19, 30, P.brassBright], [29, 16, 12, P.brassGear],
  ], 'fruitwood_smoke_and_brass_hooks');
  return c;
}

/** 31. 蜂蜜离心摇机 (`prop`) */
function sculptHoneySpinExtractorVat() {
  const c = createWorkshopVoxelCollector(24, 26, 24, { voxelSizeMeters: MCH_PROP_VOXEL_M });
  c.addOctSlab(0, 2, 12, 12, 9, 9, P.oakDeep, 'extractor_leg_frame');
  // Three angled iron-strapped beech legs elevating a tin-lined copper centrifugal drum
  c.addBox(5, 2, 10, 8, 8, 14, P.oakBeam, 'leg_west');
  c.addBox(16, 2, 10, 19, 8, 14, P.oakBeam, 'leg_east');
  c.addBox(10, 2, 5, 14, 8, 8, P.oakBeam, 'leg_north');
  c.addOctSlab(7, 20, 12, 12, 6, 6, P.steelBright, 'tin_lined_extractor_drum');
  c.addOctSlab(9, 10, 12, 12, 6, 6, P.copperPipe, 'copper_belly_hoop');
  c.addOctSlab(17, 18, 12, 12, 6, 6, P.copperPipe, 'copper_rim_hoop');
  // Open top revealing golden honeycomb frames in wire basket + bevel crank gear & honey tap
  c.addOctSlab(18, 20, 12, 12, 5, 5, P.honeyAmber, 'spinning_honeycomb_basket', 'warp_weft', P.butterCream);
  c.addBox(5, 20, 11, 19, 22, 13, P.ironAnvil, 'cross_gear_bar');
  c.addSteppedGearYZ(19, 21, 21, 12, 3, P.brassGear, P.brassBright, 'centrifuge_crank_gear');
  // Front honey gate valve pouring amber stream into glazed stoneware jar (+Z)
  c.addBox(11, 8, 18, 13, 10, 20, P.brassBright, 'honey_gate_valve');
  c.addBox(10, 2, 17, 14, 7, 21, P.glassClear, 'glass_honey_jar');
  c.dabList([
    [12, 7, 19, P.honeyAmber], [12, 5, 20, P.moltenGold],
    [12, 22, 12, P.steelShaft], [7, 2, 16, P.yarnIvory], [16, 2, 16, P.walnutRich],
  ], 'golden_honey_ribbon');
  return c;
}

/** 32. 冰窖滑轮吊机 (`prop`) */
function sculptIcehousePulleyHoist() {
  const c = createWorkshopVoxelCollector(26, 30, 24, { voxelSizeMeters: MCH_PROP_VOXEL_M });
  c.addBox(2, 0, 3, 24, 3, 21, P.stoneFoundation, 'frost_cellar_curb', 'brick_bond', P.stonePlinth);
  // Open insulated sawdust-lined ice-pit hatch surrounded by heavy timber A-frame derrick
  c.addBox(7, 2, 8, 19, 5, 17, P.beechPale, 'insulating_sawdust_bed');
  c.addBox(9, 4, 10, 17, 9, 16, P.iceDeep, 'stored_cellar_ice_stack', 'ember_bed', P.iceBlock);
  // Twin heavy oak derrick uprights, top sheave beam, geared winch drum (-X) & suspended ice tongs
  c.addBox(4, 3, 10, 7, 26, 14, P.oakDeep, 'derrick_mast_w');
  c.addBox(19, 3, 10, 22, 26, 14, P.oakDeep, 'derrick_mast_e');
  c.addBox(3, 26, 9, 23, 28, 15, P.oakBeam, 'pulley_crown_beam');
  c.addSteppedGearXY(15, 17, 6, 11, 4, P.brassGear, P.ironCast, 'hoist_ratchet_winch');
  // Taut hemp hoist rope descending beneath crown sheave (y: 18..26) to iron ice-tongs gripping crystal ice block
  c.addBox(12, 18, 11, 14, 26, 13, P.hempRope, 'taut_hoist_rope');
  c.addBox(10, 16, 11, 16, 19, 13, P.ironCast, 'scissored_ice_tongs');
  c.addBox(10, 11, 10, 16, 17, 15, P.iceBlock, 'hoisted_crystal_ice_block', 'warp_weft', P.glassClear);
  c.dabList([
    [13, 28, 12, P.steelBright], [13, 26, 15, P.brassBright],
    [11, 14, 15, P.steamWhite], [18, 3, 18, P.copperPipe], [6, 3, 18, P.leatherBelt],
  ], 'sheave_block_and_frost_mist');
  return c;
}

export const WORKSHOP_RECIPE_MAP = Object.freeze({
  // Group 1 (11)
  c11_mch_water_drop_forge_hammer: sculptWaterDropForgeHammer,
  c11_mch_twin_gear_bellows_forge: sculptTwinGearBellowsForge,
  c11_mch_redbrick_glass_kiln: sculptRedbrickGlassKiln,
  c11_mch_leadscrew_precision_lathe: sculptLeadscrewPrecisionLathe,
  c11_mch_quench_fume_hood_trough: sculptQuenchFumeHoodTrough,
  c11_mch_copper_wire_drawbench: sculptCopperWireDrawbench,
  c11_mch_gem_cutting_water_bench: sculptGemCuttingWaterBench,
  c11_mch_veinsilver_assay_crucible: sculptVeinsilverAssayCrucible,
  c11_mch_clockwork_chime_calibrator: sculptClockworkChimeCalibrator,
  c11_mch_mint_screw_coining_press: sculptMintScrewCoiningPress,
  c11_mch_sheet_metal_flattener: sculptSheetMetalFlattener,

  // Group 2 (10)
  c11_mch_two_tier_jacquard_loom: sculptTwoTierJacquardLoom,
  c11_mch_treadle_shuttle_loom: sculptTreadleShuttleLoom,
  c11_mch_four_vat_stepped_dyeworks: sculptFourVatSteppedDyeworks,
  c11_mch_movable_lead_type_press: sculptMovableLeadTypePress,
  c11_mch_bamboo_screen_paper_vat: sculptBambooScreenPaperVat,
  c11_mch_luthier_steam_rib_bender: sculptLuthierSteamRibBender,
  c11_mch_water_driven_rip_sawmill: sculptWaterDrivenRipSawmill,
  c11_mch_leather_tanning_tumbler: sculptLeatherTanningTumbler,
  c11_mch_tailor_steam_press_board: sculptTailorSteamPressBoard,
  c11_mch_pottery_kick_throw_wheel: sculptPotteryKickThrowWheel,

  // Group 3 (11)
  c11_mch_twin_granite_stone_mill: sculptTwinGraniteStoneMill,
  c11_mch_oak_screw_wine_press: sculptOakScrewWinePress,
  c11_mch_alchemy_copper_still_tower: sculptAlchemyCopperStillTower,
  c11_mch_malt_roast_stir_kiln: sculptMaltRoastStirKiln,
  c11_mch_olive_stone_edge_press: sculptOliveStoneEdgePress,
  c11_mch_cane_iron_roller_crusher: sculptCaneIronRollerCrusher,
  c11_mch_hand_crank_butter_churn: sculptHandCrankButterChurn,
  c11_mch_spice_wind_winnow_sifter: sculptSpiceWindWinnowSifter,
  c11_mch_fruitwood_cured_smokehouse: sculptFruitwoodCuredSmokehouse,
  c11_mch_honey_spin_extractor_vat: sculptHoneySpinExtractorVat,
  c11_mch_icehouse_pulley_hoist: sculptIcehousePulleyHoist,
});
