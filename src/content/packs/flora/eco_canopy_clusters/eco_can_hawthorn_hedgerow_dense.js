/**
 * @file src/content/packs/flora/eco_canopy_clusters/eco_can_hawthorn_hedgerow_dense.js
 * Wave BLD-ECO-CANOPY-24 (Slice C01):
 * `eco_can_hawthorn_hedgerow_dense` - 乡野浓密山楂树篱段
 */

import { finish, grid, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'eco_can_hawthorn_hedgerow_dense';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.0625; // 16 voxels = 1.0 m
const DIM_X = 78; // ~4.87m wide (~4.1m hedgerow segment)
const DIM_Y = 58; // ~3.6m tall envelope
const DIM_Z = 42; // ~2.6m deep across hedgebank

const CX = 39;
const CZ = 21;

// Strictly canonical material keys only: timber, endgrain, foliage, soil, stone, sand, snow
const BARK_PALETTE = [
  0x33271f, // deep gnarled crevice
  0x45352a, // dark hawthorn stem
  0x574437, // mid grey-brown bark
  0x6b5647, // weathered twisted bark
  0x7a6856, // sunlit lichen bark
  0x4f543c, // mossy stem edge
];

const ENDGRAIN_HEX = 0x997c5e;

// 13 distinct multi-tone hawthorn greens + 4 crimson berry flecks (all canonical 'foliage')
const FOLIAGE_PALETTE = [
  0x1a331c, // 0 deep hedge interior shadow
  0x224022, // 1 dark blue-green underside
  0x2a4c26, // 2 shaded hawthorn green
  0x32592a, // 3 deep woodland hedge
  0x3c662e, // 4 rich hawthorn mid-dark
  0x467332, // 5 dense hedge mid green
  0x518037, // 6 vibrant hawthorn green
  0x5e8e3d, // 7 sunlit hedge leaf
  0x6b9b42, // 8 warm outer leaf green
  0x7aa848, // 9 fresh olive-lime shoot
  0x8ab54f, // 10 sunlit crown tip
  0x99c257, // 11 bright spring highlight
  0x495c34, // 12 muted interior olive
];

const BERRY_PALETTE = [
  0x7a161c, // deep ruby berry shadow
  0xa31f26, // rich crimson hawthorn berry
  0xc92c32, // ripe scarlet berry
  0xde423c, // sunlit red berry fleck
];

const SOIL_PALETTE = [
  0x3a2a1d,
  0x4b3726,
  0x5c4430,
  0x6e523a,
];

const SAND_PALETTE = [
  0x8f7d60,
  0xa18e6e,
];

const STONE_PALETTE = [
  0x5d5e59,
  0x73746c,
  0x8a8b82,
];

function hash3(x, y, z, seed = 31) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function barkColor(x, y, z) {
  const n = hash3(x, Math.floor(y / 2), z, 127);
  if (y < 14 && n > 0.78) return BARK_PALETTE[5];
  return BARK_PALETTE[Math.min(4, Math.floor(n * 5))];
}

function hedgeFoliageColor(x, y, z, ny, outerNorm) {
  const patch = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 233);
  const micro = hash3(x, y, z, 349);
  if (ny < -0.25 && micro > 0.72) return FOLIAGE_PALETTE[12];
  const hNorm = Math.max(0, Math.min(1, (y - 12) / 36));
  const zSun = (z - CZ) / 14;
  let score = 0.18 + ny * 0.30 + hNorm * 0.24 + outerNorm * 0.22 + zSun * 0.10 + (patch - 0.5) * 0.24 + (micro - 0.5) * 0.08;
  score = Math.max(0, Math.min(0.999, score));
  return FOLIAGE_PALETTE[Math.min(11, Math.floor(score * 12))];
}

