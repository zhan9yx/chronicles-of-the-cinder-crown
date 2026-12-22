/**
 * @file src/content/packs/biomes/random_biome_landmarks/standalone/w7_wonder_c8_lnd_woodland_hunter_lean_to.js
 * Standalone V3 micro-voxel biome landmark: Woodland Bark-Roof Hunter Lean-To (W-DRY).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 88;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c8_lnd_woodland_hunter_lean_to';

export const spec = Object.freeze({
  id: entryId,
  name: 'Woodland Bark-Roof Hunter Lean-To',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'landmark', 'shelter', 'hunter_lean_to']),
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
    id: 'shelter_bed',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.3, z: 1.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.65, z: 0.2 }) }),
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
      id: 'rest_lean_to',
      kind: 'rest',
      socket: 'shelter_bed',
      at: Object.freeze([0, 0.65, 0.2]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'woodland_ranger_camp',
  sunElevationDeg: 32,
  sunColor: 0xffecc8,
  ambientColor: 0x617a59,
  ambientIntensity: 0.7,
  fogColor: 0xaebda8,
  fogDensity: 0.006,
  mistLayerHeightM: 0.3,
});

function hash2i(x, z, seed = 6421) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 6427) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 6421) {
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

function fbm2(x, z, seed = 6421) {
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

function noise3(x, y, z, seed = 6427) {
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

  const grass = paint('plaster', 0x4b7042);
  const soil = paint('plaster', 0x524234);
  const pinePole = paint('timber', 0x6b4e33);
  const barkRoof = paint('thatch', 0x8a6d49);
  const birchBark = paint('thatch', 0xd6cfc2);
  const stoneRing = paint('plaster', 0x5d6166);
  const emberGlow = paint('glaze', 0xf27d29);

  // 1. Mossy woodland clearing grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.045, z * 0.045, 6449);
      const maxR = 52 + warp * 5;
      if (dist + warp * 3.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 3.5 - (maxR - 10)) / 10, 0, 1);
      const topY = clamp(Math.round((5 + warp * 1.4) * Math.pow(edgeT, 0.72)), 1, 9);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 6451);
        const n = noise3(x * 0.16, wY * 0.2, z * 0.16, 6469);
        g.set(x, y, z, y === topY && n > 0.35 ? grass(x, y, z) : soil(x, y, z), y === topY ? 'moss' : 'stone');
      }
    }
  }

  // 2. Pine forked front posts & ridge beam for the lean-to
  g.box(CX - 22, 5, CZ + 2, CX - 19, 44, CZ + 5, pinePole, 'wood');
  g.box(CX + 19, 5, CZ + 2, CX + 22, 44, CZ + 5, pinePole, 'wood');
  g.box(CX - 24, 42, CZ + 2, CX + 24, 45, CZ + 5, pinePole, 'wood');

  // Slanted birch-bark & thatch roof sloping back to the woodland floor
  for (let z = CZ - 26; z <= CZ + 5; z++) {
    const t = (z - (CZ - 26)) / 31;
    const ry = Math.round(7 + t * 37);
    for (let x = CX - 24; x <= CX + 24; x++) {
      const n = noise2(x * 0.2, z * 0.2, 6473);
      g.box(x, ry, z, x, ry + 2, z, n > 0.58 ? birchBark(x, ry, z) : barkRoof(x, ry, z), 'wood');
    }
  }
  // Diagonal side wind-screen poles
  strand(g, [[CX - 22, 43, CZ + 3], [CX - 22, 6, CZ - 26]], pinePole, 1.3, 'wood');
  strand(g, [[CX + 22, 43, CZ + 3], [CX + 22, 6, CZ - 26]], pinePole, 1.3, 'wood');

  // 3. Stacked dry firewood pile, stone campfire ring & hanging lantern
  g.box(CX + 24, 5, CZ - 10, CX + 34, 15, CZ + 2, pinePole, 'wood');
  g.ellipsoid(CX, 6, CZ + 20, 6.2, 2.0, 6.2, stoneRing, 'stone');
  g.ellipsoid(CX, 8, CZ + 20, 2.6, 1.8, 2.6, emberGlow, 'emissive_lamp');
  g.box(CX - 18, 34, CZ + 6, CX - 16, 39, CZ + 8, emberGlow, 'emissive_lamp');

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
