/**
 * @file src/content/packs/furnishings/furnishingClusterRecipesC5.js
 * Wave R3 (R3-01) V2 fine 0.030m micro-voxel sculptural recipes for the 18 interior,
 * wall-leaning, and tabletop life-detail furnishing clusters (c5_furn_*).
 *
 * Upgraded with staggered multi-height book spines (`addStaggeredBookRow`), 3D U-loop brass
 * drawer pulls (`addDrawerFrontWithPull`), mortised cross-stretchers & stepped diagonal knee
 * braces (`addDiagonalKneeBracesX/Z`), bead-by-bead teller abacus, and open ledger script.
 */

import { createVoxelBoxCollector } from './voxelFurnishingMesher.js';

const SLOT_WOOD = 0;
const SLOT_METAL = 1;

/**
 * 17. c5_furn_scholar_bookcase_scattered_scrolls (3x1, display_shelf, 36x36x12 -> 2.16m x 2.16m x 0.72m)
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

  // Grounded chamfered plinth & base scroll cabinet with 3D brass pull & iron strap hinge (y = 0..9)
  c.addBox(1, 0, 1, 35, 2, 10, walnutDark, SLOT_WOOD, 'bookcase_plinth');
  c.addBox(1, 2, 1, 35, 9, 10, walnutMid, SLOT_WOOD, 'lower_scroll_cabinet');
  c.addDrawerFrontWithPull(8, 6, 32, 16, 20, 1, walnutLight, walnutDark, brass, wroughtIron, 'cabinet_brass_pull');
  c.addBox(4, 4, 10, 5, 7, 10.5, wroughtIron, SLOT_METAL, 'riveted_hinge');

  // Waist ledge, back panel, 3 carved stiles & 2 wide upper bookshelves (y = 9..33)
  c.addChamferedSlab(0, 9, 1, 36, 10.5, 11, walnutDark, walnutLight, SLOT_WOOD, 'waist_molding_ledge');
  c.addBox(1, 10.5, 1, 35, 33, 3, walnutDark, SLOT_WOOD, 'bookcase_backboard');
  c.addBox(1, 10.5, 3, 3, 33, 9, walnutMid, SLOT_WOOD, 'bookcase_stile');
  c.addBox(17, 10.5, 3, 19, 33, 9, walnutMid, SLOT_WOOD, 'bookcase_stile');
  c.addBox(33, 10.5, 3, 35, 33, 9, walnutMid, SLOT_WOOD, 'bookcase_stile');

  c.addBox(3, 18, 3, 33, 19, 9, walnutMid, SLOT_WOOD, 'bookshelf_plank');
  c.addBox(3, 25.5, 3, 33, 26.5, 9, walnutMid, SLOT_WOOD, 'bookshelf_plank');

  // Stepped chamfered crown cornice & diagonal frieze brackets (y = 33..36)
  c.addDiagonalKneeBracesX(6, 66, 66, 14, 18, 3, walnutDark, SLOT_WOOD, 'cornice_frieze_brace');
  c.addChamferedSlab(0, 33, 0, 36, 36, 11, walnutDark, walnutMid, SLOT_WOOD, 'chamfered_crown_cornice');

  // Staggered multi-height, multi-hue bound book spines with gilt bands + scroll archives
  c.addStaggeredBookRow(6, 21, 6, 34, 17, [tomeCrimson, tomeIndigo, tomeEmerald, walnutLight], brass, 'crimson_folio_stack');
  c.addBox(3, 19, 3, 10, 24.5, 8.5, tomeIndigo, SLOT_WOOD, 'upper_tome_row');
  c.addBox(10, 19, 3, 17, 23, 8.5, tomeCrimson, SLOT_WOOD, 'upper_tome_row_short');
  c.addBox(19, 10.5, 3, 26, 16.5, 8.5, tomeEmerald, SLOT_WOOD, 'emerald_tome_row');
  c.addBox(26, 10.5, 3, 33, 15, 8.5, tomeIndigo, SLOT_WOOD, 'archive_codex_row');
  c.addBox(19, 19, 3, 26, 23.5, 8.5, tomeCrimson, SLOT_WOOD, 'mid_right_tomes');
  c.addBox(26, 19, 3, 33, 25, 8.5, tomeEmerald, SLOT_WOOD, 'mid_right_tall_tomes');

  // Rolled parchment scroll bundles & top archive folios
  c.addBox(3, 26.5, 3, 17, 30.5, 8.5, parchment, SLOT_WOOD, 'scroll_cubby_pile');
  c.addBox(19, 26.5, 3, 33, 31, 8.5, tomeCrimson, SLOT_WOOD, 'top_folio_chest');

  // Brass upper slide rail & grounded hooked oak library ladder (x = 25..31, z = 10..11.5)
  c.addBox(1, 31.5, 9, 35, 33, 10, brass, SLOT_METAL, 'ladder_slide_rail');
  c.addBox(25, 0, 10, 26, 32.5, 11.5, walnutLight, SLOT_WOOD, 'sliding_ladder_stile');
  c.addBox(30, 0, 10, 31, 32.5, 11.5, walnutLight, SLOT_WOOD, 'sliding_ladder_stile');
  c.addBox(26, 7, 10, 30, 8, 11.5, walnutMid, SLOT_WOOD, 'ladder_rung');
  c.addBox(26, 15, 10, 30, 16, 11.5, walnutMid, SLOT_WOOD, 'ladder_rung');
  c.addBox(26, 23, 10, 30, 24, 11.5, walnutMid, SLOT_WOOD, 'ladder_rung');
  c.addBox(25, 31, 9, 26, 33, 11, brass, SLOT_METAL, 'ladder_rail_hook');
  c.addBox(30, 31, 9, 31, 33, 11, brass, SLOT_METAL, 'ladder_rail_hook');

  return c;
}

/**
 * 18. c5_furn_tavern_double_cask_tankard_rack (2x1, storage_chest, 24x32x12 -> 1.44m x 1.92m x 0.72m)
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

  // Grounded heavy oak rack uprights, center post, diagonal braces & front spill drip tray
  c.addBox(1, 0, 2, 4, 30, 10, oakFrame, SLOT_WOOD, 'rack_side_upright');
  c.addBox(20, 0, 2, 23, 30, 10, oakFrame, SLOT_WOOD, 'rack_side_upright');
  c.addBox(11, 0, 2, 13, 22, 10, oakFrame, SLOT_WOOD, 'rack_center_post');
  c.addDiagonalKneeBracesX(8, 40, 44, 16, 20, 3, oakFrame, SLOT_WOOD, 'rack_knee_brace');
  c.addBox(4, 0, 10, 20, 2, 12, oakFrame, SLOT_WOOD, 'floor_drip_tray');
  c.addBox(6, 2, 10, 8, 4.5, 12, pewter, SLOT_METAL, 'drip_catch_tankard');

  // Tier 1 cradle beam & twin chamfered octagonal ale casks
  c.addBox(1, 4, 2, 23, 6, 10, oakFrame, SLOT_WOOD, 'lower_cradle_beam');
  c.addBox(5, 6, 2, 9, 12, 10, caskOak, SLOT_WOOD, 'octagonal_cask_lower_left');
  c.addBox(4, 7, 2, 10, 11, 10, caskOak, SLOT_WOOD, 'octagonal_cask_lower_left');
  c.addBox(15, 6, 2, 19, 12, 10, caskOak, SLOT_WOOD, 'octagonal_cask_lower_right');
  c.addBox(14, 7, 2, 20, 11, 10, caskOak, SLOT_WOOD, 'octagonal_cask_lower_right');
  c.addBox(5, 7, 10, 9, 11, 10.5, caskHead, SLOT_WOOD, 'cask_head_lower');
  c.addBox(15, 7, 10, 19, 11, 10.5, caskHead, SLOT_WOOD, 'cask_head_lower');
  c.addBox(4, 7, 7.5, 10, 11, 8.5, wroughtIron, SLOT_METAL, 'cask_iron_hoop');
  c.addBox(14, 7, 7.5, 20, 11, 8.5, wroughtIron, SLOT_METAL, 'cask_iron_hoop');
  c.addBox(6.5, 8.5, 10.5, 7.5, 9.5, 12, brass, SLOT_METAL, 'brass_spigot_lower');
  c.addBox(16.5, 8.5, 10.5, 17.5, 9.5, 12, brass, SLOT_METAL, 'brass_spigot_lower');

  // Tier 2 cradle beam & twin chamfered octagonal stout casks
  c.addBox(1, 13, 2, 23, 15, 10, oakFrame, SLOT_WOOD, 'upper_cradle_beam');
  c.addBox(5, 15, 2, 9, 21, 10, caskStout, SLOT_WOOD, 'octagonal_cask_upper_left');
  c.addBox(4, 16, 2, 10, 20, 10, caskStout, SLOT_WOOD, 'octagonal_cask_upper_left');
  c.addBox(15, 15, 2, 19, 21, 10, caskStout, SLOT_WOOD, 'octagonal_cask_upper_right');
  c.addBox(14, 16, 2, 20, 20, 10, caskStout, SLOT_WOOD, 'octagonal_cask_upper_right');
  c.addBox(5, 16, 10, 9, 20, 10.5, caskHead, SLOT_WOOD, 'cask_head_upper');
  c.addBox(15, 16, 10, 19, 20, 10.5, caskHead, SLOT_WOOD, 'cask_head_upper');
  c.addBox(4, 16, 7.5, 10, 20, 8.5, wroughtIron, SLOT_METAL, 'cask_iron_hoop');
  c.addBox(14, 16, 7.5, 20, 20, 8.5, wroughtIron, SLOT_METAL, 'cask_iron_hoop');
  c.addBox(6.5, 17.5, 10.5, 7.5, 18.5, 12, brass, SLOT_METAL, 'brass_spigot_upper');
  c.addBox(16.5, 17.5, 10.5, 17.5, 18.5, 12, brass, SLOT_METAL, 'brass_spigot_upper');

  // Upper tankard & plate hutch canopy (y = 22..32)
  c.addBox(1, 22, 2, 23, 24, 10, oakFrame, SLOT_WOOD, 'hutch_plate_deck');
  c.addBox(1, 24, 2, 23, 30, 3.5, oakFrame, SLOT_WOOD, 'hutch_backboard');
  c.addChamferedSlab(0, 30, 1, 24, 32, 11, oakFrame, caskOak, SLOT_WOOD, 'hutch_cornice');

  // Upright ceramic platters & hanging pewter tankards under cornice
  c.addBox(5, 24, 3.5, 9, 28, 4.5, creamPlate, SLOT_WOOD, 'tavern_ceramic_platter');
  c.addBox(15, 24, 3.5, 19, 28, 4.5, creamPlate, SLOT_WOOD, 'tavern_ceramic_platter');
  c.addBox(5, 26.5, 7, 8, 30, 10, pewter, SLOT_METAL, 'hanging_pewter_tankard');
  c.addBox(11, 26.5, 7, 14, 30, 10, pewter, SLOT_METAL, 'hanging_pewter_tankard');
  c.addBox(16, 26.5, 7, 19, 30, 10, pewter, SLOT_METAL, 'hanging_pewter_tankard');

  return c;
}

/**
 * 19. c5_furn_masonry_fireplace_irons_log_basket (2x1, cooking_hearth, 24x36x12 -> 1.44m x 2.16m x 0.72m)
 */
