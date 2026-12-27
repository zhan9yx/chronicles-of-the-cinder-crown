/**
 * @file src/content/packs/props_wilds/monster_lairs_t1_t3/t2WarbandCamps.js
 * 6 Tier-2 Race Warband Camp structures (medium 3.8m-6.8m footprints).
 * Zero Three.js imports, zero matte_voxel, strictly grounded at y = 0.
 */

import {
  drawBanner,
  drawBarrel,
  drawBeam,
  drawBoneCurve,
  drawCap,
  drawChain,
  drawGroundPad,
  drawHangingLantern,
  drawRockMound,
  drawRopeLashing,
  drawSkull,
  drawWeaponCleaver,
  finishLair,
  hash2,
  hash3,
  makeLairGrid,
  makePalettes,
  mixHex,
} from './lairBuilders.js';

/**
 * 6. `mlair_t2_goblin_hide_tent_and_rack`
 * Slanted scrap-hide raid tent (~4.5m x 3.4m) with stitched patch panels, bone ridge-pole,
 * cooking spit frame, and attached notched timber weapon-rack holding crude cleavers.
 */
export function buildGoblinHideTentAndRack(ctx = {}) {
  const id = 'mlair_t2_goblin_hide_tent_and_rack';
  const VS = 0.03125;
  const g = makeLairGrid(154, 96, 122, VS, [
    'timber', 'endgrain', 'stone', 'soil', 'fur', 'fabric', 'plaster', 'thatch', 'iron', 'forged_metal', 'brass', 'emissive_rune',
  ]);
  const P = makePalettes();
  const cx = 74;
  const cz = 60;

  drawGroundPad(g, cx, cz, 70, 52, 1, P.soilDark, 'soil', {
    edgeColorFn: P.mud,
    pebbleColorFn: P.stoneDark,
    seed: 141,
  });

  // Slanted tent zone on left/rear (x: 16..102, z: 16..88)
  const ridgeZ = 46;
  const ridgeY0 = 70; // front-left higher peak
  const ridgeY1 = 56; // rear-right lower slope
  const xL = 18;
  const xR = 98;

  // Front & rear bone-tipped support poles
  drawBeam(g, [xL, 0, ridgeZ], [xL, ridgeY0 + 8, ridgeZ], 2.5, 1.8, P.barkXY, 'timber', { bendX: -1.5 });
  drawBeam(g, [xR, 0, ridgeZ], [xR, ridgeY1 + 8, ridgeZ], 2.4, 1.7, P.barkZY, 'timber', { bendX: 1.5 });
  // Curved tusk spikes capping pole tops
  drawBoneCurve(g, [[xL, ridgeY0 + 5, ridgeZ, 1.6], [xL - 5, ridgeY0 + 14, ridgeZ - 3, 0.9], [xL - 8, ridgeY0 + 19, ridgeZ - 5, 0.5]], P.bone, P.tuskIvory, 'plaster');
  drawBoneCurve(g, [[xR, ridgeY1 + 5, ridgeZ, 1.6], [xR + 5, ridgeY1 + 14, ridgeZ + 2, 0.9], [xR + 8, ridgeY1 + 18, ridgeZ + 4, 0.5]], P.boneAged, P.tuskIvory, 'plaster');

  // Heavy bone ridge-pole spanning between peaks
  drawBoneCurve(g, [
    [xL - 5, ridgeY0 + 1, ridgeZ, 2.0],
    [(xL + xR) / 2, (ridgeY0 + ridgeY1) / 2 + 1, ridgeZ + 1, 2.2],
    [xR + 5, ridgeY1 + 1, ridgeZ, 1.9],
  ], P.bone, P.tuskIvory, 'plaster');
  drawRopeLashing(g, xL, ridgeY0, ridgeZ, 3.3, 3, P.rope, 'thatch');
  drawRopeLashing(g, xR, ridgeY1, ridgeZ, 3.1, 3, P.rope, 'thatch');

  // Angled side rafters & ground stakes anchoring tent canopy
  const sideZs = [16, 78];
  for (const sz of sideZs) {
    for (const rx of [xL + 2, cx - 16, xR - 2]) {
      const u = (rx - xL) / (xR - xL);
      const ry = ridgeY0 + (ridgeY1 - ridgeY0) * u;
      drawBeam(g, [rx, 0, sz], [rx, ry, ridgeZ], 1.4, 1.1, P.barkDark, 'timber');
    }
  }

  // Draped stitched patchwork hide panels (front slope + back slope)
  const patches = [P.hideBrown, P.hideDark, P.hideTan, P.hideOchre, P.furGrey];
  for (let x = xL - 4; x <= xR + 4; x += 1) {
    const u = Math.max(0, Math.min(1, (x - xL) / (xR - xL)));
    const rY = ridgeY0 + (ridgeY1 - ridgeY0) * u + 1;
    // Leave front entrance bay partly open on front slope (z > ridgeZ)
    for (let z = 14; z <= 82; z += 1) {
      const isBack = z <= ridgeZ;
      const v = isBack ? (ridgeZ - z) / (ridgeZ - 14) : (z - ridgeZ) / (82 - ridgeZ);
      if (!isBack && u > 0.25 && u < 0.72 && v > 0.42) continue; // open front doorway flap
      const edgeNoise = Math.sin(x * 0.28) * 0.06;
      if (v > 0.96 + edgeNoise) continue;

      const dropY = rY * (1 - v * (isBack ? 0.95 : 0.88));
      const sag = Math.sin(v * Math.PI) * 5.0 + Math.sin(u * Math.PI * 3) * 1.4;
      const py = Math.max(1, Math.round(dropY - sag));
      const pIdx = Math.abs(Math.floor(u * 4 + Math.sin(v * 3) * 0.3) + Math.floor(v * 2) * 3) % patches.length;
      const isSeam = (Math.abs(u * 4 - Math.round(u * 4)) < 0.045 || Math.abs(v * 2 - Math.round(v * 2)) < 0.055);
      const isStitch = isSeam && ((x + z) & 2) === 0;
      const col = isStitch ? 0xc2ab80 : (isSeam ? mixHex(patches[pIdx](x, py, z), 0x22170e, 0.45) : patches[pIdx](x, py, z));
      const mat = isStitch ? 'thatch' : 'fur';
      g.set(x, py, z, col, mat);
      if (py > 1) g.set(x, py - 1, z, patches[pIdx](x, py - 1, z), 'fur');
      if (py > 2) g.set(x, py - 2, z, patches[pIdx](x, py - 2, z), 'fur');
    }
  }
  // Tie back stakes & guy ropes on front awning corners
  for (const gx of [xL - 8, xR + 8]) {
    drawBeam(g, [gx, 0, 88], [gx + (gx < cx ? -2 : 2), 14, 92], 1.3, 1.0, P.barkDark, 'timber');
    drawBeam(g, [gx < cx ? xL : xR, gx < cx ? ridgeY0 : ridgeY1, ridgeZ], [gx, 11, 90], 0.65, 0.65, P.rope, 'thatch');
  }

  // Interior fur bedroll & loot crate inside tent mouth
  for (let x = 34; x <= 68; x += 1) {
    for (let z = 30; z <= 42; z += 1) {
      const dist = Math.hypot((z - 36) / 6, (x - 51) / 18);
      if (dist <= 1.0) g.set(x, Math.round(2 + Math.cos(dist * 1.4) * 3), z, P.furDark(x, 2, z), 'fur');
    }
  }
  g.box(68, 1, 28, 86, 15, 44, P.plankXY, 'timber');
  g.box(68, 13, 28, 86, 15, 44, P.iron, 'iron');

  // Attached notched timber weapon-rack on right side (x: 104..142, z: 32..56)
  const wrZ = 42;
  drawBeam(g, [106, 0, wrZ - 10], [106, 46, wrZ - 2], 1.8, 1.5, P.barkDark, 'timber');
  drawBeam(g, [106, 0, wrZ + 10], [106, 46, wrZ + 2], 1.8, 1.5, P.barkDark, 'timber');
  drawBeam(g, [140, 0, wrZ - 10], [140, 46, wrZ - 2], 1.8, 1.5, P.barkDark, 'timber');
  drawBeam(g, [140, 0, wrZ + 10], [140, 46, wrZ + 2], 1.8, 1.5, P.barkDark, 'timber');
  g.box(102, 16, wrZ - 2, 144, 19, wrZ + 2, P.barkXY, 'timber');
  g.box(102, 38, wrZ - 2, 144, 42, wrZ + 2, P.plankXY, 'timber');
  drawRopeLashing(g, 106, 40, wrZ, 2.8, 2, P.rope, 'thatch');
  drawRopeLashing(g, 140, 40, wrZ, 2.8, 2, P.rope, 'thatch');
  // 3 crude notched goblin cleavers + jagged spear
  drawWeaponCleaver(g, 113, 2, wrZ + 1, 36, P.barkXY, P.steel, P.ironRust);
  drawWeaponCleaver(g, 123, 2, wrZ + 1, 33, P.barkDark, P.iron, P.ironRust);
  drawWeaponCleaver(g, 133, 2, wrZ + 1, 38, P.barkXY, P.steel, P.iron);
  // Leaning crude spear at left rack end
  drawBeam(g, [103, 1, wrZ + 6], [100, 62, wrZ + 1], 1.0, 0.8, P.barkXY, 'timber');
  g.box(99, 62, wrZ, 101, 70, wrZ + 2, P.steel, 'forged_metal');

  // Foreground cooking spit & ember fire ring (x: 108..136, z: 74..102)
  const fx = 114;
  const fz = 88;
  for (let s = 0; s < 14; s += 1) {
    const a = (s / 14) * Math.PI * 2;
    drawRockMound(g, fx + Math.cos(a) * 11, 1, fz + Math.sin(a) * 10, 3.8, 3.0, 3.5, P.stoneDark, { seed: s * 5 + 3 });
  }
  // Glowing charcoal bed & small flame tongues
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      if (Math.hypot(dx, dz) <= 6.2) {
        g.set(fx + dx, 1, fz + dz, P.emberOrange(dx, 1, dz), 'emissive_rune');
        if (Math.hypot(dx, dz) <= 3.5) {
          const fh = 2 + Math.round(hash2(dx + fx, dz + fz, 19) * 5);
          for (let y = 2; y <= fh; y += 1) g.set(fx + dx, y, fz + dz, y > fh - 2 ? 0xffe48c : P.emberOrange(dx, y, dz), 'emissive_rune');
        }
      }
    }
  }
  // Forked wooden spit A-frame posts + iron pot on spit bar
  drawBeam(g, [fx - 14, 0, fz], [fx - 14, 28, fz], 1.3, 1.0, P.barkDark, 'timber');
  drawBeam(g, [fx + 14, 0, fz], [fx + 14, 28, fz], 1.3, 1.0, P.barkDark, 'timber');
  drawBeam(g, [fx - 16, 26, fz], [fx + 16, 26, fz], 0.9, 0.9, P.iron, 'iron');
  drawChain(g, [fx, 26, fz], [fx, 19, fz], 0, P.iron, 'iron');
  g.ellipsoid(fx, 15, fz, 5.2, 4.4, 5.2, P.ironRust, 'iron');
  g.box(fx - 3, 18, fz - 3, fx + 3, 19, fz + 3, () => 0x5c341d, 'soil');

  return finishLair(id, g, ctx);
}

