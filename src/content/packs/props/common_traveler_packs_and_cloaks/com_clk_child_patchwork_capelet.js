/**
 * @file src/content/packs/garments/common_14_traveler_packs_and_cloaks/com_clk_child_patchwork_capelet.js
 * Wave COMMON-14 Slice 3 — Child Patched Wool Capelet (allowedAgeCohorts: ['child'] ONLY)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_clk_child_patchwork_capelet';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'garment';
export const HOST_SLOT = 'cloak_backpiece';

const DISPLAY_NAME_EN = 'Child Patched Wool Capelet';
const DISPLAY_NAME_ZH = '儿童补丁羊毛小斗篷';
const MATERIAL_KEYS = Object.freeze(['fabric', 'timber', 'thatch']);

export const allowedAgeCohorts = Object.freeze(['child']);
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
    tags: Object.freeze(['garment', 'cloak', 'capelet', 'child', 'patchwork', 'wool', 'common_everyday']),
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

function woolPatch(x, y, z, idx) {
  const tex = ((x * 3 + y * 5 + z * 2) % 4) * 5;
  switch (idx % 4) {
    case 0: return rgb(176 + tex, 92 + tex * 0.6, 62 + tex * 0.5);   // warm rust
    case 1: return rgb(198 + tex, 166 + tex * 0.8, 92 + tex * 0.6);  // honey ochre
    case 2: return rgb(104 + tex, 134 + tex * 0.8, 98 + tex * 0.7);  // sage moss
    default: return rgb(146 + tex, 124 + tex * 0.8, 102 + tex * 0.7); // oat wool
  }
}

function seamCol(x, y, z) {
  const tw = ((x + y + z) % 2) * 14;
  return rgb(192 + tw, 178 + tw, 146 + tw);
}

function toggleCol(x, y, z) {
  const g = ((x * 3 + y * 5) % 4) * 6;
  return rgb(106 + g, 72 + g * 0.75, 42 + g * 0.55);
}

function buildGrid() {
  // Compact child-proportioned hollow shoulder capelet
  const W = 13, H = 9, D = 9;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 6, cz = 4;

  for (let y = 0; y <= 7; y += 1) {
    const t = y / 7;
    const rx = 5.9 - t * 2.1;
    const rz = 3.9 - t * 1.3;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
        if (d > 1.04 || d < 0.68) continue;
        // Open front chest slit
        if (z > cz + 0.5 && Math.abs(x - cx) < 1.3 + (1 - t) * 1.2) continue;
        const patchIdx = Math.floor((x + 1) / 3) + Math.floor(y / 3) * 2;
        g.set(x, y, z, woolPatch(x, y, z, patchIdx), 'fabric');
      }
    }
  }

  // Cheerful rolled collar ring at y=8
  for (let z = 2; z <= 6; z += 1) {
    for (let x = 3; x <= 9; x += 1) {
      const d = Math.hypot((x - cx) * 0.9, z - cz);
      if (d >= 1.9 && d <= 2.95) {
        g.set(x, 8, z, woolPatch(x, 8, z, 1), 'fabric');
      }
    }
  }

  // +1-voxel raised patchwork seam ridges on the back
  for (let y = 1; y <= 5; y += 1) {
    for (let x = 3; x <= 9; x += 1) {
      if (y === 3 || x === 6) {
        for (let z = 0; z < D; z += 1) {
          if (g.get(x, y, z) !== 0) {
            if (z - 1 >= 0) g.set(x, y, z - 1, seamCol(x, y, z - 1), 'thatch');
            break;
          }
        }
      }
    }
  }

  // Carved timber toggle button & loop closure at front collar
  g.set(5, 7, 6, seamCol(5, 7, 6), 'thatch');
  g.set(7, 7, 6, seamCol(7, 7, 6), 'thatch');
  g.set(6, 7, 7, toggleCol(6, 7, 7), 'timber');
  g.set(5, 7, 7, seamCol(5, 7, 7), 'thatch');
  g.set(7, 7, 7, seamCol(7, 7, 7), 'thatch');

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
