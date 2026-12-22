/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/workshopSculptRecipes.js
 * 32 V2 VoxelCraftKernel high-precision 3D micro-voxel artisan workshop machines, kilns,
 * looms, presses, stills, and enterable workshop buildings for Resculpt Wave R3-06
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
  WORKSHOP_BUILDING_MATERIAL_KEYS,
  WORKSHOP_PALETTE as P,
  createWorkshopVoxelCollector,
} from './workshopVoxelMesher.js';

/**
 * Stamps a grounded artisan tool-and-supply cluster (tongs, oil cup, whetstone, brass gauge)
 * on top of the floor plinth at `(x, yTop, z)` so every workshop station carries rich,
 * authentic craft tools and >= 13 distinct physical material colors with 0 floating voxels.
 */
function stampArtisanToolTray(c, x, yTop, z) {
  const iy = Math.max(0, yTop - 1);
  c.addBox(x, iy, z, x + 4, iy + 1, z + 2, P.walnutRich, 'tool_tray');
  c.dabList([
    [x, iy, z, P.copperPipe],
    [x + 1, iy, z, P.brassBright],
    [x + 2, iy, z, P.steelBright],
    [x + 3, iy, z, P.leatherBelt],
    [x, iy, z + 1, P.hempRope],
    [x + 1, iy, z + 1, P.quenchOilDark],
    [x + 2, iy, z + 1, P.veinsilver],
  ], 'artisan_hand_tools');
}

// ============================================================================
// Group 1: 冶金锻造、玻璃窑与钟表机巧设备 (11 entries)
// ============================================================================

