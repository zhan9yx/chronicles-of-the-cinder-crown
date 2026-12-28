/**
 * @file src/content/packs/props_civic/town_shop_interiors_and_counters/shopCountersA.js
 * Hero retail shop counters 1-3 for `pack_town_shop_interiors_and_counters` (vs = 0.025m):
 *   1. shp_morningstar_bakery_pastry_counter       (counter, kingdom_morningstar)
 *   2. shp_silverwoods_silk_tailor_display_counter (counter, concord_emerald_bough)
 *   3. shp_silver_spire_bookshop_scroll_carousel   (display_shelf, silver_spire_academy)
 */

import {
  boxSafe,
  buildCenteredGlassPanes,
  clearBoxSafe,
  drawCylinder,
  drawCylinderX,
  drawDisc,
  drawEllipsoid,
  drawEvenTube,
  drawHangingShopLamp,
  drawOctDisc,
  finishShopProp,
  makeShopGrid,
  makeShopPalettes,
  measureOccupiedBounds,
  setSafe,
} from './shared.js';

// ============================================================================
// 1. shp_morningstar_bakery_pastry_counter (2.40 x 1.95 x 1.05m, vs = 0.025m)
//    Occupied bounds: x = 4..99 (96), y = 0..77 (78), z = 4..45 (42)
// ============================================================================
export function buildMorningstarBakeryPastryCounter(ctx = {}) {
  const id = 'shp_morningstar_bakery_pastry_counter';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric', 'glass',
    'glaze', 'plaster', 'thatch', 'tile', 'timber',
  ];
  const g = makeShopGrid(104, 84, 50, mats);
  const P = makeShopPalettes();

  // --- Side wicker bread basket (x = 4..21, y = 0..31, z = 14..37, grounded at y=0..1) ---
  // Heavy woven floor base with rounded dark-oak basket bumper ring (no stray black block!)
  drawCylinder(g, 12.5, 0, 1, 25.5, 8.2, 8.2, P.oakTrimXY, 'timber');
  boxSafe(g, 4, 0, 22, 5, 1, 29, P.oakTrimZY, 'timber'); // clean wooden handle-bumper anchors minX = 4 even pair!
  // Flared round wicker basket shell (y = 2..21)
  for (let y = 2; y <= 21; y += 1) {
    const t = (y - 2) / 19;
    const r = 7.4 + t * 1.4;
    drawCylinder(g, 12.5, y, y, 25.5, r, r, P.wickerWeave, 'thatch');
  }
  // Hollow upper interior cavity before filling with crusty loaves
  for (let y = 14; y <= 21; y += 1) {
    drawDisc(g, 12.5, y, 25.5, 6.2, 0x000000, 'thatch');
  }
  clearBoxSafe(g, 8, 14, 21, 17, 21, 30);
  // Restore rim wall around hollow cavity cleanly
  for (let y = 14; y <= 21; y += 1) {
    const rOut = 8.2 + ((y - 14) / 7) * 0.8;
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= rOut - 2.1 && d <= rOut + 0.15) {
          setSafe(g, 12.5 + dx, y, 25.5 + dz, y >= 20 ? P.wickerRim : P.wickerWeave, 'thatch');
        }
      }
    }
  }
  // Solid crusty loaves & linen cloth peeking over basket rim (6-connected down to y = 13!)
  drawCylinder(g, 12.5, 13, 19, 25.5, 6.4, 6.4, P.linenNatural, 'fabric');
  // Draped checkered/ivory linen edge over basket lip
  boxSafe(g, 9, 18, 32, 16, 22, 34, P.linenNatural, 'fabric');
  boxSafe(g, 10, 16, 33, 15, 17, 34, P.silkCrimson, 'fabric');
  // 3 tall crusty diagonal golden baguettes rising out of basket (y = 18..31)
  drawEvenTube(g, [[10, 18, 22], [8, 24, 20], [6, 30, 18]], P.breadCrust, 'timber');
  drawEvenTube(g, [[12, 18, 26], [12, 24, 25], [14, 30, 23]], P.breadBraid, 'timber');
  drawEvenTube(g, [[15, 18, 28], [16, 24, 29], [18, 28, 30]], P.breadCrust, 'timber');
  // Diagonal scoring slashes on baguettes
  setSafe(g, 8, 25, 21, P.breadPale, 'plaster');
  setSafe(g, 13, 25, 26, P.breadPale, 'plaster');
  // 2 round country boules tucked solidly inside basket rim
  drawEllipsoid(g, 10.5, 21, 29, 3.2, 2.4, 3.0, P.breadDark, 'timber');
  drawEllipsoid(g, 15.5, 21, 22, 3.0, 2.2, 2.8, P.breadCrust, 'timber');

  // --- Warm-oak bakery counter cabinet (x = 24..97, y = 0..37, z = 8..43) ---
  // Grounded dark-oak plinth kickplate (y = 0..3)
  boxSafe(g, 24, 0, 8, 97, 3, 43, P.oakTrimXY, 'timber');
  // Brass kickplate guard rail on guest front (+Z)
  boxSafe(g, 26, 1, 42, 95, 2, 43, P.brassDark, 'brass');
  // Main structural oak body shell leaving rear clerk recess open!
  boxSafe(g, 24, 4, 22, 97, 35, 43, P.oakXY, 'timber');
  // Side return walls wrapping cleanly to z = 8
  boxSafe(g, 24, 4, 8, 31, 35, 23, P.oakZY, 'timber');
  boxSafe(g, 90, 4, 8, 97, 35, 23, P.oakZY, 'timber');
  // Thick endgrain corner posts bounding outer right x = 98..99 and rear-front z = 4..45
  boxSafe(g, 96, 0, 8, 99, 37, 43, P.oakTrimZY, 'timber');
  boxSafe(g, 99, 35, 20, 99, 37, 26, P.endgrainWarm, 'endgrain');

  // Front (+Z) 3 arched cream-and-terracotta glazed tile wainscot panels (2-vox deep z=42..43 for crisp LOD1 survival!)
  for (let i = 0; i < 3; i += 1) {
    const px0 = 30 + i * 22;
    const px1 = px0 + 17;
    // Recessed coffer molding surround
    boxSafe(g, px0 - 1, 7, 42, px1 + 1, 31, 43, P.oakTrimXY, 'timber');
    // Cream baker's ceramic tile field + warm terracotta lower wainscot band (full z=42..43!)
    boxSafe(g, px0 + 1, 13, 42, px1 - 1, 29, 43, P.bakerTileCream, 'tile');
    boxSafe(g, px0 + 1, 9, 42, px1 - 1, 12, 43, P.bakerTileWarm, 'tile');
    // Brass corner rosettes pinning each framed panel
    boxSafe(g, px0, 9, 43, px0, 9, 43, P.brassBright, 'brass');
    boxSafe(g, px1, 9, 43, px1, 9, 43, P.brassBright, 'brass');
    boxSafe(g, px0, 29, 43, px0, 29, 43, P.brassBright, 'brass');
    boxSafe(g, px1, 29, 43, px1, 29, 43, P.brassBright, 'brass');
    // Subtle carved Morningstar wheat-loaf medallion on center tile panel (2-vox deep for LOD1!)
    if (i === 1) {
      boxSafe(g, px0 + 7, 19, 42, px1 - 7, 23, 43, P.brass, 'brass');
      boxSafe(g, px0 + 8, 20, 42, px1 - 8, 22, 43, P.brassBright, 'brass');
    }
  }
  // Carved oak side relief panels on outer left & right cheeks (2-vox deep for LOD1 survival!)
  boxSafe(g, 24, 9, 12, 25, 29, 39, P.oakTrimZY, 'timber');
  boxSafe(g, 24, 13, 15, 25, 27, 36, P.bakerTileCream, 'tile');
  boxSafe(g, 24, 10, 15, 25, 12, 36, P.bakerTileWarm, 'tile');
  boxSafe(g, 98, 9, 12, 99, 29, 39, P.oakTrimZY, 'timber');
  boxSafe(g, 98, 13, 15, 99, 27, 36, P.bakerTileCream, 'tile');
  boxSafe(g, 98, 10, 15, 99, 12, 36, P.bakerTileWarm, 'tile');

  // --- Rear (-Z, clerk side) slatted bread drawers, flour canisters, bread peel & towels ---
  boxSafe(g, 32, 4, 12, 89, 7, 21, P.oakTrimXZ, 'timber'); // lower clerk shelf
  // Left & right stacked slatted oak dough drawers
  for (const dx of [34, 68]) {
    boxSafe(g, dx, 8, 20, dx + 19, 33, 21, P.oakTrimXY, 'timber');
    for (const dy of [12, 22]) {
      boxSafe(g, dx + 2, dy, 19, dx + 17, dy + 6, 20, P.oakXY, 'timber');
      boxSafe(g, dx + 8, dy + 2, 18, dx + 11, dy + 4, 19, P.brassBright, 'brass');
    }
  }
  // Center clerk niche: ceramic cobalt-rimmed flour canisters + folded baker's linen towels
  boxSafe(g, 56, 8, 13, 65, 13, 20, P.linenNatural, 'fabric');
  boxSafe(g, 56, 14, 13, 63, 17, 19, P.silkCrimson, 'fabric');
  drawCylinder(g, 44, 8, 17, 16, 3.6, 3.2, P.ceramicCream, 'glaze');
  drawCylinder(g, 44, 18, 19, 16, 3.5, 3.5, P.ceramicCobalt, 'glaze');
  // Small wooden flour scoop resting against canister base
  boxSafe(g, 49, 8, 14, 52, 11, 18, P.oakXZ, 'timber');
  // Long wooden baker's bread-peel paddle grounded on rear shelf leaning flush against frame!
  drawEvenTube(g, [[84, 8, 16], [84, 24, 18], [84, 34, 20]], P.oakTrimXY, 'timber');
  boxSafe(g, 80, 34, 18, 87, 37, 21, P.oakXZ, 'timber');

  // --- Overhanging warm-oak beveled countertop slab (y = 36..39, z = 4..45) ---
  boxSafe(g, 24, 36, 4, 99, 39, 45, P.oakXZ, 'timber');
  // Crisp gleaming brass molding bead running along guest (+Z) counter edge
  boxSafe(g, 24, 37, 45, 99, 38, 45, P.brassBright, 'brass');
  boxSafe(g, 24, 37, 4, 99, 38, 4, P.brassDark, 'brass');
  // Embedded pale flour-dusting / marble pastry cutting inlay on right rear prep zone
  boxSafe(g, 76, 39, 8, 95, 39, 19, P.bakerTileCream, 'tile');
  // Even-aligned ceramic flour bowl brimming with pale sifted flour (survives LOD1 plaster!)
  boxSafe(g, 82, 40, 10, 87, 43, 15, P.flourWhite, 'plaster');
  boxSafe(g, 80, 40, 10, 89, 41, 15, P.ceramicCobalt, 'glaze');
  boxSafe(g, 82, 42, 10, 87, 43, 15, P.flourWhite, 'plaster');
  // Solid even-aligned exposed sawn oak endgrain cheek trim surviving LOD1 cleanly
  boxSafe(g, 98, 34, 20, 99, 35, 25, P.endgrainWarm, 'endgrain');
  boxSafe(g, 24, 34, 20, 25, 35, 25, P.endgrainWarm, 'endgrain');
  // Tiny brass nameplate strip facing customer
  boxSafe(g, 46, 33, 44, 57, 35, 44, P.brassBright, 'brass');

  // --- Beveled Glass Pastry Showcase Hood (x = 26..75, y = 40..57, z = 14..41) ---
  // Solid warm-oak & brass perimeter base sill framing the showcase deck
  boxSafe(g, 26, 40, 14, 75, 41, 41, P.oakTrimXZ, 'timber');
  // Velvet/linen cream pastry display liner bed (x = 28..73, z = 16..39)
  boxSafe(g, 28, 41, 16, 73, 41, 39, P.linenNatural, 'fabric');
  // 4 slender carved oak & brass showcase corner stanchions (solid up to y = 57!)
  for (const [mx, mz] of [[26, 14], [74, 14], [26, 40], [74, 40]]) {
    boxSafe(g, mx, 42, mz, mx + 1, 55, mz + 1, P.oakTrimXY, 'timber');
    boxSafe(g, mx, 42, mz, mx + 1, 43, mz + 1, P.brassBright, 'brass');
    boxSafe(g, mx, 54, mz, mx + 1, 55, mz + 1, P.brassBright, 'brass');
  }
  // Center slender vertical brass showcase mullion (front & rear)
  boxSafe(g, 50, 42, 40, 51, 55, 41, P.brass, 'brass');
  boxSafe(g, 50, 42, 14, 51, 55, 15, P.brass, 'brass');
  // Top stepped brass-bound showcase cornice frame (clear sky-view through glassPanes!)
  boxSafe(g, 26, 56, 14, 75, 57, 15, P.brass, 'brass');
  boxSafe(g, 26, 56, 40, 75, 57, 41, P.brass, 'brass');
  boxSafe(g, 26, 56, 14, 27, 57, 41, P.brass, 'brass');
  boxSafe(g, 74, 56, 14, 75, 57, 41, P.brass, 'brass');
  boxSafe(g, 50, 56, 14, 51, 57, 41, P.brassDark, 'brass');

  // --- Tiered Golden Breads, Berry Fruit Tarts & Glazed Buns INSIDE the Showcase! ---
  // Tier 1 (lower ceramic platters at y = 42..43, front z = 26..37)
  // Left platter: 2 thick golden braided challah/brioche loaves
  boxSafe(g, 30, 42, 27, 47, 43, 37, P.ceramicCream, 'glaze');
  drawEllipsoid(g, 35, 45, 32, 3.8, 2.2, 3.6, P.breadBraid, 'timber');
  drawEllipsoid(g, 43, 45, 32, 3.6, 2.0, 3.5, P.breadCrust, 'timber');
  boxSafe(g, 33, 47, 31, 37, 47, 33, P.icingCream, 'glaze');
  // Right platter: 3 glossy crimson & blueberry fruit tarts in fluted custard cups!
  boxSafe(g, 54, 42, 27, 71, 43, 37, P.ceramicCream, 'glaze');
  for (const [tx, colFn] of [[57, P.berryRed], [63, P.berryBlue], [69, P.berryRedBright]]) {
    drawCylinder(g, tx, 44, 45, 32, 2.4, 2.6, P.breadCrust, 'timber');
    drawDisc(g, tx, 46, 32, 2.0, colFn, 'glaze');
    boxSafe(g, tx - 1, 47, 31, tx, 47, 32, P.icingCream, 'glaze');
  }
  // Raised rear pastry shelf riser (supported solidly by twin brass pedestals at x = 30..71, z = 18..25)
  boxSafe(g, 30, 42, 18, 33, 47, 25, P.brassDark, 'brass');
  boxSafe(g, 68, 42, 18, 71, 47, 25, P.brassDark, 'brass');
  boxSafe(g, 29, 48, 17, 72, 49, 25, P.oakXZ, 'timber');
  boxSafe(g, 29, 48, 25, 72, 49, 25, P.brassBright, 'brass');
  // Upper tier goodies: glossy sugar-glazed cinnamon buns + golden croissants!
  for (const bx of [33, 39, 45]) {
    drawCylinder(g, bx, 50, 52, 21, 2.3, 2.0, P.bunGlaze, 'glaze');
    boxSafe(g, bx - 1, 53, 20, bx, 53, 21, P.icingCream, 'glaze');
  }
  // Golden braided showcase loaf & custard berry tartlets on upper-right shelf
  drawEllipsoid(g, 56, 51, 21, 4.2, 2.1, 2.6, P.breadBraid, 'timber');
  for (const cx of [64, 69]) {
    drawCylinder(g, cx, 50, 51, 21, 2.0, 2.2, P.breadCrust, 'timber');
    drawDisc(g, cx, 52, 21, 1.6, P.tartCustard, 'glaze');
    setSafe(g, cx, 53, 21, P.berryRedBright, 'glaze');
  }
  // Tiny glass honey bell-jar & jam pot atop solid rear-right corner shelf tab of showcase frame
  boxSafe(g, 68, 56, 14, 75, 57, 21, P.oakTrimXZ, 'timber');
  boxSafe(g, 74, 56, 14, 75, 57, 21, P.brass, 'brass');
  drawCylinder(g, 71.5, 58, 62, 17.5, 2.0, 2.0, P.glassWarm, 'glass');
  drawCylinder(g, 71.5, 63, 64, 17.5, 2.2, 2.2, P.brassBright, 'brass');

  // --- Side Burnished Brass Balance Scale (x = 79..95, y = 40..57, z = 24..39) ---
  // Heavy walnut scale plinth & turned central brass column
  boxSafe(g, 82, 40, 26, 93, 41, 37, P.oakTrimXZ, 'timber');
  boxSafe(g, 86, 42, 30, 89, 55, 33, P.brass, 'brass');
  boxSafe(g, 87, 56, 31, 88, 57, 32, P.brassBright, 'brass');
  // Crossbar balance arm (slightly poised level, x = 80..95, y = 54..55)
  boxSafe(g, 80, 54, 31, 95, 55, 32, P.brassBright, 'brass');
  // Solid even-safe vertical hanging rods down to left & right brass weighing pans
  boxSafe(g, 80, 46, 31, 81, 53, 32, P.brassDark, 'brass');
  drawCylinder(g, 80.5, 44, 45, 31.5, 3.0, 3.4, P.brass, 'brass');
  boxSafe(g, 94, 46, 31, 95, 53, 32, P.brassDark, 'brass');
  drawCylinder(g, 94.5, 44, 45, 31.5, 3.0, 3.4, P.brass, 'brass');
  // Small stacked golden brass counterweights sitting beside scale
  boxSafe(g, 80, 40, 39, 81, 43, 40, P.brassDark, 'brass');
  boxSafe(g, 83, 40, 39, 84, 41, 40, P.brassBright, 'brass');

  // --- Overhead Scrolled Brass Gantry & Twin Warm Hanging Pastry Lamps (peaking at y = 77 = 1.95m!) ---
  // Twin vertical brass gantry stanchions rising from rear showcase corners
  boxSafe(g, 26, 58, 14, 27, 73, 15, P.brass, 'brass');
  boxSafe(g, 74, 58, 14, 75, 73, 15, P.brass, 'brass');
  // Curved arched canopy arms reaching forward over showcase center (z = 14 -> z = 28)
  drawEvenTube(g, [[26, 72, 14], [26, 74, 22], [26, 74, 28]], P.brassBright, 'brass');
  drawEvenTube(g, [[74, 72, 14], [74, 74, 22], [74, 74, 28]], P.brassBright, 'brass');
  // Main horizontal gantry crossbar uniting both arms above pastry showcase
  boxSafe(g, 26, 74, 28, 75, 75, 29, P.brass, 'brass');
  // Decorative Morningstar baker crest finial centered on top (peaks at y = 77 exact!)
  boxSafe(g, 46, 72, 27, 55, 77, 30, P.oakTrimXY, 'timber');
  boxSafe(g, 48, 73, 30, 53, 76, 30, P.brassBright, 'brass');
  boxSafe(g, 48, 73, 27, 53, 76, 27, P.brassBright, 'brass');
  // Twin warm hanging hooded pastry lamps illuminating golden loaves & tarts!
  drawHangingShopLamp(g, 38, 73, 28, 2, P, { cerulean: false });
  drawHangingShopLamp(g, 62, 73, 28, 2, P, { cerulean: false });

  // Measure exact occupied voxel bounds & attach crystal-clear beveled showcase glassPanes!
  const occ = measureOccupiedBounds(g);
  const glassPanes = buildCenteredGlassPanes(occ, [
    // Front (+Z) twin viewing bays flanking central brass mullion
    { gx: 39, gy: 49, gz: 41.0, w: 22, h: 14, rotation: [0, 0, 0], tint: 0xd8ebf4, opacity: 0.24 },
    { gx: 63, gy: 49, gz: 41.0, w: 22, h: 14, rotation: [0, 0, 0], tint: 0xd8ebf4, opacity: 0.24 },
    // Left & right cheek panes
    { gx: 26.8, gy: 49, gz: 28, w: 24, h: 14, rotation: [0, Math.PI * 0.5, 0], tint: 0xd8ebf4, opacity: 0.22 },
    { gx: 75.2, gy: 49, gz: 28, w: 24, h: 14, rotation: [0, Math.PI * 0.5, 0], tint: 0xd8ebf4, opacity: 0.22 },
    // Top viewing glass lid (rotated flat XZ)
    { gx: 51, gy: 57.0, gz: 28, w: 46, h: 24, rotation: [-Math.PI * 0.5, 0, 0], tint: 0xe2f0f8, opacity: 0.20 },
  ]);

  return finishShopProp(id, g, ctx, { glassPanes });
}

