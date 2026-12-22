/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/standalone/w7_wonder_c6_lab_skywind_erosion_stratum.js
 * Standalone V3 micro-voxel labyrinth stratum wonder: Wind-Scoured Floating Mesa Stratum (W-DRY, W-ANOM).
 * Deterministic hash FBM noise, legal VoxelV3SurfaceCraft presets, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 108;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c6_lab_skywind_erosion_stratum';

export const spec = Object.freeze({
  id: entryId,
  name: 'Wind-Scoured Floating Mesa Stratum',
  category: 'biome_wonder',
  tags: Object.freeze(['W-DRY', 'W-ANOM', 'labyrinth_stratum', 'skywind_erosion', 'mesa']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyKind: 'updraft_wind_rune_surge',
  description: 'Activates cyan wind-rune anchor steles and rising gale ribbons when triggered.',
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8 }) }),
  }),
  Object.freeze({
    id: 'wind_rune_stele',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.4, z: 1.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.7, z: 0.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.4, z: 1.6 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'inspect_wonder',
      kind: 'clue',
      socket: 'inspect_front',
      at: Object.freeze([0, 0.9, 2.2]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'attune_wind_stele',
      kind: 'control',
      socket: 'wind_rune_stele',
      at: Object.freeze([0, 2.7, 0.2]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'high_wind_sandstone_mesa',
  sunElevationDeg: 36,
  sunColor: 0xffe4b8,
  ambientColor: 0x7ba0b8,
  ambientIntensity: 0.72,
  fogColor: 0xc2d5e0,
  fogDensity: 0.006,
  mistLayerHeightM: 0.5,
});

function hash2i(x, z, seed = 3301) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 3307) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 3301) {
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

function fbm2(x, z, seed = 3301) {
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

function noise3(x, y, z, seed = 3307) {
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

  const sandOchre = paint('plaster', 0xd19f5e);
  const sandTerra = paint('plaster', 0xa8653c);
  const sandPale = paint('plaster', 0xe6c794);
  const runeStone = paint('ashlar', 0x6c757d);
  const windRune = paint('glaze', 0x5ae6f2);

  // 1. Eroded canyon floor base grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.04, z * 0.04, 3313);
      const maxR = 54 + warp * 5;
      if (dist + warp * 3.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 3.5 - (maxR - 11)) / 11, 0, 1);
      const topY = clamp(Math.round((5 + warp * 2.0) * Math.pow(edgeT, 0.72)), 1, 10);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 3323);
        const n = noise3(x * 0.14, wY * 0.2, z * 0.14, 3329);
        g.set(x, y, z, n > 0.56 ? sandOchre(x, y, z) : sandTerra(x, y, z), 'stone');
      }
    }
  }

  // 2. Three wind-carved undercut sandstone mesa spires
  const mesas = [
    { cx: CX, cz: CZ, h: 52, stemR: 8.5, capR: 22 },
    { cx: CX - 30, cz: CZ - 16, h: 68, stemR: 6.5, capR: 15 },
    { cx: CX + 28, cz: CZ + 14, h: 42, stemR: 6.0, capR: 14 },
  ];
  for (const m of mesas) {
    for (let y = 3; y <= m.h; y++) {
      const t = (y - 3) / (m.h - 3);
      // Narrow wind-scoured waist flaring up to wide mesa table
      let r = m.stemR + Math.pow(Math.max(0, t - 0.52) / 0.48, 1.35) * (m.capR - m.stemR);
      if (t < 0.18) r += (0.18 - t) * 28;
      if (t > 0.92) r -= (t - 0.92) * 25;
      for (let z = Math.floor(m.cz - r - 3); z <= Math.ceil(m.cz + r + 3); z++) {
        for (let x = Math.floor(m.cx - r - 3); x <= Math.ceil(m.cx + r + 3); x++) {
          if (x < 2 || x >= W - 2 || z < 2 || z >= D - 2) continue;
          const warp = fbm2(x * 0.08, z * 0.08, 3343 + Math.round(m.cx));
          const d = Math.hypot(x - m.cx, z - m.cz);
          if (d + warp * 2.5 <= r) {
            const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 3359);
            const band = Math.sin(wY * 0.42);
            const col = band > 0.4 ? sandPale(x, y, z) : band < -0.3 ? sandTerra(x, y, z) : sandOchre(x, y, z);
            g.set(x, y, z, col, 'stone');
          }
        }
      }
    }
  }

  // 3. Weathered sandstone lintel bridge linking center mesa and east mesa
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const bx = CX + t * 28;
    const bz = CZ + t * 14;
    const by = Math.round(50 - t * 8 + Math.sin(t * Math.PI) * 1.5);
    g.ellipsoid(bx, by, bz, 3.8, 1.5, 3.8, sandOchre, 'stone');
  }

  // 4. Cyan wind-rune anchor steles atop main mesa & high west mesa
  const steles = [
    [CX, 52, CZ, 26],
    [CX - 30, 68, CZ - 16, 20],
  ];
  for (const [sx, sy, sz, sh] of steles) {
    g.box(sx - 3, sy, sz - 3, sx + 3, sy + sh, sz + 3, runeStone, 'stone');
    g.box(sx - 1, sy + 5, sz - 3, sx + 1, sy + sh - 4, sz + 3, windRune, 'emissive_rune');
    g.box(sx - 3, sy + 5, sz - 1, sx + 3, sy + sh - 4, sz + 1, windRune, 'emissive_rune');
  }

  return finish(id, g, ctx, {
    atomicSpec,
    interactionSockets,
    anomalyOverrideSpec,
    atmosphereProfile,
    spec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
