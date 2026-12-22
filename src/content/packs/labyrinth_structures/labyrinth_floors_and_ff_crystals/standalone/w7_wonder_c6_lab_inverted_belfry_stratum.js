/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/standalone/w7_wonder_c6_lab_inverted_belfry_stratum.js
 * Standalone V3 micro-voxel labyrinth stratum wonder: Inverted Brass Belfry Stratum (W-DRY).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 112;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c6_lab_inverted_belfry_stratum';

export const spec = Object.freeze({
  id: entryId,
  name: 'Inverted Brass Belfry Stratum',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'labyrinth_stratum', 'inverted_belfry', 'clockwork']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 2.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8 }) }),
  }),
  Object.freeze({
    id: 'pendulum_bridge',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.4, y: 0.75, z: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.85, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.4, y: 0.75, z: 0 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 1.0, 2.2]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'time_escapement_crossing',
      kind: 'control',
      socket: 'pendulum_bridge',
      at: Object.freeze([0, 0.85, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'clockwork_vault_belfry',
  sunElevationDeg: 24,
  sunColor: 0xe8d5b0,
  ambientColor: 0x524c44,
  ambientIntensity: 0.6,
  fogColor: 0x26221e,
  fogDensity: 0.01,
  mistLayerHeightM: 0.4,
});

function hash2i(x, z, seed = 3109) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 3119) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 3109) {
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

function fbm2(x, z, seed = 3109) {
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

function noise3(x, y, z, seed = 3119) {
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

  const slateFloor = paint('plaster', 0x3b3d42);
  const ashlarWall = paint('ashlar', 0x6b675e);
  const ashlarDark = paint('ashlar', 0x4c4944);
  const brass = paint('metal', 0xc29848);
  const bronze = paint('metal', 0x8a6434);
  const ironChain = paint('metal', 0x343840);
  const lanternGlow = paint('glaze', 0xffd07a);

  // 1. Eroded circular subterranean floor grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.045, z * 0.045, 3121);
      const maxR = 54 + warp * 4.5;
      if (dist + warp * 3 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 3 - (maxR - 9)) / 9, 0, 1);
      const topY = clamp(Math.round((5 + warp * 1.4) * Math.pow(edgeT, 0.72)), 1, 9);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 3137);
        const n = noise3(x * 0.16, wY * 0.2, z * 0.16, 3163);
        g.set(x, y, z, n > 0.52 ? ashlarDark(x, y, z) : slateFloor(x, y, z), 'stone');
      }
    }
  }

  // 2. Four corner support piers carrying the upper vault ring
  const piers = [
    [CX - 34, CZ - 30],
    [CX + 34, CZ - 30],
    [CX - 34, CZ + 30],
    [CX + 34, CZ + 30],
  ];
  for (const [px, pz] of piers) {
    g.box(px - 6, 4, pz - 6, px + 6, 98, pz + 6, ashlarWall, 'stone');
    g.box(px - 7, 4, pz - 7, px + 7, 10, pz + 7, ashlarDark, 'stone');
    g.box(px - 7, 90, pz - 7, px + 7, 98, pz + 7, ashlarDark, 'stone');
    // Pier amber sconce
    g.box(px - 1, 28, pz + 6, px + 1, 32, pz + 7, lanternGlow, 'emissive_lamp');
  }

  // Upper vault cross-beams linking the four corner piers
  g.box(CX - 40, 92, CZ - 34, CX + 40, 100, CZ - 24, ashlarDark, 'stone');
  g.box(CX - 40, 92, CZ + 24, CX + 40, 100, CZ + 34, ashlarDark, 'stone');
  g.box(CX - 38, 92, CZ - 34, CX - 28, 100, CZ + 34, ashlarDark, 'stone');
  g.box(CX + 28, 92, CZ - 34, CX + 38, 100, CZ + 34, ashlarDark, 'stone');
  g.box(CX - 28, 94, CZ - 24, CX + 28, 102, CZ + 24, ashlarWall, 'stone');

  // 3. Inverted cut-stone bell tower hanging downward from ceiling slab
  for (let y = 94; y >= 46; y--) {
    const t = (94 - y) / 48;
    const hw = Math.round(18 - t * 11);
    const isCornice = Math.abs(t - 0.35) < 0.04 || Math.abs(t - 0.72) < 0.04;
    const w = isCornice ? hw + 2 : hw;
    for (let z = CZ - w; z <= CZ + w; z++) {
      for (let x = CX - w; x <= CX + w; x++) {
        const isShell = Math.abs(x - CX) >= w - 2 || Math.abs(z - CZ) >= w - 2;
        if (!isShell) continue;
        // Arched belfry window cutouts around upper half
        const inArchX = Math.abs(x - CX) <= 3 && y >= 68 && y <= 84;
        const inArchZ = Math.abs(z - CZ) <= 3 && y >= 68 && y <= 84;
        if (inArchX || inArchZ) continue;
        g.set(x, y, z, isCornice ? ashlarDark(x, y, z) : ashlarWall(x, y, z), 'stone');
      }
    }
  }
  // Inverted spire tip finial
  for (let y = 45; y >= 34; y--) {
    const r = Math.max(1, 3.5 - (45 - y) * 0.25);
    g.ellipsoid(CX, y, CZ, r, 1.0, r, bronze, 'metal');
  }

  // 4. Mid-level stone causeway bridge passing beneath the swinging pendulum
  g.box(CX - 40, 14, CZ - 9, CX + 40, 17, CZ + 9, ashlarWall, 'stone');
  g.box(CX - 40, 17, CZ - 9, CX + 40, 19, CZ - 8, ashlarDark, 'stone');
  g.box(CX - 40, 17, CZ + 8, CX + 40, 19, CZ + 9, ashlarDark, 'stone');
  // Bridge support arches down to floor
  g.box(CX - 34, 4, CZ - 9, CX - 26, 14, CZ + 9, ashlarDark, 'stone');
  g.box(CX + 26, 4, CZ - 9, CX + 34, 14, CZ + 9, ashlarDark, 'stone');

  // 5. Giant bronze pendulum blade swinging beside bridge & brass escapement wheel
  const pendX = CX + 10;
  strand(g, [[CX, 88, CZ], [pendX, 26, CZ]], ironChain, 1.0, 'metal');
  g.ellipsoid(pendX, 25, CZ, 6.2, 6.2, 2.2, bronze, 'metal');
  g.ellipsoid(pendX, 25, CZ, 3.4, 3.4, 2.6, brass, 'metal');

  // Interlocking brass gear wheel mounted against rear pier beam
  const gwX = CX - 14;
  const gwY = 74;
  const gwZ = CZ - 16;
  for (let dy = -12; dy <= 12; dy++) {
    for (let dx = -12; dx <= 12; dx++) {
      const r = Math.hypot(dx, dy);
      if ((r >= 8.5 && r <= 11.5) || (Math.abs(dx) <= 1.5 && r <= 10) || (Math.abs(dy) <= 1.5 && r <= 10) || r <= 2.5) {
        g.set(gwX + dx, gwY + dy, gwZ, brass(gwX + dx, gwY + dy, gwZ), 'metal');
        g.set(gwX + dx, gwY + dy, gwZ + 1, bronze(gwX + dx, gwY + dy, gwZ + 1), 'metal');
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
