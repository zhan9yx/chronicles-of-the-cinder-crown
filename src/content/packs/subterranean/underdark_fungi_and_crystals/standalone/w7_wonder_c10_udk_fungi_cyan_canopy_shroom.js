/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/standalone/w7_wonder_c10_udk_fungi_cyan_canopy_shroom.js
 * Standalone V3 micro-voxel underdark wonder: Cyan Canopy Shroom (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 116;
const H = 104;
const D = 116;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_udk_fungi_cyan_canopy_shroom';

export const spec = Object.freeze({
  id: entryId,
  name: 'Cyan Canopy Shroom',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'underdark', 'fungi']),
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
  mood: 'glowing_cyan_canopy',
  sunElevationDeg: 22,
  sunColor: 0x8cebf5,
  ambientColor: 0x356470,
  ambientIntensity: 0.62,
  fogColor: 0x1b343c,
  fogDensity: 0.0105,
  mistLayerHeightM: 0.5,
});

function hash2i(x, z, seed = 907) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 919) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 907) {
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

function fbm2(x, z, seed = 907) {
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

function noise3(x, y, z, seed = 919) {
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

  const shaleDark = paint('plaster', 0x353b42);
  const mossTeal = paint('plaster', 0x356969);
  const stemIvory = paint('plaster', 0xcbd6d8);
  const capTeal = paint('glaze', 0x2f9aa8);
  const capBright = paint('glaze', 0x5ad4e0);
  const gillGlow = 0x7ef7ff;

  // 1. Mossy cavern shale plinth grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.045, z * 0.045, 1021);
      const warpB = fbm2(x * 0.09, z * 0.09, 1031);
      const maxR = 46 + warpA * 5.5 + warpB * 2.2;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 10)) / 10, 0, 1);
      const mound = 12 * Math.exp(-(dist * dist) / 560);
      const topY = clamp(Math.round((3 + mound + warpB * 2.6) * Math.pow(edgeT, 0.72)), 1, 18);
      for (let y = 0; y <= topY; y++) {
        const n = noise3(x * 0.16, y * 0.22, z * 0.16, 1039);
        g.set(x, y, z, y === topY && n > 0.44 ? mossTeal(x, y, z) : shaleDark(x, y, z), y === topY && n > 0.44 ? 'moss' : 'stone');
      }
    }
  }

  // 2. Hero giant cyan canopy shroom + 2 satellite shrooms
  const caps = [
    { x: CX, z: CZ, h: 74, r: 28, stalkR: 4 },
    { x: CX - 20, z: CZ + 14, h: 48, r: 16, stalkR: 2 },
    { x: CX + 22, z: CZ - 12, h: 38, r: 14, stalkR: 2 },
  ];

  for (let i = 0; i < caps.length; i++) {
    const c = caps[i];
    strand(g, [[c.x, 8, c.z], [c.x + (i === 0 ? 4 : -2), Math.round((8 + c.h) * 0.55), c.z + 2], [c.x, c.h - 4, c.z]], stemIvory, c.stalkR, 'mineral');

    const capH = Math.round(c.r * 0.52);
    for (let y = c.h - 6; y <= Math.min(H - 3, c.h + capH); y++) {
      for (let z = Math.max(2, Math.floor(c.z - c.r - 2)); z <= Math.min(D - 3, Math.ceil(c.z + c.r + 2)); z++) {
        for (let x = Math.max(2, Math.floor(c.x - c.r - 2)); x <= Math.min(W - 3, Math.ceil(c.x + c.r + 2)); x++) {
          const n = noise3(x * 0.2, y * 0.2, z * 0.2, 1061 + i * 17);
          const dx = (x - c.x) / c.r;
          const dz = (z - c.z) / c.r;
          const dy = (y - (c.h - 4)) / capH;
          const d = Math.hypot(dx, Math.max(0, dy), dz) + (n - 0.5) * 0.14;
          if (d > 1.0) continue;
          const rHoriz = Math.hypot(dx, dz);
          if (y <= c.h - 4 && rHoriz > 0.2 && rHoriz < 0.92) {
            g.set(x, y, z, gillGlow, 'emissive_rune');
          } else {
            g.set(x, y, z, dy > 0.45 && n > 0.52 ? capBright(x, y, z) : capTeal(x, y, z), 'mineral');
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