export function buildMasonryFireplaceIronsLogBasketRecipe() {
  const c = createVoxelBoxCollector(24, 36, 12);
  const ashlarDark = 0x4f565e;
  const ashlarLight = 0x737c85;
  const mantelOak = 0x6e472b;
  const mantelLight = 0x875a38;
  const wroughtIron = 0x333840;
  const brass = 0xd6a648;
  const wickerBasket = 0x8f683c;
  const birchBark = 0xe8e2d5;
  const emberOrange = 0xf07124;
  const flameGold = 0xffc84d;

  // Grounded hearthstone slab (y = 0..2)
  c.addBox(0, 0, 0, 24, 2, 12, ashlarDark, SLOT_WOOD, 'hearthstone_apron');

  // Cut-stone jamb piers, diagonal arch spandrels, fireback & corbeled lintel (y = 2..21)
  c.addBox(2, 2, 1, 22, 21, 4, ashlarDark, SLOT_WOOD, 'fireback_wall');
  c.addBox(4, 2, 4, 8, 21, 9, ashlarLight, SLOT_WOOD, 'cut_stone_jamb_left');
  c.addBox(16, 2, 4, 20, 21, 9, ashlarLight, SLOT_WOOD, 'cut_stone_jamb_right');
  c.addDiagonalKneeBracesX(16, 32, 34, 8, 18, 4, ashlarLight, SLOT_WOOD, 'hearth_arch_brace');
  c.addBox(4, 17, 4, 20, 21, 10, ashlarLight, SLOT_WOOD, 'fireplace_arch_lintel');

  // Firebox iron andirons, split birch log & glowing embers
  c.addBox(8, 2, 5, 9, 6, 9, wroughtIron, SLOT_METAL, 'hearth_andiron');
  c.addBox(15, 2, 5, 16, 6, 9, wroughtIron, SLOT_METAL, 'hearth_andiron');
  c.addBox(9, 2, 4, 15, 4, 8, emberOrange, SLOT_METAL, 'hearth_ember_bed');
  c.addBox(9, 4, 5, 15, 6, 7, birchBark, SLOT_WOOD, 'burning_birch_log');
  c.addBox(10, 6, 5, 14, 9, 7, flameGold, SLOT_METAL, 'hearth_flame_tongue');

  // Left hearthstone wrought-iron fire-irons stand (poker & forged_fire_tongs)
  c.addBox(1, 2, 8, 4, 3, 11, wroughtIron, SLOT_METAL, 'fire_irons_base');
  c.addBox(2, 3, 9, 3, 14, 10, wroughtIron, SLOT_METAL, 'fire_irons_stanchion');
  c.addBox(1, 13, 9, 4, 14, 10, brass, SLOT_METAL, 'fire_irons_yoke');
  c.addBox(1, 4, 9, 2, 13, 10, wroughtIron, SLOT_METAL, 'forged_fire_tongs');
  c.addBox(3, 4, 9, 4, 13, 10, wroughtIron, SLOT_METAL, 'forged_fire_poker');

  // Right hearthstone woven wicker basket filled with white-bark birch logs
  c.addBox(20, 2, 7, 23.5, 7, 11, wickerBasket, SLOT_WOOD, 'wicker_log_basket');
  c.addBox(20, 4, 7, 23.5, 5, 11, wroughtIron, SLOT_METAL, 'basket_iron_hoop');
  c.addBox(21, 7, 8, 23, 11, 10, birchBark, SLOT_WOOD, 'stacked_birch_firewood');
  c.addBox(20, 7, 9, 21.5, 10, 11, mantelOak, SLOT_WOOD, 'split_heartwood_log');

  // Chamfered oak mantel shelf, brass mantel clock & candlesticks (y = 21..28)
  c.addChamferedSlab(2, 21, 1, 22, 23, 11, mantelOak, mantelLight, SLOT_WOOD, 'chamfered_mantel_shelf');
  c.addBox(10, 23, 6, 14, 27, 9, brass, SLOT_METAL, 'mantel_clock_case');
  c.addBox(5, 23, 7, 6.5, 26, 8.5, brass, SLOT_METAL, 'mantel_candlestick');
  c.addBox(5.5, 26, 7.5, 6.5, 28, 8.5, flameGold, SLOT_METAL, 'mantel_candle_flame');

  // Stepped ashlar chimney breast (y = 23..36)
  c.addBox(5, 23, 1, 19, 29, 8, ashlarLight, SLOT_WOOD, 'chimney_tier1');
  c.addBox(7, 29, 1, 17, 34, 7, ashlarDark, SLOT_WOOD, 'chimney_tier2');
  c.addBox(6, 34, 1, 18, 36, 8, ashlarLight, SLOT_WOOD, 'chimney_crown');

  return c;
}

/**
 * 20. c5_furn_heraldic_tapestry_polearm_rack (2x1, decor, 24x34x12 -> 1.44m x 2.04m x 0.72m)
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
  c.addChamferedSlab(1, 0, 1, 23, 3, 10, oakDark, oakMid, SLOT_WOOD, 'weapon_rack_plinth');

  // Rear tall oak tapestry frame, diagonal corner braces & gilded hanging rod (y = 3..34)
  c.addBox(2, 3, 1, 4, 32, 3, oakDark, SLOT_WOOD, 'tapestry_frame_stile');
  c.addBox(20, 3, 1, 22, 32, 3, oakDark, SLOT_WOOD, 'tapestry_frame_stile');
  c.addDiagonalKneeBracesX(8, 40, 64, 2, 5, 4, oakDark, SLOT_WOOD, 'tapestry_header_brace');
  c.addBox(0, 32, 1, 24, 34, 4, goldThread, SLOT_METAL, 'gilded_tapestry_rod');

  // Hanging heraldic brocade tapestry with cobalt escutcheon, gold crest & scalloped fringe
  c.addBox(4, 7, 2, 20, 32, 3, tapestryCrimson, SLOT_WOOD, 'crimson_tapestry_field');
  c.addBox(8, 15, 2, 16, 26, 3.5, heraldicCobalt, SLOT_WOOD, 'heraldic_shield_field');
  c.addBox(10, 18, 3.5, 14, 24, 4, goldThread, SLOT_METAL, 'heraldic_gold_lion_crest');
  c.addBox(4, 5, 2, 20, 7, 3, goldThread, SLOT_METAL, 'tapestry_gold_fringe');

  // Front standing polearm rack uprights, diagonal braces & riveted iron locking bar (y = 3..18)
  c.addBox(3, 3, 6, 5, 18, 9, oakMid, SLOT_WOOD, 'rack_front_cheek');
  c.addBox(19, 3, 6, 21, 18, 9, oakMid, SLOT_WOOD, 'rack_front_cheek');
  c.addDiagonalKneeBracesX(10, 38, 30, 12, 16, 3, oakDark, SLOT_WOOD, 'rack_keeper_brace');
  c.addBox(3, 15, 6, 21, 17, 8, oakDark, SLOT_WOOD, 'notched_keeper_rail');
  c.addBox(3, 15, 8, 21, 16, 9, wroughtIron, SLOT_METAL, 'riveted_locking_bar');

  // 3 standing polearms (halberd, partisan, lucerne hammer) grounded in plinth sockets
  const shaftsX = [7, 11.5, 16];
  for (let i = 0; i < shaftsX.length; i += 1) {
    const sx = shaftsX[i];
    c.addBox(sx, 3, 7, sx + 1, 25, 8, ashShaft, SLOT_WOOD, 'polearm_ash_haft');
    c.addBox(sx - 0.5, 22.5, 6.5, sx + 1.5, 24, 8.5, tapestryCrimson, SLOT_WOOD, 'polearm_silk_tassel');
    c.addBox(sx, 25, 7, sx + 1, 32, 8, steelBlade, SLOT_METAL, 'polearm_steel_spike');
  }
  c.addBox(5, 25, 7, 7, 29.5, 8, steelBlade, SLOT_METAL, 'halberd_axe_blade');
  c.addBox(10, 26, 7, 14, 28, 8, steelBlade, SLOT_METAL, 'partisan_wing_lug');
  c.addBox(15, 26, 7, 19, 28, 8, wroughtIron, SLOT_METAL, 'lucerne_hammer_head');

  return c;
}

/**
 * 21. c5_furn_alchemist_alembic_rainbow_vials_bench (2x1, workbench_anvil, 24x26x12 -> 1.44m x 1.56m x 0.72m)
 */
