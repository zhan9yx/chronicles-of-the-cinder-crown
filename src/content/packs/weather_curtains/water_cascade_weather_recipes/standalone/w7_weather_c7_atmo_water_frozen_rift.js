/**
 * @file src/content/packs/weather_curtains/water_cascade_weather_recipes/standalone/w7_weather_c7_atmo_water_frozen_rift.js
 * Wave S2W7B-WX03 Seat 2 standalone Phase-2 volumetric water recipe:
 * `c7_atmo_water_frozen_rift` (Frozen Glacial Rift Lead Flow Recipe).
 *
 * Tags: WX-WAT
 * Ref motif: recipeCatalog.js (`c7_atmo_water_frozen_rift`).
 * Strictly 100% DRY closed-shell hollow glacial rift basalt & frost-rim basin anchor.
 * Zero baked static blue water slabs, zero flat noise curtains, zero `three` imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_water_frozen_rift';
export const VOXEL_SIZE = 0.05;

const W = 96;
const H = 64;
const D = 96;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'frozen_rift_lead_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.35, 0.25, -1.65]),
      max: Object.freeze([1.35, 0.95, 1.65]),
    }),
    maxDepthM: 0.7,
    capacityL: 6237,
    fluidKind: 'glacial_fissure_lead',
    temperatureC: 1,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "frozen_rift_upwelling_source",
    kind: "fissure_upwelling",
    fluidKind: "water",
    targetContainerId: "frozen_rift_lead_basin",
    position: Object.freeze([0, 0.52, -1.35]),
    normal: Object.freeze([0, -0.1806, 0.9836]),
    thicknessM: 0.64,
    aeratedCore: true,
    flowVelocityMps: 0.48,
    causticDepthAbsorption: 0.44,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.55, 0.38, -0.75]), radiusM: 0.42 }),
      Object.freeze({ position: Object.freeze([0, 0.38, 0.05]), radiusM: 0.44 }),
      Object.freeze({ position: Object.freeze([0.55, 0.38, 0.8]), radiusM: 0.42 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  weatherStateKey: 'water_frozen_rift',
  seasonAffinity: 'winter',
  mood: 'frigid_glacial_rift_vapor',
  volumetricFog: Object.freeze({
    density: 0.028,
    albedo: 0xd4e8f5,
    emission: 0x0f2740,
    anisotropy: 0.46,
    heightFalloff: 0.38,
    skyAffect: 0.36,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'glacial_fissure_frost_motes',
    amount: 1600,
    lifetimeS: 3.4,
    velocityMps: Object.freeze([0.2, 0.45, 0.55]),
    spreadDeg: 64,
    gravityMps2: -0.35,
    colorRamp: Object.freeze([0xeef8ff, 0x80c7e3, 0x4b7fa8]),
    scaleRangeM: Object.freeze([0.03, 0.09]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'frozen_rift_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.65, y: 0.4, z: 1.85 }), yaw: -2.45 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.05, y: 0.95, z: 1.05 }), yaw: -2.45 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.9, y: 0.4, z: 2.1 }), yaw: -2.45 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 2.15 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 1.45 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 2.35 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'frozen_rift_clue',
      kind: 'clue',
      socket: 'frozen_rift_inspect',
      at: Object.freeze([1.05, 0.95, 1.05]),
    }),
    Object.freeze({
      id: 'frozen_rift_water_port',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0, 0.6, 1.45]),
    }),
  ]),
});

function hash2i(x, z, seed = 173) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 313) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function noise2(x, z, seed = 173) {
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

function fbm2(x, z, scale, seed = 173) {
  return (
    noise2(x / scale, z / scale, seed) * 0.56 +
    noise2((x * 2.02) / scale, (z * 2.02) / scale, seed + 37) * 0.28 +
    noise2((x * 4.05) / scale, (z * 4.05) / scale, seed + 79) * 0.16
  );
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  const paintBasalt = paint('ashlar', 0x2b3542);
  const paintSlate = paint('ashlar', 0x45566a);
  const paintFrostRim = paint('plaster', 0xe2eff7);
  const paintRimeEdge = paint('glaze', 0x9fc2dc);
  const paintLichen = paint('thatch', 0x5c707d);

  // 1. Irregular terraced basalt outcrop enclosing a 100% DRY hollow glacial rift basin
  //    (breaks up cylindrical outer wall & eliminates noisy 1-voxel snow spikes!)
  const hMap = new Int16Array(W * D);
  const isRiftFloor = new Uint8Array(W * D);

  for (let z = 4; z < D - 4; z++) {
    for (let x = 4; x < W - 4; x++) {
      const dx = x - cx;
      const dz = z - cz;
      const ang = Math.atan2(dz, dx);
      const nCoarse = fbm2(x, z, 16, 191);
      const nMid = fbm2(x, z, 8, 257);

      // Elongated, multi-lobed angular outcrop footprint instead of circular drum
      const lobeMod =
        5.5 * Math.cos(ang * 2 - 0.35) +
        4.2 * Math.sin(ang * 3 + 0.9) +
        (nCoarse - 0.5) * 14.0;
      const outerRadius = 38 + lobeMod;
      const dist = Math.hypot(dx * 0.95, dz * 0.88);
      if (dist > outerRadius) continue;

      const outerFalloff = Math.max(0, Math.min(1, (outerRadius - dist) / 13.0));
      const meander = Math.sin(dz * 0.08) * 4.2 + (fbm2(z, 17, 10, 29) - 0.5) * 3.0;
      const dxRift = Math.abs(x - (cx + meander)) / 22;
      const dzEnd = Math.abs(dz) / 34;
      const isEndWall = dzEnd >= 0.72;
      const isRiftWall = dxRift >= 0.62 || isEndWall;

      if (isRiftWall) {
        const shelfBias = Math.min(1, Math.max(0, (dxRift - 0.62) * 1.15));
        // Smooth snow-drifted rock ridge (zero per-voxel hash spike jitter!)
        const driftWave = (nCoarse - 0.45) * 11 + (nMid - 0.5) * 4.5;
        const baseWall = isEndWall ? 16 : 17;
        const rawH = (baseWall + shelfBias * 12 + driftWave) * Math.pow(outerFalloff, 0.55);
        // Step outer flanks into natural rock terraces while keeping smooth wind-drifted snow tops
        const terracedH = outerFalloff < 0.70
          ? Math.round(rawH / 4) * 4
          : Math.round(rawH);
        const minWall = isEndWall && outerFalloff > 0.35 ? 10 : 3;
        hMap[z * W + x] = Math.max(minWall, Math.min(H - 6, terracedH));
      } else {
        // Strictly dry closed hollow rift floor (gentle smooth bedrock undulations)
        const floorH = Math.max(3, Math.round(4 + nMid * 2.5));
        hMap[z * W + x] = floorH;
        isRiftFloor[z * W + x] = 1;
      }
    }
  }

  for (let z = 4; z < D - 4; z++) {
    for (let x = 4; x < W - 4; x++) {
      const h = hMap[z * W + x];
      if (h <= 0) continue;
      const floorCell = isRiftFloor[z * W + x] === 1;
      const nCoarse = fbm2(x, z, 14, 311);
      const maxSlope = Math.max(
        Math.abs(h - hMap[z * W + Math.max(0, x - 1)]),
        Math.abs(h - hMap[z * W + Math.min(W - 1, x + 1)]),
        Math.abs(h - hMap[Math.max(0, z - 1) * W + x]),
        Math.abs(h - hMap[Math.min(D - 1, z + 1) * W + x])
      );

      if (floorCell) {
        for (let y = 0; y <= h; y++) {
          const isLichen = y === h && nCoarse > 0.62;
          g.set(x, y, z, isLichen ? paintLichen(x, y, z) : paintBasalt(x, y, z), isLichen ? 'moss' : 'basalt');
        }
      } else {
        const snowCap = maxSlope <= 2 && h >= 11;
        const snowThick = snowCap ? (nCoarse > 0.42 ? 3 : 2) : 0;
        for (let y = 0; y <= h; y++) {
          const d = h - y;
          if (snowCap && d < snowThick) {
            const isRime = d === snowThick - 1 && maxSlope >= 1;
            g.set(x, y, z, isRime ? paintRimeEdge(x, y, z) : paintFrostRim(x, y, z), isRime ? 'ice' : 'snow');
          } else {
            const strata = Math.sin((y + nCoarse * 4.5) * 0.45);
            if (d <= 4 && maxSlope > 2 && nCoarse > 0.56) {
              g.set(x, y, z, paintRimeEdge(x, y, z), 'ice');
            } else if (strata > 0.25) {
              g.set(x, y, z, paintSlate(x, y, z), 'stone');
            } else {
              g.set(x, y, z, paintBasalt(x, y, z), 'basalt');
            }
          }
        }
      }
    }
  }

  // 2. Smooth rime-frost cornice lips lining the inner rift shoulders
  strand(g, [[cx - 19, 20, cz - 14], [cx - 17, 19, cz], [cx - 18, 21, cz + 14]], paintFrostRim, 1.3, 'snow');
  strand(g, [[cx + 19, 21, cz - 12], [cx + 18, 20, cz + 2], [cx + 20, 22, cz + 14]], paintRimeEdge, 1.3, 'ice');

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['WX-WAT', 'water_flow', 'water_frozen_rift']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers,
    fluidSources,
  });
}

export default build;
