/**
 * @file src/content/packs/weather_curtains/water_cascade_weather_recipes/standalone/w7_weather_c7_atmo_fog_winter_ridge_spindrift.js
 * Standalone Phase-2 winter ridge spindrift recipe (WX-WAT): Winter Ridge Spindrift Gale.
 * 100% DRY closed-wall hollow alpine granite tarn basin + volumetric fluidContainers &
 * fluidSources + Godot 4.7 VolumetricFog & GPUParticles3D recipe (zero static blue water voxels).
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 76;
const H = 68;
const D = 76;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c7_atmo_fog_winter_ridge_spindrift';

export const spec = Object.freeze({
  id: entryId,
  name: 'Winter Ridge Spindrift Gale',
  category: 'weather_recipe',
  weatherStateKey: 'fog_winter_ridge_spindrift',
  seasonAffinity: 'winter',
  tags: Object.freeze(['WX-WAT', 'winter', 'spindrift_snow', 'alpine_tarn']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_emitter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.85, z: 1.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.8 }) }),
  }),
  Object.freeze({
    id: 'tarn_basin_rim',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.9 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'read_spindrift_anchor',
      kind: 'clue',
      socket: 'inspect_emitter',
      at: Object.freeze([0, 0.85, 1.25]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'sample_alpine_tarn',
      kind: 'water',
      socket: 'tarn_basin_rim',
      at: Object.freeze([0, 0.4, 0.9]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'winter_ridge_tarn_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 5400,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.05, y: 0.2, z: -1.05 }),
      max: Object.freeze({ x: 1.05, y: 0.72, z: 1.05 }),
    }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "winter_ridge_melt_seep",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "winter_ridge_tarn_basin",
    position: Object.freeze([-0.35, 1.55, -0.5]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.65,
    aeratedCore: true,
    flowVelocityMps: 3.4,
    causticDepthAbsorption: 0.28,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.35, 0.35, -0.2]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.3, 0.35, 0.25]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mood: 'winter_ridge_spindrift_gale',
  sunElevationDeg: 18,
  sunColor: 0xe6f0fa,
  ambientColor: 0x8ea4b8,
  ambientIntensity: 0.72,
  fogColor: 0xd8e3ed,
  fogDensity: 0.017,
  mistLayerHeightM: 0.9,
  volumetricFog: Object.freeze({
    density: 0.028,
    albedo: 0xd8e3ed,
    emission: 0x263442,
    anisotropy: 0.52,
    heightFalloff: 0.19,
    skyAffect: 0.62,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'ridge_spindrift_ice_grains',
    amount: 920,
    lifetimeS: 2.4,
    velocityMps: Object.freeze([3.2, 0.8, 1.4]),
    spreadDeg: 34,
    gravityMps2: -1.25,
    colorRamp: Object.freeze([0xf5fbff, 0xcbe0f0, 0x9bb8cf]),
    scaleRangeM: Object.freeze([0.04, 0.1]),
  }),
});

function hash2i(x, z, seed = 9511) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 9521) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 9511) {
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

function fbm2(x, z, seed = 9511) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    sum += amp * (noise2(x * freq, z * freq, seed + i * 29) * 2 - 1);
    freq *= 2.03;
    amp *= 0.5;
  }
  return sum;
}

function noise3(x, y, z, seed = 9521) {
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

  const slateDark = paint('plaster', 0x454e59);
  const slateLight = paint('plaster', 0x6b7684);
  const frostCrust = paint('plaster', 0xd6e1ea);
  const cairnWood = paint('timber', 0x5c4a3a);

  // 100% DRY closed-wall hollow alpine granite ridge tarn basin (zero static blue water voxels)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.055, z * 0.055, 9533);
      const warpB = fbm2(x * 0.11, z * 0.11, 9539);
      const maxR = 32 + warpA * 4.5;
      if (dist + warpA * 2.4 > maxR) continue;
      const edgeT = clamp(1 - (dist + warpA * 2.4 - (maxR - 8)) / 8, 0, 1);

      let h = 5;
      if (dist < 17 + warpB * 2.0) {
        // Hollow dry rock tarn bed
        h = 4 + Math.max(0, warpB * 1.5);
      } else if (dist < 25 + warpB * 2.5) {
        // Closed containment wall lip; taller on the windward north-west ridge
        const ridgeBoost = dz < 0 ? 18 : 6;
        h = 15 + ridgeBoost * clamp(-dz / 18, 0, 1) + warpB * 4.5;
      } else {
        h = 8 + warpB * 3;
      }
      const topY = clamp(Math.round(h * Math.pow(edgeT, 0.7)), 1, 52);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 9547);
        const n = noise3(x * 0.16, wY * 0.2, z * 0.16, 9551);
        if (y === topY && topY > 10 && n > 0.42) {
          g.set(x, y, z, frostCrust(x, y, z), 'frost');
        } else {
          g.set(x, y, z, n > 0.5 ? slateLight(x, y, z) : slateDark(x, y, z), 'slate');
        }
      }
    }
  }

  // Weathered timber trail cairn pole braced on the southern basin lip
  const px = Math.round(CX + 10);
  const pz = Math.round(CZ + 19);
  strand(g, [[px, 12, pz], [px, 38, pz]], cairnWood, 1.3, 'timber');
  strand(g, [[px - 4, 32, pz], [px + 4, 34, pz]], cairnWood, 0.9, 'timber');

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
