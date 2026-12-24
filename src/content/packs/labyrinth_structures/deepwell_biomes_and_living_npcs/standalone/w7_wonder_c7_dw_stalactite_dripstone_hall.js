/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/standalone/w7_wonder_c7_dw_stalactite_dripstone_hall.js
 * Wave S2W7B-W11 Seat 2 standalone micro-voxel deepwell wonder:
 * `c7_dw_stalactite_dripstone_hall` (Karst Dripstone Echoing Hall).
 *
 * Tags: W-DRY
 * Ref palette: deepwellBiomesAndCamps.js (`c7_dw_stalactite_dripstone_hall`, floors 67-72).
 * Zero `three` imports, zero top-level eager `build()`/`grid()`, zero static water voxels.
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_stalactite_dripstone_hall';
export const VOXEL_SIZE = 0.05;

const W = 148;
const H = 160;
const D = 144;

export const atmosphereProfile = Object.freeze({
  biome: 'deepwell_karst_dripstone',
  mood: 'echoing_limestone_grotto',
  ambientTint: 0x5c6862,
  keyLightWarmth: 0.45,
  hazeDensity: 0.28,
  dustMotes: true,
  emissiveAccentHex: 0x8be0eb,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'dripstone_hall_inspect',
    role: 'inspect_wonder',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 3.15 }), yaw: 3.1416 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.05, z: 2.25 }), yaw: 3.1416 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.4, z: 3.4 }), yaw: 3.1416 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'dripstone_hall_clue',
      kind: 'clue',
      socket: 'dripstone_hall_inspect',
      at: Object.freeze([0, 1.05, 2.25]),
    }),
  ]),
});

