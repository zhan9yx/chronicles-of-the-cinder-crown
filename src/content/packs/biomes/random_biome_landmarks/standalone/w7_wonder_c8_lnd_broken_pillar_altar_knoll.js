/**
 * @file src/content/packs/biomes/random_biome_landmarks/standalone/w7_wonder_c8_lnd_broken_pillar_altar_knoll.js
 * Standalone V3 micro-voxel biome landmark: Broken-Pillar Sunlit Altar Knoll (W-DRY).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 88;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c8_lnd_broken_pillar_altar_knoll';

export const spec = Object.freeze({
  id: entryId,
  name: 'Broken-Pillar Sunlit Altar Knoll',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'landmark', 'altar_knoll', 'ruins']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 2.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.7 }) }),
  }),
  Object.freeze({
    id: 'altar_basin',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.7, z: 1.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.15, z: 0.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.7, z: 1.8 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 1.0, 2.1]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'offer_at_altar',
      kind: 'surface',
      socket: 'altar_basin',
      at: Object.freeze([0, 1.15, 0.2]),
      rotation: Object.freeze([0, 0, 0, 1]),
      accepts: Object.freeze(['relic', 'offering']),
      clearanceM: Object.freeze([0.6, 0.4, 0.6]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'sunlit_altar_knoll',
  sunElevationDeg: 38,
  sunColor: 0xfff0d0,
  ambientColor: 0x7a8c76,
  ambientIntensity: 0.74,
  fogColor: 0xc9d6c5,
  fogDensity: 0.0055,
  mistLayerHeightM: 0.3,
});

function hash2i(x, z, seed = 5407) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 5413) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 5407) {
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

function fbm2(x, z, seed = 5407) {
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

function noise3(x, y, z, seed = 5413) {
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

  const grass = paint('plaster', 0x4f7545);
  const earth = paint('plaster', 0x5c4d3e);
  const stonePale = paint('ashlar', 0xbdb9ad);
  const stoneAged = paint('ashlar', 0x878379);
  const moss = paint('plaster', 0x3f6642);
  const pineNeedle = paint('plaster', 0x8a6d43);

  // 1. Gentle mossy sunlit knoll grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.04, z * 0.04, 5417);
      const maxR = 52 + warp * 5;
      if (dist + warp * 3.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 3.5 - (maxR - 12)) / 12, 0, 1);
      const hill = Math.pow(Math.max(0, 1 - dist / maxR), 1.35) * 14;
      const topY = clamp(Math.round((4 + hill + warp * 1.4) * Math.pow(edgeT, 0.7)), 1, 20);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 5431);
        const n = noise3(x * 0.16, wY * 0.2, z * 0.16, 5441);
        g.set(x, y, z, y === topY ? (n > 0.45 ? grass(x, y, z) : moss(x, y, z)) : earth(x, y, z), y === topY ? 'moss' : 'stone');
      }
    }
  }

  // 2. Square cut-stone altar dais atop the knoll
  g.box(CX - 20, 14, CZ - 20, CX + 20, 19, CZ + 20, stoneAged, 'stone');
  g.box(CX - 17, 19, CZ - 17, CX + 17, 22, CZ + 17, stonePale, 'stone');

  // Central carved altar slab filled with fallen dry pine needles
  g.box(CX - 7, 22, CZ - 5, CX + 7, 27, CZ + 5, stonePale, 'stone');
  g.box(CX - 5, 27, CZ - 3, CX + 5, 27, CZ + 3, pineNeedle, 'wood');

  // 3. Standing broken pillars framing the dais corners
  const pillars = [
    { x: CX - 13, z: CZ - 13, h: 52 },
    { x: CX + 13, z: CZ - 13, h: 46 },
    { x: CX - 13, z: CZ + 13, h: 36 },
    { x: CX + 13, z: CZ + 13, h: 30 },
  ];
  for (const p of pillars) {
    g.box(p.x - 4, 22, p.z - 4, p.x + 4, 25, p.z + 4, stoneAged, 'stone');
    for (let y = 26; y <= p.h; y++) {
      g.ellipsoid(p.x, y, p.z, 3.0, 1.0, 3.0, stonePale, 'stone');
    }
    g.ellipsoid(p.x, p.h + 1, p.z, 2.8, 1.4, 2.8, moss, 'moss');
  }

  // 4. Toppled pillar drum lying on the south-west slope
  for (let i = 0; i <= 14; i++) {
    g.ellipsoid(CX - 20 - i * 1.1, 14 - i * 0.25, CZ + 16 + i * 0.4, 2.8, 2.6, 2.8, stoneAged, 'stone');
  }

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
