/**
 * @file src/content/packs/weather_curtains/water_cascade_weather_recipes/standalone/w7_weather_c7_atmo_cascade_icicle_drape.js
 * Standalone Phase-2 water cascade recipe (WX-WAT): Frost-Icicle Draped Cascade.
 * 100% DRY closed-wall slate cliff & hollow plunge basin draped with translucent frost icicles +
 * volumetric fluidContainers & fluidSources + Godot 4.7 VolumetricFog & GPUParticles3D recipe.
 */

import { grid, paint, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.05;
const W = 84;
const H = 80;
const D = 84;
const CX = W / 2;
const CZ = D / 2;

export const entryId = 'c7_atmo_cascade_icicle_drape';

export const spec = Object.freeze({
  id: entryId,
  name: 'Frost-Icicle Draped Cascade',
  category: 'weather_recipe',
  weatherStateKey: 'cascade_icicle_drape',
  seasonAffinity: 'winter',
  tags: Object.freeze(['WX-WAT', 'cascade_mist', 'icicle_waterfall', 'frost']),
  voxelSizeMeters: VOXEL_SIZE,
  gridSize: Object.freeze({ width: W, height: H, depth: D }),
  groundedAtZero: true,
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
      id: 'read_icicle_anchor',
      kind: 'clue',
      socket: 'inspect_emitter',
      at: Object.freeze([0, 0.9, 1.5]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'sample_ice_plunge_pool',
      kind: 'water',
      socket: 'plunge_pool_rim',
      at: Object.freeze([0, 0.45, 1.0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'icicle_cascade_plunge_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 6400,
    bounds: Object.freeze({
      min: Object.freeze({ x: -1.15, y: 0.2, z: -0.15 }),
      max: Object.freeze({ x: 1.15, y: 0.72, z: 1.45 }),
    }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "icicle_cascade_narrow_stream",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "icicle_cascade_plunge_basin",
    position: Object.freeze([0, 2.6, -0.25]),
    normal: Object.freeze([0, -0.94, 0.3412]),
    thicknessM: 0.62,
    aeratedCore: true,
    flowVelocityMps: 2.8,
    causticDepthAbsorption: 0.36,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.32, 0.35]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  mood: 'frost_icicle_cascade',
  sunElevationDeg: 24,
  sunColor: 0xe3f6ff,
  ambientColor: 0x67889e,
  ambientIntensity: 0.7,
  fogColor: 0xaac4d4,
  fogDensity: 0.011,
  mistLayerHeightM: 0.65,
  volumetricFog: Object.freeze({
    density: 0.018,
    albedo: 0xd9f0fa,
    emission: 0x162630,
    anisotropy: 0.44,
    heightFalloff: 0.26,
    skyAffect: 0.44,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'box_frost_spray_volume',
    amount: 520,
    lifetimeS: 3.1,
    velocityMps: Object.freeze([0.2, 1.4, 1.0]),
    spreadDeg: 40,
    gravityMps2: -2.4,
    colorRamp: Object.freeze([0xf0faff, 0xb8e6fa, 0x89c4e0]),
    scaleRangeM: Object.freeze([0.04, 0.12]),
  }),
});

function hash2i(x, z, seed = 9403) {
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

function noise2(x, z, seed = 9403) {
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

function fbm2(x, z, seed = 9403) {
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

  const slateDark = paint('ashlar', 0x2c3644);
  const slateCold = paint('ashlar', 0x3f4e60);
  const slateFrost = paint('ashlar', 0x5c7185);
  const snowRim = paint('plaster', 0xe8f3f9);
  const snowShade = paint('plaster', 0xc8dfec);
  const icicle = paint('glaze', 0xb3ecff);

  // 100% DRY stepped cold-slate crag back & organic boulder-rimmed hollow plunge basin
  // (eliminates sheared half-cylinder back AND polka-dot snow specks on stair-steps!)
  const hMap = new Int16Array(W * D);
  const zoneMap = new Uint8Array(W * D); // 1 = basin bed, 2 = basin rim, 3 = crag cliff

  for (let z = 2; z < D - 2; z++) {
    for (let x = 2; x < W - 2; x++) {
      const dx = x - CX;
      const dz = z - CZ;
      const warpA = fbm2(x * 0.055, z * 0.055, 9419);
      const warpB = fbm2(x * 0.11, z * 0.11, 9421);
      const cliffFaceZ = CZ - 5 + warpB * 2.4;

      if (z < cliffFaceZ) {
        const backDepth = (cliffFaceZ - z) / 34.0;
        const lateral = Math.abs(dx) / (34 + warpA * 5.0 - backDepth * 5.5);
        // Sculpted jagged alpine slate buttresses (distinct stepped crag profile)
        const rib =
          Math.exp(-Math.pow((dx + 15) / 10, 2)) * 0.25 +
          Math.exp(-Math.pow((dx - 16) / 10, 2)) * 0.24 +
          Math.exp(-Math.pow((dx - 2) / 13, 2)) * 0.15;
        const backBound = 0.86 + rib + warpA * 0.26;
        const footprint = Math.hypot(lateral * 0.92, backDepth / backBound);
        if (footprint > 1.0) continue;

        const rearSlope = clamp(1.0 - (backDepth / backBound - 0.26) / 0.74, 0, 1);
        const sideSlope = clamp(1.0 - (lateral - 0.56) / 0.44, 0, 1);
        const crown = 60 + warpB * 6 + rib * 15;
        let rawH = crown * Math.pow(rearSlope, 0.55) * Math.pow(sideSlope, 0.52);

        // Step the rear crag into clean terraced alpine rock ledges (every 8 voxels)
        if (backDepth > 0.24 || lateral > 0.56) {
          rawH = Math.round(rawH / 8) * 8 + Math.round(warpB * 2.0);
        }
        // Crisp narrow dry spillway channel notch at front crest
        if (Math.abs(dx) < 9 && z > CZ - 16) {
          rawH = Math.min(rawH, 50 + Math.round(warpB * 1.5));
        }
        hMap[z * W + x] = clamp(Math.round(rawH), 3, 67);
        zoneMap[z * W + x] = 3;
      } else {
        const bDist = Math.hypot(dx / 29.0, (z - (CZ + 4)) / 26.0);
        const ang = Math.atan2(z - (CZ + 4), dx);
        const rimWarp = 0.11 * Math.cos(ang * 4 - 0.4) + warpA * 0.15;
        const rEff = bDist + rimWarp;
        if (rEff > 1.08) continue;

        if (rEff >= 0.71) {
          const lipEnv = Math.sin(clamp((rEff - 0.71) / 0.37, 0, 1) * Math.PI);
          const rimH = 5 + lipEnv * 9.0 + Math.max(0, warpB) * 4.0;
          hMap[z * W + x] = clamp(Math.round(rimH), 4, 15);
          zoneMap[z * W + x] = 2;
        } else {
          hMap[z * W + x] = Math.max(2, Math.round(4 + warpB * 1.2));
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
      // Check flatness across neighbors so snow sits cleanly ONLY on horizontal terraces/crown/rim (ZERO stair-step polka dots!)
      const maxSlope = Math.max(
        Math.abs(topY - hMap[z * W + Math.max(0, x - 1)]),
        Math.abs(topY - hMap[z * W + Math.min(W - 1, x + 1)]),
        Math.abs(topY - hMap[Math.max(0, z - 1) * W + x]),
        Math.abs(topY - hMap[Math.min(D - 1, z + 1) * W + x])
      );
      const flatCount =
        (Math.abs(topY - hMap[z * W + Math.max(0, x - 1)]) <= 1 ? 1 : 0) +
        (Math.abs(topY - hMap[z * W + Math.min(W - 1, x + 1)]) <= 1 ? 1 : 0) +
        (Math.abs(topY - hMap[Math.max(0, z - 1) * W + x]) <= 1 ? 1 : 0) +
        (Math.abs(topY - hMap[Math.min(D - 1, z + 1) * W + x]) <= 1 ? 1 : 0);
      const isSnowShelf = zone !== 1 && maxSlope <= 1 && flatCount >= 3 && topY >= 9;
      const snowDrift = fbm2(x * 0.1, z * 0.1, 9439);
      const hasSnowCap = isSnowShelf && (topY >= 46 || snowDrift > -0.15);

      for (let y = 0; y <= topY; y++) {
        const d = topY - y;
        if (hasSnowCap && d <= 1) {
          g.set(x, y, z, d === 0 ? snowRim(x, y, z) : snowShade(x, y, z), 'snow');
        } else {
          const wY = y + 2.4 * fbm2(x * 0.08, z * 0.08, 9431);
          const strata = Math.sin(wY * 0.42);
          const n = noise3(x * 0.14, wY * 0.18, z * 0.14, 9433);
          if (strata < -0.35 || n < 0.35) {
            g.set(x, y, z, slateDark(x, y, z), 'basalt');
          } else if (strata > 0.5 && n > 0.56) {
            g.set(x, y, z, slateFrost(x, y, z), 'stone');
          } else {
            g.set(x, y, z, slateCold(x, y, z), 'stone');
          }
        }
      }
    }
  }

  // Hanging frost-icicle curtain pillars flanking the dry spillway channel
  const icicleXs = [CX - 20, CX - 14, CX - 9, CX + 9, CX + 14, CX + 20];
  for (const ix of icicleXs) {
    const len = 24 + Math.round(hash2i(ix, 5, 9437) * 20);
    for (let y = 58; y >= 58 - len; y--) {
      const t = (58 - y) / len;
      const r = Math.max(0.8, 2.8 * (1 - t * 0.75));
      g.ellipsoid(ix, y, CZ - 3, r, 1.2, r, icicle, 'translucent_crystal');
    }
  }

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
