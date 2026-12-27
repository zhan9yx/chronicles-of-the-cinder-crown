/**
 * @file meg_emerald_druid_standing_ring.js
 * Monument 1: Emeraldwood moss-draped trilithon standing-stone arch encircled
 * by 8 carved bark-rune boundary stones, hanging root-vines, dry stone offering
 * altar, and a glowing jade-emerald forest ley-heart recessed into the capstone lintel.
 *
 * Grid: 120 x 120 x 120 @ 0.0625 m = 7.50 m x 7.50 m x 7.50 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, timber, foliage, emissive_rune
 * Biome: ancient_emerald_canopy (canonical subBiome: ancient_dense_pinewood)
 */

import {
  VOXEL_SIZE_METERS,
  capHex,
  clamp,
  fillPolygonSlab,
  hash2,
  hash3,
  inspectAndFinalizeMegalith,
  lerp,
  makeEmissiveCrystalPainter,
  makeMegalithGrid,
  makeMossPainter,
  makeStrataRockPainter,
  putEven2x2,
  putVox,
  reinforceGroundFoot,
  shadeHex,
  stampCrystalBipyramid,
  stampRuneGlyph2x2,
  sweepTube6,
  triBox,
} from './helpers.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'meg_emerald_druid_standing_ring';
export const MATERIAL_KEYS = Object.freeze(['stone', 'timber', 'foliage', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

const RUNE_TREE_STAVE = [
  '..#..',
  '.###.',
  '#.#.#',
  '..#..',
  '.###.',
  '#.#.#',
  '..#..',
  '.###.',
  '..#..',
];

const RUNE_BOUNDARY_A = [
  '.#.',
  '###',
  '.#.',
  '#.#',
  '.#.',
  '.#.',
];

const RUNE_BOUNDARY_B = [
  '#.#',
  '.#.',
  '###',
  '.#.',
  '.#.',
  '#.#',
];

const RUNE_BOUNDARY_C = [
  '.#.',
  '#.#',
  '.#.',
  '###',
  '.#.',
  '#.#',
];

export function buildVisual(ctx = {}) {
  const g = makeMegalithGrid(120, 120, 120, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 60;
  const cz = 60;

  // Palettes (all channels <= 0xf0, orthogonal/stratified cause-driven)
  const stoneGranite = makeStrataRockPainter(
    [0x48504b, 0x58625c, 0x67726a, 0x768278, 0x859084],
    { bandH: 5, cellW: 6, seed: 17, dampTopY: 18, dampFactor: 0.72, peakY: 108, peakLift: 1.07, crackChance: 0.1 }
  );
  const stoneDark = makeStrataRockPainter(
    [0x353c38, 0x414a44, 0x4d564f, 0x586259],
    { bandH: 4, cellW: 5, seed: 29, dampTopY: 12, dampFactor: 0.76, crackChance: 0.12 }
  );
  const stoneFlag = {
    xy: paint('ashlar', 0x646e64, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    zy: paint('ashlar', 0x5b645c, { plane: 'zy', courseH: 4, blockD: 8, variance: 0.08 }),
    xz: paint('ashlar', 0x6e786c, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.09 }),
  };
  const barkCol = paint('timber', 0x4f3b2a, { plane: 'xy', plankW: 4, plankLen: 14, variance: 0.09 });
  const barkDark = paint('timber', 0x3b2c1f, { plane: 'zy', plankW: 4, plankLen: 12, variance: 0.08 });
  const mossDeep = makeMossPainter([0x1f3f24, 0x2a532d, 0x386934, 0x477e3d], 103);
  const mossLush = makeMossPainter([0x2d5e31, 0x3f783b, 0x549346, 0x6eae52, 0x88c464], 211);
  const vineCol = makeMossPainter([0x244c28, 0x326532, 0x447d3b, 0x569445], 307);
  const leyJade = makeEmissiveCrystalPainter(0xcff0de, 0x44e29a, 0x189c68, 401);
  const leyCore = makeEmissiveCrystalPainter(0xe8f0e4, 0x66f0b0, 0x20b878, 419);

  // 1. Layered mossy circular ring dais (y = 0..5) with radial flagstone paths
  fillPolygonSlab(g, cx, 0, 2, cz, 56, 0, stoneDark, 'stone');
  fillPolygonSlab(g, cx, 2, 3, cz, 52, 0, (x, y, z) => {
    const r = Math.hypot(x - cx, z - cz);
    const ang = Math.atan2(z - cz, x - cx);
    const onPath = Math.abs(x - cx) <= 6 || Math.abs(z - cz) <= 6;
    if (onPath && r > 12) return stoneFlag.xz(x, y, z);
    const ring = r > 40 && r < 50;
    if (ring) return hash2(x >> 1, z >> 1, 7) > 0.35 ? stoneFlag.xz(x, y, z) : mossDeep(x, y, z);
    return hash2(Math.floor(x / 3), Math.floor(z / 3), 11) > 0.42 ? mossDeep(x, y, z) : stoneGranite(x, y, z);
  }, 'stone');

  // Outer moss rim cushions crowning the turf edges (leaving cardinal walkways clear)
  for (let i = 0; i < 64; i += 1) {
    const ang = (i / 64) * Math.PI * 2;
    const bx = cx + Math.cos(ang) * 52;
    const bz = cz + Math.sin(ang) * 52;
    if (Math.abs(bx - cx) < 9 || Math.abs(bz - cz) < 9) continue;
    const rr = 3.2 + hash2(i, 3, 55) * 2.2;
    g.ellipsoid(bx, 3.2, bz, rr, 1.8, rr, mossDeep, 'foliage');
  }

  // Inner stepped stone circle directly under the trilithon arch
  fillPolygonSlab(g, cx, 3, 5, cz, 34, 0, stoneFlag, 'stone', { sides: 8, bevelTop: true });
  fillPolygonSlab(g, cx, 5, 6, cz, 24, 0, stoneGranite, 'stone', { sides: 8 });

  // Subtle glowing jade ley-circuit ring inlaid on the inner dais floor (even 2x2)
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(ang) * 18);
    const pz = Math.round(cz + Math.sin(ang) * 18);
    if (i % 2 === 0) {
      putEven2x2(g, px, 6, pz, leyJade, 'emissive_rune', 'y', 2);
    }
  }
  // Cardinal approach paving stones inlaid South & North
  for (const s of [-1, 1]) {
    for (let d = 12; d <= 52; d += 8) {
      const pz = cz + s * d;
      triBox(g, cx - 5, 3, pz - 3, cx + 5, 4, pz + 3, stoneFlag, 'stone');
      if (d === 28 || d === 44) {
        putEven2x2(g, cx - 1, 4, pz - 1, leyJade, 'emissive_rune', 'y', 1);
      }
    }
  }

  // 2. Central dry carved druid offering altar directly beneath the arch
  triBox(g, cx - 8, 6, cz - 5, cx + 8, 10, cz + 5, stoneDark, 'stone');
  triBox(g, cx - 7, 10, cz - 4, cx + 7, 16, cz + 4, stoneFlag, 'stone');
  triBox(g, cx - 9, 16, cz - 6, cx + 9, 18, cz + 6, stoneGranite, 'stone');
  // Recessed dry basin rim (strictly dry stone, zero water!)
  g.clearBox(cx - 5, 18, cz - 3, cx + 5, 18, cz + 3);
  triBox(g, cx - 5, 17, cz - 3, cx + 5, 17, cz + 3, stoneDark, 'stone');
  // Small dry stone cradle + glowing jade seed-stone seated cleanly inside basin
  triBox(g, cx - 2, 17, cz - 2, cx + 2, 18, cz + 2, stoneDark, 'stone');
  stampCrystalBipyramid(g, cx, 21, cz, 2.2, 3.2, 3.4, 2.2, leyCore, 'emissive_rune', { octagonal: true });
  // Carved rune inlay front & back of altar (even 2x2)
  putEven2x2(g, cx - 1, 12, cz + 3, leyJade, 'emissive_rune', 'z', 2);
  putEven2x2(g, cx - 1, 12, cz - 5, leyJade, 'emissive_rune', 'z', 2);

  // 3. Monumental Central Trilithon Standing-Stone Arch (battered leaning rough uprights)
  for (const side of [-1, 1]) {
    for (let y = 4; y <= 82; y += 1) {
      const t = (y - 4) / 78;
      // Authentic slight inward batter + subtle megalithic taper
      const pierCX = cx + side * lerp(23, 19, t);
      const hx = lerp(8.8, 6.4, t);
      const hz = lerp(7.8, 5.8, t);
      const ix0 = Math.floor(pierCX - hx);
      const ix1 = Math.ceil(pierCX + hx);
      const iz0 = Math.floor(cz - hz);
      const iz1 = Math.ceil(cz + hz);
      for (let z = iz0; z <= iz1; z += 1) {
        for (let x = ix0; x <= ix1; x += 1) {
          const dx = Math.abs(x - pierCX);
          const dz = Math.abs(z - cz);
          // Chamfered octagonal monolith cross-section
          if (dx + dz > hx + hz - 3.2) continue;
          // Natural weathered rock edge chipping (coarse 3-vox blocks)
          const chip = hash3(Math.floor(x / 3), Math.floor(y / 5), Math.floor(z / 3), 71 + side * 13);
          const isOuter = dx > hx - 1.2 || dz > hz - 1.2;
          if (isOuter && chip < 0.14 && y > 10 && y < 74) continue;
          // Shoulder corbel flare near the mortise cap
          const col = y >= 72 ? stoneDark(x, y, z) : stoneGranite(x, y, z);
          putVox(g, x, y, z, col, 'stone');
        }
      }
      // Stepped inner & outer base buttress plinths
      if (y <= 14) {
        const bx = hx + lerp(3.4, 0.2, (y - 4) / 10);
        const bz = hz + lerp(3.0, 0.2, (y - 4) / 10);
        for (let z = Math.floor(cz - bz); z <= Math.ceil(cz + bz); z += 1) {
          for (let x = Math.floor(pierCX - bx); x <= Math.ceil(pierCX + bx); x += 1) {
            if (Math.abs(x - pierCX) + Math.abs(z - cz) > bx + bz - 3.8) continue;
            putVox(g, x, y, z, stoneDark(x, y, z), 'stone');
          }
        }
      }
    }

    // Gnarled ancient timber root buttresses gripping pier base and coiling upward
    const rootPts1 = [
      [cx + side * 34, 2, cz + 12],
      [cx + side * 30, 8, cz + 9],
      [cx + side * 26, 22, cz + 7],
      [cx + side * 25, 42, cz + 5],
      [cx + side * 24, 62, cz + 4],
      [cx + side * 22, 76, cz + 3],
    ];
    const rootPts2 = [
      [cx + side * 34, 2, cz - 12],
      [cx + side * 29, 10, cz - 9],
      [cx + side * 27, 28, cz - 6],
      [cx + side * 24, 52, cz - 5],
      [cx + side * 21, 74, cz - 3],
    ];
    const rootPts3 = [
      [cx + side * 14, 4, cz + 14],
      [cx + side * 17, 10, cz + 9],
      [cx + side * 19, 20, cz + 7],
    ];
    sweepTube6(g, rootPts1, 3.0, 1.5, barkCol, 'timber');
    sweepTube6(g, rootPts2, 2.8, 1.4, barkDark, 'timber');
    sweepTube6(g, rootPts3, 2.4, 1.3, barkCol, 'timber');

    // Deeply carved glowing jade-emerald stave runes flush on BOTH outer pier faces (+Z and -Z)
    const rows = RUNE_TREE_STAVE.length;
    const cols = RUNE_TREE_STAVE[0].length;
    for (let r = 0; r < rows; r += 1) {
      const row = RUNE_TREE_STAVE[rows - 1 - r];
      const ey = 26 + r * 4;
      const t = (ey - 4) / 78;
      const pierCX = cx + side * lerp(23, 19, t);
      const hz = lerp(7.8, 5.8, t);
      const zFrontEven = Math.floor((cz + hz - 0.4) / 2) * 2;
      const zRearEven = Math.floor((cz - hz - 0.5) / 2) * 2;
      for (let c = 0; c < cols; c += 1) {
        if (row[c] !== '#') continue;
        const eu = Math.floor((pierCX - cols + c * 2) / 2) * 2;
        putEven2x2(g, eu, ey, zFrontEven, leyJade, 'emissive_rune', 'z', 3);
        putEven2x2(g, eu, ey, zRearEven, leyJade, 'emissive_rune', 'z', 3);
      }
    }
    // Outer side vertical rune groove flush to pier side face
    for (let y = 26; y <= 62; y += 6) {
      const t = (y - 4) / 78;
      const pierCX = cx + side * lerp(23, 19, t);
      const hx = lerp(8.8, 6.4, t);
      const sx = side < 0 ? Math.floor((pierCX - hx - 0.5) / 2) * 2 : Math.floor((pierCX + hx - 1.5) / 2) * 2;
      putEven2x2(g, sx, y, cz - 1, leyJade, 'emissive_rune', 'x', 3);
    }

    // Lush emerald moss shoulder pillows perched along the upright offsets
    g.ellipsoid(cx + side * 26, 20, cz + 4, 4.2, 2.2, 4.0, mossLush, 'foliage');
    g.ellipsoid(cx + side * 25, 48, cz - 4, 3.8, 2.0, 3.8, mossDeep, 'foliage');
    g.ellipsoid(cx + side * 22, 68, cz + 4, 4.0, 2.2, 4.0, mossLush, 'foliage');
  }

  // 4. Colossal Bowed Capstone Lintel (y = 74..102) with mortised overhang ears
  for (let x = cx - 40; x <= cx + 40; x += 1) {
    const u = (x - cx) / 40; // -1 .. +1
    const absU = Math.abs(u);
    // Dramatic druidic arch curve: slightly humped center, tapering cantilevered ears
    const botY = Math.round(76 + (1 - Math.min(1, absU * 1.45)) * 4 - (absU > 0.72 ? (absU - 0.72) * 14 : 0));
    const topY = Math.round(97 + Math.max(0, 1 - absU * 1.65) * 8 - (absU > 0.65 ? (absU - 0.65) * 20 : 0));
    const halfZ = lerp(9.2, 6.2, Math.pow(absU, 1.3));
    for (let y = botY; y <= topY; y += 1) {
      for (let z = Math.floor(cz - halfZ); z <= Math.ceil(cz + halfZ); z += 1) {
        const dz = Math.abs(z - cz);
        // Chamfered top and bottom stone edges
        if ((y === botY || y === topY) && dz > halfZ - 2.0) continue;
        if ((y === botY + 1 || y === topY - 1) && dz > halfZ - 0.8) continue;
        const chip = hash3(Math.floor(x / 4), Math.floor(y / 3), Math.floor(z / 4), 193);
        if (dz > halfZ - 1.0 && chip < 0.1) continue;
        const col = y < botY + 3 ? stoneDark(x, y, z) : stoneGranite(x, y, z);
        putVox(g, x, y, z, col, 'stone');
      }
    }
  }

  // Carved druidic crown crest flanking the ley-heart peak
  for (const s of [-1, 1]) {
    triBox(g, cx + s * 10, 96, cz - 7, cx + s * 16, 104, cz + 7, stoneDark, 'stone');
    g.ellipsoid(cx + s * 13, 104, cz, 4.8, 2.5, 5.4, mossLush, 'foliage');
  }

  // Through-niche cavity recessed into the capstone lintel for the glowing Forest Ley-Heart!
  g.clearBox(cx - 8, 82, cz - 12, cx + 8, 96, cz + 12);
  // Frame the ley-heart niche with carved dark stone + living timber arch cradling the crystal
  for (let angI = 0; angI < 24; angI += 1) {
    const ang = (angI / 24) * Math.PI * 2;
    const nx = cx + Math.cos(ang) * 9.5;
    const ny = 89 + Math.sin(ang) * 7.8;
    g.ellipsoid(nx, ny, cz + 6.5, 1.8, 1.8, 2.0, stoneDark, 'stone');
    g.ellipsoid(nx, ny, cz - 6.5, 1.8, 1.8, 2.0, stoneDark, 'stone');
    g.ellipsoid(nx, ny, cz, 1.5, 1.5, 3.0, barkCol, 'timber');
  }
  // Grounded stone cradle struts anchoring the Ley-Heart solidly to the niche bottom & sides
  triBox(g, cx - 2, 79, cz - 3, cx + 2, 85, cz + 3, barkDark, 'timber');
  triBox(g, cx - 9, 88, cz - 2, cx + 9, 90, cz + 2, barkDark, 'timber');
  triBox(g, cx - 2, 93, cz - 2, cx + 2, 98, cz + 2, barkDark, 'timber');
  // Radiant faceted jade-emerald Forest Ley-Heart visible from front (+Z) & rear (-Z)!
  stampCrystalBipyramid(g, cx, 89, cz, 5.4, 7.6, 7.6, 6.4, leyCore, 'emissive_rune', { octagonal: true });
  // Luminous lintel flanking glyphs (even 2x2)
  for (const s of [-1, 1]) {
    putEven2x2(g, cx + s * 16, 86, cz + 6, leyJade, 'emissive_rune', 'z', 3);
    putEven2x2(g, cx + s * 22, 86, cz + 6, leyJade, 'emissive_rune', 'z', 3);
    putEven2x2(g, cx + s * 16, 86, cz - 8, leyJade, 'emissive_rune', 'z', 3);
    putEven2x2(g, cx + s * 22, 86, cz - 8, leyJade, 'emissive_rune', 'z', 3);
    putEven2x2(g, cx + s * 28, 84, cz + 6, leyJade, 'emissive_rune', 'z', 2);
    putEven2x2(g, cx + s * 28, 84, cz - 8, leyJade, 'emissive_rune', 'z', 2);
  }

  // Lush layered moss carpet draping the entire capstone lintel roof
  for (let x = cx - 36; x <= cx + 36; x += 4) {
    const u = (x - cx) / 40;
    const absU = Math.abs(u);
    if (Math.abs(x - cx) < 6) continue;
    const topY = Math.round(97 + Math.max(0, 1 - absU * 1.65) * 8 - (absU > 0.65 ? (absU - 0.65) * 20 : 0));
    const rM = 3.2 + hash2(x, 17, 31) * 1.8;
    const mossFn = hash2(x, 5, 91) > 0.45 ? mossLush : mossDeep;
    g.ellipsoid(x, topY + 0.5, cz + (hash2(x, 9, 41) - 0.5) * 4, rM, 2.2, 4.6, mossFn, 'foliage');
  }
  // Organic arching timber boughs hugging across the capstone top
  sweepTube6(g, [
    [cx - 32, 92, cz + 6],
    [cx - 20, 102, cz + 2],
    [cx - 8, 107, cz - 1],
    [cx + 8, 107, cz + 1],
    [cx + 22, 101, cz - 2],
    [cx + 32, 90, cz - 5],
  ], 2.2, 1.8, barkCol, 'timber');
  // Small living moss/leaf crowns sprouting softly at the lintel peak horns
  g.ellipsoid(cx - 22, 106, cz + 2, 5.5, 3.2, 4.8, mossLush, 'foliage');
  g.ellipsoid(cx + 24, 104, cz - 2, 5.2, 3.0, 4.6, mossLush, 'foliage');
  g.ellipsoid(cx, 111, cz, 4.8, 3.0, 4.4, mossLush, 'foliage');

  // Hanging 2x2-thick emerald root-vines draping solidly from lintel underside (zero floating!)
  const vineSpecs = [
    { x: cx - 35, z: cz + 2, len: 18, sway: -2 },
    { x: cx - 31, z: cz - 3, len: 26, sway: -1 },
    { x: cx - 10, z: cz + 5, len: 12, sway: 1 },
    { x: cx + 10, z: cz - 5, len: 14, sway: -1 },
    { x: cx + 31, z: cz + 3, len: 24, sway: 1 },
    { x: cx + 35, z: cz - 2, len: 16, sway: 2 },
    { x: cx - 14, z: cz - 5, len: 10, sway: -1 },
    { x: cx + 14, z: cz + 5, len: 11, sway: 1 },
  ];
  for (const v of vineSpecs) {
    const startY = v.x < cx - 25 || v.x > cx + 25 ? 88 : 80;
    const pts = [];
    for (let s = 0; s <= 4; s += 1) {
      const t = s / 4;
      pts.push([v.x + Math.sin(t * Math.PI) * v.sway, startY - v.len * t, v.z + Math.cos(t * 3) * 0.8]);
    }
    sweepTube6(g, pts, 1.35, 1.05, vineCol, 'foliage');
  }

  // 5. Eight Encircling Carved Bark-Rune Boundary Standing Stones (clear N/S/E/W gates!)
  const ringAnglesDeg = [26, 62, 118, 154, 206, 242, 298, 334];
  const runeChoices = [RUNE_BOUNDARY_A, RUNE_BOUNDARY_B, RUNE_BOUNDARY_C];
  ringAnglesDeg.forEach((deg, idx) => {
    const rad = (deg * Math.PI) / 180;
    const dist = 46;
    const sx = Math.round(cx + Math.cos(rad) * dist);
    const sz = Math.round(cz + Math.sin(rad) * dist);
    const h = idx % 2 === 0 ? 34 : 26;
    const rBase = idx % 2 === 0 ? 5.2 : 4.6;
    const leanX = Math.cos(rad + Math.PI) * 2.2;
    const leanZ = Math.sin(rad + Math.PI) * 2.2;
    for (let y = 2; y <= h; y += 1) {
      const t = (y - 2) / Math.max(1, h - 2);
      const px = sx + leanX * t;
      const pz = sz + leanZ * t;
      const rx = lerp(rBase, 2.4, Math.pow(t, 1.35));
      const rz = lerp(rBase * 0.82, 2.1, Math.pow(t, 1.35));
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
          if (Math.abs(dx) / rx + Math.abs(dz) / rz > 1.32) continue;
          const col = y <= 8 ? stoneDark(px + dx, y, pz + dz) : stoneGranite(px + dx, y, pz + dz);
          putVox(g, px + dx, y, pz + dz, col, 'stone');
        }
      }
    }
    // Bark-root wrap climbing the lower half of each boundary stone
    sweepTube6(g, [
      [sx + Math.cos(rad) * 4, 2, sz + Math.sin(rad) * 4],
      [sx + Math.cos(rad) * 3.5, 9, sz + Math.sin(rad) * 3.5],
      [sx + Math.cos(rad + 0.6) * 2.8, 16, sz + Math.sin(rad + 0.6) * 2.8],
    ], 1.6, 1.05, barkCol, 'timber');
    // Moss cap on top of each boundary stone
    g.ellipsoid(sx + leanX, h + 0.5, sz + leanZ, 3.0, 1.8, 2.8, mossLush, 'foliage');
    // Glowing jade-emerald rune inlay centered on each standing stone (even 2x2)
    const pat = runeChoices[idx % runeChoices.length];
    const faceAxis = Math.abs(Math.sin(rad)) >= Math.abs(Math.cos(rad)) ? 'z' : 'x';
    if (faceAxis === 'z') {
      const sideSign = Math.sin(rad) >= 0 ? 1 : -1;
      stampRuneGlyph2x2(g, pat, {
        cx: Math.round((sx + leanX * 0.45) / 2) * 2,
        y0: 12,
        zPlane: Math.round((sz + leanZ * 0.45 + sideSign * 2.2) / 2) * 2,
        axis: 'z',
        color: leyJade,
        mat: 'emissive_rune',
        onlyOnSolid: true,
      });
      // Mirror on inner face so ring center also glows!
      stampRuneGlyph2x2(g, pat, {
        cx: Math.round((sx + leanX * 0.45) / 2) * 2,
        y0: 12,
        zPlane: Math.round((sz + leanZ * 0.45 - sideSign * 2.8) / 2) * 2,
        axis: 'z',
        color: leyJade,
        mat: 'emissive_rune',
        onlyOnSolid: true,
      });
    } else {
      const sideSign = Math.cos(rad) >= 0 ? 1 : -1;
      stampRuneGlyph2x2(g, pat, {
        cx: Math.round((sz + leanZ * 0.45) / 2) * 2,
        y0: 12,
        xPlane: Math.round((sx + leanX * 0.45 + sideSign * 2.2) / 2) * 2,
        axis: 'x',
        color: leyJade,
        mat: 'emissive_rune',
        onlyOnSolid: true,
      });
      stampRuneGlyph2x2(g, pat, {
        cx: Math.round((sz + leanZ * 0.45) / 2) * 2,
        y0: 12,
        xPlane: Math.round((sx + leanX * 0.45 - sideSign * 2.8) / 2) * 2,
        axis: 'x',
        color: leyJade,
        mat: 'emissive_rune',
        onlyOnSolid: true,
      });
    }
  });

  // Forest ferns & moss tufts around inner stone bases
  const fernSpots = [
    [cx - 32, cz + 18], [cx + 32, cz + 18], [cx - 32, cz - 18], [cx + 32, cz - 18],
    [cx - 18, cz + 28], [cx + 18, cz + 28], [cx - 18, cz - 28], [cx + 18, cz - 28],
    [cx - 12, cz + 6], [cx + 12, cz - 6],
  ];
  for (const [fx, fz] of fernSpots) {
    g.ellipsoid(fx, 4.5, fz, 4.0, 2.0, 4.0, mossDeep, 'foliage');
    for (let f = 0; f < 4; f += 1) {
      const a = f * (Math.PI * 0.5) + hash2(fx, fz, f) * 0.4;
      sweepTube6(g, [
        [fx, 4, fz],
        [fx + Math.cos(a) * 3.5, 8.5, fz + Math.sin(a) * 3.5],
        [fx + Math.cos(a) * 5.8, 6.2, fz + Math.sin(a) * 5.8],
      ], 1.1, 0.9, mossLush, 'foliage');
    }
  }

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeMegalith(entryId, g, ctx, {
    biomeKey: 'ancient_emerald_canopy',
    primarySubBiome: 'ancient_dense_pinewood',
    polityId: 'concord_emerald_bough',
    emissiveHex: '#44e29a',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
