/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/standalone/w7_wonder_c7_dw_white_salt_crystal_slope.js
 * Wave S2W7B-W11 Seat 2 standalone micro-voxel deepwell wonder:
 * `c7_dw_white_salt_crystal_slope` (Brine-Crusted White Salt Terrace).
 *
 * Tags: W-DRY, W-ANOM
 * Ref palette: deepwellBiomesAndCamps.js (`c7_dw_white_salt_crystal_slope`, floors 13-18).
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_white_salt_crystal_slope';
export const VOXEL_SIZE = 0.05;

const W = 148;
const H = 128;
const D = 144;

export const anomalyOverrideSpec = Object.freeze({
  id: 'salt_crystal_harmonic_glint',
  label: 'White Salt Crystal Harmonic Glint',
  eventGated: true,
  defaultActive: false,
  triggerTag: 'deepwell_salt_resonance',
  intensityRange: Object.freeze([0, 1]),
  visualChannels: Object.freeze(['salt_prism_sheen', 'crystal_edge_emissive', 'brine_dust_shimmer']),
  audioCue: 'crystalline_salt_chime',
});

export const atmosphereProfile = Object.freeze({
  biome: 'deepwell_white_salt_terrace',
  mood: 'crisp_brine_skylight',
  ambientTint: 0xaab8bd,
  keyLightWarmth: 0.65,
  hazeDensity: 0.22,
  dustMotes: true,
  emissiveAccentHex: 0xaee8f5,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'salt_slope_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 3.15 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.95, z: 2.25 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 3.45 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'salt_slope_clue',
      kind: 'clue',
      socket: 'salt_slope_inspect',
      at: Object.freeze([0, 0.95, 2.25]),
    }),
  ]),
});