export function buildAlchemistAlembicRainbowVialsBenchRecipe() {
  const c = createVoxelBoxCollector(24, 26, 12);
  const oakDark = 0x483120;
  const oakMid = 0x6b4930;
  const oakLight = 0x875e40;
  const slateTop = 0x3b434d;
  const redCopper = 0xc26e3e;
  const brass = 0xd6a648;
  const iron = 0x383e47;
  const vialRuby = 0xd93848;
  const vialAmber = 0xf0a830;
  const vialEmerald = 0x38b878;
  const vialCerulean = 0x3b96eb;
  const vialAmethyst = 0x9b52d9;
  const parchment = 0xe8dec3;

  // 4 grounded legs, lower carboy shelf & diagonal knee braces (y = 0..14)
  c.addBox(1, 0, 1, 3, 14, 3, oakDark, SLOT_WOOD, 'bench_leg');
  c.addBox(21, 0, 1, 23, 14, 3, oakDark, SLOT_WOOD, 'bench_leg');
  c.addBox(1, 0, 9, 3, 14, 11, oakDark, SLOT_WOOD, 'bench_leg');
  c.addBox(21, 0, 9, 23, 14, 11, oakDark, SLOT_WOOD, 'bench_leg');
  c.addBox(2, 3, 2, 22, 4, 10, oakMid, SLOT_WOOD, 'reagent_lower_shelf');
  c.addDiagonalKneeBracesX(6, 42, 22, 18, 21, 3, oakDark, SLOT_WOOD, 'alchemist_bench_brace');
  c.addSteppedOctagonalPrismAlongY(4, 9, 7, 6, 2, vialCerulean, SLOT_METAL, 'glass_acid_carboy');
  c.addBox(14, 4, 4, 20, 8, 9, oakDark, SLOT_WOOD, 'reagent_storage_box');

  // Drawer apron with twin 3D U-loop brass pulls & chamfered dark-slate tabletop (y = 11..16)
  c.addBox(2, 11, 2, 22, 14, 10, oakMid, SLOT_WOOD, 'drawer_apron');
  c.addDrawerFrontWithPull(7, 22, 22, 28, 20, 1, oakLight, oakDark, brass, iron, 'drawer_pull');
  c.addDrawerFrontWithPull(26, 22, 41, 28, 20, 1, oakLight, oakDark, brass, iron, 'drawer_pull');
  c.addChamferedSlab(0, 14, 0, 24, 16, 12, oakMid, slateTop, SLOT_WOOD, 'chemical_slate_top');

  // Left crooked-neck copper alembic distillation retort & spirit flame peaking at y = 26 (1.56m)
  c.addBox(2, 16, 3, 6, 18, 7, brass, SLOT_METAL, 'spirit_burner_stand');
  c.addBox(3, 18, 4, 5, 19, 6, vialCerulean, SLOT_METAL, 'spirit_blue_flame');
  c.addSteppedOctagonalPrismAlongY(19, 23, 4, 5, 2, redCopper, SLOT_METAL, 'copper_alembic_vessel');
  c.addBox(3, 23, 4, 6, 25, 6, redCopper, SLOT_METAL, 'alembic_dome_helm');
  c.addBox(6, 24, 4.5, 10.5, 25, 5.5, redCopper, SLOT_METAL, 'crooked_swan_neck');
  c.addBox(9.5, 18, 4, 11, 24.5, 6, brass, SLOT_METAL, 'condenser_coil_column');
  c.addBox(8.5, 16, 4, 11.5, 18, 7, vialEmerald, SLOT_METAL, 'distillate_receiver');

  // Open alchemical formula grimoire
  c.addBox(2.5, 16, 8, 8.5, 16.5, 11, oakDark, SLOT_WOOD, 'grimoire_binding');
  c.addBox(3, 16.5, 8.5, 8, 17.5, 10.5, parchment, SLOT_WOOD, 'open_formula_grimoire');

  // Stepped 2-tier wooden rack with 5 rainbow potion vials (including potion_vial_amethyst)
  c.addBox(12.5, 16, 2, 23, 18, 7, oakDark, SLOT_WOOD, 'rainbow_vial_rack_tier1');
  c.addBox(12.5, 18, 2, 23, 19.5, 5, oakMid, SLOT_WOOD, 'rainbow_vial_rack_tier2');
  c.addBox(13, 18, 5, 14.5, 21.5, 6.5, vialRuby, SLOT_METAL, 'potion_vial_ruby');
  c.addBox(15, 18, 5, 16.5, 21.5, 6.5, vialAmber, SLOT_METAL, 'potion_vial_amber');
  c.addBox(17, 18, 5, 18.5, 21.5, 6.5, vialEmerald, SLOT_METAL, 'potion_vial_emerald');
  c.addBox(19, 19.5, 2.5, 20.5, 23, 4.5, vialCerulean, SLOT_METAL, 'potion_vial_cerulean');
  c.addBox(21, 19.5, 2.5, 22.5, 23, 4.5, vialAmethyst, SLOT_METAL, 'potion_vial_amethyst');

  return c;
}

/**
 * 22. c5_furn_tailor_dressform_silk_bolts_table (2x2, workbench_anvil, 24x28x24 -> 1.44m x 1.68m x 1.44m)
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

  // Rear-left grounded walnut tripod & padded tailor dressform mannequin peaking at y = 28 (1.68m)
  c.addBox(2, 0, 5, 10, 2, 7, walnutDark, SLOT_WOOD, 'dressform_tripod_cross_x');
  c.addBox(5, 0, 2, 7, 2, 10, walnutDark, SLOT_WOOD, 'dressform_tripod_cross_z');
  c.addBox(5, 2, 5, 7, 13, 7, walnutDark, SLOT_WOOD, 'dressform_pedestal_shaft');
  c.addSteppedOctagonalPrismAlongY(13, 15.5, 6, 6, 2.5, linenForm, SLOT_WOOD, 'dressform_hip_block');
  c.addBox(4.5, 15.5, 4.5, 7.5, 19, 7.5, silkCrimson, SLOT_WOOD, 'pinned_velvet_waist');
  c.addSteppedOctagonalPrismAlongY(19, 24.5, 6, 6, 3, linenForm, SLOT_WOOD, 'dressform_bust_torso');
  c.addBox(3.5, 19, 7, 8.5, 23.5, 9, silkCrimson, SLOT_WOOD, 'draped_bodice_front');
  c.addBox(3.5, 18, 4.5, 8.5, 19, 8.5, brass, SLOT_METAL, 'tailor_measuring_tape');
  c.addBox(5, 24.5, 5, 7, 27, 7, brass, SLOT_METAL, 'dressform_neck_finial');

  // Front & right grounded L-shaped cutting table with lower fabric shelf, knee braces & 3D drawer pull
  c.addBox(2, 0, 13, 4, 14, 15, walnutDark, SLOT_WOOD, 'cutting_table_leg');
  c.addBox(20, 0, 13, 22, 14, 15, walnutDark, SLOT_WOOD, 'cutting_table_leg');
  c.addBox(2, 0, 20, 4, 14, 22, walnutDark, SLOT_WOOD, 'cutting_table_leg');
  c.addBox(20, 0, 20, 22, 14, 22, walnutDark, SLOT_WOOD, 'cutting_table_leg');
  c.addBox(13, 0, 3, 15, 14, 5, walnutDark, SLOT_WOOD, 'wing_table_leg');
  c.addBox(20, 0, 3, 22, 14, 5, walnutDark, SLOT_WOOD, 'wing_table_leg');

  c.addBox(3, 3, 14, 21, 4, 21, walnutLight, SLOT_WOOD, 'lower_bolt_shelf');
  c.addBox(14, 3, 4, 21, 4, 14, walnutLight, SLOT_WOOD, 'wing_bolt_shelf');
  c.addDiagonalKneeBracesX(8, 40, 22, 40, 43, 3, walnutDark, SLOT_WOOD, 'tailor_table_brace');
  c.addBox(3, 11, 14, 21, 14, 21, walnutDark, SLOT_WOOD, 'cutting_table_apron');
  c.addDrawerFrontWithPull(14, 22, 30, 28, 42, 1, walnutLight, walnutDark, brass, steelShears, 'tailor_drawer_pull');

  // Overhanging chamfered tailor cutting tabletops (y = 14..16)
  c.addChamferedSlab(1, 14, 12, 23, 16, 23, walnutDark, walnutLight, SLOT_WOOD, 'cutting_table_main');
  c.addChamferedSlab(12, 14, 2, 23, 16, 13, walnutDark, walnutLight, SLOT_WOOD, 'cutting_table_wing');

  // Stacked silk & velvet cloth bolts, unrolled swatch, tailor steel shears & pincushion
  c.addBox(14, 16, 4, 21, 18, 7, silkTeal, SLOT_WOOD, 'teal_silk_bolt');
  c.addBox(14, 16, 7, 21, 18, 10, silkSaffron, SLOT_WOOD, 'saffron_silk_bolt');
  c.addBox(15, 18, 5, 21, 20, 9, velvetPlum, SLOT_WOOD, 'plum_velvet_bolt');
  c.addBox(6, 4, 15, 16, 7, 19, silkCrimson, SLOT_WOOD, 'stored_crimson_bolt');

  c.addBox(4, 16, 14, 13, 16.5, 20, silkTeal, SLOT_WOOD, 'unrolled_cutting_swatch');
  c.addBox(15, 16, 16, 18.5, 16.5, 17.5, steelShears, SLOT_METAL, 'tailor_steel_shears');
  c.addBox(19, 16, 18, 21, 18, 20, silkCrimson, SLOT_WOOD, 'tomato_pincushion');

  return c;
}

/**
 * 23. c5_furn_corner_terracotta_fern_candelabrum (1x1, lighting, 12x28x12 -> 0.72m x 1.68m x 0.72m)
 */
export function buildCornerTerracottaFernCandelabrumRecipe() {
  const c = createVoxelBoxCollector(12, 28, 12);
  const plinthOak = 0x4f3522;
  const plinthInlay = 0x6e4a30;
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
  c.addChamferedSlab(1, 0, 1, 11, 2, 11, plinthOak, plinthInlay, SLOT_WOOD, 'corner_plinth_tray');
  c.addBox(1, 1, 10, 2, 2, 11, brass, SLOT_METAL, 'plinth_corner_stud');
  c.addBox(10, 1, 10, 11, 2, 11, brass, SLOT_METAL, 'plinth_corner_stud');

  // Front-left stepped octagonal terracotta urn & cascading emerald fern fronds
  c.addSteppedOctagonalPrismAlongY(2, 8, 4.5, 7.5, 2, terracotta, SLOT_WOOD, 'octagonal_terracotta_urn');
  c.addSteppedOctagonalPrismAlongY(7, 9, 4.5, 7.5, 2.5, terracottaRim, SLOT_WOOD, 'terracotta_collared_rim');
  c.addBox(3, 8.5, 6, 6, 9.5, 9, richSoil, SLOT_WOOD, 'urn_potting_soil');

  c.addBox(3, 9.5, 6, 6, 13, 9, fernDeep, SLOT_WOOD, 'fern_crown_core');
  c.addBox(1, 10, 6, 4, 12, 9, fernBright, SLOT_WOOD, 'fern_frond_west');
  c.addBox(0, 9, 7, 2, 11, 9, fernBright, SLOT_WOOD, 'fern_frond_tip_west');
  c.addBox(3, 10, 8, 6, 12, 11, fernBright, SLOT_WOOD, 'fern_frond_south');
  c.addBox(3, 9, 10, 6, 11, 12, fernDeep, SLOT_WOOD, 'fern_frond_tip_south');
  c.addBox(4, 12, 5, 7, 15, 8, fernBright, SLOT_WOOD, 'fern_frond_crest');

  // Rear-right tall three-branch wrought-iron & brass standing candelabrum peaking at y = 28 (1.68m)
  c.addSteppedOctagonalPrismAlongY(2, 4, 8, 4, 2, wroughtIron, SLOT_METAL, 'candelabrum_iron_foot');
  c.addBox(7.5, 4, 3.5, 8.5, 20, 4.5, brass, SLOT_METAL, 'candelabrum_brass_stem');
  c.addBox(6.5, 11, 2.5, 9.5, 12.5, 5.5, wroughtIron, SLOT_METAL, 'stem_iron_knop');

  // 3 stepped candle branches
  c.addBox(4, 19, 3.5, 11, 20, 4.5, brass, SLOT_METAL, 'three_branch_crossarm');
  c.addBox(7.5, 19, 3.5, 8.5, 20, 8, brass, SLOT_METAL, 'three_branch_forearm');
  c.addBox(9, 20, 3.5, 11, 21, 4.5, brass, SLOT_METAL, 'upper_branch_riser');

  const cups = [
    { x: 4, z: 3, y: 20 },
    { x: 9, z: 3, y: 21 },
    { x: 7, z: 6.5, y: 20 },
  ];
  for (let i = 0; i < cups.length; i += 1) {
    const cup = cups[i];
    c.addBox(cup.x, cup.y, cup.z, cup.x + 2, cup.y + 1, cup.z + 2, wroughtIron, SLOT_METAL, 'candle_drip_pan');
    c.addBox(cup.x + 0.5, cup.y + 1, cup.z + 0.5, cup.x + 1.5, cup.y + 4, cup.z + 1.5, beeswax, SLOT_WOOD, 'beeswax_taper');
    c.addBox(cup.x + 0.5, cup.y + 4, cup.z + 0.5, cup.x + 1.5, cup.y + 6, cup.z + 1.5, warmFlame, SLOT_METAL, 'candle_warm_flame');
  }

  return c;
}

