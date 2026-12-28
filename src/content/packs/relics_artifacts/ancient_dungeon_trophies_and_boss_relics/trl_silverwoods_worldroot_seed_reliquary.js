/**
 * @file trl_silverwoods_worldroot_seed_reliquary.js
 * Trophy Monument 3: Mossy carved druidic stepped stone platform supporting
 * braided spiral silverwood roots holding a luminous jade world-seed lantern
 * beneath a flowering canopy wreath.
 *
 * Grid: 116 x 124 x 116 @ 0.0625 m = 7.25 m x 7.75 m x 7.25 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, timber, foliage, emissive_rune
 * Sub-biome: ancient_dense_pinewood | Polity: concord_emerald_bough | Rarity: 4
 */

import {
  VOXEL_SIZE_METERS,
  carveOuterFaceRuneBand,
  fillPolygonSlab,
  hash2,
  inspectAndFinalizeTrophy,
  lerp,
  makeEmissiveCrystalPainter,
  makeMossPainter,
  makeSilverwoodBarkPainter,
  makeStrataRockPainter,
  makeTrophyGrid,
  putEven2x2,
  reinforceGroundFoot,
  stampCeremonialRingInlay,
  stampTeardropSeed,
  sweepTube6,
  triBox,
} from './helpers.js';

