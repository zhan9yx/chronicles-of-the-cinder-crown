/**
 * @file src/content/packs/weather_curtains/water_cascade_weather_recipes/standalone/w7_weather_c7_atmo_cascade_thermal_steam.js
 * Wave S2W7B-WX02 Seat 2 standalone Phase-2 volumetric water cascade recipe:
 * `c7_atmo_cascade_thermal_steam` (Geothermal Boiling Steam Cascade Recipe).
 *
 * Tags: WX-WAT
 * Ref motif: recipeCatalog.js (`c7_atmo_cascade_thermal_steam`).
 * Strictly 100% DRY closed-shell red-iron mineral rock spillway & plunge-pool anchor.
 * Zero baked static water/steam voxels, zero `three` imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_cascade_thermal_steam';
export const VOXEL_SIZE = 0.05;

const W = 96;
const H = 108;
const D = 96;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'thermal_steam_plunge_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.6, 0.2, -1.05]),
      max: Object.freeze([1.6, 0.9, 1.45]),
    }),
    maxDepthM: 0.7,
    capacityL: 5600,
    fluidKind: 'geothermal_hot_spring',
    temperatureC: 84,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "thermal_steam_spillway_jet",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "thermal_steam_plunge_basin",
    position: Object.freeze([0, 3.6, -1.1]),
    normal: Object.freeze([0, -0.7828, 0.6222]),
    thicknessM: 0.74,
    aeratedCore: true,
    flowVelocityMps: 2.9,
    causticDepthAbsorption: 0.35,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.35, -0.2]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.55, 0.35, 0.2]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.55, 0.35, 0.2]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  weatherStateKey: 'cascade_thermal_steam',
  seasonAffinity: 'winter',
  mood: 'billowing_geothermal_vapor',
  volumetricFog: Object.freeze({
    density: 0.058,
    albedo: 0xf5e8d6,
    emission: 0x3b281c,
    anisotropy: 0.45,
    heightFalloff: 0.22,
    skyAffect: 0.4,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'thermal_boiling_steam_plume',
    amount: 2400,
    lifetimeS: 4.4,
    velocityMps: Object.freeze([0, 2.8, 1.1]),
    spreadDeg: 42,
    gravityMps2: 0.85,
    colorRamp: Object.freeze([0xfff5e8, 0xe8d5c2, 0xc2b0a0]),
    scaleRangeM: Object.freeze([0.12, 0.38]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'thermal_cascade_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.45, y: 0.4, z: 1.95 }), yaw: -2.6 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 0.9, z: 1.2 }), yaw: -2.6 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.65, y: 0.4, z: 2.2 }), yaw: -2.6 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 2.1 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 1.4 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 2.35 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'thermal_cascade_clue',
      kind: 'clue',
      socket: 'thermal_cascade_inspect',
      at: Object.freeze([1.0, 0.9, 1.2]),
    }),
    Object.freeze({
      id: 'thermal_cascade_water_port',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0, 0.6, 1.4]),
    }),
  ]),
});

function hash2i(x, z, seed = 163) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 283) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  const paintIronRock = paint('ashlar', 0x6e4736);
  const paintIronDark = paint('ashlar', 0x4a2f24);
  const paintSinter = paint('plaster', 0xc9b498);
  const paintSulfur = paint('glaze', 0xd9a841);

  // 1. Dry closed-shell basin + 2-tier red-iron geothermal spillway (-Z)
  for (let z = 8; z < D - 8; z++) {
    for (let x = 8; x < W - 8; x++) {
      const dx = (x - cx) / 40;
      const dz = (z - cz) / 40;
      const d = Math.hypot(dx, dz);
      if (d > 1.0) continue;

      const isCliff = z < cz - 12;
      const isNotch = z < cz - 9 && Math.abs(x - cx) <= 9;
      const isRim = d >= 0.78 && !isCliff;

      if (isCliff) {
        const tierY = z < cz - 24 ? 76 : 44;
        const h = isNotch ? tierY - 7 : tierY + Math.round(hash2i(x, z, 37) * 5);
        for (let y = 0; y <= h; y++) {
          const isSulfurLip = isNotch && y >= h - 3 && hash2i(x, z, 97) > 0.5;
          const isSinter = y >= h - 2 && !isNotch && hash2i(x, z, 113) > 0.45;
          g.set(
            x,
            y,
            z,
            isSulfurLip ? paintSulfur(x, y, z) : (isSinter ? paintSinter(x, y, z) : (hash3i(x, y, z, 67) > 0.5 ? paintIronRock(x, y, z) : paintIronDark(x, y, z))),
            isSulfurLip ? 'crystal' : 'mineral'
          );
        }
      } else if (isRim) {
        const rimH = 18 + Math.round(hash2i(x, z, 59) * 3);
        for (let y = 0; y <= rimH; y++) {
          g.set(x, y, z, y === rimH && hash2i(x, z, 149) > 0.5 ? paintSinter(x, y, z) : paintIronDark(x, y, z), 'metal');
        }
      } else {
        for (let y = 0; y <= 4; y++) {
          g.set(x, y, z, paintIronDark(x, y, z), 'metal');
        }
      }
    }
  }

  // 2. Iron miner's steam-vent survey stake on the rim
  strand(g, [[cx + 22, 16, cz - 14], [cx + 22, 34, cz - 14], [cx + 22, 46, cz - 14]], 0x45494f, 1, 'metal');

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['WX-WAT', 'water_cascade', 'cascade_thermal_steam']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers,
    fluidSources,
  });
}

export default build;
