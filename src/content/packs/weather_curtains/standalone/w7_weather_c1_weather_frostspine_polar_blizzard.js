/**
 * @file src/content/packs/weather_curtains/standalone/w7_weather_c1_weather_frostspine_polar_blizzard.js
 * Wave S2W7B-WX01 Seat 2 standalone Phase-2 weather recipe:
 * `c1_weather_frostspine_polar_blizzard` (Frostspine Polar Whiteout Blizzard).
 *
 * Tags: WX-ATM, W-ANOM
 * Ref motif: weatherCurtainProfiles.js (`c1_weather_frostspine_polar_blizzard`).
 * Zero flat curtain strips, zero baked water/fog voxels, zero `three` imports.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_weather_frostspine_polar_blizzard';
export const VOXEL_SIZE = 0.05;

const W = 68;
const H = 88;
const D = 68;

export const anomalyOverrideSpec = Object.freeze({
  id: 'frostspine_whiteout_gust_surge',
  label: 'Frostspine Polar Blizzard Whiteout Surge',
  eventGated: true,
  defaultActive: false,
  triggerTag: 'polar_blizzard_peak',
  intensityRange: Object.freeze([0, 1]),
  visualChannels: Object.freeze(['fog_density_spike', 'blizzard_velocity_multiplier', 'frost_beacon_pulse']),
  audioCue: 'polar_whiteout_howl',
});

export const atmosphereProfile = Object.freeze({
  weatherStateKey: 'frostspine_polar_blizzard',
  seasonAffinity: 'winter',
  mood: 'whiteout_polar_gale',
  volumetricFog: Object.freeze({
    density: 0.068,
    albedo: 0xdcebf5,
    emission: 0x1e2c38,
    anisotropy: 0.68,
    heightFalloff: 0.08,
    skyAffect: 0.84,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'crystalline_snowflakes',
    amount: 2800,
    lifetimeS: 2.6,
    velocityMps: Object.freeze([11.5, -4.8, -3.4]),
    spreadDeg: 18,
    gravityMps2: -3.2,
    colorRamp: Object.freeze([0xffffff, 0xe1f0fa, 0xb8d4e8]),
    scaleRangeM: Object.freeze([0.04, 0.12]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'frost_cairn_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 1.7 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.0, z: 0.95 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 1.95 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'frost_cairn_clue',
      kind: 'clue',
      socket: 'frost_cairn_inspect',
      at: Object.freeze([0, 1.0, 0.95]),
    }),
  ]),
});

function hash2i(x, z, seed = 131) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 239) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  const paintSlateDark = paint('ashlar', 0x353c45);
  const paintSlateLight = paint('ashlar', 0x5c6673);
  const paintSnow = paint('plaster', 0xf0f7fc);
  const paintRime = paint('glaze', 0xbde0f2);
  const paintIron = paint('metal', 0x2c3238);
  const paintBeacon = paint('glaze', 0xff9a3d);
  const paintTimber = paint('timber', 0x5c4636);

  // 1. Grounded wind-scoured snow & slate cairn base (y = 0..10)
  for (let z = Math.round(cz - 22); z <= Math.round(cz + 22); z++) {
    for (let x = Math.round(cx - 22); x <= Math.round(cx + 22); x++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d > 21) continue;
      const drift = Math.round(Math.max(0, 1 - d / 21) * 7 + hash2i(x, z, 29) * 1.5);
      for (let y = 0; y <= drift + 2; y++) {
        g.set(x, y, z, y >= drift ? paintSnow(x, y, z) : paintSlateDark(x, y, z), 'basalt');
      }
    }
  }

  // 2. Stacked rime-encrusted alpine guide cairn (y = 6..52)
  const tiers = [
    { r: 12, y0: 6, y1: 16 },
    { r: 9.5, y0: 17, y1: 28 },
    { r: 7.2, y0: 29, y1: 40 },
    { r: 5.0, y0: 41, y1: 50 },
  ];
  for (const t of tiers) {
    for (let y = t.y0; y <= t.y1; y++) {
      for (let dz = -13; dz <= 13; dz++) {
        for (let dx = -13; dx <= 13; dx++) {
          const d = Math.hypot(dx, dz);
          if (d > t.r) continue;
          const rimeSide = dx < -1 && hash3i(Math.round(cx + dx), y, Math.round(cz + dz), 67) > 0.45;
          const topCap = y === t.y1;
          const col = topCap
            ? paintSnow(cx + dx, y, cz + dz)
            : (rimeSide ? paintRime(cx + dx, y, cz + dz) : (hash3i(Math.round(cx + dx), y, Math.round(cz + dz), 97) > 0.5 ? paintSlateLight(cx + dx, y, cz + dz) : paintSlateDark(cx + dx, y, cz + dz)));
          g.set(Math.round(cx + dx), y, Math.round(cz + dz), col, rimeSide ? 'emissive_lamp' : 'ice');
        }
      }
    }
  }

  // 3. Iron storm lantern beacon perched atop the cairn (y = 51..68)
  for (let y = 51; y <= 65; y++) {
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) === 3 && Math.abs(dz) === 3) continue;
        const inCore = y >= 54 && y <= 61 && Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
        const isPost = Math.abs(dx) === 2 && Math.abs(dz) === 2;
        if (inCore) {
          g.set(Math.round(cx + dx), y, Math.round(cz + dz), paintBeacon(cx + dx, y, cz + dz), 'emissive_lamp');
        } else if (isPost || y <= 53 || y >= 62) {
          g.set(Math.round(cx + dx), y, Math.round(cz + dz), paintIron(cx + dx, y, cz + dz), 'metal');
        }
      }
    }
  }

  // 4. Angled ice-caked trail stake braced into the cairn flank
  strand(
    g,
    [
      [cx + 11, 6, cz + 6],
      [cx + 14, 34, cz + 4],
      [cx + 17, 62, cz + 2],
    ],
    0x5c4636,
    1,
    'ice'
  );

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['WX-ATM', 'W-ANOM', 'weather_recipe', 'frostspine_polar_blizzard']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    anomalyOverrideSpec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
