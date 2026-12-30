/**
 * @file src/content/packs/wardrobe/v7_child_garments/grm_univ_kid_quilted_play_vest.js
 * Wave V7-PRESET-03 Slice 3 — Child Quilted Wool Vest (sleeveless hollow shell, +Z toggles)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_quilted_play_vest';
export const VOXEL_SIZE = 0.03125;
export const PACK_ID = 'pack_wardrobe_v7_child_garments';
export const CATEGORY = 'garment';
export const SLOT = 'outer';

const DISPLAY_NAME_ZH = '童装夹棉小马甲';
const DISPLAY_NAME_EN = 'Child Quilted Wool Vest';
const MATERIAL_KEYS = Object.freeze(['fabric', 'timber']);

export const fitSpec = Object.freeze({
  proportionClass: 'child_short_torso',
  toggleButtons: true,
});

export const allowedAgeCohorts = Object.freeze(['child']);
export const allowedSexes = Object.freeze(['male', 'female', 'unisex']);
export const allowedRaces = Object.freeze(['human']);

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  slot: SLOT,
  hostSlot: SLOT,
  targetStandard: 'teardown_v7_option3',
  fitSpec,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  requiredBones: Object.freeze(['chest', 'spine', 'shoulder_l', 'shoulder_r']),
  bodyMask: Object.freeze(['torso_front', 'torso_back', 'shoulders']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ primary: 0.014, trim: 0.016 }),
});

export const GARMENT_DESCRIPTOR = garmentMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['garment', SLOT, 'v7_preset', 'teardown_v7_option3']),
    mounts: Object.freeze([SLOT]),
  }),
});

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function vestCol(x, y, z, ridge = false) {
  const puff = ridge ? 12 : -4;
  const grad = (y / 14) * 10 + (z - 5) * 1.5;
  return rgb(76 + puff + grad, 108 + puff + grad * 0.9, 86 + puff * 0.8 + grad * 0.7);
}

function toggleCol(x, y, z) {
  const grain = ((x * 3 + y * 5 + z * 2) % 4) * 6;
  return rgb(124 + grain, 84 + grain * 0.8, 48 + grain * 0.6);
}

function buildGrid() {
  const W = 15, H = 15, D = 11;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 7, cz = 5;

  // Sleeveless hollow puffer/quilted wool vest (open neck, open armholes, open waist hem)
  for (let y = 0; y <= 14; y += 1) {
    const rx = y <= 1 ? 5.6 : 6.0;
    const rz = 4.2;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const m = Math.max(Math.abs(dx), Math.abs(dz)) * 0.5 + Math.hypot(dx, dz) * 0.5;
        if (m > 1.02 || m < 0.66) continue;

        // Open armholes on left/right sides (y = 8..12)
        if (y >= 8 && y <= 12 && Math.abs(x - cx) >= 4.2 && Math.abs(z - cz) <= 2.1) continue;

        // Open neck U-scoop on top (+Z front deeper than back)
        if (y >= 13 && Math.abs(x - cx) <= 2.2) continue;
        if (y >= 11 && z > cz + 1.4 && Math.abs(x - cx) <= 1.8) continue;

        // Subtle diamond/rib quilting relief
        const diag = ((x + y) % 4 === 0 || (x - y + 20) % 4 === 0);
        g.set(x, y, z, vestCol(x, y, z, !diag), 'fabric');
      }
    }
  }

  // +1-voxel proud continuous horizontal quilted puffer baffle bands (y = 2..3, 5..6, 8..9)
  // separated by recessed stitch channels at y = 4 and y = 7
  for (let y = 2; y <= 9; y += 1) {
    const isBaffle = y !== 4 && y !== 7;
    if (!isBaffle) continue;
    for (let x = 3; x <= 11; x += 1) {
      if (Math.abs(x - cx) > 1) {
        if (g.get(x, y, 9) !== 0) g.set(x, y, 10, vestCol(x, y, 10, true), 'fabric');
      }
      if (g.get(x, y, 1) !== 0) g.set(x, y, 0, vestCol(x, y, 0, true), 'fabric');
    }
  }

  // Front +Z placket seam & carved timber toggle buttons
  for (let y = 1; y <= 10; y += 1) {
    g.set(cx, y, 9, vestCol(cx, y, 9, true), 'fabric');
  }
  for (const ty of [3, 6, 9]) {
    g.set(cx, ty, 10, toggleCol(cx, ty, 10), 'timber');
    g.set(cx + 1, ty, 10, toggleCol(cx + 1, ty, 10), 'timber');
  }

  // Cozy ribbed waist hem band at y=0
  for (let z = 1; z <= 9; z += 1) {
    for (let x = 2; x <= 12; x += 1) {
      if (g.get(x, 0, z) !== 0) {
        g.set(x, 0, z, vestCol(x, 0, z, false), 'fabric');
      }
    }
  }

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
    garmentMeta,
  });
  return { ...handle, grid: g, garmentMeta };
}

export const buildVisual = build;
export const createInstance = build;

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: CATEGORY,
  slot: SLOT,
  hostSlot: SLOT,
  targetStandard: 'teardown_v7_option3',
  voxelSizeMeters: VOXEL_SIZE,
  fitSpec,
  materialKeys: MATERIAL_KEYS,
  allowedAgeCohorts,
  allowedSexes,
  allowedRaces,
  atomicSpec,
  garmentMeta,
  GARMENT_DESCRIPTOR,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
