/**
 * @file src/content/packs/subterranean/standalone/w7_wonder_c1_sub_s3_sunken_golden_pasture.js
 * Standalone V3 micro-voxel subterranean wonder: Sunken Golden Pasture (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 86;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c1_sub_s3_sunken_golden_pasture';

export const spec = Object.freeze({
  id: entryId,
  name: 'Sunken Golden Pasture',
  category: 'biome_wonder',
  stratumIndex: 3,
  tags: Object.freeze(['W-DRY', 'subterranean', 'stratum_3']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.3 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 0.9, 2.3]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'warm_golden_undermeadow',
  sunElevationDeg: 26,
  sunColor: 0xf4cf82,
  ambientColor: 0x7b6d54,
  ambientIntensity: 0.64,
  fogColor: 0x524632,
  fogDensity: 0.0095,
  mistLayerHeightM: 0.55,
});

function hash2i(x, z, seed = 197) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 211) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 197) {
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

function fbm2(x, z, seed = 197) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * (noise2(x * freq, z * freq, seed + i * 31) * 2 - 1);
    freq *= 2.02;
    amp *= 0.5;
  }
  return sum;
}

function noise3(x, y, z, seed = 211) {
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

  const limeDark = paint('plaster', 0x5c574d);
  const limeWarm = paint('plaster', 0x857b68);
  const goldGrass = paint('plaster', 0xc4a24d);
  const amberMoss = paint('plaster', 0xa67c37);
  const stemCream = paint('plaster', 0xd6c7a3);
  const capGold = paint('glaze', 0xd9a13b);
  const capRust = paint('plaster', 0xb06e2e);
  const sporeGlow = 0xffe07d;

  // 1. Sunken amphitheater rim framing a lush golden subterranean meadow, grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 263);
      const warpB = fbm2(x * 0.09, z * 0.09, 367);
      const maxR = 54 + warpA * 6 + warpB * 2.5;
      if (dist + warpA * 4.5 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4.5 - (maxR - 11)) / 11, 0, 1);
      const ang = Math.atan2(dz, dx);
      // Open southern entrance toward viewer
      const isMouth = ang > 0.7 && ang < 2.4;
      const rimRaise = dist > 26 && !isMouth ? Math.min(26, (dist - 26) * 1.15) : 0;
      const rawH = Math.round((8 + rimRaise + warpB * 3.0) * Math.pow(edgeT, 0.72));
      const topY = clamp(rawH, 1, 40);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 467);
        const n = noise3(x * 0.14, wY * 0.22, z * 0.14, 577);
        const depth = topY - y;
        if (depth <= 1 && dist < 32) {
          g.set(x, y, z, n > 0.45 ? goldGrass(x, y, z) : amberMoss(x, y, z), 'moss');
        } else if (depth <= 1 && n > 0.65) {
          g.set(x, y, z, amberMoss(x, y, z), 'moss');
        } else {
          g.set(x, y, z, n > 0.5 ? limeWarm(x, y, z) : limeDark(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Sculpted giant golden cap fungi cluster with glowing gills
  const mushrooms = [
    { x: CX - 10, z: CZ - 8, h: 52, r: 16, bendX: 3, bendZ: 2 },
    { x: CX + 14, z: CZ - 12, h: 42, r: 13, bendX: -2, bendZ: 3 },
    { x: CX - 20, z: CZ + 6, h: 32, r: 10, bendX: 2, bendZ: -1 },
    { x: CX + 8, z: CZ + 10, h: 28, r: 9, bendX: -2, bendZ: -2 },
    { x: CX + 22, z: CZ + 8, h: 22, r: 7, bendX: 1, bendZ: 1 },
  ];

  for (let i = 0; i < mushrooms.length; i++) {
    const m = mushrooms[i];
    const baseY = 8;
    const midX = m.x + m.bendX;
    const midZ = m.z + m.bendZ;
    const midY = Math.round((baseY + m.h) * 0.5);
    strand(g, [[m.x, baseY, m.z], [midX, midY, midZ], [m.x, m.h - 4, m.z]], stemCream, 2, 'mineral');

    // Dome cap with glowing spore underside
    for (let y = m.h - 6; y <= m.h + Math.round(m.r * 0.55); y++) {
      for (let z = Math.floor(m.z - m.r - 1); z <= Math.ceil(m.z + m.r + 1); z++) {
        for (let x = Math.floor(m.x - m.r - 1); x <= Math.ceil(m.x + m.r + 1); x++) {
          if (x < 1 || x >= W - 1 || y < 1 || y >= H - 1 || z < 1 || z >= D - 1) continue;
          const n = noise3(x * 0.22, y * 0.22, z * 0.22, 683 + i * 17);
          const dx = (x - m.x) / m.r;
          const dz = (z - m.z) / m.r;
          const dy = (y - (m.h - 4)) / (m.r * 0.58);
          const d = Math.hypot(dx, Math.max(0, dy), dz) + (n - 0.5) * 0.14;
          if (d > 1.0) continue;
          if (y <= m.h - 4 && Math.hypot(dx, dz) > 0.22 && Math.hypot(dx, dz) < 0.92) {
            g.set(x, y, z, sporeGlow, 'emissive_rune');
          } else {
            g.set(x, y, z, dy > 0.55 && n > 0.5 ? capRust(x, y, z) : capGold(x, y, z), 'mineral');
          }
        }
      }
    }
  }

  // 3. Winding flagstone path through the golden pasture
  const flags = [
    [CX, 9, CZ + 26, 3.4, 1.3, 2.8],
    [CX - 3, 9, CZ + 15, 3.2, 1.3, 2.6],
    [CX + 1, 9, CZ + 4, 3.5, 1.3, 2.8],
    [CX - 2, 9, CZ - 6, 3.2, 1.3, 2.6],
  ];
  for (const [fx, fy, fz, rx, ry, rz] of flags) {
    g.ellipsoid(fx, fy, fz, rx, ry, rz, limeWarm, 'stone');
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
