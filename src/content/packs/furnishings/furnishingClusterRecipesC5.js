/**
 * @file src/content/packs/furnishings/furnishingClusterRecipesC5.js
 * Round C5 expansion: 18 high-frequency interior, wall-leaning, and tabletop micro-voxel
 * life-detail furnishing clusters (c5_furn_*) for pack_c1_furnishings_interior_fixtures.
 *
 * Every recipe operates in integer micro-voxel units (voxelSizeMeters = 0.06m), grounded at y = 0,
 * using 100% axis-aligned stepped micro-voxel boxes (zero smooth primitives), >= 6 distinct colors,
 * and 0 floating voxels under strict 6-neighbor grounded BFS.
 */

import { createVoxelBoxCollector } from './voxelFurnishingMesher.js';

const SLOT_WOOD = 0;
const SLOT_METAL = 1;

/**
 * 17. c5_furn_scholar_bookcase_scattered_scrolls (3x1, display_shelf, 36x36x12 voxels)
 */
export function buildScholarBookcaseScatteredScrollsRecipe() {
  const c = createVoxelBoxCollector(36, 36, 12);
  const walnutDark = 0x452b1c;
  const walnutMid = 0x633f29;
  const walnutLight = 0x805438;
  const brass = 0xd4a448;
  const wroughtIron = 0x3a4048;
  const parchment = 0xe6dac0;
  const tomeCrimson = 0x8f2d34;
  const tomeIndigo = 0x2d4870;
  const tomeEmerald = 0x2e6b4e;

  // Grounded chamfered plinth & base scroll cabinet (y = 0..9)
  c.addBox(1, 0, 1, 35, 2, 10, walnutDark, SLOT_WOOD, 'bookcase_plinth');
  c.addBox(2, 2, 1, 34, 9, 9, walnutMid, SLOT_WOOD, 'lower_scroll_cabinet');
  c.addBox(4, 3, 9, 11, 8, 10, walnutLight, SLOT_WOOD, 'cabinet_door_panel');
  c.addBox(14, 3, 9, 21, 8, 10, walnutLight, SLOT_WOOD, 'cabinet_door_panel');
  c.addBox(24, 3, 9, 31, 8, 10, walnutLight, SLOT_WOOD, 'cabinet_door_panel');

  // Brass door pulls & riveted iron strap hinges on lower cabinet
  c.addBox(10, 5, 10, 11, 6, 11, brass, SLOT_METAL, 'cabinet_brass_pull');
  c.addBox(20, 5, 10, 21, 6, 11, brass, SLOT_METAL, 'cabinet_brass_pull');
  c.addBox(4, 4, 10, 5, 7, 11, wroughtIron, SLOT_METAL, 'riveted_hinge');
  c.addBox(14, 4, 10, 15, 7, 11, wroughtIron, SLOT_METAL, 'riveted_hinge');

  // Waist ledge, back panel, 4 carved stiles & 3 upper bookshelves (y = 9..33)
  c.addBox(0, 9, 1, 36, 10, 11, walnutDark, SLOT_WOOD, 'waist_molding_ledge');
  c.addBox(1, 10, 1, 35, 33, 3, walnutDark, SLOT_WOOD, 'bookcase_backboard');
  c.addBox(1, 10, 3, 3, 33, 9, walnutMid, SLOT_WOOD, 'bookcase_stile');
  c.addBox(12, 10, 3, 14, 33, 9, walnutMid, SLOT_WOOD, 'bookcase_stile');
  c.addBox(22, 10, 3, 24, 33, 9, walnutMid, SLOT_WOOD, 'bookcase_stile');
  c.addBox(33, 10, 3, 35, 33, 9, walnutMid, SLOT_WOOD, 'bookcase_stile');

  c.addBox(3, 16, 3, 33, 17, 9, walnutMid, SLOT_WOOD, 'bookshelf_plank');
  c.addBox(3, 22, 3, 33, 23, 9, walnutMid, SLOT_WOOD, 'bookshelf_plank');
  c.addBox(3, 28, 3, 33, 29, 9, walnutMid, SLOT_WOOD, 'bookshelf_plank');

  // Stepped chamfered crown cornice (y = 33..36)
  c.addBox(1, 33, 1, 35, 34, 10, walnutMid, SLOT_WOOD, 'cornice_frieze');
  c.addBox(0, 34, 0, 36, 36, 11, walnutDark, SLOT_WOOD, 'chamfered_crown_cornice');

  // Bound tomes & leaning folios across shelves
  c.addBox(4, 10, 4, 8, 15, 8, tomeCrimson, SLOT_WOOD, 'crimson_folio_stack');
  c.addBox(8, 10, 4, 11, 14, 8, tomeIndigo, SLOT_WOOD, 'indigo_tome_row');
  c.addBox(15, 10, 4, 19, 15, 8, tomeEmerald, SLOT_WOOD, 'emerald_tome_row');
  c.addBox(5, 17, 4, 10, 21, 8, tomeIndigo, SLOT_WOOD, 'upper_tome_row');
  c.addBox(15, 17, 4, 21, 21, 8, tomeCrimson, SLOT_WOOD, 'upper_tome_row');
  c.addBox(25, 17, 4, 31, 21, 8, tomeEmerald, SLOT_WOOD, 'upper_tome_row');
  c.addBox(4, 23, 4, 11, 27, 8, parchment, SLOT_WOOD, 'scroll_cubby_pile');
  c.addBox(15, 23, 4, 20, 27, 8, tomeIndigo, SLOT_WOOD, 'archive_codex_row');
  c.addBox(25, 29, 4, 31, 32, 8, tomeCrimson, SLOT_WOOD, 'top_codex_stack');

  // Scattered parchment scroll rolls on waist ledge & cubby
  c.addBox(19, 10, 8, 22, 12, 10, parchment, SLOT_WOOD, 'scattered_scroll_roll');
  c.addBox(20, 12, 8, 21, 13, 10, tomeCrimson, SLOT_WOOD, 'scroll_wax_ribbon');
  c.addBox(5, 29, 4, 11, 31, 8, parchment, SLOT_WOOD, 'rolled_scroll_bundle');

  // Brass upper slide rail & grounded hooked oak library ladder (x = 25..31, z = 9..12)
  c.addBox(2, 31, 9, 34, 32, 10, brass, SLOT_METAL, 'ladder_slide_rail');
  c.addBox(25, 0, 10, 26, 31, 12, walnutLight, SLOT_WOOD, 'sliding_ladder_stile');
  c.addBox(30, 0, 10, 31, 31, 12, walnutLight, SLOT_WOOD, 'sliding_ladder_stile');
  c.addBox(26, 5, 10, 30, 6, 11, walnutMid, SLOT_WOOD, 'ladder_rung');
  c.addBox(26, 11, 10, 30, 12, 11, walnutMid, SLOT_WOOD, 'ladder_rung');
  c.addBox(26, 17, 10, 30, 18, 11, walnutMid, SLOT_WOOD, 'ladder_rung');
  c.addBox(26, 23, 10, 30, 24, 11, walnutMid, SLOT_WOOD, 'ladder_rung');
  c.addBox(25, 30, 9, 26, 33, 11, brass, SLOT_METAL, 'ladder_rail_hook');
  c.addBox(30, 30, 9, 31, 33, 11, brass, SLOT_METAL, 'ladder_rail_hook');

  return c;
}

/**
 * 18. c5_furn_tavern_double_cask_tankard_rack (2x1, storage_chest, 24x32x12 voxels)
 */
export function buildTavernDoubleCaskTankardRackRecipe() {
  const c = createVoxelBoxCollector(24, 32, 12);
  const oakFrame = 0x472e1d;
  const caskOak = 0x7a5132;
  const caskStout = 0x5e3c24;
  const caskHead = 0x966742;
  const wroughtIron = 0x393f47;
  const brass = 0xd4a448;
  const pewter = 0x8e969e;
  const creamPlate = 0xe3dac6;

  // Grounded heavy oak rack uprights & front spill drip tray (y = 0..30)
  c.addBox(1, 0, 2, 4, 30, 9, oakFrame, SLOT_WOOD, 'rack_side_upright');
  c.addBox(20, 0, 2, 23, 30, 9, oakFrame, SLOT_WOOD, 'rack_side_upright');
  c.addBox(11, 0, 2, 13, 23, 9, oakFrame, SLOT_WOOD, 'rack_center_post');
  c.addBox(4, 0, 9, 20, 2, 12, oakFrame, SLOT_WOOD, 'floor_drip_tray');
  c.addBox(6, 2, 10, 8, 4, 12, pewter, SLOT_METAL, 'drip_catch_tankard');

  // Tier 1 cradle beam & twin stepped octagonal ale casks (y = 4..13)
  c.addBox(4, 4, 2, 20, 6, 9, oakFrame, SLOT_WOOD, 'lower_cradle_beam');
  c.addSteppedOctagonalPrismAlongZ(2, 10, 7, 9, 3, caskOak, SLOT_WOOD, 'octagonal_cask_lower_left');
  c.addSteppedOctagonalPrismAlongZ(2, 10, 17, 9, 3, caskOak, SLOT_WOOD, 'octagonal_cask_lower_right');
  c.addBox(5, 7, 10, 9, 11, 11, caskHead, SLOT_WOOD, 'cask_head_lower');
  c.addBox(15, 7, 10, 19, 11, 11, caskHead, SLOT_WOOD, 'cask_head_lower');
  c.addBox(4, 6, 4, 10, 12, 5, wroughtIron, SLOT_METAL, 'cask_iron_hoop');
  c.addBox(14, 6, 4, 20, 12, 5, wroughtIron, SLOT_METAL, 'cask_iron_hoop');
  c.addBox(6, 8, 11, 8, 10, 12, brass, SLOT_METAL, 'brass_spigot_lower');
  c.addBox(16, 8, 11, 18, 10, 12, brass, SLOT_METAL, 'brass_spigot_lower');

  // Tier 2 cradle beam & twin stepped octagonal stout casks (y = 13..22)
  c.addBox(4, 13, 2, 20, 15, 9, oakFrame, SLOT_WOOD, 'upper_cradle_beam');
  c.addSteppedOctagonalPrismAlongZ(2, 10, 7, 18, 3, caskStout, SLOT_WOOD, 'octagonal_cask_upper_left');
  c.addSteppedOctagonalPrismAlongZ(2, 10, 17, 18, 3, caskStout, SLOT_WOOD, 'octagonal_cask_upper_right');
  c.addBox(5, 16, 10, 9, 20, 11, caskHead, SLOT_WOOD, 'cask_head_upper');
  c.addBox(15, 16, 10, 19, 20, 11, caskHead, SLOT_WOOD, 'cask_head_upper');
  c.addBox(4, 15, 4, 10, 21, 5, wroughtIron, SLOT_METAL, 'cask_iron_hoop');
  c.addBox(14, 15, 4, 20, 21, 5, wroughtIron, SLOT_METAL, 'cask_iron_hoop');
  c.addBox(6, 17, 11, 8, 19, 12, brass, SLOT_METAL, 'brass_spigot_upper');
  c.addBox(16, 17, 11, 18, 19, 12, brass, SLOT_METAL, 'brass_spigot_upper');

  // Upper tankard & plate hutch canopy (y = 22..32)
  c.addBox(1, 22, 2, 23, 24, 10, oakFrame, SLOT_WOOD, 'hutch_plate_deck');
  c.addBox(1, 24, 2, 23, 30, 4, oakFrame, SLOT_WOOD, 'hutch_backboard');
  c.addBox(0, 30, 1, 24, 32, 11, oakFrame, SLOT_WOOD, 'hutch_cornice');

  // Upright ceramic plates & hanging pewter tankards under cornice
  c.addBox(5, 24, 4, 9, 28, 5, creamPlate, SLOT_WOOD, 'tavern_ceramic_platter');
  c.addBox(15, 24, 4, 19, 28, 5, creamPlate, SLOT_WOOD, 'tavern_ceramic_platter');
  c.addBox(6, 29, 8, 7, 30, 9, brass, SLOT_METAL, 'tankard_hook');
  c.addBox(12, 29, 8, 13, 30, 9, brass, SLOT_METAL, 'tankard_hook');
  c.addBox(17, 29, 8, 18, 30, 9, brass, SLOT_METAL, 'tankard_hook');
  c.addBox(5, 26, 7, 8, 29, 10, pewter, SLOT_METAL, 'hanging_pewter_tankard');
  c.addBox(11, 26, 7, 14, 29, 10, pewter, SLOT_METAL, 'hanging_pewter_tankard');
  c.addBox(16, 26, 7, 19, 29, 10, pewter, SLOT_METAL, 'hanging_pewter_tankard');

  return c;
}

