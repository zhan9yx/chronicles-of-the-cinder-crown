/**
 * @file src/content/packs/weather_curtains/standalone/w7_weather_c1_weather_mistfen_herbal_morning_fog.js
 * Wave S2W7B-WX01 Seat 2 standalone Phase-2 weather recipe:
 * `c1_weather_mistfen_herbal_morning_fog` (Mistfen Morning Dew and Herbal Dense Fog).
 *
 * Tags: WX-ATM
 * Ref motif: weatherCurtainProfiles.js (`c1_weather_mistfen_herbal_morning_fog`).
 * Zero flat curtain strips, zero baked water/fog voxels, zero `three` imports.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_weather_mistfen_herbal_morning_fog';
export const VOXEL_SIZE = 0.05;

const W = 64;
const H = 80;
const D = 64;

export const atmosphereProfile = Object.freeze({
  weatherStateKey: 'mistfen_herbal_morning_fog',
  seasonAffinity: 'spring',
  mood: 'dawn_herbal_dew_haze',
  volumetricFog: Object.freeze({
    density: 0.042,
    albedo: 0xc9e0d1,
    emission: 0x16261d,
    anisotropy: 0.48,
    heightFalloff: 0.36,
    skyAffect: 0.35,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'herbal_dew_motes',
    amount: 2050,
    lifetimeS: 5.8,
    velocityMps: Object.freeze([0.65, 0.14, 0.45]),
    spreadDeg: 55,
    gravityMps2: -0.12,
    colorRamp: Object.freeze([0xe3f5e8, 0xb6dbbe, 0x84b592]),
    scaleRangeM: Object.freeze([0.05, 0.16]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'fen_lantern_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 1.55 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.85 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 1.85 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'fen_lantern_clue',
      kind: 'clue',
      socket: 'fen_lantern_inspect',
      at: Object.freeze([0, 0.9, 0.85]),
    }),
  ]),
});

function hash2i(x, z, seed = 167) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 293) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  const paintStoneDark = paint('ashlar', 0x454a46);
  const paintStoneMid = paint('ashlar', 0x626962);
  const paintStoneLight = paint('ashlar', 0x858d83);
  const paintMoss = paint('thatch', 0x456b43);
  const paintReed = paint('thatch', 0x6b874f);
  const paintGlow = paint('glaze', 0xb6f2c7);
  const paintTimber = paint('timber', 0x5c4632);

  // 1. Grounded mossy fen stepping-stone plinth (y = 0..8)
  for (let z = Math.round(cz - 18); z <= Math.round(cz + 18); z++) {
    for (let x = Math.round(cx - 18); x <= Math.round(cx + 18); x++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d > 17) continue;
      const topY = d < 12 ? 8 : 5;
      for (let y = 0; y <= topY; y++) {
        g.set(x, y, z, y === topY && hash2i(x, z, 43) > 0.4 ? paintMoss(x, y, z) : paintStoneDark(x, y, z), 'moss');
      }
    }
  }

  // 2. Carved mossy fen lantern stone monolith (y = 8..52)
  for (let y = 8; y <= 34; y++) {
    const r = y < 14 ? 7.5 : (y < 28 ? 5.2 : 7.0);
    for (let dz = -8; dz <= 8; dz++) {
      for (let dx = -8; dx <= 8; dx++) {
        if (Math.hypot(dx, dz) > r) continue;
        const m = y < 22 && hash3i(Math.round(cx + dx), y, Math.round(cz + dz), 89) > 0.68;
        g.set(Math.round(cx + dx), y, Math.round(cz + dz), m ? paintMoss(cx + dx, y, cz + dz) : paintStoneMid(cx + dx, y, cz + dz), 'moss');
      }
    }
  }

  // Soft herbal dew-glow lantern chamber (y = 35..44)
  for (let y = 35; y <= 44; y++) {
    for (let dz = -5; dz <= 5; dz++) {
      for (let dx = -5; dx <= 5; dx++) {
        const isCorner = Math.abs(dx) >= 4 && Math.abs(dz) >= 4;
        if (isCorner) {
          g.set(Math.round(cx + dx), y, Math.round(cz + dz), paintStoneLight(cx + dx, y, cz + dz), 'stone');
        } else if (Math.hypot(dx, dz) <= 2.4) {
          g.set(Math.round(cx + dx), y, Math.round(cz + dz), paintGlow(cx + dx, y, cz + dz), 'emissive_lamp');
        }
      }
    }
  }

  // Moss-draped stone cap roof (y = 45..54)
  for (let dy = 0; dy <= 9; dy++) {
    const r = Math.max(2, Math.round(9.5 * (1 - dy / 11)));
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        const isMoss = dy >= 3 && hash3i(Math.round(cx + dx), 45 + dy, Math.round(cz + dz), 137) > 0.52;
        g.set(Math.round(cx + dx), 45 + dy, Math.round(cz + dz), isMoss ? paintMoss(cx + dx, 45 + dy, cz + dz) : paintStoneLight(cx + dx, 45 + dy, cz + dz), 'moss');
      }
    }
  }

  // 3. Dry herbal reed stalks & wooden drying crook flanking the lantern stone
  strand(g, [[cx + 12, 6, cz - 8], [cx + 13, 24, cz - 9], [cx + 15, 38, cz - 10]], 0x6b874f, 0, 'moss');
  strand(g, [[cx - 12, 6, cz + 6], [cx - 13, 22, cz + 7], [cx - 14, 34, cz + 8]], 0x6b874f, 0, 'moss');
  strand(g, [[cx - 10, 6, cz - 10], [cx - 9, 26, cz - 9], [cx - 7, 36, cz - 7]], 0x5c4632, 1, 'moss');

  void paintReed;
  void paintTimber;

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['WX-ATM', 'weather_recipe', 'mistfen_herbal_morning_fog']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
