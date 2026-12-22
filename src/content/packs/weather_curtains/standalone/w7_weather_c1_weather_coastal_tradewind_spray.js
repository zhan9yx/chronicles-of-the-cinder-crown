/**
 * @file src/content/packs/weather_curtains/standalone/w7_weather_c1_weather_coastal_tradewind_spray.js
 * Wave S2W7B-WX01 Seat 2 standalone Phase-2 weather recipe:
 * `c1_weather_coastal_tradewind_spray` (Southern Tradewind Surf Spray and Salt Mist).
 *
 * Tags: WX-ATM
 * Ref motif: weatherCurtainProfiles.js (`c1_weather_coastal_tradewind_spray`).
 * Zero flat curtain strips, zero baked water/fog voxels, zero `three` imports.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_weather_coastal_tradewind_spray';
export const VOXEL_SIZE = 0.05;

const W = 64;
const H = 92;
const D = 64;

export const atmosphereProfile = Object.freeze({
  weatherStateKey: 'coastal_tradewind_spray',
  seasonAffinity: 'summer',
  mood: 'brisk_saline_tradewind',
  volumetricFog: Object.freeze({
    density: 0.018,
    albedo: 0xcbe3eb,
    emission: 0x10212b,
    anisotropy: 0.56,
    heightFalloff: 0.24,
    skyAffect: 0.42,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'coastal_sea_mist_spray',
    amount: 1900,
    lifetimeS: 4.2,
    velocityMps: Object.freeze([6.4, 0.9, -2.2]),
    spreadDeg: 28,
    gravityMps2: -1.8,
    colorRamp: Object.freeze([0xf2fafc, 0xc7e6ee, 0x8cb8c7]),
    scaleRangeM: Object.freeze([0.05, 0.14]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'tradewind_gauge_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 1.65 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.15, z: 0.9 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 1.9 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tradewind_gauge_clue',
      kind: 'clue',
      socket: 'tradewind_gauge_inspect',
      at: Object.freeze([0, 1.15, 0.9]),
    }),
  ]),
});

function hash2i(x, z, seed = 101) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 211) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  const paintBasalt = paint('ashlar', 0x454e54);
  const paintBasaltLight = paint('ashlar', 0x626e75);
  const paintTimber = paint('timber', 0x6e5339);
  const paintTimberSalt = paint('timber', 0x8f7e68);
  const paintBrass = paint('metal', 0xc29b4a);
  const paintIron = paint('metal', 0x3b444d);
  const paintPennant = paint('silk', 0x2d6d82);
  const paintPennantTrim = paint('silk', 0xe8f2f5);

  // 1. Grounded salt-weathered stone pier plinth (y = 0..10)
  for (let z = Math.round(cz - 18); z <= Math.round(cz + 18); z++) {
    for (let x = Math.round(cx - 18); x <= Math.round(cx + 18); x++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d > 17) continue;
      const topY = d < 12 ? 9 : 6;
      for (let y = 0; y <= topY; y++) {
        g.set(x, y, z, y === topY && hash2i(x, z, 19) > 0.55 ? paintBasaltLight(x, y, z) : paintBasalt(x, y, z), 'basalt');
      }
    }
  }

  // 2. Weathered driftwood coastal wind-gauge mast (y = 9..76)
  for (let y = 9; y <= 76; y++) {
    const r = y < 22 ? 2.6 : 1.9;
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.hypot(dx, dz) <= r) {
          const salt = hash3i(Math.round(cx + dx), y, Math.round(cz + dz), 73) > 0.72;
          g.set(Math.round(cx + dx), y, Math.round(cz + dz), salt ? paintTimberSalt(cx + dx, y, cz + dz) : paintTimber(cx + dx, y, cz + dz), 'wood');
        }
      }
    }
  }

  // Iron bracing bands
  for (const bandY of [20, 40, 62]) {
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dz);
        if (d >= 1.6 && d <= 2.8) {
          g.set(Math.round(cx + dx), bandY, Math.round(cz + dz), paintIron(cx + dx, bandY, cz + dz), 'metal');
        }
      }
    }
  }

  // 3. Brass anemometer cross-arm & wind cups at top (y = 72..78)
  strand(g, [[cx - 14, 73, cz], [cx, 73, cz], [cx + 14, 73, cz]], 0xc29b4a, 1, 'metal');
  strand(g, [[cx, 73, cz - 14], [cx, 73, cz], [cx, 73, cz + 14]], 0xc29b4a, 1, 'metal');
  for (const [ox, oz] of [[-14, 0], [14, 0], [0, -14], [0, 14]]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let d2 = -2; d2 <= 2; d2++) {
        if (Math.hypot(dy, d2) <= 2) {
          g.set(Math.round(cx + ox), 73 + dy, Math.round(cz + oz + d2), paintBrass(cx + ox, 73 + dy, cz + oz + d2), 'metal');
        }
      }
    }
  }

  // 4. Taut coastal wind-direction pennant streaming in tradewind (+X)
  for (let i = 0; i < 20; i++) {
    const px = Math.round(cx + 2 + i);
    const waveZ = Math.round(cz + Math.sin(i * 0.45) * 2.2);
    const halfH = Math.max(1, Math.round(5 - i * 0.2));
    for (let dy = -halfH; dy <= halfH; dy++) {
      const isTrim = Math.abs(dy) === halfH;
      g.set(px, 60 + dy, waveZ, isTrim ? paintPennantTrim(px, 60 + dy, waveZ) : paintPennant(px, 60 + dy, waveZ), 'stone');
    }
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
    tags: Object.freeze(['WX-ATM', 'weather_recipe', 'coastal_tradewind_spray']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
