import { normalizeSurfaceKitGrid } from './lib/surfaceKitNormalize.js';
import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'surf_steppe_dry_earth_tuft_gravel';

const W = 80;
const H = 24;
const D = 80;
const VOXEL_SIZE = 0.05;
const TWO_PI = Math.PI * 2;

const EMPTY_LIST = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  title: 'Golden Steppe Cracked Ochre Earth, Alkali Gravel & Grass Tufts',
  category: 'biome_wonder',
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: EMPTY_LIST,
  fluidSources: EMPTY_LIST,
});

export const surfaceZoneSpec = Object.freeze({
  tileId: entryId,
  group: 'wilderness_biome',
  subZone: 'steppe_earth',
  seamlessMode: 'tile_xz',
  zone: 'wilderness',
  biome: 'steppe_grassland',
  roadGrade: 'none',
  datumY: 6,
  roughnessRange: Object.freeze([0.78, 0.96]),
  wetnessZones: Object.freeze(['dry_cracked_loam', 'alkali_gravel_wash']),
  grassAllowedMask: 'tuft_clusters_and_plate_edges',
  pbrBakeReady: true,
});

function hash2(a, b, seed = 101) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function wrap(n, m) {
  return ((n % m) + m) % m;
}

function toroidalDelta(a, b, m) {
  let d = a - b;
  const half = m * 0.5;
  if (d > half) d -= m;
  else if (d < -half) d += m;
  return d;
}

function periodicWave(x, z) {
  const tx = (x / W) * TWO_PI;
  const tz = (z / D) * TWO_PI;
  const w1 = Math.sin(tx * 2 + 0.7) * Math.cos(tz * 2 - 0.4);
  const w2 = Math.sin(tx * 3 - tz * 2 + 1.3) * 0.6;
  const w3 = Math.cos(tx * 4 + tz * 3 - 0.9) * 0.35;
  const w4 = Math.sin(tx * 6 - tz * 5 + 2.1) * 0.18;
  return w1 + w2 + w3 + w4;
}

function periodicFine(x, z) {
  const tx = (x / W) * TWO_PI;
  const tz = (z / D) * TWO_PI;
  return Math.sin(tx * 7 + tz * 5 + 0.5) * 0.5 + Math.cos(tx * 5 - tz * 9 + 1.7) * 0.5;
}

// Periodic Voronoi polygon cells for sun-baked cracked loam plates
const LOAM_SEEDS = [];
{
  const gx = 5;
  const gz = 5;
  const cellW = W / gx;
  const cellD = D / gz;
  for (let j = 0; j < gz; j++) {
    for (let i = 0; i < gx; i++) {
      const ox = 0.18 + hash2(i, j, 311) * 0.64;
      const oz = 0.18 + hash2(i, j, 617) * 0.64;
      LOAM_SEEDS.push({
        x: (i + ox) * cellW,
        z: (j + oz) * cellD,
        id: j * gx + i,
        heightBias: hash2(i, j, 919) > 0.42 ? 1 : 0,
        toneIdx: Math.floor(hash2(i, j, 1223) * 8),
        dryness: hash2(i, j, 1553),
      });
    }
  }
}

// Wind-polished embedded pebbles (wrapped seamlessly)
const PEBBLES = [];
for (let i = 0; i < 42; i++) {
  PEBBLES.push({
    x: hash2(i, 7, 2111) * W,
    z: hash2(i, 13, 2221) * D,
    r: 0.75 + hash2(i, 19, 2333) * 1.1,
    tone: Math.floor(hash2(i, 23, 2447) * 6),
    lift: hash2(i, 29, 2551) > 0.6 ? 1 : 0,
  });
}

// Clustered golden-sage dry steppe grass tufts (wrapped seamlessly)
const TUFT_CLUSTERS = [
  { cx: 11, cz: 14, count: 6, rad: 4.5 },
  { cx: 48, cz: 9, count: 5, rad: 4.0 },
  { cx: 74, cz: 36, count: 7, rad: 5.0 },
  { cx: 29, cz: 58, count: 6, rad: 4.5 },
  { cx: 61, cz: 69, count: 5, rad: 3.8 },
  { cx: 4, cz: 76, count: 5, rad: 4.2 },
];

const TUFT_BLADES = [];
TUFT_CLUSTERS.forEach((cl, ci) => {
  for (let b = 0; b < cl.count; b++) {
    const ang = hash2(ci, b, 3001) * TWO_PI;
    const dist = 0.6 + hash2(ci, b, 3049) * cl.rad;
    TUFT_BLADES.push({
      x: wrap(Math.round(cl.cx + Math.cos(ang) * dist), W),
      z: wrap(Math.round(cl.cz + Math.sin(ang) * dist), D),
      h: 2 + Math.floor(hash2(ci, b, 3109) * 3), // +2 to +4 -> y~8-10
      tone: Math.floor(hash2(ci, b, 3187) * 8),
      isTipSage: hash2(ci, b, 3251) > 0.45,
    });
  }
});

