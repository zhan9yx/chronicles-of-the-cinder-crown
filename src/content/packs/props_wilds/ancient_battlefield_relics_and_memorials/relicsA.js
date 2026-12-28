/**
 * @file src/content/packs/props_wilds/ancient_battlefield_relics_and_memorials/relicsA.js
 * Ancient battlefield relics & fallen hero memorials 1-3:
 *   1. prop_bfl_morningstar_fallen_banner_cairn  (wildflower_meadow, kingdom_morningstar, vs=0.03m)
 *   2. prop_bfl_ironthorn_broken_ballista_battery (alpine_frost_ridge, marches_ironthorn, vs=0.035m)
 *   3. prop_bfl_sunspire_sunken_war_chariot       (amber_canyon_badlands, sunspire_sultanate, vs=0.035m)
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static fluids,
 * strictly <= 8 canonical materialKeys per asset, 6-connected LOD0 & LOD1.
 */

import {
  boxSafe,
  capColorHex,
  clearSafe,
  drawBeam6,
  drawCap,
  drawCylinderY,
  drawEllipsoid,
  drawOctaPad,
  drawSpokedWheel,
  drawWildflowerTuft,
  finishRelic,
  hash2,
  hash3,
  makeCappedPaint,
  makeRelicGrid,
  makeWeavePainter,
  mixHex,
  setSafe,
} from './relicHelpers.js';

export const MORNINGSTAR_VS = 0.03;
export const IRONTHORN_VS = 0.035;
export const SUNSPIRE_VS = 0.035;