/**
 * 7. `mlair_t2_orc_redfang_war_rack`
 * Broad Redfang armory rack & war-drum stand (~4.2m wide x 2.8m tall) built from
 * iron-banded oak beams, crimson-lacquered skull standards, axe hooks, and taut rawhide battle drum.
 */
export function buildOrcRedfangWarRack(ctx = {}) {
  const id = 'mlair_t2_orc_redfang_war_rack';
  const VS = 0.03125;
  const g = makeLairGrid(148, 102, 76, VS, [
    'timber', 'endgrain', 'stone', 'iron', 'forged_metal', 'brass', 'glaze', 'plaster', 'fur', 'fabric', 'thatch', 'soil',
  ]);
  const P = makePalettes();
  const cx = 74;
  const cz = 38;

  drawGroundPad(g, cx, cz, 66, 30, 1, P.soilDark, 'soil', {
    edgeColorFn: P.stoneDark,
    edgeMatKey: 'stone',
    pebbleColorFn: P.stoneXY,
    seed: 151,
  });

  // Broad armory rack frame (left side x: 14..94)
  const rxL = 16;
  const rxR = 92;
  // Heavy splayed footing skids grounded on flat stones
  for (const fx of [rxL, rxR]) {
    g.box(fx - 5, 0, cz - 18, fx + 5, 3, cz + 18, P.stoneDark, 'stone');
    g.box(fx - 3, 4, cz - 16, fx + 3, 9, cz + 16, P.barkDark, 'timber');
    drawBeam(g, [fx, 6, cz], [fx, 76, cz], 3.2, 2.7, P.barkZY, 'timber');
    drawBeam(g, [fx, 8, cz - 14], [fx, 36, cz], 1.9, 1.6, P.barkDark, 'timber');
    drawBeam(g, [fx, 8, cz + 14], [fx, 36, cz], 1.9, 1.6, P.barkDark, 'timber');
    // Iron reinforcement collars
    for (const cy of [18, 42, 64]) {
      g.box(fx - 4, cy, cz - 4, fx + 4, cy + 3, cz + 4, P.iron, 'iron');
    }
  }
  // Three heavy iron-banded oak crossbars
  for (const cy of [20, 44, 66]) {
    g.box(rxL - 6, cy - 2, cz - 3, rxR + 6, cy + 3, cz + 3, P.barkXY, 'timber');
    drawCap(g, rxL - 7, cy, cz, 2.7, P.endgrain, 'endgrain');
    drawCap(g, rxR + 7, cy, cz, 2.7, P.endgrain, 'endgrain');
    for (const bx of [rxL + 20, rxL + 38, rxL + 56]) {
      g.box(bx - 1, cy - 3, cz - 4, bx + 1, cy + 4, cz + 4, P.iron, 'iron');
    }
  }

  // Twin crimson-lacquered horned skull standards crowning corner posts
  for (const sx of [rxL, rxR]) {
    g.box(sx - 2, 76, cz - 2, sx + 2, 82, cz + 2, P.crimsonLacquer, 'glaze');
    drawSkull(g, sx, 86, cz + 1, 1.15, P.crimsonLacquer, { matKey: 'glaze' });
    // Sweeping white-bone ram horns
    for (const side of [-1, 1]) {
      drawBoneCurve(g, [
        [sx + side * 3, 89, cz, 1.3],
        [sx + side * 8, 94, cz - 2, 1.0],
        [sx + side * 11, 90, cz - 6, 0.7],
      ], P.bone, P.tuskIvory, 'plaster');
    }
    // Redfang clan banner hanging outward from each standard
    drawBanner(g, sx, 74, cz + 6, 4, 24, P.clothRed, P.iron, {
      matKey: 'fabric',
      axis: 'x',
      mountBackZ: cz,
      tattered: true,
      swallowTail: true,
      emblemFn: (u, v) => Math.abs(u) < 0.25 && v > 0.15 && v < 0.85,
      emblemColor: () => 0xe0d6be,
      emblemMat: 'plaster',
      seed: sx,
    });
  }

  // Heavy bearded Redfang war-axes & jagged cleavers hanging from forged iron hooks
  const axeXs = [rxL + 16, rxL + 38, rxL + 60];
  for (let i = 0; i < axeXs.length; i += 1) {
    const ax = axeXs[i];
    // Forged iron hook
    g.box(ax - 1, 64, cz + 3, ax + 1, 66, cz + 7, P.iron, 'iron');
    // Shaft resting from rack foot up through hook
    drawBeam(g, [ax, 2, cz + 12], [ax, 71, cz + 5], 1.2, 1.0, i === 1 ? P.crimsonLacquer : P.barkXY, i === 1 ? 'glaze' : 'timber');
    // Massive double or bearded axe head
    const headY = 58 - (i === 1 ? 6 : 0);
    g.box(ax - 6, headY - 6, cz + 4, ax + (i === 1 ? 6 : 2), headY + 6, cz + 7, P.steel, 'forged_metal');
    if (i !== 1) {
      // Single bearded edge bright glint
      g.box(ax - 8, headY - 8, cz + 5, ax - 6, headY + 7, cz + 6, () => 0xc0cad6, 'forged_metal');
    } else {
      // Center giant double-bitted crimson-inlaid battle axe
      g.box(ax - 9, headY - 8, cz + 5, ax - 6, headY + 8, cz + 6, () => 0xc8d2de, 'forged_metal');
      g.box(ax + 6, headY - 8, cz + 5, ax + 9, headY + 8, cz + 6, () => 0xc8d2de, 'forged_metal');
      g.box(ax - 2, headY - 2, cz + 8, ax + 2, headY + 2, cz + 8, P.brass, 'brass');
    }
  }

  // Massive taut rawhide war-drum slung on crossed bone-and-iron stand (right side x: 104..138)
  const dx = 122;
  const dy = 34;
  const dz = cz;
  // Crossed iron-and-bone A-frame stand legs grounded firmly
  drawBeam(g, [dx - 16, 0, dz - 16], [dx - 14, dy + 10, dz + 10], 2.2, 1.6, P.boneAged, 'plaster');
  drawBeam(g, [dx - 16, 0, dz + 16], [dx - 14, dy + 10, dz - 10], 2.2, 1.6, P.boneAged, 'plaster');
  drawBeam(g, [dx + 16, 0, dz - 16], [dx + 14, dy + 10, dz + 10], 2.2, 1.6, P.boneAged, 'plaster');
  drawBeam(g, [dx + 16, 0, dz + 16], [dx + 14, dy + 10, dz - 10], 2.2, 1.6, P.boneAged, 'plaster');
  // Drum horizontal barrel shell (facing +Z / -Z)
  const drumR = 16;
  for (let z = dz - 13; z <= dz + 13; z += 1) {
    const t = Math.abs(z - dz) / 13;
    const rr = drumR * (1.0 - t * t * 0.14);
    const isRim = Math.abs(z - dz) >= 11;
    const isFace = Math.abs(z - dz) === 13;
    const ir = Math.ceil(rr);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let ox = -ir; ox <= ir; ox += 1) {
        const d = Math.hypot(ox, oy);
        if (d <= rr) {
          if (isFace) {
            // Taut rawhide drumhead with bold red-fang chevron emblem
            const isFang = (oy < 2 && oy > -9 && Math.abs(ox - 5) < 3 - (2 - oy) * 0.2) || (oy < 2 && oy > -9 && Math.abs(ox + 5) < 3 - (2 - oy) * 0.2);
            g.set(dx + ox, dy + oy, z, isFang ? P.crimsonLacquer(ox, oy, z) : P.hideTan(ox, oy, z), isFang ? 'glaze' : 'fur');
          } else if (isRim && d >= rr - 1.6) {
            g.set(dx + ox, dy + oy, z, P.iron(ox, oy, z), 'iron');
          } else if (d >= rr - 2.2) {
            g.set(dx + ox, dy + oy, z, ((Math.atan2(oy, ox) * 8) & 1) === 0 ? P.crimsonLacquer(ox, oy, z) : P.barkDark(ox, oy, z), 'timber');
          }
        }
      }
    }
  }
  // Iron studs around rim & rope lacing zig-zag on drum body
  for (let s = 0; s < 12; s += 1) {
    const a = (s / 12) * Math.PI * 2;
    const sx = Math.round(dx + Math.cos(a) * (drumR - 0.6));
    const sy = Math.round(dy + Math.sin(a) * (drumR - 0.6));
    g.set(sx, sy, dz + 13, 0xc8a452, 'brass');
    g.set(sx, sy, dz - 13, 0xc8a452, 'brass');
    drawBeam(g, [sx, sy, dz - 10], [Math.round(dx + Math.cos(a + 0.26) * drumR), Math.round(dy + Math.sin(a + 0.26) * drumR), dz + 10], 0.55, 0.55, P.rope, 'thatch');
  }

  return finishLair(id, g, ctx);
}

