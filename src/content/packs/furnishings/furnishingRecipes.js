/**
 * @file src/content/packs/furnishings/furnishingRecipes.js
 * Bespoke stepped micro-voxel sculptural recipes for the original 16 placeable interior furnishings
 * (c1_furn_*) refined in Round C5 with chamfered moldings, brass drawer pulls, riveted hinges,
 * and tabletop micro-props, combined with the 18 Round C5 interior clusters (c5_furn_*).
 *
 * All recipes operate in integer micro-voxel units (voxelSizeMeters = 0.06m), grounded at y = 0,
 * using 100% axis-aligned stepped micro-voxel boxes (zero smooth primitives).
 */

import { createVoxelBoxCollector } from './voxelFurnishingMesher.js';
import { C5_FURNISHING_RECIPE_MAP } from './furnishingClusterRecipesC5.js';

const SLOT_WOOD = 0;
const SLOT_METAL = 1;

/**
 * 1. c1_furn_oak_abacus_shop_counter (3x1, counter, 36x20x12 voxels -> 2.16m x 1.20m x 0.72m)
 */
export function buildOakAbacusShopCounterRecipe() {
  const c = createVoxelBoxCollector(36, 20, 12);
  const oakDark = 0x543822;
  const oakMid = 0x734e30;
  const oakTop = 0x8a5f3c;
  const panelLight = 0x996d47;
  const parchment = 0xe3d6b8;
  const brass = 0xc99b42;
  const iron = 0x3f444d;
  const waxCrimson = 0x9e2d34;

  // Grounded plinth rails + chamfered front kick-molding (y = 0..2)
  c.addBox(1, 0, 1, 35, 2, 3, oakDark, SLOT_WOOD, 'plinth_rail');
  c.addBox(1, 0, 9, 35, 2, 11, oakDark, SLOT_WOOD, 'plinth_rail');
  c.addBox(1, 0, 3, 4, 2, 9, oakDark, SLOT_WOOD, 'plinth_rail');
  c.addBox(32, 0, 3, 35, 2, 9, oakDark, SLOT_WOOD, 'plinth_rail');
  c.addBox(4, 1, 10, 32, 2, 12, oakDark, SLOT_WOOD, 'chamfered_base_molding');

  // 4 corner stepped oak leg pillars (y = 2..16)
  c.addBox(1, 2, 1, 4, 16, 4, oakDark, SLOT_WOOD, 'counter_pillar');
  c.addBox(32, 2, 1, 35, 16, 4, oakDark, SLOT_WOOD, 'counter_pillar');
  c.addBox(1, 2, 8, 4, 16, 11, oakDark, SLOT_WOOD, 'counter_pillar');
  c.addBox(32, 2, 8, 35, 16, 11, oakDark, SLOT_WOOD, 'counter_pillar');

  // Front customer-side (+Z) recessed wainscot carcass, 3 carved panels & riveted corner brackets
  c.addBox(4, 2, 8, 32, 16, 10, oakMid, SLOT_WOOD, 'front_carcass');
  c.addBox(2, 2, 3, 3, 16, 8, oakMid, SLOT_WOOD, 'side_panel');
  c.addBox(33, 2, 3, 34, 16, 8, oakMid, SLOT_WOOD, 'side_panel');
  c.addBox(5, 4, 10, 12, 14, 11, panelLight, SLOT_WOOD, 'wainscot_panel');
  c.addBox(14, 4, 10, 22, 14, 11, panelLight, SLOT_WOOD, 'wainscot_panel');
  c.addBox(24, 4, 10, 31, 14, 11, panelLight, SLOT_WOOD, 'wainscot_panel');
  c.addBox(1, 13, 10, 3, 15, 12, iron, SLOT_METAL, 'riveted_corner_hinge');
  c.addBox(33, 13, 10, 35, 15, 12, iron, SLOT_METAL, 'riveted_corner_hinge');

  // Clerk rear (-Z) inner ledger shelf, hinged lockbox door & twin cash drawers with brass pulls
  c.addBox(4, 6, 2, 32, 7, 8, oakMid, SLOT_WOOD, 'clerk_shelf');
  c.addBox(5, 2, 1, 17, 6, 2, panelLight, SLOT_WOOD, 'lower_cabinet_door');
  c.addBox(5, 3, 0, 6, 5, 1, iron, SLOT_METAL, 'rear_door_riveted_hinge');
  c.addBox(15, 4, 0, 16, 5, 1, brass, SLOT_METAL, 'rear_door_brass_knob');
  c.addBox(5, 11, 1, 17, 15, 8, oakMid, SLOT_WOOD, 'cash_drawer');
  c.addBox(19, 11, 1, 31, 15, 8, oakMid, SLOT_WOOD, 'cash_drawer');
  c.addBox(10, 12, 0, 12, 14, 1, brass, SLOT_METAL, 'drawer_handle');
  c.addBox(24, 12, 0, 26, 14, 1, brass, SLOT_METAL, 'drawer_handle');

  // Overhanging chamfered oak tabletop + front customer molding lip (y = 15..18)
  c.addChamferedSlab(0, 16, 0, 36, 18, 12, oakDark, oakTop, SLOT_WOOD, 'counter_top');
  c.addBox(0, 15, 11, 36, 16, 12, oakDark, SLOT_WOOD, 'front_molding');

  // Stepped oak abacus frame + brass bead rods on desktop
  c.addBox(6, 18, 4, 14, 19, 5, oakDark, SLOT_WOOD, 'abacus_frame');
  c.addBox(6, 18, 8, 14, 19, 9, oakDark, SLOT_WOOD, 'abacus_frame');
  c.addBox(6, 18, 5, 7, 19, 8, oakDark, SLOT_WOOD, 'abacus_frame');
  c.addBox(13, 18, 5, 14, 19, 8, oakDark, SLOT_WOOD, 'abacus_frame');
  c.addBox(8, 18, 5, 9, 19, 8, brass, SLOT_METAL, 'abacus_beads');
  c.addBox(10, 18, 5, 11, 19, 8, brass, SLOT_METAL, 'abacus_beads');
  c.addBox(12, 18, 5, 13, 19, 8, brass, SLOT_METAL, 'abacus_beads');

  // Ledger tome stack, inkwell & crimson wax seal stamp micro-props
  c.addBox(17, 18, 3, 23, 19, 8, oakDark, SLOT_WOOD, 'ledger_cover');
  c.addBox(18, 19, 4, 22, 20, 7, parchment, SLOT_WOOD, 'ledger_pages');
  c.addBox(24, 18, 4, 25, 20, 5, iron, SLOT_METAL, 'inkwell');
  c.addBox(24, 18, 7, 26, 19, 9, waxCrimson, SLOT_WOOD, 'wax_seal_pad');

  // Brass merchant balance scale
  c.addBox(28, 18, 5, 31, 19, 7, brass, SLOT_METAL, 'scale_base');
  c.addBox(29, 19, 5, 30, 20, 6, brass, SLOT_METAL, 'scale_stem');
  c.addBox(27, 19, 5, 32, 20, 6, brass, SLOT_METAL, 'scale_beam');

  return c;
}