/**
 * 19. c5_furn_masonry_fireplace_irons_log_basket (2x1, cooking_hearth, 24x36x12 voxels)
 */
export function buildMasonryFireplaceIronsLogBasketRecipe() {
  const c = createVoxelBoxCollector(24, 36, 12);
  const ashlarDark = 0x4f565e;
  const ashlarLight = 0x737c85;
  const mantelOak = 0x6e472b;
  const wroughtIron = 0x333840;
  const brass = 0xd6a648;
  const wickerBasket = 0x8f683c;
  const birchBark = 0xe8e2d5;
  const emberOrange = 0xf07124;
  const flameGold = 0xffc84d;

  // Grounded hearthstone slab (y = 0..2)
  c.addBox(0, 0, 0, 24, 2, 12, ashlarDark, SLOT_WOOD, 'hearthstone_apron');

  // Cut-stone jamb piers, fireback & corbeled lintel (y = 2..21)
  c.addBox(2, 2, 1, 22, 21, 4, ashlarDark, SLOT_WOOD, 'fireback_wall');
  c.addBox(4, 2, 4, 8, 21, 9, ashlarLight, SLOT_WOOD, 'cut_stone_jamb_left');
  c.addBox(16, 2, 4, 20, 21, 9, ashlarLight, SLOT_WOOD, 'cut_stone_jamb_right');
  c.addBox(4, 17, 4, 20, 21, 10, ashlarLight, SLOT_WOOD, 'fireplace_arch_lintel');

  // Firebox iron andirons, split birch log & glowing embers
  c.addBox(8, 2, 5, 9, 6, 9, wroughtIron, SLOT_METAL, 'hearth_andiron');
  c.addBox(15, 2, 5, 16, 6, 9, wroughtIron, SLOT_METAL, 'hearth_andiron');
  c.addBox(9, 2, 4, 15, 4, 8, emberOrange, SLOT_METAL, 'hearth_ember_bed');
  c.addBox(9, 4, 5, 15, 6, 7, birchBark, SLOT_WOOD, 'burning_birch_log');
  c.addBox(10, 6, 5, 14, 9, 7, flameGold, SLOT_METAL, 'hearth_flame_tongue');

  // Left hearthstone wrought-iron fire-irons stand (poker & tongs, x = 0..4)
  c.addBox(1, 2, 8, 4, 3, 11, wroughtIron, SLOT_METAL, 'fire_irons_base');
  c.addBox(2, 3, 9, 3, 14, 10, wroughtIron, SLOT_METAL, 'fire_irons_stanchion');
  c.addBox(1, 13, 9, 4, 14, 10, brass, SLOT_METAL, 'fire_irons_yoke');
  c.addBox(1, 4, 9, 2, 13, 10, wroughtIron, SLOT_METAL, 'forged_fire_tongs');
  c.addBox(3, 4, 9, 4, 13, 10, wroughtIron, SLOT_METAL, 'forged_fire_poker');

  // Right hearthstone woven wicker basket filled with white-bark birch logs (x = 20..24)
  c.addBox(20, 2, 7, 24, 7, 11, wickerBasket, SLOT_WOOD, 'wicker_log_basket');
  c.addBox(20, 4, 7, 24, 5, 11, wroughtIron, SLOT_METAL, 'basket_iron_hoop');
  c.addBox(21, 7, 8, 23, 11, 10, birchBark, SLOT_WOOD, 'stacked_birch_firewood');
  c.addBox(20, 7, 9, 22, 10, 11, mantelOak, SLOT_WOOD, 'split_heartwood_log');

  // Chamfered oak mantel shelf, brass mantel clock & candlesticks (y = 21..27)
  c.addBox(2, 21, 1, 22, 23, 11, mantelOak, SLOT_WOOD, 'chamfered_mantel_shelf');
  c.addBox(10, 23, 6, 14, 27, 9, brass, SLOT_METAL, 'mantel_clock_case');
  c.addBox(5, 23, 7, 7, 26, 9, brass, SLOT_METAL, 'mantel_candlestick');
  c.addBox(5, 26, 7, 6, 28, 8, flameGold, SLOT_METAL, 'mantel_candle_flame');

  // Stepped ashlar chimney breast (y = 23..36)
  c.addBox(5, 23, 1, 19, 29, 8, ashlarLight, SLOT_WOOD, 'chimney_tier1');
  c.addBox(7, 29, 1, 17, 34, 7, ashlarDark, SLOT_WOOD, 'chimney_tier2');
  c.addBox(6, 34, 1, 18, 36, 8, ashlarLight, SLOT_WOOD, 'chimney_crown');

  return c;
}

/**
 * 20. c5_furn_heraldic_tapestry_polearm_rack (2x1, decor, 24x34x12 voxels)
 */
export function buildHeraldicTapestryPolearmRackRecipe() {
  const c = createVoxelBoxCollector(24, 34, 12);
  const oakDark = 0x4a311f;
  const oakMid = 0x6b472d;
  const tapestryCrimson = 0x872630;
  const heraldicCobalt = 0x284570;
  const goldThread = 0xd9a848;
  const wroughtIron = 0x383e47;
  const steelBlade = 0xb8c4cf;
  const ashShaft = 0x8f6b47;

  // Grounded gallery wainscot base & notched polearm rack plinth (y = 0..3)
  c.addBox(1, 0, 1, 23, 3, 10, oakDark, SLOT_WOOD, 'weapon_rack_plinth');

  // Rear tall oak tapestry frame & gilded hanging rod (y = 3..34)
  c.addBox(2, 3, 1, 4, 32, 3, oakDark, SLOT_WOOD, 'tapestry_frame_stile');
  c.addBox(20, 3, 1, 22, 32, 3, oakDark, SLOT_WOOD, 'tapestry_frame_stile');
  c.addBox(0, 32, 1, 24, 34, 4, goldThread, SLOT_METAL, 'gilded_tapestry_rod');

  // Hanging heraldic brocade tapestry with cobalt escutcheon, gold crest & fringe (y = 5..32)
  c.addBox(4, 7, 2, 20, 32, 3, tapestryCrimson, SLOT_WOOD, 'crimson_tapestry_field');
  c.addBox(8, 15, 2, 16, 26, 4, heraldicCobalt, SLOT_WOOD, 'heraldic_shield_field');
  c.addBox(10, 18, 3, 14, 24, 4, goldThread, SLOT_METAL, 'heraldic_gold_lion_crest');
  c.addBox(4, 5, 2, 20, 7, 3, goldThread, SLOT_METAL, 'tapestry_gold_fringe');

  // Front standing polearm rack uprights & riveted iron locking bar (y = 3..18)
  c.addBox(3, 3, 6, 5, 18, 9, oakMid, SLOT_WOOD, 'rack_front_cheek');
  c.addBox(19, 3, 6, 21, 18, 9, oakMid, SLOT_WOOD, 'rack_front_cheek');
  c.addBox(3, 15, 6, 21, 17, 8, oakDark, SLOT_WOOD, 'notched_keeper_rail');
  c.addBox(3, 15, 8, 21, 16, 9, wroughtIron, SLOT_METAL, 'riveted_locking_bar');

  // 3 standing polearms (halberd, partisan, lucerne hammer) grounded in plinth sockets
  const shaftsX = [7, 11, 16];
  for (let i = 0; i < shaftsX.length; i += 1) {
    const sx = shaftsX[i];
    c.addBox(sx, 3, 7, sx + 2, 25, 8, ashShaft, SLOT_WOOD, 'polearm_ash_haft');
    c.addBox(sx, 22, 6, sx + 2, 24, 9, tapestryCrimson, SLOT_WOOD, 'polearm_silk_tassel');
    c.addBox(sx, 25, 7, sx + 2, 32, 8, steelBlade, SLOT_METAL, 'polearm_steel_spike');
  }
  // Distinct stepped halberd axe blade, partisan wings, and hammer beak
  c.addBox(5, 25, 7, 7, 29, 8, steelBlade, SLOT_METAL, 'halberd_axe_blade');
  c.addBox(10, 26, 7, 14, 28, 8, steelBlade, SLOT_METAL, 'partisan_wing_lug');
  c.addBox(15, 26, 7, 19, 28, 8, wroughtIron, SLOT_METAL, 'lucerne_hammer_head');

  return c;
}

/**
 * 21. c5_furn_alchemist_alembic_rainbow_vials_bench (2x1, workbench_anvil, 24x26x12 voxels)
 */
