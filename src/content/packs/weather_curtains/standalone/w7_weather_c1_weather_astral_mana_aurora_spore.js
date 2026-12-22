/**
 * @file src/content/packs/weather_curtains/standalone/w7_weather_c1_weather_astral_mana_aurora_spore.js
 * Standalone Phase-2 weather recipe (WX-ATM, W-ANOM): Starfall Astral Mana Aurora Rising Spore.
 * Pure-data Godot 4.7 VolumetricFog + GPUParticles3D recipe anchored to a dry rune plinth.
 * Zero flat curtain strips, zero floating fog voxels, zero Three.js imports.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 76;
const H = 68;
const D = 76;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c1_weather_astral_mana_aurora_spore';

export const spec = Object.freeze({
  id: entryId,
  name: 'Starfall Astral Mana Aurora Rising Spore',
  category: 'weather_recipe',
  weatherStateKey: 'astral_mana_aurora_spore',
  seasonAffinity: 'spring',
  tags: Object.freeze(['WX-ATM', 'W-ANOM', 'aurora', 'mana_aurora_spores', 'astral_order']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyKind: 'astral_aurora_spore_surge',
  description: 'Intensifies teal-indigo anti-gravity mana spore updraft and aurora veil emission during geomagnetic nights.',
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
      id: 'read_weather_plinth',
      kind: 'clue',
      socket: 'inspect_emitter',
      at: Object.freeze([0, 0.95, 1.15]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'astral_mana_aurora',
  sunElevationDeg: 14,
  sunColor: 0x9ce8f2,
  ambientColor: 0x3b4d78,
  ambientIntensity: 0.62,
  fogColor: 0x1e2c4a,
  fogDensity: 0.0085,
  mistLayerHeightM: 0.6,
  volumetricFog: Object.freeze({
    density: 0.018,
    albedo: 0x62d9e8,
    emission: 0x3f6be6,
    anisotropy: 0.42,
    heightFalloff: 0.14,
    skyAffect: 0.55,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_updraft_volume',
    amount: 420,
    lifetimeS: 6.5,
    velocityMps: Object.freeze([0.18, 0.92, -0.14]),
    spreadDeg: 28,
    gravityMps2: 0.08,
    colorRamp: Object.freeze([0x5cf2e4, 0x6f8cff, 0x99e8ff]),
    scaleRangeM: Object.freeze([0.04, 0.11]),
  }),
});

function hash2i(x, z, seed = 8101) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 8101) {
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

function fbm2(x, z, seed = 8101) {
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

  const stoneDark = paint('plaster', 0x2e3447);
  const ashlar = paint('ashlar', 0x58627d);
  const brass = paint('metal', 0xc29e54);
  const manaTeal = paint('glaze', 0x5ce6e6);
  const manaIndigo = paint('glaze', 0x7084ff);

  // Grounded dry weathered rune boundary plinth (emitter anchor)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warp = fbm2(x * 0.06, z * 0.06, 8111);
      const maxR = 28 + warp * 4.0;
      if (dist + warp * 2.5 > maxR) continue;
      const edgeT = clamp(1 - (dist + warp * 2.5 - (maxR - 7)) / 7, 0, 1);
      const topY = clamp(Math.round((4 + (1 - dist / maxR) * 4 + warp * 1.1) * Math.pow(edgeT, 0.72)), 1, 9);
      for (let y = 0; y <= topY; y++) {
        g.set(x, y, z, y === topY && dist < 14 ? ashlar(x, y, z) : stoneDark(x, y, z), 'stone');
      }
    }
  }

  // Central astronomical rune boundary stele & brass astrolabe ring
  g.box(CX - 5, 6, CZ - 5, CX + 5, 40, CZ + 5, ashlar, 'stone');
  g.box(CX - 6, 6, CZ - 6, CX + 6, 11, CZ + 6, stoneDark, 'stone');
  g.box(CX - 1, 14, CZ - 5, CX + 1, 34, CZ + 5, manaTeal, 'emissive_rune');
  g.box(CX - 5, 14, CZ - 1, CX + 5, 34, CZ + 1, manaIndigo, 'emissive_rune');
  g.ellipsoid(CX, 46, CZ, 6.5, 6.5, 2.0, brass, 'metal');
  g.ellipsoid(CX, 46, CZ, 3.0, 3.0, 2.6, manaTeal, 'emissive_rune');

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