/**
 * 2. c1_furn_ironwood_riveted_bar_counter (3x2, counter, 36x20x24 voxels -> 2.16m x 1.20m x 1.44m)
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
  const amberBottle = 0x2e6b4e;

  // L-shaped grounded plinth (main front bar along z=13..21, left return wing along x=2..10, z=2..14)
  c.addBox(2, 0, 13, 34, 2, 21, ironwoodDark, SLOT_WOOD, 'bar_plinth_main');
  c.addBox(2, 0, 2, 10, 2, 13, ironwoodDark, SLOT_WOOD, 'bar_plinth_wing');

  // Heavy structural corner & mid posts
  c.addBox(2, 2, 18, 5, 16, 21, ironwoodDark, SLOT_WOOD, 'bar_post');
  c.addBox(17, 2, 18, 20, 16, 21, ironwoodDark, SLOT_WOOD, 'bar_post');
  c.addBox(31, 2, 18, 34, 16, 21, ironwoodDark, SLOT_WOOD, 'bar_post');
  c.addBox(2, 2, 2, 5, 16, 5, ironwoodDark, SLOT_WOOD, 'bar_post');
  c.addBox(7, 2, 2, 10, 16, 5, ironwoodDark, SLOT_WOOD, 'bar_post');
  c.addBox(7, 2, 13, 10, 16, 16, ironwoodDark, SLOT_WOOD, 'bar_post');

  // Main body & return wing panelling with beveled coffer reliefs
  c.addBox(4, 2, 15, 32, 16, 20, ironwoodMid, SLOT_WOOD, 'bar_body_main');
  c.addBox(3, 2, 4, 9, 16, 15, ironwoodMid, SLOT_WOOD, 'bar_body_wing');
  c.addBox(6, 5, 20, 16, 13, 21, panelRelief, SLOT_WOOD, 'bar_front_panel');
  c.addBox(21, 5, 20, 30, 13, 21, panelRelief, SLOT_WOOD, 'bar_front_panel');

  // Riveted copper corner straps, horizontal bands & hinged barkeep cellar flap
  c.addBox(2, 4, 20, 34, 5, 21, copperRivet, SLOT_METAL, 'copper_rivet_band');
  c.addBox(2, 13, 20, 34, 14, 21, copperRivet, SLOT_METAL, 'copper_rivet_band');
  c.addBox(2, 4, 2, 3, 5, 21, copperRivet, SLOT_METAL, 'copper_rivet_band');
  c.addBox(2, 13, 2, 3, 14, 21, copperRivet, SLOT_METAL, 'copper_rivet_band');
  c.addBox(1, 2, 20, 3, 16, 22, copperRivet, SLOT_METAL, 'corner_armor');
  c.addBox(33, 2, 20, 35, 16, 22, copperRivet, SLOT_METAL, 'corner_armor');
  c.addBox(12, 11, 14, 19, 15, 15, ironwoodDark, SLOT_WOOD, 'barkeep_till_drawer');
  c.addBox(15, 12, 13, 17, 14, 14, brass, SLOT_METAL, 'barkeep_drawer_pull');

  // Customer brass foot-rail (+Z front & -X wing) with grounded brackets
  c.addBox(2, 2, 22, 34, 3, 23, brass, SLOT_METAL, 'brass_foot_rail');
  c.addBox(0, 2, 3, 1, 3, 22, brass, SLOT_METAL, 'brass_foot_rail');
  c.addBox(4, 0, 21, 5, 3, 23, brass, SLOT_METAL, 'foot_rail_bracket');
  c.addBox(18, 0, 21, 19, 3, 23, brass, SLOT_METAL, 'foot_rail_bracket');
  c.addBox(31, 0, 21, 32, 3, 23, brass, SLOT_METAL, 'foot_rail_bracket');
  c.addBox(0, 0, 5, 2, 3, 6, brass, SLOT_METAL, 'foot_rail_bracket');
  c.addBox(0, 0, 16, 2, 3, 17, brass, SLOT_METAL, 'foot_rail_bracket');

  // Bartender inner bottle & mug work shelves
  c.addBox(10, 7, 13, 32, 8, 15, ironwoodDark, SLOT_WOOD, 'barkeep_shelf');
  c.addBox(9, 7, 4, 11, 8, 13, ironwoodDark, SLOT_WOOD, 'barkeep_shelf');

  // Overhanging chamfered L-shaped polished ironwood bar top (y = 16..18)
  c.addChamferedSlab(1, 16, 12, 35, 18, 22, ironwoodDark, ironwoodTop, SLOT_WOOD, 'bar_top_main');
  c.addChamferedSlab(1, 16, 1, 11, 18, 13, ironwoodDark, ironwoodTop, SLOT_WOOD, 'bar_top_wing');

  // Twin brass draft tap towers, pewter tankards & emerald spirit bottle on bar top
  c.addBox(14, 18, 15, 16, 20, 17, brass, SLOT_METAL, 'draft_tap_column');
  c.addBox(14, 19, 17, 16, 20, 19, brass, SLOT_METAL, 'draft_tap_spout');
  c.addBox(22, 18, 15, 24, 20, 17, brass, SLOT_METAL, 'draft_tap_column');
  c.addBox(22, 19, 17, 24, 20, 19, brass, SLOT_METAL, 'draft_tap_spout');
  c.addBox(27, 18, 17, 29, 20, 19, pewter, SLOT_METAL, 'pewter_tankard');
  c.addBox(5, 18, 7, 7, 20, 9, pewter, SLOT_METAL, 'pewter_tankard');
  c.addBox(4, 18, 3, 6, 20, 5, amberBottle, SLOT_METAL, 'tavern_spirit_bottle');

  return c;
}

/**
 * 3. c1_furn_tiered_curio_display_shelf (2x1, display_shelf, 24x34x12 voxels -> 1.44m x 2.04m x 0.72m)
 */
export function buildTieredCurioDisplayShelfRecipe() {
  const c = createVoxelBoxCollector(24, 34, 12);
  const rosewoodDark = 0x45281c;
  const rosewoodMid = 0x633a28;
  const rosewoodLight = 0x7d4c35;
  const celadon = 0x8fb3a3;
  const lacquerRed = 0x8c3b32;
  const brass = 0xcfa148;
  const wroughtIron = 0x3b414a;
  const parchment = 0xe6dac0;

  // 4 carved grounded bracket feet + chamfered base molding (y = 0..2)
  c.addBox(1, 0, 2, 4, 2, 5, rosewoodDark, SLOT_WOOD, 'bracket_foot');
  c.addBox(20, 0, 2, 23, 2, 5, rosewoodDark, SLOT_WOOD, 'bracket_foot');
  c.addBox(1, 0, 7, 4, 2, 10, rosewoodDark, SLOT_WOOD, 'bracket_foot');
  c.addBox(20, 0, 7, 23, 2, 10, rosewoodDark, SLOT_WOOD, 'bracket_foot');
  c.addBox(3, 1, 2, 21, 2, 10, rosewoodDark, SLOT_WOOD, 'base_apron_molding');

  // Base plinth cabinet with twin sliding doors, riveted corner hinges & brass pulls (y = 2..8)
  c.addBox(1, 2, 2, 23, 8, 10, rosewoodMid, SLOT_WOOD, 'base_cabinet');
  c.addBox(3, 3, 10, 11, 7, 11, rosewoodLight, SLOT_WOOD, 'sliding_door');
  c.addBox(13, 3, 10, 21, 7, 11, rosewoodLight, SLOT_WOOD, 'sliding_door');
  c.addBox(3, 3, 11, 4, 5, 12, wroughtIron, SLOT_METAL, 'cabinet_riveted_hinge');
  c.addBox(20, 3, 11, 21, 5, 12, wroughtIron, SLOT_METAL, 'cabinet_riveted_hinge');
  c.addBox(9, 4, 11, 10, 6, 12, brass, SLOT_METAL, 'cabinet_pull');
  c.addBox(14, 4, 11, 15, 6, 12, brass, SLOT_METAL, 'cabinet_pull');

  // 4 full-height outer carved posts (y = 8..32)
  c.addBox(1, 8, 2, 3, 32, 4, rosewoodDark, SLOT_WOOD, 'curio_post');
  c.addBox(21, 8, 2, 23, 32, 4, rosewoodDark, SLOT_WOOD, 'curio_post');
  c.addBox(1, 8, 8, 3, 32, 10, rosewoodDark, SLOT_WOOD, 'curio_post');
  c.addBox(21, 8, 8, 23, 32, 10, rosewoodDark, SLOT_WOOD, 'curio_post');

  // Asymmetric staggered curio shelves (Bogujia lattice)
  c.addBox(2, 13, 2, 15, 14, 10, rosewoodMid, SLOT_WOOD, 'curio_shelf');
  c.addBox(10, 17, 2, 22, 18, 10, rosewoodMid, SLOT_WOOD, 'curio_shelf');
  c.addBox(2, 21, 2, 14, 22, 10, rosewoodMid, SLOT_WOOD, 'curio_shelf');
  c.addBox(8, 25, 2, 22, 26, 10, rosewoodMid, SLOT_WOOD, 'curio_shelf');
  c.addBox(1, 31, 2, 23, 32, 10, rosewoodDark, SLOT_WOOD, 'top_beam');

  // Staggered vertical compartment dividers
  c.addBox(14, 8, 3, 15, 14, 9, rosewoodMid, SLOT_WOOD, 'curio_divider');
  c.addBox(10, 14, 3, 11, 18, 9, rosewoodMid, SLOT_WOOD, 'curio_divider');
  c.addBox(13, 18, 3, 14, 22, 9, rosewoodMid, SLOT_WOOD, 'curio_divider');
  c.addBox(8, 22, 3, 9, 26, 9, rosewoodMid, SLOT_WOOD, 'curio_divider');
  c.addBox(15, 26, 3, 16, 31, 9, rosewoodMid, SLOT_WOOD, 'curio_divider');

  // Top carved fretwork crest & brass corner brackets
  c.addBox(3, 32, 3, 21, 34, 4, rosewoodLight, SLOT_WOOD, 'fretwork_crest');
  c.addBox(3, 30, 9, 5, 31, 10, brass, SLOT_METAL, 'fret_bracket');
  c.addBox(19, 30, 9, 21, 31, 10, brass, SLOT_METAL, 'fret_bracket');

  // Displayed micro-voxel curios (stepped vase, lacquer casket, brass astrolabe, scroll roll, jade tablet)
  c.addBox(5, 8, 5, 11, 10, 8, parchment, SLOT_WOOD, 'antique_scroll_bundle');
  c.addBox(17, 8, 5, 20, 12, 8, celadon, SLOT_WOOD, 'celadon_vase_body');
  c.addBox(18, 12, 6, 19, 14, 7, celadon, SLOT_WOOD, 'celadon_vase_neck');
  c.addBox(5, 14, 5, 9, 17, 8, lacquerRed, SLOT_WOOD, 'lacquer_casket');
  c.addBox(16, 18, 5, 19, 19, 8, brass, SLOT_METAL, 'astrolabe_base');
  c.addBox(17, 19, 5, 18, 23, 8, brass, SLOT_METAL, 'astrolabe_frame');
  c.addBox(4, 22, 5, 7, 26, 7, celadon, SLOT_WOOD, 'jade_tablet');
  c.addBox(10, 26, 5, 13, 30, 8, brass, SLOT_METAL, 'gilded_censer');

  return c;
}