export function buildAlchemistAlembicRainbowVialsBenchRecipe() {
  const c = createVoxelBoxCollector(24, 26, 12);
  const oakDark = 0x483120;
  const oakMid = 0x6b4930;
  const slateTop = 0x3b434d;
  const redCopper = 0xc26e3e;
  const brass = 0xd6a648;
  const vialRuby = 0xd93848;
  const vialAmber = 0xf0a830;
  const vialEmerald = 0x38b878;
  const vialCerulean = 0x3b96eb;
  const vialAmethyst = 0x9b52d9;
  const parchment = 0xe8dec3;

  // 4 grounded brass-shod legs & lower carboy shelf (y = 0..14)
  c.addBox(1, 0, 1, 3, 14, 3, oakDark, SLOT_WOOD, 'bench_leg');
  c.addBox(21, 0, 1, 23, 14, 3, oakDark, SLOT_WOOD, 'bench_leg');
  c.addBox(1, 0, 9, 3, 14, 11, oakDark, SLOT_WOOD, 'bench_leg');
  c.addBox(21, 0, 9, 23, 14, 11, oakDark, SLOT_WOOD, 'bench_leg');
  c.addBox(2, 3, 2, 22, 4, 10, oakMid, SLOT_WOOD, 'reagent_lower_shelf');
  c.addBox(5, 4, 4, 9, 9, 8, vialCerulean, SLOT_METAL, 'glass_acid_carboy');
  c.addBox(14, 4, 4, 20, 8, 9, oakDark, SLOT_WOOD, 'reagent_storage_box');

  // Drawer apron with 3 brass pulls & chamfered dark-slate tabletop (y = 11..16)
  c.addBox(2, 11, 2, 22, 14, 10, oakMid, SLOT_WOOD, 'drawer_apron');
  c.addBox(5, 12, 10, 7, 13, 11, brass, SLOT_METAL, 'drawer_pull');
  c.addBox(11, 12, 10, 13, 13, 11, brass, SLOT_METAL, 'drawer_pull');
  c.addBox(17, 12, 10, 19, 13, 11, brass, SLOT_METAL, 'drawer_pull');
  c.addChamferedSlab(0, 14, 0, 24, 16, 12, oakMid, slateTop, SLOT_WOOD, 'chemical_slate_top');

  // Left crooked-neck copper alembic distillation retort & spirit flame (y = 16..26)
  c.addBox(2, 16, 3, 6, 18, 7, brass, SLOT_METAL, 'spirit_burner_stand');
  c.addBox(3, 18, 4, 5, 19, 6, vialCerulean, SLOT_METAL, 'spirit_blue_flame');
  c.addSteppedOctagonalPrismAlongY(19, 23, 4, 5, 2, redCopper, SLOT_METAL, 'copper_alembic_vessel');
  c.addBox(3, 23, 4, 6, 25, 6, redCopper, SLOT_METAL, 'alembic_dome_helm');
  c.addBox(6, 24, 4, 10, 25, 6, redCopper, SLOT_METAL, 'crooked_swan_neck');
  c.addBox(9, 18, 4, 11, 24, 6, brass, SLOT_METAL, 'condenser_coil_column');
  c.addBox(8, 16, 4, 11, 18, 7, vialEmerald, SLOT_METAL, 'distillate_receiver');

  // Open alchemical formula notebook on front right
  c.addBox(3, 16, 8, 8, 17, 11, parchment, SLOT_WOOD, 'open_formula_grimoire');

  // Stepped 2-tier wooden rack with 5 rainbow potion vials (x = 12..23)
  c.addBox(12, 16, 2, 23, 18, 7, oakDark, SLOT_WOOD, 'rainbow_vial_rack_tier1');
  c.addBox(12, 18, 2, 23, 19, 5, oakMid, SLOT_WOOD, 'rainbow_vial_rack_tier2');
  c.addBox(13, 18, 5, 14, 21, 7, vialRuby, SLOT_METAL, 'potion_vial_ruby');
  c.addBox(15, 18, 5, 16, 21, 7, vialAmber, SLOT_METAL, 'potion_vial_amber');
  c.addBox(17, 18, 5, 18, 21, 7, vialEmerald, SLOT_METAL, 'potion_vial_emerald');
  c.addBox(19, 19, 3, 20, 22, 5, vialCerulean, SLOT_METAL, 'potion_vial_cerulean');
  c.addBox(21, 19, 3, 22, 22, 5, vialAmethyst, SLOT_METAL, 'potion_vial_amethyst');

  return c;
}

/**
 * 22. c5_furn_tailor_dressform_silk_bolts_table (2x2, workbench_anvil, 24x28x24 voxels)
 */
export function buildTailorDressformSilkBoltsTableRecipe() {
  const c = createVoxelBoxCollector(24, 28, 24);
  const walnutDark = 0x4a3120;
  const walnutLight = 0x7d5638;
  const linenForm = 0xe3d8c1;
  const brass = 0xd6a648;
  const steelShears = 0xb8c2cc;
  const silkCrimson = 0x9e2d38;
  const silkTeal = 0x2b7a78;
  const silkSaffron = 0xd99e36;
  const velvetPlum = 0x63325c;

  // Rear-left grounded walnut tripod & padded tailor dressform mannequin (x = 2..10, z = 2..10)
  c.addBox(2, 0, 5, 10, 2, 7, walnutDark, SLOT_WOOD, 'dressform_tripod_cross_x');
  c.addBox(5, 0, 2, 7, 2, 10, walnutDark, SLOT_WOOD, 'dressform_tripod_cross_z');
  c.addBox(5, 2, 5, 7, 13, 7, walnutDark, SLOT_WOOD, 'dressform_pedestal_shaft');
  c.addBox(4, 13, 4, 8, 15, 8, linenForm, SLOT_WOOD, 'dressform_hip_block');
  c.addBox(4, 15, 5, 8, 19, 7, silkCrimson, SLOT_WOOD, 'pinned_velvet_waist');
  c.addBox(3, 19, 4, 9, 24, 8, linenForm, SLOT_WOOD, 'dressform_bust_torso');
  c.addBox(3, 19, 7, 9, 23, 9, silkCrimson, SLOT_WOOD, 'draped_bodice_front');
  c.addBox(3, 18, 4, 9, 19, 9, brass, SLOT_METAL, 'tailor_measuring_tape');
  c.addBox(5, 24, 5, 7, 27, 7, brass, SLOT_METAL, 'dressform_neck_finial');

  // Front & right grounded cutting table with lower fabric shelf & drawer apron
  c.addBox(2, 0, 13, 4, 14, 15, walnutDark, SLOT_WOOD, 'cutting_table_leg');
  c.addBox(20, 0, 13, 22, 14, 15, walnutDark, SLOT_WOOD, 'cutting_table_leg');
  c.addBox(2, 0, 20, 4, 14, 22, walnutDark, SLOT_WOOD, 'cutting_table_leg');
  c.addBox(20, 0, 20, 22, 14, 22, walnutDark, SLOT_WOOD, 'cutting_table_leg');
  c.addBox(13, 0, 3, 15, 14, 5, walnutDark, SLOT_WOOD, 'wing_table_leg');
  c.addBox(20, 0, 3, 22, 14, 5, walnutDark, SLOT_WOOD, 'wing_table_leg');

  c.addBox(3, 3, 14, 21, 4, 21, walnutLight, SLOT_WOOD, 'lower_bolt_shelf');
  c.addBox(14, 3, 4, 21, 4, 14, walnutLight, SLOT_WOOD, 'wing_bolt_shelf');
  c.addBox(3, 11, 14, 21, 14, 21, walnutDark, SLOT_WOOD, 'cutting_table_apron');
  c.addBox(9, 12, 21, 12, 13, 22, brass, SLOT_METAL, 'tailor_drawer_pull');

  // Overhanging chamfered tailor cutting tabletops (y = 14..16)
  c.addChamferedSlab(1, 14, 12, 23, 16, 23, walnutDark, walnutLight, SLOT_WOOD, 'cutting_table_main');
  c.addChamferedSlab(12, 14, 2, 23, 16, 13, walnutDark, walnutLight, SLOT_WOOD, 'cutting_table_wing');

  // Stacked silk & velvet cloth bolts on wing, lower shelf, and unrolled swatch on main table
  c.addBox(14, 16, 4, 21, 18, 7, silkTeal, SLOT_WOOD, 'teal_silk_bolt');
  c.addBox(14, 16, 7, 21, 18, 10, silkSaffron, SLOT_WOOD, 'saffron_silk_bolt');
  c.addBox(15, 18, 5, 21, 20, 9, velvetPlum, SLOT_WOOD, 'plum_velvet_bolt');
  c.addBox(6, 4, 15, 16, 7, 19, silkCrimson, SLOT_WOOD, 'stored_crimson_bolt');

  c.addBox(4, 16, 14, 13, 17, 20, silkTeal, SLOT_WOOD, 'unrolled_cutting_swatch');
  c.addBox(15, 16, 16, 18, 17, 18, steelShears, SLOT_METAL, 'tailor_steel_shears');
  c.addBox(19, 16, 18, 21, 18, 20, silkCrimson, SLOT_WOOD, 'tomato_pincushion');

  return c;
}

/**
 * 23. c5_furn_corner_terracotta_fern_candelabrum (1x1, lighting, 12x28x12 voxels)
 */
export function buildCornerTerracottaFernCandelabrumRecipe() {
  const c = createVoxelBoxCollector(12, 28, 12);
  const plinthOak = 0x4f3522;
  const terracotta = 0xb85a38;
  const terracottaRim = 0xd17049;
  const richSoil = 0x33241b;
  const fernDeep = 0x29663e;
  const fernBright = 0x4ea35a;
  const wroughtIron = 0x383e47;
  const brass = 0xd6a648;
  const beeswax = 0xf2ead5;
  const warmFlame = 0xffc64d;

  // Grounded corner parquetry plinth tray uniting urn & candelabrum (y = 0..2)
  c.addBox(1, 0, 1, 11, 2, 11, plinthOak, SLOT_WOOD, 'corner_plinth_tray');
  c.addBox(1, 1, 10, 2, 2, 11, brass, SLOT_METAL, 'plinth_corner_stud');
  c.addBox(10, 1, 10, 11, 2, 11, brass, SLOT_METAL, 'plinth_corner_stud');

  // Front-left stepped octagonal terracotta urn & lush cascading emerald fern fronds
  c.addSteppedOctagonalPrismAlongY(2, 8, 4, 7, 2, terracotta, SLOT_WOOD, 'octagonal_terracotta_urn');
  c.addBox(2, 7, 5, 7, 9, 10, terracottaRim, SLOT_WOOD, 'terracotta_collared_rim');
  c.addBox(3, 8, 6, 6, 9, 9, richSoil, SLOT_WOOD, 'urn_potting_soil');

  c.addBox(3, 9, 6, 6, 13, 9, fernDeep, SLOT_WOOD, 'fern_crown_core');
  c.addBox(1, 10, 6, 4, 12, 9, fernBright, SLOT_WOOD, 'fern_frond_west');
  c.addBox(0, 9, 7, 2, 11, 9, fernBright, SLOT_WOOD, 'fern_frond_tip_west');
  c.addBox(3, 10, 8, 6, 12, 11, fernBright, SLOT_WOOD, 'fern_frond_south');
  c.addBox(3, 9, 10, 6, 11, 12, fernDeep, SLOT_WOOD, 'fern_frond_tip_south');
  c.addBox(4, 12, 5, 7, 15, 8, fernBright, SLOT_WOOD, 'fern_frond_crest');

  // Rear-right tall three-branch wrought-iron & brass standing candelabrum (y = 2..27)
  c.addBox(6, 2, 2, 10, 4, 6, wroughtIron, SLOT_METAL, 'candelabrum_iron_foot');
  c.addBox(7, 4, 3, 9, 20, 5, brass, SLOT_METAL, 'candelabrum_brass_stem');
  c.addBox(6, 11, 2, 10, 12, 6, wroughtIron, SLOT_METAL, 'stem_iron_knop');

  // 3 stepped candle branches (center, west-offset, south-offset)
  c.addBox(4, 19, 3, 11, 20, 5, brass, SLOT_METAL, 'three_branch_crossarm');
  c.addBox(7, 19, 3, 9, 20, 8, brass, SLOT_METAL, 'three_branch_forearm');

  const cups = [
    { x: 4, z: 3, y: 20 },
    { x: 9, z: 3, y: 21 },
    { x: 7, z: 6, y: 20 },
  ];
  c.addBox(9, 20, 3, 11, 21, 5, brass, SLOT_METAL, 'upper_branch_riser');
  for (let i = 0; i < cups.length; i += 1) {
    const cup = cups[i];
    c.addBox(cup.x, cup.y, cup.z, cup.x + 2, cup.y + 1, cup.z + 2, wroughtIron, SLOT_METAL, 'candle_drip_pan');
    c.addBox(cup.x, cup.y + 1, cup.z, cup.x + 2, cup.y + 4, cup.z + 2, beeswax, SLOT_WOOD, 'beeswax_taper');
    c.addBox(cup.x, cup.y + 4, cup.z, cup.x + 1, cup.y + 6, cup.z + 1, warmFlame, SLOT_METAL, 'candle_warm_flame');
  }

  return c;
}

