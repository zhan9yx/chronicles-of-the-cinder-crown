/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/standalone/w7_wonder_c10_run_headless_shield_colossus.js
 * Standalone V3 micro-voxel ancient ruin wonder: Headless Shield Colossus (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 112;
const H = 118;
const D = 112;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_run_headless_shield_colossus';

export const spec = Object.freeze({
  id: entryId,
  name: 'Headless Shield Colossus',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'ruins', 'colossus']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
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
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'solemn_weathered_monument',
  sunElevationDeg: 30,
  sunColor: 0xf4e8d2,
  ambientColor: 0x7b838c,
  ambientIntensity: 0.65,
  fogColor: 0xc2c7c8,
  fogDensity: 0.008,
  mistLayerHeightM: 0.4,
});

function hash2i(x, z, seed = 479) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 487) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 479) {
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

function fbm2(x, z, seed = 479) {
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

function noise3(x, y, z, seed = 487) {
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

  const stoneCarved = paint('ashlar', 0x9b9588);
  const stoneShadow = paint('ashlar', 0x6f6b62);
  const earthMound = paint('plaster', 0x5c5448);
  const mossCap = paint('plaster', 0x4f7141);
  const bronzeTrim = paint('metal', 0x628070);

  // 1. Grounded turf mound & stepped granite pedestal (min.y === 0)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 607);
      const warpB = fbm2(x * 0.09, z * 0.09, 619);
      const maxR = 46 + warpA * 5.5 + warpB * 2.2;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 10)) / 10, 0, 1);
      const topY = clamp(Math.round((5 + warpB * 2.4) * Math.pow(edgeT, 0.72)), 1, 10);
      for (let y = 0; y <= topY; y++) {
        const n = noise3(x * 0.16, y * 0.22, z * 0.16, 631);
        g.set(x, y, z, y === topY && n > 0.35 ? mossCap(x, y, z) : earthMound(x, y, z), y === topY && n > 0.35 ? 'moss' : 'stone');
      }
    }
  }

  g.box(CX - 26, 4, CZ - 22, CX + 26, 12, CZ + 22, stoneShadow, 'stone');
  g.box(CX - 21, 13, CZ - 17, CX + 21, 18, CZ + 17, stoneCarved, 'stone');

  // 2. Monumental armored greaves & legs
  g.box(CX - 15, 19, CZ - 8, CX - 4, 52, CZ + 6, stoneCarved, 'stone');
  g.box(CX + 4, 19, CZ - 8, CX + 15, 52, CZ + 6, stoneCarved, 'stone');
  // Knee cops
  g.ellipsoid(CX - 9.5, 36, CZ + 7, 5.2, 4.6, 3.0, stoneShadow, 'stone');
  g.ellipsoid(CX + 9.5, 36, CZ + 7, 5.2, 4.6, 3.0, stoneShadow, 'stone');

  // 3. Layered tassets & broad armored torso
  g.box(CX - 18, 50, CZ - 10, CX + 18, 60, CZ + 9, stoneShadow, 'stone');
  g.box(CX - 17, 61, CZ - 11, CX + 17, 94, CZ + 11, stoneCarved, 'stone');
  // Chest plate crest & bronze trim band
  g.box(CX - 12, 72, CZ + 11, CX + 12, 90, CZ + 13, stoneShadow, 'stone');
  g.box(CX - 17, 60, CZ - 11, CX + 17, 62, CZ + 12, bronzeTrim, 'metal');

  // 4. Broad pauldrons & broken headless neck stump
  g.ellipsoid(CX - 20, 91, CZ, 8.2, 7.6, 9.2, stoneCarved, 'stone');
  g.ellipsoid(CX + 20, 90, CZ, 7.5, 6.2, 8.5, stoneShadow, 'stone');
  // Jagged fractured neck stump (headless)
  for (let y = 95; y <= 104; y++) {
    for (let z = CZ - 6; z <= CZ + 6; z++) {
      for (let x = CX - 6; x <= CX + 6; x++) {
        const n = noise3(x * 0.25, y * 0.25, z * 0.25, 709);
        if (Math.hypot(x - CX, z - CZ) > 5.8 - (y - 95) * 0.18) continue;
        if (y > 99 && n < 0.45) continue;
        g.set(x, y, z, y > 100 && n > 0.7 ? mossCap(x, y, z) : stoneShadow(x, y, z), y > 100 && n > 0.7 ? 'moss' : 'stone');
      }
    }
  }

  // 5. Left arm gripping towering kiteshape tower shield planted on pedestal
  g.box(CX - 25, 58, CZ + 2, CX - 16, 86, CZ + 12, stoneCarved, 'stone');
  for (let y = 19; y <= 76; y++) {
    const t = (y - 19) / 57;
    const halfW = t < 0.55 ? 4.5 + t * 14 : 12.2;
    for (let x = Math.round(CX - 14 - halfW); x <= Math.round(CX - 14 + halfW); x++) {
      const isEdge = Math.abs(x - (CX - 14)) > halfW - 2.0 || y > 73 || y < 22;
      g.box(x, y, CZ + 12, x, y, CZ + 15, isEdge ? bronzeTrim : stoneCarved, isEdge ? 'metal' : 'stone');
    }
  }
  // Shield central boss emblem
  g.ellipsoid(CX - 14, 54, CZ + 16, 3.8, 5.4, 2.2, bronzeTrim, 'metal');

  // 6. Fallen head chunk resting at base on the right side
  g.ellipsoid(CX + 26, 11, CZ + 14, 6.2, 5.8, 6.0, stoneCarved, 'stone');
  g.ellipsoid(CX + 26, 15.8, CZ + 14, 5.2, 1.8, 5.0, mossCap, 'moss');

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
