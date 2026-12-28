/**
 * @file src/content/packs/buildings_rural/mistfen_mire_settlements/mir_reed_warden_fog_watchtower.js
 * Reed-Warden Fog Watchtower (`mistfen_willow_mire`, `kingdom_greyharbor_south`).
 *
 * Sculpted at VS = 0.05m (exact target bounds 5.20m W x 6.80m H x 5.20m D):
 * - Grounded mossy peat-and-shingle causeway mound (ZERO static water)
 * - 4 battered mossy cypress stilts on dressed granite footing pads braced by sturdy
 *   multi-tier diagonal timber X-struts bolted with forged-iron gusset plates
 * - Honest unobstructed 1.10m (22-vox) ground entry portal leading directly onto
 *   the plank entry stair & mid-height service landing (`y = 34` -> `y = 64`)
 * - Cantilevered guard gallery ringed by golden-olive woven reed wind-screens & slate pennant
 * - Hanging oxidized verdigris bronze fog-bell (`brass`) on projecting davit beam with pull rope
 * - Steep pyramidal mossy-thatch fog-hood roof peaking with iron lightning-rod finial at 6.80m
 * - Tall iron-caged warm amber storm-lantern beacon (`emissive_rune`) glowing behind `glass`
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  VOXEL_SIZE_METERS,
  createMistfenPalette,
  drawBeam6,
  drawBracketFungus,
  drawHangingLantern,
  drawLine6,
  drawMossDrape,
  drawPeatHummock,
  drawReedBundle,
  drawVerdigrisBell,
  finishMistfenHandle,
  hash2,
  pinFootprintBounds,
} from './mistfen_helpers.js';

export const entryId = 'mir_reed_warden_fog_watchtower';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'mistfen_willow_mire';
export const ATLAS_BELT_ID = 'mist_marsh';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'soil',
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'thatch',
  'foliage',
  'iron',
  'brass',
  'fabric',
  'glass',
  'emissive_rune',
]);

function buildGrid() {
  // Exact occupied target: X = 4..107 (104 vox = 5.20m), Y = 0..135 (136 vox = 6.80m), Z = 4..107 (104 vox = 5.20m)
  const dimX = 112;
  const dimY = 140;
  const dimZ = 112;
  const xMin = 4;
  const xMax = 107;
  const zMin = 4;
  const zMax = 107;
  const cx = 56;
  const cz = 56;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const pal = createMistfenPalette();

  const legBot = 28; // bottom corner stilt centers offset from cx/cz
  const legTop = 22; // slight sturdy inward batter toward watch deck
  const midY = 34;   // 1.75m mid-landing
  const deckY = 64;  // 3.25m elevated watch platform
  const eaveY = 98;
  const roofPeakY = 128;

  // Helper computing battered corner trunk position at height y
  const legPos = (sx, sz, y) => {
    const f = Math.min(1, y / deckY);
    const off = legBot + (legTop - legBot) * f;
    return [Math.round(cx + sx * off), Math.round(cz + sz * off)];
  };

  // ---------------------------------------------------------------------------
  // 1. Dry Mossy Peat-and-Shingle Causeway Mound (y = 0..5)
  // ---------------------------------------------------------------------------
  drawPeatHummock(g, xMin, xMax, zMin, zMax, cx, cz, 50, 50, 4, pal.peatXZ, pal.shingleXZ, pal.mossGreen, 47);
  // Flat dressed shingle apron beneath front stair portal (+Z)
  g.box(40, 0, 76, 72, 2, 105, pal.shingleXZ, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, pal.peatXZ, 'soil');

  // ---------------------------------------------------------------------------
  // 2. Battered Cypress Stilts, Granite Footings & Diagonal X-Struts (y = 0..64)
  // ---------------------------------------------------------------------------
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const [bx, bz] = legPos(sx, sz, 0);
      // Heavy stepped dressed granite & mossy stone footing pier
      g.box(bx - 6, 0, bz - 6, bx + 6, 4, bz + 6, pal.mossyStone, 'stone');
      g.box(bx - 5, 4, bz - 5, bx + 5, 7, bz + 5, pal.limestone, 'ashlar');
      g.box(bx - 4, 7, bz - 4, bx + 4, 9, bz + 4, pal.ironDark, 'iron');
      // Thick battered cypress main leg rising straight into watch-deck knee joists
      const [tx, tz] = legPos(sx, sz, deckY);
      drawBeam6(g, bx - 2, 6, bz - 2, tx - 2, deckY + 2, tz - 2, pal.cypressBark, 'timber', 4, 2, 4);
      // Iron tie collar straps along stilt height
      for (const strapY of [18, midY, 50, deckY - 3]) {
        const [px, pz] = legPos(sx, sz, strapY);
        g.box(px - 3, strapY, pz - 3, px + 3, strapY + 1, pz + 3, pal.ironDark, 'iron');
      }
      // Shelf fungi sprouting off damp stilt flanks
      drawBracketFungus(g, bx + sx * 3, 12 + (sx > 0 ? 4 : 0), bz, sx, 0, 4.0, pal.fungiTop, pal.fungiGill, 'timber', 'endgrain');
    }
  }

  // Horizontal girt tie beams at mid-landing (y = 33..35) and under watch deck (y = 61..64)
  for (const gy of [midY - 1, deckY - 2]) {
    const [nwx, nwz] = legPos(-1, -1, gy);
    const [nex, nez] = legPos(1, -1, gy);
    const [swx, swz] = legPos(-1, 1, gy);
    const [sex, sez] = legPos(1, 1, gy);
    drawBeam6(g, nwx, gy, nwz, nex, gy, nez, pal.cypressBark, 'timber', 2, 2, 2);
    drawBeam6(g, swx, gy, swz, sex, gy, sez, pal.cypressBark, 'timber', 2, 2, 2);
    drawBeam6(g, nwx, gy, nwz, swx, gy, swz, pal.cypressBark, 'timber', 2, 2, 2);
    drawBeam6(g, nex, gy, nez, sex, gy, sez, pal.cypressBark, 'timber', 2, 2, 2);
  }

  // Sturdy diagonal timber X-struts across lower bay (rear & sides; front has open entry portal!)
  // Rear (-Z) and side (-X, +X) lower X-braces
  const lowerBraces = [
    [legPos(-1, -1, 10), legPos(1, -1, midY - 2)],
    [legPos(1, -1, 10), legPos(-1, -1, midY - 2)],
    [legPos(-1, -1, 10), legPos(-1, 1, midY - 2)],
    [legPos(-1, 1, 10), legPos(-1, -1, midY - 2)],
    [legPos(1, -1, 10), legPos(1, 1, midY - 2)],
    [legPos(1, 1, 10), legPos(1, -1, midY - 2)],
  ];
  for (const [[ax, az], [bx, bz]] of lowerBraces) {
    drawBeam6(g, ax - 1, 10, az - 1, bx - 1, midY - 2, bz - 1, pal.cypressBark, 'timber', 2, 2, 2);
    // Iron bolt gusset plate at center X-crossing
    const mx = Math.round((ax + bx) * 0.5);
    const mz = Math.round((az + bz) * 0.5);
    g.box(mx - 2, 20, mz - 2, mx + 2, 24, mz + 2, pal.ironDark, 'iron');
  }
  // Upper bay X-struts across ALL FOUR faces (y = midY + 1 .. deckY - 3)
  const upperBraces = [
    [legPos(-1, -1, midY + 2), legPos(1, -1, deckY - 3)],
    [legPos(1, -1, midY + 2), legPos(-1, -1, deckY - 3)],
    [legPos(-1, 1, midY + 2), legPos(1, 1, deckY - 3)],
    [legPos(1, 1, midY + 2), legPos(-1, 1, deckY - 3)],
    [legPos(-1, -1, midY + 2), legPos(-1, 1, deckY - 3)],
    [legPos(-1, 1, midY + 2), legPos(-1, -1, deckY - 3)],
    [legPos(1, -1, midY + 2), legPos(1, 1, deckY - 3)],
    [legPos(1, 1, midY + 2), legPos(1, -1, deckY - 3)],
  ];
  for (const [[ax, az], [bx, bz]] of upperBraces) {
    drawBeam6(g, ax - 1, midY + 2, az - 1, bx - 1, deckY - 3, bz - 1, pal.cypressBark, 'timber', 2, 2, 2);
    const mx = Math.round((ax + bx) * 0.5);
    const mz = Math.round((az + bz) * 0.5);
    g.box(mx - 2, midY + 12, mz - 2, mx + 2, midY + 16, mz + 2, pal.ironDark, 'iron');
  }

  // Mid-height timber landing deck (y = midY) inside stilts
  g.box(30, midY - 1, 30, 82, midY, 82, pal.cypressDeckXZ, 'timber');
  // Open stairwell cutout on rear-right corner of mid-landing so upper stair rises cleanly
  g.clearBox(62, midY - 1, 32, 80, midY + 1, 56);

  // ---------------------------------------------------------------------------
  // 3. Honest 1.20m Ground Entry Portal (+Z) & Plank Entry Stair Flights
  // ---------------------------------------------------------------------------
  // Clear full ground entry portal completely through front bay (X = 44..67 = 24 vox = 1.20m)
  g.clearBox(44, 3, 62, 67, 42, 102);
  // Restore front shingle floor cleanly at y = 0..2
  g.box(40, 0, 74, 72, 2, 105, pal.shingleXZ, 'stone');
  // Entry timber portal jambs & lintel on +Z front bay (Z = 81..86)
  g.box(40, 2, 81, 43, 44, 86, pal.cypressBark, 'timber');
  g.box(68, 2, 81, 71, 44, 86, pal.cypressBark, 'timber');
  g.box(38, 43, 80, 73, 46, 87, pal.cypressBark, 'timber');
  // Interior lower plank stair flight starting cleanly behind portal (Z = 78, y = 2 -> Z = 44, y = 34)
  for (let s = 0; s < 16; s += 1) {
    const sy = 2 + s * 2;
    const sz = 78 - s * 2;
    g.box(45, Math.max(1, sy - 2), sz - 2, 66, sy, sz, pal.cypressDeckXZ, 'timber');
    g.box(45, 1, sz - 2, 47, sy, sz, pal.cypressBark, 'timber');
    g.box(64, 1, sz - 2, 66, sy, sz, pal.cypressBark, 'timber');
  }
  drawBeam6(g, 45, 16, 78, 45, midY + 14, 46, pal.cypressBark, 'timber', 1, 1, 1);
  drawBeam6(g, 65, 16, 78, 65, midY + 14, 46, pal.cypressBark, 'timber', 1, 1, 1);
  g.box(45, 2, 77, 47, 17, 79, pal.cypressBark, 'timber');
  g.box(64, 2, 77, 66, 17, 79, pal.cypressBark, 'timber');
  // Clear headroom inside stair shaft right up through mid-landing so mid-landing never clips!
  g.clearBox(46, 20, 44, 65, midY + 1, 62);
  // Restore mid-landing floor slab strictly around stairwell opening
  g.box(30, midY - 1, 30, 82, midY, 45, pal.cypressDeckXZ, 'timber');
  g.box(30, midY - 1, 46, 44, midY, 82, pal.cypressDeckXZ, 'timber');
  g.box(67, midY - 1, 46, 82, midY, 82, pal.cypressDeckXZ, 'timber');
  // Upper stair flight ascending along +X inner bay from mid-landing (Z = 38, y = 34 -> Z = 68, y = 64)
  for (let s = 0; s < 15; s += 1) {
    const sy = midY + s * 2;
    const sz = 38 + s * 2;
    g.box(67, sy - 2, sz, 79, sy, sz + 2, pal.cypressDeckXZ, 'timber');
  }
  // Sturdy stringer beams tying upper flight directly to mid-landing and watch deck
  drawBeam6(g, 67, midY - 1, 38, 67, deckY - 1, 68, pal.cypressBark, 'timber', 1, 2, 1);
  drawBeam6(g, 79, midY - 1, 38, 79, deckY - 1, 68, pal.cypressBark, 'timber', 1, 2, 1);
  drawBeam6(g, 67, midY + 14, 38, 67, deckY + 12, 68, pal.cypressBark, 'timber', 1, 1, 1);

  // ---------------------------------------------------------------------------
  // 4. Cantilevered Watch Gallery, Woven Reed Wind-Screens & Turret Posts (y = 64..98)
  // ---------------------------------------------------------------------------
  // Bold stepped diagonal knee-braces projecting out from corner stilts to support cantilevered deck!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const [lx, lz] = legPos(sx, sz, deckY - 14);
      drawBeam6(g, lx, deckY - 14, lz, cx + sx * 32, deckY - 2, cz + sz * 32, pal.cypressBark, 'timber', 2, 2, 2);
    }
  }
  // Broad square watch deck (X = 22..90, Z = 22..90, topY = 65 -> 3.30m)
  g.box(22, deckY - 1, 22, 90, deckY + 1, 90, pal.cypressDeckXZ, 'timber');
  // Exposed deck floor joist endgrain tails projecting all around gallery
  for (let i = 28; i <= 84; i += 14) {
    g.box(i - 1, deckY - 2, 20, i + 1, deckY, 22, pal.endgrain, 'endgrain');
    g.box(i - 1, deckY - 2, 90, i + 1, deckY, 92, pal.endgrain, 'endgrain');
    g.box(20, deckY - 2, i - 1, 22, deckY, i + 1, pal.endgrain, 'endgrain');
    g.box(90, deckY - 2, i - 1, 92, deckY, i + 1, pal.endgrain, 'endgrain');
  }
  // Clear upper stairwell hatch cutout inside deck
  g.clearBox(68, deckY - 2, 46, 78, deckY + 1, 66);

  // Woven golden-olive reed wind-screen parapet wrapping waist-high around all 4 edges (y = 66..83)
  const parY0 = deckY + 2;
  const parY1 = deckY + 19;
  for (let x = 23; x <= 89; x += 1) {
    // Low crenellated watch notch in center of each face
    const topZ = Math.abs(x - cx) < 9 ? parY1 - 4 : parY1;
    g.box(x, parY0, 23, x, topZ, 24, pal.reedScreen, 'thatch');
    g.box(x, parY0, 88, x, topZ, 89, pal.reedScreen, 'thatch');
  }
  for (let z = 23; z <= 89; z += 1) {
    const topX = Math.abs(z - cz) < 9 ? parY1 - 4 : parY1;
    g.box(23, parY0, z, 24, topX, z, pal.reedScreen, 'thatch');
    g.box(88, parY0, z, 89, topX, z, pal.reedScreen, 'thatch');
  }
  // Heavy cypress parapet frame rails & corner posts framing woven reed mats
  g.box(22, parY1, 22, 90, parY1 + 2, 25, pal.cypressBark, 'timber');
  g.box(22, parY1, 87, 90, parY1 + 2, 90, pal.cypressBark, 'timber');
  g.box(22, parY1, 22, 25, parY1 + 2, 90, pal.cypressBark, 'timber');
  g.box(87, parY1, 22, 90, parY1 + 2, 90, pal.cypressBark, 'timber');
  // Clear crenellation notch timber bar cleanly so reed slits read sharply
  g.clearBox(cx - 8, parY1 - 3, 22, cx + 8, parY1 + 2, 25);
  g.clearBox(cx - 8, parY1 - 3, 87, cx + 8, parY1 + 2, 90);
  g.clearBox(22, parY1 - 3, cz - 8, 25, parY1 + 2, cz + 8);
  g.clearBox(87, parY1 - 3, cz - 8, 90, parY1 + 2, cz + 8);

  // Corner & intermediate turret canopy posts supporting mossy fog-hood roof (y = 65..100)
  for (const px of [24, 88]) {
    for (const pz of [24, 88]) {
      g.box(px - 2, deckY + 1, pz - 2, px + 2, eaveY + 1, pz + 2, pal.cypressBark, 'timber');
      // Corner iron collar ties
      g.box(px - 2, eaveY - 4, pz - 2, px + 2, eaveY - 3, pz + 2, pal.ironDark, 'iron');
    }
  }
  // Wall top plate ring beams joining turret posts
  g.box(22, eaveY - 2, 22, 90, eaveY + 1, 26, pal.cypressBark, 'timber');
  g.box(22, eaveY - 2, 86, 90, eaveY + 1, 90, pal.cypressBark, 'timber');
  g.box(22, eaveY - 2, 22, 26, eaveY + 1, 90, pal.cypressBark, 'timber');
  g.box(86, eaveY - 2, 22, 90, eaveY + 1, 90, pal.cypressBark, 'timber');
  // Upper diagonal bracket gussets under roof eaves
  drawBeam6(g, 24, eaveY - 12, 24, 34, eaveY - 2, 24, pal.cypressBark, 'timber', 1, 1, 1);
  drawBeam6(g, 88, eaveY - 12, 24, 78, eaveY - 2, 24, pal.cypressBark, 'timber', 1, 1, 1);
  drawBeam6(g, 24, eaveY - 12, 88, 34, eaveY - 2, 88, pal.cypressBark, 'timber', 1, 1, 1);
  drawBeam6(g, 88, eaveY - 12, 88, 78, eaveY - 2, 88, pal.cypressBark, 'timber', 1, 1, 1);

  // ---------------------------------------------------------------------------
  // 5. Tall Warm Amber Storm-Lantern Beacon Cage (emissive_rune + glass)
  // ---------------------------------------------------------------------------
  // Sturdy central pedestal anchored squarely on watch deck (y = 66..73)
  g.box(cx - 6, deckY + 2, cz - 6, cx + 6, deckY + 4, cz + 6, pal.mossyStone, 'stone');
  g.box(cx - 4, deckY + 4, cz - 4, cx + 4, deckY + 10, cz + 4, pal.cypressBark, 'timber');
  // Broad storm-lantern iron frame rising from pedestal up into roof cross-tie
  g.box(cx - 7, deckY + 10, cz - 7, cx + 7, deckY + 12, cz + 7, pal.ironDark, 'iron');
  g.box(cx - 7, deckY + 26, cz - 7, cx + 7, deckY + 28, cz + 7, pal.ironDark, 'iron');
  g.box(cx - 6, deckY + 12, cz - 6, cx + 6, deckY + 26, cz + 6, pal.amberGlass, 'glass');
  // Warm amber flame core grounded directly onto pedestal base tray!
  g.box(cx - 4, deckY + 12, cz - 4, cx + 4, deckY + 25, cz + 4, pal.amberLanternGlow, 'emissive_rune');
  for (const sx of [-7, 7]) {
    for (const sz of [-7, 7]) {
      g.box(cx + sx, deckY + 10, cz + sz, cx + sx, deckY + 28, cz + sz, pal.ironDark, 'iron');
    }
  }
  // Suspend lantern top hood cleanly to overhead roof cross-beam
  g.box(24, eaveY - 2, cz - 1, 88, eaveY, cz + 1, pal.cypressBark, 'timber');
  g.box(cx - 2, deckY + 28, cz - 2, cx + 2, eaveY, cz + 2, pal.ironDark, 'iron');

  // ---------------------------------------------------------------------------
  // 6. Hanging Verdigris Fog-Bell on Projecting Front-Right Davit (+X, +Z)
  // ---------------------------------------------------------------------------
  // Stout timber davit beam projecting out from +X corner post at y = 93..96
  g.box(84, 92, 74, 102, 95, 78, pal.cypressBark, 'timber');
  drawBeam6(g, 88, 82, 76, 98, 92, 76, pal.cypressBark, 'timber', 1, 1, 1);
  // Verdigris bronze fog-bell hanging at (97, yRim = 74, 76) with clapper & rope
  drawVerdigrisBell(g, 97, 74, 76, 15, 7.2, pal.verdigrisBronze, pal.ironDark, pal.mossGreen, true);
  // Connect bell yoke solidly up to davit underside
  g.box(95, 89, 74, 99, 93, 78, pal.ironDark, 'iron');
  // Knotted pull-rope running from bell rim inward to watch railing
  drawLine6(g, 94, 73, 76, 89, 76, 76, pal.netCord, 'fabric', 0.65);

  // Heraldic Greyharbor weathered slate-blue pennant hanging off front-left iron crossbar
  g.box(24, 88, 89, 28, 90, 99, pal.ironDark, 'iron');
  for (let dy = 0; dy < 19; dy += 1) {
    const w = dy > 13 ? Math.max(2, 9 - (dy - 13) * 2) : 9;
    const sway = Math.round(Math.sin(dy * 0.35) * 0.8);
    g.box(25 + sway, 87 - dy, 92, 26 + sway, 87 - dy, 92 + w, (x, y, z) => (dy === 2 || dy === 11 ? 0xc2ab66 : pal.clothSlate(x, y, z)), 'fabric');
  }

  // Two hanging corner storm lanterns flanking front entry portal (+Z)
  drawHangingLantern(g, 36, 44, 88, pal.ironDark, 'iron', pal.amberLanternGlow, pal.amberGlass, 2, 6, 4);
  drawHangingLantern(g, 75, 44, 88, pal.ironDark, 'iron', pal.amberLanternGlow, pal.amberGlass, 2, 6, 4);

  // ---------------------------------------------------------------------------
  // 7. Steep Pyramidal Mossy-Thatch Fog-Hood Roof peaking at exact y = 135 (6.80m)
  // ---------------------------------------------------------------------------
  for (let y = eaveY - 2; y <= roofPeakY; y += 1) {
    const t = (y - (eaveY - 2)) / (roofPeakY - (eaveY - 2));
    // Concave witch-watchtower flare at eaves tapering cleanly to peak
    const halfSpan = Math.max(2, Math.round(44 * Math.pow(1 - t, 0.88)));
    const thick = 3;
    const x0 = cx - halfSpan;
    const x1 = cx + halfSpan;
    const z0 = cz - halfSpan;
    const z1 = cz + halfSpan;
    g.box(x0, y, z0, x1, y, z0 + thick, pal.marshThatch, 'thatch');
    g.box(x0, y, z1 - thick, x1, y, z1, pal.marshThatch, 'thatch');
    g.box(x0, y, z0, x0 + thick, y, z1, pal.marshThatch, 'thatch');
    g.box(x1 - thick, y, z0, x1, y, z1, pal.marshThatch, 'thatch');
    // Interior solid roof cap near peak so zero daylight gaps appear
    if (halfSpan <= 10) {
      g.box(x0, y, z0, x1, y, z1, pal.marshThatch, 'thatch');
    }
    // Weathered timber/thatch diagonal hip ridge capping at all 4 roof corners
    for (const sx of [x0, x1 - 2]) {
      for (const sz of [z0, z1 - 2]) {
        g.box(sx, y, sz, sx + 2, y + 1, sz + 2, pal.cypressBark, 'timber');
      }
    }
    // Organic clustered moss pillows spread naturally across interior slope faces (not just hips!)
    for (let x = x0 + 3; x <= x1 - 3; x += 4) {
      const mNorth = hash2(x >> 2, (y + z0) >> 2, 419) + 0.12;
      const mSouth = hash2(x >> 2, (y + z1) >> 2, 421) + 0.04;
      if (mNorth > 0.72) {
        g.box(x, y + 1, z0, Math.min(x1 - 2, x + 3), y + 1, z0 + 2, pal.mossGreen, 'foliage');
      }
      if (mSouth > 0.74) {
        g.box(x, y + 1, z1 - 2, Math.min(x1 - 2, x + 3), y + 1, z1, pal.mossGreen, 'foliage');
      }
    }
    for (let z = z0 + 3; z <= z1 - 3; z += 4) {
      const mWest = hash2((y + x0) >> 2, z >> 2, 425) + 0.10;
      const mEast = hash2((y + x1) >> 2, z >> 2, 429) + 0.02;
      if (mWest > 0.73) {
        g.box(x0, y + 1, z, x0 + 2, y + 1, Math.min(z1 - 2, z + 3), pal.mossGreen, 'foliage');
      }
      if (mEast > 0.75) {
        g.box(x1 - 2, y + 1, z, x1, y + 1, Math.min(z1 - 2, z + 3), pal.mossGreen, 'foliage');
      }
    }
  }
  // Weeping moss drapes dangling off all 4 lower roof eaves
  for (let i = 20; i <= 92; i += 14) {
    drawMossDrape(g, i, eaveY - 3, 98, 5 + Math.floor(hash2(i, 98, 431) * 7), pal.mossGreen, i);
    drawMossDrape(g, i, eaveY - 3, 13, 5 + Math.floor(hash2(i, 13, 433) * 7), pal.mossGreen, i + 9);
  }
  // Dressed iron weather-finial & lightning spire peaking at exact y = 135 (6.80m!)
  g.box(cx - 4, roofPeakY, cz - 4, cx + 4, roofPeakY + 1, cz + 4, pal.agedBrass, 'brass');
  g.box(cx - 2, roofPeakY + 1, cz - 2, cx + 2, roofPeakY + 3, cz + 2, pal.ironDark, 'iron');
  g.box(cx - 1, roofPeakY + 3, cz - 1, cx + 1, 135, cz + 1, pal.ironDark, 'iron');
  g.box(cx - 4, roofPeakY + 5, cz, cx + 4, roofPeakY + 5, cz + 1, pal.agedBrass, 'brass');

  // Ground-level warden details: reed bundles, dry supply crate, fen ferns
  drawReedBundle(g, 33, 2, 76, -3, -2, 24, pal.reedScreen, pal.netCord);
  drawReedBundle(g, 79, 2, 42, 3, 2, 22, pal.reedScreen, pal.netCord);
  g.box(34, 2, 34, 44, 11, 44, pal.cypressXY, 'timber');
  g.box(36, 12, 36, 42, 18, 42, pal.cypressZY, 'timber');
  for (const [fx, fz] of [[18, 22], [90, 20], [18, 86], [92, 88]]) {
    for (let b = 0; b < 4; b += 1) {
      const a = b * 1.57 + hash2(fx, fz, b) * 0.5;
      drawLine6(g, fx, 2, fz, fx + Math.round(Math.cos(a) * 4), 7 + (b % 3), fz + Math.round(Math.sin(a) * 4), pal.mossGreen, 'foliage', 0.9);
    }
  }

  return g;
}

function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_causeway_mound`,
      minX: -2.6,
      maxX: 2.6,
      minZ: -2.6,
      maxZ: 2.6,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_lower_stair`,
      minX: -0.55,
      maxX: 0.55,
      minZ: -0.6,
      maxZ: 1.15,
      topY: 1.75,
      bottomY: 0.1,
      normal: Object.freeze({ x: 0, y: 0.72, z: -0.69 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_mid_landing`,
      minX: -1.3,
      maxX: 1.3,
      minZ: -1.3,
      maxZ: 1.3,
      topY: 1.75,
      bottomY: 1.65,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_watch_deck`,
      minX: -1.7,
      maxX: 1.7,
      minZ: -1.7,
      maxZ: 1.7,
      topY: 3.3,
      bottomY: 3.15,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishMistfenHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '芦守雾哨高脚瞭望塔',
  nameEn: 'Reed-Warden Fog Watchtower',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
