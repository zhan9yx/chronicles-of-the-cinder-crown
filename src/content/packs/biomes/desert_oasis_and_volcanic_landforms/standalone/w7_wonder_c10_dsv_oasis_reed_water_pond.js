/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/standalone/w7_wonder_c10_dsv_oasis_reed_water_pond.js
 * Standalone V3 micro-voxel desert wonder: Oasis Reed Water Pond (W-HYD).
 * 100% DRY hollow reed-rimmed oasis pond depression + volumetric fluidContainers & fluidSources sidecars
 * (zero baked static blue water voxels). Deterministic hash FBM noise, zero Three.js imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 122;
const H = 88;
const D = 122;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c10_dsv_oasis_reed_water_pond';

export const spec = Object.freeze({
  id: entryId,
  name: 'Oasis Reed Water Pond',
  category: 'biome_wonder',
  tags: Object.freeze(['W-HYD', 'desert', 'oasis']),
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
    id: 'draw_pond_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0, z: 2.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0.5, z: 1.6 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0, z: 2.9 }) }),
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
      id: 'draw_oasis_pond',
      kind: 'water',
      socket: 'draw_pond_water',
      at: Object.freeze([-0.5, 0.5, 1.6]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'oasis_reed_pond_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 7200,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.9, y: 0.15, z: -1.6 }),
      max: Object.freeze({ x: 1.9, y: 0.58, z: 1.6 }),
    }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "oasis_seep_spring_bed",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "oasis_reed_pond_basin",
    position: Object.freeze([-0.2, 1.45, -0.5]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.56,
    aeratedCore: true,
    flowVelocityMps: 0.9,
    causticDepthAbsorption: 0.44,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.2, 0.25, -0.2]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mood: 'warm_oasis_reeds',
  sunElevationDeg: 38,
  sunColor: 0xffefd0,
  ambientColor: 0x7c967a,
  ambientIntensity: 0.68,
  fogColor: 0xd4ccb0,
  fogDensity: 0.0074,
  mistLayerHeightM: 0.4,
});

function hash2i(x, z, seed = 797) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 809) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 797) {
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

function fbm2(x, z, seed = 797) {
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

function noise3(x, y, z, seed = 809) {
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

  const sandDune = paint('plaster', 0xd6b98b);
  const sandDamp = paint('plaster', 0x9b8868);
  const bankStone = paint('plaster', 0x736b5e);
  const reedGreen = paint('plaster', 0x527d42);
  const cattail = paint('plaster', 0x6b4b32);
  const palmTrunk = paint('timber', 0x7d6245);
  const palmFrond = paint('plaster', 0x4b7d3e);

  // 1. DRY hollow oasis pond depression ringed by windblown sand dunes (zero baked blue water)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx * 0.92, dz * 1.08);
      const warpA = fbm2(x * 0.04, z * 0.04, 907);
      const warpB = fbm2(x * 0.09, z * 0.09, 919);
      const maxR = 54 + warpA * 5.5 + warpB * 2.2;
      if (dist + warpA * 4 > maxR) continue;

      const edgeT = clamp(1 - (dist + warpA * 4 - (maxR - 11)) / 11, 0, 1);
      const basin = dist < 31 ? 4 + (dist / 31) * 5 : 10 + Math.exp(-Math.pow(dist - 38, 2) / 140) * 6;
      const topY = clamp(Math.round((basin + warpB * 2.0) * Math.pow(edgeT, 0.72)), 1, 18);

      for (let y = 0; y <= topY; y++) {
        const n = noise3(x * 0.16, y * 0.22, z * 0.16, 941);
        const depth = topY - y;
        if (depth <= 1 && dist < 33) {
          g.set(x, y, z, n > 0.65 ? bankStone(x, y, z) : sandDamp(x, y, z), 'stone');
        } else {
          g.set(x, y, z, sandDune(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Dense oasis reed & cattail tufts hugging the dry pond rim
  for (let i = 0; i < 42; i++) {
    const a = hash2i(i, 1, 953) * Math.PI * 2;
    const rad = 28 + hash2i(i, 2, 967) * 7;
    const rx = Math.round(CX + Math.cos(a) * rad);
    const rz = Math.round(CZ + Math.sin(a) * rad * 0.9);
    const h = 16 + Math.round(hash2i(i, 3, 977) * 14);
    strand(g, [[rx, 7, rz], [rx + Math.round((hash2i(i, 4, 983) - 0.5) * 4), h, rz]], reedGreen, 0, 'leaf');
    if (i % 3 === 0) {
      g.set(rx, h - 1, rz, cattail(rx, h - 1, rz), 'bark');
      g.set(rx, h - 2, rz, cattail(rx, h - 2, rz), 'bark');
    }
  }

  // 3. Leaning desert date palm shading the north bank
  const px0 = CX - 22;
  const pz0 = CZ - 24;
  const px1 = CX - 8;
  const pz1 = CZ - 10;
  strand(g, [[px0, 8, pz0], [CX - 16, 38, CZ - 18], [px1, 66, pz1]], palmTrunk, 2, 'bark');

  for (let fi = 0; fi < 7; fi++) {
    const a = (fi / 7) * Math.PI * 2;
    const fx = px1 + Math.cos(a) * 20;
    const fz = pz1 + Math.sin(a) * 20;
    strand(g, [[px1, 67, pz1], [px1 + Math.cos(a) * 11, 74, pz1 + Math.sin(a) * 11], [fx, 61, fz]], palmFrond, 1, 'leaf');
  }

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