/**
 * 24. c5_furn_wrought_iron_wagonwheel_chandelier_stand (2x2, lighting, 24x38x24 voxels)
 * Strictly stepped octagonal wagonwheel chandelier (stepped_chandelier) suspended from a 4-pier wrought-iron arch stand.
 */
export function buildWroughtIronWagonwheelChandelierStandRecipe() {
  const c = createVoxelBoxCollector(24, 38, 24);
  const ballastStone = 0x5c636b;
  const wroughtIron = 0x333840;
  const ironHighlight = 0x4b525c;
  const oakWheel = 0x6b462b;
  const brass = 0xd6a648;
  const beeswax = 0xf2ead5;
  const warmFlame = 0xffc64d;

  // 4 grounded dressed-stone corner pier plinths (y = 0..4)
  c.addBox(1, 0, 1, 5, 4, 5, ballastStone, SLOT_WOOD, 'corner_stone_plinth');
  c.addBox(19, 0, 1, 23, 4, 5, ballastStone, SLOT_WOOD, 'corner_stone_plinth');
  c.addBox(1, 0, 19, 5, 4, 23, ballastStone, SLOT_WOOD, 'corner_stone_plinth');
  c.addBox(19, 0, 19, 23, 4, 23, ballastStone, SLOT_WOOD, 'corner_stone_plinth');

  // 4 tall wrought-iron corner standards & brass collar bands (y = 4..31)
  c.addBox(2, 4, 2, 4, 31, 4, wroughtIron, SLOT_METAL, 'iron_arch_pier');
  c.addBox(20, 4, 2, 22, 31, 4, wroughtIron, SLOT_METAL, 'iron_arch_pier');
  c.addBox(2, 4, 20, 4, 31, 22, wroughtIron, SLOT_METAL, 'iron_arch_pier');
  c.addBox(20, 4, 20, 22, 31, 22, wroughtIron, SLOT_METAL, 'iron_arch_pier');

  c.addBox(2, 16, 2, 4, 17, 4, brass, SLOT_METAL, 'pier_brass_collar');
  c.addBox(20, 16, 2, 22, 17, 4, brass, SLOT_METAL, 'pier_brass_collar');
  c.addBox(2, 16, 20, 4, 17, 22, brass, SLOT_METAL, 'pier_brass_collar');
  c.addBox(20, 16, 20, 22, 17, 22, brass, SLOT_METAL, 'pier_brass_collar');

  // Stepped perimeter tie-beams & vaulted iron crown ribs meeting at central boss (y = 30..38)
  c.addBox(2, 30, 2, 22, 32, 4, ironHighlight, SLOT_METAL, 'arch_perimeter_beam');
  c.addBox(2, 30, 20, 22, 32, 22, ironHighlight, SLOT_METAL, 'arch_perimeter_beam');
  c.addBox(2, 30, 4, 4, 32, 20, ironHighlight, SLOT_METAL, 'arch_perimeter_beam');
  c.addBox(20, 30, 4, 22, 32, 20, ironHighlight, SLOT_METAL, 'arch_perimeter_beam');

  c.addBox(11, 31, 3, 13, 35, 21, wroughtIron, SLOT_METAL, 'vault_cross_arch_ns');
  c.addBox(3, 31, 11, 21, 35, 13, wroughtIron, SLOT_METAL, 'vault_cross_arch_ew');
  c.addBox(10, 35, 10, 14, 38, 14, brass, SLOT_METAL, 'crown_suspension_boss');

  // Forged central suspension chain & wagonwheel hub (y = 22..35)
  c.addBox(11, 22, 11, 13, 35, 13, wroughtIron, SLOT_METAL, 'suspension_chain_column');
  c.addBox(10, 22, 10, 14, 25, 14, brass, SLOT_METAL, 'wagonwheel_brass_hub');

  // 4 orthogonal spokes & stepped octagonal oak-and-iron wagonwheel rim (y = 22..24)
  c.addBox(5, 22, 11, 19, 24, 13, oakWheel, SLOT_WOOD, 'wagonwheel_spoke_ew');
  c.addBox(11, 22, 5, 13, 24, 19, oakWheel, SLOT_WOOD, 'wagonwheel_spoke_ns');

  c.addBox(8, 22, 4, 16, 24, 6, wroughtIron, SLOT_METAL, 'stepped_chandelier_rim');
  c.addBox(8, 22, 18, 16, 24, 20, wroughtIron, SLOT_METAL, 'stepped_chandelier_rim');
  c.addBox(4, 22, 8, 6, 24, 16, wroughtIron, SLOT_METAL, 'stepped_chandelier_rim');
  c.addBox(18, 22, 8, 20, 24, 16, wroughtIron, SLOT_METAL, 'stepped_chandelier_rim');
  c.addBox(6, 22, 6, 9, 24, 9, oakWheel, SLOT_WOOD, 'stepped_chandelier_fellow');
  c.addBox(15, 22, 6, 18, 24, 9, oakWheel, SLOT_WOOD, 'stepped_chandelier_fellow');
  c.addBox(6, 22, 15, 9, 24, 18, oakWheel, SLOT_WOOD, 'stepped_chandelier_fellow');
  c.addBox(15, 22, 15, 18, 24, 18, oakWheel, SLOT_WOOD, 'stepped_chandelier_fellow');

  // 8 warm-glow candles arranged around the stepped wagonwheel rim
  const candleSockets = [
    { x: 11, z: 4 },
    { x: 11, z: 18 },
    { x: 4, z: 11 },
    { x: 18, z: 11 },
    { x: 6, z: 6 },
    { x: 16, z: 6 },
    { x: 6, z: 16 },
    { x: 16, z: 16 },
  ];
  for (let i = 0; i < candleSockets.length; i += 1) {
    const cs = candleSockets[i];
    c.addBox(cs.x, 24, cs.z, cs.x + 2, 25, cs.z + 2, brass, SLOT_METAL, 'wheel_bobeche_cup');
    c.addBox(cs.x, 25, cs.z, cs.x + 2, 28, cs.z + 2, beeswax, SLOT_WOOD, 'wheel_beeswax_candle');
    c.addBox(cs.x, 28, cs.z, cs.x + 1, 30, cs.z + 1, warmFlame, SLOT_METAL, 'wheel_candle_flame');
  }

  return c;
}

/**
 * 25. c5_furn_apothecary_rafter_herb_drying_frame (2x1, display_shelf, 24x32x12 voxels)
 */
export function buildApothecaryRafterHerbDryingFrameRecipe() {
  const c = createVoxelBoxCollector(24, 32, 12);
  const pineDark = 0x523823;
  const pineLight = 0x825b3a;
  const wicker = 0xa37e49;
  const brass = 0xd6a648;
  const herbSage = 0x5c855e;
  const flowerLavender = 0x7b58a6;
  const flowerChamomile = 0xe0b23a;
  const flowerRosehip = 0xa8363b;
  const hempTwine = 0xcfc2a3;

  // Grounded herbalist sorting bench & lower basket shelf (y = 0..14)
  c.addBox(1, 0, 2, 3, 14, 4, pineDark, SLOT_WOOD, 'drying_bench_leg');
  c.addBox(21, 0, 2, 23, 14, 4, pineDark, SLOT_WOOD, 'drying_bench_leg');
  c.addBox(1, 0, 9, 3, 14, 11, pineDark, SLOT_WOOD, 'drying_bench_leg');
  c.addBox(21, 0, 9, 23, 14, 11, pineDark, SLOT_WOOD, 'drying_bench_leg');

  c.addBox(2, 3, 3, 22, 4, 10, pineLight, SLOT_WOOD, 'lower_basket_rack');
  c.addBox(4, 4, 4, 10, 8, 9, wicker, SLOT_WOOD, 'wicker_herb_basket');
  c.addBox(14, 4, 4, 20, 8, 9, wicker, SLOT_WOOD, 'wicker_herb_basket');

  // Bench drawer apron, brass label pulls & chamfered pine sorting top (y = 11..15)
  c.addBox(2, 11, 3, 22, 14, 10, pineDark, SLOT_WOOD, 'bench_drawer_apron');
  c.addBox(6, 12, 10, 8, 13, 11, brass, SLOT_METAL, 'herb_drawer_pull');
  c.addBox(16, 12, 10, 18, 13, 11, brass, SLOT_METAL, 'herb_drawer_pull');
  c.addChamferedSlab(0, 14, 1, 24, 16, 12, pineDark, pineLight, SLOT_WOOD, 'sorting_tabletop');

  // Tabletop sorting tray, freshly cut greens & brass apothecary scale
  c.addBox(5, 16, 5, 12, 17, 10, hempTwine, SLOT_WOOD, 'linen_drying_cloth');
  c.addBox(6, 17, 6, 10, 18, 9, herbSage, SLOT_WOOD, 'sorted_sage_leaves');
  c.addBox(15, 16, 6, 19, 19, 8, brass, SLOT_METAL, 'herb_balance_scale');

  // Twin mortised timber posts & overhead pegged rafter drying frame (y = 16..32)
  c.addBox(1, 16, 2, 3, 31, 4, pineDark, SLOT_WOOD, 'rafter_upright_post');
  c.addBox(21, 16, 2, 23, 31, 4, pineDark, SLOT_WOOD, 'rafter_upright_post');
  c.addBox(0, 30, 1, 24, 32, 10, pineDark, SLOT_WOOD, 'rafter_header_beam');
  c.addBox(2, 29, 4, 22, 30, 6, pineLight, SLOT_WOOD, 'drying_dowel_front');
  c.addBox(2, 29, 7, 22, 30, 9, pineLight, SLOT_WOOD, 'drying_dowel_outer');

  // Inverted hanging dried flower & herb bundles tied from rafters (y = 21..29)
  const bundles = [
    { x: 4, z: 4, bloom: flowerLavender },
    { x: 9, z: 4, bloom: flowerChamomile },
    { x: 14, z: 4, bloom: flowerRosehip },
    { x: 18, z: 4, bloom: flowerLavender },
    { x: 7, z: 7, bloom: flowerChamomile },
    { x: 16, z: 7, bloom: flowerRosehip },
  ];
  for (let i = 0; i < bundles.length; i += 1) {
    const b = bundles[i];
    c.addBox(b.x, 28, b.z, b.x + 2, 29, b.z + 2, hempTwine, SLOT_WOOD, 'bundle_twine_knot');
    c.addBox(b.x, 25, b.z, b.x + 2, 28, b.z + 2, herbSage, SLOT_WOOD, 'dried_herb_stems');
    c.addBox(b.x, 22, b.z, b.x + 2, 25, b.z + 2, b.bloom, SLOT_WOOD, 'dried_flower_heads');
  }

  return c;
}

