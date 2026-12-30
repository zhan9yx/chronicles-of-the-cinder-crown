/**
 * @file src/content/packs/wardrobe/v7_child_garments/grm_univ_kid_cotton_nightshirt.js
 * Wave V7-PRESET-03 Slice 3 — Child Soft Nightshirt (cozy mid-thigh hollow shell, +Z front yoke)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_cotton_nightshirt';
export const VOXEL_SIZE = 0.03125;
export const PACK_ID = 'pack_wardrobe_v7_child_garments';
export const CATEGORY = 'garment';
export const SLOT = 'torso';

const DISPLAY_NAME_ZH = '童装软棉居家衫';
const DISPLAY_NAME_EN = 'Child Soft Nightshirt';
const MATERIAL_KEYS = Object.freeze(['fabric']);

export const fitSpec = Object.freeze({
  proportionClass: 'child_mid_thigh',
  cozyCuff: true,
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

function cottonCol(x, y, z, accent = false) {
  if (accent) return rgb(198, 210, 224);
  const fold = Math.sin(x * 0.7 + y * 0.14) * 10;
  const grad = (y / 21) * 10 + (z - 5) * 1.3;
  return rgb(224 + fold + grad, 228 + fold + grad, 232 + fold * 0.9 + grad);
}

function buildGrid() {
  const W = 23, H = 22, D = 13;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 11, cz = 6;

  // Cozy mid-thigh hollow cotton nightshirt (open collar, sleeves & flared bottom hem)
  for (let y = 0; y <= 20; y += 1) {
    const t = y / 20;
    const rx = 6.9 - t * 1.5;
    const rz = 5.0 - t * 1.0;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
        const drape = Math.sin((x - cx) * 0.85) * (1 - t) * 0.08;
        if (d > 1.02 + drape || d < 0.7) continue;

        // Open neck collar scoop at top
        if (y >= 19 && Math.abs(x - cx) <= 2.3) continue;
        if (y >= 17 && z > cz + 1.2 && Math.abs(x - cx) <= 1.8) continue;

        // Open armhole interior where sleeves attach
        if (y >= 14 && y <= 18 && Math.abs(x - cx) >= 4.0 && Math.abs(z - cz) <= 1.6) continue;

        const isTrim = y === 0 || y === 1 || (y === 16 && z >= cz);
        g.set(x, y, z, cottonCol(x, y, z, isTrim), 'fabric');
      }
    }
  }

  // Soft long cozy sleeves with rolled cuffs (Left & Right)
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? 1 : 17;
    const x1 = side < 0 ? 6 : 21;
    for (let x = x0; x <= x1; x += 1) {
      const droop = side < 0 ? Math.floor((6 - x) * 0.45) : Math.floor((x - 16) * 0.45);
      const yCenter = 16 - droop;
      for (let y = yCenter - 2; y <= yCenter + 2; y += 1) {
        for (let z = 4; z <= 8; z += 1) {
          const d = Math.hypot((y - yCenter) / 2.3, (z - cz) / 2.1);
          if (d > 1.06 || d < 0.54) continue;
          const isCuff = (side < 0 && x <= 2) || (side > 0 && x >= 20);
          g.set(x, y, z, cottonCol(x, y, z, isCuff), 'fabric');
        }
      }
    }
  }

  // +1-voxel soft gathered front yoke & buttoned placket on +Z
  for (let x = cx - 3; x <= cx + 3; x += 1) {
    if (g.get(x, 16, 10) !== 0) g.set(x, 16, 11, cottonCol(x, 16, 11, true), 'fabric');
  }
  for (let y = 12; y <= 17; y += 1) {
    const zFront = y >= 16 ? 10 : 10;
    if (g.get(cx, y, zFront) !== 0) {
      g.set(cx, y, zFront + 1, cottonCol(cx, y, zFront + 1, y % 2 === 0), 'fabric');
    }
  }

  // Soft collar rim roll at y=20..21
  for (let z = 3; z <= 9; z += 1) {
    for (let x = cx - 3; x <= cx + 3; x += 1) {
      const d = Math.hypot((x - cx) / 3.4, (z - cz) / 2.8);
      if (d > 1.08 || d < 0.72) continue;
      if (z > cz + 1.2 && Math.abs(x - cx) <= 1.2) continue;
      g.set(x, 21, z, cottonCol(x, 21, z, true), 'fabric');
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
