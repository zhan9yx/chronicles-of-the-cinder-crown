/**
 * @file src/content/packs/furnishings/furnishingRecipes.js
 * Wave R3 (R3-01) V2 fine 0.030m micro-voxel sculptural recipes for the 16 core placeable
 * interior furnishings (c1_furn_*), combined with the 18 interior clusters (c5_furn_*).
 *
 * Spotlight upgrade (#8 c1_furn_oak_abacus_shop_counter):
 * - Discrete bead-by-bead brass merchant abacus on 5 parallel rods with reckoning beam divider.
 * - Twin-suspended-pan brass balance scale with vertical chains and hovering concave dishes.
 * - Splayed dark cowhide master ledger with brass corner guards, spine gutter, ink lines & quill.
 * - Crimson wax seal pad + upright brass signet stamp, coffered wainscot, and 3D U-loop drawer pulls.
 */

import { createVoxelBoxCollector } from './voxelFurnishingMesher.js';
import { C5_FURNISHING_RECIPE_MAP } from './furnishingClusterRecipesC5.js';

const SLOT_WOOD = 0;
const SLOT_METAL = 1;

/**
 * 1. c1_furn_oak_abacus_shop_counter (3x1, counter, 36x20x12 macro -> 72x40x24 fine voxels @ 0.03m = 2.16m x 1.20m x 0.72m)
 */
export function buildOakAbacusShopCounterRecipe() {
  const c = createVoxelBoxCollector(36, 20, 12);
  const oakDark = 0x543822;
  const oakMid = 0x734e30;
  const oakTop = 0x8a5f3c;
  const panelLight = 0x9c7049;
  const cowhideDark = 0x3d2518;
  const parchment = 0xe8ddc2;
  const inkCharcoal = 0x2e2a27;
  const quillWhite = 0xf4f1ea;
  const brass = 0xd4a448;
  const copperWeight = 0xb86f3d;
  const iron = 0x3b414a;
  const waxCrimson = 0xa12b33;

  // Grounded chamfered plinth base & unified mortised oak counter carcass with end pilasters (fy = 0..30)
  c.addFineBox(2, 0, 3, 70, 3, 22, oakDark, SLOT_WOOD, 'plinth_rail', true);
  c.addFineBox(6, 3, 5, 66, 30, 20, oakMid, SLOT_WOOD, 'front_carcass', true);
  c.addFineBox(2, 3, 4, 7, 30, 21, oakDark, SLOT_WOOD, 'counter_pillar', true);
  c.addFineBox(65, 3, 4, 70, 30, 21, oakDark, SLOT_WOOD, 'counter_pillar', true);

  // Customer facade (+Z, fz = 20..21): 3 coffered wainscot panels, brass guild medallion & riveted corner hinges
  c.addFineBox(9, 7, 20, 23, 27, 21, panelLight, SLOT_WOOD, 'wainscot_panel', true);
  c.addFineBox(29, 7, 20, 43, 27, 21, panelLight, SLOT_WOOD, 'wainscot_panel', true);
  c.addFineBox(49, 7, 20, 63, 27, 21, panelLight, SLOT_WOOD, 'wainscot_panel', true);
  c.addFineBox(34, 14, 21, 38, 20, 22, brass, SLOT_METAL, 'guild_panel_medallion', true);

  c.addFineBox(2, 25, 20, 7, 28, 23, iron, SLOT_METAL, 'riveted_corner_hinge', true);
  c.addFineBox(65, 25, 20, 70, 28, 23, iron, SLOT_METAL, 'riveted_corner_hinge', true);
  c.addDiagonalKneeBracesX(7, 65, 30, 20, 22, 3, oakDark, SLOT_WOOD, 'front_corbel_brace');

  // Clerk rear (-Z, fz = 3..5): strongbox door, archive ledger stack & twin upper cash drawers with 3D U-loop brass pulls
  c.addFineBox(9, 6, 4, 33, 18, 5, panelLight, SLOT_WOOD, 'lower_cabinet_door', true);
  c.addFineBox(9, 9, 3, 11, 15, 4, iron, SLOT_METAL, 'rear_door_riveted_hinge', true);
  c.addFineBox(29, 11, 3, 31, 13, 4, brass, SLOT_METAL, 'rear_door_brass_knob', true);
  c.addFineBox(38, 6, 4, 63, 18, 5, panelLight, SLOT_WOOD, 'clerk_lower_panel', true);
  c.addFineBox(58, 11, 3, 60, 13, 4, brass, SLOT_METAL, 'clerk_panel_knob', true);

  // Twin clerk cash drawers with 3D projecting U-loop brass bail pulls
  c.addDrawerFrontWithPull(9, 20, 34, 28, 5, -1, panelLight, oakDark, brass, iron, 'drawer_handle');
  c.addDrawerFrontWithPull(38, 20, 63, 28, 5, -1, panelLight, oakDark, brass, iron, 'drawer_handle');

  // Overhanging molded oak counter slab (fy = 30..33 = 0.90m..0.99m)
  c.addChamferedSlab(0, 15, 0, 36, 16.5, 12, oakDark, oakTop, SLOT_WOOD, 'counter_top');

  // 1. Desktop Left: Discrete bead-by-bead brass merchant abacus (fx = 7..20, fz = 7..16, fy = 33..35)
  c.addBeadedAbacus(7, 33, 7, oakDark, iron, brass, 'abacus_beads');

  // 2. Desktop Center: Splayed dark cowhide master ledger with ink lines & silk ribbon (fx = 24..39, fz = 6..16)
  c.addOpenCowhideLedger(24, 33, 6, cowhideDark, brass, parchment, inkCharcoal, waxCrimson);

  // 3. Desktop Center-Right: Faceted iron inkwell + angled white goose quill + crimson wax pad & brass signet stamp
  c.addFineBox(42, 33, 6, 45, 36, 9, iron, SLOT_METAL, 'inkwell', true);
  c.addFineBox(43, 36, 6, 44, 38, 8, quillWhite, SLOT_WOOD, 'goose_quill_shaft', true);
  c.addFineBox(44, 37, 5, 46, 39, 7, quillWhite, SLOT_WOOD, 'goose_quill_vane', false);

  c.addFineBox(42, 33, 12, 48, 34, 17, waxCrimson, SLOT_WOOD, 'wax_seal_pad', true);
  c.addFineBox(43, 34, 13, 45, 35, 15, waxCrimson, SLOT_WOOD, 'stamped_wax_wafer', false);
  c.addFineBox(45, 34, 14, 47, 36, 16, brass, SLOT_METAL, 'brass_signet_stamp_base', true);
  c.addFineBox(45, 36, 14, 47, 38, 16, cowhideDark, SLOT_WOOD, 'signet_turned_grip', false);

  // 4. Desktop Right: Twin-suspended-pan brass merchant balance scale peaking at fy = 40 (1.20m)
  c.addTwinPanBalanceScale(59, 33, 12, brass, iron, copperWeight);

  return c;
}

/**
 * 2. c1_furn_ironwood_riveted_bar_counter (3x2, counter, 36x20x24 -> 2.16m x 1.20m x 1.44m)
 */
export function buildIronwoodRivetedBarCounterRecipe() {
  const c = createVoxelBoxCollector(36, 20, 24);
  const ironwoodDark = 0x3b281c;
  const ironwoodMid = 0x523726;
  const ironwoodTop = 0x6b4730;
  const panelRelief = 0x80563b;
  const copperRivet = 0xb8733d;
  const brass = 0xd1a249;
  const pewter = 0x868e96;
  const aleFoam = 0xf2ead5;
  const amberBottle = 0x2e6b4e;

  // Unified L-shaped grounded plinth & body (eliminating hidden internal post intersections)
  c.addBox(2, 0, 14, 34, 2, 21, ironwoodDark, SLOT_WOOD, 'bar_plinth_main');
  c.addBox(2, 0, 2, 10, 2, 14, ironwoodDark, SLOT_WOOD, 'bar_plinth_wing');

  c.addBox(2, 2, 15, 34, 16, 20, ironwoodMid, SLOT_WOOD, 'bar_body_main');
  c.addBox(2, 2, 2, 9, 16, 15, ironwoodMid, SLOT_WOOD, 'bar_body_wing');

  // Front pilaster stiles & beveled coffer relief panels
  c.addBox(2, 2, 20, 5, 16, 21, ironwoodDark, SLOT_WOOD, 'bar_post');
  c.addBox(17, 2, 20, 20, 16, 21, ironwoodDark, SLOT_WOOD, 'bar_post');
  c.addBox(31, 2, 20, 34, 16, 21, ironwoodDark, SLOT_WOOD, 'bar_post');
  c.addBox(7, 5, 20, 15, 13, 21, panelRelief, SLOT_WOOD, 'bar_front_panel');
  c.addBox(22, 5, 20, 29, 13, 21, panelRelief, SLOT_WOOD, 'bar_front_panel');

  // Stepped diagonal under-counter corbels + riveted copper bands & corner armor
  c.addDiagonalKneeBracesX(10, 62, 32, 40, 42, 4, ironwoodDark, SLOT_WOOD, 'bar_corbel_brace');
  c.addBox(2, 4, 20, 34, 4.5, 21, copperRivet, SLOT_METAL, 'copper_rivet_band');
  c.addBox(2, 13.5, 20, 34, 14, 21, copperRivet, SLOT_METAL, 'copper_rivet_band');
  c.addBox(1.5, 2, 20, 3, 16, 21.5, copperRivet, SLOT_METAL, 'corner_armor');
  c.addBox(33, 2, 20, 34.5, 16, 21.5, copperRivet, SLOT_METAL, 'corner_armor');

  // Barkeep inner bottle shelf & till drawer with 3D U-loop brass pull
  c.addBox(9, 7, 13, 32, 8, 15, ironwoodDark, SLOT_WOOD, 'barkeep_shelf');
  c.addDrawerFrontWithPull(24, 22, 38, 29, 30, -1, panelRelief, ironwoodDark, brass, copperRivet, 'barkeep_drawer_pull');

  // Customer brass foot-rail (+Z front & -X wing) with grounded stanchion brackets
  c.addBox(2, 2, 22, 34, 2.5, 23, brass, SLOT_METAL, 'brass_foot_rail');
  c.addBox(0.5, 2, 3, 1.5, 2.5, 22, brass, SLOT_METAL, 'brass_foot_rail');
  c.addBox(4, 0, 21, 5, 2.5, 23, brass, SLOT_METAL, 'foot_rail_bracket');
  c.addBox(18, 0, 21, 19, 2.5, 23, brass, SLOT_METAL, 'foot_rail_bracket');
  c.addBox(31, 0, 21, 32, 2.5, 23, brass, SLOT_METAL, 'foot_rail_bracket');
  c.addBox(0.5, 0, 5, 2, 2.5, 6, brass, SLOT_METAL, 'foot_rail_bracket');
  c.addBox(0.5, 0, 16, 2, 2.5, 17, brass, SLOT_METAL, 'foot_rail_bracket');

  // Overhanging chamfered L-shaped polished ironwood bar top (y = 16..18)
  c.addChamferedSlab(1, 16, 12, 35, 18, 22, ironwoodDark, ironwoodTop, SLOT_WOOD, 'bar_top_main');
  c.addChamferedSlab(1, 16, 1, 11, 18, 13, ironwoodDark, ironwoodTop, SLOT_WOOD, 'bar_top_wing');

  // Twin brass draft tap towers with tap handles, frothy pewter tankards & emerald spirit bottle
  c.addBox(14, 18, 15, 15.5, 20, 16.5, brass, SLOT_METAL, 'draft_tap_column');
  c.addBox(14, 19, 16.5, 15.5, 19.5, 18.5, brass, SLOT_METAL, 'draft_tap_spout');
  c.addBox(22, 18, 15, 23.5, 20, 16.5, brass, SLOT_METAL, 'draft_tap_column');
  c.addBox(22, 19, 16.5, 23.5, 19.5, 18.5, brass, SLOT_METAL, 'draft_tap_spout');

  c.addBox(27, 18, 17, 29, 19.5, 19, pewter, SLOT_METAL, 'pewter_tankard');
  c.addBox(27, 19.5, 17, 29, 20, 19, aleFoam, SLOT_WOOD, 'tankard_foam_head');
  c.addBox(5, 18, 7, 7, 20, 9, pewter, SLOT_METAL, 'pewter_tankard');
  c.addBox(4, 18, 3, 5.5, 20, 4.5, amberBottle, SLOT_METAL, 'tavern_spirit_bottle');

  return c;
}

