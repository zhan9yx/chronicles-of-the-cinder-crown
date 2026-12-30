/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_copperanvil_geom_runner_l.js
 * Wave INT-D01 Slice W3 - Copperanvil Geometric Runner Long (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_copperanvil_geom_runner_l';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '铜砧几何纹长廊毯';
export const displayNameEn = 'Copperanvil Geometric Runner Long';

const MATERIAL_KEYS = Object.freeze(['fabric', 'brass', 'forged_metal']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_rug',
  wallClearanceM: 0.15,
  roomTypes: Object.freeze(['corridor', 'guild_hall', 'manor_hall']),
  cultures: Object.freeze(['ironvein']),
  wealthTiers: Object.freeze([2, 3]),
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
  const weave = ((x + z) % 2 === 0 ? 4 : -4) + Math.sin(z * 0.22 + x * 0.15) * 6;
  return rgb(52 + weave, 56 + weave, 64 + weave);
}

function rustWool(x, y, z) {
  const weave = ((x * 2 + z) % 3 === 0 ? 5 : -4) + Math.cos(z * 0.28) * 7;
  return rgb(162 + weave, 82 + weave * 0.6, 40 + weave * 0.4);
}

function ochreWool(x, y, z) {
  const w = Math.sin(x * 0.5 + z * 0.3) * 8;
  return rgb(184 + w, 134 + w * 0.75, 58 + w * 0.45);
}

function brassColor(x, y, z) {
  const glint = Math.sin(x * 1.1 + z * 0.8 + y * 0.7) * 16;
  return rgb(206 + glint, 162 + glint * 0.85, 74 + glint * 0.5);
}

function forgedColor(x, y, z) {
  const hammer = ((x * 3 + z * 5) % 4) * 4 - 6;
  return rgb(72 + hammer, 76 + hammer, 84 + hammer);
}

function buildGrid() {
  const W = 31, H = 4, D = 91;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 15;
  const zMin = 2, zMax = 88;

  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = 0; x < W; x += 1) {
      g.set(x, 0, z, slateWool(x, 0, z), 'fabric');
    }
  }
  for (let x = 0; x < W; x += 2) {
    for (let z = 0; z < 2; z += 1) g.set(x, 0, z, ochreWool(x, 0, z), 'fabric');
    for (let z = 89; z < D; z += 1) g.set(x, 0, z, ochreWool(x, 0, z), 'fabric');
  }

  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const dx = Math.min(x, W - 1 - x);
      const dz = Math.min(z - zMin, zMax - z);
      const d = Math.min(dx, dz);
      if (d <= 1 || d === 4) {
        g.set(x, 1, z, rustWool(x, 1, z), 'fabric');
      } else if (d === 2 || d === 3) {
        g.set(x, 1, z, ochreWool(x, 1, z), 'fabric');
      } else {
        g.set(x, 1, z, slateWool(x, 1, z), 'fabric');
      }
    }
  }

  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const dx = Math.min(x, W - 1 - x);
      const dz = Math.min(z - zMin, zMax - z);
      const d = Math.min(dx, dz);
      if (d === 1 || (d === 3 && ((x + z) % 2 === 0)) || d === 5) {
        g.set(x, 2, z, d === 5 ? ochreWool(x, 2, z) : rustWool(x, 2, z), 'fabric');
      }
    }
  }

  for (const mz of [18, 36, 54, 72]) {
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const manh = Math.abs(dx) + Math.abs(dz);
        const rad = Math.hypot(dx, dz);
        const x = cx + dx;
        const z = mz + dz;
        if (manh === 7 || manh === 6) {
          g.set(x, 2, z, rustWool(x, 2, z), 'fabric');
        } else if (rad >= 3.2 && rad <= 4.4) {
          const tooth = Math.round((Math.atan2(dz, dx) + Math.PI) * 8 / (2 * Math.PI)) % 2 === 0;
          if (tooth || rad <= 3.9) {
            g.set(x, 2, z, brassColor(x, 2, z), 'brass');
          }
        } else if (rad <= 2.1) {
          g.set(x, 2, z, forgedColor(x, 2, z), 'forged_metal');
          if (rad <= 1.1) g.set(x, 3, z, brassColor(x, 3, z), 'brass');
        }
      }
    }
  }

  const plateZs = [zMin, Math.floor((zMin + zMax) / 2), zMax];
  for (const pz of plateZs) {
    for (const side of [0, 1]) {
      const xStart = side === 0 ? 0 : W - 5;
      const xEnd = side === 0 ? 4 : W - 1;
      for (let z = Math.max(zMin, pz - 1); z <= Math.min(zMax, pz + 1); z += 1) {
        for (let x = xStart; x <= xEnd; x += 1) {
          g.set(x, 2, z, forgedColor(x, 2, z), 'forged_metal');
          if (x === (side === 0 ? 2 : W - 3) && z === pz) {
            g.set(x, 3, z, brassColor(x, 3, z), 'brass');
          }
        }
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
