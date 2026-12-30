/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_copperanvil_geom_runner_s.js
 * Wave INT-D01 Slice W3 - Copperanvil Geometric Runner Short (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_copperanvil_geom_runner_s';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '铜砧几何纹窄廊毯';
export const displayNameEn = 'Copperanvil Geometric Runner Short';

const MATERIAL_KEYS = Object.freeze(['fabric', 'brass', 'forged_metal']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_rug',
  wallClearanceM: 0.1,
  roomTypes: Object.freeze(['corridor', 'smithy_office', 'tavern']),
  cultures: Object.freeze(['ironvein']),
  wealthTiers: Object.freeze([2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center', 'floor_hearth_apron']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'rug',
  'commonwealth_copperanvil',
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

const MAT_PRIORITY = { brass: 3, forged_metal: 2, fabric: 1 };

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function slateWool(x, y, z) {
  const weave = ((x + z) % 2 === 0 ? 4 : -4) + Math.sin(z * 0.25) * 6;
  return rgb(58 + weave, 62 + weave, 68 + weave);
}

function rustOchreWool(x, y, z) {
  const weave = ((x * 2 + z) % 3 === 0 ? 5 : -4) + Math.sin(x * 0.4 + z * 0.3) * 7;
  return rgb(154 + weave, 78 + weave * 0.65, 42 + weave * 0.45);
}

function brassColor(x, y, z) {
  const glint = Math.sin(x * 1.1 + z * 0.9 + y * 0.7) * 16;
  return rgb(198 + glint, 156 + glint * 0.85, 72 + glint * 0.5);
}

function forgedColor(x, y, z) {
  const hammer = ((x * 3 + z * 5) % 4) * 4 - 6;
  return rgb(76 + hammer, 80 + hammer, 86 + hammer);
}

function isFretBorder(x, z, x0, x1, z0, z1) {
  const dx = Math.min(x - x0, x1 - x);
  const dz = Math.min(z - z0, z1 - z);
  const d = Math.min(dx, dz);
  if (d === 1) return true;
  if (d === 2 && ((x + z) % 4 !== 0)) return true;
  if (d === 3 && ((x % 4 === 0) || (z % 4 === 0))) return true;
  return false;
}

function buildGrid() {
  const W = 27, H = 3, D = 64;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 13, cz = 31;
  const zMin = 2, zMax = 61;

  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = 0; x < W; x += 1) {
      g.set(x, 0, z, slateWool(x, 0, z), 'fabric');
    }
  }
  for (let x = 0; x < W; x += 2) {
    for (let z = 0; z < 2; z += 1) g.set(x, 0, z, rustOchreWool(x, 0, z), 'fabric');
    for (let z = 62; z < D; z += 1) g.set(x, 0, z, rustOchreWool(x, 0, z), 'fabric');
  }

  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const edge = x <= 1 || x >= W - 2 || z <= zMin + 1 || z >= zMax - 1;
      const bandZ = Math.abs(((z - cz + 36) % 18) - 9);
      const diam = Math.abs(x - cx) + bandZ;
      if (edge || diam <= 4) {
        g.set(x, 1, z, rustOchreWool(x, 1, z), 'fabric');
      } else {
        g.set(x, 1, z, slateWool(x, 1, z), 'fabric');
      }
    }
  }

  for (let z = zMin + 2; z <= zMax - 2; z += 1) {
    for (let x = 0; x < W; x += 1) {
      if (isFretBorder(x, z, 0, W - 1, zMin + 2, zMax - 2)) {
        g.set(x, 2, z, rustOchreWool(x, 2, z), 'fabric');
      } else {
        const localZ = ((z - zMin - 6 + 180) % 14) - 7;
        const ax = Math.abs(x - cx);
        if (Math.abs(ax + Math.abs(localZ) - 5) <= 0.5 && ax <= 5 && z > zMin + 5 && z < zMax - 5) {
          g.set(x, 2, z, rustOchreWool(x, 2, z), 'fabric');
        }
        if (ax <= 1 && Math.abs(localZ) <= 1 && z > zMin + 8 && z < zMax - 8) {
          g.set(x, 2, z, brassColor(x, 2, z), 'brass');
        }
      }
    }
  }

  for (const ez of [zMin, zMin + 1, zMax - 1, zMax]) {
    for (let x = 0; x < W; x += 1) {
      const isRivet = (x % 4 === 2);
      if (isRivet) {
        g.set(x, 2, ez, brassColor(x, 2, ez), 'brass');
      } else {
        g.set(x, 2, ez, forgedColor(x, 2, ez), 'forged_metal');
      }
      g.set(x, 1, ez, forgedColor(x, 1, ez), 'forged_metal');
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
