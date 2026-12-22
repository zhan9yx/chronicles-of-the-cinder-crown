/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/standalone/w7_wonder_c10_udk_cryst_moonwhite_radial_spray.js
 * Standalone V3 micro-voxel underdark wonder: Moonwhite Radial Crystal Spray (W-DRY).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 112;
const H = 92;
const D = 112;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_udk_cryst_moonwhite_radial_spray';

export const spec = Object.freeze({
  id: entryId,
  name: 'Moonwhite Radial Crystal Spray',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'underdark', 'crystal']),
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
  mood: 'luminous_moonwhite_cavern',
  sunElevationDeg: 22,
  sunColor: 0xe6effa,
  ambientColor: 0x5d6d82,
  ambientIntensity: 0.62,
  fogColor: 0x2a3542,
  fogDensity: 0.01,
  mistLayerHeightM: 0.45,
});

function hash2i(x, z, seed = 821) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 829) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 821) {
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

function fbm2(x, z, seed = 821) {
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

function noise3(x, y, z, seed = 829) {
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

  const basaltDark = paint('plaster', 0x333640);
  const shaleMid = paint('plaster', 0x4f5460);
  const moonCrystal = paint('glaze', 0xdde8f4);
  const moonIce = paint('glaze', 0xb6cbe0);
  const moonTip = 0xf2f8ff;

  // 1. Dark basalt-shale cavern outcrop grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.045, z * 0.045, 907);
      const warpB = fbm2(x * 0.09, z * 0.09, 919);
      const maxR = 45 + warpA * 5.5 + warpB * 2.2;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 10)) / 10, 0, 1);
      const mound = 15 * Math.exp(-(dist * dist) / 520);
      const topY = clamp(Math.round((3 + mound + warpB * 2.6) * Math.pow(edgeT, 0.72)), 1, 22);
      for (let y = 0; y <= topY; y++) {
        const n = noise3(x * 0.16, y * 0.22, z * 0.16, 937);
        g.set(x, y, z, n > 0.52 ? shaleMid(x, y, z) : basaltDark(x, y, z), 'basalt');
      }
    }
  }

  // 2. Central radial starburst spray of moonwhite selenite crystal blades
  const baseY = 14;
  const blades = 22;
  for (let i = 0; i < blades; i++) {
    const az = hash2i(i, 1, 953) * Math.PI * 2;
    const elev = 0.28 + hash2i(i, 2, 967) * 1.05; // 16..76 deg
    const len = 28 + hash2i(i, 3, 977) * 34;
    const dx = Math.cos(az) * Math.cos(elev);
    const dy = Math.sin(elev);
    const dz = Math.sin(az) * Math.cos(elev);
    const r0 = i % 3 === 0 ? 3 : 2;
    const xm = CX + dx * (len * 0.62);
    const ym = Math.min(H - 6, baseY + dy * (len * 0.62));
    const zm = CZ + dz * (len * 0.62);
    const xe = clamp(CX + dx * len, 4, W - 5);
    const ye = clamp(baseY + dy * len, 6, H - 5);
    const ze = clamp(CZ + dz * len, 4, D - 5);

    strand(g, [[CX, baseY, CZ], [xm, ym, zm]], moonIce, r0, 'translucent_crystal');
    strand(g, [[xm, ym, zm], [xe, ye, ze]], moonCrystal, 1, 'translucent_crystal');
    g.ellipsoid(xe, ye, ze, 1.3, 1.6, 1.3, moonTip, 'emissive_rune');
  }

  // Central matrix core cluster
  g.ellipsoid(CX, baseY + 3, CZ, 8.5, 6.8, 8.5, moonIce, 'translucent_crystal');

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
