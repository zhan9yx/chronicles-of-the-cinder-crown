/**
 * @file src/content/packs/weather_curtains/standalone/w7_weather_c1_weather_blighted_crimson_miasma.js
 * Standalone Phase-2 weather recipe (WX-ATM, W-ANOM): Blighted Rift Crimson Miasma.
 * Pure-data Godot 4.7 VolumetricFog + GPUParticles3D recipe anchored to a dry rift ward cairn.
 * Zero flat curtain strips, zero floating fog voxels, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 76;
const H = 68;
const D = 76;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c1_weather_blighted_crimson_miasma';

export const spec = Object.freeze({
  id: entryId,
  name: 'Blighted Rift Crimson Miasma',
  category: 'weather_recipe',
  weatherStateKey: 'blighted_crimson_miasma',
  seasonAffinity: 'winter',
  tags: Object.freeze(['WX-ATM', 'W-ANOM', 'miasma', 'crimson_miasma_wisp', 'blighted_rift']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyKind: 'blighted_miasma_surge',
  description: 'Thickens crimson ground-hugging miasma and releases blighted spore wisps from the rift plinth.',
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
      id: 'read_miasma_ward',
      kind: 'clue',
      socket: 'inspect_emitter',
      at: Object.freeze([0, 0.95, 1.15]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'blighted_crimson_miasma',
  sunElevationDeg: 14,
  sunColor: 0xd67e7e,
  ambientColor: 0x522e34,
  ambientIntensity: 0.56,
  fogColor: 0x3b1b21,
  fogDensity: 0.015,
  mistLayerHeightM: 0.75,
  volumetricFog: Object.freeze({
    density: 0.032,
    albedo: 0x8f2e3a,
    emission: 0x3d0d16,
    anisotropy: 0.28,
    heightFalloff: 0.42,
    skyAffect: 0.48,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_ground_miasma',
    amount: 460,
    lifetimeS: 7.2,
    velocityMps: Object.freeze([0.35, 0.14, -0.28]),
    spreadDeg: 45,
    gravityMps2: -0.06,
    colorRamp: Object.freeze([0xa62639, 0x6b2833, 0x4f4448]),
    scaleRangeM: Object.freeze([0.08, 0.22]),
  }),
});

function hash2i(x, z, seed = 8419) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 8419) {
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

function fbm2(x, z, seed = 8419) {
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

  const ashDark = paint('plaster', 0x2b2429);
  const blightRock = paint('plaster', 0x4f353b);
  const crimsonVein = paint('glaze', 0xc93048);
  const ironCage = paint('metal', 0x3b3d42);

  // Grounded dry blighted ash plinth
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.06, z * 0.06, 8423);
      const maxR = 28 + warp * 4.0;
      if (dist + warp * 2.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 2.5 - (maxR - 7)) / 7, 0, 1);
      const topY = clamp(Math.round((4 + (1 - dist / maxR) * 4 + warp * 1.1) * Math.pow(edgeT, 0.72)), 1, 9);
      for (let y = 0; y <= topY; y++) {
        const n = noise2(x * 0.2, z * 0.2, 8431);
        if (y === topY && n > 0.74 && dist < 16) {
          g.set(x, y, z, crimsonVein(x, y, z), 'emissive_rune');
        } else {
          g.set(x, y, z, n > 0.5 ? blightRock(x, y, z) : ashDark(x, y, z), 'basalt');
        }
      }
    }
  }

  // Cracked ward obelisk with glowing crimson fissure & iron binding bands
  g.box(CX - 5, 6, CZ - 5, CX + 5, 42, CZ + 5, ashDark, 'basalt');
  g.box(CX - 1, 12, CZ - 5, CX + 1, 38, CZ + 5, crimsonVein, 'emissive_rune');
  g.box(CX - 6, 18, CZ - 6, CX + 6, 20, CZ + 6, ironCage, 'metal');
  g.box(CX - 6, 32, CZ - 6, CX + 6, 34, CZ + 6, ironCage, 'metal');

  return finish(id, g, ctx, {
    atomicSpec,
    interactionSockets,
    anomalyOverrideSpec,
    atmosphereProfile,
    spec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
