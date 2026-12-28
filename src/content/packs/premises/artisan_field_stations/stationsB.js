/**
 * @file src/content/packs/premises/artisan_field_stations/stationsB.js
 * Stations 4-5 of `pack_artisan_field_stations`:
 *   4. art_sta_tanner_hide_stretching_frame
 *   5. art_sta_camp_cook_spit_and_prep_bench
 *
 * Reuses shared pure-JS voxel primitives and canonical material guard from `stationsA.js`.
 * Zero Three.js imports, zero matte_voxel, zero static water inside dry tubs,
 * strictly 6-connected and grounded at y === 0 (rawPruned === 0) at LOD0 and LOD1.
 */

import { strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  clamp,
  drawBeam,
  drawCap,
  drawHollowRing,
  drawRectPad,
  drawRopeLashing,
  finishStation,
  hash2,
  lerp,
  makeStationGrid,
  makeStationPalettes,
  setSafe,
} from './stationsA.js';

/**
 * 4. `art_sta_tanner_hide_stretching_frame` (~2.4m x 1.7m x 2.2m)
 * Angled lashed-timber A-frame pelt stretcher laced tight with a warm cured fur hide,
 * beside a dry salt-curing wooden tub (`fluidContainers` dry shell), curved fleshing knife,
 * and stacked rolled tanned hides.
 */
