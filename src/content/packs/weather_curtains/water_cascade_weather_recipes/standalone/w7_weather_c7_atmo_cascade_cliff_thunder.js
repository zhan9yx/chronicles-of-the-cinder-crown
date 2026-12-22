/**
 * @file src/content/packs/weather_curtains/water_cascade_weather_recipes/standalone/w7_weather_c7_atmo_cascade_cliff_thunder.js
 * Standalone Phase-2 water cascade recipe (WX-WAT, W-ANOM): Sheer Escarpment Thunder Cascade.
 * 100% DRY closed-wall cliff escarpment & hollow plunge-pool basin + volumetric fluidContainers &
 * fluidSources + Godot 4.7 VolumetricFog & GPUParticles3D recipe (zero static blue water voxels).
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 84;
const H = 80;
const D = 84;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c7_atmo_cascade_cliff_thunder';

export const spec = Object.freeze({
  id: entryId,
  name: 'Sheer Escarpment Thunder Cascade',
  category: 'weather_recipe',
  weatherStateKey: 'cascade_cliff_thunder',
  seasonAffinity: 'summer',
  tags: Object.freeze(['WX-WAT', 'W-ANOM', 'cascade_mist', 'thunder_waterfall']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
});

export const anomalyOverrideSpec = Object.freeze({
  eventGated: true,
  defaultActive: false,
  anomalyKind: 'thunder_cascade_flash_flood',
  description: 'Escalates cascade discharge velocity and dense mist veil during highland storm surges.',
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'inspect_emitter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.0 }) }),
  }),
  Object.freeze({
    id: 'plunge_pool_rim',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.45, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.4 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'read_cascade_anchor',
      kind: 'clue',
      socket: 'inspect_emitter',
      at: Object.freeze([0, 0.9, 1.5]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'sample_plunge_pool',
      kind: 'water',
      socket: 'plunge_pool_rim',
      at: Object.freeze([0, 0.45, 1.0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'thunder_cascade_plunge_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 8600,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.35, y: 0.2, z: -0.2 }),
      max: Object.freeze({ x: 1.35, y: 0.78, z: 1.55 }),
    }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "thunder_cascade_sheet_drop",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "thunder_cascade_plunge_basin",
    position: Object.freeze([0, 2.7, -0.3]),
    normal: Object.freeze([0, -0.92, 0.3919]),
    thicknessM: 0.95,
    aeratedCore: true,
    flowVelocityMps: 4.6,
    causticDepthAbsorption: 0.44,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.45, 0.35, 0.35]), radiusM: 0.55 }),
      Object.freeze({ position: Object.freeze([0.45, 0.35, 0.35]), radiusM: 0.55 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mood: 'thunder_escarpment_mist',
  sunElevationDeg: 26,
  sunColor: 0xdbe8f2,
  ambientColor: 0x5c7382,
  ambientIntensity: 0.64,
  fogColor: 0x8ea3b0,
  fogDensity: 0.013,
  mistLayerHeightM: 0.85,
  volumetricFog: Object.freeze({
    density: 0.024,
    albedo: 0xcbe0ed,
    emission: 0x16222c,
    anisotropy: 0.46,
    heightFalloff: 0.28,
    skyAffect: 0.45,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_plunge_spray_volume',
    amount: 680,
    lifetimeS: 2.6,
    velocityMps: Object.freeze([0.3, 2.2, 1.4]),
    spreadDeg: 48,
    gravityMps2: -3.6,
    colorRamp: Object.freeze([0xeaf6ff, 0xbfdcf0, 0x89b2cc]),
    scaleRangeM: Object.freeze([0.05, 0.16]),
  }),
});

function hash2i(x, z, seed = 9311) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 9319) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 9311) {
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

function fbm2(x, z, seed = 9311) {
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

function noise3(x, y, z, seed = 9319) {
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

  const cliffDark = paint('ashlar', 0x313740);
  const cliffMid = paint('ashlar', 0x4c5461);
  const cliffLight = paint('ashlar', 0x67707e);
  const mossDark = paint('thatch', 0x355c3c);
  const mossBright = paint('thatch', 0x4d7d4c);

  // 100% DRY stepped crag escarpment cliff & organic boulder-rimmed hollow plunge basin grounded at y = 0
  const hMap = new Int16Array(W * D);
  const zoneMap = new Uint8Array(W * D); // 1 = basin bed, 2 = basin rim, 3 = crag cliff

  for (let z = 2; z < D - 2; z++) {
    for (let x = 2; x < W - 2; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const warpA = fbm2(x * 0.055, z * 0.055, 9323);
      const warpB = fbm2(x * 0.11, z * 0.11, 9337);
      const cliffFaceZ = CZ - 5 + warpB * 2.8;

      if (z < cliffFaceZ) {
        // Stepped angular crag back with central buttress peak + flanking rock shoulders (zero half-cylinder!)
        const backDepth = (cliffFaceZ - z) / 34.0;
        const lateral = Math.abs(dx) / (34 + warpA * 5.0 - backDepth * 6.0);
        // Sculpted angular mountain-crag outline with 3 staggered rock ribs
        const rib =
          Math.exp(-Math.pow((dx + 16) / 11, 2)) * 0.24 +
          Math.exp(-Math.pow((dx - 17) / 11, 2)) * 0.22 +
          Math.exp(-Math.pow(dx / 15, 2)) * 0.18;
        const backBound = 0.88 + rib + warpA * 0.28;
        const footprint = Math.hypot(lateral * 0.92, backDepth / backBound);
        if (footprint > 1.0) continue;

        // Steep sheer front spillway face, stepped rocky crag terraces descending toward rear & sides
        const rearSlope = clamp(1.0 - (backDepth / backBound - 0.28) / 0.72, 0, 1);
        const sideSlope = clamp(1.0 - (lateral - 0.56) / 0.44, 0, 1);
        const crown = 62 + warpB * 7 + rib * 16;
        let rawH = crown * Math.pow(rearSlope, 0.55) * Math.pow(sideSlope, 0.52);

        // Quantize rear/flank descent into natural stepped cliff ledges (every 7 voxels)
        if (backDepth > 0.26 || lateral > 0.58) {
          rawH = Math.round(rawH / 7) * 7 + Math.round(warpB * 2.5);
        }
        // Carve crisp dry spillway notch at the front crest (smooth transition, zero 1-voxel stray teeth)
        if (Math.abs(dx) < 15 && z > CZ - 16) {
          rawH = Math.min(rawH, 52 + Math.round(warpB * 1.5));
        }
        hMap[z * W + x] = clamp(Math.round(rawH), 3, 66);
        zoneMap[z * W + x] = 3;
      } else {
        // Front closed dry hollow plunge-pool basin with organic irregular boulder rim
        const bDist = Math.hypot(dx / 30.0, (z - (CZ + 4)) / 27.0);
        const ang = Math.atan2(z - (CZ + 4), dx);
        const rimWarp = 0.12 * Math.sin(ang * 4 + 0.6) + warpA * 0.16;
        const rEff = bDist + rimWarp;
        if (rEff > 1.08) continue;

        if (rEff >= 0.72) {
          const lipEnv = Math.sin(clamp((rEff - 0.72) / 0.36, 0, 1) * Math.PI);
          const boulderBump = Math.max(0, warpB) * 5.0;
          const rimH = 5 + lipEnv * 9.5 + boulderBump;
          hMap[z * W + x] = clamp(Math.round(rimH), 4, 16);
          zoneMap[z * W + x] = 2;
        } else {
          const bedH = Math.max(2, Math.round(4 + warpB * 1.5));
          hMap[z * W + x] = bedH;
          zoneMap[z * W + x] = 1;
        }
      }
    }
  }

  for (let z = 2; z < D - 2; z++) {
    for (let x = 2; x < W - 2; x++) {
      const topY = hMap[z * W + x];
      if (topY <= 0) continue;
      const zone = zoneMap[z * W + x];
      const maxSlope = Math.max(
        Math.abs(topY - hMap[z * W + Math.max(0, x - 1)]),
        Math.abs(topY - hMap[z * W + Math.min(W - 1, x + 1)]),
        Math.abs(topY - hMap[Math.max(0, z - 1) * W + x]),
        Math.abs(topY - hMap[Math.min(D - 1, z + 1) * W + x])
      );
      const isFlatShelf = maxSlope <= 1;
      const nTop = fbm2(x * 0.14, z * 0.14, 9349);

      for (let y = 0; y <= topY; y++) {
        const wY = y + 2.6 * fbm2(x * 0.08, z * 0.08, 9341);
        const strata = Math.sin(wY * 0.38);
        const n = noise3(x * 0.15, wY * 0.18, z * 0.15, 9343);
        if (y === topY && isFlatShelf && topY >= 9 && zone !== 1 && nTop > -0.1) {
          g.set(x, y, z, nTop > 0.25 ? mossBright(x, y, z) : mossDark(x, y, z), 'moss');
        } else if (strata < -0.35 || n < 0.35) {
          g.set(x, y, z, cliffDark(x, y, z), 'basalt');
        } else if (strata > 0.45 && n > 0.55) {
          g.set(x, y, z, cliffLight(x, y, z), 'stone');
        } else {
          g.set(x, y, z, cliffMid(x, y, z), 'stone');
        }
      }
    }
  }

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