/**
 * 24. c5_furn_wrought_iron_wagonwheel_chandelier_stand (2x2, lighting, 24x38x24 -> 1.44m x 2.28m x 1.44m)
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
  c.addBox(1.5, 0, 1.5, 4.5, 4, 4.5, ballastStone, SLOT_WOOD, 'corner_stone_plinth');
  c.addBox(19.5, 0, 1.5, 22.5, 4, 4.5, ballastStone, SLOT_WOOD, 'corner_stone_plinth');
  c.addBox(1.5, 0, 19.5, 4.5, 4, 22.5, ballastStone, SLOT_WOOD, 'corner_stone_plinth');
  c.addBox(19.5, 0, 19.5, 22.5, 4, 22.5, ballastStone, SLOT_WOOD, 'corner_stone_plinth');

  // 4 slender wrought-iron corner standards & diagonal arch braces (y = 4..32)
  c.addBox(2.5, 4, 2.5, 3.5, 32, 3.5, wroughtIron, SLOT_METAL, 'iron_arch_pier');
  c.addBox(20.5, 4, 2.5, 21.5, 32, 3.5, wroughtIron, SLOT_METAL, 'iron_arch_pier');
  c.addBox(2.5, 4, 20.5, 3.5, 32, 21.5, wroughtIron, SLOT_METAL, 'iron_arch_pier');
  c.addBox(20.5, 4, 20.5, 21.5, 32, 21.5, wroughtIron, SLOT_METAL, 'iron_arch_pier');

  c.addBox(2.5, 16, 2.5, 3.5, 17.5, 3.5, brass, SLOT_METAL, 'pier_brass_collar');
  c.addBox(20.5, 16, 2.5, 21.5, 17.5, 3.5, brass, SLOT_METAL, 'pier_brass_collar');
  c.addBox(2.5, 16, 20.5, 3.5, 17.5, 21.5, brass, SLOT_METAL, 'pier_brass_collar');
  c.addBox(20.5, 16, 20.5, 21.5, 17.5, 21.5, brass, SLOT_METAL, 'pier_brass_collar');

  // Perimeter tie-beams, diagonal corner spandrels & vaulted cross-arches meeting at y = 38 (2.28m)
  c.addBox(2.5, 31, 2.5, 21.5, 32, 3.5, ironHighlight, SLOT_METAL, 'arch_perimeter_beam');
  c.addBox(2.5, 31, 20.5, 21.5, 32, 21.5, ironHighlight, SLOT_METAL, 'arch_perimeter_beam');
  c.addBox(2.5, 31, 3.5, 3.5, 32, 20.5, ironHighlight, SLOT_METAL, 'arch_perimeter_beam');
  c.addBox(20.5, 31, 3.5, 21.5, 32, 20.5, ironHighlight, SLOT_METAL, 'arch_perimeter_beam');
  c.addDiagonalKneeBracesX(7, 41, 62, 5, 7, 4, wroughtIron, SLOT_METAL, 'arch_spandrel_north');
  c.addDiagonalKneeBracesX(7, 41, 62, 41, 43, 4, wroughtIron, SLOT_METAL, 'arch_spandrel_south');

  c.addBox(11.5, 31.5, 3, 12.5, 35, 21, wroughtIron, SLOT_METAL, 'vault_cross_arch_ns');
  c.addBox(3, 31.5, 11.5, 21, 35, 12.5, wroughtIron, SLOT_METAL, 'vault_cross_arch_ew');
  c.addBox(10.5, 35, 10.5, 13.5, 38, 13.5, brass, SLOT_METAL, 'crown_suspension_boss');

  // Central suspension chain & wagonwheel hub (y = 22..35)
  c.addBox(11.5, 22, 11.5, 12.5, 35, 12.5, wroughtIron, SLOT_METAL, 'suspension_chain_column');
  c.addBox(10.5, 21.5, 10.5, 13.5, 24.5, 13.5, brass, SLOT_METAL, 'wagonwheel_brass_hub');

  // 4 orthogonal spokes & stepped octagonal oak-and-iron wagonwheel rim (stepped_chandelier_rim)
  c.addBox(5, 22.5, 11.5, 19, 23.5, 12.5, oakWheel, SLOT_WOOD, 'wagonwheel_spoke_ew');
  c.addBox(11.5, 22.5, 5, 12.5, 23.5, 19, oakWheel, SLOT_WOOD, 'wagonwheel_spoke_ns');

  c.addBox(8, 22, 4.5, 16, 24, 6, wroughtIron, SLOT_METAL, 'stepped_chandelier_rim');
  c.addBox(8, 22, 18, 16, 24, 19.5, wroughtIron, SLOT_METAL, 'stepped_chandelier_rim');
  c.addBox(4.5, 22, 8, 6, 24, 16, wroughtIron, SLOT_METAL, 'stepped_chandelier_rim');
  c.addBox(18, 22, 8, 19.5, 24, 16, wroughtIron, SLOT_METAL, 'stepped_chandelier_rim');
  c.addBox(6, 22, 6, 8.5, 24, 8.5, oakWheel, SLOT_WOOD, 'stepped_chandelier_fellow');
  c.addBox(15.5, 22, 6, 18, 24, 8.5, oakWheel, SLOT_WOOD, 'stepped_chandelier_fellow');
  c.addBox(6, 22, 15.5, 8.5, 24, 18, oakWheel, SLOT_WOOD, 'stepped_chandelier_fellow');
  c.addBox(15.5, 22, 15.5, 18, 24, 18, oakWheel, SLOT_WOOD, 'stepped_chandelier_fellow');

  // 4 cardinal warm-glow candles arranged symmetrically on the stepped wagonwheel rim
  const candleSockets = [
    { x: 11.5, z: 4.5 },
    { x: 11.5, z: 18.5 },
    { x: 4.5, z: 11.5 },
    { x: 18.5, z: 11.5 },
  ];
  for (let i = 0; i < candleSockets.length; i += 1) {
    const cs = candleSockets[i];
    c.addBox(cs.x - 0.5, 24, cs.z - 0.5, cs.x + 1.5, 25, cs.z + 1.5, brass, SLOT_METAL, 'wheel_bobeche_cup');
    c.addBox(cs.x, 25, cs.z, cs.x + 1, 28, cs.z + 1, beeswax, SLOT_WOOD, 'wheel_beeswax_candle');
    c.addBox(cs.x, 28, cs.z, cs.x + 1, 29.5, cs.z + 1, warmFlame, SLOT_METAL, 'wheel_candle_flame');
  }

  return c;
}

/**
 * 25. c5_furn_apothecary_rafter_herb_drying_frame (2x1, display_shelf, 24x32x12 -> 1.44m x 1.92m x 0.72m)
 */
export function buildApothecaryRafterHerbDryingFrameRecipe() {
  const c = createVoxelBoxCollector(24, 32, 12);
  const pineDark = 0x523823;
  const pineLight = 0x825b3a;
  const wicker = 0xa37e49;
  const brass = 0xd6a648;
  const iron = 0x3a4048;
  const herbSage = 0x5c855e;
  const flowerLavender = 0x7b58a6;
  const flowerChamomile = 0xe0b23a;
  const flowerRosehip = 0xa8363b;
  const hempTwine = 0xcfc2a3;

  // Grounded herbalist sorting bench, lower basket shelf & diagonal braces (y = 0..14)
  c.addBox(1, 0, 2, 3, 14, 4, pineDark, SLOT_WOOD, 'drying_bench_leg');
  c.addBox(21, 0, 2, 23, 14, 4, pineDark, SLOT_WOOD, 'drying_bench_leg');
  c.addBox(1, 0, 9, 3, 14, 11, pineDark, SLOT_WOOD, 'drying_bench_leg');
  c.addBox(21, 0, 9, 23, 14, 11, pineDark, SLOT_WOOD, 'drying_bench_leg');

  c.addBox(2, 3, 3, 22, 4, 10, pineLight, SLOT_WOOD, 'lower_basket_rack');
  c.addBox(4, 4, 4, 10, 8, 9, wicker, SLOT_WOOD, 'wicker_herb_basket');
  c.addBox(14, 4, 4, 20, 8, 9, wicker, SLOT_WOOD, 'wicker_herb_basket');

  // Bench drawer apron with twin 3D U-loop brass pulls & chamfered pine sorting top
  c.addBox(2, 11, 3, 22, 14, 10, pineDark, SLOT_WOOD, 'bench_drawer_apron');
  c.addDrawerFrontWithPull(8, 22, 22, 28, 20, 1, pineLight, pineDark, brass, iron, 'herb_drawer_pull');
  c.addDrawerFrontWithPull(26, 22, 40, 28, 20, 1, pineLight, pineDark, brass, iron, 'herb_drawer_pull');
  c.addChamferedSlab(0, 14, 1, 24, 16, 12, pineDark, pineLight, SLOT_WOOD, 'sorting_tabletop');

  // Tabletop sorting cloth, freshly cut sage & twin-pan brass herb balance scale
  c.addBox(4, 16, 5, 11, 16.5, 10, hempTwine, SLOT_WOOD, 'linen_drying_cloth');
  c.addBox(5, 16.5, 6, 9.5, 17.5, 9, herbSage, SLOT_WOOD, 'sorted_sage_leaves');
  c.addTwinPanBalanceScale(35, 32, 15, brass, iron, wicker);

  // Twin mortised timber posts, diagonal wind-braces & overhead pegged rafter drying frame (y = 16..32)
  c.addBox(1, 16, 2, 3, 31, 4, pineDark, SLOT_WOOD, 'rafter_upright_post');
  c.addBox(21, 16, 2, 23, 31, 4, pineDark, SLOT_WOOD, 'rafter_upright_post');
  c.addDiagonalKneeBracesX(6, 42, 60, 4, 8, 4, pineDark, SLOT_WOOD, 'rafter_header_brace');
  c.addBox(0, 30, 1, 24, 32, 10, pineDark, SLOT_WOOD, 'rafter_header_beam');
  c.addBox(2, 29, 4.5, 22, 30, 6.5, pineLight, SLOT_WOOD, 'drying_dowel_front');

  // Inverted hanging dried flower & herb bundles tied from rafters
  const bundles = [
    { x: 5, z: 4.5, bloom: flowerLavender },
    { x: 11, z: 4.5, bloom: flowerChamomile },
    { x: 17, z: 4.5, bloom: flowerRosehip },
  ];
  for (let i = 0; i < bundles.length; i += 1) {
    const b = bundles[i];
    c.addBox(b.x, 28, b.z, b.x + 1.5, 29, b.z + 1.5, hempTwine, SLOT_WOOD, 'bundle_twine_knot');
    c.addBox(b.x, 25, b.z, b.x + 1.5, 28, b.z + 1.5, herbSage, SLOT_WOOD, 'dried_herb_stems');
    c.addBox(b.x - 0.5, 22.5, b.z - 0.5, b.x + 2, 25, b.z + 2, b.bloom, SLOT_WOOD, 'dried_flower_heads');
  }

  return c;
}