/**
 * 3. c1_furn_tiered_curio_display_shelf (2x1, display_shelf, 24x34x12 -> 1.44m x 2.04m x 0.72m)
 */
export function buildTieredCurioDisplayShelfRecipe() {
  const c = createVoxelBoxCollector(24, 34, 12);
  const rosewoodDark = 0x45281c;
  const rosewoodMid = 0x633a28;
  const rosewoodLight = 0x7d4c35;
  const celadon = 0x8fb3a3;
  const lacquerRed = 0x8c3b32;
  const indigoTome = 0x2d4870;
  const brass = 0xcfa148;
  const wroughtIron = 0x3b414a;
  const parchment = 0xe6dac0;

  // Grounded carved runner feet + base apron (y = 0..2)
  c.addBox(1, 0, 2, 4, 2, 10, rosewoodDark, SLOT_WOOD, 'bracket_foot');
  c.addBox(20, 0, 2, 23, 2, 10, rosewoodDark, SLOT_WOOD, 'bracket_foot');
  c.addBox(4, 1, 2, 20, 2, 10, rosewoodDark, SLOT_WOOD, 'base_apron_molding');

  // Base plinth cabinet with twin framed drawers & 3D U-loop brass pulls (y = 2..8)
  c.addBox(1, 2, 2, 23, 8, 10, rosewoodMid, SLOT_WOOD, 'base_cabinet');
  c.addDrawerFrontWithPull(5, 6, 22, 14, 20, 1, rosewoodLight, rosewoodDark, brass, wroughtIron, 'cabinet_pull');
  c.addDrawerFrontWithPull(26, 6, 43, 14, 20, 1, rosewoodLight, rosewoodDark, brass, wroughtIron, 'cabinet_pull');
  c.addBox(2, 3, 10, 3, 5, 11, wroughtIron, SLOT_METAL, 'cabinet_riveted_hinge');
  c.addBox(21, 3, 10, 22, 5, 11, wroughtIron, SLOT_METAL, 'cabinet_riveted_hinge');

  // 4 full-height outer carved posts + upper diagonal fretwork braces (y = 8..32)
  c.addBox(1, 8, 2, 3, 32, 4, rosewoodDark, SLOT_WOOD, 'curio_post');
  c.addBox(21, 8, 2, 23, 32, 4, rosewoodDark, SLOT_WOOD, 'curio_post');
  c.addBox(1, 8, 8, 3, 32, 10, rosewoodDark, SLOT_WOOD, 'curio_post');
  c.addBox(21, 8, 8, 23, 32, 10, rosewoodDark, SLOT_WOOD, 'curio_post');
  c.addDiagonalKneeBracesX(6, 42, 62, 16, 19, 4, rosewoodLight, SLOT_WOOD, 'fretwork_corner_brace');

  // Asymmetric staggered curio shelves (Bogujia lattice)
  c.addBox(2, 13, 2, 15, 14, 10, rosewoodMid, SLOT_WOOD, 'curio_shelf');
  c.addBox(10, 18, 2, 22, 19, 10, rosewoodMid, SLOT_WOOD, 'curio_shelf');
  c.addBox(2, 23, 2, 14, 24, 10, rosewoodMid, SLOT_WOOD, 'curio_shelf');
  c.addBox(9, 27, 2, 22, 28, 10, rosewoodMid, SLOT_WOOD, 'curio_shelf');
  c.addBox(1, 31, 2, 23, 32, 10, rosewoodDark, SLOT_WOOD, 'top_beam');

  // Staggered vertical compartment dividers seated flush from rear to front
  c.addBox(14, 8, 2, 15, 13, 10, rosewoodMid, SLOT_WOOD, 'curio_divider');
  c.addBox(10, 14, 2, 11, 18, 10, rosewoodMid, SLOT_WOOD, 'curio_divider');
  c.addBox(13, 19, 2, 14, 23, 10, rosewoodMid, SLOT_WOOD, 'curio_divider');
  c.addBox(9, 24, 2, 10, 27, 10, rosewoodMid, SLOT_WOOD, 'curio_divider');

  // Top carved fretwork crest & brass corner brackets
  c.addBox(3, 32, 3, 21, 34, 4, rosewoodLight, SLOT_WOOD, 'fretwork_crest');
  c.addBox(3, 30, 9, 5, 31, 10, brass, SLOT_METAL, 'fret_bracket');
  c.addBox(19, 30, 9, 21, 31, 10, brass, SLOT_METAL, 'fret_bracket');

  // Displayed curios: staggered bound classics row, stepped celadon vase, lacquer casket, brass astrolabe, jade tablet
  c.addStaggeredBookRow(9, 16, 9, 23, 16, [lacquerRed, indigoTome, parchment], brass, 'antique_scroll_bundle');
  c.addBox(17, 8, 5, 20, 12, 8, celadon, SLOT_WOOD, 'celadon_vase_body');
  c.addBox(18, 12, 6, 19, 14, 7, celadon, SLOT_WOOD, 'celadon_vase_neck');
  c.addBox(4, 14, 5, 8.5, 16.5, 8, lacquerRed, SLOT_WOOD, 'lacquer_casket');
  c.addBox(16, 19, 5, 19, 20, 8, brass, SLOT_METAL, 'astrolabe_base');
  c.addBox(17, 20, 5, 18, 23.5, 8, brass, SLOT_METAL, 'astrolabe_frame');
  c.addBox(4, 24, 5, 7, 28, 7, celadon, SLOT_WOOD, 'jade_tablet');
  c.addBox(13, 28, 5, 16, 31, 8, brass, SLOT_METAL, 'gilded_censer');

  return c;
}

/**
 * 4. c1_furn_apothecary_herb_drawer_cabinet (2x1, display_shelf, 24x33x12 -> 1.44m x 1.98m x 0.72m)
 */
export function buildApothecaryHerbDrawerCabinetRecipe() {
  const c = createVoxelBoxCollector(24, 33, 12);
  const camphorDark = 0x4c3422;
  const camphorMid = 0x6e4b31;
  const drawerFace = 0x875e3e;
  const glassTint = 0x9dc2bd;
  const amberBottle = 0xc77d32;
  const emeraldTincture = 0x3b8f6e;
  const stoneMortar = 0x6e7378;
  const brass = 0xd1a34b;
  const wroughtIron = 0x3a4048;

  // Grounded runner feet & base rail (y = 0..2)
  c.addBox(1, 0, 1, 4, 2, 10, camphorDark, SLOT_WOOD, 'cabinet_foot');
  c.addBox(20, 0, 1, 23, 2, 10, camphorDark, SLOT_WOOD, 'cabinet_foot');
  c.addBox(4, 1, 1, 20, 2, 10, camphorDark, SLOT_WOOD, 'cabinet_base_rail');

  // Lower herb drawer chest carcass (y = 2..16) with 3x2 framed drawers & 3D brass label pulls
  c.addBox(1, 2, 1, 23, 16, 10, camphorMid, SLOT_WOOD, 'drawer_carcass');
  const colStartsFine = [5, 18, 31];
  const rowStartsFine = [7, 19];
  for (let r = 0; r < rowStartsFine.length; r += 1) {
    const fy = rowStartsFine[r];
    for (let col = 0; col < colStartsFine.length; col += 1) {
      const fx = colStartsFine[col];
      c.addDrawerFrontWithPull(fx, fy, fx + 12, fy + 9, 20, 1, drawerFace, camphorDark, brass, null, 'drawer_pull_label');
    }
  }

  // Chamfered waist preparation ledge + stone mortar, angled brass pestle & dosing tray (y = 16..21)
  c.addChamferedSlab(0, 16, 1, 24, 17.5, 12, camphorDark, drawerFace, SLOT_WOOD, 'waist_ledge');
  c.addBox(19, 17.5, 9, 22, 19.5, 11.5, stoneMortar, SLOT_WOOD, 'herb_mortar');
  c.addBox(20, 19.5, 10, 21, 21.5, 11, brass, SLOT_METAL, 'brass_pestle');
  c.addBox(3, 17.5, 9.5, 6.5, 18.5, 11.5, brass, SLOT_METAL, 'herb_dosing_tray');

  // Upper glazed apothecary hutch with diagonal brackets, iron hinges & chamfered crown cornice (y = 17.5..33)
  c.addBox(1, 17.5, 1, 23, 31, 3, camphorDark, SLOT_WOOD, 'hutch_backboard');
  c.addBox(1, 17.5, 3, 3, 31, 9, camphorMid, SLOT_WOOD, 'hutch_side_stile');
  c.addBox(21, 17.5, 3, 23, 31, 9, camphorMid, SLOT_WOOD, 'hutch_side_stile');
  c.addBox(3, 24, 3, 21, 25, 8, camphorMid, SLOT_WOOD, 'hutch_shelf');
  c.addDiagonalKneeBracesX(6, 42, 62, 14, 16, 3, camphorDark, SLOT_WOOD, 'hutch_cornice_brace');

  c.addBox(11.5, 17.5, 8, 12.5, 31, 9, camphorDark, SLOT_WOOD, 'glazed_mullion');
  c.addBox(3, 18, 8, 11.5, 30.5, 8.5, glassTint, SLOT_WOOD, 'glazed_pane');
  c.addBox(12.5, 18, 8, 21, 30.5, 8.5, glassTint, SLOT_WOOD, 'glazed_pane');
  c.addBox(2, 20, 9, 3, 22, 9.5, wroughtIron, SLOT_METAL, 'hutch_riveted_hinge');
  c.addBox(21, 20, 9, 22, 22, 9.5, wroughtIron, SLOT_METAL, 'hutch_riveted_hinge');
  c.addChamferedSlab(0, 31, 1, 24, 33, 10, camphorDark, camphorMid, SLOT_WOOD, 'hutch_cornice');

  // Stoppered tincture flasks inside hutch
  c.addBox(5, 17.5, 4, 7, 21.5, 6, amberBottle, SLOT_METAL, 'tincture_jar');
  c.addBox(8.5, 17.5, 4, 10.5, 22.5, 6, emeraldTincture, SLOT_METAL, 'emerald_tincture_jar');
  c.addBox(15, 17.5, 4, 17, 21.5, 6, amberBottle, SLOT_METAL, 'tincture_jar');
  c.addBox(6, 25, 4, 8, 29, 6, emeraldTincture, SLOT_METAL, 'emerald_tincture_jar');
  c.addBox(15.5, 25, 4, 17.5, 29.5, 6, amberBottle, SLOT_METAL, 'tincture_jar');

  return c;
}

