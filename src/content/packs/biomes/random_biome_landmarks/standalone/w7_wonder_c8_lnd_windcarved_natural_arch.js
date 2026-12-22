/**
 * @file src/content/packs/biomes/random_biome_landmarks/standalone/w7_wonder_c8_lnd_windcarved_natural_arch.js
 * Standalone V3 micro-voxel biome landmark: Wind-Carved Redstone Natural Arch (W-DRY).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 104;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c8_lnd_windcarved_natural_arch';

export const spec = Object.freeze({
  id: entryId,
  name: 'Wind-Carved Redstone Natural Arch',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'landmark', 'natural_arch', 'badlands']),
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
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'desert_redstone_arch',
  sunElevationDeg: 40,
  sunColor: 0xffe4b8,
  ambientColor: 0x9e7d62,
  ambientIntensity: 0.76,
  fogColor: 0xd9b898,
  fogDensity: 0.0055,
  mistLayerHeightM: 0.25,
});

function hash2i(x, z, seed = 6301) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 6311) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 6301) {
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

function fbm2(x, z, seed = 6301) {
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

function noise3(x, y, z, seed = 6311) {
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

  const redDark = paint('plaster', 0x8f462d);
  const redOchre = paint('plaster', 0xc26e42);
  const sandPale = paint('plaster', 0xde9e68);
  const dustFloor = paint('plaster', 0xb5865b);

  // 1. Dry desert redstone valley floor grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.045, z * 0.045, 6317);
      const maxR = 54 + warp * 5;
      if (dist + warp * 3.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 3.5 - (maxR - 11)) / 11, 0, 1);
      const topY = clamp(Math.round((5 + warp * 1.8) * Math.pow(edgeT, 0.72)), 1, 10);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 6323);
        const n = noise3(x * 0.14, wY * 0.2, z * 0.14, 6329);
        g.set(x, y, z, n > 0.56 ? dustFloor(x, y, z) : redDark(x, y, z), 'stone');
      }
    }
  }

  // 2. Sweeping wind-carved sandstone arch spanning east-to-west
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = t * Math.PI;
    const ax = CX + Math.cos(ang) * 34;
    const ay = 6 + Math.sin(ang) * 66;
    const az = CZ + Math.sin(ang * 2) * 3;
    const thickness = 8.5 + (1 - Math.sin(ang)) * 6.5;
    const depthR = 11.0 + (1 - Math.sin(ang)) * 5.0;
    for (let y = Math.max(3, Math.floor(ay - thickness)); y <= Math.min(H - 2, Math.ceil(ay + thickness)); y++) {
      for (let z = Math.max(4, Math.floor(az - depthR)); z <= Math.min(D - 4, Math.ceil(az + depthR)); z++) {
        for (let x = Math.max(4, Math.floor(ax - thickness)); x <= Math.min(W - 4, Math.ceil(ax + thickness)); x++) {
          const warp = fbm2(x * 0.08 + y * 0.05, z * 0.08, 6337);
          const d = Math.hypot((x - ax) / thickness, (y - ay) / thickness, (z - az) / depthR);
          if (d + warp * 0.18 <= 1.0) {
            const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 6343);
            const band = Math.sin(wY * 0.36);
            const col = band > 0.42 ? sandPale(x, y, z) : band < -0.35 ? redDark(x, y, z) : redOchre(x, y, z);
            g.set(x, y, z, col, 'stone');
          }
        }
      }
    }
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
