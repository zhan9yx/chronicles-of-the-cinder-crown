/**
 * @file src/content/packs/garments/common_14_traveler_packs_and_cloaks/com_prp_bedroll_pack_ground.js
 * Wave COMMON-14 Slice 5: Resting Traveler Pack & Bedroll (地面倚靠行囊铺盖)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_prp_bedroll_pack_ground';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';
export const MATERIAL_KEYS = Object.freeze(['fabric', 'fur', 'thatch', 'metal']);

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: '地面倚靠行囊铺盖',
  nameEn: 'Resting Traveler Pack & Bedroll',
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['common_14', 'bedroll', 'pack', 'prop', 'common_everyday']),
  }),
});

function shade(hex, d) {
  const r = Math.max(0, Math.min(255, ((hex >>> 16) & 0xff) + d));
  const g = Math.max(0, Math.min(255, ((hex >>> 8) & 0xff) + Math.round(d * 0.94)));
  const b = Math.max(0, Math.min(255, (hex & 0xff) + Math.round(d * 0.88)));
  return (r << 16) | (g << 8) | b;
}

function downsampleLod1(src, pitch) {
  const dX = Math.max(1, Math.ceil(src.dimX / 2));
  const dY = Math.max(1, Math.ceil(src.dimY / 2));
  const dZ = Math.max(1, Math.ceil(src.dimZ / 2));
  const out = grid(dX, dY, dZ, pitch);
  for (let y = 0; y < dY; y += 1) {
    for (let z = 0; z < dZ; z += 1) {
      for (let x = 0; x < dX; x += 1) {
        let picked = 0;
        let mat = null;
        for (let dy = 0; dy < 2 && !picked; dy += 1) {
          for (let dz = 0; dz < 2 && !picked; dz += 1) {
            for (let dx = 0; dx < 2 && !picked; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
                if (v) {
                  picked = v & 0xffffff;
                  mat = src.materialKeys[(v >>> 24) - 1] || 'fabric';
                }
              }
            }
          }
        }
        if (mat) out.set(x, y, z, picked, mat);
      }
    }
  }
  return out;
}

function buildGrid() {
  const W = 20;
  const H = 14;
  const D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);

  const CANVAS = 0x7c745b;
  const CANVAS_DARK = 0x5c5542;
  const BLANKET_WOOL = 0x8b4e3c;
  const MAT_THATCH = 0xb89c5a;
  const STRAP_FUR = 0x5a3a24;
  const TIN = 0x9aa2aa;

  // 1) Horizontal strapped bedroll cylinder lying on the ground (x=2..17, z=2..7, y=0..5)
  for (let x = 2; x <= 17; x += 1) {
    for (let y = 0; y <= 5; y += 1) {
      for (let z = 2; z <= 7; z += 1) {
        const d = Math.hypot(y - 2.5, z - 4.5);
        if (d > 2.65) continue;
        // Spiral bedroll layers visible at both ends
        const isEnd = x === 2 || x === 17;
        const spiral = isEnd && (d > 1.2 && d < 1.9);
        const mat = spiral ? 'thatch' : 'fabric';
        const base = spiral ? MAT_THATCH : (d > 2.0 ? CANVAS_DARK : BLANKET_WOOL);
        g.set(x, y, z, shade(base, Math.round(Math.sin(x * 0.7) * 6 + (y - 2) * 3)), mat);
      }
    }
  }
  // Proud fur bedroll cinch straps at x=5 and x=14
  for (const sx of [5, 14]) {
    for (let y = 0; y <= 6; y += 1) {
      for (let z = 1; z <= 8; z += 1) {
        const d = Math.hypot(y - 2.5, z - 4.5);
        if (d >= 2.25 && d <= 3.15) {
          g.set(sx, y, z, shade(STRAP_FUR, y * 2 - 4), 'fur');
        }
      }
    }
  }

  // 2) Canvas traveler pack leaning upright against the bedroll (x=5..14, y=0..11, z=7..12)
  for (let y = 0; y <= 11; y += 1) {
    const leanZ = Math.round((y / 11) * -1.4);
    for (let z = 7; z <= 12; z += 1) {
      for (let x = 5; x <= 14; x += 1) {
        const zz = z + leanZ;
        if (zz < 6 || zz > 13) continue;
        // Rounded slumped top & sides
        if (y === 11 && (x === 5 || x === 14 || zz === 12)) continue;
        if ((x === 5 || x === 14) && zz === 12) continue;
        const fold = Math.round(Math.sin(y * 1.4 + x * 0.6) * 8);
        g.set(x, y, zz, shade(y >= 8 ? CANVAS_DARK : CANVAS, fold), 'fabric');
      }
    }
  }

  // Top flap fold & proud fur buckle straps on front (+Z) of pack
  for (let y = 4; y <= 10; y += 1) {
    const fz = 13 + Math.round((y / 11) * -1.4);
    for (const sx of [7, 12]) {
      g.set(sx, y, Math.min(D - 1, fz), shade(STRAP_FUR, (y - 7) * 3), 'fur');
    }
  }
  // Small metal buckles
  g.set(7, 6, 12, shade(TIN, 16), 'metal');
  g.set(12, 6, 12, shade(TIN, 16), 'metal');

  // Front external pouch stepping +1v proud (x=7..12, y=1..4, z=13)
  for (let y = 1; y <= 4; y += 1) {
    for (let x = 7; x <= 12; x += 1) {
      g.set(x, y, 13, shade(CANVAS_DARK, (x - 9.5) * 2 + (y - 2) * 3), 'fabric');
    }
  }

  // 3) Metal tin travel mug clipped to the right side strap (x=15..17, y=4..6, z=8..10)
  g.set(15, 6, 9, shade(STRAP_FUR, 6), 'fur');
  for (let y = 4; y <= 6; y += 1) {
    for (let z = 8; z <= 10; z += 1) {
      for (let x = 15; x <= 17; x += 1) {
        if (y === 6 && x === 16 && z === 9) continue; // open hollow mug top
        const d = Math.hypot(x - 16, z - 9);
        if (d > 1.5) continue;
        g.set(x, y, z, shade(TIN, (y - 5) * 10 + (x - 16) * 6), 'metal');
      }
    }
  }

  g.pruneFloatingVoxels?.();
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
  });
  return { ...handle, grid: g, furnishingMeta };
}

export function buildVisual(opts = {}, ctx = {}) {
  return build(ITEM_ID, opts, ctx);
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const ASSET_ENTRY = Object.freeze({
  ...furnishingMeta,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
});

export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([entry]);
export default entry;
