/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/standalone/w7_wonder_c10_run_broken_checker_pavement.js
 * Standalone Wave S2W7B-W03 ancient ruins wonder (W-DRY):
 * Fractured marble-and-slate checkerboard courtyard slabs constructed via
 * explicit slab-grid loops (zero modulo checkerboards), moss-filled seams,
 * and fallen fluted column drum segments.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_broken_checker_pavement';

const VOXEL_SIZE = 0.05;
const W = 88;
const H = 64;
const D = 88;
const CX = Math.floor(W / 2);
const CZ = Math.floor(D / 2);

const lx = (vx) => +((vx - CX) * VOXEL_SIZE).toFixed(4);
const ly = (vy) => +(vy * VOXEL_SIZE).toFixed(4);
const lz = (vz) => +((vz - CZ) * VOXEL_SIZE).toFixed(4);

function hash2i(ix, iz, seed = 0) {
  let h = (ix * 374761393 + iz * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function valueNoise2D(x, z, seed = 0) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fz = smooth(z - iz);
  const a = hash2i(ix, iz, seed);
  const b = hash2i(ix + 1, iz, seed);
  const c = hash2i(ix, iz + 1, seed);
  const d = hash2i(ix + 1, iz + 1, seed);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}

function fbm2D(x, z, seed = 0, octaves = 3) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i += 1) {
    sum += valueNoise2D(x * freq, z * freq, seed + i * 41) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

function fbm3D(x, y, z, seed = 0) {
  return valueNoise2D(x + z * 0.35, y + z * 0.65, seed) * 0.6 +
    valueNoise2D(x * 1.9 - y * 0.41, z * 1.9 + y * 0.29, seed + 23) * 0.4;
}

function pose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x, y, z }),
    yaw,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_checker_pavement_clue',
    kind: 'clue',
    label: 'Inspect the fractured marble-and-slate mosaic pavement slabs',
    approachLocal: pose(lx(CX), ly(4), lz(CZ + 28), Math.PI),
    contactLocal: pose(lx(CX), ly(6), lz(CZ + 6), Math.PI),
    exitLocal: pose(lx(CX), ly(4), lz(CZ + 32), 0),
  }),
  Object.freeze({
    id: 'sock_fallen_column_rest',
    kind: 'rest',
    label: 'Rest beside the fallen fluted column drum segment',
    approachLocal: pose(lx(CX + 18), ly(6), lz(CZ - 10), -Math.PI * 0.5),
    contactLocal: pose(lx(CX + 14), ly(12), lz(CZ - 14), -Math.PI * 0.5),
    exitLocal: pose(lx(CX + 22), ly(4), lz(CZ - 10), Math.PI * 0.5),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'checker_pavement_clue',
      kind: 'clue',
      socket: 'sock_checker_pavement_clue',
      at: Object.freeze([lx(CX), ly(6), lz(CZ + 6)]),
    }),
    Object.freeze({
      id: 'fallen_drum_rest',
      kind: 'rest',
      socket: 'sock_fallen_column_rest',
      at: Object.freeze([lx(CX + 14), ly(12), lz(CZ - 14)]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.009,
  mistLayerHeightM: 0.85,
  sprayIntensity: 0.0,
  windDriftMps: 1.0,
  ambientWarmth: 0.62,
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Broken Checker Pavement',
  category: 'biome_wonder',
  biome: 'ancient_ruins',
  tags: Object.freeze(['W-DRY', 'ruins', 'pavement', 'mosaic', 'marble']),
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const loamFn = paint('plaster', 0x4b3f32);
  const turfFn = paint('thatch', 0x4d7a30);
  const mossFn = paint('thatch', 0x699a3e);
  const marbleLightFn = paint('ashlar', 0xc9c2b4);
  const marbleWarmFn = paint('ashlar', 0xb0a797);
  const slateDarkFn = paint('ashlar', 0x3b4046);
  const slateMidFn = paint('ashlar', 0x515760);
  const lichenFn = paint('plaster', 0xc29c3f);

  // 1. Organic mossy ruin courtyard mound grounded at y = 0
  for (let z = 2; z < D - 2; z += 1) {
    for (let x = 2; x < W - 2; x += 1) {
      const dx = (x - CX) / 38.0;
      const dz = (z - CZ) / 38.0;
      const dist = Math.hypot(dx, dz);
      const warp = (fbm2D(x * 0.08, z * 0.08, 15101) - 0.5) * 0.34;
      const edge = dist + warp;
      if (edge > 0.96) continue;

      const falloff = Math.max(0, Math.min(1, (0.96 - edge) / 0.32));
      const micro = (fbm2D(x * 0.16, z * 0.16, 15131) - 0.5) * 1.2;
      const top = Math.max(0, Math.round((4.0 + micro) * Math.pow(falloff, 0.72)));

      for (let y = 0; y <= top; y += 1) {
        const n = fbm2D(x * 0.18, z * 0.18, 15161);
        if (y === top) {
          g.set(x, y, z, n > 0.52 ? mossFn(x, y, z) : turfFn(x, y, z), n > 0.52 ? 'moss' : 'grass');
        } else {
          g.set(x, y, z, loamFn(x, y, z), 'earth');
        }
      }
    }
  }

  // 2. Explicit 7x7 slab-grid loop with organic missing/cracked/tilted checkerboard slabs
  const slabSize = 8;
  const seamGap = 1;
  const gridSpan = 7;
  const startX = CX - Math.floor((gridSpan * (slabSize + seamGap)) / 2);
  const startZ = CZ - Math.floor((gridSpan * (slabSize + seamGap)) / 2);

  for (let sr = 0; sr < gridSpan; sr += 1) {
    for (let sc = 0; sc < gridSpan; sc += 1) {
      const keepProb = hash2i(sc, sr, 15217);
      const edgeDist = Math.hypot(sc - 3, sr - 3);
      if (edgeDist > 3.1 && keepProb < 0.65) continue;
      if (keepProb < 0.16) continue;

      const isLight = ((sr + sc) & 1) === 0;
      const slabX0 = startX + sc * (slabSize + seamGap);
      const slabZ0 = startZ + sr * (slabSize + seamGap);
      const tilt = (hash2i(sc + 11, sr + 7, 15259) - 0.5) * 1.6;
      const baseH = 5 + (keepProb > 0.78 ? 1 : 0);

      for (let sz = 0; sz < slabSize; sz += 1) {
        for (let sx = 0; sx < slabSize; sx += 1) {
          const wx = slabX0 + sx;
          const wz = slabZ0 + sz;
          // Organic fractured corner chipping via hash noise
          const chipN = fbm2D(wx * 0.35, wz * 0.35, 15307);
          const corner = (sx === 0 || sx === slabSize - 1) && (sz === 0 || sz === slabSize - 1);
          if (corner && chipN < 0.48) continue;
          if (chipN < 0.2 && keepProb < 0.45) continue;

          const localTop = Math.round(baseH + tilt * ((sx - 3.5) / 4.0));
          for (let y = 2; y <= localTop; y += 1) {
            const n = fbm3D(wx * 0.22, y * 0.25, wz * 0.22, 15359);
            let col;
            let mat = 'ashlar';
            if (y === localTop && n < 0.14) {
              col = lichenFn(wx, y, wz);
            } else if (isLight) {
              col = n > 0.5 ? marbleLightFn(wx, y, wz) : marbleWarmFn(wx, y, wz);
            } else {
              col = n > 0.5 ? slateMidFn(wx, y, wz) : slateDarkFn(wx, y, wz);
            }
            g.set(wx, y, wz, col, mat);
          }
        }
      }
    }
  }

  // 3. Fallen fluted marble column drums resting on the northeast corner
  for (let i = 0; i < 14; i += 1) {
    const cx = CX + 10 + i * 0.85;
    const cz = CZ - 14 + i * 0.3;
    g.ellipsoid(cx, 10, cz, 1.4, 4.4, 4.4, i > 7 ? marbleLightFn : marbleWarmFn, 'ashlar');
  }
  for (let i = 0; i < 8; i += 1) {
    g.ellipsoid(CX - 16 + i * 0.5, 9, CZ - 16 - i * 0.4, 1.3, 3.8, 3.8, marbleWarmFn, 'ashlar');
  }

  // Grass & moss tufts emerging through fractured seams
  const tufts = [[CX - 6, CZ + 8], [CX + 5, CZ - 2], [CX - 10, CZ - 4], [CX + 12, CZ + 10]];
  for (const [tx, tz] of tufts) {
    strand(g, [[tx, 5, tz], [tx + 1, 9, tz + 1], [tx + 2, 12, tz + 1]], mossFn, 0.5, 'moss');
  }

  return finish(id, g, ctx, {
    entryId,
    spec,
    interactionSockets,
    atomicSpec,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
