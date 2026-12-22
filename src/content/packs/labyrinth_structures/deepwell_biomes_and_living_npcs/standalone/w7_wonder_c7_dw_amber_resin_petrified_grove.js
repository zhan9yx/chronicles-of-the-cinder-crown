/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/standalone/w7_wonder_c7_dw_amber_resin_petrified_grove.js
 * Wave S2W7B-W10 Seat 2 standalone micro-voxel deepwell wonder:
 * `c7_dw_amber_resin_petrified_grove` (Petrified Amber Resin Pillar Grove).
 *
 * Tags: W-DRY
 * Ref palette: deepwellBiomesAndCamps.js (`c7_dw_amber_resin_petrified_grove`, floors 55-60).
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_amber_resin_petrified_grove';
export const VOXEL_SIZE = 0.05;

const W = 144;
const H = 160;
const D = 144;

export const atmosphereProfile = Object.freeze({
  biome: 'deepwell_amber_grove',
  mood: 'warm_fossilized_stillness',
  ambientTint: 0x6b4d2a,
  keyLightWarmth: 0.78,
  hazeDensity: 0.28,
  dustMotes: true,
  emissiveAccentHex: 0xf2a922,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'amber_grove_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 3.1 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.1, z: 2.2 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 3.35 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'amber_grove_clue',
      kind: 'clue',
      socket: 'amber_grove_inspect',
      at: Object.freeze([0, 1.1, 2.2]),
    }),
  ]),
});