/**
 * 5. c1_furn_dwarven_bellows_forge_anvil (2x2, workbench_anvil, 24x21x24 -> 1.44m x 1.26m x 1.44m)
 */
export function buildDwarvenBellowsForgeAnvilRecipe() {
  const c = createVoxelBoxCollector(24, 21, 24);
  const basalt = 0x484c54;
  const basaltCurb = 0x5c616b;
  const oakStump = 0x6b482e;
  const anvilBronzeSteel = 0x565c66;
  const brass = 0xc9963e;
  const leather = 0x7a4a30;
  const coalDark = 0x2b2929;
  const emberGlow = 0xf07826;
  const emberCore = 0xffbd42;
  const waterSlate = 0x4a6b78;

  // Grounded dressed basalt hearth floor pad + chamfered perimeter curb (y = 0..2)
  c.addBox(1, 0, 1, 23, 2, 23, basalt, SLOT_WOOD, 'basalt_hearth_pad');
  c.addBox(1, 1, 22, 23, 2, 23, basaltCurb, SLOT_WOOD, 'basalt_chamfer_curb');

  // Seasoned octagonal oak anvil stump + flush octagonal forged iron retaining hoops & brass rivet clasp
  c.addSteppedOctagonalPrismAlongY(2, 10, 15, 15, 4, oakStump, SLOT_WOOD, 'anvil_oak_stump');
  c.addSteppedOctagonalPrismAlongY(3, 4, 15, 15, 4, anvilBronzeSteel, SLOT_METAL, 'stump_iron_hoop');
  c.addSteppedOctagonalPrismAlongY(8, 9, 15, 15, 4, anvilBronzeSteel, SLOT_METAL, 'stump_iron_hoop');
  c.addBox(14, 8, 19, 16, 9, 19.5, brass, SLOT_METAL, 'hoop_rivet_clasp');

  // Stepped dwarven anvil: splayed feet, waist, working face, hardy heel, 3-step tapered anvil horn
  c.addBox(11, 10, 12, 19, 12, 18, anvilBronzeSteel, SLOT_METAL, 'anvil_base');
  c.addBox(12.5, 12, 13, 17.5, 14, 17, anvilBronzeSteel, SLOT_METAL, 'anvil_waist');
  c.addBox(10, 14, 12, 19, 17, 18, anvilBronzeSteel, SLOT_METAL, 'anvil_face');
  c.addBox(8, 15, 13, 10, 17, 17, brass, SLOT_METAL, 'anvil_hardy_heel');
  c.addBox(19, 14.5, 13, 21, 17, 17, brass, SLOT_METAL, 'anvil_horn_step1');
  c.addBox(21, 15, 14, 23, 17, 16, brass, SLOT_METAL, 'anvil_horn_step2');
  c.addBox(23, 15.5, 14.5, 24, 16.5, 15.5, brass, SLOT_METAL, 'anvil_horn_tip');

  // Forging hammer & glowing heated billet atop anvil face
  c.addBox(13, 17, 15, 17.5, 18, 16, oakStump, SLOT_WOOD, 'hammer_haft');
  c.addBox(12, 17, 14, 14, 19, 17, anvilBronzeSteel, SLOT_METAL, 'hammer_head');
  c.addBox(15.5, 17, 12.5, 19, 18, 14, emberGlow, SLOT_METAL, 'heated_iron_billet');

  // Stone coal forge pan, rear hood & glowing hearth embers (peaking at y = 21 -> 1.26m)
  c.addBox(12, 2, 2, 22, 11, 10, basalt, SLOT_WOOD, 'forge_masonry_pan');
  c.addBox(13, 11, 3, 21, 12, 9, coalDark, SLOT_WOOD, 'forge_coal_bed');
  c.addBox(14, 12, 4, 20, 13, 8, emberGlow, SLOT_METAL, 'forge_embers');
  c.addBox(16, 13, 5, 18, 14, 7, emberCore, SLOT_METAL, 'forge_ember_core');
  c.addBox(12, 11, 2, 22, 17, 3.5, basalt, SLOT_WOOD, 'forge_fireback');
  c.addBox(13, 17, 2, 21, 19, 5, basaltCurb, SLOT_WOOD, 'forge_smoke_brow');

  // Twin-chamber dwarven bellows on mortised timber stand with diagonal knee braces & brass tuyere
  c.addBox(2, 2, 2, 4, 10, 10, oakStump, SLOT_WOOD, 'bellows_post');
  c.addDiagonalKneeBracesX(8, 20, 18, 6, 16, 3, oakStump, SLOT_WOOD, 'bellows_frame_brace');
  c.addBox(2, 9, 2, 10, 10, 10, oakStump, SLOT_WOOD, 'bellows_cradle');
  c.addBox(3, 10, 3, 10, 13, 9, leather, SLOT_WOOD, 'bellows_lower_chamber');
  c.addBox(3, 13, 3, 9.5, 14, 9, oakStump, SLOT_WOOD, 'bellows_center_board');
  c.addBox(3, 14, 3, 9.5, 17, 9, leather, SLOT_WOOD, 'bellows_upper_chamber');
  c.addBox(3, 17, 3, 10, 18, 9, oakStump, SLOT_WOOD, 'bellows_top_paddle');
  c.addBox(2, 17, 5, 3, 18, 7, anvilBronzeSteel, SLOT_METAL, 'bellows_riveted_hinge');
  c.addBox(10, 11, 5, 13, 13, 7, brass, SLOT_METAL, 'brass_tuyere_nozzle');

  // Oak slack-water quench trough with iron hoop & resting smithing tongs
  c.addBox(2, 2, 13, 8, 9, 21, oakStump, SLOT_WOOD, 'quench_tub');
  c.addBox(3, 8.5, 14, 7, 9.5, 20, waterSlate, SLOT_WOOD, 'quench_water');
  c.addBox(2, 5, 13, 8, 6, 21, anvilBronzeSteel, SLOT_METAL, 'tub_hoop');
  c.addBox(7, 9, 16, 10.5, 10, 17.5, anvilBronzeSteel, SLOT_METAL, 'smithing_tongs');

  return c;
}

/**
 * 6. c1_furn_clockwork_alchemical_workbench (2x1, workbench_anvil, 24x24x12 -> 1.44m x 1.44m x 0.72m)
 */
export function buildClockworkAlchemicalWorkbenchRecipe() {
  const c = createVoxelBoxCollector(24, 24, 12);
  const walnutDark = 0x4a3222;
  const walnutMid = 0x694730;
  const walnutLight = 0x855c3f;
  const slateTop = 0x3e464f;
  const redCopper = 0xb86f40;
  const brass = 0xd4a448;
  const iron = 0x3a4048;
  const spiritFlame = 0x63d2ff;
  const emeraldVial = 0x4ea885;
  const rubyVial = 0xc93b4b;
  const parchment = 0xe8ddc2;

  // 4 brass-shod walnut legs (y = 0..14)
  c.addBox(1, 0, 1, 3, 2, 3, brass, SLOT_METAL, 'leg_brass_ferrule');
  c.addBox(21, 0, 1, 23, 2, 3, brass, SLOT_METAL, 'leg_brass_ferrule');
  c.addBox(1, 0, 9, 3, 2, 11, brass, SLOT_METAL, 'leg_brass_ferrule');
  c.addBox(21, 0, 9, 23, 2, 11, brass, SLOT_METAL, 'leg_brass_ferrule');

  c.addBox(1, 2, 1, 3, 14, 3, walnutDark, SLOT_WOOD, 'bench_leg');
  c.addBox(21, 2, 1, 23, 14, 3, walnutDark, SLOT_WOOD, 'bench_leg');
  c.addBox(1, 2, 9, 3, 14, 11, walnutDark, SLOT_WOOD, 'bench_leg');
  c.addBox(21, 2, 9, 23, 14, 11, walnutDark, SLOT_WOOD, 'bench_leg');

  // Lower stretcher shelf, diagonal knee braces & brass-strapped reagent crate
  c.addBox(2, 3, 2, 22, 4, 10, walnutMid, SLOT_WOOD, 'lower_stretcher_shelf');
  c.addDiagonalKneeBracesX(6, 42, 22, 18, 21, 4, walnutDark, SLOT_WOOD, 'bench_knee_brace');
  c.addBox(5, 4, 3, 11, 8, 9, walnutDark, SLOT_WOOD, 'reagent_crate');
  c.addBox(5, 6, 3, 11, 6.5, 9.5, brass, SLOT_METAL, 'crate_hinged_strap');

  // Under-top apron with twin instrument drawers & 3D U-loop brass pulls (y = 11..14)
  c.addBox(3, 11, 2, 21, 14, 10, walnutMid, SLOT_WOOD, 'bench_apron');
  c.addDrawerFrontWithPull(8, 22, 22, 28, 20, 1, walnutLight, walnutDark, brass, iron, 'drawer_handle');
  c.addDrawerFrontWithPull(26, 22, 40, 28, 20, 1, walnutLight, walnutDark, brass, iron, 'drawer_handle');

  // Chamfered walnut-framed dark slate chemical tabletop (y = 14..16)
  c.addChamferedSlab(0, 14, 0, 24, 16, 12, walnutMid, slateTop, SLOT_WOOD, 'tabletop_frame');

  // Spirit burner & stepped red-copper alembic distillation apparatus (reaching y = 24 -> 1.44m)
  c.addBox(4, 16, 4, 8, 17, 8, brass, SLOT_METAL, 'spirit_brazier');
  c.addBox(5, 17, 5, 7, 18, 7, spiritFlame, SLOT_METAL, 'spirit_flame');
  c.addSteppedOctagonalPrismAlongY(18, 21.5, 6, 6, 2, redCopper, SLOT_METAL, 'alembic_boiler');
  c.addBox(5, 21, 5, 7, 23, 7, redCopper, SLOT_METAL, 'alembic_cap');
  c.addBox(7, 22, 5.5, 12, 23, 6.5, brass, SLOT_METAL, 'vapor_bridge');
  c.addSteppedOctagonalPrismAlongY(18, 22.5, 12.5, 5.5, 1.5, redCopper, SLOT_METAL, 'condenser_column');
  c.addBox(11.5, 16, 7, 14, 18.5, 10, emeraldVial, SLOT_METAL, 'receiving_flask');

  // Open formula notebook on front-left slate edge
  c.addBox(2, 16, 8.5, 7, 16.5, 11, walnutDark, SLOT_WOOD, 'notes_cover');
  c.addBox(2.5, 16.5, 8.5, 6.5, 17, 10.5, parchment, SLOT_WOOD, 'alchemical_notes');

  // Clockwork gear regulator stanchion
  c.addBox(15.5, 16, 2, 16.5, 23, 3, brass, SLOT_METAL, 'clockwork_post');
  c.addBox(14.5, 19.5, 3, 17.5, 22.5, 3.5, brass, SLOT_METAL, 'stepped_gear_wheel');
  c.addBox(16.5, 17.5, 3, 18.5, 19.5, 3.5, redCopper, SLOT_METAL, 'pinion_gear');

  // Graduated multi-color vial rack
  c.addBox(18.5, 16, 5, 23, 18, 9, walnutDark, SLOT_WOOD, 'vial_rack');
  c.addBox(19, 18, 6, 20, 20.5, 7, emeraldVial, SLOT_METAL, 'reagent_vial');
  c.addBox(20.5, 18, 7, 21.5, 21, 8, rubyVial, SLOT_METAL, 'ruby_reagent_vial');
  c.addBox(21.5, 18, 5.5, 22.5, 20.5, 6.5, spiritFlame, SLOT_METAL, 'reagent_vial');

  return c;
}

