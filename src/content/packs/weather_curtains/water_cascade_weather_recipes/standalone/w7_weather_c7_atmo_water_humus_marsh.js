/**
 * @file src/content/packs/weather_curtains/water_cascade_weather_recipes/standalone/w7_weather_c7_atmo_water_humus_marsh.js
 * Wave S2W7B-WX03 Seat 2 standalone Phase-2 volumetric water recipe:
 * `c7_atmo_water_humus_marsh` (Humus Peat Marsh Flow Recipe).
 *
 * Tags: WX-WAT
 * Ref motif: recipeCatalog.js (`c7_atmo_water_humus_marsh`).
 * Strictly 100% DRY closed-shell hollow peat-hummock marsh basin with exposed roots.
 * Zero baked static blue water slabs, zero flat noise curtains, zero `three` imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_water_humus_marsh';
export const VOXEL_SIZE = 0.05;

const W = 96;
const H = 60;
const D = 96;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'humus_marsh_peat_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.65, 0.2, -1.65]),
      max: Object.freeze([1.65, 0.72, 1.65]),
    }),
    maxDepthM: 0.52,
    capacityL: 5662,
    fluidKind: 'peat_humus_marsh',
    temperatureC: 14,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "humus_marsh_seep_source",
    kind: "spring",
    fluidKind: "water",
    targetContainerId: "humus_marsh_peat_basin",
    position: Object.freeze([-0.95, 0.36, -0.85]),
    normal: Object.freeze([0.6202, -0.08, 0.7803]),
    thicknessM: 0.58,
    aeratedCore: true,
    flowVelocityMps: 0.08,
    causticDepthAbsorption: 0.92,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.55, 0.28, -0.45]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.1, 0.28, 0.05]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.65, 0.28, 0.48]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  weatherStateKey: 'water_humus_marsh',
  seasonAffinity: 'autumn',
  mood: 'damp_peat_fen_haze',
  volumetricFog: Object.freeze({
    density: 0.036,
    albedo: 0x6b7048,
    emission: 0x222618,
    anisotropy: 0.42,
    heightFalloff: 0.56,
    skyAffect: 0.24,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'peat_marsh_spore_wisps',
    amount: 1350,
    lifetimeS: 4.2,
    velocityMps: Object.freeze([0.08, 0.22, 0.14]),
    spreadDeg: 78,
    gravityMps2: -0.06,
    colorRamp: Object.freeze([0xd4cfa9, 0x696b3b, 0x2b2e1c]),
    scaleRangeM: Object.freeze([0.06, 0.15]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'humus_marsh_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.85, y: 0.35, z: 1.65 }), yaw: -2.3 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 0.65, z: 1.05 }), yaw: -2.3 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.05, y: 0.35, z: 1.85 }), yaw: -2.3 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 2.15 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.45, z: 1.5 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 2.35 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'humus_marsh_clue',
      kind: 'clue',
      socket: 'humus_marsh_inspect',
      at: Object.freeze([1.25, 0.65, 1.05]),
    }),
    Object.freeze({
      id: 'humus_marsh_water_port',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0, 0.45, 1.5]),
    }),
  ]),
});

function hash2i(x, z, seed = 197) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 347) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  const paintPeatDark = paint('plaster', 0x2f2a1f);
  const paintPeatMid = paint('plaster', 0x453b2b);
  const paintSiltRock = paint('ashlar', 0x4a483a);
  const paintMoss = paint('thatch', 0x566335);
  const paintLeafLitter = paint('thatch', 0x7a5c34);
  const paintRoot = paint('timber', 0x4d3724);

  // 1. Dry closed-shell shallow peat marsh basin with raised turf bunds & dry hummock islets
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 40;
      const dz = (z - cz) / 40;
      const d = Math.hypot(dx, dz);
      if (d > 1.0) continue;

      const bankJitter = (hash2i(Math.floor(x / 4), Math.floor(z / 4), 37) - 0.5) * 0.08;
      const isRim = d + bankJitter >= 0.78;
      const isHummock = Math.hypot(x - (cx - 12), z - (cz + 6)) < 6.5
        || Math.hypot(x - (cx + 14), z - (cz - 10)) < 5.5;

      if (isRim) {
        const rimH = 14 + Math.round(hash2i(x, z, 53) * 4 + (d - 0.78) * 18);
        for (let y = 0; y <= Math.min(rimH, 28); y++) {
          let col;
          if (y >= rimH - 1) {
            col = hash2i(x, z, 79) > 0.42 ? paintMoss(x, y, z) : paintLeafLitter(x, y, z);
          } else if (hash3i(x, y, z, 67) > 0.65) {
            col = paintSiltRock(x, y, z);
          } else {
            col = hash3i(x, y, z, 41) > 0.5 ? paintPeatMid(x, y, z) : paintPeatDark(x, y, z);
          }
          g.set(x, y, z, col, 'stone');
        }
      } else if (isHummock) {
        const humH = 10 + Math.round(hash2i(x, z, 89) * 3);
        for (let y = 0; y <= humH; y++) {
          const col = y >= humH - 1 ? paintMoss(x, y, z) : paintPeatMid(x, y, z);
          g.set(x, y, z, col, 'stone');
        }
      } else {
        // Dry closed basin floor (zero static water voxels)
        const floorH = 3 + Math.round(hash2i(x, z, 23) * 2);
        for (let y = 0; y <= floorH; y++) {
          const col = y === floorH && hash2i(x, z, 113) > 0.58
            ? paintSiltRock(x, y, z)
            : paintPeatDark(x, y, z);
          g.set(x, y, z, col, 'stone');
        }
      }
    }
  }

  // 2. Exposed gnarled bog roots arching from rim banks over the dry basin floor
  strand(g, [[cx - 30, 18, cz - 14], [cx - 21, 14, cz - 6], [cx - 12, 11, cz + 4]], 0x4d3724, 1, 'stone');
  strand(g, [[cx + 28, 17, cz - 18], [cx + 20, 13, cz - 13], [cx + 14, 10, cz - 10]], 0x4d3724, 1, 'stone');
  strand(g, [[cx - 26, 16, cz + 20], [cx - 18, 10, cz + 15], [cx - 11, 5, cz + 10]], 0x4d3724, 1, 'stone');
  void paintRoot;

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['WX-WAT', 'water_flow', 'water_humus_marsh']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers,
    fluidSources,
  });
}

export default build;
