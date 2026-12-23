/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/standalone/w7_wonder_c10_alp_icicle_snag_old_fir.js
 * Standalone V3 micro-voxel alpine wonder: Icicle Snag Old Fir (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 104;
const H = 124;
const D = 104;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_alp_icicle_snag_old_fir';

export const spec = Object.freeze({
  id: entryId,
  name: 'Icicle Snag Old Fir',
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
  mood: 'crisp_alpine_winter',
  sunElevationDeg: 28,
  sunColor: 0xf4f7ff,
  ambientColor: 0x8da4bf,
  ambientIntensity: 0.68,
  fogColor: 0xd0dcea,
  fogDensity: 0.0082,
  mistLayerHeightM: 0.4,
});

function hash2i(x, z, seed = 311) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 331) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 311) {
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

function fbm2(x, z, seed = 311) {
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

function noise3(x, y, z, seed = 331) {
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

  const screeRock = paint('plaster', 0x5c6168);
  const snowPack = paint('plaster', 0xe5edf5);
  const snowShadow = paint('plaster', 0xc6d5e6);
  const barkOld = paint('timber', 0x54453a);
  const snagSilver = paint('timber', 0x918c86);
  const firNeedles = paint('plaster', 0x2f4f3f);
  const firDeep = paint('plaster', 0x223b2f);
  const iceClear = paint('glaze', 0xbce6f7);

  // 1. Asymmetric multi-lobed alpine scree outcrop, snowdrift tongues & exposed buttress roots (grounded at y = 0, zero disc plinth)
  const lobes = [
    { ox: 0, oz: 0, rx: 16, rz: 15, h: 15 },
    { ox: -18, oz: 10, rx: 14, rz: 11, h: 10 },
    { ox: 17, oz: -11, rx: 15, rz: 12, h: 11 },
    { ox: -9, oz: -19, rx: 12, rz: 13, h: 9 },
    { ox: 13, oz: 16, rx: 11, rz: 10, h: 8 },
  ];
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const warpA = fbm2(x * 0.055, z * 0.055, 401);
      const warpB = fbm2(x * 0.11, z * 0.11, 419);
      let field = 0;
      for (const l of lobes) {
        const lx = (x - (CX + l.ox)) / (l.rx + warpA * 3.8);
        const lz = (z - (CZ + l.oz)) / (l.rz + warpB * 3.2);
        const d2 = lx * lx + lz * lz;
        const contrib = l.h * Math.exp(-d2 * 1.45);
        if (contrib > field) field = contrib;
      }
      // Also blend a soft angular ridge spine
      const dx = x - CX;
      const dz = z - CZ;
      const ang = Math.atan2(dz, dx);
      const lobeScale = 1 + 0.24 * Math.cos(ang * 3 + 0.7) + 0.16 * Math.sin(ang * 2 - 0.5) + warpA * 0.18;
      const rawH = field * lobeScale + warpB * 1.4 - 1.6;
      if (rawH <= 1.0) continue;

      const topY = clamp(Math.round(rawH), 1, 20);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 433);
        const n = noise3(x * 0.16, wY * 0.22, z * 0.16, 449);
        const depth = topY - y;
        if (depth <= 2 && topY >= 2 && n > 0.36) {
          g.set(x, y, z, n > 0.54 ? snowPack(x, y, z) : snowShadow(x, y, z), 'mineral');
        } else {
          g.set(x, y, z, screeRock(x, y, z), 'stone');
        }
      }
    }
  }

  // Exposed gnarled roots anchoring the trunk into the rocky lobes down to y = 0
  const rootPaths = [
    [[CX - 2, 16, CZ + 1], [CX - 13, 10, CZ + 8], [CX - 26, 2, CZ + 14], [CX - 29, 0, CZ + 16]],
    [[CX + 2, 15, CZ - 1], [CX + 13, 9, CZ - 8], [CX + 24, 2, CZ - 15], [CX + 27, 0, CZ - 17]],
    [[CX - 1, 14, CZ - 2], [CX - 7, 8, CZ - 13], [CX - 12, 2, CZ - 24], [CX - 13, 0, CZ - 27]],
    [[CX + 2, 13, CZ + 2], [CX + 9, 7, CZ + 12], [CX + 17, 1, CZ + 20], [CX + 19, 0, CZ + 22]],
  ];
  for (const pts of rootPaths) {
    strand(g, pts, barkOld, 2, 'bark');
  }

  // 2. Ancient gnarled old-fir trunk tapering into a bleached silver snag top
  const trunkH = 108;
  for (let y = 6; y <= trunkH; y++) {
    const t = (y - 6) / (trunkH - 6);
    const swayX = Math.sin(t * 2.6) * 3.8 + fbm2(y * 0.09, 1.2, 503) * 1.4;
    const swayZ = Math.cos(t * 2.1) * 2.4;
    const r = 6.2 * Math.pow(1 - t * 0.78, 1.15) + (t < 0.18 ? (0.18 - t) * 18 : 0);
    const isSnag = y > 68;
    const colFn = isSnag ? snagSilver : barkOld;

    for (let z = Math.floor(CZ + swayZ - r - 2); z <= Math.ceil(CZ + swayZ + r + 2); z++) {
      for (let x = Math.floor(CX + swayX - r - 2); x <= Math.ceil(CX + swayX + r + 2); x++) {
        const n = noise3(x * 0.24, y * 0.2, z * 0.24, 521);
        const d = Math.hypot(x - (CX + swayX), z - (CZ + swayZ)) + (n - 0.5) * 1.2;
        if (d > r) continue;
        // Split jagged snag crown at the top
        if (y > 90 && x > CX + swayX + (96 - y) * 0.25) continue;
        g.set(x, y, z, colFn(x, y, z), 'bark');
      }
    }
  }

  // 3. Lower drooping fir boughs with thick snow pillows & hanging icicles
  const boughs = [
    { y: 26, a: 0.2, len: 26, drop: 9, snow: true },
    { y: 32, a: 1.5, len: 24, drop: 8, snow: true },
    { y: 36, a: 2.9, len: 28, drop: 10, snow: true },
    { y: 42, a: 4.3, len: 25, drop: 8, snow: true },
    { y: 48, a: 5.5, len: 22, drop: 7, snow: true },
    { y: 54, a: 0.9, len: 20, drop: 6, snow: true },
    { y: 60, a: 2.3, len: 18, drop: 5, snow: true },
    { y: 66, a: 3.9, len: 15, drop: 4, snow: true },
  ];

  for (let i = 0; i < boughs.length; i++) {
    const b = boughs[i];
    const cos = Math.cos(b.a);
    const sin = Math.sin(b.a);
    const x0 = CX + Math.sin(((b.y - 6) / (trunkH - 6)) * 2.6) * 3.8;
    const z0 = CZ + Math.cos(((b.y - 6) / (trunkH - 6)) * 2.1) * 2.4;
    const xm = x0 + cos * (b.len * 0.55);
    const zm = z0 + sin * (b.len * 0.55);
    const ym = b.y - Math.round(b.drop * 0.45);
    const x1 = x0 + cos * b.len;
    const z1 = z0 + sin * b.len;
    const y1 = b.y - b.drop;

    strand(g, [[x0, b.y, z0], [xm, ym, zm], [x1, y1, z1]], barkOld, 1, 'bark');

    // Dense fir needle clusters & sculpted snow pillow caps
    for (let s = 2; s <= 10; s++) {
      const f = s / 10;
      const px = x0 + (x1 - x0) * f;
      const pz = z0 + (z1 - z0) * f;
      const py = b.y + (y1 - b.y) * f;
      const rad = 2.6 + (1 - f) * 3.0;
      g.ellipsoid(px, py - 0.6, pz, rad, rad * 0.58, rad, f > 0.6 ? firNeedles : firDeep, 'leaf');
      if (b.snow) {
        g.ellipsoid(px, py + rad * 0.35, pz, rad * 0.9, rad * 0.42, rad * 0.9, snowPack, 'mineral');
      }
      // Hanging translucent icicles beneath bough tips
      if (s % 2 === 0 && hash2i(i, s, 613) > 0.38) {
        const icLen = 4 + Math.floor(hash2i(i, s, 617) * 7);
        const iy0 = Math.round(py - rad * 0.45);
        for (let dy = 0; dy < icLen; dy++) {
          g.set(Math.round(px), iy0 - dy, Math.round(pz), iceClear(Math.round(px), iy0 - dy, Math.round(pz)), 'translucent_crystal');
        }
      }
    }
  }

  // 4. Bare weathered upper snag arms with long icicles
  const snagArms = [
    [[CX + 1, 78, CZ], [CX + 14, 83, CZ + 6], [CX + 20, 81, CZ + 10]],
    [[CX + 1, 86, CZ - 1], [CX - 12, 92, CZ - 7], [CX - 17, 94, CZ - 10]],
  ];
  for (const pts of snagArms) {
    strand(g, pts, snagSilver, 1, 'bark');
    const tip = pts[pts.length - 1];
    for (let dy = 0; dy < 10; dy++) {
      g.set(Math.round(tip[0]), Math.round(tip[1] - 1 - dy), Math.round(tip[2]), iceClear(Math.round(tip[0]), Math.round(tip[1] - 1 - dy), Math.round(tip[2])), 'translucent_crystal');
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
