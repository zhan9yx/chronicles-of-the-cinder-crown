/**
 * @file src/content/packs/weather_curtains/standalone/w7_weather_c1_weather_glacier_diamond_dust_halo.js
 * Wave S2W7B-WX01 Seat 2 standalone Phase-2 weather recipe:
 * `c1_weather_glacier_diamond_dust_halo` (Glacier Diamond-Dust Sun-Halo Micro-Crystal).
 *
 * Tags: WX-ATM
 * Ref motif: weatherCurtainProfiles.js (`c1_weather_glacier_diamond_dust_halo`).
 * Zero flat curtain strips, zero baked water/fog voxels, zero `three` imports.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_weather_glacier_diamond_dust_halo';
export const VOXEL_SIZE = 0.05;

const W = 64;
const H = 96;
const D = 64;

export const atmosphereProfile = Object.freeze({
  weatherStateKey: 'glacier_diamond_dust_halo',
  seasonAffinity: 'winter',
  mood: 'crisp_sun_halo_crystals',
  volumetricFog: Object.freeze({
    density: 0.014,
    albedo: 0xd8eefc,
    emission: 0x3b3524,
    anisotropy: 0.82,
    heightFalloff: 0.06,
    skyAffect: 0.58,
  }),
  gpuParticles3D: Object.freeze({
    emitterKind: 'diamond_dust_ice_prisms',
    amount: 1950,
    lifetimeS: 6.5,
    velocityMps: Object.freeze([0.45, -0.52, 0.2]),
    spreadDeg: 65,
    gravityMps2: -0.25,
    colorRamp: Object.freeze([0xffffff, 0xfef3c7, 0xd8eefc]),
    scaleRangeM: Object.freeze([0.04, 0.09]),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'prism_marker_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 1.6 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.05, z: 0.85 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 1.85 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'prism_marker_clue',
      kind: 'clue',
      socket: 'prism_marker_inspect',
      at: Object.freeze([0, 1.05, 0.85]),
    }),
  ]),
});

function hash2i(x, z, seed = 157) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 281) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  const paintIceDeep = paint('glaze', 0x5d9ec4);
  const paintIceLight = paint('glaze', 0xd8eefc);
  const paintHaloGold = paint('glaze', 0xfef3c7);
  const paintSnow = paint('plaster', 0xf2f8fc);
  const paintBrass = paint('metal', 0xd4b26a);
  const paintSlate = paint('ashlar', 0x454e59);

  // 1. Grounded glacial rock & frost base (y = 0..8)
  for (let z = Math.round(cz - 18); z <= Math.round(cz + 18); z++) {
    for (let x = Math.round(cx - 18); x <= Math.round(cx + 18); x++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d > 17) continue;
      const topY = d < 11 ? 8 : 5;
      for (let y = 0; y <= topY; y++) {
        g.set(x, y, z, y === topY && hash2i(x, z, 37) > 0.3 ? paintSnow(x, y, z) : paintSlate(x, y, z), 'basalt');
      }
    }
  }

  // 2. Hexagonal glacier ice prism spire (y = 8..74)
  for (let y = 8; y <= 74; y++) {
    const t = (y - 8) / 66;
    const rad = t < 0.72 ? 6.8 * (1 - t * 0.16) : Math.max(0.8, 6.0 * (1 - (t - 0.72) / 0.29));
    const rCeil = Math.ceil(rad);
    for (let dz = -rCeil; dz <= rCeil; dz++) {
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        const hexD = Math.max(Math.abs(dx) * 0.866 + Math.abs(dz) * 0.5, Math.abs(dz));
        if (hexD > rad) continue;
        const isEdge = hexD > rad - 1.25;
        let col;
        if (t > 0.82) col = paintHaloGold(cx + dx, y, cz + dz);
        else if (isEdge || hash3i(Math.round(cx + dx), y, Math.round(cz + dz), 113) > 0.65) col = paintIceLight(cx + dx, y, cz + dz);
        else col = paintIceDeep(cx + dx, y, cz + dz);
        g.set(Math.round(cx + dx), y, Math.round(cz + dz), col, 'ice');
      }
    }
  }

  // 3. Delicate brass sun-halo survey ring encircling the mid prism
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 14);
    const rz = Math.round(cz + Math.sin(a) * 14);
    const ry = 46;
    g.set(rx, ry, rz, paintBrass(rx, ry, rz), 'metal');
    g.set(rx, ry + 1, rz, paintBrass(rx, ry + 1, rz), 'metal');
  }
  strand(g, [[cx - 14, 46, cz], [cx, 46, cz], [cx + 14, 46, cz]], 0xd4b26a, 0, 'metal');

  return g;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    tags: Object.freeze(['WX-ATM', 'weather_recipe', 'glacier_diamond_dust_halo']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