/**
 * 26. c5_furn_navigator_octagonal_globe_chart_chest (2x1, display_shelf, 24x26x12 voxels)
 * Strictly stepped octagonal wooden & lapis celestial/nautical globe (octagonal_globe).
 */
export function buildNavigatorOctagonalGlobeChartChestRecipe() {
  const c = createVoxelBoxCollector(24, 26, 12);
  const teakDark = 0x4a2f1d;
  const teakMid = 0x6e482d;
  const teakLight = 0x8a5d3b;
  const brass = 0xd6a648;
  const parchment = 0xe8ddc2;
  const oceanLapis = 0x285680;
  const continentGold = 0x997c3d;
  const waxCrimson = 0x9e3034;

  // Grounded brass-bound teak sea-chart drawer chest (y = 0..15)
  c.addBox(1, 0, 1, 23, 2, 11, teakDark, SLOT_WOOD, 'chart_chest_plinth');
  c.addBox(1, 2, 1, 23, 14, 10, teakMid, SLOT_WOOD, 'chart_chest_carcass');

  // Campaign brass corner bindings
  c.addBox(1, 2, 10, 3, 14, 11, brass, SLOT_METAL, 'campaign_brass_corner');
  c.addBox(21, 2, 10, 23, 14, 11, brass, SLOT_METAL, 'campaign_brass_corner');

  // 3 wide shallow sea-chart drawers with recessed brass pulls + open scroll cubbies
  c.addBox(3, 3, 10, 12, 5, 11, teakLight, SLOT_WOOD, 'map_drawer_front');
  c.addBox(3, 6, 10, 12, 8, 11, teakLight, SLOT_WOOD, 'map_drawer_front');
  c.addBox(3, 9, 10, 12, 11, 11, teakLight, SLOT_WOOD, 'map_drawer_front');
  c.addBox(7, 4, 11, 9, 10, 12, brass, SLOT_METAL, 'recessed_campaign_pulls');

  // Right cubby stuffed with rolled parchment nautical charts
  c.addBox(14, 4, 3, 17, 6, 11, parchment, SLOT_WOOD, 'rolled_nautical_chart');
  c.addBox(18, 4, 3, 21, 6, 11, parchment, SLOT_WOOD, 'rolled_nautical_chart');
  c.addBox(16, 7, 3, 20, 9, 11, parchment, SLOT_WOOD, 'rolled_nautical_chart');
  c.addBox(17, 7, 10, 19, 9, 12, waxCrimson, SLOT_WOOD, 'chart_ribbon_seal');

  // Chamfered teak chest top (y = 14..16)
  c.addChamferedSlab(0, 14, 0, 24, 16, 12, teakDark, teakLight, SLOT_WOOD, 'chart_chest_top');

  // Left: Stepped octagonal wooden & lapis globe in brass meridian cradle (x = 3..12, y = 16..26)
  c.addBox(5, 16, 4, 10, 18, 9, teakDark, SLOT_WOOD, 'globe_pedestal_base');
  c.addBox(7, 18, 3, 8, 26, 9, brass, SLOT_METAL, 'brass_meridian_arc');
  c.addBox(4, 20, 5, 11, 22, 8, brass, SLOT_METAL, 'horizon_equator_band');
  c.addSteppedOctagonalPrismAlongY(19, 25, 7, 6, 2, oceanLapis, SLOT_WOOD, 'octagonal_globe_core');
  c.addBox(6, 21, 4, 9, 23, 9, continentGold, SLOT_WOOD, 'octagonal_globe_continents');

  // Right: Unrolled sea chart weighted by brass dividers & compass box
  c.addBox(13, 16, 3, 22, 17, 10, parchment, SLOT_WOOD, 'open_sea_chart');
  c.addBox(14, 17, 4, 16, 18, 6, waxCrimson, SLOT_WOOD, 'compass_rose_seal');
  c.addBox(18, 17, 5, 21, 19, 8, brass, SLOT_METAL, 'brass_sextant_case');

  return c;
}

/**
 * 27. c5_furn_kitchen_hanging_copper_pans_hutch (3x1, counter, 36x32x12 voxels)
 */
export function buildKitchenHangingCopperPansHutchRecipe() {
  const c = createVoxelBoxCollector(36, 32, 12);
  const oakDark = 0x4d3320;
  const oakMid = 0x734d31;
  const butcherTop = 0x946844;
  const redCopper = 0xc46b3b;
  const brass = 0xd6a648;
  const wroughtIron = 0x363b42;
  const porcelainWhite = 0xedf2f7;
  const porcelainCobalt = 0x2b5797;

  // Grounded 3-bay kitchen sideboard counter with chamfered plinth (y = 0..16)
  c.addBox(1, 0, 1, 35, 2, 10, oakDark, SLOT_WOOD, 'hutch_kick_plinth');
  c.addBox(1, 2, 1, 35, 15, 10, oakMid, SLOT_WOOD, 'lower_sideboard_carcass');

  // 3 louvered cabinet doors with riveted iron hinges & 3 upper cutlery drawers
  const bays = [3, 14, 25];
  for (let i = 0; i < bays.length; i += 1) {
    const bx = bays[i];
    c.addBox(bx, 3, 10, bx + 8, 10, 11, oakDark, SLOT_WOOD, 'louver_cabinet_door');
    c.addBox(bx, 5, 11, bx + 1, 8, 12, wroughtIron, SLOT_METAL, 'riveted_door_hinge');
    c.addBox(bx + 6, 6, 11, bx + 7, 7, 12, brass, SLOT_METAL, 'door_brass_knob');
    c.addBox(bx, 11, 10, bx + 8, 14, 11, butcherTop, SLOT_WOOD, 'cutlery_drawer_front');
    c.addBox(bx + 3, 12, 11, bx + 5, 13, 12, brass, SLOT_METAL, 'drawer_cup_pull');
  }

  // Chamfered oak butcher-block counter deck (y = 15..17)
  c.addChamferedSlab(0, 15, 0, 36, 17, 12, oakDark, butcherTop, SLOT_WOOD, 'kitchen_worktop');

  // Upper open hutch backboard, side cheeks, middle porcelain shelf & cornice (y = 17..32)
  c.addBox(1, 17, 1, 35, 30, 3, oakDark, SLOT_WOOD, 'hutch_tongue_backboard');
  c.addBox(1, 17, 3, 3, 30, 8, oakMid, SLOT_WOOD, 'hutch_side_cheek');
  c.addBox(33, 17, 3, 35, 30, 8, oakMid, SLOT_WOOD, 'hutch_side_cheek');
  c.addBox(3, 22, 3, 33, 23, 7, oakMid, SLOT_WOOD, 'porcelain_jar_shelf');
  c.addBox(0, 30, 1, 36, 32, 10, oakDark, SLOT_WOOD, 'hutch_crown_cornice');

  // Blue-and-white porcelain ginger jars & spice canisters on counter and shelf
  const jarPositions = [
    { x: 5, y: 17, z: 4 },
    { x: 10, y: 17, z: 4 },
    { x: 27, y: 17, z: 5 },
    { x: 7, y: 23, z: 4 },
    { x: 25, y: 23, z: 4 },
  ];
  for (let i = 0; i < jarPositions.length; i += 1) {
    const jp = jarPositions[i];
    c.addBox(jp.x, jp.y, jp.z, jp.x + 3, jp.y + 4, jp.z + 3, porcelainWhite, SLOT_WOOD, 'porcelain_jar_body');
    c.addBox(jp.x, jp.y + 1, jp.z, jp.x + 3, jp.y + 3, jp.z + 3, porcelainCobalt, SLOT_WOOD, 'cobalt_floral_band');
    c.addBox(jp.x + 1, jp.y + 4, jp.z + 1, jp.x + 2, jp.y + 5, jp.z + 2, porcelainWhite, SLOT_WOOD, 'jar_lid_finial');
  }

  // Wrought-iron pot rail under cornice suspending hammered red-copper skillets & brass ladle
  c.addBox(3, 29, 8, 33, 30, 9, wroughtIron, SLOT_METAL, 'forged_iron_pot_rail');
  c.addBox(14, 26, 8, 15, 29, 9, wroughtIron, SLOT_METAL, 'pan_handle_left');
  c.addBox(13, 22, 8, 17, 26, 10, redCopper, SLOT_METAL, 'hanging_copper_skillet');
  c.addBox(20, 26, 8, 21, 29, 9, wroughtIron, SLOT_METAL, 'pan_handle_center');
  c.addBox(19, 23, 8, 22, 26, 10, redCopper, SLOT_METAL, 'hanging_copper_saucepan');
  c.addBox(30, 24, 8, 31, 29, 9, brass, SLOT_METAL, 'hanging_brass_ladle_stem');
  c.addBox(29, 22, 8, 32, 24, 10, brass, SLOT_METAL, 'hanging_brass_ladle_bowl');

  return c;
}

/**
 * 28. c5_furn_inn_copper_washbasin_mirror_vanity (2x1, storage_chest, 24x28x12 voxels)
 */
