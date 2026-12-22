/**
 * @file src/content/packs/biomes/random_biome_landmarks/standalone/w7_wonder_c8_lnd_boulder_windbreak_hollow.js
 * Standalone V3 micro-voxel biome landmark: Tumbled-Boulder Windbreak Hollow (W-DRY).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 88;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c8_lnd_boulder_windbreak_hollow';

export const spec = Object.freeze({
  id: entryId,
  name: 'Tumbled-Boulder Windbreak Hollow',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'landmark', 'boulder_shelter', 'windbreak']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.7 }) }),
  }),
  Object.freeze({
    id: 'shelter_alcove',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3, z: 1.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.65, z: 0.3 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3, z: 1.9 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 0.9, 2.1]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'rest_windbreak',
      kind: 'rest',
      socket: 'shelter_alcove',
      at: Object.freeze([0, 0.65, 0.3]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'windswept_granite_hollow',
  sunElevationDeg: 34,
  sunColor: 0xffe9c6,
  ambientColor: 0x73828f,
  ambientIntensity: 0.7,
  fogColor: 0xbfcad4,
  fogDensity: 0.006,
  mistLayerHeightM: 0.3,
});

function hash2i(x, z, seed = 5209) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 5227) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 5209) {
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

function fbm2(x, z, seed = 5209) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * (noise2(x * freq, z * freq, seed + i * 29) * 2 - 1);
    freq *= 2.02;
    amp *= 0.5;
  }
  return sum;
}

function noise3(x, y, z, seed = 5227) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const fz = smooth(z - iz);
  const c000 = hash3i(ix, iy, iz, seed);
  const c100 = hash3i(ix + 1, iy, iz, seed);
  const c010 = hash3i(ix, iy + 1, iz, seed);
  const c110 = hash3i(ix + 1, iy + 1, iz, seed);
  const c001 = hash3i(ix, iy, iz + 1, seed);
  const c101 = hash3i(ix + 1, iy, iz + 1, seed);
  const c011 = hash3i(ix, iy + 1, iz + 1, seed);
  const c111 = hash3i(ix + 1, iy + 1, iz + 1, seed);
  const x00 = c000 + (c100 - c000) * fx;
  const x10 = c010 + (c110 - c010) * fx;
  const x01 = c001 + (c101 - c001) * fx;
  const x11 = c011 + (c111 - c011) * fx;
  const y0 = x00 + (x10 - x00) * fy;
  const y1 = x01 + (x11 - x01) * fy;
  return y0 + (y1 - y0) * fz;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const graniteDark = paint('plaster', 0x4f5258);
  const graniteMid = paint('plaster', 0x73777f);
  const graniteLight = paint('plaster', 0x9498a1);
  const earth = paint('plaster', 0x5c4f41);
  const moss = paint('plaster', 0x4c6b48);
  const charcoal = paint('plaster', 0x222225);
  const hearthWood = paint('timber', 0x523b2a);

  // 1. Dry gravelly earth pad grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.045, z * 0.045, 5231);
      const maxR = 52 + warp * 5;
      if (dist + warp * 3.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 3.5 - (maxR - 10)) / 10, 0, 1);
      const topY = clamp(Math.round((5 + warp * 1.6) * Math.pow(edgeT, 0.72)), 1, 9);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 5237);
        const n = noise3(x * 0.16, wY * 0.2, z * 0.16, 5261);
        g.set(x, y, z, y === topY && n > 0.62 ? moss(x, y, z) : earth(x, y, z), 'stone');
      }
    }
  }

  // 2. Massive tumbled granite boulders leaning inward to form a windbreak hollow
  const boulders = [
    { cx: CX - 20, cy: 26, cz: CZ - 4, rx: 16, ry: 24, rz: 18 },
    { cx: CX + 20, cy: 24, cz: CZ - 6, rx: 17, ry: 22, rz: 17 },
    { cx: CX, cy: 28, cz: CZ - 22, rx: 22, ry: 25, rz: 14 },
    { cx: CX - 6, cy: 48, cz: CZ - 10, rx: 19, ry: 12, rz: 15 },
    { cx: CX + 22, cy: 14, cz: CZ + 18, rx: 11, ry: 11, rz: 10 },
    { cx: CX - 24, cy: 12, cz: CZ + 16, rx: 9, ry: 10, rz: 9 },
  ];
  for (const b of boulders) {
    for (let y = Math.max(3, Math.floor(b.cy - b.ry)); y <= Math.min(H - 2, Math.ceil(b.cy + b.ry)); y++) {
      for (let z = Math.max(2, Math.floor(b.cz - b.rz)); z <= Math.min(D - 2, Math.ceil(b.cz + b.rz)); z++) {
        for (let x = Math.max(2, Math.floor(b.cx - b.rx)); x <= Math.min(W - 2, Math.ceil(b.cx + b.rx)); x++) {
          const warp = fbm2(x * 0.08 + y * 0.05, z * 0.08, 5273 + Math.round(b.cx));
          const d = Math.hypot((x - b.cx) / b.rx, (y - b.cy) / b.ry, (z - b.cz) / b.rz);
          if (d + warp * 0.16 <= 1.0) {
            const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 5279);
            const n = noise3(x * 0.15, wY * 0.19, z * 0.15, 5281);
            const col = y > b.cy + b.ry * 0.5 && n > 0.58 ? moss(x, y, z) : n > 0.62 ? graniteLight(x, y, z) : n > 0.3 ? graniteMid(x, y, z) : graniteDark(x, y, z);
            g.set(x, y, z, col, 'stone');
          }
        }
      }
    }
  }

  // 3. Sheltered cold fire-ring hearth & stacked dry firewood inside the alcove
  g.ellipsoid(CX, 6, CZ + 6, 5.2, 1.8, 5.2, graniteDark, 'stone');
  g.ellipsoid(CX, 7, CZ + 6, 3.0, 1.2, 3.0, charcoal, 'stone');
  g.box(CX + 7, 5, CZ + 4, CX + 13, 8, CZ + 8, hearthWood, 'wood');

  return finish(id, g, ctx, {
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    spec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
