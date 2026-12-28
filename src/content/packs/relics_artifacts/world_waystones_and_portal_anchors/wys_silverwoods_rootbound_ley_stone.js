/**
 * @file wys_silverwoods_rootbound_ley_stone.js
 * Waystone 3: Ancient Dense Pinewood moss-cloaked pale-stone woodland waystone
 * embraced by spiraling pale-birch living roots and a glowing emerald-jade
 * hearth-leaf rune core.
 *
 * Grid: 96 x 112 x 96 @ 0.0625 m = 6.00 m x 7.00 m x 6.00 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, timber, foliage, emissive_rune
 * Biome: ancient_dense_pinewood | Polity: concord_emerald_bough
 */

import {
  VOXEL_SIZE_METERS,
  carveOuterFaceRuneBand,
  fillPolygonSlab,
  hash2,
  hash3,
  inspectAndFinalizeWaystone,
  lerp,
  makeBirchBarkPainter,
  makeEmissiveCrystalPainter,
  makeMossPainter,
  makeStrataRockPainter,
  makeWaystoneGrid,
  putEven2x2,
  putVox,
  reinforceGroundFoot,
  stampCrystalBipyramid,
  sweepTube6,
  triBox,
} from './helpers.js';

export const entryId = 'wys_silverwoods_rootbound_ley_stone';
export const MATERIAL_KEYS = Object.freeze(['stone', 'timber', 'foliage', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

const SYLVAN_STAVE = [
  '.#.',
  '###',
  '.#.',
  '#.#',
  '.#.',
  '###',
  '.#.',
  '#.#',
  '.#.',
];

export function buildVisual(ctx = {}) {
  const g = makeWaystoneGrid(96, 112, 96, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 47.5;
  const cz = 47.5;

  // Palettes (pale silver-woodland limestone, chalk-pale birch bark with dark lenticels, lush emerald moss/leaves, hearth-leaf jade)
  const paleStone = makeStrataRockPainter(
    [0x767e78, 0x8a928a, 0x9ea69c, 0xb2b8ae, 0xc2c6bc],
    { bandH: 5, cellW: 6, seed: 71, dampTopY: 16, dampFactor: 0.78, peakY: 86, peakLift: 1.06, crackChance: 0.08 }
  );
  const stoneDark = makeStrataRockPainter(
    [0x4c544e, 0x5c645e, 0x6c746e, 0x7a827a],
    { bandH: 4, cellW: 5, seed: 83, dampTopY: 10, dampFactor: 0.76, crackChance: 0.1 }
  );
  const birchBark = makeBirchBarkPainter({
    light: 0xd8d0c0,
    mid: 0xc2b8a4,
    cream: 0xe6decb,
    lenticel: 0x483e32,
    mossTint: 0x6a8658,
    seed: 127,
  });
  const mossDeep = makeMossPainter([0x214424, 0x2c592f, 0x3b7137, 0x4c8841], 163);
  const mossLush = makeMossPainter([0x316634, 0x43823e, 0x599d4a, 0x74b656, 0x8ec86a], 181);
  const jadeCore = makeEmissiveCrystalPainter(0xd4f0de, 0x48e692, 0x189c60, 541);
  const jadeGlyph = makeEmissiveCrystalPainter(0xbcf0d4, 0x3ad482, 0x14824f, 557);

  // 1. Moss-Cloaked Circular Woodland Sanctuary Dais (y = 0..12)
  // Radius 41.6 -> exact even-min (6) / odd-max (89) footprint (0.000% LOD drift).
  fillPolygonSlab(g, cx, 0, 4, cz, 41.6, 0, stoneDark, 'stone', { sides: 0 });
  fillPolygonSlab(g, cx, 4, 7, cz, 33.5, 0, (x, y, z) => {
    const r = Math.hypot(x - cx, z - cz);
    if (r > 26 && hash2(Math.floor(x / 3), Math.floor(z / 3), 17) > 0.36) return mossDeep(x, y, z);
    return paleStone(x, y, z);
  }, 'stone', { sides: 0 });
  fillPolygonSlab(g, cx, 7, 11, cz, 25.5, 0, paleStone, 'stone', { sides: 0, bevelTop: true });

  // Outer moss cushions ringing the stone mound (keeping cardinal approach gaps clean)
  for (let i = 0; i < 48; i += 1) {
    const ang = (i / 48) * Math.PI * 2;
    const bx = cx + Math.cos(ang) * 35.5;
    const bz = cz + Math.sin(ang) * 35.5;
    if (Math.abs(bx - cx) < 7.5 || Math.abs(bz - cz) < 7.5) continue;
    const rr = 3.0 + hash2(i, 7, 31) * 1.9;
    g.ellipsoid(bx, 5.2, bz, rr, 1.9, rr, i % 2 === 0 ? mossDeep : mossLush, 'foliage');
  }

  // Luminous emerald-jade ley compass ring & 8 leaf-arrow cardinal markers on dais (y = 11)
  fillPolygonSlab(g, cx, 11, 11, cz, 23.0, 21.0, mossDeep, 'foliage', { sides: 0 });
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const isCard = i % 2 === 0;
    const gx = cx + Math.cos(ang) * (isCard ? 22.0 : 18.0);
    const gz = cz + Math.sin(ang) * (isCard ? 22.0 : 18.0);
    putEven2x2(g, gx, 10, gz, isCard ? jadeCore : jadeGlyph, 'emissive_rune', 'y', 2);
    // Mossy stepping stone pad on cardinals
    if (isCard) {
      const sx = cx + Math.cos(ang) * 33.5;
      const sz = cz + Math.sin(ang) * 33.5;
      fillPolygonSlab(g, sx, 2, 5, sz, 4.6, 0, paleStone, 'stone', { sides: 6 });
      putEven2x2(g, cx + Math.cos(ang) * 32.5, 4, cz + Math.sin(ang) * 32.5, jadeGlyph, 'emissive_rune', 'y', 2);
    }
  }

  // 2. Sculpted Pale-Stone Standing Waystone Stele with Leaf-Peak Arch (y = 10..84)
  for (let y = 10; y <= 84; y += 1) {
    const t = (y - 10) / 74;
    // Broad graceful organic stele widening slightly mid-way then curving to a pointed woodland leaf crest
    const swell = Math.sin(t * Math.PI) * 2.2;
    const baseHX = y < 60
      ? lerp(12.2, 13.5, Math.min(1, t * 1.4)) + swell * 0.45
      : lerp(14.5, 1.5, Math.pow((y - 60) / 24, 1.15));
    const baseHZ = y < 62
      ? lerp(9.2, 7.6, t)
      : lerp(7.6, 2.2, Math.pow((y - 62) / 22, 1.2));
    for (let z = 36; z <= 59; z += 1) {
      for (let x = 30; x <= 65; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        if (dx > baseHX || dz > baseHZ) continue;
        // Organic chamfered oval-rectangular stele cross-section
        if ((dx / Math.max(1, baseHX)) ** 2.6 + (dz / Math.max(1, baseHZ)) ** 2.6 > 1.08) continue;
        const chip = hash3(Math.floor(x / 3), Math.floor(y / 5), Math.floor(z / 3), 233);
        if (dx > baseHX - 1.1 && chip < 0.08 && y > 16 && y < 74) continue;
        putVox(g, x, y, z, y < 18 ? stoneDark(x, y, z) : paleStone(x, y, z), 'stone');
      }
    }
  }

  // Carved Through-Cut Leaf-Shaped Hearth Window Chamber (y = 42..70)
  for (let y = 42; y <= 70; y += 1) {
    const u = (y - 56) / 14; // -1 .. +1
    const halfW = Math.max(0.5, (1 - u * u) * 8.0 - (u > 0.25 ? (u - 0.25) * 3.0 : 0));
    const x0 = Math.round(cx - halfW);
    const x1 = Math.round(cx + halfW);
    g.clearBox(x0, y, 36, x1, y, 59);
  }

  // Dynamic per-row outer face emerald-jade rune stave carved below the leaf chamber (+Z/-Z)
  carveOuterFaceRuneBand(g, SYLVAN_STAVE, {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 20,
    faces: ['+z', '-z'],
    color: jadeGlyph,
    depth: 2,
    scanHalf: 13,
    onlyReplaceMats: ['stone'],
  });
  // Flanking side vertical rune pips visible from Left/Right profiles
  for (let y = 22; y <= 50; y += 6) {
    carveOuterFaceRuneBand(g, ['##'], {
      cx: Math.round(cx),
      cz: Math.round(cz),
      y0: y,
      faces: ['+x', '-x'],
      color: jadeGlyph,
      depth: 2,
      scanHalf: 18,
      onlyReplaceMats: ['stone'],
    });
  }

  // 3. Radiant Emerald-Jade Hearth-Leaf Rune Core Suspended on Living Birch Tendrils (y = 43..68)
  // 4 thin strong pale-birch tendrils cradling the leaf crystal inside the open chamber
  sweepTube6(g, [[cx, 40, cz], [cx, 47, cz]], 1.45, 1.3, birchBark, 'timber');
  sweepTube6(g, [[cx, 72, cz], [cx, 65, cz]], 1.35, 1.2, birchBark, 'timber');
  sweepTube6(g, [[cx - 9, 55, cz], [cx + 9, 55, cz]], 1.25, 1.25, birchBark, 'timber');
  // Central glowing jade hearth-leaf crystal (visible straight through both front & back!)
  stampCrystalBipyramid(g, cx, 55.5, cz, 5.2, 11.2, 10.2, 5.4, jadeCore, 'emissive_rune', { octagonal: true });

  // 4. Spiraling Pale-Birch Living Roots Embracing the Waystone (y = 2..95)
  for (let rIdx = 0; rIdx < 4; rIdx += 1) {
    const startAng = (rIdx / 4) * Math.PI * 2 + Math.PI * 0.25;
    const pts = [];
    const totalPts = 14;
    for (let i = 0; i <= totalPts; i += 1) {
      const t = i / totalPts;
      const y = lerp(3, 86, t);
      // Root sweeps inward from r=35 along the dais floor, tightly helices around the stele,
      // arches over the crown shoulders, and meets cleanly at top apex!
      let radX, radZ;
      if (t < 0.24) {
        const k = t / 0.24;
        radX = lerp(34.5, 15.2, k);
        radZ = lerp(34.5, 11.2, k);
      } else if (t < 0.80) {
        const k = (t - 0.24) / 0.56;
        radX = lerp(15.2, 13.0, k);
        radZ = lerp(11.2, 8.2, k);
      } else {
        const k = (t - 0.80) / 0.20;
        radX = lerp(13.0, 2.5, k);
        radZ = lerp(8.2, 2.2, k);
      }
      const twist = t < 0.22 ? startAng : startAng + (t - 0.22) * Math.PI * 1.45;
      pts.push([cx + Math.cos(twist) * radX, y, cz + Math.sin(twist) * radZ]);
    }
    sweepTube6(g, pts, 3.0, 1.45, birchBark, 'timber', { stepsMul: 2.0 });
  }

  // Secondary lower gnarly root spurs anchoring the dais edge
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2;
    sweepTube6(g, [
      [cx + Math.cos(ang + 0.3) * 32, 3.5, cz + Math.sin(ang + 0.3) * 32],
      [cx + Math.cos(ang + 0.15) * 23, 8.5, cz + Math.sin(ang + 0.15) * 23],
      [cx + Math.cos(ang) * 14, 15.0, cz + Math.sin(ang) * 14],
    ], 2.2, 1.4, birchBark, 'timber');
  }

  // 5. Lush Emerald Foliage Crown, Shoulder Moss & Draping Vines (maxY = 95 odd!)
  // Grounded birch canopy fork cradling the living emerald crown
  triBox(g, cx - 2, 80, cz - 2, cx + 2, 89, cz + 2, birchBark, 'timber');
  // Layered sunlit emerald leaf canopy clusters crowning the braided birch apex
  g.ellipsoid(cx, 91.5, cz, 8.5, 4.0, 7.2, mossLush, 'foliage');
  g.ellipsoid(cx - 5.5, 87.5, cz + 2.0, 6.0, 3.4, 5.2, mossDeep, 'foliage');
  g.ellipsoid(cx + 5.5, 86.5, cz - 2.0, 5.8, 3.2, 5.0, mossLush, 'foliage');
  g.ellipsoid(cx, 94.0, cz, 4.2, 1.8, 4.0, mossLush, 'foliage');
  // Guarantee crisp odd maxY = 95 solid pair (94..95)
  triBox(g, cx - 1.5, 93, cz - 1.5, cx + 1.5, 95, cz + 1.5, mossLush, 'foliage');

  // Lush moss shoulder pads & hanging emerald vine tendrils anchored cleanly into upper stone/roots
  const shoulderPads = [
    [cx - 12.5, 64, cz + 3, 4.2, 2.2, 3.8],
    [cx + 12.5, 61, cz - 3, 4.0, 2.0, 3.6],
    [cx - 11.0, 36, cz - 6, 3.6, 1.8, 3.2],
    [cx + 11.0, 34, cz + 6, 3.6, 1.8, 3.2],
  ];
  for (const [px, py, pz, rx, ry, rz] of shoulderPads) {
    g.ellipsoid(px, py, pz, rx, ry, rz, mossLush, 'foliage');
  }
  const vineDrops = [
    [cx - 12.5, 64, cz + 3.5, 16],
    [cx + 12.5, 61, cz - 3.5, 18],
    [cx - 6.5, 85, cz + 4.5, 11],
    [cx + 6.5, 84, cz - 4.5, 12],
  ];
  for (const [vx, startY, vz, len] of vineDrops) {
    sweepTube6(g, [
      [vx, startY, vz],
      [vx + Math.sin(vx) * 1.2, startY - len * 0.5, vz + Math.cos(vz) * 1.0],
      [vx, startY - len, vz],
    ], 1.25, 1.05, mossDeep, 'foliage');
  }

  // Two small mossy rune trail-marker stones flanking diagonal dais corners
  for (const [sx, sz] of [[cx - 26, cz + 20], [cx + 26, cz - 20]]) {
    fillPolygonSlab(g, sx, 3, 14, sz, 4.2, 0, paleStone, 'stone', { sides: 6 });
    g.ellipsoid(sx, 14.5, sz, 3.2, 1.6, 3.0, mossLush, 'foliage');
    putEven2x2(g, sx, 9, sz + (sz > cz ? 3 : -4), jadeGlyph, 'emissive_rune', 'z', 2);
  }

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeWaystone(entryId, g, ctx, {
    biomeKey: 'ancient_dense_pinewood',
    polityId: 'concord_emerald_bough',
    emissiveHex: '#48e692',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
