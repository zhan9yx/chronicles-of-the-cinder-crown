/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/standalone/w7_wonder_c10_udk_fungi_coral_jade_tuft.js
 * Standalone V3 micro-voxel underdark wonder: Coral Jade Tuft (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 112;
const H = 86;
const D = 112;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_udk_fungi_coral_jade_tuft';

export const spec = Object.freeze({
  id: entryId,
  name: 'Coral Jade Tuft',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'underdark', 'fungi']),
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
  mood: 'jade_bioluminescent_nook',
  sunElevationDeg: 22,
  sunColor: 0xa4ebd2,
  ambientColor: 0x3f6b5f,
  ambientIntensity: 0.62,
  fogColor: 0x1f3630,
  fogDensity: 0.0105,
  mistLayerHeightM: 0.45,
});

function hash2i(x, z, seed = 881) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 887) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 881) {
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

function fbm2(x, z, seed = 881) {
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

function noise3(x, y, z, seed = 887) {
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

  const slateBase = paint('plaster', 0x353b3e);
  const jadeMoss = paint('plaster', 0x37735f);
  const coralJade = paint('glaze', 0x4bbf99);
  const coralMint = paint('glaze', 0x80e6be);
  const tipGlow = 0xa8ffe0;

  // 1. Eroded dark slate cavern mound grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.045, z * 0.045, 971);
      const warpB = fbm2(x * 0.09, z * 0.09, 983);
      const maxR = 45 + warpA * 5.5 + warpB * 2.2;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 10)) / 10, 0, 1);
      const mound = 13 * Math.exp(-(dist * dist) / 520);
      const topY = clamp(Math.round((3 + mound + warpB * 2.6) * Math.pow(edgeT, 0.72)), 1, 20);
      for (let y = 0; y <= topY; y++) {
        const n = noise3(x * 0.16, y * 0.22, z * 0.16, 991);
        g.set(x, y, z, y === topY && n > 0.45 ? jadeMoss(x, y, z) : slateBase(x, y, z), y === topY && n > 0.45 ? 'moss' : 'stone');
      }
    }
  }

  // 2. Branching dendritic coral-jade fungus stalks with glowing forked tips
  const stems = 20;
  for (let i = 0; i < stems; i++) {
    const az = hash2i(i, 1, 1009) * Math.PI * 2;
    const rad = 4 + hash2i(i, 2, 1013) * 18;
    const sx = CX + Math.cos(az) * rad;
    const sz = CZ + Math.sin(az) * rad;
    const sy = 12;
    const h = 34 + Math.round(hash2i(i, 3, 1019) * 34);
    const mx = sx + Math.cos(az) * 7;
    const mz = sz + Math.sin(az) * 7;
    const my = Math.round((sy + h) * 0.55);

    strand(g, [[sx, sy, sz], [mx, my, mz]], coralJade, 2, 'mineral');

    // Two forked coral arms
    for (const side of [-1, 1]) {
      const fAng = az + side * 0.55;
      const fx = clamp(mx + Math.cos(fAng) * 10, 6, W - 7);
      const fz = clamp(mz + Math.sin(fAng) * 10, 6, D - 7);
      const fy = clamp(h + side * 4, 24, H - 6);
      strand(g, [[mx, my, mz], [fx, fy, fz]], coralMint, 1, 'mineral');
      g.ellipsoid(fx, fy, fz, 1.5, 1.8, 1.5, tipGlow, 'emissive_rune');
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
