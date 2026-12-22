/**
 * @file src/content/packs/biomes/random_biome_landmarks/standalone/w7_wonder_c8_lnd_vine_hermit_grotto.js
 * Standalone V3 micro-voxel biome landmark: Vine-Curtained Hermit Rock Grotto (W-DRY).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 96;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c8_lnd_vine_hermit_grotto';

export const spec = Object.freeze({
  id: entryId,
  name: 'Vine-Curtained Hermit Rock Grotto',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'landmark', 'grotto', 'hermit']),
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
    id: 'hermit_bench',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3, z: 1.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.85, z: 0.3 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3, z: 1.8 }) }),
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
      id: 'inspect_alchemy_bench',
      kind: 'station',
      domain: 'alchemy',
      socket: 'hermit_bench',
      at: Object.freeze([0, 0.85, 0.3]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'mossy_hermit_grotto',
  sunElevationDeg: 32,
  sunColor: 0xffeec8,
  ambientColor: 0x5c7559,
  ambientIntensity: 0.66,
  fogColor: 0x3b4d39,
  fogDensity: 0.0085,
  mistLayerHeightM: 0.35,
});

function hash2i(x, z, seed = 6203) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 6211) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 6203) {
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

function fbm2(x, z, seed = 6203) {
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

function noise3(x, y, z, seed = 6211) {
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

  const sandDark = paint('plaster', 0x6b5642);
  const sandWarm = paint('plaster', 0x9c7f5f);
  const moss = paint('plaster', 0x3f6b3e);
  const vineLeaf = paint('plaster', 0x4f8042);
  const stoneBench = paint('ashlar', 0x7d7a72);
  const clayPot = paint('glaze', 0x9e5d3e);
  const candleGlow = paint('glaze', 0xffd275);

  // 1. Mossy sandstone grotto floor grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.045, z * 0.045, 6217);
      const maxR = 52 + warp * 5;
      if (dist + warp * 3.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 3.5 - (maxR - 10)) / 10, 0, 1);
      const topY = clamp(Math.round((5 + warp * 1.4) * Math.pow(edgeT, 0.72)), 1, 9);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 6221);
        const n = noise3(x * 0.16, wY * 0.2, z * 0.16, 6229);
        g.set(x, y, z, y === topY && n > 0.45 ? moss(x, y, z) : sandDark(x, y, z), y === topY ? 'moss' : 'stone');
      }
    }
  }

  // 2. Curved overhanging sandstone grotto shell
  for (let z = 12; z <= 68; z++) {
    for (let x = 14; x <= W - 14; x++) {
      const dx = x - CX;
      const dz = z - (CZ - 10);
      const ang = Math.atan2(dz, dx);
      if (ang > 0.35 && ang < Math.PI - 0.35) continue;
      const r = Math.hypot(dx / 42, dz / 38);
      const warp = fbm2(x * 0.07, z * 0.07, 6247);
      if (r < 0.72 + warp * 0.06 || r > 1.02 + warp * 0.06) continue;
      const h = clamp(Math.round(56 + warp * 8), 22, 68);
      for (let y = 3; y <= h; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 6257);
        const n = noise3(x * 0.14, wY * 0.18, z * 0.14, 6263);
        g.set(x, y, z, y > h - 3 ? moss(x, y, z) : (n > 0.5 ? sandWarm(x, y, z) : sandDark(x, y, z)), y > h - 3 ? 'moss' : 'stone');
      }
    }
  }
  // Grotto roof overhang canopy
  g.ellipsoid(CX, 58, CZ - 16, 36, 12, 26, sandWarm, 'stone');
  g.ellipsoid(CX, 66, CZ - 16, 32, 6, 22, moss, 'moss');

  // 3. Hanging ivy vine curtain across the grotto entrance brow
  for (let x = CX - 26; x <= CX + 26; x += 6) {
    const drop = 18 + Math.round(hash2i(x, 12, 6271) * 20);
    strand(g, [[x, 58, CZ + 8], [x + 1, 58 - drop * 0.5, CZ + 10], [x - 1, 58 - drop, CZ + 9]], vineLeaf, 1.0, 'leaf');
  }

  // 4. Hermit stone workbench holding ceramic mortar & glowing beeswax candle
  g.box(CX - 12, 5, CZ - 4, CX + 12, 16, CZ + 6, stoneBench, 'stone');
  g.box(CX - 13, 16, CZ - 5, CX + 13, 18, CZ + 7, stoneBench, 'stone');
  g.ellipsoid(CX - 5, 20, CZ + 1, 2.4, 2.6, 2.4, clayPot, 'stone');
  g.box(CX + 5, 18, CZ, CX + 6, 23, CZ + 1, candleGlow, 'emissive_lamp');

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
