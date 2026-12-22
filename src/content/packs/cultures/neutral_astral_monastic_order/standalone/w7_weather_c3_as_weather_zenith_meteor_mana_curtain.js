/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/standalone/w7_weather_c3_as_weather_zenith_meteor_mana_curtain.js
 * Standalone Phase-2 weather recipe (WX-ATM, W-ANOM): Zenith Meteor Mana Curtain.
 * Pure-data Godot 4.7 VolumetricFog + GPUParticles3D recipe anchored to a dry astral plinth.
 * Zero flat curtain strips, zero floating fog voxels, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 76;
const H = 68;
const D = 76;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c3_as_weather_zenith_meteor_mana_curtain';

export const spec = Object.freeze({
  id: entryId,
  name: 'Zenith Meteor Mana Curtain',
  category: 'weather_recipe',
  weatherStateKey: 'zenith_meteor_mana_curtain',
  seasonAffinity: 'winter',
  tags: Object.freeze(['WX-ATM', 'W-ANOM', 'astral_order', 'meteor_shower', 'mana_curtain']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyKind: 'zenith_meteor_convergence',
  description: 'Intensifies high-altitude meteor streak cascades and astral mana dust luminescence at zenith.',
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
      id: 'read_zenith_plinth',
      kind: 'clue',
      socket: 'inspect_emitter',
      at: Object.freeze([0, 0.95, 1.15]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'zenith_meteor_night',
  sunElevationDeg: 10,
  sunColor: 0xbcd4ff,
  ambientColor: 0x3b4875,
  ambientIntensity: 0.58,
  fogColor: 0x181f38,
  fogDensity: 0.008,
  mistLayerHeightM: 0.6,
  volumetricFog: Object.freeze({
    density: 0.015,
    albedo: 0x7aa3ff,
    emission: 0x4558d6,
    anisotropy: 0.48,
    heightFalloff: 0.12,
    skyAffect: 0.62,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_zenith_streaks',
    amount: 380,
    lifetimeS: 2.8,
    velocityMps: Object.freeze([-2.4, -7.8, 1.2]),
    spreadDeg: 14,
    gravityMps2: -4.2,
    colorRamp: Object.freeze([0xe0f2ff, 0x7aa8ff, 0xb080ff]),
    scaleRangeM: Object.freeze([0.04, 0.12]),
  }),
});

function hash2i(x, z, seed = 9103) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 9103) {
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

function fbm2(x, z, seed = 9103) {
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

  const slateDark = paint('plaster', 0x262d40);
  const marblePale = paint('ashlar', 0xc9d0de);
  const brass = paint('metal', 0xc9a453);
  const starRune = paint('glaze', 0x9cb8ff);

  // Grounded dry astral observatory plinth
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.06, z * 0.06, 9109);
      const maxR = 28 + warp * 4.0;
      if (dist + warp * 2.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 2.5 - (maxR - 7)) / 7, 0, 1);
      const topY = clamp(Math.round((4 + (1 - dist / maxR) * 4 + warp * 1.1) * Math.pow(edgeT, 0.72)), 1, 9);
      for (let y = 0; y <= topY; y++) {
        g.set(x, y, z, y === topY && dist < 16 ? marblePale(x, y, z) : slateDark(x, y, z), 'stone');
      }
    }
  }

  // Zenith marble pedestal & brass armillary crest
  g.box(CX - 5, 6, CZ - 5, CX + 5, 28, CZ + 5, marblePale, 'stone');
  g.box(CX - 1, 10, CZ - 5, CX + 1, 24, CZ + 5, starRune, 'emissive_rune');
  g.ellipsoid(CX, 40, CZ, 11, 11, 2.0, brass, 'metal');
  g.ellipsoid(CX, 40, CZ, 2.6, 2.6, 3.0, starRune, 'emissive_rune');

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
