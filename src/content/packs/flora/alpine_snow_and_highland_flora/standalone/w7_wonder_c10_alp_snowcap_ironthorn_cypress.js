/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/standalone/w7_wonder_c10_alp_snowcap_ironthorn_cypress.js
 * Standalone V3 micro-voxel alpine wonder: Snowcap Ironthorn Cypress (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 104;
const H = 126;
const D = 104;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_alp_snowcap_ironthorn_cypress';

export const spec = Object.freeze({
  id: entryId,
  name: 'Snowcap Ironthorn Cypress',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'alpine', 'flora']),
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
  mood: 'sentinel_ironstone_peak',
  sunElevationDeg: 30,
  sunColor: 0xf2f4f8,
  ambientColor: 0x768599,
  ambientIntensity: 0.65,
  fogColor: 0xc2ccd8,
  fogDensity: 0.008,
  mistLayerHeightM: 0.4,
});

function hash2i(x, z, seed = 409) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 421) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 409) {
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

function fbm2(x, z, seed = 409) {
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

function noise3(x, y, z, seed = 421) {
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

  const ironstone = paint('plaster', 0x45464d);
  const ironRust = paint('plaster', 0x625048);
  const snowCap = paint('plaster', 0xe8eff6);
  const barkIron = paint('timber', 0x3f3734);
  const leafDark = paint('plaster', 0x26413c);
  const leafSlate = paint('plaster', 0x355950);

  // 1. Fractured ironstone alpine plinth wrapped in snowdrifts grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.045, z * 0.045, 509);
      const warpB = fbm2(x * 0.09, z * 0.09, 523);
      const maxR = 44 + warpA * 6 + warpB * 2.5;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 10)) / 10, 0, 1);
      const plinth = 16 * Math.exp(-(dist * dist) / 540);
      const topY = clamp(Math.round((3 + plinth + warpB * 2.8) * Math.pow(edgeT, 0.72)), 1, 22);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 541);
        const n = noise3(x * 0.16, wY * 0.22, z * 0.16, 557);
        const depth = topY - y;
        if (depth <= 1 && n > 0.36) {
          g.set(x, y, z, snowCap(x, y, z), 'mineral');
        } else if (n > 0.62) {
          g.set(x, y, z, ironRust(x, y, z), 'stone');
        } else {
          g.set(x, y, z, ironstone(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Fluted charcoal-bark trunk with jagged ironthorn spurs at the base
  const topH = 114;
  for (let y = 12; y <= topH; y++) {
    const t = (y - 12) / (topH - 12);
    const r = Math.max(1.0, 5.2 * (1 - t * 0.8));
    g.ellipsoid(CX, y, CZ, r, 0.7, r, barkIron, 'bark');
  }

  const thorns = [
    [[CX + 3, 22, CZ + 2], [CX + 12, 26, CZ + 8]],
    [[CX - 3, 28, CZ + 1], [CX - 13, 33, CZ + 6]],
    [[CX + 2, 34, CZ - 3], [CX + 11, 39, CZ - 9]],
    [[CX - 2, 20, CZ - 3], [CX - 11, 25, CZ - 10]],
  ];
  for (const pts of thorns) {
    strand(g, pts, barkIron, 0, 'bark');
  }

  // 3. Sculpted columnar-conical cypress foliage lobes with thick rounded snow caps
  const lobes = [
    [CX, 40, CZ, 16, 8, 15],
    [CX - 2, 52, CZ + 2, 15, 9, 14],
    [CX + 2, 64, CZ - 1, 13.5, 9, 13],
    [CX - 1, 76, CZ + 1, 11.5, 8.5, 11],
    [CX + 1, 88, CZ - 1, 9.5, 8, 9],
    [CX, 100, CZ, 7.2, 7.5, 7],
    [CX, 111, CZ, 4.8, 6.5, 4.8],
  ];

  for (let i = 0; i < lobes.length; i++) {
    const [lx, ly, lz, rx, ry, rz] = lobes[i];
    for (let y = Math.floor(ly - ry - 1); y <= Math.ceil(ly + ry + 1); y++) {
      for (let z = Math.floor(lz - rz - 1); z <= Math.ceil(lz + rz + 1); z++) {
        for (let x = Math.floor(lx - rx - 1); x <= Math.ceil(lx + rx + 1); x++) {
          if (x < 1 || x >= W - 1 || y < 1 || y >= H - 1 || z < 1 || z >= D - 1) continue;
          const n = noise3(x * 0.22, y * 0.22, z * 0.22, 701 + i * 19);
          const dy = (y - ly) / ry;
          const d = Math.hypot((x - lx) / rx, dy, (z - lz) / rz) + (n - 0.5) * 0.34;
          if (d > 1.0) continue;
          if (dy > 0.36 && n > 0.35) {
            g.set(x, y, z, snowCap(x, y, z), 'mineral');
          } else {
            g.set(x, y, z, n > 0.52 ? leafSlate(x, y, z) : leafDark(x, y, z), 'leaf');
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
