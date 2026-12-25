/**
 * @file src/content/packs/flora/eco_canopy_clusters/eco_can_broadleaf_edge_sapling_trio.js
 * Wave BLD-ECO-CANOPY-24 (Slice C01):
 * `eco_can_broadleaf_edge_sapling_trio` - 林缘阔叶幼树三株丛
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'eco_can_broadleaf_edge_sapling_trio';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.0625; // 16 voxels = 1.0 m
const DIM_X = 76;
const DIM_Y = 92;
const DIM_Z = 76;

const CX = 38;
const CZ = 38;

// Strictly canonical material keys only: timber, endgrain, foliage, soil, stone, sand, snow
const BARK_PALETTE = [
  0x3b2c20, // deep furrow umber
  0x4a3829, // dark warm bark
  0x594433, // mid oak brown
  0x6b5340, // weathered brown-grey
  0x7a6450, // pale sunlit bark
  0x524c3b, // moss-kissed olive bark
];

const ENDGRAIN_HEX = 0x8f7254;

// 14 distinct foliage tones (deep shadow -> mid woodland -> sunlit spring lime tips)
const FOLIAGE_PALETTE = [
  0x1d381e, // 0 deep canopy shadow
  0x244524, // 1 cool underside dark green
  0x2c5228, // 2 shaded interior leaf
  0x355e2c, // 3 deep woodland green
  0x3e6b31, // 4 rich oak mid-dark
  0x477535, // 5 balanced forest green
  0x52823a, // 6 fresh leaf mid-green
  0x5d8f3f, // 7 sunlit mid green
  0x699c44, // 8 bright woodland green
  0x76a84a, // 9 warm crown green
  0x84b54f, // 10 young shoot lime-green
  0x94c257, // 11 sunlit spring green
  0xa4cc62, // 12 golden-lime crown tip
  0x5a7038, // 13 olive shaded edge accent
];

// Leaf-litter soil and fallen leaf accents
const SOIL_PALETTE = [
  0x3b2a1c, // wet dark humus
  0x4a3624, // rich forest loam
  0x59422b, // dry topsoil
  0x684e34, // light woodland soil
  0x75593c, // warm earth crest
];

const LITTER_PALETTE = [
  0x7d4c27, // russet fallen leaf
  0x945d2c, // amber litter
  0x6e4222, // dark chestnut litter
  0x876233, // ochre dry leaf
];

const STONE_PALETTE = [
  0x5c5d58, // damp grey cobble
  0x73736b, // weathered limestone
  0x8a897e, // sunlit stone ridge
];

function hash3(x, y, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function barkColor(x, y, z, lightBias = 0) {
  const n = hash3(Math.floor(x / 1), Math.floor(y / 3), Math.floor(z / 1), 101);
  const moss = y < 14 && hash3(x, y, z, 211) > 0.68;
  if (moss) return BARK_PALETTE[5];
  const idx = Math.max(0, Math.min(4, Math.floor((n + lightBias * 0.25) * 5)));
  return BARK_PALETTE[idx];
}

function foliageColor(x, y, z, ny, distNorm, sunDir) {
  const patch = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 307);
  const micro = hash3(x, y, z, 409);
  if (ny < -0.25 && micro > 0.72) return FOLIAGE_PALETTE[13];
  const heightNorm = Math.max(0, Math.min(1, (y - 26) / 60));
  let score = 0.22 + ny * 0.34 + sunDir * 0.22 + heightNorm * 0.20 + distNorm * 0.14 + (patch - 0.5) * 0.22 + (micro - 0.5) * 0.08;
  score = Math.max(0, Math.min(0.999, score));
  const idx = Math.min(12, Math.floor(score * 13));
  return FOLIAGE_PALETTE[idx];
}

function addTaperedLimb(g, points, rStart, rEnd) {
  let [lx, ly, lz] = points[0].map(Math.round);
  const segCount = points.length - 1;

  function stampAt(px, py, pz, r) {
    if (r <= 0.6) {
      if (g.inBounds(px, py, pz) && py >= 0) {
        g.set(px, py, pz, barkColor(px, py, pz, 0.25), 'timber');
      }
      return;
    }
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        for (let dx = -ri; dx <= ri; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= r * r + 0.18) {
            const ix = px + dx;
            const iy = py + dy;
            const iz = pz + dz;
            if (g.inBounds(ix, iy, iz) && iy >= 0) {
              const lb = (dx * 0.45 + dz * 0.35 + dy * 0.2) / Math.max(1, r);
              g.set(ix, iy, iz, barkColor(ix, iy, iz, lb), 'timber');
            }
          }
        }
      }
    }
  }

  stampAt(lx, ly, lz, rStart);
  for (let s = 0; s < segCount; s += 1) {
    const [tx, ty, tz] = points[s + 1];
    const X = lx, Y = ly, Z = lz;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(tx - X), Math.abs(ty - Y), Math.abs(tz - Z))));
    const t0 = s / segCount;
    const t1 = (s + 1) / segCount;
    for (let i = 1; i <= n; i += 1) {
      const f = i / n;
      const r = rStart + (rEnd - rStart) * (t0 + (t1 - t0) * f);
      lx = Math.round(X + (tx - X) * f);
      stampAt(lx, ly, lz, r);
      ly = Math.round(Y + (ty - Y) * f);
      stampAt(lx, ly, lz, r);
      lz = Math.round(Z + (tz - Z) * f);
      stampAt(lx, ly, lz, r);
    }
  }
}

// Flattened, serrated, slightly arching broadleaf spray (zero lollipop spheres!)
function addLeafSpray(g, cx, cy, cz, rx, ry, rz, yaw, tilt, seed) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const maxR = Math.ceil(Math.max(rx, rz) + 2);
  const maxY = Math.ceil(ry + 3);
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const icz = Math.round(cz);

  for (let dy = -maxY; dy <= maxY; dy += 1) {
    for (let dz = -maxR; dz <= maxR; dz += 1) {
      for (let dx = -maxR; dx <= maxR; dx += 1) {
        const x = icx + dx;
        const y = icy + dy;
        const z = icz + dz;
        if (!g.inBounds(x, y, z) || y < 6) continue;

        // Rotate into spray-local frame
        const lx = dx * cosY - dz * sinY;
        const lz = dx * sinY + dz * cosY;
        // Gentle outward droop & arch
        const radial = Math.hypot(lx / Math.max(1, rx), lz / Math.max(1, rz));
        const droop = -radial * radial * (0.9 + Math.abs(tilt) * 1.1) + tilt * (lx / Math.max(1, rx));
        const ly = dy - droop;

        const nx = lx / Math.max(1, rx);
        const ny = ly / Math.max(0.8, ry);
        const nz = lz / Math.max(1, rz);
        const d2 = nx * nx + ny * ny + nz * nz;

        // Serrated leaf-edge lobes for airy organic silhouette
        const lobe =
          Math.sin(Math.atan2(lz, lx) * 5 + seed * 1.7) * 0.22 +
          Math.cos(lx * 0.65 - lz * 0.55 + seed) * 0.14;
        const edgeNoise = (hash3(x, y, z, seed + 19) - 0.5) * 0.18;

        if (d2 <= 0.94 + lobe + edgeNoise) {
          // Leave subtle inner sky-gaps near outer margins while keeping center solidly connected
          if (d2 > 0.74 && hash3(x, y, z, seed + 53) > 0.80) continue;
          const sunDir = (dx * 0.55 + dz * 0.45) / Math.max(1, maxR);
          const col = foliageColor(x, y, z, ny, Math.min(1, radial), sunDir);
          g.set(x, y, z, col, 'foliage');
        }
      }
    }
  }
}

function buildForestEdgeMound(g) {
  for (let z = 6; z < DIM_Z - 6; z += 1) {
    for (let x = 6; x < DIM_X - 6; x += 1) {
      const dx = (x - CX) / 26;
      const dz = (z - CZ) / 24;
      const r2 = dx * dx + dz * dz;
      const wobble = Math.sin(x * 0.22 + z * 0.17) * 0.12 + Math.cos(z * 0.26 - x * 0.13) * 0.10;
      if (r2 > 1.0 + wobble) continue;

      const falloff = Math.max(0, 1.0 - r2 / (1.0 + wobble));
      const h = Math.max(1, Math.round(falloff * 3.8 + (hash3(x, 0, z, 11) > 0.7 ? 1 : 0)));
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const n = hash3(x, y, z, 47);
          if (n > 0.80) {
            // Fallen leaf litter flecks
            const lIdx = Math.floor(hash3(x, y, z, 59) * LITTER_PALETTE.length);
            g.set(x, y, z, LITTER_PALETTE[lIdx], 'foliage');
          } else if (n > 0.62) {
            // Scattered forest edge moss / grass surface
            const gIdx = n > 0.71 ? 3 : 2;
            g.set(x, y, z, FOLIAGE_PALETTE[gIdx], 'foliage');
          } else {
            const sIdx = Math.floor(hash3(x, y, z, 71) * SOIL_PALETTE.length);
            g.set(x, y, z, SOIL_PALETTE[sIdx], 'soil');
          }
        } else {
          const sIdx = Math.min(2, Math.floor(hash3(x, y, z, 83) * 3));
          g.set(x, y, z, SOIL_PALETTE[sIdx], 'soil');
        }
      }
    }
  }

  // Weathered cobble stones nestled into the leaf-litter bank
  const rocks = [
    [CX - 13, 2, CZ + 9, 3.2, 2.2, 2.6],
    [CX + 14, 2, CZ - 6, 3.0, 2.0, 2.4],
    [CX - 3, 2, CZ - 14, 2.5, 1.8, 2.2],
  ];
  for (const [rx, ry, rz, sx, sy, sz] of rocks) {
    g.ellipsoid(rx, ry, rz, sx, sy, sz, (x, y, z) => {
      const idx = Math.min(STONE_PALETTE.length - 1, Math.floor((y - ry + sy) / (sy * 2) * 3));
      return STONE_PALETTE[Math.max(0, idx)];
    }, 'stone');
  }

  // Small forest-edge understory fern/grass tufts around the sapling bases
  const tufts = [
    [CX - 10, 3, CZ + 5, 4], [CX + 9, 3, CZ + 11, 5], [CX - 14, 2, CZ - 4, 4],
    [CX + 16, 2, CZ + 2, 4], [CX + 1, 3, CZ + 13, 4], [CX - 7, 3, CZ - 10, 4],
  ];
  for (let i = 0; i < tufts.length; i += 1) {
    const [tx, ty, tz, h] = tufts[i];
    for (let b = 0; b < 5; b += 1) {
      const ang = (b / 5) * Math.PI * 2 + i * 0.7;
      const tipX = Math.round(tx + Math.cos(ang) * 3.5);
      const tipZ = Math.round(tz + Math.sin(ang) * 3.5);
      strand(g, [
        [tx, Math.max(0, ty - 2), tz],
        [Math.round(tx + Math.cos(ang) * 1.6), ty + Math.round(h * 0.65), Math.round(tz + Math.sin(ang) * 1.6)],
        [tipX, ty + h - 1, tipZ],
      ], FOLIAGE_PALETTE[b % 2 === 0 ? 5 : 8], 0, 'foliage');
    }
  }
}

function buildSapling(g, cfg) {
  const { baseX, baseZ, height, leanX, leanZ, baseR, seed, sprays, forks } = cfg;

  // Exposed flaring surface roots gripping down into y = 0
  const rootCount = cfg.rootCount || 4;
  for (let i = 0; i < rootCount; i += 1) {
    const ang = (i / rootCount) * Math.PI * 2 + seed * 0.37;
    const reach = baseR * 2.7 + (i % 2) * 2.2;
    addTaperedLimb(g, [
      [baseX + Math.cos(ang) * (baseR * 0.4), 9, baseZ + Math.sin(ang) * (baseR * 0.4)],
      [baseX + Math.cos(ang) * (reach * 0.48), 5, baseZ + Math.sin(ang) * (reach * 0.48)],
      [baseX + Math.cos(ang) * (reach * 0.85), 2, baseZ + Math.sin(ang) * (reach * 0.85)],
      [baseX + Math.cos(ang) * reach, 0, baseZ + Math.sin(ang) * reach],
    ], Math.max(1.2, baseR * 0.72), 0.7);
  }

  // Root-collar core firmly planted to y = 0
  addTaperedLimb(g, [
    [baseX, 0, baseZ],
    [baseX + leanX, Math.round(height * 0.90), baseZ + leanZ],
  ], baseR, 0.75);

  // Forked ascending secondary limbs & twigs anchored directly on trunk centerline
  for (let i = 0; i < forks.length; i += 1) {
    const f = forks[i];
    const y0 = f.pts[0][1];
    const frac = Math.max(0, Math.min(1, y0 / Math.max(1, Math.round(height * 0.90))));
    const anchor = [
      Math.round(baseX + leanX * frac),
      y0,
      Math.round(baseZ + leanZ * frac),
    ];
    addTaperedLimb(g, [anchor, ...f.pts], f.r0, f.r1);
    const tip = f.pts[f.pts.length - 1];
    if (f.twigPts) {
      addTaperedLimb(g, f.twigPts, Math.max(0.7, f.r1 * 0.9), 0.55);
    }
    // Slight exposed endgrain knot ring near major fork bases for craft depth
    if (i === 0 && f.pts.length > 1) {
      g.set(anchor[0], anchor[1] + 1, anchor[2], ENDGRAIN_HEX, 'endgrain');
    }
    if (tip) {
      // Branch-tip spray directly overlapping the terminal wood voxel
      addLeafSpray(
        g,
        tip[0],
        tip[1] + 1,
        tip[2],
        f.sprayRx || 8,
        f.sprayRy || 3.8,
        f.sprayRz || 7.5,
        f.yaw || i * 1.1,
        f.tilt || 0.2,
        seed + i * 29,
      );
    }
  }

  // Additional layered mid-canopy and crown sprays attached to branches
  for (let i = 0; i < sprays.length; i += 1) {
    const sp = sprays[i];
    addLeafSpray(g, sp.x, sp.y, sp.z, sp.rx, sp.ry, sp.rz, sp.yaw, sp.tilt, seed + 100 + i * 31);
  }
}

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  buildForestEdgeMound(g);

  // Sapling A: Tallest hero broadleaf (~5.0m / y=80)
  buildSapling(g, {
    baseX: CX - 4,
    baseZ: CZ - 3,
    height: 76,
    leanX: -3,
    leanZ: -4,
    baseR: 2.35,
    rootCount: 5,
    seed: 13,
    forks: [
      {
        pts: [[CX - 5, 34, CZ - 4], [CX - 11, 46, CZ - 9], [CX - 16, 56, CZ - 12]],
        r0: 1.5, r1: 0.75, sprayRx: 9.5, sprayRy: 3.4, sprayRz: 8.5, yaw: 0.4, tilt: 0.25,
        twigPts: [[CX - 11, 46, CZ - 9], [CX - 14, 51, CZ - 2]],
      },
      {
        pts: [[CX - 5, 39, CZ - 4], [CX + 3, 52, CZ - 10], [CX + 8, 61, CZ - 14]],
        r0: 1.4, r1: 0.7, sprayRx: 9, sprayRy: 3.3, sprayRz: 8, yaw: 1.7, tilt: -0.2,
      },
      {
        pts: [[CX - 6, 48, CZ - 5], [CX - 12, 62, CZ - 1], [CX - 15, 70, CZ + 2]],
        r0: 1.25, r1: 0.65, sprayRx: 9.5, sprayRy: 3.5, sprayRz: 8.5, yaw: 2.3, tilt: 0.2,
      },
      {
        pts: [[CX - 6, 54, CZ - 6], [CX - 2, 68, CZ - 6], [CX + 2, 76, CZ - 4]],
        r0: 1.15, r1: 0.6, sprayRx: 9, sprayRy: 3.6, sprayRz: 8.5, yaw: 0.9, tilt: -0.15,
      },
      {
        pts: [[CX - 7, 66, CZ - 7], [CX - 8, 76, CZ - 9], [CX - 9, 82, CZ - 8]],
        r0: 0.95, r1: 0.55, sprayRx: 10, sprayRy: 3.6, sprayRz: 9, yaw: 1.2, tilt: 0.12,
      },
    ],
    sprays: [
      { x: CX - 13, y: 52, z: CZ - 2, rx: 7.5, ry: 2.9, rz: 6.5, yaw: 0.6, tilt: 0.2 },
      { x: CX - 4, y: 69, z: CZ - 11, rx: 8.5, ry: 3.2, rz: 7.5, yaw: 2.0, tilt: -0.2 },
      { x: CX - 11, y: 74, z: CZ - 4, rx: 8.0, ry: 3.1, rz: 7.0, yaw: 0.2, tilt: 0.18 },
    ],
  });

  // Sapling B: Mid-height leaning broadleaf (~4.0m / y=64)
  buildSapling(g, {
    baseX: CX + 9,
    baseZ: CZ + 4,
    height: 58,
    leanX: 6,
    leanZ: 4,
    baseR: 1.85,
    rootCount: 4,
    seed: 29,
    forks: [
      {
        pts: [[CX + 11, 25, CZ + 5], [CX + 18, 36, CZ + 2], [CX + 23, 44, CZ - 1]],
        r0: 1.2, r1: 0.65, sprayRx: 8.5, sprayRy: 3.1, sprayRz: 7.5, yaw: 0.5, tilt: 0.2,
      },
      {
        pts: [[CX + 12, 31, CZ + 6], [CX + 12, 43, CZ + 13], [CX + 11, 51, CZ + 17]],
        r0: 1.1, r1: 0.6, sprayRx: 8.0, sprayRy: 3.0, sprayRz: 7.5, yaw: 1.5, tilt: -0.2,
      },
      {
        pts: [[CX + 13, 39, CZ + 7], [CX + 19, 50, CZ + 11], [CX + 22, 57, CZ + 12]],
        r0: 1.0, r1: 0.55, sprayRx: 8.5, sprayRy: 3.2, sprayRz: 8.0, yaw: 2.6, tilt: 0.18,
      },
      {
        pts: [[CX + 15, 48, CZ + 8], [CX + 14, 57, CZ + 6], [CX + 13, 62, CZ + 5]],
        r0: 0.85, r1: 0.5, sprayRx: 9.0, sprayRy: 3.2, sprayRz: 8.0, yaw: 0.9, tilt: -0.1,
      },
    ],
    sprays: [
      { x: CX + 17, y: 47, z: CZ + 6, rx: 7.5, ry: 2.8, rz: 6.5, yaw: 1.1, tilt: 0.15 },
    ],
  });

  // Sapling C: Slender youngest sapling (~2.9m / y=46)
  buildSapling(g, {
    baseX: CX - 8,
    baseZ: CZ + 10,
    height: 41,
    leanX: -5,
    leanZ: 5,
    baseR: 1.35,
    rootCount: 3,
    seed: 53,
    forks: [
      {
        pts: [[CX - 10, 20, CZ + 12], [CX - 17, 29, CZ + 14], [CX - 21, 35, CZ + 15]],
        r0: 0.95, r1: 0.55, sprayRx: 7.0, sprayRy: 2.7, sprayRz: 6.5, yaw: 0.7, tilt: 0.25,
      },
      {
        pts: [[CX - 11, 26, CZ + 13], [CX - 9, 36, CZ + 19], [CX - 8, 42, CZ + 22]],
        r0: 0.85, r1: 0.5, sprayRx: 7.5, sprayRy: 2.8, sprayRz: 6.5, yaw: 2.1, tilt: -0.2,
      },
      {
        pts: [[CX - 12, 33, CZ + 14], [CX - 14, 41, CZ + 15], [CX - 15, 45, CZ + 14]],
        r0: 0.75, r1: 0.5, sprayRx: 7.8, sprayRy: 2.9, sprayRz: 7.0, yaw: 1.2, tilt: 0.15,
      },
    ],
    sprays: [
      { x: CX - 13, y: 37, z: CZ + 17, rx: 6.5, ry: 2.5, rz: 5.5, yaw: 0.3, tilt: 0.12 },
    ],
  });

  // Guarantee zero floating leaf clusters or stray voxels
  g.pruneFloatingVoxels();

  return finish(ITEM_ID, g, opts, {
    category: 'flora',
    subGroup: 'forest_edge',
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = {
  id: ITEM_ID,
  name: 'Broadleaf Edge Sapling Trio',
  nameZh: '林缘阔叶幼树三株丛',
  category: 'flora',
  subGroup: 'forest_edge',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
