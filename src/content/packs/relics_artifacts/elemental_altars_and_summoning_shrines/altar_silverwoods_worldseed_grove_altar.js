/**
 * @file altar_silverwoods_worldseed_grove_altar.js
 * Altar 4: Ancient Dense Pinewood mossy pale-stone forest blessing dais
 * embraced by four curving pale-birch living root ribs cradling a glowing
 * jade-emerald world-seed heart.
 *
 * Grid: 112 x 116 x 112 @ 0.0625 m = 7.00 m x 7.25 m x 7.00 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, timber, foliage, emissive_rune
 * Biome: ancient_dense_pinewood | Polity: concord_emerald_bough
 */

import {
  VOXEL_SIZE_METERS,
  carveOuterFaceRuneBand,
  fillPolygonSlab,
  hash2,
  inspectAndFinalizeAltar,
  lerp,
  makeAltarGrid,
  makeBirchBarkPainter,
  makeEmissiveCrystalPainter,
  makeMossPainter,
  makeStrataRockPainter,
  putEven2x2,
  reinforceGroundFoot,
  stampSummoningCircleInlay,
  stampTeardropSeed,
  sweepTube6,
  triBox,
} from './helpers.js';

export const entryId = 'altar_silverwoods_worldseed_grove_altar';
export const MATERIAL_KEYS = Object.freeze(['stone', 'timber', 'foliage', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

const GROVE_GLYPH = [
  '.#.',
  '###',
  '.#.',
  '#.#',
  '.#.',
];

export function buildVisual(ctx = {}) {
  const g = makeAltarGrid(112, 116, 112, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 55.5;
  const cz = 55.5;

  // Palettes: mossy pale woodland limestone, chalk-pale birch bark with dark lenticels, lush emerald moss & canopy, jade-emerald seed
  const paleStone = makeStrataRockPainter(
    [0x767f78, 0x8a938a, 0x9fa89c, 0xb2b9ae, 0xc4c8be],
    { bandH: 5, cellW: 6, seed: 71, dampTopY: 16, dampFactor: 0.78, peakY: 64, peakLift: 1.07, crackChance: 0.08 }
  );
  const stoneBase = makeStrataRockPainter(
    [0x4c544e, 0x5d665f, 0x6f7870, 0x7e887f],
    { bandH: 4, cellW: 5, seed: 89, dampTopY: 12, dampFactor: 0.76, crackChance: 0.1 }
  );
  const birchBark = makeBirchBarkPainter({
    light: 0xd8d0c0,
    mid: 0xc2b8a4,
    cream: 0xe6decb,
    lenticel: 0x483d32,
    mossTint: 0x6b8658,
    centerX: cx,
    centerZ: cz,
    seed: 137,
  });
  const mossDeep = makeMossPainter([0x214424, 0x2c592f, 0x3b7137, 0x4c8841], 163);
  const mossLush = makeMossPainter([0x316634, 0x43823e, 0x599d4a, 0x74b656, 0x8ec86a], 181);
  const jadeCore = makeEmissiveCrystalPainter(0xdcf0dc, 0x42e88c, 0x16965c, 541);
  const jadeGlyph = makeEmissiveCrystalPainter(0xbcf0d2, 0x34d47e, 0x127e4c, 557);

  // 1. Mossy Pale-Stone Circular Woodland Blessing Dais (y = 0..16)
  // Radius 45.6 circular slab -> exact even-min (10) / odd-max (101) footprint (0.000% LOD drift).
  fillPolygonSlab(g, cx, 0, 4, cz, 45.6, 0, stoneBase, 'stone', { sides: 0 });
  fillPolygonSlab(g, cx, 4, 8, cz, 37.5, 0, (x, y, z) => {
    const r = Math.hypot(x - cx, z - cz);
    if (r > 29 && hash2(Math.floor(x / 3), Math.floor(z / 3), 23) > 0.35) return mossDeep(x, y, z);
    return paleStone(x, y, z);
  }, 'stone', { sides: 0 });
  fillPolygonSlab(g, cx, 8, 12, cz, 29.5, 0, paleStone, 'stone', { sides: 0, bevelTop: true });
  fillPolygonSlab(g, cx, 12, 15, cz, 22.5, 0, stoneBase, 'stone', { sides: 0, bevelTop: true });

  // Outer lush moss cushions ringing intercardinal sanctuary stones
  for (let i = 0; i < 48; i += 1) {
    const ang = (i / 48) * Math.PI * 2;
    const bx = cx + Math.cos(ang) * 39.5;
    const bz = cz + Math.sin(ang) * 39.5;
    if (Math.abs(bx - cx) < 8.5 || Math.abs(bz - cz) < 8.5) continue;
    const rr = 3.2 + hash2(i, 7, 31) * 1.9;
    g.ellipsoid(bx, 5.4, bz, rr, 2.0, rr, i % 2 === 0 ? mossDeep : mossLush, 'foliage');
  }

  // Cardinal mossy stepping-stone approach pads with glowing jade pips
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2;
    const sx = cx + Math.cos(ang) * 36.5;
    const sz = cz + Math.sin(ang) * 36.5;
    fillPolygonSlab(g, sx, 2, 6, sz, 5.2, 0, paleStone, 'stone', { sides: 6 });
    putEven2x2(g, cx + Math.cos(ang) * 36.0, 5, cz + Math.sin(ang) * 36.0, jadeGlyph, 'emissive_rune', 'y', 2);
  }

  // Inlaid jade-and-stone living ley ring on terrace y = 12
  stampSummoningCircleInlay(g, cx, 12, cz, {
    outerR: 26.5,
    innerR: 23.0,
    rayStart: 17.5,
    rayEnd: 27.5,
    metalCol: mossDeep,
    metalBrightCol: mossLush,
    metalMat: 'foliage',
    runeCol: jadeGlyph,
    spokes: 8,
    glowRing: true,
    tickDepth: 2,
  });

  // 2. Central Carved Pale-Stone Offering Chalice Altar (dry shell, zero fluid!, y = 15..36)
  fillPolygonSlab(g, cx, 15, 29, cz, 12.5, 0, paleStone, 'stone', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 29, 34, cz, 15.8, 0, paleStone, 'stone', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  // Carved dry bowl lip around world-seed resting nest
  fillPolygonSlab(g, cx, 34, 36, cz, 14.5, 10.5, mossDeep, 'foliage', { sides: 0 });
  // Radiant jade ley hearth inlaid inside dry bowl bed
  fillPolygonSlab(g, cx, 34, 35, cz, 10.5, 0, jadeGlyph, 'emissive_rune', { sides: 0 });

  // Outer-face glowing sylvan blessing glyphs carved flush into pale stone altar drum
  carveOuterFaceRuneBand(g, GROVE_GLYPH, {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 18,
    faces: ['+z', '-z', '+x', '-x'],
    color: jadeCore,
    depth: 2,
    scanHalf: 15,
    onlyReplaceMats: ['stone'],
  });

  // 3. Glowing Jade-Emerald World-Seed Heart (y = 35..73)
  // Four delicate pale-birch living calyx leaves cradling the glowing seed from the stone bowl up!
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2;
    sweepTube6(g, [
      [cx + Math.cos(ang) * 9.5, 34.5, cz + Math.sin(ang) * 9.5],
      [cx + Math.cos(ang) * 12.2, 46.5, cz + Math.sin(ang) * 12.2],
      [cx + Math.cos(ang) * 10.0, 56.5, cz + Math.sin(ang) * 10.0],
    ], 2.0, 1.25, birchBark, 'timber', { stepsMul: 2.0 });
    // Tiny emerald leaf bud clasping calyx tip
    g.ellipsoid(
      cx + Math.cos(ang) * 10.8,
      56.5,
      cz + Math.sin(ang) * 10.8,
      2.3,
      2.0,
      2.3,
      mossLush,
      'foliage'
    );
  }
  // Solid birch heart-taproot stem anchoring seed directly to altar hearth plate
  triBox(g, cx - 2.5, 34, cz - 2.5, cx + 2.5, 42, cz + 2.5, birchBark, 'timber');

  // Plump iconic luminous World-Seed Heart with bold living sprout curl (survives LOD1 crisply)
  stampTeardropSeed(g, cx, 50.5, cz, 8.8, 19.5, 11.5, jadeCore, 'emissive_rune');
  sweepTube6(g, [
    [cx, 65.5, cz],
    [cx + 3.4, 71.5, cz],
    [cx + 0.8, 76.0, cz],
  ], 2.1, 1.45, jadeGlyph, 'emissive_rune', { stepsMul: 2.0 });

  // 4. Four Monumental Curving Pale-Birch Living Root Ribs Arching Overhead (y = 2..95)
  const diagDirs = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  for (let i = 0; i < diagDirs.length; i += 1) {
    const [dx, dz] = diagDirs[i];
    const startAng = Math.atan2(dz, dx);
    const pts = [
      [cx + Math.cos(startAng) * 38.0, 3.0, cz + Math.sin(startAng) * 38.0],
      [cx + Math.cos(startAng) * 31.0, 11.0, cz + Math.sin(startAng) * 31.0],
      [cx + Math.cos(startAng) * 23.0, 26.0, cz + Math.sin(startAng) * 23.0],
      [cx + Math.cos(startAng + 0.14) * 24.5, 46.0, cz + Math.sin(startAng + 0.14) * 24.5],
      [cx + Math.cos(startAng + 0.24) * 21.5, 66.0, cz + Math.sin(startAng + 0.24) * 21.5],
      [cx + Math.cos(startAng + 0.18) * 12.5, 81.0, cz + Math.sin(startAng + 0.18) * 12.5],
      [cx + Math.cos(startAng + 0.10) * 3.5, 86.5, cz + Math.sin(startAng + 0.10) * 3.5],
    ];
    sweepTube6(g, pts, 3.8, 1.85, birchBark, 'timber', { stepsMul: 2.0 });

    // Grounded secondary surface root buttress spur hugging dais rim
    sweepTube6(g, [
      [cx + Math.cos(startAng - 0.26) * 35.5, 3.5, cz + Math.sin(startAng - 0.26) * 35.5],
      [cx + Math.cos(startAng - 0.12) * 27.0, 12.0, cz + Math.sin(startAng - 0.12) * 27.0],
      [cx + Math.cos(startAng) * 22.0, 22.0, cz + Math.sin(startAng) * 22.0],
    ], 2.5, 1.5, birchBark, 'timber');

    // Horizontal birch tendril brace tying each cathedral rib softly to upper calyx halo
    sweepTube6(g, [
      [cx + Math.cos(startAng + 0.24) * 22.0, 62.0, cz + Math.sin(startAng + 0.24) * 22.0],
      [cx + Math.cos(startAng + 0.18) * 11.5, 62.0, cz + Math.sin(startAng + 0.18) * 11.5],
    ], 1.5, 1.25, birchBark, 'timber');

    // Wait: tie that horizontal tendril all the way into the glowing central seed crest stem!
    sweepTube6(g, [
      [cx + Math.cos(startAng + 0.14) * 24.0, 38.0, cz + Math.sin(startAng + 0.14) * 24.0],
      [cx + Math.cos(startAng + 0.08) * 12.0, 36.0, cz + Math.sin(startAng + 0.08) * 12.0],
    ], 1.8, 1.5, birchBark, 'timber');

    // Sculpted mossy leaf shoulder pads perched on curving birch ribs
    g.ellipsoid(
      cx + Math.cos(startAng + 0.14) * 25.5,
      48.0,
      cz + Math.sin(startAng + 0.14) * 25.5,
      4.4,
      2.4,
      4.2,
      mossLush,
      'foliage'
    );
    // Draping hanging emerald vine frond strictly 6-connected to shoulder moss
    sweepTube6(g, [
      [cx + Math.cos(startAng + 0.14) * 26.5, 48.0, cz + Math.sin(startAng + 0.14) * 26.5],
      [cx + Math.cos(startAng + 0.14) * 27.5, 36.0, cz + Math.sin(startAng + 0.14) * 27.5],
      [cx + Math.cos(startAng + 0.14) * 26.0, 26.0, cz + Math.sin(startAng + 0.14) * 26.0],
    ], 1.35, 1.05, mossDeep, 'foliage');
  }

  // Ensure upper birch ring connects cleanly across crown arch into central sprout seed!
  fillPolygonSlab(g, cx, 84, 87, cz, 5.5, 0, birchBark, 'timber', { sides: 0 });
  triBox(g, cx - 2.0, 74, cz - 2.0, cx + 2.0, 86, cz + 2.0, birchBark, 'timber');

  // 5. Lush Organic Living Emerald Canopy Wreath Embracing Birch Arch Shoulders (exact odd maxY = 97!)
  g.ellipsoid(cx, 88.5, cz, 12.8, 4.4, 12.8, mossDeep, 'foliage');
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const isDiag = i % 2 === 1;
    const r = isDiag ? 14.2 : 10.6;
    const yOff = isDiag ? -4.0 : 1.0;
    g.ellipsoid(
      cx + Math.cos(ang) * r,
      86.5 + yOff,
      cz + Math.sin(ang) * r,
      isDiag ? 5.8 : 5.0,
      isDiag ? 4.2 : 3.4,
      isDiag ? 5.8 : 5.0,
      i % 2 === 0 ? mossLush : mossDeep,
      'foliage'
    );
    // Short draping living vine curtains hanging down off outer diagonal wreath shoulders
    if (isDiag) {
      sweepTube6(g, [
        [cx + Math.cos(ang) * 16.5, 81.0, cz + Math.sin(ang) * 16.5],
        [cx + Math.cos(ang) * 17.5, 72.0, cz + Math.sin(ang) * 17.5],
        [cx + Math.cos(ang) * 16.8, 65.0, cz + Math.sin(ang) * 16.8],
      ], 1.45, 1.1, mossLush, 'foliage');
    }
  }
  // Tiny luminous jade blossom tucked flush into the canopy crest underside
  putEven2x2(g, cx, 84, cz + 6.0, jadeCore, 'emissive_rune', 'z', 2);
  putEven2x2(g, cx, 84, cz - 7.0, jadeCore, 'emissive_rune', 'z', 2);
  // Asymmetric organic canopy crest peak solid pair at y = 96..97 (exact odd maxY = 97!)
  g.ellipsoid(cx + 1.5, 93.2, cz - 1.0, 6.4, 2.8, 5.8, mossLush, 'foliage');
  g.ellipsoid(cx - 3.0, 92.0, cz + 2.0, 4.8, 2.4, 4.5, mossDeep, 'foliage');
  triBox(g, cx - 1.5, 93, cz - 1.5, cx + 1.5, 97, cz + 1.5, mossLush, 'foliage');

  // Two small mossy rune-carved grove marker stones framing diagonal rim approaches
  for (const [sx, sz] of [[cx - 28.0, cz + 22.0], [cx + 28.0, cz - 22.0]]) {
    fillPolygonSlab(g, sx, 3, 15, sz, 4.6, 0, paleStone, 'stone', { sides: 6 });
    g.ellipsoid(sx, 15.5, sz, 3.6, 1.8, 3.4, mossLush, 'foliage');
    putEven2x2(g, sx, 9, sz + (sz > cz ? 3 : -4), jadeGlyph, 'emissive_rune', 'z', 2);
  }

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeAltar(entryId, g, ctx, {
    biomeKey: 'ancient_dense_pinewood',
    polityId: 'concord_emerald_bough',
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
