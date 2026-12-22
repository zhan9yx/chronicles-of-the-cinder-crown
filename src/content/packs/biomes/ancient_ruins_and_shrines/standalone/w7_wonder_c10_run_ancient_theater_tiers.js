/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/standalone/w7_wonder_c10_run_ancient_theater_tiers.js
 * Standalone Wave S2W7B-W03 ancient ruins wonder (W-DRY):
 * Semicircular tiered limestone amphitheater seating around a sunken
 * orchestra floor with radial stair aisles and a broken Doric column stub.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_run_ancient_theater_tiers';

const VOXEL_SIZE = 0.05;
const W = 96;
const H = 72;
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
    sum += valueNoise2D(x * freq, z * freq, seed + i * 29) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

function fbm3D(x, y, z, seed = 0) {
  return valueNoise2D(x + z * 0.37, y + z * 0.65, seed) * 0.62 +
    valueNoise2D(x * 1.88 - y * 0.43, z * 1.88 + y * 0.31, seed + 17) * 0.38;
}

function pose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x, y, z }),
    yaw,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_theater_tier_seat',
    kind: 'seat',
    label: 'Sit on a weathered limestone amphitheater tier',
    approachLocal: pose(lx(CX), ly(14), lz(CZ - 18), 0),
    contactLocal: pose(lx(CX), ly(16), lz(CZ - 22), 0),
    exitLocal: pose(lx(CX), ly(10), lz(CZ - 12), Math.PI),
  }),
  Object.freeze({
    id: 'sock_theater_orchestra_clue',
    kind: 'clue',
    label: 'Inspect the sunken orchestra floor and broken column stub',
    approachLocal: pose(lx(CX), ly(4), lz(CZ + 22), Math.PI),
    contactLocal: pose(lx(CX + 14), ly(10), lz(CZ + 14), Math.PI * 0.8),
    exitLocal: pose(lx(CX), ly(4), lz(CZ + 26), 0),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'theater_stone_seat',
      kind: 'seat',
      socket: 'sock_theater_tier_seat',
      at: Object.freeze([lx(CX), ly(16), lz(CZ - 22)]),
    }),
    Object.freeze({
      id: 'theater_orchestra_clue',
      kind: 'clue',
      socket: 'sock_theater_orchestra_clue',
      at: Object.freeze([lx(CX + 14), ly(10), lz(CZ + 14)]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.009,
  mistLayerHeightM: 0.9,
  sprayIntensity: 0.0,
  windDriftMps: 1.0,
  ambientWarmth: 0.64,
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Ancient Theater Tiers',
  category: 'biome_wonder',
  biome: 'ancient_ruins',
  tags: Object.freeze(['W-DRY', 'ruins', 'theater', 'amphitheater', 'limestone']),
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const loamFn = paint('plaster', 0x4f4132);
  const turfFn = paint('thatch', 0x4d7b31);
  const mossFn = paint('thatch', 0x699a3e);
  const limeDarkFn = paint('ashlar', 0x6f6a60);
  const limeMidFn = paint('ashlar', 0x999284);
  const limeLightFn = paint('ashlar', 0xbcb5a6);
  const lichenFn = paint('plaster', 0xc9a342);

  const centerX = CX;
  const centerZ = CZ + 10;

  // 1. Organic grassy hillside base tapering smoothly to y = 0 + sunken orchestra & 5 concentric tiers
  for (let z = 2; z < D - 2; z += 1) {
    for (let x = 2; x < W - 2; x += 1) {
      const dx = (x - CX) / 42.0;
      const dz = (z - CZ) / 38.0;
      const dist = Math.hypot(dx, dz);
      const warp = (fbm2D(x * 0.08, z * 0.08, 14101) - 0.5) * 0.28;
      const edge = dist + warp;
      if (edge > 0.96) continue;

      const falloff = Math.max(0, Math.min(1, (0.96 - edge) / 0.28));
      const odx = x - centerX;
      const odz = z - centerZ;
      const r = Math.hypot(odx, odz);
      const ang = Math.atan2(odz, odx);
      const inArc = odz < 6 && r >= 13 && r <= 39;

      let top = 3;
      let isStone = false;

      if (r < 13 && odz < 12) {
        // Sunken orchestra floor
        top = 3;
        isStone = true;
      } else if (inArc) {
        const tierIdx = Math.min(4, Math.floor((r - 13) / 5.2));
        const erosion = fbm2D(x * 0.16, z * 0.16, 14153);
        // Radial stair aisle cut near center-left and center-right
        const onAisle = Math.abs(ang + Math.PI * 0.5) < 0.11 || Math.abs(ang + Math.PI * 0.78) < 0.09;
        const baseTierH = 6 + tierIdx * 6;
        if (erosion < 0.18 && tierIdx >= 3) {
          top = Math.max(3, baseTierH - 4);
          isStone = false;
        } else {
          top = onAisle ? baseTierH - 2 : baseTierH;
          isStone = true;
        }
      } else {
        const micro = (fbm2D(x * 0.14, z * 0.14, 14197) - 0.5) * 2.2;
        top = Math.max(0, Math.round((4.0 + micro) * Math.pow(falloff, 0.75)));
      }

      if (falloff < 0.99 && !isStone) {
        top = Math.max(0, Math.round(top * falloff));
      }

      for (let y = 0; y <= top; y += 1) {
        const n = fbm3D(x * 0.2, y * 0.22, z * 0.2, 14221);
        if (isStone && y >= top - 4) {
          let col = n > 0.62 ? limeLightFn(x, y, z) : n > 0.32 ? limeMidFn(x, y, z) : limeDarkFn(x, y, z);
          let mat = 'ashlar';
          if (y === top && n > 0.74) {
            col = mossFn(x, y, z);
            mat = 'moss';
          } else if (y === top && n < 0.16) {
            col = lichenFn(x, y, z);
          }
          g.set(x, y, z, col, mat);
        } else if (y === top) {
          g.set(x, y, z, n > 0.56 ? mossFn(x, y, z) : turfFn(x, y, z), n > 0.56 ? 'moss' : 'grass');
        } else {
          g.set(x, y, z, loamFn(x, y, z), 'earth');
        }
      }
    }
  }

  // 2. Broken fluted Doric column stub flanking the east edge of the orchestra
  const colX = CX + 17;
  const colZ = CZ + 14;
  g.box(colX - 4, 3, colZ - 4, colX + 4, 6, colZ + 4, limeDarkFn, 'ashlar');
  for (let y = 7; y <= 24; y += 1) {
    const breakTilt = (fbm2D(y * 0.2, 2.3, 14303) - 0.5) * 0.6;
    g.ellipsoid(colX + breakTilt, y, colZ, 3.0, 0.8, 3.0, y > 18 ? limeLightFn : limeMidFn, 'ashlar');
  }
  // Trailing moss strand on the column base
  strand(g, [[colX - 3, 14, colZ + 2], [colX - 3, 9, colZ + 3], [colX - 2, 5, colZ + 3]], mossFn, 0.6, 'moss');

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