/**
 * 4. c1_furn_apothecary_herb_drawer_cabinet (2x1, display_shelf, 24x33x12 voxels -> 1.44m x 1.98m x 0.72m)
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

  // 4 grounded square feet + chamfered base rail (y = 0..2)
  c.addBox(1, 0, 1, 4, 2, 4, camphorDark, SLOT_WOOD, 'cabinet_foot');
  c.addBox(20, 0, 1, 23, 2, 4, camphorDark, SLOT_WOOD, 'cabinet_foot');
  c.addBox(1, 0, 8, 4, 2, 11, camphorDark, SLOT_WOOD, 'cabinet_foot');
  c.addBox(20, 0, 8, 23, 2, 11, camphorDark, SLOT_WOOD, 'cabinet_foot');

  // Lower hundred-herb drawer chest carcass (y = 2..16)
  c.addBox(1, 2, 1, 23, 16, 10, camphorMid, SLOT_WOOD, 'drawer_carcass');

  // 4x3 grid of stepped herb drawer fronts + brass label pulls on +Z face
  const colStarts = [2, 7, 12, 17];
  const rowStarts = [3, 7, 11];
  for (let r = 0; r < rowStarts.length; r += 1) {
    const ry = rowStarts[r];
    for (let col = 0; col < colStarts.length; col += 1) {
      const cx = colStarts[col];
      c.addBox(cx, ry, 10, cx + 4, ry + 3, 11, drawerFace, SLOT_WOOD, 'herb_drawer_face');
      c.addBox(cx + 1, ry + 1, 11, cx + 3, ry + 2, 12, brass, SLOT_METAL, 'drawer_pull_label');
    }
  }

  // Chamfered waist preparation ledge + stone mortar, brass pestle & dosing scoop (y = 16..21)
  c.addBox(0, 16, 1, 24, 17, 12, camphorDark, SLOT_WOOD, 'waist_ledge');
  c.addBox(19, 17, 9, 22, 19, 11, stoneMortar, SLOT_WOOD, 'herb_mortar');
  c.addBox(20, 19, 10, 21, 21, 11, brass, SLOT_METAL, 'brass_pestle');
  c.addBox(3, 17, 9, 6, 18, 11, brass, SLOT_METAL, 'herb_dosing_tray');

  // Upper glazed apothecary hutch with riveted iron hinges & chamfered crown cornice (y = 17..33)
  c.addBox(1, 17, 1, 23, 31, 3, camphorDark, SLOT_WOOD, 'hutch_backboard');
  c.addBox(1, 17, 3, 3, 31, 9, camphorMid, SLOT_WOOD, 'hutch_side_stile');
  c.addBox(21, 17, 3, 23, 31, 9, camphorMid, SLOT_WOOD, 'hutch_side_stile');
  c.addBox(3, 23, 3, 21, 24, 8, camphorMid, SLOT_WOOD, 'hutch_shelf');
  c.addBox(11, 17, 8, 13, 31, 9, camphorDark, SLOT_WOOD, 'glazed_mullion');
  c.addBox(3, 18, 8, 11, 30, 9, glassTint, SLOT_WOOD, 'glazed_pane');
  c.addBox(13, 18, 8, 21, 30, 9, glassTint, SLOT_WOOD, 'glazed_pane');
  c.addBox(2, 20, 9, 3, 22, 10, wroughtIron, SLOT_METAL, 'hutch_riveted_hinge');
  c.addBox(21, 20, 9, 22, 22, 10, wroughtIron, SLOT_METAL, 'hutch_riveted_hinge');
  c.addBox(0, 31, 1, 24, 33, 10, camphorDark, SLOT_WOOD, 'hutch_cornice');

  // Stepped tincture flasks inside hutch
  c.addBox(5, 17, 4, 7, 21, 6, amberBottle, SLOT_METAL, 'tincture_jar');
  c.addBox(8, 17, 4, 10, 22, 6, emeraldTincture, SLOT_METAL, 'emerald_tincture_jar');
  c.addBox(15, 17, 4, 17, 21, 6, amberBottle, SLOT_METAL, 'tincture_jar');
  c.addBox(6, 24, 4, 8, 28, 6, emeraldTincture, SLOT_METAL, 'emerald_tincture_jar');
  c.addBox(16, 24, 4, 18, 29, 6, amberBottle, SLOT_METAL, 'tincture_jar');

  return c;
}

/**
 * 5. c1_furn_dwarven_bellows_forge_anvil (2x2, workbench_anvil, 24x21x24 voxels -> 1.44m x 1.26m x 1.44m)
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

  // Seasoned oak anvil stump + forged iron retaining hoops & copper rivets (front-right quadrant)
  c.addBox(11, 2, 11, 19, 10, 19, oakStump, SLOT_WOOD, 'anvil_oak_stump');
  c.addBox(10, 3, 10, 20, 4, 20, anvilBronzeSteel, SLOT_METAL, 'stump_iron_hoop');
  c.addBox(10, 8, 10, 20, 9, 20, anvilBronzeSteel, SLOT_METAL, 'stump_iron_hoop');
  c.addBox(14, 8, 20, 16, 9, 21, brass, SLOT_METAL, 'hoop_rivet_clasp');

  // Stepped dwarven anvil: splayed feet, waist, working face, hardy heel, 3-step tapered anvil horn
  c.addBox(11, 10, 12, 19, 12, 18, anvilBronzeSteel, SLOT_METAL, 'anvil_base');
  c.addBox(12, 12, 13, 18, 14, 17, anvilBronzeSteel, SLOT_METAL, 'anvil_waist');
  c.addBox(10, 14, 12, 19, 17, 18, anvilBronzeSteel, SLOT_METAL, 'anvil_face');
  c.addBox(8, 15, 13, 10, 17, 17, brass, SLOT_METAL, 'anvil_hardy_heel');
  c.addBox(19, 14, 13, 21, 17, 17, brass, SLOT_METAL, 'anvil_horn_step1');
  c.addBox(21, 15, 14, 23, 17, 16, brass, SLOT_METAL, 'anvil_horn_step2');
  c.addBox(23, 15, 14, 24, 16, 16, brass, SLOT_METAL, 'anvil_horn_tip');

  // Forging hammer & heated ingot bar resting atop anvil face
  c.addBox(13, 17, 15, 17, 18, 16, oakStump, SLOT_WOOD, 'hammer_haft');
  c.addBox(12, 17, 14, 14, 19, 17, anvilBronzeSteel, SLOT_METAL, 'hammer_head');
  c.addBox(16, 17, 13, 19, 18, 14, emberGlow, SLOT_METAL, 'heated_iron_billet');

  // Stone coal forge pan & glowing hearth embers (rear-right quadrant)
  c.addBox(12, 2, 2, 22, 11, 10, basalt, SLOT_WOOD, 'forge_masonry_pan');
  c.addBox(13, 11, 3, 21, 12, 9, coalDark, SLOT_WOOD, 'forge_coal_bed');
  c.addBox(14, 12, 4, 20, 13, 8, emberGlow, SLOT_METAL, 'forge_embers');
  c.addBox(16, 13, 5, 18, 14, 7, emberCore, SLOT_METAL, 'forge_ember_core');
  c.addBox(12, 11, 2, 22, 14, 3, basalt, SLOT_WOOD, 'forge_fireback');

  // Twin-chamber dwarven bellows on timber frame with riveted hinge & brass tuyere (rear-left quadrant)
  c.addBox(2, 2, 2, 4, 11, 4, oakStump, SLOT_WOOD, 'bellows_post');
  c.addBox(2, 2, 8, 4, 11, 10, oakStump, SLOT_WOOD, 'bellows_post');
  c.addBox(2, 9, 2, 10, 10, 10, oakStump, SLOT_WOOD, 'bellows_cradle');
  c.addBox(3, 10, 3, 10, 13, 9, leather, SLOT_WOOD, 'bellows_lower_chamber');
  c.addBox(3, 13, 3, 9, 14, 9, oakStump, SLOT_WOOD, 'bellows_center_board');
  c.addBox(3, 14, 3, 9, 17, 9, leather, SLOT_WOOD, 'bellows_upper_chamber');
  c.addBox(3, 17, 3, 10, 18, 9, oakStump, SLOT_WOOD, 'bellows_top_paddle');
  c.addBox(2, 17, 5, 3, 18, 7, anvilBronzeSteel, SLOT_METAL, 'bellows_riveted_hinge');
  c.addBox(10, 11, 5, 13, 13, 7, brass, SLOT_METAL, 'brass_tuyere_nozzle');

  // Oak slack-water quench trough with resting smithing tongs (front-left quadrant)
  c.addBox(2, 2, 13, 8, 9, 21, oakStump, SLOT_WOOD, 'quench_tub');
  c.addBox(3, 8, 14, 7, 9, 20, waterSlate, SLOT_WOOD, 'quench_water');
  c.addBox(2, 5, 13, 8, 6, 21, anvilBronzeSteel, SLOT_METAL, 'tub_hoop');
  c.addBox(7, 9, 16, 10, 10, 18, anvilBronzeSteel, SLOT_METAL, 'smithing_tongs');

  return c;
}

/**
 * 6. c1_furn_clockwork_alchemical_workbench (2x1, workbench_anvil, 24x24x12 voxels -> 1.44m x 1.44m x 0.72m)
 */
