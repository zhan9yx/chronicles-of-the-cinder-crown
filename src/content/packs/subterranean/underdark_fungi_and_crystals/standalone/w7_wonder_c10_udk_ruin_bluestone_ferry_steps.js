/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/standalone/w7_wonder_c10_udk_ruin_bluestone_ferry_steps.js
 * Standalone V3 micro-voxel underdark wonder: Bluestone Ferry Steps (W-HYD).
 * 100% DRY hollow subterranean quay basin + volumetric fluidContainers & fluidSources sidecars
 * (zero baked static blue water voxels). Deterministic hash FBM noise, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 118;
const H = 86;
const D = 118;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_udk_ruin_bluestone_ferry_steps';

export const spec = Object.freeze({
  id: entryId,
  name: 'Bluestone Ferry Steps',
  category: 'biome_wonder',
  tags: Object.freeze(['W-HYD', 'underdark', 'ruins']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.7 }) }),
  }),
  Object.freeze({
    id: 'draw_ferry_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 1.5 }) }),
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
      at: Object.freeze([0, 0.9, 2.2]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'draw_quay_water',
      kind: 'water',
      socket: 'draw_ferry_water',
      at: Object.freeze([0, 0.5, 1.5]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'bluestone_ferry_slip_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 4800,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.7, y: 0.2, z: 0.2 }),
      max: Object.freeze({ x: 1.7, y: 0.65, z: 2.1 }),
    }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "ferry_step_underflow_seep",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "bluestone_ferry_slip_basin",
    position: Object.freeze([0, 1.48, 0.6]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.58,
    aeratedCore: true,
    flowVelocityMps: 1.2,
    causticDepthAbsorption: 0.48,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.28, 0.9]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mood: 'quiet_underground_quay',
  sunElevationDeg: 20,
  sunColor: 0xb7cadb,
  ambientColor: 0x4b5c6e,
  ambientIntensity: 0.58,
  fogColor: 0x26323e,
  fogDensity: 0.011,
  mistLayerHeightM: 0.55,
});

function hash2i(x, z, seed = 1201) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 1213) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 1201) {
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

function fbm2(x, z, seed = 1201) {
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

function noise3(x, y, z, seed = 1213) {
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

  const bluestone = paint('ashlar', 0x5c6d7e);
  const bluestoneDark = paint('ashlar', 0x3d4854);
  const shaleFloor = paint('plaster', 0x363a42);
  const mossWet = paint('plaster', 0x456958);
  const ironBollard = paint('metal', 0x45464a);
  const lanternGlow = 0x90e6ff;

  // 1. DRY hollow carved quay floor & retaining bank grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 1237);
      const warpB = fbm2(x * 0.09, z * 0.09, 1249);
      const maxR = 52 + warpA * 5 + warpB * 2.0;
      if (dist + warpA * 3.5 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 3.5 - (maxR - 10)) / 10, 0, 1);
      const isSlip = z > CZ + 6 && Math.abs(dx) < 34;
      const baseH = isSlip ? 4 : 18;
      const topY = clamp(Math.round((baseH + warpB * 1.4) * Math.pow(edgeT, 0.72)), 1, 22);
      for (let y = 0; y <= topY; y++) {
        const n = noise3(x * 0.16, y * 0.22, z * 0.16, 1259);
        g.set(x, y, z, isSlip ? shaleFloor(x, y, z) : y === topY && n > 0.68 ? mossWet(x, y, z) : bluestoneDark(x, y, z), y === topY && n > 0.68 && !isSlip ? 'moss' : 'stone');
      }
    }
  }

  // 2. Cut-ashlar bluestone ferry steps descending toward the dry slip basin
  const stepCount = 6;
  for (let s = 0; s < stepCount; s++) {
    const sy = 18 - s * 2;
    const sz0 = CZ - 10 + s * 6;
    const sz1 = sz0 + 5;
    g.box(CX - 22, 4, sz0, CX + 22, sy, sz1, s % 2 === 0 ? bluestone : bluestoneDark, 'stone');
  }

  // 3. Retaining wing walls, mooring bollards & glowing waylantern post
  g.box(CX - 29, 4, CZ - 18, CX - 23, 30, CZ + 22, bluestoneDark, 'stone');
  g.box(CX + 23, 4, CZ - 18, CX + 29, 26, CZ + 22, bluestoneDark, 'stone');
  g.box(CX - 26, 30, CZ + 14, CX - 25, 42, CZ + 15, ironBollard, 'metal');
  g.ellipsoid(CX - 25.5, 44, CZ + 14.5, 2.2, 2.8, 2.2, lanternGlow, 'emissive_rune');
  g.ellipsoid(CX + 26, 29, CZ + 14, 2.6, 3.2, 2.6, ironBollard, 'metal');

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