export function buildInnCopperWashbasinMirrorVanityRecipe() {
  const c = createVoxelBoxCollector(24, 28, 12);
  const walnutDark = 0x4c3220;
  const birchPanel = 0x8f6645;
  const marbleTop = 0xdcd7cc;
  const redCopper = 0xc46d3d;
  const brass = 0xd6a648;
  const clearWater = 0x6eb5c7;
  const mirrorSilver = 0xb8d4e0;
  const linenTowel = 0xf0ead8;
  const cobaltStripe = 0x355c8a;

  // Grounded vanity legs & lower linen storage cupboard (y = 0..14)
  c.addBox(2, 0, 2, 4, 14, 4, walnutDark, SLOT_WOOD, 'vanity_leg');
  c.addBox(20, 0, 2, 22, 14, 4, walnutDark, SLOT_WOOD, 'vanity_leg');
  c.addBox(2, 0, 9, 4, 14, 11, walnutDark, SLOT_WOOD, 'vanity_leg');
  c.addBox(20, 0, 9, 22, 14, 11, walnutDark, SLOT_WOOD, 'vanity_leg');

  c.addBox(3, 3, 2, 21, 13, 10, walnutDark, SLOT_WOOD, 'vanity_linen_cupboard');
  c.addBox(4, 4, 10, 11, 12, 11, birchPanel, SLOT_WOOD, 'vanity_door_left');
  c.addBox(13, 4, 10, 20, 12, 11, birchPanel, SLOT_WOOD, 'vanity_door_right');
  c.addBox(10, 7, 11, 11, 9, 12, brass, SLOT_METAL, 'vanity_brass_knob');
  c.addBox(13, 7, 11, 14, 9, 12, brass, SLOT_METAL, 'vanity_brass_knob');

  // Side brass towel bar & draped striped hand towel (x = 0..2)
  c.addBox(0, 12, 4, 2, 13, 10, brass, SLOT_METAL, 'side_towel_bar');
  c.addBox(0, 6, 5, 1, 13, 9, linenTowel, SLOT_WOOD, 'hanging_hand_towel');
  c.addBox(0, 7, 5, 1, 8, 9, cobaltStripe, SLOT_WOOD, 'towel_embroidered_stripe');

  // Splash-proof chamfered marble vanity deck (y = 14..16)
  c.addChamferedSlab(1, 14, 1, 23, 16, 12, walnutDark, marbleTop, SLOT_WOOD, 'marble_vanity_deck');

  // Hammered red-copper washbasin with clear water, copper ewer pitcher & soap dish
  c.addSteppedOctagonalPrismAlongY(16, 18, 9, 7, 3, redCopper, SLOT_METAL, 'octagonal_copper_washbasin');
  c.addBox(7, 17, 5, 11, 18, 9, clearWater, SLOT_WOOD, 'washbasin_water');
  c.addBox(16, 16, 5, 19, 21, 8, redCopper, SLOT_METAL, 'copper_water_ewer');
  c.addBox(19, 17, 6, 20, 20, 7, brass, SLOT_METAL, 'ewer_scroll_handle');
  c.addBox(3, 16, 7, 5, 17, 9, linenTowel, SLOT_WOOD, 'lavender_soap_bar');

  // Rear carved mirror stanchions & stepped octagonal gilt-framed dressing mirror (y = 16..28)
  c.addBox(5, 16, 2, 7, 25, 4, walnutDark, SLOT_WOOD, 'mirror_stanchion');
  c.addBox(17, 16, 2, 19, 25, 4, walnutDark, SLOT_WOOD, 'mirror_stanchion');
  c.addBox(7, 18, 2, 17, 27, 3, brass, SLOT_METAL, 'stepped_gilt_mirror_frame');
  c.addBox(9, 27, 2, 15, 28, 3, brass, SLOT_METAL, 'mirror_crest_crown');
  c.addBox(8, 19, 3, 16, 26, 4, mirrorSilver, SLOT_METAL, 'looking_glass_pane');

  return c;
}

/**
 * 29. c5_furn_guild_abacus_ledger_teller_counter (3x1, counter, 36x28x12 voxels)
 */
export function buildGuildAbacusLedgerTellerCounterRecipe() {
  const c = createVoxelBoxCollector(36, 28, 12);
  const mahoganyDark = 0x42231c;
  const mahoganyMid = 0x633529;
  const mahoganyLight = 0x824838;
  const stoneKick = 0x525861;
  const wroughtIron = 0x333840;
  const brass = 0xd9a848;
  const parchment = 0xe8ddc2;
  const sealingWax = 0xa82830;

  // Grounded stone kick-plinth & dark mahogany counting-house counter (y = 0..16)
  c.addBox(1, 0, 1, 35, 2, 11, stoneKick, SLOT_WOOD, 'teller_stone_plinth');
  c.addBox(1, 2, 2, 35, 16, 10, mahoganyMid, SLOT_WOOD, 'teller_counter_body');
  c.addBox(4, 4, 10, 13, 14, 11, mahoganyLight, SLOT_WOOD, 'coffered_front_panel');
  c.addBox(15, 4, 10, 21, 14, 11, mahoganyLight, SLOT_WOOD, 'coffered_center_panel');
  c.addBox(23, 4, 10, 32, 14, 11, mahoganyLight, SLOT_WOOD, 'coffered_front_panel');
  c.addBox(17, 7, 11, 19, 11, 12, brass, SLOT_METAL, 'guild_front_medallion');

  // Rear clerk cash drawers with brass pulls
  c.addBox(6, 11, 1, 16, 15, 2, mahoganyDark, SLOT_WOOD, 'teller_cash_drawer');
  c.addBox(20, 11, 1, 30, 15, 2, mahoganyDark, SLOT_WOOD, 'teller_cash_drawer');
  c.addBox(10, 12, 0, 12, 14, 1, brass, SLOT_METAL, 'teller_drawer_handle');
  c.addBox(24, 12, 0, 26, 14, 1, brass, SLOT_METAL, 'teller_drawer_handle');

  // Chamfered mahogany counter deck (y = 16..18)
  c.addChamferedSlab(0, 16, 0, 36, 18, 12, mahoganyDark, mahoganyLight, SLOT_WOOD, 'teller_counter_top');

  // Wrought-iron security grille screen with central pass-through arch (y = 18..28, z = 8..10)
  c.addBox(1, 18, 8, 3, 27, 10, mahoganyDark, SLOT_WOOD, 'grille_end_pillar');
  c.addBox(12, 18, 8, 14, 27, 10, mahoganyDark, SLOT_WOOD, 'teller_window_pillar');
  c.addBox(22, 18, 8, 24, 27, 10, mahoganyDark, SLOT_WOOD, 'teller_window_pillar');
  c.addBox(33, 18, 8, 35, 27, 10, mahoganyDark, SLOT_WOOD, 'grille_end_pillar');
  c.addBox(1, 26, 7, 35, 28, 11, mahoganyDark, SLOT_WOOD, 'teller_arch_header');
  c.addBox(14, 25, 8, 22, 26, 10, brass, SLOT_METAL, 'window_brass_arch_trim');

  const barXs = [5, 7, 9, 26, 28, 30];
  for (let i = 0; i < barXs.length; i += 1) {
    c.addBox(barXs[i], 18, 9, barXs[i] + 1, 26, 10, wroughtIron, SLOT_METAL, 'iron_security_bar');
  }
  c.addBox(3, 22, 8, 12, 23, 10, brass, SLOT_METAL, 'grille_brass_crossbar');
  c.addBox(24, 22, 8, 33, 23, 10, brass, SLOT_METAL, 'grille_brass_crossbar');

  // Clerk desktop brass abacus, open red ledger, wax-seal stamp & iron-banded coin tray
  c.addBox(4, 18, 3, 11, 19, 7, mahoganyDark, SLOT_WOOD, 'guild_abacus_frame');
  c.addBox(5, 18, 4, 10, 19, 6, brass, SLOT_METAL, 'guild_abacus_beads');
  c.addBox(14, 18, 2, 22, 19, 7, sealingWax, SLOT_WOOD, 'crimson_ledger_binding');
  c.addBox(15, 19, 3, 21, 20, 6, parchment, SLOT_WOOD, 'open_ledger_sheets');
  c.addBox(23, 18, 4, 25, 19, 6, sealingWax, SLOT_WOOD, 'sealing_wax_sticks');
  c.addBox(25, 18, 4, 26, 21, 5, brass, SLOT_METAL, 'brass_signet_stamp');
  c.addBox(28, 18, 3, 32, 20, 7, wroughtIron, SLOT_METAL, 'coin_strongbox_tray');
  c.addBox(29, 20, 4, 31, 21, 6, brass, SLOT_METAL, 'stacked_gold_coins');

  return c;
}

/**
 * 30. c5_furn_smithy_leather_bellows_coal_forge (2x2, cooking_hearth, 24x32x24 voxels)
 */
export function buildSmithyLeatherBellowsCoalForgeRecipe() {
  const c = createVoxelBoxCollector(24, 32, 24);
  const basalt = 0x464b52;
  const firebrick = 0x733d32;
  const timberOak = 0x5e3e27;
  const oxhideDark = 0x6b4129;
  const oxhidePleat = 0x915d3d;
  const wroughtIron = 0x30353d;
  const redCopper = 0xc46d3d;
  const anthracite = 0x242529;
  const emberRed = 0xf26b21;
  const emberWhiteGold = 0xffd95e;

  // Grounded basalt smithy floor slab (y = 0..2)
  c.addBox(1, 0, 1, 23, 2, 23, basalt, SLOT_WOOD, 'smithy_basalt_slab');

  // Right side: Firebrick & basalt coal forge trough with glowing embers (x = 11..23, y = 2..15)
  c.addBox(11, 2, 2, 23, 13, 21, firebrick, SLOT_WOOD, 'firebrick_forge_body');
  c.addBox(11, 12, 2, 23, 14, 21, basalt, SLOT_WOOD, 'forge_stone_coping');
  c.addBox(13, 13, 6, 21, 15, 19, anthracite, SLOT_WOOD, 'anthracite_coal_trough');
  c.addBox(14, 14, 8, 20, 16, 17, emberRed, SLOT_METAL, 'glowing_coal_bed');
  c.addBox(16, 15, 10, 19, 17, 15, emberWhiteGold, SLOT_METAL, 'white_hot_forge_core');

  // Side iron tool bar with poker & coal rake
  c.addBox(22, 10, 8, 24, 11, 18, wroughtIron, SLOT_METAL, 'forge_tool_rail');
  c.addBox(23, 4, 10, 24, 11, 11, wroughtIron, SLOT_METAL, 'hanging_coal_poker');
  c.addBox(23, 4, 15, 24, 11, 17, wroughtIron, SLOT_METAL, 'hanging_coal_shovel');

  // Rear corbeled iron-strapped smoke hood & chimney flue (x = 12..22, y = 14..32, z = 2..11)
  c.addBox(12, 14, 2, 22, 22, 5, basalt, SLOT_WOOD, 'forge_hood_backwall');
  c.addBox(11, 22, 2, 23, 24, 13, wroughtIron, SLOT_METAL, 'iron_hood_apron');
  c.addBox(13, 24, 2, 21, 28, 10, basalt, SLOT_WOOD, 'forge_hood_taper');
  c.addBox(14, 28, 2, 20, 32, 8, basalt, SLOT_WOOD, 'forge_chimney_flue');

  // Left side: Heavy timber A-frame & 3-pleat oxhide leather bellows feeding copper tuyere (x = 1..11)
  c.addBox(2, 2, 4, 4, 14, 6, timberOak, SLOT_WOOD, 'bellows_frame_post');
  c.addBox(8, 2, 4, 10, 14, 6, timberOak, SLOT_WOOD, 'bellows_frame_post');
  c.addBox(2, 2, 17, 4, 14, 19, timberOak, SLOT_WOOD, 'bellows_frame_post');
  c.addBox(8, 2, 17, 10, 14, 19, timberOak, SLOT_WOOD, 'bellows_frame_post');
  c.addBox(2, 10, 4, 10, 12, 19, timberOak, SLOT_WOOD, 'bellows_cradle_deck');

  c.addBox(3, 12, 5, 10, 14, 18, oxhideDark, SLOT_WOOD, 'bellows_fold_lower');
  c.addBox(3, 14, 6, 9, 16, 17, oxhidePleat, SLOT_WOOD, 'bellows_pleat_mid');
  c.addBox(3, 16, 5, 10, 18, 18, oxhideDark, SLOT_WOOD, 'bellows_fold_upper');
  c.addBox(2, 18, 5, 10, 20, 18, timberOak, SLOT_WOOD, 'bellows_top_cheek');
  c.addBox(5, 20, 4, 7, 22, 22, timberOak, SLOT_WOOD, 'bellows_pump_lever');
  c.addBox(5, 18, 5, 7, 20, 7, wroughtIron, SLOT_METAL, 'bellows_lever_hinge');
  c.addBox(9, 12, 10, 13, 14, 14, redCopper, SLOT_METAL, 'copper_tuyere_pipe');

  return c;
}

