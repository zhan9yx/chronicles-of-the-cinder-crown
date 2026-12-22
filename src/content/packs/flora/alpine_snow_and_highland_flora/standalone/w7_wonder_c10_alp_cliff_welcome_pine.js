/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/standalone/w7_wonder_c10_alp_cliff_welcome_pine.js
 * Standalone Wave S2W7B-W02 alpine wonder (W-DRY):
 * Wind-sculpted cliff welcome pine gripping a snow-dusted granite ledge
 * with a sweeping S-curved trunk and snow-crowned horizontal bough pads.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_alp_cliff_welcome_pine';

const VOXEL_SIZE = 0.05;
const W = 92;
const H = 108;
const D = 76;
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
    freq *= 2.02;
  }
  return sum / norm;
}

function fbm3D(x, y, z, seed = 0) {
  return valueNoise2D(x + z * 0.35, y + z * 0.65, seed) * 0.62 +
    valueNoise2D(x * 1.9 - y * 0.41, z * 1.9 + y * 0.29, seed + 19) * 0.38;
}

function pose(x, y, z, yaw = 0) {
  return Object.freeze({
    position: Object.freeze({ x, y, z }),
    yaw,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_welcome_pine_roots',
    kind: 'clue',
    label: 'Inspect the exposed pine roots gripping the alpine granite ledge',
    approachLocal: pose(lx(CX - 18), ly(8), lz(CZ + 22), Math.PI * 0.8),
    contactLocal: pose(lx(CX - 10), ly(20), lz(CZ + 6), Math.PI * 0.8),
    exitLocal: pose(lx(CX - 22), ly(6), lz(CZ + 26), -Math.PI * 0.2),
  }),
  Object.freeze({
    id: 'sock_welcome_pine_shelter',
    kind: 'rest',
    label: 'Rest beneath the wind-sculpted bough of the cliff welcome pine',
    approachLocal: pose(lx(CX + 14), ly(4), lz(CZ + 18), Math.PI),
    contactLocal: pose(lx(CX + 10), ly(6), lz(CZ + 4), Math.PI),
    exitLocal: pose(lx(CX + 18), ly(3), lz(CZ + 22), 0),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'welcome_pine_root_clue',
      kind: 'clue',
      socket: 'sock_welcome_pine_roots',
      at: Object.freeze([lx(CX - 10), ly(20), lz(CZ + 6)]),
    }),
    Object.freeze({
      id: 'welcome_pine_rest',
      kind: 'rest',
      socket: 'sock_welcome_pine_shelter',
      at: Object.freeze([lx(CX + 10), ly(6), lz(CZ + 4)]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.008,
  mistLayerHeightM: 1.0,
  sprayIntensity: 0.0,
  windDriftMps: 1.9,
  ambientWarmth: 0.45,
});

export const spec = Object.freeze({
  id: entryId,
  name: 'Cliff Welcome Pine',
  category: 'biome_wonder',
  biome: 'alpine_highland',
  tags: Object.freeze(['W-DRY', 'alpine', 'pine', 'cliff', 'snow']),
  voxelSizeMeters: VOXEL_SIZE,
  dimensionsVoxels: Object.freeze([W, H, D]),
  groundOffsetY: 0,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
});

function stampNeedlePad(g, cx, cy, cz, rx, rz, ry, needleDarkFn, needleMidFn, needleLightFn, snowFn, seed) {
  const mx = Math.ceil(rx + 2);
  const mz = Math.ceil(rz + 2);
  const my = Math.ceil(ry + 2);
  for (let y = Math.round(cy - my); y <= Math.round(cy + my); y += 1) {
    for (let z = Math.round(cz - mz); z <= Math.round(cz + mz); z += 1) {
      for (let x = Math.round(cx - mx); x <= Math.round(cx + mx); x += 1) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const nz = (z - cz) / rz;
        const warp = (fbm3D(x * 0.22, y * 0.25, z * 0.22, seed) - 0.5) * 0.42;
        if (nx * nx + ny * ny + nz * nz + warp > 1.0) continue;

        const n = fbm3D(x * 0.24, y * 0.24, z * 0.24, seed + 17);
        if (ny > 0.25 && n > 0.4) {
          g.set(x, y, z, snowFn(x, y, z), 'snow');
        } else if (n > 0.62) {
          g.set(x, y, z, needleLightFn(x, y, z), 'foliage');
        } else if (n > 0.32) {
          g.set(x, y, z, needleMidFn(x, y, z), 'foliage');
        } else {
          g.set(x, y, z, needleDarkFn(x, y, z), 'foliage');
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const graniteDarkFn = paint('ashlar', 0x4c5258);
  const graniteMidFn = paint('ashlar', 0x6d747b);
  const graniteLightFn = paint('ashlar', 0x8f969d);
  const mossFn = paint('thatch', 0x4e7834);
  const snowFn = paint('plaster', 0xedf3f9);
  const barkDarkFn = paint('timber', 0x4a3525);
  const barkMidFn = paint('timber', 0x664932);
  const needleDarkFn = paint('thatch', 0x26442c);
  const needleMidFn = paint('thatch', 0x355e3b);
  const needleLightFn = paint('thatch', 0x4c7c4d);

  // 1. Organic granite cliff outcrop on -X tapering cleanly down to y = 0 on +X
  for (let z = 2; z < D - 2; z += 1) {
    for (let x = 2; x < W - 2; x += 1) {
      const dx = (x - (CX - 14)) / 28.0;
      const dz = (z - CZ) / 31.0;
      const dist = Math.hypot(dx, dz);
      const warp = (fbm2D(x * 0.08, z * 0.08, 11101) - 0.5) * 0.32;
      const edge = dist + warp;
      if (edge > 0.96) continue;

      const falloff = Math.max(0, Math.min(1, (0.96 - edge) / 0.36));
      const cliffBias = Math.max(0, Math.min(1, (CX + 8 - x) / 30.0));
      const crag = (fbm2D(x * 0.14, z * 0.14, 11131) - 0.5) * 5.2;
      const top = Math.max(0, Math.round((4.0 + cliffBias * 20.0 + crag) * Math.pow(falloff, 0.72)));

      for (let y = 0; y <= top; y += 1) {
        const n = fbm3D(x * 0.2, y * 0.22, z * 0.2, 11173);
        let col;
        let mat = 'stone';
        if (y === top && n > 0.56) {
          col = snowFn(x, y, z);
          mat = 'snow';
        } else if (y === top && n < 0.24) {
          col = mossFn(x, y, z);
          mat = 'moss';
        } else if (n > 0.62) {
          col = graniteLightFn(x, y, z);
        } else if (n > 0.32) {
          col = graniteMidFn(x, y, z);
        } else {
          col = graniteDarkFn(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Exposed gripping roots anchored down over the granite shoulder
  const rootPts = [
    [[CX - 14, 21, CZ], [CX - 22, 15, CZ + 6], [CX - 27, 8, CZ + 10]],
    [[CX - 14, 20, CZ], [CX - 20, 14, CZ - 8], [CX - 25, 7, CZ - 12]],
    [[CX - 12, 20, CZ], [CX - 6, 13, CZ + 7], [CX - 2, 7, CZ + 11]],
  ];
  for (const pts of rootPts) {
    strand(g, pts, barkDarkFn, 1.35, 'timber');
  }

  // 3. Sweeping S-curved wind-sculpted pine trunk reaching out toward +X
  strand(g, [
    [CX - 14, 18, CZ],
    [CX - 10, 34, CZ - 2],
    [CX - 2, 50, CZ + 1],
    [CX + 6, 66, CZ + 2],
    [CX + 2, 82, CZ],
    [CX + 5, 92, CZ - 1],
  ], barkMidFn, 2.8, 'timber');

  // Prominent horizontal "welcome" bough extending out over the cliff drop
  strand(g, [
    [CX + 4, 62, CZ + 1],
    [CX + 16, 61, CZ + 3],
    [CX + 28, 63, CZ + 2],
  ], barkDarkFn, 1.85, 'timber');
  strand(g, [
    [CX - 4, 46, CZ],
    [CX - 16, 48, CZ - 4],
    [CX - 24, 50, CZ - 5],
  ], barkDarkFn, 1.5, 'timber');
  strand(g, [
    [CX + 4, 76, CZ + 1],
    [CX + 15, 78, CZ - 3],
  ], barkDarkFn, 1.4, 'timber');

  // 4. Layered snow-crowned emerald pine needle pads
  stampNeedlePad(g, CX + 28, 65, CZ + 2, 13.0, 9.5, 4.6, needleDarkFn, needleMidFn, needleLightFn, snowFn, 11213);
  stampNeedlePad(g, CX + 16, 64, CZ + 4, 10.5, 8.2, 4.0, needleDarkFn, needleMidFn, needleLightFn, snowFn, 11243);
  stampNeedlePad(g, CX - 22, 52, CZ - 5, 11.5, 8.8, 4.2, needleDarkFn, needleMidFn, needleLightFn, snowFn, 11279);
  stampNeedlePad(g, CX + 14, 80, CZ - 3, 10.0, 8.0, 3.8, needleDarkFn, needleMidFn, needleLightFn, snowFn, 11311);
  stampNeedlePad(g, CX + 3, 94, CZ - 1, 11.8, 9.2, 4.5, needleDarkFn, needleMidFn, needleLightFn, snowFn, 11353);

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