/**
 * 7. c1_furn_masonry_copperpot_cooking_hearth (2x2, cooking_hearth, 24x38x24 -> 1.44m x 2.28m x 1.44m)
 */
export function buildMasonryCopperpotCookingHearthRecipe() {
  const c = createVoxelBoxCollector(24, 38, 24);
  const bluestoneDark = 0x475159;
  const bluestoneMid = 0x5b6770;
  const bluestoneLight = 0x717f8a;
  const butcherOak = 0x875d3b;
  const copperPot = 0xc26d3d;
  const brass = 0xd6a74c;
  const castIron = 0x33373d;
  const emberGlow = 0xf27927;
  const emberBright = 0xffc64d;
  const stewBroth = 0xc9934b;
  const ceramicSalt = 0xe6dfd3;

  // Grounded bluestone hearth plinth & stove masonry block (y = 0..13)
  c.addBox(1, 0, 1, 23, 3, 23, bluestoneDark, SLOT_WOOD, 'hearth_plinth');
  c.addBox(2, 3, 2, 17, 13, 19, bluestoneMid, SLOT_WOOD, 'stove_masonry');
  c.addBox(17, 3, 2, 22, 13, 19, bluestoneDark, SLOT_WOOD, 'side_counter_base');

  // Firebox recess, riveted iron ash-door hinge & glowing ember bed on +Z front
  c.addBox(6, 3, 14, 13, 4, 20, castIron, SLOT_METAL, 'ash_lip');
  c.addBox(5, 5, 18.5, 6, 9, 20, castIron, SLOT_METAL, 'firebox_riveted_hinge');
  c.addBox(7, 4, 13, 12, 6, 18, emberGlow, SLOT_METAL, 'hearth_embers');
  c.addBox(8, 6, 14, 11, 7.5, 17, emberBright, SLOT_METAL, 'hearth_ember_core');

  // Cast-iron stove top plate
  c.addBox(4, 13, 5, 15, 14, 16, castIron, SLOT_METAL, 'cast_iron_stove_plate');

  // Fine stepped octagonal hammered copper cauldron with twin brass handles & simmering lid
  c.addSteppedOctagonalPrismAlongY(14, 20, 9.5, 10.5, 4, copperPot, SLOT_METAL, 'octagonal_copper_pot');
  c.addBox(4.5, 17.5, 9.5, 6, 19, 11.5, brass, SLOT_METAL, 'pot_handle_left');
  c.addBox(13, 17.5, 9.5, 14.5, 19, 11.5, brass, SLOT_METAL, 'pot_handle_right');
  c.addBox(7, 19.5, 8, 12, 20.5, 13, stewBroth, SLOT_WOOD, 'simmering_stew');
  c.addSteppedOctagonalPrismAlongY(20, 21, 9.5, 10.5, 3.5, copperPot, SLOT_METAL, 'copper_pot_lid');
  c.addBox(9, 21, 10, 10, 22, 11, brass, SLOT_METAL, 'lid_knob');

  // Side chamfered butcher-block prep surface, cutlery drawer with brass pull, iron cleaver & ceramic salt crock
  c.addDrawerFrontWithPull(35, 18, 43, 24, 38, 1, butcherOak, bluestoneDark, brass, castIron, 'cutlery_drawer_pull');
  c.addChamferedSlab(17, 13, 2, 23, 15, 19, bluestoneDark, butcherOak, SLOT_WOOD, 'butcher_block');
  c.addBox(19, 15, 10, 21, 15.5, 14, castIron, SLOT_METAL, 'cleaver_blade');
  c.addBox(19.5, 15, 14, 20.5, 15.5, 16.5, butcherOak, SLOT_WOOD, 'cleaver_handle');
  c.addSteppedOctagonalPrismAlongY(15, 18, 20, 6, 1.5, ceramicSalt, SLOT_WOOD, 'ceramic_salt_crock');

  // Rear stone flue backwall & corbeled hood support brackets (y = 13..25)
  c.addBox(2, 13, 2, 22, 25, 5, bluestoneDark, SLOT_WOOD, 'hearth_backwall');
  c.addBox(2, 13, 5, 4, 25, 8, bluestoneMid, SLOT_WOOD, 'hood_pier_left');
  c.addBox(20, 13, 5, 22, 25, 8, bluestoneMid, SLOT_WOOD, 'hood_pier_right');
  c.addDiagonalKneeBracesZ(16, 36, 50, 4, 8, 5, bluestoneLight, SLOT_WOOD, 'hood_corbel_left');
  c.addDiagonalKneeBracesZ(16, 36, 50, 40, 44, 5, bluestoneLight, SLOT_WOOD, 'hood_corbel_right');

  // 4-tier corbeled stepped bluestone smoke hood & chimney flue (y = 25..38)
  c.addBox(1, 25, 1, 23, 27, 19, bluestoneLight, SLOT_WOOD, 'smoke_hood_rim');
  c.addBox(2, 25.5, 19, 22, 26.5, 19.5, brass, SLOT_METAL, 'hood_brass_utensil_rail');
  c.addBox(3, 27, 2, 21, 30, 16, bluestoneMid, SLOT_WOOD, 'smoke_hood_step1');
  c.addBox(5, 30, 2, 19, 33, 13, bluestoneMid, SLOT_WOOD, 'smoke_hood_step2');
  c.addBox(7, 33, 2, 17, 36, 10, bluestoneDark, SLOT_WOOD, 'smoke_hood_step3');
  c.addBox(8, 36, 2, 16, 38, 8, bluestoneDark, SLOT_WOOD, 'chimney_flue_neck');

  return c;
}

/**
 * 8. c1_furn_roasting_spit_tavern_hearth (3x2, cooking_hearth, 36x42x24 -> 2.16m x 2.52m x 1.44m)
 */
export function buildRoastingSpitTavernHearthRecipe() {
  const c = createVoxelBoxCollector(36, 42, 24);
  const ashlarDark = 0x4d5259;
  const ashlarMid = 0x646a73;
  const ashlarQuoin = 0x7b828c;
  const mantelOak = 0x6b462b;
  const mantelTrim = 0x875a38;
  const roastMeat = 0x9c4d2d;
  const roastGlaze = 0xb86335;
  const wroughtIron = 0x32363d;
  const brass = 0xcfa046;
  const emberRed = 0xeb6b21;
  const emberGold = 0xffc247;

  // Wide flagstone hearth apron (y = 0..2)
  c.addBox(1, 0, 1, 35, 2, 23, ashlarDark, SLOT_WOOD, 'flagstone_apron');

  // Fireback wall & massive flanking stone jamb piers with stepped corbels (y = 2..22)
  c.addBox(2, 2, 2, 34, 22, 6, ashlarDark, SLOT_WOOD, 'fireback_masonry');
  c.addBox(2, 2, 6, 8, 22, 16, ashlarMid, SLOT_WOOD, 'jamb_pier_left');
  c.addBox(28, 2, 6, 34, 22, 16, ashlarMid, SLOT_WOOD, 'jamb_pier_right');
  c.addBox(2, 18, 16, 8, 22, 18, ashlarQuoin, SLOT_WOOD, 'mantel_corbel_left');
  c.addBox(28, 18, 16, 34, 22, 18, ashlarQuoin, SLOT_WOOD, 'mantel_corbel_right');
  c.addDiagonalKneeBracesX(16, 56, 44, 12, 30, 5, ashlarQuoin, SLOT_WOOD, 'arch_spandrel_corbel');

  // Split firewood logs & glowing charcoal ember bed inside hearth
  c.addBox(10, 2, 7, 26, 4, 13, emberRed, SLOT_METAL, 'charcoal_ember_bed');
  c.addBox(12, 4, 8, 24, 5, 11, mantelOak, SLOT_WOOD, 'split_firewood_log');
  c.addBox(14, 4, 9, 22, 6, 12, emberGold, SLOT_METAL, 'hearth_flame_core');
  c.addBox(17, 6, 9.5, 19, 8.5, 11.5, emberGold, SLOT_METAL, 'hearth_flame_tip');

  // Brass basting drip pan & resting basting ladle below roast
  c.addBox(13, 2, 14, 23, 3, 19, brass, SLOT_METAL, 'basting_drip_pan');
  c.addBox(23, 2, 17, 25.5, 3, 18.5, brass, SLOT_METAL, 'basting_ladle');

  // Wrought-iron spit standards, splayed feet, horizontal spit rod & hand-crank wheel
  c.addBox(9, 2, 14, 11, 3, 18, wroughtIron, SLOT_METAL, 'spit_foot_left');
  c.addBox(25, 2, 14, 27, 3, 18, wroughtIron, SLOT_METAL, 'spit_foot_right');
  c.addBox(9.5, 3, 15.5, 10.5, 12, 16.5, wroughtIron, SLOT_METAL, 'spit_upright_left');
  c.addBox(25.5, 3, 15.5, 26.5, 12, 16.5, wroughtIron, SLOT_METAL, 'spit_upright_right');
  c.addBox(8.5, 10.5, 15.5, 29, 11.5, 16.5, wroughtIron, SLOT_METAL, 'roasting_spit_bar');
  c.addBox(29, 8.5, 14, 29.5, 13.5, 18, wroughtIron, SLOT_METAL, 'spit_crank_wheel');
  c.addBox(29.5, 10.5, 17, 31.5, 11.5, 18, brass, SLOT_METAL, 'spit_crank_handle');

  // Fine octagonal glazed roast haunch skewered on spit
  c.addSteppedOctagonalPrismAlongX(14, 22, 11, 16, 2.5, roastGlaze, SLOT_WOOD, 'roast_haunch_crust');
  c.addBox(13, 10.5, 15.5, 14, 11.5, 16.5, roastMeat, SLOT_WOOD, 'roast_haunch_core');

  // Heavy lintel arch & chamfered carved oak mantel shelf with brass tankards & spice jar (y = 22..29)
  c.addBox(2, 22, 2, 34, 24, 16, ashlarQuoin, SLOT_WOOD, 'stone_lintel');
  c.addChamferedSlab(1, 24, 5, 35, 26, 19, mantelOak, mantelTrim, SLOT_WOOD, 'oak_mantel_shelf');
  c.addBox(6, 26, 14, 8, 29, 16, brass, SLOT_METAL, 'mantel_tankard_left');
  c.addBox(17, 26, 15, 19, 29, 17, roastGlaze, SLOT_WOOD, 'mantel_spice_crock');
  c.addBox(28, 26, 14, 30, 29, 16, brass, SLOT_METAL, 'mantel_tankard_right');

  // Stepped ashlar chimney breast rising cleanly to y = 42 (2.52m)
  c.addBox(4, 26, 2, 32, 31, 14, ashlarMid, SLOT_WOOD, 'chimney_breast_tier1');
  c.addBox(7, 31, 2, 29, 36, 12, ashlarMid, SLOT_WOOD, 'chimney_breast_tier2');
  c.addBox(10, 36, 2, 26, 40, 10, ashlarDark, SLOT_WOOD, 'chimney_breast_tier3');
  c.addBox(9, 40, 2, 27, 42, 11, ashlarQuoin, SLOT_WOOD, 'chimney_crown_collar');

  return c;
}