/**
 * 8. `mlair_t2_orc_hide_longtent`
 * Curved mammoth-rib & thick-hide warband long-tent (~6.4m x 4.4m x 3.5m tall)
 * with ribbed spine, open arched front flap, iron-ringed guy stakes, and red-dyed clan crest banner.
 */
export function buildOrcHideLongtent(ctx = {}) {
  const id = 'mlair_t2_orc_hide_longtent';
  const VS = 0.04;
  const g = makeLairGrid(170, 102, 126, VS, [
    'timber', 'endgrain', 'stone', 'soil', 'plaster', 'fur', 'fabric', 'glaze', 'iron', 'brass', 'thatch', 'emissive_rune',
  ]);
  const P = makePalettes();
  const cx = 85;
  const cz = 63;

  drawGroundPad(g, cx, cz, 78, 56, 1, P.soilDark, 'soil', {
    edgeColorFn: P.mud,
    pebbleColorFn: P.stoneDark,
    seed: 163,
  });

  // 6 pairs of towering curved mammoth ribs spanning length x: 24..144
  const ribXs = [26, 48, 70, 92, 114, 136];
  const archHalfZ = 44;
  const peakH = 74;
  for (let i = 0; i < ribXs.length; i += 1) {
    const rx = ribXs[i];
    const hScale = 1 - Math.abs(i - 2.5) * 0.04;
    const h = peakH * hScale;
    for (const side of [-1, 1]) {
      drawBoneCurve(g, [
        [rx, 0, cz + side * archHalfZ, 3.0],
        [rx, h * 0.42, cz + side * (archHalfZ * 0.86), 2.5],
        [rx, h * 0.78, cz + side * (archHalfZ * 0.48), 2.0],
        [rx, h, cz + side * 2, 1.5],
      ], i === 0 || i === 5 ? P.bone : P.boneAged, P.tuskIvory, 'plaster');
      // Footing boulder anchoring each mammoth rib
      drawRockMound(g, rx, 2, cz + side * (archHalfZ + 1), 6, 4.5, 6, P.stoneDark, { seed: i * 11 + side });
    }
  }
  // Articulated heavy bone & timber ridge spine crowning the entire long-tent
  drawBeam(g, [18, peakH - 2, cz], [148, peakH - 2, cz], 2.4, 2.2, P.bone, 'plaster');
  for (let x = 22; x <= 140; x += 12) {
    g.box(x - 1, peakH, cz - 2, x + 1, peakH + 6, cz + 2, P.tuskIvory, 'plaster');
  }

  // Thick stitched dark-hide & shaggy fur roof canopy stretched solidly between ribs (watertight shell!)
  const hideSet = [P.hideDark, P.hideBrown, P.furDark, P.hideTan];
  for (let x = 24; x <= 138; x += 1) {
    const u = (x - 24) / 114;
    const h = peakH * (1 - Math.abs(u - 0.5) * 0.16);
    const isSmokeVent = u > 0.36 && u < 0.60;
    const ribPhase = ((x - 26) % 22) / 22;
    const sag = Math.sin(ribPhase * Math.PI) * 2.8;
    const calcY = (zVal) => {
      const nz = (zVal - cz) / archHalfZ;
      return Math.round(h * Math.sqrt(Math.max(0, 1 - Math.min(1, nz * nz) * 0.94)) - sag);
    };
    for (let z = cz - archHalfZ; z <= cz + archHalfZ; z += 1) {
      const nz = (z - cz) / archHalfZ;
      const absNz = Math.abs(nz);
      if (isSmokeVent && absNz < 0.11) continue;
      const shellY = calcY(z);
      if (shellY < 1) continue;
      const prevY = z > cz - archHalfZ ? calcY(z - 1) : shellY;
      const nextY = z < cz + archHalfZ ? calcY(z + 1) : shellY;
      const loY = Math.max(1, Math.min(shellY - 2, prevY, nextY));
      const patchIdx = Math.abs(Math.floor(u * 5) + Math.floor((nz + 1) * 2) * 3) % hideSet.length;
      const isFurBand = absNz > 0.58;
      const isRedStripe = (u > 0.12 && u < 0.17) || (u > 0.83 && u < 0.88);
      for (let gy = loY; gy <= shellY; gy += 1) {
        // Raised arched entry flap on front (+Z) center bay
        if (z > cz + archHalfZ * 0.65 && x > 66 && x < 104 && gy < 38) continue;
        const col = isRedStripe ? P.clothRed(x, gy, z) : (isFurBand ? P.furGrey(x, gy, z) : hideSet[patchIdx](x, gy, z));
        const mat = isRedStripe ? 'fabric' : 'fur';
        g.set(x, gy, z, col, mat);
      }
    }
  }
  // Raised smoke-vent cowl over ridge opening
  for (let x = 62; x <= 96; x += 1) {
    g.box(x, peakH + 3, cz - 10, x, peakH + 5, cz + 10, P.hideDark, 'fur');
  }
  drawBeam(g, [64, peakH - 2, cz - 8], [64, peakH + 4, cz - 8], 1.2, 1.0, P.barkDark, 'timber');
  drawBeam(g, [94, peakH - 2, cz + 8], [94, peakH + 4, cz + 8], 1.2, 1.0, P.barkDark, 'timber');

  // Closed rear wall (-X end) & partially opened entrance archway (+Z center)
  for (let z = cz - archHalfZ + 2; z <= cz + archHalfZ - 2; z += 1) {
    const nz = (z - cz) / archHalfZ;
    const h = Math.round(peakH * 0.92 * Math.sqrt(Math.max(0, 1 - nz * nz * 0.94)));
    for (let y = 1; y <= h; y += 1) {
      g.set(25, y, z, P.hideDark(25, y, z), 'fur');
      if (Math.abs(z - cz) > 18 || y > 44) {
        g.set(137, y, z, P.hideBrown(137, y, z), 'fur');
      }
    }
  }
  // Interior plank floor & small glowing warband hearth fire inside mouth
  g.box(34, 1, cz - 30, 128, 2, cz + 30, P.plankXZ, 'timber');
  g.box(74, 2, cz - 6, 94, 4, cz + 12, P.stoneDark, 'stone');
  g.box(78, 4, cz - 2, 90, 8, cz + 8, P.emberOrange, 'emissive_rune');
  // Entrance tied-back hide flaps & tusked portal stakes (+Z center)
  drawBoneCurve(g, [[64, 0, cz + archHalfZ + 2, 2.2], [62, 34, cz + archHalfZ + 4, 1.6], [68, 48, cz + archHalfZ + 1, 1.1]], P.bone, P.tuskIvory, 'plaster');
  drawBoneCurve(g, [[106, 0, cz + archHalfZ + 2, 2.2], [108, 34, cz + archHalfZ + 4, 1.6], [102, 48, cz + archHalfZ + 1, 1.1]], P.bone, P.tuskIvory, 'plaster');

  // Iron-ringed guy stakes & taut hemp ropes along both flanks
  for (const sx of [38, 82, 124]) {
    for (const side of [-1, 1]) {
      const sz = cz + side * (archHalfZ + 12);
      drawBeam(g, [sx, 0, sz], [sx, 11, sz + side * 3], 1.4, 1.1, P.barkDark, 'timber');
      g.box(sx - 1, 8, sz - 1, sx + 1, 10, sz + 1, P.iron, 'iron');
      drawBeam(g, [sx, 36, cz + side * (archHalfZ - 8)], [sx, 9, sz + side * 2], 0.65, 0.65, P.rope, 'thatch');
    }
  }

  // Tall red-dyed clan crest banner pole beside front entrance (+X/+Z corner)
  const bx = 152;
  const bz = cz + 38;
  drawRockMound(g, bx, 2, bz, 8, 5, 8, P.stoneDark, { seed: 171 });
  drawBeam(g, [bx, 0, bz], [bx, 90, bz], 1.8, 1.3, P.barkDark, 'timber');
  drawSkull(g, bx, 91, bz + 1, 1.0, P.bone, { warPaintHex: 0x8d2222 });
  drawBanner(g, bx, 82, bz + 4, 6, 40, P.clothRed, P.crimsonLacquer, {
    matKey: 'fabric',
    axis: 'x',
    mountBackZ: bz,
    tattered: true,
    swallowTail: true,
    emblemFn: (u, v) => Math.abs(u) < 0.25 && v > 0.15 && v < 0.85,
    emblemColor: () => 0xe2d8c0,
    emblemMat: 'plaster',
    seed: 23,
  });

  return finishLair(id, g, ctx);
}