/**
 * 26. c5_furn_navigator_octagonal_globe_chart_chest (2x1, display_shelf, 24x26x12 -> 1.44m x 1.56m x 0.72m)
 */
export function buildNavigatorOctagonalGlobeChartChestRecipe() {
  const c = createVoxelBoxCollector(24, 26, 12);
  const teakDark = 0x4a2f1d;
  const teakMid = 0x6e482d;
  const teakLight = 0x8a5d3b;
  const brass = 0xd6a648;
  const iron = 0x383e47;
  const parchment = 0xe8ddc2;
  const oceanLapis = 0x285680;
  const continentGold = 0x997c3d;
  const waxCrimson = 0x9e3034;

  // Grounded brass-bound teak sea-chart drawer chest (y = 0..14)
  c.addBox(1, 0, 1, 23, 2, 11, teakDark, SLOT_WOOD, 'chart_chest_plinth');
  c.addBox(1, 2, 1, 23, 14, 10, teakMid, SLOT_WOOD, 'chart_chest_carcass');

  // Campaign brass corner bindings
  c.addBox(1, 2, 10, 2.5, 14, 10.5, brass, SLOT_METAL, 'campaign_brass_corner');
  c.addBox(21.5, 2, 10, 23, 14, 10.5, brass, SLOT_METAL, 'campaign_brass_corner');

  // 2 deep campaign map drawers with 3D U-loop brass pulls + right cubby with staggered nautical atlases & scrolls
  c.addDrawerFrontWithPull(6, 6, 24, 15, 20, 1, teakLight, teakDark, brass, iron, 'recessed_campaign_pulls');
  c.addDrawerFrontWithPull(6, 17, 24, 26, 20, 1, teakLight, teakDark, brass, iron, 'recessed_campaign_pulls');

  c.addStaggeredBookRow(28, 6, 8, 42, 19, [oceanLapis, waxCrimson, teakLight, continentGold], brass, 'nautical_atlas_row');
  c.addBox(14, 9.5, 3, 17.5, 11.5, 11, parchment, SLOT_WOOD, 'rolled_nautical_chart');
  c.addBox(18, 9.5, 3, 21, 11.5, 11, parchment, SLOT_WOOD, 'rolled_nautical_chart');
  c.addBox(17, 10, 10, 19, 11.5, 11.5, waxCrimson, SLOT_WOOD, 'chart_ribbon_seal');

  // Chamfered teak chest top (y = 14..16)
  c.addChamferedSlab(0, 14, 0, 24, 16, 12, teakDark, teakLight, SLOT_WOOD, 'chart_chest_top');

  // Left: Fine stepped octagonal lapis globe (octagonal_globe_core) in brass meridian cradle peaking at y = 26
  c.addBox(5, 16, 4, 10, 18, 9, teakDark, SLOT_WOOD, 'globe_pedestal_base');
  c.addBox(7, 18, 3, 8, 26, 9.5, brass, SLOT_METAL, 'brass_meridian_arc');
  c.addBox(4, 20.5, 5.5, 11, 21.5, 7.5, brass, SLOT_METAL, 'horizon_equator_band');
  c.addSteppedOctagonalPrismAlongY(19, 25, 7.5, 6.5, 2.5, oceanLapis, SLOT_WOOD, 'octagonal_globe_core');
  c.addBox(5.5, 21, 4.5, 9.5, 23, 8.5, continentGold, SLOT_WOOD, 'octagonal_globe_continents');

  // Right: Unrolled sea chart weighted by crimson compass-rose seal & brass sextant case
  c.addBox(13, 16, 3, 22, 16.5, 10, parchment, SLOT_WOOD, 'open_sea_chart');
  c.addBox(14, 16.5, 4, 16, 17.5, 6, waxCrimson, SLOT_WOOD, 'compass_rose_seal');
  c.addBox(18, 16.5, 5, 21, 18.5, 8, brass, SLOT_METAL, 'brass_sextant_case');

  return c;
}

/**
 * 27. c5_furn_kitchen_hanging_copper_pans_hutch (3x1, counter, 36x32x12 -> 2.16m x 1.92m x 0.72m)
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

  // Grounded 3-bay kitchen sideboard counter with chamfered plinth (y = 0..15)
  c.addBox(1, 0, 1, 35, 2, 10, oakDark, SLOT_WOOD, 'hutch_kick_plinth');
  c.addBox(1, 2, 1, 35, 15, 10, oakMid, SLOT_WOOD, 'lower_sideboard_carcass');

  // 3 louvered cabinet doors + 3 upper cutlery drawers with 3D U-loop brass pulls
  const bays = [3, 14, 25];
  for (let i = 0; i < bays.length; i += 1) {
    const bx = bays[i];
    c.addBox(bx, 3, 10, bx + 8, 10, 10.5, oakDark, SLOT_WOOD, 'louver_cabinet_door');
    c.addBox(bx, 5, 10.5, bx + 1, 8, 11, wroughtIron, SLOT_METAL, 'riveted_door_hinge');
    c.addBox(bx + 6.5, 6, 10.5, bx + 7.5, 7, 11.5, brass, SLOT_METAL, 'door_brass_knob');
    c.addDrawerFrontWithPull(bx * 2, 21, (bx + 8) * 2, 28, 20, 1, butcherTop, oakDark, brass, wroughtIron, 'drawer_cup_pull');
  }

  // Chamfered oak butcher-block counter deck (y = 15..17)
  c.addChamferedSlab(0, 15, 0, 36, 17, 12, oakDark, butcherTop, SLOT_WOOD, 'kitchen_worktop');

  // Upper open hutch backboard, side cheeks, diagonal cornice braces, porcelain shelf & cornice (y = 17..32)
  c.addBox(1, 17, 1, 35, 30, 3, oakDark, SLOT_WOOD, 'hutch_tongue_backboard');
  c.addBox(1, 17, 3, 3, 30, 8, oakMid, SLOT_WOOD, 'hutch_side_cheek');
  c.addBox(33, 17, 3, 35, 30, 8, oakMid, SLOT_WOOD, 'hutch_side_cheek');
  c.addDiagonalKneeBracesX(6, 66, 60, 12, 15, 4, oakDark, SLOT_WOOD, 'hutch_cheek_brace');
  c.addBox(3, 22, 3, 33, 23, 7, oakMid, SLOT_WOOD, 'porcelain_jar_shelf');
  c.addChamferedSlab(0, 30, 1, 36, 32, 10, oakDark, oakMid, SLOT_WOOD, 'hutch_crown_cornice');

  // Blue-and-white porcelain ginger jars on counter and shelf
  const jarPositions = [
    { x: 6, y: 17, z: 4 },
    { x: 27, y: 17, z: 5 },
    { x: 7, y: 23, z: 4 },
  ];
  for (let i = 0; i < jarPositions.length; i += 1) {
    const jp = jarPositions[i];
    c.addBox(jp.x, jp.y, jp.z, jp.x + 2.5, jp.y + 4, jp.z + 2.5, porcelainWhite, SLOT_WOOD, 'porcelain_jar_body');
    c.addBox(jp.x, jp.y + 1, jp.z, jp.x + 2.5, jp.y + 2.5, jp.z + 2.5, porcelainCobalt, SLOT_WOOD, 'cobalt_floral_band');
    c.addBox(jp.x + 0.5, jp.y + 4, jp.z + 0.5, jp.x + 2, jp.y + 5, jp.z + 2, porcelainWhite, SLOT_WOOD, 'jar_lid_finial');
  }

  // Wrought-iron pot rail under cornice suspending hammered red-copper skillets (hanging_copper_skillet) & brass ladle
  c.addBox(3, 29, 8, 33, 30, 9, wroughtIron, SLOT_METAL, 'forged_iron_pot_rail');
  c.addBox(14.5, 26, 8, 15.5, 29, 9, wroughtIron, SLOT_METAL, 'pan_handle_left');
  c.addSteppedOctagonalPrismAlongZ(8, 9.5, 15, 24, 2, redCopper, SLOT_METAL, 'hanging_copper_skillet');
  c.addBox(20.5, 26, 8, 21.5, 29, 9, wroughtIron, SLOT_METAL, 'pan_handle_center');
  c.addSteppedOctagonalPrismAlongZ(8, 9.5, 21, 24.5, 1.5, redCopper, SLOT_METAL, 'hanging_copper_saucepan');
  c.addBox(30, 24, 8, 31, 29, 9, brass, SLOT_METAL, 'hanging_brass_ladle_stem');
  c.addBox(29, 22, 8, 32, 24, 9.5, brass, SLOT_METAL, 'hanging_brass_ladle_bowl');

  return c;
}

/**
 * 28. c5_furn_inn_copper_washbasin_mirror_vanity (2x1, storage_chest, 24x28x12 -> 1.44m x 1.68m x 0.72m)
 */