export function buildClockworkAlchemicalWorkbenchRecipe() {
  const c = createVoxelBoxCollector(24, 24, 12);
  const walnutDark = 0x4a3222;
  const walnutMid = 0x694730;
  const slateTop = 0x3e464f;
  const redCopper = 0xb86f40;
  const brass = 0xd4a448;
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

  // Lower stretcher shelf & brass-hinged reagent crate (y = 3..8)
  c.addBox(2, 3, 2, 22, 4, 10, walnutMid, SLOT_WOOD, 'lower_stretcher_shelf');
  c.addBox(5, 4, 3, 11, 8, 9, walnutDark, SLOT_WOOD, 'reagent_crate');
  c.addBox(5, 6, 3, 11, 7, 10, brass, SLOT_METAL, 'crate_hinged_strap');

  // Under-top apron with twin instrument drawers & brass pulls (y = 11..14)
  c.addBox(3, 11, 2, 21, 14, 10, walnutMid, SLOT_WOOD, 'bench_apron');
  c.addBox(4, 12, 10, 11, 14, 11, walnutDark, SLOT_WOOD, 'tool_drawer');
  c.addBox(13, 12, 10, 20, 14, 11, walnutDark, SLOT_WOOD, 'tool_drawer');
  c.addBox(7, 12, 11, 8, 13, 12, brass, SLOT_METAL, 'drawer_handle');
  c.addBox(16, 12, 11, 17, 13, 12, brass, SLOT_METAL, 'drawer_handle');

  // Chamfered walnut-framed dark slate chemical tabletop (y = 14..16)
  c.addBox(0, 14, 0, 24, 16, 12, walnutMid, SLOT_WOOD, 'tabletop_frame');
  c.addBox(1, 15, 1, 23, 16, 11, slateTop, SLOT_WOOD, 'slate_inlay_top');

  // Spirit burner & stepped red-copper alembic distillation apparatus
  c.addBox(4, 16, 4, 8, 17, 8, brass, SLOT_METAL, 'spirit_brazier');
  c.addBox(5, 17, 5, 7, 18, 7, spiritFlame, SLOT_METAL, 'spirit_flame');
  c.addSteppedOctagonalPrismAlongY(18, 21, 6, 6, 2, redCopper, SLOT_METAL, 'alembic_boiler');
  c.addBox(5, 21, 5, 7, 23, 7, redCopper, SLOT_METAL, 'alembic_cap');
  c.addBox(7, 22, 5, 12, 23, 6, brass, SLOT_METAL, 'vapor_bridge');
  c.addBox(11, 18, 4, 14, 22, 7, redCopper, SLOT_METAL, 'condenser_column');
  c.addBox(12, 16, 7, 14, 18, 10, emeraldVial, SLOT_METAL, 'receiving_flask');

  // Open formula notebook on front-left slate edge
  c.addBox(2, 16, 8, 7, 17, 11, parchment, SLOT_WOOD, 'alchemical_notes');

  // Clockwork gear regulator stanchion
  c.addBox(15, 16, 2, 16, 23, 3, brass, SLOT_METAL, 'clockwork_post');
  c.addBox(14, 19, 3, 17, 22, 4, brass, SLOT_METAL, 'stepped_gear_wheel');
  c.addBox(16, 17, 3, 18, 19, 4, redCopper, SLOT_METAL, 'pinion_gear');

  // Graduated multi-color vial rack
  c.addBox(18, 16, 5, 23, 18, 9, walnutDark, SLOT_WOOD, 'vial_rack');
  c.addBox(19, 18, 6, 20, 20, 7, emeraldVial, SLOT_METAL, 'reagent_vial');
  c.addBox(20, 18, 7, 21, 20, 8, rubyVial, SLOT_METAL, 'ruby_reagent_vial');
  c.addBox(21, 18, 6, 22, 20, 7, spiritFlame, SLOT_METAL, 'reagent_vial');

  return c;
}

