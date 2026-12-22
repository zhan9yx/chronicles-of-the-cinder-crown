/**
 * @file src/content/packs/biomes/random_biome_landmarks/standalone/w7_wonder_c8_lnd_basalt_pillar_cluster.js
 * Standalone V3 micro-voxel biome landmark: Hex-Stepped Basalt Pillar Cluster (W-DRY).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 104;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c8_lnd_basalt_pillar_cluster';

export const spec = Object.freeze({
  id: entryId,
  name: 'Hex-Stepped Basalt Pillar Cluster',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'landmark', 'basalt_pillars', 'volcanic']),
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
  mood: 'highland_basalt_scree',
  sunElevationDeg: 32,
  sunColor: 0xffe8c8,
  ambientColor: 0x6e7b8a,
  ambientIntensity: 0.68,
  fogColor: 0xb0bac4,
  fogDensity: 0.0065,
  mistLayerHeightM: 0.35,
});

function hash2i(x, z, seed = 5101) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 5107) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 5101) {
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

function fbm2(x, z, seed = 5101) {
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

function noise3(x, y, z, seed = 5107) {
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

function hexDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, ax * 0.5 + az * 0.866025);
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const basaltDark = paint('plaster', 0x22262e);
  const basaltMid = paint('plaster', 0x353b46);
  const scree = paint('plaster', 0x4b5059);
  const redMoss = paint('plaster', 0x7a3b34);
  const rimeFrost = paint('plaster', 0xd8e6ed);

  // 1. Eroded volcanic scree plinth grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.045, z * 0.045, 5113);
      const maxR = 52 + warp * 5;
      if (dist + warp * 3.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 3.5 - (maxR - 10)) / 10, 0, 1);
      const topY = clamp(Math.round((5 + (1 - dist / maxR) * 6 + warp * 1.8) * Math.pow(edgeT, 0.7)), 1, 14);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 5119);
        const n = noise3(x * 0.16, wY * 0.2, z * 0.16, 5147);
        g.set(x, y, z, n > 0.55 ? scree(x, y, z) : basaltDark(x, y, z), 'basalt');
      }
    }
  }

  // 2. Stepped hexagonal basalt column cluster
  const pillars = [
    { cx: CX, cz: CZ, r: 9, h: 78, cap: 'frost' },
    { cx: CX - 14, cz: CZ - 8, r: 8.5, h: 66, cap: 'moss' },
    { cx: CX + 14, cz: CZ - 7, r: 8.5, h: 62, cap: 'frost' },
    { cx: CX - 10, cz: CZ + 13, r: 8, h: 52, cap: 'moss' },
    { cx: CX + 11, cz: CZ + 12, r: 8, h: 46, cap: 'frost' },
    { cx: CX, cz: CZ - 20, r: 7.5, h: 54, cap: 'moss' },
    { cx: CX - 24, cz: CZ + 6, r: 7, h: 38, cap: 'frost' },
    { cx: CX + 25, cz: CZ + 5, r: 7, h: 34, cap: 'moss' },
    { cx: CX - 20, cz: CZ - 20, r: 6.5, h: 32, cap: 'frost' },
    { cx: CX + 22, cz: CZ - 18, r: 6.5, h: 29, cap: 'moss' },
    { cx: CX, cz: CZ + 24, r: 6.5, h: 25, cap: 'frost' },
  ];
  for (const p of pillars) {
    for (let z = Math.floor(p.cz - p.r - 1); z <= Math.ceil(p.cz + p.r + 1); z++) {
      for (let x = Math.floor(p.cx - p.r - 1); x <= Math.ceil(p.cx + p.r + 1); x++) {
        if (x < 2 || x >= W - 2 || z < 2 || z >= D - 2) continue;
        if (hexDist(x - p.cx, z - p.cz) > p.r) continue;
        for (let y = 4; y <= p.h; y++) {
          const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 5153);
          const n = noise3(x * 0.16, wY * 0.22, z * 0.16, 5167);
          if (y >= p.h - 1) {
            g.set(x, y, z, p.cap === 'frost' ? rimeFrost(x, y, z) : redMoss(x, y, z), p.cap === 'frost' ? 'mineral' : 'moss');
          } else {
            g.set(x, y, z, n > 0.5 ? basaltMid(x, y, z) : basaltDark(x, y, z), 'basalt');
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