export function buildTannerHideStretchingFrame(ctx = {}) {
  const id = 'art_sta_tanner_hide_stretching_frame';
  const VS = 0.025;
  const g = makeStationGrid(104, 96, 76, VS, [
    'timber', 'endgrain', 'thatch', 'fur', 'stone',
    'iron', 'brass', 'fabric', 'sand', 'soil',
  ]);
  const P = makeStationPalettes();

  // Hard-packed tanner's yard pad (96 x 68 vox = 2.40m x 1.70m, y = 0..1)
  const yardDirt = (x, y, z) => {
    const n = hash2(Math.floor(x / 3), Math.floor(z / 3), 23);
    const fine = hash2(x, z, 71);
    if (n > 0.72) return 0x614b37;
    if (fine > 0.85) return 0x423224;
    return n < 0.28 ? 0x4b3929 : 0x564231;
  };
  drawRectPad(g, 4, 4, 99, 71, 1, yardDirt, 'soil', P.cobbleXZ, 'stone', {
    cornerR: 5,
    curbW: 3,
  });
  // Embedded stepping flagstones near working front
  for (const [sx, sz, sr] of [[24, 56, 6], [42, 58, 5], [70, 56, 6], [84, 48, 5]]) {
    drawCap(g, sx, 1, sz, sr, P.hearthStone, 'stone');
  }
  // Light dry sawdust patch beneath the fleshing bench
  drawCap(g, 76, 1, 26, 11, P.sawdust, 'soil');

  // --- Dominant Left Assembly: Angled Lashed-Timber A-Frame Pelt Stretcher ---
  // Tilted back cleanly (~18 deg): base rests at z = 44 (front) / z = 14 (rear prop legs)
  const fBotL = [12, 2, 44];
  const fBotR = [56, 2, 44];
  const fTopL = [14, 83, 28];
  const fTopR = [54, 83, 28];

  const interpRail = (p0, p1, t) => [
    lerp(p0[0], p1[0], t),
    lerp(p0[1], p1[1], t),
    lerp(p0[2], p1[2], t),
  ];

  // Grounded stone chock footings locking front A-frame butts
  for (const fx of [12, 56]) {
    drawCap(g, fx, 2, 44, 4.2, P.hearthStone, 'stone');
    drawCap(g, fx, 3, 44, 3.0, P.sootStone, 'stone');
  }
  // Twin peeled-log front sloped upright rails (y = 2..86)
  drawBeam(g, fBotL, [14, 86, 27], 2.2, 1.9, P.peeledLog, 'timber');
  drawBeam(g, fBotR, [54, 86, 27], 2.2, 1.9, P.peeledLog, 'timber');
  // Exposed raw endgrain butt caps atop main rails
  drawCap(g, 14, 87, 27, 1.5, P.endgrain, 'endgrain');
  drawCap(g, 54, 87, 27, 1.5, P.endgrain, 'endgrain');

  // Rear diagonal A-frame prop legs bracing firmly from top cross-joint down to y = 2
  const rBotL = [16, 2, 12];
  const rBotR = [52, 2, 12];
  const rTopL = interpRail(fBotL, fTopL, 0.90);
  const rTopR = interpRail(fBotR, fTopR, 0.90);
  drawCap(g, 16, 2, 12, 3.6, P.hearthStone, 'stone');
  drawCap(g, 52, 2, 12, 3.6, P.hearthStone, 'stone');
  drawBeam(g, rBotL, rTopL, 1.9, 1.75, P.logBark, 'timber');
  drawBeam(g, rBotR, rTopR, 1.9, 1.75, P.logBark, 'timber');
  // Side A-frame horizontal tie braces linking front & rear legs
  drawBeam(g, interpRail(fBotL, fTopL, 0.30), interpRail(rBotL, rTopL, 0.30), 1.4, 1.4, P.peeledLog, 'timber');
  drawBeam(g, interpRail(fBotR, fTopR, 0.30), interpRail(rBotR, rTopR, 0.30), 1.4, 1.4, P.peeledLog, 'timber');

  // Top & Bottom horizontal stretcher crossbars spanning outside the stretched hide
  const tBarL = interpRail(fBotL, fTopL, 0.93);
  const tBarR = interpRail(fBotR, fTopR, 0.93);
  const bBarL = interpRail(fBotL, fTopL, 0.16);
  const bBarR = interpRail(fBotR, fTopR, 0.16);
  drawBeam(g, [tBarL[0] - 4, tBarL[1], tBarL[2]], [tBarR[0] + 4, tBarR[1], tBarR[2]], 1.85, 1.85, P.peeledLog, 'timber');
  drawBeam(g, [bBarL[0] - 4, bBarL[1], bBarL[2]], [bBarR[0] + 4, bBarR[1], bBarR[2]], 1.85, 1.85, P.peeledLog, 'timber');
  // Rear diagonal cross-X stabilizer behind the pelt
  drawBeam(g, interpRail(rBotL, rTopL, 0.25), interpRail(rBotR, rTopR, 0.72), 1.15, 1.15, P.logBark, 'timber');
  drawBeam(g, interpRail(rBotR, rTopR, 0.25), interpRail(rBotL, rTopL, 0.72), 1.15, 1.15, P.logBark, 'timber');

  // Helical 6-connected hemp rope lashings wrapping every major timber joint
  drawRopeLashing(g, tBarL[0], tBarL[1], tBarL[2], 2.9, 3, P.rope, 'thatch', 0.65, 'y');
  drawRopeLashing(g, tBarR[0], tBarR[1], tBarR[2], 2.9, 3, P.rope, 'thatch', 0.65, 'y');
  drawRopeLashing(g, bBarL[0], bBarL[1], bBarL[2], 2.9, 3, P.rope, 'thatch', 0.65, 'y');
  drawRopeLashing(g, bBarR[0], bBarR[1], bBarR[2], 2.9, 3, P.rope, 'thatch', 0.65, 'y');
  drawRopeLashing(g, rTopL[0], rTopL[1], rTopL[2], 2.6, 2, P.ropeDark, 'thatch', 0.45, 'x');
  drawRopeLashing(g, rTopR[0], rTopR[1], rTopR[2], 2.6, 2, P.ropeDark, 'thatch', 0.45, 'x');

  // --- Warm Cured Fur Hide Stretched Taut Inside A-Frame Opening ---
  // Parametric coordinate u in [-1, 1] across width, v in [0, 1] bottom..top
  const hidePlanePoint = (u, v) => {
    const tRail = lerp(0.24, 0.85, v);
    const lPt = interpRail(fBotL, fTopL, tRail);
    const rPt = interpRail(fBotR, fTopR, tRail);
    const midX = (lPt[0] + rPt[0]) * 0.5;
    const halfSpan = (rPt[0] - lPt[0]) * 0.5 - 5.2;
    return [midX + u * halfSpan, lPt[1], lPt[2] + 0.5];
  };
  // Authentic deer/wolf hide organic width contour (wide haunches, pinched waist, broad shoulders)
  const hideHalfWidth = (v) => {
    const haunch = Math.exp(-Math.pow((v - 0.16) / 0.18, 2)) * 0.24;
    const waist = -Math.exp(-Math.pow((v - 0.50) / 0.16, 2)) * 0.15;
    const shoulder = Math.exp(-Math.pow((v - 0.80) / 0.17, 2)) * 0.21;
    const taperTop = v > 0.90 ? (v - 0.90) * 2.2 : 0;
    const taperBot = v < 0.08 ? (0.08 - v) * 2.0 : 0;
    return clamp(0.84 + haunch + waist + shoulder - taperTop - taperBot, 0.36, 1.0);
  };

  // Rasterize taut 2-vox-thick cured pelt with smooth radial/dorsal gradient (zero banding!)
  const hideSamples = 72;
  for (let iv = 0; iv <= hideSamples; iv += 1) {
    const v = iv / hideSamples;
    const hw = hideHalfWidth(v);
    for (let iu = -34; iu <= 34; iu += 1) {
      const u = iu / 34;
      if (Math.abs(u) > hw) continue;
      const edgeNorm = Math.abs(u) / Math.max(0.05, hw);
      const isBorder = edgeNorm > 0.89 || v < 0.05 || v > 0.95;
      const [hx, hy, hz] = hidePlanePoint(u, v);
      const ix = Math.round(hx);
      const iy = Math.round(hy);
      const iz = Math.round(hz);
      const dorsal = Math.exp(-Math.pow(u / 0.14, 2));
      const flankShade = edgeNorm * 0.12;
      const furHex = isBorder
        ? 0xcfa474
        : (dorsal > 0.62 ? 0x6f3e20 : (dorsal > 0.25 ? 0x8f5630 : (flankShade > 0.07 ? 0xb47f4f : 0xa36d3e)));
      const backHex = isBorder ? 0xcfa474 : 0xbd9062;
      // Continuous 2-vox-thick slab along exact rounded Z
      setSafe(g, ix, iy, iz, furHex, 'fur');
      setSafe(g, ix, iy, iz - 1, backHex, 'fur');
    }
  }
  // Small corner pelt leg flaps stretched subtly toward corners
  const cornerFlaps = [
    [hidePlanePoint(-0.82, 0.14), hidePlanePoint(-0.98, 0.08)],
    [hidePlanePoint(0.82, 0.14), hidePlanePoint(0.98, 0.08)],
    [hidePlanePoint(-0.80, 0.84), hidePlanePoint(-0.95, 0.90)],
    [hidePlanePoint(0.80, 0.84), hidePlanePoint(0.95, 0.90)],
  ];
  for (const [p0, p1] of cornerFlaps) {
    drawBeam(g, p0, p1, 1.3, 0.9, P.hideCream, 'fur');
  }

  // Taut 6-connected hemp lacing cords + brass grommets tying hide edges to all 4 A-frame poles!
  // Left & Right edge lacing (5 per side)
  for (let i = 0; i <= 5; i += 1) {
    const v = lerp(0.10, 0.90, i / 5);
    const hw = hideHalfWidth(v);
    const tRail = lerp(0.24, 0.85, v);
    const railL = interpRail(fBotL, fTopL, tRail);
    const railR = interpRail(fBotR, fTopR, tRail);
    const edgeL = hidePlanePoint(-hw, v);
    const edgeR = hidePlanePoint(hw, v);
    setSafe(g, edgeL[0], edgeL[1], edgeL[2] + 1, P.brass, 'brass');
    setSafe(g, edgeR[0], edgeR[1], edgeR[2] + 1, P.brass, 'brass');
    strand(g, [edgeL.map(Math.round), railL.map(Math.round)], P.rope, 0, 'thatch');
    strand(g, [edgeR.map(Math.round), railR.map(Math.round)], P.rope, 0, 'thatch');
  }
  // Top & Bottom edge lacing (5 top, 5 bottom)
  for (let i = 0; i < 5; i += 1) {
    const u = lerp(-0.62, 0.62, i / 4);
    const topEdge = hidePlanePoint(u, 0.96);
    const botEdge = hidePlanePoint(u, 0.04);
    const topAnchor = [lerp(tBarL[0] + 6, tBarR[0] - 6, i / 4), tBarL[1], tBarL[2]];
    const botAnchor = [lerp(bBarL[0] + 6, bBarR[0] - 6, i / 4), bBarL[1], bBarL[2]];
    setSafe(g, topEdge[0], topEdge[1], topEdge[2] + 1, P.brass, 'brass');
    setSafe(g, botEdge[0], botEdge[1], botEdge[2] + 1, P.brass, 'brass');
    strand(g, [topEdge.map(Math.round), topAnchor.map(Math.round)], P.rope, 0, 'thatch');
    strand(g, [botEdge.map(Math.round), botAnchor.map(Math.round)], P.rope, 0, 'thatch');
  }

  // --- Right Front: Dry Salt-Curing Wooden Coopered Tub (`fluidContainers` dry shell!) ---
  const tubX = 80;
  const tubZ = 50;
  const tubH = 21;
  // Closed solid bottom floor of dry wooden tub (y = 2..4)
  for (let y = 2; y <= 4; y += 1) {
    drawCap(g, tubX, y, tubZ, 12.2, P.oakDarkXZ, 'timber');
  }
  // Hollow flared stave walls (y = 5..22, COMPLETELY DRY inside!)
  for (let y = 5; y <= 2 + tubH; y += 1) {
    const t = (y - 5) / (tubH - 3);
    const rOut = lerp(12.2, 13.8, t);
    const rIn = rOut - 2.1;
    const isHoop = y === 7 || y === 14 || y === 21;
    drawHollowRing(g, tubX, y, tubZ, rOut, rIn, isHoop ? P.iron : P.oakXY, isHoop ? 'iron' : 'timber');
    if (isHoop) {
      drawHollowRing(g, tubX, y, tubZ, rOut + 0.4, rOut - 0.1, P.ironDark, 'iron');
    }
  }
  // Raised carved side ear handles on tub rim
  for (const side of [-1, 1]) {
    g.box(tubX + side * 12, 23, tubZ - 2, tubX + side * 14, 27, tubZ + 2, P.oakDarkZY, 'timber');
    drawBeam(g, [tubX + side * 13, 25, tubZ - 2], [tubX + side * 13, 25, tubZ + 2], 0.7, 0.7, P.rope, 'thatch');
  }
  // Dry coarse crystalline curing salt mound dusted on bottom corner inside tub (material 'sand')
  for (let dz = -9; dz <= 6; dz += 1) {
    for (let dx = -9; dx <= 8; dx += 1) {
      const d = Math.hypot(dx + 1.5, dz + 1.5);
      if (d <= 8.5) {
        const mh = Math.max(0, Math.round((1 - d / 8.8) * 4.5));
        for (let dy = 0; dy < mh; dy += 1) {
          setSafe(g, tubX + dx, 5 + dy, tubZ + dz, P.salt, 'sand');
        }
      }
    }
  }
  // Carved wooden salt scoop resting diagonally inside tub leaning against rim
  drawBeam(g, [tubX - 2, 7, tubZ], [tubX + 10, 26, tubZ - 4], 1.1, 0.9, P.endgrain, 'endgrain');
  g.ellipsoid(tubX - 3, 7, tubZ + 1, 2.5, 1.3, 2.0, P.endgrain, 'endgrain');

  // --- Right Rear: Low Tanner's Bench, Curved Fleshing Knife & Stacked Rolled Hides ---
  // Stout low bench (x = 64..95, z = 12..34, top y = 21)
  for (const [lx, lz] of [[66, 14], [91, 14], [66, 30], [91, 30]]) {
    g.box(lx, 2, lz, lx + 3, 19, lz + 3, P.oakDarkXY, 'timber');
  }
  g.box(64, 19, 12, 95, 21, 34, P.oakXZ, 'timber');
  g.box(64, 19, 34, 95, 21, 34, P.endgrain, 'endgrain');
  g.box(66, 9, 15, 93, 10, 31, P.oakDarkXZ, 'timber');

  // Curved two-handled iron fleshing knife resting flat on bench top
  const bladePts = [];
  for (let s = 0; s <= 16; s += 1) {
    const t = (s / 16) * 2 - 1;
    bladePts.push([Math.round(79 + t * 9.5), 22, Math.round(25 - Math.cos(t * Math.PI * 0.5) * 4.2)]);
  }
  strand(g, bladePts, P.steelEdge, 0, 'iron');
  drawBeam(g, [69, 22, 25], [65, 22, 28], 1.2, 1.1, P.endgrain, 'endgrain');
  drawBeam(g, [89, 22, 25], [93, 22, 28], 1.2, 1.1, P.endgrain, 'endgrain');
  // Small bone awl & folded linen rag beside knife
  drawBeam(g, [67, 22, 16], [76, 22, 18], 0.65, 0.45, P.endgrain, 'endgrain');
  g.box(82, 22, 15, 91, 23, 21, P.linen, 'fabric');

  // Stacked rolled tanned leather hides underneath bench shelf (pyramid of 3 rolls) & beside tub (2 rolls)
  const drawHideRoll = (cx, cy, cz, len, r, colFn, tieAxis = 'z') => {
    const p0 = tieAxis === 'z' ? [cx, cy, cz - len * 0.5] : [cx - len * 0.5, cy, cz];
    const p1 = tieAxis === 'z' ? [cx, cy, cz + len * 0.5] : [cx + len * 0.5, cy, cz];
    drawBeam(g, p0, p1, r, r, colFn, 'fur');
    // Spiral cream flesh edge visible on both end faces
    drawCap(g, p0[0], p0[1], p0[2], Math.max(0.8, r * 0.45), P.hideCream, 'fur');
    // Twine tie wrapping roll waist
    drawRopeLashing(g, cx, cy, cz, r + 0.5, 2, P.rope, 'thatch', 0.3, tieAxis);
  };
  drawHideRoll(75, 13, 22, 16, 2.7, P.hideRusset, 'z');
  drawHideRoll(83, 13, 22, 16, 2.7, P.hideWarm, 'z');
  drawHideRoll(79, 17, 22, 15, 2.4, P.hideOchre, 'z');
  // Large tanned hide rolls standing upright beside bench edge (grounded on pad y = 2)
  drawBeam(g, [61, 2, 17], [61, 28, 17], 3.3, 3.2, P.hideRusset, 'fur');
  drawHollowRing(g, 61, 28, 17, 3.0, 1.4, P.hideCream, 'fur');
  drawRopeLashing(g, 61, 16, 17, 3.7, 2, P.rope, 'thatch', 0.35, 'y');

  drawBeam(g, [59, 2, 26], [59, 23, 26], 2.9, 2.8, P.hideDark, 'fur');
  drawHollowRing(g, 59, 23, 26, 2.6, 1.1, P.hideCream, 'fur');
  drawRopeLashing(g, 59, 12, 26, 3.3, 2, P.rope, 'thatch', 0.3, 'y');

  // Vertical capacity estimate for hollow salt tub cavity (approx 0.62m dia x 0.48m depth)
  return finishStation(id, g, ctx, {
    forbidStaticWater: true,
    fluidContainers: [
      {
        id: 'salt_curing_tub_shell',
        kind: 'open_wooden_tub',
        closedShell: true,
        dry: true,
        dryShell: true,
        forbidStaticWater: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        capacityLiters: 145.0,
        rimY: +(23 * VS).toFixed(4),
        material: 'timber',
      },
    ],
  });
}