// Quantized rich palettes (well over 25 distinct shades)
const SUBSOIL_PAL = [0x4c3a28, 0x56412d, 0x604933, 0x453524];
const LOAM_PAL = [
  0xb68b54, 0xc1965d, 0xc99f65, 0xa87e4b,
  0x9d7443, 0xb28751, 0xd0a870, 0xc49a62,
];
const LOAM_SUNLIT_PAL = [
  0xcfa76e, 0xd7b179, 0xdec08a, 0xc89f66,
];
const CRACK_PAL = [
  0x4b3825, 0x59422c, 0x674c33, 0x3f2f1f,
];
const ALKALI_PAL = [
  0xd5c8ae, 0xdccfba, 0xcbc0a7, 0xe1d5bf, 0xc3b59b, 0xd0c3a9,
];
const PEBBLE_PAL = [
  0x7c7468, 0x908677, 0x6a6359, 0xa39784, 0x857b6d, 0x5e5850,
];
const GRASS_BASE_PAL = [
  0x6b7042, 0x777d49, 0x5d6439, 0x85834b,
];
const GRASS_TIP_PAL = [
  0xb8a65a, 0xc8b464, 0xa69b52, 0xd2be70, 0x8e9358, 0x9ea260,
];

function fillGrid(g) {
  const plateTop = new Int16Array(W * D);
  const loamPainter = paint('plaster', 0xbc9158, { plane: 'xz', variance: 0.06 });

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;

      // Subtle periodic domain warp so Voronoi crack edges feel hand-dried and organic
      const wx = x + Math.sin((z / D) * TWO_PI * 2 + 0.3) * 1.45 + Math.cos((x / W) * TWO_PI * 3) * 0.7;
      const wz = z + Math.cos((x / W) * TWO_PI * 2 - 0.6) * 1.45 + Math.sin((z / D) * TWO_PI * 3) * 0.7;

      // Toroidal 1st and 2nd nearest Voronoi seeds
      let d1 = 1e9;
      let d2 = 1e9;
      let nearest = LOAM_SEEDS[0];
      for (let s = 0; s < LOAM_SEEDS.length; s++) {
        const sd = LOAM_SEEDS[s];
        const dx = toroidalDelta(wx, sd.x, W);
        const dz = toroidalDelta(wz, sd.z, D);
        const dist = Math.hypot(dx, dz);
        if (dist < d1) {
          d2 = d1;
          d1 = dist;
          nearest = sd;
        } else if (dist < d2) {
          d2 = dist;
        }
      }

      const edgeDist = d2 - d1;
      const washField = periodicWave(x, z) + 0.35 * periodicFine(x, z);
      const isAlkaliWash = washField > 0.72;
      const isAlkaliDust = !isAlkaliWash && washField > 0.42;

      const isDeepCrack = edgeDist < 1.15 && !isAlkaliWash;
      const isCrackShoulder = !isDeepCrack && edgeDist < 2.25 && !isAlkaliWash;

      let topY = 6 + nearest.heightBias;
      let topCol = LOAM_PAL[nearest.toneIdx % LOAM_PAL.length];
      let topMat = 'loam_dry';

      if (isDeepCrack) {
        topY = edgeDist < 0.55 ? 4 : 5;
        const cIdx = (Math.floor(hash2(x, z, 4001) * CRACK_PAL.length));
        topCol = CRACK_PAL[cIdx];
        topMat = 'earth_crack';
      } else if (isAlkaliWash) {
        topY = washField > 1.25 ? 5 : 6;
        const aIdx = Math.floor(hash2(Math.floor(x / 2), Math.floor(z / 2), 4111) * ALKALI_PAL.length);
        topCol = ALKALI_PAL[aIdx];
        topMat = 'alkali_gravel';
        if (hash2(x, z, 4177) > 0.86) {
          topCol = PEBBLE_PAL[Math.floor(hash2(x, z, 4219) * PEBBLE_PAL.length)];
          topMat = 'pebble';
        }
      } else {
        // Sun-baked ochre/tan plate top with subtle micro-undulation and painted grain
        const grainHex = loamPainter(x, topY, z);
        if (isAlkaliDust && hash2(x, z, 4337) > 0.52) {
          topCol = ALKALI_PAL[Math.floor(hash2(x, z, 4391) * 4)];
          topMat = 'alkali_gravel';
        } else if (isCrackShoulder) {
          topCol = hash2(x, z, 4447) > 0.45 ? 0x8f6b41 : 0x7b5b36;
          topMat = 'loam_dry';
        } else if (topY >= 7 && hash2(Math.floor(x / 3), Math.floor(z / 3), 4513) > 0.55) {
          topCol = LOAM_SUNLIT_PAL[Math.floor(hash2(x, z, 4567) * LOAM_SUNLIT_PAL.length)];
        } else if (hash2(x, z, 4621) > 0.65) {
          topCol = grainHex;
        }
      }

      // Embedded wind-polished pebbles
      for (let p = 0; p < PEBBLES.length; p++) {
        const pb = PEBBLES[p];
        const dx = toroidalDelta(x, pb.x, W);
        const dz = toroidalDelta(z, pb.z, D);
        if (dx * dx + dz * dz <= pb.r * pb.r) {
          topCol = PEBBLE_PAL[pb.tone];
          topMat = 'pebble';
          if (pb.lift && dx * dx + dz * dz < 0.55) {
            topY = Math.min(8, Math.max(topY, 6) + 1);
          }
          break;
        }
      }

      plateTop[idx] = topY;

      // Solid fill y = 0..topY (zero holes, zero hollow undersides)
      for (let y = 0; y <= topY; y++) {
        if (y === topY) {
          g.set(x, y, z, topCol, topMat);
        } else if (y === topY - 1 && topY >= 5) {
          const midCol = topMat === 'alkali_gravel'
            ? ALKALI_PAL[4]
            : LOAM_PAL[(nearest.toneIdx + 3) % LOAM_PAL.length];
          g.set(x, y, z, midCol, topMat === 'alkali_gravel' ? 'alkali_gravel' : 'loam_dry');
        } else {
          const sIdx = Math.floor(hash2(x, y * 7 + z, 5003) * SUBSOIL_PAL.length);
          g.set(x, y, z, SUBSOIL_PAL[sIdx], 'subsoil');
        }
      }
    }
  }

  // Clustered golden-sage dry steppe grass tufts (solid anchored columns y~8-10)
  for (let i = 0; i < TUFT_BLADES.length; i++) {
    const b = TUFT_BLADES[i];
    const baseTop = plateTop[b.z * W + b.x];
    const tipY = Math.min(11, Math.max(8, baseTop + b.h));
    for (let y = baseTop; y <= tipY; y++) {
      const isTop = y >= tipY - 1;
      const col = isTop
        ? GRASS_TIP_PAL[(b.tone + (b.isTipSage ? 4 : 0)) % GRASS_TIP_PAL.length]
        : GRASS_BASE_PAL[b.tone % GRASS_BASE_PAL.length];
      g.set(b.x, y, b.z, col, 'dry_grass');
    }
    // Slight neighboring collar voxel at baseTop + 1 for lush clustered silhouette
    const nx = wrap(b.x + (i % 2 === 0 ? 1 : -1), W);
    const nz = wrap(b.z + (i % 3 === 0 ? 1 : -1), D);
    const nBase = plateTop[nz * W + nx];
    const nTip = Math.min(9, nBase + 1);
    for (let y = nBase; y <= nTip; y++) {
      g.set(nx, y, nz, GRASS_BASE_PAL[(b.tone + 1) % GRASS_BASE_PAL.length], 'dry_grass');
    }
  }

  // Fine windblown dry straw flecks bridging nearby tufts
  strand(g, [[10, plateTop[14 * W + 10], 14], [11, plateTop[15 * W + 11], 15]], GRASS_BASE_PAL[0], 0, 'dry_grass');
}


export const surfaceKit = Object.freeze({
  "schemaVersion": 1,
  "id": "surf_steppe_dry_earth_tuft_gravel",
  "sizeM": [
    4,
    4
  ],
  "grid": [
    80,
    80
  ],
  "voxelSizeM": 0.05,
  "zones": [
    "shoulder",
    "natural"
  ],
  "grades": [
    "post",
    "rural"
  ],
  "orientation": "world_xz",
  "seamlessMode": "tile_xz",
  "edgeCodes": [
    "W21",
    "W21",
    "W21",
    "W21"
  ],
  "semanticMaterials": [
    "foliage",
    "soil",
    "stone"
  ],
  "heightRangeMm": [
    -100,
    250
  ],
  "supportsWetness": true,
  "supportsSnow": true,
  "layerIndex": 21
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);
  fillGrid(g);
  normalizeSurfaceKitGrid(g, surfaceKit);
  return finish(id, g, ctx, {
    entryId,
    spec,
    surfaceZoneSpec,
    fluidContainers: EMPTY_LIST,
    fluidSources: EMPTY_LIST,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
