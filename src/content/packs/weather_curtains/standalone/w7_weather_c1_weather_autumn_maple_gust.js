/**
 * @file src/content/packs/weather_curtains/standalone/w7_weather_c1_weather_autumn_maple_gust.js
 * Standalone Phase-2 weather recipe (WX-ATM): Late-Autumn Crimson Maple Gust.
 * Pure-data Godot 4.7 VolumetricFog + GPUParticles3D recipe anchored to a dry wind-vane cairn.
 * Zero flat curtain strips, zero floating fog voxels, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 76;
const H = 68;
const D = 76;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c1_weather_autumn_maple_gust';

export const spec = Object.freeze({
  id: entryId,
  name: 'Late-Autumn Crimson Maple Gust',
  category: 'weather_recipe',
  weatherStateKey: 'autumn_maple_gust',
  seasonAffinity: 'autumn',
  tags: Object.freeze(['WX-ATM', 'autumn', 'autumn_maple_leaves', 'emerald_bough']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_emitter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.3 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.95, z: 1.15 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.7 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'read_weather_cairn',
      kind: 'clue',
      socket: 'inspect_emitter',
      at: Object.freeze([0, 0.95, 1.15]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'autumn_crimson_gust',
  sunElevationDeg: 28,
  sunColor: 0xffd29e,
  ambientColor: 0x8f6b56,
  ambientIntensity: 0.72,
  fogColor: 0xd4b092,
  fogDensity: 0.007,
  mistLayerHeightM: 0.45,
  volumetricFog: Object.freeze({
    density: 0.011,
    albedo: 0xe0b58f,
    emission: 0x26140c,
    anisotropy: 0.35,
    heightFalloff: 0.22,
    skyAffect: 0.4,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_wind_gust_volume',
    amount: 540,
    lifetimeS: 4.8,
    velocityMps: Object.freeze([4.2, -0.55, 1.6]),
    spreadDeg: 22,
    gravityMps2: -1.4,
    colorRamp: Object.freeze([0xc43b25, 0xd9752b, 0xebaa38]),
    scaleRangeM: Object.freeze([0.05, 0.14]),
  }),
});

function hash2i(x, z, seed = 8209) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 8209) {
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

function fbm2(x, z, seed = 8209) {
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

  const stoneWarm = paint('plaster', 0x6e6258);
  const cairnRock = paint('plaster', 0x8a7c70);
  const mapleLeaf = paint('plaster', 0xc94a28);
  const amberLeaf = paint('plaster', 0xde8e35);
  const timberPost = paint('timber', 0x5c422c);
  const ironVane = paint('metal', 0x434952);

  // Grounded dry stone mound dusted with fallen maple leaves
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.06, z * 0.06, 8219);
      const maxR = 28 + warp * 4.0;
      if (dist + warp * 2.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 2.5 - (maxR - 7)) / 7, 0, 1);
      const topY = clamp(Math.round((4 + (1 - dist / maxR) * 4 + warp * 1.1) * Math.pow(edgeT, 0.72)), 1, 9);
      for (let y = 0; y <= topY; y++) {
        const n = noise2(x * 0.22, z * 0.22, 8231);
        if (y === topY && n > 0.56) {
          g.set(x, y, z, n > 0.74 ? amberLeaf(x, y, z) : mapleLeaf(x, y, z), 'leaf');
        } else {
          g.set(x, y, z, n > 0.45 ? cairnRock(x, y, z) : stoneWarm(x, y, z), 'stone');
        }
      }
    }
  }

  // Stacked dry weather-cairn & timber wind-vane post
  g.ellipsoid(CX, 11, CZ, 7.5, 4.5, 7.5, cairnRock, 'stone');
  g.ellipsoid(CX, 17, CZ, 5.5, 3.8, 5.5, stoneWarm, 'stone');
  g.box(CX - 1, 18, CZ - 1, CX + 1, 54, CZ + 1, timberPost, 'wood');
  // Iron wind-vane arrow pointing downwind
  g.box(CX - 10, 50, CZ, CX + 12, 52, CZ, ironVane, 'metal');
  g.box(CX - 12, 47, CZ, CX - 8, 55, CZ, ironVane, 'metal');
  g.box(CX + 10, 49, CZ - 1, CX + 13, 53, CZ + 1, mapleLeaf, 'metal');

  return finish(id, g, ctx, {
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    spec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
