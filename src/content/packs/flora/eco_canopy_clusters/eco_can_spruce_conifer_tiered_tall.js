/**
 * eco_can_spruce_conifer_tiered_tall.js
 * Tall iconic northern spruce (~6.2m) with exposed roots, straight scaly trunk,
 * and asymmetrical drooping tiered needle boughs with visible sky gaps.
 *
 * Voxel scale: 0.0625m (16 voxels = 1.0m)
 * Strictly dry-shell, canonical material keys only, connected to y = 0.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'eco_can_spruce_conifer_tiered_tall';
const VOXEL_SIZE = 0.0625;
const DIM_X = 76;
const DIM_Y = 108;
const DIM_Z = 76;
const CX = 38;
const CZ = 38;

const TRUNK_BARK_PALETTE = [
  0x33221a, 0x3e2a20, 0x4b3326, 0x583c2d,
  0x654634, 0x72503c, 0x4d433b, 0x5e554d,
];

const ENDGRAIN_PALETTE = [
  0x8a6949, 0xa27e58, 0xb8936b, 0x6f5237,
];

// Rich northern spruce foliage palette (16 distinct shaded-to-sunlit tones)
const SPRUCE_NEEDLE_PALETTE = [
  // Deep blue-green pine shadows (undersides & trunk interior)
  0x14261f, 0x193126, 0x1e3c2c, 0x244732,
  // Cool spruce teal-green mids
  0x2a5237, 0x305d3b, 0x37683f, 0x3e7343,
  // Classic sunlit conifer forest green
  0x467e46, 0x4f8949, 0x59934c, 0x649d50,
  // Warm sunlit outer needle tips & fresh leader growth
  0x70a755, 0x7db15c, 0x8cbb65, 0x9cc570,
];

const SOIL_PALETTE = [
  0x36291e, 0x433325, 0x513e2d, 0x5e4935, 0x2d2218,
];

const STONE_PALETTE = [
  0x636662, 0x737671, 0x848782, 0x545753,
];

function hash3(x, y, z, seed = 41) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pick(arr, t) {
  const idx = Math.max(0, Math.min(arr.length - 1, Math.floor(t * arr.length)));
  return arr[idx];
}

function stampNeedlePad(g, cx, cy, cz, rx, ry, rz, radialT, seed) {
  const x0 = Math.floor(cx - rx - 0.5);
  const x1 = Math.ceil(cx + rx + 0.5);
  const y0 = Math.floor(cy - ry - 0.5);
  const y1 = Math.ceil(cy + ry + 0.5);
  const z0 = Math.floor(cz - rz - 0.5);
  const z1 = Math.ceil(cz + rz + 0.5);
  for (let y = y0; y <= y1; y += 1) {
    const dy = (y - cy) / Math.max(0.5, ry);
    for (let z = z0; z <= z1; z += 1) {
      const dz = (z - cz) / Math.max(0.5, rz);
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) / Math.max(0.5, rx);
        const d2 = dx * dx + dy * dy + dz * dz;
        const n = hash3(x, y, z, seed);
        if (d2 <= 0.78 + n * 0.42) {
          // Sunlit top/outer needle tips vs deep blue-green underside shadows
          const heightFactor = (y / DIM_Y) * 0.16;
          const topFactor = dy > 0 ? dy * 0.28 : dy * 0.26;
          const tipFactor = radialT * 0.34;
          const tone = Math.max(0.02, Math.min(0.99, 0.36 + heightFactor + topFactor + tipFactor + (n - 0.5) * 0.18));
          g.set(x, y, z, pick(SPRUCE_NEEDLE_PALETTE, tone), 'foliage');
        }
      }
    }
  }
}

function buildSpruceBough(g, tx, ty, tz, angle, length, droop, tierFrac, seed) {
  const dirX = Math.cos(angle);
  const dirZ = Math.sin(angle);
  const perpX = -dirZ;
  const perpZ = dirX;

  const segs = 5;
  const pts = [];
  for (let s = 0; s <= segs; s += 1) {
    const t = s / segs;
    const dist = t * length;
    // Classic spruce swoop: bows downward then curves slightly up at the feathery tip
    const swayY = -Math.sin(t * Math.PI * 0.85) * droop + (t > 0.65 ? ((t - 0.65) / 0.35) * (1.2 + (1 - tierFrac) * 1.4) : 0);
    const latSway = Math.sin(t * Math.PI * 1.2 + seed) * (0.9 * (1 - tierFrac));
    pts.push([
      tx + dirX * dist + perpX * latSway,
      ty + swayY,
      tz + dirZ * dist + perpZ * latSway,
    ]);
  }

  // Primary woody bough anchored solidly inside the trunk
  const startR = tierFrac < 0.35 ? 1.15 : tierFrac < 0.7 ? 0.85 : 0.5;
  strand(g, pts, (x, y, z) => {
    const n = hash3(x, y, z, seed + 3);
    return pick(TRUNK_BARK_PALETTE, 0.15 + n * 0.55);
  }, startR > 0.9 ? 1 : 0, 'timber');

  // Secondary lateral feathery branchlets & drooping needle pads
  for (let s = 1; s <= segs; s += 1) {
    const t = s / segs;
    const [bx, by, bz] = pts[s];
    const latSpan = (1 - t * 0.48) * (4.6 - tierFrac * 2.1);
    const padRy = Math.max(0.9, 1.8 - tierFrac * 0.55 - t * 0.4);
    const padRx = Math.max(1.3, 2.5 - tierFrac * 0.75);

    // Central needle pad along the main bough
    stampNeedlePad(g, bx, by + 0.4, bz, padRx, padRy, padRx, t, seed + s * 17);

    // Left and right feathery lateral shoots
    if (s < segs && length > 5.5) {
      for (const side of [-1, 1]) {
        const subLen = latSpan * (0.78 + hash3(s, side, seed, 59) * 0.36);
        const subAngle = angle + side * (0.68 + hash3(s, side, seed, 61) * 0.25);
        const sx = bx + Math.cos(subAngle) * subLen;
        const sy = by - 0.8 - t * 0.7;
        const sz = bz + Math.sin(subAngle) * subLen;

        strand(g, [[bx, by, bz], [sx, sy, sz]], (x, y, z) => pick(TRUNK_BARK_PALETTE, 0.28 + hash3(x, y, z, 67) * 0.3), 0, 'timber');
        stampNeedlePad(g, sx, sy + 0.25, sz, padRx * 0.82, padRy * 0.82, padRx * 0.82, Math.min(1, t + 0.18), seed + s * 29 + side * 7);

        // Delicate drooping needle skirt under lower/mid lateral tips
        if (tierFrac < 0.72) {
          const dropLen = 2 + Math.round((1 - tierFrac) * 2.0 + hash3(sx, sy, sz, 73) * 1.3);
          for (let d = 1; d <= dropLen; d += 1) {
            const col = pick(SPRUCE_NEEDLE_PALETTE, Math.max(0.04, 0.28 - d * 0.06 + t * 0.25));
            g.set(Math.round(sx), Math.round(sy - d), Math.round(sz), col, 'foliage');
          }
        }
      }
    }
  }

  // Upward feathery leader tip at the end of the bough
  const [ex, ey, ez] = pts[segs];
  stampNeedlePad(g, ex + dirX * 0.8, ey + 0.6, ez + dirZ * 0.8, 1.5, 1.1, 1.5, 0.98, seed + 131);
}

function buildSpruceGrid() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // 1. Grounded forest needle-humus mound & mossy stones at y = 0
  for (let z = 14; z < DIM_Z - 14; z += 1) {
    for (let x = 14; x < DIM_X - 14; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const maxR = 16.5 + Math.sin(x * 0.27 + z * 0.22) * 2.1;
      if (dist > maxR) continue;
      const moundH = Math.max(1, Math.round((1 - (dist / maxR) ** 1.6) * 4.0 + Math.sin(x * 0.45 - z * 0.35) * 0.6));
      for (let y = 0; y < moundH; y += 1) {
        const n = hash3(x, y, z, 17);
        if (y === moundH - 1 && dist > 6.5 && n > 0.48) {
          g.set(x, y, z, pick(SPRUCE_NEEDLE_PALETTE, 0.1 + n * 0.32), 'foliage');
        } else {
          g.set(x, y, z, pick(SOIL_PALETTE, n * 0.95), 'soil');
        }
      }
    }
  }

  const stones = [
    { x: CX + 9, y: 2, z: CZ - 6, rx: 2.8, ry: 1.9, rz: 2.3 },
    { x: CX - 8, y: 2, z: CZ + 8, rx: 2.6, ry: 1.7, rz: 2.2 },
  ];
  for (const s of stones) {
    g.ellipsoid(s.x, s.y, s.z, s.rx, s.ry, s.rz, (x, y, z, dx, dy) => {
      const n = hash3(x, y, z, 37);
      if (dy > 0.4 && n > 0.35) return pick(SPRUCE_NEEDLE_PALETTE, 0.16 + n * 0.28);
      return pick(STONE_PALETTE, Math.max(0, Math.min(0.99, 0.28 + dy * 0.3 + (n - 0.5) * 0.3)));
    }, 'stone');
  }

  // 2. Exposed muscular spreading buttress roots grounded firmly to y = 0
  const rootAngles = [0.18, 1.38, 2.46, 3.62, 4.78, 5.64];
  for (let i = 0; i < rootAngles.length; i += 1) {
    const a = rootAngles[i];
    const len = 11.5 + (i % 2) * 3.0;
    const pts = [];
    for (let s = 0; s <= 4; s += 1) {
      const t = s / 4;
      const r = 2.8 + t * (len - 2.2);
      const px = CX + Math.cos(a) * r;
      const pz = CZ + Math.sin(a) * r;
      const py = t < 0.35 ? 6.5 * (1 - t * 1.65) : Math.max(0.5, (1 - t) * 4.5);
      const rad = 2.1 * (1 - t * 0.62);
      pts.push({ x: px, y: py, z: pz, rx: rad, ry: rad * 1.15, rz: rad });
    }
    g.sculptTaperedSpine(pts, {
      matKey: 'timber',
      stepsPerSeg: 6,
      colorFn: (x, y, z, t) => pick(TRUNK_BARK_PALETTE, Math.max(0, Math.min(0.99, 0.15 + t * 0.32 + hash3(x, y, z, 83 + i) * 0.3))),
    });
    for (const p of pts) {
      for (let yy = 0; yy <= Math.ceil(p.y); yy += 1) {
        g.set(Math.round(p.x), yy, Math.round(p.z), pick(TRUNK_BARK_PALETTE, 0.18 + hash3(p.x, yy, p.z, 23) * 0.25), 'timber');
      }
    }
  }

  // 3. Straight scaly reddish-brown northern spruce trunk (~6.0m tall)
  const trunkH = 98;
  const trunkSpine = [
    { x: CX, y: 0, z: CZ, rx: 4.3, ry: 2.5, rz: 4.2 },
    { x: CX + 0.3, y: 20, z: CZ - 0.2, rx: 3.4, ry: 2.5, rz: 3.3 },
    { x: CX + 0.5, y: 45, z: CZ - 0.3, rx: 2.7, ry: 2.5, rz: 2.7 },
    { x: CX + 0.3, y: 70, z: CZ - 0.1, rx: 1.9, ry: 2.5, rz: 1.9 },
    { x: CX, y: 88, z: CZ, rx: 1.1, ry: 2.0, rz: 1.1 },
    { x: CX, y: trunkH, z: CZ, rx: 0.65, ry: 1.5, rz: 0.65 },
  ];
  g.sculptTaperedSpine(trunkSpine, {
    matKey: 'timber',
    stepsPerSeg: 14,
    colorFn: (x, y, z, t) => {
      const ang = Math.atan2(z - CZ, x - CX);
      // Scaly spruce bark plates
      const scalePlate = Math.sin(y * 0.72 + Math.floor(ang * 4.5) * 1.9) * 0.5 + 0.5;
      const n = hash3(x, y, z, 107);
      const tone = 0.14 + scalePlate * 0.44 + t * 0.14 + (n - 0.5) * 0.22;
      return pick(TRUNK_BARK_PALETTE, Math.max(0, Math.min(0.99, tone)));
    },
  });

  // 4. Short weathered lower dead stubs below the live canopy for authentic spruce silhouette
  const stubs = [
    { y: 15, a: 0.8, len: 5.5 },
    { y: 19, a: 3.6, len: 6.2 },
    { y: 22, a: 5.1, len: 4.8 },
  ];
  for (let i = 0; i < stubs.length; i += 1) {
    const st = stubs[i];
    const ex = CX + Math.cos(st.a) * st.len;
    const ez = CZ + Math.sin(st.a) * st.len;
    strand(g, [[CX, st.y, CZ], [ex, st.y - 1.5, ez]], (x, y, z) => pick(TRUNK_BARK_PALETTE, 0.25 + hash3(x, y, z, 151 + i) * 0.3), 0, 'timber');
    g.set(Math.round(ex), Math.round(st.y - 1.5), Math.round(ez), pick(ENDGRAIN_PALETTE, 0.45), 'endgrain');
  }

  // 5. Eleven asymmetrical drooping tiered whorls with clear sky gaps between tiers
  const tiers = [
    { y: 26, count: 6, baseLen: 26.5, droop: 6.5, rot: 0.15 },
    { y: 34, count: 6, baseLen: 23.8, droop: 5.8, rot: 0.68 },
    { y: 42, count: 6, baseLen: 21.0, droop: 5.1, rot: 1.18 },
    { y: 50, count: 5, baseLen: 18.2, droop: 4.4, rot: 0.35 },
    { y: 58, count: 5, baseLen: 15.8, droop: 3.7, rot: 1.02 },
    { y: 65, count: 5, baseLen: 13.5, droop: 3.1, rot: 1.74 },
    { y: 72, count: 4, baseLen: 11.2, droop: 2.5, rot: 0.55 },
    { y: 79, count: 4, baseLen: 9.0, droop: 1.9, rot: 1.42 },
    { y: 85, count: 4, baseLen: 7.0, droop: 1.3, rot: 2.15 },
    { y: 90, count: 3, baseLen: 5.2, droop: 0.8, rot: 0.90 },
    { y: 95, count: 3, baseLen: 3.5, droop: 0.4, rot: 1.95 },
  ];

  for (let ti = 0; ti < tiers.length; ti += 1) {
    const tier = tiers[ti];
    const tierFrac = ti / (tiers.length - 1);
    for (let bi = 0; bi < tier.count; bi += 1) {
      const jitterA = (hash3(ti, bi, 7, 211) - 0.5) * 0.34;
      const angle = tier.rot + (bi / tier.count) * Math.PI * 2 + jitterA;
      // Intentional windward asymmetry: longer on one side, shorter/gapped on the other
      const asym = 0.82 + Math.cos(angle - 0.5) * 0.14 + (hash3(ti, bi, 13, 223) - 0.5) * 0.24;
      const length = tier.baseLen * asym;
      const yOffset = Math.round((hash3(ti, bi, 19, 229) - 0.5) * 2.2);
      buildSpruceBough(g, CX, tier.y + yOffset, CZ, angle, length, tier.droop * asym, tierFrac, 300 + ti * 31 + bi * 7);
    }
  }

  // 6. Iconic slender spruce spire leader shoot at the crown
  strand(g, [
    [CX, trunkH - 3, CZ],
    [CX, trunkH + 3, CZ],
    [CX, trunkH + 6, CZ],
  ], (x, y, z) => pick(SPRUCE_NEEDLE_PALETTE, 0.72 + hash3(x, y, z, 499) * 0.26), 0, 'foliage');
  stampNeedlePad(g, CX, trunkH + 1, CZ, 2.0, 2.4, 2.0, 0.95, 503);
  stampNeedlePad(g, CX, trunkH + 4, CZ, 1.3, 1.8, 1.3, 0.99, 509);

  g.pruneFloatingVoxels();
  return g;
}

export function build(opts = {}) {
  const g = buildSpruceGrid();
  return finish(ITEM_ID, g, opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: 'Tall Tiered Spruce Conifer',
  nameZh: '高大层叠针叶云杉',
  category: 'flora',
  subGroup: 'conifer',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
});

export default entry;