export function buildInnCopperWashbasinMirrorVanityRecipe() {
  const c = createVoxelBoxCollector(24, 28, 12);
  const walnutDark = 0x4c3220;
  const birchPanel = 0x8f6645;
  const marbleTop = 0xdcd7cc;
  const redCopper = 0xc46d3d;
  const brass = 0xd6a648;
  const iron = 0x383e47;
  const clearWater = 0x6eb5c7;
  const mirrorSilver = 0xb8d4e0;
  const linenTowel = 0xf0ead8;
  const cobaltStripe = 0x355c8a;

  // Grounded vanity legs, diagonal braces & lower linen storage cupboard with 3D drawer pull (y = 0..14)
  c.addBox(2, 0, 2, 4, 14, 4, walnutDark, SLOT_WOOD, 'vanity_leg');
  c.addBox(20, 0, 2, 22, 14, 4, walnutDark, SLOT_WOOD, 'vanity_leg');
  c.addBox(2, 0, 9, 4, 14, 11, walnutDark, SLOT_WOOD, 'vanity_leg');
  c.addBox(20, 0, 9, 22, 14, 11, walnutDark, SLOT_WOOD, 'vanity_leg');

  c.addBox(3, 3, 2, 21, 13.5, 10, walnutDark, SLOT_WOOD, 'vanity_linen_cupboard');
  c.addDrawerFrontWithPull(9, 21, 39, 26, 20, 1, birchPanel, walnutDark, brass, iron, 'vanity_drawer_pull');
  c.addBox(4.5, 4, 10, 11.5, 10, 10.5, birchPanel, SLOT_WOOD, 'vanity_door_left');
  c.addBox(12.5, 4, 10, 19.5, 10, 10.5, birchPanel, SLOT_WOOD, 'vanity_door_right');
  c.addBox(10, 6.5, 10.5, 11, 7.5, 11.5, brass, SLOT_METAL, 'vanity_brass_knob');
  c.addBox(13, 6.5, 10.5, 14, 7.5, 11.5, brass, SLOT_METAL, 'vanity_brass_knob');

  // Side brass towel bar & draped striped hand towel
  c.addBox(0, 12, 4, 2, 13, 10, brass, SLOT_METAL, 'side_towel_bar');
  c.addBox(0, 6, 5, 1, 13, 9, linenTowel, SLOT_WOOD, 'hanging_hand_towel');
  c.addBox(0, 7, 5, 1, 8, 9, cobaltStripe, SLOT_WOOD, 'towel_embroidered_stripe');

  // Splash-proof chamfered marble vanity deck (y = 14..16)
  c.addChamferedSlab(1, 14, 1, 23, 16, 12, walnutDark, marbleTop, SLOT_WOOD, 'marble_vanity_deck');

  // Fine octagonal hammered red-copper washbasin with clear water, copper ewer pitcher & soap dish
  c.addSteppedOctagonalPrismAlongY(16, 18.5, 9, 7, 3, redCopper, SLOT_METAL, 'octagonal_copper_washbasin');
  c.addBox(7.5, 17.5, 5.5, 10.5, 18.5, 8.5, clearWater, SLOT_WOOD, 'washbasin_water');
  c.addSteppedOctagonalPrismAlongY(16, 21, 17.5, 6.5, 1.5, redCopper, SLOT_METAL, 'copper_water_ewer');
  c.addBox(19, 17, 6, 20, 20, 7, brass, SLOT_METAL, 'ewer_scroll_handle');
  c.addBox(3, 16, 7, 5, 17, 9, linenTowel, SLOT_WOOD, 'lavender_soap_bar');

  // Rear carved mirror stanchions, diagonal brackets & gilt-framed dressing mirror peaking at y = 28 (1.68m)
  c.addBox(5, 16, 2, 7, 25, 4, walnutDark, SLOT_WOOD, 'mirror_stanchion');
  c.addBox(17, 16, 2, 19, 25, 4, walnutDark, SLOT_WOOD, 'mirror_stanchion');
  c.addDiagonalKneeBracesX(14, 34, 36, 4, 7, 3, walnutDark, SLOT_WOOD, 'mirror_stanchion_brace');
  c.addBox(7, 18, 2, 17, 27, 3, brass, SLOT_METAL, 'stepped_gilt_mirror_frame');
  c.addBox(9, 27, 2, 15, 28, 3, brass, SLOT_METAL, 'mirror_crest_crown');
  c.addBox(8, 19, 3, 16, 26, 3.5, mirrorSilver, SLOT_METAL, 'looking_glass_pane');

  return c;
}

