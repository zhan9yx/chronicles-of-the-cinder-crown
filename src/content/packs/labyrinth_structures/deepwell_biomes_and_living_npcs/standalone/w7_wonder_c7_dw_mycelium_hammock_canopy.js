/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/standalone/w7_wonder_c7_dw_mycelium_hammock_canopy.js
 * Standalone V3 micro-voxel deepwell wonder: Giant Mycelium Web Canopy (W-DRY).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 104;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c7_dw_mycelium_hammock_canopy';

export const spec = Object.freeze({
  id: entryId,
  name: 'Giant Mycelium Web Canopy',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'deepwell', 'mycelium_canopy', 'fungi']),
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
    id: 'hammock_rest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.5, z: 1.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.85, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.5, z: 1.3 }) }),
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
      id: 'rest_on_mycelium',
      kind: 'rest',
      socket: 'hammock_rest',
      at: Object.freeze([0, 1.85, 0.0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'bioluminescent_mycelium_chasm',
  sunElevationDeg: 22,
  sunColor: 0xbfe8df,
  ambientColor: 0x3b5c58,
  ambientIntensity: 0.64,
  fogColor: 0x1e302e,
  fogDensity: 0.01,
  mistLayerHeightM: 0.45,
});

function hash2i(x, z, seed = 4211) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 4217) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 4211) {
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

function fbm2(x, z, seed = 4211) {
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

function noise3(x, y, z, seed = 4217) {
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

  const rockDark = paint('plaster', 0x353942);
  const rockMid = paint('plaster', 0x4c525e);
  const moss = paint('plaster', 0x356157);
  const myceliumWhite = paint('silk', 0xe8efec);
  const myceliumCream = paint('silk', 0xcfdad5);
  const sporeGlow = paint('glaze', 0x62e6d6);
  const capAmber = paint('glaze', 0xffc859);

  // 1. Eroded chasm floor grounded at y = 0 with twin flanking rock walls
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 4229);
      const warpB = fbm2(x * 0.09, z * 0.09, 4231);
      const maxR = 54 + warpA * 4.5;
      if (dist + warpA * 3 > maxR) continue;
      const edgeT = clamp(1 - (dist + warpA * 3 - (maxR - 10)) / 10, 0, 1);

      let h = 5;
      if (Math.abs(dx) > 22) {
        h = 26 + Math.min(54, (Math.abs(dx) - 22) * 2.2) + warpB * 7;
      }
      const topY = clamp(Math.round(h * Math.pow(edgeT, 0.65)), 1, 88);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 4241);
        const n = noise3(x * 0.15, wY * 0.19, z * 0.15, 4243);
        if (y === topY && n > 0.54) {
          g.set(x, y, z, moss(x, y, z), 'moss');
        } else {
          g.set(x, y, z, n > 0.52 ? rockMid(x, y, z) : rockDark(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Two staggered snow-white woven mycelium hammocks spanning between chasm walls
  const hammocks = [
    { y0: 42, sag: 7, zMin: 34, zMax: 62 },
    { y0: 66, sag: 6, zMin: 56, zMax: 84 },
  ];
  for (const hm of hammocks) {
    for (let z = hm.zMin; z <= hm.zMax; z++) {
      const tz = (z - (hm.zMin + hm.zMax) * 0.5) / ((hm.zMax - hm.zMin) * 0.5);
      for (let x = CX - 28; x <= CX + 28; x++) {
        const tx = (x - CX) / 28;
        const droop = Math.round((1 - tx * tx) * (1 - tz * tz * 0.45) * hm.sag);
        const y = hm.y0 - droop;
        const n = noise2(x * 0.25, z * 0.25, 4259);
        g.set(x, y, z, n > 0.45 ? myceliumWhite(x, y, z) : myceliumCream(x, y, z), 'silk');
        if (n > 0.65) g.set(x, y - 1, z, myceliumCream(x, y - 1, z), 'silk');
      }
    }
    // Thick anchor mycelium cables
    strand(g, [[CX - 32, hm.y0 + 2, hm.zMin], [CX, hm.y0 - hm.sag, (hm.zMin + hm.zMax) * 0.5], [CX + 32, hm.y0 + 2, hm.zMax]], myceliumWhite, 1.3, 'silk');
    strand(g, [[CX - 32, hm.y0 + 2, hm.zMax], [CX, hm.y0 - hm.sag, (hm.zMin + hm.zMax) * 0.5], [CX + 32, hm.y0 + 2, hm.zMin]], myceliumCream, 1.1, 'silk');
  }

  // 3. Bioluminescent shelf mushrooms anchored along the chasm walls
  const shelves = [
    [CX - 26, 56, 48, 9, sporeGlow],
    [CX + 26, 50, 72, 10, sporeGlow],
    [CX - 28, 30, 70, 8, capAmber],
    [CX + 28, 76, 48, 8.5, capAmber],
  ];
  for (const [sx, sy, sz, sr, col] of shelves) {
    g.ellipsoid(sx, sy, sz, sr, 2.2, sr * 0.85, col, 'emissive_rune');
    g.ellipsoid(sx, sy - 1.5, sz, sr * 0.8, 1.2, sr * 0.65, myceliumCream, 'silk');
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
