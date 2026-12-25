/**
 * @file src/content/packs/flora/eco_canopy_clusters/eco_can_wetland_willow_roots_dry_bank.js
 * Eco-Canopy Cluster: Wetland Willow with Exposed Twisted Roots on a Dry Earthen/Cobble Bank.
 * Strictly dryShell: true, zero static water, canonical material keys only.
 */

import { grid, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.0625;
const GRID_W = 88;
const GRID_H = 92;
const GRID_D = 88;

// Deterministic PRNG (Mulberry32)
function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash3(x, y, z, seed = 41) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Rich 18-tone willow foliage palette (sunlit golden chartreuse -> mid willow green -> deep riparian shade)
const FOLIAGE_TONES = [
  0x243b1e, 0x2c4724, 0x355429, 0x3f612f,
  0x486e34, 0x527a39, 0x5c863e, 0x669143,
  0x709c48, 0x7aa64e, 0x85b054, 0x90ba5b,
  0x9cc363, 0xa8cb6b, 0x4f7046, 0x5c7f51,
  0x6a8e5c, 0x799d68,
];

// Furrowed willow bark palette
const BARK_TONES = [
  0x2e261f, 0x382f26, 0x42382e, 0x4d4136,
  0x574a3d, 0x615344, 0x6c5d4c, 0x776755,
  0x554e41, 0x635b4c,
];

// Dry bank soil & loam palette
const SOIL_TONES = [
  0x3a2c20, 0x453526, 0x503e2d, 0x5c4834,
  0x67513b, 0x725b42, 0x4e4030, 0x5a4b38,
];

// River cobble stone palette
const STONE_TONES = [
  0x555650, 0x62635c, 0x6f7068, 0x7c7d74,
  0x89897f, 0x6b675c, 0x787366, 0x5e6257,
];

// Dry bank silt/sand grit
const SAND_TONES = [0x9e8c6e, 0xaa987a, 0x8f7e62, 0xb5a385];

function pickFoliageColor(x, y, z, lightBias = 0) {
  const n = hash3(x, y, z, 107);
  const score = Math.max(0, Math.min(1, 0.45 + lightBias + (n - 0.5) * 0.34));
  const idx = Math.min(FOLIAGE_TONES.length - 1, Math.floor(score * FOLIAGE_TONES.length));
  return FOLIAGE_TONES[idx];
}

function pickBarkColor(x, y, z, ridgeBias = 0) {
  const groove = Math.sin(x * 1.15 + z * 0.95 + Math.sin(y * 0.28) * 1.6);
  const n = hash3(x, y, z, 211);
  const score = Math.max(0, Math.min(1, 0.48 + groove * 0.22 + ridgeBias + (n - 0.5) * 0.18));
  const idx = Math.min(BARK_TONES.length - 1, Math.floor(score * BARK_TONES.length));
  return BARK_TONES[idx];
}

function pickSoilColor(x, y, z, hFrac) {
  const n = hash3(x, y, z, 307);
  const score = Math.max(0, Math.min(1, 0.25 + hFrac * 0.48 + (n - 0.5) * 0.3));
  return SOIL_TONES[Math.min(SOIL_TONES.length - 1, Math.floor(score * SOIL_TONES.length))];
}

function pickStoneColor(x, y, z, topBias = 0) {
  const n = hash3(x, y, z, 409);
  const score = Math.max(0, Math.min(1, 0.42 + topBias + (n - 0.5) * 0.32));
  return STONE_TONES[Math.min(STONE_TONES.length - 1, Math.floor(score * STONE_TONES.length))];
}

function evalCatmullRom(pts, t) {
  const n = pts.length - 1;
  const s = Math.max(0, Math.min(n - 0.0001, t * n));
  const i = Math.floor(s);
  const f = s - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[Math.min(n, i + 1)];
  const p3 = pts[Math.min(n, i + 2)];
  const f2 = f * f;
  const f3 = f2 * f;
  return [0, 1, 2].map((k) =>
    0.5 * (
      2 * p1[k] +
      (-p0[k] + p2[k]) * f +
      (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * f2 +
      (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * f3
    )
  );
}

function drawTaperedBranch(g, pts, rStart, rEnd, colorFn, matKey = 'timber', steps = 36) {
  const samples = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = evalCatmullRom(pts, t);
    const r = rStart + (rEnd - rStart) * t;
    samples.push([p[0], p[1], p[2], r]);
  }
  for (let i = 0; i < samples.length; i++) {
    const [cx, cy, cz, r] = samples[i];
    const rx = Math.ceil(r);
    for (let dx = -rx; dx <= rx; dx++) {
      for (let dy = -rx; dy <= rx; dy++) {
        for (let dz = -rx; dz <= rx; dz++) {
          const dist = Math.hypot(dx, dy, dz);
          if (dist <= r + 0.35) {
            const x = Math.round(cx + dx);
            const y = Math.round(cy + dy);
            const z = Math.round(cz + dz);
            if (g.inBounds(x, y, z)) {
              const ridge = r > 1.2 ? (dist / Math.max(1, r) - 0.5) * 0.2 : 0;
              g.set(x, y, z, colorFn(x, y, z, ridge), matKey);
            }
          }
        }
      }
    }
    // Guarantee strict 6-connectivity along thin limbs
    if (i > 0) {
      const prev = samples[i - 1];
      strand(
        g,
        [
          [prev[0], prev[1], prev[2]],
          [cx, cy, cz],
        ],
        (x, y, z) => colorFn(x, y, z, 0.05),
        0,
        matKey
      );
    }
  }
  return samples;
}

export function build(opts = {}) {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  const rng = makeRng(opts.seed ?? 20260701);

  const trunkBaseX = 35;
  const trunkBaseZ = 42;

  // 1. Dry earthen & cobble bank (grounded strictly at y = 0, sloping down gently toward +X/+Z)
  for (let x = 8; x <= 78; x++) {
    for (let z = 12; z <= 74; z++) {
      const nx = (x - 36) / 31;
      const nz = (z - 42) / 27;
      const radial = nx * nx + nz * nz;
      const warp = Math.sin(x * 0.14 + z * 0.11) * 0.12 + Math.cos(x * 0.09 - z * 0.16) * 0.09;
      if (radial + warp > 1.0) continue;

      const edge = Math.max(0, 1 - (radial + warp));
      // Terraced dry bank higher on -X (inland) and stepping gently down toward +X (dry shore edge)
      const slope = Math.max(0, Math.min(1, 0.62 - (x - 34) * 0.014));
      const bump = Math.sin(x * 0.25) * Math.cos(z * 0.22) * 1.1;
      const mound = Math.exp(-((x - trunkBaseX) ** 2 + (z - trunkBaseZ) ** 2) / 140) * 4.5;
      const h = Math.max(1, Math.round(edge * (5.2 + slope * 4.2) + mound + bump * edge));

      for (let y = 0; y <= Math.min(12, h); y++) {
        const isLowerEdge = x > 50 && y <= 2 && hash3(x, y, z, 511) > 0.45;
        if (isLowerEdge) {
          g.set(x, y, z, SAND_TONES[Math.floor(hash3(x, y, z, 523) * SAND_TONES.length)], 'sand');
        } else {
          g.set(x, y, z, pickSoilColor(x, y, z, y / Math.max(1, h)), 'soil');
        }
      }
    }
  }

  // Embedded river cobbles & bank boulders (strictly 'stone')
  const cobbles = [
    [26, 4, 48, 4.8, 3.2, 4.0],
    [44, 3, 52, 5.2, 3.0, 3.8],
    [47, 2, 33, 4.2, 2.7, 3.5],
    [23, 5, 34, 4.5, 3.5, 3.6],
    [54, 2, 44, 3.8, 2.2, 3.2],
    [34, 3, 56, 3.4, 2.3, 3.0],
    [38, 4, 28, 3.8, 2.5, 3.1],
    [60, 1, 39, 3.0, 1.9, 2.6],
    [18, 3, 42, 3.2, 2.4, 2.8],
  ];
  for (const [cx, cy, cz, rx, ry, rz] of cobbles) {
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
          const d = (dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2;
          const jitter = (hash3(cx + dx, cy + dy, cz + dz, 613) - 0.5) * 0.22;
          if (d + jitter <= 1.0) {
            const x = Math.round(cx + dx);
            const y = Math.max(0, Math.round(cy + dy));
            const z = Math.round(cz + dz);
            if (g.inBounds(x, y, z)) {
              const topBias = dy / ry * 0.28;
              g.set(x, y, z, pickStoneColor(x, y, z, topBias), 'stone');
            }
          }
        }
      }
    }
  }

  // Ground anchor slab under bank center so y = 0 is fully rock-solid
  for (let x = 22; x <= 56; x++) {
    for (let z = 26; z <= 58; z++) {
      if (!g.isSolid(x, 0, z)) {
        const d = ((x - 38) / 18) ** 2 + ((z - 42) / 17) ** 2;
        if (d <= 0.92) {
          g.set(x, 0, z, pickSoilColor(x, 0, z, 0.1), 'soil');
        }
      }
    }
  }

  // 2. Dramatic exposed twisted root buttresses arching over the dry bank & cobbles
  const rootDefs = [
    [[34, 15, 41], [27, 11, 37], [21, 7, 32], [17, 2, 29], [16, 0, 28]],
    [[35, 16, 44], [29, 12, 48], [24, 8, 52], [20, 3, 55], [19, 0, 56]],
    [[37, 15, 45], [38, 10, 51], [41, 6, 56], [43, 2, 58], [44, 0, 59]],
    [[38, 16, 41], [45, 12, 36], [51, 7, 32], [55, 2, 30], [56, 0, 29]],
    [[39, 17, 43], [46, 12, 45], [52, 7, 48], [58, 2, 50], [60, 0, 50]],
    [[33, 17, 43], [26, 13, 43], [19, 7, 44], [15, 2, 45], [14, 0, 45]],
    [[36, 14, 39], [35, 9, 32], [36, 5, 26], [37, 1, 22], [37, 0, 22]],
  ];
  for (const pts of rootDefs) {
    drawTaperedBranch(g, pts, 2.9, 1.0, pickBarkColor, 'timber', 32);
    // Secondary root claw anchoring deeper into bank
    const mid = pts[2];
    const end = pts[3];
    const spur = [
      [mid[0], mid[1], mid[2]],
      [mid[0] + (end[0] - mid[0]) * 0.6 + (rng() - 0.5) * 4, Math.max(2, mid[1] - 3), mid[2] + (end[2] - mid[2]) * 0.6 + (rng() - 0.5) * 4],
      [mid[0] + (end[0] - mid[0]) * 0.8 + (rng() - 0.5) * 5, 0, mid[2] + (end[2] - mid[2]) * 0.8 + (rng() - 0.5) * 5],
    ];
    drawTaperedBranch(g, spur, 1.5, 0.7, pickBarkColor, 'timber', 18);
  }

  // 3. Gnarled leaning riparian willow trunk (S-curve lean toward +X)
  const trunkPts = [
    [35, 6, 42],
    [35, 16, 42],
    [38, 28, 41],
    [43, 40, 43],
    [47, 52, 42],
    [49, 62, 41],
  ];
  drawTaperedBranch(g, trunkPts, 5.2, 2.9, pickBarkColor, 'timber', 48);

  // Trunk hollow/burl & one broken stub showing concentric endgrain
  g.ellipsoid(39, 25, 44, 3.2, 3.5, 2.4, (x, y, z) => pickBarkColor(x, y, z, -0.05), 'timber');
  const stubPts = [
    [41, 34, 41],
    [37, 36, 36],
    [34, 37, 32],
  ];
  drawTaperedBranch(g, stubPts, 2.1, 1.4, pickBarkColor, 'timber', 14);
  // Endgrain cap on broken stub tip
  const endRing = [0x9e8260, 0x876b4b, 0xb09370, 0x6f5539];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const idx = (Math.abs(dx) + Math.abs(dy)) % endRing.length;
      g.set(34 + dx, 37 + dy, 32, endRing[idx], 'endgrain');
    }
  }

  // 4. Primary arching boughs & secondary weeping whips
  const boughDefs = [
    // Reaching high and far over the dry shore (+X)
    { pts: [[48, 56, 42], [58, 66, 44], [69, 67, 46], [76, 59, 47]], r0: 2.5, r1: 0.9 },
    // Sweeping back-left (-X, +Z) for broad balanced crown
    { pts: [[46, 54, 43], [36, 65, 50], [26, 66, 57], [19, 57, 61]], r0: 2.3, r1: 0.85 },
    // Sweeping front-right (+X, -Z)
    { pts: [[47, 52, 41], [55, 62, 31], [64, 62, 23], [70, 54, 19]], r0: 2.2, r1: 0.8 },
    // Sweeping rear-left (-X, -Z)
    { pts: [[44, 50, 40], [33, 61, 32], [23, 62, 26], [17, 53, 22]], r0: 2.1, r1: 0.8 },
    // High central arching crown leader
    { pts: [[49, 60, 41], [52, 74, 41], [57, 80, 43], [62, 74, 45]], r0: 2.2, r1: 0.75 },
    // Lower leaning side limb (+X, +Z) framing the trunk
    { pts: [[44, 42, 44], [52, 49, 55], [60, 48, 63], [65, 41, 67]], r0: 1.8, r1: 0.7 },
    // Counter-balance lower limb (-X)
    { pts: [[41, 44, 42], [30, 51, 41], [21, 51, 40], [15, 44, 39]], r0: 1.7, r1: 0.65 },
  ];

  const foliageAnchors = [];

  for (const b of boughDefs) {
    const samples = drawTaperedBranch(g, b.pts, b.r0, b.r1, pickBarkColor, 'timber', 32);
    // Spawn upper canopy pads and curtain anchors along outer 70% of each bough
    for (let i = 10; i < samples.length; i += 2) {
      const [sx, sy, sz] = samples[i];
      const frac = i / samples.length;
      if (i % 4 === 0) {
        foliageAnchors.push([Math.round(sx), Math.round(sy), Math.round(sz), frac]);
      }
      // Subtle airy leaf cushion hugging the upper branch arch
      const crx = 2.6 + frac * 1.8 + rng() * 1.1;
      const cry = 1.9 + frac * 0.9 + rng() * 0.7;
      const crz = 2.6 + frac * 1.8 + rng() * 1.1;
      for (let dx = -Math.ceil(crx); dx <= Math.ceil(crx); dx++) {
        for (let dy = -Math.ceil(cry); dy <= Math.ceil(cry); dy++) {
          for (let dz = -Math.ceil(crz); dz <= Math.ceil(crz); dz++) {
            const d = (dx / crx) ** 2 + (dy / cry) ** 2 + (dz / crz) ** 2;
            const x = Math.round(sx + dx);
            const y = Math.round(sy + dy + 1);
            const z = Math.round(sz + dz);
            const n = hash3(x, y, z, 719);
            if (d <= 0.95 && (d < 0.45 || n > 0.32) && g.inBounds(x, y, z) && !g.isSolid(x, y, z)) {
              const lightBias = (dy / cry) * 0.25 + (y - 52) / 55 * 0.25;
              g.set(x, y, z, pickFoliageColor(x, y, z, lightBias), 'foliage');
            }
          }
        }
      }
    }

    // Secondary whip forks for fuller organic branching
    const mid = b.pts[1];
    const sideDirX = (rng() - 0.5) * 14;
    const sideDirZ = (rng() - 0.5) * 14;
    const whipPts = [
      [mid[0], mid[1], mid[2]],
      [mid[0] + sideDirX * 0.6, mid[1] + 5 + rng() * 3, mid[2] + sideDirZ * 0.6],
      [mid[0] + sideDirX, mid[1] + 2 + rng() * 3, mid[2] + sideDirZ],
    ];
    const wSamples = drawTaperedBranch(g, whipPts, 1.3, 0.55, pickBarkColor, 'timber', 16);
    for (let i = 6; i < wSamples.length; i += 3) {
      const [wx, wy, wz] = wSamples[i];
      foliageAnchors.push([Math.round(wx), Math.round(wy), Math.round(wz), 0.75]);
    }
  }

  // 5. Curtains of slender trailing willow-leaf tendrils (100% 6-connected to anchors!)
  for (const [ax, ay, az, frac] of foliageAnchors) {
    const count = 2 + Math.floor(rng() * 3);
    for (let c = 0; c < count; c++) {
      const ox = Math.max(4, Math.min(GRID_W - 5, ax + Math.round((rng() - 0.5) * 4)));
      const oz = Math.max(4, Math.min(GRID_D - 5, az + Math.round((rng() - 0.5) * 4)));
      const startY = Math.min(GRID_H - 4, ay + Math.round((rng() - 0.3) * 2));
      // Bridge anchor horizontally/vertically to tendril top so it is guaranteed connected
      strand(g, [[ax, ay, az], [ox, startY, oz]], (x, y, z) => pickFoliageColor(x, y, z, 0.08), 0, 'foliage');

      const maxLen = Math.round(14 + frac * 18 + rng() * 11);
      const minFloorY = 14 + Math.round(rng() * 14);
      const len = Math.min(maxLen, Math.max(6, startY - minFloorY));

      let tx = ox;
      let tz = oz;
      const driftX = (rng() - 0.4) * 0.08;
      const driftZ = (rng() - 0.5) * 0.07;

      for (let step = 0; step <= len; step++) {
        const y = startY - step;
        if (y < 12) break;
        const nextX = Math.max(3, Math.min(GRID_W - 4, Math.round(ox + step * driftX + Math.sin(step * 0.25 + c) * 0.6)));
        const nextZ = Math.max(3, Math.min(GRID_D - 4, Math.round(oz + step * driftZ + Math.cos(step * 0.22 + ax) * 0.5)));
        const t = step / Math.max(1, len);
        const lightBias = (1 - t) * 0.22 + (y - 45) / 60 * 0.18 + (nextX > 48 ? 0.08 : -0.06);

        // Connect step strictly via strand (prevents diagonal disconnects)
        strand(g, [[tx, y + (step === 0 ? 0 : 1), tz], [nextX, y, nextZ]], (x, yy, z) => pickFoliageColor(x, yy, z, lightBias), 0, 'foliage');

        // Occasional delicate 1-voxel leaf tuft on upper/mid tendril
        if (step % 4 === 2 && t < 0.85 && g.inBounds(nextX + 1, y, nextZ)) {
          const sx = nextX + (rng() > 0.5 ? 1 : -1);
          if (g.inBounds(sx, y, nextZ) && !g.isSolid(sx, y, nextZ)) {
            g.set(sx, y, nextZ, pickFoliageColor(sx, y, nextZ, lightBias + 0.08), 'foliage');
          }
        }
        tx = nextX;
        tz = nextZ;
      }
    }
  }

  // 6. Bankside dry sedge tufts tucked around the exposed roots
  const sedgeTufts = [
    [29, 7, 46], [42, 6, 48], [46, 5, 38], [32, 6, 33], [52, 4, 46], [25, 6, 39],
  ];
  for (const [bx, by, bz] of sedgeTufts) {
    // Anchor down to nearest solid bank voxel
    let groundY = by;
    while (groundY > 1 && !g.isSolid(bx, groundY - 1, bz)) groundY--;
    for (let b = 0; b < 5; b++) {
      const ang = (b / 5) * Math.PI * 2 + rng() * 0.6;
      const h = 5 + Math.floor(rng() * 5);
      const r = 2 + Math.floor(rng() * 3);
      const mx = Math.round(bx + Math.cos(ang) * r * 0.5);
      const mz = Math.round(bz + Math.sin(ang) * r * 0.5);
      const ex = Math.round(bx + Math.cos(ang) * r);
      const ez = Math.round(bz + Math.sin(ang) * r);
      strand(
        g,
        [[bx, groundY, bz], [mx, groundY + Math.round(h * 0.65), mz], [ex, groundY + h - 1, ez]],
        (x, y, z) => pickFoliageColor(x, y, z, (y - groundY) * 0.05),
        0,
        'foliage'
      );
    }
  }

  // Prune any stray disconnected voxels before meshing
  g.pruneFloatingVoxels();

  return finish(entry.id, g, opts, {
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = {
  id: 'eco_can_wetland_willow_roots_dry_bank',
  name: 'Wetland Willow Roots Dry Bank',
  nameZh: '湿岸垂柳盘根木丛',
  category: 'flora',
  subGroup: 'riparian',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
