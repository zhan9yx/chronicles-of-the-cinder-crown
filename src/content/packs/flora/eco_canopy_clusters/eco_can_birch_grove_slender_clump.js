/**
 * @file src/content/packs/flora/eco_canopy_clusters/eco_can_birch_grove_slender_clump.js
 * Wave BLD-ECO-CANOPY-24 (Slice C01):
 * `eco_can_birch_grove_slender_clump` - 细干白桦林缘树丛
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'eco_can_birch_grove_slender_clump';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.0625; // 16 voxels = 1.0 m
const DIM_X = 80;
const DIM_Y = 102;
const DIM_Z = 80;

const CX = 40;
const CZ = 40;

// Strictly canonical material keys only: timber, endgrain, foliage, soil, stone, sand, snow
const BIRCH_WHITE = [
  0xf2efe6, // sunlit papery ivory
  0xe8e3d8, // bright silver birch
  0xdcd6c8, // warm parchment bark
  0xcec7b8, // shaded pale bark
];

const BIRCH_DARK = [
  0x2b2724, // deep lenticel / basal fissure
  0x3f3934, // charcoal horizontal band
  0x575049, // weathered knot shadow
];

const ENDGRAIN_HEX = 0xc9b292;

// 14 distinct sunlit golden-green birch foliage tones
const FOLIAGE_PALETTE = [
  0x2a4522, // 0 deep canopy underside
  0x345428, // 1 cool shaded green
  0x3f632d, // 2 inner birch leaf
  0x4b7332, // 3 rich mid olive-green
  0x588237, // 4 fresh birch mid-green
  0x66913c, // 5 sunlit spring green
  0x76a141, // 6 bright yellow-green
  0x86b047, // 7 warm chartreuse birch
  0x96bd4d, // 8 sunlit lime-gold
  0xa8c753, // 9 golden-green canopy
  0xb9cf5a, // 10 bright gold-green tuft
  0xc9d663, // 11 peak sunlit yellow-gold
  0xd6d268, // 12 translucent warm tip
  0x6e823a, // 13 soft olive shadow accent
];

const SOIL_PALETTE = [
  0x453526,
  0x54412f,
  0x634d38,
  0x735b43,
];

const SAND_PALETTE = [
  0x9e8b6a,
  0xb09c79,
  0x8f7c5e,
];

const STONE_PALETTE = [
  0x6e706c,
  0x858780,
  0x9ea098,
];

function hash3(x, y, z, seed = 23) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function birchBarkColor(x, y, z, seed) {
  const baseNoise = hash3(x, Math.floor(y / 2), z, seed + 5);
  if (y < 7 + baseNoise * 4) {
    return baseNoise > 0.45 ? BIRCH_DARK[0] : BIRCH_DARK[1];
  }
  const bandKey = Math.floor(y / 2);
  const bandHit = hash3(bandKey, seed, 0, 97);
  const wrap = hash3(x, bandKey, z, seed + 31);
  if ((y % 4 === 0 && bandHit > 0.54 && wrap > 0.36) || (y % 7 === 2 && bandHit > 0.60 && wrap > 0.50)) {
    return wrap > 0.7 ? BIRCH_DARK[0] : BIRCH_DARK[1];
  }
  if (y % 11 === 5 && hash3(Math.floor(x / 2), y, Math.floor(z / 2), seed + 61) > 0.87) {
    return BIRCH_DARK[2];
  }
  const wIdx = Math.min(BIRCH_WHITE.length - 1, Math.floor(hash3(x, Math.floor(y / 3), z, seed + 13) * BIRCH_WHITE.length));
  return BIRCH_WHITE[wIdx];
}

function birchFoliageColor(x, y, z, ny, distNorm, sunDir) {
  const patch = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 401);
  const micro = hash3(x, y, z, 503);
  if (ny < -0.3 && micro > 0.74) return FOLIAGE_PALETTE[13];
  const heightNorm = Math.max(0, Math.min(1, (y - 34) / 62));
  let score = 0.28 + ny * 0.28 + sunDir * 0.20 + heightNorm * 0.24 + distNorm * 0.12 + (patch - 0.5) * 0.22 + (micro - 0.5) * 0.08;
  score = Math.max(0, Math.min(0.999, score));
  return FOLIAGE_PALETTE[Math.min(12, Math.floor(score * 13))];
}

// 6-connected supercover limb drawing so pruneFloatingVoxels NEVER breaks a branch
function addBirchLimb(g, points, rStart, rEnd, seed, useDarkTwigs = false) {
  let [lx, ly, lz] = points[0].map(Math.round);
  const segCount = points.length - 1;

  function stampAt(px, py, pz, r) {
    if (r <= 0.6) {
      if (g.inBounds(px, py, pz) && py >= 0) {
        const col = useDarkTwigs ? BIRCH_DARK[2] : birchBarkColor(px, py, pz, seed);
        g.set(px, py, pz, col, 'timber');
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
              const col = useDarkTwigs ? BIRCH_DARK[1] : birchBarkColor(ix, iy, iz, seed);
              g.set(ix, iy, iz, col, 'timber');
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
      // Step one axis at a time for guaranteed 6-connectivity
      lx = Math.round(X + (tx - X) * f);
      stampAt(lx, ly, lz, r);
      ly = Math.round(Y + (ty - Y) * f);
      stampAt(lx, ly, lz, r);
      lz = Math.round(Z + (tz - Z) * f);
      stampAt(lx, ly, lz, r);
    }
  }
}

// Compute exact centerline point along a trunk height fraction
function trunkPointAt(bx, bz, h, lx, lz, yTarget) {
  const frac = Math.max(0, Math.min(1, yTarget / h));
  // Matches the 5-point trunk curve smoothly
  const x = Math.round(bx + lx * frac);
  const z = Math.round(bz + lz * frac);
  return [x, Math.round(yTarget), z];
}

// Airy birch tuft spray + guaranteed 6-connected overlap at center
function addBirchTuft(g, cx, cy, cz, rx, ry, rz, seed) {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const icz = Math.round(cz);
  const maxR = Math.ceil(Math.max(rx, rz) + 2);
  const maxY = Math.ceil(ry + 2);

  for (let dy = -maxY; dy <= maxY; dy += 1) {
    for (let dz = -maxR; dz <= maxR; dz += 1) {
      for (let dx = -maxR; dx <= maxR; dx += 1) {
        const x = icx + dx;
        const y = icy + dy;
        const z = icz + dz;
        if (!g.inBounds(x, y, z) || y < 14) continue;
        const nx = dx / Math.max(1, rx);
        const ny = dy / Math.max(0.9, ry);
        const nz = dz / Math.max(1, rz);
        const d2 = nx * nx + ny * ny + nz * nz;
        const flutter = Math.sin(x * 0.72 + z * 0.65 + seed) * 0.17 + Math.cos(y * 0.85 - x * 0.5) * 0.13;
        if (d2 <= 0.94 + flutter) {
          // Keep core solid so nothing detaches from the branch tip
          if (d2 > 0.68 && hash3(x, y, z, seed + 41) > 0.78) continue;
          const sunDir = (dx * 0.5 + dz * 0.4) / Math.max(1, maxR);
          const col = birchFoliageColor(x, y, z, ny, Math.min(1, Math.hypot(nx, nz)), sunDir);
          g.set(x, y, z, col, 'foliage');
        }
      }
    }
  }
}

// Delicate weeping birch twig with dangling golden-green leaflets directly attached to the twig
function addDroopingTwig(g, start, outwardX, outwardZ, dropH, seed) {
  const [sx, sy, sz] = start.map(Math.round);
  const mx = Math.round(sx + outwardX * 0.6);
  const my = sy + 1;
  const mz = Math.round(sz + outwardZ * 0.6);
  const ex = Math.round(sx + outwardX);
  const ey = Math.max(16, sy - dropH);
  const ez = Math.round(sz + outwardZ);

  strand(g, [[sx, sy, sz], [mx, my, mz], [ex, Math.round(sy - dropH * 0.45), ez], [ex, ey, ez]], BIRCH_DARK[2], 0, 'timber');

  // Vertical drooping leaflet strands touching the twig directly (6-connected)
  const leafCols = Math.max(2, Math.round(dropH));
  for (let i = 0; i <= leafCols; i += 1) {
    const t = i / leafCols;
    const lx = Math.round(mx + (ex - mx) * t);
    const ly = Math.round(my + (ey - my) * t);
    const lz = Math.round(mz + (ez - mz) * t);
    const col = birchFoliageColor(lx, ly, lz, t * 0.25 - 0.1, 0.6, 0.2);
    if (g.inBounds(lx, ly, lz)) g.set(lx, ly, lz, col, 'foliage');
    for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (hash3(lx + ox, ly, lz + oz, seed + i * 11) > 0.38) {
        const nx = lx + ox;
        const nz = lz + oz;
        if (g.inBounds(nx, ly, nz)) {
          g.set(nx, ly, nz, birchFoliageColor(nx, ly, nz, t * 0.2, 0.7, ox * 0.3 + oz * 0.2), 'foliage');
        }
      }
    }
  }
}

function buildBirchMound(g) {
  for (let z = 8; z < DIM_Z - 8; z += 1) {
    for (let x = 8; x < DIM_X - 8; x += 1) {
      const dx = (x - CX) / 25;
      const dz = (z - CZ) / 25;
      const r2 = dx * dx + dz * dz;
      const wobble = Math.sin(x * 0.2 - z * 0.19) * 0.11;
      if (r2 > 1.0 + wobble) continue;
      const falloff = Math.max(0, 1 - r2 / (1.0 + wobble));
      const h = Math.max(1, Math.round(falloff * 3.5 + (hash3(x, 0, z, 19) > 0.72 ? 1 : 0)));
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const n = hash3(x, y, z, 37);
          if (n > 0.78) {
            g.set(x, y, z, FOLIAGE_PALETTE[n > 0.89 ? 11 : 9], 'foliage');
          } else if (n > 0.60) {
            g.set(x, y, z, SAND_PALETTE[Math.floor(n * 10) % SAND_PALETTE.length], 'sand');
          } else if (n > 0.44) {
            g.set(x, y, z, FOLIAGE_PALETTE[3], 'foliage');
          } else {
            g.set(x, y, z, SOIL_PALETTE[Math.floor(n * 13) % SOIL_PALETTE.length], 'soil');
          }
        } else {
          g.set(x, y, z, SOIL_PALETTE[Math.floor(hash3(x, y, z, 67) * 3)], 'soil');
        }
      }
    }
  }

  const rocks = [
    [CX - 11, 2, CZ - 7, 2.8, 1.9, 2.4],
    [CX + 12, 2, CZ + 8, 2.4, 1.7, 2.0],
  ];
  for (const [rx, ry, rz, sx, sy, sz] of rocks) {
    g.ellipsoid(rx, ry, rz, sx, sy, sz, (x, y, z) => {
      const idx = Math.min(2, Math.floor((y - ry + sy) / (sy * 2) * 3));
      return STONE_PALETTE[Math.max(0, idx)];
    }, 'stone');
  }

  const tufts = [
    [CX - 9, 3, CZ + 9, 5], [CX + 10, 3, CZ - 8, 5], [CX - 2, 3, CZ + 14, 4], [CX + 13, 2, CZ + 1, 4],
  ];
  for (let i = 0; i < tufts.length; i += 1) {
    const [tx, ty, tz, h] = tufts[i];
    for (let b = 0; b < 5; b += 1) {
      const ang = (b / 5) * Math.PI * 2 + i * 0.9;
      strand(g, [
        [tx, Math.max(0, ty - 2), tz],
        [Math.round(tx + Math.cos(ang) * 1.5), ty + 2, Math.round(tz + Math.sin(ang) * 1.5)],
        [Math.round(tx + Math.cos(ang) * 3.0), ty + h - 1, Math.round(tz + Math.sin(ang) * 3.0)],
      ], FOLIAGE_PALETTE[b % 2 === 0 ? 5 : 7], 0, 'foliage');
    }
  }
}

function buildBirchStem(g, cfg) {
  const { bx, bz, h, lx, lz, r0, seed, branches } = cfg;

  // Flared root buttresses entering y = 0
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2 + seed * 0.4;
    addBirchLimb(g, [
      [bx, 6, bz],
      [bx + Math.cos(ang) * (r0 * 1.5), 2, bz + Math.sin(ang) * (r0 * 1.5)],
      [bx + Math.cos(ang) * (r0 * 2.2), 0, bz + Math.sin(ang) * (r0 * 2.2)],
    ], Math.max(1.0, r0 * 0.65), 0.7, seed);
  }

  // Slender curving white papery trunk (linear centerline for exact branch anchoring)
  addBirchLimb(g, [
    [bx, 0, bz],
    [bx + lx, h, bz + lz],
  ], r0, 0.75, seed);

  // Subtle endgrain scar knot halfway up trunk
  const knot = trunkPointAt(bx, bz, h, lx, lz, Math.round(h * 0.40));
  if (g.inBounds(knot[0] + 1, knot[1], knot[2])) {
    g.set(knot[0] + 1, knot[1], knot[2], ENDGRAIN_HEX, 'endgrain');
  }

  // Ascending delicate upper branches starting EXACTLY on trunk centerline
  for (let i = 0; i < branches.length; i += 1) {
    const br = branches[i];
    const anchor = trunkPointAt(bx, bz, h, lx, lz, br.startY);
    const mid = [
      Math.round(anchor[0] + br.dx * 0.55),
      Math.round(anchor[1] + br.dy * 0.6),
      Math.round(anchor[2] + br.dz * 0.55),
    ];
    const tip = [
      Math.round(anchor[0] + br.dx),
      Math.round(anchor[1] + br.dy),
      Math.round(anchor[2] + br.dz),
    ];

    addBirchLimb(g, [anchor, mid, tip], br.r0 || 1.0, br.r1 || 0.55, seed + i * 11, true);
    addBirchTuft(g, tip[0], tip[1] + 1, tip[2], br.rx, br.ry, br.rz, seed + i * 29);

    if (br.drops) {
      for (let d = 0; d < br.drops.length; d += 1) {
        const dr = br.drops[d];
        const ds = dr.atMid ? mid : tip;
        addDroopingTwig(g, ds, dr.ox, dr.oz, dr.dropH, seed + i * 43 + d * 13);
      }
    }
  }

  // Crown apex tuft
  addBirchTuft(g, bx + lx, h + 1, bz + lz, cfg.topRx || 8.5, cfg.topRy || 4.8, cfg.topRz || 8.5, seed + 201);
}

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  buildBirchMound(g);

  // Birch A: Tallest hero stem (~5.7m)
  buildBirchStem(g, {
    bx: CX - 3, bz: CZ - 3, h: 88, lx: -7, lz: -5, r0: 2.05, seed: 17,
    topRx: 9.5, topRy: 5.0, topRz: 9.0,
    branches: [
      {
        startY: 48, dx: -14, dy: 14, dz: -10, r0: 1.0, r1: 0.6, rx: 8.5, ry: 3.8, rz: 7.5,
        drops: [
          { atMid: true, ox: -4, oz: -3, dropH: 9 },
          { atMid: false, ox: -4, oz: -4, dropH: 10 },
        ],
      },
      {
        startY: 58, dx: 12, dy: 15, dz: -9, r0: 0.95, r1: 0.55, rx: 8.0, ry: 3.8, rz: 7.5,
        drops: [
          { atMid: false, ox: 4, oz: -3, dropH: 10 },
        ],
      },
      {
        startY: 68, dx: -12, dy: 15, dz: 9, r0: 0.9, r1: 0.55, rx: 8.5, ry: 4.0, rz: 8.0,
        drops: [
          { atMid: false, ox: -4, oz: 4, dropH: 11 },
        ],
      },
      {
        startY: 76, dx: 7, dy: 12, dz: 8, r0: 0.8, r1: 0.55, rx: 8.0, ry: 3.8, rz: 7.5,
      },
    ],
  });

  // Birch B: Tall leaning stem (~5.0m)
  buildBirchStem(g, {
    bx: CX + 4, bz: CZ - 2, h: 78, lx: 8, lz: -5, r0: 1.75, seed: 37,
    topRx: 8.5, topRy: 4.5, topRz: 8.5,
    branches: [
      {
        startY: 44, dx: 13, dy: 13, dz: -7, r0: 0.95, r1: 0.55, rx: 7.8, ry: 3.6, rz: 7.0,
        drops: [
          { atMid: false, ox: 4, oz: -2, dropH: 9 },
        ],
      },
      {
        startY: 56, dx: 10, dy: 14, dz: 9, r0: 0.9, r1: 0.55, rx: 8.0, ry: 3.6, rz: 7.5,
        drops: [
          { atMid: false, ox: 4, oz: 3, dropH: 9 },
        ],
      },
      {
        startY: 66, dx: -6, dy: 12, dz: -9, r0: 0.8, r1: 0.55, rx: 7.5, ry: 3.5, rz: 7.0,
      },
    ],
  });

  // Birch C: Mid-height graceful stem (~4.3m)
  buildBirchStem(g, {
    bx: CX + 2, bz: CZ + 6, h: 66, lx: 5, lz: 8, r0: 1.55, seed: 61,
    topRx: 8.0, topRy: 4.2, topRz: 7.5,
    branches: [
      {
        startY: 38, dx: 11, dy: 13, dz: 9, r0: 0.85, r1: 0.55, rx: 7.2, ry: 3.4, rz: 6.8,
        drops: [
          { atMid: false, ox: 3, oz: 3, dropH: 8 },
        ],
      },
      {
        startY: 50, dx: -9, dy: 12, dz: 10, r0: 0.8, r1: 0.55, rx: 7.5, ry: 3.4, rz: 7.0,
        drops: [
          { atMid: false, ox: -3, oz: 3, dropH: 8 },
        ],
      },
    ],
  });

  // Birch D: Slender young outer stem (~3.4m)
  buildBirchStem(g, {
    bx: CX - 7, bz: CZ + 4, h: 52, lx: -8, lz: 6, r0: 1.25, seed: 89,
    topRx: 7.0, topRy: 3.8, topRz: 6.8,
    branches: [
      {
        startY: 30, dx: -11, dy: 11, dz: 5, r0: 0.75, r1: 0.55, rx: 6.5, ry: 3.0, rz: 6.0,
        drops: [
          { atMid: false, ox: -3, oz: 2, dropH: 7 },
        ],
      },
      {
        startY: 40, dx: 5, dy: 10, dz: 9, r0: 0.7, r1: 0.55, rx: 6.8, ry: 3.0, rz: 6.2,
      },
    ],
  });

  // Guarantee zero floating foliage or twigs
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
  name: 'Slender Birch Grove Clump',
  nameZh: '细干白桦林缘树丛',
  category: 'flora',
  subGroup: 'forest_edge',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