/**
 * 9. `mlair_t2_kobold_trapped_burrow_den`
 * Dug-in hillside warren entrance (~4.6m wide x 3.1m tall) with stepped stone retaining wall,
 * timber lintel, tripwire brass bell-line, lantern hook, and stacked blasting-powder barrels.
 */
export function buildKoboldTrappedBurrowDen(ctx = {}) {
  const id = 'mlair_t2_kobold_trapped_burrow_den';
  const VS = 0.03125;
  const g = makeLairGrid(156, 108, 114, VS, [
    'stone', 'ashlar', 'soil', 'timber', 'endgrain', 'iron', 'brass', 'glaze', 'emissive_rune', 'thatch', 'foliage',
  ]);
  const P = makePalettes();
  const cx = 78;
  const cz = 54;

  drawGroundPad(g, cx, cz, 70, 50, 1, P.soilDark, 'soil', {
    edgeColorFn: P.terracottaXY,
    edgeMatKey: 'stone',
    pebbleColorFn: P.stoneDark,
    seed: 181,
  });

  // Hillside earthen & terracotta rock berm mound rising behind entrance
  for (let z = 10; z <= cz + 4; z += 1) {
    const vz = (cz + 4 - z) / (cz - 6);
    for (let x = 14; x <= 142; x += 1) {
      const nx = (x - cx) / 64;
      const dome = Math.sqrt(Math.max(0, 1 - nx * nx));
      const maxH = Math.round(dome * (58 + vz * 44) + Math.sin(x * 0.14 + z * 0.12) * 3.5);
      for (let y = 0; y <= maxH; y += 1) {
        // Carve recessed burrow cave mouth opening centered at x=78, y=2..48
        if (Math.abs(x - cx) <= 22 && y >= 2 && y <= 46 && z >= 28) {
          if (z === 28) g.set(x, y, z, P.voidBlack(), 'stone');
          continue;
        }
        const isTopMoss = y >= maxH - 3 && vz > 0.25 && hash3(x, y, z, 191) > 0.42;
        if (isTopMoss) {
          g.set(x, y, z, P.mossDark(x, y, z), 'foliage');
        } else {
          g.set(x, y, z, ((y >> 3) & 1) === 0 ? P.terracottaXY(x, y, z) : P.stoneDark(x, y, z), 'stone');
        }
      }
    }
  }
  g.box(cx - 22, 2, 28, cx + 22, 46, 30, P.voidBlack, 'stone');
  // Timber duckboard floor running into burrow mouth
  for (let tz = 30; tz <= 72; tz += 5) {
    g.box(cx - 18, 1, tz, cx + 18, 2, tz + 3, P.plankXZ, 'timber');
  }

  // Stepped coursed stone retaining walls curving forward on left & right wings
  for (const side of [-1, 1]) {
    for (let step = 0; step < 3; step += 1) {
      const wx0 = cx + side * (28 + step * 14);
      const wx1 = cx + side * (42 + step * 14);
      const wh = 48 - step * 12;
      const wz = cz + 6 + step * 4;
      g.box(Math.min(wx0, wx1), 0, wz - 6, Math.max(wx0, wx1), wh, wz + 5, P.stoneXY, 'ashlar');
      g.box(Math.min(wx0, wx1) - 1, wh + 1, wz - 7, Math.max(wx0, wx1) + 1, wh + 3, wz + 6, P.stoneDark, 'ashlar');
    }
  }

  // Heavy notched timber lintel & side mine-jambs framing burrow mouth
  for (const px of [cx - 24, cx + 24]) {
    drawBeam(g, [px, 0, cz + 10], [px - Math.sign(px - cx) * 3, 52, cz + 8], 3.4, 3.0, P.barkZY, 'timber');
    g.box(px - 4, 20, cz + 6, px + 4, 23, cz + 13, P.iron, 'iron');
  }
  g.box(cx - 34, 48, cz + 4, cx + 34, 56, cz + 14, P.barkXY, 'timber');
  drawCap(g, cx - 35, 52, cz + 9, 3.4, P.endgrain, 'endgrain');
  drawCap(g, cx + 35, 52, cz + 9, 3.4, P.endgrain, 'endgrain');
  drawBeam(g, [cx - 22, 34, cz + 9], [cx - 10, 49, cz + 9], 1.8, 1.6, P.barkDark, 'timber');
  drawBeam(g, [cx + 22, 34, cz + 9], [cx + 10, 49, cz + 9], 1.8, 1.6, P.barkDark, 'timber');

  // Taut tripwire brass bell-line strung across entrance approach
  const twZ = cz + 26;
  drawBeam(g, [cx - 30, 0, twZ], [cx - 30, 18, twZ], 1.3, 1.0, P.ironRust, 'iron');
  drawBeam(g, [cx + 30, 0, twZ], [cx + 30, 18, twZ], 1.3, 1.0, P.ironRust, 'iron');
  drawBeam(g, [cx - 30, 14, twZ], [cx + 30, 14, twZ], 0.5, 0.5, P.rope, 'thatch');
  for (const bellX of [cx - 14, cx, cx + 14]) {
    g.box(bellX - 1, 10, twZ - 1, bellX + 1, 13, twZ + 1, P.brass, 'brass');
    g.set(bellX, 9, twZ, 0x8a6d38, 'brass');
  }

  // Iron lantern hook with glowing warm amber lantern on left portal post
  drawBeam(g, [cx - 24, 46, cz + 12], [cx - 24, 48, cz + 24], 0.9, 0.85, P.iron, 'iron');
  drawChain(g, [cx - 24, 48, cz + 24], [cx - 24, 41, cz + 24], 0, P.iron, 'iron');
  drawHangingLantern(g, cx - 24, 41, cz + 24, 10, 3.6, P.iron, P.amberGlow);

  // Stacked blasting-powder barrels (with crimson hazard stripe!) & ore crate on right flank
  drawBarrel(g, cx + 44, 1, cz + 22, 18, 7.2, P.barkXY, P.iron);
  g.box(cx + 37, 8, cz + 21, cx + 51, 11, cz + 23, P.crimsonLacquer, 'glaze');
  drawBarrel(g, cx + 56, 1, cz + 26, 16, 6.8, P.barkDark, P.iron);
  g.box(cx + 50, 7, cz + 25, cx + 62, 10, cz + 27, P.crimsonLacquer, 'glaze');
  // Small stacked top barrel
  drawBarrel(g, cx + 50, 18, cz + 24, 14, 5.8, P.barkXY, P.ironRust);
  g.box(cx + 45, 24, cz + 23, cx + 55, 26, cz + 25, P.crimsonLacquer, 'glaze');
  // Small warning wooden crate on left approach
  g.box(cx - 56, 1, cz + 20, cx - 40, 14, cz + 34, P.plankXY, 'timber');
  g.box(cx - 56, 12, cz + 20, cx - 40, 14, cz + 34, P.iron, 'iron');

  return finishLair(id, g, ctx);
}

