/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/standalone/w7_wonder_c10_udk_ruin_drow_wrought_waylamp.js
 * Standalone V3 micro-voxel underdark wonder: Drow Wrought Waylamp (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 104;
const H = 106;
const D = 104;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_udk_ruin_drow_wrought_waylamp';

export const spec = Object.freeze({
  id: entryId,
  name: 'Drow Wrought Waylamp',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'underdark', 'ruins']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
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
  mood: 'violet_underdark_waystation',
  sunElevationDeg: 20,
  sunColor: 0xc299f2,
  ambientColor: 0x4b4266,
  ambientIntensity: 0.58,
  fogColor: 0x221d33,
  fogDensity: 0.011,
  mistLayerHeightM: 0.4,
});

function hash2i(x, z, seed = 1409) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 1423) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 1409) {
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

function fbm2(x, z, seed = 1409) {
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

function noise3(x, y, z, seed = 1423) {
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

  const obsidian = paint('plaster', 0x26242f);
  const slateTrim = paint('ashlar', 0x454354);
  const wroughtIron = paint('metal', 0x3b3847);
  const silverInlay = paint('metal', 0x8d8aa6);
  const crystalShell = paint('glaze', 0x9b6ed9);
  const lampGlow = 0xd69eff;

  // 1. Dark obsidian flagstone mound grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.045, z * 0.045, 1451);
      const warpB = fbm2(x * 0.09, z * 0.09, 1459);
      const maxR = 40 + warpA * 5 + warpB * 2.0;
      if (dist + warpA * 3.5 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 3.5 - (maxR - 9)) / 9, 0, 1);
      const topY = clamp(Math.round((5 + warpB * 1.6) * Math.pow(edgeT, 0.72)), 1, 9);
      for (let y = 0; y <= topY; y++) {
        const n = noise3(x * 0.16, y * 0.22, z * 0.16, 1471);
        g.set(x, y, z, n > 0.6 && dist < 24 ? slateTrim(x, y, z) : obsidian(x, y, z), 'basalt');
      }
    }
  }

  // 2. Stepped obsidian plinth base
  g.box(CX - 12, 4, CZ - 12, CX + 12, 12, CZ + 12, obsidian, 'basalt');
  g.box(CX - 8, 13, CZ - 8, CX + 8, 18, CZ + 8, slateTrim, 'stone');

  // 3. Graceful curved wrought-iron waylamp spire & bracket hook
  strand(g, [[CX, 18, CZ - 4], [CX, 54, CZ - 4], [CX, 82, CZ - 2], [CX, 92, CZ + 6], [CX, 88, CZ + 16]], wroughtIron, 2, 'metal');
  strand(g, [[CX, 32, CZ - 4], [CX - 10, 42, CZ - 4], [CX - 14, 52, CZ - 4]], silverInlay, 0, 'metal');
  strand(g, [[CX, 32, CZ - 4], [CX + 10, 42, CZ - 4], [CX + 14, 52, CZ - 4]], silverInlay, 0, 'metal');

  // 4. Suspended faceted violet crystal lantern cage
  const lx = CX;
  const ly = 72;
  const lz = CZ + 16;
  strand(g, [[lx, 88, lz], [lx, 79, lz]], silverInlay, 0, 'metal');
  g.ellipsoid(lx, ly, lz, 6.2, 8.2, 6.2, crystalShell, 'translucent_crystal');
  g.ellipsoid(lx, ly, lz, 3.6, 5.2, 3.6, lampGlow, 'emissive_rune');
  g.ellipsoid(lx, ly + 8, lz, 4.5, 2.0, 4.5, wroughtIron, 'metal');
  g.ellipsoid(lx, ly - 8, lz, 4.2, 1.8, 4.2, wroughtIron, 'metal');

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
