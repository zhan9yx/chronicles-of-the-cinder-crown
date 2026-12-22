/**
 * @file src/content/packs/weather_curtains/water_cascade_weather_recipes/standalone/w7_weather_c7_atmo_water_rapid_channel.js
 * Wave S2W7B-WX03 Seat 2 standalone Phase-2 volumetric water recipe:
 * `c7_atmo_water_rapid_channel` (Rapid Mountain Channel Flow Recipe).
 *
 * Tags: WX-WAT
 * Ref motif: recipeCatalog.js (`c7_atmo_water_rapid_channel`).
 * Strictly 100% DRY closed-shell hollow mountain cobble channel with mid-stream boulders.
 * Zero baked static blue water slabs, zero flat noise curtains, zero `three` imports.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_atmo_water_rapid_channel';
export const VOXEL_SIZE = 0.05;

const W = 96;
const H = 68;
const D = 96;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'rapid_channel_cobble_basin',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: Object.freeze([-1.3, 0.2, -1.7]),
      max: Object.freeze([1.3, 0.92, 1.7]),
    }),
    maxDepthM: 0.72,
    capacityL: 6365,
    fluidKind: 'rapid_mountain_channel',
    temperatureC: 8,
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "rapid_channel_headwater_jet",
    kind: "flow",
    fluidKind: "water",
    targetContainerId: "rapid_channel_cobble_basin",
    position: Object.freeze([0, 0.76, -1.45]),
    normal: Object.freeze([0, -0.2402, 0.9707]),
    thicknessM: 0.86,
    aeratedCore: true,
    flowVelocityMps: 3.45,
    causticDepthAbsorption: 0.34,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([-0.42, 0.36, -0.6]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0.38, 0.34, 0.15]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([-0.1, 0.32, 0.95]), radiusM: 0.48 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  weatherStateKey: 'water_rapid_channel',
  seasonAffinity: 'spring',
  mood: 'brisk_alpine_rapid_spray',
  volumetricFog: Object.freeze({
    density: 0.02,
    albedo: 0xdbeff2,
    emission: 0x162b36,
    anisotropy: 0.56,
    heightFalloff: 0.44,
    skyAffect: 0.38,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'rapid_channel_whitewater_spray',
    amount: 1900,
    lifetimeS: 2.1,
    velocityMps: Object.freeze([0.15, 1.15, 2.8]),
    spreadDeg: 46,
    gravityMps2: -3.4,
    colorRamp: Object.freeze([0xf2f8fa, 0x5bc2c9, 0x1b5c75]),
    scaleRangeM: Object.freeze([0.04, 0.12]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'rapid_channel_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.7, y: 0.4, z: 1.75 }), yaw: -2.4 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1, y: 0.9, z: 1.05 }), yaw: -2.4 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.95, y: 0.4, z: 2.0 }), yaw: -2.4 }),
  }),
  Object.freeze({
    id: 'water_draw',
    role: 'water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 2.15 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.58, z: 1.48 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 2.38 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'rapid_channel_clue',
      kind: 'clue',
      socket: 'rapid_channel_inspect',
      at: Object.freeze([1.1, 0.9, 1.05]),
    }),
    Object.freeze({
      id: 'rapid_channel_water_port',
      kind: 'water',
      socket: 'water_draw',
      at: Object.freeze([0, 0.58, 1.48]),
    }),
  ]),
});

function hash2i(x, z, seed = 211) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 389) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  const paintGraniteDark = paint('ashlar', 0x434952);
  const paintGraniteMid = paint('ashlar', 0x626973);
  const paintCobbleLight = paint('ashlar', 0x7e858f);
  const paintMoss = paint('thatch', 0x547846);
  const paintGravel = paint('plaster', 0x6b675e);

  // 1. Dry closed-shell mountain rapid channel with stepped headwater lip (-Z) and cobble banks
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dOuter = Math.hypot((x - cx) / 40, (z - cz) / 40);
      if (dOuter > 1.0) continue;

      const curve = Math.sin((z - cz) * 0.075) * 3.8;
      const dxChan = Math.abs(x - (cx + curve)) / 22;
      const isHeadwall = z < cz - 28;
      const isTailWeir = z > cz + 30;
      const isBank = dxChan >= 0.72 || isHeadwall || isTailWeir;

      if (isBank) {
        const slope = Math.min(1, Math.max(0, (dxChan - 0.72) * 1.5));
        const crag = Math.round(hash2i(x, z, 47) * 5);
        const h = (isHeadwall ? 24 : (isTailWeir ? 14 : 18)) + Math.round(slope * 12) + crag;
        for (let y = 0; y <= Math.min(h, H - 2); y++) {
          let col;
          if (y >= h - 1 && !isTailWeir) {
            col = hash2i(x, z, 83) > 0.38 ? paintMoss(x, y, z) : paintCobbleLight(x, y, z);
          } else {
            col = hash3i(x, y, z, 61) > 0.5 ? paintGraniteMid(x, y, z) : paintGraniteDark(x, y, z);
          }
          g.set(x, y, z, col, 'stone');
        }
      } else {
        // Stepped dry cobble riverbed floor + mid-channel deflector boulders
        const dropOffset = z < cz - 14 ? 3 : (z < cz + 6 ? 1 : 0);
        const floorH = 3 + dropOffset + Math.round(hash2i(x, z, 29) * 1);
        const b1 = Math.hypot(x - (cx - 7), z - (cz - 10));
        const b2 = Math.hypot(x - (cx + 8), z - (cz + 6));
        const boulderH = b1 < 4.5 ? Math.round((4.5 - b1) * 2.4) : (b2 < 4.0 ? Math.round((4.0 - b2) * 2.2) : 0);
        const totalH = floorH + boulderH;
        for (let y = 0; y <= totalH; y++) {
          let col;
          if (boulderH > 0 && y > floorH) {
            col = hash3i(x, y, z, 97) > 0.45 ? paintCobbleLight(x, y, z) : paintGraniteMid(x, y, z);
          } else if (y === floorH) {
            col = hash2i(x, z, 127) > 0.5 ? paintGravel(x, y, z) : paintCobbleLight(x, y, z);
          } else {
            col = paintGraniteDark(x, y, z);
          }
          g.set(x, y, z, col, 'stone');
        }
      }
    }
  }

  // 2. Dry bankside driftwood brace wedged along upper boulder bank
  strand(g, [[cx - 20, 21, cz - 16], [cx - 15, 17, cz - 12], [cx - 10, 12, cz - 9]], 0x5c432c, 1, 'stone');

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['WX-WAT', 'water_flow', 'water_rapid_channel']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers,
    fluidSources,
  });
}

export default build;
