/**
 * @file src/content/packs/weather_curtains/water_cascade_weather_recipes/standalone/w7_weather_c7_atmo_fog_volcanic_float_ash.js
 * Standalone Phase-2 atmospheric recipe (WX-ATM, W-ANOM): Volcanic Cinder Float-Ash.
 * Grounded dry basalt fumarole rim & ash-drift cairn anchor + pure-data Godot 4.7
 * VolumetricFog & GPUParticles3D recipe (zero flat curtains, zero floating ash/smoke voxels).
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 68;
const H = 64;
const D = 68;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c7_atmo_fog_volcanic_float_ash';

export const spec = Object.freeze({
  id: entryId,
  name: 'Volcanic Cinder Float-Ash',
  category: 'weather_recipe',
  weatherStateKey: 'fog_volcanic_float_ash',
  seasonAffinity: 'aseasonal',
  tags: Object.freeze(['WX-ATM', 'W-ANOM', 'volcanic_ash', 'ember_haze']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyKind: 'pyroclastic_float_ash_surge',
  description: 'Thickens dry ember haze and triggers heavy glowing cinder fall during caldera tremors.',
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_emitter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.95, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.6 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'read_ash_anchor',
      kind: 'clue',
      socket: 'inspect_emitter',
      at: Object.freeze([0, 0.95, 1.0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mood: 'volcanic_cinder_float_ash',
  sunElevationDeg: 22,
  sunColor: 0xd99e82,
  ambientColor: 0x5c4742,
  ambientIntensity: 0.56,
  fogColor: 0x6e5a54,
  fogDensity: 0.015,
  mistLayerHeightM: 0.75,
  volumetricFog: Object.freeze({
    density: 0.026,
    albedo: 0x6e5a54,
    emission: 0x4a3835,
    anisotropy: 0.42,
    heightFalloff: 0.16,
    skyAffect: 0.58,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'cinder_ash_flakes_and_sparks',
    amount: 720,
    lifetimeS: 4.2,
    velocityMps: Object.freeze([0.65, 1.25, 0.4]),
    spreadDeg: 52,
    gravityMps2: -0.45,
    colorRamp: Object.freeze([0x9e9893, 0xff7738, 0x544a46]),
    scaleRangeM: Object.freeze([0.04, 0.11]),
  }),
});

function hash2i(x, z, seed = 9401) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 9413) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 9401) {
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

function fbm2(x, z, seed = 9401) {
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

function noise3(x, y, z, seed = 9413) {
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

  const basaltDark = paint('plaster', 0x2b2726);
  const basaltAsh = paint('plaster', 0x4d4644);
  const ashCrust = paint('plaster', 0x7d7570);
  const emberCrust = paint('plaster', 0x9c4824);
  const markerIron = paint('metal', 0x4b4745);

  // Grounded dry volcanic cinder rim & ash-coated basalt anchor mound (zero floating smoke/ash voxels)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const warpA = fbm2(x * 0.06, z * 0.06, 9419);
      const warpB = fbm2(x * 0.12, z * 0.12, 9421);
      const maxR = 28 + warpA * 4.2;
      if (dist + warpA * 2.2 > maxR) continue;
      const edgeT = clamp(1 - (dist + warpA * 2.2 - (maxR - 7)) / 7, 0, 1);

      let h = 4 + (1 - clamp(dist / maxR, 0, 1)) * 14;
      if (dist > 7 && dist < 15) {
        // Raised dry cinder vent collar
        h += 18 + warpB * 6;
      } else if (dist <= 7) {
        // Hollow dry scorched throat floor
        h = 5 + Math.abs(warpB) * 2.5;
      }
      const topY = clamp(Math.round(h * Math.pow(edgeT, 0.65)), 1, 46);
      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.4 * fbm2(x * 0.09, z * 0.09, 9431);
        const n = noise3(x * 0.17, wY * 0.22, z * 0.17, 9433);
        if (y === topY && dist < 8 && n > 0.54) {
          g.set(x, y, z, emberCrust(x, y, z), 'ember');
        } else if (y === topY && n > 0.58) {
          g.set(x, y, z, ashCrust(x, y, z), 'ash');
        } else {
          g.set(x, y, z, n > 0.48 ? basaltAsh(x, y, z) : basaltDark(x, y, z), 'basalt');
        }
      }
    }
  }

  // Grounded forged iron wind-vane survey stake anchored on the outer basalt rim
  const sx = Math.round(CX + 12);
  const sz = Math.round(CZ + 8);
  strand(g, [[sx, 16, sz], [sx, 44, sz]], markerIron, 1.15, 'iron');
  strand(g, [[sx - 5, 40, sz], [sx + 7, 40, sz]], markerIron, 0.9, 'iron');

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