/**
 * 9. c1_furn_morningstar_canopy_four_poster_bed (2x3, bed_rest, 24x39x36 -> 1.44m x 2.34m x 2.16m)
 */
export function buildMorningstarCanopyFourPosterBedRecipe() {
  const c = createVoxelBoxCollector(24, 39, 36);
  const oakDark = 0x4c3320;
  const oakCarved = 0x6b482e;
  const oakPanel = 0x855a3a;
  const linenCream = 0xe8dfc8;
  const brocadeBurgundy = 0x7d3238;
  const curtainDusk = 0x662930;
  const goldTrim = 0xd6a84b;
  const wroughtIron = 0x3b4048;

  // 4 grounded carved post plinths & tall stepped bedposts + gilded finials (y = 0..39)
  c.addBox(1, 0, 1, 3.5, 3, 3.5, oakDark, SLOT_WOOD, 'post_plinth');
  c.addBox(20.5, 0, 1, 23, 3, 3.5, oakDark, SLOT_WOOD, 'post_plinth');
  c.addBox(1, 0, 32.5, 3.5, 3, 35, oakDark, SLOT_WOOD, 'post_plinth');
  c.addBox(20.5, 0, 32.5, 23, 3, 35, oakDark, SLOT_WOOD, 'post_plinth');

  c.addBox(1.5, 3, 1.5, 3, 36, 3, oakDark, SLOT_WOOD, 'canopy_post');
  c.addBox(21, 3, 1.5, 22.5, 36, 3, oakDark, SLOT_WOOD, 'canopy_post');
  c.addBox(1.5, 3, 33, 3, 36, 34.5, oakDark, SLOT_WOOD, 'canopy_post');
  c.addBox(21, 3, 33, 22.5, 36, 34.5, oakDark, SLOT_WOOD, 'canopy_post');

  c.addBox(1.5, 36, 1.5, 3, 39, 3, goldTrim, SLOT_METAL, 'post_finial');
  c.addBox(21, 36, 1.5, 22.5, 39, 3, goldTrim, SLOT_METAL, 'post_finial');
  c.addBox(1.5, 36, 33, 3, 39, 34.5, goldTrim, SLOT_METAL, 'post_finial');
  c.addBox(21, 36, 33, 22.5, 39, 34.5, goldTrim, SLOT_METAL, 'post_finial');

  // Bedstead side rails, under-bed trundle drawer with brass pull, headboard & footboard
  c.addBox(2, 5, 2.5, 22, 9, 33.5, oakCarved, SLOT_WOOD, 'bedstead_box_frame');
  c.addBox(22, 5.5, 14, 22.5, 8.5, 23, oakPanel, SLOT_WOOD, 'underbed_trundle_drawer');
  c.addBox(22.5, 6.5, 18, 23, 7.5, 20, goldTrim, SLOT_METAL, 'trundle_brass_pull');
  c.addBox(3, 7, 33.5, 5, 8.5, 34.5, wroughtIron, SLOT_METAL, 'footboard_riveted_bracket');
  c.addBox(19, 7, 33.5, 21, 8.5, 34.5, wroughtIron, SLOT_METAL, 'footboard_riveted_bracket');

  c.addBox(3, 9, 2, 21, 20, 3.5, oakCarved, SLOT_WOOD, 'carved_headboard');
  c.addBox(6, 20, 2, 18, 23, 3.5, oakDark, SLOT_WOOD, 'headboard_arch_crest');
  c.addBox(10, 14, 3.5, 14, 18, 4.5, goldTrim, SLOT_METAL, 'morningstar_sun_medallion');
  c.addBox(3, 9, 32.5, 21, 14, 34, oakCarved, SLOT_WOOD, 'panelled_footboard');
  c.addBox(6, 10, 34, 18, 13, 34.5, oakPanel, SLOT_WOOD, 'footboard_relief_panel');

  // Thick linen mattress, twin plumped pillows & folded gold-trimmed burgundy brocade duvet
  c.addBox(3, 9, 3.5, 21, 12, 32.5, linenCream, SLOT_WOOD, 'linen_mattress');
  c.addBox(4, 12, 4.5, 11, 14, 9.5, linenCream, SLOT_WOOD, 'bolster_pillow_left');
  c.addBox(13, 12, 4.5, 20, 14, 9.5, linenCream, SLOT_WOOD, 'bolster_pillow_right');
  c.addBox(3, 12, 12, 21, 13.5, 32.5, brocadeBurgundy, SLOT_WOOD, 'brocade_duvet');
  c.addBox(3, 12, 12, 21, 14, 13.5, goldTrim, SLOT_METAL, 'duvet_gold_fold');

  // Unified tester canopy frame, diagonal corner braces & brocade ceiling (y = 33..36)
  c.addBox(1.5, 34, 1.5, 22.5, 36, 34.5, oakDark, SLOT_WOOD, 'canopy_tester_beam');
  c.addBox(3, 35, 3, 21, 36.5, 33, brocadeBurgundy, SLOT_WOOD, 'canopy_ceiling_cloth');
  c.addDiagonalKneeBracesX(6, 42, 68, 3, 6, 4, oakCarved, SLOT_WOOD, 'tester_corner_brace');

  // Upper valances & gathered corner curtain drapes with brass tiebacks
  c.addBox(2.5, 31.5, 2.5, 21.5, 34, 3.5, curtainDusk, SLOT_WOOD, 'canopy_valance_north');
  c.addBox(2.5, 31.5, 32.5, 21.5, 34, 33.5, curtainDusk, SLOT_WOOD, 'canopy_valance_south');
  c.addBox(2, 31.5, 3.5, 3, 34, 32.5, curtainDusk, SLOT_WOOD, 'canopy_valance_west');
  c.addBox(21, 31.5, 3.5, 22, 34, 32.5, curtainDusk, SLOT_WOOD, 'canopy_valance_east');

  c.addBox(1.5, 13, 3, 3.5, 34, 6, curtainDusk, SLOT_WOOD, 'corner_curtain_drape');
  c.addBox(20.5, 13, 3, 22.5, 34, 6, curtainDusk, SLOT_WOOD, 'corner_curtain_drape');
  c.addBox(1.5, 13, 30, 3.5, 34, 33, curtainDusk, SLOT_WOOD, 'corner_curtain_drape');
  c.addBox(20.5, 13, 30, 22.5, 34, 33, curtainDusk, SLOT_WOOD, 'corner_curtain_drape');

  c.addBox(1.5, 18, 3, 3.5, 19, 6, goldTrim, SLOT_METAL, 'curtain_brass_tieback');
  c.addBox(20.5, 18, 3, 22.5, 19, 6, goldTrim, SLOT_METAL, 'curtain_brass_tieback');
  c.addBox(1.5, 18, 30, 3.5, 19, 33, goldTrim, SLOT_METAL, 'curtain_brass_tieback');
  c.addBox(20.5, 18, 30, 22.5, 19, 33, goldTrim, SLOT_METAL, 'curtain_brass_tieback');

  return c;
}

/**
 * 10. c1_furn_pine_traveler_bunk_bed (1x3, bed_rest, 14x34x36 -> 0.84m x 2.04m x 2.16m)
 */
export function buildPineTravelerBunkBedRecipe() {
  const c = createVoxelBoxCollector(14, 34, 36);
  const pineDark = 0x5c422c;
  const pineMid = 0x7d5b3c;
  const pineLight = 0x99734e;
  const mattressLinen = 0xdcd3be;
  const woolBlanket = 0x4b5866;
  const wroughtIron = 0x3d424a;
  const brass = 0xd4a448;
  const leatherPack = 0x874b2b;

  // 4 iron-shod grounded pine corner posts (y = 0..34)
  c.addBox(1, 0, 1, 3, 2, 3, wroughtIron, SLOT_METAL, 'iron_post_shoe');
  c.addBox(11, 0, 1, 13, 2, 3, wroughtIron, SLOT_METAL, 'iron_post_shoe');
  c.addBox(1, 0, 33, 3, 2, 35, wroughtIron, SLOT_METAL, 'iron_post_shoe');
  c.addBox(11, 0, 33, 13, 2, 35, wroughtIron, SLOT_METAL, 'iron_post_shoe');

  c.addBox(1, 2, 1, 3, 34, 3, pineDark, SLOT_WOOD, 'bunk_corner_post');
  c.addBox(11, 2, 1, 13, 34, 3, pineDark, SLOT_WOOD, 'bunk_corner_post');
  c.addBox(1, 2, 33, 3, 34, 35, pineDark, SLOT_WOOD, 'bunk_corner_post');
  c.addBox(11, 2, 33, 13, 34, 35, pineDark, SLOT_WOOD, 'bunk_corner_post');

  // Lower bunk deck, under-bunk gear drawer with brass pull, headboard, mattress & wool blanket
  c.addBox(1, 5, 2, 13, 7, 34, pineMid, SLOT_WOOD, 'lower_bunk_frame');
  c.addBox(3, 1.5, 13, 12, 5, 23, pineLight, SLOT_WOOD, 'underbunk_gear_drawer');
  c.addBox(12, 2.5, 17, 13, 3.5, 19, brass, SLOT_METAL, 'gear_drawer_pull');
  c.addBox(3, 7, 1.5, 11, 13, 3, pineLight, SLOT_WOOD, 'lower_headboard');
  c.addBox(3, 7, 33, 11, 11, 34.5, pineLight, SLOT_WOOD, 'lower_footboard');
  c.addBox(2, 7, 3, 12, 9, 33, mattressLinen, SLOT_WOOD, 'lower_mattress');
  c.addBox(3, 9, 4, 11, 11, 9, mattressLinen, SLOT_WOOD, 'lower_pillow');
  c.addBox(2, 9, 11, 12, 10, 33, woolBlanket, SLOT_WOOD, 'lower_wool_blanket');

  // Diagonal knee braces supporting upper bunk deck + riveted iron corner gussets
  c.addDiagonalKneeBracesZ(6, 66, 40, 2, 5, 4, pineDark, SLOT_WOOD, 'upper_bunk_brace_west');
  c.addBox(1, 20, 2, 13, 22, 34, pineMid, SLOT_WOOD, 'upper_bunk_frame');
  c.addBox(1, 19, 33, 3, 21, 35, wroughtIron, SLOT_METAL, 'riveted_bunk_gusset');
  c.addBox(11, 19, 33, 13, 21, 35, wroughtIron, SLOT_METAL, 'riveted_bunk_gusset');
  c.addBox(3, 22, 1.5, 11, 29, 3, pineLight, SLOT_WOOD, 'upper_headboard');
  c.addBox(3, 22, 33, 11, 27, 34.5, pineLight, SLOT_WOOD, 'upper_footboard');
  c.addBox(1, 26, 3, 2, 28, 33, pineDark, SLOT_WOOD, 'upper_guardrail_west');
  c.addBox(12, 26, 3, 13, 28, 24, pineDark, SLOT_WOOD, 'upper_guardrail_east');
  c.addBox(2, 22, 3, 12, 24, 33, mattressLinen, SLOT_WOOD, 'upper_mattress');
  c.addBox(3, 24, 4, 11, 26, 9, mattressLinen, SLOT_WOOD, 'upper_pillow');
  c.addBox(2, 24, 11, 12, 25, 33, woolBlanket, SLOT_WOOD, 'upper_wool_blanket');

  // Hanging traveler pouch on post peg (+Z footboard)
  c.addBox(5, 14, 34, 9, 19, 35.5, leatherPack, SLOT_WOOD, 'footboard_travel_satchel');
  c.addBox(6, 19, 33.5, 8, 22, 35, brass, SLOT_METAL, 'satchel_brass_hook');

  // Side boarding ladder (+X side, z = 25..32, grounded at y = 0)
  c.addBox(12.5, 0, 25, 14, 24, 26, pineDark, SLOT_WOOD, 'ladder_stile');
  c.addBox(12.5, 0, 31, 14, 24, 32, pineDark, SLOT_WOOD, 'ladder_stile');
  c.addBox(13, 4, 26, 14, 5, 31, pineLight, SLOT_WOOD, 'ladder_rung');
  c.addBox(13, 9, 26, 14, 10, 31, pineLight, SLOT_WOOD, 'ladder_rung');
  c.addBox(13, 14, 26, 14, 15, 31, pineLight, SLOT_WOOD, 'ladder_rung');
  c.addBox(13, 19, 26, 14, 20, 31, pineLight, SLOT_WOOD, 'ladder_rung');
  c.addBox(11.5, 21, 25, 14, 22, 32, wroughtIron, SLOT_METAL, 'ladder_iron_bracket');

  return c;
}