/**
 * 10. `mlair_t2_boarfolk_mud_stockade_gate`
 * Curved log-and-mud wattle defensive palisade archway (~5.4m wide x 3.6m tall)
 * crowned with twin giant tusks, hide-wrapped gateposts, and jagged log spikes.
 */
export function buildBoarfolkMudStockadeGate(ctx = {}) {
  const id = 'mlair_t2_boarfolk_mud_stockade_gate';
  const VS = 0.03125;
  const g = makeLairGrid(186, 126, 88, VS, [
    'timber', 'endgrain', 'soil', 'stone', 'plaster', 'fur', 'fabric', 'thatch', 'iron', 'glaze',
  ]);
  const P = makePalettes();
  const cx = 93;
  const cz = 42;

  drawGroundPad(g, cx, cz, 84, 34, 1, P.mud, 'soil', {
    edgeColorFn: P.soilDark,
    pebbleColorFn: P.stoneDark,
    seed: 199,
  });

  // Curved arc log-and-mud wattle defensive palisade wings (left x=12..62, right x=124..174)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i += 1) {
      const u = i / 8;
      const lx = Math.round(cx + side * (34 + i * 6.4));
      const lz = Math.round(cz + Math.sin(u * 1.1) * 18);
      const topH = 62 + Math.round(hash2(i, side, 211) * 16) - Math.round(u * 10);
      drawBeam(g, [lx, 0, lz], [lx, topH, lz], 2.9, 1.9, (x, y, z, t) => t > 0.84 ? P.endgrain(x, y, z) : P.barkXY(x, y, z), 'timber');
      // Sharp bevel cut spike tip
      g.box(lx - 1, topH, lz - 1, lx + 1, topH + 5, lz + 1, P.endgrain, 'endgrain');

      // Wattle-and-daub mud weave panels between lower halves of stakes
      if (i < 8) {
        const nx = Math.round(cx + side * (34 + (i + 1) * 6.4));
        const nz = Math.round(cz + Math.sin(((i + 1) / 8) * 1.1) * 18);
        for (let wy = 2; wy <= 42; wy += 1) {
          const isWoven = (wy % 6 < 2);
          drawBeam(g, [lx, wy, lz], [nx, wy, nz], 1.5, 1.5, isWoven ? P.reedXY : P.mud, isWoven ? 'thatch' : 'soil');
        }
      }
      // Jagged outward-jutting log defense spikes angled toward +Z front
      if (i % 2 === 1 && i < 8) {
        drawBeam(g, [lx, 26, lz + 2], [lx + side * 4, 34, lz + 24], 1.6, 0.55, (x, y, z, t) => t > 0.72 ? P.endgrain(x, y, z) : P.barkDark(x, y, z), 'timber');
      }
    }
  }

  // Massive hide-wrapped gateposts flanking wide clear archway (~2.2m clear walk-through)
  for (const side of [-1, 1]) {
    const px = cx + side * 34;
    drawRockMound(g, px, 2, cz, 9, 7, 9, P.stoneDark, { topFn: P.mud, topMat: 'soil', seed: 220 + side });
    drawBeam(g, [px, 0, cz], [px, 92, cz], 5.0, 4.4, P.barkZY, 'timber');
    // Thick stitched rawhide wrappings on mid-post
    for (let y = 18; y <= 62; y += 1) {
      if (Math.floor(y / 12) % 2 === 0) {
        g.box(px - 6, y, cz - 6, px + 6, y, cz + 6, P.hideOchre, 'fur');
      }
    }
    drawRopeLashing(g, px, 24, cz, 6.6, 2, P.rope, 'thatch');
    drawRopeLashing(g, px, 50, cz, 6.6, 2, P.rope, 'thatch');
    drawCap(g, px, 93, cz, 4.1, P.endgrain, 'endgrain');
    // Skull fetish hanging on inner face
    drawSkull(g, px - side * 8, 66, cz + 4, 0.85, P.boneAged);
    g.box(px - side * 8, 66, cz + 1, px - side * 4, 68, cz + 3, P.rope, 'thatch');
    // Tattered ochre war-bannerette hanging off outer side
    drawBanner(g, px + side * 8, 86, cz + 6, 4, 24, P.clothOchre, P.hideDark, {
      matKey: 'fur',
      axis: 'x',
      mountBackZ: cz,
      tattered: true,
      swallowTail: true,
      seed: side + 3,
    });
    drawBeam(g, [px, 86, cz], [px + side * 8, 86, cz], 0.9, 0.9, P.barkDark, 'timber');
  }

  // Heavy double-log lintel beam bridging clear above 2.3m head clearance
  g.box(cx - 44, 74, cz - 5, cx + 44, 84, cz + 5, P.barkXY, 'timber');
  g.box(cx - 40, 85, cz - 4, cx + 40, 90, cz + 4, P.barkDark, 'timber');
  drawCap(g, cx - 45, 79, cz, 4.4, P.endgrain, 'endgrain');
  drawCap(g, cx + 45, 79, cz, 4.4, P.endgrain, 'endgrain');
  // Diagonal knee braces inside corners leaving clear open center
  drawBeam(g, [cx - 32, 56, cz], [cx - 18, 75, cz], 2.2, 2.0, P.barkDark, 'timber');
  drawBeam(g, [cx + 32, 56, cz], [cx + 18, 75, cz], 2.2, 2.0, P.barkDark, 'timber');

  // Crowning twin colossal sweeping boar tusks rising above lintel
  for (const side of [-1, 1]) {
    drawBoneCurve(g, [
      [cx + side * 26, 86, cz + 3, 4.0],
      [cx + side * 36, 98, cz + 8, 3.2],
      [cx + side * 28, 114, cz + 9, 2.2],
      [cx + side * 12, 121, cz + 6, 1.3],
      [cx + side * 4, 118, cz + 4, 0.7],
    ], P.boneAged, P.tuskIvory, 'plaster');
  }
  // Mud-caked war-crest shield centered under tusk arch
  g.ellipsoid(cx, 84, cz + 6, 10, 11, 2.5, P.crimsonLacquer, 'glaze');
  g.ellipsoid(cx, 84, cz + 8, 5, 5, 1.8, P.ironRust, 'iron');
  drawSkull(g, cx, 98, cz + 5, 1.25, P.bone, { warPaintHex: 0x8d2222 });

  return finishLair(id, g, ctx);
}

