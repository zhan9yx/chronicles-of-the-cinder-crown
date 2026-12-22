/**
 * @file src/content/packs/weather_curtains/water_cascade_weather_recipes/standalone/w7_weather_c7_atmo_cascade_karst_darkriver.js
 * Wave S2W7B-WX02 Seat 2 standalone Phase-2 volumetric water cascade recipe:
 * `c7_atmo_cascade_karst_darkriver` (Karst Cavern Dark-River Cascade Recipe).
 *
 * Tags: WX-WAT
 * Ref motif: recipeCatalog.js (`c7_atmo_cascade_karst_darkriver`).
 * Strictly 100% DRY closed-shell karst rock spillway & plunge-pool anchor.
 * Zero baked static water/steam voxels, zero `three` imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_cascade_karst_darkriver';
export const VOXEL_SIZE = 0.05;

const W = 96;
const H = 120;
const D = 96;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'karst_darkriver_plunge_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.65, 0.2, -1.1]),
      max: Object.freeze([1.65, 0.95, 1.5]),
    }),
    maxDepthM: 0.75,
    capacityL: 6400,
    fluidKind: 'subterranean_karst_water',
    temperatureC: 9,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "karst_darkriver_spillway_jet",
    kind: "cascade",
    fluidKind: "water",
    targetContainerId: "karst_darkriver_plunge_basin",
    position: Object.freeze([0, 4.1, -1.15]),
    normal: Object.freeze([0, -0.8211, 0.5708]),
    thicknessM: 0.78,
    aeratedCore: true,
    flowVelocityMps: 4.6,
    causticDepthAbsorption: 0.44,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.35, -0.25]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.65, 0.35, 0.25]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.65, 0.35, 0.25]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  weatherStateKey: 'cascade_karst_darkriver',
  seasonAffinity: 'autumn',
  mood: 'echoing_cavern_spray',
  volumetricFog: Object.freeze({
    density: 0.036,
    albedo: 0x3a545c,
    emission: 0x10282e,
    anisotropy: 0.52,
    heightFalloff: 0.32,
    skyAffect: 0.12,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'cavern_cascade_mist_spray',
    amount: 2100,
    lifetimeS: 3.4,
    velocityMps: Object.freeze([0, 1.4, 2.2]),
    spreadDeg: 48,
    gravityMps2: -3.6,
    colorRamp: Object.freeze([0xbff7f2, 0x4ca6ad, 0x266b78]),
    scaleRangeM: Object.freeze([0.05, 0.14]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'karst_cascade_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.45, y: 0.4, z: 1.95 }), yaw: -2.6 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 0.9, z: 1.2 }), yaw: -2.6 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.65, y: 0.4, z: 2.2 }), yaw: -2.6 }),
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
      id: 'karst_cascade_clue',
      kind: 'clue',
      socket: 'karst_cascade_inspect',
      at: Object.freeze([1.0, 0.9, 1.2]),
    }),
    Object.freeze({
      id: 'karst_cascade_water_port',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0, 0.6, 1.45]),
    }),
  ]),
});

function hash2i(x, z, seed = 107) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 229) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  const paintKarstDark = paint('ashlar', 0x26242b);
  const paintKarstMid = paint('ashlar', 0x383640);
  const paintKarstLight = paint('ashlar', 0x4f4c59);
  const paintMineral = paint('glaze', 0x3d8a96);
  const paintMoss = paint('thatch', 0x324f44);

  // 1. Dry closed-shell plunge-pool basin (front & sides) + 2-tier spillway cliff (-Z)
  for (let z = 8; z < D - 8; z++) {
    for (let x = 8; x < W - 8; x++) {
      const dx = (x - cx) / 40;
      const dz = (z - cz) / 40;
      const d = Math.hypot(dx, dz);
      if (d > 1.0) continue;

      const isCliff = z < cz - 14;
      const isLipNotch = z < cz - 10 && Math.abs(x - cx) <= 10;
      const isRim = d >= 0.78 && !isCliff;

      if (isCliff) {
        const tierY = z < cz - 24 ? 86 : 48;
        const h = isLipNotch ? tierY - 8 : tierY + Math.round(hash2i(x, z, 37) * 5);
        for (let y = 0; y <= h; y++) {
          const mineralSeam = isLipNotch && y >= h - 4 && hash2i(x, z, 71) > 0.65;
          g.set(x, y, z, mineralSeam ? paintMineral(x, y, z) : (hash3i(x, y, z, 97) > 0.55 ? paintKarstLight(x, y, z) : paintKarstMid(x, y, z)), mineralSeam ? 'crystal' : 'mineral');
        }
      } else if (isRim) {
        const rimH = 18 + Math.round(hash2i(x, z, 53) * 4);
        for (let y = 0; y <= rimH; y++) {
          const isMoss = y === rimH && hash2i(x, z, 113) > 0.6;
          g.set(x, y, z, isMoss ? paintMoss(x, y, z) : (y > 10 ? paintKarstMid(x, y, z) : paintKarstDark(x, y, z)), 'moss');
        }
      } else {
        // Strictly dry hollow plunge-pool bed
        const floorY = 4;
        for (let y = 0; y <= floorY; y++) {
          g.set(x, y, z, paintKarstDark(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Hanging karst stalactite brow teeth framing the upper spillway
  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    const sx = Math.round(cx + i * 7);
    const sz = Math.round(cz - 24);
    strand(g, [[sx, 96, sz], [sx, 80, sz + 2], [sx, 68 + Math.abs(i) * 2, sz + 3]], 0x4f4c59, 1, 'stone');
  }

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['WX-WAT', 'water_cascade', 'cascade_karst_darkriver']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers,
    fluidSources,
  });
}

export default build;
