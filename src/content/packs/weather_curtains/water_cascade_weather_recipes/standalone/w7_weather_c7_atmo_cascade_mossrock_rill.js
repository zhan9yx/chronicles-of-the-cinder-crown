/**
 * @file src/content/packs/weather_curtains/water_cascade_weather_recipes/standalone/w7_weather_c7_atmo_cascade_mossrock_rill.js
 * Wave S2W7B-WX02 Seat 2 standalone Phase-2 volumetric water cascade recipe:
 * `c7_atmo_cascade_mossrock_rill` (Mossy Terraced Rill Cascade Recipe).
 *
 * Tags: WX-WAT
 * Ref motif: recipeCatalog.js (`c7_atmo_cascade_mossrock_rill`).
 * Strictly 100% DRY closed-shell 3-tier mossy rock spillway & plunge-pool anchor.
 * Zero baked static water/steam voxels, zero `three` imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_cascade_mossrock_rill';
export const VOXEL_SIZE = 0.05;

const W = 92;
const H = 96;
const D = 92;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'mossrock_rill_plunge_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.5, 0.2, -1.0]),
      max: Object.freeze([1.5, 0.85, 1.4]),
    }),
    maxDepthM: 0.65,
    capacityL: 4680,
    fluidKind: 'forest_spring_rill',
    temperatureC: 10,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "mossrock_rill_spillway_jet",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "mossrock_rill_plunge_basin",
    position: Object.freeze([0, 2.75, -1.05]),
    normal: Object.freeze([0, -0.7413, 0.6712]),
    thicknessM: 0.56,
    aeratedCore: true,
    flowVelocityMps: 1.35,
    causticDepthAbsorption: 0.32,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.45, 0.32, -0.2]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0, 0.32, 0.15]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.45, 0.32, -0.2]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  weatherStateKey: 'cascade_mossrock_rill',
  seasonAffinity: 'spring',
  mood: 'cool_forest_spring_mist',
  volumetricFog: Object.freeze({
    density: 0.022,
    albedo: 0xcce8df,
    emission: 0x162922,
    anisotropy: 0.5,
    heightFalloff: 0.42,
    skyAffect: 0.3,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'forest_rill_droplet_mist',
    amount: 1450,
    lifetimeS: 2.9,
    velocityMps: Object.freeze([0, 0.9, 1.4]),
    spreadDeg: 52,
    gravityMps2: -2.8,
    colorRamp: Object.freeze([0xe8faf7, 0x8cdbd1, 0x57c4b8]),
    scaleRangeM: Object.freeze([0.04, 0.1]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'mossrock_rill_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.35, y: 0.35, z: 1.85 }), yaw: -2.6 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.9, y: 0.8, z: 1.15 }), yaw: -2.6 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.55, y: 0.35, z: 2.1 }), yaw: -2.6 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 2.0 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.55, z: 1.35 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 2.25 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'mossrock_rill_clue',
      kind: 'clue',
      socket: 'mossrock_rill_inspect',
      at: Object.freeze([0.9, 0.8, 1.15]),
    }),
    Object.freeze({
      id: 'mossrock_rill_water_port',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0, 0.55, 1.35]),
    }),
  ]),
});

function hash2i(x, z, seed = 131) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 251) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  const paintRockDark = paint('ashlar', 0x3b4238);
  const paintRockMid = paint('ashlar', 0x4b6344);
  const paintMoss = paint('thatch', 0x528246);
  const paintMossBright = paint('thatch', 0x73a858);
  const paintBark = paint('timber', 0x59422e);

  // 1. Dry closed-shell basin + 3-tier mossy rock rill cascade ledges (-Z)
  for (let z = 8; z < D - 8; z++) {
    for (let x = 8; x < W - 8; x++) {
      const dx = (x - cx) / 38;
      const dz = (z - cz) / 38;
      const d = Math.hypot(dx, dz);
      if (d > 1.0) continue;

      const isCliff = z < cz - 10;
      const isRillChannel = z < cz - 6 && Math.abs(x - cx) <= 8;
      const isRim = d >= 0.78 && !isCliff;

      if (isCliff) {
        const tierY = z < cz - 26 ? 58 : (z < cz - 18 ? 42 : 26);
        const h = isRillChannel ? tierY - 5 : tierY + Math.round(hash2i(x, z, 41) * 4);
        for (let y = 0; y <= h; y++) {
          const topMoss = y >= h - 2 && !isRillChannel;
          const col = topMoss
            ? (hash2i(x, z, 79) > 0.5 ? paintMossBright(x, y, z) : paintMoss(x, y, z))
            : (hash3i(x, y, z, 61) > 0.5 ? paintRockMid(x, y, z) : paintRockDark(x, y, z));
          g.set(x, y, z, col, 'moss');
        }
      } else if (isRim) {
        const rimH = 16 + Math.round(hash2i(x, z, 53) * 3);
        for (let y = 0; y <= rimH; y++) {
          g.set(x, y, z, y === rimH ? paintMoss(x, y, z) : paintRockDark(x, y, z), 'basalt');
        }
      } else {
        for (let y = 0; y <= 4; y++) {
          g.set(x, y, z, paintRockDark(x, y, z), 'basalt');
        }
      }
    }
  }

  // 2. Small gnarled root gripping the upper mossy rock lip
  strand(g, [[cx - 18, 56, cz - 24], [cx - 11, 46, cz - 18], [cx - 8, 32, cz - 12]], 0x59422e, 1, 'moss');
  void paintBark;

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['WX-WAT', 'water_cascade', 'cascade_mossrock_rill']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers,
    fluidSources,
  });
}

export default build;
