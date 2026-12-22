/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/standalone/w7_wonder_c10_cst_saltworker_thatch_shade.js
 * Standalone V3 micro-voxel coastal wonder: Saltworker Thatch Shade (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 118;
const H = 88;
const D = 118;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_cst_saltworker_thatch_shade';

export const spec = Object.freeze({
  id: entryId,
  name: 'Saltworker Thatch Shade',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'coastal', 'saltpan']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.7 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 0.9, 2.2]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'sun_bleached_saltpan',
  sunElevationDeg: 44,
  sunColor: 0xfff5e0,
  ambientColor: 0x8ea0a6,
  ambientIntensity: 0.72,
  fogColor: 0xd9e0e3,
  fogDensity: 0.0068,
  mistLayerHeightM: 0.25,
});

function hash2i(x, z, seed = 617) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 631) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 617) {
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

function fbm2(x, z, seed = 617) {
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

function noise3(x, y, z, seed = 631) {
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

  const earthBerm = paint('plaster', 0x9b8e74);
  const crustSalt = paint('plaster', 0xdbd7ce);
  const saltWhite = paint('plaster', 0xf2f0eb);
  const driftwood = paint('timber', 0x826d55);
  const thatchGold = paint('thatch', 0xbca062);
  const basketReed = paint('thatch', 0x997f4c);

  // 1. Compacted saltpan berm grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 709);
      const warpB = fbm2(x * 0.09, z * 0.09, 719);
      const maxR = 52 + warpA * 5 + warpB * 2.0;
      if (dist + warpA * 3.5 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 3.5 - (maxR - 10)) / 10, 0, 1);
      const topY = clamp(Math.round((6 + warpB * 1.4) * Math.pow(edgeT, 0.72)), 1, 9);
      for (let y = 0; y <= topY; y++) {
        const n = noise3(x * 0.16, y * 0.22, z * 0.16, 733);
        g.set(x, y, z, y === topY && n > 0.52 ? crustSalt(x, y, z) : earthBerm(x, y, z), 'stone');
      }
    }
  }

  // 2. Open timber shelter posts & eaves ring
  const posts = [
    [CX - 22, CZ - 16], [CX + 22, CZ - 16],
    [CX - 22, CZ + 16], [CX + 22, CZ + 16],
  ];
  for (const [px, pz] of posts) {
    g.box(px - 2, 6, pz - 2, px + 2, 46, pz + 2, driftwood, 'bark');
  }
  g.box(CX - 24, 45, CZ - 18, CX + 24, 48, CZ - 15, driftwood, 'bark');
  g.box(CX - 24, 45, CZ + 15, CX + 24, 48, CZ + 18, driftwood, 'bark');
  g.box(CX - 24, 45, CZ - 18, CX - 21, 48, CZ + 18, driftwood, 'bark');
  g.box(CX + 21, 45, CZ - 18, CX + 24, 48, CZ + 18, driftwood, 'bark');

  // 3. Pitched reed thatch roof overhanging the shade shelter
  const roofX0 = CX - 30;
  const roofX1 = CX + 30;
  const roofZ0 = CZ - 24;
  const roofZ1 = CZ + 24;
  for (let z = roofZ0; z <= roofZ1; z++) {
    const v = Math.abs(z - CZ) / 24;
    const roofY = Math.round(47 + 22 * (1 - v));
    for (let x = roofX0; x <= roofX1; x++) {
      g.box(x, roofY - 3, z, x, roofY, z, thatchGold, 'bark');
    }
  }

  // 4. Stacked bright white crystalline salt mounds & reed baskets beneath the shade
  g.ellipsoid(CX - 8, 8, CZ - 4, 10.5, 9.2, 9.0, saltWhite, 'mineral');
  g.ellipsoid(CX + 10, 8, CZ + 2, 8.8, 7.6, 8.0, saltWhite, 'mineral');
  g.ellipsoid(CX - 2, 7, CZ + 12, 6.2, 4.4, 5.8, saltWhite, 'mineral');

  g.ellipsoid(CX + 14, 9, CZ - 10, 4.2, 3.6, 4.2, basketReed, 'bark');
  g.ellipsoid(CX - 16, 9, CZ + 10, 3.8, 3.2, 3.8, basketReed, 'bark');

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
