/**
 * @file src/content/packs/garments/common_14_traveler_packs_and_cloaks/com_blt_hemp_rope_belt.js
 * COMMON-14 Slice 4: Knotted Coarse Hemp Rope Belt (打结粗麻绳腰带).
 * - Rule #10 & Rule #11: allowedRaces strictly ['human'], hostSlot 'waist_ornament'.
 * - Open hollow oval waist ring with braided thatch twist, bulky 3D reef knot,
 *   hanging frayed rope tails grounded at y = 0, and small iron utility hook.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_blt_hemp_rope_belt';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'garment';

const DISPLAY_NAME_EN = 'Knotted Coarse Hemp Rope Belt';
const DISPLAY_NAME_ZH = '打结粗麻绳腰带';
const HOST_SLOT = 'waist_ornament';
const MATERIAL_KEYS = Object.freeze(['thatch', 'iron']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze(['human']);

export const GARMENT_DESCRIPTOR = Object.freeze({
  id: ITEM_ID,
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  requiredBones: Object.freeze(['pelvis', 'spine']),
  bodyMask: Object.freeze(['waist_hip']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ waist: 0.015, hips: 0.016 }),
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
  requiredBones: Object.freeze(['pelvis', 'spine']),
  bodyMask: Object.freeze(['waist_hip']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ waist: 0.015, hips: 0.016 }),
  materialKeys: MATERIAL_KEYS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'belt', 'rope', 'hemp', 'common_everyday']),
    mounts: Object.freeze(['waist']),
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

function hempShade(x, y, z, twist) {
  const n = Math.sin(x * 1.4 + y * 1.8 + z * 1.3) * 0.5 + 0.5;
  return mixHex(0x7c653c, 0xc9ae75, clamp(twist * 0.55 + n * 0.45, 0, 1));
}

function ironShade(x, y, z) {
  const n = Math.sin(x * 1.8 + y * 1.6 + z * 2.0) * 0.5 + 0.5;
  return mixHex(0x282b2e, 0x565d63, clamp(n * 0.7 + 0.2, 0, 1));
}

function buildGrid() {
  const W = 16;
  const H = 10;
  const D = 12;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));

  const cx = 7.5;
  const cz = 5.5;

  // Open hollow oval braided hemp rope waist ring (y = 6..8)
  for (let y = 6; y <= 8; y++) {
    for (let z = 0; z < D; z++) {
      for (let x = 0; x < W; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const twist = Math.sin(ang * 12.0 + y * 1.45) * 0.5 + 0.5;
        const rIn = Math.hypot(dx / 4.4, dz / 2.7);
        const rOut = Math.hypot(dx / (6.2 + twist * 0.5), dz / (4.4 + twist * 0.4));
        if (rIn >= 1.0 && rOut <= 1.0) {
          if (y === 6 && twist < 0.25) continue;
          g.set(x, y, z, hempShade(x, y, z, twist), 'thatch');
        }
      }
    }
  }

  // Bulky 3D figure-eight reef knot at front-left (x = 4..6, y = 5..9, z = 0..2)
  for (let y = 5; y <= 9; y++) {
    for (let x = 4; x <= 6; x++) {
      for (let z = 0; z <= 2; z++) {
        if ((y === 5 || y === 9) && (x === 4 || x === 6) && z === 0) continue;
        const twist = Math.sin((x + y) * 1.8) * 0.5 + 0.5;
        g.set(x, y, z, hempShade(x, y, z, twist), 'thatch');
      }
    }
  }

  // Twin hanging frayed rope tails from the knot down to y = 0
  for (let y = 0; y <= 5; y++) {
    const twist = Math.sin(y * 1.9) * 0.5 + 0.5;
    g.set(4, y, 0, hempShade(4, y, 0, twist), 'thatch');
    if (y >= 1) g.set(6, y, 0, hempShade(6, y, 0, 1 - twist), 'thatch');
    if (y >= 3) {
      g.set(4, y, 1, hempShade(4, y, 1, twist), 'thatch');
      g.set(6, y, 1, hempShade(6, y, 1, 1 - twist), 'thatch');
    }
  }
  // Frayed loose tail ends
  g.set(3, 0, 0, hempShade(3, 0, 0, 0.7), 'thatch');
  g.set(7, 1, 0, hempShade(7, 1, 0, 0.8), 'thatch');

  // Small iron utility hook hanging from braided cord loop at right hip (x = 13..15, y = 3..7, z = 5..6)
  g.set(14, 7, 5, hempShade(14, 7, 5, 0.8), 'thatch');
  g.set(14, 6, 5, ironShade(14, 6, 5), 'iron');
  g.set(14, 5, 5, ironShade(14, 5, 5), 'iron');
  g.set(14, 4, 5, ironShade(14, 4, 5), 'iron');
  g.set(15, 4, 5, ironShade(15, 4, 5), 'iron');
  g.set(15, 3, 5, ironShade(15, 3, 5), 'iron');
  g.set(14, 3, 5, ironShade(14, 3, 5), 'iron');
  g.set(13, 3, 5, ironShade(13, 3, 5), 'iron');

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