function addGnarledStem(g, points, r0, r1) {
  let prev = points[0];
  const segs = points.length - 1;
  for (let s = 0; s < segs; s += 1) {
    const curr = points[s + 1];
    const t0 = s / segs;
    const t1 = (s + 1) / segs;
    const steps = Math.max(1, Math.ceil(Math.max(
      Math.abs(curr[0] - prev[0]),
      Math.abs(curr[1] - prev[1]),
      Math.abs(curr[2] - prev[2]),
    ) * 1.4));
    for (let i = 0; i <= steps; i += 1) {
      const f = i / steps;
      const t = t0 + (t1 - t0) * f;
      const px = prev[0] + (curr[0] - prev[0]) * f;
      const py = prev[1] + (curr[1] - prev[1]) * f;
      const pz = prev[2] + (curr[2] - prev[2]) * f;
      const r = r0 + (r1 - r0) * t;
      const ri = Math.ceil(r);
      for (let dy = -ri; dy <= ri; dy += 1) {
        for (let dz = -ri; dz <= ri; dz += 1) {
          for (let dx = -ri; dx <= ri; dx += 1) {
            if (dx * dx + dy * dy + dz * dz <= r * r + 0.15) {
              const ix = Math.round(px) + dx;
              const iy = Math.round(py) + dy;
              const iz = Math.round(pz) + dz;
              if (g.inBounds(ix, iy, iz) && iy >= 0) {
                g.set(ix, iy, iz, barkColor(ix, iy, iz), 'timber');
              }
            }
          }
        }
      }
    }
    prev = curr;
  }
}

function addHedgeSpray(g, cx, cy, cz, rx, ry, rz, seed, berryChance = 0.035) {
  const icx = Math.round(cx);
  const icy = Math.round(cy);
  const icz = Math.round(cz);
  const maxX = Math.ceil(rx + 2);
  const maxY = Math.ceil(ry + 2);
  const maxZ = Math.ceil(rz + 2);

  for (let dy = -maxY; dy <= maxY; dy += 1) {
    for (let dz = -maxZ; dz <= maxZ; dz += 1) {
      for (let dx = -maxX; dx <= maxX; dx += 1) {
        const x = icx + dx;
        const y = icy + dy;
        const z = icz + dz;
        if (!g.inBounds(x, y, z) || y < 5) continue;
        const nx = dx / Math.max(1, rx);
        const ny = dy / Math.max(1, ry);
        const nz = dz / Math.max(1, rz);
        const d2 = nx * nx + ny * ny + nz * nz;
        const serrate =
          Math.sin(x * 0.72 + y * 0.61 + seed) * 0.16 +
          Math.cos(z * 0.79 - y * 0.54 + seed * 0.7) * 0.14;
        if (d2 <= 0.96 + serrate) {
          const outer = Math.min(1, Math.sqrt(d2));
          if (outer > 0.72 && hash3(x, y, z, seed + 17) > 0.80) continue;
          const bRoll = hash3(x, y, z, seed + 91);
          if (outer > 0.62 && ny > -0.2 && bRoll > 1.0 - berryChance) {
            const bIdx = Math.min(BERRY_PALETTE.length - 1, Math.floor(hash3(x, y, z, seed + 131) * BERRY_PALETTE.length));
            g.set(x, y, z, BERRY_PALETTE[bIdx], 'foliage');
          } else {
            g.set(x, y, z, hedgeFoliageColor(x, y, z, ny, outer), 'foliage');
          }
        }
      }
    }
  }
}

