/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/standalone/w7_wonder_c10_udk_fungi_azure_moss_carpet.js
 * Standalone V3 micro-voxel underdark wonder: Azure Moss Carpet (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 116;
const H = 76;
const D = 116;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_udk_fungi_azure_moss_carpet';

export const spec = Object.freeze({
  id: entryId,
  name: 'Azure Moss Carpet',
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
  mood: 'velvet_azure_undergrowth',
  sunElevationDeg: 20,
  sunColor: 0x99d6f0,
  ambientColor: 0x3b607a,
  ambientIntensity: 0.62,
  fogColor: 0x1e3345,
  fogDensity: 0.011,
  mistLayerHeightM: 0.4,
});

function hash2i(x, z, seed = 853) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 859) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 853) {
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

function fbm2(x, z, seed = 853) {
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

function noise3(x, y, z, seed = 859) {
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

  const slateDark = paint('plaster', 0x353b46);
  const limeRib = paint('plaster', 0x626b75);
  const azureDeep = paint('plaster', 0x2b5f8c);
  const azureVelvet = paint('plaster', 0x458fc4);
  const azureRim = paint('plaster', 0x70bce0);
  const sporeGlow = 0x8ef2ff;

  // 1. Undulating terraced cavern floor blanketed in azure velvet moss grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 929);
      const warpB = fbm2(x * 0.09, z * 0.09, 941);
      const maxR = 52 + warpA * 5.5 + warpB * 2.2;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 11)) / 11, 0, 1);
      const hummock = 12 * Math.exp(-(dist * dist) / 860) + (dist > 28 ? 5 : 0);
      const topY = clamp(Math.round((5 + hummock + warpB * 3.4) * Math.pow(edgeT, 0.72)), 1, 24);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 953);
        const n = noise3(x * 0.16, wY * 0.22, z * 0.16, 967);
        const depth = topY - y;
        if (depth <= 2) {
          g.set(x, y, z, n > 0.68 ? azureRim(x, y, z) : n > 0.36 ? azureVelvet(x, y, z) : azureDeep(x, y, z), 'moss');
        } else if (depth <= 4 && n > 0.56) {
          g.set(x, y, z, limeRib(x, y, z), 'stone');
        } else {
          g.set(x, y, z, slateDark(x, y, z), 'stone');
        }
      }

      // Scattered tiny glowing azure spore nodes on the moss cushions
      if (topY > 6 && dist < 40 && hash2i(x, z, 977) > 0.992) {
        g.set(x, topY + 1, z, sporeGlow, 'emissive_rune');
        if (hash2i(x, z, 983) > 0.5) g.set(x, topY + 2, z, sporeGlow, 'emissive_rune');
      }
    }
  }

  // 2. Sculpted velvety moss cushion pillows & exposed limestone ribs
  const cushions = [
    [CX - 14, 15, CZ - 8, 12, 5.8, 10],
    [CX + 16, 13, CZ + 6, 11, 5.2, 10],
    [CX - 4, 16, CZ + 14, 10, 4.8, 9],
    [CX + 8, 14, CZ - 16, 9.5, 4.5, 9],
  ];
  for (let i = 0; i < cushions.length; i++) {
    const [cx, cy, cz, rx, ry, rz] = cushions[i];
    g.ellipsoid(cx, cy, cz, rx, ry, rz, i % 2 === 0 ? azureVelvet : azureRim, 'moss');
  }
  g.ellipsoid(CX + 2, 12, CZ - 2, 7.5, 6.2, 6.0, limeRib, 'stone');
  g.ellipsoid(CX - 22, 11, CZ + 14, 6.8, 5.0, 5.5, limeRib, 'stone');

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
