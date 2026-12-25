/**
 * eco_can_hollow_stump_sprout_cluster.js
 * Ancient hollow buttress stump with split bark rim, mossy crevices,
 * and vibrant fresh green epicormic shoots sprouting from the base and rim.
 *
 * Voxel scale: 0.0625m (16 voxels = 1.0m)
 * Strictly dry-shell, canonical material keys only, connected to y = 0.
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'eco_can_hollow_stump_sprout_cluster';
const VOXEL_SIZE = 0.0625;
const DIM_X = 64;
const DIM_Y = 56;
const DIM_Z = 64;
const CX = 32;
const CZ = 32;

const BARK_PALETTE = [
  0x2c221b, 0x352920, 0x3f3126, 0x4b3a2d,
  0x574435, 0x634e3e, 0x6f5b4a, 0x7b6a59,
  0x877867, 0x5d564e,
];

const ENDGRAIN_PALETTE = [
  0x7a5c3f, 0x8c6b4a, 0x9e7a56, 0xb08b64,
  0xc09d74, 0xcea97e, 0x684d34, 0x57402a,
];

const MOSS_AND_SPROUT_PALETTE = [
  // Deep mossy crevices
  0x23381f, 0x2b4425, 0x34522b, 0x3e6031,
  // Velvet mid moss & shaded foliage
  0x476c35, 0x517838, 0x5d853d, 0x6a9342,
  // Lichen & cool moss highlights
  0x5e7c4c, 0x718d5a,
  // Vibrant fresh epicormic shoots (mid to sunlit chartreuse tips)
  0x4f8c30, 0x61a036, 0x73b33d, 0x86c446,
  0x9ad152, 0xadde64,
];

const SOIL_PALETTE = [
  0x362a20, 0x423426, 0x4e3e2d, 0x5b4834, 0x2b2119,
];

const STONE_PALETTE = [
  0x666865, 0x747773, 0x838680, 0x585b57, 0x91948e,
];

const FUNGI_PALETTE = [
  0x8f6b47, 0xa88259, 0xc29e73, 0xd9be96,
];

function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 31) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function pick(arr, t) {
  const idx = Math.max(0, Math.min(arr.length - 1, Math.floor(t * arr.length)));
  return arr[idx];
}

function fbm2(x, z) {
  return (
    Math.sin(x * 0.21 + z * 0.14) * 0.45 +
    Math.sin(x * 0.47 - z * 0.39) * 0.30 +
    Math.sin(x * 0.91 + z * 0.77) * 0.25
  );
}

function placeLeafCluster(g, cx, cy, cz, radius, seed, isSunlitTip = false) {
  const rCeil = Math.ceil(radius + 0.5);
  for (let dy = -rCeil; dy <= rCeil; dy += 1) {
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const d = Math.hypot(dx, dy * 1.15, dz);
        const n = hash3(cx + dx, cy + dy, cz + dz, seed);
        if (d <= radius * (0.72 + n * 0.42)) {
          const sunBias = (dy / Math.max(1, radius)) * 0.32 + (dx * 0.18 + dz * 0.12) / Math.max(1, radius);
          const base = isSunlitTip ? 0.68 : 0.48;
          const tone = Math.max(0.15, Math.min(0.99, base + sunBias * 0.35 + (n - 0.5) * 0.28));
          const col = pick(MOSS_AND_SPROUT_PALETTE.slice(4), tone);
          g.set(cx + dx, cy + dy, cz + dz, col, 'foliage');
        }
      }
    }
  }
}

function placeSproutBranch(g, basePts, leafRadii, seed) {
  // Draw connected slender woody shoot
  for (let i = 0; i < basePts.length - 1; i += 1) {
    const a = basePts[i];
    const b = basePts[i + 1];
    const r = i === 0 ? 0.75 : 0;
    strand(g, [a, b], (x, y, z) => {
      const h = hash3(x, y, z, seed + 5);
      return pick(BARK_PALETTE.slice(3, 8), Math.min(0.99, 0.25 + (i / basePts.length) * 0.5 + h * 0.25));
    }, r, 'timber');
  }
  // Attach feathery connected leaf clusters along upper segments and tip
  for (let i = 1; i < basePts.length; i += 1) {
    const [px, py, pz] = basePts[i].map(Math.round);
    const rad = leafRadii[i - 1] ?? 1.8;
    const isTip = i === basePts.length - 1;
    placeLeafCluster(g, px, py, pz, rad, seed + i * 19, isTip);
    // Guarantee center attachment voxel
    if (!g.isSolid(px, py, pz)) {
      g.set(px, py, pz, pick(MOSS_AND_SPROUT_PALETTE, isTip ? 0.92 : 0.72), 'foliage');
    }
  }
}

function buildStumpGrid() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // 1. Grounded organic woodland soil mound at y = 0 with subtle humps and scattered stones
  for (let z = 6; z < DIM_Z - 6; z += 1) {
    for (let x = 6; x < DIM_X - 6; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const edgeNoise = fbm2(x, z) * 3.2;
      const maxR = 22.5 + edgeNoise;
      if (dist > maxR) continue;
      const moundH = Math.max(1, Math.round((1 - (dist / maxR) ** 1.6) * 5.2 + fbm2(x * 1.4, z * 1.4) * 1.1));
      for (let y = 0; y < moundH; y += 1) {
        const h = hash3(x, y, z, 11);
        const isTop = y === moundH - 1;
        if (isTop && dist > 9 && h > 0.42) {
          const mossTone = Math.max(0.05, Math.min(0.65, 0.22 + (h - 0.42) * 0.65 + (z < CZ ? -0.1 : 0.12)));
          g.set(x, y, z, pick(MOSS_AND_SPROUT_PALETTE, mossTone), 'foliage');
        } else {
          g.set(x, y, z, pick(SOIL_PALETTE, h * 0.9), 'soil');
        }
      }
    }
  }

  // Mossy anchor stones nestled between root flares
  const stones = [
    { x: CX + 13, y: 2, z: CZ + 9, rx: 3.4, ry: 2.3, rz: 2.8 },
    { x: CX - 14, y: 2, z: CZ + 7, rx: 3.0, ry: 2.1, rz: 2.5 },
    { x: CX + 4, y: 2, z: CZ - 15, rx: 3.2, ry: 2.2, rz: 2.7 },
    { x: CX - 10, y: 1, z: CZ - 12, rx: 2.6, ry: 1.8, rz: 2.2 },
  ];
  for (const s of stones) {
    g.ellipsoid(s.x, s.y, s.z, s.rx, s.ry, s.rz, (x, y, z, dx, dy, dz) => {
      const n = hash3(x, y, z, 43);
      if (dy > 0.35 && n > 0.35) {
        return pick(MOSS_AND_SPROUT_PALETTE, 0.18 + n * 0.38);
      }
      return pick(STONE_PALETTE, Math.max(0, Math.min(0.99, 0.3 + dy * 0.35 + (n - 0.5) * 0.35)));
    }, 'stone');
  }

  // 2. Ancient wide fluted buttress roots (7 asymmetrical spreading roots)
  const rootAngles = [0.15, 1.02, 1.88, 2.72, 3.65, 4.52, 5.42];
  const rootLengths = [20, 17, 22, 18, 21, 16, 19];
  for (let i = 0; i < rootAngles.length; i += 1) {
    const a = rootAngles[i];
    const len = rootLengths[i];
    const wobble = (i % 2 === 0 ? 1 : -1) * 0.18;
    const pts = [];
    const steps = 6;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const ang = a + Math.sin(t * Math.PI * 1.1) * wobble;
      const r = 6.5 + t * (len - 4.5);
      const px = CX + Math.cos(ang) * r;
      const pz = CZ + Math.sin(ang) * r;
      // Buttress starts high against stump trunk, arches gently, grounds firmly into y = 0
      const py = t < 0.35
        ? 11 * (1 - t * 1.45) + 1.5
        : Math.max(0.5, (1 - t) * 7.5 + Math.sin(t * Math.PI) * 1.4);
      const rad = 3.2 * (1 - t * 0.62);
      pts.push({ x: px, y: py, z: pz, rx: rad, ry: rad * 1.25, rz: rad });
    }
    g.sculptTaperedSpine(pts, {
      matKey: 'timber',
      stepsPerSeg: 8,
      colorFn: (x, y, z, t, dx, dy) => {
        const n = hash3(x, y, z, 71 + i);
        const ridge = Math.sin((x + z) * 0.65 + y * 0.25) * 0.15;
        return pick(BARK_PALETTE, Math.max(0, Math.min(0.99, 0.28 + dy * 0.25 + ridge + (n - 0.5) * 0.25)));
      },
    });
    // Ensure solid root ground anchor at y = 0 along root base
    for (let s = 0; s < pts.length; s += 1) {
      const p = pts[s];
      for (let yy = 0; yy <= Math.ceil(p.y); yy += 1) {
        g.set(Math.round(p.x), yy, Math.round(p.z), pick(BARK_PALETTE, 0.2 + hash3(p.x, yy, p.z, 9) * 0.35), 'timber');
      }
    }
  }

  // 3. Wide hollow ancient stump body with fluted bark exterior and carved inner cavity
  const baseH = 26;
  const splitAngle = 0.72; // Jagged front-right vertical cleft opening into hollow interior
  for (let y = 1; y <= baseH + 8; y += 1) {
    const heightT = y / (baseH + 6);
    for (let z = 10; z < DIM_Z - 10; z += 1) {
      for (let x = 10; x < DIM_X - 10; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);

        // Buttress fluting fades with height
        let flute = 0;
        for (let i = 0; i < rootAngles.length; i += 1) {
          let da = Math.abs(Math.atan2(Math.sin(ang - rootAngles[i]), Math.cos(ang - rootAngles[i])));
          if (da < 0.5) flute += Math.cos(da * Math.PI) ** 2 * (1 - heightT) * 3.8;
        }
        const barkRipple = Math.sin(ang * 13 + y * 0.14) * 0.65 + Math.sin(ang * 23 - y * 0.09) * 0.35;
        const outerR = 11.8 - heightT * 1.4 + flute + barkRipple * 0.85;

        // Inner hollow chamber opens wider toward the top
        const innerOffsetX = 0.8;
        const innerOffsetZ = 0.6;
        const innerDist = Math.hypot(dx - innerOffsetX, dz - innerOffsetZ);
        const innerR = y < 5 ? 0 : Math.min(7.3, 4.4 + (y - 5) * 0.14 + Math.sin(ang * 7 + y * 0.12) * 0.45);

        // Jagged asymmetric top rim height
        const rimHeight =
          baseH +
          Math.sin(ang * 2.0 + 0.6) * 3.2 +
          Math.cos(ang * 5.0 - 0.3) * 1.8 +
          Math.sin(ang * 9.0 + 1.1) * 1.1 -
          (Math.abs(Math.atan2(Math.sin(ang - splitAngle), Math.cos(ang - splitAngle))) < 0.48 ? 11.5 : 0);

        if (y > rimHeight) continue;
        if (dist > outerR) continue;
        if (y >= 5 && innerDist < innerR) continue;

        // Dramatic side cleft split opening
        const splitDelta = Math.abs(Math.atan2(Math.sin(ang - splitAngle), Math.cos(ang - splitAngle)));
        if (y > 8 && splitDelta < 0.27 * ((y - 6) / 20)) continue;

        const isNearRim = y >= rimHeight - 1.6;
        const isInnerWall = y >= 5 && innerDist <= innerR + 1.5;
        const isFloor = y >= 4 && y <= 6 && innerDist < 6.0;
        const h = hash3(x, y, z, 101);

        if (isFloor) {
          g.set(x, y, z, pick(SOIL_PALETTE, h * 0.7), 'soil');
        } else if (isNearRim) {
          // Concentric ring endgrain cut/broken rim
          const ring = (Math.sin(dist * 2.2) + 1) * 0.5;
          g.set(x, y, z, pick(ENDGRAIN_PALETTE, Math.max(0, Math.min(0.99, ring * 0.65 + h * 0.35))), 'endgrain');
        } else if (isInnerWall) {
          // Dark weathered hollow heartwood
          g.set(x, y, z, pick(ENDGRAIN_PALETTE.slice(5), h * 0.9), 'endgrain');
        } else {
          // Deeply fissured ancient bark with cool silver-grey weathering on ridges
          const groove = Math.sin(ang * 15 + y * 0.16) * 0.5 + 0.5;
          const northFade = dz < 0 ? -0.1 : 0.08;
          const tone = Math.max(0, Math.min(0.99, groove * 0.62 + heightT * 0.18 + northFade + (h - 0.5) * 0.2));
          g.set(x, y, z, pick(BARK_PALETTE, tone), 'timber');
        }
      }
    }
  }

  // 4. Mossy velvet carpets draping shaded north shoulders, bark ledges, and root saddles
  for (let z = 12; z < DIM_Z - 12; z += 1) {
    for (let x = 12; x < DIM_X - 12; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const ang = Math.atan2(dz, dx);
      for (let y = baseH + 7; y >= 2; y -= 1) {
        if (!g.isSolid(x, y, z) || g.isSolid(x, y + 1, z)) continue;
        const n = hash3(x, y, z, 211);
        const mossChance = (dz < 2 ? 0.46 : 0.20) + (y < 14 ? 0.16 : 0.06);
        if (n < mossChance) {
          if (y + 1 < DIM_Y) {
            const tone = Math.max(0.02, Math.min(0.68, 0.10 + hash3(x, y + 1, z, 223) * 0.42));
            g.set(x, y + 1, z, pick(MOSS_AND_SPROUT_PALETTE, tone), 'foliage');
          }
          // Occasional short cascading moss lip on shaded bark shoulder
          if (Math.sin(ang * 9) > 0.35 && n < 0.16) {
            for (let drop = 1; drop <= 2; drop += 1) {
              const ox = Math.round(x + Math.cos(ang));
              const oz = Math.round(z + Math.sin(ang));
              if (y - drop + 1 >= 1 && !g.isSolid(ox, y - drop + 1, oz)) {
                g.set(ox, y - drop + 1, oz, pick(MOSS_AND_SPROUT_PALETTE, 0.08 + drop * 0.12), 'foliage');
              }
            }
          }
        }
      }
    }
  }

  // 5. Dry bracket shelf-fungi on the shaded outer trunk flank
  const fungiSpecs = [
    { x: CX - 10, y: 12, z: CZ - 3, rx: 3.1, ry: 0.7, rz: 2.2 },
    { x: CX - 11, y: 15, z: CZ - 1, rx: 2.4, ry: 0.6, rz: 1.8 },
    { x: CX - 9, y: 18, z: CZ - 5, rx: 2.1, ry: 0.6, rz: 1.6 },
    { x: CX + 9, y: 10, z: CZ - 6, rx: 2.5, ry: 0.65, rz: 1.9 },
  ];
  for (const f of fungiSpecs) {
    g.ellipsoid(f.x, f.y, f.z, f.rx, f.ry, f.rz, (x, y, z, dx, dy, dz) => {
      const edge = Math.min(1, Math.hypot(dx, dz));
      return pick(FUNGI_PALETTE, Math.max(0, Math.min(0.99, edge * 0.85 + hash3(x, y, z, 307) * 0.15)));
    }, 'endgrain');
  }

  // 6. Vibrant fresh green epicormic shoots sprouting from upper rim and lower base collar
  // Rim shoots (curving upward and outward into airy sunlit crowns)
  placeSproutBranch(g, [
    [CX - 8, baseH - 2, CZ - 5],
    [CX - 11, baseH + 5, CZ - 7],
    [CX - 15, baseH + 12, CZ - 10],
    [CX - 18, baseH + 18, CZ - 11],
  ], [2.2, 2.8, 2.4], 401);

  placeSproutBranch(g, [
    [CX - 6, baseH - 1, CZ + 7],
    [CX - 9, baseH + 6, CZ + 10],
    [CX - 12, baseH + 14, CZ + 13],
    [CX - 13, baseH + 20, CZ + 15],
  ], [2.0, 2.6, 2.2], 419);

  placeSproutBranch(g, [
    [CX + 5, baseH - 2, CZ - 8],
    [CX + 8, baseH + 4, CZ - 11],
    [CX + 12, baseH + 10, CZ - 13],
  ], [2.1, 2.3], 431);

  placeSproutBranch(g, [
    [CX - 2, baseH + 1, CZ - 9],
    [CX - 3, baseH + 8, CZ - 12],
    [CX - 5, baseH + 16, CZ - 14],
    [CX - 4, baseH + 23, CZ - 13],
  ], [2.2, 2.7, 2.3], 443);

  // Shorter rim twig curving over the split edge
  placeSproutBranch(g, [
    [CX + 8, baseH - 3, CZ + 4],
    [CX + 11, baseH + 3, CZ + 6],
    [CX + 14, baseH + 8, CZ + 7],
  ], [1.9, 2.1], 457);

  // Lower base epicormic shoots emerging cleanly from buttress root collars
  placeSproutBranch(g, [
    [CX + 10, 6, CZ + 10],
    [CX + 15, 11, CZ + 14],
    [CX + 18, 16, CZ + 16],
  ], [2.1, 2.2], 467);

  placeSproutBranch(g, [
    [CX - 11, 5, CZ + 8],
    [CX - 15, 10, CZ + 12],
    [CX - 19, 14, CZ + 14],
  ], [2.0, 2.1], 479);

  placeSproutBranch(g, [
    [CX + 3, 5, CZ - 12],
    [CX + 5, 10, CZ - 17],
    [CX + 6, 15, CZ - 20],
  ], [2.0, 2.0], 491);

  // Grounding & connectivity guarantee
  g.pruneFloatingVoxels();
  return g;
}

export function build(opts = {}) {
  const g = buildStumpGrid();
  return finish(ITEM_ID, g, opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: 'Hollow Ancient Stump & Sprouts',
  nameZh: '空心古树桩与新抽嫩枝',
  category: 'flora',
  subGroup: 'deadwood',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
});

export default entry;
