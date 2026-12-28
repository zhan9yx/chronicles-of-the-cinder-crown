/**
 * @file src/content/packs/props_civic/civic_street_benches_planters_and_arches/streetFurnitureA.js
 * Pure-JS 0.025m micro-voxel sculptors for cultural plaza benches, planters & arches 1-3:
 *   1. str_morningstar_marble_park_bench_and_lamp   [kingdom_morningstar, lighting]
 *   2. str_silverwoods_blossom_trellis_seat         [concord_emerald_bough, decor]
 *   3. str_copperanvil_bronze_planter_brazier_bench [commonwealth_copperanvil, lighting]
 *
 * Every asset is grounded at minY === 0, 6-connected with rawPruned === 0 at LOD0 & LOD1,
 * even-aligned for <=2% (target 0.00%) LOD drift, drawCalls <= 12, zero matte/fluids.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawEvenArcXY,
  drawEvenChainVertical,
  drawEvenColumn,
  drawEvenEllipsoid,
  drawEvenOctagonSlab,
  drawEvenTube,
  drawFlutedGardenUrn,
  drawPromenadeLantern,
  finishStreetProp,
  hash2,
  makeStreetGrid,
  makeStreetPalettes,
  stampEven2,
} from './streetCraftHelpers.js';

// Helper to plant a sculpted crimson/blush rose bush inside a garden urn soil bed
function plantUrnRoseBush(g, P, cx, soilY, cz, seedShift = 0) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  // Stems rising from soil bed
  drawEvenColumn(g, bx, soilY, soilY + 8, bz, P.leafDeep, 'foliage');
  drawEvenTube(g, [[bx, soilY + 2, bz], [bx - 4, soilY + 10, bz + 2]], P.leafDeep, 'foliage');
  drawEvenTube(g, [[bx, soilY + 2, bz], [bx + 4, soilY + 10, bz - 2]], P.leafDeep, 'foliage');
  drawEvenTube(g, [[bx, soilY + 4, bz], [bx + 2, soilY + 12, bz + 4]], P.leafDeep, 'foliage');

  // Layered lush emerald rose foliage dome
  drawEvenEllipsoid(g, bx, soilY + 7, bz, 7, 4, 7, P.leafDeep, 'foliage');
  drawEvenEllipsoid(g, bx, soilY + 10, bz, 6, 4, 6, P.leafMid, 'foliage');
  drawEvenEllipsoid(g, bx - 2, soilY + 12, bz + 2, 4, 3, 4, P.leafBright, 'foliage');
  drawEvenEllipsoid(g, bx + 2, soilY + 11, bz - 2, 4, 3, 4, P.leafMid, 'foliage');

  // Sculpted fuller crimson & blush-pink rose blossoms placed around 360 silhouette
  const roses = [
    [bx, soilY + 14 + seedShift, bz, P.roseCrimson],
    [bx - 2, soilY + 14, bz + 2, P.roseBlush],
    [bx - 6, soilY + 10, bz + 2, P.roseBlush],
    [bx + 6, soilY + 10, bz - 2, P.roseCrimson],
    [bx - 2, soilY + 10, bz + 6, P.roseCrimson],
    [bx + 2, soilY + 10, bz + 6, P.roseBlush],
    [bx + 4, soilY + 12, bz + 4, P.roseBlush],
    [bx - 4, soilY + 12, bz - 4, P.roseBlush],
    [bx + 2, soilY + 10, bz - 6, P.roseCrimson],
    [bx - 4, soilY + 8, bz + 4, P.roseWhite],
    [bx + 6, soilY + 12, bz + 2, P.roseCrimson],
  ];
  for (const [rx, ry, rz, col] of roses) {
    stampEven2(g, rx, ry, rz, col, 'foliage');
  }
  // Trailing ivy tendrils draping cleanly over front/outer urn lip (6-connected)
  const dir = seedShift === 0 ? -1 : 1;
  drawEvenTube(g, [
    [bx + dir * 2, soilY + 4, bz + 4],
    [bx + dir * 2, soilY + 4, bz + 8],
    [bx + dir * 2, soilY + 2, bz + 10],
    [bx + dir * 4, soilY - 2, bz + 10],
    [bx + dir * 4, soilY - 6, bz + 10],
  ], P.leafBright, 'foliage');
  stampEven2(g, bx + dir * 4, soilY - 4, bz + 10, P.roseBlush, 'foliage');
}

// ============================================================================
// 1. str_morningstar_marble_park_bench_and_lamp (kingdom_morningstar)
//    Carved cream-limestone and dark-oak scrolled park bench flanked by twin
//    terracotta rose-planter urns and a tall wrought-iron scrolled promenade
//    gas-lantern glowing warm amber-gold.
// ============================================================================
export function buildMorningstarMarbleParkBenchAndLamp(ctx = {}) {
  const id = 'str_morningstar_marble_park_bench_and_lamp';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'foliage',
    'glass', 'iron', 'soil', 'stone', 'tile', 'timber',
  ];
  const g = makeStreetGrid(112, 120, 48, mats);
  const P = makeStreetPalettes();

  // --- Dressed Cream-Limestone Promenade Curb Apron (y=0..1, chamfered ends) ---
  boxSafe(g, 8, 0, 10, 103, 1, 39, P.limeXZ, 'stone');
  boxSafe(g, 4, 0, 14, 107, 1, 35, P.limeXZ, 'stone');
  boxSafe(g, 6, 0, 12, 105, 1, 37, P.limeXZ, 'stone');
  // Subtle perimeter curb border trim
  boxSafe(g, 10, 0, 38, 101, 1, 39, P.limeBase, 'ashlar');
  boxSafe(g, 10, 0, 10, 101, 1, 11, P.limeBase, 'ashlar');
  // Rear lamp plinth apron extension
  boxSafe(g, 74, 0, 2, 89, 1, 13, P.limeBase, 'stone');

  // --- Twin Terracotta Rose-Planter Urns Flanking the Bench ---
  // Left Urn pedestal + fluted urn + rosebush (cx=14, cz=24)
  drawEvenOctagonSlab(g, 14, 2, 3, 24, 9, 9, P.limeXY, 'ashlar');
  drawEvenOctagonSlab(g, 14, 4, 5, 24, 7, 7, P.limeCarve, 'ashlar');
  const soilL = drawFlutedGardenUrn(g, 14, 6, 24, {
    bodyCol: P.terraXY,
    rimCol: P.terraRim,
    shadeCol: P.terraShade,
    matKey: 'tile',
    soilCol: P.richSoil,
  });
  plantUrnRoseBush(g, P, 14, soilL, 24, 0);

  // Right Urn pedestal + fluted urn + rosebush (cx=96, cz=26)
  drawEvenOctagonSlab(g, 96, 2, 3, 26, 9, 9, P.limeXY, 'ashlar');
  drawEvenOctagonSlab(g, 96, 4, 5, 26, 7, 7, P.limeCarve, 'ashlar');
  const soilR = drawFlutedGardenUrn(g, 96, 6, 26, {
    bodyCol: P.terraXY,
    rimCol: P.terraRim,
    shadeCol: P.terraShade,
    matKey: 'tile',
    soilCol: P.richSoil,
  });
  plantUrnRoseBush(g, P, 96, soilR, 26, 2);

  // --- Carved Cream-Limestone & Dark-Oak Scrolled Park Bench (x=28..79, z=16..37) ---
  // Left & Right carved limestone lyre/scroll cheek supports
  for (const lx of [30, 74]) {
    // Flared base paw plinth
    boxSafe(g, lx, 2, 16, lx + 5, 5, 37, P.limeBase, 'ashlar');
    boxSafe(g, lx, 6, 18, lx + 5, 13, 33, P.limeZY, 'ashlar');
    boxSafe(g, lx, 14, 18, lx + 5, 19, 35, P.limeXY, 'ashlar');
    // Carved front scroll volute & brass rosette boss
    boxSafe(g, lx, 12, 34, lx + 5, 15, 37, P.limeCarve, 'ashlar');
    boxSafe(g, lx + 2, 14, 36, lx + 3, 15, 37, P.brass, 'brass');
    // Carved side relief moldings & lower brass stud
    const sideX = lx === 30 ? lx - 2 : lx + 6;
    boxSafe(g, sideX, 8, 22, sideX + 1, 15, 29, P.limeCarve, 'ashlar');
    boxSafe(g, sideX, 10, 24, sideX + 1, 13, 27, P.brassDark, 'brass');
    // Front curved armrest support stanchion & brass scroll knuckle
    boxSafe(g, lx, 20, 30, lx + 5, 25, 33, P.limeXY, 'ashlar');
    boxSafe(g, lx, 24, 32, lx + 5, 27, 35, P.brassBright, 'brass');
    // Dark-oak sculpted armrest cap curving smoothly to rear stile
    boxSafe(g, lx, 26, 18, lx + 5, 27, 33, P.darkOakXZ, 'timber');
    boxSafe(g, lx, 26, 34, lx + 5, 27, 35, P.endgrainOak, 'endgrain');
    // Gently reclined carved limestone rear backrest stile
    boxSafe(g, lx, 20, 16, lx + 5, 31, 19, P.limeZY, 'ashlar');
    boxSafe(g, lx, 32, 14, lx + 5, 45, 19, P.limeXY, 'ashlar');
    // Carved stile crown finial cap
    boxSafe(g, lx, 46, 14, lx + 5, 47, 19, P.limeXZ, 'ashlar');
    stampEven2(g, lx + 2, 48, 16, P.brassBright, 'brass');
  }

  // Central limestone support trestle + wrought-iron arched under-seat bracing
  boxSafe(g, 52, 2, 20, 57, 5, 31, P.limeBase, 'ashlar');
  boxSafe(g, 52, 6, 22, 57, 17, 29, P.limeXY, 'ashlar');
  boxSafe(g, 36, 10, 24, 73, 11, 25, P.darkIron, 'iron');
  drawEvenArcXY(g, 44, 10, 24, 7, 7, 0, Math.PI, P.darkIronHi, 'iron', 20);
  drawEvenArcXY(g, 65, 10, 24, 7, 7, 0, Math.PI, P.darkIronHi, 'iron', 20);

  // Dark-oak slatted ergonomic bench seat (4 distinct plank courses + endgrain ends)
  const seatSlats = [
    [18, 21, 18, 19, P.darkOakXZ],
    [22, 25, 18, 19, P.darkOakHi],
    [26, 29, 18, 19, P.darkOakXZ],
    [30, 35, 18, 21, P.darkOakHi], // rounded bullnose front lip
  ];
  for (const [z0, z1, y0, y1, col] of seatSlats) {
    boxSafe(g, 30, y0, z0, 79, y1, z1, col, 'timber');
    // Dark seam reveal shadows on outer ends
    if (z0 > 18) {
      boxSafe(g, 32, y0 - 1, z0 - 1, 77, y0 - 1, z0 - 1, P.darkOakDeep, 'timber');
    }
    // Endgrain end-cuts visible past cheek supports
    boxSafe(g, 28, y0, z0, 29, y1, z1, P.endgrainOak, 'endgrain');
    boxSafe(g, 80, y0, z0, 81, y1, z1, P.endgrainOak, 'endgrain');
  }
  // Brass seat-rivet tie studs across the bench rails
  for (const rx of [32, 54, 76]) {
    boxSafe(g, rx, 20, 34, rx + 1, 21, 35, P.brass, 'brass');
  }

  // Lower wrought-iron decorative scroll band behind seat (y=20..27, z=16..17)
  boxSafe(g, 36, 20, 16, 73, 21, 17, P.darkIron, 'iron');
  for (let sx = 40; sx <= 68; sx += 8) {
    drawEvenArcXY(g, sx, 22, 16, 3, 3, 0, Math.PI, P.darkIronHi, 'iron', 14);
  }
  boxSafe(g, 36, 26, 16, 73, 27, 17, P.darkIron, 'iron');

  // Gently reclined dark-oak slatted backrest (y=28..45, z=14..17)
  for (const [y0, y1, col] of [
    [28, 31, P.darkOakXY],
    [34, 37, P.darkOakHi],
    [40, 43, P.darkOakXY],
  ]) {
    boxSafe(g, 36, y0, 14, 73, y1, 17, col, 'timber');
    // Wrought-iron strap rails linking slats vertically on rear & front
    for (const bx of [36, 54, 72]) {
      boxSafe(g, bx, y0, 14, bx + 1, y1 + 1, 15, P.darkIron, 'iron');
      boxSafe(g, bx, y0, 16, bx + 1, y1 + 1, 17, P.darkIronHi, 'iron');
    }
  }
  // Arched carved dark-oak & limestone crest rail
  boxSafe(g, 36, 44, 14, 73, 47, 17, P.darkOakDeep, 'timber');
  boxSafe(g, 42, 48, 14, 67, 49, 17, P.limeXY, 'ashlar');
  boxSafe(g, 48, 50, 14, 61, 51, 17, P.limeXZ, 'ashlar');
  // Golden Morningstar sunburst brass crest medallion framed by dark-brass shadow relief
  boxSafe(g, 48, 48, 14, 61, 51, 17, P.brassDark, 'brass');
  boxSafe(g, 50, 48, 12, 59, 53, 19, P.brass, 'brass');
  boxSafe(g, 52, 50, 12, 57, 55, 19, P.brassBright, 'brass');
  // Recessed center iron shield gem & sunburst crown tip
  boxSafe(g, 54, 50, 12, 55, 51, 13, P.darkIron, 'iron');
  boxSafe(g, 54, 50, 18, 55, 51, 19, P.darkIron, 'iron');
  boxSafe(g, 54, 56, 14, 55, 57, 17, P.brassBright, 'brass');

  // --- Tall Wrought-Iron Scrolled Promenade Gas-Lantern (base cx=82, cz=8) ---
  // Stepped dressed limestone & cast-iron lamp pedestal
  drawEvenOctagonSlab(g, 82, 2, 7, 8, 7, 7, P.limeXY, 'ashlar');
  drawEvenOctagonSlab(g, 82, 8, 11, 8, 6, 6, P.limeCarve, 'ashlar');
  drawEvenOctagonSlab(g, 82, 12, 17, 8, 5, 5, P.darkIron, 'iron');
  drawEvenOctagonSlab(g, 82, 18, 25, 8, 4, 4, P.darkIronHi, 'iron');
  // Fluted tapering cast-iron lamp shaft (y=26..93)
  boxSafe(g, 80, 26, 6, 85, 93, 11, P.darkIron, 'iron');
  boxSafe(g, 82, 26, 6, 83, 93, 11, P.darkIronHi, 'iron');
  boxSafe(g, 80, 26, 8, 85, 93, 9, P.darkIronHi, 'iron');
  // Decorative cast-iron & brass collar rings along post
  for (const ry of [34, 56, 78, 92]) {
    boxSafe(g, 78, ry, 4, 87, ry + 1, 13, P.darkIronHi, 'iron');
    boxSafe(g, 80, ry + 2, 6, 85, ry + 3, 11, P.brass, 'brass');
  }
  // Ornate main-post brass spire finial crowning the post (y=94..107)
  boxSafe(g, 80, 94, 6, 85, 97, 11, P.darkIron, 'iron');
  boxSafe(g, 82, 98, 8, 83, 105, 9, P.brassBright, 'brass');
  stampEven2(g, 82, 106, 8, P.brassBright, 'brass');

  // Sweeping wrought-iron shepherd's-crook lantern arm arching gracefully over the bench
  drawEvenTube(g, [
    [82, 90, 8],
    [80, 98, 10],
    [76, 106, 12],
    [70, 112, 16],
    [64, 112, 18],
    [58, 108, 20],
    [56, 102, 20],
  ], P.darkIron, 'iron');
  // Scrolled wrought-iron support bracket welding arm cleanly back into column
  drawEvenTube(g, [
    [80, 74, 8],
    [76, 82, 8],
    [72, 90, 12],
    [68, 98, 14],
    [70, 108, 16],
  ], P.darkIronHi, 'iron');
  drawEvenArcXY(g, 76, 86, 8, 4, 4, 0, Math.PI * 1.4, P.brass, 'brass', 18);
  boxSafe(g, 78, 86, 8, 81, 87, 9, P.brass, 'brass');
  // Counter-balance rear scroll volute (+X side of post for elegant balanced silhouette)
  drawEvenArcXY(g, 90, 88, 8, 5, 5, -Math.PI * 0.6, Math.PI * 0.85, P.darkIronHi, 'iron', 20);
  boxSafe(g, 86, 88, 8, 89, 89, 9, P.brass, 'brass');

  // Hanging chain & glowing hexagonal brass promenade gas-lantern
  drawEvenChainVertical(g, 56, 20, 101, 96, P.darkIron, P.darkIronHi, 'iron');
  drawPromenadeLantern(g, 56, 94, 20, {
    coreH: 8,
    half: 2,
    frameCol: P.darkIron,
    frameHi: P.darkIronHi,
    frameMat: 'iron',
    accentCol: P.brassBright,
    accentMat: 'brass',
    glowCol: P.amberGlowCore,
    glassCol: P.amberGlass,
  });

  return finishStreetProp(id, g, ctx);
}

// ============================================================================
// 2. str_silverwoods_blossom_trellis_seat (concord_emerald_bough)
//    Curved pale-birch living-bough garden arbor framing a mossy wooden loveseat
//    bench draped with pink-and-white climbing woodland roses and tiny glowing
//    jade firefly buds.
// ============================================================================
export function buildSilverwoodsBlossomTrellisSeat(ctx = {}) {
  const id = 'str_silverwoods_blossom_trellis_seat';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain',
    'foliage', 'glass', 'soil', 'stone', 'timber',
  ];
  const g = makeStreetGrid(104, 114, 52, mats);
  const P = makeStreetPalettes();

  // --- Soft Mossy Woodland Stepping-Stone Patio Base (y=0..1) ---
  boxSafe(g, 10, 0, 10, 93, 1, 41, P.gardenStoneXZ, 'stone');
  boxSafe(g, 6, 0, 14, 97, 1, 37, P.gardenStoneXZ, 'stone');
  boxSafe(g, 8, 0, 12, 95, 1, 39, P.gardenStoneXY, 'ashlar');
  // Rich mossy soil borders around both birch arbor root zones
  drawEvenOctagonSlab(g, 16, 2, 3, 25, 9, 13, P.richSoil, 'soil');
  drawEvenOctagonSlab(g, 86, 2, 3, 25, 9, 13, P.richSoil, 'soil');
  // Velvet moss cushions creeping over patio edge stones
  for (const [mx, mz, rx, rz] of [
    [14, 15, 5, 3], [88, 15, 5, 3], [14, 35, 5, 3], [88, 35, 5, 3],
    [32, 39, 4, 2], [70, 39, 4, 2], [50, 11, 5, 2],
  ]) {
    drawEvenEllipsoid(g, mx, 2, mz, rx, 1, rz, P.mossVelvet, 'foliage');
  }

  // --- Twin Curved Pale-Birch Living-Bough Arbor Pillars & Ladder Trellis ---
  for (const side of [-1, 1]) {
    const px = side < 0 ? 14 : 86;
    // Root-flared anchor bases entering soil bed firmly
    boxSafe(g, px - 2, 2, 16, px + 3, 7, 21, P.birchXY, 'timber');
    boxSafe(g, px - 2, 2, 30, px + 3, 7, 35, P.birchXY, 'timber');
    // Vertical paired pale-birch living trunks (front z=30..33 & rear z=18..21)
    boxSafe(g, px, 6, 18, px + 3, 63, 21, P.birchZY, 'timber');
    boxSafe(g, px, 6, 30, px + 3, 63, 33, P.birchZY, 'timber');
    // Subtle dark birch lenticel knots on side faces
    boxSafe(g, px, 18, 18, px + 3, 19, 21, P.birchXY, 'timber');
    // Open side trellis cross-bars joining front & rear birch trunks
    for (const ty of [18, 32, 46, 60]) {
      boxSafe(g, px, ty, 20, px + 1, ty + 1, 31, P.birchSeatXY, 'timber');
    }
    // Delicate diagonal woodland diamond lattice inside middle trellis bays
    drawEvenTube(g, [[px, 18, 22], [px, 32, 28]], P.birchSeatDark, 'timber');
    drawEvenTube(g, [[px, 18, 28], [px, 32, 22]], P.birchSeatDark, 'timber');
    drawEvenTube(g, [[px, 32, 22], [px, 46, 28]], P.birchSeatDark, 'timber');
    drawEvenTube(g, [[px, 32, 28], [px, 46, 22]], P.birchSeatDark, 'timber');
    drawEvenTube(g, [[px, 46, 22], [px, 60, 28]], P.birchSeatDark, 'timber');
    drawEvenTube(g, [[px, 46, 28], [px, 60, 22]], P.birchSeatDark, 'timber');

    // Graceful sweeping curved living-bough arch ribs rising to apex (50, 102)
    for (const az of [18, 30]) {
      drawEvenTube(g, [
        [px, 62, az],
        [px + (side < 0 ? 4 : -4), 74, az],
        [px + (side < 0 ? 12 : -12), 86, az],
        [px + (side < 0 ? 22 : -22), 96, az],
        [50 - side * 6, 102, az],
        [50, 104, az],
      ], P.birchXY, 'timber');
    }
    // Smooth inner arch brace framing the loveseat silhouette symmetrically
    for (const az of [18, 30]) {
      drawEvenTube(g, [
        [px + (side < 0 ? 2 : -2), 56, az],
        [px + (side < 0 ? 10 : -10), 70, az],
        [px + (side < 0 ? 18 : -18), 82, az],
        [px + (side < 0 ? 24 : -24), 94, az],
      ], P.birchSeatXY, 'timber');
    }
  }
  // Overhead airy birch arbor purlin ribs tying front & rear arches together
  for (const [rx, ry] of [
    [16, 68], [24, 82], [36, 94], [50, 104], [64, 94], [76, 82], [84, 68],
  ]) {
    boxSafe(g, rx, ry, 18, rx + 1, ry + 1, 31, P.birchSeatXY, 'timber');
    if (rx === 50) {
      boxSafe(g, 48, 104, 18, 53, 105, 31, P.birchXY, 'timber');
      // Subtle brass bough-binding rings crowning apex
      boxSafe(g, 48, 102, 18, 53, 105, 19, P.brass, 'brass');
      boxSafe(g, 48, 102, 30, 53, 105, 31, P.brass, 'brass');
    }
  }

  // --- Mossy Wooden Loveseat Bench Nestled Beneath Arbor (x=24..77, z=16..35) ---
  // Carved pale-root legs & heartwood joints
  for (const lx of [26, 72]) {
    boxSafe(g, lx, 2, 18, lx + 3, 19, 21, P.birchSeatDark, 'timber');
    boxSafe(g, lx, 2, 30, lx + 3, 19, 33, P.birchSeatDark, 'timber');
    boxSafe(g, lx, 6, 20, lx + 3, 7, 31, P.birchSeatXY, 'timber');
    // Armrest upright & curved mossy wooden arm
    boxSafe(g, lx, 20, 30, lx + 3, 27, 33, P.birchSeatXY, 'timber');
    boxSafe(g, lx, 26, 18, lx + 3, 27, 33, P.birchSeatXZ, 'timber');
    boxSafe(g, lx, 26, 34, lx + 3, 27, 35, P.endgrainBirch, 'endgrain');
    // Plush moss tuft clinging to outer armrest knee
    stampEven2(g, lx + (lx === 26 ? -2 : 4), 18, 30, P.mossVelvet, 'foliage');
    stampEven2(g, lx, 28, 22, P.mossVelvet, 'foliage');
  }
  // Under-seat rail & center root leg brace
  boxSafe(g, 28, 14, 24, 73, 17, 27, P.birchSeatDark, 'timber');
  boxSafe(g, 48, 2, 24, 53, 15, 27, P.birchSeatDark, 'timber');
  // Slatted weathered mossy wood loveseat deck
  for (const [z0, z1, y0, y1] of [
    [18, 21, 18, 19],
    [22, 25, 18, 19],
    [26, 29, 18, 19],
    [30, 35, 18, 21],
  ]) {
    boxSafe(g, 26, y0, z0, 75, y1, z1, P.birchSeatXZ, 'timber');
    boxSafe(g, 24, y0, z0, 25, y1, z1, P.endgrainBirch, 'endgrain');
    boxSafe(g, 76, y0, z0, 77, y1, z1, P.endgrainBirch, 'endgrain');
  }
  // Moss cushions nestled along rear seat corner seams (seat center stays welcoming!)
  stampEven2(g, 28, 20, 20, P.mossVelvet, 'foliage');
  stampEven2(g, 70, 20, 20, P.mossVelvet, 'foliage');
  // Graceful arched woodland backrest with open leaf-vein radiating birch ribs (clean pale ashwood, zero dark knots)
  drawEvenTube(g, [
    [26, 20, 18], [26, 34, 16], [30, 40, 16],
    [40, 46, 16], [50, 48, 16], [60, 46, 16],
    [70, 40, 16], [74, 34, 16], [74, 20, 18],
  ], P.birchSeatXZ, 'timber');
  // Lower horizontal seat-back rail
  boxSafe(g, 28, 22, 16, 73, 23, 17, P.birchSeatDark, 'timber');
  // Radiating fan backrest ribs (visible front & rear!)
  for (const [tx, ty] of [
    [34, 42], [42, 46], [50, 48], [58, 46], [66, 42],
  ]) {
    drawEvenTube(g, [[50, 22, 16], [Math.round((50 + tx) * 0.5), 34, 16], [tx, ty, 16]], P.birchSeatXY, 'timber');
  }
  stampEven2(g, 50, 22, 16, P.brass, 'brass');
  stampEven2(g, 50, 48, 16, P.mossVelvet, 'foliage');

  // --- Climbing Woodland Rose Vines, Blossoms & Lush Canopy Drape ---
  // Helical vines climbing both front-side arbor pillars up into canopy
  for (const side of [-1, 1]) {
    const cx = side < 0 ? 15 : 87;
    const vinePts = [];
    for (let i = 0; i <= 18; i += 1) {
      const t = i / 18;
      const a = t * Math.PI * 3.5 * side;
      vinePts.push([
        cx + Math.cos(a) * 3.2,
        6 + t * 58,
        31.5 + Math.sin(a) * 3.2,
      ]);
    }
    drawEvenTube(g, vinePts, P.leafDeep, 'foliage');
    for (let i = 2; i < vinePts.length; i += 3) {
      const [vx, vy, vz] = vinePts[i];
      drawEvenEllipsoid(g, vx, vy, vz, 3, 2, 3, i % 2 === 0 ? P.leafMid : P.leafBright, 'foliage');
      if (i % 6 === 2) {
        stampEven2(g, vx + side * 2, vy + 2, vz + 2, i % 12 === 2 ? P.roseBlush : P.roseWhite, 'foliage');
      }
    }
  }

  // Lush canopy garland of emerald leaves draped across the curved birch arch crown
  const archNodes = [
    [14, 66, 26, 6, 4, 8], [20, 78, 24, 6, 4, 9], [30, 90, 24, 7, 4, 9],
    [40, 98, 24, 7, 4, 9], [50, 106, 24, 8, 5, 10], [60, 98, 24, 7, 4, 9],
    [70, 90, 24, 7, 4, 9], [80, 78, 24, 6, 4, 9], [86, 66, 26, 6, 4, 8],
  ];
  for (let i = 0; i < archNodes.length; i += 1) {
    const [ax, ay, az, rx, ry, rz] = archNodes[i];
    drawEvenEllipsoid(g, ax, ay, az, rx, ry, rz, i % 2 === 0 ? P.leafMid : P.leafDeep, 'foliage');
    drawEvenEllipsoid(g, ax, ay + 2, az + (i % 2 === 0 ? 2 : -2), rx - 2, 2, rz - 2, P.leafBright, 'foliage');
  }

  // Generous sprays of pink-and-white climbing woodland roses across front, rear & crown!
  const roseClusters = [
    // Front (+Z) cascading floral arch garland
    [14, 68, 32, P.roseBlush], [16, 66, 32, P.roseWhite], [20, 78, 32, P.roseBlush],
    [22, 82, 32, P.roseWhite], [28, 90, 32, P.roseBlush], [30, 92, 32, P.roseCrimson],
    [38, 98, 32, P.roseWhite], [40, 100, 32, P.roseBlush], [46, 106, 32, P.roseBlush],
    [50, 108, 32, P.roseWhite], [54, 106, 32, P.roseBlush], [60, 100, 32, P.roseWhite],
    [62, 98, 32, P.roseBlush], [70, 92, 32, P.roseWhite], [72, 90, 32, P.roseBlush],
    [78, 82, 32, P.roseBlush], [80, 78, 32, P.roseWhite], [84, 70, 32, P.roseWhite],
    [86, 66, 32, P.roseBlush],
    // Rear (-Z) lush woodland blossom clusters
    [16, 70, 16, P.roseWhite], [24, 82, 16, P.roseBlush], [32, 92, 16, P.roseBlush],
    [42, 100, 16, P.roseWhite], [50, 106, 16, P.roseBlush], [58, 100, 16, P.roseWhite],
    [68, 92, 16, P.roseBlush], [78, 80, 16, P.roseWhite], [84, 70, 16, P.roseBlush],
    // Crown top blossoms
    [46, 110, 24, P.roseWhite], [52, 110, 24, P.roseBlush], [48, 108, 28, P.roseCrimson],
    [56, 106, 20, P.roseWhite],
  ];
  for (let i = 0; i < roseClusters.length; i += 1) {
    const [rx, ry, rz, col] = roseClusters[i];
    stampEven2(g, rx, ry, rz, col, 'foliage');
    if (i % 5 === 0) {
      stampEven2(g, rx, ry + 2, rz, P.roseGoldHeart, 'foliage');
    }
  }

  // --- Tiny Glowing Jade Firefly Buds Hanging From Arbor Eaves (6-connected!) ---
  const fireflyBuds = [
    [22, 76, 30, 68],
    [34, 88, 30, 78],
    [46, 100, 26, 88],
    [56, 98, 22, 86],
    [68, 88, 30, 78],
    [78, 76, 30, 68],
  ];
  for (const [fx, topY, fz, budY] of fireflyBuds) {
    // Delicate green vine stem hanging from arch directly down to bud calyx
    drawEvenColumn(g, fx, budY + 4, topY, fz, P.leafDeep, 'foliage');
    stampEven2(g, fx, budY + 2, fz, P.dewGlass, 'glass');
    // Luminous jade teardrop core (even-aligned 2x2x2 guaranteed to survive LOD1!)
    stampEven2(g, fx, budY, fz, P.jadeFireflyGlow, 'emissive_rune');
  }

  return finishStreetProp(id, g, ctx);
}

// Helper to draw a sculpted asymmetric alpine pine bonsai shrub
function drawAlpinePineBonsai(g, P, rootX, soilY, rootZ, variant = 'primary') {
  if (variant === 'primary') {
    // Sturdy gnarled windswept cinnamon-bark trunk with thick anchored root flare buttress
    boxSafe(g, rootX - 2, soilY - 2, rootZ - 2, rootX + 3, soilY + 3, rootZ + 3, P.bonsaiBarkDark, 'timber');
    drawEvenTube(g, [
      [rootX - 4, soilY, rootZ], [rootX, soilY + 2, rootZ],
    ], P.bonsaiBarkDark, 'timber');
    drawEvenTube(g, [
      [rootX + 4, soilY, rootZ + 2], [rootX, soilY + 2, rootZ],
    ], P.bonsaiBarkDark, 'timber');
    drawEvenTube(g, [
      [rootX, soilY, rootZ],
      [rootX - 2, soilY + 6, rootZ],
      [rootX + 2, soilY + 12, rootZ - 2],
      [rootX + 4, soilY + 18, rootZ],
      [rootX, soilY + 24, rootZ],
      [rootX - 2, soilY + 30, rootZ],
    ], P.bonsaiBark, 'timber');
    // Lateral branches anchoring all 3 cloud pads cleanly
    drawEvenTube(g, [[rootX + 2, soilY + 12, rootZ - 2], [rootX + 10, soilY + 16, rootZ - 2]], P.bonsaiBarkDark, 'timber');
    drawEvenTube(g, [[rootX + 2, soilY + 20, rootZ], [rootX - 8, soilY + 22, rootZ + 2]], P.bonsaiBarkDark, 'timber');
    // 3 sculpted highland pine needle cloud pads (deep underside -> frost-tip crown)
    const pads = [
      [rootX + 10, soilY + 18, rootZ - 2, 7, 3, 6],
      [rootX - 8, soilY + 24, rootZ + 2, 7, 3, 6],
      [rootX, soilY + 32, rootZ, 8, 4, 7],
    ];
    for (const [px, py, pz, rx, ry, rz] of pads) {
      drawEvenEllipsoid(g, px, py - 1, pz, rx, ry - 1, rz, P.pineDeep, 'foliage');
      drawEvenEllipsoid(g, px, py + 1, pz, rx - 1, ry - 1, rz - 1, P.pineMid, 'foliage');
      drawEvenEllipsoid(g, px, py + 3, pz, rx - 3, 1, rz - 3, P.pineFrost, 'foliage');
    }
  } else {
    // Cascading companion dwarf pine bonsai leaning cleanly over front-right bronze lip
    drawEvenTube(g, [
      [rootX, soilY, rootZ],
      [rootX + 2, soilY + 6, rootZ + 2],
      [rootX + 6, soilY + 10, rootZ + 6],
      [rootX + 8, soilY + 8, rootZ + 8],
    ], P.bonsaiBark, 'timber');
    drawEvenEllipsoid(g, rootX + 4, soilY + 12, rootZ + 4, 5, 2, 5, P.pineDeep, 'foliage');
    drawEvenEllipsoid(g, rootX + 4, soilY + 14, rootZ + 4, 4, 2, 4, P.pineFrost, 'foliage');
    drawEvenEllipsoid(g, rootX + 8, soilY + 8, rootZ + 8, 4, 2, 4, P.pineMid, 'foliage');
  }
}

// ============================================================================
// 3. str_copperanvil_bronze_planter_brazier_bench (commonwealth_copperanvil)
//    Heavy riveted basalt-and-bronze dwarven boulevard planter box cradling
//    sculpted alpine pine bonsai shrubs alongside an iron-strapped stone bench
//    and glowing amber rune-brazier post.
// ============================================================================
export function buildCopperanvilBronzePlanterBrazierBench(ctx = {}) {
  const id = 'str_copperanvil_bronze_planter_brazier_bench';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'foliage',
    'forged_metal', 'iron', 'soil', 'stone', 'timber',
  ];
  const g = makeStreetGrid(112, 104, 48, mats);
  const P = makeStreetPalettes();

  // --- Dressed Basalt Boulevard Apron Slab (y=0..1, chamfered dwarven corners) ---
  boxSafe(g, 8, 0, 8, 103, 1, 39, P.basaltXZ, 'stone');
  boxSafe(g, 4, 0, 12, 107, 1, 35, P.basaltXZ, 'stone');
  boxSafe(g, 6, 0, 10, 105, 1, 37, P.basaltDeep, 'stone');
  // Bronze corner anchor gussets on slab corners
  for (const [cx, cz] of [[6, 10], [104, 10], [6, 36], [104, 36]]) {
    stampEven2(g, cx, 0, cz, P.bronzeDark, 'brass');
  }

  // --- Heavy Riveted Basalt-and-Bronze Dwarven Planter Box (x=6..41, z=10..37) ---
  boxSafe(g, 6, 2, 10, 41, 5, 37, P.basaltDeep, 'stone');
  boxSafe(g, 8, 6, 12, 39, 23, 35, P.basaltXY, 'ashlar');
  boxSafe(g, 8, 6, 12, 39, 23, 13, P.basaltXY, 'ashlar');
  boxSafe(g, 8, 6, 34, 39, 23, 35, P.basaltXY, 'ashlar');
  boxSafe(g, 8, 6, 14, 9, 23, 33, P.basaltZY, 'ashlar');
  boxSafe(g, 38, 6, 14, 39, 23, 33, P.basaltZY, 'ashlar');
  // Forged-iron vertical corner angle straps with raised brass dome rivets
  for (const sx of [6, 40]) {
    for (const sz of [10, 36]) {
      boxSafe(g, sx, 2, sz, sx + 1, 25, sz + 1, P.darkIron, 'iron');
      for (const ry of [6, 12, 18]) {
        const rx = sx === 6 ? sx : sx + 1;
        boxSafe(g, rx, ry, sz, rx, ry + 1, sz + 1, P.bronzeBright, 'brass');
      }
    }
  }
  // Recessed geometric dwarven bronze key-fret panel reliefs on front & rear
  for (const pz of [36, 10]) {
    boxSafe(g, 12, 10, pz, 35, 19, pz + 1, P.bronzeDark, 'brass');
    boxSafe(g, 14, 12, pz, 33, 17, pz + 1, P.basaltLight, 'ashlar');
    // Dwarven interlocking diamond-anvil bronze emblem
    boxSafe(g, 18, 14, pz, 29, 15, pz + 1, P.bronzeBright, 'brass');
    boxSafe(g, 22, 12, pz, 25, 17, pz + 1, P.bronzeBright, 'brass');
  }
  // Side face bronze relief on exposed -X flank
  boxSafe(g, 6, 10, 16, 7, 19, 31, P.bronzeDark, 'brass');
  boxSafe(g, 6, 12, 18, 7, 17, 29, P.basaltLight, 'ashlar');
  boxSafe(g, 6, 14, 22, 7, 15, 25, P.bronzeBright, 'brass');
  // Thick overhanging riveted cast-bronze rim cap (y=24..27)
  boxSafe(g, 6, 24, 10, 41, 27, 37, P.bronze, 'brass');
  boxSafe(g, 6, 26, 10, 41, 27, 37, P.bronzeBright, 'brass');
  // Hollow planter basin & dark alpine soil bed
  clearBoxSafe(g, 10, 24, 14, 37, 27, 33);
  boxSafe(g, 10, 22, 14, 37, 25, 33, P.richSoil, 'soil');
  // Granite alpine scree rocks tucked around bonsai roots
  stampEven2(g, 12, 26, 26, P.basaltLight, 'stone');
  stampEven2(g, 26, 26, 18, P.basaltLight, 'stone');
  stampEven2(g, 14, 26, 16, P.basaltDeep, 'stone');

  // Sculpted Alpine Pine Bonsai Shrubs
  drawAlpinePineBonsai(g, P, 20, 26, 22, 'primary');
  drawAlpinePineBonsai(g, P, 30, 26, 28, 'cascade');

  // --- Iron-Strapped Dwarven Stone Bench (x=42..83, z=12..35) ---
  // Heavy stepped basalt pillar legs with cast-bronze plinth shoes
  for (const lx of [44, 76]) {
    boxSafe(g, lx, 2, 14, lx + 5, 5, 33, P.bronzeDark, 'brass');
    boxSafe(g, lx, 6, 16, lx + 5, 17, 31, P.basaltXY, 'ashlar');
    // Carved geometric iron gusset plate under seat
    boxSafe(g, lx, 14, 32, lx + 5, 17, 33, P.darkIron, 'iron');
    boxSafe(g, lx + 2, 14, 32, lx + 3, 15, 33, P.bronzeBright, 'brass');
  }
  // Low forged-iron tie beam uniting bench legs & flanking structures
  boxSafe(g, 42, 8, 22, 83, 11, 25, P.darkIron, 'iron');

  // Thick beveled grey-basalt seat slab (y=18..21, z=16..35)
  boxSafe(g, 42, 18, 16, 83, 21, 35, P.basaltXZ, 'ashlar');
  boxSafe(g, 42, 20, 34, 83, 21, 35, P.bronze, 'brass'); // warm bronze front nosing
  // Three heavy riveted wrought-iron straps banding across the stone seat
  for (const sx of [46, 62, 78]) {
    boxSafe(g, sx, 16, 34, sx + 1, 21, 35, P.darkIronHi, 'forged_metal');
    boxSafe(g, sx, 22, 16, sx + 1, 23, 35, P.darkIronHi, 'forged_metal');
    boxSafe(g, sx, 22, 34, sx + 1, 23, 35, P.bronzeBright, 'brass');
    boxSafe(g, sx, 22, 22, sx + 1, 23, 23, P.bronzeBright, 'brass');
  }
  // Geometric angular basalt backrest with bronze rune-fret inlay (y=22..37, z=12..17)
  boxSafe(g, 42, 22, 12, 83, 35, 17, P.basaltXY, 'ashlar');
  boxSafe(g, 46, 36, 12, 79, 37, 17, P.bronze, 'brass');
  // Interlocking continuous geometric dwarven key-fret panel on front AND rear backrest faces
  for (const bz of [12, 16]) {
    boxSafe(g, 48, 26, bz, 77, 33, bz + 1, P.basaltDeep, 'ashlar');
    boxSafe(g, 50, 28, bz, 75, 29, bz + 1, P.bronze, 'brass');
    for (let fx = 50; fx <= 72; fx += 6) {
      boxSafe(g, fx, 28, bz, fx + 3, 31, bz + 1, P.bronze, 'brass');
      stampEven2(g, fx, 30, bz, P.bronzeBright, 'brass');
    }
  }
  // Heavy iron rear spine brackets tying backrest squarely to seat
  for (const sx of [46, 62, 78]) {
    boxSafe(g, sx, 18, 12, sx + 1, 35, 13, P.darkIron, 'iron');
  }

  // --- Glowing Amber Rune-Brazier Post (x=84..105, z=12..35) ---
  drawEvenOctagonSlab(g, 94, 2, 7, 23, 9, 9, P.basaltDeep, 'stone');
  drawEvenOctagonSlab(g, 94, 8, 11, 23, 8, 8, P.bronzeDark, 'brass');
  // Tapered octagonal basalt rune-pylon shaft (y=12..53)
  drawEvenOctagonSlab(g, 94, 12, 53, 23, 6, 6, P.basaltXY, 'ashlar');
  // Vertical forged-iron corner rails & horizontal bronze clamping collars
  for (const rx of [88, 100]) {
    for (const rz of [16, 28]) {
      boxSafe(g, rx, 12, rz, rx + 1, 55, rz + 1, P.darkIron, 'iron');
    }
  }
  for (const ry of [20, 36, 52]) {
    drawEvenOctagonSlab(g, 94, ry, ry + 1, 23, 7, 7, P.bronze, 'brass');
  }
  // Recessed glowing amber rune slits on front (+Z), rear (-Z), and right (+X) pylon faces!
  for (const ry of [24, 30, 40, 46]) {
    boxSafe(g, 94, ry, 28, 95, ry + 3, 29, P.amberGlowCore, 'emissive_rune');
    boxSafe(g, 94, ry, 16, 95, ry + 3, 17, P.amberGlowCore, 'emissive_rune');
    boxSafe(g, 100, ry, 22, 101, ry + 3, 23, P.amberGlowCore, 'emissive_rune');
  }
  // Broad hammered-bronze octagonal fire-bowl basket (y=54..67)
  drawEvenOctagonSlab(g, 94, 54, 57, 23, 8, 8, P.bronzeDark, 'brass');
  drawEvenOctagonSlab(g, 94, 58, 63, 23, 10, 10, P.bronze, 'brass');
  drawEvenOctagonSlab(g, 94, 64, 67, 23, 11, 11, P.bronzeBright, 'brass');
  // Forged-iron protective brazier cage ribs & corner horns
  for (const [hx, hz] of [[84, 14], [104, 14], [84, 32], [104, 32]]) {
    boxSafe(g, hx, 62, hz, hx + 1, 71, hz + 1, P.darkIronHi, 'forged_metal');
    stampEven2(g, hx, 72, hz, P.bronzeBright, 'brass');
  }
  // Recessed glowing coal bed & leaping sculpted amber rune-flames (y=64..91)
  clearBoxSafe(g, 88, 66, 18, 101, 67, 29);
  drawEvenOctagonSlab(g, 94, 64, 67, 23, 7, 7, P.amberFlameOuter, 'emissive_rune');
  drawEvenOctagonSlab(g, 94, 68, 73, 23, 6, 6, P.amberFlameOuter, 'emissive_rune');
  drawEvenOctagonSlab(g, 94, 70, 77, 23, 4, 4, P.amberGlowCore, 'emissive_rune');
  drawEvenEllipsoid(g, 94, 78, 22, 4, 6, 4, P.amberGlowCore, 'emissive_rune');
  // Sculpted licking outer flame tips
  stampEven2(g, 90, 78, 20, P.amberFlameOuter, 'emissive_rune');
  stampEven2(g, 98, 80, 24, P.amberFlameOuter, 'emissive_rune');
  stampEven2(g, 94, 84, 22, P.amberGlowCore, 'emissive_rune');
  stampEven2(g, 94, 86, 22, P.amberFlameOuter, 'emissive_rune');

  // Open forged-iron ember-cresset crown hoop floating on 4 vertical corner struts
  for (const [hx, hz] of [[84, 14], [104, 14], [84, 32], [104, 32]]) {
    drawEvenTube(g, [[hx, 70, hz], [88 + (hx > 94 ? 10 : 2), 92, 18 + (hz > 22 ? 8 : 0)]], P.darkIron, 'iron');
  }
  boxSafe(g, 90, 92, 18, 99, 93, 27, P.darkIronHi, 'iron');
  clearBoxSafe(g, 92, 92, 20, 97, 93, 25);
  // Slender wrought-iron cross-straps supporting the central brass brazier finial
  boxSafe(g, 94, 92, 18, 95, 93, 27, P.darkIronHi, 'iron');
  boxSafe(g, 90, 92, 22, 99, 93, 23, P.darkIronHi, 'iron');
  stampEven2(g, 94, 94, 22, P.bronzeBright, 'brass');
  // Small subtle moss-free rivet check
  const hasSeed = hash2(94, 22, 7);
  if (hasSeed >= 0) {
    boxSafe(g, 92, 92, 26, 93, 93, 27, P.bronze, 'brass');
  }

  return finishStreetProp(id, g, ctx);
}
