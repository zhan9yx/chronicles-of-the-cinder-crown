/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_greyharbor_compass_carpet_m.js
 * Wave INT-D01 Slice W3 - Greyharbor Compass Wool Carpet (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_greyharbor_compass_carpet_m';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '灰港罗盘纹羊毛毯';
export const displayNameEn = 'Greyharbor Compass Wool Carpet';

const MATERIAL_KEYS = Object.freeze(['fabric', 'silk', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_rug',
  wallClearanceM: 0.2,
  roomTypes: Object.freeze(['captain_cabin', 'guild_hall', 'parlor']),
  cultures: Object.freeze(['freeport']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center', 'floor_hearth_apron']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'rug',
  'kingdom_greyharbor_south',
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

function seaNavyWool(x, y, z) {
  const weave = ((x + z) % 2 === 0 ? 4 : -4) + Math.sin(x * 0.25 + z * 0.2) * 5;
  return rgb(26 + weave, 44 + weave, 76 + weave);
}

function creamWool(x, y, z) {
  const weave = ((x + z) % 2 === 0 ? 3 : -3) + Math.cos(x * 0.3) * 5;
  return rgb(214 + weave, 204 + weave * 0.92, 182 + weave * 0.8);
}

function compassSilk(x, y, z) {
  const sheen = Math.sin(x * 0.5 + z * 0.5) * 12;
  return rgb(228 + sheen, 218 + sheen * 0.94, 188 + sheen * 0.82);
}

function brassRose(x, y, z) {
  const glint = Math.sin(x * 1.1 + z * 0.9 + y * 0.7) * 16;
  return rgb(212 + glint, 168 + glint * 0.85, 74 + glint * 0.5);
}

function buildGrid() {
  const W = 59, H = 3, D = 47;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 29, cz = 23;
  const x0 = 2, x1 = 56, z0 = 0, z1 = 46;

  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      g.set(x, 0, z, seaNavyWool(x, 0, z), 'fabric');
    }
  }
  for (let z = z0 + 1; z <= z1 - 1; z += 2) {
    for (let d = 1; d <= 2; d += 1) {
      g.set(x0 - d, 0, z, creamWool(x0 - d, 0, z), 'fabric');
      g.set(x1 + d, 0, z, creamWool(x1 + d, 0, z), 'fabric');
    }
  }

  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const dx = Math.min(x - x0, x1 - x);
      const dz = Math.min(z - z0, z1 - z);
      const d = Math.min(dx, dz);
      if (d === 2 || d === 3) {
        g.set(x, 1, z, creamWool(x, 1, z), 'fabric');
      } else {
        g.set(x, 1, z, seaNavyWool(x, 1, z), 'fabric');
      }
    }
  }

  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const dx = Math.min(x - x0, x1 - x);
      const dz = Math.min(z - z0, z1 - z);
      const d = Math.min(dx, dz);
      if ((d === 2 || d === 3) && ((x + z) % 3 !== 0)) {
        g.set(x, 2, z, compassSilk(x, 2, z), 'silk');
      }
      const rx = x - cx, rz = z - cz;
      const r = Math.hypot(rx, rz);
      const ang = Math.atan2(rz, rx);

      if (r >= 13.4 && r <= 14.8) {
        g.set(x, 2, z, (Math.round(ang * 8 / Math.PI) % 2 === 0) ? brassRose(x, 2, z) : compassSilk(x, 2, z),
          (Math.round(ang * 8 / Math.PI) % 2 === 0) ? 'brass' : 'silk');
      }
      const cardinal = Math.max(Math.abs(Math.cos(ang)), Math.abs(Math.sin(ang)));
      const cardR = 13.5 * Math.pow(cardinal, 9);
      const inter = Math.max(Math.abs(Math.cos(ang - Math.PI / 4)), Math.abs(Math.sin(ang - Math.PI / 4)));
      const interR = 9.5 * Math.pow(inter, 10);
      if (r <= cardR && r >= 1.8) {
        g.set(x, 2, z, (rx * rz >= 0) ? brassRose(x, 2, z) : compassSilk(x, 2, z), (rx * rz >= 0) ? 'brass' : 'silk');
      } else if (r <= interR && r >= 1.8) {
        g.set(x, 2, z, compassSilk(x, 2, z), 'silk');
      } else if (r < 2.2) {
        g.set(x, 2, z, brassRose(x, 2, z), 'brass');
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