/**
 * 11. `mlair_t2_lizardfolk_reed_shrine_hut`
 * Stilted fen-marsh shelter & sun-bone shrine (~4.8m x 4.2m x 4.0m tall) woven from
 * layered wetland reeds over gnarled mangrove stilts, with carved bone sunburst arch
 * and amber-glowing offering bowl.
 */
export function buildLizardfolkReedShrineHut(ctx = {}) {
  const id = 'mlair_t2_lizardfolk_reed_shrine_hut';
  const VS = 0.03125;
  const g = makeLairGrid(164, 138, 144, VS, [
    'timber', 'endgrain', 'thatch', 'soil', 'stone', 'foliage', 'plaster', 'scale', 'brass', 'emissive_rune', 'fabric',
  ]);
  const P = makePalettes();
  const cx = 82;
  const cz = 68;

  // Mossy marsh mud-bank grounding mound
  drawGroundPad(g, cx, cz, 70, 62, 1, P.mud, 'soil', {
    edgeColorFn: P.mossDark,
    edgeMatKey: 'foliage',
    pebbleColorFn: P.stoneDark,
    seed: 229,
  });

  const deckY = 28;
  // Gnarled crooked mangrove-root stilts lashed with hemp rope supporting raised platform
  const stiltPts = [
    [cx - 42, cz - 36], [cx + 42, cz - 36], [cx - 42, cz + 28], [cx + 42, cz + 28],
    [cx, cz - 36], [cx - 22, cz], [cx + 22, cz], [cx - 32, cz + 42], [cx + 32, cz + 42],
  ];
  for (let i = 0; i < stiltPts.length; i += 1) {
    const [sx, sz] = stiltPts[i];
    drawBeam(g, [sx + (sx < cx ? -6 : 6), 0, sz + (sz < cz ? -4 : 4)], [sx, deckY + 2, sz], 3.0, 2.2, P.barkZY, 'timber', {
      bendX: (hash2(i, 1, 233) - 0.5) * 4,
      bendZ: (hash2(i, 2, 233) - 0.5) * 4,
    });
    // Spreading mangrove prop roots gripping mud bank
    drawBeam(g, [sx, 12, sz], [sx + (sx < cx ? -10 : 10), 0, sz + 7], 1.5, 1.0, P.barkDark, 'timber');
    drawRopeLashing(g, sx, deckY - 3, sz, 2.9, 2, P.rope, 'thatch');
  }
  // Cross-bracing bamboo/timber poles underneath deck
  drawBeam(g, [cx - 42, 14, cz + 28], [cx + 42, 22, cz + 28], 1.4, 1.2, P.reedDark, 'timber');
  drawBeam(g, [cx - 42, 22, cz - 36], [cx + 42, 14, cz - 36], 1.4, 1.2, P.reedDark, 'timber');

  // Slatted timber/bamboo raised shrine platform (y=28..30)
  for (let z = cz - 38; z <= cz + 44; z += 4) {
    g.box(cx - 48, deckY, z, cx + 48, deckY + 2, Math.min(cz + 45, z + 2), P.plankXZ, 'timber');
  }
  // Sub-deck perimeter stringer beams
  g.box(cx - 48, deckY - 3, cz - 38, cx + 48, deckY - 1, cz - 35, P.barkDark, 'timber');
  g.box(cx - 48, deckY - 3, cz + 42, cx + 48, deckY - 1, cz + 45, P.barkDark, 'timber');

  // Notched-log access ramp descending to front marsh bank (+Z)
  for (let step = 0; step <= 14; step += 1) {
    const t = step / 14;
    const ry = Math.round(deckY - t * deckY);
    const rz = Math.round(cz + 45 + t * 24);
    g.box(cx - 12, ry, rz, cx + 12, ry + 2, rz + 3, P.plankXY, 'timber');
    if (step % 3 === 0) g.box(cx - 11, ry + 3, rz, cx + 11, ry + 3, rz + 1, P.barkDark, 'timber');
  }

  // Woven curved dome-gable wetland reed hut (thick 6-connected wall welded solidly into deck & crown!)
  const hutZ = cz - 4;
  const hutRx = 38;
  const hutRz = 30;
  const hutH = 82;
  for (let y = deckY + 2; y <= deckY + hutH; y += 1) {
    const t = Math.max(0, (y - (deckY + 2)) / hutH);
    // Graceful beehive-gable reed dome tapering sharply toward ridge
    const rx = hutRx * Math.pow(Math.max(0.08, 1 - t * 0.88), 0.70);
    const rz = hutRz * Math.pow(Math.max(0.08, 1 - t * 0.83), 0.66);
    // Overlapping layered reed skirt eaves at 3 tiers
    const tierEave = (t > 0.22 && t < 0.28) || (t > 0.50 && t < 0.56) || (t > 0.74 && t < 0.80) ? 2.5 : 0;
    const tierR = rx + tierEave;
    const tierRZ = rz + tierEave;
    const x0 = Math.floor(cx - tierR - 1);
    const x1 = Math.ceil(cx + tierR + 1);
    const z0 = Math.floor(hutZ - tierRZ - 1);
    const z1 = Math.ceil(hutZ + tierRZ + 1);
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const d = Math.hypot((x - cx) / tierR, (z - hutZ) / tierRZ);
        if (d > 1.0 || d < 0.70) continue;
        // Open arched shrine entrance facing +Z front deck (tightly bounded so sides stay solid)
        if (z > hutZ + 12 && Math.abs(x - cx) <= 13 && y <= deckY + 42) continue;
        const isDark = ((y >> 2) & 1) === 0 || tierEave > 0;
        const isVine = hash3(x, y, z, 241) > 0.91 && t < 0.65;
        if (isVine) {
          g.set(x, y, z, P.moss(x, y, z), 'foliage');
        } else {
          g.set(x, y, z, isDark ? P.reedXY(x, y, z) : P.reedXZ(x, y, z), 'thatch');
        }
      }
    }
  }
  // Solid interior timber ridge post tying reed crown down into deck back wall
  drawBeam(g, [cx, deckY + 2, hutZ - 14], [cx, deckY + hutH + 2, hutZ], 2.2, 1.8, P.barkDark, 'timber');
  // Woven reed crown cap & projecting lizardfolk crest spine
  g.box(cx - 10, deckY + hutH - 2, hutZ - 7, cx + 10, deckY + hutH + 6, hutZ + 7, P.reedDark, 'thatch');
  for (let i = -3; i <= 3; i += 1) {
    drawBeam(g, [cx + i * 3, deckY + hutH + 3, hutZ], [cx + i * 5, deckY + hutH + 14 + (3 - Math.abs(i)) * 2, hutZ + 2], 0.95, 0.55, P.bone, 'plaster');
  }
  // Dark interior backing shadow inside shrine hut
  g.box(cx - 22, deckY + 2, hutZ - 14, cx + 22, deckY + 44, hutZ - 10, P.voidBlack, 'stone');

  // Ornate carved bone sunburst arch framing the shrine hut entrance (welded back to reed wall)
  const archZ = hutZ + 22;
  drawBeam(g, [cx - 18, deckY + 2, archZ - 5], [cx - 18, deckY + 2, archZ + 1], 2.0, 2.0, P.boneAged, 'plaster');
  drawBeam(g, [cx + 18, deckY + 2, archZ - 5], [cx + 18, deckY + 2, archZ + 1], 2.0, 2.0, P.boneAged, 'plaster');
  for (let deg = 0; deg <= 180; deg += 15) {
    const a = (deg * Math.PI) / 180;
    const ax = cx + Math.cos(a) * 18;
    const ay = deckY + 26 + Math.sin(a) * 20;
    const rx = cx + Math.cos(a) * 32;
    const ry = deckY + 26 + Math.sin(a) * 34;
    drawBoneCurve(g, [[ax, ay, archZ, 1.5], [rx, ry, archZ + 1, 0.75]], P.bone, P.tuskIvory, 'plaster');
    // Tie ray solidly into reed dome behind it
    drawBeam(g, [ax, ay, archZ], [ax, ay, archZ - 5], 1.1, 1.1, P.boneAged, 'plaster');
    // Jade/turquoise lizardfolk scale bead accent midway along ray
    const bx = Math.round((ax + rx) * 0.5);
    const by = Math.round((ay + ry) * 0.5);
    g.box(bx - 1, by - 1, archZ + 2, bx + 1, by + 1, archZ + 2, () => 0x3ea896, 'scale');
  }
  // Archway bone jamb posts & woven lintel
  drawBoneCurve(g, [[cx - 18, deckY + 1, archZ, 2.4], [cx - 18, deckY + 28, archZ, 2.0], [cx, deckY + 46, archZ, 1.8]], P.boneAged, P.tuskIvory, 'plaster');
  drawBoneCurve(g, [[cx + 18, deckY + 1, archZ, 2.4], [cx + 18, deckY + 28, archZ, 2.0], [cx, deckY + 46, archZ, 1.8]], P.boneAged, P.tuskIvory, 'plaster');

  // Foreground stone offering pedestal holding glowing amber offering bowl
  const altarZ = cz + 30;
  g.box(cx - 8, deckY + 3, altarZ - 6, cx + 8, deckY + 14, altarZ + 6, P.stoneDark, 'stone');
  g.box(cx - 10, deckY + 15, altarZ - 8, cx + 10, deckY + 18, altarZ + 8, P.brass, 'brass');
  g.ellipsoid(cx, deckY + 20, altarZ, 7.5, 3.0, 7.5, P.amberGlow, 'emissive_rune');
  g.set(cx, deckY + 24, altarZ, 0xffe48c, 'emissive_rune');
  g.set(cx - 1, deckY + 23, altarZ, 0xffaa38, 'emissive_rune');

  // Hanging marsh reed fetishes & mossy tendrils from platform edges
  for (const fx of [cx - 42, cx + 42]) {
    for (let y = deckY - 1; y >= deckY - 16; y -= 1) {
      g.set(fx, y, cz + 42, P.moss(fx, y, cz + 42), 'foliage');
      g.set(fx + 2, y + 2, cz + 42, P.mossDark(fx + 2, y + 2, cz + 42), 'foliage');
    }
  }

  return finishLair(id, g, ctx);
}

export const T2_CAMP_BUILDERS = Object.freeze({
  mlair_t2_goblin_hide_tent_and_rack: buildGoblinHideTentAndRack,
  mlair_t2_orc_redfang_war_rack: buildOrcRedfangWarRack,
  mlair_t2_orc_hide_longtent: buildOrcHideLongtent,
  mlair_t2_kobold_trapped_burrow_den: buildKoboldTrappedBurrowDen,
  mlair_t2_boarfolk_mud_stockade_gate: buildBoarfolkMudStockadeGate,
  mlair_t2_lizardfolk_reed_shrine_hut: buildLizardfolkReedShrineHut,
});