/**
 * 29. c5_furn_guild_abacus_ledger_teller_counter (3x1, counter, 36x28x12 -> 2.16m x 1.68m x 0.72m)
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
  const inkDark = 0x292522;
  const sealingWax = 0xa82830;

  // Grounded stone kick-plinth & dark mahogany counting-house counter (y = 0..16)
  c.addBox(1, 0, 1, 35, 2, 11, stoneKick, SLOT_WOOD, 'teller_stone_plinth');
  c.addBox(1, 2, 2, 35, 16, 10, mahoganyMid, SLOT_WOOD, 'teller_counter_body');
  c.addBox(4, 4, 10, 13, 14, 10.5, mahoganyLight, SLOT_WOOD, 'coffered_front_panel');
  c.addBox(15, 4, 10, 21, 14, 10.5, mahoganyLight, SLOT_WOOD, 'coffered_center_panel');
  c.addBox(23, 4, 10, 32, 14, 10.5, mahoganyLight, SLOT_WOOD, 'coffered_front_panel');
  c.addBox(17, 7, 10.5, 19, 11, 11.5, brass, SLOT_METAL, 'guild_front_medallion');

  // Rear clerk cash drawers with 3D U-loop brass pulls
  c.addDrawerFrontWithPull(12, 21, 32, 29, 4, -1, mahoganyLight, mahoganyDark, brass, wroughtIron, 'teller_drawer_handle');
  c.addDrawerFrontWithPull(40, 21, 60, 29, 4, -1, mahoganyLight, mahoganyDark, brass, wroughtIron, 'teller_drawer_handle');

  // Chamfered mahogany counter deck (y = 16..18)
  c.addChamferedSlab(0, 16, 0, 36, 18, 12, mahoganyDark, mahoganyLight, SLOT_WOOD, 'teller_counter_top');

  // Wrought-iron security grille screen with central pass-through arch peaking at y = 28 (1.68m)
  c.addBox(1, 18, 8.5, 3, 27, 10, mahoganyDark, SLOT_WOOD, 'grille_end_pillar');
  c.addBox(12, 18, 8.5, 14, 27, 10, mahoganyDark, SLOT_WOOD, 'teller_window_pillar');
  c.addBox(22, 18, 8.5, 24, 27, 10, mahoganyDark, SLOT_WOOD, 'teller_window_pillar');
  c.addBox(33, 18, 8.5, 35, 27, 10, mahoganyDark, SLOT_WOOD, 'grille_end_pillar');
  c.addBox(1, 26, 7.5, 35, 28, 10.5, mahoganyDark, SLOT_WOOD, 'teller_arch_header');
  c.addDiagonalKneeBracesX(28, 44, 52, 17, 20, 3, brass, SLOT_METAL, 'window_brass_arch_trim');

  const barXs = [7, 28];
  for (let i = 0; i < barXs.length; i += 1) {
    c.addBox(barXs[i], 18, 9, barXs[i] + 0.5, 26, 9.5, wroughtIron, SLOT_METAL, 'iron_security_bar');
  }
  c.addBox(3, 22, 8.5, 12, 22.5, 10, brass, SLOT_METAL, 'grille_brass_crossbar');
  c.addBox(24, 22, 8.5, 33, 22.5, 10, brass, SLOT_METAL, 'grille_brass_crossbar');

  // Clerk desktop: bead-by-bead brass abacus, splayed open crimson ledger, wax seal stamp & coin tray
  c.addBeadedAbacus(7, 36, 4, mahoganyDark, wroughtIron, brass, 'guild_abacus_beads');
  c.addOpenCowhideLedger(27, 36, 4, sealingWax, brass, parchment, inkDark, mahoganyDark);
  c.addBox(22.5, 18, 3.5, 24.5, 18.5, 5.5, sealingWax, SLOT_WOOD, 'sealing_wax_sticks');
  c.addBox(24.5, 18, 3.5, 25.5, 20.5, 4.5, brass, SLOT_METAL, 'brass_signet_stamp');
  c.addBox(28, 18, 2.5, 32, 19.5, 6.5, wroughtIron, SLOT_METAL, 'coin_strongbox_tray');
  c.addBox(29, 19.5, 3.5, 31, 20.5, 5.5, brass, SLOT_METAL, 'stacked_gold_coins');

  return c;
}

/**
 * 30. c5_furn_smithy_leather_bellows_coal_forge (2x2, cooking_hearth, 24x32x24 -> 1.44m x 1.92m x 1.44m)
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

  // Right side: Firebrick & basalt coal forge trough with glowing embers
  c.addBox(11, 2, 2, 23, 13, 21, firebrick, SLOT_WOOD, 'firebrick_forge_body');
  c.addBox(11, 12, 2, 23, 14, 21, basalt, SLOT_WOOD, 'forge_stone_coping');
  c.addBox(13, 13, 6, 21, 15, 19, anthracite, SLOT_WOOD, 'anthracite_coal_trough');
  c.addBox(14, 14, 8, 20, 16, 17, emberRed, SLOT_METAL, 'glowing_coal_bed');
  c.addBox(16, 15, 10, 19, 17, 15, emberWhiteGold, SLOT_METAL, 'white_hot_forge_core');

  // Side iron tool bar with poker & coal shovel
  c.addBox(22, 10, 8, 24, 11, 18, wroughtIron, SLOT_METAL, 'forge_tool_rail');
  c.addBox(23, 4, 10, 24, 11, 11, wroughtIron, SLOT_METAL, 'hanging_coal_poker');
  c.addBox(23, 4, 15, 24, 11, 17, wroughtIron, SLOT_METAL, 'hanging_coal_shovel');

  // Rear corbeled iron-strapped smoke hood & chimney flue peaking at y = 32 (1.92m)
  c.addBox(12, 14, 2, 22, 22, 5, basalt, SLOT_WOOD, 'forge_hood_backwall');
  c.addDiagonalKneeBracesZ(10, 24, 44, 24, 27, 4, wroughtIron, SLOT_METAL, 'hood_iron_bracket_left');
  c.addBox(11, 22, 2, 23, 24, 13, wroughtIron, SLOT_METAL, 'iron_hood_apron');
  c.addBox(13, 24, 2, 21, 28, 10, basalt, SLOT_WOOD, 'forge_hood_taper');
  c.addBox(14, 28, 2, 20, 32, 8, basalt, SLOT_WOOD, 'forge_chimney_flue');

  // Left side: Heavy timber A-frame with diagonal knee braces & 3-pleat oxhide leather bellows
  c.addBox(2, 2, 4, 4, 14, 6, timberOak, SLOT_WOOD, 'bellows_frame_post');
  c.addBox(8, 2, 4, 10, 14, 6, timberOak, SLOT_WOOD, 'bellows_frame_post');
  c.addBox(2, 2, 17, 4, 14, 19, timberOak, SLOT_WOOD, 'bellows_frame_post');
  c.addBox(8, 2, 17, 10, 14, 19, timberOak, SLOT_WOOD, 'bellows_frame_post');
  c.addDiagonalKneeBracesZ(12, 34, 20, 4, 8, 3, timberOak, SLOT_WOOD, 'bellows_frame_brace');
  c.addBox(2, 10, 4, 10, 12, 19, timberOak, SLOT_WOOD, 'bellows_cradle_deck');

  c.addBox(3, 12, 5, 10, 14, 18, oxhideDark, SLOT_WOOD, 'bellows_fold_lower');
  c.addBox(3.5, 14, 6, 9, 16, 17, oxhidePleat, SLOT_WOOD, 'bellows_pleat_mid');
  c.addBox(3, 16, 5, 10, 18, 18, oxhideDark, SLOT_WOOD, 'bellows_fold_upper');
  c.addBox(2, 18, 5, 10, 20, 18, timberOak, SLOT_WOOD, 'bellows_top_cheek');
  c.addBox(5, 20, 4, 7, 22, 22, timberOak, SLOT_WOOD, 'bellows_pump_lever');
  c.addBox(5, 18, 5, 7, 20, 7, wroughtIron, SLOT_METAL, 'bellows_lever_hinge');
  c.addBox(9, 12, 10, 13, 14, 14, redCopper, SLOT_METAL, 'copper_tuyere_pipe');

  return c;
}

/**
 * 31. c5_furn_carved_four_poster_draped_bed (2x3, bed_rest, 24x38x36 -> 1.44m x 2.28m x 2.16m)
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

  // 4 grounded carved walnut post pedestals & fluted four-poster columns peaking at y = 38 (2.28m)
  c.addBox(1, 0, 1, 3.5, 3, 3.5, walnutDark, SLOT_WOOD, 'poster_pedestal');
  c.addBox(20.5, 0, 1, 23, 3, 3.5, walnutDark, SLOT_WOOD, 'poster_pedestal');
  c.addBox(1, 0, 28.5, 3.5, 3, 31, walnutDark, SLOT_WOOD, 'poster_pedestal');
  c.addBox(20.5, 0, 28.5, 23, 3, 31, walnutDark, SLOT_WOOD, 'poster_pedestal');

  c.addBox(1.5, 3, 1.5, 3, 35, 3, walnutDark, SLOT_WOOD, 'carved_bedpost');
  c.addBox(21, 3, 1.5, 22.5, 35, 3, walnutDark, SLOT_WOOD, 'carved_bedpost');
  c.addBox(1.5, 3, 29, 3, 35, 30.5, walnutDark, SLOT_WOOD, 'carved_bedpost');
  c.addBox(21, 3, 29, 22.5, 35, 30.5, walnutDark, SLOT_WOOD, 'carved_bedpost');

  c.addBox(1.5, 35, 1.5, 3, 38, 3, goldBrocade, SLOT_METAL, 'bedpost_gilt_finial');
  c.addBox(21, 35, 1.5, 22.5, 38, 3, goldBrocade, SLOT_METAL, 'bedpost_gilt_finial');
  c.addBox(1.5, 35, 29, 3, 38, 30.5, goldBrocade, SLOT_METAL, 'bedpost_gilt_finial');
  c.addBox(21, 35, 29, 22.5, 38, 30.5, goldBrocade, SLOT_METAL, 'bedpost_gilt_finial');

  // Carved bedstead rails, tiered headboard, quilted mattress, dual bolsters & emerald velvet coverlet
  c.addBox(2, 5, 2, 22, 9, 30, walnutCarved, SLOT_WOOD, 'bedstead_rails');
  c.addBox(3, 9, 1.5, 21, 22, 3, walnutCarved, SLOT_WOOD, 'carved_headboard');
  c.addBox(7, 22, 1.5, 17, 25, 3, walnutDark, SLOT_WOOD, 'headboard_crest');
  c.addBox(10, 15, 3, 14, 19, 4, goldBrocade, SLOT_METAL, 'headboard_gilt_rosette');
  c.addBox(3, 9, 29, 21, 14, 30.5, walnutCarved, SLOT_WOOD, 'carved_footboard');

  c.addBox(3, 9, 3, 21, 12, 29, creamLinen, SLOT_WOOD, 'quilted_mattress');
  c.addBox(4, 12, 4, 11, 14, 9, creamLinen, SLOT_WOOD, 'plump_pillow_west');
  c.addBox(13, 12, 4, 20, 14, 9, creamLinen, SLOT_WOOD, 'plump_pillow_east');
  c.addBox(3, 12, 10, 21, 13, 29, velvetEmerald, SLOT_WOOD, 'velvet_warm_duvet');
  c.addBox(3, 13, 21, 21, 14, 26, goldBrocade, SLOT_METAL, 'brocade_bed_runner');

  // Tester canopy frame, diagonal corner braces, emerald ceiling cloth, valances & tied velvet drapes
  c.addBox(1.5, 33, 1.5, 22.5, 35, 30.5, walnutDark, SLOT_WOOD, 'tester_canopy_frame');
  c.addDiagonalKneeBracesX(6, 42, 66, 3, 6, 4, walnutCarved, SLOT_WOOD, 'tester_canopy_brace');
  c.addBox(3, 34.5, 3, 21, 36, 29, velvetEmerald, SLOT_WOOD, 'tester_velvet_dome');
  c.addBox(2, 30.5, 2, 22, 33, 3.5, velvetDeep, SLOT_WOOD, 'velvet_valance_north');
  c.addBox(2, 30.5, 28.5, 22, 33, 30, velvetDeep, SLOT_WOOD, 'velvet_valance_south');
  c.addBox(1.5, 13, 2.5, 3.5, 33, 5.5, velvetDeep, SLOT_WOOD, 'velvet_corner_drape');
  c.addBox(20.5, 13, 2.5, 22.5, 33, 5.5, velvetDeep, SLOT_WOOD, 'velvet_corner_drape');
  c.addBox(1.5, 13, 26.5, 3.5, 33, 29.5, velvetDeep, SLOT_WOOD, 'velvet_corner_drape');
  c.addBox(20.5, 13, 26.5, 22.5, 33, 29.5, velvetDeep, SLOT_WOOD, 'velvet_corner_drape');
  c.addBox(1.5, 18, 26.5, 3.5, 19, 29.5, goldBrocade, SLOT_METAL, 'gold_tassel_tieback');
  c.addBox(20.5, 18, 26.5, 22.5, 19, 29.5, goldBrocade, SLOT_METAL, 'gold_tassel_tieback');

  // Integrated grounded foot-of-bed blanket chest (foot_blanket_chest) with iron straps & 3D brass lock
  c.addBox(3, 0, 31, 21, 8, 35, walnutCarved, SLOT_WOOD, 'foot_blanket_chest');
  c.addChamferedSlab(2.5, 8, 30.5, 21.5, 10, 36, walnutDark, walnutCarved, SLOT_WOOD, 'foot_chest_lid');
  c.addBox(6, 0, 31, 7.5, 10, 36, wroughtIron, SLOT_METAL, 'chest_iron_strap');
  c.addBox(16.5, 0, 31, 18, 10, 36, wroughtIron, SLOT_METAL, 'chest_iron_strap');
  c.addBox(11, 5, 35, 13, 8, 36, goldBrocade, SLOT_METAL, 'chest_brass_lockplate');

  return c;
}

/**
 * 32. c5_furn_bakery_tiered_pastry_cooling_rack (2x1, display_shelf, 24x30x12 -> 1.44m x 1.80m x 0.72m)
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

  // Iron-shod grounded beechwood side frames & diagonal corner braces (y = 0..30)
  c.addBox(1, 0, 2, 3, 2, 10, wroughtIron, SLOT_METAL, 'rack_iron_foot');
  c.addBox(21, 0, 2, 23, 2, 10, wroughtIron, SLOT_METAL, 'rack_iron_foot');
  c.addBox(1, 2, 2, 3, 29, 4, beechDark, SLOT_WOOD, 'bakery_rack_post');
  c.addBox(21, 2, 2, 23, 29, 4, beechDark, SLOT_WOOD, 'bakery_rack_post');
  c.addBox(1, 2, 8, 3, 29, 10, beechDark, SLOT_WOOD, 'bakery_rack_post');
  c.addBox(21, 2, 8, 23, 29, 10, beechDark, SLOT_WOOD, 'bakery_rack_post');
  c.addDiagonalKneeBracesX(6, 42, 56, 4, 8, 4, beechDark, SLOT_WOOD, 'bakery_header_brace');

  // 4 cooling shelves + carved bakery header rail
  c.addBox(1, 3, 2, 23, 4, 10, beechLight, SLOT_WOOD, 'cooling_shelf_tier1');
  c.addBox(1, 10, 2, 23, 11, 10, beechLight, SLOT_WOOD, 'cooling_shelf_tier2');
  c.addBox(1, 17, 2, 23, 18, 10, beechLight, SLOT_WOOD, 'cooling_shelf_tier3');
  c.addBox(1, 24, 2, 23, 25, 10, beechLight, SLOT_WOOD, 'cooling_shelf_tier4');
  c.addBox(1, 28, 2, 23, 30, 4, beechDark, SLOT_WOOD, 'bakery_crest_beam');
  c.addBox(10, 28, 4, 14, 30, 5, brass, SLOT_METAL, 'wheat_sheaf_plaque');

  // Tier 1: Plump tied linen flour sacks
  c.addBox(4, 4, 4, 10, 9, 9, flourSack, SLOT_WOOD, 'linen_flour_sack');
  c.addBox(13, 4, 4, 19, 8.5, 9, flourSack, SLOT_WOOD, 'linen_flour_sack');

  // Tier 2: Twin octagonal flour-dusted sourdough country boules
  const bouleXs = [7, 17];
  for (let i = 0; i < bouleXs.length; i += 1) {
    const bx = bouleXs[i];
    c.addBox(bx - 2, 11, 4, bx + 2, 14, 8, crustGolden, SLOT_WOOD, 'sourdough_boule_crust');
    c.addBox(bx - 1, 14, 5, bx + 1, 14.5, 7, crumbDusted, SLOT_WOOD, 'flour_scored_crown');
  }

  // Tier 3: Twin freshly baked lattice berry pies in pewter tins
  const pieXs = [5, 15];
  for (let i = 0; i < pieXs.length; i += 1) {
    const px = pieXs[i];
    c.addBox(px, 18, 4, px + 4.5, 19, 8, pieTin, SLOT_METAL, 'pastry_pie_tin');
    c.addBox(px + 0.5, 19, 4.5, px + 4, 21, 7.5, berryFilling, SLOT_WOOD, 'ruby_berry_pie_filling');
    c.addBox(px + 1, 21, 4.5, px + 3.5, 21.5, 7.5, crumbDusted, SLOT_WOOD, 'pie_lattice_crust');
  }

  // Tier 4: Braided golden brioche loaves
  c.addBox(4, 25, 4, 11, 28, 8, crustGolden, SLOT_WOOD, 'braided_brioche_loaf');
  c.addBox(13, 25, 4, 20, 28, 8, crustGolden, SLOT_WOOD, 'braided_brioche_loaf');

  return c;
}

/**
 * 33. c5_furn_entryway_cloak_lantern_boot_bench (2x1, storage_chest, 24x34x12 -> 1.44m x 2.04m x 0.72m)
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

  // Grounded entryway boot-changing bench with lower boot rack, storage drawer & hinged seat
  c.addBox(1, 0, 2, 3, 11, 10, oakDark, SLOT_WOOD, 'bench_side_cheek');
  c.addBox(21, 0, 2, 23, 11, 10, oakDark, SLOT_WOOD, 'bench_side_cheek');
  c.addBox(3, 1, 3, 21, 2, 10, oakDark, SLOT_WOOD, 'lower_boot_slat_shelf');
  c.addBox(3, 4.5, 3, 21, 7, 9.5, oakBench, SLOT_WOOD, 'seat_storage_box');
  c.addDrawerFrontWithPull(14, 9, 34, 14, 19, 1, oakBench, oakDark, brass, wroughtIron, 'bench_chest_clasp');
  c.addChamferedSlab(2, 7, 2, 22, 9, 11, oakDark, oakBench, SLOT_WOOD, 'hinged_bench_seat');

  // Two pairs of leather travel boots tucked on the lower boot rack
  c.addBox(5, 2, 5, 7, 4.5, 9, bootLeather, SLOT_WOOD, 'traveler_leather_boot');
  c.addBox(8, 2, 5, 10, 4.5, 9, bootLeather, SLOT_WOOD, 'traveler_leather_boot');
  c.addBox(14, 2, 6, 16, 4.5, 10, bootLeather, SLOT_WOOD, 'short_riding_boot');
  c.addBox(17, 2, 6, 19, 4.5, 10, bootLeather, SLOT_WOOD, 'short_riding_boot');

  // Buckled adventurer rucksack resting on the right side of the bench
  c.addBox(15, 9, 4, 20, 16, 9, packTan, SLOT_WOOD, 'adventurer_rucksack');
  c.addBox(16, 12, 9, 19, 14, 10, brass, SLOT_METAL, 'rucksack_brass_buckles');

  // Tall wainscot coat-tree backboard, diagonal shelf corbels, hat shelf & wide-brimmed traveler hat
  c.addBox(2, 9, 2, 22, 30, 4, oakDark, SLOT_WOOD, 'coat_tree_backboard');
  c.addBox(4, 11, 3.5, 20, 28, 4.5, oakBench, SLOT_WOOD, 'coat_tree_wainscot');
  c.addDiagonalKneeBracesZ(8, 18, 60, 4, 7, 4, oakDark, SLOT_WOOD, 'hat_shelf_corbel_left');
  c.addDiagonalKneeBracesZ(8, 18, 60, 41, 44, 4, oakDark, SLOT_WOOD, 'hat_shelf_corbel_right');
  c.addChamferedSlab(1, 30, 1, 23, 32, 9, oakDark, oakBench, SLOT_WOOD, 'upper_hat_shelf');
  c.addBox(5, 32, 3, 11, 33, 8, feltHat, SLOT_WOOD, 'traveler_hat_brim');
  c.addBox(6, 33, 4, 10, 34, 7, feltHat, SLOT_WOOD, 'traveler_hat_crown');

  // Forged brass coat hooks suspending ranger cloak & glowing storm lantern (storm_lantern_flame)
  c.addBox(6, 25, 4.5, 7, 27, 6, brass, SLOT_METAL, 'brass_coat_hook');
  c.addBox(12, 25, 4.5, 13, 27, 6, brass, SLOT_METAL, 'brass_coat_hook');
  c.addBox(18, 25, 4.5, 20, 27, 8, wroughtIron, SLOT_METAL, 'lantern_wall_bracket');

  c.addBox(4, 12, 4.5, 10, 26, 6.5, rangerCloak, SLOT_WOOD, 'hanging_ranger_cloak');
  c.addBox(18, 23, 6, 20, 25, 8, wroughtIron, SLOT_METAL, 'storm_lantern_cap');
  c.addBox(18, 20, 6, 20, 23, 8, lanternGlow, SLOT_METAL, 'storm_lantern_flame');
  c.addBox(18, 19, 6, 20, 20, 8, brass, SLOT_METAL, 'storm_lantern_base');

  return c;
}

/**
 * 34. c5_furn_larder_waxed_cheese_cured_ham_rack (2x1, storage_chest, 24x30x12 -> 1.44m x 1.80m x 0.72m)
 */