export const entryId = 'trl_silverwoods_worldroot_seed_reliquary';
export const MATERIAL_KEYS = Object.freeze(['stone', 'timber', 'foliage', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

const WORLDROOT_RUNE = [
  '.#.',
  '###',
  '.#.',
  '#.#',
  '.#.',
];

export function buildVisual(ctx = {}) {
  const g = makeTrophyGrid(116, 124, 116, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 57.5;
  const cz = 57.5;

  // Palettes: mossy woodland limestone, chalk-silver birch bark with dark lenticels, lush emerald foliage, jade world-seed & warm mint blossoms
  const paleStone = makeStrataRockPainter(
    [0x768078, 0x8a948a, 0xa0a99d, 0xb4bcb0, 0xc6cbc0],
    { bandH: 5, cellW: 6, seed: 71, dampTopY: 16, dampFactor: 0.78, peakY: 64, peakLift: 1.07, crackChance: 0.08 }
  );
  const baseStone = makeStrataRockPainter(
    [0x4c544e, 0x5d6760, 0x707971, 0x808981],
    { bandH: 4, cellW: 5, seed: 89, dampTopY: 12, dampFactor: 0.76, crackChance: 0.1 }
  );
  const silverBark = makeSilverwoodBarkPainter({
    light: 0xd8d4ca,
    mid: 0xc2bcb2,
    cream: 0xe8e4d8,
    lenticel: 0x494036,
    mossTint: 0x5e8250,
    centerX: cx,
    centerZ: cz,
    seed: 137,
  });
  const mossDeep = makeMossPainter([0x214424, 0x2c592f, 0x3b7137, 0x4c8841], 163);
  const mossLush = makeMossPainter([0x316634, 0x44823e, 0x599d4a, 0x74b656, 0x90ca6c], 181);
  const jadeCore = makeEmissiveCrystalPainter(0xe2f0d4, 0x3ee88a, 0x168e58, 541);
  const jadeGlyph = makeEmissiveCrystalPainter(0xc6f0d0, 0x34d47e, 0x12784a, 557);
  const blossomGold = makeEmissiveCrystalPainter(0xf0ecc2, 0xe8dc78, 0x9ed47c, 587);

  // 1. Mossy Carved Druidic Stepped Stone Platform (y = 0..20)
  // Radius 45.6 circular slab at (57.5, 57.5) -> exact even-min (12) / odd-max (103) footprint (0.000% drift)
  fillPolygonSlab(g, cx, 0, 4, cz, 45.6, 0, baseStone, 'stone', { sides: 0 });
  fillPolygonSlab(g, cx, 4, 9, cz, 38.5, 0, (x, y, z) => {
    const r = Math.hypot(x - cx, z - cz);
    if (r > 30 && hash2(Math.floor(x / 3), Math.floor(z / 3), 23) > 0.34) return mossDeep(x, y, z);
    return paleStone(x, y, z);
  }, 'stone', { sides: 0 });
  fillPolygonSlab(g, cx, 9, 14, cz, 30.5, 0, paleStone, 'stone', { sides: 0, bevelTop: true });
  fillPolygonSlab(g, cx, 14, 18, cz, 23.5, 0, baseStone, 'stone', { sides: 0, bevelTop: true });

  // Outer lush moss cushions ringing intercardinal ledges
  for (let i = 0; i < 44; i += 1) {
    const ang = (i / 44) * Math.PI * 2;
    if (Math.abs(Math.cos(ang)) < 0.22 || Math.abs(Math.sin(ang)) < 0.22) continue;
    const bx = cx + Math.cos(ang) * 40.2;
    const bz = cz + Math.sin(ang) * 40.2;
    const rr = 3.0 + hash2(i, 7, 31) * 1.9;
    g.ellipsoid(bx, 5.2, bz, rr, 1.9, rr, i % 2 === 0 ? mossDeep : mossLush, 'foliage');
  }

  // Four cardinal druidic stepping-stone offering pads with carved jade pips
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2;
    const sx = cx + Math.cos(ang) * 37.5;
    const sz = cz + Math.sin(ang) * 37.5;
    fillPolygonSlab(g, sx, 2, 7, sz, 5.4, 0, paleStone, 'stone', { sides: 6 });
    putEven2x2(g, cx + Math.cos(ang) * 37.0, 6, cz + Math.sin(ang) * 37.0, jadeGlyph, 'emissive_rune', 'y', 2);
  }

  // Inlaid living druidic ley-ring on terrace y = 14
  stampCeremonialRingInlay(g, cx, 14, cz, {
    outerR: 27.5,
    innerR: 23.2,
    rayStart: 18.0,
    rayEnd: 28.5,
    metalCol: mossDeep,
    metalBrightCol: mossLush,
    metalMat: 'foliage',
    runeCol: jadeGlyph,
    spokes: 8,
    glowTicks: 16,
  });

  // 2. Carved Druidic Reliquary Chalice Plinth (dry shell, y = 18..36)
  fillPolygonSlab(g, cx, 18, 31, cz, 12.6, 0, paleStone, 'stone', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 31, 35, cz, 15.8, 0, paleStone, 'stone', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 35, 37, cz, 14.6, 10.6, mossDeep, 'foliage', { sides: 0 });
  fillPolygonSlab(g, cx, 35, 36, cz, 10.6, 0, jadeGlyph, 'emissive_rune', { sides: 0 });

  // Outer-face carved druidic world-root rune glyphs on all 4 cardinal plinth faces
  carveOuterFaceRuneBand(g, WORLDROOT_RUNE, {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 20,
    faces: ['+z', '-z', '+x', '-x'],
    color: jadeCore,
    depth: 2,
    scanHalf: 15,
    onlyReplaceMats: ['stone'],
  });

  // 3. Luminous Jade World-Seed Lantern Suspended in Silverwood Calyx (y = 35..78)
  // Solid taproot core & 4 lantern frame mullions anchoring the glowing seed inside the carved stone bed
  triBox(g, cx - 2.5, 35, cz - 2.5, cx + 2.5, 44, cz + 2.5, silverBark, 'timber');
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    sweepTube6(g, [
      [cx + Math.cos(ang) * 9.8, 35.5, cz + Math.sin(ang) * 9.8],
      [cx + Math.cos(ang) * 11.4, 53.0, cz + Math.sin(ang) * 11.4],
      [cx + Math.cos(ang) * 7.8, 70.0, cz + Math.sin(ang) * 7.8],
      [cx + Math.cos(ang) * 3.0, 77.5, cz + Math.sin(ang) * 3.0],
    ], 1.65, 1.15, silverBark, 'timber', { stepsMul: 2.0 });
  }
  // Lantern waist collar ring cradling the luminous seed
  for (let i = 0; i < 48; i += 1) {
    const ang = (i / 48) * Math.PI * 2;
    g.ellipsoid(cx + Math.cos(ang) * 11.4, 53.0, cz + Math.sin(ang) * 11.4, 1.35, 1.35, 1.35, silverBark, 'timber');
  }
  // Plump luminous jade world-seed lantern heart (large & vivid through open cardinal root windows!)
  stampTeardropSeed(g, cx, 53.5, cz, 9.6, 20.0, 12.5, jadeCore, 'emissive_rune');
  // Living jade spiral shoot crowning the seed into the overhead root arch
  sweepTube6(g, [
    [cx, 69.5, cz],
    [cx + 2.8, 76.0, cz],
    [cx, 82.0, cz],
  ], 2.2, 1.5, jadeGlyph, 'emissive_rune', { stepsMul: 2.0 });
  triBox(g, cx - 2.0, 76, cz - 2.0, cx + 2.0, 86, cz + 2.0, silverBark, 'timber');

  // 4. Braided Double-Helix Spiral Silverwood Roots (y = 3..94)
  // Bowed wide around mid-height along intercardinals so cardinal sightlines frame the glowing world-seed!
  const rootCount = 4;
  for (let i = 0; i < rootCount; i += 1) {
    const baseAng = (i / rootCount) * Math.PI * 2 + Math.PI * 0.25;
    // Primary thick spiraling silverwood root bowing wide around the lantern chamber
    const primaryPts = [];
    const segs = 16;
    for (let s = 0; s <= segs; s += 1) {
      const t = s / segs;
      const rad = t < 0.22
        ? lerp(39.0, 24.5, t / 0.22)
        : t < 0.72
          ? lerp(24.5, 27.2, Math.sin(((t - 0.22) / 0.50) * Math.PI))
          : lerp(24.5, 19.2, (t - 0.72) / 0.28);
      const hy = lerp(3.5, 90.0, t);
      const swirl = baseAng + (t - 0.5) * 0.72;
      primaryPts.push([cx + Math.cos(swirl) * rad, hy, cz + Math.sin(swirl) * rad]);
    }
    sweepTube6(g, primaryPts, 3.6, 2.05, silverBark, 'timber', { stepsMul: 2.2 });

    // Counter-braided thinner silverwood strand twisting tightly along the primary root (keeps cardinal windows wide!)
    const braidPts = [];
    for (let s = 0; s <= 12; s += 1) {
      const t = s / 12;
      const rad = t < 0.2
        ? lerp(35.0, 25.0, t / 0.2)
        : lerp(27.0, 19.8, (t - 0.2) / 0.8);
      const hy = lerp(4.0, 89.5, t);
      const swirl = baseAng + 0.28 - (t - 0.5) * 0.56;
      braidPts.push([cx + Math.cos(swirl) * rad, hy, cz + Math.sin(swirl) * rad]);
    }
    sweepTube6(g, braidPts, 2.35, 1.5, silverBark, 'timber', { stepsMul: 2.0 });

    // Horizontal organic brace tendrils tying root braids smoothly to stone plinth & lantern crown
    sweepTube6(g, [
      primaryPts[6],
      [cx + Math.cos(baseAng) * 12.2, 34.0, cz + Math.sin(baseAng) * 12.2],
    ], 1.75, 1.45, silverBark, 'timber');
    sweepTube6(g, [
      primaryPts[14],
      [cx + Math.cos(baseAng + 0.25) * 6.5, 84.0, cz + Math.sin(baseAng + 0.25) * 6.5],
    ], 1.65, 1.35, silverBark, 'timber');

    // Draping moss cushions & curtain vines cascading off outer braided root elbows
    const elbowPt = primaryPts[9];
    g.ellipsoid(elbowPt[0], elbowPt[1], elbowPt[2], 4.2, 2.2, 4.2, mossLush, 'foliage');
    sweepTube6(g, [
      [elbowPt[0], elbowPt[1] - 0.5, elbowPt[2]],
      [elbowPt[0] * 0.98 + cx * 0.02, elbowPt[1] - 12.0, elbowPt[2] * 0.98 + cz * 0.02],
      [elbowPt[0] * 0.95 + cx * 0.05, elbowPt[1] - 22.0, elbowPt[2] * 0.95 + cz * 0.05],
    ], 1.3, 1.05, mossDeep, 'foliage');
  }

  // Structural silverwood crown ring supporting the broader flowering canopy wreath
  for (let i = 0; i < 64; i += 1) {
    const ang = (i / 64) * Math.PI * 2;
    g.ellipsoid(cx + Math.cos(ang) * 19.6, 89.0, cz + Math.sin(ang) * 19.6, 2.5, 2.2, 2.5, silverBark, 'timber');
  }
  // Cross-bracing arch ribs joining outer crown ring cleanly into the central silverwood lantern apex
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    sweepTube6(g, [
      [cx + Math.cos(ang) * 19.6, 89.0, cz + Math.sin(ang) * 19.6],
      [cx, 85.0, cz],
    ], 1.85, 1.6, silverBark, 'timber');
  }

  // 5. Broad Lush Flowering Canopy Wreath Crowning the Reliquary (y = 85..111 exact odd maxY!)
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2;
    const isMajor = i % 2 === 0;
    const r = isMajor ? 21.8 : 19.6;
    const wy = isMajor ? 92.5 : 95.5;
    const wx = cx + Math.cos(ang) * r;
    const wz = cz + Math.sin(ang) * r;
    g.ellipsoid(wx, wy, wz, isMajor ? 6.4 : 5.6, isMajor ? 4.2 : 3.6, isMajor ? 6.4 : 5.6, isMajor ? mossDeep : mossLush, 'foliage');

    // Bold 5-lobe luminous woodland blossoms dotting the flowering canopy wreath (reads unmistakably as flowers!)
    const blossomR = r + 4.0;
    const bx = cx + Math.cos(ang) * blossomR;
    const bz = cz + Math.sin(ang) * blossomR;
    if (i % 2 === 0) {
      g.ellipsoid(bx, wy + 2.6, bz, 3.0, 2.4, 3.0, i % 4 === 0 ? blossomGold : jadeCore, 'emissive_rune');
      // Inner upward crown bud pair framing each blossom rosette
      g.ellipsoid(cx + Math.cos(ang) * (r - 1.5), wy + 5.2, cz + Math.sin(ang) * (r - 1.5), 2.2, 2.0, 2.2, blossomGold, 'emissive_rune');
    } else {
      // Draping moss vines off alternating wreath lobes
      sweepTube6(g, [
        [bx, wy - 1.5, bz],
        [bx + Math.cos(ang) * 1.1, wy - 12.0, bz + Math.sin(ang) * 1.1],
        [bx + Math.cos(ang) * 0.4, wy - 21.5, bz + Math.sin(ang) * 0.4],
      ], 1.35, 1.05, mossLush, 'foliage');
    }
  }

  // Open airy silverwood flowering crown arches lifting a luminous golden-jade blossom finial at exact odd maxY = 111!
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    sweepTube6(g, [
      [cx + Math.cos(ang) * 19.0, 95.0, cz + Math.sin(ang) * 19.0],
      [cx + Math.cos(ang) * 11.5, 105.5, cz + Math.sin(ang) * 11.5],
      [cx, 108.5, cz],
    ], 2.35, 1.75, silverBark, 'timber', { stepsMul: 1.9 });
  }
  g.ellipsoid(cx, 107.8, cz, 4.4, 2.6, 4.4, blossomGold, 'emissive_rune');
  triBox(g, cx - 1.5, 106, cz - 1.5, cx + 1.5, 111, cz + 1.5, blossomGold, 'emissive_rune');

  // Two small mossy rune-carved sanctuary marker boulders on diagonal ledges
  for (const [sx, sz] of [[cx - 29.0, cz + 23.0], [cx + 29.0, cz - 23.0]]) {
    fillPolygonSlab(g, sx, 3, 16, sz, 4.4, 0, paleStone, 'stone', { sides: 6 });
    g.ellipsoid(sx, 16.5, sz, 3.6, 1.8, 3.4, mossLush, 'foliage');
    putEven2x2(g, sx, 10, sz + (sz > cz ? 3 : -4), jadeGlyph, 'emissive_rune', 'z', 2);
  }

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeTrophy(entryId, g, ctx, {
    subBiome: 'ancient_dense_pinewood',
    polity: 'concord_emerald_bough',
    emissiveHex: '#42e88c',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