/**
 * 11. c1_furn_mithril_clasped_camphor_chest (2x1, storage_chest, 24x14x12 -> 1.44m x 0.84m x 0.72m)
 */
export function buildMithrilClaspedCamphorChestRecipe() {
  const c = createVoxelBoxCollector(24, 14, 12);
  const camphorDark = 0x593722;
  const camphorWarm = 0x805132;
  const camphorLid = 0x94603c;
  const wroughtIron = 0x3b4048;
  const brassStud = 0xd6a648;
  const mithrilSilver = 0xc8e2f5;
  const mithrilCore = 0x8ec5eb;
  const waxSeal = 0xa32c34;

  // 4 grounded moisture-proof bracket feet + chamfered base molding apron (y = 0..2)
  c.addBox(2, 0, 2, 5, 2, 5, camphorDark, SLOT_WOOD, 'chest_foot');
  c.addBox(19, 0, 2, 22, 2, 5, camphorDark, SLOT_WOOD, 'chest_foot');
  c.addBox(2, 0, 7, 5, 2, 10, camphorDark, SLOT_WOOD, 'chest_foot');
  c.addBox(19, 0, 7, 22, 2, 10, camphorDark, SLOT_WOOD, 'chest_foot');
  c.addBox(4, 1, 2, 20, 2, 10, camphorDark, SLOT_WOOD, 'chamfered_chest_base');

  // Dovetailed aromatic camphorwood chest box with front coffered panels (y = 2..9)
  c.addBox(2, 2, 2, 22, 9, 10, camphorWarm, SLOT_WOOD, 'camphor_chest_body');
  c.addBox(3.5, 3.5, 10, 9.5, 7.5, 10.5, camphorLid, SLOT_WOOD, 'chest_front_coffer');
  c.addBox(14.5, 3.5, 10, 20.5, 7.5, 10.5, camphorLid, SLOT_WOOD, 'chest_front_coffer');

  // Forged iron corner angle bindings & brass rivet studs
  c.addBox(1.5, 2, 1.5, 3, 9, 3, wroughtIron, SLOT_METAL, 'iron_corner_binding');
  c.addBox(21, 2, 1.5, 22.5, 9, 3, wroughtIron, SLOT_METAL, 'iron_corner_binding');
  c.addBox(1.5, 2, 9, 3, 9, 10.5, wroughtIron, SLOT_METAL, 'iron_corner_binding');
  c.addBox(21, 2, 9, 22.5, 9, 10.5, wroughtIron, SLOT_METAL, 'iron_corner_binding');
  c.addBox(2, 8, 10.5, 3, 9, 11, brassStud, SLOT_METAL, 'corner_brass_rivet');
  c.addBox(21, 8, 10.5, 22, 9, 11, brassStud, SLOT_METAL, 'corner_brass_rivet');

  // Rear forged-iron riveted lid hinges (-Z face)
  c.addBox(5, 7, 1, 6, 10, 2, wroughtIron, SLOT_METAL, 'rear_riveted_lid_hinge');
  c.addBox(18, 7, 1, 19, 10, 2, wroughtIron, SLOT_METAL, 'rear_riveted_lid_hinge');

  // Stepped vaulted coffer lid peaking at y = 14 (0.84m)
  c.addBox(1.5, 9, 1.5, 22.5, 11, 10.5, camphorLid, SLOT_WOOD, 'vaulted_lid_lower');
  c.addBox(2.5, 11, 2.5, 21.5, 12, 9.5, camphorLid, SLOT_WOOD, 'vaulted_lid_mid');
  c.addBox(4, 12, 3.5, 20, 13, 8.5, camphorWarm, SLOT_WOOD, 'vaulted_lid_crown');

  // Twin wrought-iron strapping bands over body & vaulted lid
  c.addBox(6, 2, 1, 7.5, 12.5, 11, wroughtIron, SLOT_METAL, 'iron_lid_strap');
  c.addBox(16.5, 2, 1, 18, 12.5, 11, wroughtIron, SLOT_METAL, 'iron_lid_strap');

  // 3D U-shaped side wrought-iron carry handles
  c.addFineBox(1, 11, 9, 4, 13, 15, wroughtIron, SLOT_METAL, 'side_carry_handle', true);
  c.addFineBox(0, 10, 9, 2, 12, 15, brassStud, SLOT_METAL, 'side_handle_bail', false);
  c.addFineBox(44, 11, 9, 47, 13, 15, wroughtIron, SLOT_METAL, 'side_carry_handle', true);
  c.addFineBox(46, 10, 9, 48, 12, 15, brassStud, SLOT_METAL, 'side_handle_bail', false);

  // Silver-blue clasp escutcheon lock plate, hasp & crimson wax customs tag
  c.addBox(10, 6, 10, 14, 10, 11, mithrilSilver, SLOT_METAL, 'mithril_escutcheon');
  c.addBox(11, 8, 11, 13, 11, 11.5, mithrilCore, SLOT_METAL, 'mithril_clasp_hasp');
  c.addBox(11, 6, 11, 13, 7, 12, mithrilSilver, SLOT_METAL, 'mithril_lock_bolt');
  c.addBox(14, 5, 10, 16, 7, 11, waxSeal, SLOT_WOOD, 'customs_wax_tag');

  return c;
}

/**
 * 12. c1_furn_octagonal_oak_ale_cask_rack (2x1, storage_chest, 24x18x12 -> 1.44m x 1.08m x 0.72m)
 */
export function buildOctagonalOakAleCaskRackRecipe() {
  const c = createVoxelBoxCollector(24, 18, 12);
  const cradleDark = 0x452d1c;
  const caskOak = 0x785032;
  const caskHead = 0x8f623e;
  const ironHoop = 0x3b4047;
  const copperRivet = 0xb86f3d;
  const brassTap = 0xd4a448;
  const pewterMug = 0x8a929a;

  // 4 grounded cellar trestle legs + mortised cross-stretcher & diagonal knee braces
  c.addBox(2, 0, 2, 4, 7, 4, cradleDark, SLOT_WOOD, 'rack_trestle_leg');
  c.addBox(20, 0, 2, 22, 7, 4, cradleDark, SLOT_WOOD, 'rack_trestle_leg');
  c.addBox(2, 0, 8, 4, 7, 10, cradleDark, SLOT_WOOD, 'rack_trestle_leg');
  c.addBox(20, 0, 8, 22, 7, 10, cradleDark, SLOT_WOOD, 'rack_trestle_leg');
  c.addDiagonalKneeBracesX(8, 40, 10, 16, 20, 3, cradleDark, SLOT_WOOD, 'cradle_knee_brace');

  c.addBox(1, 5, 2, 23, 7, 4, cradleDark, SLOT_WOOD, 'cradle_beam_rear');
  c.addBox(1, 5, 8, 23, 7, 10, cradleDark, SLOT_WOOD, 'cradle_beam_front');
  c.addBox(11, 2, 2, 13, 7, 10, cradleDark, SLOT_WOOD, 'center_trestle_brace');

  // Floor oak drip tray beneath spigots + pewter tasting mug (+Z front)
  c.addBox(4, 0, 10, 20, 2, 12, cradleDark, SLOT_WOOD, 'ale_drip_tray');
  c.addBox(11, 2, 10, 13, 4.5, 12, pewterMug, SLOT_METAL, 'cellar_tasting_mug');

  // Left & Right fine-stepped octagonal_cask barrels seated flush at y = 7 (peaking with bungs at y = 18 -> 1.08m)
  c.addSteppedOctagonalPrismAlongZ(1.5, 10, 6.5, 11, 4, caskOak, SLOT_WOOD, 'octagonal_cask');
  c.addBox(4.5, 9, 10, 8.5, 13, 10.5, caskHead, SLOT_WOOD, 'octagonal_cask_head');

  c.addSteppedOctagonalPrismAlongZ(1.5, 10, 17.5, 11, 4, caskOak, SLOT_WOOD, 'octagonal_cask');
  c.addBox(15.5, 9, 10, 19.5, 13, 10.5, caskHead, SLOT_WOOD, 'octagonal_cask_head');

  // Stepped forged iron barrel hoops, copper rivet studs & top wooden bung stoppers
  c.addSteppedOctagonalPrismAlongZ(2.5, 3.5, 6.5, 11, 4, ironHoop, SLOT_METAL, 'octagonal_cask_hoop');
  c.addSteppedOctagonalPrismAlongZ(8, 9, 6.5, 11, 4, ironHoop, SLOT_METAL, 'octagonal_cask_hoop');
  c.addSteppedOctagonalPrismAlongZ(2.5, 3.5, 17.5, 11, 4, ironHoop, SLOT_METAL, 'octagonal_cask_hoop');
  c.addSteppedOctagonalPrismAlongZ(8, 9, 17.5, 11, 4, ironHoop, SLOT_METAL, 'octagonal_cask_hoop');

  c.addBox(6, 14.5, 8, 7, 15.5, 9.5, copperRivet, SLOT_METAL, 'hoop_copper_rivet');
  c.addBox(17, 14.5, 8, 18, 15.5, 9.5, copperRivet, SLOT_METAL, 'hoop_copper_rivet');
  c.addBox(6, 15, 5, 7, 17, 6, caskHead, SLOT_WOOD, 'bung_stopper');
  c.addBox(17, 15, 5, 18, 17, 6, caskHead, SLOT_WOOD, 'bung_stopper');

  // Twin front brass spigot taps & T-handles (+Z face)
  c.addBox(6, 10, 10.5, 7, 11, 12, brassTap, SLOT_METAL, 'brass_spigot_tap');
  c.addBox(5, 11, 11, 8, 11.5, 12, brassTap, SLOT_METAL, 'spigot_t_handle');
  c.addBox(17, 10, 10.5, 18, 11, 12, brassTap, SLOT_METAL, 'brass_spigot_tap');
  c.addBox(16, 11, 11, 19, 11.5, 12, brassTap, SLOT_METAL, 'spigot_t_handle');

  return c;
}

