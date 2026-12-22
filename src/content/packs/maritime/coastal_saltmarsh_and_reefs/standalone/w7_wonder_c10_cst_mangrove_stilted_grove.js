/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/standalone/w7_wonder_c10_cst_mangrove_stilted_grove.js
 * Standalone V3 micro-voxel coastal wonder: Mangrove Stilted Grove (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 98;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_cst_mangrove_stilted_grove';

export const spec = Object.freeze({
  id: entryId,
  name: 'Mangrove Stilted Grove',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'coastal', 'flora']),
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
  mood: 'warm_saltmarsh_morning',
  sunElevationDeg: 38,
  sunColor: 0xfff3d9,
  ambientColor: 0x7b988e,
  ambientIntensity: 0.68,
  fogColor: 0xc8d6d2,
  fogDensity: 0.0076,
  mistLayerHeightM: 0.45,
});

function hash2i(x, z, seed = 521) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 541) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 521) {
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

function fbm2(x, z, seed = 521) {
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

function noise3(x, y, z, seed = 541) {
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

  const sandMud = paint('plaster', 0x8f826a);
  const siltDark = paint('plaster', 0x5c5548);
  const mossTide = paint('plaster', 0x4e6c45);
  const barkRoot = paint('timber', 0x5c4738);
  const barkGrey = paint('timber', 0x7a6b5d);
  const leafOlive = paint('plaster', 0x4c7840);
  const leafDeep = paint('plaster', 0x335733);
  const leafSun = paint('plaster', 0x6b9a4f);

  // 1. Dry sandy-silt tidal mudflat bar grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 607);
      const warpB = fbm2(x * 0.09, z * 0.09, 619);
      const maxR = 54 + warpA * 5.5 + warpB * 2.5;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 11)) / 11, 0, 1);
      const bar = 6 * Math.exp(-(dist * dist) / 1100);
      const topY = clamp(Math.round((2 + bar + warpB * 2.2) * Math.pow(edgeT, 0.72)), 1, 12);

      for (let y = 0; y <= topY; y++) {
        const n = noise3(x * 0.16, y * 0.22, z * 0.16, 631);
        if (y === topY && n > 0.62) {
          g.set(x, y, z, mossTide(x, y, z), 'moss');
        } else {
          g.set(x, y, z, n > 0.48 ? sandMud(x, y, z) : siltDark(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Three stilted mangrove trunks perched on arching prop root cages
  const trees = [
    { x: CX - 8, z: CZ - 4, rootTop: 34, crownY: 72, r: 19 },
    { x: CX + 14, z: CZ + 6, rootTop: 28, crownY: 64, r: 16 },
    { x: CX - 2, z: CZ + 18, rootTop: 24, crownY: 56, r: 13 },
  ];

  for (let ti = 0; ti < trees.length; ti++) {
    const t = trees[ti];
    // Arching prop roots fanning into the mudflat
    const rootCount = ti === 0 ? 8 : 6;
    for (let ri = 0; ri < rootCount; ri++) {
      const ang = (ri / rootCount) * Math.PI * 2 + hash2i(ti, ri, 701) * 0.4;
      const spread = (ti === 0 ? 22 : 16) + hash2i(ti, ri, 709) * 6;
      const mx = t.x + Math.cos(ang) * (spread * 0.55);
      const mz = t.z + Math.sin(ang) * (spread * 0.55);
      const my = t.rootTop * 0.62 + (hash2i(ti, ri, 719) - 0.5) * 6;
      const ex = t.x + Math.cos(ang) * spread;
      const ez = t.z + Math.sin(ang) * spread;
      strand(g, [[t.x, t.rootTop, t.z], [mx, my, mz], [ex, 2, ez]], ri % 2 === 0 ? barkRoot : barkGrey, 1, 'bark');
    }

    // Main trunk rising above the root crown
    strand(g, [[t.x, t.rootTop - 2, t.z], [t.x + (ti - 1) * 3, t.crownY - 10, t.z - 2], [t.x, t.crownY, t.z]], barkRoot, 2, 'bark');

    // Layered sunlit canopy cloud
    for (let y = Math.floor(t.crownY - 8); y <= Math.min(H - 3, Math.ceil(t.crownY + 14)); y++) {
      for (let z = Math.floor(t.z - t.r - 2); z <= Math.ceil(t.z + t.r + 2); z++) {
        for (let x = Math.floor(t.x - t.r - 2); x <= Math.ceil(t.x + t.r + 2); x++) {
          if (x < 1 || x >= W - 1 || y < 1 || y >= H - 1 || z < 1 || z >= D - 1) continue;
          const n = noise3(x * 0.22, y * 0.22, z * 0.22, 809 + ti * 17);
          const dy = (y - (t.crownY + 2)) / 10;
          const d = Math.hypot((x - t.x) / t.r, dy, (z - t.z) / t.r) + (n - 0.5) * 0.42;
          if (d > 1.0) continue;
          const colFn = dy > 0.3 && n > 0.46 ? leafSun : dy < -0.25 ? leafDeep : leafOlive;
          g.set(x, y, z, colFn(x, y, z), 'leaf');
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