// ============================================================================
// 1. prop_bfl_morningstar_fallen_banner_cairn
//    Layered ashlar knight's cairn, tilted notched greatsword planted in
//    capstone, leaning crimson/gold quartered kite shield, iron pole with
//    draped crimson pennant, warm glowing vigil lantern, wildflower tufts.
//    Materials (8): soil, ashlar, foliage, iron, brass, fabric, timber, emissive_rune
// ============================================================================
export function buildMorningstarFallenBannerCairn(ctx = {}) {
  const id = 'prop_bfl_morningstar_fallen_banner_cairn';
  const mats = ['soil', 'ashlar', 'foliage', 'iron', 'brass', 'fabric', 'timber', 'emissive_rune'];
  const g = makeRelicGrid(86, 118, 80, MORNINGSTAR_VS, mats);

  const P = {
    soil: makeCappedPaint('plaster', 0x5c432c, { plane: 'xz', variance: 0.08 }),
    soilDark: makeCappedPaint('plaster', 0x422f1f, { plane: 'xz', variance: 0.08 }),
    turf: makeCappedPaint('plaster', 0x4c7c3a, { plane: 'xz', variance: 0.07 }),
    turfBright: makeCappedPaint('plaster', 0x679947, { plane: 'xz', variance: 0.06 }),
    moss: makeCappedPaint('plaster', 0x3b6334, { plane: 'xy', variance: 0.08 }),
    ashlarXY: makeCappedPaint('ashlar', 0x8d8f8b, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.08 }),
    ashlarZY: makeCappedPaint('ashlar', 0x818480, { plane: 'zy', courseH: 5, blockW: 9, variance: 0.08 }),
    ashlarTop: makeCappedPaint('ashlar', 0xa2a39b, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 }),
    ashlarDark: makeCappedPaint('ashlar', 0x626664, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.09 }),
    ashlarCap: makeCappedPaint('ashlar', 0xb0afa6, { plane: 'xz', blockW: 9, blockD: 9, variance: 0.06 }),
    iron: makeCappedPaint('metal', 0x3b414a, { variance: 0.07 }),
    ironDark: makeCappedPaint('metal', 0x262b32, { variance: 0.06 }),
    steel: makeCappedPaint('metal', 0xa7b4c2, { variance: 0.05 }),
    steelEdge: makeCappedPaint('metal', 0xcbd5df, { variance: 0.04 }),
    brass: makeCappedPaint('metal', 0xc99c3c, { variance: 0.06 }),
    brassBright: makeCappedPaint('metal', 0xdfbd5f, { variance: 0.05 }),
    brassDark: makeCappedPaint('metal', 0x8c6822, { variance: 0.07 }),
    crimson: makeWeavePainter(0x9a222a, 0x7b1820, 5, 4),
    crimsonLit: makeWeavePainter(0xb32e35, 0x8f2027, 5, 4),
    ivory: makeWeavePainter(0xdad1b8, 0xc4b99c, 4, 4),
    goldTrim: makeWeavePainter(0xd4a63f, 0xb8892c, 4, 4),
    navy: makeWeavePainter(0x273c5d, 0x1d2e47, 4, 4),
    grip: makeCappedPaint('timber', 0x4b2f1f, { plane: 'xy', plankW: 2, plankLen: 10, variance: 0.07 }),
    shaft: makeCappedPaint('timber', 0x6f4f32, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.07 }),
    lanternGlow: capColorHex(0xeeb855),
    lanternCore: capColorHex(0xf0da92),
    runeStar: capColorHex(0xeec966),
    stem: capColorHex(0x3f6e33),
    bloomGold: capColorHex(0xe5b83b),
    bloomBlue: capColorHex(0x5282d6),
    bloomWhite: capColorHex(0xdfdcdc),
    bloomRose: capColorHex(0xc94a58),
  };

  const cx = 38;
  const cz = 38;

  // 1. Irregular lush wildflower meadow mound grounded solidly at y = 0..2
  for (let dz = -32; dz <= 32; dz += 1) {
    for (let dx = -34; dx <= 34; dx += 1) {
      const ang = Math.atan2(dz, dx);
      const wobble = 1.0 + 0.07 * Math.sin(ang * 3 + 0.6) + 0.05 * Math.cos(ang * 5 - 1.1);
      const nd = Math.hypot(dx / (31.5 * wobble), dz / (29.5 * wobble));
      if (nd > 1.0) continue;
      const x = cx + dx;
      const z = cz + dz;
      const ridgeH = nd < 0.52 ? 3 : nd < 0.78 ? 2 : 1;
      for (let y = 0; y <= ridgeH; y += 1) {
        if (y === ridgeH && (nd > 0.34 || hash2(x, z, 19) > 0.35)) {
          const turfCol = hash2(x, z, 41) > 0.45 ? P.turfBright : P.turf;
          setSafe(g, x, y, z, turfCol, 'foliage');
        } else {
          setSafe(g, x, y, z, y === 0 ? P.soilDark : P.soil, 'soil');
        }
      }
    }
  }
  // Ensure clean turf carpet edges and subtle stepping flagstones in front
  const flagstones = [
    [cx - 4, cz + 21, 5, 3],
    [cx + 6, cz + 23, 4, 3],
    [cx - 12, cz + 17, 4, 3],
  ];
  for (const [fx, fz, rx, rz] of flagstones) {
    drawOctaPad(g, fx, 1, 3, fz, rx, rz, P.ashlarTop, 'ashlar', 0.65);
  }

  // 2. Stepped 4-tier octagonal knight's cairn (y = 2..36)
  const tiers = [
    { y0: 1, y1: 11, rx: 19, rz: 17, mat: P.ashlarDark, cap: P.ashlarTop },
    { y0: 11, y1: 20, rx: 15, rz: 13.5, mat: P.ashlarXY, cap: P.ashlarTop },
    { y0: 20, y1: 29, rx: 11.5, rz: 10.5, mat: P.ashlarXY, cap: P.ashlarCap },
    { y0: 29, y1: 35, rx: 8.5, rz: 7.5, mat: P.ashlarZY, cap: P.ashlarCap },
  ];
  for (let ti = 0; ti < tiers.length; ti += 1) {
    const t = tiers[ti];
    for (let y = t.y0; y <= t.y1; y += 1) {
      const ix = Math.ceil(t.rx + 1);
      const iz = Math.ceil(t.rz + 1);
      for (let dz = -iz; dz <= iz; dz += 1) {
        for (let dx = -ix; dx <= ix; dx += 1) {
          const nx = Math.abs(dx) / t.rx;
          const nz = Math.abs(dz) / t.rz;
          if (nx > 1 || nz > 1 || nx + nz > 1.66) continue;
          const isSideZ = Math.abs(dz) >= Math.abs(dx);
          const isTop = y === t.y1;
          const isRim = nx > 0.88 || nz > 0.88 || nx + nz > 1.54;
          let col = isTop ? t.cap : (isSideZ ? t.mat : P.ashlarZY);
          let matKey = 'ashlar';
          // Subtle mossy patches clinging to damp stone ledges (2-vox clumps for LOD1)
          if (isTop && isRim && ti < 3 && hash2(cx + dx, cz + dz, 73 + ti) > 0.62) {
            col = P.moss;
            matKey = 'foliage';
          }
          setSafe(g, cx + dx, y, cz + dz, col, matKey);
        }
      }
    }
    // Projecting chamfered course lip mold at top of each tier
    drawOctaPad(g, cx, t.y1, t.y1 + 1, cz, t.rx + 0.8, t.rz + 0.8, t.cap, 'ashlar', 0.68);
  }
  // Carved front memorial plaque recessed into tier 2 with brass cross-star molding
  boxSafe(g, cx - 6, 12, cz + 13, cx + 6, 20, cz + 14, P.brassDark, 'brass');
  boxSafe(g, cx - 5, 13, cz + 13, cx + 5, 19, cz + 14, P.ashlarDark, 'ashlar');
  boxSafe(g, cx - 6, 12, cz + 13, cx + 6, 13, cz + 14, P.ashlarCap, 'ashlar');
  boxSafe(g, cx - 6, 19, cz + 13, cx + 6, 20, cz + 14, P.ashlarCap, 'ashlar');
  boxSafe(g, cx - 1, 14, cz + 14, cx + 1, 18, cz + 14, P.brass, 'brass');
  boxSafe(g, cx - 3, 15, cz + 14, cx + 3, 17, cz + 14, P.brassBright, 'brass');

  // 3. Tilted notched greatsword planted diagonally into the capstone (y = 33..94)
  const sOrigin = [cx - 1, 34, cz - 1];
  const tiltX = 0.14;
  const tiltZ = -0.05;
  const bladeLen = 40;
  for (let i = 0; i <= bladeLen; i += 1) {
    const t = i / bladeLen;
    const bx = sOrigin[0] + i * tiltX;
    const by = sOrigin[1] + i;
    const bz = sOrigin[2] + i * tiltZ;
    const halfW = t < 0.2 ? 2.4 : 2.9;
    // Two authentic battle notches carved out of blade edge
    const notchRight = i >= 14 && i <= 16;
    const notchLeft = i >= 26 && i <= 28;
    for (let u = -3; u <= 3; u += 1) {
      if (Math.abs(u) > halfW) continue;
      if (notchRight && u >= 2) continue;
      if (notchLeft && u <= -2) continue;
      const isEdge = Math.abs(u) >= halfW - 0.9;
      const isFuller = Math.abs(u) <= 0.6 && i > 4 && i < 36;
      const col = isFuller ? P.ironDark : (isEdge ? P.steelEdge : P.steel);
      // 2 voxels thick in Z so blade reads solid & sharp at LOD0 and LOD1
      setSafe(g, bx + u, by, bz, col, 'iron');
      setSafe(g, bx + u, by, bz + 1, col, 'iron');
    }
  }
  // Sculpted brass crossguard with swept quillions & draped crimson mourning ribbon
  const gx = sOrigin[0] + bladeLen * tiltX;
  const gy = sOrigin[1] + bladeLen;
  const gz = sOrigin[2] + bladeLen * tiltZ;
  drawBeam6(g, [gx - 11, gy + 2, gz], [gx, gy - 1, gz], 1.5, 1.9, P.brass, 'brass');
  drawBeam6(g, [gx, gy - 1, gz], [gx + 11, gy + 2, gz], 1.9, 1.5, P.brass, 'brass');
  boxSafe(g, gx - 2, gy - 2, gz - 1, gx + 2, gy + 2, gz + 2, P.brassBright, 'brass');
  boxSafe(g, gx - 12, gy + 1, gz - 1, gx - 10, gy + 4, gz + 2, P.brassBright, 'brass');
  boxSafe(g, gx + 10, gy + 1, gz - 1, gx + 12, gy + 4, gz + 2, P.brassBright, 'brass');
  // Mourning crimson ribbon wrapped around crossguard drifting leftward
  boxSafe(g, gx - 5, gy - 2, gz - 1, gx - 3, gy + 1, gz + 2, P.crimsonLit, 'fabric');
  drawBeam6(g, [gx - 4, gy - 2, gz + 1], [gx - 10, gy - 14, gz + 4], 1.05, 0.85, P.crimson, 'fabric', { bendX: -2 });
  boxSafe(g, gx - 11, gy - 15, gz + 3, gx - 9, gy - 13, gz + 5, P.goldTrim, 'fabric');

  // Long two-handed wrapped grip & faceted brass pommel with dawn-star emissive gem
  const gripEnd = [gx + 14 * tiltX, gy + 14, gz + 14 * tiltZ];
  drawBeam6(g, [gx, gy + 1, gz], gripEnd, 1.5, 1.4, P.grip, 'timber');
  for (let k = 3; k <= 12; k += 4) {
    const rx = gx + k * tiltX;
    const ry = gy + k;
    const rz = gz + k * tiltZ;
    boxSafe(g, rx - 1, ry, rz - 1, rx + 2, ry + 1, rz + 2, P.brassDark, 'brass');
  }
  const px = Math.round(gripEnd[0]);
  const py = Math.round(gripEnd[1]);
  const pz = Math.round(gripEnd[2]);
  drawEllipsoid(g, px, py + 2, pz, 2.8, 2.8, 2.4, P.brass, 'brass');
  boxSafe(g, px - 1, py + 1, pz + 1, px + 1, py + 3, pz + 2, P.runeStar, 'emissive_rune');
  boxSafe(g, px - 1, py + 1, pz - 2, px + 1, py + 3, pz - 1, P.runeStar, 'emissive_rune');

  // 4. Leaning kite shield with crimson/gold quartering resting on front-left base
  const shX = cx - 12;
  const shZBase = cz + 20;
  for (let v = 0; v <= 28; v += 1) {
    const t = v / 28;
    const halfW = t < 0.55 ? 2.0 + (t / 0.55) * 6.8 : 8.8 - ((t - 0.55) / 0.45) * 1.4;
    const sz = Math.round(shZBase - t * 9.0);
    const sy = 1 + v;
    const iw = Math.ceil(halfW);
    for (let u = -iw; u <= iw; u += 1) {
      if (Math.abs(u) > halfW + 0.1) continue;
      // Curved slight convex bow outward
      const curve = Math.round((1 - Math.min(1, (u / Math.max(1, halfW)) ** 2)) * 1.6);
      const isBorder = Math.abs(u) >= halfW - 1.1 || v <= 1 || v >= 27;
      // Diagonal battle gash notch across lower-right quadrant
      const isGash = Math.abs((u - 1.5) - (v - 10) * 0.65) < 0.9 && v >= 7 && v <= 15 && u > 0;
      let col = P.crimson;
      let mat = 'fabric';
      if (isBorder) {
        col = P.iron;
        mat = 'iron';
      } else if (isGash) {
        col = P.ironDark;
        mat = 'iron';
      } else {
        const right = u >= 0;
        const upper = v >= 16;
        if (upper && right) col = P.goldTrim;
        else if (!upper && !right) col = P.ivory;
        else if (!upper && right) col = P.crimsonLit;
        else col = P.crimson;
      }
      // Solid 2-vox backing so shield survives LOD1 & leans seamlessly into cairn
      setSafe(g, shX + u, sy, sz + curve, col, mat);
      setSafe(g, shX + u, sy, sz + curve - 1, isBorder ? P.ironDark : P.grip, isBorder ? 'iron' : 'timber');
      if (v >= 20 && u >= -2 && u <= 2) {
        // Solid rear brace touching cairn face
        boxSafe(g, shX + u, sy, sz - 2, shX + u, sy, cz + 11, P.grip, 'timber');
      }
    }
  }
  // Raised brass quartered cross & central morningstar sun boss sitting proud of curve
  boxSafe(g, shX - 1, 9, shZBase - 3, shX + 1, 25, shZBase - 1, P.brassBright, 'brass');
  boxSafe(g, shX - 5, 16, shZBase - 3, shX + 5, 18, shZBase - 1, P.brassBright, 'brass');
  boxSafe(g, shX - 2, 15, shZBase - 2, shX + 2, 19, shZBase, P.brass, 'brass');

  // 5. Tall wrought-iron banner pole & draped crimson Morningstar pennant (right flank)
  const bxPole = cx + 21;
  const bzPole = cz - 2;
  // Stone collar socket grounded at y = 0..8
  drawOctaPad(g, bxPole, 0, 8, bzPole, 5.2, 5.2, P.ashlarDark, 'ashlar', 0.65);
  drawOctaPad(g, bxPole, 8, 10, bzPole, 4.0, 4.0, P.ashlarCap, 'ashlar', 0.65);
  // 2x2 sturdy iron mast pole y = 9..106 (3.2m tall!)
  boxSafe(g, bxPole, 9, bzPole, bxPole + 1, 105, bzPole + 1, P.iron, 'iron');
  // Brass banding collars along mast
  for (const cyBand of [22, 46, 72, 92]) {
    boxSafe(g, bxPole - 1, cyBand, bzPole - 1, bxPole + 2, cyBand + 2, bzPole + 2, P.brass, 'brass');
  }
  // Gleaming spearhead brass finial apex y = 106..115 (odd maxY = 115!)
  boxSafe(g, bxPole - 1, 106, bzPole - 1, bxPole + 2, 108, bzPole + 2, P.brassBright, 'brass');
  boxSafe(g, bxPole, 109, bzPole, bxPole + 1, 113, bzPole + 1, P.brassBright, 'brass');
  setSafe(g, bxPole, 114, bzPole, P.brassBright, 'brass');
  setSafe(g, bxPole + 1, 115, bzPole, P.brassBright, 'brass');
  setSafe(g, bxPole, 115, bzPole, P.brassBright, 'brass');

  // Crossbar arm holding draped banner forward-right
  const armY = 98;
  boxSafe(g, bxPole - 2, armY, bzPole - 1, bxPole + 16, armY + 2, bzPole + 2, P.iron, 'iron');
  boxSafe(g, bxPole + 16, armY - 1, bzPole - 1, bxPole + 18, armY + 3, bzPole + 2, P.brassBright, 'brass');
  // Decorative side strut tying banner mast to cairn edge for rock-solid silhouette
  drawBeam6(g, [bxPole, 20, bzPole], [cx + 12, 19, cz], 1.1, 1.1, P.ashlarDark, 'ashlar');

  // Sculpted waving crimson swallowtail pennant (3 vox thick -> zero LOD1 holes!)
  const penH = 54;
  for (let row = 0; row <= penH; row += 1) {
    const t = row / penH;
    const pyRow = armY - 1 - row;
    const waveZ = Math.round(Math.sin(t * Math.PI * 2.2) * 3.6 + t * 4.2);
    const waveX = Math.round(Math.cos(t * Math.PI * 1.4) * 1.2);
    for (let u = 1; u <= 14; u += 1) {
      // Dramatic swallowtail fork cutout near the bottom hem
      const forkDepth = 15 - Math.abs(u - 7.5) * 2.1;
      if (row > penH - forkDepth) continue;
      const isEdge = u <= 2 || u >= 13 || row <= 1;
      const isForkTrim = row > penH - forkDepth - 2.5;
      // Morning star emblem woven in gold at upper chest of banner
      const du = u - 7.5;
      const dv = row - 18;
      const starDist = Math.hypot(du, dv);
      const isSun = starDist < 3.6 || (Math.abs(du) < 1.1 && Math.abs(dv) < 6.4) || (Math.abs(dv) < 1.1 && Math.abs(du) < 5.6);
      let col = P.crimson;
      if (isEdge || isForkTrim) col = P.goldTrim;
      else if (isSun) col = P.goldTrim;
      else if ((Math.sin(t * Math.PI * 2.2) > 0.25)) col = P.crimsonLit;
      const wx = bxPole + u + waveX;
      const wz = bzPole + waveZ;
      boxSafe(g, wx, pyRow, wz, wx, pyRow, wz + 2, col, 'fabric');
      if (isSun) {
        setSafe(g, wx, pyRow, wz + 2, P.brassBright, 'brass');
      }
    }
  }

  // 6. Warm glowing vigil lantern seated firmly on front-right cairn ledge
  const lx = cx + 11;
  const lz = cz + 12;
  const lyBase = 11;
  boxSafe(g, lx - 3, lyBase, lz - 3, lx + 3, lyBase + 1, lz + 3, P.ironDark, 'iron');
  boxSafe(g, lx - 2, lyBase + 2, lz - 2, lx + 2, lyBase + 7, lz + 2, P.lanternGlow, 'emissive_rune');
  boxSafe(g, lx - 1, lyBase + 3, lz - 1, lx + 1, lyBase + 6, lz + 1, P.lanternCore, 'emissive_rune');
  // 4 iron corner cage ribs
  for (const sx of [-2, 2]) {
    for (const sz of [-2, 2]) {
      boxSafe(g, lx + sx, lyBase + 1, lz + sz, lx + sx, lyBase + 8, lz + sz, P.iron, 'iron');
    }
  }
  // Peaked pagoda lantern hood & brass ring finial
  boxSafe(g, lx - 3, lyBase + 8, lz - 3, lx + 3, lyBase + 9, lz + 3, P.iron, 'iron');
  boxSafe(g, lx - 2, lyBase + 10, lz - 2, lx + 2, lyBase + 10, lz + 2, P.ironDark, 'iron');
  boxSafe(g, lx - 1, lyBase + 11, lz - 1, lx + 1, lyBase + 12, lz + 1, P.brassBright, 'brass');

  // 7. Fallen knight's battered iron helm half-buried beside shield
  const hx = cx - 22;
  const hz = cz + 8;
  drawEllipsoid(g, hx, 4, hz, 4.4, 4.2, 4.4, P.iron, 'iron');
  boxSafe(g, hx - 1, 2, hz + 3, hx + 1, 6, hz + 4, P.brass, 'brass');
  boxSafe(g, hx - 3, 4, hz + 3, hx + 3, 5, hz + 4, P.ironDark, 'iron');
  // Visor crest ridge
  boxSafe(g, hx - 1, 7, hz - 3, hx + 1, 9, hz + 3, P.steel, 'iron');

  // 8. Broken enemy arrow shafts embedded obliquely in the meadow turf
  drawBeam6(g, [cx + 8, 2, cz + 17], [cx + 12, 13, cz + 21], 0.85, 0.75, P.shaft, 'timber');
  boxSafe(g, cx + 11, 12, cz + 20, cx + 13, 14, cz + 22, P.ivory, 'fabric');
  drawBeam6(g, [cx - 21, 2, cz - 12], [cx - 25, 11, cz - 15], 0.85, 0.75, P.shaft, 'timber');
  boxSafe(g, cx - 26, 10, cz - 16, cx - 24, 12, cz - 14, P.navy, 'fabric');

  // 9. Abundant meadow wildflower tufts ringing the cairn base
  const flowers = [
    [cx - 23, 2, cz + 18, P.bloomGold, 5],
    [cx - 16, 2, cz + 24, P.bloomBlue, 4],
    [cx + 17, 2, cz + 18, P.bloomWhite, 5],
    [cx + 24, 2, cz + 10, P.bloomRose, 4],
    [cx + 16, 2, cz - 18, P.bloomGold, 5],
    [cx - 12, 2, cz - 20, P.bloomWhite, 4],
    [cx - 26, 2, cz - 2, P.bloomBlue, 5],
    [cx + 1, 2, cz + 25, P.bloomRose, 4],
  ];
  for (let i = 0; i < flowers.length; i += 1) {
    const [fx, fy, fz, col, h] = flowers[i];
    drawWildflowerTuft(g, fx, fy, fz, P.stem, col, 31 + i * 7, h);
  }

  return finishRelic(id, g, ctx);
}