function hash2i(x, z, seed = 181) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 347) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function fbm2(x, z, scale, seed = 79) {
  const sx = x / scale;
  const sz = z / scale;
  const xi = Math.floor(sx);
  const zi = Math.floor(sz);
  const xf = smooth(sx - xi);
  const zf = smooth(sz - zi);
  const n00 = hash2i(xi, zi, seed);
  const n10 = hash2i(xi + 1, zi, seed);
  const n01 = hash2i(xi, zi + 1, seed);
  const n11 = hash2i(xi + 1, zi + 1, seed);
  const nx0 = n00 + (n10 - n00) * xf;
  const nx1 = n01 + (n11 - n01) * xf;
  return nx0 + (nx1 - nx0) * zf;
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // Palette from deepwellBiomesAndCamps.js `c7_dw_white_salt_crystal_slope`
  const paintSaltPure = paint('plaster', 0xffffff);
  const paintSaltLight = paint('plaster', 0xedf2f2);
  const paintSaltMid = paint('ashlar', 0xd9dede);
  const paintSaltShadow = paint('ashlar', 0xb7c0c2);
  const paintSaltSlate = paint('ashlar', 0x95a4a8);
  const paintEarth = paint('ashlar', 0x6b4e35);
  const paintWarmCrust = paint('plaster', 0xf7e1c6);
  const paintHaliteBlue = paint('glaze', 0xaee8f5);
  const paintHaliteDeep = paint('glaze', 0x7ec8db);

  // 1. Cascading white salt-crust terrace slope rising toward -Z
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const dx = (x - cx) / 66;
      const dz = (z - cz) / 64;
      const d = Math.hypot(dx, dz);
      const warp = fbm2(x, z, 15, 29) * 0.22 - 0.11;
      if (d + warp > 1.0) continue;

      const slope = Math.max(0, (D - 10 - z) / (D - 20));
      const wave = Math.sin(z * 0.14 + fbm2(x, z, 18, 47) * 5.2) * 3.5;
      const rawY = 8 + slope * 58 + wave + (1 - Math.abs(dx)) * 10;
      const terraceStep = 9;
      const terraceY = Math.max(4, Math.min(H - 28, Math.floor(rawY / terraceStep) * terraceStep));
      const isLip = Math.abs((rawY % terraceStep) - terraceStep) < 1.8;

      for (let y = 0; y <= terraceY; y++) {
        let col;
        let mat = 'mineral';
        if (y === terraceY) {
          const n = fbm2(x, z, 7, 103);
          if (isLip) {
            col = paintSaltPure(x, y, z);
          } else if (n > 0.72) {
            col = paintHaliteBlue(x, y, z);
            mat = 'crystal';
          } else if (n > 0.56) {
            col = paintWarmCrust(x, y, z);
          } else {
            col = paintSaltLight(x, y, z);
          }
        } else if (y >= terraceY - 2) {
          col = hash3i(x, y, z, 61) > 0.45 ? paintSaltMid(x, y, z) : paintSaltShadow(x, y, z);
        } else if (y <= 3) {
          col = paintEarth(x, y, z);
        } else {
          col = hash3i(x, y, z, 89) > 0.5 ? paintSaltShadow(x, y, z) : paintSaltSlate(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Faceted halite salt crystal spires erupting from upper & mid terraces
  const spires = [
    { ox: -18, oz: -28, h: 36, r: 5.5, leanX: -0.18, leanZ: 0.12 },
    { ox: 12, oz: -34, h: 42, r: 6.2, leanX: 0.14, leanZ: 0.16 },
    { ox: 34, oz: -18, h: 28, r: 4.5, leanX: 0.22, leanZ: 0.1 },
    { ox: -32, oz: -8, h: 26, r: 4.2, leanX: -0.2, leanZ: 0.14 },
    { ox: -4, oz: 6, h: 22, r: 3.8, leanX: 0.08, leanZ: 0.18 },
    { ox: 22, oz: 12, h: 19, r: 3.4, leanX: 0.18, leanZ: 0.14 },
  ];

  for (let i = 0; i < spires.length; i++) {
    const s = spires[i];
    const bx = cx + s.ox;
    const bz = cz + s.oz;
    const slope = Math.max(0, (D - 10 - bz) / (D - 20));
    const baseY = Math.max(12, Math.floor((8 + slope * 58) / 9) * 9 - 2);

    for (let dy = 0; dy <= s.h; dy++) {
      const t = dy / s.h;
      const sx = bx + dy * s.leanX;
      const sz = bz + dy * s.leanZ;
      const rad = Math.max(0.8, s.r * (1 - Math.pow(t, 1.35) * 0.9));
      const minX = Math.max(0, Math.floor(sx - rad - 1));
      const maxX = Math.min(W - 1, Math.ceil(sx + rad + 1));
      const minZ = Math.max(0, Math.floor(sz - rad - 1));
      const maxZ = Math.min(D - 1, Math.ceil(sz + rad + 1));
      const y = Math.min(H - 2, baseY + dy);

      for (let z = minZ; z <= maxZ; z++) {
        for (let x = minX; x <= maxX; x++) {
          const ax = Math.abs(x - sx);
          const az = Math.abs(z - sz);
          if (ax + az > rad * 1.35) continue;
          const isEdge = ax + az > rad * 1.02;
          const col = t > 0.72
            ? paintSaltPure(x, y, z)
            : (isEdge ? paintHaliteBlue(x, y, z) : (hash3i(x, y, z, 211 + i) > 0.45 ? paintHaliteDeep(x, y, z) : paintSaltLight(x, y, z)));
          g.set(x, y, z, col, 'mineral');
        }
      }
    }
  }

  // 3. Diagonal white salt crust vein stitching the mid terrace
  strand(
    g,
    [
      [Math.round(cx - 34), 34, Math.round(cz + 6)],
      [Math.round(cx - 4), 46, Math.round(cz - 10)],
      [Math.round(cx + 28), 58, Math.round(cz - 24)],
    ],
    0xffffff,
    1,
    'mineral'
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
    tags: Object.freeze(['W-DRY', 'W-ANOM', 'deepwell', 'white_salt_crystal_slope']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    anomalyOverrideSpec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