/**
 * 31. c5_furn_carved_four_poster_draped_bed (2x3, bed_rest, 24x38x36 voxels)
 */
export function buildCarvedFourPosterDrapedBedRecipe() {
  const c = createVoxelBoxCollector(24, 38, 36);
  const walnutDark = 0x452c1c;
  const walnutCarved = 0x69452c;
  const velvetEmerald = 0x215946;
  const velvetDeep = 0x174032;
  const creamLinen = 0xebe2cc;
  const goldBrocade = 0xd9a848;
  const wroughtIron = 0x383e47;

  // 4 grounded carved walnut post pedestals & fluted four-poster columns (y = 0..38, z = 1..31)
  c.addBox(1, 0, 1, 4, 3, 4, walnutDark, SLOT_WOOD, 'poster_pedestal');
  c.addBox(20, 0, 1, 23, 3, 4, walnutDark, SLOT_WOOD, 'poster_pedestal');
  c.addBox(1, 0, 28, 4, 3, 31, walnutDark, SLOT_WOOD, 'poster_pedestal');
  c.addBox(20, 0, 28, 23, 3, 31, walnutDark, SLOT_WOOD, 'poster_pedestal');

  c.addBox(1, 3, 1, 3, 35, 3, walnutDark, SLOT_WOOD, 'carved_bedpost');
  c.addBox(21, 3, 1, 23, 35, 3, walnutDark, SLOT_WOOD, 'carved_bedpost');
  c.addBox(1, 3, 29, 3, 35, 31, walnutDark, SLOT_WOOD, 'carved_bedpost');
  c.addBox(21, 3, 29, 23, 35, 31, walnutDark, SLOT_WOOD, 'carved_bedpost');

  c.addBox(1, 35, 1, 3, 38, 3, goldBrocade, SLOT_METAL, 'bedpost_gilt_finial');
  c.addBox(21, 35, 1, 23, 38, 3, goldBrocade, SLOT_METAL, 'bedpost_gilt_finial');
  c.addBox(1, 35, 29, 3, 38, 31, goldBrocade, SLOT_METAL, 'bedpost_gilt_finial');
  c.addBox(21, 35, 29, 23, 38, 31, goldBrocade, SLOT_METAL, 'bedpost_gilt_finial');

  // Carved bedstead rails, tiered headboard, quilted mattress, dual bolsters & emerald velvet coverlet
  c.addBox(2, 5, 2, 22, 9, 30, walnutCarved, SLOT_WOOD, 'bedstead_rails');
  c.addBox(3, 9, 1, 21, 22, 3, walnutCarved, SLOT_WOOD, 'carved_headboard');
  c.addBox(7, 22, 1, 17, 25, 3, walnutDark, SLOT_WOOD, 'headboard_crest');
  c.addBox(10, 15, 3, 14, 19, 4, goldBrocade, SLOT_METAL, 'headboard_gilt_rosette');
  c.addBox(3, 9, 29, 21, 14, 31, walnutCarved, SLOT_WOOD, 'carved_footboard');

  c.addBox(3, 9, 3, 21, 12, 29, creamLinen, SLOT_WOOD, 'quilted_mattress');
  c.addBox(4, 12, 4, 11, 14, 9, creamLinen, SLOT_WOOD, 'plump_pillow_west');
  c.addBox(13, 12, 4, 20, 14, 9, creamLinen, SLOT_WOOD, 'plump_pillow_east');
  c.addBox(3, 12, 10, 21, 13, 29, velvetEmerald, SLOT_WOOD, 'velvet_warm_duvet');
  c.addBox(3, 13, 21, 21, 14, 26, goldBrocade, SLOT_METAL, 'brocade_bed_runner');

  // Tester canopy frame, emerald ceiling cloth, valances & tied velvet drapes (y = 12..36)
  c.addBox(1, 33, 1, 23, 35, 31, walnutDark, SLOT_WOOD, 'tester_canopy_frame');
  c.addBox(3, 34, 3, 21, 36, 29, velvetEmerald, SLOT_WOOD, 'tester_velvet_dome');
  c.addBox(2, 30, 2, 22, 33, 4, velvetDeep, SLOT_WOOD, 'velvet_valance_north');
  c.addBox(2, 30, 28, 22, 33, 30, velvetDeep, SLOT_WOOD, 'velvet_valance_south');
  c.addBox(1, 13, 2, 4, 30, 6, velvetDeep, SLOT_WOOD, 'velvet_corner_drape');
  c.addBox(20, 13, 2, 23, 30, 6, velvetDeep, SLOT_WOOD, 'velvet_corner_drape');
  c.addBox(1, 13, 26, 4, 30, 30, velvetDeep, SLOT_WOOD, 'velvet_corner_drape');
  c.addBox(20, 13, 26, 23, 30, 30, velvetDeep, SLOT_WOOD, 'velvet_corner_drape');
  c.addBox(1, 18, 26, 4, 19, 30, goldBrocade, SLOT_METAL, 'gold_tassel_tieback');
  c.addBox(20, 18, 26, 23, 19, 30, goldBrocade, SLOT_METAL, 'gold_tassel_tieback');

  // Integrated grounded foot-of-bed blanket chest with iron straps & brass lockplate (z = 31..36)
  c.addBox(3, 0, 31, 21, 8, 35, walnutCarved, SLOT_WOOD, 'foot_blanket_chest');
  c.addChamferedSlab(2, 8, 31, 22, 10, 36, walnutDark, walnutCarved, SLOT_WOOD, 'foot_chest_lid');
  c.addBox(6, 0, 31, 8, 10, 36, wroughtIron, SLOT_METAL, 'chest_iron_strap');
  c.addBox(16, 0, 31, 18, 10, 36, wroughtIron, SLOT_METAL, 'chest_iron_strap');
  c.addBox(11, 5, 35, 13, 8, 36, goldBrocade, SLOT_METAL, 'chest_brass_lockplate');

  return c;
}

/**
 * 32. c5_furn_bakery_tiered_pastry_cooling_rack (2x1, display_shelf, 24x30x12 voxels)
 */
export function buildBakeryTieredPastryCoolingRackRecipe() {
  const c = createVoxelBoxCollector(24, 30, 12);
  const beechDark = 0x634328;
  const beechLight = 0x996d45;
  const wroughtIron = 0x383e47;
  const brass = 0xd6a648;
  const flourSack = 0xe8e0cc;
  const crustGolden = 0xc98234;
  const crumbDusted = 0xedd7ad;
  const berryFilling = 0x9e2838;
  const pieTin = 0x8d959e;

  // 4 iron-shod grounded beechwood uprights & iron corner braces (y = 0..30)
  c.addBox(1, 0, 2, 3, 2, 4, wroughtIron, SLOT_METAL, 'rack_iron_foot');
  c.addBox(21, 0, 2, 23, 2, 4, wroughtIron, SLOT_METAL, 'rack_iron_foot');
  c.addBox(1, 0, 8, 3, 2, 10, wroughtIron, SLOT_METAL, 'rack_iron_foot');
  c.addBox(21, 0, 8, 23, 2, 10, wroughtIron, SLOT_METAL, 'rack_iron_foot');

  c.addBox(1, 2, 2, 3, 29, 4, beechDark, SLOT_WOOD, 'bakery_rack_post');
  c.addBox(21, 2, 2, 23, 29, 4, beechDark, SLOT_WOOD, 'bakery_rack_post');
  c.addBox(1, 2, 8, 3, 29, 10, beechDark, SLOT_WOOD, 'bakery_rack_post');
  c.addBox(21, 2, 8, 23, 29, 10, beechDark, SLOT_WOOD, 'bakery_rack_post');

  // 4 slatted cooling shelves + carved bakery header rail
  c.addBox(1, 3, 2, 23, 4, 10, beechLight, SLOT_WOOD, 'cooling_shelf_tier1');
  c.addBox(1, 10, 2, 23, 11, 10, beechLight, SLOT_WOOD, 'cooling_shelf_tier2');
  c.addBox(1, 17, 2, 23, 18, 10, beechLight, SLOT_WOOD, 'cooling_shelf_tier3');
  c.addBox(1, 24, 2, 23, 25, 10, beechLight, SLOT_WOOD, 'cooling_shelf_tier4');
  c.addBox(1, 28, 2, 23, 30, 4, beechDark, SLOT_WOOD, 'bakery_crest_beam');
  c.addBox(10, 28, 4, 14, 30, 5, brass, SLOT_METAL, 'wheat_sheaf_plaque');

  // Tier 1 (y = 4..9): Plump tied linen flour sacks
  c.addBox(4, 4, 4, 10, 9, 9, flourSack, SLOT_WOOD, 'linen_flour_sack');
  c.addBox(13, 4, 4, 19, 8, 9, flourSack, SLOT_WOOD, 'linen_flour_sack');

  // Tier 2 (y = 11..15): 3 flour-dusted sourdough country boules
  const bouleXs = [4, 10, 16];
  for (let i = 0; i < bouleXs.length; i += 1) {
    const bx = bouleXs[i];
    c.addBox(bx, 11, 4, bx + 4, 14, 8, crustGolden, SLOT_WOOD, 'sourdough_boule_crust');
    c.addBox(bx + 1, 14, 5, bx + 3, 15, 7, crumbDusted, SLOT_WOOD, 'flour_scored_crown');
  }

  // Tier 3 (y = 18..22): 3 freshly baked lattice berry pies in pewter tins
  for (let i = 0; i < bouleXs.length; i += 1) {
    const px = bouleXs[i];
    c.addBox(px, 18, 4, px + 4, 19, 8, pieTin, SLOT_METAL, 'pastry_pie_tin');
    c.addBox(px, 19, 4, px + 4, 21, 8, berryFilling, SLOT_WOOD, 'ruby_berry_pie_filling');
    c.addBox(px + 1, 21, 4, px + 3, 22, 8, crumbDusted, SLOT_WOOD, 'pie_lattice_crust');
  }

  // Tier 4 (y = 25..28): Braided golden brioche loaves
  c.addBox(4, 25, 4, 11, 28, 8, crustGolden, SLOT_WOOD, 'braided_brioche_loaf');
  c.addBox(13, 25, 4, 20, 28, 8, crustGolden, SLOT_WOOD, 'braided_brioche_loaf');

  return c;
}