/**
 * 5. `art_sta_camp_cook_spit_and_prep_bench` (~2.6m x 1.8m x 1.9m)
 * Field and tavern outdoor culinary station pairing a stone-lined ember grill pit +
 * cast-iron simmering stew cauldron with a thick butcher chopping block, hanging
 * dried-pepper and herb rack, cleaver, and spice bowls.
 */
export function buildCampCookSpitAndPrepBench(ctx = {}) {
  const id = 'art_sta_camp_cook_spit_and_prep_bench';
  const VS = 0.025;
  const g = makeStationGrid(112, 84, 80, VS, [
    'stone', 'ashlar', 'timber', 'endgrain', 'iron', 'emissive_rune',
    'glaze', 'foliage', 'thatch', 'brass', 'plaster', 'fur',
  ]);
  const P = makeStationPalettes();

  // Unified field flagstone hearth terrace pad (104 x 72 vox = 2.60m x 1.80m, y = 0..1)
  drawRectPad(g, 4, 4, 107, 75, 1, P.cobbleXZ, 'ashlar', P.hearthStone, 'stone', {
    cornerR: 6,
    curbW: 3,
  });

  // --- Left Half: Stone-Lined Ember Grill Pit, Simmering Cauldron & Roasting Spit ---
  const fCx = 32;
  const fCz = 40;
  // Scorched ash & charcoal pit base (y = 2..3)
  drawCap(g, fCx, 2, fCz, 18.0, P.sootStone, 'stone');
  drawCap(g, fCx, 3, fCz, 14.5, P.sootStone, 'ashlar');
  // Thick irregular stacked fieldstone fire-ring (y = 2..12)
  for (let aDeg = 0; aDeg < 360; aDeg += 8) {
    const a = (aDeg * Math.PI) / 180;
    const wob = Math.sin(a * 5.0) * 1.1;
    const rx = fCx + Math.cos(a) * (17.2 + wob);
    const rz = fCz + Math.sin(a) * (16.5 + wob);
    const h = 8 + Math.round(hash2(aDeg, 7, 19) * 3.5);
    g.ellipsoid(rx, 2 + h * 0.5, rz, 3.6, h * 0.52, 3.4, aDeg % 16 === 0 ? P.hearthStone : P.sootStone, 'stone');
  }
  // Glowing ember bed & layered warm flame tongues welded straight to pit floor
  for (let dz = -12; dz <= 12; dz += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 11.8) {
        const isChar = d > 9.6 && hash2(dx, dz, 31) > 0.35;
        setSafe(g, fCx + dx, 4, fCz + dz, isChar ? P.sootStone : P.emberOuter, isChar ? 'stone' : 'emissive_rune');
        if (d <= 8.5) {
          setSafe(g, fCx + dx, 5, fCz + dz, d < 5.0 ? P.emberCore : P.emberOuter, 'emissive_rune');
        }
        if (d <= 5.5 && hash2(dx, dz, 5) > 0.3) {
          setSafe(g, fCx + dx, 6, fCz + dz, P.emberCore, 'emissive_rune');
        }
      }
    }
  }
  // Crossed charred firewood logs beneath flames
  drawBeam(g, [fCx - 11, 5, fCz - 7], [fCx + 11, 6, fCz + 7], 1.6, 1.4, P.logBark, 'timber');
  drawBeam(g, [fCx - 10, 5, fCz + 8], [fCx + 10, 6, fCz - 8], 1.5, 1.3, P.logBark, 'timber');
  // Flame licks curving up toward cauldron & roast spit
  drawBeam(g, [fCx - 4, 5, fCz - 2], [fCx - 3, 17, fCz - 1], 1.7, 0.7, P.emberOuter, 'emissive_rune');
  drawBeam(g, [fCx + 3, 5, fCz - 3], [fCx + 2, 19, fCz - 2], 1.8, 0.7, P.emberCore, 'emissive_rune');
  drawBeam(g, [fCx, 5, fCz + 5], [fCx + 1, 15, fCz + 4], 1.6, 0.65, P.emberOuter, 'emissive_rune');

  // Heavy wrought-iron A-frame cooking gantry uprights anchored solidly into pit stones
  const postL = fCx - 20;
  const postR = fCx + 20;
  const topY = 54;
  for (const px of [postL, postR]) {
    drawCap(g, px, 2, fCz - 12, 3.0, P.hearthStone, 'stone');
    drawCap(g, px, 2, fCz + 12, 3.0, P.hearthStone, 'stone');
    drawBeam(g, [px, 2, fCz - 12], [px, topY, fCz - 3], 1.3, 1.1, P.ironDark, 'iron');
    drawBeam(g, [px, 2, fCz + 12], [px, topY, fCz - 3], 1.3, 1.1, P.ironDark, 'iron');
    drawCap(g, px, topY + 2, fCz - 3, 1.8, P.brass, 'brass');
  }
  // Forged horizontal cauldron crossbar (y = 54) + lower spit rod crutches
  drawBeam(g, [postL - 3, topY, fCz - 3], [postR + 3, topY, fCz - 3], 1.35, 1.35, P.iron, 'iron');

  // --- Cast-Iron Simmering Stew Cauldron suspended on 6-connected chain ---
  const potX = fCx - 4;
  const potZ = fCz - 3;
  // 6-connected iron hanging chain from crossbar y = 54 down to bail arch y = 39
  drawBeam(g, [potX, topY, potZ], [potX, 39, potZ], 0.9, 0.9, P.iron, 'iron');
  for (let y = 42; y <= 52; y += 3) {
    setSafe(g, potX + ((y % 6 === 0) ? 1 : 0), y, potZ + ((y % 6 === 0) ? 0 : 1), P.ironDark, 'iron');
  }
  // Cauldron arched iron bail handle + brass lug rivets
  const bailPts = [];
  for (let s = 0; s <= 18; s += 1) {
    const a = (s / 18) * Math.PI;
    bailPts.push([Math.round(potX - Math.cos(a) * 10.5), Math.round(30 + Math.sin(a) * 9.5), potZ]);
  }
  strand(g, bailPts, P.iron, 0, 'iron');
  // Thick bulbous cast-iron cauldron belly (y = 17..32)
  for (let y = 17; y <= 32; y += 1) {
    const ny = (y - 23.5) / 8.5;
    const rOut = y >= 31 ? 9.8 : Math.max(4.5, 10.2 * Math.sqrt(Math.max(0.0, 1.0 - ny * ny * 0.72)));
    if (y <= 19) {
      drawCap(g, potX, y, potZ, rOut, P.ironDark, 'iron');
    } else {
      drawHollowRing(g, potX, y, potZ, rOut, rOut - 1.9, y === 32 ? P.iron : P.ironDark, 'iron');
    }
  }
  // Brass side lug rings
  g.box(potX - 11, 29, potZ - 1, potX - 9, 31, potZ + 1, P.brass, 'brass');
  g.box(potX + 9, 29, potZ - 1, potX + 11, 31, potZ + 1, P.brass, 'brass');
  // Bubbling savory stew surface inside cauldron (material 'glaze', zero static water!)
  drawCap(g, potX, 29, potZ, 8.2, P.stewRich, 'glaze');
  drawCap(g, potX, 30, potZ, 7.6, P.stewBroth, 'glaze');
  // Floating diced carrots, green herbs & potato chunks
  setSafe(g, potX - 3, 31, potZ + 2, P.carrot, 'foliage');
  setSafe(g, potX + 2, 31, potZ - 2, P.carrot, 'foliage');
  setSafe(g, potX + 3, 31, potZ + 3, P.herbTip, 'foliage');
  setSafe(g, potX - 2, 31, potZ - 3, P.herbMid, 'foliage');
  setSafe(g, potX, 31, potZ + 1, P.garlic, 'plaster');
  // Wooden stirring ladle protruding diagonally out over cauldron rim
  drawBeam(g, [potX - 2, 29, potZ + 1], [potX + 9, 41, potZ + 7], 0.9, 0.75, P.endgrain, 'endgrain');

  // --- Forward Rotating Roast Spit + Sizzling Meat over Grill Pit ---
  const spitZ = fCz + 10;
  const spitY = 20;
  drawBeam(g, [postL, 12, spitZ - 2], [postL, spitY, spitZ], 1.1, 1.0, P.iron, 'iron');
  drawBeam(g, [postR, 12, spitZ - 2], [postR, spitY, spitZ], 1.1, 1.0, P.iron, 'iron');
  // Forged spit rod + wooden hand crank on left end
  drawBeam(g, [postL - 5, spitY, spitZ], [postR + 3, spitY, spitZ], 0.85, 0.85, P.steel, 'iron');
  drawBeam(g, [postL - 5, spitY, spitZ], [postL - 5, spitY + 7, spitZ], 0.8, 0.8, P.iron, 'iron');
  drawBeam(g, [postL - 5, spitY + 7, spitZ], [postL - 10, spitY + 7, spitZ], 1.0, 1.0, P.endgrain, 'endgrain');
  // Savory glazed roast meat haunch with bone ends
  g.ellipsoid(fCx + 3, spitY, spitZ, 8.2, 4.4, 4.4, P.roastMeat, 'fur');
  g.ellipsoid(fCx + 2, spitY - 1, spitZ + 1, 6.2, 3.2, 3.6, P.roastChar, 'fur');
  drawCap(g, fCx - 6, spitY, spitZ, 1.8, P.bone, 'plaster');
  drawCap(g, fCx + 12, spitY, spitZ, 1.8, P.bone, 'plaster');

  // Small iron grill grate on right side of fire-ring with sizzling peppers
  g.box(fCx + 8, 12, fCz - 8, fCx + 18, 12, fCz + 3, P.ironDark, 'iron');
  for (let gx = fCx + 9; gx <= fCx + 17; gx += 2) {
    drawBeam(g, [gx, 13, fCz - 7], [gx, 13, fCz + 2], 0.45, 0.45, P.iron, 'iron');
  }
  setSafe(g, fCx + 11, 14, fCz - 3, P.pepperRed, 'foliage');
  setSafe(g, fCx + 12, 13, fCz - 3, P.pepperRed, 'foliage');
  setSafe(g, fCx + 15, 14, fCz - 1, P.pepperOrange, 'foliage');

  // --- Right Half: Thick Butcher Chopping Block & Prep Bench ---
  const bX0 = 60;
  const bX1 = 101;
  const bZ0 = 16;
  const bZ1 = 56;
  // Four stout oak legs braced with firewood storage shelf (y = 2..28)
  for (const [lx, lz] of [[bX0 + 2, bZ0 + 2], [bX1 - 6, bZ0 + 2], [bX0 + 2, bZ1 - 6], [bX1 - 6, bZ1 - 6]]) {
    g.box(lx, 2, lz, lx + 4, 28, lz + 4, P.oakDarkXY, 'timber');
    g.box(lx - 1, 2, lz - 1, lx + 5, 4, lz + 5, P.ironDark, 'iron');
  }
  // Open lower firewood rack (y = 9..10) stacked with split oak hearth logs
  g.box(bX0 + 2, 9, bZ0 + 2, bX1 - 2, 10, bZ1 - 2, P.oakDarkXZ, 'timber');
  for (let i = 0; i < 4; i += 1) {
    drawBeam(g, [bX0 + 6 + i * 8, 13, bZ0 + 8], [bX0 + 6 + i * 8, 13, bZ1 - 8], 2.5, 2.3, P.logBark, 'timber');
    drawCap(g, bX0 + 6 + i * 8, 13, bZ1 - 8, 1.9, P.endgrain, 'endgrain');
  }
  for (let i = 0; i < 3; i += 1) {
    drawBeam(g, [bX0 + 10 + i * 8, 16, bZ0 + 10], [bX0 + 10 + i * 8, 16, bZ1 - 10], 2.2, 2.1, P.logBark, 'timber');
    drawCap(g, bX0 + 10 + i * 8, 16, bZ1 - 10, 1.6, P.endgrain, 'endgrain');
  }

  // Thick Butcher Endgrain Chopping Block Slab (y = 28..35, iron-banded skirt!)
  g.box(bX0, 28, bZ0, bX1, 33, bZ1, P.oakXY, 'timber');
  g.box(bX0 + 1, 34, bZ0 + 1, bX1 - 1, 35, bZ1 - 1, P.endgrainBlock, 'endgrain');
  // Riveted iron hoop bands locking butcher block together
  g.box(bX0 - 1, 30, bZ0 - 1, bX1 + 1, 31, bZ0, P.ironDark, 'iron');
  g.box(bX0 - 1, 30, bZ1, bX1 + 1, 31, bZ1 + 1, P.ironDark, 'iron');
  g.box(bX0 - 1, 30, bZ0, bX0, 31, bZ1, P.ironDark, 'iron');
  g.box(bX1, 30, bZ0, bX1 + 1, 31, bZ1, P.ironDark, 'iron');
  for (const rx of [bX0 + 6, bX0 + 20, bX1 - 6]) {
    setSafe(g, rx, 30, bZ1 + 2, P.brass, 'brass');
  }

  // --- Prep Bench Props: Butcher Cleaver, Bread, Cheese, Herbs & 3 Glazed Spice Bowls ---
  // Forged steel cleaver wedged upright into chopping block with dark forged spine & bright edge
  g.box(69, 35, 38, 70, 44, 49, P.steel, 'iron');
  g.box(69, 35, 38, 70, 36, 49, P.steelEdge, 'iron');
  g.box(69, 43, 38, 70, 44, 49, P.ironDark, 'iron');
  setSafe(g, 69, 41, 47, P.sootStone, 'stone'); // hanging hole visual dot
  drawBeam(g, [69.5, 43, 49], [69.5, 46, 56], 1.25, 1.15, P.heartDark, 'timber');
  setSafe(g, 69, 44, 51, P.brassBright, 'brass');
  setSafe(g, 69, 45, 54, P.brassBright, 'brass');

  // Crusty rustic bread loaf + sliced amber cheese wedge + chopped herbs
  g.ellipsoid(82, 37, 45, 5.2, 2.8, 3.6, P.breadCrust, 'plaster');
  g.box(88, 36, 43, 94, 38, 49, P.cheese, 'plaster');
  g.ellipsoid(75, 36, 30, 3.6, 1.3, 2.8, P.herbMid, 'foliage');
  setSafe(g, 79, 36, 31, P.carrot, 'foliage');

  // 3 Glazed Ceramic Spice Bowls lined neatly along right rear edge
  const drawSpiceBowl = (cx, cz, bowlCol, spiceCol, spiceMat) => {
    drawCap(g, cx, 36, cz, 3.2, bowlCol, 'glaze');
    drawHollowRing(g, cx, 37, cz, 4.1, 2.4, bowlCol, 'glaze');
    drawHollowRing(g, cx, 38, cz, 4.5, 2.9, bowlCol, 'glaze');
    drawCap(g, cx, 37, cz, 2.6, spiceCol, spiceMat);
    drawCap(g, cx, 38, cz, 1.9, spiceCol, spiceMat);
  };
  drawSpiceBowl(68, 25, P.ceramicCobalt, P.spicePaprika, 'foliage');
  drawSpiceBowl(80, 25, P.ceramicOchre, P.spiceTurmeric, 'foliage');
  drawSpiceBowl(92, 25, P.ceramicSage, P.herbTip, 'foliage');

  // --- Overhead Hanging Dried-Pepper & Herb Gantry Rack (y = 35..74) ---
  const rZ = 20;
  g.box(bX0 + 1, 35, rZ - 2, bX0 + 4, 71, rZ + 2, P.oakDarkXY, 'timber');
  g.box(bX1 - 4, 35, rZ - 2, bX1 - 1, 71, rZ + 2, P.oakDarkXY, 'timber');
  // Small pitched weather overhang cap atop rack (y = 71..76)
  drawBeam(g, [bX0 - 2, 70, rZ], [bX1 + 2, 70, rZ], 2.1, 2.1, P.oakXY, 'timber');
  g.box(bX0 - 3, 72, rZ - 6, bX1 + 3, 73, rZ + 6, P.heartDark, 'timber');
  g.box(bX0 - 1, 74, rZ - 3, bX1 + 1, 75, rZ + 3, P.heartXY, 'timber');
  // Diagonal brace knees anchoring uprights securely
  drawBeam(g, [bX0 + 3, 60, rZ], [bX0 + 10, 69, rZ], 1.1, 1.1, P.oakDarkXY, 'timber');
  drawBeam(g, [bX1 - 3, 60, rZ], [bX1 - 10, 69, rZ], 1.1, 1.1, P.oakDarkXY, 'timber');

  // Alternating Hanging Dried Chili-Pepper Ristras, Garlic Braids & Herb Bundles!
  const drawHangingGarland = (hx, len, podCol, podMat, seed) => {
    // Forged iron S-hook collar welded directly around timber crossbar at y = 69..70
    g.box(hx, 68, rZ - 1, hx, 70, rZ + 1, P.ironDark, 'iron');
    drawBeam(g, [hx, 68, rZ], [hx, 69 - len, rZ], 0.55, 0.5, P.rope, 'thatch');
    for (let dy = 3; dy <= len; dy += 3) {
      const a = dy * 1.4 + seed;
      const ox = Math.cos(a) * 1.8;
      const oz = Math.sin(a) * 1.8;
      drawBeam(g, [hx, 69 - dy, rZ], [hx + ox, 67 - dy, rZ + oz], 1.25, 0.7, podCol, podMat);
    }
  };
  drawHangingGarland(69, 19, P.pepperRed, 'foliage', 1);
  drawHangingGarland(76, 17, P.garlic, 'plaster', 2);
  drawHangingGarland(83, 20, P.herbMid, 'foliage', 3);
  drawHangingGarland(90, 18, P.pepperOrange, 'foliage', 4);
  // Hanging gleaming brass skimmer spoon on end hook
  drawBeam(g, [bX1 - 5, 69, rZ + 1], [bX1 - 5, 51, rZ + 1], 0.55, 0.55, P.brass, 'brass');
  drawCap(g, bX1 - 5, 50, rZ + 1, 2.4, P.brassBright, 'brass');

  return finishStation(id, g, ctx, {
    forbidStaticWater: false,
  });
}

export const ARTISAN_STATIONS_B_BUILDERS = Object.freeze({
  art_sta_tanner_hide_stretching_frame: buildTannerHideStretchingFrame,
  art_sta_camp_cook_spit_and_prep_bench: buildCampCookSpitAndPrepBench,
});
