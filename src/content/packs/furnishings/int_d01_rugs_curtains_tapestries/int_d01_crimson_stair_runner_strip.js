/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_crimson_stair_runner_strip.js
 * Wave INT-D01 Slice W3 - Crimson Gold-Trim Stair Runner with 4 Brass Hold-Down Rods (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_crimson_stair_runner_strip';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '绯红金边楼梯长毯';
export const displayNameEn = 'Crimson Gold-Trim Stair Runner';

const MATERIAL_KEYS = Object.freeze(['fabric', 'silk', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_rug',
  wallClearanceM: 0.05,
  roomTypes: Object.freeze(['corridor', 'manor_hall', 'inn_hall']),
  cultures: Object.freeze(['morningstar']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center', 'floor_hearth_apron']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'rug',
  'kingdom_morningstar',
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

function crimsonWool(x, y, z) {
  const weave = ((x + z) % 2 === 0 ? 4 : -4) + Math.sin(z * 0.25) * 7;
  return rgb(146 + weave, 28 + weave * 0.4, 34 + weave * 0.45);
}

function goldSilk(x, y, z) {
  const sheen = Math.sin(x * 0.5 + z * 0.35) * 12;
  return rgb(218 + sheen, 178 + sheen * 0.85, 78 + sheen * 0.5);
}

function polishedBrass(x, y, z) {
  const glint = Math.sin(x * 1.1 + y * 1.4 + z * 0.8) * 18;
  return rgb(224 + glint, 184 + glint * 0.86, 86 + glint * 0.5);
}

function buildGrid() {
  const W = 27, H = 4, D = 89;
  const g = grid(W, H, D, VOXEL_SIZE);
  const x0 = 2, x1 = 24;
  const zMin = 1, zMax = 87;

  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      g.set(x, 0, z, crimsonWool(x, 0, z), 'fabric');
    }
  }

  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      if (x === x0 + 1 || x === x0 + 2 || x === x1 - 1 || x === x1 - 2) {
        g.set(x, 1, z, goldSilk(x, 1, z), 'silk');
      } else {
        g.set(x, 1, z, crimsonWool(x, 1, z), 'fabric');
      }
    }
  }

  for (let z = zMin + 1; z <= zMax - 1; z += 1) {
    g.set(x0 + 1, 2, z, goldSilk(x0 + 1, 2, z), 'silk');
    g.set(x1 - 1, 2, z, goldSilk(x1 - 1, 2, z), 'silk');
    if (z >= 16 && z <= 72) {
      for (const cz of [24, 44, 64]) {
        const dz = Math.abs(z - cz);
        if (dz <= 5) {
          for (let x = x0 + 4; x <= x1 - 4; x += 1) {
            const ax = Math.abs(x - 13);
            if (ax + dz === 5 && ax <= 5) {
              g.set(x, 2, z, goldSilk(x, 2, z), 'silk');
            }
          }
        }
      }
    }
  }

  for (const rz of [14, 34, 54, 74]) {
    for (const bx of [x0 - 1, x1 + 1]) {
      g.set(bx, 0, rz, polishedBrass(bx, 0, rz), 'brass');
      g.set(bx, 1, rz, polishedBrass(bx, 1, rz), 'brass');
      g.set(bx, 2, rz, polishedBrass(bx, 2, rz), 'brass');
    }
    for (const fx of [0, W - 1]) {
      g.set(fx, 2, rz, polishedBrass(fx, 2, rz), 'brass');
      g.set(fx, 3, rz, polishedBrass(fx, 3, rz), 'brass');
      g.set(fx, 2, rz - 1, polishedBrass(fx, 2, rz - 1), 'brass');
      g.set(fx, 2, rz + 1, polishedBrass(fx, 2, rz + 1), 'brass');
    }
    for (let x = 0; x < W; x += 1) {
      g.set(x, 2, rz, polishedBrass(x, 2, rz), 'brass');
      if (x >= x0 - 1 && x <= x1 + 1) {
        g.set(x, 3, rz, polishedBrass(x, 3, rz), 'brass');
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