// ============================================================================
// 2. shp_silverwoods_silk_tailor_display_counter (2.45 x 1.80 x 1.05m, vs = 0.025m)
//    Occupied bounds: x = 4..101 (98), y = 0..71 (72), z = 4..45 (42)
// ============================================================================
export function buildSilverwoodsSilkTailorDisplayCounter(ctx = {}) {
  const id = 'shp_silverwoods_silk_tailor_display_counter';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal',
    'glass', 'glaze', 'plaster', 'silk', 'timber',
  ];
  const g = makeShopGrid(106, 78, 50, mats);
  const P = makeShopPalettes();

  // --- Varnished Elm Couturier Table (x = 4..75, y = 0..37, z = 4..45) ---
  // 4 sculpted fluted tapered elm legs with brass claw-ferrule feet at y = 0..3!
  for (const [lx, lz] of [[6, 8], [68, 8], [6, 36], [68, 36]]) {
    // Broad solid brass ferrule boot grounded cleanly at y = 0..3
    boxSafe(g, lx, 0, lz, lx + 5, 3, lz + 5, P.brassDark, 'brass');
    boxSafe(g, lx + 1, 2, lz + 1, lx + 4, 3, lz + 4, P.brassBright, 'brass');
    // Tapered turned elm column leg rising cleanly to apron
    boxSafe(g, lx + 1, 4, lz + 1, lx + 4, 29, lz + 4, P.elmZY, 'timber');
    boxSafe(g, lx, 12, lz, lx + 5, 13, lz + 5, P.brass, 'brass'); // decorative mid collar
    boxSafe(g, lx, 26, lz, lx + 5, 29, lz + 5, P.elmDarkXY, 'timber');
  }
  // Low arched stretcher tie rails & slatted elm storage shelf (y = 8..11)
  boxSafe(g, 8, 8, 10, 71, 11, 39, P.elmDarkXY, 'timber');
  clearBoxSafe(g, 14, 10, 14, 65, 11, 35);
  boxSafe(g, 12, 8, 12, 67, 9, 37, P.elmXZ, 'timber');
  // Lower shelf folded bolts of ivory linen & emerald velvet box!
  boxSafe(g, 16, 10, 16, 33, 15, 29, P.linenNatural, 'fabric');
  boxSafe(g, 16, 16, 17, 31, 19, 28, P.silkTeal, 'silk');
  boxSafe(g, 38, 10, 18, 53, 13, 31, P.elmDarkXZ, 'timber'); // wooden notions box
  boxSafe(g, 40, 14, 20, 45, 15, 25, P.ceramicCream, 'glaze'); // pearl buttons dish
  boxSafe(g, 47, 14, 20, 51, 15, 25, P.silkGold, 'silk'); // gold ribbon spool
  boxSafe(g, 56, 10, 16, 65, 15, 29, P.silkPlum, 'silk');

  // Sculpted table apron skirt (y = 28..35, front + rear brass-handled notions drawers!)
  boxSafe(g, 6, 28, 8, 73, 35, 41, P.elmXY, 'timber');
  for (const dx of [14, 44]) {
    // Front (+Z) drawer face + brass bail pull
    boxSafe(g, dx, 29, 41, dx + 19, 34, 42, P.elmDarkXY, 'timber');
    boxSafe(g, dx + 7, 31, 42, dx + 12, 32, 43, P.brassBright, 'brass');
    // Rear (-Z) drawer face + brass bail pull (Back 3/4 craft!)
    boxSafe(g, dx, 29, 7, dx + 19, 34, 8, P.elmDarkXY, 'timber');
    boxSafe(g, dx + 7, 31, 6, dx + 12, 32, 7, P.brassBright, 'brass');
  }
  // Subtle emerald-bough brass corner rosettes along side aprons
  for (const sx of [6, 73]) {
    boxSafe(g, sx, 31, 22, sx, 32, 27, P.brass, 'brass');
  }

  // Smooth overhanging varnished-elm cutting tabletop (x = 4..75, y = 36..39, z = 4..45)
  boxSafe(g, 4, 36, 4, 75, 39, 45, P.elmXZ, 'timber');
  boxSafe(g, 4, 37, 45, 75, 38, 45, P.brassBright, 'brass');
  boxSafe(g, 4, 37, 4, 75, 38, 4, P.brassDark, 'brass');
  boxSafe(g, 4, 37, 4, 4, 38, 45, P.brassDark, 'brass');
  boxSafe(g, 75, 37, 4, 75, 38, 45, P.brassDark, 'brass');
  // Exposed sawn elm endgrain bevel dots on outer lip corners
  boxSafe(g, 4, 38, 22, 4, 39, 25, P.endgrainWarm, 'endgrain');

  // --- Wooden Measuring Yardstick along front working edge (x = 12..63, y = 40..41, z = 40..43) ---
  boxSafe(g, 12, 40, 40, 63, 41, 43, P.yardstickWood, 'timber');
  for (let tx = 14; tx <= 62; tx += 4) {
    boxSafe(g, tx, 41, 42, tx, 41, 43, P.elmDarkXY, 'timber');
  }
  boxSafe(g, 12, 40, 40, 13, 41, 43, P.brassBright, 'brass');
  boxSafe(g, 62, 40, 40, 63, 41, 43, P.brassBright, 'brass');

  // --- Stacked Rolled Bolts of Emerald, Indigo & Crimson Silk Cloth (x = 8..39, y = 40..57) ---
  // Wooden bolt-cradle wedges keeping outer bolts snug against table
  boxSafe(g, 8, 40, 12, 9, 43, 35, P.elmDarkZY, 'timber');
  boxSafe(g, 38, 40, 12, 39, 43, 35, P.elmDarkZY, 'timber');
  // Helper to stamp a cylindrical silk bolt rolled along X with projecting dark-wood core & brass caps
  const drawBolt = (x0, x1, cy, cz, r, silkCol, trimCol) => {
    drawCylinderX(g, x0, x1, cy, cz, r, silkCol, 'silk');
    drawCylinderX(g, x0 - 2, x0 - 1, cy, cz, 1.4, P.endgrainDark, 'endgrain');
    drawCylinderX(g, x1 + 1, x1 + 2, cy, cz, 1.4, P.endgrainDark, 'endgrain');
    // Gold woven selvedge stripe bands wrapping bolt circumference
    drawCylinderX(g, x0 + 2, x0 + 3, cy, cz, r + 0.15, trimCol, 'silk');
    drawCylinderX(g, x1 - 3, x1 - 2, cy, cz, r + 0.15, trimCol, 'silk');
  };
  // Bottom tier (3 plump bolts along Z = 15, 24, 33)
  drawBolt(11, 35, 43, 15, 3.2, P.silkEmerald, P.silkGold);
  drawBolt(11, 35, 43, 24, 3.2, P.silkIndigo, P.brassBright);
  drawBolt(11, 35, 43, 33, 3.2, P.silkCrimson, P.silkGold);
  // Second tier (2 stacked bolts nestled solidly into bottom valleys)
  drawBolt(12, 34, 48, 19, 3.1, P.silkIndigoLight, P.silkGold);
  drawBolt(12, 34, 48, 28, 3.1, P.silkEmeraldLight, P.silkIvory);
  // Top hero bolt (crimson brocade nested snugly atop tier-2)
  drawBolt(13, 33, 53, 23, 2.9, P.silkCrimsonLight, P.silkGold);
  // Cascading unrolled emerald-and-gold silk runner draping off front edge of table!
  boxSafe(g, 20, 40, 35, 31, 41, 45, P.silkCrimson, 'silk');
  boxSafe(g, 20, 22, 44, 31, 39, 45, P.silkCrimson, 'silk');
  boxSafe(g, 20, 22, 45, 21, 39, 45, P.silkGold, 'silk');
  boxSafe(g, 30, 22, 45, 31, 39, 45, P.silkGold, 'silk');
  boxSafe(g, 22, 22, 45, 29, 23, 45, P.silkGold, 'silk');

  // --- Tabletop Dressmaker Props: Shears, Pincushion, Pattern Sheet, Thread Spools & Lamp ---
  // 1) Crossed Brass Dressmaker Shears (forged-steel blades + golden-brass finger loops!)
  drawEvenTube(g, [[42, 40, 30], [48, 40, 33], [54, 40, 36]], P.steelBright, 'forged_metal');
  drawEvenTube(g, [[42, 40, 36], [48, 40, 33], [54, 40, 30]], P.steel, 'forged_metal');
  boxSafe(g, 48, 40, 32, 49, 41, 33, P.brassBright, 'brass'); // pivot rivet
  // Sculpted brass oval handle loops
  boxSafe(g, 54, 40, 28, 57, 41, 31, P.brassBright, 'brass');
  clearBoxSafe(g, 55, 40, 29, 56, 41, 30);
  boxSafe(g, 54, 40, 34, 57, 41, 37, P.brassBright, 'brass');
  clearBoxSafe(g, 55, 40, 35, 56, 41, 36);

  // 2) Turned Walnut & Crimson Velvet Pincushion with pearl-headed brass pins!
  drawCylinder(g, 63.5, 40, 41, 31.5, 3.4, 3.0, P.elmDarkXZ, 'timber');
  drawEllipsoid(g, 63.5, 43, 31.5, 3.0, 2.2, 3.0, P.velvetCrimson, 'silk');
  for (const [px, pz, pyTop] of [[62, 30, 47], [65, 30, 47], [64, 33, 46]]) {
    boxSafe(g, px, 44, pz, px, pyTop - 1, pz, P.steelBright, 'forged_metal');
    boxSafe(g, px, pyTop, pz, px + 1, pyTop + 1, pz + 1, P.ceramicCream, 'glaze');
  }

  // 3) Parchment Garment Bodice Pattern Sheet + Brass Pattern Weight Discs
  boxSafe(g, 42, 40, 12, 61, 41, 25, P.parchmentTop, 'plaster');
  boxSafe(g, 46, 41, 14, 57, 41, 22, P.parchmentBlueInk, 'plaster');
  boxSafe(g, 48, 41, 15, 55, 41, 21, P.parchmentTop, 'plaster');
  boxSafe(g, 42, 42, 22, 43, 43, 23, P.brassBright, 'brass');
  boxSafe(g, 58, 42, 13, 59, 43, 14, P.brassBright, 'brass');

  // 4) Wooden Thread Spool Peg Rack (x = 64..73, z = 12..23, vivid silk spools!)
  boxSafe(g, 64, 40, 12, 73, 41, 23, P.elmDarkXZ, 'timber');
  for (const [sx, sz, sCol] of [
    [66, 14, P.silkEmeraldLight],
    [70, 14, P.silkCrimsonLight],
    [66, 19, P.silkIndigoLight],
    [70, 19, P.silkGold],
  ]) {
    boxSafe(g, sx, 42, sz, sx + 1, 47, sz + 1, sCol, 'silk');
    boxSafe(g, sx, 42, sz, sx + 1, 42, sz + 1, P.endgrainWarm, 'endgrain');
    boxSafe(g, sx, 47, sz, sx + 1, 47, sz + 1, P.endgrainWarm, 'endgrain');
  }

  // 5) Warm Brass Couturier Gooseneck Table Lamp (x = 46..55, y = 40..67, z = 8..17!)
  drawCylinder(g, 50.5, 40, 42, 10.5, 4.0, 3.2, P.brassDark, 'brass');
  drawEvenTube(g, [
    [50, 42, 10],
    [50, 52, 10],
    [50, 62, 12],
    [50, 66, 16],
  ], P.brassBright, 'brass');
  drawHangingShopLamp(g, 50, 65, 16, 2, P, { cerulean: false });

  // --- Upright Velvet Tailoring Bodice Form beside the desk (x = 78..101, y = 0..71, z = 14..37!) ---
  // Heavy cross-foot carved-elm pedestal stand grounded cleanly across y = 0..3!
  const mx = 89.5;
  const mz = 25.5;
  // Sculpted graceful stepped cabriole cross-feet with turned central hub (bounds exact x = 78..101, z = 14..37!)
  boxSafe(g, 78, 0, 24, 101, 2, 27, P.elmDarkXY, 'timber');
  boxSafe(g, 88, 0, 14, 91, 2, 37, P.elmDarkZY, 'timber');
  boxSafe(g, 82, 3, 24, 97, 5, 27, P.elmDarkXY, 'timber');
  boxSafe(g, 88, 3, 18, 91, 5, 33, P.elmDarkZY, 'timber');
  boxSafe(g, 85, 6, 22, 94, 9, 29, P.elmXY, 'timber');
  drawCylinder(g, mx, 6, 9, mz, 3.8, 3.0, P.brassDark, 'brass');
  // Brass claw ferrule caps on all 4 pedestal toes
  boxSafe(g, 78, 0, 24, 79, 2, 27, P.brassBright, 'brass');
  boxSafe(g, 100, 0, 24, 101, 2, 27, P.brassBright, 'brass');
  boxSafe(g, 88, 0, 14, 91, 2, 15, P.brassBright, 'brass');
  boxSafe(g, 88, 0, 36, 91, 2, 37, P.brassBright, 'brass');
  // Turned walnut central pedestal column (y = 8..31)
  drawCylinder(g, mx, 8, 31, mz, 2.2, 1.8, P.elmDarkXY, 'timber');
  drawCylinder(g, mx, 16, 17, mz, 2.9, 2.9, P.brass, 'brass');
  drawCylinder(g, mx, 28, 30, mz, 3.2, 3.2, P.brassDark, 'brass');

  // Sculpted hourglass velvet tailoring bodice mannequin (y = 32..63!)
  for (let y = 32; y <= 63; y += 1) {
    let rx = 4.2;
    let rz = 3.0;
    if (y < 40) {
      // Flared hip curve
      const t = (y - 32) / 8;
      rx = 6.2 - t * 1.4;
      rz = 4.6 - t * 1.0;
    } else if (y < 48) {
      // Pinched waist taper
      const t = (y - 40) / 8;
      rx = 4.8 - Math.sin(t * Math.PI) * 1.0;
      rz = 3.6 - Math.sin(t * Math.PI) * 0.7;
    } else if (y < 59) {
      // Broad tailored chest & shoulders
      const t = (y - 48) / 11;
      rx = 4.8 + Math.sin(t * Math.PI * 0.8) * 3.0;
      rz = 3.6 + Math.sin(t * Math.PI * 0.85) * 1.6;
    } else {
      // Curved collar neckline taper
      const t = (y - 59) / 4;
      rx = 6.6 - t * 3.8;
      rz = 3.4 - t * 1.0;
    }
    drawEllipsoid(g, mx, y, mz, rx, 0.7, rz, P.velvetEmerald, 'silk');
  }
  // Ornate gold princess-seam trim ribbon around waist & center front/back!
  drawEllipsoid(g, mx, 44, mz, 4.5, 0.9, 3.6, P.brassBright, 'brass');
  boxSafe(g, 89, 33, 29, 90, 61, 30, P.silkGold, 'silk');
  // Draped crimson-and-gold tailor capelet sash across right shoulder
  drawEvenTube(g, [[84, 60, 24], [86, 54, 28], [92, 46, 30], [95, 38, 28]], P.silkCrimson, 'silk');
  // Carved neck sleeve collar & turned walnut/brass crown finial (peaks at y = 71 = 1.80m exact!)
  drawCylinder(g, mx, 63, 66, mz, 2.4, 2.4, P.brass, 'brass');
  drawCylinder(g, mx, 67, 69, mz, 1.8, 1.5, P.elmDarkXY, 'timber');
  boxSafe(g, 88, 70, 24, 91, 71, 27, P.brassBright, 'brass');

  return finishShopProp(id, g, ctx);
}

