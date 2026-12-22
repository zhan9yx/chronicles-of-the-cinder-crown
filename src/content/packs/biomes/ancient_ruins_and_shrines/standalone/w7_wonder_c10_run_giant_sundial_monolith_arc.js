/**
 * @file src/content/packs/biomes/ancient_ruins_and_shrines/standalone/w7_wonder_c10_run_giant_sundial_monolith_arc.js
 * Standalone V3 micro-voxel ancient ruin wonder: Giant Sundial Monolith Arc (W-DRY).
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

export const entryId = 'c10_run_giant_sundial_monolith_arc';

export const spec = Object.freeze({
  id: entryId,
  name: 'Giant Sundial Monolith Arc',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'ruins', 'shrine']),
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
  mood: 'sunlit_ancient_observatory',
  sunElevationDeg: 38,
  sunColor: 0xfff1d6,
  ambientColor: 0x828d96,
  ambientIntensity: 0.68,
  fogColor: 0xc9ced1,
  fogDensity: 0.0074,
  mistLayerHeightM: 0.35,
});

function hash2i(x, z, seed = 431) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 443) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 431) {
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

function fbm2(x, z, seed = 431) {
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

function noise3(x, y, z, seed = 443) {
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

  const ashlarPale = paint('ashlar', 0xb8ad98);
  const ashlarDark = paint('ashlar', 0x7e7668);
  const earthBase = paint('plaster', 0x5c5344);
  const mossPad = paint('plaster', 0x516e42);
  const bronzeTick = paint('metal', 0x628272);
  const goldInlay = paint('metal', 0xc9a857);
  const runeGlow = 0xffe49e;

  // 1. Eroded circular turf mound with stepped dial court grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 503);
      const warpB = fbm2(x * 0.09, z * 0.09, 521);
      const maxR = 54 + warpA * 5.5 + warpB * 2.2;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 11)) / 11, 0, 1);
      let topY = Math.round((4 + warpB * 2.2) * Math.pow(edgeT, 0.72));
      if (dist < 40) topY = Math.max(topY, 8);
      if (dist < 28) topY = Math.max(topY, 11);
      topY = clamp(topY, 1, 14);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 541);
        const n = noise3(x * 0.16, wY * 0.22, z * 0.16, 557);
        const depth = topY - y;
        if (dist < 38 && depth <= 2) {
          g.set(x, y, z, n > 0.72 ? mossPad(x, y, z) : dist < 28 ? ashlarPale(x, y, z) : ashlarDark(x, y, z), n > 0.72 ? 'moss' : 'stone');
        } else if (depth <= 1) {
          g.set(x, y, z, n > 0.35 ? mossPad(x, y, z) : earthBase(x, y, z), n > 0.35 ? 'moss' : 'stone');
        } else {
          g.set(x, y, z, earthBase(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Bronze radial hour ticks inlaid around the flat dial court
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const x0 = CX + Math.cos(a) * 14;
    const z0 = CZ + Math.sin(a) * 14;
    const x1 = CX + Math.cos(a) * 26;
    const z1 = CZ + Math.sin(a) * 26;
    strand(g, [[x0, 11, z0], [x1, 11, z1]], i === 0 || i === 6 ? goldInlay : bronzeTick, 0, 'metal');
  }

  // 3. Sweeping broken monolith sundial arc curving overhead from west to north-east
  const arcSteps = 56;
  const arcR = 32;
  for (let i = 0; i <= arcSteps; i++) {
    const t = i / arcSteps;
    const ang = -0.35 + t * Math.PI * 0.92; // Break leaving eastern gap
    const ax = CX + Math.cos(ang) * arcR;
    const az = CZ - Math.sin(ang) * 10;
    const ay = 11 + Math.sin(t * Math.PI) * 56;
    const thick = 4.6 - Math.abs(t - 0.5) * 1.4;
    if (t > 0.76 && t < 0.84) continue; // Fractured missing block gap

    g.ellipsoid(ax, ay, az, thick, thick * 0.85, thick, t > 0.45 && t < 0.55 ? ashlarDark : ashlarPale, 'stone');
    if (i % 7 === 0) {
      g.ellipsoid(ax, ay, az + thick * 0.65, 1.3, 1.3, 1.3, goldInlay, 'metal');
    }
  }

  // 4. Tall tilted central gnomon obelisk etched with rune seams
  for (let y = 11; y <= 84; y++) {
    const t = (y - 11) / 73;
    const ox = CX + t * 8;
    const oz = CZ - t * 14;
    const halfW = Math.max(1.2, 5.2 * (1 - t * 0.72));
    for (let dz = -Math.ceil(halfW); dz <= Math.ceil(halfW); dz++) {
      for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx++) {
        const px = Math.round(ox + dx);
        const pz = Math.round(oz + dz);
        if (Math.abs(dx) < 0.8 && Math.abs(dz) > halfW - 1.4 && y < 74) {
          g.set(px, y, pz, runeGlow, 'emissive_rune');
        } else {
          g.set(px, y, pz, ashlarPale(px, y, pz), 'stone');
        }
      }
    }
  }
  g.ellipsoid(CX + 8, 86, CZ - 14, 1.8, 3.0, 1.8, goldInlay, 'metal');

  // 5. Fallen arc monolith fragment resting on the eastern turf
  g.ellipsoid(CX + 26, 11, CZ + 18, 6.2, 3.8, 4.4, ashlarDark, 'stone');
  g.ellipsoid(CX + 25, 14.5, CZ + 18, 5.0, 1.4, 3.4, mossPad, 'moss');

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