// ============================================================================
// 2. prop_bfl_ironthorn_broken_ballista_battery
//    Tilted timber siege-ballista frame on frost-rimed stone crib, twin torsion
//    coil housings, spoked iron winch wheel, bronze ratchet, heavy iron-tipped
//    bolt quiver, splintered timber-and-iron mantlet shield.
//    Materials (8): stone, snow, ice, timber, endgrain, iron, brass, thatch
// ============================================================================
export function buildIronthornBrokenBallistaBattery(ctx = {}) {
  const id = 'prop_bfl_ironthorn_broken_ballista_battery';
  const mats = ['stone', 'snow', 'ice', 'timber', 'endgrain', 'iron', 'brass', 'thatch'];
  const g = makeRelicGrid(96, 86, 98, IRONTHORN_VS, mats);

  const P = {
    slateXY: makeCappedPaint('ashlar', 0x5c636b, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.09 }),
    slateZY: makeCappedPaint('ashlar', 0x525861, { plane: 'zy', courseH: 5, blockW: 9, variance: 0.09 }),
    slateTop: makeCappedPaint('ashlar', 0x6f7780, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.08 }),
    slateDark: makeCappedPaint('ashlar', 0x3f444c, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.09 }),
    snow: makeCappedPaint('plaster', 0xd6dfe8, { plane: 'xz', variance: 0.05 }),
    snowShade: makeCappedPaint('plaster', 0xb2c2d4, { plane: 'xy', variance: 0.06 }),
    ice: makeCappedPaint('glaze', 0x7cb7d4, { variance: 0.07 }),
    iceDeep: makeCappedPaint('glaze', 0x4f89ad, { variance: 0.07 }),
    pineXY: makeCappedPaint('timber', 0x5b422d, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 }),
    pineZY: makeCappedPaint('timber', 0x4d3724, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.08 }),
    pineDark: makeCappedPaint('timber', 0x39281a, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 }),
    oakLight: makeCappedPaint('timber', 0x7c5a3c, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    endgrain: makeCappedPaint('endgrain', 0xc29763, { variance: 0.08 }),
    endgrainDark: makeCappedPaint('endgrain', 0x86613a, { variance: 0.09 }),
    iron: makeCappedPaint('metal', 0x333942, { variance: 0.07 }),
    ironDark: makeCappedPaint('metal', 0x22262d, { variance: 0.06 }),
    steel: makeCappedPaint('metal', 0x9aa8b6, { variance: 0.05 }),
    brass: makeCappedPaint('metal', 0xc5953c, { variance: 0.06 }),
    brassBright: makeCappedPaint('metal', 0xdcb45a, { variance: 0.05 }),
    rope: makeCappedPaint('thatch', 0xa88a55, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    ropeDark: makeCappedPaint('thatch', 0x7d6239, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
  };

  const cx = 48;
  const cz = 48;

  // 1. Frost-rimed stone crib embankment plinth grounded at y = 0..10
  for (let dz = -40; dz <= 40; dz += 1) {
    for (let dx = -38; dx <= 38; dx += 1) {
      const ang = Math.atan2(dz, dx);
      const wobble = 1.0 + 0.06 * Math.sin(ang * 3 + 0.8) + 0.05 * Math.cos(ang * 4 - 0.5);
      const nd = Math.hypot(dx / (36.5 * wobble), dz / (38.5 * wobble));
      if (nd > 1.0) continue;
      const x = cx + dx;
      const z = cz + dz;
      const rimStep = nd < 0.72 ? 6 : (nd < 0.88 ? 4 : 2);
      const topY = rimStep + Math.round(hash2(x, z, 11) * 1.4);
      for (let y = 0; y <= topY; y += 1) {
        if (y === topY && (nd > 0.70 || dz < -16 || hash2(Math.floor(x / 3), Math.floor(z / 3), 29) > 0.54)) {
          setSafe(g, x, y, z, nd > 0.9 ? P.snowShade : P.snow, 'snow');
          if (y > 0) setSafe(g, x, y - 1, z, P.slateTop, 'stone');
        } else {
          setSafe(g, x, y, z, y <= 1 ? P.slateDark : (Math.abs(dz) > Math.abs(dx) ? P.slateXY : P.slateZY), 'stone');
        }
      }
    }
  }
  // Glacial ice crust ledges rimming front frost ridge
  const iceSpurs = [
    [cx - 24, 2, cz + 25, 5, 3],
    [cx - 6, 3, cz + 32, 6, 3],
    [cx + 16, 2, cz + 28, 5, 4],
    [cx + 28, 2, cz - 14, 5, 4],
  ];
  for (const [ix, iy, iz, rx, ry] of iceSpurs) {
    drawEllipsoid(g, ix, iy, iz, rx, ry, rx * 0.8, P.ice, 'ice');
    boxSafe(g, ix - 2, iy, iz - 2, ix + 2, iy + ry + 2, iz + 2, P.iceDeep, 'ice');
  }
  // Thick squared timber crib sleeper logs across the stone deck (y = 7..10)
  for (let s = -2; s <= 2; s += 1) {
    const sz = cz + s * 11;
    boxSafe(g, cx - 22, 6, sz - 2, cx + 22, 9, sz + 2, P.pineXY, 'timber');
    boxSafe(g, cx - 23, 6, sz - 2, cx - 22, 9, sz + 2, P.endgrain, 'endgrain');
    boxSafe(g, cx + 22, 6, sz - 2, cx + 23, 9, sz + 2, P.endgrain, 'endgrain');
  }

  // 2. Tilted heavy siege-ballista timber trestle & grooved bolt slide rail
  // Right front trestle leg intact, left front leg snapped causing dramatic tilt!
  const frameX = cx + 3;
  // Intact rear-right & front-right braced trestle legs
  drawBeam6(g, [frameX + 12, 8, cz - 18], [frameX + 4, 30, cz - 8], 2.5, 2.2, P.pineZY, 'timber');
  drawBeam6(g, [frameX + 14, 8, cz + 14], [frameX + 5, 27, cz + 8], 2.5, 2.2, P.pineZY, 'timber');
  // Intact rear-left brace & snapped front-left leg splinter stub
  drawBeam6(g, [frameX - 16, 8, cz - 16], [frameX - 7, 26, cz - 8], 2.5, 2.2, P.pineZY, 'timber');
  drawBeam6(g, [frameX - 17, 8, cz + 14], [frameX - 13, 18, cz + 11], 2.6, 2.1, P.pineDark, 'timber');
  // Bright splintered endgrain break on snapped leg
  boxSafe(g, frameX - 15, 17, cz + 9, frameX - 11, 20, cz + 12, P.endgrain, 'endgrain');
  // Central stout pedestal post & iron collar clamp
  drawBeam6(g, [frameX, 8, cz - 4], [frameX - 2, 26, cz - 2], 3.8, 3.2, P.pineDark, 'timber');
  boxSafe(g, frameX - 5, 20, cz - 6, frameX + 2, 23, cz + 2, P.iron, 'iron');

  // Heavy tilted slide trough / stock running from rear-right high to nose-front-left low
  const stockStart = [frameX + 4, 36, cz - 24];
  const stockEnd = [frameX - 9, 21, cz + 26];
  const railSteps = 56;
  for (let i = 0; i <= railSteps; i += 1) {
    const t = i / railSteps;
    const sx = stockStart[0] + (stockEnd[0] - stockStart[0]) * t;
    const sy = stockStart[1] + (stockEnd[1] - stockStart[1]) * t;
    const sz = stockStart[2] + (stockEnd[2] - stockStart[2]) * t;
    // Lower timber keel beam
    boxSafe(g, sx - 3, sy - 3, sz - 1, sx + 3, sy, sz + 1, P.pineXY, 'timber');
    // Raised twin side rails forming recessed grooved bolt trough
    boxSafe(g, sx - 4, sy, sz - 1, sx - 2, sy + 3, sz + 1, P.oakLight, 'timber');
    boxSafe(g, sx + 2, sy, sz - 1, sx + 4, sy + 3, sz + 1, P.oakLight, 'timber');
    // Forged iron wear strips along trough lips
    if (i % 2 === 0) {
      boxSafe(g, sx - 4, sy + 3, sz, sx - 3, sy + 3, sz + 1, P.iron, 'iron');
      boxSafe(g, sx + 3, sy + 3, sz, sx + 4, sy + 3, sz + 1, P.iron, 'iron');
    }
    // Iron bolt-stock collar clamps every 12 steps
    if (i % 12 === 4) {
      boxSafe(g, sx - 5, sy - 4, sz - 1, sx + 5, sy + 2, sz + 1, P.ironDark, 'iron');
    }
    // Snow cap clinging along upper leeward rail
    if (t < 0.65 && hash2(Math.round(sx), Math.round(sz), 47) > 0.42) {
      boxSafe(g, sx - 3, sy + 4, sz, sx - 1, sy + 5, sz + 1, P.snow, 'snow');
    }
  }
  // Iron trigger nut / claw block near mid-rear stock + loaded iron-tipped siege bolt!
  boxSafe(g, frameX + 1, 35, cz - 14, frameX + 5, 39, cz - 10, P.iron, 'iron');
  boxSafe(g, frameX + 2, 39, cz - 13, frameX + 4, 41, cz - 11, P.brassBright, 'brass');
  // Loaded heavy siege bolt resting in the tilted slide trough jutting past the nose
  drawBeam6(g, [frameX + 2, 36, cz - 10], [frameX - 10, 22, cz + 31], 1.15, 1.0, P.oakLight, 'timber');
  boxSafe(g, frameX + 1, 36, cz - 11, frameX + 5, 39, cz - 8, P.rope, 'thatch');
  boxSafe(g, frameX - 12, 20, cz + 29, frameX - 8, 24, cz + 34, P.steel, 'iron');
  boxSafe(g, frameX - 11, 19, cz + 33, frameX - 9, 23, cz + 38, P.steel, 'iron');

  // 3. Twin torsion coil housing cages at the tilted nose (wider stance so trough reads clearly!)
  const noseLeft = [frameX - 19, 17, cz + 17];
  const noseRight = [frameX + 6, 24, cz + 21];
  // Crossbeam bridge linking both torsion frames
  drawBeam6(g, [noseLeft[0], noseLeft[1] + 5, noseLeft[2]], [noseRight[0], noseRight[1] + 5, noseRight[2]], 3.0, 3.0, P.pineXY, 'timber');
  drawBeam6(g, [noseLeft[0], noseLeft[1] + 15, noseLeft[2]], [noseRight[0], noseRight[1] + 15, noseRight[2]], 2.8, 2.8, P.pineXY, 'timber');

  const torsionCages = [
    { pos: noseLeft, intact: false },
    { pos: noseRight, intact: true },
  ];
  for (const tc of torsionCages) {
    const [tx, ty, tz] = tc.pos;
    // Heavy upper & lower iron-strapped timber caps
    boxSafe(g, tx - 6, ty - 2, tz - 6, tx + 6, ty + 2, tz + 6, P.pineDark, 'timber');
    boxSafe(g, tx - 6, ty + 16, tz - 6, tx + 6, ty + 20, tz + 6, P.pineDark, 'timber');
    // Iron strap reinforcement corners
    boxSafe(g, tx - 7, ty - 2, tz - 7, tx + 7, ty + 1, tz + 7, P.iron, 'iron');
    boxSafe(g, tx - 7, ty + 17, tz - 7, tx + 7, ty + 20, tz + 7, P.iron, 'iron');
    // 4 cage corner iron-wrapped posts
    for (const ox of [-5, 5]) {
      for (const oz of [-5, 5]) {
        boxSafe(g, tx + ox - 1, ty, tz + oz - 1, tx + ox + 1, ty + 18, tz + oz + 1, P.ironDark, 'iron');
      }
    }
    // Thick ribbed vertical braided hemp torsion coil bundle inside housing!
    for (let ry = ty + 2; ry <= ty + 16; ry += 1) {
      const twist = ((ry & 3) < 2) ? P.rope : P.ropeDark;
      drawCap(g, tx, ry, tz, 3.8, twist, 'thatch');
    }
    // Top bronze capstan tensioning ratchet ring
    drawCap(g, tx, ty + 21, tz, 4.2, P.brass, 'brass');
    drawCap(g, tx, ty + 22, tz, 2.2, P.iron, 'iron');
    // Throwing arms! Right arm intact sweeping outward; left arm snapped mid-way
    if (tc.intact) {
      drawBeam6(g, [tx + 3, ty + 10, tz], [tx + 24, ty + 15, tz - 10], 2.5, 1.4, P.oakLight, 'timber');
      boxSafe(g, tx + 22, ty + 13, tz - 12, tx + 26, ty + 17, tz - 8, P.iron, 'iron');
      // Snow ridge perched on outer arm
      boxSafe(g, tx + 10, ty + 14, tz - 5, tx + 19, ty + 16, tz - 2, P.snow, 'snow');
    } else {
      drawBeam6(g, [tx - 3, ty + 10, tz], [tx - 16, ty + 8, tz - 4], 2.5, 1.9, P.pineXY, 'timber');
      // Jagged bright splintered endgrain break!
      boxSafe(g, tx - 18, ty + 6, tz - 6, tx - 15, ty + 10, tz - 3, P.endgrain, 'endgrain');
      setSafe(g, tx - 19, ty + 8, tz - 5, P.endgrain, 'endgrain');
    }
  }
  // Slack sagging twisted bowstring spanning right arm tip -> stock claw -> snapped left stub
  drawBeam6(g, [noseRight[0] + 24, noseRight[1] + 15, noseRight[2] - 10], [frameX + 3, 34, cz - 12], 0.9, 0.9, P.rope, 'thatch', { bendY: -6 });
  drawBeam6(g, [frameX + 3, 34, cz - 12], [noseLeft[0] - 13, noseLeft[1] + 8, noseLeft[2] - 3], 0.9, 0.9, P.ropeDark, 'thatch', { bendY: -9 });

  // 4. Bold 6-spoked iron winch wheel & toothed bronze ratchet gear (rear-right!)
  const wx = frameX + 12;
  const wy = 34;
  const wz = cz - 24;
  // Iron windlass axle joining stock rear & winch drum
  boxSafe(g, frameX + 1, wy - 2, wz - 2, wx + 2, wy + 2, wz + 2, P.ironDark, 'iron');
  drawCylinderY(g, frameX + 6, wy - 3, wy + 3, wz, 3.2, P.rope, 'thatch');
  // Toothed bronze ratchet gear on inner face of winch
  drawSpokedWheel(g, frameX + 8, wy, wz, 7.5, 2.2, 8, {
    axis: 'x',
    halfWidth: 1,
    hubRadius: 2.5,
    rimCol: P.brassBright,
    felloeCol: P.brass,
    spokeCol: P.brass,
    hubCol: P.iron,
    rimMat: 'brass',
    felloeMat: 'brass',
    spokeMat: 'brass',
    hubMat: 'iron',
    phase: 0,
  });
  // Large bold 6-spoked iron winch wheel projecting outward
  drawSpokedWheel(g, wx + 2, wy, wz, 11.5, 2.4, 6, {
    axis: 'x',
    halfWidth: 1,
    hubRadius: 3.0,
    rimCol: P.iron,
    felloeCol: P.ironDark,
    spokeCol: P.iron,
    hubCol: P.brass,
    rimMat: 'iron',
    felloeMat: 'iron',
    spokeMat: 'iron',
    hubMat: 'brass',
    phase: 0.28,
  });
  // Projecting iron crank handle pegged off winch rim
  boxSafe(g, wx + 3, wy + 9, wz - 1, wx + 8, wy + 11, wz + 1, P.steel, 'iron');

  // 5. Heavy iron-tipped siege bolt quiver leaning beside rear-right stone crib
  const qx = frameX + 24;
  const qz = cz - 8;
  boxSafe(g, qx - 5, 6, qz - 5, qx + 5, 24, qz + 5, P.pineZY, 'timber');
  boxSafe(g, qx - 6, 8, qz - 6, qx + 6, 11, qz + 6, P.iron, 'iron');
  boxSafe(g, qx - 6, 20, qz - 6, qx + 6, 23, qz + 6, P.iron, 'iron');
  const bolts = [
    [-2, -2, -5, 48, -4],
    [2, -1, 6, 52, -3],
    [0, 2, 1, 55, 5],
    [-2, 2, -6, 44, 3],
    [2, 1, 5, 46, 3],
  ];
  for (const [ox, oz, dx, topY, dz] of bolts) {
    drawBeam6(g, [qx + ox, 16, qz + oz], [qx + dx, topY, qz + dz], 0.95, 0.85, P.oakLight, 'timber');
    // Broad barbed forged iron spearhead
    const tx = qx + dx;
    const tz = qz + dz;
    boxSafe(g, tx - 2, topY, tz - 1, tx + 2, topY + 4, tz + 1, P.steel, 'iron');
    boxSafe(g, tx - 1, topY + 4, tz - 1, tx + 1, topY + 7, tz + 1, P.steel, 'iron');
    // Thick hemp/wood fletching vanes
    boxSafe(g, qx + ox - 2, 26, qz + oz, qx + ox + 2, 31, qz + oz + 1, P.rope, 'thatch');
  }
  // One stray fallen siege bolt lodged diagonally into front snowdrift!
  drawBeam6(g, [cx - 4, 7, cz + 29], [cx + 16, 12, cz + 38], 0.95, 0.85, P.oakLight, 'timber');
  boxSafe(g, cx - 8, 5, cz + 27, cx - 4, 9, cz + 30, P.steel, 'iron');

  // 6. Splintered timber-and-iron mantlet siege shield staked on front-left flank
  const mx = cx - 30;
  const mz = cz + 6;
  for (let z = -13; z <= 13; z += 1) {
    // Jagged battle breach notch torn out of top edge!
    const notch = Math.abs(z - 2) < 5 ? 11 + Math.round(Math.sin(z * 1.4) * 3) : 0;
    const topY = 54 - notch + Math.round(hash2(mx, z, 81) * 3);
    const tilt = Math.round((z + 13) * 0.04);
    for (let y = 1; y <= topY; y += 1) {
      const plankEdge = ((z + 13) % 5) === 0;
      const isBand = (y >= 14 && y <= 17) || (y >= 34 && y <= 37);
      const isSplinter = notch > 0 && y >= topY - 4;
      const col = isBand ? P.iron : (isSplinter ? P.endgrain : (plankEdge ? P.pineDark : P.pineZY));
      const mat = isBand ? 'iron' : (isSplinter ? 'endgrain' : 'timber');
      boxSafe(g, mx + tilt, y, mz + z, mx + tilt + 3, y, mz + z, col, mat);
    }
    if (notch === 0) {
      boxSafe(g, mx + tilt, topY + 1, mz + z, mx + tilt + 3, topY + 3, mz + z, P.snow, 'snow');
    }
  }
  // Spiked iron mantlet rear diagonal prop strut anchored into stone crib
  drawBeam6(g, [mx + 3, 28, mz - 6], [mx + 14, 7, mz - 8], 1.5, 1.4, P.pineDark, 'timber');
  drawBeam6(g, [mx + 3, 28, mz + 6], [mx + 14, 7, mz + 8], 1.5, 1.4, P.pineDark, 'timber');
  // Embedded enemy iron bolts punched through the mantlet face
  drawBeam6(g, [mx - 1, 24, mz - 5], [mx - 7, 27, mz - 7], 0.85, 0.75, P.iron, 'iron');
  drawBeam6(g, [mx - 1, 41, mz - 8], [mx - 6, 44, mz - 10], 0.85, 0.75, P.iron, 'iron');

  // Heavy snowdrifts piling around mantlet base and wheel
  drawEllipsoid(g, mx - 2, 3, mz + 5, 6, 3.5, 8, P.snow, 'snow');
  drawEllipsoid(g, cx + 18, 7, cz - 14, 7, 3.2, 7, P.snow, 'snow');

  return finishRelic(id, g, ctx);
}

// ============================================================================
// 3. prop_bfl_sunspire_sunken_war_chariot
//    Half-buried gilded bronze-and-cedar desert war chariot resting at dramatic
//    angle on sculpted red sandstone dune-crust plinth, spoked bronze wheel,
//    embossed solar shield apron, crimson-and-gold pennant staff, broken copper lance.
//    Materials (8): sand, stone, timber, endgrain, brass, fabric, glaze, iron
// ============================================================================
export function buildSunspireSunkenWarChariot(ctx = {}) {
  const id = 'prop_bfl_sunspire_sunken_war_chariot';
  const mats = ['sand', 'stone', 'timber', 'endgrain', 'brass', 'fabric', 'glaze', 'iron'];
  const g = makeRelicGrid(100, 94, 90, SUNSPIRE_VS, mats);

  const P = {
    sand: makeCappedPaint('plaster', 0xd6a55c, { plane: 'xz', variance: 0.06 }),
    sandLight: makeCappedPaint('plaster', 0xe3ba74, { plane: 'xz', variance: 0.05 }),
    sandDark: makeCappedPaint('plaster', 0xb6813f, { plane: 'xz', variance: 0.07 }),
    sandstoneA: makeCappedPaint('ashlar', 0xab5533, { plane: 'xy', courseH: 5, blockW: 11, variance: 0.08 }),
    sandstoneB: makeCappedPaint('ashlar', 0xc26c3d, { plane: 'zy', courseH: 4, blockW: 10, variance: 0.08 }),
    sandstoneDark: makeCappedPaint('ashlar', 0x7c3b23, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.09 }),
    cedar: makeCappedPaint('timber', 0x7c4528, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.07 }),
    cedarDark: makeCappedPaint('timber', 0x562c18, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.08 }),
    endgrain: makeCappedPaint('endgrain', 0xc5925d, { variance: 0.08 }),
    bronze: makeCappedPaint('metal', 0xb68232, { variance: 0.06 }),
    gold: makeCappedPaint('metal', 0xe2bc52, { variance: 0.05 }),
    bronzeDark: makeCappedPaint('metal', 0x7d541e, { variance: 0.07 }),
    copper: makeCappedPaint('metal', 0xc46b3a, { variance: 0.06 }),
    verdigris: makeCappedPaint('metal', 0x4b8f82, { variance: 0.07 }),
    crimson: makeWeavePainter(0xa1222c, 0x7c1720, 5, 4),
    crimsonLit: makeWeavePainter(0xba3138, 0x911e25, 5, 4),
    goldCloth: makeWeavePainter(0xdba93d, 0xba8828, 4, 4),
    turquoise: makeCappedPaint('glaze', 0x2c9498, { variance: 0.06 }),
    lapis: makeCappedPaint('glaze', 0x234c82, { variance: 0.06 }),
    iron: makeCappedPaint('metal', 0x3b4047, { variance: 0.07 }),
  };

  const cx = 48;
  const cz = 44;

  // 1. Sculpted red sandstone canyon strata & swept amber desert sand dune plinth
  for (let dz = -36; dz <= 36; dz += 1) {
    for (let dx = -42; dx <= 42; dx += 1) {
      const ang = Math.atan2(dz, dx);
      const wobble = 1.0 + 0.07 * Math.sin(ang * 3 + 0.4) + 0.05 * Math.cos(ang * 4 - 0.9);
      const nd = Math.hypot(dx / (39.5 * wobble), dz / (33.5 * wobble));
      if (nd > 1.0) continue;
      const x = cx + dx;
      const z = cz + dz;
      // Dune swells higher toward +X/+Z burying the right side of the chariot!
      const duneBias = Math.max(0, (dx + 8) / 48) * 10 + Math.max(0, (dz + 6) / 40) * 6;
      const ripple = Math.sin(dx * 0.28 + dz * 0.14) * 1.1;
      const edgeTaper = Math.pow(Math.max(0, 1 - nd * nd), 0.55);
      const hSand = Math.max(1, Math.round((3.5 + duneBias + ripple) * edgeTaper));
      // Sandstone outcrop rises along the rear-left cliff shoulder (-X, -Z)
      const rockMask = dx < -8 && dz < 14 && nd < 0.88;
      const hRock = rockMask
        ? Math.round((13 - Math.abs(dx + 22) * 0.35 - Math.abs(dz + 10) * 0.28) * edgeTaper)
        : 0;
      const topH = Math.max(hSand, hRock);
      for (let y = 0; y <= topH; y += 1) {
        if (y > hSand - 1 && hRock > hSand) {
          const strata = (y % 6 < 2) ? P.sandstoneDark : ((y % 6 < 4) ? P.sandstoneA : P.sandstoneB);
          setSafe(g, x, y, z, strata, 'stone');
        } else if (y === hSand) {
          const sCol = ripple > 0.4 ? P.sandLight : (ripple < -0.4 ? P.sandDark : P.sand);
          setSafe(g, x, y, z, sCol, 'sand');
        } else {
          setSafe(g, x, y, z, y <= 1 ? P.sandDark : P.sand, 'sand');
        }
      }
    }
  }

  // 2. Tilted gilded bronze-and-cedar war chariot cab banking into right sand dune!
  const cabX = cx - 4;
  const cabZ = cz - 2;
  const bankDrop = (u) => -u * 0.32; // -X left side high, +X right side sunk in dune
  const pitchDrop = (v) => -v * 0.18; // +Z front prow slightly lower

  // Slotted cedar floor platform deck peeking above the sand
  for (let v = -10; v <= 16; v += 1) {
    for (let u = -13; u <= 13; u += 1) {
      const semi = v <= 2 ? 1.0 : Math.hypot(u / 13, (v - 2) / 14);
      if (semi > 1.0) continue;
      const yDeck = Math.round(17 + bankDrop(u) + pitchDrop(v));
      if (yDeck < 2) continue;
      boxSafe(g, cabX + u, yDeck - 2, cabZ + v, cabX + u, yDeck, cabZ + v, (u % 4 === 0) ? P.cedarDark : P.cedar, 'timber');
    }
  }
  // Curved armored front & side prow wall with embossed solar shield apron!
  for (let deg = -100; deg <= 100; deg += 2) {
    const rad = (deg * Math.PI) / 180;
    const u = Math.sin(rad) * 13.5;
    const v = 3 + Math.cos(rad) * 14.5;
    const yBase = Math.round(17 + bankDrop(u) + pitchDrop(v));
    const wallH = 19 - Math.round((Math.abs(deg) / 100) * 4);
    for (let dy = 0; dy <= wallH; dy += 1) {
      const isRail = dy >= wallH - 2;
      const isLowerTrim = dy <= 2;
      const isSolarDisk = Math.abs(deg) < 32 && dy >= 5 && dy <= 15 && Math.hypot(deg * 0.25, dy - 10) < 5.0;
      const isRay = Math.abs(deg) < 58 && Math.abs((deg % 12)) <= 2 && dy >= 4 && dy <= 16;
      const isTurqInlay = (Math.abs(Math.abs(deg) - 56) < 9 && dy >= 7 && dy <= 13) || (Math.abs(deg) < 12 && dy >= 7 && dy <= 13);
      let col = P.cedar;
      let mat = 'timber';
      if (isTurqInlay && Math.hypot(deg < 0 ? deg + 56 : deg > 20 ? deg - 56 : deg, dy - 10) < 3.8) {
        col = Math.abs(deg) < 18 ? P.lapis : P.turquoise;
        mat = 'glaze';
      } else if (isRail || isLowerTrim || isSolarDisk || isRay) {
        col = (isRail || isSolarDisk) ? P.gold : P.bronze;
        mat = 'brass';
      } else if (Math.abs(deg) > 65 && (dy % 5 === 0)) {
        col = P.bronzeDark;
        mat = 'brass';
      }
      boxSafe(g, cabX + u - 1, yBase + dy, cabZ + v - 1, cabX + u + 1, yBase + dy, cabZ + v + 1, col, mat);
    }
  }
  // Curved bronze side grab loops along rear rim corners (both anchored solidly into deck!)
  drawBeam6(g, [cabX - 13, 35, cabZ - 4], [cabX - 13, 35, cabZ - 11], 1.1, 1.1, P.gold, 'brass', { bendY: 4 });
  drawBeam6(g, [cabX - 13, 35, cabZ - 11], [cabX - 13, 21, cabZ - 10], 1.1, 1.1, P.bronze, 'brass');
  drawBeam6(g, [cabX + 13, 26, cabZ - 4], [cabX + 13, 26, cabZ - 10], 1.1, 1.1, P.gold, 'brass', { bendY: 3 });
  drawBeam6(g, [cabX + 13, 26, cabZ - 4], [cabX + 13, 12, cabZ - 4], 1.15, 1.15, P.bronze, 'brass');
  drawBeam6(g, [cabX + 13, 26, cabZ - 10], [cabX + 13, 11, cabZ - 10], 1.15, 1.15, P.bronze, 'brass');

  // Heavy bronze axle crossing beneath chariot connecting raised & buried wheels
  drawBeam6(g, [cabX - 24, 21, cabZ + 1], [cabX + 20, 7, cabZ + 1], 1.9, 1.9, P.bronzeDark, 'brass');
  // Grounded stone wedge & sand mound bracing high chassis side cleanly
  drawEllipsoid(g, cabX - 11, 11, cabZ - 4, 8, 5, 7, P.sandstoneA, 'stone');

  // 3. Exposed giant 8-spoked bronze left wheel (lifted proud above sand!)
  drawSpokedWheel(g, cabX - 20, 21, cabZ + 1, 18.5, 3.0, 8, {
    axis: 'x',
    halfWidth: 2,
    hubRadius: 4.5,
    rimCol: P.gold,
    felloeCol: P.cedarDark,
    spokeCol: P.bronze,
    hubCol: P.gold,
    rimMat: 'brass',
    felloeMat: 'timber',
    spokeMat: 'brass',
    hubMat: 'brass',
    phase: 0.2,
    clipMinY: 1,
  });
  // Ornate projecting hub boss spike cap
  boxSafe(g, cabX - 24, 20, cabZ, cabX - 21, 22, cabZ + 2, P.iron, 'iron');
  // Ground sand contact beneath left wheel base
  drawEllipsoid(g, cabX - 20, 3, cabZ + 1, 7, 3.2, 11, P.sand, 'sand');

  // Half-buried right bronze wheel peeking proudly out of the eastern dune!
  drawSpokedWheel(g, cabX + 19, 12, cabZ + 1, 18.5, 3.0, 8, {
    axis: 'x',
    halfWidth: 2,
    hubRadius: 4.2,
    rimCol: P.bronze,
    felloeCol: P.cedarDark,
    spokeCol: P.bronzeDark,
    hubCol: P.gold,
    rimMat: 'brass',
    felloeMat: 'timber',
    spokeMat: 'brass',
    hubMat: 'brass',
    phase: 0.55,
    clipMinY: 1,
  });

  // 4. Snapped cedar draught pole plunging diagonally forward into sand dune
  drawBeam6(g, [cabX + 1, 16, cabZ + 12], [cabX + 10, 6, cabZ + 33], 2.0, 1.7, P.cedar, 'timber');
  boxSafe(g, cabX + 8, 5, cabZ + 32, cabX + 12, 8, cabZ + 35, P.endgrain, 'endgrain');
  // Cross-yoke bronze neck rings sticking out of sand
  drawBeam6(g, [cabX + 5, 11, cabZ + 23], [cabX + 17, 9, cabZ + 20], 1.5, 1.4, P.bronze, 'brass');
  drawCap(g, cabX + 16, 10, cabZ + 20, 3.0, P.gold, 'brass');

  // 5. Tall crimson-and-gold Sunspire pennant staff rising from rear-left socket!
  const pxBase = cabX - 10;
  const pzBase = cabZ - 9;
  const pTop = [pxBase - 6, 86, pzBase - 6];
  drawBeam6(g, [pxBase, 19, pzBase], pTop, 1.7, 1.3, P.bronze, 'brass');
  // Turquoise glazed collar rings along staff
  for (const frac of [0.35, 0.65, 0.88]) {
    const rx = Math.round(pxBase + (pTop[0] - pxBase) * frac);
    const ry = Math.round(19 + (pTop[1] - 19) * frac);
    const rz = Math.round(pzBase + (pTop[2] - pzBase) * frac);
    boxSafe(g, rx - 2, ry, rz - 2, rx + 2, ry + 2, rz + 2, P.turquoise, 'glaze');
  }
  // Ornate crescent-and-sun gilded finial apex (up to y = 91 odd!)
  const fx = pTop[0];
  const fy = pTop[1];
  const fz = pTop[2];
  drawEllipsoid(g, fx, fy + 2, fz, 3.6, 2.8, 1.8, P.gold, 'brass');
  boxSafe(g, fx - 1, fy + 3, fz - 1, fx + 1, fy + 5, fz + 1, P.turquoise, 'glaze');

  // Flowing sculpted crimson-and-gold Sunspire pennant (3 vox thick!)
  for (let u = 1; u <= 28; u += 1) {
    const t = u / 28;
    const drop = Math.round(t * 14);
    const waveZ = Math.round(Math.sin(t * Math.PI * 2.1) * 4.2);
    const halfH = Math.max(2, Math.round((1 - t * 0.68) * 11));
    for (let v = -halfH; v <= halfH; v += 1) {
      // Swallowtail notch at fly end
      if (u > 22 && Math.abs(v) < (u - 22) * 0.85) continue;
      const isBorder = Math.abs(v) >= halfH - 2 || u <= 2;
      const isSunStripe = Math.abs(v) <= 2 && u >= 5 && u <= 18;
      let col = P.crimson;
      if (isBorder || isSunStripe) col = P.goldCloth;
      else if (Math.sin(t * Math.PI * 2.1) > 0.2) col = P.crimsonLit;
      const wx = fx + u;
      const wy = fy - 12 - drop + v;
      const wz = fz + waveZ;
      boxSafe(g, wx, wy, wz, wx, wy, wz + 2, col, 'fabric');
    }
  }

  // 6. Broken copper-and-verdigris cavalry lance jutting diagonally from sand
  drawBeam6(g, [cabX + 26, 6, cabZ + 12], [cabX + 8, 52, cabZ + 8], 1.3, 1.0, (x, y) => ((y % 9) < 2 ? P.verdigris : P.copper), 'brass');
  // Broad leaf-shaped spearhead tip with bronze collar
  boxSafe(g, cabX + 6, 51, cabZ + 7, cabX + 10, 54, cabZ + 9, P.gold, 'brass');
  drawBeam6(g, [cabX + 8, 54, cabZ + 8], [cabX + 5, 63, cabZ + 7], 1.7, 0.7, P.iron, 'iron');
  // Broken wooden butt end resting in rear sand
  drawBeam6(g, [cabX + 26, 6, cabZ - 14], [cabX + 14, 15, cabZ - 19], 1.2, 1.1, P.cedar, 'timber');
  boxSafe(g, cabX + 13, 14, cabZ - 20, cabX + 15, 16, cabZ - 18, P.endgrain, 'endgrain');

  // 7. Fallen glazed desert amphora half-buried beside raised wheel
  drawEllipsoid(g, cabX - 28, 7, cabZ + 16, 4.5, 4.2, 6.2, P.turquoise, 'glaze');
  boxSafe(g, cabX - 30, 8, cabZ + 20, cabX - 26, 11, cabZ + 23, P.lapis, 'glaze');
  boxSafe(g, cabX - 29, 9, cabZ + 23, cabX - 27, 10, cabZ + 24, P.gold, 'brass');

  return finishRelic(id, g, ctx);
}

export const RELICS_A_BUILDERS = Object.freeze({
  prop_bfl_morningstar_fallen_banner_cairn: buildMorningstarFallenBannerCairn,
  prop_bfl_ironthorn_broken_ballista_battery: buildIronthornBrokenBallistaBattery,
  prop_bfl_sunspire_sunken_war_chariot: buildSunspireSunkenWarChariot,
});