function hash2i(x, z, seed = 149) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function hash3i(x, y, z, seed = 293) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function fbm2(x, z, scale, seed = 61) {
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

  // Palette from deepwellBiomesAndCamps.js `c7_dw_stalactite_dripstone_hall`
  const paintKarstDark = paint('ashlar', 0x5c554a);
  const paintKarstMid = paint('ashlar', 0x787062);
  const paintKarstLight = paint('ashlar', 0x948a79);
  const paintCalcite = paint('plaster', 0xa89b82);
  const paintMoss = paint('thatch', 0x4b6e58);
  const paintPaleCream = paint('plaster', 0xdbe8bd);
  const paintSlate = paint('ashlar', 0x4f5961);
  const paintMineralGlow = paint('glaze', 0x8be0eb);

  // 1. Stepped travertine & karst floor terrace (y = 0..14)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const dx = (x - cx) / 64;
      const dz = (z - cz) / 62;
      const d = Math.hypot(dx, dz);
      const warp = fbm2(x, z, 16, 11) * 0.2 - 0.1;
      if (d + warp > 1.0) continue;

      const stepH = Math.round((1 - d * 0.72) * 10 + fbm2(x, z, 9, 29) * 4);
      const topY = Math.max(3, Math.floor(stepH / 3) * 3);
      for (let y = 0; y <= topY; y++) {
        let col;
        if (y === topY) {
          const n = fbm2(x, z, 7, 53);
          col = n > 0.68 ? paintPaleCream(x, y, z) : (n > 0.54 ? paintMoss(x, y, z) : paintCalcite(x, y, z));
        } else if (y === topY - 1) {
          col = paintKarstLight(x, y, z);
        } else {
          col = hash3i(x, y, z, 41) > 0.5 ? paintKarstMid(x, y, z) : paintKarstDark(x, y, z);
        }
        g.set(x, y, z, col, 'stone');
      }
    }
  }

  // 2. Towering fused karst dripstone columns & fluted stalagmites
  const columns = [
    { ox: -34, oz: -22, r0: 11, h: 136, fused: true, seed: 17 },
    { ox: 36, oz: -26, r0: 10, h: 132, fused: true, seed: 29 },
    { ox: 0, oz: -42, r0: 12, h: 142, fused: true, seed: 43 },
    { ox: -24, oz: 18, r0: 8, h: 78, fused: false, seed: 59 },
    { ox: 26, oz: 16, r0: 7.5, h: 66, fused: false, seed: 71 },
    { ox: 0, oz: 4, r0: 9.5, h: 88, fused: false, seed: 83 },
    { ox: -44, oz: 10, r0: 6.5, h: 52, fused: false, seed: 97 },
    { ox: 44, oz: 8, r0: 6.5, h: 48, fused: false, seed: 107 },
  ];

  for (const c of columns) {
    const bx = cx + c.ox;
    const bz = cz + c.oz;
    const baseY = 6;

    for (let y = baseY; y <= Math.min(H - 8, baseY + c.h); y++) {
      const t = (y - baseY) / c.h;
      const pinch = c.fused ? (0.45 + Math.pow(Math.abs(t - 0.52) * 1.9, 1.5) * 0.65) : Math.max(0.14, 1 - t * 0.88);
      const rad = Math.max(1.5, c.r0 * pinch);
      const minX = Math.max(0, Math.floor(bx - rad - 3));
      const maxX = Math.min(W - 1, Math.ceil(bx + rad + 3));
      const minZ = Math.max(0, Math.floor(bz - rad - 3));
      const maxZ = Math.min(D - 1, Math.ceil(bz + rad + 3));

      for (let z = minZ; z <= maxZ; z++) {
        for (let x = minX; x <= maxX; x++) {
          const dx = x - bx;
          const dz = z - bz;
          const ang = Math.atan2(dz, dx);
          const flute = Math.sin(ang * 7 + c.seed) * 0.65 + Math.sin(y * 0.22 + c.seed) * 0.4;
          const dist = Math.hypot(dx, dz);
          if (dist > rad + flute) continue;

          const dampVein = dist > rad + flute - 1.4 && hash3i(x, Math.floor(y * 0.4), z, c.seed) > 0.85;
          let col;
          let mat = 'stone';
          if (dampVein) {
            col = paintMineralGlow(x, y, z);
            mat = 'crystal';
          } else if (dist > rad - 1.2 && (y < 24 || t > 0.72)) {
            col = paintPaleCream(x, y, z);
          } else if (t < 0.25) {
            col = hash3i(x, y, z, c.seed + 5) > 0.55 ? paintKarstDark(x, y, z) : paintSlate(x, y, z);
          } else {
            col = hash3i(x, y, z, c.seed + 13) > 0.5 ? paintCalcite(x, y, z) : paintKarstLight(x, y, z);
          }
          g.set(x, y, z, col, mat);
        }
      }
    }
  }

  // 3. Vaulted karst limestone cavern ceiling crown capping and bridging all three tall rear columns
  for (let z = Math.max(4, Math.floor(cz - 56)); z <= Math.min(D - 4, Math.ceil(cz - 6)); z++) {
    for (let x = Math.max(4, Math.floor(cx - 50)); x <= Math.min(W - 4, Math.ceil(cx + 52)); x++) {
      const nx = (x - cx) / 50;
      const nz = (z - (cz - 30)) / 24;
      const ellip = nx * nx * 0.88 + nz * nz * 1.05;
      const edgeWarp = (fbm2(x, z, 12, 307) - 0.5) * 0.28;
      if (ellip + edgeWarp > 1.05) continue;

      const archCurve = Math.max(0, 1 - ellip * 0.78);
      const roughTop = (fbm2(x, z, 8, 311) - 0.5) * 7;
      const roughBot = (fbm2(x, z, 7, 317) - 0.5) * 6;
      const crownTop = Math.min(H - 3, Math.round(138 + archCurve * 16 + roughTop));
      const crownBot = Math.max(114, Math.round(126 + archCurve * 10 - (1 - archCurve) * 6 + roughBot));

      for (let y = crownBot; y <= crownTop; y++) {
        const isUnder = y <= crownBot + 1;
        const isUpper = y >= crownTop - 2;
        const n = hash3i(x, y, z, 331);
        const col = isUnder
          ? (n > 0.72 ? paintPaleCream(x, y, z) : paintCalcite(x, y, z))
          : isUpper
            ? (n > 0.5 ? paintKarstDark(x, y, z) : paintSlate(x, y, z))
            : (n > 0.52 ? paintKarstMid(x, y, z) : paintKarstLight(x, y, z));
        g.set(x, y, z, col, 'stone');
      }
    }
  }

  // Heavy limestone buttress ribs linking the tall column tops cleanly into the ceiling crown
  const leftArch = [
    [Math.round(cx - 34), 116, Math.round(cz - 22)],
    [Math.round(cx - 18), 130, Math.round(cz - 34)],
    [Math.round(cx), 136, Math.round(cz - 42)],
  ];
  const rightArch = [
    [Math.round(cx + 36), 114, Math.round(cz - 26)],
    [Math.round(cx + 18), 129, Math.round(cz - 36)],
    [Math.round(cx), 136, Math.round(cz - 42)],
  ];
  const frontRib = [
    [Math.round(cx - 34), 118, Math.round(cz - 22)],
    [Math.round(cx), 134, Math.round(cz - 16)],
    [Math.round(cx + 36), 116, Math.round(cz - 26)],
  ];
  strand(g, leftArch, paintKarstMid, 5.5, 'stone');
  strand(g, rightArch, paintKarstMid, 5.5, 'stone');
  strand(g, frontRib, paintKarstLight, 4.5, 'stone');

  // Natural hanging stalactite icicles anchored into the vaulted ceiling underside
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const ix = Math.round((cx - 38) + t * 76);
    const iz = Math.round((cz - 20) - Math.sin(t * Math.PI) * 20 + (hash2i(i, 7, 349) - 0.5) * 10);
    const topY = Math.round(130 + Math.sin(t * Math.PI) * 8);
    const len = 12 + Math.round(hash2i(ix, iz, 313) * 22);
    for (let dy = 0; dy <= len; dy++) {
      const r = Math.max(0.8, 2.8 * (1 - dy / (len + 2)));
      for (let dz = -3; dz <= 3; dz++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.hypot(dx, dz) <= r) {
            const isTip = dy > len - 3;
            g.set(
              ix + dx,
              topY - dy,
              iz + dz,
              isTip ? paintMineralGlow(ix + dx, topY - dy, iz + dz) : paintCalcite(ix + dx, topY - dy, iz + dz),
              isTip ? 'emissive_lamp' : 'stone'
            );
          }
        }
      }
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
    tags: Object.freeze(['W-DRY', 'deepwell', 'stalactite_dripstone_hall']),
    atomicSpec,
    interactionSockets,
    atmosphereProfile,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export default build;
