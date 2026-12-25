import { grid, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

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
  dryShell: true,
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

// Strictly periodic smooth value noise on a torus of period (W, D)
function periodicValueNoise(x, z, freqX, freqZ, seed) {
  const ux = (wrap(x, W) / W) * freqX;
  const uz = (wrap(z, D) / D) * freqZ;
  const ix = Math.floor(ux);
  const iz = Math.floor(uz);
  const fx = ux - ix;
  const fz = uz - iz;
  const sx = fx * fx * (3 - 2 * fx);
  const sz = fz * fz * (3 - 2 * fz);
  const x0 = wrap(ix, freqX);
  const x1 = wrap(ix + 1, freqX);
  const z0 = wrap(iz, freqZ);
  const z1 = wrap(iz + 1, freqZ);
  const n00 = hash2(x0, z0, seed);
  const n10 = hash2(x1, z0, seed);
  const n01 = hash2(x0, z1, seed);
  const n11 = hash2(x1, z1, seed);
  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sz;
}

function periodicWave(x, z) {
  const tx = (x / W) * TWO_PI;
  const tz = (z / D) * TWO_PI;
  const w1 = Math.sin(tx * 2 + 0.7) * Math.cos(tz * 2 - 0.4);
  const w2 = Math.sin(tx * 3 - tz * 2 + 1.3) * 0.55;
  const w3 = Math.cos(tx * 4 + tz * 3 - 0.9) * 0.30;
  const w4 = Math.sin(tx * 5 - tz * 4 + 2.1) * 0.16;
  return w1 + w2 + w3 + w4;
}

function periodicFine(x, z) {
  const tx = (x / W) * TWO_PI;
  const tz = (z / D) * TWO_PI;
  return Math.sin(tx * 6 + tz * 5 + 0.5) * 0.45 + Math.cos(tx * 5 - tz * 7 + 1.7) * 0.45;
}

// Irregular organic toroidal Voronoi seeds for sun-baked loam plates (avoiding a rigid 5x5 grid look)
const LOAM_SEEDS = [];
{
  const numSeeds = 22;
  for (let i = 0; i < numSeeds; i++) {
    // Stratified Poisson-like placement using irrational golden-ratio wrap + jitter
    const baseX = wrap((i * 29.7 + 7.3), W);
    const baseZ = wrap((i * 47.3 + 11.9), D);
    const jx = (hash2(i, 1, 311) - 0.5) * 10.0;
    const jz = (hash2(i, 2, 617) - 0.5) * 10.0;
    LOAM_SEEDS.push({
      x: wrap(baseX + jx, W),
      z: wrap(baseZ + jz, D),
      id: i,
      heightBias: hash2(i, 3, 919) > 0.55 ? 1 : 0,
      toneIdx: Math.floor(hash2(i, 4, 1223) * 8),
      dryness: hash2(i, 5, 1553),
    });
  }
}

// Wind-polished embedded pebbles (wrapped seamlessly)
const PEBBLES = [];
for (let i = 0; i < 48; i++) {
  PEBBLES.push({
    x: hash2(i, 7, 2111) * W,
    z: hash2(i, 13, 2221) * D,
    r: 0.75 + hash2(i, 19, 2333) * 1.15,
    tone: Math.floor(hash2(i, 23, 2447) * 6),
    lift: hash2(i, 29, 2551) > 0.65 ? 1 : 0,
  });
}

// Clustered golden-sage dry steppe bunchgrass tufts (wrapped seamlessly across X/Z seams)
const TUFT_CLUSTERS = [
  { cx: 11, cz: 14, count: 7, rad: 4.5 },
  { cx: 48, cz: 9, count: 6, rad: 4.2 },
  { cx: 76, cz: 36, count: 7, rad: 5.0 },
  { cx: 29, cz: 58, count: 7, rad: 4.5 },
  { cx: 61, cz: 69, count: 6, rad: 4.0 },
  { cx: 3, cz: 77, count: 6, rad: 4.2 },
];

const TUFT_BLADES = [];
TUFT_CLUSTERS.forEach((cl, ci) => {
  for (let b = 0; b < cl.count; b++) {
    const ang = hash2(ci, b, 3001) * TWO_PI;
    const dist = 0.4 + hash2(ci, b, 3049) * cl.rad;
    TUFT_BLADES.push({
      x: wrap(Math.round(cl.cx + Math.cos(ang) * dist), W),
      z: wrap(Math.round(cl.cz + Math.sin(ang) * dist), D),
      h: 2 + Math.floor(hash2(ci, b, 3109) * 3),
      tone: Math.floor(hash2(ci, b, 3187) * 8),
      isTipSage: hash2(ci, b, 3251) > 0.45,
    });
  }
});

// Natural weathered steppe palette (softer cracks, blended alkali dust -> gravel)
const SUBSOIL_PAL = [0x54402c, 0x5d4731, 0x674f37, 0x4b3927];
const LOAM_PAL = [
  0xb68d58, 0xbf9660, 0xc79e67, 0xaa814f,
  0xa07848, 0xb18854, 0xcca570, 0xc19863,
];
const LOAM_SUNLIT_PAL = [
  0xcca46e, 0xd4ad77, 0xdab682, 0xc49c66,
];
const CRACK_PAL = [
  0x6b5238, 0x765b3f, 0x5f4831, 0x7e6244,
];
const SHOULDER_PAL = [
  0x947349, 0x8a6a42, 0x9e7c50,
];
const ALKALI_DUST_PAL = [
  0xc9b38a, 0xc4ae85, 0xd0ba92, 0xbfa87f,
];
const ALKALI_GRAVEL_PAL = [
  0xcfbda0, 0xd6c5a9, 0xc6b496, 0xdbd0b8, 0xbead90, 0xcbbaa0,
];
const PEBBLE_PAL = [
  0x7c7468, 0x908677, 0x6b645a, 0xa29683, 0x857b6d, 0x5f5951,
];
const GRASS_BASE_PAL = [
  0x6a7042, 0x777d4a, 0x5e653a, 0x84824c,
];
const GRASS_TIP_PAL = [
  0xb8a65a, 0xc7b364, 0xa69b52, 0xd0bc6f, 0x8f9459, 0x9ea260,
];

function fillGrid(g) {
  const plateTop = new Int16Array(W * D);

  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const idx = z * W + x;

      // Stronger organic periodic domain warp so desiccation cracks wander naturally
      const wx = x
        + Math.sin((z / D) * TWO_PI * 2 + 0.35) * 2.4
        + Math.cos((x / W) * TWO_PI * 3 - 0.5) * 1.15
        + (periodicValueNoise(x, z, 6, 6, 701) - 0.5) * 2.2;
      const wz = z
        + Math.cos((x / W) * TWO_PI * 2 - 0.65) * 2.4
        + Math.sin((z / D) * TWO_PI * 3 + 0.4) * 1.15
        + (periodicValueNoise(x, z, 6, 6, 709) - 0.5) * 2.2;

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
      const macroGrain = periodicValueNoise(x, z, 5, 5, 811);
      const microGrain = periodicValueNoise(x, z, 14, 14, 827);

      const isAlkaliCore = washField > 0.88;
      const isAlkaliDust = !isAlkaliCore && washField > 0.44;

      // Soften crack width and fade cracks organically where alkali wash or fine dust gathers
      const crackMask = periodicValueNoise(x, z, 4, 4, 853);
      const isDeepCrack = edgeDist < 0.88 && !isAlkaliCore && crackMask > 0.22;
      const isCrackShoulder = !isDeepCrack && edgeDist < 1.95 && !isAlkaliCore && crackMask > 0.16;

      let topY = 6 + (nearest.heightBias && edgeDist > 2.4 ? 1 : 0);
      let topCol = LOAM_PAL[nearest.toneIdx % LOAM_PAL.length];
      let topMat = 'soil';

      if (isDeepCrack) {
        // Natural desiccation fissure (y=5) so cracks read crisply without stark 3-voxel cliff seams
        topY = 5;
        const cIdx = Math.floor(hash2(wrap(x, W), wrap(z, D), 4001) * CRACK_PAL.length);
        topCol = CRACK_PAL[cIdx];
        topMat = 'soil';
      } else if (isAlkaliCore) {
        topY = washField > 1.32 ? 5 : 6;
        const aIdx = Math.floor(periodicValueNoise(x, z, 10, 10, 4111) * ALKALI_GRAVEL_PAL.length);
        topCol = ALKALI_GRAVEL_PAL[Math.min(ALKALI_GRAVEL_PAL.length - 1, aIdx)];
        topMat = 'stone';
        if (hash2(wrap(x, W), wrap(z, D), 4177) > 0.82) {
          topCol = PEBBLE_PAL[Math.floor(hash2(wrap(x, W), wrap(z, D), 4219) * PEBBLE_PAL.length)];
          topMat = 'stone';
        }
      } else {
        // Sun-baked ochre/tan loam plate top with strictly periodic grain modulation
        if (isAlkaliDust && microGrain > 0.42) {
          topCol = ALKALI_DUST_PAL[Math.floor(hash2(wrap(x, W), wrap(z, D), 4391) * ALKALI_DUST_PAL.length)];
          topMat = 'sand';
        } else if (isCrackShoulder) {
          topCol = SHOULDER_PAL[Math.floor(hash2(wrap(x, W), wrap(z, D), 4447) * SHOULDER_PAL.length)];
          topMat = 'soil';
          topY = 6;
        } else if (topY >= 7 && macroGrain > 0.56) {
          topCol = LOAM_SUNLIT_PAL[Math.floor(microGrain * LOAM_SUNLIT_PAL.length) % LOAM_SUNLIT_PAL.length];
          topMat = 'soil';
        } else {
          const idxMix = Math.floor((macroGrain * 0.6 + microGrain * 0.4) * LOAM_PAL.length);
          topCol = LOAM_PAL[(nearest.toneIdx + idxMix) % LOAM_PAL.length];
          topMat = 'soil';
        }
      }

      // Embedded wind-polished pebbles (toroidally wrapped)
      for (let p = 0; p < PEBBLES.length; p++) {
        const pb = PEBBLES[p];
        const dx = toroidalDelta(x, pb.x, W);
        const dz = toroidalDelta(z, pb.z, D);
        if (dx * dx + dz * dz <= pb.r * pb.r) {
          topCol = PEBBLE_PAL[pb.tone];
          topMat = 'stone';
          if (pb.lift && dx * dx + dz * dz < 0.55) {
            topY = Math.min(8, Math.max(topY, 6) + 1);
          }
          break;
        }
      }

      plateTop[idx] = topY;

      // Solid fill y = 0..topY (grounded at y = 0, zero holes, zero hollow undersides)
      for (let y = 0; y <= topY; y++) {
        if (y === topY) {
          g.set(x, y, z, topCol, topMat);
        } else if (y === topY - 1 && topY >= 5) {
          const midCol = topMat === 'stone'
            ? ALKALI_GRAVEL_PAL[4]
            : LOAM_PAL[(nearest.toneIdx + 3) % LOAM_PAL.length];
          g.set(x, y, z, midCol, topMat === 'stone' ? 'stone' : 'soil');
        } else {
          const sIdx = Math.floor(hash2(wrap(x, W), y * 7 + wrap(z, D), 5003) * SUBSOIL_PAL.length);
          g.set(x, y, z, SUBSOIL_PAL[sIdx], 'soil');
        }
      }
    }
  }

  // Clustered golden-sage dry steppe bunchgrass tufts (solid anchored columns)
  for (let i = 0; i < TUFT_BLADES.length; i++) {
    const b = TUFT_BLADES[i];
    const baseTop = plateTop[b.z * W + b.x];
    const tipY = Math.min(11, Math.max(8, baseTop + b.h));
    for (let y = baseTop; y <= tipY; y++) {
      const isTop = y >= tipY - 1;
      const col = isTop
        ? GRASS_TIP_PAL[(b.tone + (b.isTipSage ? 4 : 0)) % GRASS_TIP_PAL.length]
        : GRASS_BASE_PAL[b.tone % GRASS_BASE_PAL.length];
      g.set(b.x, y, b.z, col, 'foliage');
    }
    // Neighboring collar blades so tufts read as natural fanned clumps
    const dirs = [
      [i % 2 === 0 ? 1 : -1, 0],
      [0, i % 3 === 0 ? 1 : -1],
    ];
    for (let d = 0; d < dirs.length; d++) {
      if (d === 1 && hash2(i, d, 5209) < 0.45) continue;
      const nx = wrap(b.x + dirs[d][0], W);
      const nz = wrap(b.z + dirs[d][1], D);
      const nBase = plateTop[nz * W + nx];
      const nTip = Math.min(9, nBase + 1);
      for (let y = nBase; y <= nTip; y++) {
        const col = y === nTip
          ? GRASS_TIP_PAL[(b.tone + d) % GRASS_TIP_PAL.length]
          : GRASS_BASE_PAL[(b.tone + 1) % GRASS_BASE_PAL.length];
        g.set(nx, y, nz, col, 'foliage');
      }
    }
  }

  g.pruneFloatingVoxels();
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);
  fillGrid(g);
  return finish(id, g, ctx, {
    entryId,
    spec,
    surfaceZoneSpec,
    dryShell: true,
    fluidContainers: EMPTY_LIST,
    fluidSources: EMPTY_LIST,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
