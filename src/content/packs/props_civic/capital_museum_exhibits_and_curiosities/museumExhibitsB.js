/**
 * @file src/content/packs/props_civic/capital_museum_exhibits_and_curiosities/museumExhibitsB.js
 * Pure-JS 0.025m micro-voxel sculptors for capital museum exhibits 4-5:
 *   4. mus_greyharbor_galleon_model_and_globe_case [kingdom_greyharbor_south, display_shelf]
 *   5. mus_silverwoods_crystal_botanical_terrarium [concord_emerald_bough, decor]
 *
 * Every exhibit is grounded at minY === 0, 6-connected with rawPruned === 0 at
 * LOD0, LOD1 & downsampled LOD1 grid, even-aligned for 0.00% bounds drift,
 * drawCalls <= 12, glowing emissive_rune surviving LOD0 & LOD1, zero matte/fluids.
 */

import {
  boxSafe,
  drawEvenColumn,
  drawEvenDiscXZ,
  drawEvenEllipsoid,
  drawEvenOctagonSlab,
  drawEvenRingTilted,
  drawEvenTube,
  finishMuseumExhibit,
  lerp,
  makeMuseumGrid,
  makeMuseumPalettes,
  stampEven2,
} from './museumCraftHelpers.js';

// ============================================================================
// 4. mus_greyharbor_galleon_model_and_globe_case (kingdom_greyharbor_south)
//    Admiralty teak exhibition table holding a finely detailed miniature
//    3-masted wooden galleon model on cradle stands alongside a tilted painted
//    cartographer's globe and emerald chart-lamp.
// ============================================================================
export function buildGreyharborGalleonModelAndGlobeCase(ctx = {}) {
  const id = 'mus_greyharbor_galleon_model_and_globe_case';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'fabric',
    'glass', 'glaze', 'iron', 'silk', 'stone', 'timber',
  ];
  const g = makeMuseumGrid(120, 108, 68, mats);
  const P = makeMuseumPalettes();

  // --- Admiralty Teak Exhibition Table (y=0..33, x=8..111, z=8..59) ---
  // Grounded dressed-ashlar corner leveling pads & brass claw-ferrule leg shoes (y=0..3)
  for (const [lx, lz] of [[12, 12], [102, 12], [12, 50], [102, 50]]) {
    boxSafe(g, lx - 2, 0, lz - 2, lx + 7, 1, lz + 7, P.slatePlinthXZ, 'ashlar');
    boxSafe(g, lx, 2, lz, lx + 5, 3, lz + 5, P.brassDark, 'brass');
    // Massive turned admiralty teak baluster leg (y=4..23)
    boxSafe(g, lx, 4, lz, lx + 5, 7, lz + 5, P.teakDeep, 'timber');
    boxSafe(g, lx + 1, 8, lz + 1, lx + 4, 15, lz + 4, P.teakXY, 'timber');
    // Turned brass ring collar around leg mid-bulb
    boxSafe(g, lx, 10, lz, lx + 5, 13, lz + 5, P.teakHi, 'timber');
    boxSafe(g, lx, 16, lz, lx + 5, 17, lz + 5, P.brass, 'brass');
    boxSafe(g, lx, 18, lz, lx + 5, 23, lz + 5, P.teakXY, 'timber');
  }
  // Low perimeter brass-cornered stone curb apron strips for rock-solid grounding look
  boxSafe(g, 8, 0, 8, 111, 1, 9, P.slatePlinthXZ, 'stone');
  boxSafe(g, 8, 0, 58, 111, 1, 59, P.slatePlinthXZ, 'stone');
  boxSafe(g, 8, 0, 8, 9, 1, 59, P.slatePlinthXZ, 'stone');
  boxSafe(g, 110, 0, 8, 111, 1, 59, P.slatePlinthXZ, 'stone');
  // Cross tie rails anchoring legs cleanly to perimeter stone apron
  for (const lz of [12, 50]) {
    boxSafe(g, 10, 0, lz, 109, 1, lz + 5, P.slatePlinthXY, 'ashlar');
  }
  for (const lx of [12, 102]) {
    boxSafe(g, lx, 0, 10, lx + 5, 1, 57, P.slatePlinthXZ, 'stone');
  }

  // Lower slatted nautical map-shelf & H-stretcher (y=8..11)
  boxSafe(g, 16, 8, 16, 103, 9, 51, P.teakDeep, 'timber');
  for (let z = 18; z <= 48; z += 6) {
    boxSafe(g, 16, 10, z, 103, 11, z + 3, P.teakXZ, 'timber');
  }
  // Rolled parchment sea-chart scrolls & brass sextant box resting on lower shelf
  for (const [rx, rz] of [[24, 22], [28, 30], [32, 38]]) {
    boxSafe(g, rx, 12, rz, rx + 21, 15, rz + 3, P.parchment, 'fabric');
    boxSafe(g, rx, 12, rz, rx + 1, 15, rz + 3, P.brass, 'brass');
    boxSafe(g, rx + 20, 12, rz, rx + 21, 15, rz + 3, P.brass, 'brass');
  }
  // Brass-strapped captain's instrument chest on lower shelf right
  boxSafe(g, 68, 12, 24, 93, 19, 43, P.mahogXY, 'timber');
  boxSafe(g, 68, 14, 24, 93, 15, 43, P.brassDark, 'brass');
  boxSafe(g, 78, 14, 42, 83, 17, 43, P.brassBright, 'brass');

  // Heavy Admiralty Teak Tabletop Drawer Cabinet Apron (y=24..33, x=10..109, z=10..57)
  boxSafe(g, 10, 24, 10, 109, 31, 57, P.teakXY, 'timber');
  boxSafe(g, 10, 24, 10, 11, 31, 57, P.teakZY, 'timber');
  boxSafe(g, 108, 24, 10, 109, 31, 57, P.teakZY, 'timber');
  // 3 recessed chart drawers with brass pulls on front (+Z) & back (-Z)
  for (const pz of [10, 56]) {
    for (const [x0, x1] of [[16, 41], [46, 73], [78, 103]]) {
      boxSafe(g, x0, 26, pz, x1, 29, pz + 1, P.teakDeep, 'timber');
      boxSafe(g, x0 + 2, 26, pz, x1 - 2, 29, pz + 1, P.teakHi, 'timber');
      const midX = Math.floor((x0 + x1) / 4) * 2;
      boxSafe(g, midX, 26, pz, midX + 3, 27, pz + 1, P.brassBright, 'brass');
    }
    // Corner brass campaign bracket plates
    boxSafe(g, 10, 24, pz, 13, 31, pz + 1, P.brass, 'brass');
    boxSafe(g, 106, 24, pz, 109, 31, pz + 1, P.brass, 'brass');
  }
  // Projecting tabletop bullnose rim, endgrain returns & inlaid emerald baize runner
  boxSafe(g, 8, 32, 8, 111, 33, 59, P.teakXZ, 'timber');
  boxSafe(g, 8, 32, 8, 9, 33, 59, P.endgrainTeak, 'endgrain');
  boxSafe(g, 110, 32, 8, 111, 33, 59, P.endgrainTeak, 'endgrain');
  boxSafe(g, 12, 32, 12, 107, 33, 55, P.baizeEmerald, 'silk');
  // Gold silk piping trim framing baize surface
  boxSafe(g, 12, 32, 54, 107, 33, 55, P.bullionGold, 'silk');
  boxSafe(g, 12, 32, 12, 107, 33, 13, P.bullionGold, 'silk');

  // --- Miniature 3-Masted Wooden Galleon Model on Cradle Stands (x=10..73) ---
  // Mahogany brass-edged model plinth base
  boxSafe(g, 20, 34, 24, 69, 35, 43, P.mahogXZ, 'timber');
  boxSafe(g, 20, 34, 42, 69, 35, 43, P.brass, 'brass');
  boxSafe(g, 20, 34, 24, 69, 35, 25, P.brass, 'brass');
  // Twin sculpted Y-cradle support stands holding the ship keel cleanly
  for (const sx of [30, 56]) {
    boxSafe(g, sx, 36, 28, sx + 3, 41, 39, P.walnutDeep, 'timber');
    boxSafe(g, sx, 40, 26, sx + 3, 43, 29, P.brassDark, 'brass');
    boxSafe(g, sx, 40, 38, sx + 3, 43, 41, P.brassDark, 'brass');
  }

  // Sweeping curved wooden galleon hull (bow facing -X at x=18, stern castle at x=60..71)
  const hullMidZ = 32; // center 32..35
  // Keel spine & lower copper-sheathed belly (y=40..43)
  for (let x = 22; x <= 67; x += 2) {
    const t = (x - 22) / 45;
    const hw = t < 0.2 ? Math.round((t / 0.2) * 4) * 2 : (t > 0.8 ? Math.round(((1 - t) / 0.2) * 3) * 2 + 2 : 6);
    boxSafe(g, x, 40, hullMidZ - hw, x + 1, 41, hullMidZ + 3 + hw, P.copperGlaze, 'glaze');
    boxSafe(g, x, 42, hullMidZ - Math.min(8, hw + 2), x + 1, 45, hullMidZ + 3 + Math.min(8, hw + 2), P.walnutXY, 'timber');
  }
  // Upper tumblehome teak hull strakes & brass sheer gunwale stripe (y=46..51)
  for (let x = 18; x <= 71; x += 2) {
    const t = (x - 18) / 53;
    const hw = t < 0.16 ? Math.round((t / 0.16) * 4) * 2 : (t > 0.84 ? 6 : 8);
    boxSafe(g, x, 46, hullMidZ - hw, x + 1, 49, hullMidZ + 3 + hw, P.teakHi, 'timber');
    // Gold-brass sheer rail band along both port & starboard
    boxSafe(g, x, 50, hullMidZ - hw, x + 1, 51, hullMidZ - hw + 1, P.brassBright, 'brass');
    boxSafe(g, x, 50, hullMidZ + 2 + hw, x + 1, 51, hullMidZ + 3 + hw, P.brassBright, 'brass');
    // Deck planks inside gunwales
    boxSafe(g, x, 48, hullMidZ - Math.max(0, hw - 2), x + 1, 49, hullMidZ + 1 + hw, P.teakXZ, 'timber');
  }
  // Recessed iron cannon gun-ports along midships port & starboard!
  for (let gx = 30; gx <= 56; gx += 6) {
    stampEven2(g, gx, 46, hullMidZ - 8, P.ironVoid, 'iron');
    stampEven2(g, gx, 46, hullMidZ + 10, P.ironVoid, 'iron');
  }
  // Projecting curved bowsprit spar & gilded figurehead (extending to x=10!)
  drawEvenTube(g, [[20, 50, hullMidZ], [16, 54, hullMidZ], [10, 58, hullMidZ]], P.teakDeep, 'timber');
  stampEven2(g, 18, 48, hullMidZ, P.brassBright, 'brass'); // miniature figurehead
  // Ornate tiered Stern Quarterdeck & Poop Castle (x=58..71, y=50..63)
  boxSafe(g, 58, 52, 26, 71, 57, 41, P.mahogXY, 'timber');
  boxSafe(g, 62, 58, 28, 71, 61, 39, P.teakHi, 'timber');
  boxSafe(g, 60, 56, 26, 71, 57, 41, P.brass, 'brass');
  boxSafe(g, 62, 62, 28, 71, 63, 39, P.brassBright, 'brass');
  // Stern gallery glazed brass transom windows & miniature lantern!
  for (const wz of [30, 34, 38]) {
    stampEven2(g, 70, 54, wz, P.amberGlass, 'glass');
    stampEven2(g, 70, 58, wz, P.amberGlass, 'glass');
  }
  boxSafe(g, 72, 60, 32, 73, 63, 35, P.amberGlow, 'emissive_rune');
  boxSafe(g, 72, 64, 32, 73, 65, 35, P.brassBright, 'brass');
  // Rear wooden rudder
  boxSafe(g, 68, 40, 32, 71, 47, 35, P.teakDeep, 'timber');

  // 3 Full Masts with Crow's Nests, Yardarms, Billowing Canvas Sails & Crimson Pennants
  const masts = [
    // Foremast
    { x: 28, topY: 89, sails: [{ y0: 58, y1: 69, halfZ: 10 }, { y0: 74, y1: 83, halfZ: 8 }], nestY: 70 },
    // Mainmast (tallest centerpiece!)
    { x: 44, topY: 99, sails: [{ y0: 56, y1: 69, halfZ: 12 }, { y0: 74, y1: 83, halfZ: 10 }, { y0: 88, y1: 93, halfZ: 6 }], nestY: 70 },
    // Mizzenmast (aft)
    { x: 60, topY: 83, sails: [{ y0: 66, y1: 77, halfZ: 8 }], nestY: 64 },
  ];
  for (const m of masts) {
    // Solid mast pole anchored down into deck (y=48..topY)
    boxSafe(g, m.x, 48, hullMidZ, m.x + 1, m.topY, hullMidZ + 1, P.teakDeep, 'timber');
    // Brass mast collar bands & crow's nest platform
    boxSafe(g, m.x - 2, m.nestY, hullMidZ - 2, m.x + 3, m.nestY + 1, hullMidZ + 3, P.brassDark, 'brass');
    // Billowing square sails curved gracefully forward (-X) in the sea breeze!
    for (const sl of m.sails) {
      // Yardarm horizontal cross-spar
      boxSafe(g, m.x, sl.y1, hullMidZ - sl.halfZ, m.x + 1, sl.y1 + 1, hullMidZ + 1 + sl.halfZ, P.teakDeep, 'timber');
      // Curved canvas belly angled slightly for rich fullness in FRONT (+Z) & 3/4 views!
      let prevBillowX = m.x;
      for (let y = sl.y1; y >= sl.y0; y -= 2) {
        const bellyT = (y - sl.y0) / Math.max(2, sl.y1 - sl.y0);
        const billowX = m.x - (bellyT > 0.18 && bellyT < 0.82 ? 2 : 0);
        const fillX = billowX - (bellyT > 0.35 && bellyT < 0.65 ? 2 : 0);
        // Always bridge back to previous row & mast seam -> strictly 6-connected!
        const xBridgeMin = Math.min(fillX, prevBillowX);
        const xBridgeMax = Math.max(billowX, prevBillowX);
        boxSafe(g, xBridgeMin, y, hullMidZ - sl.halfZ, xBridgeMax + 1, y + 1, hullMidZ + 1 + sl.halfZ,
          (Math.floor(y / 2) & 1) === 0 ? P.sailCream : P.sailShade, 'fabric');
        // Angled billow fullness reading visibly from FRONT (+Z) camera
        boxSafe(g, m.x - 2, y, hullMidZ + sl.halfZ - 2, m.x + 1, y + 1, hullMidZ + sl.halfZ + 1, P.sailCream, 'fabric');
        if (y === sl.y1) {
          boxSafe(g, fillX, y, hullMidZ - sl.halfZ, m.x + 1, y + 1, hullMidZ + 1 + sl.halfZ, P.sailCream, 'fabric');
        }
        prevBillowX = fillX;
      }
      // Tie billow top & bottom back directly into mast
      boxSafe(g, m.x - 2, sl.y0, hullMidZ, m.x - 1, sl.y0 + 1, hullMidZ + 1, P.sailShade, 'fabric');
      boxSafe(g, m.x - 2, sl.y1, hullMidZ, m.x - 1, sl.y1 + 1, hullMidZ + 1, P.sailCream, 'fabric');
    }
    // Waving crimson admiral pennant streamer flying aft (+X) at masthead!
    drawEvenTube(g, [
      [m.x, m.topY, hullMidZ],
      [m.x + 4, m.topY, hullMidZ],
      [m.x + 8, m.topY - 2, hullMidZ],
      [m.x + 12, m.topY - 2, hullMidZ],
    ], P.pennantCrimson, 'silk');
  }

  // Crisp taut hemp-bronze standing rigging stays linking bowsprit -> masts -> stern castle
  drawEvenTube(g, [[12, 58, hullMidZ], [28, 76, hullMidZ]], P.bronzeDark, 'iron');
  drawEvenTube(g, [[28, 86, hullMidZ], [44, 92, hullMidZ]], P.bronzeDark, 'iron');
  drawEvenTube(g, [[44, 90, hullMidZ], [60, 78, hullMidZ]], P.bronzeDark, 'iron');
  drawEvenTube(g, [[60, 76, hullMidZ], [70, 62, hullMidZ]], P.bronzeDark, 'iron');
  // Lateral shrouds bracing masts down to port & starboard gunwales
  for (const mx of [28, 44]) {
    drawEvenTube(g, [[mx, 70, hullMidZ - 2], [mx, 60, hullMidZ - 6], [mx, 50, hullMidZ - 8]], P.bronzeDark, 'iron');
    drawEvenTube(g, [[mx, 70, hullMidZ + 2], [mx, 60, hullMidZ + 8], [mx, 50, hullMidZ + 10]], P.bronzeDark, 'iron');
  }

  // --- Tilted Painted Cartographer's Globe (Right Side, x=80..107, z=26..53) ---
  const gx = 92; // symmetric 4x4: 92..95
  const gz = 38; // symmetric 4x4: 38..41
  // Turned teak & brass tripod stand base
  drawEvenOctagonSlab(g, gx, 34, 35, gz, 9, 9, P.teakDeep, 'timber');
  boxSafe(g, gx - 2, 36, gz - 2, gx + 3, 43, gz + 3, P.teakHi, 'timber');
  boxSafe(g, gx - 4, 42, gz - 4, gx + 5, 43, gz + 5, P.brass, 'brass');
  // 4 curved brass legs rising to flat horizon compass ring (y=54..55)
  for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    drawEvenTube(g, [
      [gx + dx * 4, 42, gz + dz * 4],
      [gx + dx * 10, 48, gz + dz * 10],
      [gx + dx * 12, 54, gz + dz * 12],
    ], P.brassDark, 'brass');
  }
  // Flat carved brass horizon compass ring
  drawEvenRingTilted(g, gx, 54, gz, 12, 0, 0, P.brassBright, 'brass', 40);
  // Vertical tilted meridian arc cradling the painted globe (23.5 deg axial tilt!)
  drawEvenRingTilted(g, gx, 54, gz, 11, Math.PI * 0.5, 0.4, P.brass, 'brass', 40);
  // Polar axis brass pins connecting meridian arc to globe core
  drawEvenColumn(g, gx, 44, 65, gz, P.brassBright, 'brass');
  // Painted cerulean ocean & emerald/ochre continent cartographer's globe (radius 8!)
  drawEvenEllipsoid(g, gx, 54, gz, 8, 8, 8, (x, y, z) => {
    const dx = x - gx;
    const dy = y - 54;
    const dz = z - gz;
    if (Math.abs(dy) >= 7) return P.ivoryGlaze; // crisp polar ice caps
    const lat = Math.sin(dx * 0.34 + dz * 0.25) + Math.cos(dy * 0.4 + dx * 0.22);
    if (lat > 0.72) return dy > 2 ? P.continentGreen : P.continentOchre;
    if (lat < -0.55) return P.oceanDeep;
    return P.oceanCerulean;
  }, 'glaze');
  // Delicate brass equator girdle line
  drawEvenRingTilted(g, gx, 54, gz, 9, 0.28, 0.2, P.brassBright, 'brass', 32);

  // --- Emerald Admiralty Chart-Lamp & Open Sea Chart (emissive_rune, raised clear above globe!) ---
  const lampX = 78;
  const lampZ = 20;
  // Stepped heavy brass base & graceful tall swan-neck arm arcing forward
  drawEvenOctagonSlab(g, lampX, 34, 35, lampZ, 5, 5, P.brassDark, 'brass');
  boxSafe(g, lampX, 36, lampZ, lampX + 1, 67, lampZ + 1, P.brass, 'brass');
  drawEvenTube(g, [
    [lampX, 68, lampZ],
    [lampX, 72, lampZ + 2],
    [lampX, 74, lampZ + 6],
    [lampX, 72, lampZ + 8],
  ], P.brassBright, 'brass');
  // Scalloped emerald-green cased glass banker's shade (glaze)
  boxSafe(g, lampX - 4, 68, lampZ + 4, lampX + 5, 71, lampZ + 11, P.emeraldShade, 'glaze');
  boxSafe(g, lampX - 2, 72, lampZ + 6, lampX + 3, 73, lampZ + 9, P.emeraldShadeHi, 'glaze');
  // Luminous glowing emerald-jade emissive_rune core under shade (4x4x4!)
  boxSafe(g, lampX - 2, 64, lampZ + 6, lampX + 3, 67, lampZ + 9, P.emeraldChartGlow, 'emissive_rune');
  // Open painted parchment sea chart pinned flat with brass corner weights
  boxSafe(g, 72, 34, 48, 87, 35, 53, P.parchment, 'fabric');
  boxSafe(g, 76, 34, 50, 81, 35, 51, P.parchmentInk, 'fabric');
  stampEven2(g, 72, 34, 48, P.brassBright, 'brass');
  stampEven2(g, 86, 34, 52, P.brassBright, 'brass');

  return finishMuseumExhibit(id, g, ctx, {
    polityId: 'kingdom_greyharbor_south',
    slotType: 'display_shelf',
    hasEmissive: true,
    exhibitTheme: 'maritime_admiralty_galleon_globe',
  });
}

