/**
 * @file src/content/packs/weather_curtains/water_cascade_weather_recipes/standalone/w7_weather_c7_atmo_cascade_twin_whitewater.js
 * Wave S2W7B-WX02 Seat 2 standalone Phase-2 volumetric water cascade recipe:
 * `c7_atmo_cascade_twin_whitewater` (Twin-Tiered Whitewater Cascade Recipe).
 *
 * Tags: WX-WAT
 * Ref motif: recipeCatalog.js (`c7_atmo_cascade_twin_whitewater`).
 * Strictly 100% DRY closed-shell twin-tiered granite spillway & plunge-pool anchor.
 * Zero baked static water/steam voxels, zero `three` imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_cascade_twin_whitewater';
export const VOXEL_SIZE = 0.05;

const W = 100;
const H = 112;
const D = 96;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'twin_whitewater_plunge_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.8, 0.2, -1.05]),
      max: Object.freeze([1.8, 0.95, 1.45]),
    }),
    maxDepthM: 0.75,
    capacityL: 6750,
    fluidKind: 'alpine_whitewater',
    temperatureC: 8,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "twin_whitewater_left_jet",
    kind: "flow",
    fluidKind: "water",
    targetContainerId: "twin_whitewater_plunge_basin",
    position: Object.freeze([-0.85, 3.85, -1.1]),
    normal: Object.freeze([0.0802, -0.8022, 0.5916]),
    thicknessM: 0.68,
    aeratedCore: true,
    flowVelocityMps: 3.8,
    causticDepthAbsorption: 0.4,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.75, 0.35, -0.15]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.35, 0.35, 0.25]), radiusM: 0.48 }),
    ]),
  }),
  Object.freeze({
    id: "twin_whitewater_right_jet",
    kind: "flow",
    fluidKind: "water",
    targetContainerId: "twin_whitewater_plunge_basin",
    position: Object.freeze([0.85, 3.85, -1.1]),
    normal: Object.freeze([-0.0802, -0.8022, 0.5916]),
    thicknessM: 0.68,
    aeratedCore: true,
    flowVelocityMps: 3.8,
    causticDepthAbsorption: 0.4,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0.75, 0.35, -0.15]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.35, 0.35, 0.25]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  weatherStateKey: 'cascade_twin_whitewater',
  seasonAffinity: 'spring',
  mood: 'roaring_whitewater_spray',
  volumetricFog: Object.freeze({
    density: 0.028,
    albedo: 0xe3f3f7,
    emission: 0x1a2c33,
    anisotropy: 0.58,
    heightFalloff: 0.34,
    skyAffect: 0.44,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'twin_whitewater_plume_spray',
    amount: 2600,
    lifetimeS: 3.1,
    velocityMps: Object.freeze([0, 1.8, 2.5]),
    spreadDeg: 50,
    gravityMps2: -3.9,
    colorRamp: Object.freeze([0xf2faff, 0xa8e0f0, 0x3b9eb8]),
    scaleRangeM: Object.freeze([0.05, 0.16]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'twin_whitewater_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.6, y: 0.4, z: 1.95 }), yaw: -2.6 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.15, y: 0.9, z: 1.2 }), yaw: -2.6 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.8, y: 0.4, z: 2.2 }), yaw: -2.6 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 2.15 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 1.45 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.35, z: 2.4 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'twin_whitewater_clue',
      kind: 'clue',
      socket: 'twin_whitewater_inspect',
      at: Object.freeze([1.15, 0.9, 1.2]),
    }),
    Object.freeze({
      id: 'twin_whitewater_water_port',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0, 0.6, 1.45]),
    }),
  ]),
});

function hash2i(x, z, seed = 179) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 311) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  const paintGraniteDark = paint('ashlar', 0x41464d);
  const paintGraniteMid = paint('ashlar', 0x595e66);
  const paintGraniteLight = paint('ashlar', 0x767c85);
  const paintMoss = paint('thatch', 0x4a6b48);

  // 1. Dry closed-shell plunge basin + twin notched spillway cliffs (-Z)
  for (let z = 8; z < D - 8; z++) {
    for (let x = 8; x < W - 8; x++) {
      const dx = (x - cx) / 42;
      const dz = (z - cz) / 40;
      const d = Math.hypot(dx, dz);
      if (d > 1.0) continue;

      const isCliff = z < cz - 12;
      const inLeftNotch = Math.abs(x - (cx - 17)) <= 7;
      const inRightNotch = Math.abs(x - (cx + 17)) <= 7;
      const isNotch = z < cz - 9 && (inLeftNotch || inRightNotch);
      const isRim = d >= 0.78 && !isCliff;

      if (isCliff) {
        const tierY = z < cz - 24 ? 82 : 46;
        const h = isNotch ? tierY - 8 : tierY + Math.round(hash2i(x, z, 43) * 5);
        for (let y = 0; y <= h; y++) {
          const mossCap = y >= h - 2 && !isNotch && hash2i(x, z, 97) > 0.55;
          g.set(
            x,
            y,
            z,
            mossCap ? paintMoss(x, y, z) : (hash3i(x, y, z, 67) > 0.55 ? paintGraniteLight(x, y, z) : (y < 20 ? paintGraniteDark(x, y, z) : paintGraniteMid(x, y, z))),
            'moss'
          );
        }
      } else if (isRim) {
        const rimH = 18 + Math.round(hash2i(x, z, 59) * 3);
        for (let y = 0; y <= rimH; y++) {
          g.set(x, y, z, y === rimH && hash2i(x, z, 127) > 0.6 ? paintMoss(x, y, z) : paintGraniteDark(x, y, z), 'moss');
        }
      } else {
        for (let y = 0; y <= 4; y++) {
          g.set(x, y, z, paintGraniteDark(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Central splitter crag dividing the twin whitewater channels
  strand(g, [[cx, 12, cz - 14], [cx, 54, cz - 18], [cx, 88, cz - 26]], 0x767c85, 3, 'stone');

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['WX-WAT', 'water_cascade', 'cascade_twin_whitewater']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers,
    fluidSources,
  });
}

export default build;
