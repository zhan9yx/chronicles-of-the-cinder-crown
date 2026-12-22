/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/standalone/w7_wonder_c10_udk_karst_travertine_terrace_pool.js
 * Standalone V3 micro-voxel underdark wonder: Karst Travertine Terrace Pool (W-HYD).
 * 100% DRY hollow stepped rimstone basins + volumetric fluidContainers & fluidSources sidecars
 * (zero baked static blue water voxels). Deterministic hash FBM noise, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 82;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_udk_karst_travertine_terrace_pool';

export const spec = Object.freeze({
  id: entryId,
  name: 'Karst Travertine Terrace Pool',
  category: 'biome_wonder',
  tags: Object.freeze(['W-HYD', 'underdark', 'karst']),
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
  Object.freeze({
    id: 'draw_terrace_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.55, z: 1.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.8 }) }),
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
    Object.freeze({
      id: 'draw_travertine_water',
      kind: 'water',
      socket: 'draw_terrace_water',
      at: Object.freeze([0, 0.55, 1.5]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'udk_travertine_upper_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 3400,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.3, y: 1.0, z: -2.0 }),
      max: Object.freeze({ x: 1.3, y: 1.4, z: -0.4 }),
    }),
  }),
  Object.freeze({
    id: 'udk_travertine_lower_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 5200,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.65, y: 0.25, z: 0.0 }),
      max: Object.freeze({ x: 1.65, y: 0.7, z: 2.0 }),
    }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "udk_rimstone_spill_cascade",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "udk_travertine_lower_basin",
    position: Object.freeze([0, 1.55, 0.15]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.65,
    aeratedCore: true,
    flowVelocityMps: 1.6,
    causticDepthAbsorption: 0.42,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.35, 0.45]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mood: 'mineral_karst_cavern',
  sunElevationDeg: 22,
  sunColor: 0xcbe4e8,
  ambientColor: 0x567178,
  ambientIntensity: 0.62,
  fogColor: 0x2c3f44,
  fogDensity: 0.01,
  mistLayerHeightM: 0.5,
});

function hash2i(x, z, seed = 1103) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 1109) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 1103) {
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

function fbm2(x, z, seed = 1103) {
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

function noise3(x, y, z, seed = 1109) {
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

  const travCream = paint('plaster', 0xd1c2a5);
  const travOchre = paint('plaster', 0xa68f68);
  const travPale = paint('plaster', 0xe6dcc8);
  const caveStone = paint('plaster', 0x52565b);

  // 1. DRY scalloped stepped travertine terrace pools grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 1151);
      const warpB = fbm2(x * 0.09, z * 0.09, 1163);
      const maxR = 54 + warpA * 5.5 + warpB * 2.2;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 11)) / 11, 0, 1);
      const zCurve = z + Math.sin(dx * 0.09) * 5 + warpB * 2.8;
      let h = 5;
      let isRim = false;

      if (zCurve < 42) {
        h = 26;
        if (Math.abs(zCurve - 40) < 2.2 || dist > 38) { h = 30; isRim = true; }
      } else if (zCurve < 72) {
        h = 15;
        if (Math.abs(zCurve - 70) < 2.2 || dist > 40) { h = 19; isRim = true; }
      } else {
        h = 5;
        if (Math.abs(zCurve - 96) < 2.2 || dist > 42) { h = 9; isRim = true; }
      }
      const topY = clamp(Math.round((h + warpB * 1.8) * Math.pow(edgeT, 0.72)), 1, 38);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 1181);
        const n = noise3(x * 0.16, wY * 0.22, z * 0.16, 1193);
        const depth = topY - y;
        if (isRim && depth <= 3) {
          g.set(x, y, z, n > 0.45 ? travPale(x, y, z) : travCream(x, y, z), 'mineral');
        } else if (depth <= 2) {
          g.set(x, y, z, n > 0.5 ? travCream(x, y, z) : travOchre(x, y, z), 'mineral');
        } else {
          g.set(x, y, z, n > 0.55 ? travOchre(x, y, z) : caveStone(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Flanking flowstone stalagmite buttresses
  g.ellipsoid(CX - 32, 34, CZ - 24, 9, 18, 9, travOchre, 'mineral');
  g.ellipsoid(CX + 30, 32, CZ - 22, 8.5, 16, 8.5, travCream, 'mineral');

  return finish(id, g, ctx, {
    atomicSpec,
    interactionSockets,
    fluidContainers,
    fluidSources,
    atmosphereProfile,
    spec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
