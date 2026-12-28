/**
 * @file src/content/packs/props_civic/civic_street_benches_planters_and_arches/streetFurnitureB.js
 * Pure-JS 0.025m micro-voxel sculptors for cultural plaza benches, planters & arches 4-5:
 *   4. str_sunspire_mosaic_courtyard_planter_seat   [sunspire_sultanate, decor]
 *   5. str_greyharbor_quay_bollard_bench_and_chain  [kingdom_greyharbor_south, lighting]
 *
 * Every asset is grounded at minY === 0, 6-connected with rawPruned === 0 at LOD0 & LOD1,
 * even-aligned for <=2% (target 0.00%) LOD drift, drawCalls <= 12, zero matte/fluids.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawEvenArcXY,
  drawEvenCatenaryChain,
  drawEvenChainVertical,
  drawEvenColumn,
  drawEvenEllipsoid,
  drawEvenOctagonSlab,
  drawEvenTube,
  drawPromenadeLantern,
  finishStreetProp,
  makeStreetGrid,
  makeStreetPalettes,
  stampEven2,
} from './streetCraftHelpers.js';

// Helper for crisp geometric turquoise/cobalt/ivory/gold zellige diamond tile risers
function zelligeDiamondColor(P, u, v) {
  const mu = ((Math.floor(u / 2) % 4) + 4) % 4;
  const mv = ((Math.floor(v / 2) % 4) + 4) % 4;
  const d = Math.abs(mu - 2) + Math.abs(mv - 2);
  if (d === 0) return P.zelligeGold;
  if (d === 1) return P.zelligeIvory;
  if (d === 2) return P.zelligeTurqBright;
  return (mu === 0 && mv === 0) ? P.zelligeCobalt : P.zelligeTurquoise;
}

// Helper for ornate Moorish inlaid brass corner lamps atop corner bench plinths
function drawSunspireCornerLamp(g, P, cx, baseY, cz) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  // Stepped turquoise & sandstone plinth pedestal
  drawEvenOctagonSlab(g, bx, baseY, baseY + 3, bz, 6, 6, P.zelligeTurquoise, 'glaze');
  drawEvenOctagonSlab(g, bx, baseY + 4, baseY + 5, bz, 5, 5, P.brassDark, 'brass');
  // Slender chased-brass shaft with glazed ring inlays
  boxSafe(g, bx - 2, baseY + 6, bz - 2, bx + 3, baseY + 25, bz + 3, P.brass, 'brass');
  for (const ry of [baseY + 12, baseY + 20]) {
    boxSafe(g, bx - 2, ry, bz - 2, bx + 3, ry + 1, bz + 3, P.zelligeTurqBright, 'glaze');
  }
  // Flared pierced brass lantern drip pan (full square base welds all 4 corner mullions!)
  boxSafe(g, bx - 4, baseY + 26, bz - 4, bx + 5, baseY + 29, bz + 5, P.brassBright, 'brass');
  // Glowing golden-amber jewel core (even-aligned emissive_rune)
  boxSafe(g, bx - 2, baseY + 30, bz - 2, bx + 3, baseY + 41, bz + 3, P.lanternGoldGlow, 'emissive_rune');
  // Pierced brass corner arches / mullions leaving all 4 glowing faces wide open
  for (const sx of [bx - 4, bx + 4]) {
    for (const sz of [bz - 4, bz + 4]) {
      boxSafe(g, sx, baseY + 30, sz, sx + 1, baseY + 41, sz + 1, P.brassDark, 'brass');
    }
  }
  // Stepped Moorish onion-dome brass rain hood & spire finial
  boxSafe(g, bx - 4, baseY + 42, bz - 4, bx + 5, baseY + 43, bz + 5, P.brass, 'brass');
  drawEvenOctagonSlab(g, bx, baseY + 44, baseY + 47, bz, 4, 4, P.brassBright, 'brass');
  boxSafe(g, bx - 2, baseY + 48, bz - 2, bx + 3, baseY + 49, bz + 3, P.zelligeTurqBright, 'glaze');
  drawEvenColumn(g, bx, baseY + 50, baseY + 55, bz, P.brassBright, 'brass');
}

// ============================================================================
// 4. str_sunspire_mosaic_courtyard_planter_seat (sunspire_sultanate)
//    Low turquoise-and-gold zellige glazed-tile desert plaza bench wrapping a
//    stepped terracotta citrus-tree planter pot crowned with bright orange
//    fruits and twin inlaid brass corner lamps.
// ============================================================================
export function buildSunspireMosaicCourtyardPlanterSeat(ctx = {}) {
  const id = 'str_sunspire_mosaic_courtyard_planter_seat';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'foliage', 'glaze',
    'sand', 'silk', 'soil', 'stone', 'tile', 'timber',
  ];
  const g = makeStreetGrid(104, 112, 64, mats);
  const P = makeStreetPalettes();

  // --- Warm Sandstone Plaza Foundation Plinth (y=0..1, chamfered octagon) ---
  boxSafe(g, 10, 0, 6, 93, 1, 57, P.sandstoneXZ, 'stone');
  boxSafe(g, 6, 0, 10, 97, 1, 53, P.sandstoneXZ, 'stone');
  boxSafe(g, 8, 0, 8, 95, 1, 55, P.sandstoneBase, 'ashlar');
  // Inlaid turquoise glaze perimeter border trim
  boxSafe(g, 12, 0, 56, 91, 1, 57, P.zelligeTurquoise, 'glaze');
  boxSafe(g, 12, 0, 6, 91, 1, 7, P.zelligeTurquoise, 'glaze');

  // --- Wrapping Turquoise-and-Gold Zellige Glazed-Tile Courtyard Bench (y=2..17) ---
  // Chamfered square wrap-around bench body (x=12..91, z=10..53)
  boxSafe(g, 16, 2, 10, 87, 13, 53, P.sandstoneBase, 'ashlar');
  boxSafe(g, 12, 2, 14, 91, 13, 49, P.sandstoneBase, 'ashlar');
  // Paint vertical geometric zellige mosaic tile risers on all 4 outer faces!
  for (let y = 2; y <= 13; y += 2) {
    for (let x = 16; x <= 86; x += 2) {
      boxSafe(g, x, y, 52, x + 1, y + 1, 53, zelligeDiamondColor(P, x, y), 'glaze');
      boxSafe(g, x, y, 10, x + 1, y + 1, 11, zelligeDiamondColor(P, x, y), 'glaze');
    }
    for (let z = 14; z <= 48; z += 2) {
      boxSafe(g, 12, y, z, 13, y + 1, z + 1, zelligeDiamondColor(P, z, y), 'glaze');
      boxSafe(g, 90, y, z, 91, y + 1, z + 1, zelligeDiamondColor(P, z, y), 'glaze');
    }
  }
  // Golden brass corner band straps framing tiled faces
  for (const [cx, cz] of [[14, 12], [88, 12], [14, 50], [88, 50]]) {
    boxSafe(g, cx, 2, cz, cx + 1, 13, cz + 1, P.brassDark, 'brass');
  }
  // Projecting cream-sandstone scalloped coping bench seat ledge (y=14..17)
  boxSafe(g, 14, 14, 8, 89, 17, 55, P.sandstoneXZ, 'ashlar');
  boxSafe(g, 10, 14, 12, 93, 17, 51, P.sandstoneXZ, 'ashlar');
  // Brass lip inlay rim around seat overhang
  boxSafe(g, 14, 14, 54, 89, 15, 55, P.brass, 'brass');
  boxSafe(g, 14, 14, 8, 89, 15, 9, P.brass, 'brass');
  boxSafe(g, 10, 14, 12, 11, 15, 51, P.brass, 'brass');
  boxSafe(g, 92, 14, 12, 93, 15, 51, P.brass, 'brass');

  // Woven saffron-and-crimson brocade seat runners on front, left, and right seat wings
  boxSafe(g, 30, 18, 46, 73, 19, 53, P.saffronSilk, 'silk');
  boxSafe(g, 34, 18, 46, 37, 19, 53, P.saffronDeep, 'silk');
  boxSafe(g, 66, 18, 46, 69, 19, 53, P.saffronDeep, 'silk');
  boxSafe(g, 12, 18, 22, 23, 19, 41, P.saffronSilk, 'silk');
  boxSafe(g, 80, 18, 22, 91, 19, 41, P.saffronSilk, 'silk');
  // Low stepped turquoise-inlaid rear corner backrest bolsters (-Z directionality)
  for (const bx of [14, 72]) {
    boxSafe(g, bx, 18, 10, bx + 17, 25, 13, P.sandstoneXY, 'ashlar');
    boxSafe(g, bx + 2, 20, 12, bx + 15, 23, 13, P.zelligeCobalt, 'glaze');
    boxSafe(g, bx + 6, 20, 12, bx + 11, 23, 13, P.zelligeGold, 'glaze');
    boxSafe(g, bx, 26, 10, bx + 17, 27, 13, P.brass, 'brass');
    boxSafe(g, bx + 4, 28, 10, bx + 13, 29, 13, P.zelligeTurqBright, 'glaze');
  }
  // Rear corner brass bolster finials
  stampEven2(g, 14, 28, 10, P.brassBright, 'brass');
  stampEven2(g, 88, 28, 10, P.brassBright, 'brass');

  // --- Stepped Terracotta Citrus-Tree Planter Pot (center x=51, z=31, y=18..35) ---
  drawEvenOctagonSlab(g, 50, 18, 23, 30, 18, 18, P.terraDesertDeep, 'tile');
  drawEvenOctagonSlab(g, 50, 24, 27, 30, 19, 19, P.zelligeCobalt, 'glaze');
  // Gold & turquoise mosaic waist band dots seated flush along flat octagonal faces
  for (const i of [-8, -2, 4, 10]) {
    stampEven2(g, 50 + i, 24, 48, P.zelligeGold, 'glaze');
    stampEven2(g, 50 + i, 24, 12, P.zelligeGold, 'glaze');
    stampEven2(g, 32, 24, 30 + i, P.zelligeGold, 'glaze');
    stampEven2(g, 68, 24, 30 + i, P.zelligeGold, 'glaze');
  }
  // Flared terracotta upper pot body & rolled stepped rim
  drawEvenOctagonSlab(g, 50, 28, 31, 30, 20, 20, P.terraDesert, 'tile');
  drawEvenOctagonSlab(g, 50, 32, 35, 30, 21, 21, P.terraDesertHi, 'tile');
  // Recessed inner basin filled with dry sandy-loam mulch (ZERO static fluids!)
  clearBoxSafe(g, 34, 32, 14, 67, 35, 47);
  drawEvenOctagonSlab(g, 50, 30, 33, 30, 15, 15, P.richSoil, 'soil');
  drawEvenEllipsoid(g, 44, 33, 26, 6, 1, 5, P.desertSand, 'sand');
  drawEvenEllipsoid(g, 58, 33, 36, 5, 1, 5, P.desertSand, 'sand');
  // Decorative brass bosses seated cleanly on octagonal terracotta corners & cardinals
  for (const [bx, bz] of [
    [36, 16], [64, 16], [36, 44], [64, 44],
    [50, 10], [50, 50], [30, 30], [70, 30],
  ]) {
    stampEven2(g, bx, 32, bz, P.brassBright, 'brass');
  }

  // --- Sculpted Dwarf Mediterranean Citrus Tree Laden With Bright Orange Fruits ---
  // Sturdy tapered warm-umber trunk anchored cleanly in soil (4x4 lower -> 2x2 upper fork!)
  boxSafe(g, 48, 30, 28, 53, 35, 33, P.citrusBark, 'timber');
  boxSafe(g, 48, 36, 28, 51, 51, 31, P.citrusBark, 'timber');
  boxSafe(g, 50, 52, 30, 51, 57, 31, P.citrusBark, 'timber');
  // Root flare anchored firmly in soil bed
  drawEvenTube(g, [[44, 34, 28], [50, 36, 30]], P.citrusBark, 'timber');
  drawEvenTube(g, [[56, 34, 32], [50, 36, 30]], P.citrusBark, 'timber');
  // Four sturdy spreading crown branches
  const limbs = [
    [[50, 52, 30], [42, 62, 24], [36, 72, 20]],
    [[50, 52, 30], [60, 62, 24], [66, 72, 20]],
    [[50, 52, 30], [42, 62, 36], [36, 72, 40]],
    [[50, 52, 30], [60, 62, 36], [66, 72, 40]],
    [[50, 56, 30], [50, 74, 30], [50, 88, 30]],
  ];
  for (const pts of limbs) {
    drawEvenTube(g, pts, P.citrusBark, 'timber');
  }

  // Multi-lobed rounded glossy emerald-olive leaf canopy (y=60..105)
  const lobes = [
    [50, 82, 30, 15, 11, 15, P.citrusLeaf],
    [36, 74, 22, 10, 8, 10, P.citrusLeaf],
    [66, 74, 22, 10, 8, 10, P.citrusLeaf],
    [36, 74, 40, 10, 8, 10, P.citrusLeaf],
    [66, 74, 40, 10, 8, 10, P.citrusLeaf],
    [50, 92, 30, 12, 8, 12, P.citrusLeafHi],
    [40, 86, 26, 8, 6, 8, P.citrusLeafHi],
    [62, 86, 34, 8, 6, 8, P.citrusLeafHi],
    [50, 100, 30, 7, 4, 7, P.citrusLeafHi],
  ];
  for (const [lx, ly, lz, rx, ry, rz, col] of lobes) {
    drawEvenEllipsoid(g, lx, ly, lz, rx, ry, rz, col, 'foliage');
  }

  // Bright vivid tangerine-orange citrus fruits crowning ALL 360 angles (seated flush in canopy!)
  const oranges = [
    [50, 78, 44], [38, 72, 48], [62, 72, 48], [44, 88, 42], [58, 90, 40],
    [50, 84, 44], [34, 78, 44], [66, 78, 44], [54, 76, 44],
    [50, 78, 16], [38, 72, 12], [62, 72, 12], [44, 88, 18], [58, 90, 20],
    [28, 74, 30], [32, 84, 24], [32, 82, 36],
    [72, 74, 30], [68, 84, 24], [68, 82, 36],
    [46, 102, 26], [56, 100, 34], [52, 98, 22], [40, 94, 34],
  ];
  for (const [ox, oy, oz] of oranges) {
    stampEven2(g, ox, oy, oz, P.citrusOrange, 'foliage');
  }
  // Tiny ivory citrus blossoms tucked near sunlit crown foliage
  const blossoms = [
    [46, 94, 42], [62, 84, 42], [34, 80, 18], [66, 82, 16], [52, 104, 30], [28, 78, 34],
  ];
  for (const [fx, fy, fz] of blossoms) {
    stampEven2(g, fx, fy, fz, P.citrusBlossom, 'foliage');
  }

  // --- Twin Inlaid Brass Corner Lamps Seated on Front Bench Corners ---
  drawSunspireCornerLamp(g, P, 16, 18, 48);
  drawSunspireCornerLamp(g, P, 84, 18, 48);

  return finishStreetProp(id, g, ctx);
}

// Helper to draw a heavy cast-iron mushroom mooring bollard on a bolted granite plinth
function drawMooringBollard(g, P, cx, cz, hasCoiledRope = false) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  // Square bolted granite base block
  boxSafe(g, bx - 6, 2, bz - 6, bx + 7, 7, bz + 7, P.graniteXY, 'ashlar');
  for (const sx of [bx - 6, bx + 6]) {
    for (const sz of [bz - 6, bz + 6]) {
      boxSafe(g, sx, 8, sz, sx + 1, 9, sz + 1, P.tarnishedBrass, 'brass');
    }
  }
  // Flared cast-iron bollard base flange & waisted stem
  drawEvenOctagonSlab(g, bx, 8, 11, bz, 6, 6, P.darkIron, 'iron');
  drawEvenOctagonSlab(g, bx, 12, 25, bz, 4, 4, P.darkIron, 'iron');
  boxSafe(g, bx - 2, 14, bz - 4, bx + 3, 25, bz + 5, P.darkIronHi, 'iron');
  // Heavy horizontal cast-iron mooring cleat horns
  boxSafe(g, bx - 6, 26, bz - 2, bx + 7, 29, bz + 3, P.darkIronHi, 'iron');
  // Broad domed mushroom bollard crown
  drawEvenOctagonSlab(g, bx, 30, 33, bz, 6, 6, P.darkIron, 'iron');
  drawEvenOctagonSlab(g, bx, 34, 37, bz, 4, 4, P.darkIronHi, 'iron');
  stampEven2(g, bx, 36, bz, P.tarnishedBrassHi, 'brass');

  if (hasCoiledRope) {
    // Coiled hemp hawser rope snugly wrapped around base of left mooring bollard
    drawEvenOctagonSlab(g, bx, 8, 11, bz, 7, 7, P.hempRopeDark, 'thatch');
    drawEvenOctagonSlab(g, bx, 12, 15, bz, 6, 6, P.hempRope, 'thatch');
    drawEvenOctagonSlab(g, bx, 16, 17, bz, 5, 5, P.hempRopeDark, 'thatch');
  }
}

// ============================================================================
// 5. str_greyharbor_quay_bollard_bench_and_chain (kingdom_greyharbor_south)
//    Weathered mahogany harbor promenade bench anchored between twin heavy
//    iron mooring bollards linked by a 6-connected draped wrought-iron chain
//    swag, life-ring buoy mounted on post, and glowing brass pier lantern.
// ============================================================================
export function buildGreyharborQuayBollardBenchAndChain(ctx = {}) {
  const id = 'str_greyharbor_quay_bollard_bench_and_chain';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'glass', 'iron', 'stone', 'thatch', 'timber',
  ];
  const g = makeStreetGrid(128, 108, 48, mats);
  const P = makeStreetPalettes();

  // --- Salt-Weathered Harbor Granite Quay Apron (y=0..1, chamfered ends) ---
  boxSafe(g, 8, 0, 8, 119, 1, 37, P.graniteXZ, 'stone');
  boxSafe(g, 4, 0, 12, 123, 1, 33, P.graniteXZ, 'stone');
  boxSafe(g, 6, 0, 10, 121, 1, 35, P.graniteDark, 'stone');
  // Subtle front quay timber curbing edge plank
  boxSafe(g, 10, 0, 36, 117, 1, 37, P.mahogDeep, 'timber');
  boxSafe(g, 10, 0, 36, 11, 1, 37, P.endgrainMahog, 'endgrain');
  boxSafe(g, 116, 0, 36, 117, 1, 37, P.endgrainMahog, 'endgrain');

  // --- Twin Heavy Cast-Iron Mooring Bollards Flanking the Bench ---
  drawMooringBollard(g, P, 12, 22, true);
  drawMooringBollard(g, P, 114, 22, false);

  // --- Weathered Mahogany Harbor Promenade Bench (x=30..81, z=14..33) ---
  // Heavy forged-iron scrollwork trestle legs bolted with brass plates
  for (const lx of [34, 76]) {
    boxSafe(g, lx, 2, 16, lx + 3, 5, 33, P.darkIron, 'iron');
    boxSafe(g, lx, 6, 18, lx + 3, 19, 31, P.darkIron, 'iron');
    boxSafe(g, lx, 14, 30, lx + 3, 17, 33, P.darkIronHi, 'iron');
    boxSafe(g, lx, 2, 32, lx + 3, 3, 33, P.tarnishedBrass, 'brass');
    // Curved iron armrest stanchions & mahogany armrest caps
    boxSafe(g, lx, 20, 28, lx + 3, 27, 31, P.darkIronHi, 'iron');
    boxSafe(g, lx, 26, 16, lx + 3, 27, 31, P.mahogXZ, 'timber');
    boxSafe(g, lx, 26, 32, lx + 3, 27, 33, P.endgrainMahog, 'endgrain');
  }
  // Outer mooring eye-stanchion rings welded squarely onto bench ends for chain swags
  boxSafe(g, 30, 18, 22, 33, 27, 25, P.darkIron, 'iron');
  stampEven2(g, 30, 26, 22, P.tarnishedBrass, 'brass');
  boxSafe(g, 80, 18, 22, 83, 27, 25, P.darkIron, 'iron');
  stampEven2(g, 82, 26, 22, P.tarnishedBrass, 'brass');

  // Under-seat iron cross-stretcher & scroll arches
  boxSafe(g, 36, 10, 24, 77, 11, 25, P.darkIron, 'iron');
  drawEvenArcXY(g, 46, 10, 24, 7, 7, 0, Math.PI, P.darkIronHi, 'iron', 18);
  drawEvenArcXY(g, 66, 10, 24, 7, 7, 0, Math.PI, P.darkIronHi, 'iron', 18);

  // Slatted weathered mahogany seat planks with pale endgrain end-cuts
  for (const [z0, z1, y0, y1, col] of [
    [16, 19, 18, 19, P.mahogXZ],
    [20, 23, 18, 19, P.mahogHi],
    [24, 27, 18, 19, P.mahogXZ],
    [28, 33, 18, 21, P.mahogHi],
  ]) {
    boxSafe(g, 32, y0, z0, 81, y1, z1, col, 'timber');
    if (z0 > 16) {
      boxSafe(g, 34, y0 - 1, z0 - 1, 79, y0 - 1, z0 - 1, P.mahogDeep, 'timber');
    }
    boxSafe(g, 30, y0, z0, 31, y1, z1, P.endgrainMahog, 'endgrain');
    boxSafe(g, 82, y0, z0, 83, y1, z1, P.endgrainMahog, 'endgrain');
  }
  // Curved mahogany backrest stiles & slatted timber courses (y=20..41, z=14..17)
  boxSafe(g, 34, 20, 14, 37, 41, 17, P.mahogDeep, 'timber');
  boxSafe(g, 76, 20, 14, 79, 41, 17, P.mahogDeep, 'timber');
  for (const [y0, y1, col] of [
    [24, 27, P.mahogXY],
    [30, 33, P.mahogHi],
    [36, 41, P.mahogXY],
  ]) {
    boxSafe(g, 36, y0, 14, 77, y1, 17, col, 'timber');
    // Iron rear vertical straps & brass ship-rivets
    for (const bx of [36, 56, 76]) {
      boxSafe(g, bx, y0 - 2, 14, bx + 1, y1, 15, P.darkIron, 'iron');
      boxSafe(g, bx, y0, 16, bx + 1, y0 + 1, 17, P.tarnishedBrass, 'brass');
    }
  }
  // Embossed tarnished-brass harbor anchor crest plaque on backrest crest rail
  boxSafe(g, 52, 36, 12, 61, 43, 19, P.tarnishedBrassDark, 'brass');
  boxSafe(g, 54, 38, 12, 59, 45, 19, P.tarnishedBrass, 'brass');
  // Carved raised anchor shank, crossbar & flared flukes visible from front & rear
  for (const az of [12, 18]) {
    boxSafe(g, 56, 38, az, 57, 43, az + 1, P.tarnishedBrassHi, 'brass');
    boxSafe(g, 54, 42, az, 59, 43, az + 1, P.tarnishedBrassHi, 'brass');
    boxSafe(g, 54, 38, az, 59, 39, az + 1, P.tarnishedBrassHi, 'brass');
  }
  stampEven2(g, 56, 44, 14, P.tarnishedBrassHi, 'brass');

  // --- Tall Pier-Lantern & Life-Ring Buoy Post (cx=88, cz=14) ---
  // Stepped granite quay socket block (bridged solidly to quay apron)
  boxSafe(g, 82, 2, 8, 95, 9, 21, P.graniteXY, 'ashlar');
  boxSafe(g, 84, 10, 10, 93, 11, 19, P.darkIron, 'iron');
  // Weathered chamfered timber piling post (y=12..95)
  boxSafe(g, 86, 12, 12, 91, 95, 17, P.mahogZY, 'timber');
  boxSafe(g, 84, 12, 14, 93, 95, 15, P.mahogXY, 'timber');
  // Heavy iron & tarnished-brass piling collar bands
  for (const ry of [20, 38, 74, 92]) {
    boxSafe(g, 84, ry, 12, 93, ry + 1, 17, P.darkIronHi, 'iron');
    boxSafe(g, 86, ry + 2, 12, 91, ry + 3, 17, P.tarnishedBrass, 'brass');
  }
  // Right chain eye-bracket projecting forward from post face to link right bollard chain!
  boxSafe(g, 88, 24, 18, 93, 27, 23, P.darkIron, 'iron');
  stampEven2(g, 92, 26, 22, P.tarnishedBrass, 'brass');
  // Pitched tarnished-brass rain-cap finial crowning the piling post
  boxSafe(g, 84, 96, 12, 93, 97, 17, P.tarnishedBrassDark, 'brass');
  boxSafe(g, 86, 98, 14, 91, 101, 15, P.tarnishedBrassHi, 'brass');
  stampEven2(g, 88, 102, 14, P.tarnishedBrassHi, 'brass');

  // --- Classic Symmetric Crimson-and-Cream Life-Ring Buoy Mounted on Post (+Z, zero gaps!) ---
  // Heavy brass saddle hanger bracket projecting post -> buoy top & bottom
  boxSafe(g, 86, 62, 18, 91, 67, 21, P.tarnishedBrass, 'brass');
  boxSafe(g, 86, 46, 18, 91, 49, 21, P.darkIron, 'iron');
  // Exact symmetric 2x2-aligned circular canvas torus (center 89, 57 -> dx, dy on even steps)
  for (let dy = -10; dy <= 10; dy += 2) {
    for (let dx = -10; dx <= 10; dx += 2) {
      const dist = Math.hypot(dx, dy);
      if (dist >= 5.2 && dist <= 10.6) {
        const bx = 88 + dx;
        const by = 56 + dy;
        const isCardinal = (dx === 0 && Math.abs(dy) >= 6) || (dy === 0 && Math.abs(dx) >= 6);
        const isDiagonal = Math.abs(dx) === Math.abs(dy);
        const col = isCardinal
          ? P.buoyCrimson
          : (isDiagonal ? P.buoyCream : ((Math.abs(dx) > Math.abs(dy)) ? P.buoyCream : P.buoyCrimson));
        boxSafe(g, bx, by, 20, bx + 1, by + 1, 21, col, 'fabric');
      }
    }
  }
  // Four crisp braided hemp grab-rope strap bands around the buoy cardinal points
  for (const [gx, gy] of [[88, 66], [88, 46], [78, 56], [98, 56]]) {
    boxSafe(g, gx, gy, 20, gx + 1, gy + 1, 21, P.hempRope, 'thatch');
  }
  // Tie rear of buoy cleanly back to post with brass saddle bar
  boxSafe(g, 88, 46, 18, 89, 65, 19, P.tarnishedBrassDark, 'brass');

  // --- Graceful Swan-Neck Iron Bracket & Glowing Brass Pier Lantern ---
  drawEvenTube(g, [
    [86, 90, 14],
    [80, 98, 16],
    [72, 102, 18],
    [64, 98, 20],
    [62, 92, 20],
  ], P.darkIron, 'iron');
  drawEvenTube(g, [
    [84, 78, 14],
    [78, 88, 16],
    [74, 98, 18],
  ], P.darkIronHi, 'iron');
  drawEvenArcXY(g, 79, 86, 16, 4, 4, 0, Math.PI * 1.4, P.tarnishedBrass, 'brass', 16);
  // Hanging chain & glowing tarnished-brass pier lantern
  drawEvenChainVertical(g, 62, 20, 91, 86, P.darkIron, P.darkIronHi, 'iron');
  drawPromenadeLantern(g, 62, 84, 20, {
    coreH: 8,
    half: 2,
    frameCol: P.tarnishedBrassDark,
    frameHi: P.tarnishedBrass,
    frameMat: 'brass',
    accentCol: P.tarnishedBrassHi,
    accentMat: 'brass',
    glowCol: P.seaBeaconGlow,
    glassCol: P.seaGlass,
  });

  // --- 6-Connected Draped Wrought-Iron Catenary Chain Swags ---
  // Left Quay Chain Swag: left bollard cleat lug [18, 26, 22] -> bench left ring [30, 26, 22]
  boxSafe(g, 18, 26, 22, 19, 27, 23, P.tarnishedBrass, 'brass');
  drawEvenCatenaryChain(g, [18, 26, 22], [30, 26, 22], 10, P.darkIron, P.steelLink, 'iron', 24);

  // Right Quay Chain Swag: post right bracket [92, 26, 22] -> right bollard cleat lug [108, 26, 22]
  boxSafe(g, 106, 26, 22, 109, 27, 23, P.tarnishedBrass, 'brass');
  drawEvenCatenaryChain(g, [92, 26, 22], [108, 26, 22], 11, P.darkIron, P.steelLink, 'iron', 26);

  // Rear Quay Edge Continuity Chain Swag tying bollards & post together behind bench
  boxSafe(g, 12, 24, 12, 13, 27, 17, P.darkIron, 'iron');
  boxSafe(g, 114, 24, 12, 115, 27, 17, P.darkIron, 'iron');
  drawEvenCatenaryChain(g, [12, 26, 12], [86, 26, 12], 6, P.darkIron, P.steelLink, 'iron', 42);
  drawEvenCatenaryChain(g, [92, 26, 12], [114, 26, 12], 7, P.darkIron, P.steelLink, 'iron', 24);

  return finishStreetProp(id, g, ctx);
}
