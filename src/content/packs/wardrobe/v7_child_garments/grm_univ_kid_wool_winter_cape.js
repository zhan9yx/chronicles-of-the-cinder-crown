/**
 * @file src/content/packs/wardrobe/v7_child_garments/grm_univ_kid_wool_winter_cape.js
 * Wave V7-PRESET-03 Slice 3 — Child Warm Wool Capelet (hollow draped wearable shell, +Z front)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_kid_wool_winter_cape';
export const VOXEL_SIZE = 0.03125;
export const PACK_ID = 'pack_wardrobe_v7_child_garments';
export const CATEGORY = 'garment';
export const SLOT = 'cloak';

const DISPLAY_NAME_ZH = '童装暖绒小斗篷';
const DISPLAY_NAME_EN = 'Child Warm Wool Capelet';
const MATERIAL_KEYS = Object.freeze(['fabric', 'fur']);

export const fitSpec = Object.freeze({
  proportionClass: 'child_short_cape',
  furTrimCollar: true,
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
  bodyMask: Object.freeze(['shoulders', 'upper_back']),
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

function woolCol(x, y, z, cx) {
  const fold = Math.sin((x - cx) * 0.72 + y * 0.08) * 14;
  const shade = (y / 16) * 12 + (z - 7) * 1.4;
  return rgb(146 + fold + shade, 52 + fold * 0.5 + shade * 0.6, 56 + fold * 0.4 + shade * 0.55);
}

function shearlingCol(x, y, z) {
  const puff = Math.sin(x * 1.3 + z * 1.1 + y * 0.9) * 12 + ((x + y + z) % 3) * 4;
  return rgb(224 + puff, 214 + puff * 0.95, 198 + puff * 0.85);
}

function buildGrid() {
  const W = 21, H = 17, D = 15;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 10, cz = 7;

  // Hollow bell-draped child winter capelet (+Z front slit, open collar & hollow interior)
  for (let y = 0; y <= 14; y += 1) {
    const t = y / 14;
    const rx = 9.2 - t * 4.2;
    const rz = 6.2 - t * 2.4;
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
        const wave = Math.sin((x - cx) * 0.85) * (1 - t) * 0.09;
        if (d > 1.0 + wave || d < 0.72) continue;

        // Open +Z front slit (narrower at collar clasp)
        const slitHalf = t > 0.78 ? 1.2 : 1.9 + (1 - t) * 2.0;
        if (z > cz + 0.3 && Math.abs(x - cx) < slitHalf) continue;

        // Plush fur hem trim around y=0..1
        if (y <= 1) {
          g.set(x, y, z, shearlingCol(x, y, z), 'fur');
        } else {
          g.set(x, y, z, woolCol(x, y, z, cx), 'fabric');
        }
      }
    }
  }

  // +1-voxel proud plush shearling collar ring at y=14..16 (open neck cavity)
  for (let y = 14; y <= 16; y += 1) {
    const rOut = y === 15 ? 5.6 : 5.0;
    const rIn = 3.2;
    for (let z = 2; z <= 12; z += 1) {
      for (let x = 4; x <= 16; x += 1) {
        const d = Math.hypot((x - cx) * 0.92, z - cz);
        if (d > rOut || d < rIn) continue;
        if (z > cz + 1.0 && Math.abs(x - cx) < 1.1) continue;
        g.set(x, y, z, shearlingCol(x, y, z), 'fur');
      }
    }
  }

  // +1-voxel proud fur front placket trim strips along +Z slit
  for (let y = 2; y <= 13; y += 1) {
    const t = y / 14;
    const rz = 6.2 - t * 2.4;
    const edgeZ = Math.min(D - 1, Math.round(cz + rz * 0.85));
    const slitHalf = t > 0.78 ? 1.2 : 1.9 + (1 - t) * 2.0;
    for (const sign of [-1, 1]) {
      const ex = Math.round(cx + sign * (slitHalf + 0.8));
      if (ex >= 0 && ex < W) {
        g.set(ex, y, edgeZ, shearlingCol(ex, y, edgeZ), 'fur');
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