function buildHedgebank(g) {
  // Earthen hedgebank ~4.2m long (x = 5..72), rounded crest rising to y = 9..11
  for (let z = 4; z < DIM_Z - 4; z += 1) {
    for (let x = 5; x <= DIM_X - 6; x += 1) {
      const endFade = Math.min(1, Math.min((x - 4) / 7, (DIM_X - 5 - x) / 7));
      const zNorm = Math.abs(z - CZ) / (12.5 + Math.sin(x * 0.25) * 1.4);
      if (zNorm > 1.0) continue;

      const bankProfile = Math.pow(Math.max(0, 1.0 - zNorm * zNorm), 0.75);
      const ridgeWave = Math.sin(x * 0.19) * 1.2 + Math.cos(x * 0.37 + z * 0.25) * 0.7;
      const h = Math.max(1, Math.round((7.8 + ridgeWave) * bankProfile * (0.45 + 0.55 * endFade)));

      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const n = hash3(x, y, z, 43);
          if (zNorm > 0.72 && n > 0.58) {
            g.set(x, y, z, SAND_PALETTE[n > 0.78 ? 1 : 0], 'sand');
          } else if (n > 0.45) {
            g.set(x, y, z, FOLIAGE_PALETTE[n > 0.72 ? 5 : 3], 'foliage'); // grassy bank turf
          } else {
            g.set(x, y, z, SOIL_PALETTE[Math.floor(n * 11) % SOIL_PALETTE.length], 'soil');
          }
        } else {
          g.set(x, y, z, SOIL_PALETTE[Math.floor(hash3(x, y, z, 73) * 3)], 'soil');
        }
      }
    }
  }

  // Embedded field cobbles anchoring the earthen bank toes
  const cobbles = [
    [13, 2, CZ + 10, 3.0, 2.1, 2.4],
    [29, 2, CZ - 10, 3.2, 2.2, 2.5],
    [45, 2, CZ + 11, 2.8, 2.0, 2.2],
    [60, 2, CZ - 9, 3.0, 2.1, 2.3],
    [21, 2, CZ - 9, 2.4, 1.8, 2.0],
    [52, 2, CZ + 10, 2.6, 1.9, 2.1],
  ];
  for (const [rx, ry, rz, sx, sy, sz] of cobbles) {
    g.ellipsoid(rx, ry, rz, sx, sy, sz, (x, y, z) => {
      const idx = Math.min(2, Math.floor((y - ry + sy) / (sy * 2) * 3));
      return STONE_PALETTE[Math.max(0, idx)];
    }, 'stone');
  }

  // Bank-foot grass skirts
  for (let x = 10; x <= 68; x += 5) {
    const side = (x % 10 === 0) ? 1 : -1;
    const zBase = CZ + side * 11;
    for (let b = 0; b < 3; b += 1) {
      const dx = (b - 1) * 2;
      strand(g, [
        [x + dx, 1, zBase],
        [x + dx + (b - 1), 4, zBase + side * 1],
        [x + dx + (b - 1) * 2, 6 + (x % 2), zBase + side * 2],
      ], FOLIAGE_PALETTE[b === 1 ? 7 : 4], 0, 'foliage');
    }
  }
}

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  buildHedgebank(g);

  // 7 gnarled woody hawthorn stems weaving along the earthen hedgebank
  const stemXs = [13, 21, 29, 38, 47, 55, 64];
  for (let i = 0; i < stemXs.length; i += 1) {
    const sx = stemXs[i];
    const sz = CZ + (i % 2 === 0 ? -2 : 2);
    const leanX = (i % 3 - 1) * 3;
    const leanZ = (i % 2 === 0 ? 3 : -3);
    const topY = 31 + (i === 2 || i === 3 || i === 4 ? 7 : (i === 1 || i === 5 ? 3 : 0));

    // Anchor root knuckles gripping down to y = 0 inside the hedgebank
    addGnarledStem(g, [
      [sx, 0, sz],
      [sx + (i % 2 === 0 ? 1 : -1), 10, sz],
      [sx + leanX * 0.5, Math.round(topY * 0.55), sz + leanZ * 0.45],
      [sx + leanX, topY, sz + leanZ],
    ], 1.75, 0.85);

    // Subtle knot ring for woody character
    g.set(sx + 1, 13, sz, ENDGRAIN_HEX, 'endgrain');

    // Cross-linked horizontal & ascending hawthorn branches
    const sideDir = i % 2 === 0 ? 1 : -1;
    addGnarledStem(g, [
      [sx, 14, sz],
      [sx - 4, 21, sz + sideDir * 5],
      [sx - 6, 26, sz + sideDir * 7],
    ], 1.1, 0.65);

    addGnarledStem(g, [
      [sx, 18, sz],
      [sx + 5, 25, sz - sideDir * 4],
      [sx + 7, 30, sz - sideDir * 6],
    ], 1.0, 0.65);

    if (i < stemXs.length - 1) {
      // Laid-hedge woven diagonal tie bar linking neighboring stems
      strand(g, [
        [sx, 16 + (i % 3) * 3, sz],
        [Math.round((sx + stemXs[i + 1]) * 0.5), 19 + (i % 2) * 3, CZ],
        [stemXs[i + 1], 17 + ((i + 1) % 3) * 3, CZ + ((i + 1) % 2 === 0 ? -2 : 2)],
      ], barkColor(sx, 18, sz), 1, 'timber');
    }
  }

  // Dense multi-tone hawthorn foliage sprays with scattered crimson berry flecks
  const sprays = [
    // Lower dense skirt wrapping the woody stems
    [13, 18, CZ + 2, 8.5, 6.2, 8.2, 0.032],
    [22, 19, CZ - 1, 9.2, 6.8, 8.8, 0.036],
    [32, 20, CZ + 2, 9.5, 7.2, 9.0, 0.042],
    [42, 20, CZ - 1, 9.8, 7.2, 9.2, 0.045],
    [52, 19, CZ + 2, 9.2, 6.8, 8.8, 0.040],
    [62, 18, CZ - 1, 8.8, 6.4, 8.5, 0.034],
    // Front & back billowy cheek sprays
    [17, 25, CZ + 5, 7.8, 6.0, 7.2, 0.048],
    [28, 28, CZ + 6, 8.5, 6.5, 7.5, 0.055],
    [40, 29, CZ + 6, 8.8, 6.8, 7.8, 0.058],
    [51, 27, CZ + 5, 8.2, 6.2, 7.4, 0.052],
    [61, 24, CZ + 4, 7.6, 5.8, 7.0, 0.045],
    [18, 26, CZ - 5, 7.8, 6.0, 7.2, 0.040],
    [30, 29, CZ - 6, 8.5, 6.6, 7.6, 0.048],
    [43, 30, CZ - 6, 8.8, 6.8, 7.8, 0.050],
    [54, 27, CZ - 5, 8.2, 6.2, 7.4, 0.044],
    [63, 25, CZ - 4, 7.4, 5.6, 6.8, 0.038],
    // Undulating sunlit hedgerow crown crest
    [14, 33, CZ, 7.8, 6.2, 7.8, 0.042],
    [23, 38, CZ + 1, 8.8, 6.8, 8.2, 0.052],
    [34, 42, CZ, 9.5, 7.5, 8.8, 0.060],
    [44, 43, CZ - 1, 9.4, 7.4, 8.8, 0.060],
    [55, 38, CZ + 1, 8.6, 6.6, 8.2, 0.050],
    [64, 33, CZ, 7.5, 6.0, 7.5, 0.042],
    // Upper crown sunlit outlier tufts breaking the horizontal line
    [29, 46, CZ + 2, 6.0, 4.5, 5.8, 0.055],
    [41, 48, CZ - 1, 6.5, 4.8, 6.2, 0.062],
    [52, 44, CZ + 1, 5.8, 4.3, 5.5, 0.050],
  ];

  for (let i = 0; i < sprays.length; i += 1) {
    const [sx, sy, sz, rx, ry, rz, bc] = sprays[i];
    addHedgeSpray(g, sx, sy, sz, rx, ry, rz, 500 + i * 37, bc);
  }

  // Guarantee zero floating foliage or berry flecks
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
  name: 'Dense Country Hawthorn Hedgerow',
  nameZh: '乡野浓密山楂树篱段',
  category: 'flora',
  subGroup: 'forest_edge',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