// ============================================================================
// 5. mus_silverwoods_crystal_botanical_terrarium (concord_emerald_bough)
//    Arched pale-silverwood conservatory dome display plinth cradling a
//    miniature flowering silver-bonsai tree, amethyst/emerald crystal cluster,
//    mossy terrain bed, and luminous jade dew-beacon.
// ============================================================================
export function buildSilverwoodsCrystalBotanicalTerrarium(ctx = {}) {
  const id = 'mus_silverwoods_crystal_botanical_terrarium';
  const mats = [
    'ashlar', 'brass', 'emissive_rune', 'endgrain', 'foliage',
    'glass', 'glaze', 'soil', 'stone', 'timber',
  ];
  const g = makeMuseumGrid(96, 116, 96, mats);
  const P = makeMuseumPalettes();
  const cx = 46; // centered symmetric 4x4: 46..49
  const cz = 46;

  // --- Sculpted Pale-Silverwood Conservatory Plinth (y=0..35) ---
  // Octagonal mossy silver-stone base skirt (x=10..85, z=10..85, y=0..3)
  drawEvenOctagonSlab(g, cx, 0, 1, cz, 36, 36, P.silverStoneXY, 'stone');
  drawEvenOctagonSlab(g, cx, 2, 3, cz, 34, 34, P.silverStoneMoss, 'stone');
  // Inlaid brass leaf-scroll trim collar
  drawEvenOctagonSlab(g, cx, 4, 5, cz, 28, 28, P.brassDark, 'brass');

  // Fluted pale-silverwood conservatory drum pedestal (y=6..31)
  drawEvenOctagonSlab(g, cx, 6, 31, cz, 26, 26, P.silverwoodXY, 'timber');
  // Horizontal endgrain collar moldings
  drawEvenOctagonSlab(g, cx, 12, 13, cz, 27, 27, P.endgrainSilver, 'endgrain');
  drawEvenOctagonSlab(g, cx, 26, 27, cz, 27, 27, P.endgrainSilver, 'endgrain');
  // Carved botanical buttress root arches wrapping all 8 sides
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    drawEvenTube(g, [
      [cx + dx * 32, 4, cz + dz * 32],
      [cx + dx * 30, 12, cz + dz * 30],
      [cx + dx * 28, 22, cz + dz * 28],
      [cx + dx * 28, 32, cz + dz * 28],
    ], P.silverwoodDeep, 'timber');
    stampEven2(g, cx + dx * 28, 20, cz + dz * 28, P.brass, 'brass');
  }
  // 4 cardinal carved diamond-framed stone leaf medallions with jade dew cabochons!
  for (const [mx, mz] of [[0, 26], [0, -26], [26, 0], [-26, 0]]) {
    const isZ = mz !== 0;
    const s = Math.sign(isZ ? mz : mx);
    if (isZ) {
      boxSafe(g, cx + mx - 6, 14, cz + mz - 2, cx + mx + 7, 23, cz + mz + 3, P.brassDark, 'brass');
      boxSafe(g, cx + mx - 4, 16, cz + mz - 2, cx + mx + 5, 21, cz + mz + 3, P.silverStoneXZ, 'ashlar');
      stampEven2(g, cx + mx, 18, cz + mz + s * 2, P.jadeDewGlow, 'emissive_rune');
    } else {
      boxSafe(g, cx + mx - 2, 14, cz + mz - 6, cx + mx + 3, 23, cz + mz + 7, P.brassDark, 'brass');
      boxSafe(g, cx + mx - 2, 16, cz + mz - 4, cx + mx + 3, 21, cz + mz + 5, P.silverStoneXZ, 'ashlar');
      stampEven2(g, cx + mx + s * 2, 18, cz + mz, P.jadeDewGlow, 'emissive_rune');
    }
  }

  // Flared conservatory curb deck framing dome base (y=32..35)
  drawEvenOctagonSlab(g, cx, 32, 33, cz, 30, 30, P.silverwoodXZ, 'timber');
  drawEvenOctagonSlab(g, cx, 34, 35, cz, 30, 30, P.brass, 'brass');
  // Recessed inner terrarium bowl edge rim
  drawEvenOctagonSlab(g, cx, 34, 35, cz, 26, 26, P.richSoil, 'soil');

  // --- Layered Mossy Terrain Bed & Pale-Slate Stepping Stones (y=34..45) ---
  drawEvenDiscXZ(g, cx, 36, 39, cz, 24, 24, P.richSoil, 'soil');
  drawEvenEllipsoid(g, cx - 6, 38, cz - 4, 18, 6, 16, P.mossDeep, 'foliage');
  drawEvenEllipsoid(g, cx - 6, 40, cz - 4, 16, 5, 14, P.mossMid, 'foliage');
  drawEvenEllipsoid(g, cx + 6, 38, cz + 6, 14, 5, 14, P.mossBright, 'foliage');
  drawEvenEllipsoid(g, cx + 2, 40, cz - 2, 12, 4, 12, P.mossMid, 'foliage');
  // Pale-slate miniature garden stepping stones winding toward front
  for (const [sx, sz] of [[42, 60], [46, 54], [52, 48]]) {
    boxSafe(g, sx, 38, sz, sx + 3, 41, sz + 3, P.silverStoneXZ, 'ashlar');
  }
  // Tiny rim fern fronds & fallen pale blossom petals around mossy bank
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    const fx = cx + Math.cos(a) * 20;
    const fz = cz + Math.sin(a) * 20;
    stampEven2(g, fx, 40, fz, i % 2 === 0 ? P.mossBright : P.mossDeep, 'foliage');
    if (i % 3 === 0) stampEven2(g, fx, 42, fz, P.blossomRose, 'foliage');
  }

  // --- Miniature Flowering Silver-Bonsai Tree (Center-Left Hero, y=42..85) ---
  // Flared silverwood surface roots gripping mossy hill
  for (const [rx, rz] of [[-8, 6], [-10, -4], [4, -8], [4, 8]]) {
    drawEvenTube(g, [
      [cx - 6, 46, cz - 4],
      [cx - 6 + rx * 0.6, 42, cz - 4 + rz * 0.6],
      [cx - 6 + rx, 40, cz - 4 + rz],
    ], P.bonsaiSilverDark, 'timber');
  }
  // Dramatic gnarled twisted silver-bonsai trunk rising gracefully
  drawEvenTube(g, [
    [cx - 6, 42, cz - 4],
    [cx - 8, 50, cz - 4],
    [cx - 12, 56, cz - 2],
    [cx - 8, 64, cz - 4],
    [cx - 4, 70, cz - 2],
    [cx - 2, 76, cz - 2],
  ], P.bonsaiSilverBark, 'timber', 1.4);
  // Sweeping left, right & high crown bonsai limbs (tucked cleanly inside dome arc!)
  drawEvenTube(g, [[cx - 8, 58, cz - 2], [cx - 12, 64, cz + 2], [cx - 14, 66, cz + 2]], P.bonsaiSilverDark, 'timber');
  drawEvenTube(g, [[cx - 6, 66, cz - 2], [cx + 2, 72, cz - 6], [cx + 4, 74, cz - 8]], P.bonsaiSilverDark, 'timber');
  drawEvenTube(g, [[cx - 2, 74, cz - 2], [cx - 4, 78, cz + 2]], P.bonsaiSilverBark, 'timber');

  // Layered cloud-pruned canopy pads blending silver-sage leaves & pastel elven blossoms
  const pads = [
    { x: cx - 12, y: 68, z: cz + 2, rx: 7, ry: 4, rz: 7 },
    { x: cx + 4, y: 74, z: cz - 8, rx: 7, ry: 4, rz: 6 },
    { x: cx - 4, y: 78, z: cz + 2, rx: 9, ry: 4, rz: 8 },
    { x: cx - 8, y: 72, z: cz - 8, rx: 7, ry: 4, rz: 6 },
  ];
  for (const pd of pads) {
    drawEvenEllipsoid(g, pd.x, pd.y - 2, pd.z, pd.rx, pd.ry, pd.rz, P.silverLeafDeep, 'foliage');
    drawEvenEllipsoid(g, pd.x, pd.y, pd.z, pd.rx - 1, pd.ry - 1, pd.rz - 1, P.silverLeafMid, 'foliage');
    drawEvenEllipsoid(g, pd.x - 2, pd.y + 2, pd.z + 2, Math.max(4, pd.rx - 3), 2, Math.max(4, pd.rz - 3), P.silverLeafHi, 'foliage');
  }
  // Lush rose, lilac & ivory elven blossom clusters firmly anchored on canopy pads
  const blossoms = [
    [cx - 16, 68, cz + 4, P.blossomRose], [cx - 10, 70, cz + 6, P.blossomIvory],
    [cx - 14, 68, cz - 2, P.blossomLilac], [cx + 8, 76, cz - 6, P.blossomRose],
    [cx + 4, 76, cz - 10, P.blossomIvory], [cx + 2, 74, cz - 4, P.blossomLilac],
    [cx - 6, 80, cz + 6, P.blossomRose], [cx + 0, 80, cz + 4, P.blossomIvory],
    [cx - 10, 80, cz - 2, P.blossomLilac], [cx - 4, 82, cz + 2, P.blossomRose],
    [cx - 10, 74, cz - 10, P.blossomIvory], [cx - 6, 76, cz - 6, P.blossomRose],
    [cx - 12, 70, cz + 6, P.blossomRose], [cx - 4, 80, cz + 8, P.blossomLilac],
  ];
  for (const [bx, by, bz, col] of blossoms) {
    stampEven2(g, bx, by, bz, col, 'foliage');
  }

  // --- Amethyst & Emerald Crystal Cluster (Right-Front Focal, y=40..69) ---
  // Moss-cradled stone geode mound
  drawEvenEllipsoid(g, cx + 10, 40, cz + 10, 10, 4, 10, P.silverStoneXY, 'ashlar');
  const spires = [
    // Hero tall amethyst spire
    { p0: [cx + 10, 40, cz + 10], p1: [cx + 14, 66, cz + 12], r: 2.0, col: (x, y) => (y >= 60 ? P.amethystHi : (y >= 50 ? P.amethystMid : P.amethystDeep)) },
    // Flanking shorter amethyst shards
    { p0: [cx + 14, 40, cz + 6], p1: [cx + 20, 56, cz + 6], r: 1.2, col: P.amethystMid },
    { p0: [cx + 6, 40, cz + 14], p1: [cx + 4, 54, cz + 18], r: 1.0, col: P.amethystHi },
    // Vivid emerald-jade crystal prisms contrasting amethyst!
    { p0: [cx + 8, 40, cz + 4], p1: [cx + 14, 60, cz + 2], r: 1.4, col: (x, y) => (y >= 54 ? P.emeraldCrystalHi : P.emeraldCrystalDeep) },
    { p0: [cx + 12, 40, cz + 14], p1: [cx + 18, 52, cz + 18], r: 0.9, col: P.emeraldCrystalHi },
    { p0: [cx + 4, 40, cz + 8], p1: [cx + 2, 50, cz + 6], r: 0.8, col: P.emeraldCrystalDeep },
  ];
  for (const sp of spires) {
    drawEvenTube(g, [sp.p0, sp.p1], sp.col, 'glaze', sp.r);
    stampEven2(g, sp.p1[0], sp.p1[1] + 2, sp.p1[2], sp.col, 'glaze');
  }

  // --- Grounded Lotus Jade Dew-Beacon Pedestal beside Crystal Cluster ---
  const bcnX = cx + 2;
  const bcnZ = cz + 6;
  drawEvenOctagonSlab(g, bcnX, 40, 41, bcnZ, 5, 5, P.brassDark, 'brass');
  boxSafe(g, bcnX, 42, bcnZ, bcnX + 1, 45, bcnZ + 1, P.brass, 'brass');
  boxSafe(g, bcnX - 2, 46, bcnZ - 2, bcnX + 3, 51, bcnZ + 3, P.jadeDewGlow, 'emissive_rune');
  boxSafe(g, bcnX, 52, bcnZ, bcnX + 1, 53, bcnZ + 1, P.brassBright, 'brass');

  // --- Open-Ribbed Arched Pale-Silverwood Conservatory Dome (y=36..111) ---
  // 8 sweeping gothic ribs anchored to octagonal curb rising into brass oculus!
  const oculusY = 98;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    const pts = [];
    for (let s = 0; s <= 18; s += 1) {
      const t = s / 18;
      // Graceful pointed gothic conservatory dome curve
      const r = lerp(28, 6, Math.pow(t, 1.55));
      const y = lerp(36, oculusY, Math.sin(t * Math.PI * 0.5));
      pts.push([cx + dx * r, y, cz + dz * r]);
    }
    drawEvenTube(g, pts, (i & 1) === 0 ? P.silverwoodXY : P.brass, (i & 1) === 0 ? 'timber' : 'brass');
    // Subtle corner glass gusset accents tucked at dome base (keeps viewing bays wide open!)
    const gx = cx + dx * 26;
    const gz = cz + dz * 26;
    boxSafe(g, gx, 36, gz, gx + 1, 41, gz + 1, P.jadeGlass, 'glass');
  }
  // Slim horizontal brass tie-ring linking all 8 dome ribs gracefully at mid-height
  drawEvenRingTilted(g, cx, 64, cz, 23, 0, 0, P.brass, 'brass', 48);
  // Subtle upper dome lantern glazing collar below oculus
  drawEvenRingTilted(g, cx, 92, cz, 11, 0, 0, P.jadeGlass, 'glass', 32);

  // Ornate brass lotus oculus crown & tall tapered spire finial (y=96..111)
  drawEvenOctagonSlab(g, cx, oculusY - 2, oculusY + 1, cz, 9, 9, P.brassDark, 'brass');
  drawEvenOctagonSlab(g, cx, oculusY + 2, oculusY + 3, cz, 6, 6, P.brassBright, 'brass');
  boxSafe(g, cx, oculusY + 4, cz, cx + 1, oculusY + 11, cz + 1, P.brassBright, 'brass');
  stampEven2(g, cx, oculusY + 12, cz, P.jadeDewGlow, 'emissive_rune'); // y=110..111 exact!

  // --- Hanging Luminous Jade Dew-Drop Beacon Suspended from Oculus (lowered for hero visibility!) ---
  drawEvenColumn(g, cx + 6, 78, oculusY - 2, cz + 4, P.brass, 'brass');
  drawEvenTube(g, [[cx, oculusY - 2, cz], [cx + 6, oculusY - 2, cz + 4]], P.brass, 'brass');
  boxSafe(g, cx + 4, 76, cz + 2, cx + 9, 77, cz + 7, P.brassDark, 'brass');
  boxSafe(g, cx + 4, 70, cz + 2, cx + 9, 75, cz + 7, P.jadeDewGlow, 'emissive_rune');
  boxSafe(g, cx + 6, 68, cz + 4, cx + 7, 69, cz + 5, P.brassBright, 'brass');

  return finishMuseumExhibit(id, g, ctx, {
    polityId: 'concord_emerald_bough',
    slotType: 'decor',
    hasEmissive: true,
    exhibitTheme: 'elven_crystal_botanical_terrarium',
  });
}
