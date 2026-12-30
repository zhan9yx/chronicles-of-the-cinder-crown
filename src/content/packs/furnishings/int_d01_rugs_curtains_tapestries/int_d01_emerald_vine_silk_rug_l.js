/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_emerald_vine_silk_rug_l.js
 * Wave INT-D01 Slice W3 - Emerald Vine Silk Rug Grand (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_emerald_vine_silk_rug_l';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '翡翠藤纹丝绸大厅毯';
export const displayNameEn = 'Emerald Vine Silk Rug Grand';

const MATERIAL_KEYS = Object.freeze(['silk', 'fabric', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_rug',
  wallClearanceM: 0.25,
  roomTypes: Object.freeze(['sanctuary', 'manor_hall', 'library']),
  cultures: Object.freeze(['verdant']),
  wealthTiers: Object.freeze([3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center', 'floor_hearth_apron']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'rug',
  'concord_emerald_bough',
  'floor',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d01_rugs_curtains_tapestries',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'decoration',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

const MAT_PRIORITY = { brass: 3, silk: 2, fabric: 1 };

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function emeraldDeepSilk(x, y, z, cx, cz) {
  const sheen = Math.sin((x - cx) * 0.14 + (z - cz) * 0.18) * 10 + y * 5;
  return rgb(30 + sheen * 0.5, 108 + sheen, 74 + sheen * 0.7);
}

function silverGoldSilk(x, y, z) {
  const glint = Math.sin(x * 0.35 + z * 0.35) * 12;
  return rgb(222 + glint, 208 + glint * 0.9, 158 + glint * 0.75);
}

function forestBacking(x, y, z) {
  const w = ((x + z) % 2 === 0 ? 4 : -4);
  return rgb(26 + w, 66 + w, 48 + w);
}

function brassDewdrop(x, y, z) {
  const g = Math.sin(x + z + y) * 14;
  return rgb(212 + g, 174 + g * 0.85, 86 + g * 0.5);
}

function insideRoundedRect(x, z, x0, x1, z0, z1, r) {
  const cx = Math.max(x0 + r, Math.min(x1 - r, x));
  const cz = Math.max(z0 + r, Math.min(z1 - r, z));
  return Math.hypot(x - cx, z - cz) <= r;
}

function buildGrid() {
  const W = 85, H = 4, D = 59;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 42, cz = 29;
  const x0 = 2, x1 = 82, z0 = 0, z1 = 58;

  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      if (!insideRoundedRect(x, z, x0, x1, z0, z1, 8)) continue;
      g.set(x, 0, z, forestBacking(x, 0, z), 'fabric');
    }
  }
  for (let z = z0 + 8; z <= z1 - 8; z += 2) {
    for (let d = 1; d <= 2; d += 1) {
      g.set(x0 - d, 0, z, silverGoldSilk(x0 - d, 0, z), 'silk');
      g.set(x1 + d, 0, z, silverGoldSilk(x1 + d, 0, z), 'silk');
    }
  }

  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      if (!insideRoundedRect(x, z, x0, x1, z0, z1, 8)) continue;
      const inOuter = insideRoundedRect(x, z, x0 + 3, x1 - 3, z0 + 3, z1 - 3, 6.5);
      const inInner = insideRoundedRect(x, z, x0 + 6, x1 - 6, z0 + 6, z1 - 6, 5.5);
      if (!inOuter || (!inInner && (x + z) % 3 !== 0)) {
        g.set(x, 1, z, silverGoldSilk(x, 1, z), 'silk');
      } else {
        g.set(x, 1, z, emeraldDeepSilk(x, 1, z, cx, cz), 'silk');
      }
    }
  }

  for (let z = z0 + 2; z <= z1 - 2; z += 1) {
    for (let x = x0 + 2; x <= x1 - 2; x += 1) {
      if (!insideRoundedRect(x, z, x0 + 2, x1 - 2, z0 + 2, z1 - 2, 7)) continue;
      const onOuter = !insideRoundedRect(x, z, x0 + 4, x1 - 4, z0 + 4, z1 - 4, 6);
      if (onOuter && Math.sin(x * 0.32 - z * 0.32) > 0.2) {
        g.set(x, 2, z, silverGoldSilk(x, 2, z), 'silk');
      }
      const dx = x - cx, dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const starR = 13 + Math.cos(ang * 12) * 3.8;
      if (r <= starR && r >= starR - 1.6) {
        g.set(x, 2, z, silverGoldSilk(x, 2, z), 'silk');
      } else if (r <= 6.2 && r >= 4.4) {
        g.set(x, 2, z, emeraldDeepSilk(x, 2, z, cx, cz), 'silk');
      } else if (r <= 2.5) {
        g.set(x, 2, z, brassDewdrop(x, 2, z), 'brass');
        if (r <= 1.2) g.set(x, 3, z, brassDewdrop(x, 3, z), 'brass');
      }
      if (Math.abs(dx) >= 16 && Math.abs(dx) <= 32) {
        const vineY = Math.sin(Math.abs(dx) * 0.28) * 9;
        if (Math.abs(Math.abs(dz) - Math.abs(vineY) - 4) < 0.8) {
          g.set(x, 2, z, silverGoldSilk(x, 2, z), 'silk');
        }
      }
    }
  }

  for (const [bx, bz] of [[x0 + 6, z0 + 6], [x1 - 6, z0 + 6], [x0 + 6, z1 - 6], [x1 - 6, z1 - 6]]) {
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= 1) {
          g.set(bx + dx, 2, bz + dz, brassDewdrop(bx + dx, 2, bz + dz), 'brass');
        }
      }
    }
    g.set(bx, 3, bz, brassDewdrop(bx, 3, bz), 'brass');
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
        let bestPri = -1, bestCol = 0, bestMat = null;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx < g0.dimX && sy < g0.dimY && sz < g0.dimZ) {
                const v = g0.get(sx, sy, sz);
                if (v !== 0) {
                  const mk = g0.materialKeys[((v >>> 24) & 0xff) - 1] || null;
                  const pri = MAT_PRIORITY[mk] || 0;
                  if (pri > bestPri) {
                    bestPri = pri;
                    bestCol = v & 0xffffff;
                    bestMat = mk;
                  }
                }
              }
            }
          }
        }
        if (bestMat) g1.set(x, y, z, bestCol, bestMat);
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
  });
  return { ...handle, grid: g, furnishingMeta };
}

export const buildVisual = build;
export const createInstance = build;

export const entry = Object.freeze({
  ...furnishingMeta,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
