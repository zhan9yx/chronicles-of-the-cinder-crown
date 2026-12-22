/**
 * @file src/content/packs/weather_curtains/water_cascade_weather_recipes/standalone/w7_weather_c7_atmo_water_brackish_estuary.js
 * Standalone Phase-2 brackish estuary water recipe (WX-WAT): Brackish Tidal Estuary.
 * 100% DRY closed-wall hollow tidal estuary basin & curved sandbar shoal anchor + volumetric
 * fluidContainers & fluidSources + Godot 4.7 VolumetricFog & GPUParticles3D recipe
 * (zero baked static blue water voxels).
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 80;
const H = 56;
const D = 80;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c7_atmo_water_brackish_estuary';

export const spec = Object.freeze({
  id: entryId,
  name: 'Brackish Tidal Estuary',
  category: 'weather_recipe',
  weatherStateKey: 'water_brackish_estuary',
  seasonAffinity: 'autumn',
  tags: Object.freeze(['WX-WAT', 'brackish_estuary', 'tidal_mixing']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_emitter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 1.45 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.9 }) }),
  }),
  Object.freeze({
    id: 'estuary_bank_rim',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.38, z: 1.05 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.3 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'read_estuary_anchor',
      kind: 'clue',
      socket: 'inspect_emitter',
      at: Object.freeze([0, 0.75, 1.45]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'sample_estuary_channel',
      kind: 'water',
      socket: 'estuary_bank_rim',
      at: Object.freeze([0, 0.38, 1.05]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'brackish_estuary_tidal_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 7800,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.35, y: 0.2, z: -1.15 }),
      max: Object.freeze({ x: 1.35, y: 0.65, z: 1.15 }),
    }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "brackish_tidal_mixing_current",
    kind: "flow",
    fluidKind: "water",
    targetContainerId: "brackish_estuary_tidal_basin",
    position: Object.freeze([-0.55, 1.5, -0.2]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 1.05,
    aeratedCore: true,
    flowVelocityMps: 1.85,
    causticDepthAbsorption: 0.88,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.55, 0.3, 0.1]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.5, 0.3, -0.15]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mood: 'brackish_estuary_tidal_mist',
  sunElevationDeg: 24,
  sunColor: 0xe6e0d1,
  ambientColor: 0x627370,
  ambientIntensity: 0.62,
  fogColor: 0x9aa8a6,
  fogDensity: 0.014,
  mistLayerHeightM: 0.72,
  volumetricFog: Object.freeze({
    density: 0.022,
    albedo: 0xbac7c2,
    emission: 0x1b2b30,
    anisotropy: 0.44,
    heightFalloff: 0.24,
    skyAffect: 0.48,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'coastal_estuary_spray_drift',
    amount: 540,
    lifetimeS: 2.9,
    velocityMps: Object.freeze([1.4, 0.5, 0.9]),
    spreadDeg: 44,
    gravityMps2: -1.8,
    colorRamp: Object.freeze([0xebe8dc, 0x7d9978, 0x244b57]),
    scaleRangeM: Object.freeze([0.05, 0.14]),
  }),
});

function hash2i(x, z, seed = 9601) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 9613) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 9601) {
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

function fbm2(x, z, seed = 9601) {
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

function noise3(x, y, z, seed = 9613) {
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

  const mudstone = paint('plaster', 0x565446);
  const sandSilt = paint('plaster', 0x8f8872);
  const saltGrass = paint('plaster', 0x5c6e4b);
  const pilingWood = paint('timber', 0x4f3f30);

  // 100% DRY closed-wall hollow brackish estuary basin with curved central silt sandbar
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.055, z * 0.055, 9623);
      const warpB = fbm2(x * 0.11, z * 0.11, 9631);
      const maxR = 34 + warpA * 4.2;
      if (dist + warpA * 2.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warpA * 2.5 - (maxR - 8)) / 8, 0, 1);

      let h = 4;
      const barDist = Math.hypot(dx - 4 + warpB * 2.0, dz + 2);
      if (barDist < 6.5) {
        // Low dry central sandbar shoal inside the basin
        h = 9 + (6.5 - barDist) * 0.6;
      } else if (dist < 22 + warpB * 2.0) {
        // Hollow dry tidal channel bed
        h = 3 + Math.abs(warpB) * 1.4;
      } else if (dist < 29 + warpB * 2.4) {
        // Closed containment mudstone bank rim
        h = 13 + warpB * 3.5;
      } else {
        h = 7 + warpB * 2.2;
      }
      const topY = clamp(Math.round(h * Math.pow(edgeT, 0.7)), 1, 24);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 9643);
        const n = noise3(x * 0.16, wY * 0.22, z * 0.16, 9649);
        if (y === topY && topY >= 12 && n > 0.52) {
          g.set(x, y, z, saltGrass(x, y, z), 'moss');
        } else if (y === topY && barDist < 7.5) {
          g.set(x, y, z, sandSilt(x, y, z), 'sand');
        } else {
          g.set(x, y, z, n > 0.52 ? sandSilt(x, y, z) : mudstone(x, y, z), 'mudstone');
        }
      }
    }
  }

  // Weathered timber tide-gauge pilings anchored on the dry sandbar & bank
  strand(g, [[Math.round(CX - 14), 8, Math.round(CZ + 20)], [Math.round(CX - 14), 28, Math.round(CZ + 20)]], pilingWood, 1.4, 'timber');
  strand(g, [[Math.round(CX - 19), 8, Math.round(CZ + 18)], [Math.round(CX - 19), 24, Math.round(CZ + 18)]], pilingWood, 1.2, 'timber');
  strand(g, [[Math.round(CX - 19), 20, Math.round(CZ + 18)], [Math.round(CX - 14), 22, Math.round(CZ + 20)]], pilingWood, 0.9, 'timber');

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