/**
 * 33. c5_furn_entryway_cloak_lantern_boot_bench (2x1, storage_chest, 24x34x12 voxels)
 */
export function buildEntrywayCloakLanternBootBenchRecipe() {
  const c = createVoxelBoxCollector(24, 34, 12);
  const oakDark = 0x4a311f;
  const oakBench = 0x734e32;
  const bootLeather = 0x3d2618;
  const packTan = 0x945e35;
  const rangerCloak = 0x2c573c;
  const feltHat = 0x5c4230;
  const brass = 0xd6a648;
  const wroughtIron = 0x363b42;
  const lanternGlow = 0xffc84d;

  // Grounded entryway boot-changing bench with lower boot rack & hinged seat (y = 0..11)
  c.addBox(1, 0, 2, 3, 11, 10, oakDark, SLOT_WOOD, 'bench_side_cheek');
  c.addBox(21, 0, 2, 23, 11, 10, oakDark, SLOT_WOOD, 'bench_side_cheek');
  c.addBox(3, 1, 3, 21, 2, 10, oakDark, SLOT_WOOD, 'lower_boot_slat_shelf');
  c.addBox(3, 3, 3, 21, 7, 9, oakBench, SLOT_WOOD, 'seat_storage_box');
  c.addChamferedSlab(2, 7, 2, 22, 9, 11, oakDark, oakBench, SLOT_WOOD, 'hinged_bench_seat');
  c.addBox(11, 6, 10, 13, 8, 11, brass, SLOT_METAL, 'bench_chest_clasp');

  // Two pairs of leather travel boots tucked on the lower boot rack
  c.addBox(5, 2, 5, 7, 6, 9, bootLeather, SLOT_WOOD, 'traveler_leather_boot');
  c.addBox(8, 2, 5, 10, 6, 9, bootLeather, SLOT_WOOD, 'traveler_leather_boot');
  c.addBox(14, 2, 6, 16, 5, 10, bootLeather, SLOT_WOOD, 'short_riding_boot');
  c.addBox(17, 2, 6, 19, 5, 10, bootLeather, SLOT_WOOD, 'short_riding_boot');

  // Buckled adventurer rucksack resting on the right side of the bench
  c.addBox(15, 9, 4, 20, 16, 9, packTan, SLOT_WOOD, 'adventurer_rucksack');
  c.addBox(16, 12, 9, 19, 14, 10, brass, SLOT_METAL, 'rucksack_brass_buckles');

  // Tall wainscot coat-tree backboard, hat shelf cornice & wide-brimmed traveler hat (y = 9..34)
  c.addBox(2, 9, 2, 22, 30, 4, oakDark, SLOT_WOOD, 'coat_tree_backboard');
  c.addBox(4, 11, 3, 20, 28, 4, oakBench, SLOT_WOOD, 'coat_tree_wainscot');
  c.addBox(1, 30, 1, 23, 32, 9, oakDark, SLOT_WOOD, 'upper_hat_shelf');
  c.addBox(5, 32, 3, 11, 33, 8, feltHat, SLOT_WOOD, 'traveler_hat_brim');
  c.addBox(6, 33, 4, 10, 34, 7, feltHat, SLOT_WOOD, 'traveler_hat_crown');

  // Forged brass coat hooks suspending ranger cloak & glowing storm lantern
  c.addBox(6, 25, 4, 7, 27, 6, brass, SLOT_METAL, 'brass_coat_hook');
  c.addBox(12, 25, 4, 13, 27, 6, brass, SLOT_METAL, 'brass_coat_hook');
  c.addBox(18, 25, 4, 20, 27, 8, wroughtIron, SLOT_METAL, 'lantern_wall_bracket');

  c.addBox(4, 12, 4, 10, 26, 6, rangerCloak, SLOT_WOOD, 'hanging_ranger_cloak');
  c.addBox(18, 23, 6, 20, 25, 8, wroughtIron, SLOT_METAL, 'storm_lantern_cap');
  c.addBox(18, 20, 6, 20, 23, 8, lanternGlow, SLOT_METAL, 'storm_lantern_flame');
  c.addBox(18, 19, 6, 20, 20, 8, brass, SLOT_METAL, 'storm_lantern_base');

  return c;
}

/**
 * 34. c5_furn_larder_waxed_cheese_cured_ham_rack (2x1, storage_chest, 24x30x12 voxels)
 */
export function buildLarderWaxedCheeseCuredHamRackRecipe() {
  const c = createVoxelBoxCollector(24, 30, 12);
  const coolStone = 0x585f66;
  const smokedOak = 0x4d3320;
  const shelfPlank = 0x7a5335;
  const wroughtIron = 0x333840;
  const redWaxRind = 0xa82a32;
  const cheeseGold = 0xedc247;
  const agedGouda = 0xd69636;
  const curedHam = 0x853528;
  const hamBone = 0xe8dfc8;
  const spiceBasket = 0x9c7544;

  // Grounded cool-cellar stone damp-proof blocks & heavy smoked-oak rack posts (y = 0..30)
  c.addBox(1, 0, 2, 4, 2, 10, coolStone, SLOT_WOOD, 'cellar_stone_foot');
  c.addBox(20, 0, 2, 23, 2, 10, coolStone, SLOT_WOOD, 'cellar_stone_foot');
  c.addBox(1, 2, 2, 3, 30, 4, smokedOak, SLOT_WOOD, 'larder_upright_post');
  c.addBox(21, 2, 2, 23, 30, 4, smokedOak, SLOT_WOOD, 'larder_upright_post');
  c.addBox(1, 2, 8, 3, 30, 10, smokedOak, SLOT_WOOD, 'larder_upright_post');
  c.addBox(21, 2, 8, 23, 30, 10, smokedOak, SLOT_WOOD, 'larder_upright_post');

  // Lower spice-basket shelf, middle cheese-aging shelf & upper smoked meat rafters
  c.addBox(2, 3, 2, 22, 4, 10, shelfPlank, SLOT_WOOD, 'lower_larder_shelf');
  c.addBox(2, 12, 2, 22, 14, 10, shelfPlank, SLOT_WOOD, 'cheese_aging_shelf');
  c.addBox(1, 28, 2, 23, 30, 10, smokedOak, SLOT_WOOD, 'meat_hanging_rafter');
  c.addBox(3, 27, 5, 21, 28, 7, wroughtIron, SLOT_METAL, 'iron_butcher_hook_bar');

  // Lower shelf: Woven spice baskets & braided garlic bulbs
  c.addBox(4, 4, 4, 11, 9, 9, spiceBasket, SLOT_WOOD, 'woven_spice_basket');
  c.addBox(13, 4, 4, 20, 9, 9, spiceBasket, SLOT_WOOD, 'woven_spice_basket');
  c.addBox(15, 9, 5, 18, 10, 8, hamBone, SLOT_WOOD, 'garlic_bulb_cluster');

  // Middle shelf: Twin stepped octagonal waxed cheese wheels (with cut golden wedge reveal)
  c.addSteppedOctagonalPrismAlongY(14, 18, 8, 6, 3, redWaxRind, SLOT_WOOD, 'octagonal_red_wax_cheese');
  c.addBox(8, 14, 6, 11, 18, 9, cheeseGold, SLOT_WOOD, 'cheese_cut_golden_interior');
  c.addSteppedOctagonalPrismAlongY(14, 17, 16, 6, 3, agedGouda, SLOT_WOOD, 'octagonal_aged_gouda_wheel');

  // Upper butcher bar: Iron S-hooks suspending cured smoked hams & sausage links (y = 19..27)
  const hooksX = [6, 12, 17];
  for (let i = 0; i < hooksX.length; i += 1) {
    const hx = hooksX[i];
    c.addBox(hx, 25, 5, hx + 1, 27, 7, wroughtIron, SLOT_METAL, 'iron_meat_hook');
  }
  c.addBox(5, 23, 5, 7, 25, 7, hamBone, SLOT_WOOD, 'cured_ham_hock_bone');
  c.addBox(4, 19, 4, 8, 23, 8, curedHam, SLOT_WOOD, 'cured_smoked_ham_haunch');

  c.addBox(11, 23, 5, 13, 25, 7, hamBone, SLOT_WOOD, 'cured_ham_hock_bone');
  c.addBox(10, 19, 4, 14, 23, 8, curedHam, SLOT_WOOD, 'cured_smoked_ham_haunch');

  c.addBox(16, 20, 5, 19, 25, 7, redWaxRind, SLOT_WOOD, 'spiced_sausage_string');

  return c;
}

export const C5_FURNISHING_RECIPE_MAP = Object.freeze({
  c5_furn_scholar_bookcase_scattered_scrolls: buildScholarBookcaseScatteredScrollsRecipe,
  c5_furn_tavern_double_cask_tankard_rack: buildTavernDoubleCaskTankardRackRecipe,
  c5_furn_masonry_fireplace_irons_log_basket: buildMasonryFireplaceIronsLogBasketRecipe,
  c5_furn_heraldic_tapestry_polearm_rack: buildHeraldicTapestryPolearmRackRecipe,
  c5_furn_alchemist_alembic_rainbow_vials_bench: buildAlchemistAlembicRainbowVialsBenchRecipe,
  c5_furn_tailor_dressform_silk_bolts_table: buildTailorDressformSilkBoltsTableRecipe,
  c5_furn_corner_terracotta_fern_candelabrum: buildCornerTerracottaFernCandelabrumRecipe,
  c5_furn_wrought_iron_wagonwheel_chandelier_stand: buildWroughtIronWagonwheelChandelierStandRecipe,
  c5_furn_apothecary_rafter_herb_drying_frame: buildApothecaryRafterHerbDryingFrameRecipe,
  c5_furn_navigator_octagonal_globe_chart_chest: buildNavigatorOctagonalGlobeChartChestRecipe,
  c5_furn_kitchen_hanging_copper_pans_hutch: buildKitchenHangingCopperPansHutchRecipe,
  c5_furn_inn_copper_washbasin_mirror_vanity: buildInnCopperWashbasinMirrorVanityRecipe,
  c5_furn_guild_abacus_ledger_teller_counter: buildGuildAbacusLedgerTellerCounterRecipe,
  c5_furn_smithy_leather_bellows_coal_forge: buildSmithyLeatherBellowsCoalForgeRecipe,
  c5_furn_carved_four_poster_draped_bed: buildCarvedFourPosterDrapedBedRecipe,
  c5_furn_bakery_tiered_pastry_cooling_rack: buildBakeryTieredPastryCoolingRackRecipe,
  c5_furn_entryway_cloak_lantern_boot_bench: buildEntrywayCloakLanternBootBenchRecipe,
  c5_furn_larder_waxed_cheese_cured_ham_rack: buildLarderWaxedCheeseCuredHamRackRecipe,
});
