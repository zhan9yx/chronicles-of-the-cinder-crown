/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/standalone/w7_wonder_c10_run_mossy_sacred_altar.js
 * Standalone V3 micro-voxel ancient ruin wonder: Mossy Sacred Altar (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 112;
const H = 86;
const D = 112;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_run_mossy_sacred_altar';

export const spec = Object.freeze({
  id: entryId,
  name: 'Mossy Sacred Altar',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'ruins', 'shrine']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 0.9, 2.0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'serene_moss_sanctuary',
  sunElevationDeg: 36,
  sunColor: 0xfff2d8,
  ambientColor: 0x6f8472,
  ambientIntensity: 0.68,
  fogColor: 0xc2cbc2,
  fogDensity: 0.0076,
  mistLayerHeightM: 0.4,
});

function hash2i(x, z, seed = 499) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 509) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 499) {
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

function fbm2(x, z, seed = 499) {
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

function noise3(x, y, z, seed = 509) {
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

  const stoneWarm = paint('ashlar', 0xaba290);
  const stoneDark = paint('ashlar', 0x736d62);
  const mossDeep = paint('plaster', 0x43683a);
  const mossLush = paint('plaster', 0x5c8547);
  const goldSeam = paint('metal', 0xc9a854);
  const bronzeBowl = paint('metal', 0x617d6d);
  const emberGlow = 0xffa64d;

  // 1. Stepped mossy sanctuary terrace grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.045, z * 0.045, 641);
      const warpB = fbm2(x * 0.09, z * 0.09, 653);
      const maxR = 48 + warpA * 5 + warpB * 2.2;
      if (dist + warpA * 3.5 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 3.5 - (maxR - 10)) / 10, 0, 1);
      let topY = Math.round((4 + warpB * 2.0) * Math.pow(edgeT, 0.72));
      if (dist < 36) topY = Math.max(topY, 9);
      if (dist < 24) topY = Math.max(topY, 13);
      topY = clamp(topY, 1, 16);

      for (let y = 0; y <= topY; y++) {
        const n = noise3(x * 0.16, y * 0.22, z * 0.16, 661);
        const depth = topY - y;
        if (depth <= 1 && n > 0.42) {
          g.set(x, y, z, n > 0.65 ? mossLush(x, y, z) : mossDeep(x, y, z), 'moss');
        } else if (dist < 36) {
          g.set(x, y, z, dist < 24 ? stoneWarm(x, y, z) : stoneDark(x, y, z), 'stone');
        } else {
          g.set(x, y, z, stoneDark(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Central monolithic mossy sacred altar table with gilded channel inlays
  g.box(CX - 14, 14, CZ - 9, CX + 14, 18, CZ + 9, stoneDark, 'stone');
  g.box(CX - 11, 19, CZ - 6, CX + 11, 29, CZ + 6, stoneWarm, 'stone');
  g.box(CX - 16, 30, CZ - 11, CX + 16, 34, CZ + 11, stoneWarm, 'stone');
  // Inlaid gilded offering channels
  g.box(CX - 12, 34, CZ - 1, CX + 12, 34, CZ + 1, goldSeam, 'metal');
  g.box(CX - 1, 34, CZ - 8, CX + 1, 34, CZ + 8, goldSeam, 'metal');
  // Lush moss draped over altar corners
  g.ellipsoid(CX - 13, 33, CZ + 8, 4.5, 2.2, 4.0, mossLush, 'moss');
  g.ellipsoid(CX + 12, 33, CZ - 7, 4.2, 2.0, 3.8, mossDeep, 'moss');

  // 3. Twin broken votive pillars flanking the back of the altar
  const pillars = [
    [CX - 22, CZ - 16, 68],
    [CX + 22, CZ - 16, 54],
  ];
  for (let pi = 0; pi < pillars.length; pi++) {
    const [px, pz, ph] = pillars[pi];
    g.box(px - 5, 13, pz - 5, px + 5, 17, pz + 5, stoneDark, 'stone');
    for (let y = 18; y <= ph; y++) {
      const n = noise3(px * 0.2, y * 0.2, pz * 0.2, 733 + pi * 17);
      if (y > ph - 4 && n < 0.45) continue;
      g.ellipsoid(px, y, pz, 4.2, 0.7, 4.2, y > ph - 6 && n > 0.65 ? mossLush : stoneWarm, y > ph - 6 && n > 0.65 ? 'moss' : 'stone');
    }
  }

  // 4. Corner stone offering braziers with bronze bowls & warm ember coals
  const braziers = [
    [CX - 22, CZ + 16],
    [CX + 22, CZ + 16],
  ];
  for (const [bx, bz] of braziers) {
    g.box(bx - 4, 10, bz - 4, bx + 4, 24, bz + 4, stoneDark, 'stone');
    g.ellipsoid(bx, 26, bz, 4.6, 2.2, 4.6, bronzeBowl, 'metal');
    g.ellipsoid(bx, 27.5, bz, 2.8, 1.4, 2.8, emberGlow, 'emissive_rune');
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
