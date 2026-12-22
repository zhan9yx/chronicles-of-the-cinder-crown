/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/standalone/w7_wonder_c9_clu_severed_bridge_satchel.js
 * Standalone V3 micro-voxel rare encounter clue site: Severed Rope Bridge Courier Satchel (W-DRY).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 88;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c9_clu_severed_bridge_satchel';

export const spec = Object.freeze({
  id: entryId,
  name: 'Severed Rope Bridge Courier Satchel',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'clue_site', 'severed_bridge', 'courier_satchel']),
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
    id: 'recover_satchel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.5, y: 1.2, z: 1.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.5, y: 1.45, z: 0.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.5, y: 1.2, z: 1.8 }) }),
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
      id: 'retrieve_courier_satchel',
      kind: 'clue',
      socket: 'recover_satchel',
      at: Object.freeze([0.5, 1.45, 0.6]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'windy_canyon_precipice',
  sunElevationDeg: 34,
  sunColor: 0xffe8c2,
  ambientColor: 0x6f7f8c,
  ambientIntensity: 0.7,
  fogColor: 0xb8c5cf,
  fogDensity: 0.006,
  mistLayerHeightM: 0.35,
});

function hash2i(x, z, seed = 7207) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 7211) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 7207) {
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

function fbm2(x, z, seed = 7207) {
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

function noise3(x, y, z, seed = 7211) {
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

  const rockDark = paint('plaster', 0x4b4844);
  const rockMid = paint('plaster', 0x6e675e);
  const moss = paint('plaster', 0x446342);
  const postWood = paint('timber', 0x5c422c);
  const plankOak = paint('timber', 0x7d5d3d);
  const hempRope = paint('silk', 0xb89a6a);
  const leather = paint('fur', 0x6b3e24);
  const brass = paint('metal', 0xc99c4a);
  const waxSeal = paint('glaze', 0xc92a2a);

  // 1. Steep canyon cliff ledge grounded at y = 0 dropping off toward +Z
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.045, z * 0.045, 7213);
      const warpB = fbm2(x * 0.09, z * 0.09, 7219);
      const maxR = 52 + warpA * 5;
      if (dist + warpA * 3.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warpA * 3.5 - (maxR - 10)) / 10, 0, 1);

      let baseH = 5;
      if (z < CZ + 4 + warpB * 3) {
        baseH = 26 + warpB * 3.0;
      } else if (z < CZ + 14 + warpB * 3) {
        baseH = 26 - (z - (CZ + 4 + warpB * 3)) * 2.1;
      }
      const topY = clamp(Math.round(baseH * Math.pow(edgeT, 0.72)), 1, 34);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 7229);
        const n = noise3(x * 0.16, wY * 0.2, z * 0.16, 7237);
        g.set(x, y, z, y === topY && n > 0.58 && z < CZ + 4 ? moss(x, y, z) : (n > 0.5 ? rockMid(x, y, z) : rockDark(x, y, z)), y === topY && n > 0.58 && z < CZ + 4 ? 'moss' : 'stone');
      }
    }
  }

  // 2. Twin timber bridge anchor posts on the cliff lip & cleanly severed hemp cables
  g.box(CX - 18, 22, CZ - 6, CX - 13, 52, CZ - 1, postWood, 'wood');
  g.box(CX + 13, 22, CZ - 6, CX + 18, 52, CZ - 1, postWood, 'wood');
  g.box(CX - 19, 48, CZ - 7, CX - 12, 51, CZ, brass, 'metal');
  g.box(CX + 12, 48, CZ - 7, CX + 19, 51, CZ, brass, 'metal');

  // Severed rope cables dangling sharply off the cliff edge
  strand(g, [[CX - 15, 47, CZ], [CX - 15, 42, CZ + 10], [CX - 14, 24, CZ + 18]], hempRope, 1.0, 'silk');
  strand(g, [[CX + 15, 47, CZ], [CX + 15, 40, CZ + 9], [CX + 16, 20, CZ + 17]], hempRope, 1.0, 'silk');

  // Dangling broken oak bridge planks hanging over the drop
  for (let i = 0; i < 4; i++) {
    const pz = CZ + 4 + i * 4.2;
    const py = 25 - i * 4.2;
    g.box(CX - 13, py, pz, CX + 13, py + 1, pz + 2, plankOak, 'wood');
  }

  // 3. Twisted root snagging the brass-buckled leather courier satchel with crimson wax seal
  strand(g, [[CX + 10, 26, CZ - 4], [CX + 10, 24, CZ + 6], [CX + 8, 17, CZ + 11]], postWood, 1.1, 'wood');
  g.box(CX + 6, 20, CZ + 6, CX + 13, 27, CZ + 11, leather, 'fur');
  g.box(CX + 8, 22, CZ + 11, CX + 11, 24, CZ + 12, brass, 'metal');
  g.ellipsoid(CX + 9.5, 25, CZ + 11.5, 1.4, 1.4, 0.7, waxSeal, 'mineral');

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
