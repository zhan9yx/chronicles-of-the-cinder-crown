/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/standalone/w7_wonder_c10_alp_rime_silver_spruce.js
 * Standalone V3 micro-voxel alpine wonder: Rime Silver Spruce (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 108;
const H = 128;
const D = 108;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_alp_rime_silver_spruce';

export const spec = Object.freeze({
  id: entryId,
  name: 'Rime Silver Spruce',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'alpine', 'flora']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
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
  mood: 'frosty_silver_dawn',
  sunElevationDeg: 25,
  sunColor: 0xeaf2ff,
  ambientColor: 0x8ea7c4,
  ambientIntensity: 0.7,
  fogColor: 0xd4e1ee,
  fogDensity: 0.0085,
  mistLayerHeightM: 0.45,
});

function hash2i(x, z, seed = 373) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 383) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 373) {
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

function fbm2(x, z, seed = 373) {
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

function noise3(x, y, z, seed = 383) {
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

  const slateRock = paint('plaster', 0x4c525c);
  const snowDrift = paint('plaster', 0xe9f0f7);
  const rimeFrost = paint('glaze', 0xd6eaf7);
  const spruceBark = paint('timber', 0x4e4239);
  const needleSilver = paint('plaster', 0x4e706c);
  const needleDeep = paint('plaster', 0x334d4b);

  // 1. Wind-carved snowdrift mound over slate base grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.045, z * 0.045, 601);
      const warpB = fbm2(x * 0.09, z * 0.09, 619);
      const maxR = 45 + warpA * 6 + warpB * 2.5;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 10)) / 10, 0, 1);
      const mound = 14 * Math.exp(-(dist * dist) / 580);
      const topY = clamp(Math.round((3 + mound + warpB * 2.6) * Math.pow(edgeT, 0.72)), 1, 20);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 631);
        const n = noise3(x * 0.16, wY * 0.22, z * 0.16, 641);
        const depth = topY - y;
        if (depth <= 2 && n > 0.26) {
          g.set(x, y, z, n > 0.65 ? rimeFrost(x, y, z) : snowDrift(x, y, z), 'mineral');
        } else {
          g.set(x, y, z, slateRock(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Tall straight tapered spruce trunk
  const treeTop = 118;
  for (let y = 8; y <= treeTop; y++) {
    const t = (y - 8) / (treeTop - 8);
    const r = Math.max(0.8, 5.4 * (1 - t * 0.88));
    g.ellipsoid(CX, y, CZ, r, 0.7, r, spruceBark, 'bark');
  }

  // 3. Whorled tiered drooping boughs heavily coated with feathery rime frost
  const tierCount = 11;
  for (let ti = 0; ti < tierCount; ti++) {
    const f = ti / (tierCount - 1);
    const yBase = 24 + f * 84;
    const maxLen = 28 * (1 - f * 0.78) + 4;
    const branches = ti < 7 ? 6 : 5;
    const phase = hash2i(ti, 3, 701) * Math.PI * 2;

    for (let bi = 0; bi < branches; bi++) {
      const ang = phase + (bi / branches) * Math.PI * 2 + (hash2i(ti, bi, 709) - 0.5) * 0.35;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const len = maxLen * (0.86 + hash2i(ti, bi, 719) * 0.28);
      const drop = (1 - f * 0.55) * 8;
      const x1 = CX + cos * len;
      const z1 = CZ + sin * len;
      const y1 = yBase - drop;

      strand(g, [[CX, yBase, CZ], [CX + cos * len * 0.55, yBase - drop * 0.4, CZ + sin * len * 0.55], [x1, y1, z1]], spruceBark, 0, 'bark');

      for (let s = 2; s <= 7; s++) {
        const sf = s / 7;
        const px = CX + (x1 - CX) * sf;
        const pz = CZ + (z1 - CZ) * sf;
        const py = yBase + (y1 - yBase) * sf;
        const rad = Math.max(1.4, (1 - f * 0.45) * (3.6 - sf * 1.1));
        g.ellipsoid(px, py - 0.5, pz, rad, rad * 0.52, rad, sf > 0.55 ? needleSilver : needleDeep, 'leaf');
        // Heavy windward rime frost blanket on top of each bough segment
        const isWindward = cos < 0.25;
        g.ellipsoid(px, py + rad * 0.32, pz, rad * 0.92, rad * (isWindward ? 0.52 : 0.38), rad * 0.92, isWindward ? rimeFrost : snowDrift, 'mineral');
      }
    }
  }

  // Frosty spire tip
  g.ellipsoid(CX, treeTop + 2, CZ, 1.8, 3.8, 1.8, rimeFrost, 'mineral');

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
