/**
 * @file src/content/packs/flora/eco_canopy_clusters/eco_can_coastal_sea_buckthorn_windbent.js
 * Eco-Canopy Cluster: Wind-Bent Thorny Coastal Sea Buckthorn Shrub on a Sandy/Pebbly Mound.
 * Strictly dryShell: true, zero static water, canonical material keys only.
 */

import { grid, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.0625;
const GRID_W = 58;
const GRID_H = 42;
const GRID_D = 48;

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

function hash3(x, y, z, seed = 89) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// 14-tone silvery-olive sea buckthorn foliage palette (Hippophae rhamnoides)
const SILVERY_OLIVE_TONES = [
  0x3b4938, 0x455440, 0x4f5f48, 0x596a50,
  0x647558, 0x6f8061, 0x7b8c6b, 0x869776,
  0x92a382, 0x9eaf8e, 0xaabaa0, 0xb4c2a8,
  0x5e715b, 0x788c74,
];

// Bright orange berry cluster tones (canonical material: 'foliage')
const BERRY_TONES = [
  0xd45a11, 0xe26a15, 0xed7c1c, 0xf58e26,
  0xf8a035, 0xc94f0e,
];

// Wind-bleached gnarled coastal bark
const BARK_TONES = [
  0x3c342e, 0x494038, 0x564c42, 0x64584c,
  0x726558, 0x807264, 0x615950, 0x70675d,
];

// Coastal dune sand palette
const SAND_TONES = [
  0xb9a37d, 0xc5af89, 0xd0bc97, 0xab9570,
  0x9f8a66, 0xd9c6a3,
];

// Weathered coastal stones
const STONE_TONES = [
  0x686964, 0x767771, 0x84857e, 0x92928a,
  0x747068, 0x5d5e59,
];

// Root-pocket humus soil
const SOIL_TONES = [0x4c3d2f, 0x594837, 0x655340, 0x443629];

function pickSilveryOlive(x, y, z, lightBias = 0) {
  const n = hash3(x, y, z, 157);
  const s = Math.max(0, Math.min(1, 0.44 + lightBias + (n - 0.5) * 0.34));
  return SILVERY_OLIVE_TONES[Math.min(SILVERY_OLIVE_TONES.length - 1, Math.floor(s * SILVERY_OLIVE_TONES.length))];
}

function pickBerry(x, y, z, shadeBias = 0) {
  const n = hash3(x, y, z, 263);
  const s = Math.max(0, Math.min(1, 0.45 + shadeBias + (n - 0.5) * 0.45));
  return BERRY_TONES[Math.min(BERRY_TONES.length - 1, Math.floor(s * BERRY_TONES.length))];
}

function pickBark(x, y, z, ridgeBias = 0) {
  const n = hash3(x, y, z, 379);
  const s = Math.max(0, Math.min(1, 0.45 + ridgeBias + (n - 0.5) * 0.28));
  return BARK_TONES[Math.min(BARK_TONES.length - 1, Math.floor(s * BARK_TONES.length))];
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

function drawBranch(g, pts, r0, r1, matKey = 'timber', steps = 26) {
  const samples = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = evalCatmullRom(pts, t);
    const r = r0 + (r1 - r0) * t;
    samples.push([p[0], p[1], p[2], r]);
  }
  for (let i = 0; i < samples.length; i++) {
    const [cx, cy, cz, r] = samples[i];
    const rx = Math.ceil(r);
    for (let dx = -rx; dx <= rx; dx++) {
      for (let dy = -rx; dy <= rx; dy++) {
        for (let dz = -rx; dz <= rx; dz++) {
          if (Math.hypot(dx, dy, dz) <= r + 0.3) {
            const x = Math.round(cx + dx);
            const y = Math.round(cy + dy);
            const z = Math.round(cz + dz);
            if (g.inBounds(x, y, z)) {
              g.set(x, y, z, pickBark(x, y, z, dy * 0.08), matKey);
            }
          }
        }
      }
    }
    if (i > 0) {
      const prev = samples[i - 1];
      strand(g, [[prev[0], prev[1], prev[2]], [cx, cy, cz]], (x, y, z) => pickBark(x, y, z, 0.04), 0, matKey);
    }
  }
  return samples;
}

export function build(opts = {}) {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  const rng = makeRng(opts.seed ?? 20260703);

  // 1. Wind-sculpted sandy & pebbly coastal dune mound grounded strictly at y = 0
  for (let x = 5; x <= 51; x++) {
    for (let z = 7; z <= 41; z++) {
      const dx = (x - 26) / 21;
      const dz = (z - 24) / 15.5;
      const d = dx * dx + dz * dz;
      const warp = Math.sin(x * 0.19 + z * 0.14) * 0.13 + Math.cos(x * 0.11 - z * 0.21) * 0.1;
      if (d + warp > 1.0) continue;

      const edge = Math.max(0, 1 - (d + warp));
      // Slight windward steep edge on -X, gentler leeward tail on +X
      const skew = Math.exp(-((x - 19) ** 2 + (z - 24) ** 2) / 130) * 4.2;
      const ripple = Math.sin(x * 0.42 + z * 0.12) * 0.65;
      const h = Math.max(1, Math.round(edge * 4.8 + skew + ripple * edge));

      for (let y = 0; y <= Math.min(9, h); y++) {
        // Dark humus soil pocket tucked directly beneath the shrub root collar
        const inPocket = y >= h - 1 && Math.hypot(x - 18, z - 24) < 5.5;
        if (inPocket) {
          g.set(x, y, z, SOIL_TONES[Math.floor(hash3(x, y, z, 401) * SOIL_TONES.length)], 'soil');
        } else {
          const sIdx = Math.min(SAND_TONES.length - 1, Math.floor((y / Math.max(1, h) * 0.55 + hash3(x, y, z, 419) * 0.45) * SAND_TONES.length));
          g.set(x, y, z, SAND_TONES[sIdx], 'sand');
        }
      }
    }
  }

  // Embedded weathered coastal stones
  const stones = [
    [13, 4, 21, 3.6, 2.8, 3.0],
    [17, 3, 30, 3.2, 2.2, 2.7],
    [25, 3, 16, 2.8, 2.0, 2.4],
    [33, 2, 29, 2.6, 1.8, 2.2],
    [11, 2, 27, 2.3, 1.6, 2.0],
    [39, 2, 21, 2.2, 1.5, 1.9],
  ];
  for (const [sx, sy, sz, rx, ry, rz] of stones) {
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
          if ((dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2 <= 1.0) {
            const x = sx + dx;
            const y = Math.max(0, sy + dy);
            const z = sz + dz;
            if (g.inBounds(x, y, z)) {
              g.set(x, y, z, STONE_TONES[Math.floor(hash3(x, y, z, 509) * STONE_TONES.length)], 'stone');
            }
          }
        }
      }
    }
  }

  function findSurfaceY(x, z) {
    for (let y = 12; y >= 0; y--) {
      if (g.isSolid(x, y, z)) return y;
    }
    return 0;
  }

  // 2. Exposed anchor roots gripping coastal mound & stones
  const roots = [
    [[17, 10, 23], [13, 7, 21], [10, 3, 20], [9, 0, 20]],
    [[17, 9, 25], [15, 6, 29], [14, 2, 32], [14, 0, 32]],
    [[19, 10, 22], [22, 6, 18], [24, 2, 15], [24, 0, 15]],
  ];
  for (const rPts of roots) {
    drawBranch(g, rPts, 1.6, 0.7, 'timber', 16);
  }

  // 3. Wind-bent gnarled multi-stem shrub skeleton (strongly leaning leeward +X)
  const stems = [
    // Primary wind-swept central leader
    { pts: [[18, 6, 24], [22, 13, 24], [29, 20, 25], [38, 25, 25], [47, 26, 24]], r0: 2.3, r1: 0.75 },
    // North-side arching leeward arm
    { pts: [[18, 7, 23], [22, 12, 18], [30, 17, 15], [39, 20, 14], [46, 21, 15]], r0: 1.9, r1: 0.65 },
    // South-side arching leeward arm
    { pts: [[19, 7, 25], [23, 12, 30], [31, 16, 33], [40, 19, 34], [47, 19, 33]], r0: 1.9, r1: 0.65 },
    // Upper wind-sheared crest branch
    { pts: [[22, 14, 24], [27, 22, 23], [35, 28, 23], [43, 30, 24]], r0: 1.6, r1: 0.6 },
    // Low sweeping ground-hugger branch (+X leeward tail)
    { pts: [[20, 8, 24], [26, 10, 25], [35, 11, 26], [44, 12, 26]], r0: 1.5, r1: 0.6 },
  ];

  // One small broken windward stub showing endgrain
  drawBranch(g, [[20, 12, 23], [16, 14, 22], [14, 15, 21]], 1.2, 0.9, 'timber', 10);
  g.set(14, 15, 21, 0x9b8569, 'endgrain');
  g.set(14, 16, 21, 0x857056, 'endgrain');

  const padAnchors = [];
  for (const s of stems) {
    const samples = drawBranch(g, s.pts, s.r0, s.r1, 'timber', 28);
    // Add crisp thorny woody spurs along mid-stem
    for (let i = 6; i < samples.length - 3; i += 4) {
      const [bx, by, bz] = samples[i];
      if (rng() > 0.35) {
        const tx = Math.round(bx + (rng() > 0.5 ? 2 : 1));
        const ty = Math.round(by + (rng() > 0.4 ? 1 : -1));
        const tz = Math.round(bz + (rng() > 0.5 ? 2 : -2));
        strand(g, [[bx, by, bz], [tx, ty, tz]], (x, y, z) => pickBark(x, y, z, 0.14), 0, 'timber');
      }
      padAnchors.push([Math.round(bx), Math.round(by), Math.round(bz), i / samples.length]);
    }
    // End tip anchor
    const tip = samples[samples.length - 1];
    padAnchors.push([Math.round(tip[0]), Math.round(tip[1]), Math.round(tip[2]), 1.0]);
  }

  // 4. Wind-sheared silvery-olive foliage pads & bright orange sea-buckthorn berry clusters
  for (const [ax, ay, az, frac] of padAnchors) {
    // Wind-flattened elliptical pads swept strictly leeward (+X)
    const rx = 3.2 + frac * 1.9 + rng() * 1.0;
    const ry = 1.6 + frac * 0.7 + rng() * 0.5;
    const rz = 2.6 + frac * 1.4 + rng() * 0.9;
    const ox = Math.min(GRID_W - 6, Math.round(ax + 1.2));
    const oy = Math.min(GRID_H - 5, Math.round(ay + 1.0));
    const oz = az;

    // Guarantee bridge connection from branch anchor into pad center
    strand(g, [[ax, ay, az], [ox, oy, oz]], (x, y, z) => pickSilveryOlive(x, y, z, 0.0), 0, 'foliage');

    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
          // Slightly flatter on top to emulate coastal wind-shear
          const effDy = dy > 0 ? dy * 1.35 : dy * 0.9;
          const d = (dx / rx) ** 2 + (effDy / ry) ** 2 + (dz / rz) ** 2;
          const x = ox + dx;
          const y = oy + dy;
          const z = oz + dz;
          const n = hash3(x, y, z, 631);
          if (d <= 0.96 && (d < 0.42 || n > 0.3) && g.inBounds(x, y, z) && !g.isSolid(x, y, z)) {
            const lightBias = (dy / ry) * 0.28 + (y - 18) / 30 * 0.2;
            g.set(x, y, z, pickSilveryOlive(x, y, z, lightBias), 'foliage');
          }
        }
      }
    }

    // Vibrant orange berry clusters nestled tightly around the woody stems & lower outer edges
    const berryClusters = 2 + Math.floor(rng() * 3);
    for (let c = 0; c < berryClusters; c++) {
      const bx = Math.max(2, Math.min(GRID_W - 3, ax + Math.round((rng() - 0.3) * 4)));
      const by = Math.max(5, Math.min(GRID_H - 3, ay + Math.round((rng() - 0.5) * 2)));
      const bz = Math.max(2, Math.min(GRID_D - 3, az + Math.round((rng() - 0.5) * 4)));
      // Connect berry stem to anchor so zero floating berries
      strand(g, [[ax, ay, az], [bx, by, bz]], (x, y, z) => pickBark(x, y, z, 0), 0, 'timber');

      const clusterSize = 3 + Math.floor(rng() * 4);
      let cx = bx;
      let cy = by;
      let cz = bz;
      for (let b = 0; b < clusterSize; b++) {
        if (g.inBounds(cx, cy, cz)) {
          g.set(cx, cy, cz, pickBerry(cx, cy, cz, b * 0.06), 'foliage');
        }
        const dir = Math.floor(rng() * 5);
        if (dir === 0 && cx + 1 < GRID_W - 2) cx++;
        else if (dir === 1 && cx - 1 > 2) cx--;
        else if (dir === 2 && cz + 1 < GRID_D - 2) cz++;
        else if (dir === 3 && cz - 1 > 2) cz--;
        else if (cy - 1 > 5) cy--;
      }
    }
  }

  // 5. Sparse leeward-leaning coastal beachgrass tufts around the sandy mound flanks
  const grassSpots = [
    [12, 16], [14, 34], [22, 12], [24, 36], [32, 13], [36, 34], [43, 19], [45, 29], [28, 38],
  ];
  for (const [gx, gz] of grassSpots) {
    const gy = findSurfaceY(gx, gz);
    if (gy <= 0) continue;
    for (let b = 0; b < 4; b++) {
      const h = 4 + Math.floor(rng() * 5);
      const lx = 3 + Math.floor(rng() * 4); // blown leeward (+X)
      const lz = Math.round((rng() - 0.5) * 3);
      const dry = rng() > 0.55;
      strand(
        g,
        [
          [gx, gy, gz],
          [gx + Math.round(lx * 0.5), gy + Math.round(h * 0.7), gz + Math.round(lz * 0.5)],
          [Math.min(GRID_W - 2, gx + lx), gy + h - 1, Math.max(2, Math.min(GRID_D - 2, gz + lz))],
        ],
        (x, y, z) => dry
          ? SAND_TONES[Math.floor(hash3(x, y, z, 751) * SAND_TONES.length)]
          : pickSilveryOlive(x, y, z, 0.12),
        0,
        dry ? 'sand' : 'foliage'
      );
    }
  }

  g.pruneFloatingVoxels();

  return finish(entry.id, g, opts, {
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = {
  id: 'eco_can_coastal_sea_buckthorn_windbent',
  name: 'Coastal Sea Buckthorn Windbent',
  nameZh: '海岸迎风沙棘矮灌木',
  category: 'flora',
  subGroup: 'coastal_flora',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