/**
 * 13. c1_furn_trestle_feast_dining_table (3x2, dining_table, 36x18x24 -> 2.16m x 1.08m x 1.44m)
 */
export function buildTrestleFeastDiningTableRecipe() {
  const c = createVoxelBoxCollector(36, 18, 24);
  const oakDark = 0x4f3521;
  const oakMid = 0x734e31;
  const oakParquetA = 0x8f633f;
  const oakParquetB = 0xa3744d;
  const benchSeat = 0x805838;
  const brass = 0xd4a448;
  const candleWax = 0xf2ead5;
  const flameGlow = 0xffbd42;
  const pewter = 0x8a929a;
  const wineJug = 0x8c3034;

  // Twin H-frame grounded trestle floor skids, vertical posts, cross-stretcher & diagonal knee gussets
  c.addBox(5, 0, 7, 8, 2, 17, oakDark, SLOT_WOOD, 'trestle_floor_skid');
  c.addBox(28, 0, 7, 31, 2, 17, oakDark, SLOT_WOOD, 'trestle_floor_skid');
  c.addBox(6, 2, 9, 8, 12, 11, oakDark, SLOT_WOOD, 'trestle_post');
  c.addBox(6, 2, 13, 8, 12, 15, oakDark, SLOT_WOOD, 'trestle_post');
  c.addBox(28, 2, 9, 30, 12, 11, oakDark, SLOT_WOOD, 'trestle_post');
  c.addBox(28, 2, 13, 30, 12, 15, oakDark, SLOT_WOOD, 'trestle_post');
  c.addBox(6, 3.5, 9, 8, 6, 15, oakDark, SLOT_WOOD, 'trestle_cross_yoke');
  c.addBox(28, 3.5, 9, 30, 6, 15, oakDark, SLOT_WOOD, 'trestle_cross_yoke');
  c.addCrossStretcherX(16, 8, 22, 56, 11, 26, oakMid, oakDark, SLOT_WOOD, 'pegged_stretcher_beam');
  c.addDiagonalKneeBracesX(16, 56, 24, 18, 22, 4, oakDark, SLOT_WOOD, 'trestle_diagonal_brace');
  c.addBox(5, 11, 7, 9, 12, 17, oakDark, SLOT_WOOD, 'trestle_upper_bearer');
  c.addBox(27, 11, 7, 31, 12, 17, oakDark, SLOT_WOOD, 'trestle_upper_bearer');

  // Chamfered oak tabletop with herringbone parquetry center inlay & brass corner clasps
  c.addChamferedSlab(2, 12, 6, 34, 14, 18, oakParquetA, oakParquetB, SLOT_WOOD, 'tabletop_slab');
  c.addBox(2, 13, 6, 3.5, 14, 7.5, brass, SLOT_METAL, 'table_corner_clasp');
  c.addBox(32.5, 13, 6, 34, 14, 7.5, brass, SLOT_METAL, 'table_corner_clasp');
  c.addBox(2, 13, 16.5, 3.5, 14, 18, brass, SLOT_METAL, 'table_corner_clasp');
  c.addBox(32.5, 13, 16.5, 34, 14, 18, brass, SLOT_METAL, 'table_corner_clasp');

  // 4 grounded oak dining benches with under-seat stretcher rails
  const benchXs = [
    [5, 16],
    [20, 31],
  ];
  const benchZs = [19, 1];
  for (let bz = 0; bz < benchZs.length; bz += 1) {
    const z0 = benchZs[bz];
    for (let bx = 0; bx < benchXs.length; bx += 1) {
      const [x0, x1] = benchXs[bx];
      c.addBox(x0 + 1, 0, z0, x0 + 3, 7, z0 + 4, oakDark, SLOT_WOOD, 'dining_bench_leg');
      c.addBox(x1 - 3, 0, z0, x1 - 1, 7, z0 + 4, oakDark, SLOT_WOOD, 'dining_bench_leg');
      c.addBox(x0 + 3, 3, z0 + 1.5, x1 - 3, 4, z0 + 2.5, oakMid, SLOT_WOOD, 'bench_stretcher');
      c.addChamferedSlab(x0, 7, z0, x1, 8, z0 + 4, oakDark, benchSeat, SLOT_WOOD, 'dining_bench_seat');
    }
  }

  // Centerpiece brass twin-candle holder, glazed wine pitcher & 4 pewter feast trenchers
  c.addBox(17, 14, 11, 19, 16, 13, brass, SLOT_METAL, 'table_candelabrum');
  c.addBox(16, 15, 11.5, 20, 16, 12.5, brass, SLOT_METAL, 'candelabrum_arms');
  c.addBox(16, 16, 11.5, 17, 17, 12.5, candleWax, SLOT_WOOD, 'feast_candle');
  c.addBox(19, 16, 11.5, 20, 17, 12.5, candleWax, SLOT_WOOD, 'feast_candle');
  c.addBox(16, 17, 11.5, 17, 18, 12.5, flameGlow, SLOT_METAL, 'candle_flame');
  c.addBox(19, 17, 11.5, 20, 18, 12.5, flameGlow, SLOT_METAL, 'candle_flame');
  c.addBox(13.5, 14, 11, 15.5, 17, 13, wineJug, SLOT_WOOD, 'glazed_wine_pitcher');

  c.addBox(9, 14, 14, 12, 14.5, 17, pewter, SLOT_METAL, 'pewter_trencher');
  c.addBox(24, 14, 14, 27, 14.5, 17, pewter, SLOT_METAL, 'pewter_trencher');
  c.addBox(9, 14, 7, 12, 14.5, 10, pewter, SLOT_METAL, 'pewter_trencher');
  c.addBox(24, 14, 7, 27, 14.5, 10, pewter, SLOT_METAL, 'pewter_trencher');

  return c;
}

/**
 * 14. c1_furn_brass_six_arm_candelabra (1x1, lighting, 12x29x12 -> 0.72m x 1.74m x 0.72m)
 */
export function buildBrassSixArmCandelabraRecipe() {
  const c = createVoxelBoxCollector(12, 29, 12);
  const ironFoot = 0x3b414a;
  const bronzeBase = 0x8f6b2e;
  const copperCollar = 0xb86d3c;
  const brassBright = 0xd4a448;
  const rubyKnop = 0xa82e3c;
  const beeswax = 0xf2ead5;
  const warmFlame = 0xffc64d;

  // 4 stepped grounded claw feet & chamfered octagonal weighted pedestal (y = 0..5)
  c.addBox(2, 0, 2, 4, 2, 4, ironFoot, SLOT_METAL, 'candelabra_claw_foot');
  c.addBox(8, 0, 2, 10, 2, 4, ironFoot, SLOT_METAL, 'candelabra_claw_foot');
  c.addBox(2, 0, 8, 4, 2, 10, ironFoot, SLOT_METAL, 'candelabra_claw_foot');
  c.addBox(8, 0, 8, 10, 2, 10, ironFoot, SLOT_METAL, 'candelabra_claw_foot');
  c.addSteppedOctagonalPrismAlongY(1, 3, 6, 6, 3, bronzeBase, SLOT_METAL, 'stepped_pedestal_lower');
  c.addSteppedOctagonalPrismAlongY(3, 5, 6, 6, 2, copperCollar, SLOT_METAL, 'stepped_pedestal_upper');

  // Fluted-stepped central shaft, ruby glass knop & bronze collar (y = 5..23)
  c.addBox(5, 5, 5, 7, 23, 7, brassBright, SLOT_METAL, 'central_brass_shaft');
  c.addBox(4, 10, 4, 8, 12, 8, bronzeBase, SLOT_METAL, 'shaft_knop_lower');
  c.addBox(4, 16, 4, 8, 18, 8, rubyKnop, SLOT_METAL, 'shaft_ruby_knop');

  // 6 radiating face-connected stepped scroll arms (stepped_chandelier_arm) + lower scroll struts
  c.addBox(1, 19, 5, 5, 20, 7, brassBright, SLOT_METAL, 'stepped_chandelier_arm');
  c.addBox(7, 19, 5, 11, 20, 7, brassBright, SLOT_METAL, 'stepped_chandelier_arm');
  c.addBox(5, 20, 1, 7, 21, 5, brassBright, SLOT_METAL, 'stepped_chandelier_arm');
  c.addBox(5, 20, 7, 7, 21, 11, brassBright, SLOT_METAL, 'stepped_chandelier_arm');
  c.addBox(2, 22, 2, 6, 23, 6, brassBright, SLOT_METAL, 'stepped_chandelier_arm');
  c.addBox(6, 22, 6, 10, 23, 10, brassBright, SLOT_METAL, 'stepped_chandelier_arm');
  c.addDiagonalKneeBracesX(6, 18, 38, 10, 14, 3, bronzeBase, SLOT_METAL, 'arm_scroll_brace');

  const armTips = [
    { x: 1, z: 5, y: 20 },
    { x: 9, z: 5, y: 20 },
    { x: 5, z: 1, y: 21 },
    { x: 5, z: 9, y: 21 },
    { x: 2, z: 2, y: 23 },
    { x: 8, z: 8, y: 23 },
  ];

  for (let i = 0; i < armTips.length; i += 1) {
    const t = armTips[i];
    c.addBox(t.x, t.y, t.z, t.x + 2, t.y + 1, t.z + 2, copperCollar, SLOT_METAL, 'drip_bobeche');
    c.addBox(t.x + 0.5, t.y + 1, t.z + 0.5, t.x + 1.5, t.y + 4, t.z + 1.5, beeswax, SLOT_WOOD, 'beeswax_candle');
    c.addBox(t.x + 0.5, t.y + 4, t.z + 0.5, t.x + 1.5, t.y + 6, t.z + 1.5, warmFlame, SLOT_METAL, 'candle_flame_tip');
  }

  return c;
}

/**
 * 15. c1_furn_embroidered_companion_pet_bed (1x1, pet_bed, 12x7x12 -> 0.72m x 0.42m x 0.72m)
 */