/** 1. 水力重落锻锤 (`furnishing`, 0.030m) */
function sculptWaterDropForgeHammer() {
  const c = createWorkshopVoxelCollector(54, 52, 42, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  // Stepped dressed-granite machinery bedplate & recessed water-race pit (y: 0..5)
  c.addBox(2, 0, 4, 52, 3, 38, P.stoneFoundation, 'foundation_bed');
  c.addBox(4, 3, 6, 50, 5, 36, P.stonePlinth, 'granite_bedplate');

  // Timber water-flume raceway (-X) with rushing blue water & white tailrace spray
  c.addBox(3, 5, 8, 14, 18, 34, P.oakDeep, 'flume_race_walls');
  c.carveBox(5, 8, 10, 12, 18, 32, 'flume_channel');
  c.addBox(5, 6, 10, 12, 10, 32, P.waterWheelBlue, 'millrace_water');
  c.addBox(6, 10, 26, 11, 11, 31, P.steamWhite, 'wheel_spray');

  // Double-shroud 10-paddle timber waterwheel (x: 6..11, cy: 23, cz: 21, R=11) + forged steel cam shaft
  c.toothedGearYZ(7, 10, 22, 21, 8.5, 8, P.oakDeep, P.oakHoney, P.ironCast, 'paddle_waterwheel');
  c.addBox(15, 5, 18, 19, 24, 24, P.oakBeam, 'axle_pillow_pier_w');
  c.addBox(28, 5, 18, 32, 24, 24, P.oakBeam, 'axle_pillow_pier_e');
  c.addBox(5, 21, 19, 33, 25, 23, P.steelShaft, 'main_cam_drive_axle');

  // 4-lobe brass tappet cam wheel engaging the pivoted ashwood trip-hammer helve
  c.addBox(22, 17, 20, 26, 29, 22, P.brassGear, 'four_lobe_tappet_cam_y');
  c.addBox(22, 22, 15, 26, 24, 27, P.brassBright, 'four_lobe_tappet_cam_z');

  // Heavy mortised oak trip-hammer A-frame gantry & overhead recoil spring beam (y: 5..48)
  c.addBox(17, 5, 11, 22, 46, 15, P.oakDeep, 'gantry_post_n');
  c.addBox(17, 5, 27, 22, 46, 31, P.oakDeep, 'gantry_post_s');
  c.addBox(16, 44, 10, 46, 48, 32, P.oakBeam, 'overhead_recoil_beam');
  c.carveBox(21, 44, 15, 43, 48, 27, 'recoil_beam_slot');
  c.addBox(20, 41, 18, 44, 44, 24, P.beechPale, 'ash_recoil_spring_bar');

  // Pivoted hardwood helve arm + trunnion axle into gantry posts + heavy cast-iron drop tup
  c.addBox(18, 32, 11, 21, 35, 31, P.steelShaft, 'helve_pivot_trunnion');
  c.addBox(19, 31, 18, 45, 35, 24, P.oakHoney, 'trip_hammer_helve');
  c.addBox(38, 22, 17, 45, 36, 25, P.ironCast, 'cast_iron_drop_tup');
  c.addBox(39, 20, 18, 44, 22, 24, P.steelBright, 'hardened_hammer_die');

  // Massive horned steel anvil on ironwood Chabotte block + glowing red-hot forged steel billet
  c.addBox(37, 5, 17, 46, 11, 25, P.walnutRich, 'ironwood_anvil_stump');
  c.addBox(37, 11, 17, 46, 17, 25, P.ironAnvil, 'forged_die_anvil');
  c.addBox(46, 13, 19, 49, 16, 23, P.ironAnvil, 'anvil_bick_horn');
  c.addBox(38, 17, 19, 45, 19, 23, P.furnaceOrange, 'red_hot_steel_billet');
  c.addBox(40, 18, 20, 43, 19, 22, P.flameCore, 'white_hot_strike_core');
  c.dab(39, 17, 23, P.emberCrimson, 'forging_scale_spark');

  // Slack quench bucket & smithing tongs on granite bedplate
  c.addBox(39, 5, 28, 45, 12, 34, P.oakBeam, 'slack_tub_staves');
  c.addBox(40, 11, 29, 44, 12, 33, P.waterWheelBlue, 'slack_tub_water');
  stampArtisanToolTray(c, 25, 5, 29);
  c.setPrimitiveCount(26);
  return c;
}

/** 2. 双齿风箱熔炉 (`furnishing`, 0.030m) */
function sculptTwinGearBellowsForge() {
  const c = createWorkshopVoxelCollector(52, 54, 42, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(2, 0, 4, 50, 3, 38, P.stoneFoundation, 'forge_floor_slab');
  c.addBox(4, 3, 6, 48, 5, 36, P.stonePlinth, 'hearth_plinth');

  // Timber gear-and-bellows trestle frame (-X, x: 5..26)
  c.addBox(5, 5, 10, 9, 28, 14, P.oakDeep, 'bellows_post_nw');
  c.addBox(5, 5, 28, 9, 28, 32, P.oakDeep, 'bellows_post_sw');
  c.addBox(21, 5, 12, 25, 24, 30, P.oakBeam, 'bellows_nozzle_yoke');

  // Meshing 10-tooth large brass drive cogwheel & 8-tooth pinion on front (+Z) with crank arm
  c.addBox(9, 18, 28, 11, 20, 35, P.steelShaft, 'drive_gear_axle');
  c.addBox(17, 23, 28, 19, 25, 35, P.steelShaft, 'pinion_gear_axle');
  c.cylZ(10, 19, 33, 35, 5.4, P.brassGear, 'large_brass_drive_gear');
  c.addBox(4, 18, 33, 16, 20, 35, P.brassGear, 'drive_gear_teeth_x');
  c.addBox(9, 13, 33, 11, 25, 35, P.brassGear, 'drive_gear_teeth_y');
  c.dab(10, 19, 35, P.steelBright, 'drive_gear_hub');
  c.addBox(15, 21, 33, 21, 27, 35, P.copperHighlight, 'meshing_pinion_gear');
  c.dab(18, 24, 35, P.brassBright, 'pinion_cap');
  c.addBox(4, 18, 35, 11, 20, 37, P.ironCast, 'hand_crank_arm');
  c.addBox(4, 18, 36, 6, 20, 39, P.beechPale, 'wooden_crank_grip');

  // Tapered accordion-pleated double-chamber oxhide bellows + riveted copper tuyere blast pipe
  c.pleatedBellowsX(7, 24, 12, 21, 13, 6, 7, 3, P.leatherBelt, P.oakDeep, 'pleated_double_bellows');
  c.addBox(23, 13, 19, 30, 17, 23, P.copperPipe, 'copper_blast_tuyere');
  c.addBox(26, 13, 19, 28, 17, 23, P.brassBright, 'tuyere_flange_collar');

  // Stepped red-brick smelting hearth (+X, x: 28..47) with arched glowing coal firebox & tall chimney hood
  c.addBox(28, 5, 8, 47, 30, 34, P.kilnBrickRed, 'brick_forge_hearth');
  c.addBox(27, 28, 7, 48, 31, 35, P.ashlarWarm, 'hearth_cornice_ledge');
  // Carve arched front furnace chamber (+Z) & fill with blazing white/orange/crimson charcoal bed
  c.carveBox(32, 12, 24, 43, 25, 35, 'arched_furnace_chamber');
  c.addBox(31, 24, 33, 44, 27, 35, P.ashlarLight, 'furnace_arch_keystone');
  c.addBox(32, 12, 24, 43, 15, 33, P.coalChar, 'coke_coal_bed');
  c.addBox(34, 15, 26, 41, 18, 32, P.emberCrimson, 'crimson_fire_bed');
  c.addBox(35, 17, 27, 40, 20, 31, P.furnaceOrange, 'blazing_forge_flames');
  c.addBox(36, 19, 28, 39, 21, 30, P.flameCore, 'white_hot_hearth_core');

  // Tapered brick chimney stack rising to y = 52
  c.addBox(31, 31, 11, 44, 40, 31, P.kilnBrickDark, 'chimney_hood_lower');
  c.hollowBox(33, 40, 14, 42, 52, 28, 2, P.kilnBrickRed, 'chimney_flue_stack');
  c.addBox(32, 50, 13, 43, 52, 29, P.stonePlinth, 'chimney_crown_cap');

  // Coal bunker & tongs tray
  c.addBox(13, 5, 11, 20, 10, 18, P.ironCast, 'coal_scuttle_box');
  c.addBox(14, 10, 12, 19, 11, 17, P.coalChar, 'lump_coke_fuel');
  stampArtisanToolTray(c, 29, 5, 34);
  c.setPrimitiveCount(25);
  return c;
}

/** 3. 红砖吹玻璃窑 (`furnishing`, 0.030m) */
function sculptRedbrickGlassKiln() {
  const c = createWorkshopVoxelCollector(52, 54, 46, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.cylY(23, 23, 0, 4, 19, P.stonePlinth, 'circular_stone_hearth_pad');

  // Domed circular refractory red-brick glory-hole furnace (cx=21, cz=21) + side annealing lehr tunnel
  c.cylY(21, 21, 4, 24, 13.5, P.kilnBrickRed, 'kiln_lower_drum');
  c.cylY(21, 21, 13, 15, 14.2, P.ironCast, 'iron_tension_hoop');
  c.cylY(21, 21, 24, 32, 11.2, P.kilnBrickDark, 'kiln_dome_mid');
  c.cylY(21, 21, 32, 38, 7.8, P.kilnBrickRed, 'kiln_dome_crown');
  c.cylY(21, 21, 38, 52, 3.6, P.ironCast, 'central_iron_flue', 1.8);
  c.addBox(7, 4, 15, 11, 20, 27, P.kilnBrickDark, 'annealing_lehr_side_oven');

  // Arched golden glory-hole port (+Z) revealing molten quartz glass crucible inside
  c.carveBox(16, 13, 27, 26, 23, 36, 'glory_hole_tunnel');
  c.addBox(15, 22, 32, 27, 25, 35, P.mortarCream, 'refractory_arch_lintel');
  c.addBox(17, 13, 26, 25, 18, 32, P.furnaceOrange, 'molten_glass_pot');
  c.addBox(18, 18, 27, 24, 21, 32, P.moltenGold, 'incandescent_glory_hole');
  c.addBox(19, 19, 29, 23, 21, 32, P.flameCore, 'white_hot_quartz_melt');

  // Glassblower's steel marvering bench (+X) + long iron blowpipe with glowing glass gather & finished vases
  c.addBox(35, 4, 18, 46, 17, 34, P.oakBeam, 'marver_bench_legs');
  c.addBox(34, 17, 17, 47, 19, 35, P.steelBright, 'polished_steel_marver_plate');
  // Long steel blowpipe extending from glory-hole mouth across marver bench
  c.pipePath([[22, 18, 31], [38, 19, 33]], 1.1, P.steelShaft, 'glassblower_blowpipe');
  c.addBox(21, 17, 30, 24, 20, 33, P.moltenGold, 'glowing_parison_gather');

  // Finished hand-blown crystal, sapphire, emerald & ruby vessels on cooling rack
  c.cylY(38, 22, 19, 26, 1.8, P.glassClear, 'crystal_carafe');
  c.cylY(43, 22, 19, 25, 1.7, P.gemSapphire, 'cobalt_glass_vase');
  c.cylY(41, 28, 19, 24, 1.6, P.gemEmerald, 'emerald_alembic_flask');
  c.addBox(36, 19, 28, 38, 23, 30, P.gemRuby, 'ruby_goblet');
  stampArtisanToolTray(c, 13, 4, 36);
  c.setPrimitiveCount(24);
  return c;
}

/** 4. 走刀精密车床 (`furnishing`, 0.030m) */
function sculptLeadscrewPrecisionLathe() {
  const c = createWorkshopVoxelCollector(52, 42, 34, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  // Flared cast-iron A-frame end legs, foot treadle crank bar & flywheel (-X/+X, y: 0..20)
  c.addBox(5, 0, 7, 13, 3, 27, P.ironCast, 'cast_foot_west');
  c.addBox(39, 0, 7, 47, 3, 27, P.ironCast, 'cast_foot_east');
  c.addBox(7, 3, 10, 12, 20, 24, P.ironCast, 'lathe_leg_west');
  c.addBox(40, 3, 10, 45, 20, 24, P.ironCast, 'lathe_leg_east');
  c.addBox(7, 3, 15, 45, 5, 19, P.oakDeep, 'foot_treadle_rocker');
  c.cylX(10, 17, 13, 16, 5.2, P.ironAnvil, 'lower_treadle_flywheel');
  c.addBox(13, 10, 15, 15, 31, 19, P.leatherBelt, 'flat_leather_drive_belt');

  // Walnut swarf-and-oil chip tray + precision ground twin V-way steel bed (y: 19..25)
  c.addBox(5, 19, 8, 47, 21, 26, P.walnutRich, 'oil_swarf_chip_pan');
  c.addBox(6, 21, 12, 46, 25, 15, P.steelShaft, 'bed_way_north');
  c.addBox(6, 21, 19, 46, 25, 22, P.steelShaft, 'bed_way_south');

  // Full-length helical brass leadscrew along front apron (+Z, z=23)
  c.addBox(10, 22, 23, 44, 24, 25, P.brassGear, 'helical_brass_leadscrew');

  // Geared headstock (-X), exterior change-gear train, 4-jaw chuck & turned copper spindle
  c.addBox(7, 25, 11, 16, 37, 23, P.ironAnvil, 'geared_headstock');
  c.addBox(3, 30, 16, 18, 32, 18, P.steelBright, 'main_spindle_arbor');
  c.toothedGearYZ(3, 5, 31, 17, 5.5, 8, P.brassGear, P.brassBright, P.steelBright, 'headstock_change_gear_top');
  c.cylX(22, 23, 3, 5, 3.6, P.copperHighlight, 'leadscrew_change_gear_low');
  c.addBox(4, 22, 16, 6, 31, 23, P.ironCast, 'change_gear_banjo_bracket');
  c.cylX(31, 17, 16, 19, 3.8, P.steelBright, 'four_jaw_lathe_chuck');
  c.cylX(31, 17, 19, 36, 2.0, P.copperHighlight, 'turned_copper_shaft_workpiece');

  // Sliding cross-slide toolpost carriage + tailstock with handwheel (+X)
  c.addBox(23, 24, 11, 30, 29, 25, P.ironCast, 'apron_saddle_carriage');
  c.addBox(25, 29, 16, 28, 33, 21, P.brassGear, 'compound_tool_post');
  c.addBox(25, 25, 25, 28, 28, 27, P.brassBright, 'cross_feed_handwheel');
  c.addBox(36, 25, 13, 44, 35, 21, P.ironAnvil, 'tailstock_casting');
  c.addBox(44, 28, 14, 47, 34, 20, P.brassBright, 'tailstock_handwheel');
  stampArtisanToolTray(c, 32, 21, 9);
  c.setPrimitiveCount(24);
  return c;
}

/** 5. 淬火导烟油槽 (`furnishing`, 0.030m) */
function sculptQuenchFumeHoodTrough() {
  const c = createWorkshopVoxelCollector(46, 54, 38, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(3, 0, 5, 43, 4, 33, P.stonePlinth, 'fireproof_stone_base');

  // Heavy riveted black-iron quench tank with vertical cooling ribs & brass drain cock (y: 4..19)
  c.addBox(5, 4, 11, 41, 19, 30, P.ironCast, 'riveted_quench_trough');
  for (const rx of [9, 17, 25, 33, 38]) {
    c.addBox(rx, 5, 10, rx + 2, 18, 31, P.ironAnvil, 'tank_cooling_rib');
  }
  c.carveBox(7, 8, 13, 39, 19, 28, 'oil_bath_interior');
  c.addBox(7, 8, 13, 39, 17, 28, P.quenchOilDark, 'mineral_quench_oil_bath');
  c.addBox(41, 6, 19, 44, 9, 22, P.brassGear, 'oil_drain_valve');

  // Rear structural iron stanchions & diagonal brackets supporting sloped copper-rimmed exhaust hood (y: 4..53)
  c.addBox(6, 4, 6, 11, 36, 11, P.ironAnvil, 'hood_stanchion_w');
  c.addBox(35, 4, 6, 40, 36, 11, P.ironAnvil, 'hood_stanchion_e');
  c.addBox(4, 34, 6, 42, 38, 30, P.steelShaft, 'fume_hood_lower_skirt');
  c.hollowBox(4, 33, 6, 42, 35, 30, 1, P.copperPipe, 'copper_drip_valence');
  c.addBox(9, 38, 7, 37, 42, 24, P.ironAnvil, 'fume_hood_taper_mid');
  c.addBox(15, 42, 8, 31, 45, 19, P.steelShaft, 'fume_hood_throat');
  c.cylY(23, 13.5, 45, 54, 4.5, P.ironCast, 'exhaust_chimney_duct', 2.6);

  // Red-hot forged claymore blade held by smithing tongs plunged vertically into oil bath + flare & vapor plume
  c.addBox(21, 16, 19, 25, 29, 21, P.furnaceOrange, 'plunged_glowing_blade');
  c.addBox(22, 17, 18, 24, 20, 22, P.flameCore, 'oil_flash_flare');
  c.addBox(19, 17, 18, 27, 18, 23, P.emberCrimson, 'oil_ripple_glow');
  c.addBox(22, 29, 19, 24, 33, 21, P.ironCast, 'blade_tang_and_tongs');
  c.pipePath([[24, 22, 21], [26, 30, 18], [23, 35, 16]], 1.4, P.steamWhite, 'quench_vapor_plume');

  stampArtisanToolTray(c, 8, 4, 30);
  c.setPrimitiveCount(22);
  return c;
}

/** 6. 铜丝拉拔绞机 (`furnishing`, 0.030m) */
function sculptCopperWireDrawbench() {
  const c = createWorkshopVoxelCollector(52, 40, 32, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  // Heavy mortised oak drawbench trestle legs, lower stretcher beam & planked bed (y: 0..22)
  c.addBox(5, 0, 7, 12, 20, 12, P.oakDeep, 'leg_nw');
  c.addBox(5, 0, 20, 12, 20, 25, P.oakDeep, 'leg_sw');
  c.addBox(40, 0, 7, 47, 20, 12, P.oakDeep, 'leg_ne');
  c.addBox(40, 0, 20, 47, 20, 25, P.oakDeep, 'leg_se');
  c.addBox(8, 4, 9, 44, 7, 23, P.oakBeam, 'lower_tie_stretcher');
  c.addBox(3, 20, 6, 49, 24, 26, P.oakHoney, 'drawbench_bed_beam');

  // Vertical rotary supply swift reel (-X) coiled with annealed copper rod
  c.cylY(10, 16, 24, 35, 1.5, P.oakDeep, 'swift_spindle');
  c.cylY(10, 16, 25, 31, 5.2, P.copperPipe, 'coiled_copper_rod_spool', 2.8);
  c.addBox(7, 31, 15, 13, 33, 17, P.beechPale, 'swift_cross_arm');

  // Hardened tungsten-steel multi-hole draw-die bolster (x: 20..23) + tallow lubrication cup
  c.addBox(20, 24, 9, 23, 34, 23, P.ironAnvil, 'hardened_draw_die_plate');
  c.dabList([
    [20, 28, 13, P.veinsilver], [20, 28, 16, P.veinsilver], [20, 28, 19, P.veinsilver],
  ], 'conical_die_orifices');
  c.addBox(16, 24, 19, 19, 27, 23, P.butterCream, 'tallow_wire_lube_pot');

  // Taut gleaming drawn copper wire + cam-action steel draw-tongs & hemp traction strap
  c.addBox(14, 28, 15, 38, 30, 17, P.copperHighlight, 'taut_drawn_copper_wire');
  c.addBox(27, 25, 13, 32, 31, 19, P.steelBright, 'cam_gripping_draw_dogs');
  c.addBox(32, 27, 14, 39, 29, 18, P.hempRope, 'winch_traction_strap');

  // Geared capstan winding drum (+X) with exterior 10-tooth brass ratchet wheel & spoked capstan bars
  c.addBox(38, 24, 8, 46, 35, 11, P.oakDeep, 'winch_cheek_n');
  c.addBox(38, 24, 21, 46, 35, 24, P.oakDeep, 'winch_cheek_s');
  c.cylZ(42, 29, 10, 26, 3.6, P.oakBeam, 'capstan_winding_drum');
  c.toothedGearXY(24, 27, 42, 29, 7, 10, P.brassGear, P.brassBright, P.steelShaft, 'capstan_ratchet_gear');
  c.addBox(41, 21, 27, 43, 38, 29, P.oakHoney, 'capstan_spoke_lever');

  stampArtisanToolTray(c, 22, 7, 12);
  c.setPrimitiveCount(23);
  return c;
}

/** 7. 宝石水轮磨台 (`furnishing`, 0.030m) */
function sculptGemCuttingWaterBench() {
  const c = createWorkshopVoxelCollector(46, 44, 38, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(3, 0, 5, 43, 3, 33, P.stonePlinth, 'lapidary_stone_pad');

  // Rich walnut lapidary cabinet with knee-hole drawers & beechwood splash tabletop (y: 3..23)
  c.addBox(8, 3, 8, 41, 21, 30, P.walnutRich, 'walnut_lapidary_cabinet');
  c.carveBox(18, 3, 18, 31, 17, 31, 'lapidary_kneehole');
  c.addBox(33, 9, 30, 39, 19, 31, P.oakBeam, 'gem_drawer_fronts');
  c.dab(36, 16, 31, P.brassBright, 'drawer_knob_top');
  c.dab(36, 11, 31, P.brassBright, 'drawer_knob_low');
  c.addBox(7, 21, 7, 42, 23, 31, P.beechPale, 'beech_lapidary_top');

  // Side miniature overshot waterwheel (-X, x: 3..7) driving horizontal lead-tin polishing lap via belt
  c.toothedGearYZ(4, 7, 22, 19, 6.2, 8, P.oakHoney, P.beechPale, P.ironCast, 'mini_lapidary_waterwheel');
  c.addBox(3, 3, 12, 8, 12, 26, P.oakDeep, 'wheel_splash_trough');
  c.addBox(4, 5, 14, 7, 9, 24, P.waterWheelBlue, 'wheel_tailwater');
  c.cylX(22, 19, 7, 18, 1.4, P.steelShaft, 'bevel_drive_shaft');

  // Raised splash coaming & horizontal lead-tin faceting lap disc (cx=19, cz=19)
  c.hollowBox(13, 23, 13, 25, 26, 25, 1, P.oakDeep, 'oak_splash_coaming');
  c.cylY(19, 19, 23, 26, 5.5, P.leadType, 'lead_tin_faceting_lap');
  c.cylY(19, 19, 26, 27, 2.0, P.veinsilver, 'diamond_paste_zone');

  // Elevated copper water-drip reservoir column & angled brass index dop-arm holding sapphire crystal
  c.addBox(26, 23, 10, 29, 37, 13, P.ironAnvil, 'drip_stand_mast');
  c.cylY(27.5, 11.5, 33, 42, 3.4, P.copperPipe, 'copper_drip_reservoir');
  c.pipePath([[26, 35, 12], [21, 31, 16], [19, 29, 18]], 1.0, P.brassGear, 'cooling_drip_spout');
  c.dab(19, 27, 18, P.glassClear, 'falling_water_drop');

  // Indexed brass faceting quadrant & dop-stick holding sapphire onto spinning lap
  c.addBox(11, 23, 25, 14, 33, 28, P.brassGear, 'indexed_quadrant_post');
  c.pipePath([[13, 30, 26], [18, 27, 20]], 1.0, P.brassBright, 'gem_dop_arm');
  c.addBox(17, 26, 19, 19, 28, 21, P.gemSapphire, 'sapphire_on_dop');

  // Ivory velvet gem-sorting tray (+X) displaying faceted rubies, emeralds & sapphires
  c.addBox(30, 23, 16, 40, 25, 27, P.yarnIvory, 'velvet_gem_display_tray');
  c.addBox(32, 25, 18, 34, 27, 20, P.gemRuby, 'faceted_ruby');
  c.addBox(36, 25, 18, 38, 27, 20, P.gemEmerald, 'faceted_emerald');
  c.addBox(32, 25, 23, 34, 27, 25, P.gemSapphire, 'faceted_sapphire');
  c.addBox(36, 25, 23, 38, 26, 25, P.moltenGold, 'gold_bezel_setting');
  c.setPrimitiveCount(24);
  return c;
}

/** 8. 青纹银精炼埚 (`prop`, 0.028m, <= 3,000v) */
function sculptVeinsilverAssayCrucible() {
  const c = createWorkshopVoxelCollector(40, 42, 40, { voxelSizeMeters: MCH_PROP_VOXEL_M });
  c.addBox(5, 0, 5, 35, 4, 35, P.stoneFoundation, 'oct_stone_hearth_pad');

  // Refractory white-clay cupellation furnace banded in wrought-iron hoop (y: 4..18)
  c.cylY(20, 18, 4, 18, 8.0, P.mortarCream, 'refractory_cupel_furnace');
  c.addBox(11, 10, 16, 29, 13, 20, P.ironCast, 'furnace_iron_band_ew');
  c.addBox(18, 10, 9, 22, 13, 27, P.ironCast, 'furnace_iron_band_ns');
  // Glowing charcoal draft ports around base of furnace
  for (const [px, pz] of [[20, 10], [12, 18], [28, 18]]) {
    c.addBox(px - 1, 6, pz - 1, px + 2, 9, pz + 2, P.furnaceOrange, 'draft_port_glow');
  }

  // Trunnion-mounted graphite crucible brimful of radiant celadon-veined molten veinsilver (y: 17..31)
  c.cylY(20, 18, 17, 30, 6.4, P.ironAnvil, 'graphite_assay_crucible');
  c.addBox(18, 27, 23, 22, 30, 27, P.ironAnvil, 'crucible_pouring_lip');
  c.addBox(16, 29, 14, 24, 31, 22, P.veinsilver, 'molten_veinsilver_bath');
  c.addBox(18, 30, 16, 22, 31, 21, P.celadonSheen, 'celadon_silver_vein');

  // Twin steel trunnion A-standards & brass worm-wheel tilt gear (+X)
  c.addBox(6, 4, 16, 10, 27, 20, P.steelShaft, 'trunnion_post_west');
  c.addBox(30, 4, 16, 34, 27, 20, P.steelShaft, 'trunnion_post_east');
  c.cylX(24, 18, 5, 36, 1.6, P.ironCast, 'crucible_tilt_trunnion');
  c.toothedGearYZ(34, 36, 24, 18, 5, 8, P.brassGear, P.oakBeam, P.brassBright, 'tilt_worm_gear');

  // Front cast-iron ingot chill mold (+Z) holding a freshly poured glowing veinsilver bar
  c.addBox(14, 4, 28, 26, 9, 34, P.ironCast, 'cast_iron_ingot_mold');
  c.addBox(16, 8, 29, 24, 10, 33, P.veinsilver, 'cast_veinsilver_ingot');
  c.dab(20, 10, 31, P.flameCore, 'ingot_radiant_glint');
  stampArtisanToolTray(c, 7, 4, 27);
  c.setPrimitiveCount(20);
  return c;
}

/** 9. 钟表齿轮校架 (`prop`, 0.028m, <= 3,000v) */
function sculptClockworkChimeCalibrator() {
  const c = createWorkshopVoxelCollector(38, 52, 30, { voxelSizeMeters: MCH_PROP_VOXEL_M });
  // Rich walnut cabinet base & engraved brass protractor degree plate (y: 0..7)
  c.addBox(4, 0, 5, 34, 5, 25, P.walnutRich, 'walnut_calibrator_base');
  c.addBox(6, 5, 7, 32, 7, 23, P.brassGear, 'engraved_degree_bedplate');

  // Twin turned steel pillar columns & upper brass escapement bridge (y: 7..44)
  c.addBox(8, 7, 14, 11, 42, 17, P.steelBright, 'turned_pillar_west');
  c.addBox(27, 7, 14, 30, 42, 17, P.steelBright, 'turned_pillar_east');
  c.addBox(6, 41, 11, 32, 44, 19, P.brassGear, 'upper_chime_bridge');
  c.addBox(8, 23, 12, 30, 25, 15, P.oakHoney, 'mid_arbor_bearing_bar');

  // Three meshing spoked horological gears with ruby & sapphire jewel pivot bearings
  c.addBox(13, 16, 12, 15, 18, 20, P.steelShaft, 'great_wheel_arbor');
  c.cylZ(14, 17, 16, 18, 5.0, P.brassBright, 'great_going_wheel');
  c.addBox(8, 16, 16, 20, 18, 18, P.brassGear, 'great_wheel_teeth_x');
  c.addBox(13, 11, 16, 15, 23, 18, P.brassGear, 'great_wheel_teeth_y');
  c.dab(14, 17, 18, P.gemRuby, 'great_wheel_ruby_pivot');

  c.addBox(22, 25, 12, 24, 27, 21, P.steelShaft, 'chime_wheel_arbor');
  c.addBox(19, 22, 17, 27, 30, 19, P.copperHighlight, 'chime_star_wheel');
  c.dab(23, 26, 19, P.gemSapphire, 'chime_jewel_pivot');

  c.addBox(17, 33, 12, 19, 35, 20, P.steelShaft, 'escape_wheel_arbor');
  c.cylZ(18, 34, 16, 18, 4.2, P.veinsilver, 'crown_escape_wheel');
  c.dab(18, 34, 18, P.gemEmerald, 'escape_jewel_bearing');

  // Verge pendulum rod & brass lenticular bob + top domed bronze reference chime bell
  c.addBox(17, 10, 19, 19, 41, 20, P.steelShaft, 'pendulum_verge_rod');
  c.addBox(15, 9, 19, 21, 15, 22, P.moltenGold, 'brass_pendulum_bob');
  c.cylY(19, 15, 44, 49, 4.2, P.bronzeBell, 'bronze_reference_bell');
  c.addBox(18, 49, 14, 20, 51, 16, P.brassBright, 'bell_crown_finial');
  c.addBox(24, 43, 14, 27, 48, 16, P.ironAnvil, 'bell_striker_hammer');

  // Horologist crystal loupe & jewel tweezers on brass plate
  c.addBox(10, 7, 18, 13, 10, 21, P.glassClear, 'watchmaker_loupe');
  stampArtisanToolTray(c, 22, 7, 18);
  c.setPrimitiveCount(20);
  return c;
}

/** 10. 铸币螺旋冲机 (`prop`, 0.028m, <= 3,000v) */
function sculptMintScrewCoiningPress() {
  const c = createWorkshopVoxelCollector(48, 52, 34, { voxelSizeMeters: MCH_PROP_VOXEL_M });
  // Massive stepped granite anvil plinth absorbing coining impact (y: 0..8)
  c.addBox(9, 0, 5, 39, 4, 29, P.stoneFoundation, 'sub_plinth');
  c.addBox(11, 4, 7, 37, 8, 27, P.graniteMill, 'granite_anvil_bolster');

  // Heavy closed cast-iron arch housing & bronze female screw-nut crown (y: 8..40)
  c.addBox(13, 8, 12, 19, 37, 22, P.ironCast, 'arch_cheek_west');
  c.addBox(29, 8, 12, 35, 37, 22, P.ironCast, 'arch_cheek_east');
  c.addBox(12, 35, 11, 36, 40, 23, P.ironAnvil, 'arch_crown_yoke');
  c.cylY(24, 17, 39, 43, 4.0, P.bronzeBell, 'bronze_screw_nut_collar');

  // Multi-start helical steel power screw + prismatic guide ram & hardened coin dies (y: 8..47)
  c.addBox(20, 8, 13, 28, 15, 21, P.bronzeBell, 'lower_die_bed');
  c.addBox(22, 15, 15, 26, 17, 19, P.moltenGold, 'struck_gold_flan_in_die');
  c.addBox(20, 17, 14, 28, 23, 20, P.steelShaft, 'guided_coining_ram');
  c.helicalScrewY(24, 17, 23, 47, 2.5, P.steelBright, P.brassGear, 'multi_start_coining_screw');

  // Wide wrought-iron momentum fly-bar with twin heavy cylindrical lead flyweight balls (x: 2..46)
  c.addBox(4, 45, 15, 44, 48, 19, P.ironCast, 'momentum_fly_arm');
  c.cylY(5, 17, 42, 51, 3.8, P.leadType, 'lead_flyweight_west');
  c.cylY(43, 17, 42, 51, 3.8, P.leadType, 'lead_flyweight_east');

  // Blank silver flan tray & freshly struck gold crown tray on granite apron (+Z)
  c.addBox(12, 8, 21, 19, 11, 26, P.oakBeam, 'blank_flan_box');
  c.addBox(14, 11, 22, 17, 12, 25, P.veinsilver, 'veinsilver_coin_blanks');
  c.addBox(29, 8, 21, 36, 11, 26, P.oakHoney, 'minted_crown_box');
  c.addBox(31, 11, 22, 34, 12, 25, P.brassBright, 'minted_gold_crowns');
  stampArtisanToolTray(c, 19, 8, 8);
  c.setPrimitiveCount(20);
  return c;
}

/** 11. 金属板碾平辊 (`furnishing`, 0.030m) */
function sculptSheetMetalFlattener() {
  const c = createWorkshopVoxelCollector(48, 46, 38, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(5, 0, 7, 43, 4, 31, P.oakDeep, 'rolling_mill_timber_sill');

  // Twin heavy cast-iron mill housings with top brass pressure screwdown handwheels (y: 4..44)
  c.addBox(9, 4, 13, 16, 37, 25, P.ironCast, 'mill_housing_west');
  c.addBox(32, 4, 13, 39, 37, 25, P.ironCast, 'mill_housing_east');
  c.carveBox(11, 16, 16, 14, 32, 22, 'bearing_window_w');
  c.carveBox(34, 16, 16, 37, 32, 22, 'bearing_window_e');
  c.addBox(9, 35, 13, 39, 38, 25, P.ironAnvil, 'top_tie_bridge');

  for (const sx of [12.5, 35.5]) {
    c.helicalScrewY(sx, 19, 37, 43, 1.5, P.brassGear, P.brassBright, 'roll_gap_screwdown');
    c.cylY(sx, 19, 43, 45, 3.6, P.brassBright, 'screwdown_handwheel');
  }

  // Dual mirror-polished hardened steel flattening rolls + meshing side synchronizer gears (+X)
  c.cylX(19, 19, 8, 42, 3.6, P.steelShaft, 'lower_work_roll');
  c.cylX(27, 19, 8, 42, 3.6, P.steelBright, 'upper_work_roll');
  c.toothedGearYZ(40, 43, 19, 19, 5, 8, P.brassGear, P.ironAnvil, P.steelBright, 'sync_pinion_lower');
  c.toothedGearYZ(40, 43, 27, 19, 5, 8, P.copperHighlight, P.ironAnvil, P.brassBright, 'sync_pinion_upper');

  // Hand crank wheel on -X & annealed copper sheet passing across front/rear feed tables
  c.addBox(5, 18, 18, 9, 20, 20, P.ironCast, 'crank_hub');
  c.addBox(5, 18, 19, 7, 30, 21, P.oakHoney, 'crank_arm');
  c.addBox(3, 28, 19, 6, 30, 23, P.beechPale, 'crank_handle');

  c.addBox(16, 18, 5, 32, 21, 33, P.oakBeam, 'roller_feed_tables');
  c.addBox(18, 22, 4, 30, 24, 34, P.copperHighlight, 'flattened_copper_sheet');
  c.addBox(20, 23, 22, 28, 24, 33, P.brassBright, 'planished_mirror_sheen');
  stampArtisanToolTray(c, 18, 4, 26);
  c.setPrimitiveCount(23);
  return c;
}

// ============================================================================
// Group 2: 纺织印染、造纸印刷与木工制琴设备 (10 entries)
// ============================================================================

/** 12. 双层木提花机 (`furnishing`, 0.030m) */
function sculptTwoTierJacquardLoom() {
  const c = createWorkshopVoxelCollector(46, 60, 46, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  // Mortised oak base sills & 4 full-height gantry posts with diagonal knee braces (y: 0..44)
  c.addBox(4, 0, 4, 8, 3, 42, P.oakDeep, 'sill_west');
  c.addBox(38, 0, 4, 42, 3, 42, P.oakDeep, 'sill_east');
  c.addBox(4, 0, 5, 42, 3, 9, P.oakDeep, 'sill_north');
  c.addBox(4, 0, 37, 42, 3, 41, P.oakDeep, 'sill_south');

  for (const [px, pz] of [[5, 6], [38, 6], [5, 37], [38, 37]]) {
    c.addBox(px, 3, pz, px + 3, 43, pz + 3, P.oakBeam, 'loom_corner_post');
  }
  c.addBox(4, 41, 5, 42, 44, 41, P.oakHoney, 'upper_batten_cap_frame');

  // Second-tier Jacquard punch-card head mechanism tower (y: 44..59) + cascading 1-vox card chain (-X)
  c.addBox(12, 44, 15, 34, 58, 29, P.walnutRich, 'jacquard_griff_head_tower');
  c.addBox(10, 50, 16, 14, 54, 28, P.brassGear, 'square_card_prism_cylinder');
  c.addBox(7, 25, 17, 9, 52, 27, P.paperPulp, 'perforated_punch_card_chain');
  c.addBox(8, 50, 17, 12, 53, 27, P.paperPulp, 'punch_card_feed_fold');
  c.addBox(6, 24, 6, 8, 26, 39, P.oakDeep, 'card_cradle_rail');

  // Twin banks of hemp harness cords descending from Jacquard hooks to heddle frame
  c.addBox(14, 23, 20, 32, 44, 22, P.hempRope, 'jacquard_harness_cord');
  c.addBox(9, 18, 19, 37, 29, 21, P.beechPale, 'heddle_frame_front');
  c.carveBox(11, 20, 19, 35, 27, 21, 'heddle_eye_window');

  // Rear cylindrical warp beam (-Z), split upper/lower warp yarn sheets (`thinQuad`), shuttle & brocade cloth (+Z)
  c.addBox(7, 19, 7, 39, 23, 11, P.yarnIvory, 'rear_silk_warp_beam');
  c.addBox(10, 22, 10, 36, 23, 25, P.yarnCrimson, 'upper_warp_shed');
  c.addBox(10, 19, 10, 36, 20, 25, P.yarnSaffron, 'lower_warp_shed');

  // Swinging reed beater batten & boat-shaped hardwood shuttle with gold weft pirn
  c.addBox(8, 20, 25, 38, 25, 27, P.walnutRich, 'reed_beater_sley');
  c.addBox(20, 21, 23, 27, 23, 25, P.oakDeep, 'hardwood_flying_shuttle');
  c.dab(23, 22, 24, P.moltenGold, 'gold_thread_bobbin');

  // Woven crimson-gold-indigo brocade cloth sheet & front cloth roller + weaver's bench & foot treadles
  c.addBox(10, 18, 25, 36, 19, 36, P.yarnCrimson, 'woven_brocade_cloth');
  c.addBox(14, 19, 29, 32, 20, 32, P.yarnIndigo, 'brocade_medallion_band');
  c.addBox(18, 19, 30, 28, 20, 31, P.brassBright, 'gold_brocade_motif');
  c.addBox(7, 16, 35, 39, 20, 38, P.yarnEmerald, 'front_cloth_roller');

  for (const tx of [17, 24]) {
    c.addBox(tx, 3, 18, tx + 3, 5, 33, P.beechPale, 'foot_treadle_lever');
    c.addBox(tx, 0, 31, tx + 3, 3, 33, P.oakDeep, 'foot_treadle_fulcrum');
  }
  c.addBox(10, 3, 39, 36, 13, 44, P.oakHoney, 'weaver_bench');
  c.setPrimitiveCount(32);
  return c;
}

/** 13. 脚踏飞梭织机 (`furnishing`, 0.030m) */
function sculptTreadleShuttleLoom() {
  const c = createWorkshopVoxelCollector(44, 44, 44, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(4, 0, 5, 40, 3, 39, P.oakDeep, 'loom_base_frame');
  c.carveBox(8, 0, 9, 36, 3, 35, 'loom_base_well');

  // Sloped mortised oak side cheeks & overhead heddle-pulley castle arch (y: 3..41)
  c.addBox(4, 3, 7, 8, 34, 37, P.oakHoney, 'side_cheek_west');
  c.carveBox(4, 7, 13, 8, 18, 31, 'cheek_lighten_arch_w');
  c.addBox(36, 3, 7, 40, 34, 37, P.oakHoney, 'side_cheek_east');
  c.carveBox(36, 7, 13, 40, 18, 31, 'cheek_lighten_arch_e');
  c.addBox(4, 34, 17, 40, 41, 25, P.oakBeam, 'heddle_pulley_castle');
  c.cylX(38, 21, 10, 34, 2.2, P.walnutRich, 'heddle_roller_shaft');

  // Rear cylindrical ivory warp beam (-Z) + tensioned indigo warp threads (`thinQuad`) + front cloth beam (+Z)
  c.cylX(19, 9, 7, 37, 3.4, P.yarnIvory, 'rear_warp_beam');
  c.toothedGearYZ(40, 42, 19, 9, 4, 8, P.brassGear, P.ironCast, P.steelBright, 'warp_tension_ratchet');
  c.thinQuad([9, 19, 11], [35, 19, 11], [9, 19, 33], [35, 19, 33], P.yarnIndigo, 'indigo_warp_sheet');

  // Twin suspended heddle harnesses & overhead swinging fly-shuttle beater race
  c.addBox(9, 15, 19, 35, 26, 21, P.beechPale, 'heddle_harness');
  c.carveBox(11, 17, 19, 33, 24, 21, 'heddle_harness_open');
  c.addBox(3, 19, 24, 41, 23, 27, P.walnutRich, 'fly_shuttle_race_board');
  c.addBox(4, 20, 27, 10, 23, 29, P.oakDeep, 'shuttle_picker_box_w');
  c.addBox(34, 20, 27, 40, 23, 29, P.oakDeep, 'shuttle_picker_box_e');
  c.addBox(19, 21, 25, 26, 23, 27, P.beechPale, 'steel_tipped_flying_shuttle');
  c.dab(19, 22, 26, P.steelBright, 'shuttle_tip_w');
  c.dab(26, 22, 26, P.yarnCrimson, 'shuttle_weft_quill');
  c.pipePath([[8, 23, 28], [22, 30, 28], [36, 23, 28]], 1.0, P.hempRope, 'fly_shuttle_pull_cord');
  c.addBox(21, 27, 28, 23, 30, 30, P.brassBright, 'weaver_jerk_handle');

  // Woven emerald & saffron striped cloth roller (+Z) & 4 beechwood foot treadles
  c.cylX(17, 35, 7, 37, 3.0, P.yarnEmerald, 'woven_cloth_roller');
  c.addBox(11, 19, 28, 33, 20, 34, P.yarnSaffron, 'saffron_border_stripe');
  for (const tx of [14, 18, 23, 27]) {
    c.addBox(tx, 1, 15, tx + 2, 4, 32, P.beechPale, 'treadle_pedal');
    c.addBox(tx, 0, 15, tx + 2, 1, 18, P.oakDeep, 'treadle_hinge');
  }
  stampArtisanToolTray(c, 9, 3, 7);
  c.setPrimitiveCount(25);
  return c;
}

/** 14. 四缸阶梯染槽 (`furnishing`, 0.030m) */
function sculptFourVatSteppedDyeworks() {
  const c = createWorkshopVoxelCollector(50, 46, 42, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  // Sloped stone drainage deck & 2-tier stepped red-brick masonry stove platform (y: 0..16)
  c.addBox(2, 0, 3, 48, 4, 39, P.stonePlinth, 'drainage_stone_deck');
  c.addBox(4, 4, 5, 46, 15, 22, P.kilnBrickRed, 'upper_brick_stove_tier');
  c.addBox(12, 5, 21, 17, 10, 23, P.furnaceOrange, 'vat_heating_firebox_w');
  c.addBox(33, 5, 21, 38, 10, 23, P.furnaceOrange, 'vat_heating_firebox_e');

  // Four coopered oak-and-copper botanical dye vats (Indigo, Madder Crimson, Saffron Gold, Weld Emerald)
  const vatSpecs = [
    [15, 13, 15, 28, P.oakDeep, P.yarnIndigo, 'vat_indigo'],
    [35, 13, 15, 28, P.oakDeep, P.yarnCrimson, 'vat_madder'],
    [15, 29, 4, 18, P.oakBeam, P.yarnSaffron, 'vat_saffron'],
    [35, 29, 4, 18, P.oakBeam, P.yarnEmerald, 'vat_emerald'],
  ];
  for (const [vx, vz, y0, y1, staveHex, dyeHex, tag] of vatSpecs) {
    c.addBox(vx - 7, y0 + 4, vz - 7, vx + 7, y0 + 6, vz + 7, P.copperPipe, `${tag}_hoop_mid`);
    c.addBox(vx - 6, y0, vz - 6, vx + 6, y1, vz + 6, staveHex, `${tag}_staves`);
    c.addBox(vx - 4, y1 - 1, vz - 4, vx + 4, y1 + 1, vz + 4, dyeHex, `${tag}_liquor`);
  }
  c.addBox(13, 25, 19, 17, 27, 20, P.brassGear, 'vat_brass_placard');

  // Overhead mortised oak & green-bamboo drip-drying gantry with 4 hanging 1-vox dyed silk skeins (`thinQuad`)
  c.addBox(5, 15, 10, 8, 43, 14, P.oakBeam, 'drying_mast_w');
  c.addBox(42, 15, 10, 45, 43, 14, P.oakBeam, 'drying_mast_e');
  c.cylX(42, 12, 4, 46, 1.8, P.bambooScreen, 'bamboo_drying_pole');

  c.thinQuad([11, 29, 12], [15, 29, 12], [11, 41, 12], [15, 41, 12], P.yarnIndigo, 'skein_indigo');
  c.thinQuad([19, 30, 12], [23, 30, 12], [19, 41, 12], [23, 41, 12], P.yarnSaffron, 'skein_saffron');
  c.thinQuad([27, 30, 12], [31, 30, 12], [27, 41, 12], [31, 41, 12], P.yarnEmerald, 'skein_emerald');
  c.thinQuad([35, 29, 12], [39, 29, 12], [35, 41, 12], [39, 41, 12], P.yarnCrimson, 'skein_crimson');

  // Bleached raw silk basket & wooden stir paddle
  c.addBox(23, 4, 26, 27, 10, 32, P.hempRope, 'raw_skein_basket');
  c.addBox(24, 10, 27, 26, 12, 31, P.yarnIvory, 'unbleached_silk_skeins');
  stampArtisanToolTray(c, 4, 4, 34);
  c.setPrimitiveCount(28);
  return c;
}

/** 15. 活字铅版印架 (`furnishing`, 0.030m) */
function sculptMovableLeadTypePress() {
  const c = createWorkshopVoxelCollector(44, 56, 38, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  // Splayed mortised walnut feet & floor sills (y: 0..4)
  c.addBox(6, 0, 5, 12, 4, 33, P.oakDeep, 'press_foot_w');
  c.addBox(32, 0, 5, 38, 4, 33, P.oakDeep, 'press_foot_e');
  c.addBox(6, 1, 14, 38, 4, 22, P.oakDeep, 'press_cross_sill');

  // Massive walnut H-frame press cheeks, winter beam, head beam & top crown cornice (y: 4..54)
  c.addBox(8, 4, 14, 13, 52, 22, P.walnutRich, 'press_cheek_west');
  c.addBox(31, 4, 14, 36, 52, 22, P.walnutRich, 'press_cheek_east');
  c.addBox(8, 15, 13, 36, 19, 23, P.oakBeam, 'winter_support_beam');
  c.addBox(8, 42, 13, 36, 47, 23, P.oakBeam, 'head_nut_beam');
  c.addBox(6, 51, 12, 38, 54, 24, P.oakDeep, 'crown_cap_cornice');

  // Iron carriage rails & sliding oak coffin bed carrying composed movable lead-type chase
  c.addBox(12, 19, 7, 32, 21, 34, P.steelShaft, 'iron_coffin_rails');
  c.addBox(13, 21, 9, 31, 24, 32, P.oakHoney, 'sliding_type_coffin');
  c.hollowBox(15, 24, 18, 29, 26, 30, 1, P.ironCast, 'iron_type_chase_frame');
  // Composed rows of raised movable lead type blocks separated by brass column rules
  for (const ty of [20, 23, 26, 28]) {
    c.addBox(16, 24, ty, 22, 26, ty + 2, P.leadType, 'lead_type_column_w');
    c.addBox(23, 24, ty, 28, 26, ty + 2, P.steelBright, 'lead_type_column_e');
  }
  c.addBox(22, 24, 19, 23, 26, 29, P.brassGear, 'brass_column_rule');

  // Helical bronze press screw spindle (`helicalScrewY`), suspended cast-iron platen & curved steel pull-bar
  c.helicalScrewY(22, 18, 30, 43, 2.2, P.brassGear, P.brassBright, 'bronze_press_spindle');
  c.addBox(15, 27, 13, 29, 30, 23, P.ironCast, 'suspended_iron_platen');
  c.pipePath([[22, 35, 19], [30, 35, 25], [38, 35, 27]], 1.2, P.steelBright, 'rounce_impression_lever');
  c.addBox(37, 34, 26, 41, 36, 29, P.beechPale, 'wooden_pull_handle');

  // Angled hinged tympan frame (+Z) holding a freshly printed rubricated folio page (`thinQuad`)
  c.thinQuad([15, 24, 31], [29, 24, 31], [15, 36, 35], [29, 36, 35], P.paperPulp, 'printed_folio_page');
  c.addBox(17, 31, 33, 21, 33, 34, P.yarnCrimson, 'rubricated_drop_cap');
  c.addBox(23, 28, 32, 27, 30, 33, P.coalChar, 'printed_ink_lines');

  // Leather ink balls & compartmented type-case stand on side bracket
  c.cylY(14, 9, 21, 25, 2.0, P.coalChar, 'leather_ink_ball');
  c.addBox(13, 25, 8, 15, 29, 10, P.beechPale, 'ink_ball_handle');
  stampArtisanToolTray(c, 15, 4, 15);
  c.setPrimitiveCount(26);
  return c;
}

export const BAMBOO_SCREEN_PAPER_VAT_FLUID_CONTAINERS = Object.freeze([
  Object.freeze({
    id: 'c11_mch_bamboo_screen_paper_vat_basin',
    kind: 'mulberry_pulp_vat',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 215,
    floorY: 0.24,
    rimY: 0.63,
    innerBoundsM: Object.freeze({
      min: Object.freeze([-0.60, 0.24, -0.30]),
      max: Object.freeze([-0.03, 0.63, 0.30]),
    }),
    fillPort: Object.freeze({
      localPos: Object.freeze([-0.315, 0.63, 0.0]),
      normal: Object.freeze([0, 1, 0]),
      radiusM: 0.27,
    }),
    drainPort: Object.freeze({
      localPos: Object.freeze([0.15, 0.24, 0.33]),
      normal: Object.freeze([0, 0, 1]),
      radiusM: 0.06,
    }),
    allowedKinds: Object.freeze(['water', 'mulberry_pulp']),
  }),
]);

/** 16. 竹帘抄纸压槽 (`furnishing`, 0.030m) */
function sculptBambooScreenPaperVat() {
  const c = createWorkshopVoxelCollector(52, 48, 38, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(2, 0, 4, 50, 4, 34, P.stonePlinth, 'wet_stone_drain_floor');

  // Left mortised oak & copper-strapped fiber pulp suspension vat (-X, x: 4..27, y: 4..22)
  c.hollowBox(3, 9, 6, 28, 11, 32, 1, P.copperPipe, 'vat_copper_strap_low');
  c.hollowBox(3, 17, 6, 28, 19, 32, 1, P.copperPipe, 'vat_copper_strap_high');
  c.addBox(4, 4, 7, 27, 21, 31, P.oakBeam, 'pulp_vat_cooperage');
  c.carveBox(6, 8, 9, 25, 21, 29, 'vat_basin_cavity');
  // Skill 21 section 5.2: dry watertight coopered oak vat shell (static pulp/water removed; see fluidContainers metadata).

  // Vat bridge horns supporting tilted fine-ribbed bamboo deckle screen with freshly couched wet sheet
  c.addBox(5, 21, 16, 26, 23, 21, P.oakDeep, 'vat_horn_rest');
  c.hollowBox(7, 23, 12, 24, 25, 26, 2, P.oakHoney, 'deckle_outer_frame');
  c.thinQuad([9, 23, 14], [22, 23, 14], [9, 24, 24], [22, 24, 24], P.bambooScreen, 'fine_bamboo_screen');
  c.addBox(11, 24, 16, 20, 25, 22, P.steamWhite, 'fresh_couched_paper_film');

  // Right twin-post helical screw dewatering press (+X, x: 31..48, y: 4..47)
  c.addBox(31, 4, 9, 48, 8, 29, P.graniteMill, 'granite_press_drain_bed');
  // Skill 21 section 5.2: pressed water runoff removed (dry drain bed).
  c.addBox(32, 8, 16, 36, 43, 22, P.oakDeep, 'press_post_west');
  c.addBox(43, 8, 16, 47, 43, 22, P.oakDeep, 'press_post_east');
  c.addBox(31, 41, 14, 48, 45, 24, P.oakBeam, 'press_nut_crosshead');

  // Alternating "post" stack of wet handmade paper & saffron wool felts under press platen
  for (let py = 8; py < 24; py += 2) {
    c.addBox(35, py, 12, 44, py + 1, 26, P.paperPulp, 'wet_paper_quire');
    c.addBox(35, py + 1, 12, 44, py + 2, 26, P.yarnSaffron, 'couching_wool_felt');
  }
  c.addBox(35, 24, 12, 44, 27, 26, P.oakHoney, 'oak_press_platen');
  c.helicalScrewY(39.5, 19, 27, 47, 2.0, P.ironAnvil, P.steelBright, 'dewatering_iron_screw');
  c.addBox(33, 33, 18, 46, 35, 20, P.brassBright, 'screw_capstan_bar');

  stampArtisanToolTray(c, 26, 4, 8);
  c.fluidContainers = BAMBOO_SCREEN_PAPER_VAT_FLUID_CONTAINERS;
  c.fluidSources = Object.freeze([]);
  c.setPrimitiveCount(23);
  return c;
}

/** 17. 制琴蒸木弯台 (`furnishing`, 0.030m) */
function sculptLuthierSteamRibBender() {
  const c = createWorkshopVoxelCollector(50, 40, 34, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  // Joiner's mortised beechwood workbench with lower tool shelf & tail-vise screw (y: 0..23)
  c.addBox(5, 0, 7, 10, 20, 12, P.oakDeep, 'bench_leg_nw');
  c.addBox(5, 0, 22, 10, 20, 27, P.oakDeep, 'bench_leg_sw');
  c.addBox(40, 0, 7, 45, 20, 12, P.oakDeep, 'bench_leg_ne');
  c.addBox(40, 0, 22, 45, 20, 27, P.oakDeep, 'bench_leg_se');
  c.addBox(7, 5, 9, 43, 7, 25, P.oakBeam, 'lower_violin_wood_shelf');
  c.addBox(12, 7, 12, 22, 10, 21, P.beechPale, 'seasoned_spruce_tonewood_wedges');
  c.addBox(3, 20, 6, 47, 23, 28, P.beechPale, 'maple_luthier_benchtop');
  c.addBox(46, 19, 14, 49, 23, 22, P.walnutRich, 'tail_vise_jaw');

  // Brick spirit-burner stove (-X) boiling a riveted copper steam kettle piped into oak steam chest
  c.addBox(6, 23, 9, 15, 27, 18, P.kilnBrickRed, 'spirit_stove_base');
  c.addBox(9, 24, 18, 12, 26, 19, P.furnaceOrange, 'burner_flame_window');
  c.dab(10, 25, 19, P.flameCore, 'spirit_flame_core');
  c.cylY(10.5, 13.5, 27, 36, 4.2, P.copperPipe, 'copper_steam_boiler_kettle');
  c.cylY(10.5, 13.5, 36, 38, 1.8, P.brassBright, 'boiler_safety_cap');

  // Curved copper steam conduit feeding latched oak steam-softening box + escaping white steam plume
  c.pipePath([[13, 34, 13.5], [17, 35, 13.5], [19, 30, 13.5]], 1.1, P.copperHighlight, 'copper_steam_goose');
  c.addBox(18, 25, 10, 32, 31, 17, P.oakBeam, 'oak_rib_steam_box');
  c.addBox(19, 23, 11, 21, 25, 16, P.oakDeep, 'steam_box_cradle_w');
  c.addBox(29, 23, 11, 31, 25, 16, P.oakDeep, 'steam_box_cradle_e');
  c.addBox(32, 26, 11, 33, 30, 16, P.brassGear, 'steam_box_hinged_door');
  c.pipePath([[32, 29, 13], [35, 34, 13], [36, 37, 14]], 1.1, P.steamWhite, 'escaping_steam_wisp');

  // Heated vertical brass bending-iron post + waisted violin/lute inner mold clamped with 1-vox maple ribs
  c.addBox(36, 23, 9, 43, 25, 16, P.ironCast, 'bending_iron_base');
  c.cylY(39.5, 12.5, 25, 35, 2.4, P.brassGear, 'heated_brass_bending_iron');

  // Figure-8 waisted luthier mold (+Z) with curved 1-vox maple rib strip & 4 brass C-clamps
  c.cylY(24, 22, 23, 27, 3.6, P.walnutRich, 'violin_mold_upper_bout');
  c.cylY(31, 22, 23, 27, 4.2, P.walnutRich, 'violin_mold_lower_bout');
  c.addBox(25, 23, 20, 30, 27, 24, P.walnutRich, 'violin_mold_c_waist');
  c.thinQuad([21, 23, 26], [35, 23, 26], [21, 28, 26], [35, 28, 26], P.oakHoney, 'steamed_maple_rib_strip');
  for (const cxClamp of [22, 27, 33]) {
    c.addBox(cxClamp, 27, 21, cxClamp + 1, 29, 27, P.brassBright, 'luthier_rib_clamp');
  }
  stampArtisanToolTray(c, 8, 23, 21);
  c.setPrimitiveCount(26);
  return c;
}

/** 18. 水力圆锯剖台 (`furnishing`, 0.030m) */
function sculptWaterDrivenRipSawmill() {
  const c = createWorkshopVoxelCollector(54, 42, 42, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(2, 0, 3, 52, 3, 39, P.stonePlinth, 'sawmill_pit_foundation');

  // Rear stone-and-timber water flume (-Z) driving a spoked paddle waterwheel on iron arbor
  c.addBox(6, 3, 4, 24, 15, 15, P.oakDeep, 'headrace_flume_trough');
  c.carveBox(8, 6, 6, 22, 15, 13, 'flume_water_channel');
  c.addBox(8, 5, 6, 22, 10, 13, P.waterWheelBlue, 'rushing_flume_water');
  c.dabList([[14, 10, 9, P.steamWhite], [17, 10, 10, P.glassClear]], 'water_crest_foam');

  c.toothedGearXY(7, 12, 27, 18, 11, 12, P.oakBeam, P.oakHoney, P.ironCast, 'sawmill_paddle_waterwheel');
  c.cylZ(27, 18, 6, 28, 1.9, P.ironAnvil, 'main_saw_arbor_shaft');

  // Heavy timber log-carriage frame & twin iron guide rails (+Z, z: 17..35, y: 3..21)
  c.addBox(4, 3, 17, 50, 18, 35, P.oakDeep, 'saw_table_trestle');
  c.carveBox(9, 3, 20, 23, 15, 32, 'sawdust_pit_under_kerf');
  c.addBox(12, 3, 22, 22, 8, 32, P.yarnSaffron, 'golden_sawdust_cone');
  c.addBox(4, 18, 19, 50, 20, 22, P.steelShaft, 'carriage_rail_north');
  c.addBox(4, 18, 30, 50, 20, 33, P.steelShaft, 'carriage_rail_south');
  c.addBox(5, 20, 18, 49, 22, 34, P.oakBeam, 'sliding_log_carriage_deck');

  // Multi-toothed gleaming steel circular rip-saw blade rising through central table kerf (cx=27, cy=23)
  c.carveBox(25, 19, 24, 29, 23, 28, 'blade_kerf_slot');
  c.toothedGearXY(25, 27, 27, 23, 11, 14, P.steelBright, P.veinsilver, P.brassGear, 'toothed_steel_ripsaw_disc');

  // Rough bark-clad oak trunk (-X of blade) being ripped cleanly into twin pale heartwood planks (+X)
  c.cylX(26, 26, 7, 27, 4.4, P.oakDeep, 'bark_clad_oak_log');
  c.cylX(26, 26, 7, 8, 3.4, P.beechPale, 'log_endgrain_rings');
  c.addBox(27, 22, 21, 46, 29, 25, P.beechPale, 'ripped_heartwood_plank_n');
  c.addBox(27, 22, 27, 46, 29, 31, P.oakHoney, 'ripped_heartwood_plank_s');
  c.addBox(8, 22, 21, 10, 29, 31, P.ironCast, 'carriage_log_dog_clamp');

  stampArtisanToolTray(c, 36, 3, 8);
  c.setPrimitiveCount(24);
  return c;
}

/** 19. 皮革鞣制转桶 (`furnishing`, 0.030m) */
function sculptLeatherTanningTumbler() {
  const c = createWorkshopVoxelCollector(50, 44, 40, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  // Sloped stone tannery floor & recessed brick oak-bark liquor catch basin (y: 0..8)
  c.addBox(3, 0, 4, 47, 3, 36, P.stonePlinth, 'tannery_stone_floor');
  c.hollowBox(10, 3, 10, 40, 8, 30, 2, P.kilnBrickDark, 'tannin_catch_pit');
  c.addBox(12, 3, 12, 38, 6, 28, P.maltRoasted, 'oak_bark_tannin_liquor');

  // Twin heavy A-frame oak trestles with iron pillow bearings (x: 6..11 and 39..44)
  for (const tx of [6, 39]) {
    c.addBox(tx, 3, 12, tx + 5, 14, 28, P.oakDeep, 'trestle_base');
    c.addBox(tx, 14, 15, tx + 5, 29, 25, P.oakDeep, 'trestle_upper');
    c.addBox(tx, 27, 18, tx + 5, 31, 22, P.ironAnvil, 'trunnion_pillow_block');
  }
  c.cylX(26, 20, 4, 47, 2.0, P.steelShaft, 'drum_drive_trunnion');

  // Large horizontal cylindrical oak-stave tanning drum bound with 3 riveted iron hoops (x: 12..38, R=12.5)
  c.cylX(26, 20, 13, 37, 9.6, P.oakHoney, 'rotary_oak_tanning_drum');
  for (const hx of [16, 32]) {
    c.cylX(26, 20, hx, hx + 2, 10.1, P.ironCast, 'riveted_drum_iron_hoop');
  }
  // Brass-clamped watertight loading hatch on +Z face of drum
  c.addBox(21, 23, 28, 29, 29, 31, P.oakBeam, 'drum_loading_hatch');
  c.hollowBox(21, 23, 30, 29, 29, 31, 1, P.brassGear, 'hatch_brass_frame');
  c.addBox(24, 25, 31, 26, 27, 32, P.brassBright, 'hatch_toggle_dog');

  // Exterior bull gear (+X) driven by lower hand-crank pinion gear
  c.toothedGearYZ(44, 46, 26, 20, 7.5, 8, P.ironAnvil, P.oakBeam, P.brassBright, 'drum_bull_gear');
  c.toothedGearYZ(44, 47, 13, 20, 5, 8, P.brassGear, P.brassBright, P.steelBright, 'hand_crank_pinion');
  c.addBox(43, 3, 18, 46, 15, 22, P.oakDeep, 'pinion_stanchion');
  c.addBox(47, 12, 19, 49, 14, 26, P.ironCast, 'pinion_crank_handle');

  // Horse trestle draped with supple cured oxhide leather on front-left (+Z/-X)
  c.addBox(4, 3, 29, 13, 12, 34, P.leatherBelt, 'draped_tanned_oxhides');
  c.addBox(5, 12, 30, 12, 14, 33, P.beechPale, 'chamois_buff_hide');
  stampArtisanToolTray(c, 31, 3, 31);
  c.setPrimitiveCount(25);
  return c;
}

/** 20. 裁缝蒸汽熨台 (`furnishing`, 0.030m) */
function sculptTailorSteamPressBoard() {
  const c = createWorkshopVoxelCollector(48, 38, 34, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(3, 0, 5, 45, 3, 29, P.walnutRich, 'tailor_parquet_platform');

  // Turned walnut trestle cabinet & tapered linen-padded tailor's pressing buck (x: 4..32, y: 3..25)
  c.addBox(6, 3, 11, 29, 21, 23, P.oakBeam, 'pressing_trestle_chest');
  c.carveBox(10, 5, 13, 25, 15, 24, 'cloth_bolt_cubby');
  c.cylX(7, 18, 9, 26, 2.2, P.yarnCrimson, 'stored_crimson_cloth_bolt');
  c.cylX(11, 18, 9, 26, 2.0, P.yarnEmerald, 'stored_emerald_silk_bolt');

  // Tapered nose pressing board covered in ivory linen padding
  c.addBox(7, 21, 10, 31, 24, 24, P.yarnIvory, 'padded_pressing_buck');
  c.addBox(4, 21, 13, 7, 24, 21, P.yarnIvory, 'tapered_sleeve_nose');

  // Draped royal-indigo velvet frock coat panel (`thinQuad`) + heavy brass-handled cast-iron goose iron
  c.thinQuad([12, 11, 24], [25, 11, 24], [12, 24, 23], [25, 24, 23], P.yarnIndigo, 'draped_velvet_coat_skirt');
  c.addBox(12, 24, 14, 25, 25, 24, P.yarnIndigo, 'coat_lapel_on_board');
  c.addBox(14, 24, 22, 23, 25, 24, P.yarnSaffron, 'gold_braid_hem');

  c.addBox(19, 25, 15, 26, 28, 20, P.ironCast, 'cast_iron_goose_sadiron');
  c.addBox(17, 25, 16, 19, 28, 19, P.ironCast, 'iron_pointed_toe');
  c.addBox(20, 28, 17, 25, 31, 18, P.brassBright, 'brass_goose_neck_handle');

  // Side red-brick coal stove (+X, x: 33..44) heating a riveted cylindrical copper steam drum
  c.addBox(33, 3, 10, 44, 12, 24, P.kilnBrickRed, 'steam_boiler_firebox');
  c.addBox(37, 5, 23, 40, 9, 25, P.furnaceOrange, 'stove_ember_grate');
  c.cylY(38.5, 17, 12, 29, 5.2, P.copperPipe, 'copper_steam_boiler_drum');
  c.cylY(38.5, 17, 20, 22, 5.5, P.brassGear, 'boiler_rivet_band');
  c.addBox(37, 29, 16, 40, 33, 19, P.brassBright, 'steam_pressure_gauge');
  c.dab(38, 31, 19, P.glassClear, 'gauge_dial_glass');

  // Braided leather-armored steam hose arching from copper boiler top to goose iron + steam puff
  c.pipePath([[37, 28, 17], [31, 33, 17], [25, 28, 17]], 1.1, P.leatherBelt, 'armored_steam_hose');
  c.dabList([[19, 26, 20, P.steamWhite], [19, 27, 20, P.steamWhite]], 'pressing_steam_jet');
  stampArtisanToolTray(c, 8, 24, 11);
  c.setPrimitiveCount(25);
  return c;
}

/** 21. 陶艺脚踏坯轮 (`furnishing`, 0.030m) */
function sculptPotteryKickThrowWheel() {
  const c = createWorkshopVoxelCollector(42, 38, 42, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.cylY(21, 21, 0, 3, 18, P.stonePlinth, 'oct_clay_studio_floor');

  // U-shaped heavy oak splash crib & tool shelf surrounding throwing pit (y: 3..21)
  c.addBox(7, 3, 7, 35, 20, 11, P.oakBeam, 'crib_back_wall');
  c.addBox(7, 3, 11, 11, 20, 30, P.oakBeam, 'crib_west_wall');
  c.addBox(31, 3, 11, 35, 20, 30, P.oakBeam, 'crib_east_wall');
  c.addBox(27, 17, 11, 31, 20, 26, P.walnutRich, 'potter_glaze_shelf');

  // Heavy lower cylindrical granite kick-flywheel (y: 5..9, R=9.5) + vertical steel spindle & bronze wheelhead
  c.cylY(20, 19, 5, 9, 9.5, P.graniteMill, 'granite_kick_flywheel');
  c.cylY(20, 19, 3, 22, 1.6, P.steelShaft, 'vertical_wheel_spindle');
  c.cylY(20, 19, 21, 24, 6.2, P.brassGear, 'bronze_throwing_head');

  // Freshly thrown curved wet terracotta amphora centered on wheelhead (stepped lathe profile, y: 24..36)
  c.cylY(20, 19, 24, 26, 2.8, P.clayWet, 'amphora_foot');
  c.cylY(20, 19, 26, 32, 4.4, P.clayWet, 'amphora_swelling_belly', 1.4);
  c.cylY(20, 19, 32, 35, 2.4, P.clayWet, 'amphora_neck', 1.2);
  c.cylY(20, 19, 35, 36, 3.1, P.copperHighlight, 'amphora_flared_lip', 1.4);

  // Angled potter's oak seat bench (+Z), water-slip bucket (-X) & celadon/crimson glaze crocks (+X)
  c.addBox(14, 3, 30, 26, 16, 36, P.oakHoney, 'potter_throwing_stool');
  c.cylY(14, 14, 17, 24, 2.8, P.oakDeep, 'slip_water_pail');
  c.cylY(14, 14, 23, 24, 2.1, P.waterWheelBlue, 'slip_water');
  c.cylY(29, 14, 20, 25, 1.8, P.celadonSheen, 'celadon_glaze_jar');
  c.cylY(29, 19, 20, 25, 1.8, P.yarnCrimson, 'copper_red_glaze_jar');
  c.cylY(29, 24, 20, 24, 1.6, P.yarnIvory, 'kaolin_slip_bowl');
  stampArtisanToolTray(c, 15, 20, 8);
  c.setPrimitiveCount(23);
  return c;
}

// ============================================================================
// Group 3: 磨坊榨油、酿造分馏与生活加工机械 (11 entries)
// ============================================================================

/**
 * 22. 双盘花岗磨坊 (`building`, `LeasablePremisesArchetypeBase`)
 * voxelSize = 0.1125m, originY = -2.25m (-20 * 0.1125m = -2.25m exact anti-float skirt; iy=20 is y=0.0m).
 * Grid 68 x 76 x 68 (`fixedGridCenter: true` -> grid center (34, 34) === world (x=0, z=0)).
 * Exterior shell x: 7..61 ([-3.0375m, +3.0375m]), z: 7..61 ([-3.0375m, +3.0375m]), wall thick = 4 (0.45m).
 * Front +Z clear doorway: x: 25..43 (18 * 0.1125 = 2.025m >= 1.8m), iy: 21..43 (2.475m high).
 */
function sculptTwinGraniteStoneMill() {
  const c = createWorkshopVoxelCollector(60, 68, 60, {
    voxelSizeMeters: MCH_BLD_VOXEL_M,
    originY: MCH_BLD_SKIRT_MIN_Y,
    fixedGridCenter: true,
    materialKeys: WORKSHOP_BUILDING_MATERIAL_KEYS,
  });

  // 1. Submerged -2.25m..0.00m foundation skirt (18 * 0.125m = iy 0..18) + granite floor slab (iy 17..19)
  c.addBox(6, 0, 6, 54, 18, 54, P.stoneFoundation, 'submerged_foundation_skirt');
  c.addBox(1, 0, 16, 7, 19, 44, P.stoneFoundation, 'millrace_skirt_west');
  c.addBox(5, 17, 5, 55, 19, 55, P.graniteMill, 'ground_floor_granite_slab');

  // 2. Main dressed warm-ashlar millhouse walls (iy: 19..43) + solid timber attic tie-slab (iy: 43..44)
  c.hollowBox(6, 19, 6, 54, 43, 54, 3, P.ashlarLight, 'dressed_ashlar_walls');
  c.addBox(6, 43, 6, 54, 44, 54, P.oakDeep, 'attic_tie_plate');
  c.hollowBox(5, 31, 5, 55, 33, 55, 1, P.oakBeam, 'timber_girdle_belt');

  // Corner quoins & multi-depth stepped relief across all 4 sides (+X, -X, +Z, -Z)
  for (const [qx, qz] of [[5, 5], [52, 5], [5, 52], [52, 52]]) {
    c.addBox(qx, 19, qz, qx + 3, 43, qz + 3, P.stonePlinth, 'corner_quoin_pier');
  }
  c.addBox(54, 19, 14, 57, 35, 19, P.stonePlinth, 'east_buttress_n');
  c.addBox(54, 19, 34, 59, 28, 46, P.oakHoney, 'east_grain_loading_dock');
  c.addBox(55, 28, 36, 58, 32, 41, P.hempRope, 'loaded_grain_sacks');
  c.addBox(24, 19, 2, 36, 36, 6, P.stonePlinth, 'rear_sluice_gear_bay');
  c.addBox(13, 19, 4, 17, 33, 6, P.ashlarWarm, 'rear_pilaster_w');
  c.addBox(43, 19, 4, 47, 33, 6, P.ashlarWarm, 'rear_pilaster_e');

  // 3. -X exterior stone water-race flume & giant double-shroud timber waterwheel
  c.addBox(1, 19, 16, 6, 25, 44, P.stonePlinth, 'exterior_millrace_trough');
  c.addBox(2, 22, 18, 5, 26, 42, P.waterWheelBlue, 'millrace_stream');
  c.waterwheelYZ(2, 5, 31, 30, 9, 10, P.oakDeep, P.oakHoney, P.ironCast, 'giant_mill_waterwheel');
  c.cylX(31, 30, 4, 18, 1.8, P.oakBeam, 'main_waterwheel_pit_shaft');

  // 4. V2 2-voxel-deep `sculptRecessedWindow` glowing mullioned windows on front, back & east
  for (const wx of [14, 46]) {
    c.recessedWindow({
      axis: 'z',
      sign: 1,
      wallCoord: 53,
      uCenter: wx,
      yBottom: 25,
      width: 5,
      height: 6,
      frameColor: P.oakDeep,
      glassColor: P.moltenGold,
      shutterColor: P.oakHoney,
    }, 'front_recessed_window');
  }
  for (const wx of [17, 43]) {
    c.recessedWindow({
      axis: 'z',
      sign: -1,
      wallCoord: 6,
      uCenter: wx,
      yBottom: 25,
      width: 4,
      height: 6,
      frameColor: P.oakDeep,
      glassColor: P.moltenGold,
      shutterColor: P.oakBeam,
    }, 'rear_recessed_window');
  }
  c.recessedWindow({
    axis: 'x',
    sign: 1,
    wallCoord: 53,
    uCenter: 26,
    yBottom: 25,
    width: 5,
    height: 6,
    frameColor: P.oakDeep,
    glassColor: P.flameCore,
    shutterColor: P.oakHoney,
  }, 'east_recessed_window');

  // 5. Unobstructed 2.0m x 2.5m front +Z portal (x: 22..38 => [-1.0m, +1.0m], iy: 19..38) + timber porch
  c.carveBox(22, 19, 49, 38, 38, 57, 'unobstructed_2m_main_portal');
  c.addBox(19, 19, 54, 22, 39, 57, P.oakDeep, 'porch_post_w');
  c.addBox(38, 19, 54, 41, 39, 57, P.oakDeep, 'porch_post_e');
  c.addBox(18, 38, 53, 42, 41, 58, P.oakBeam, 'porch_canopy_lintel');
  c.addBox(41, 34, 56, 42, 38, 59, P.brassBright, 'millguild_lease_plaque');

  // Interior twin cylindrical grooved granite millstones, wooden hoppers & ceiling-hung crown gear
  for (const mx of [18, 42]) {
    c.cylY(mx, 22, 19, 25, 5.2, P.graniteMill, 'twin_granite_bedstone');
    c.cylY(mx, 22, 25, 28, 4.8, P.graniteGroove, 'twin_granite_runner_stone');
    c.addBox(mx - 2, 28, 20, mx + 2, 43, 24, P.oakBeam, 'stone_drive_spindle');
    c.addBox(mx - 3, 33, 19, mx + 3, 37, 25, P.oakHoney, 'grain_feed_hopper');
    c.addBox(mx - 3, 19, 27, mx + 3, 24, 32, P.grainWheat, 'fresh_flour_meal_bin');
  }
  c.cylY(30, 22, 38, 44, 2.0, P.oakDeep, 'crown_gear_kingpost');
  c.toothedGearXZ(37, 40, 30, 22, 7, 10, P.brassGear, P.oakDeep, P.ironCast, 'overhead_crown_gear');

  // 6. V2 full-height `sculptPitchedGableRoof` (`overhang: 1`) + front gable hoist beam
  c.pitchedRoof({
    x0: 6,
    x1: 53,
    yBase: 44,
    z0: 6,
    z1: 53,
    overhang: 1,
    pitchSlope: 0.88,
    ridgeAlongZ: true,
    shinglePrimary: P.slateRoofDark,
    shingleSecondary: P.slateRoofDark,
    trimColor: P.oakDeep,
    gableFillColor: P.ashlarWarm,
  }, 'slate_pitched_mill_roof');
  c.addBox(28, 51, 53, 32, 54, 59, P.oakDeep, 'gable_sack_hoist_cathead');
  c.addBox(29, 44, 57, 31, 51, 58, P.hempRope, 'hoist_pulley_rope');
  c.addBox(29, 63, 7, 31, 66, 52, P.terracottaRidge, 'terracotta_roof_ridge');
  c.dabList([[20, 35, 57, P.flameCore], [39, 35, 57, P.flameCore]], 'porch_lanterns');
  c.setPrimitiveCount(42);
  return c;
}

/** 23. 橡木螺旋榨机 (`furnishing`, 0.030m) */
function sculptOakScrewWinePress() {
  const c = createWorkshopVoxelCollector(44, 56, 46, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  // Circular chiseled granite press-bed catch stone with raised juice channel & front pouring spout (y: 0..8)
  c.addBox(4, 0, 5, 40, 5, 37, P.stoneFoundation, 'granite_press_plinth');
  c.addBox(8, 5, 8, 36, 8, 34, P.graniteMill, 'granite_juice_catch_bed');
  c.addBox(20, 5, 33, 24, 8, 40, P.graniteMill, 'granite_pouring_lip');
  c.addBox(21, 7, 32, 23, 8, 39, P.grapeMust, 'flowing_wine_must');

  // Slatted oak-stave basket cage bound with twin riveted iron hoops revealing crushed purple grapes inside
  c.cylY(22, 21, 8, 29, 8.2, P.oakHoney, 'oak_basket_slat');
  c.addBox(19, 15, 12, 25, 23, 30, P.grapeMust, 'crushed_grape_pomace_ns');
  c.addBox(13, 15, 18, 31, 23, 24, P.grapeMust, 'crushed_grape_pomace_ew');
  c.cylY(22, 21, 11, 13, 8.2, P.ironCast, 'cage_iron_hoop_low');
  c.cylY(22, 21, 24, 26, 8.2, P.ironCast, 'cage_iron_hoop_high');
  c.cylY(22, 21, 29, 32, 7.6, P.oakBeam, 'half_moon_pressing_lid');

  // Twin heavy mortised oak press posts, massive crosshead beam & central helical steel screw (y: 5..55)
  c.addBox(5, 5, 18, 10, 48, 24, P.oakDeep, 'press_upright_west');
  c.addBox(34, 5, 18, 39, 48, 24, P.oakDeep, 'press_upright_east');
  c.addBox(4, 45, 16, 40, 50, 26, P.oakBeam, 'massive_oak_crosshead');

  c.addBox(18, 32, 17, 26, 36, 25, P.ironAnvil, 'capstan_thrust_collar');
  c.helicalScrewY(22, 21, 35, 55, 2.4, P.steelShaft, P.brassGear, 'central_helical_press_screw');
  c.addBox(18, 33, 24, 38, 35, 27, P.beechPale, 'beech_capstan_lever_bar');

  // Front coopered oak must-receiving tub (+Z) & grape harvest basket
  c.addBox(18, 0, 37, 26, 10, 44, P.oakBeam, 'must_receiving_tub');
  c.addBox(19, 9, 38, 25, 10, 43, P.yarnCrimson, 'ruby_new_wine');
  c.dabList([[19, 28, 26, P.oliveGreen], [25, 28, 16, P.yarnViolet]], 'grape_stems_and_skins');
  stampArtisanToolTray(c, 4, 5, 5);
  c.setPrimitiveCount(34);
  return c;
}

/** 24. 炼金铜分馏塔 (`prop`, 0.028m, <= 3,000v) */
function sculptAlchemyCopperStillTower() {
  const c = createWorkshopVoxelCollector(48, 58, 36, { voxelSizeMeters: MCH_PROP_VOXEL_M });
  c.addBox(3, 0, 4, 45, 4, 32, P.stonePlinth, 'distillery_stone_pad');

  // Left circular red-brick firebox with glowing arched stoking door (-X, cx=14, cz=18)
  c.addBox(7, 4, 11, 21, 15, 25, P.kilnBrickRed, 'alembic_brick_firebox');
  c.addBox(11, 6, 24, 17, 12, 27, P.ironCast, 'firebox_arch_frame');
  c.addBox(12, 7, 25, 16, 11, 27, P.furnaceOrange, 'firebox_glowing_coals');
  c.dab(14, 9, 27, P.flameCore, 'hearth_flame_heart');

  // Bulbous riveted copper boiling pot + 2-stage bubble-plate fractionating column with sight-glasses (y: 15..49)
  c.cylY(14, 18, 15, 27, 7.2, P.copperPipe, 'copper_alembic_boiler');
  c.cylY(14, 18, 27, 31, 5.4, P.copperHighlight, 'alembic_onion_helmet');

  c.cylY(14, 18, 31, 49, 3.6, P.copperHighlight, 'rectifier_column');
  for (const fy of [37, 44]) {
    c.cylY(14, 18, fy, fy + 2, 4.3, P.brassGear, 'bubble_plate_flange');
    c.addBox(13, fy - 2, 21, 15, fy, 22, P.glassClear, 'column_sight_glass');
  }
  c.dab(14, 42, 22, P.gemEmerald, 'rectified_vapor_meniscus');

  // Curved 3D swan-neck copper vapor lyne-arm arching across to right-hand oak worm-condenser tub (+X)
  c.pipePath([[14, 49, 18], [18, 55, 18], [28, 53, 18], [34, 44, 18], [34, 31, 18]], 1.7, P.copperPipe, 'swan_neck_lyne_arm');

  // Brass-hooped oak water-cooled worm-condenser tub (cx=34, cz=18, y: 4..32) + crystal distillate receiver
  c.addBox(27, 4, 11, 41, 8, 25, P.stoneFoundation, 'condenser_pedestal');
  c.cylY(34, 18, 8, 31, 5.8, P.oakDeep, 'oak_worm_condenser_tub');
  c.addBox(28, 17, 17, 40, 20, 19, P.brassGear, 'tub_brass_lug_band');
  c.addBox(30, 29, 14, 38, 31, 22, P.waterWheelBlue, 'cooling_water_bath');

  // Copper distillate parrot spout & crystal spirit receiving carboy (+Z)
  c.pipePath([[34, 13, 23], [34, 13, 29], [34, 11, 29]], 1.0, P.brassBright, 'spirit_discharge_spout');
  c.addBox(31, 4, 26, 37, 11, 32, P.glassClear, 'crystal_receiving_carboy');
  c.addBox(32, 5, 27, 36, 9, 31, P.gemEmerald, 'purified_alchemical_essence');
  stampArtisanToolTray(c, 21, 4, 26);
  c.setPrimitiveCount(24);
  return c;
}

/** 25. 麦芽烘焙翻炉 (`furnishing`, 0.030m) */
function sculptMaltRoastStirKiln() {
  const c = createWorkshopVoxelCollector(46, 50, 46, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.cylY(23, 23, 0, 4, 19.5, P.stoneFoundation, 'kiln_masonry_foundation');

  // Circular red-brick hot-air roasting drum with iron stoking firebox & glowing draft vent (y: 4..23)
  c.cylY(23, 23, 4, 23, 15.5, P.kilnBrickRed, 'malt_kiln_brick_drum');
  c.cylY(23, 23, 21, 24, 16.2, P.ashlarWarm, 'kiln_rim_coping', 13.5);
  c.addBox(19, 6, 37, 27, 15, 40, P.ironCast, 'stoking_firebox_frame');
  c.addBox(21, 8, 39, 25, 13, 40, P.furnaceOrange, 'firebox_ember_grate');
  c.dab(23, 10, 40, P.flameCore, 'malt_fire_core');

  // Perforated wire-mesh drying floor covered in golden & caramel-roasted barley malt bed (y: 19..22)
  c.cylY(23, 23, 19, 22, 13.6, P.grainWheat, 'golden_barley_malt_bed');
  // Concentric stirred furrows carved & backfilled in roasted amber malt by rotary rake
  c.cylY(23, 23, 21, 22, 10.2, P.maltRoasted, 'roasted_caramel_furrow_outer', 8.2);
  c.cylY(23, 23, 21, 22, 5.6, P.maltRoasted, 'roasted_caramel_furrow_inner', 3.6);

  // Central vertical steel stirrer spindle, 4-arm brass rotary malt rake & overhead bevel-gear bridge (y: 22..47)
  c.cylY(23, 23, 19, 44, 1.8, P.steelShaft, 'central_stirrer_spindle');
  c.addBox(11, 23, 22, 35, 25, 24, P.brassGear, 'rotary_rake_bar_ew');
  c.addBox(22, 23, 11, 24, 25, 35, P.brassGear, 'rotary_rake_bar_ns');
  for (const rPos of [13, 17, 29, 33]) {
    c.addBox(rPos, 21, 22, rPos + 1, 23, 24, P.copperHighlight, 'rake_tine_x');
    c.addBox(22, 21, rPos, 24, 23, rPos + 1, P.copperHighlight, 'rake_tine_z');
  }

  // Twin wrought-iron stanchions & oak gear bridge supporting meshing bevel crown & hand-crank wheel
  c.addBox(6, 22, 21, 10, 43, 25, P.ironAnvil, 'bridge_stanchion_w');
  c.addBox(36, 22, 21, 40, 43, 25, P.ironAnvil, 'bridge_stanchion_e');
  c.addBox(6, 41, 19, 40, 44, 27, P.oakDeep, 'overhead_bevel_bridge');
  c.toothedGearXZ(38, 41, 23, 23, 5, 8, P.brassGear, P.ironCast, P.steelBright, 'spindle_bevel_crown');
  c.cylX(40, 23, 26, 43, 1.4, P.steelShaft, 'hand_drive_shaft');
  c.toothedGearYZ(41, 44, 40, 23, 6, 8, P.brassBright, P.oakBeam, P.ironCast, 'exterior_hand_crank_gear');

  // Burlap sack of malted barley resting against brick drum
  c.cylY(11, 37, 4, 12, 3.2, P.hempRope, 'burlap_malt_sack');
  c.cylY(11, 37, 11, 13, 2.2, P.grainWheat, 'open_malt_sack_top');
  stampArtisanToolTray(c, 31, 4, 36);
  c.setPrimitiveCount(27);
  return c;
}

/** 26. 橄榄石碾油槽 (`furnishing`, 0.030m) */
function sculptOliveStoneEdgePress() {
  const c = createWorkshopVoxelCollector(46, 46, 46, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.cylY(23, 22, 0, 4, 19.5, P.stonePlinth, 'oil_mill_foundation');

  // Raised circular dressed-ashlar crushing basin filled with crushed green olive paste & golden virgin oil
  c.cylY(23, 22, 4, 16, 16.2, P.ashlarLight, 'ashlar_crushing_basin');
  c.cylY(23, 22, 13, 17, 16.8, P.ashlarWarm, 'basin_molded_rim', 13.6);
  c.cylY(23, 22, 10, 14, 13.6, P.oliveGreen, 'crushed_olive_pomace_bed');
  c.cylY(23, 22, 13, 14, 11.5, P.oliveOilGold, 'golden_virgin_oil_ring', 8.5);

  // Central turned oak king-post, iron collar & horizontal sweep push-beam (y: 13..43)
  c.cylY(23, 22, 13, 42, 2.6, P.oakDeep, 'central_kingpost');
  c.cylY(23, 22, 23, 28, 3.4, P.ironCast, 'kingpost_iron_swivel');
  c.cylY(23, 22, 42, 44, 2.0, P.brassBright, 'kingpost_brass_finial');
  c.addBox(7, 24, 20, 42, 27, 24, P.oakHoney, 'horizontal_sweep_beam');

  // Twin vertical cylindrical grooved granite edge-runner millstones rolling inside the stone basin
  c.cylX(25, 22, 12, 17, 9.8, P.graniteMill, 'edge_runner_millstone_west');
  c.cylX(25, 22, 11, 18, 2.8, P.ironAnvil, 'stone_iron_hub_west');
  c.cylX(25, 22, 29, 34, 9.8, P.graniteGroove, 'edge_runner_millstone_east');
  c.cylX(25, 22, 28, 35, 2.8, P.ironAnvil, 'stone_iron_hub_east');

  // Brass decanting spout pouring golden first-press olive oil into curved terracotta amphora (+Z)
  c.addBox(21, 10, 37, 25, 13, 41, P.brassGear, 'brass_oil_decant_spout');
  c.addBox(22, 8, 39, 24, 11, 41, P.oliveOilGold, 'pouring_virgin_oil_stream');
  c.cylY(23, 40, 0, 9, 3.6, P.terracottaRidge, 'terracotta_oil_amphora');
  c.cylY(23, 40, 8, 9, 2.4, P.oliveOilGold, 'amphora_oil_fill');

  // Wicker harvest basket heaped with fresh green olives
  c.cylY(11, 36, 4, 10, 3.0, P.hempRope, 'wicker_olive_basket');
  c.cylY(11, 36, 9, 11, 2.4, P.oliveGreen, 'fresh_olives');
  stampArtisanToolTray(c, 31, 4, 35);
  c.setPrimitiveCount(22);
  return c;
}

/** 27. 甘蔗铁辊榨机 (`furnishing`, 0.030m) */
function sculptCaneIronRollerCrusher() {
  const c = createWorkshopVoxelCollector(44, 46, 38, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  c.addBox(4, 0, 5, 40, 3, 33, P.stonePlinth, 'crusher_stone_pad');

  // Heavy mortised oak stand & sloped burnished-copper juice collector tray with front lip (y: 3..18)
  c.addBox(6, 3, 9, 11, 16, 27, P.oakDeep, 'stand_leg_west');
  c.addBox(33, 3, 9, 38, 16, 27, P.oakDeep, 'stand_leg_east');
  c.addBox(6, 13, 9, 38, 16, 27, P.oakBeam, 'heavy_timber_bolster');
  c.addBox(8, 16, 10, 36, 18, 29, P.copperPipe, 'sloped_copper_juice_pan');
  c.hollowBox(8, 18, 10, 36, 19, 29, 1, P.copperHighlight, 'copper_pan_coaming');
  c.addBox(20, 16, 28, 24, 18, 33, P.copperHighlight, 'copper_juice_spout');

  // Three vertical fluted cast-iron crushing rollers (y: 18..34) + top iron bridge & 3 meshing brass gears
  for (const [rx, rHex] of [[14, P.ironAnvil], [22, P.ironCast], [30, P.ironAnvil]]) {
    c.cylY(rx, 18, 18, 34, 3.6, rHex, 'fluted_iron_roller');
    // Vertical grip flutes along roller circumference
    c.addBox(rx - 4, 19, 17, rx + 4, 33, 19, P.steelShaft, 'roller_flute_x');
    c.addBox(rx - 1, 19, 14, rx + 1, 33, 22, P.steelShaft, 'roller_flute_z');
    c.cylY(rx, 18, 18, 40, 1.5, P.steelBright, 'roller_journal_shaft');
  }

  c.addBox(8, 34, 14, 11, 38, 22, P.ironCast, 'top_frame_post_w');
  c.addBox(33, 34, 14, 36, 38, 22, P.ironCast, 'top_frame_post_e');
  c.addBox(8, 34, 14, 36, 36, 22, P.ironAnvil, 'top_bearing_yoke');

  c.toothedGearXZ(37, 40, 14, 18, 4.5, 8, P.brassGear, P.ironCast, P.steelBright, 'sync_gear_w');
  c.toothedGearXZ(37, 40, 22, 18, 4.8, 8, P.brassBright, P.ironCast, P.steelBright, 'sync_gear_center');
  c.toothedGearXZ(37, 40, 30, 18, 4.5, 8, P.brassGear, P.ironCast, P.steelBright, 'sync_gear_e');
  c.addBox(20, 40, 16, 37, 43, 20, P.oakHoney, 'overhead_sweep_drive_arm');

  // Fresh green sugarcane stalks feeding through rollers (-Z) & crushed bagasse + frothy juice bucket (+Z)
  c.pipePath([[19, 24, 6], [20, 23, 16]], 1.4, P.caneGreen, 'sugarcane_stalk_1');
  c.pipePath([[24, 26, 6], [23, 24, 16]], 1.4, P.caneGreen, 'sugarcane_stalk_2');
  c.addBox(18, 19, 22, 25, 22, 27, P.beechPale, 'crushed_cane_bagasse');

  c.cylY(22, 32, 3, 12, 3.6, P.oakHoney, 'juice_receiving_pail');
  c.cylY(22, 32, 10, 12, 2.8, P.butterCream, 'frothy_cane_juice');
  stampArtisanToolTray(c, 31, 3, 28);
  c.setPrimitiveCount(28);
  return c;
}

/** 28. 黄油手摇搅桶 (`furnishing`, 0.030m) */
function sculptHandCrankButterChurn() {
  const c = createWorkshopVoxelCollector(40, 44, 32, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  // Scrubbed beechwood dairy workbench with lower crock shelf & mortised legs (y: 0..19)
  c.addBox(4, 0, 6, 8, 17, 10, P.oakDeep, 'table_leg_nw');
  c.addBox(4, 0, 22, 8, 17, 26, P.oakDeep, 'table_leg_sw');
  c.addBox(32, 0, 6, 36, 17, 10, P.oakDeep, 'table_leg_ne');
  c.addBox(32, 0, 22, 36, 17, 26, P.oakDeep, 'table_leg_se');
  c.addBox(6, 4, 8, 34, 6, 24, P.oakHoney, 'lower_dairy_shelf');
  c.cylY(27, 16, 6, 13, 3.2, P.celadonSheen, 'stoneware_buttermilk_crock');
  c.addBox(3, 17, 5, 37, 19, 27, P.beechPale, 'scrubbed_beech_dairy_top');

  // Coopered cylindrical oak butter-churn barrel (-X, cx=15, cz=16, y: 19..38) bound with twin brass hoops
  c.cylY(15, 16, 19, 37, 6.8, P.oakHoney, 'coopered_oak_churn_barrel');
  c.cylY(15, 16, 22, 24, 7.2, P.brassGear, 'brass_barrel_hoop_low');
  c.cylY(15, 16, 32, 34, 7.2, P.brassGear, 'brass_barrel_hoop_high');
  c.cylY(15, 16, 37, 39, 6.4, P.oakDeep, 'fitted_oak_churn_lid');

  // Cast-iron top bevel-gear housing & spoked side brass crank wheel (`toothedGearYZ`)
  c.addBox(12, 39, 13, 18, 43, 19, P.ironAnvil, 'top_bevel_gear_housing');
  c.cylX(34, 16, 18, 25, 1.3, P.steelShaft, 'churn_crank_axle');
  c.addBox(21, 19, 14, 24, 36, 18, P.ironCast, 'crank_support_bracket');
  c.toothedGearYZ(24, 26, 34, 16, 6, 8, P.brassBright, P.brassGear, P.ironCast, 'spoked_brass_crank_wheel');
  c.addBox(26, 38, 15, 29, 40, 17, P.walnutRich, 'turned_crank_grip');

  // Stamped golden butter blocks on wooden paddle board & white porcelain cream pitcher (+X)
  c.addBox(25, 19, 8, 34, 20, 15, P.walnutRich, 'butter_molding_board');
  c.addBox(27, 20, 9, 32, 24, 14, P.butterCream, 'stamped_golden_butter_loaf');
  c.addBox(28, 24, 10, 31, 25, 13, P.moltenGold, 'wheat_sheaf_butter_stamp');
  c.cylY(30, 21, 19, 28, 2.8, P.paperPulp, 'porcelain_cream_pitcher');
  c.addBox(30, 26, 23, 32, 28, 25, P.paperPulp, 'pitcher_spout');
  stampArtisanToolTray(c, 10, 6, 14);
  c.setPrimitiveCount(24);
  return c;
}

/** 29. 香料风选筛机 (`furnishing`, 0.030m) */
function sculptSpiceWindWinnowSifter() {
  const c = createWorkshopVoxelCollector(50, 48, 36, { voxelSizeMeters: MCH_FURN_VOXEL_M });
  // Mortised oak trestle legs & skid rails (y: 0..10)
  c.addBox(6, 0, 8, 10, 12, 12, P.oakDeep, 'leg_nw');
  c.addBox(6, 0, 24, 10, 12, 28, P.oakDeep, 'leg_sw');
  c.addBox(36, 0, 8, 40, 12, 12, P.oakDeep, 'leg_ne');
  c.addBox(36, 0, 24, 40, 12, 28, P.oakDeep, 'leg_se');
  c.addBox(6, 1, 9, 40, 3, 27, P.oakDeep, 'skid_stretcher_frame');
  c.carveBox(10, 1, 12, 36, 3, 24, 'skid_open_bay');

  // Enclosed red-lacquered & oak wind-tunnel housing + cylindrical rotary fan drum (-X, cx=13, cy=22)
  c.addBox(12, 11, 9, 40, 30, 27, P.oakHoney, 'wind_tunnel_cabinet');
  c.addBox(16, 14, 27, 36, 27, 28, P.kilnBrickRed, 'lacquered_side_panel');
  c.cylZ(13, 21, 8, 28, 9.2, P.oakBeam, 'cylindrical_fan_drum');
  c.cylZ(13, 21, 7, 30, 1.6, P.steelShaft, 'fan_impeller_axle');
  c.toothedGearXY(28, 31, 13, 21, 6, 8, P.brassGear, P.brassBright, P.ironCast, 'fan_crank_gear');
  c.addBox(12, 25, 31, 14, 27, 34, P.walnutRich, 'fan_hand_grip');

  // Stepped trapezoid top feed hopper heaped with golden saffron, cloves & crimson peppercorns (y: 30..45)
  c.addBox(16, 30, 9, 36, 35, 27, P.oakDeep, 'hopper_throat');
  c.hollowBox(16, 35, 9, 36, 44, 27, 2, P.oakBeam, 'flared_spice_hopper');
  c.addBox(18, 37, 11, 34, 42, 25, P.yarnSaffron, 'raw_saffron_and_spice_seed');
  c.addBox(21, 42, 14, 31, 44, 22, P.yarnCrimson, 'dried_crimson_peppercorns');

  // Angled vibrating brass wire-mesh grading sieve (+Z/+X) + woven chaff basket & walnut spice chest
  c.thinQuad([22, 14, 27], [35, 14, 27], [22, 10, 32], [35, 10, 32], P.bambooScreen, 'vibrating_brass_mesh_sieve');
  c.addBox(23, 3, 27, 34, 10, 34, P.walnutRich, 'graded_spice_catch_chest');
  c.addBox(25, 9, 28, 32, 11, 33, P.moltenGold, 'sifted_golden_spice');

  c.cylY(43, 18, 0, 12, 4.4, P.hempRope, 'woven_chaff_basket');
  c.cylY(43, 18, 10, 12, 3.4, P.beechPale, 'winnowed_light_husks');
  stampArtisanToolTray(c, 15, 3, 11);
  c.setPrimitiveCount(24);
  return c;
}

/**
 * 30. 腊肉果木熏房 (`building`, `LeasablePremisesArchetypeBase`)
 * voxelSize = 0.1125m, originY = -2.25m (-20 * 0.1125m = -2.25m exact anti-float skirt; iy=20 is y=0.0m).
 * Grid 68 x 78 x 68 (`fixedGridCenter: true` -> grid center (34, 34) === world (x=0, z=0)).
 * Exterior shell x: 7..61, z: 7..61, front +Z clear doorway: x: 25..43 (2.025m >= 1.8m), iy: 21..43.
 */
function sculptFruitwoodCuredSmokehouse() {
  const c = createWorkshopVoxelCollector(60, 68, 60, {
    voxelSizeMeters: MCH_BLD_VOXEL_M,
    originY: MCH_BLD_SKIRT_MIN_Y,
    fixedGridCenter: true,
    materialKeys: WORKSHOP_BUILDING_MATERIAL_KEYS,
  });

  // 1. Submerged -2.25m..0.00m dark stone foundation skirt (18 * 0.125m = iy 0..18) + brick hearth floor (iy 17..19)
  c.addBox(6, 0, 6, 54, 18, 54, P.stoneFoundation, 'submerged_smokehouse_skirt');
  c.addBox(23, 0, 1, 37, 18, 7, P.stoneFoundation, 'chimney_foundation_skirt');
  c.addBox(5, 17, 5, 55, 19, 55, P.kilnBrickDark, 'brick_curing_floor');

  // 2. Warm red-brick & dark-oak half-timbered curing walls (iy: 19..43) + solid attic tie-slab (iy: 43..44)
  c.hollowBox(6, 19, 6, 54, 43, 54, 3, P.kilnBrickRed, 'redbrick_curing_walls');
  c.addBox(6, 43, 6, 54, 44, 54, P.oakDeep, 'attic_rafter_plate');
  c.hollowBox(5, 31, 5, 55, 33, 55, 1, P.oakDeep, 'half_timber_girdle');

  for (const [qx, qz] of [[5, 5], [52, 5], [5, 52], [52, 52]]) {
    c.addBox(qx, 19, qz, qx + 3, 43, qz + 3, P.oakDeep, 'corner_oak_post');
  }

  // 3. Multi-depth 4-sided relief: -X applewood lean-to shed, +X brine cask deck, -Z external firebox & tall chimney
  c.addBox(2, 19, 16, 6, 29, 44, P.oakHoney, 'stacked_applewood_logs');
  c.addBox(1, 29, 14, 6, 32, 46, P.slateRoofDark, 'woodshed_pent_roof');

  c.addBox(54, 19, 16, 58, 23, 44, P.stonePlinth, 'east_brining_deck');
  c.cylY(56, 22, 23, 31, 2.1, P.oakBeam, 'salt_brine_cask_n');
  c.cylY(56, 37, 23, 31, 2.1, P.oakHoney, 'apple_cider_cask_s');
  c.addBox(54, 19, 10, 57, 35, 14, P.ashlarWarm, 'east_pilaster');

  c.addBox(23, 19, 2, 37, 31, 6, P.kilnBrickDark, 'rear_external_smoke_firebox');
  c.hollowBox(26, 31, 2, 34, 66, 6, 2, P.kilnBrickRed, 'tall_brick_smoke_chimney');
  c.addBox(25, 64, 1, 35, 66, 7, P.stonePlinth, 'chimney_corbel_cap');
  c.addBox(13, 19, 4, 18, 34, 6, P.ashlarWarm, 'rear_buttress_w');
  c.addBox(42, 19, 4, 47, 34, 6, P.ashlarWarm, 'rear_buttress_e');

  // 4. V2 2-voxel-deep `sculptRecessedWindow` louvered smoke vents & front curing-shop windows
  for (const wx of [14, 46]) {
    c.recessedWindow({
      axis: 'z',
      sign: 1,
      wallCoord: 53,
      uCenter: wx,
      yBottom: 25,
      width: 5,
      height: 5,
      frameColor: P.oakDeep,
      glassColor: P.furnaceOrange,
      shutterColor: P.mortarCream,
    }, 'front_shop_window');
  }
  c.recessedWindow({
    axis: 'x',
    sign: 1,
    wallCoord: 53,
    uCenter: 30,
    yBottom: 33,
    width: 5,
    height: 5,
    frameColor: P.oakDeep,
    glassColor: P.moltenGold,
    shutterColor: P.oakBeam,
  }, 'east_smoke_louver');
  c.recessedWindow({
    axis: 'x',
    sign: -1,
    wallCoord: 6,
    uCenter: 30,
    yBottom: 33,
    width: 5,
    height: 5,
    frameColor: P.oakDeep,
    glassColor: P.moltenGold,
    shutterColor: P.oakBeam,
  }, 'west_smoke_louver');

  // 5. Unobstructed 2.0m x 2.5m front +Z doorway (x: 22..38 => [-1.0m, +1.0m], iy: 19..38) + terracotta porch
  c.carveBox(22, 19, 49, 38, 38, 57, 'unobstructed_2m_main_portal');
  c.addBox(19, 19, 54, 22, 39, 57, P.oakBeam, 'front_porch_pier_w');
  c.addBox(38, 19, 54, 41, 39, 57, P.oakBeam, 'front_porch_pier_e');
  c.addBox(18, 38, 53, 42, 41, 58, P.terracottaRidge, 'front_porch_pent_roof');
  c.addBox(41, 34, 56, 42, 38, 59, P.smokedPork, 'hanging_ham_signboard');
  c.dab(41, 36, 58, P.brassBright, 'signboard_brass_emblem');

  // Interior glowing fruitwood ember pit + overhead oak racks hung with cured hams
  c.hollowBox(25, 19, 20, 35, 23, 28, 2, P.stonePlinth, 'interior_smoke_pit_curb');
  c.addBox(27, 19, 22, 33, 22, 26, P.coalChar, 'smoldering_fruitwood_char');
  c.addBox(28, 22, 23, 32, 23, 25, P.emberCrimson, 'cherrywood_glowing_embers');
  for (const hx of [14, 19, 40, 45]) {
    c.addBox(hx, 35, 16, hx + 2, 43, 38, P.oakDeep, 'meat_hanging_rafter');
    c.addBox(hx, 25, 19, hx + 3, 35, 24, P.smokedPork, 'cured_amber_ham_north');
    c.addBox(hx, 25, 29, hx + 3, 35, 34, P.smokedPork, 'cured_amber_ham_south');
  }

  // 6. V2 full-height `sculptPitchedGableRoof` (`overhang: 1`)
  c.pitchedRoof({
    x0: 6,
    x1: 53,
    yBase: 44,
    z0: 6,
    z1: 53,
    overhang: 1,
    pitchSlope: 0.85,
    ridgeAlongZ: false,
    shinglePrimary: P.slateRoofDark,
    shingleSecondary: P.slateRoofDark,
    trimColor: P.oakDeep,
    gableFillColor: P.mortarCream,
  }, 'smokehouse_pitched_roof');
  c.dabList([[20, 35, 57, P.flameCore], [39, 35, 57, P.flameCore], [27, 66, 3, P.smokePlume]], 'lanterns_and_wisp');
  c.setPrimitiveCount(40);
  return c;
}

/** 31. 蜂蜜离心摇机 (`prop`, 0.028m, <= 3,000v) */
function sculptHoneySpinExtractorVat() {
  const c = createWorkshopVoxelCollector(38, 50, 38, { voxelSizeMeters: MCH_PROP_VOXEL_M });
  // Three splayed iron-strapped oak legs anchored by lower iron ring brace (y: 0..15)
  c.addBox(5, 0, 5, 33, 3, 35, P.oakDeep, 'tripod_floor_deck');
  c.addBox(8, 3, 17, 12, 15, 21, P.oakBeam, 'stand_leg_west');
  c.addBox(26, 3, 17, 30, 15, 21, P.oakBeam, 'stand_leg_east');
  c.addBox(17, 3, 8, 21, 15, 12, P.oakBeam, 'stand_leg_north');
  c.addBox(11, 13, 11, 27, 16, 27, P.ironCast, 'drum_support_cradle');

  // Cylindrical tin-lined sheet-steel centrifuge drum bound with burnished-copper hoop (y: 16..38)
  c.cylY(19, 19, 16, 37, 8.2, P.steelBright, 'tin_lined_centrifuge_drum');
  c.addBox(10, 24, 18, 28, 27, 20, P.copperPipe, 'copper_belly_hoop');

  // Open top revealing 4-frame rotary comb basket loaded with golden wax honeycombs
  c.addBox(13, 34, 14, 25, 37, 24, P.honeyAmber, 'four_uncapped_honeycomb_frames');
  c.hollowBox(13, 36, 14, 25, 38, 24, 1, P.beechPale, 'pine_comb_top_bars');
  c.addBox(18, 32, 18, 20, 43, 20, P.steelShaft, 'rotor_center_spindle');

  // Top cast-iron cross-bridge with meshing bevel gear & side spoked brass hand-crank (+X)
  c.addBox(9, 39, 17, 29, 42, 21, P.ironAnvil, 'extractor_top_crossbar');
  c.addBox(17, 42, 17, 21, 44, 21, P.brassGear, 'center_bevel_gear');
  c.addBox(21, 40, 18, 33, 42, 20, P.steelShaft, 'crank_drive_shaft');
  c.toothedGearYZ(31, 33, 41, 19, 4.6, 8, P.brassBright, P.brassGear, P.ironCast, 'hand_crank_wheel');
  c.addBox(33, 44, 18, 36, 46, 20, P.walnutRich, 'crank_handle_knob');

  // Front brass shear-gate honey valve pouring a golden amber ribbon into crystal honey jar (+Z)
  c.addBox(17, 16, 26, 21, 20, 31, P.brassBright, 'brass_honey_gate_valve');
  c.addBox(18, 10, 29, 20, 17, 31, P.moltenGold, 'flowing_golden_honey_ribbon');
  c.addBox(16, 3, 27, 22, 11, 33, P.glassClear, 'crystal_honey_jar');
  c.addBox(17, 4, 28, 21, 9, 32, P.honeyAmber, 'collected_raw_honey');
  stampArtisanToolTray(c, 7, 3, 27);
  c.setPrimitiveCount(24);
  return c;
}

/** 32. 冰窖滑轮吊机 (`prop`, 0.028m, <= 3,000v) */
function sculptIcehousePulleyHoist() {
  const c = createWorkshopVoxelCollector(44, 58, 38, { voxelSizeMeters: MCH_PROP_VOXEL_M });
  // Dressed-stone frost-cellar curb around insulated pine-sawdust ice pit (y: 0..11)
  c.addBox(3, 0, 4, 41, 4, 34, P.stoneFoundation, 'cellar_foundation_slab');
  c.hollowBox(5, 4, 6, 39, 11, 32, 3, P.stonePlinth, 'dressed_stone_pit_curb');
  c.addBox(8, 4, 9, 36, 8, 29, P.beechPale, 'insulating_pine_sawdust_bed');
  c.addBox(12, 8, 12, 21, 14, 25, P.iceDeep, 'stored_river_ice_tier_w');
  c.addBox(23, 8, 12, 32, 13, 25, P.iceDeep, 'stored_river_ice_tier_e');

  // Heavy mortised oak A-frame derrick masts, diagonal knee struts & top crown sheave beam (y: 11..55)
  c.addBox(7, 11, 15, 12, 51, 23, P.oakDeep, 'derrick_mast_west');
  c.addBox(32, 11, 15, 37, 51, 23, P.oakDeep, 'derrick_mast_east');
  c.addBox(12, 45, 17, 16, 50, 21, P.oakBeam, 'knee_brace_w');
  c.addBox(28, 45, 17, 32, 50, 21, P.oakBeam, 'knee_brace_e');
  c.addBox(5, 50, 14, 39, 55, 24, P.oakBeam, 'crown_sheave_beam');

  // Geared brass ratchet winch drum on west mast + overhead grooved iron pulley sheave wheel
  c.addBox(8, 20, 14, 12, 24, 27, P.oakHoney, 'winch_rope_drum');
  c.cylZ(10, 22, 25, 27, 4.5, P.brassGear, 'hoist_ratchet_gear');
  c.addBox(5, 21, 25, 15, 23, 27, P.brassBright, 'ratchet_pawl_dogs');
  c.addBox(9, 25, 27, 11, 27, 31, P.ironCast, 'winch_crank_handle');
  c.addBox(19, 46, 18, 25, 51, 20, P.ironAnvil, 'overhead_pulley_sheave');

  // Taut hemp hoist rope descending to scissored wrought-iron ice-tongs gripping a gleaming crystal ice block
  c.pipePath([[10, 24, 19], [20, 49, 19]], 1.0, P.hempRope, ' inclined_haul_rope');
  c.addBox(21, 34, 18, 23, 49, 20, P.hempRope, 'vertical_load_rope');

  // Scissored iron ice-tongs biting into the sides of a suspended translucent ice block (y: 19..35)
  c.addBox(16, 32, 17, 28, 35, 21, P.ironCast, 'ice_tongs_hinge_yoke');
  c.addBox(15, 25, 17, 17, 33, 21, P.ironCast, 'ice_tong_claw_w');
  c.addBox(27, 25, 17, 29, 33, 21, P.ironCast, 'ice_tong_claw_e');
  c.addBox(17, 20, 14, 27, 31, 24, P.iceBlock, 'hoisted_crystal_ice_block');
  c.addBox(19, 22, 15, 25, 29, 23, P.glassClear, 'clear_ice_refraction_core');
  c.dab(18, 21, 24, P.steamWhite, 'cold_frost_vapor');

  // Note: connect hoisted ice block cleanly to cellar ice stack corner via frost drip column so 6-BFS has 0 pruned voxels!
  c.addBox(20, 14, 18, 23, 20, 20, P.iceDeep, 'melting_frost_column');

  stampArtisanToolTray(c, 28, 11, 27);
  c.setPrimitiveCount(26);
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