// ============================================================================
// 3. shp_silver_spire_bookshop_scroll_carousel (1.45 x 2.35 x 1.50m, vs = 0.025m)
//    Occupied bounds: x = 4..61 (58), y = 0..93 (94), z = 4..63 (60)
// ============================================================================
export function buildSilverSpireBookshopScrollCarousel(ctx = {}) {
  const id = 'shp_silver_spire_bookshop_scroll_carousel';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric', 'glass',
    'glaze', 'iron', 'plaster', 'silk', 'timber',
  ];
  const g = makeShopGrid(68, 98, 68, mats);
  const P = makeShopPalettes();
  const cx = 33.5;
  const cz = 31.5;

  // --- Grounded Octagonal Mahogany Plinth & Swivel Turntable Base (y = 0..17) ---
  // 8-sided brass bun feet grounded across y = 0..1
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const fx = Math.round(cx + Math.cos(a) * 19.5);
    const fz = Math.round(cz + Math.sin(a) * 19.5);
    drawCylinder(g, fx, 0, 2, fz, 2.4, 2.0, P.brassDark, 'brass');
  }
  // Left-side step-stool plinth spur balancing front lectern (anchors exact minX = 4 even!)
  boxSafe(g, 4, 0, 24, 15, 7, 39, P.mahogDarkXY, 'timber');
  boxSafe(g, 4, 6, 24, 15, 7, 39, P.mahogXZ, 'timber');
  boxSafe(g, 6, 8, 26, 13, 13, 37, P.mahogDarkXZ, 'timber');
  boxSafe(g, 4, 12, 24, 15, 13, 39, P.brassDark, 'brass'); // step edge kickstrip
  boxSafe(g, 4, 0, 24, 5, 1, 39, P.ironDark, 'iron'); // forged-iron corner wear shoe
  boxSafe(g, 6, 14, 26, 13, 15, 37, P.silkCrimson, 'fabric'); // plush step-stool velvet pad
  boxSafe(g, 4, 8, 28, 5, 11, 35, P.endgrainWarm, 'endgrain'); // sawn endgrain cheek
  // Front-side lectern base spur anchoring exact maxZ = 63 odd!
  boxSafe(g, 24, 0, 48, 43, 5, 63, P.mahogDarkXY, 'timber');
  boxSafe(g, 24, 4, 62, 43, 5, 63, P.brassDark, 'brass');
  boxSafe(g, 24, 0, 62, 25, 3, 63, P.ironDark, 'iron');
  boxSafe(g, 42, 0, 62, 43, 3, 63, P.ironDark, 'iron');
  // Rear-side folio return cradle anchoring exact minZ = 6 even (z=6..63 -> 58 vox = 1.45m!)
  boxSafe(g, 24, 0, 6, 43, 5, 17, P.mahogDarkXY, 'timber');
  boxSafe(g, 24, 0, 6, 25, 3, 7, P.ironDark, 'iron');
  boxSafe(g, 42, 0, 6, 43, 3, 7, P.ironDark, 'iron');
  boxSafe(g, 26, 6, 8, 41, 11, 13, P.mahogXZ, 'timber');
  boxSafe(g, 28, 12, 8, 39, 13, 13, P.parchment, 'plaster');

  // Heavy 2-tier octagonal mahogany drum plinth (y = 2..13)
  drawOctDisc(g, cx, 2, cz, 21, P.mahogDarkXZ, 'timber');
  for (let y = 3; y <= 7; y += 1) drawOctDisc(g, cx, y, cz, 20, P.mahogXY, 'timber');
  for (let y = 8; y <= 11; y += 1) drawOctDisc(g, cx, y, cz, 18.5, P.mahogDarkXY, 'timber');
  drawOctDisc(g, cx, 12, cz, 19.5, P.mahogXZ, 'timber');
  // Burnished brass swivel turntable collar ring (y = 13..15)
  for (let y = 13; y <= 15; y += 1) drawOctDisc(g, cx, y, cz, 17, P.brass, 'brass');
  drawOctDisc(g, cx, 14, cz, 17.5, P.brassBright, 'brass');

  // --- Lower Rotating Octagonal Bookcase Drum (y = 16..43, r = 17) ---
  // Solid octagonal shelf floors at y = 16..17, 29..30, 42..43
  for (const sy of [16, 29, 42]) {
    drawOctDisc(g, cx, sy, cz, 17.5, P.mahogXZ, 'timber');
    drawOctDisc(g, cx, sy + 1, cz, 17.5, P.mahogXZ, 'timber');
    drawOctDisc(g, cx, sy + 1, cz, 18.0, P.brassDark, 'brass');
    // Re-fill timber interior core inside brass bead
    drawOctDisc(g, cx, sy + 1, cz, 17.0, P.mahogXZ, 'timber');
  }
  // Solid mahogany inner core column holding shelves & scroll pigeonholes
  for (let y = 16; y <= 69; y += 1) {
    drawOctDisc(g, cx, y, cz, 9.0, P.mahogDarkZY, 'timber');
  }
  // 4 diagonal chamfered pillar fins framing the 4 cardinal bookcase bays
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    for (let y = 18; y <= 41; y += 1) {
      boxSafe(g, cx + sx * 10, y, cz + sz * 10, cx + sx * 12, y, cz + sz * 12, P.mahogDarkZY, 'timber');
    }
    // Stacked wax-sealed parchment scroll cubbies embedded solidly into diagonal pillar fins!
    for (const rowY of [20, 24, 33, 37]) {
      const px = Math.floor((cx + sx * 11) / 2) * 2;
      const pz = Math.floor((cz + sz * 11) / 2) * 2;
      boxSafe(g, px, rowY, pz, px + 1, rowY + 1, pz + 1, P.parchment, 'plaster');
      setSafe(g, px + (sx > 0 ? 1 : 0), rowY, pz + (sz > 0 ? 1 : 0), rowY % 4 === 0 ? P.waxCrimson : P.waxCerulean, 'glaze');
    }
  }

  // Pack all 4 cardinal bookcase bays (2 rows each) with colorful leather-bound tomes!
  const bookPalettes = [P.bookCrimson, P.bookCobalt, P.bookEmerald, P.bookOchre, P.bookPlum, P.bookRusset, P.bookSlate];
  for (const rowBase of [18, 31]) {
    let idx = rowBase;
    for (let k = -8; k <= 6; k += 2) {
      const bH = 8 + ((idx * 3) % 3);
      const col = bookPalettes[idx % bookPalettes.length];
      idx += 1;
      // +Z front bay (z = 41..47)
      boxSafe(g, cx + k, rowBase, cz + 9, cx + k + 1, rowBase + bH, cz + 15, col, 'silk');
      boxSafe(g, cx + k, rowBase + 2, cz + 15, cx + k + 1, rowBase + 2, cz + 15, P.brassBright, 'brass');
      boxSafe(g, cx + k, rowBase + bH - 2, cz + 15, cx + k + 1, rowBase + bH - 2, cz + 15, P.brassBright, 'brass');
      // -Z rear bay
      const colB = bookPalettes[(idx + 2) % bookPalettes.length];
      boxSafe(g, cx + k, rowBase, cz - 16, cx + k + 1, rowBase + bH, cz - 10, colB, 'silk');
      boxSafe(g, cx + k, rowBase + 2, cz - 16, cx + k + 1, rowBase + 2, cz - 16, P.brassBright, 'brass');
      // +X right bay
      const colR = bookPalettes[(idx + 4) % bookPalettes.length];
      boxSafe(g, cx + 9, rowBase, cz + k, cx + 15, rowBase + bH, cz + k + 1, colR, 'silk');
      boxSafe(g, cx + 15, rowBase + 2, cz + k, cx + 15, rowBase + 2, cz + k + 1, P.brassBright, 'brass');
      // -X left bay
      const colL = bookPalettes[(idx + 5) % bookPalettes.length];
      boxSafe(g, cx - 16, rowBase, cz + k, cx - 10, rowBase + bH, cz + k + 1, colL, 'silk');
      boxSafe(g, cx - 16, rowBase + 2, cz + k, cx - 16, rowBase + 2, cz + k + 1, P.brassBright, 'brass');
    }
  }

  // --- Mid-Ledge Rare Stacked Folios & Attached Front Reading Lectern Stand (+Z = 48..63!) ---
  // Slanted mahogany lectern pedestal rising from front plinth spur up to desk plate (y = 6..47)
  drawCylinder(g, 33.5, 6, 41, 55.5, 3.0, 2.2, P.mahogDarkXY, 'timber');
  drawCylinder(g, 33.5, 22, 23, 55.5, 3.6, 3.6, P.brass, 'brass');
  // Cross-brace joining lectern solidly into lower drum shelf at y = 42
  boxSafe(g, 30, 40, 44, 37, 43, 56, P.mahogDarkXZ, 'timber');
  // Slanted reading desk panel facing +Z shopper (z = 48..63)
  for (let z = 48; z <= 63; z += 1) {
    const dy = Math.round(45 - (z - 48) * 0.25);
    boxSafe(g, 24, dy, z, 43, dy + 1, z, P.mahogXZ, 'timber');
  }
  boxSafe(g, 24, 41, 62, 43, 43, 63, P.brassBright, 'brass'); // book-stop lip anchors maxZ = 63!
  // Open illuminated grimoire lying atop lectern (cobalt drop-cap + red diagram + ribbon!)
  for (let z = 50; z <= 61; z += 1) {
    const dy = Math.round(45 - (z - 48) * 0.25) + 2;
    boxSafe(g, 26, dy, z, 41, dy, z, P.bookCrimson, 'silk');
    boxSafe(g, 27, dy + 1, z, 32, dy + 1, z, P.parchmentTop, 'plaster');
    boxSafe(g, 35, dy + 1, z, 40, dy + 1, z, P.parchmentWarm, 'plaster');
    if (z >= 52 && z <= 55) {
      boxSafe(g, 28, dy + 1, z, 30, dy + 1, z, P.parchmentBlueInk, 'plaster');
    } else if (z % 2 === 0 && z <= 59) {
      boxSafe(g, 28, dy + 1, z, 31, dy + 1, z, P.parchmentInk, 'plaster');
      boxSafe(g, 36, dy + 1, z, 39, dy + 1, z, P.parchmentInk, 'plaster');
    }
  }
  // Crimson bookmark drape on lectern lip
  boxSafe(g, 33, 42, 60, 34, 45, 63, P.silkCrimsonLight, 'silk');

  // --- Upper Rotating Scroll-Cubby Drum (y = 44..67, slightly stepped r = 13.5 for spire taper!) ---
  drawOctDisc(g, cx, 55, cz, 14.0, P.mahogXZ, 'timber');
  drawOctDisc(g, cx, 67, cz, 14.5, P.mahogXZ, 'timber');
  // Radial parchment scroll pigeonholes packed onto all 4 cardinal upper faces (embedded deep to r=5)!
  // Keep cream parchment caps proud on outer 2-vox pair so LOD1 reads as bright scrolls with wax-ribbon waists!
  for (const sy of [46, 50, 58, 62]) {
    for (let k = -6; k <= 4; k += 4) {
      const waxCol = (k + sy) % 4 === 0 ? P.waxCrimson : P.waxCerulean;
      // +Z scrolls
      boxSafe(g, cx + k, sy, cz + 5, cx + k + 1, sy + 1, cz + 15, P.parchment, 'plaster');
      boxSafe(g, cx + k, sy, cz + 11, cx + k + 1, sy + 1, cz + 12, waxCol, 'glaze');
      // -Z scrolls
      boxSafe(g, cx + k, sy, cz - 16, cx + k + 1, sy + 1, cz - 6, P.parchmentWarm, 'plaster');
      boxSafe(g, cx + k, sy, cz - 13, cx + k + 1, sy + 1, cz - 12, P.waxCrimson, 'glaze');
      // +X scrolls
      boxSafe(g, cx + 5, sy, cz + k, cx + 15, sy + 1, cz + k + 1, P.parchment, 'plaster');
      boxSafe(g, cx + 11, sy, cz + k, cx + 12, sy + 1, cz + k + 1, P.waxCerulean, 'glaze');
      // -X scrolls
      boxSafe(g, cx - 16, sy, cz + k, cx - 6, sy + 1, cz + k + 1, P.parchmentWarm, 'plaster');
      boxSafe(g, cx - 13, sy, cz + k, cx - 12, sy + 1, cz + k + 1, P.waxCrimson, 'glaze');
    }
  }
  // 4 slender vertical mahogany & brass divider pilasters framing scroll bays
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    boxSafe(g, cx + sx * 9, 44, cz + sz * 9, cx + sx * 11, 67, cz + sz * 11, P.brassDark, 'brass');
  }

  // --- Stepped Octagonal Crown Cornice & Miniature Brass Gallery Rail (y = 68..73) ---
  drawOctDisc(g, cx, 68, cz, 16.0, P.mahogDarkXZ, 'timber');
  drawOctDisc(g, cx, 69, cz, 17.0, P.mahogXZ, 'timber');
  // Brass outer trim collar at y=70..71 wrapping a rich dark mahogany inner deck (survives LOD1 cleanly!)
  drawOctDisc(g, cx, 70, cz, 17.5, P.brass, 'brass');
  drawOctDisc(g, cx, 71, cz, 17.5, P.brass, 'brass');
  drawOctDisc(g, cx, 70, cz, 15.8, P.mahogXZ, 'timber');
  drawOctDisc(g, cx, 71, cz, 15.8, P.mahogXZ, 'timber');
  // 8 brass gallery finial posts framing top edge
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const fx = Math.floor((cx + Math.cos(a) * 14.5) / 2) * 2;
    const fz = Math.floor((cz + Math.sin(a) * 14.5) / 2) * 2;
    boxSafe(g, fx, 72, fz, fx + 1, 75, fz + 1, P.brassBright, 'brass');
  }

  // --- Centerpiece Brass Celestial Reading Globe (y = 72..91) ---
  // Turned brass pedestal & semi-circular meridian cradle
  drawCylinder(g, cx, 72, 76, cz, 4.0, 2.6, P.brassDark, 'brass');
  drawOctDisc(g, cx, 75, cz, 3.2, P.brassBright, 'brass');
  // Celestial globe sphere (cobalt/cerulean ocean glaze + warm gilded continent patches!)
  drawEllipsoid(g, cx, 83, cz, 6.2, 6.2, 6.2, P.globeOcean, 'glaze');
  // Sculpted golden continent bands across globe faces
  drawEllipsoid(g, cx + 3, 84, cz + 4, 2.8, 2.4, 2.0, P.globeLand, 'plaster');
  drawEllipsoid(g, cx - 3, 82, cz - 4, 3.0, 2.2, 2.0, P.globeLand, 'plaster');
  drawEllipsoid(g, cx + 4, 82, cz - 3, 2.2, 2.5, 2.2, P.globeLand, 'plaster');
  drawEllipsoid(g, cx - 4, 85, cz + 3, 2.0, 1.8, 2.2, P.globeLand, 'plaster');
  // Gleaming brass horizon/equator & vertical meridian rings hugging globe shell (zero air gap!)
  for (let i = 0; i < 64; i += 1) {
    const a = (i / 64) * Math.PI * 2;
    setSafe(g, cx + Math.cos(a) * 6.4, 83, cz + Math.sin(a) * 6.4, P.globeRing, 'brass');
    setSafe(g, cx + Math.cos(a) * 6.4, 83 + Math.sin(a) * 6.4, cz, P.globeRing, 'brass');
    setSafe(g, cx, 83 + Math.sin(a) * 6.4, cz + Math.cos(a) * 6.4, P.globeRing, 'brass');
  }
  // Crown spire finial peaking cleanly at y = 93 (2.35m exact!)
  boxSafe(g, 32, 90, 30, 35, 93, 33, P.brassBright, 'brass');

  // --- Twin Swan-Neck Glowing Cerulean Scholar Lamps (flanking globe at x = 18 & 48!) ---
  // Notice: x = 48..61 balances x = 4..17 step stool? Keep lamps symmetric at x=16 & x=48 rising from gallery!
  drawEvenTube(g, [[20, 72, 30], [16, 78, 30], [16, 86, 30], [20, 88, 30]], P.brassBright, 'brass');
  drawHangingShopLamp(g, 20, 87, 30, 2, P, { cerulean: true });
  drawEvenTube(g, [[46, 72, 30], [50, 78, 30], [50, 86, 30], [46, 88, 30]], P.brassBright, 'brass');
  drawHangingShopLamp(g, 46, 87, 30, 2, P, { cerulean: true });
  // Brass side scroll-hook bracket anchoring exact maxX = 61 odd on right cornice side!
  boxSafe(g, 50, 12, 26, 61, 13, 37, P.mahogDarkXZ, 'timber');
  boxSafe(g, 54, 14, 28, 59, 15, 35, P.parchment, 'plaster'); // spare stacked folios resting on side return!
  boxSafe(g, 60, 0, 26, 61, 13, 37, P.brassDark, 'brass');

  return finishShopProp(id, g, ctx);
}

export const SHOP_COUNTERS_A_BUILDERS = Object.freeze({
  shp_morningstar_bakery_pastry_counter: buildMorningstarBakeryPastryCounter,
  shp_silverwoods_silk_tailor_display_counter: buildSilverwoodsSilkTailorDisplayCounter,
  shp_silver_spire_bookshop_scroll_carousel: buildSilverSpireBookshopScrollCarousel,
});
