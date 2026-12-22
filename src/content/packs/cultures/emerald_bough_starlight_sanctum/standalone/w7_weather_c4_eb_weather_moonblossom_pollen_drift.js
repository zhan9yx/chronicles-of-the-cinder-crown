/**
 * @file src/content/packs/cultures/emerald_bough_starlight_sanctum/standalone/w7_weather_c4_eb_weather_moonblossom_pollen_drift.js
 * Standalone Phase-2 weather/water recipe (WX-WAT): Emerald Bough Moonblossom Pollen Drift.
 * 100% DRY hollow sylvan stone basin + volumetric fluidContainers & fluidSources + Godot 4.7
 * VolumetricFog & GPUParticles3D recipe (zero static blue water voxels, zero curtain strips).
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 80;
const H = 64;
const D = 80;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c4_eb_weather_moonblossom_pollen_drift';

export const spec = Object.freeze({
  id: entryId,
  name: 'Emerald Bough Moonblossom Pollen Drift',
  category: 'weather_recipe',
  weatherStateKey: 'moonblossom_pollen_drift',
  seasonAffinity: 'spring',
  tags: Object.freeze(['WX-WAT', 'emerald_bough', 'moonblossom', 'pollen_drift']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_emitter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 1.3 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.9 }) }),
  }),
  Object.freeze({
    id: 'draw_sanctum_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.45, z: 0.85 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'read_pollen_basin',
      kind: 'clue',
      socket: 'inspect_emitter',
      at: Object.freeze([0, 0.75, 1.3]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'sample_moonpetal_basin',
      kind: 'water',
      socket: 'draw_sanctum_water',
      at: Object.freeze([0, 0.45, 0.85]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'moonblossom_petal_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 2400,
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.95, y: 0.2, z: -0.95 }),
      max: Object.freeze({ x: 0.95, y: 0.65, z: 0.95 }),
    }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "moonblossom_dew_trickle",
    kind: "flow",
    fluidKind: "water",
    targetContainerId: "moonblossom_petal_basin",
    position: Object.freeze([0, 1.5, -0.3]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.55,
    aeratedCore: true,
    flowVelocityMps: 0.9,
    causticDepthAbsorption: 0.34,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.3, 0]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mood: 'moonblossom_pollen_breeze',
  sunElevationDeg: 20,
  sunColor: 0xead6ff,
  ambientColor: 0x5c7366,
  ambientIntensity: 0.68,
  fogColor: 0x3b4d44,
  fogDensity: 0.0085,
  mistLayerHeightM: 0.45,
  volumetricFog: Object.freeze({
    density: 0.012,
    albedo: 0xdcc7f5,
    emission: 0x362c4a,
    anisotropy: 0.32,
    heightFalloff: 0.2,
    skyAffect: 0.42,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_gentle_pollen_drift',
    amount: 440,
    lifetimeS: 6.8,
    velocityMps: Object.freeze([0.85, -0.22, 0.42]),
    spreadDeg: 35,
    gravityMps2: -0.18,
    colorRamp: Object.freeze([0xe9d5ff, 0xfef08a, 0xd8f5e0]),
    scaleRangeM: Object.freeze([0.03, 0.09]),
  }),
});

function hash2i(x, z, seed = 9203) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 9203) {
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

function fbm2(x, z, seed = 9203) {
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

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  const stonePale = paint('ashlar', 0xc9cfc6);
  const moss = paint('plaster', 0x456e4d);
  const moonPetal = paint('silk', 0xe9d5ff);
  const pollenGold = paint('glaze', 0xfef08a);

  // 100% DRY closed-wall hollow sylvan stone basin grounded at y = 0
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.06, z * 0.06, 9209);
      const maxR = 32 + warp * 4.0;
      if (dist + warp * 2.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 2.5 - (maxR - 8)) / 8, 0, 1);

      let h = 4;
      if (dist > 17 && dist <= 23) h = 14;
      else if (dist > 23) h = 8;
      const topY = clamp(Math.round((h + warp * 1.2) * Math.pow(edgeT, 0.72)), 1, 16);
      for (let y = 0; y <= topY; y++) {
        const n = noise2(x * 0.22, z * 0.22, 9221);
        if (y === topY && n > 0.68 && dist > 16) {
          g.set(x, y, z, n > 0.84 ? pollenGold(x, y, z) : moonPetal(x, y, z), 'silk');
        } else if (y === topY && dist > 22) {
          g.set(x, y, z, moss(x, y, z), 'moss');
        } else {
          g.set(x, y, z, stonePale(x, y, z), 'stone');
        }
      }
    }
  }

  // Carved sylvan lantern pillar beside the basin lip
  g.box(CX - 22, 8, CZ - 6, CX - 18, 34, CZ - 2, stonePale, 'stone');
  g.box(CX - 21, 30, CZ - 5, CX - 19, 34, CZ - 3, pollenGold, 'emissive_lamp');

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