export function buildEmbroideredCompanionPetBedRecipe() {
  const c = createVoxelBoxCollector(12, 7, 12);
  const cedarFrame = 0x6e482e;
  const cedarDark = 0x4d311e;
  const velvetRim = 0x7d2e38;
  const velvetHighlight = 0x963b46;
  const cushionCream = 0xe3d2b4;
  const goldEmbroidery = 0xd9a848;
  const linenToy = 0xd6ccb8;
  const waterDishBlue = 0x5696ad;

  // 4 grounded chamfered cedar paw feet & molded cedar cradle tray (y = 0..2.5)
  c.addBox(1, 0, 1, 3.5, 1.5, 3.5, cedarDark, SLOT_WOOD, 'pet_bed_foot');
  c.addBox(8.5, 0, 1, 11, 1.5, 3.5, cedarDark, SLOT_WOOD, 'pet_bed_foot');
  c.addBox(1, 0, 8.5, 3.5, 1.5, 11, cedarDark, SLOT_WOOD, 'pet_bed_foot');
  c.addBox(8.5, 0, 8.5, 11, 1.5, 11, cedarDark, SLOT_WOOD, 'pet_bed_foot');
  c.addChamferedSlab(1, 1, 1, 11, 2.5, 10.5, cedarDark, cedarFrame, SLOT_WOOD, 'cedar_tray_base');

  // 4 riveted brass corner clasps & 3D engraved front nameplate (+Z low threshold)
  c.addBox(1, 1.5, 9.5, 2, 3.5, 10.5, goldEmbroidery, SLOT_METAL, 'brass_corner_tack');
  c.addBox(10, 1.5, 9.5, 11, 3.5, 10.5, goldEmbroidery, SLOT_METAL, 'brass_corner_tack');
  c.addBox(1, 1.5, 1, 2, 3.5, 2, goldEmbroidery, SLOT_METAL, 'brass_corner_tack');
  c.addBox(10, 1.5, 1, 11, 3.5, 2, goldEmbroidery, SLOT_METAL, 'brass_corner_tack');
  c.addFineBox(8, 2, 21, 16, 4, 22, goldEmbroidery, SLOT_METAL, 'pet_brass_nameplate', true);

  // Side docked twin feeder coaster with glazed water bowl & brass rim
  c.addBox(8, 0, 9.5, 11.5, 1.5, 12, cedarFrame, SLOT_WOOD, 'pet_dish_coaster');
  c.addFineBox(17, 3, 19, 22, 5, 24, cedarDark, SLOT_WOOD, 'pet_bowl_rim', true);
  c.addFineBox(18, 4, 20, 21, 6, 23, waterDishBlue, SLOT_WOOD, 'pet_water_bowl', true);

  // Three-sided plush velvet bolster rim + arched headboard crest peaking at y = 7 (0.42m)
  c.addBox(1, 2.5, 1, 11, 6, 3, velvetRim, SLOT_WOOD, 'velvet_bolster_back');
  c.addBox(3.5, 5, 1, 8.5, 6, 3.5, velvetHighlight, SLOT_WOOD, 'velvet_bolster_crest');
  c.addFineBox(11, 10, 2, 13, 12, 7, goldEmbroidery, SLOT_METAL, 'crest_brass_finial', true);
  c.addBox(1, 2.5, 3, 3, 6, 9.5, velvetRim, SLOT_WOOD, 'velvet_bolster_left');
  c.addBox(9, 2.5, 3, 11, 6, 9.5, velvetRim, SLOT_WOOD, 'velvet_bolster_right');
  c.addBox(1, 2.5, 8.5, 4, 5, 10.5, velvetHighlight, SLOT_WOOD, 'velvet_entry_cheek');
  c.addBox(8, 2.5, 8.5, 11, 5, 10.5, velvetHighlight, SLOT_WOOD, 'velvet_entry_cheek');
  c.addFineBox(2, 11, 3, 22, 12, 5, goldEmbroidery, SLOT_METAL, 'velvet_gold_piping', true);

  // Quilted inner plush cushion with fine embroidered gold paw-crest & tufting buttons
  c.addBox(3, 2.5, 3, 9, 4, 9.5, cushionCream, SLOT_WOOD, 'quilted_pet_cushion');
  c.addFineBox(10, 7, 10, 14, 9, 14, goldEmbroidery, SLOT_METAL, 'embroidered_crest_thread', true);
  c.addFineBox(9, 8, 8, 10, 9, 9, goldEmbroidery, SLOT_METAL, 'embroidered_paw_toe', false);
  c.addFineBox(11, 8, 7, 13, 9, 8, goldEmbroidery, SLOT_METAL, 'embroidered_paw_toe', false);
  c.addFineBox(14, 8, 8, 15, 9, 9, goldEmbroidery, SLOT_METAL, 'embroidered_paw_toe', false);

  // Stitched linen bone-bolster toy + corner velvet pillow roll
  c.addFineBox(13, 8, 9, 18, 10, 11, linenToy, SLOT_WOOD, 'stitched_bone_toy', true);
  c.addFineBox(12, 8, 8, 14, 10, 12, linenToy, SLOT_WOOD, 'stitched_bone_knot', false);
  c.addFineBox(17, 8, 8, 19, 10, 12, linenToy, SLOT_WOOD, 'stitched_bone_knot', false);
  c.addFineBox(6, 8, 6, 10, 10, 9, velvetHighlight, SLOT_WOOD, 'pet_corner_pillow', true);

  return c;
}

/**
 * 16. c1_furn_carved_guild_standing_signboard (1x1, decor, 12x31x12 -> 0.72m x 1.86m x 0.72m)
 */
export function buildCarvedGuildStandingSignboardRecipe() {
  const c = createVoxelBoxCollector(12, 31, 12);
  const oakPost = 0x543822;
  const walnutPlaque = 0x704a2e;
  const slateRoof = 0x47515c;
  const ballastStone = 0x626870;
  const wroughtIron = 0x3a3f47;
  const gildedBrass = 0xd6a74a;
  const bannerCrimson = 0x8f2c34;

  // Grounded cross-footed oak sled skids & stone ballast blocks (y = 0..4)
  c.addBox(1, 0, 2, 3, 2, 10, oakPost, SLOT_WOOD, 'sign_sled_skid');
  c.addBox(9, 0, 2, 11, 2, 10, oakPost, SLOT_WOOD, 'sign_sled_skid');
  c.addBox(1, 2, 5, 11, 4, 7, oakPost, SLOT_WOOD, 'sign_base_crossbeam');
  c.addBox(3, 0, 4, 9, 2, 8, ballastStone, SLOT_WOOD, 'ballast_stone_block');

  // Forged iron base corner gussets & brass rivet heads
  c.addBox(1, 2, 4, 3, 6, 8, wroughtIron, SLOT_METAL, 'iron_base_gusset');
  c.addBox(9, 2, 4, 11, 6, 8, wroughtIron, SLOT_METAL, 'iron_base_gusset');
  c.addBox(1, 4, 8, 2, 5, 9, gildedBrass, SLOT_METAL, 'gusset_rivet_stud');
  c.addBox(10, 4, 8, 11, 5, 9, gildedBrass, SLOT_METAL, 'gusset_rivet_stud');

  // Twin mortised oak upright posts, lower spreader, diagonal knee braces & overhead hanging beam
  c.addBox(1, 4, 5, 3, 27, 7, oakPost, SLOT_WOOD, 'sign_upright_post');
  c.addBox(9, 4, 5, 11, 27, 7, oakPost, SLOT_WOOD, 'sign_upright_post');
  c.addBox(3, 7, 5, 9, 8, 7, oakPost, SLOT_WOOD, 'lower_spreader_bar');
  c.addDiagonalKneeBracesX(6, 18, 50, 10, 14, 3, oakPost, SLOT_WOOD, 'sign_beam_brace');
  c.addBox(0, 25, 5, 12, 27, 7, oakPost, SLOT_WOOD, 'overhead_hanging_beam');

  // Stepped pitched slate weather-canopy & gilded ridge cap (y = 27..31)
  c.addBox(0, 27, 3, 12, 28, 9, slateRoof, SLOT_WOOD, 'weather_hood_eave');
  c.addBox(1, 28, 4, 11, 30, 8, slateRoof, SLOT_WOOD, 'weather_hood_slope');
  c.addBox(1, 30, 5, 11, 31, 7, gildedBrass, SLOT_METAL, 'weather_hood_ridge');

  // Twin riveted iron shackles & double-sided carved walnut heraldic plaque
  c.addBox(4, 23, 5.5, 5, 25, 6.5, wroughtIron, SLOT_METAL, 'hanging_iron_shackle');
  c.addBox(7, 23, 5.5, 8, 25, 6.5, wroughtIron, SLOT_METAL, 'hanging_iron_shackle');

  c.addBox(3, 11, 5, 9, 23, 7, walnutPlaque, SLOT_WOOD, 'double_sided_plaque');
  c.addBox(3, 11, 4.5, 9, 12, 7.5, gildedBrass, SLOT_METAL, 'plaque_gilded_border');
  c.addBox(3, 22, 4.5, 9, 23, 7.5, gildedBrass, SLOT_METAL, 'plaque_gilded_border');
  c.addBox(4, 14, 7, 8, 20, 7.5, bannerCrimson, SLOT_WOOD, 'front_crimson_escutcheon');
  c.addBox(5, 15, 7.5, 7, 19, 8, gildedBrass, SLOT_METAL, 'front_relief_crest');
  c.addBox(4, 14, 4.5, 8, 20, 5, bannerCrimson, SLOT_WOOD, 'back_crimson_escutcheon');
  c.addBox(5, 15, 4, 7, 19, 4.5, gildedBrass, SLOT_METAL, 'back_relief_crest');

  return c;
}

export const C1_FURNISHING_RECIPE_MAP = Object.freeze({
  c1_furn_oak_abacus_shop_counter: buildOakAbacusShopCounterRecipe,
  c1_furn_ironwood_riveted_bar_counter: buildIronwoodRivetedBarCounterRecipe,
  c1_furn_tiered_curio_display_shelf: buildTieredCurioDisplayShelfRecipe,
  c1_furn_apothecary_herb_drawer_cabinet: buildApothecaryHerbDrawerCabinetRecipe,
  c1_furn_dwarven_bellows_forge_anvil: buildDwarvenBellowsForgeAnvilRecipe,
  c1_furn_clockwork_alchemical_workbench: buildClockworkAlchemicalWorkbenchRecipe,
  c1_furn_masonry_copperpot_cooking_hearth: buildMasonryCopperpotCookingHearthRecipe,
  c1_furn_roasting_spit_tavern_hearth: buildRoastingSpitTavernHearthRecipe,
  c1_furn_morningstar_canopy_four_poster_bed: buildMorningstarCanopyFourPosterBedRecipe,
  c1_furn_pine_traveler_bunk_bed: buildPineTravelerBunkBedRecipe,
  c1_furn_mithril_clasped_camphor_chest: buildMithrilClaspedCamphorChestRecipe,
  c1_furn_octagonal_oak_ale_cask_rack: buildOctagonalOakAleCaskRackRecipe,
  c1_furn_trestle_feast_dining_table: buildTrestleFeastDiningTableRecipe,
  c1_furn_brass_six_arm_candelabra: buildBrassSixArmCandelabraRecipe,
  c1_furn_embroidered_companion_pet_bed: buildEmbroideredCompanionPetBedRecipe,
  c1_furn_carved_guild_standing_signboard: buildCarvedGuildStandingSignboardRecipe,
});

export const FURNISHING_RECIPE_MAP = Object.freeze({
  ...C1_FURNISHING_RECIPE_MAP,
  ...C5_FURNISHING_RECIPE_MAP,
});