/**
 * 7. c1_furn_masonry_copperpot_cooking_hearth (2x2, cooking_hearth, 24x38x24 voxels -> 1.44m x 2.28m x 1.44m)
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

  // Firebox recess, riveted iron ash-door hinge & glowing ember bed on +Z front (y = 3..10)
  c.addBox(6, 3, 14, 13, 4, 20, castIron, SLOT_METAL, 'ash_lip');
  c.addBox(5, 5, 18, 6, 9, 20, castIron, SLOT_METAL, 'firebox_riveted_hinge');
  c.addBox(7, 4, 13, 12, 6, 18, emberGlow, SLOT_METAL, 'hearth_embers');
  c.addBox(8, 6, 14, 11, 7, 17, emberBright, SLOT_METAL, 'hearth_ember_core');

  // Cast-iron stove top plate
  c.addBox(4, 13, 5, 15, 14, 16, castIron, SLOT_METAL, 'cast_iron_stove_plate');

  // Stepped octagonal hammered copper cauldron with face-connected twin handles & simmering lid
  c.addSteppedOctagonalPrismAlongY(14, 20, 9, 10, 4, copperPot, SLOT_METAL, 'octagonal_copper_pot');
  c.addBox(4, 17, 9, 6, 19, 11, brass, SLOT_METAL, 'pot_handle_left');
  c.addBox(13, 17, 9, 15, 19, 11, brass, SLOT_METAL, 'pot_handle_right');
  c.addBox(7, 19, 8, 12, 20, 13, stewBroth, SLOT_WOOD, 'simmering_stew');
  c.addBox(6, 20, 7, 13, 21, 14, copperPot, SLOT_METAL, 'copper_pot_lid');
  c.addBox(9, 21, 10, 10, 22, 11, brass, SLOT_METAL, 'lid_knob');

  // Side chamfered butcher-block prep surface, iron cleaver & ceramic salt crock
  c.addBox(17, 13, 2, 23, 15, 19, butcherOak, SLOT_WOOD, 'butcher_block');
  c.addBox(19, 15, 10, 21, 16, 14, castIron, SLOT_METAL, 'cleaver_blade');
  c.addBox(19, 15, 14, 20, 16, 16, butcherOak, SLOT_WOOD, 'cleaver_handle');
  c.addBox(19, 15, 5, 21, 18, 7, ceramicSalt, SLOT_WOOD, 'ceramic_salt_crock');

  // Rear stone flue backwall & twin hood support corbels (y = 13..25)
  c.addBox(2, 13, 2, 22, 25, 5, bluestoneDark, SLOT_WOOD, 'hearth_backwall');
  c.addBox(2, 13, 5, 4, 25, 8, bluestoneMid, SLOT_WOOD, 'hood_pier_left');
  c.addBox(20, 13, 5, 22, 25, 8, bluestoneMid, SLOT_WOOD, 'hood_pier_right');

  // 4-tier corbeled stepped bluestone smoke hood & chimney flue (y = 25..38)
  c.addBox(1, 25, 1, 23, 27, 19, bluestoneLight, SLOT_WOOD, 'smoke_hood_rim');
  c.addBox(2, 26, 2, 22, 27, 19, brass, SLOT_METAL, 'hood_brass_utensil_rail');
  c.addBox(3, 27, 2, 21, 30, 16, bluestoneMid, SLOT_WOOD, 'smoke_hood_step1');
  c.addBox(5, 30, 2, 19, 33, 13, bluestoneMid, SLOT_WOOD, 'smoke_hood_step2');
  c.addBox(7, 33, 2, 17, 36, 10, bluestoneDark, SLOT_WOOD, 'smoke_hood_step3');
  c.addBox(8, 36, 2, 16, 38, 8, bluestoneDark, SLOT_WOOD, 'chimney_flue_neck');

  return c;
}

/**
 * 8. c1_furn_roasting_spit_tavern_hearth (3x2, cooking_hearth, 36x42x24 voxels -> 2.16m x 2.52m x 1.44m)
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

  // Fireback wall & massive flanking stone jamb piers with chamfered corbels (y = 2..22)
  c.addBox(2, 2, 2, 34, 22, 6, ashlarDark, SLOT_WOOD, 'fireback_masonry');
  c.addBox(2, 2, 6, 8, 22, 16, ashlarMid, SLOT_WOOD, 'jamb_pier_left');
  c.addBox(28, 2, 6, 34, 22, 16, ashlarMid, SLOT_WOOD, 'jamb_pier_right');
  c.addBox(2, 18, 15, 8, 22, 18, ashlarQuoin, SLOT_WOOD, 'mantel_corbel_left');
  c.addBox(28, 18, 15, 34, 22, 18, ashlarQuoin, SLOT_WOOD, 'mantel_corbel_right');

  // Split firewood logs & glowing charcoal ember bed inside hearth
  c.addBox(10, 2, 7, 26, 4, 13, emberRed, SLOT_METAL, 'charcoal_ember_bed');
  c.addBox(12, 4, 8, 24, 5, 11, mantelOak, SLOT_WOOD, 'split_firewood_log');
  c.addBox(14, 4, 9, 22, 6, 12, emberGold, SLOT_METAL, 'hearth_flame_core');
  c.addBox(17, 6, 9, 19, 8, 11, emberGold, SLOT_METAL, 'hearth_flame_tip');

  // Brass basting drip pan & resting basting ladle below roast
  c.addBox(13, 2, 14, 23, 3, 19, brass, SLOT_METAL, 'basting_drip_pan');
  c.addBox(23, 2, 17, 25, 3, 19, brass, SLOT_METAL, 'basting_ladle');

  // Wrought-iron A-frame spit standards, horizontal spit rod & hand-crank wheel
  c.addBox(9, 2, 15, 11, 12, 17, wroughtIron, SLOT_METAL, 'spit_upright_left');
  c.addBox(25, 2, 15, 27, 12, 17, wroughtIron, SLOT_METAL, 'spit_upright_right');
  c.addBox(8, 10, 15, 29, 11, 16, wroughtIron, SLOT_METAL, 'roasting_spit_bar');
  c.addBox(29, 8, 14, 30, 13, 18, wroughtIron, SLOT_METAL, 'spit_crank_wheel');
  c.addBox(30, 10, 17, 32, 11, 18, brass, SLOT_METAL, 'spit_crank_handle');

  // Stepped glazed roast haunch skewered on spit
  c.addBox(14, 8, 13, 22, 13, 18, roastMeat, SLOT_WOOD, 'roast_haunch_core');
  c.addBox(15, 9, 12, 21, 14, 19, roastGlaze, SLOT_WOOD, 'roast_haunch_crust');

  // Heavy lintel arch & chamfered carved oak mantel shelf with brass tankards & spice jar (y = 22..29)
  c.addBox(2, 22, 2, 34, 24, 16, ashlarQuoin, SLOT_WOOD, 'stone_lintel');
  c.addChamferedSlab(1, 24, 5, 35, 26, 19, mantelOak, mantelTrim, SLOT_WOOD, 'oak_mantel_shelf');
  c.addBox(6, 26, 14, 8, 29, 16, brass, SLOT_METAL, 'mantel_tankard_left');
  c.addBox(17, 26, 15, 19, 29, 17, roastGlaze, SLOT_WOOD, 'mantel_spice_crock');
  c.addBox(28, 26, 14, 30, 29, 16, brass, SLOT_METAL, 'mantel_tankard_right');

  // Stepped ashlar chimney breast rising to y = 42
  c.addBox(4, 26, 2, 32, 31, 14, ashlarMid, SLOT_WOOD, 'chimney_breast_tier1');
  c.addBox(7, 31, 2, 29, 36, 12, ashlarMid, SLOT_WOOD, 'chimney_breast_tier2');
  c.addBox(10, 36, 2, 26, 40, 10, ashlarDark, SLOT_WOOD, 'chimney_breast_tier3');
  c.addBox(9, 40, 2, 27, 42, 11, ashlarQuoin, SLOT_WOOD, 'chimney_crown_collar');

  return c;
}

/**
 * 9. c1_furn_morningstar_canopy_four_poster_bed (2x3, bed_rest, 24x39x36 voxels -> 1.44m x 2.34m x 2.16m)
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

  // 4 grounded carved post plinths (y = 0..3)
  c.addBox(1, 0, 1, 4, 3, 4, oakDark, SLOT_WOOD, 'post_plinth');
  c.addBox(20, 0, 1, 23, 3, 4, oakDark, SLOT_WOOD, 'post_plinth');
  c.addBox(1, 0, 32, 4, 3, 35, oakDark, SLOT_WOOD, 'post_plinth');
  c.addBox(20, 0, 32, 23, 3, 35, oakDark, SLOT_WOOD, 'post_plinth');

  // 4 tall stepped carved oak bedposts (y = 3..36) + 4 gilded finials (y = 36..39)
  c.addBox(1, 3, 1, 3, 36, 3, oakDark, SLOT_WOOD, 'canopy_post');
  c.addBox(21, 3, 1, 23, 36, 3, oakDark, SLOT_WOOD, 'canopy_post');
  c.addBox(1, 3, 33, 3, 36, 35, oakDark, SLOT_WOOD, 'canopy_post');
  c.addBox(21, 3, 33, 23, 36, 35, oakDark, SLOT_WOOD, 'canopy_post');

  c.addBox(1, 36, 1, 3, 39, 3, goldTrim, SLOT_METAL, 'post_finial');
  c.addBox(21, 36, 1, 23, 39, 3, goldTrim, SLOT_METAL, 'post_finial');
  c.addBox(1, 36, 33, 3, 39, 35, goldTrim, SLOT_METAL, 'post_finial');
  c.addBox(21, 36, 33, 23, 39, 35, goldTrim, SLOT_METAL, 'post_finial');

  // Chamfered bedstead side rails, under-bed linen drawer with brass pull, headboard & footboard
  c.addBox(2, 5, 3, 22, 9, 33, oakCarved, SLOT_WOOD, 'bedstead_box_frame');
  c.addBox(8, 5, 14, 16, 8, 23, oakPanel, SLOT_WOOD, 'underbed_trundle_drawer');
  c.addBox(22, 6, 18, 23, 7, 20, goldTrim, SLOT_METAL, 'trundle_brass_pull');
  c.addBox(3, 7, 34, 5, 9, 35, wroughtIron, SLOT_METAL, 'footboard_riveted_bracket');
  c.addBox(19, 7, 34, 21, 9, 35, wroughtIron, SLOT_METAL, 'footboard_riveted_bracket');

  c.addBox(3, 9, 2, 21, 20, 4, oakCarved, SLOT_WOOD, 'carved_headboard');
  c.addBox(6, 20, 2, 18, 23, 4, oakDark, SLOT_WOOD, 'headboard_arch_crest');
  c.addBox(10, 14, 4, 14, 18, 5, goldTrim, SLOT_METAL, 'morningstar_sun_medallion');
  c.addBox(3, 9, 32, 21, 14, 34, oakCarved, SLOT_WOOD, 'panelled_footboard');
  c.addBox(6, 10, 34, 18, 13, 35, oakPanel, SLOT_WOOD, 'footboard_relief_panel');

  // Thick linen mattress, twin plumped pillows & folded gold-trimmed burgundy brocade duvet
  c.addBox(3, 9, 4, 21, 12, 32, linenCream, SLOT_WOOD, 'linen_mattress');
  c.addBox(4, 12, 5, 11, 14, 10, linenCream, SLOT_WOOD, 'bolster_pillow_left');
  c.addBox(13, 12, 5, 20, 14, 10, linenCream, SLOT_WOOD, 'bolster_pillow_right');
  c.addBox(3, 12, 12, 21, 13, 32, brocadeBurgundy, SLOT_WOOD, 'brocade_duvet');
  c.addBox(3, 12, 12, 21, 14, 14, goldTrim, SLOT_METAL, 'duvet_gold_fold');

  // Upper tester canopy frame & fabric ceiling (y = 34..37)
  c.addBox(1, 34, 1, 23, 36, 3, oakDark, SLOT_WOOD, 'canopy_tester_beam');
  c.addBox(1, 34, 33, 23, 36, 35, oakDark, SLOT_WOOD, 'canopy_tester_beam');
  c.addBox(1, 34, 3, 3, 36, 33, oakDark, SLOT_WOOD, 'canopy_tester_beam');
  c.addBox(21, 34, 3, 23, 36, 33, oakDark, SLOT_WOOD, 'canopy_tester_beam');
  c.addBox(3, 35, 3, 21, 36, 33, brocadeBurgundy, SLOT_WOOD, 'canopy_ceiling_cloth');

  // Scalloped upper valances & gathered corner curtain drapes with brass tiebacks
  c.addBox(3, 31, 3, 21, 34, 4, curtainDusk, SLOT_WOOD, 'canopy_valance');
  c.addBox(3, 31, 32, 21, 34, 33, curtainDusk, SLOT_WOOD, 'canopy_valance');
  c.addBox(2, 31, 4, 3, 34, 32, curtainDusk, SLOT_WOOD, 'canopy_valance');
  c.addBox(21, 31, 4, 22, 34, 32, curtainDusk, SLOT_WOOD, 'canopy_valance');

  c.addBox(1, 13, 3, 4, 31, 7, curtainDusk, SLOT_WOOD, 'corner_curtain_drape');
  c.addBox(20, 13, 3, 23, 31, 7, curtainDusk, SLOT_WOOD, 'corner_curtain_drape');
  c.addBox(1, 13, 29, 4, 31, 33, curtainDusk, SLOT_WOOD, 'corner_curtain_drape');
  c.addBox(20, 13, 29, 23, 31, 33, curtainDusk, SLOT_WOOD, 'corner_curtain_drape');

  c.addBox(1, 18, 3, 4, 19, 7, goldTrim, SLOT_METAL, 'curtain_brass_tieback');
  c.addBox(20, 18, 3, 23, 19, 7, goldTrim, SLOT_METAL, 'curtain_brass_tieback');
  c.addBox(1, 18, 29, 4, 19, 33, goldTrim, SLOT_METAL, 'curtain_brass_tieback');
  c.addBox(20, 18, 29, 23, 19, 33, goldTrim, SLOT_METAL, 'curtain_brass_tieback');

  return c;
}

/**
 * 10. c1_furn_pine_traveler_bunk_bed (1x3, bed_rest, 14x34x36 voxels -> 0.84m x 2.04m x 2.16m)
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
  c.addBox(3, 2, 13, 12, 5, 23, pineLight, SLOT_WOOD, 'underbunk_gear_drawer');
  c.addBox(12, 3, 17, 13, 4, 19, brass, SLOT_METAL, 'gear_drawer_pull');
  c.addBox(3, 7, 1, 11, 13, 3, pineLight, SLOT_WOOD, 'lower_headboard');
  c.addBox(3, 7, 33, 11, 11, 35, pineLight, SLOT_WOOD, 'lower_footboard');
  c.addBox(2, 7, 3, 12, 9, 33, mattressLinen, SLOT_WOOD, 'lower_mattress');
  c.addBox(3, 9, 4, 11, 11, 9, mattressLinen, SLOT_WOOD, 'lower_pillow');
  c.addBox(2, 9, 11, 12, 10, 33, woolBlanket, SLOT_WOOD, 'lower_wool_blanket');

  // Upper bunk deck, riveted iron corner gussets, guardrails, mattress, pillow & blanket
  c.addBox(1, 20, 2, 13, 22, 34, pineMid, SLOT_WOOD, 'upper_bunk_frame');
  c.addBox(1, 19, 33, 3, 21, 35, wroughtIron, SLOT_METAL, 'riveted_bunk_gusset');
  c.addBox(11, 19, 33, 13, 21, 35, wroughtIron, SLOT_METAL, 'riveted_bunk_gusset');
  c.addBox(3, 22, 1, 11, 29, 3, pineLight, SLOT_WOOD, 'upper_headboard');
  c.addBox(3, 22, 33, 11, 27, 35, pineLight, SLOT_WOOD, 'upper_footboard');
  c.addBox(1, 26, 3, 2, 28, 33, pineDark, SLOT_WOOD, 'upper_guardrail_west');
  c.addBox(12, 26, 3, 13, 28, 24, pineDark, SLOT_WOOD, 'upper_guardrail_east');
  c.addBox(2, 22, 3, 12, 24, 33, mattressLinen, SLOT_WOOD, 'upper_mattress');
  c.addBox(3, 24, 4, 11, 26, 9, mattressLinen, SLOT_WOOD, 'upper_pillow');
  c.addBox(2, 24, 11, 12, 25, 33, woolBlanket, SLOT_WOOD, 'upper_wool_blanket');

  // Hanging traveler pouch on post peg (+Z footboard)
  c.addBox(5, 14, 34, 9, 19, 35, leatherPack, SLOT_WOOD, 'footboard_travel_satchel');
  c.addBox(6, 19, 33, 8, 22, 35, brass, SLOT_METAL, 'satchel_brass_hook');

  // Side boarding ladder (+X side, z = 25..32, grounded at y = 0) with iron top hooks
  c.addBox(12, 0, 25, 14, 24, 26, pineDark, SLOT_WOOD, 'ladder_stile');
  c.addBox(12, 0, 31, 14, 24, 32, pineDark, SLOT_WOOD, 'ladder_stile');
  c.addBox(13, 4, 26, 14, 5, 31, pineLight, SLOT_WOOD, 'ladder_rung');
  c.addBox(13, 9, 26, 14, 10, 31, pineLight, SLOT_WOOD, 'ladder_rung');
  c.addBox(13, 14, 26, 14, 15, 31, pineLight, SLOT_WOOD, 'ladder_rung');
  c.addBox(13, 19, 26, 14, 20, 31, pineLight, SLOT_WOOD, 'ladder_rung');
  c.addBox(11, 21, 25, 14, 22, 32, wroughtIron, SLOT_METAL, 'ladder_iron_bracket');

  return c;
}

/**
 * 11. c1_furn_mithril_clasped_camphor_chest (2x1, storage_chest, 24x14x12 voxels -> 1.44m x 0.84m x 0.72m)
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

  // Dovetailed aromatic camphorwood chest box (y = 2..9)
  c.addBox(2, 2, 2, 22, 9, 10, camphorWarm, SLOT_WOOD, 'camphor_chest_body');

  // Forged iron corner angle bindings & brass rivet studs
  c.addBox(1, 2, 1, 3, 9, 3, wroughtIron, SLOT_METAL, 'iron_corner_binding');
  c.addBox(21, 2, 1, 23, 9, 3, wroughtIron, SLOT_METAL, 'iron_corner_binding');
  c.addBox(1, 2, 9, 3, 9, 11, wroughtIron, SLOT_METAL, 'iron_corner_binding');
  c.addBox(21, 2, 9, 23, 9, 11, wroughtIron, SLOT_METAL, 'iron_corner_binding');
  c.addBox(2, 8, 10, 3, 9, 11, brassStud, SLOT_METAL, 'corner_brass_rivet');
  c.addBox(21, 8, 10, 22, 9, 11, brassStud, SLOT_METAL, 'corner_brass_rivet');

  // Rear forged-iron riveted lid hinges (-Z face)
  c.addBox(5, 7, 1, 6, 10, 2, wroughtIron, SLOT_METAL, 'rear_riveted_lid_hinge');
  c.addBox(18, 7, 1, 19, 10, 2, wroughtIron, SLOT_METAL, 'rear_riveted_lid_hinge');

  // Stepped vaulted coffer lid (y = 9..13)
  c.addBox(1, 9, 1, 23, 11, 11, camphorLid, SLOT_WOOD, 'vaulted_lid_lower');
  c.addBox(2, 11, 2, 22, 12, 10, camphorLid, SLOT_WOOD, 'vaulted_lid_mid');
  c.addBox(3, 12, 3, 21, 13, 9, camphorWarm, SLOT_WOOD, 'vaulted_lid_crown');

  // Twin wrought-iron strapping bands over body & vaulted lid
  c.addBox(6, 2, 1, 8, 12, 11, wroughtIron, SLOT_METAL, 'iron_lid_strap');
  c.addBox(16, 2, 1, 18, 12, 11, wroughtIron, SLOT_METAL, 'iron_lid_strap');

  // Side wrought-iron carry handles
  c.addBox(0, 5, 4, 2, 7, 8, wroughtIron, SLOT_METAL, 'side_carry_handle');
  c.addBox(22, 5, 4, 24, 7, 8, wroughtIron, SLOT_METAL, 'side_carry_handle');

  // Luminous silver-blue mithril escutcheon lock plate, clasp & crimson wax customs tag
  c.addBox(10, 6, 10, 14, 10, 11, mithrilSilver, SLOT_METAL, 'mithril_escutcheon');
  c.addBox(11, 8, 11, 13, 11, 12, mithrilCore, SLOT_METAL, 'mithril_clasp_hasp');
  c.addBox(11, 6, 11, 13, 7, 12, mithrilSilver, SLOT_METAL, 'mithril_lock_bolt');
  c.addBox(14, 5, 10, 16, 7, 11, waxSeal, SLOT_WOOD, 'customs_wax_tag');

  return c;
}

/**
 * 12. c1_furn_octagonal_oak_ale_cask_rack (2x1, storage_chest, 24x18x12 voxels -> 1.44m x 1.08m x 0.72m)
 * Strictly stepped octagonal casks (octagonal_cask) with zero smooth primitives.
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

  // 4 grounded cellar trestle legs (y = 0..7)
  c.addBox(2, 0, 2, 4, 7, 4, cradleDark, SLOT_WOOD, 'rack_trestle_leg');
  c.addBox(20, 0, 2, 22, 7, 4, cradleDark, SLOT_WOOD, 'rack_trestle_leg');
  c.addBox(2, 0, 8, 4, 7, 10, cradleDark, SLOT_WOOD, 'rack_trestle_leg');
  c.addBox(20, 0, 8, 22, 7, 10, cradleDark, SLOT_WOOD, 'rack_trestle_leg');

  // Longitudinal cradle rails, cross-stretchers & notched chock saddles
  c.addBox(1, 5, 2, 23, 7, 4, cradleDark, SLOT_WOOD, 'cradle_beam_rear');
  c.addBox(1, 5, 8, 23, 7, 10, cradleDark, SLOT_WOOD, 'cradle_beam_front');
  c.addBox(11, 2, 2, 13, 7, 10, cradleDark, SLOT_WOOD, 'center_trestle_brace');

  // Floor oak drip tray beneath spigots + pewter tasting mug (+Z front, y = 0..4)
  c.addBox(4, 0, 10, 20, 2, 12, cradleDark, SLOT_WOOD, 'ale_drip_tray');
  c.addBox(11, 2, 10, 13, 4, 12, pewterMug, SLOT_METAL, 'cellar_tasting_mug');

  // Left octagonal_cask (x around 6, y around 11, z = 1..10)
  c.addBox(4, 7, 1, 9, 15, 10, caskOak, SLOT_WOOD, 'octagonal_cask');
  c.addBox(3, 8, 1, 10, 14, 10, caskOak, SLOT_WOOD, 'octagonal_cask');
  c.addBox(2, 9, 1, 11, 13, 10, caskOak, SLOT_WOOD, 'octagonal_cask');
  c.addBox(4, 8, 10, 9, 14, 11, caskHead, SLOT_WOOD, 'octagonal_cask_head');

  // Right octagonal_cask (x around 17, y around 11, z = 1..10)
  c.addBox(15, 7, 1, 20, 15, 10, caskOak, SLOT_WOOD, 'octagonal_cask');
  c.addBox(14, 8, 1, 21, 14, 10, caskOak, SLOT_WOOD, 'octagonal_cask');
  c.addBox(13, 9, 1, 22, 13, 10, caskOak, SLOT_WOOD, 'octagonal_cask');
  c.addBox(15, 8, 10, 20, 14, 11, caskHead, SLOT_WOOD, 'octagonal_cask_head');

  // Stepped forged iron barrel hoops, copper rivet studs & top bung plugs
  c.addBox(3, 7, 2, 10, 15, 3, ironHoop, SLOT_METAL, 'octagonal_cask_hoop');
  c.addBox(3, 7, 8, 10, 15, 9, ironHoop, SLOT_METAL, 'octagonal_cask_hoop');
  c.addBox(14, 7, 2, 21, 15, 3, ironHoop, SLOT_METAL, 'octagonal_cask_hoop');
  c.addBox(14, 7, 8, 21, 15, 9, ironHoop, SLOT_METAL, 'octagonal_cask_hoop');
  c.addBox(6, 14, 8, 7, 15, 10, copperRivet, SLOT_METAL, 'hoop_copper_rivet');
  c.addBox(17, 14, 8, 18, 15, 10, copperRivet, SLOT_METAL, 'hoop_copper_rivet');
  c.addBox(6, 15, 5, 7, 17, 6, caskHead, SLOT_WOOD, 'bung_stopper');
  c.addBox(17, 15, 5, 18, 17, 6, caskHead, SLOT_WOOD, 'bung_stopper');

  // Twin front brass spigot taps & T-handles (+Z face)
  c.addBox(6, 9, 11, 7, 10, 12, brassTap, SLOT_METAL, 'brass_spigot_tap');
  c.addBox(5, 10, 11, 8, 11, 12, brassTap, SLOT_METAL, 'spigot_t_handle');
  c.addBox(17, 9, 11, 18, 10, 12, brassTap, SLOT_METAL, 'brass_spigot_tap');
  c.addBox(16, 10, 11, 19, 11, 12, brassTap, SLOT_METAL, 'spigot_t_handle');

  return c;
}

/**
 * 13. c1_furn_trestle_feast_dining_table (3x2, dining_table, 36x18x24 voxels -> 2.16m x 1.08m x 1.44m)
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

  // Twin H-frame grounded trestle floor skids, vertical posts & pegged stretcher beam
  c.addBox(5, 0, 7, 8, 2, 17, oakDark, SLOT_WOOD, 'trestle_floor_skid');
  c.addBox(28, 0, 7, 31, 2, 17, oakDark, SLOT_WOOD, 'trestle_floor_skid');
  c.addBox(6, 2, 9, 8, 12, 11, oakDark, SLOT_WOOD, 'trestle_post');
  c.addBox(6, 2, 13, 8, 12, 15, oakDark, SLOT_WOOD, 'trestle_post');
  c.addBox(28, 2, 9, 30, 12, 11, oakDark, SLOT_WOOD, 'trestle_post');
  c.addBox(28, 2, 13, 30, 12, 15, oakDark, SLOT_WOOD, 'trestle_post');
  c.addBox(4, 3, 11, 32, 5, 13, oakMid, SLOT_WOOD, 'pegged_stretcher_beam');
  c.addBox(5, 11, 7, 9, 12, 17, oakDark, SLOT_WOOD, 'trestle_upper_bearer');
  c.addBox(27, 11, 7, 31, 12, 17, oakDark, SLOT_WOOD, 'trestle_upper_bearer');

  // Chamfered oak tabletop with herringbone parquetry center inlay & brass corner rivets
  c.addBox(2, 12, 6, 34, 14, 18, oakParquetA, SLOT_WOOD, 'tabletop_slab');
  c.addBox(6, 13, 8, 17, 14, 16, oakParquetB, SLOT_WOOD, 'parquetry_inlay');
  c.addBox(19, 13, 8, 30, 14, 16, oakParquetB, SLOT_WOOD, 'parquetry_inlay');
  c.addBox(2, 13, 6, 4, 14, 8, brass, SLOT_METAL, 'table_corner_clasp');
  c.addBox(32, 13, 6, 34, 14, 8, brass, SLOT_METAL, 'table_corner_clasp');
  c.addBox(2, 13, 16, 4, 14, 18, brass, SLOT_METAL, 'table_corner_clasp');
  c.addBox(32, 13, 16, 34, 14, 18, brass, SLOT_METAL, 'table_corner_clasp');

  // 4 grounded oak dining benches positioned at the 4 seat stations
  c.addBox(6, 0, 19, 8, 7, 23, oakDark, SLOT_WOOD, 'dining_bench_leg');
  c.addBox(13, 0, 19, 15, 7, 23, oakDark, SLOT_WOOD, 'dining_bench_leg');
  c.addBox(5, 7, 19, 16, 8, 23, benchSeat, SLOT_WOOD, 'dining_bench_seat');

  c.addBox(21, 0, 19, 23, 7, 23, oakDark, SLOT_WOOD, 'dining_bench_leg');
  c.addBox(28, 0, 19, 30, 7, 23, oakDark, SLOT_WOOD, 'dining_bench_leg');
  c.addBox(20, 7, 19, 31, 8, 23, benchSeat, SLOT_WOOD, 'dining_bench_seat');

  c.addBox(6, 0, 1, 8, 7, 5, oakDark, SLOT_WOOD, 'dining_bench_leg');
  c.addBox(13, 0, 1, 15, 7, 5, oakDark, SLOT_WOOD, 'dining_bench_leg');
  c.addBox(5, 7, 1, 16, 8, 5, benchSeat, SLOT_WOOD, 'dining_bench_seat');

  c.addBox(21, 0, 1, 23, 7, 5, oakDark, SLOT_WOOD, 'dining_bench_leg');
  c.addBox(28, 0, 1, 30, 7, 5, oakDark, SLOT_WOOD, 'dining_bench_leg');
  c.addBox(20, 7, 1, 31, 8, 5, benchSeat, SLOT_WOOD, 'dining_bench_seat');

  // Centerpiece brass twin-candle holder, glazed wine pitcher & 4 pewter feast trenchers
  c.addBox(17, 14, 11, 19, 16, 13, brass, SLOT_METAL, 'table_candelabrum');
  c.addBox(16, 15, 11, 20, 16, 13, brass, SLOT_METAL, 'candelabrum_arms');
  c.addBox(16, 16, 11, 17, 17, 12, candleWax, SLOT_WOOD, 'feast_candle');
  c.addBox(19, 16, 12, 20, 17, 13, candleWax, SLOT_WOOD, 'feast_candle');
  c.addBox(16, 17, 11, 17, 18, 12, flameGlow, SLOT_METAL, 'candle_flame');
  c.addBox(19, 17, 12, 20, 18, 13, flameGlow, SLOT_METAL, 'candle_flame');
  c.addBox(14, 14, 11, 16, 17, 13, wineJug, SLOT_WOOD, 'glazed_wine_pitcher');

  c.addBox(9, 14, 14, 12, 15, 17, pewter, SLOT_METAL, 'pewter_trencher');
  c.addBox(24, 14, 14, 27, 15, 17, pewter, SLOT_METAL, 'pewter_trencher');
  c.addBox(9, 14, 7, 12, 15, 10, pewter, SLOT_METAL, 'pewter_trencher');
  c.addBox(24, 14, 7, 27, 15, 10, pewter, SLOT_METAL, 'pewter_trencher');

  return c;
}

/**
 * 14. c1_furn_brass_six_arm_candelabra (1x1, lighting, 12x29x12 voxels -> 0.72m x 1.74m x 0.72m)
 * Strictly stepped six-arm candelabra (stepped_chandelier style arms, zero smooth primitives).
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
  c.addBox(3, 1, 3, 9, 3, 9, bronzeBase, SLOT_METAL, 'stepped_pedestal_lower');
  c.addBox(4, 3, 4, 8, 5, 8, copperCollar, SLOT_METAL, 'stepped_pedestal_upper');

  // Fluted-stepped central shaft, ruby glass knop & bronze collar (y = 5..23)
  c.addBox(5, 5, 5, 7, 23, 7, brassBright, SLOT_METAL, 'central_brass_shaft');
  c.addBox(4, 10, 4, 8, 12, 8, bronzeBase, SLOT_METAL, 'shaft_knop_lower');
  c.addBox(4, 16, 4, 8, 18, 8, rubyKnop, SLOT_METAL, 'shaft_ruby_knop');

  // 6 radiating face-connected stepped scroll arms (stepped_chandelier arm topology)
  c.addBox(1, 19, 5, 5, 20, 7, brassBright, SLOT_METAL, 'stepped_chandelier_arm');
  c.addBox(7, 19, 5, 11, 20, 7, brassBright, SLOT_METAL, 'stepped_chandelier_arm');
  c.addBox(5, 20, 1, 7, 21, 5, brassBright, SLOT_METAL, 'stepped_chandelier_arm');
  c.addBox(5, 20, 7, 7, 21, 11, brassBright, SLOT_METAL, 'stepped_chandelier_arm');
  c.addBox(2, 22, 2, 6, 23, 6, brassBright, SLOT_METAL, 'stepped_chandelier_arm');
  c.addBox(6, 22, 6, 10, 23, 10, brassBright, SLOT_METAL, 'stepped_chandelier_arm');

  // 6 square drip bobeche cups, 6 beeswax pillar candles & 6 warm-glow flame voxels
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
    c.addBox(t.x, t.y + 1, t.z, t.x + 2, t.y + 4, t.z + 2, beeswax, SLOT_WOOD, 'beeswax_candle');
    c.addBox(t.x, t.y + 4, t.z, t.x + 1, t.y + 6, t.z + 1, warmFlame, SLOT_METAL, 'candle_flame_tip');
  }

  return c;
}

/**
 * 15. c1_furn_embroidered_companion_pet_bed (1x1, pet_bed, 12x7x12 voxels -> 0.72m x 0.42m x 0.72m)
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

  // 4 grounded chamfered cedar corner pads & low cedar tray base (y = 0..2)
  c.addBox(1, 0, 1, 3, 1, 3, cedarDark, SLOT_WOOD, 'pet_bed_foot');
  c.addBox(9, 0, 1, 11, 1, 3, cedarDark, SLOT_WOOD, 'pet_bed_foot');
  c.addBox(1, 0, 9, 3, 1, 11, cedarDark, SLOT_WOOD, 'pet_bed_foot');
  c.addBox(9, 0, 9, 11, 1, 11, cedarDark, SLOT_WOOD, 'pet_bed_foot');
  c.addBox(1, 1, 1, 11, 2, 11, cedarFrame, SLOT_WOOD, 'cedar_tray_base');

  // 4 riveted brass corner clasps & engraved front nameplate (+Z low threshold)
  c.addBox(1, 1, 10, 2, 3, 11, goldEmbroidery, SLOT_METAL, 'brass_corner_tack');
  c.addBox(10, 1, 10, 11, 3, 11, goldEmbroidery, SLOT_METAL, 'brass_corner_tack');
  c.addBox(1, 1, 1, 2, 3, 2, goldEmbroidery, SLOT_METAL, 'brass_corner_tack');
  c.addBox(10, 1, 1, 11, 3, 2, goldEmbroidery, SLOT_METAL, 'brass_corner_tack');
  c.addBox(4, 1, 11, 8, 2, 12, goldEmbroidery, SLOT_METAL, 'pet_brass_nameplate');

  // Side miniature glazed water dish docked to front-right corner pad
  c.addBox(8, 0, 10, 11, 2, 12, cedarFrame, SLOT_WOOD, 'pet_dish_coaster');
  c.addBox(9, 2, 10, 11, 3, 12, waterDishBlue, SLOT_WOOD, 'pet_water_bowl');

  // Three-sided plush velvet bolster rim + front low entry cheeks (y = 2..6)
  c.addBox(1, 2, 1, 11, 6, 3, velvetRim, SLOT_WOOD, 'velvet_bolster_back');
  c.addBox(1, 2, 3, 3, 6, 10, velvetRim, SLOT_WOOD, 'velvet_bolster_left');
  c.addBox(9, 2, 3, 11, 6, 10, velvetRim, SLOT_WOOD, 'velvet_bolster_right');
  c.addBox(1, 2, 9, 4, 5, 11, velvetHighlight, SLOT_WOOD, 'velvet_entry_cheek');
  c.addBox(8, 2, 9, 11, 5, 11, velvetHighlight, SLOT_WOOD, 'velvet_entry_cheek');

  // Quilted inner plush cushion with gold embroidered crest (y = 2..4)
  c.addBox(3, 2, 3, 9, 4, 10, cushionCream, SLOT_WOOD, 'quilted_pet_cushion');
  c.addBox(5, 3, 5, 7, 4, 8, goldEmbroidery, SLOT_METAL, 'embroidered_crest_thread');

  // Small stitched linen bone-bolster toy tucked inside right corner
  c.addBox(6, 4, 4, 9, 5, 5, linenToy, SLOT_WOOD, 'stitched_bone_toy');
  c.addBox(6, 4, 3, 7, 5, 6, linenToy, SLOT_WOOD, 'stitched_bone_knot');
  c.addBox(8, 4, 3, 9, 5, 6, linenToy, SLOT_WOOD, 'stitched_bone_knot');

  return c;
}

/**
 * 16. c1_furn_carved_guild_standing_signboard (1x1, decor, 12x31x12 voxels -> 0.72m x 1.86m x 0.72m)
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

  // Grounded cross-footed oak sled skids & chamfered stone ballast blocks (y = 0..4)
  c.addBox(1, 0, 2, 3, 2, 10, oakPost, SLOT_WOOD, 'sign_sled_skid');
  c.addBox(9, 0, 2, 11, 2, 10, oakPost, SLOT_WOOD, 'sign_sled_skid');
  c.addBox(1, 2, 5, 11, 4, 7, oakPost, SLOT_WOOD, 'sign_base_crossbeam');
  c.addBox(3, 0, 4, 9, 2, 8, ballastStone, SLOT_WOOD, 'ballast_stone_block');

  // Forged iron base corner gussets & brass rivet heads
  c.addBox(1, 2, 4, 3, 6, 8, wroughtIron, SLOT_METAL, 'iron_base_gusset');
  c.addBox(9, 2, 4, 11, 6, 8, wroughtIron, SLOT_METAL, 'iron_base_gusset');
  c.addBox(1, 4, 8, 2, 5, 9, gildedBrass, SLOT_METAL, 'gusset_rivet_stud');
  c.addBox(10, 4, 8, 11, 5, 9, gildedBrass, SLOT_METAL, 'gusset_rivet_stud');

  // Twin mortised oak upright posts & overhead hanging beam (y = 4..27)
  c.addBox(1, 4, 5, 3, 27, 7, oakPost, SLOT_WOOD, 'sign_upright_post');
  c.addBox(9, 4, 5, 11, 27, 7, oakPost, SLOT_WOOD, 'sign_upright_post');
  c.addBox(3, 7, 5, 9, 8, 7, oakPost, SLOT_WOOD, 'lower_spreader_bar');
  c.addBox(0, 25, 5, 12, 27, 7, oakPost, SLOT_WOOD, 'overhead_hanging_beam');

  // Stepped pitched slate weather-canopy & ridge cap (y = 27..31)
  c.addBox(0, 27, 3, 12, 28, 9, slateRoof, SLOT_WOOD, 'weather_hood_eave');
  c.addBox(1, 28, 4, 11, 30, 8, slateRoof, SLOT_WOOD, 'weather_hood_slope');
  c.addBox(1, 30, 5, 11, 31, 7, gildedBrass, SLOT_METAL, 'weather_hood_ridge');

  // Twin riveted iron-and-brass hanging shackles, double-sided carved walnut plaque & crimson pennant
  c.addBox(4, 23, 5, 5, 25, 7, wroughtIron, SLOT_METAL, 'hanging_iron_shackle');
  c.addBox(7, 23, 5, 8, 25, 7, wroughtIron, SLOT_METAL, 'hanging_iron_shackle');

  c.addBox(3, 11, 5, 9, 23, 7, walnutPlaque, SLOT_WOOD, 'double_sided_plaque');
  c.addBox(3, 11, 4, 9, 12, 8, gildedBrass, SLOT_METAL, 'plaque_gilded_border');
  c.addBox(3, 22, 4, 9, 23, 8, gildedBrass, SLOT_METAL, 'plaque_gilded_border');
  c.addBox(4, 14, 7, 8, 20, 8, bannerCrimson, SLOT_WOOD, 'front_crimson_escutcheon');
  c.addBox(5, 15, 7, 7, 19, 8, gildedBrass, SLOT_METAL, 'front_relief_crest');
  c.addBox(4, 14, 4, 8, 20, 5, bannerCrimson, SLOT_WOOD, 'back_crimson_escutcheon');
  c.addBox(5, 15, 4, 7, 19, 5, gildedBrass, SLOT_METAL, 'back_relief_crest');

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
