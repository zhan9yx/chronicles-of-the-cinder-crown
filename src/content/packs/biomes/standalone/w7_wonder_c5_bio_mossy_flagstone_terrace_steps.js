/**
 * @file src/content/packs/biomes/standalone/w7_wonder_c5_bio_mossy_flagstone_terrace_steps.js
 * Standalone Wave S2W7B-W01 rural transition wonder:
 * Woodland embankment with five staggered flights of mossy ashlar flagstones,
 * dry-stone retaining cheek walls, rounded entry piers, and fern fronds.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_bio_mossy_flagstone_terrace_steps';

const VOXEL_SIZE = 0.05;
const W = 84;
const H = 72;
const D = 92;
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
    sum += valueNoise2D(x * freq, z * freq, seed + i * 37) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

function fbm3D(x, y, z, seed = 0) {
  return valueNoise2D(x + z * 0.41, y + z * 0.67, seed) * 0.6 +
    valueNoise2D(x * 1.85 - y * 0.47, z * 1.85 + y * 0.31, seed + 19) * 0.4;
}

function pose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x, y, z }),
    yaw,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_terrace_steps_base',
    kind: 'clue',
    label: 'Inspect the lower mossy flagstone step and entry piers',
    approachLocal: pose(lx(CX), ly(4), lz(CZ + 34), Math.PI),
    contactLocal: pose(lx(CX), ly(8), lz(CZ + 22), Math.PI),
    exitLocal: pose(lx(CX), ly(3), lz(CZ + 38), 0),
  }),
  Object.freeze({
    id: 'sock_terrace_steps_landing',
    kind: 'rest',
    label: 'Pause on the upper woodland stone landing',
    approachLocal: pose(lx(CX), ly(24), lz(CZ - 18), 0),
    contactLocal: pose(lx(CX), ly(26), lz(CZ - 26), 0),
    exitLocal: pose(lx(CX), ly(22), lz(CZ - 14), Math.PI),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'terrace_base_inspect',
      kind: 'clue',
      socket: 'sock_terrace_steps_base',
      at: Object.freeze([lx(CX), ly(8), lz(CZ + 22)]),
    }),
    Object.freeze({
      id: 'terrace_upper_rest',
      kind: 'rest',
      socket: 'sock_terrace_steps_landing',
      at: Object.freeze([lx(CX), ly(26), lz(CZ - 26)]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.011,
  mistLayerHeightM: 1.1,
  sprayIntensity: 0.0,
  windDriftMps: 0.9,
  ambientWarmth: 0.56,
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Mossy Flagstone Terrace Steps',
  category: 'biome_wonder',
  biome: 'rural_transition',
  tags: Object.freeze(['W-DRY', 'rural', 'terrace', 'steps', 'mossy_stone']),
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const loamFn = paint('plaster', 0x4b3829);
  const turfFn = paint('thatch', 0x46732b);
  const mossFn = paint('thatch', 0x65993b);
  const fernFn = paint('thatch', 0x3b6e28);
  const flagDarkFn = paint('ashlar', 0x585d56);
  const flagMidFn = paint('ashlar', 0x757b72);
  const flagLightFn = paint('ashlar', 0x93998f);
  const cheekStoneFn = paint('ashlar', 0x67635c);
  const lichenFn = paint('plaster', 0xb89a42);

  // 1. Organic sloped woodland embankment (rises toward -Z, tapers smoothly to y = 0)
  const heightMap = new Int16Array(W * D);
  for (let z = 2; z < D - 2; z += 1) {
    for (let x = 2; x < W - 2; x += 1) {
      const dx = (x - CX) / 36.0;
      const dz = (z - CZ) / 40.0;
      const dist = Math.hypot(dx, dz);
      const warp = (fbm2D(x * 0.07, z * 0.07, 5101) - 0.5) * 0.3;
      const edge = dist + warp;
      if (edge > 0.96) continue;

      const mask = Math.max(0, Math.min(1, (0.96 - edge) / 0.38));
      const slopeT = Math.max(0, Math.min(1, (D - 10 - z) / (D - 20)));
      const undul = (fbm2D(x * 0.09, z * 0.09, 5123) - 0.5) * 3.2;
      const stepCorridor = Math.abs(x - CX) < 16;
      const rawH = 2.0 + slopeT * 24.0 + undul;
      const top = Math.max(0, Math.round(rawH * Math.pow(mask, 0.72) * (stepCorridor ? 0.94 : 1.0)));
      heightMap[z * W + x] = top;

      for (let y = 0; y <= top; y += 1) {
        if (y === top) {
          const mossPatch = fbm2D(x * 0.14, z * 0.14, 5147);
          const col = mossPatch > 0.58 ? mossFn(x, y, z) : turfFn(x, y, z);
          g.set(x, y, z, col, mossPatch > 0.58 ? 'moss' : 'grass');
        } else {
          g.set(x, y, z, loamFn(x, y, z), 'earth');
        }
      }
    }
  }

  // 2. Five staggered ashlar flagstone flights with moss-inlaid joints
  const flights = [
    { z0: CZ + 18, z1: CZ + 29, y: 5, splitX: CX + 2 },
    { z0: CZ + 7, z1: CZ + 18, y: 10, splitX: CX - 4 },
    { z0: CZ - 4, z1: CZ + 7, y: 15, splitX: CX + 5 },
    { z0: CZ - 15, z1: CZ - 4, y: 20, splitX: CX - 2 },
    { z0: CZ - 30, z1: CZ - 15, y: 25, splitX: CX + 1 },
  ];

  for (let i = 0; i < flights.length; i += 1) {
    const fl = flights[i];
    for (let z = fl.z0; z <= fl.z1; z += 1) {
      for (let x = CX - 13; x <= CX + 13; x += 1) {
        const isJointX = Math.abs(x - fl.splitX) <= 0.5 && i < 4;
        const isFrontEdge = z === fl.z1;
        const jitter = (fbm2D(x * 0.25, z * 0.25, 5209 + i * 13) - 0.5) * 1.4;
        if (Math.abs(x - CX) > 12.2 + jitter * 0.6) continue;

        const topY = fl.y + (isFrontEdge ? 0 : Math.round(jitter * 0.25));
        for (let y = Math.max(0, topY - 4); y <= topY; y += 1) {
          if (y === topY && isJointX) {
            g.set(x, y, z, mossFn(x, y, z), 'moss');
          } else {
            const tone = fbm3D(x * 0.2, y * 0.25, z * 0.2, 5237 + i * 7);
            const col = tone > 0.68
              ? flagLightFn(x, y, z)
              : tone > 0.34
                ? flagMidFn(x, y, z)
                : flagDarkFn(x, y, z);
            g.set(x, y, z, col, 'ashlar');
          }
        }
      }
    }
    // Moss cushion tucked along the riser lip
    for (let x = CX - 12; x <= CX + 12; x += 1) {
      if (fbm2D(x * 0.22, fl.z1 * 0.22, 5279 + i) > 0.62) {
        g.set(x, fl.y, fl.z1 + 1, mossFn(x, fl.y, fl.z1 + 1), 'moss');
      }
    }
  }

  // 3. Flanking dry-stone retaining cheek walls & rounded entry piers
  for (const side of [-1, 1]) {
    const wx = CX + side * 16;
    for (let z = CZ - 28; z <= CZ + 28; z += 1) {
      const slopeT = Math.max(0, Math.min(1, (CZ + 28 - z) / 56));
      const baseTop = Math.round(6 + slopeT * 21);
      const wallW = Math.abs(z - (CZ + 25)) <= 4 ? 4.2 : 2.8;
      for (let x = Math.round(wx - wallW); x <= Math.round(wx + wallW); x += 1) {
        const edgeFade = fbm2D(x * 0.18, z * 0.18, 5303 + (side > 0 ? 11 : 0));
        const localTop = baseTop + (Math.abs(z - (CZ + 25)) <= 4 ? 5 : 2) + Math.round((edgeFade - 0.5) * 2.2);
        const minY = Math.max(0, (heightMap[z * W + x] || 1) - 2);
        for (let y = minY; y <= localTop; y += 1) {
          const n = fbm3D(x * 0.21, y * 0.24, z * 0.21, 5333);
          let col;
          let mat = 'stone';
          if (y === localTop && n > 0.64) {
            col = mossFn(x, y, z);
            mat = 'moss';
          } else if (y >= localTop - 1 && n < 0.22) {
            col = lichenFn(x, y, z);
          } else if (n > 0.6) {
            col = flagLightFn(x, y, z);
          } else {
            col = cheekStoneFn(x, y, z);
          }
          g.set(x, y, z, col, mat);
        }
      }
    }

    // Overhanging woodland fern fronds along outer cheek shoulders
    for (const fz of [CZ + 14, CZ + 2, CZ - 12]) {
      const base = Math.max(6, heightMap[fz * W + (wx + side * 5)] || 8);
      for (let k = 0; k < 3; k += 1) {
        const a = (side > 0 ? 0.2 : Math.PI - 0.2) + (k - 1) * 0.55;
        strand(g, [
          [wx + side * 4, base + 2, fz],
          [wx + side * 4 + Math.cos(a) * 5, base + 6, fz + Math.sin(a) * 4],
          [wx + side * 4 + Math.cos(a) * 9, base + 4, fz + Math.sin(a) * 8],
        ], fernFn, 0.55, 'moss');
      }
    }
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
