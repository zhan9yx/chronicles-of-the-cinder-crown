/**
 * @file src/content/packs/garments/common_14_traveler_packs_and_cloaks/com_clk_patched_linen_cape.js
 * Wave COMMON-14 Slice 3 — Patched Undyed Linen Travel Cape (hollow open wearable shell)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_clk_patched_linen_cape';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'garment';
export const HOST_SLOT = 'cloak_backpiece';

const DISPLAY_NAME_EN = 'Patched Undyed Linen Travel Cape';
const DISPLAY_NAME_ZH = '补丁本白亚麻短斗篷';
const MATERIAL_KEYS = Object.freeze(['fabric', 'timber', 'thatch']);

export const allowedAgeCohorts = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);

const REQUIRED_BONES = Object.freeze(['chest', 'spine', 'shoulder_l', 'shoulder_r']);
const BODY_MASK = Object.freeze(['back_upper', 'shoulders']);
const CLEARANCE_BY_REGION = Object.freeze({ chest: 0.018, shoulders: 0.016, upper_back: 0.02 });

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: REQUIRED_BONES,
  bodyMask: BODY_MASK,
  shellOffsetMeters: 0.015,
  clearanceByRegion: CLEARANCE_BY_REGION,
});

export const GARMENT_DESCRIPTOR = garmentMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', 'cloak', 'cape', 'linen', 'patched', 'common_everyday']),
    mounts: Object.freeze(['cloak_backpiece', 'shoulders']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
});

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function oatLinen(x, y, z) {
  const fold = Math.sin(x * 0.72 + y * 0.15) * 14;
  const weave = ((x + y + z) % 2) * 5 + ((x * 3 + y * 5) % 4) * 2;
  return rgb(206 + fold + weave, 194 + fold * 0.95 + weave * 0.9, 166 + fold * 0.8 + weave * 0.7);
}

function patchCloth(x, y, z, warm = false) {
  const weave = ((x + y + z) % 2) * 7;
  return warm
    ? rgb(146 + weave, 118 + weave * 0.85, 92 + weave * 0.7)
    : rgb(132 + weave, 140 + weave * 0.9, 128 + weave * 0.85);
}

function cordCol(x, y, z) {
  const twist = ((x + y + z) % 3) * 11;
  return rgb(156 + twist, 128 + twist * 0.85, 78 + twist * 0.6);
}

function toggleCol(x, y, z) {
  const g = ((x * 3 + y * 5 + z * 2) % 4) * 6;
  return rgb(104 + g, 72 + g * 0.8, 42 + g * 0.6);
}

function buildGrid() {
  const W = 17, H = 15, D = 11;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 8;

  // Short mid-back hollow draped oat-linen cape (open neck collar + hollow torso interior)
  for (let y = 0; y <= 13; y += 1) {
    const t = y / 13; // 0 = hem, 1 = collar
    const halfW = 7.4 - t * 2.4;
    const zBack = 2.0 + Math.sin((1 - t) * Math.PI * 0.45) * 0.9;
    const rx = halfW;
    const rz = 4.2 - t * 1.4;
    const cz = 5.5 - t * 0.4;

    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const d = Math.hypot(dx, dz);

        // Draped vertical folds on outer back skirt
        const foldOffset = Math.sin((x - cx) * 0.95) * (1 - t) * 0.08;
        const outerD = 1.0 + Math.max(0, foldOffset);
        if (d > outerD) continue;
        // Enforce >= 1.8v radial shell thickness across rear/side cape arc so zero daylight tears open
        const rPx = Math.hypot(x - cx, z - cz);
        const rOuterPx = d > 1e-6 ? (rPx / d) * outerD : rx;
        const isRearSide = z <= cz + 0.4 && y >= 1 && y <= 13;
        if (isRearSide) {
          if (rPx < rOuterPx - 1.8) continue;
        } else if (d < 0.72) {
          continue;
        }

        // Open front chest slit (narrower near collar throat tie)
        const frontOpenHalf = t > 0.82 ? 1.4 : 2.3 + (1 - t) * 1.8;
        if (z > cz + 0.4 && Math.abs(x - cx) < frontOpenHalf) continue;

        // Keep back skirt rounded & lower hem grounded at y=0 across rear arc
        if (y === 0 && z > cz + 0.8) continue;

        // Subtle stepped hem profile
        const hemDip = (y === 0 && Math.abs(x - cx) > 6.5) ? 1 : 0;
        if (hemDip) continue;

        if (isRearSide || z <= zBack + 0.5 || d >= 0.72) {
          g.set(x, y, z, oatLinen(x, y, z), 'fabric');
        }
      }
    }
  }

  // Collar roll stepping +1 voxel proud along neckline
  for (let x = 5; x <= 11; x += 1) {
    g.set(x, 14, 3, oatLinen(x, 14, 3), 'fabric');
    if (x === 5 || x === 11) {
      g.set(x, 14, 4, oatLinen(x, 14, 4), 'fabric');
      g.set(x, 13, 6, cordCol(x, 13, 6), 'thatch');
    }
  }

  // +1-voxel stitched contrast patches on right shoulder & lower-left back
  for (let y = 9; y <= 11; y += 1) {
    for (let x = 10; x <= 12; x += 1) {
      for (let z = 0; z < D; z += 1) {
        if (g.get(x, y, z) !== 0) {
          if (z - 1 >= 0) g.set(x, y, z - 1, patchCloth(x, y, z - 1, true), 'fabric');
          break;
        }
      }
    }
  }
  for (let y = 2; y <= 5; y += 1) {
    for (let x = 4; x <= 6; x += 1) {
      for (let z = 0; z < D; z += 1) {
        if (g.get(x, y, z) !== 0) {
          if (z - 1 >= 0) g.set(x, y, z - 1, patchCloth(x, y, z - 1, false), 'fabric');
          break;
        }
      }
    }
  }

  // Thatch throat cord tie & carved timber toggle button at front collar
  for (let x = 6; x <= 10; x += 1) {
    g.set(x, 12, 8, cordCol(x, 12, 8), 'thatch');
  }
  g.set(6, 12, 7, cordCol(6, 12, 7), 'thatch');
  g.set(10, 12, 7, cordCol(10, 12, 7), 'thatch');
  g.set(8, 12, 9, toggleCol(8, 12, 9), 'timber');
  g.set(7, 11, 8, cordCol(7, 11, 8), 'thatch');
  g.set(9, 11, 8, cordCol(9, 11, 8), 'thatch');

  // Ensure direct collar-to-tie bridge on both sides
  g.set(6, 13, 7, oatLinen(6, 13, 7), 'fabric');
  g.set(10, 13, 7, oatLinen(10, 13, 7), 'fabric');

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(g0, pitch) {
  const W = Math.max(1, Math.ceil(g0.dimX / 2));
  const H = Math.max(1, Math.ceil(g0.dimY / 2));
  const D = Math.max(1, Math.ceil(g0.dimZ / 2));
  const g1 = grid(W, H, D, pitch);
  for (let y = 0; y < H; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        let picked = 0, matKey = null;
        for (let dy = 0; dy < 2 && !picked; dy += 1) {
          for (let dz = 0; dz < 2 && !picked; dz += 1) {
            for (let dx = 0; dx < 2 && !picked; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx < g0.dimX && sy < g0.dimY && sz < g0.dimZ) {
                const v = g0.get(sx, sy, sz);
                if (v !== 0) {
                  picked = v & 0xffffff;
                  matKey = g0.materialKeys[((v >>> 24) & 0xff) - 1] || null;
                }
              }
            }
          }
        }
        if (picked && matKey) g1.set(x, y, z, picked, matKey);
      }
    }
  }
  g1.pruneFloatingVoxels();
  return g1;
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
  });
  return { ...handle, grid: g, furnishingMeta, garmentMeta };
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  hostSlot: HOST_SLOT,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  atomicSpec,
  furnishingMeta,
  garmentMeta,
  GARMENT_DESCRIPTOR,
  build,
});

export default entry;