function hash2i(x, z, seed = 131) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 257) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function fbm2(x, z, scale, seed = 43) {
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

  // Palette inspired by deepwellBiomesAndCamps.js `c7_dw_amber_resin_petrified_grove`
  const paintLoamDark = paint('ashlar', 0x382b21);
  const paintLoamMid = paint('ashlar', 0x4f3d2f);
  const paintLoamLight = paint('ashlar', 0x69513e);
  const paintMoss = paint('thatch', 0x4f663b);
  const paintBarkDark = paint('timber', 0x5c3e24);
  const paintBarkMid = paint('timber', 0x785230);
  const paintBarkLight = paint('timber', 0x94683d);
  const paintAmberDeep = paint('glaze', 0x9c5a19);
  const paintAmberMid = paint('glaze', 0xe07b1b);
  const paintAmberGlow = paint('glaze', 0xf2a922);
  const paintAmberCore = paint('glaze', 0xffca4b);

  // 1. Irregular grounded forest floor mound (y = 0..12)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = (x - cx) / 62;
      const dz = (z - cz) / 62;
      const d = Math.hypot(dx, dz);
      const warp = fbm2(x, z, 18, 13) * 0.22 - 0.11;
      if (d + warp > 1.0) continue;

      const mound = Math.max(0, 1 - (d + warp) * (d + warp));
      const hNoise = fbm2(x, z, 10, 29);
      const topY = Math.max(3, Math.round(4 + mound * 8 + hNoise * 4));

      for (let y = 0; y <= topY; y++) {
        let col;
        let mat = 'mineral';
        if (y === topY && hNoise > 0.57 && d < 0.88) {
          col = paintMoss(x, y, z);
        } else if (y >= topY - 1 && fbm2(x, z, 6, 71) > 0.68) {
          col = paintAmberDeep(x, y, z);
          mat = 'crystal';
        } else if (y <= 2) {
          col = paintLoamDark(x, y, z);
        } else {
          col = hash3i(x, y, z, 55) > 0.55 ? paintLoamLight(x, y, z) : paintLoamMid(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // 2. Sculpted petrified resin-encased pillars
  const pillars = [
    { ox: 0, oz: 0, r0: 14, h: 138, leanX: 0.04, leanZ: -0.02, seed: 11 },
    { ox: -30, oz: -18, r0: 10, h: 108, leanX: -0.06, leanZ: 0.03, seed: 23 },
    { ox: 28, oz: -22, r0: 9, h: 98, leanX: 0.05, leanZ: -0.04, seed: 37 },
    { ox: -24, oz: 26, r0: 8.5, h: 86, leanX: -0.04, leanZ: -0.05, seed: 49 },
    { ox: 27, oz: 24, r0: 9.5, h: 104, leanX: 0.06, leanZ: 0.04, seed: 61 },
  ];

  for (const p of pillars) {
    const bx = cx + p.ox;
    const bz = cz + p.oz;
    const baseY = 6;

    for (let y = baseY; y <= Math.min(H - 6, baseY + p.h); y++) {
      const t = (y - baseY) / p.h;
      const sx = bx + Math.sin(t * 2.4 + p.seed) * 2.4 + p.leanX * (y - baseY);
      const sz = bz + Math.cos(t * 2.1 + p.seed) * 2.4 + p.leanZ * (y - baseY);
      const flare = t < 0.2 ? Math.pow(1 - t / 0.2, 2) * p.r0 * 0.55 : 0;
      const crown = t > 0.85 ? (t - 0.85) / 0.15 : 0;
      const rad = Math.max(2.0, p.r0 * (1 - t * 0.34) + flare + crown * 3.0);

      const minX = Math.max(0, Math.floor(sx - rad - 3));
      const maxX = Math.min(W - 1, Math.ceil(sx + rad + 3));
      const minZ = Math.max(0, Math.floor(sz - rad - 3));
      const maxZ = Math.min(D - 1, Math.ceil(sz + rad + 3));

      for (let z = minZ; z <= maxZ; z++) {
        for (let x = minX; x <= maxX; x++) {
          const dx = x - sx;
          const dz = z - sz;
          const dist = Math.hypot(dx, dz);
          const ang = Math.atan2(dz, dx);
          const flute = Math.sin(ang * 5 + p.seed) * 0.75 + Math.cos(ang * 3 - t * 4) * 0.55;
          const effR = rad + flute * (t < 0.25 ? 1.4 : 0.7);
          if (dist > effR) continue;

          // Broken jagged crown near top
          if (t > 0.92 && hash2i(x, z, p.seed + 90) > (1 - (t - 0.92) * 8)) continue;

          const resinWave = Math.sin(y * 0.19 + ang * 2.0 + p.seed);
          const isAmberVeil = dist > effR - 2.3 && (resinWave > 0.28 || hash3i(x, y, z, p.seed + 19) > 0.86);
          const isAmberCoreBand = isAmberVeil && resinWave > 0.62 && y > 18 && y < baseY + p.h - 14;

          if (isAmberCoreBand) {
            g.set(x, y, z, paintAmberCore(x, y, z), 'crystal');
          } else if (isAmberVeil) {
            g.set(x, y, z, hash3i(x, y, z, p.seed + 5) > 0.45 ? paintAmberGlow(x, y, z) : paintAmberMid(x, y, z), 'emissive_lamp');
          } else if (dist < effR - 2.5 && t > 0.15 && t < 0.85) {
            g.set(x, y, z, paintBarkDark(x, y, z), 'wood');
          } else {
            const barkVal = hash3i(x, Math.floor(y * 0.5), z, p.seed + 41);
            g.set(x, y, z, barkVal > 0.62 ? paintBarkLight(x, y, z) : (barkVal > 0.28 ? paintBarkMid(x, y, z) : paintBarkDark(x, y, z)), 'wood');
          }
        }
      }
    }

    // Thick petrified root buttresses grounding each pillar
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI * 0.5) + p.seed * 0.37;
      const rx0 = Math.round(bx + Math.cos(a) * p.r0 * 0.6);
      const rz0 = Math.round(bz + Math.sin(a) * p.r0 * 0.6);
      const rx1 = Math.round(bx + Math.cos(a) * (p.r0 * 1.45 + 6));
      const rz1 = Math.round(bz + Math.sin(a) * (p.r0 * 1.45 + 6));
      strand(
        g,
        [
          [rx0, 22, rz0],
          [Math.round((rx0 + rx1) * 0.5), 11, Math.round((rz0 + rz1) * 0.5)],
          [rx1, 5, rz1],
        ],
        k === 0 ? 0xe07b1b : 0x785230,
        2,
        k === 0 ? 'emissive_lamp' : 'mineral'
      );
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
    tags: Object.freeze(['W-DRY', 'deepwell', 'amber_resin_petrified_grove']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
