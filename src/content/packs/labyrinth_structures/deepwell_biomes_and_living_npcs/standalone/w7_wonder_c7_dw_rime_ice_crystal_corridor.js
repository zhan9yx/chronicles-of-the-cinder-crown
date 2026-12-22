/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/standalone/w7_wonder_c7_dw_rime_ice_crystal_corridor.js
 * Standalone V3 micro-voxel deepwell wonder: Subzero Hoarfrost Prism Corridor (W-HYD, W-ANOM).
 * 100% DRY hollow glacial corridor meltwater channel + volumetric fluidContainers & fluidSources
 * (zero baked static blue water voxels). Deterministic hash FBM noise, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 120;
const H = 96;
const D = 120;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c7_dw_rime_ice_crystal_corridor';

export const spec = Object.freeze({
  id: entryId,
  name: 'Subzero Hoarfrost Prism Corridor',
  category: 'biome_wonder',
  tags: Object.freeze(['W-HYD', 'W-ANOM', 'deepwell', 'rime_ice_corridor', 'glacial']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyKind: 'subzero_hoarfrost_resonance',
  description: 'Triggers pulsing frost prism light waves and sudden meltwater flash-freeze cycles.',
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 2.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.7 }) }),
  }),
  Object.freeze({
    id: 'draw_meltwater',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.45, z: 1.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.7 }) }),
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
    Object.freeze({
      id: 'sample_glacial_meltwater',
      kind: 'water',
      socket: 'draw_meltwater',
      at: Object.freeze([0, 0.45, 1.2]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'rime_corridor_meltwater_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: 6200,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.95, y: 0.15, z: -2.2 }),
      max: Object.freeze({ x: 0.95, y: 0.72, z: 2.2 }),
    }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "rime_corridor_glacial_seep",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "rime_corridor_meltwater_channel",
    position: Object.freeze([0, 1.52, -1.2]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.68,
    aeratedCore: true,
    flowVelocityMps: 1.45,
    causticDepthAbsorption: 0.36,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.32, -0.9]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0, 0.32, 0.85]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mood: 'subzero_hoarfrost_corridor',
  sunElevationDeg: 26,
  sunColor: 0xdff5ff,
  ambientColor: 0x5c849e,
  ambientIntensity: 0.68,
  fogColor: 0x2c4252,
  fogDensity: 0.0095,
  mistLayerHeightM: 0.45,
});

function hash2i(x, z, seed = 4327) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 4337) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 4327) {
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

function fbm2(x, z, seed = 4327) {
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

function noise3(x, y, z, seed = 4337) {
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

  const slateCold = paint('plaster', 0x3b4859);
  const rimeWhite = paint('plaster', 0xdbf0f7);
  const frostCrystal = paint('glaze', 0x99e6ff);
  const crystalCore = paint('glaze', 0xc2f5ff);
  const signTimber = paint('timber', 0x574331);
  const signIron = paint('metal', 0x6b7582);

  // 1. DRY hollowed glacial stone corridor with central meltwater basin grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.045, z * 0.045, 4349);
      const warpB = fbm2(x * 0.09, z * 0.09, 4357);
      const maxR = 54 + warpA * 4.5;
      if (dist + warpA * 3 > maxR) continue;
      const edgeT = clamp(1 - (dist + warpA * 3 - (maxR - 10)) / 10, 0, 1);

      const inChannel = Math.abs(dx + warpB * 2.0) < 14;
      const baseH = inChannel ? 3 : 10 + Math.min(8, (Math.abs(dx) - 14) * 0.4);
      const topY = clamp(Math.round((baseH + warpB * 1.4) * Math.pow(edgeT, 0.72)), 1, 20);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 4363);
        const n = noise3(x * 0.16, wY * 0.2, z * 0.16, 4373);
        g.set(x, y, z, y === topY && n > 0.42 ? rimeWhite(x, y, z) : slateCold(x, y, z), 'stone');
      }
    }
  }

  // 2. Angular blue-white hoarfrost prism crystal pillars framing both sides of the corridor
  const pillars = [
    { x: CX - 24, z: CZ - 26, h: 64, lean: 0.12, r: 6.2 },
    { x: CX + 24, z: CZ - 24, h: 60, lean: -0.1, r: 5.8 },
    { x: CX - 26, z: CZ, h: 72, lean: 0.16, r: 7.0 },
    { x: CX + 26, z: CZ + 2, h: 68, lean: -0.14, r: 6.5 },
    { x: CX - 22, z: CZ + 24, h: 52, lean: 0.1, r: 5.2 },
    { x: CX + 22, z: CZ + 26, h: 48, lean: -0.1, r: 5.0 },
  ];
  for (const p of pillars) {
    for (let y = 8; y <= p.h; y++) {
      const t = (y - 8) / (p.h - 8);
      const r = Math.max(1.4, p.r * (1 - t * 0.78));
      const px = p.x + t * p.lean * p.h;
      g.ellipsoid(px, y, p.z, r, 1.4, r, t > 0.65 ? crystalCore : frostCrystal, 'translucent_crystal');
    }
  }

  // 3. Ancient explorer signpost preserved on the hoarfrost ledge
  g.box(CX + 18, 11, CZ + 14, CX + 20, 32, CZ + 16, signTimber, 'wood');
  g.box(CX + 13, 25, CZ + 15, CX + 26, 29, CZ + 16, signIron, 'metal');

  return finish(id, g, ctx, {
    atomicSpec,
    interactionSockets,
    fluidContainers,
    fluidSources,
    anomalyOverrideSpec,
    atmosphereProfile,
    spec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
