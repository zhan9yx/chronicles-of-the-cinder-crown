/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/standalone/w7_wonder_c10_dsv_lava_cavern_collapsed_skylight.js
 * Standalone V3 micro-voxel desert/volcanic wonder: Lava Cavern Collapsed Skylight (W-DRY, W-ANOM).
 * Deterministic integer-hash value noise + domain-warped FBM, zero periodic modulo patterns,
 * zero Three.js imports, zero top-level eager build calls.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 92;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_dsv_lava_cavern_collapsed_skylight';

export const spec = Object.freeze({
  id: entryId,
  name: 'Lava Cavern Collapsed Skylight',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'W-ANOM', 'volcanic', 'desert']),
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
  mood: 'arid_volcanic_skylight',
  sunElevationDeg: 42,
  sunColor: 0xffead1,
  ambientColor: 0x6e6058,
  ambientIntensity: 0.62,
  fogColor: 0x5c4b42,
  fogDensity: 0.0095,
  mistLayerHeightM: 0.5,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyKind: 'lava_tube_thermal_pulse',
  triggerHint: 'seismic_tremor_or_noon_heat',
  visualOverrides: Object.freeze({
    emissiveBoost: 2.3,
    fissureTintHex: 0xff6b24,
    fogDensity: 0.017,
    ambientTintHex: 0x5e3422,
  }),
});

function hash2i(x, z, seed = 701) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 709) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 701) {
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

function fbm2(x, z, seed = 701) {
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

function noise3(x, y, z, seed = 709) {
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

  const basaltDark = paint('plaster', 0x333036);
  const basaltRust = paint('plaster', 0x5c443b);
  const ashSand = paint('plaster', 0x857564);
  const sulfurCrust = paint('plaster', 0xb39a4a);
  const magmaGlow = 0xff7024;

  // 1. Volcanic cavern floor with glowing cooling magma fissures grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 809);
      const warpB = fbm2(x * 0.09, z * 0.09, 821);
      const maxR = 54 + warpA * 5.5 + warpB * 2.2;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 11)) / 11, 0, 1);
      const topY = clamp(Math.round((8 + warpB * 2.5) * Math.pow(edgeT, 0.72)), 1, 14);
      const isFissure = dist < 24 && Math.abs(fbm2(x * 0.08, z * 0.08, 839)) < 0.055;

      for (let y = 0; y <= topY; y++) {
        const n = noise3(x * 0.16, y * 0.22, z * 0.16, 853);
        if (y === topY && isFissure) {
          g.set(x, y, z, magmaGlow, 'emissive_rune');
        } else if (y === topY && dist > 32 && n > 0.62) {
          g.set(x, y, z, ashSand(x, y, z), 'stone');
        } else {
          g.set(x, y, z, n > 0.56 ? basaltRust(x, y, z) : basaltDark(x, y, z), 'basalt');
        }
      }
    }
  }

  // 2. Collapsed basalt dome tube with open jagged skylight & front viewing mouth
  for (let y = 4; y <= 76; y++) {
    for (let z = 6; z < D - 6; z++) {
      for (let x = 6; x < W - 6; x++) {
        const dx = x - CX;
        const dz = z - CZ;
        const ang = Math.atan2(dz, dx);
        if (ang > 0.65 && ang < 2.5 && y < 48) continue;

        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 881);
        const n = noise3(x * 0.13, wY * 0.17, z * 0.13, 887);
        const r = Math.hypot(dx, dz);
        const domeIn = Math.pow(Math.max(0, y - 24) / 52, 1.35) * 28;
        const outerR = 49 - domeIn + n * 6.0;
        const innerR = 34 - domeIn * 1.15 + n * 4.8;
        if (r > outerR || r < innerR) continue;
        // Collapsed skylight opening at the center crown
        if (y > 54 && r < 22 + n * 5) continue;

        if (y > 52 && n > 0.68) {
          g.set(x, y, z, sulfurCrust(x, y, z), 'mineral');
        } else {
          g.set(x, y, z, n > 0.52 ? basaltRust(x, y, z) : basaltDark(x, y, z), 'basalt');
        }
      }
    }
  }

  // 3. Collapsed roof rubble heap directly beneath the skylight
  g.ellipsoid(CX - 2, 10, CZ - 2, 11.5, 6.2, 10.2, basaltDark, 'basalt');
  g.ellipsoid(CX + 5, 11, CZ + 3, 6.5, 4.8, 6.0, basaltRust, 'basalt');
  g.ellipsoid(CX - 8, 12, CZ + 4, 5.2, 4.0, 4.8, sulfurCrust, 'mineral');

  return finish(id, g, ctx, {
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    anomalyOverrideSpec,
    spec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
