/**
 * @file src/content/packs/biomes/standalone/w7_wonder_c1_biome_highland_heather_tor_moor.js
 * Standalone V3 micro-voxel biome wonder: Highland Heather Tor Moor (W-DRY).
 * Pure deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 88;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c1_biome_highland_heather_tor_moor';

export const spec = Object.freeze({
  id: entryId,
  name: 'Highland Heather Tor Moor',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY']),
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
  mood: 'breezy_highland_moor',
  sunElevationDeg: 32,
  sunColor: 0xf6e8d5,
  ambientColor: 0x7e8392,
  ambientIntensity: 0.65,
  fogColor: 0xc2c5cc,
  fogDensity: 0.008,
  mistLayerHeightM: 0.5,
});

function hash2i(x, z, seed = 53) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 71) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 53) {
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

function fbm2(x, z, seed = 53) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * (noise2(x * freq, z * freq, seed + i * 41) * 2 - 1);
    freq *= 2.02;
    amp *= 0.5;
  }
  return sum;
}

function noise3(x, y, z, seed = 71) {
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

  const graniteDark = paint('plaster', 0x62605d);
  const graniteLight = paint('plaster', 0x8b867d);
  const lichenGold = paint('plaster', 0x9b9156);
  const peatSoil = paint('plaster', 0x4f4335);
  const moorMoss = paint('plaster', 0x5f6b48);
  const heatherDeep = paint('plaster', 0x6d476c);
  const heatherBloom = paint('plaster', 0x945c8a);
  const bracken = paint('plaster', 0x85643c);
  const gorseBark = paint('timber', 0x544232);
  const gorseLeaf = paint('plaster', 0x49613b);

  // 1. Organic rolling moorland peat-and-heather knoll grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 173);
      const warpB = fbm2(x * 0.09, z * 0.09, 277);
      const maxR = 54 + warpA * 6.5 + warpB * 2.5;
      if (dist + warpA * 5 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 5 - (maxR - 12)) / 12, 0, 1);
      const knoll = 20 * Math.exp(-(dist * dist) / 1080);
      const topY = clamp(Math.round((6 + knoll + warpB * 3.1) * Math.pow(edgeT, 0.72)), 1, 32);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 389);
        const n = noise3(x * 0.14, wY * 0.2, z * 0.14, 491);
        const depth = topY - y;
        if (depth <= 1) {
          if (n > 0.68) {
            g.set(x, y, z, heatherBloom(x, y, z), 'leaf');
          } else if (n > 0.52) {
            g.set(x, y, z, heatherDeep(x, y, z), 'leaf');
          } else if (n > 0.34) {
            g.set(x, y, z, moorMoss(x, y, z), 'moss');
          } else {
            g.set(x, y, z, bracken(x, y, z), 'moss');
          }
        } else if (depth <= 3 && n > 0.52) {
          g.set(x, y, z, peatSoil(x, y, z), 'stone');
        } else {
          g.set(x, y, z, graniteDark(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Stratified wind-eroded granite tor stack with deeply undercut bedding joints
  function stampTorSlab(cx, cy, cz, rx, ry, rz, seed) {
    const x0 = Math.max(2, Math.floor(cx - rx - 3));
    const x1 = Math.min(W - 3, Math.ceil(cx + rx + 3));
    const y0 = Math.max(1, Math.floor(cy - ry - 2));
    const y1 = Math.min(H - 2, Math.ceil(cy + ry + 2));
    const z0 = Math.max(2, Math.floor(cz - rz - 3));
    const z1 = Math.min(D - 3, Math.ceil(cz + rz + 3));
    for (let y = y0; y <= y1; y++) {
      for (let z = z0; z <= z1; z++) {
        for (let x = x0; x <= x1; x++) {
          const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, seed + 13);
          const n = noise3(x * 0.16, wY * 0.24, z * 0.16, seed);
          const bedNotch = Math.abs(Math.sin(wY * 0.42)) < 0.14 ? 0.16 : 0;
          const d = Math.hypot((x - cx) / rx, (y - cy) / ry, (z - cz) / rz) + (n - 0.5) * 0.34 + bedNotch;
          if (d > 1.0) continue;
          const topFace = y >= cy + ry * 0.55;
          if (topFace && n > 0.62) {
            g.set(x, y, z, lichenGold(x, y, z), 'moss');
          } else if (topFace && n > 0.48) {
            g.set(x, y, z, moorMoss(x, y, z), 'moss');
          } else {
            g.set(x, y, z, n > 0.48 ? graniteLight(x, y, z) : graniteDark(x, y, z), 'stone');
          }
        }
      }
    }
  }

  // Primary granite tor tower
  stampTorSlab(CX - 4, 24, CZ - 2, 18, 9, 15, 617);
  stampTorSlab(CX - 2, 37, CZ - 4, 15, 8.5, 13, 643);
  stampTorSlab(CX - 6, 49, CZ - 1, 14, 7.5, 12, 677);
  stampTorSlab(CX - 3, 60, CZ - 3, 12, 7.2, 10.5, 709);
  stampTorSlab(CX + 1, 69, CZ - 5, 14.5, 5.8, 11.5, 739);

  // Secondary shoulder tor pillar
  stampTorSlab(CX + 22, 18, CZ + 10, 12, 8.5, 11, 769);
  stampTorSlab(CX + 24, 30, CZ + 8, 9.5, 7.5, 9, 797);
  stampTorSlab(CX + 21, 39, CZ + 9, 10.5, 4.8, 8.5, 821);

  // 3. Weathered moorland cairn stack near front shoulder
  const cairnX = CX + 14;
  const cairnZ = CZ + 28;
  g.ellipsoid(cairnX, 11, cairnZ, 4.2, 2.5, 3.8, graniteDark, 'stone');
  g.ellipsoid(cairnX, 15, cairnZ, 3.2, 2.2, 3.0, graniteLight, 'stone');
  g.ellipsoid(cairnX, 19, cairnZ, 2.2, 1.8, 2.1, graniteDark, 'stone');
  g.ellipsoid(cairnX, 22, cairnZ, 1.4, 1.3, 1.4, lichenGold, 'moss');

  // 4. Wind-bent dwarf hawthorn/gorse shrub tucked in the leeward crevice
  const sx = CX - 22;
  const sz = CZ + 18;
  strand(g, [[sx, 14, sz], [sx - 4, 24, sz + 2], [sx - 10, 32, sz + 5], [sx - 16, 36, sz + 6]], gorseBark, 1, 'bark');
  strand(g, [[sx - 4, 24, sz + 2], [sx - 2, 31, sz - 4], [sx - 6, 35, sz - 8]], gorseBark, 0, 'bark');
  g.ellipsoid(sx - 13, 35, sz + 5, 7.5, 4.2, 6.2, gorseLeaf, 'leaf');
  g.ellipsoid(sx - 5, 36, sz - 6, 5.5, 3.5, 5.2, gorseLeaf, 'leaf');

  // 5. Lush heather cushion drifts around the base of the tor
  const drifts = [
    [CX - 18, 17, CZ + 26, 7.5, 3.2, 6.5],
    [CX + 6, 19, CZ + 22, 6.5, 2.8, 5.5],
    [CX - 28, 15, CZ - 12, 7.0, 3.0, 6.0],
    [CX + 26, 16, CZ - 18, 6.8, 2.8, 6.2],
  ];
  for (let i = 0; i < drifts.length; i++) {
    const [dx, dy, dz, rx, ry, rz] = drifts[i];
    g.ellipsoid(dx, dy, dz, rx, ry, rz, i % 2 === 0 ? heatherBloom : heatherDeep, 'leaf');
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