export function buildLarderWaxedCheeseCuredHamRackRecipe() {
  const c = createVoxelBoxCollector(24, 30, 12);
  const coolStone = 0x585f66;
  const smokedOak = 0x4d3320;
  const shelfPlank = 0x7a5335;
  const wroughtIron = 0x333840;
  const brass = 0xd6a648;
  const redWaxRind = 0xa82a32;
  const cheeseGold = 0xedc247;
  const agedGouda = 0xd69636;
  const curedHam = 0x853528;
  const hamBone = 0xe8dfc8;
  const spiceBasket = 0x9c7544;

  // Grounded cool-cellar stone damp-proof blocks, smoked-oak rack posts & diagonal braces (y = 0..30)
  c.addBox(1, 0, 2, 4, 2, 10, coolStone, SLOT_WOOD, 'cellar_stone_foot');
  c.addBox(20, 0, 2, 23, 2, 10, coolStone, SLOT_WOOD, 'cellar_stone_foot');
  c.addBox(1, 2, 2, 3, 30, 4, smokedOak, SLOT_WOOD, 'larder_upright_post');
  c.addBox(21, 2, 2, 23, 30, 4, smokedOak, SLOT_WOOD, 'larder_upright_post');
  c.addBox(1, 2, 8, 3, 30, 10, smokedOak, SLOT_WOOD, 'larder_upright_post');
  c.addBox(21, 2, 8, 23, 30, 10, smokedOak, SLOT_WOOD, 'larder_upright_post');
  c.addDiagonalKneeBracesX(6, 42, 56, 16, 20, 4, smokedOak, SLOT_WOOD, 'larder_rafter_brace');

  // Lower spice-basket shelf, middle cheese-aging shelf & upper smoked meat rafters
  c.addBox(2, 3, 2, 22, 4, 10, shelfPlank, SLOT_WOOD, 'lower_larder_shelf');
  c.addBox(2, 12, 2, 22, 14, 10, shelfPlank, SLOT_WOOD, 'cheese_aging_shelf');
  c.addBox(1, 28, 2, 23, 30, 10, smokedOak, SLOT_WOOD, 'meat_hanging_rafter');
  c.addBox(3, 27, 5, 21, 28, 7, wroughtIron, SLOT_METAL, 'iron_butcher_hook_bar');

  // Lower shelf: Woven spice baskets, brass label tag & braided garlic bulbs
  c.addBox(4, 4, 4, 11, 9, 9, spiceBasket, SLOT_WOOD, 'woven_spice_basket');
  c.addBox(6.5, 6, 9, 8.5, 7.5, 9.5, brass, SLOT_METAL, 'basket_brass_tag');
  c.addBox(13, 4, 4, 20, 9, 9, spiceBasket, SLOT_WOOD, 'woven_spice_basket');
  c.addBox(15, 9, 5, 18, 10, 8, hamBone, SLOT_WOOD, 'garlic_bulb_cluster');

  // Middle shelf: Twin fine stepped octagonal waxed cheese wheels (octagonal_red_wax_cheese)
  c.addSteppedOctagonalPrismAlongY(14, 18, 8, 6, 3, redWaxRind, SLOT_WOOD, 'octagonal_red_wax_cheese');
  c.addBox(8, 14, 6, 11, 18, 9, cheeseGold, SLOT_WOOD, 'cheese_cut_golden_interior');
  c.addSteppedOctagonalPrismAlongY(14, 17.5, 16, 6, 3, agedGouda, SLOT_WOOD, 'octagonal_aged_gouda_wheel');

  // Upper butcher bar: Iron S-hooks suspending cured smoked hams & sausage links
  const hooksX = [6, 12, 17.5];
  for (let i = 0; i < hooksX.length; i += 1) {
    const hx = hooksX[i];
    c.addBox(hx, 25, 5.5, hx + 1, 27, 6.5, wroughtIron, SLOT_METAL, 'iron_meat_hook');
  }
  c.addBox(5.5, 23, 5, 7.5, 25, 7, hamBone, SLOT_WOOD, 'cured_ham_hock_bone');
  c.addSteppedOctagonalPrismAlongY(19, 23, 6.5, 6, 2, curedHam, SLOT_WOOD, 'cured_smoked_ham_haunch');

  c.addBox(11.5, 23, 5, 13.5, 25, 7, hamBone, SLOT_WOOD, 'cured_ham_hock_bone');
  c.addSteppedOctagonalPrismAlongY(19, 23, 12.5, 6, 2, curedHam, SLOT_WOOD, 'cured_smoked_ham_haunch');

  c.addBox(16.5, 20, 5, 19.5, 25, 7, redWaxRind, SLOT_WOOD, 'spiced_sausage_string');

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
