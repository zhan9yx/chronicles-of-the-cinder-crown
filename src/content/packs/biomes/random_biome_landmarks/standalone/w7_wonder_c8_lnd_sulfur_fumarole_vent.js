/**
 * @file src/content/packs/biomes/random_biome_landmarks/standalone/w7_wonder_c8_lnd_sulfur_fumarole_vent.js
 * Standalone V3 micro-voxel biome landmark: Sulfur-Crusted Geothermal Steam Vent (W-DRY).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 96;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c8_lnd_sulfur_fumarole_vent';

export const spec = Object.freeze({
  id: entryId,
  name: 'Sulfur-Crusted Geothermal Steam Vent',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'landmark', 'fumarole', 'volcanic']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.7 }) }),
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
  mood: 'sulfur_geothermal_field',
  sunElevationDeg: 28,
  sunColor: 0xffe4ad,
  ambientColor: 0x6b6a58,
  ambientIntensity: 0.66,
  fogColor: 0xb0a98d,
  fogDensity: 0.0085,
  mistLayerHeightM: 0.55,
});

function hash2i(x, z, seed = 6101) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 6113) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 6101) {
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

function fbm2(x, z, seed = 6101) {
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

function noise3(x, y, z, seed = 6113) {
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

  const basalt = paint('plaster', 0x262426);
  const ashDark = paint('plaster', 0x3b3838);
  const sulfurBright = paint('plaster', 0xd9bf3d);
  const sulfurPale = paint('plaster', 0xe8e08a);
  const steamWhite = paint('plaster', 0xeef2f5);
  const ember = paint('glaze', 0xf27122);

  // 1. Scorched volcanic fumarole cone mound grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.045, z * 0.045, 6121);
      const warpB = fbm2(x * 0.09, z * 0.09, 6131);
      const maxR = 52 + warpA * 5;
      if (dist + warpA * 3.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warpA * 3.5 - (maxR - 10)) / 10, 0, 1);

      let cone = Math.max(0, 1 - dist / 28);
      let topY = 4 + Math.pow(cone, 1.35) * 34 + warpB * 2.4;
      if (dist < 7.5) topY = 18; // hollow crater vent
      topY = clamp(Math.round(topY * Math.pow(edgeT, 0.72)), 1, 44);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 6143);
        const n = noise3(x * 0.16, wY * 0.2, z * 0.16, 6151);
        if (y === topY && dist < 17 && dist > 6.5) {
          g.set(x, y, z, n > 0.52 ? sulfurPale(x, y, z) : sulfurBright(x, y, z), 'mineral');
        } else if (y === topY && dist <= 7) {
          g.set(x, y, z, n > 0.6 ? ember(x, y, z) : basalt(x, y, z), n > 0.6 ? 'emissive_lamp' : 'basalt');
        } else {
          g.set(x, y, z, n > 0.54 ? ashDark(x, y, z) : basalt(x, y, z), 'basalt');
        }
      }
    }
  }

  // 2. Flanking sulfur crystal mounds & downwind rock seats
  g.ellipsoid(CX + 22, 10, CZ + 18, 6.2, 4.0, 5.2, ashDark, 'basalt');
  g.ellipsoid(CX - 20, 9, CZ + 22, 5.5, 3.6, 4.8, basalt, 'basalt');
  g.ellipsoid(CX - 14, 18, CZ - 10, 4.5, 5.5, 4.5, sulfurBright, 'mineral');

  // 3. Crystalline sulfur sinter chimney clusters around vent rim (steam emitted at runtime via atmosphereProfile)
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + 0.35;
    const sx = CX + Math.cos(ang) * 9.5;
    const sz = CZ + Math.sin(ang) * 9.5;
    const sh = 10 + (i % 3) * 4;
    for (let y = 26; y <= 26 + sh; y++) {
      const f = (y - 26) / sh;
      g.ellipsoid(sx, y, sz, Math.max(1.2, 3.0 * (1 - f * 0.65)), 1.2, Math.max(1.2, 3.0 * (1 - f * 0.65)), sulfurBright, 'mineral');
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
