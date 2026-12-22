/**
 * @file src/content/packs/weather_curtains/standalone/w7_weather_c1_weather_badland_dust_squall.js
 * Standalone Phase-2 weather recipe (WX-ATM): Badland Ochre Sand and Grit Squall.
 * Pure-data Godot 4.7 VolumetricFog + GPUParticles3D recipe anchored to a dry marker cairn.
 * Zero flat curtain strips, zero floating fog voxels, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 76;
const H = 68;
const D = 76;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c1_weather_badland_dust_squall';

export const spec = Object.freeze({
  id: entryId,
  name: 'Badland Ochre Sand and Grit Squall',
  category: 'weather_recipe',
  weatherStateKey: 'badland_dust_squall',
  seasonAffinity: 'autumn',
  tags: Object.freeze(['WX-ATM', 'sandstorm', 'badland_ochre_sand', 'clockwork']),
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
      id: 'read_squall_marker',
      kind: 'clue',
      socket: 'inspect_emitter',
      at: Object.freeze([0, 0.95, 1.15]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'badland_dust_squall',
  sunElevationDeg: 22,
  sunColor: 0xf2c280,
  ambientColor: 0x99704a,
  ambientIntensity: 0.68,
  fogColor: 0xc99c6b,
  fogDensity: 0.014,
  mistLayerHeightM: 0.5,
  volumetricFog: Object.freeze({
    density: 0.028,
    albedo: 0xcf9b63,
    emission: 0x24160a,
    anisotropy: 0.52,
    heightFalloff: 0.25,
    skyAffect: 0.62,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_horizontal_squall',
    amount: 720,
    lifetimeS: 3.4,
    velocityMps: Object.freeze([6.8, -0.35, 1.9]),
    spreadDeg: 18,
    gravityMps2: -0.9,
    colorRamp: Object.freeze([0xd1a066, 0xb57d47, 0x8f5d32]),
    scaleRangeM: Object.freeze([0.03, 0.09]),
  }),
});

function hash2i(x, z, seed = 8311) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 8311) {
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

function fbm2(x, z, seed = 8311) {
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

  const sandOchre = paint('plaster', 0xc99659);
  const redRock = paint('plaster', 0x8f5634);
  const bronze = paint('metal', 0x8f6b3e);
  const pennant = paint('silk', 0xc2542b);

  // Grounded dry badlands dune plinth
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.06, z * 0.06, 8329);
      const maxR = 28 + warp * 4.0;
      if (dist + warp * 2.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 2.5 - (maxR - 7)) / 7, 0, 1);
      const topY = clamp(Math.round((4 + (1 - dist / maxR) * 4 + warp * 1.2) * Math.pow(edgeT, 0.72)), 1, 9);
      for (let y = 0; y <= topY; y++) {
        g.set(x, y, z, y === topY ? sandOchre(x, y, z) : redRock(x, y, z), 'stone');
      }
    }
  }

  // Eroded sandstone waymarker obelisk with wind-tattered pennant
  g.box(CX - 4, 6, CZ - 4, CX + 4, 34, CZ + 4, redRock, 'stone');
  g.box(CX - 3, 34, CZ - 3, CX + 3, 46, CZ + 3, sandOchre, 'stone');
  g.box(CX - 1, 46, CZ - 1, CX + 1, 56, CZ + 1, bronze, 'metal');
  for (let u = 0; u <= 11; u++) {
    for (let v = 0; v < 5; v++) {
      g.set(CX + u, 50 + v, CZ + Math.round(Math.sin(u * 0.45) * 1.2), pennant(CX + u, 50 + v, CZ), 'silk');
    }
  }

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
