/**
 * @file src/content/packs/maritime/standalone/w7_wonder_c2_sea_encounter_humpback_whale_spout_pod.js
 * Standalone V3 micro-voxel maritime wonder: Pelagic Baleen Whale Pod and Waterspout Encounter (W-DRY).
 * Breaching humpback whale & calf over a sculpted limestone reef crest with towering blowhole mist plume.
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 124;
const D = 128;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c2_sea_encounter_humpback_whale_spout_pod';

export const spec = Object.freeze({
  id: entryId,
  name: 'Pelagic Baleen Whale Pod and Waterspout Encounter',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'pelagic_fauna_pod', 'baleen_whale', 'waterspout', 'maritime']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 2.3 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.0 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 1.0, 2.3]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'pelagic_ocean_breeze',
  sunElevationDeg: 42,
  sunColor: 0xfff5e4,
  ambientColor: 0x7aa6bd,
  ambientIntensity: 0.74,
  fogColor: 0xbdd8e6,
  fogDensity: 0.0055,
  mistLayerHeightM: 0.55,
});

function hash2i(x, z, seed = 2411) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 2417) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 2411) {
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

function fbm2(x, z, seed = 2411) {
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

function noise3(x, y, z, seed = 2417) {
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

  const reefBase = paint('plaster', 0x3b4852);
  const reefSand = paint('plaster', 0x8e8674);
  const whaleBack = paint('scale', 0x1c2836);
  const whaleFlank = paint('scale', 0x32465c);
  const whaleBelly = paint('plaster', 0xd5dfe8);
  const barnacle = paint('plaster', 0xc2b8a3);
  const sprayWhite = paint('plaster', 0xeaf4fa);
  const sprayMist = paint('glaze', 0xd4eefc);

  // 1. Sculpted organic pelagic reef plinth grounded at y = 0 (dry mineral, no static water slab)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx / 50, dz / 56);
      const warpA = fbm2(x * 0.04, z * 0.04, 2423);
      const warpB = fbm2(x * 0.09, z * 0.09, 2437);
      if (dist + warpA * 0.14 > 1.0) continue;

      const edgeT = clamp(1 - (dist + warpA * 0.14 - 0.72) / 0.28, 0, 1);
      const topY = clamp(Math.round((5 + (1 - dist) * 5 + warpB * 2.0) * Math.pow(edgeT, 0.72)), 1, 12);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 2441);
        const n = noise3(x * 0.16, wY * 0.2, z * 0.16, 2459);
        g.set(x, y, z, y === topY && n > 0.52 ? reefSand(x, y, z) : reefBase(x, y, z), 'stone');
      }
    }
  }

  // 2. Adult humpback whale arched in breaching pose
  const adultSteps = 44;
  for (let i = 0; i <= adultSteps; i++) {
    const t = i / adultSteps;
    const wx = CX - 8 + Math.sin(t * Math.PI) * 5;
    const wz = 22 + t * 84;
    const wy = 16 + Math.sin(t * Math.PI) * 24;
    const profile = Math.sin(Math.pow(t, 0.75) * Math.PI);
    const rx = Math.max(2.5, 13.5 * profile + 1.5);
    const ry = Math.max(2.2, 11.2 * profile + 1.2);
    g.ellipsoid(wx, wy, wz, rx, ry, 5.2, whaleBack, 'stone');
    if (t > 0.28 && t < 0.88) {
      g.ellipsoid(wx, wy - ry * 0.45, wz, rx * 0.78, ry * 0.5, 4.4, whaleBelly, 'stone');
    }
    if (t > 0.65 && t < 0.82 && i % 4 === 0) {
      g.ellipsoid(wx - rx * 0.55, wy + ry * 0.35, wz, 2.2, 1.4, 2.2, barnacle, 'mineral');
    }
  }

  // Adult pectoral flippers sweeping out laterally
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const span = t * 24;
    const r = Math.max(1.5, 5.2 * (1 - t * 0.68));
    g.ellipsoid(CX - 14 - span, 28 - t * 8, 70 - t * 14, r * 1.4, 2.2, r * 1.8, whaleFlank, 'stone');
    g.ellipsoid(CX + 4 + span, 28 - t * 8, 70 - t * 14, r * 1.4, 2.2, r * 1.8, whaleFlank, 'stone');
  }

  // Adult broad lifted tail fluke at rear
  for (let i = -18; i <= 18; i++) {
    const a = Math.abs(i) / 18;
    const fx = CX - 8 + i;
    const fz = 19 + a * 7;
    const fy = 22 + a * 9;
    g.ellipsoid(fx, fy, fz, 2.4, 1.8, 3.8 * (1 - a * 0.45), whaleBack, 'stone');
  }

  // 3. Accompanying calf gliding beside adult whale
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const cx = CX + 22;
    const cz = 36 + t * 44;
    const cy = 14 + Math.sin(t * Math.PI) * 11;
    const p = Math.sin(Math.pow(t, 0.78) * Math.PI);
    g.ellipsoid(cx, cy, cz, Math.max(2, 6.2 * p + 1), Math.max(1.8, 5.0 * p + 1), 3.6, whaleFlank, 'stone');
    if (t > 0.3 && t < 0.85) {
      g.ellipsoid(cx, cy - 2.2 * p, cz, Math.max(1.5, 4.5 * p), Math.max(1.2, 2.4 * p), 3.0, whaleBelly, 'stone');
    }
  }

  // 4. Towering flared blowhole mist plume (organic dry spray sculpture)
  const spX = CX - 4;
  const spZ = 82;
  for (let y = 38; y <= 116; y++) {
    const t = (y - 38) / 78;
    const r = 2.4 + Math.pow(t, 1.65) * 13.5;
    const drift = Math.sin(t * Math.PI * 1.4) * 2.2;
    g.ellipsoid(spX + drift, y, spZ, r, 1.4, r, y > 100 ? sprayMist : sprayWhite, y > 104 ? 'emissive_glass' : 'mineral');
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
