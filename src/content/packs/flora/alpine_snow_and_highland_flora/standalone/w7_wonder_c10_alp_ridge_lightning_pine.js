/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/standalone/w7_wonder_c10_alp_ridge_lightning_pine.js
 * Standalone V3 micro-voxel alpine wonder: Ridge Lightning Pine (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 112;
const H = 116;
const D = 112;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_alp_ridge_lightning_pine';

export const spec = Object.freeze({
  id: entryId,
  name: 'Ridge Lightning Pine',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'alpine', 'flora']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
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
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'high_ridge_clarity',
  sunElevationDeg: 31,
  sunColor: 0xf7efe4,
  ambientColor: 0x7e91aa,
  ambientIntensity: 0.66,
  fogColor: 0xc8d2de,
  fogDensity: 0.0078,
  mistLayerHeightM: 0.35,
});

function hash2i(x, z, seed = 347) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 359) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 347) {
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

function fbm2(x, z, seed = 347) {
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

function noise3(x, y, z, seed = 359) {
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

  const graniteDark = paint('plaster', 0x565960);
  const graniteLight = paint('plaster', 0x7b7e84);
  const snowPatch = paint('plaster', 0xe2eaf2);
  const barkRed = paint('timber', 0x6b4b38);
  const charBlack = paint('plaster', 0x262426);
  const splinterWood = paint('timber', 0xa88f6d);
  const pineGreen = paint('plaster', 0x35593f);
  const pineBright = paint('plaster', 0x4b734e);

  // 1. Asymmetric wind-scoured granite ridge crest grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx * 0.9, dz * 1.15);
      const warpA = fbm2(x * 0.04, z * 0.04, 461);
      const warpB = fbm2(x * 0.09, z * 0.09, 479);
      const maxR = 46 + warpA * 6 + warpB * 2.5;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 10)) / 10, 0, 1);
      const ridge = 20 * Math.exp(-((dx + 4) * (dx + 4) / 720 + dz * dz / 480));
      const topY = clamp(Math.round((4 + ridge + warpB * 3.0) * Math.pow(edgeT, 0.72)), 1, 28);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 491);
        const n = noise3(x * 0.16, wY * 0.22, z * 0.16, 509);
        const depth = topY - y;
        if (depth <= 1 && dz > 4 && n > 0.52) {
          g.set(x, y, z, snowPatch(x, y, z), 'mineral');
        } else {
          g.set(x, y, z, n > 0.5 ? graniteLight(x, y, z) : graniteDark(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Twisted lightning-scarred pine trunk with spiral char fissure
  const trunkTop = 94;
  for (let y = 14; y <= trunkTop; y++) {
    const t = (y - 14) / (trunkTop - 14);
    const leanX = Math.pow(t, 1.35) * 14 + Math.sin(t * 3.2) * 3.2;
    const leanZ = Math.cos(t * 2.8) * 3.0;
    const r = 6.8 * Math.pow(1 - t * 0.72, 1.1);
    const scarAngle = t * 4.5 + 0.6;

    for (let z = Math.floor(CZ + leanZ - r - 2); z <= Math.ceil(CZ + leanZ + r + 2); z++) {
      for (let x = Math.floor(CX - 4 + leanX - r - 2); x <= Math.ceil(CX - 4 + leanX + r + 2); x++) {
        const ox = x - (CX - 4 + leanX);
        const oz = z - (CZ + leanZ);
        const n = noise3(x * 0.24, y * 0.22, z * 0.24, 569);
        const d = Math.hypot(ox, oz) + (n - 0.5) * 1.1;
        if (d > r) continue;

        const ang = Math.atan2(oz, ox);
        const aDiff = Math.abs(Math.atan2(Math.sin(ang - scarAngle), Math.cos(ang - scarAngle)));
        if (aDiff < 0.42 && d > r - 2.2) {
          if (aDiff < 0.2) continue; // Carved lightning split groove
          g.set(x, y, z, charBlack(x, y, z), 'bark');
        } else if (y > trunkTop - 14) {
          g.set(x, y, z, n > 0.55 ? splinterWood(x, y, z) : charBlack(x, y, z), 'bark');
        } else {
          g.set(x, y, z, barkRed(x, y, z), 'bark');
        }
      }
    }
  }

  // Splintered lightning crown prongs
  strand(g, [[CX + 9, trunkTop - 4, CZ], [CX + 13, trunkTop + 10, CZ + 2]], splinterWood, 1, 'bark');
  strand(g, [[CX + 8, trunkTop - 6, CZ - 2], [CX + 4, trunkTop + 6, CZ - 6]], charBlack, 1, 'bark');

  // 3. Surviving wind-flagged living boughs sweeping eastward (+X)
  const liveLimbs = [
    [[CX + 2, 54, CZ + 2], [CX + 18, 56, CZ + 6], [CX + 32, 52, CZ + 8]],
    [[CX + 5, 68, CZ - 1], [CX + 20, 72, CZ - 5], [CX + 34, 70, CZ - 7]],
    [[CX + 3, 44, CZ - 2], [CX - 10, 48, CZ - 8], [CX - 18, 46, CZ - 12]],
  ];
  for (let i = 0; i < liveLimbs.length; i++) {
    const pts = liveLimbs[i];
    strand(g, pts, barkRed, 1, 'bark');
    const mid = pts[1];
    const end = pts[2];
    g.ellipsoid(mid[0], mid[1] + 2.5, mid[2], 7.5, 3.6, 6.2, pineGreen, 'leaf');
    g.ellipsoid(mid[0], mid[1] + 5.2, mid[2], 6.0, 1.8, 4.8, snowPatch, 'mineral');
    g.ellipsoid(end[0], end[1] + 2.2, end[2], 8.5, 3.8, 6.8, pineBright, 'leaf');
    g.ellipsoid(end[0], end[1] + 5.0, end[2], 6.4, 1.8, 5.2, snowPatch, 'mineral');
  }

  // 4. Gripping buttress roots on the ridge crest
  strand(g, [[CX - 4, 18, CZ], [CX - 16, 12, CZ + 10], [CX - 24, 6, CZ + 14]], barkRed, 2, 'bark');
  strand(g, [[CX - 4, 18, CZ], [CX + 10, 14, CZ - 12], [CX + 18, 8, CZ - 16]], barkRed, 2, 'bark');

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
