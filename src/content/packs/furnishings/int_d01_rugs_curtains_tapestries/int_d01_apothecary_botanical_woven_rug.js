/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_apothecary_botanical_woven_rug.js
 * Wave INT-D01 Slice W3 - Apothecary Botanical Round Rug (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_apothecary_botanical_woven_rug';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '药师草本织纹圆地毯';
export const displayNameEn = 'Apothecary Botanical Round Rug';

const MATERIAL_KEYS = Object.freeze(['fabric', 'silk']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_rug',
  wallClearanceM: 0.15,
  roomTypes: Object.freeze(['apothecary', 'study', 'cottage']),
  cultures: Object.freeze(['verdant']),
  wealthTiers: Object.freeze([2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center', 'floor_hearth_apron']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'rug',
  'concord_emerald_bough',
  'neutral_mistfen_apothecary_coven',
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

const MAT_PRIORITY = { silk: 2, fabric: 1 };

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function sageWool(x, y, z) {
  const weave = ((x + z) % 2 === 0 ? 4 : -4) + Math.sin(x * 0.3 + z * 0.3) * 6;
  return rgb(118 + weave, 134 + weave, 104 + weave);
}

function madderRoot(x, y, z) {
  const weave = ((x * 2 + z) % 3 === 0 ? 5 : -4);
  return rgb(156 + weave, 74 + weave * 0.6, 62 + weave * 0.5);
}

function chamomileSilk(x, y, z) {
  const sheen = Math.sin(x * 0.45 + z * 0.4) * 12;
  return rgb(222 + sheen, 198 + sheen * 0.88, 118 + sheen * 0.6);
}

function herbFoliage(x, y, z) {
  const leaf = Math.cos(x * 0.6 - z * 0.55) * 14;
  return rgb(66 + leaf * 0.6, 128 + leaf, 72 + leaf * 0.65);
}

function buildGrid() {
  const W = 51, H = 3, D = 51;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 25, cz = 25;
  const R = 22.5;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const dx = x - cx, dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      if (r <= R) {
        g.set(x, 0, z, sageWool(x, 0, z), 'fabric');
      } else if (r <= R + 2.2) {
        const tuft = Math.cos(ang * 24) > 0.35;
        if (tuft) g.set(x, 0, z, chamomileSilk(x, 0, z), 'silk');
      }
    }
  }

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      if (r > R) continue;
      if (r >= R - 2.5) {
        g.set(x, 1, z, madderRoot(x, 1, z), 'fabric');
      } else if (r >= R - 4.2 || (r >= 9.2 && r <= 10.8)) {
        g.set(x, 1, z, chamomileSilk(x, 1, z), 'silk');
      } else {
        g.set(x, 1, z, sageWool(x, 1, z), 'fabric');
      }
    }
  }

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const dx = x - cx, dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      if (r > R - 1) continue;

      if (r >= 13.5 && r <= 17.5) {
        const leafWave = Math.sin(ang * 8) * 1.4;
        if (Math.abs(r - (15.5 + leafWave)) <= 1.2) {
          g.set(x, 2, z, herbFoliage(x, 2, z), 'silk');
        } else if (Math.abs(Math.sin(ang * 8)) > 0.92 && Math.abs(r - 15.5) <= 1.0) {
          g.set(x, 2, z, madderRoot(x, 2, z), 'fabric');
        }
      }

      if (r >= 9.3 && r <= 10.6) {
        g.set(x, 2, z, chamomileSilk(x, 2, z), 'silk');
      }

      const inMortarBowl = dz >= 0 && dz <= 4 && Math.abs(dx) <= 4.5 - dz * 0.45;
      const inMortarFoot = dz === 5 && Math.abs(dx) <= 2;
      const inPestle = dz >= -5 && dz <= 1 && Math.abs(dx - (dz + 2) * 0.7) <= 1.0;
      if (inMortarBowl || inMortarFoot || inPestle) {
        g.set(x, 2, z, inPestle ? chamomileSilk(x, 2, z) : madderRoot(x, 2, z), inPestle ? 'silk' : 'fabric');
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
