/**
 * @file src/content/packs/garments/common_14_traveler_packs_and_cloaks/com_clk_weathered_hide_drape.js
 * COMMON-14 Slice 4: Tanned Hide Frontier Shoulder Drape (熟皮边民肩披).
 * - Rule #10 & Rule #11: allowedRaces strictly ['human'].
 * - Asymmetrical tanned fur hide drape with hollow wearer interior cavity,
 *   stitched thatch sinew seam ribs, and forged iron ring + pin clasp.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_clk_weathered_hide_drape';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'garment';

const DISPLAY_NAME_EN = 'Tanned Hide Frontier Shoulder Drape';
const DISPLAY_NAME_ZH = '熟皮边民肩披';
const HOST_SLOT = 'cloak_backpiece';
const MATERIAL_KEYS = Object.freeze(['fur', 'thatch', 'iron']);
const ALLOWED_AGE_COHORTS = Object.freeze(['adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);

export const GARMENT_DESCRIPTOR = Object.freeze({
  id: ITEM_ID,
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  requiredBones: Object.freeze(['chest', 'spine', 'shoulder_l', 'shoulder_r']),
  bodyMask: Object.freeze(['back_upper', 'shoulders']),
  shellOffsetMeters: 0.015,
  clearanceByRegion: Object.freeze({ chest: 0.018, shoulders: 0.016, upper_back: 0.02 }),
});

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  requiredBones: Object.freeze(['chest', 'spine', 'shoulder_l', 'shoulder_r']),
  bodyMask: Object.freeze(['back_upper', 'shoulders']),
  shellOffsetMeters: 0.015,
  clearanceByRegion: Object.freeze({ chest: 0.018, shoulders: 0.016, upper_back: 0.02 }),
  materialKeys: MATERIAL_KEYS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'cloak', 'hide', 'frontier', 'common_everyday']),
    mounts: Object.freeze(['torso']),
  }),
});

export const furnishingMeta = garmentMeta;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mixHex(c0, c1, t) {
  const u = clamp(t, 0, 1);
  const r = Math.round(((c0 >> 16) & 255) * (1 - u) + ((c1 >> 16) & 255) * u);
  const g = Math.round(((c0 >> 8) & 255) * (1 - u) + ((c1 >> 8) & 255) * u);
  const b = Math.round((c0 & 255) * (1 - u) + (c1 & 255) * u);
  return (r << 16) | (g << 8) | b;
}

function downsampleLod1(src, vs) {
  const nx = Math.max(2, Math.ceil(src.dimX / 2));
  const ny = Math.max(2, Math.ceil(src.dimY / 2));
  const nz = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = grid(nx, ny, nz, vs);
  dst.materialKeys = [...src.materialKeys];
  dst._matIndexByKey = new Map(dst.materialKeys.map((k, i) => [k, i + 1]));
  for (let y = 0; y < src.dimY; y += 2) {
    for (let z = 0; z < src.dimZ; z += 2) {
      for (let x = 0; x < src.dimX; x += 2) {
        let pick = 0;
        let pickMat = null;
        for (let dy = 0; dy < 2; dy++) {
          const sy = y + dy; if (sy >= src.dimY) continue;
          for (let dz = 0; dz < 2; dz++) {
            const sz = z + dz; if (sz >= src.dimZ) continue;
            for (let dx = 0; dx < 2; dx++) {
              const sx = x + dx; if (sx >= src.dimX) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1] || MATERIAL_KEYS[0];
              if (!pick || mk === 'iron') {
                pick = v;
                pickMat = mk;
              }
            }
          }
        }
        if (pick) dst.set(x >> 1, y >> 1, z >> 1, pick & 0xffffff, pickMat);
      }
    }
  }
  return dst;
}

function hideShade(x, y, z, fold) {
  const n = Math.sin(x * 0.85 + y * 1.1 + z * 0.7) * 0.5 + 0.5;
  const dark = 0x452d1d;
  const mid = 0x6f4a2f;
  const light = 0x9b6d46;
  let c = mixHex(dark, mid, clamp(0.3 + n * 0.5 + fold * 0.25, 0, 1));
  c = mixHex(c, light, clamp(y / 17 * 0.45 + n * 0.3 - 0.2, 0, 1));
  if (y <= 2) c = mixHex(c, 0x342419, 0.35);
  return c;
}

function sinewShade(x, y, z) {
  const n = Math.sin(x * 1.7 + y * 1.9 + z * 1.5) * 0.5 + 0.5;
  return mixHex(0x9a8252, 0xcab27d, clamp(n, 0, 1));
}

function ironShade(x, y, z) {
  const n = Math.sin(x * 1.8 + y * 1.4 + z * 2.0) * 0.5 + 0.5;
  return mixHex(0x2b2f33, 0x5c6267, clamp(n * 0.75 + 0.15, 0, 1));
}

function buildGrid() {
  const W = 20;
  const H = 18;
  const D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));

  const cx = 9.5;
  const cz = 6.5;

  // Asymmetrical tanned hide shoulder drape (y = 0..16), hollow torso interior
  for (let y = 0; y <= 16; y++) {
    const t = y / 16;
    const rxIn = 4.6 - t * 1.0;
    const rzIn = 3.2 - t * 0.5;
    const rxOut = rxIn + (y >= 11 ? 3.1 : 1.9 + (1 - t) * 1.0);
    const rzOut = rzIn + (y >= 11 ? 2.2 : 1.6 + (1 - t) * 0.8);

    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const fold = Math.sin(ang * 5.0 + y * 0.25) * 0.5 + 0.5;

        // Asymmetrical sweeping hem: longer on left/back (dx <= 0), cut shorter on right
        const minY = dx > 1 ? Math.round((dx - 1) * 0.85) : 0;
        const rough = Math.sin(ang * 9.0) > 0.55 ? 1 : 0;
        if (y < minY + (y === minY ? rough : 0)) continue;

        // Open front torso gap
        const frontOpen = y <= 13 && dz < -1.0 && Math.abs(dx) < (y >= 12 ? 2.0 : 3.4);
        if (frontOpen) continue;

        const rIn = Math.hypot(dx / (rxIn + fold * 0.25), dz / (rzIn + fold * 0.2));
        const rOut = Math.hypot(dx / (rxOut + fold * 0.65), dz / (rzOut + fold * 0.5));
        if (rIn >= 1.0 && rOut <= 1.0) {
          g.set(x, y, z, hideShade(x, y, z, fold), 'fur');
        }
      }
    }
  }

  // Thick raw-hide shoulder mantle fold (y = 13..17) crowning the left shoulder
  for (let y = 13; y <= 17; y++) {
    for (let z = 2; z <= 11; z++) {
      for (let x = 2; x <= 16; x++) {
        const dx = x - cx;
        const dz = z - cz;
        if (y === 17 && dx > 1) continue; // Higher pelt ridge on left shoulder
        const rIn = Math.hypot(dx / 3.8, dz / 2.7);
        const rOut = Math.hypot(dx / 6.7, dz / 4.8);
        if (dz < -1.2 && dx > -1.5 && dx < 2.2) continue;
        if (rIn >= 1.0 && rOut <= 1.0) {
          g.set(x, y, z, hideShade(x, y, z, 0.8), 'fur');
        }
      }
    }
  }

  // Stitched thatch sinew seam ribs running diagonally across the back hide join
  for (let i = 0; i < 12; i++) {
    const sx = 4 + i;
    const sy = 14 - Math.round(i * 0.7);
    for (let z = 9; z < D; z++) {
      if (g.cells[sx + sy * g._strideY + z * g._strideZ]) {
        const outZ = Math.min(D - 1, z + 1);
        g.set(sx, sy, outZ, sinewShade(sx, sy, outZ), 'thatch');
        if (i % 2 === 0 && sy + 1 < H) {
          g.set(sx, sy + 1, outZ, sinewShade(sx, sy + 1, outZ), 'thatch');
        }
        break;
      }
    }
  }

  // Forged iron penannular ring + pin clasp on right-front shoulder (x = 12..14, y = 12..15, z = 2..3)
  for (let y = 12; y <= 14; y++) {
    for (let x = 11; x <= 13; x++) {
      if (y === 13 && x === 12) continue;
      g.set(x, y, 2, ironShade(x, y, 2), 'iron');
    }
  }
  // Diagonal pin piercing the ring
  g.set(11, 15, 2, ironShade(11, 15, 2), 'iron');
  g.set(12, 13, 1, ironShade(12, 13, 1), 'iron');
  g.set(13, 12, 1, ironShade(13, 12, 1), 'iron');
  g.set(11, 14, 3, ironShade(11, 14, 3), 'iron');

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    furnishingMeta,
    garmentMeta,
    GARMENT_DESCRIPTOR,
  });
  return { ...handle, grid: g, garmentMeta, GARMENT_DESCRIPTOR };
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  materialKeys: MATERIAL_KEYS,
  GARMENT_DESCRIPTOR,
  garmentMeta,
  atomicSpec,
  furnishingMeta,
  build,
});

export default entry;
