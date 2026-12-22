/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/standalone/w7_wonder_c10_dsv_oasis_clear_stone_fount.js
 * Standalone V3 micro-voxel desert wonder: Oasis Clear Stone Fount (W-HYD).
 * 100% DRY hollow carved sandstone spring basin + volumetric fluidContainers & fluidSources sidecars
 * (zero baked static blue water voxels). Deterministic hash FBM noise, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 116;
const H = 84;
const D = 116;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_dsv_oasis_clear_stone_fount';

export const spec = Object.freeze({
  id: entryId,
  name: 'Oasis Clear Stone Fount',
  category: 'biome_wonder',
  tags: Object.freeze(['W-HYD', 'desert', 'oasis']),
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
    id: 'draw_fount_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.65, z: 1.5 }) }),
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
      id: 'draw_oasis_fount',
      kind: 'water',
      socket: 'draw_fount_water',
      at: Object.freeze([0, 0.65, 1.5]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'oasis_stone_fount_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 3600,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.35, y: 0.4, z: -1.35 }),
      max: Object.freeze({ x: 1.35, y: 0.92, z: 1.35 }),
    }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "oasis_spring_headwall_spout",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "oasis_stone_fount_basin",
    position: Object.freeze([0, 1.68, -0.7]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.62,
    aeratedCore: true,
    flowVelocityMps: 1.4,
    causticDepthAbsorption: 0.38,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.48, -0.4]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mood: 'calm_desert_oasis',
  sunElevationDeg: 40,
  sunColor: 0xfff1d4,
  ambientColor: 0x87998f,
  ambientIntensity: 0.68,
  fogColor: 0xd9cbb0,
  fogDensity: 0.007,
  mistLayerHeightM: 0.35,
});

function hash2i(x, z, seed = 761) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 773) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 761) {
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

function fbm2(x, z, seed = 761) {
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

function noise3(x, y, z, seed = 773) {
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

  const sandPale = paint('plaster', 0xd6bd92);
  const stoneWarm = paint('ashlar', 0xc4b292);
  const stoneRim = paint('ashlar', 0x9c8b6e);
  const mossSpring = paint('plaster', 0x4f7a44);
  const bronzeSpout = paint('metal', 0x628272);
  const palmLeaf = paint('plaster', 0x487a3d);

  // 1. Desert sand pad & oasis apron grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.04, z * 0.04, 863);
      const warpB = fbm2(x * 0.09, z * 0.09, 877);
      const maxR = 52 + warpA * 5 + warpB * 2.0;
      if (dist + warpA * 3.5 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 3.5 - (maxR - 10)) / 10, 0, 1);
      const topY = clamp(Math.round((6 + warpB * 1.8) * Math.pow(edgeT, 0.72)), 1, 9);
      for (let y = 0; y <= topY; y++) {
        const n = noise3(x * 0.16, y * 0.22, z * 0.16, 887);
        g.set(x, y, z, y === topY && dist < 34 && n > 0.62 ? mossSpring(x, y, z) : sandPale(x, y, z), y === topY && dist < 34 && n > 0.62 ? 'moss' : 'stone');
      }
    }
  }

  // 2. DRY hollow carved octagonal sandstone fount basin (zero baked blue water)
  for (let y = 6; y <= 19; y++) {
    for (let z = CZ - 30; z <= CZ + 30; z++) {
      for (let x = CX - 30; x <= CX + 30; x++) {
        const d = Math.hypot(x - CX, z - CZ);
        if (d > 28) continue;
        if (y > 8 && d < 22) continue; // Hollow dry carved basin cavity
        const isCoping = y >= 17;
        g.set(x, y, z, isCoping ? stoneRim(x, y, z) : stoneWarm(x, y, z), 'stone');
      }
    }
  }

  // 3. Carved sandstone spring headwall with verdigris-bronze spout
  g.box(CX - 14, 8, CZ - 32, CX + 14, 48, CZ - 22, stoneWarm, 'stone');
  g.box(CX - 16, 46, CZ - 33, CX + 16, 51, CZ - 21, stoneRim, 'stone');
  g.ellipsoid(CX, 56, CZ - 27, 10, 6.5, 6, stoneWarm, 'stone');
  g.box(CX - 2, 26, CZ - 22, CX + 2, 29, CZ - 15, bronzeSpout, 'metal');

  // 4. Low mossy shrub clusters flanking the oasis fount
  g.ellipsoid(CX - 28, 10, CZ - 16, 8, 5, 7, palmLeaf, 'leaf');
  g.ellipsoid(CX + 28, 10, CZ - 14, 7.5, 4.8, 6.5, palmLeaf, 'leaf');
  g.ellipsoid(CX - 24, 9, CZ + 22, 6.5, 4.0, 5.5, mossSpring, 'moss');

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
