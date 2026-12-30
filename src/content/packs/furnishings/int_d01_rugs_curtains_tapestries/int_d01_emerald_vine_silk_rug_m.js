/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_emerald_vine_silk_rug_m.js
 * Wave INT-D01 Slice W3 - Emerald Vine Silk Rug Medium (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_emerald_vine_silk_rug_m';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '翡翠藤纹丝绸地毯中号';
export const displayNameEn = 'Emerald Vine Silk Rug Medium';

const MATERIAL_KEYS = Object.freeze(['silk', 'fabric']);

export const interiorPlacement = Object.freeze({
  mountType: 'floor_rug',
  wallClearanceM: 0.2,
  roomTypes: Object.freeze(['parlor', 'study', 'sanctuary']),
  cultures: Object.freeze(['verdant']),
  wealthTiers: Object.freeze([2, 3]),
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

const MAT_PRIORITY = { silk: 2, fabric: 1 };

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function emeraldSilk(x, y, z, cx, cz) {
  const sheen = Math.sin((x - cx) * 0.2 + (z - cz) * 0.25) * 10 + (y === 2 ? 12 : 0);
  return rgb(38 + sheen * 0.55, 118 + sheen, 82 + sheen * 0.72);
}

function pearlGoldSilk(x, y, z) {
  const sheen = Math.cos(x * 0.45 + z * 0.35) * 10;
  return rgb(214 + sheen, 198 + sheen * 0.9, 146 + sheen * 0.7);
}

function mossBacking(x, y, z) {
  const weave = ((x + z) % 2 === 0 ? 4 : -4) + Math.sin(x * 0.3 + z * 0.3) * 5;
  return rgb(32 + weave, 78 + weave, 56 + weave);
}

function insideRoundedRect(x, z, x0, x1, z0, z1, r) {
  const cx = Math.max(x0 + r, Math.min(x1 - r, x));
  const cz = Math.max(z0 + r, Math.min(z1 - r, z));
  return Math.hypot(x - cx, z - cz) <= r;
}

function buildGrid() {
  const W = 59, H = 3, D = 43;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 29, cz = 21;
  const x0 = 2, x1 = 56, z0 = 0, z1 = 42;

  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      if (!insideRoundedRect(x, z, x0, x1, z0, z1, 6)) continue;
      g.set(x, 0, z, mossBacking(x, 0, z), 'fabric');
    }
  }
  for (let z = z0 + 6; z <= z1 - 6; z += 2) {
    const len = (z % 4 === 0) ? 2 : 1;
    for (let d = 1; d <= len; d += 1) {
      g.set(x0 - d, 0, z, pearlGoldSilk(x0 - d, 0, z), 'silk');
      g.set(x1 + d, 0, z, pearlGoldSilk(x1 + d, 0, z), 'silk');
    }
  }

  for (let z = z0; z <= z1; z += 1) {
    for (let x = x0; x <= x1; x += 1) {
      if (!insideRoundedRect(x, z, x0, x1, z0, z1, 6)) continue;
      const inInner = insideRoundedRect(x, z, x0 + 3, x1 - 3, z0 + 3, z1 - 3, 5);
      if (!inInner) {
        g.set(x, 1, z, pearlGoldSilk(x, 1, z), 'silk');
      } else {
        g.set(x, 1, z, emeraldSilk(x, 1, z, cx, cz), 'silk');
      }
    }
  }

  for (let z = z0 + 1; z <= z1 - 1; z += 1) {
    for (let x = x0 + 1; x <= x1 - 1; x += 1) {
      if (!insideRoundedRect(x, z, x0 + 1, x1 - 1, z0 + 1, z1 - 1, 5.5)) continue;
      const onRim = !insideRoundedRect(x, z, x0 + 2, x1 - 2, z0 + 2, z1 - 2, 5);
      const scrollWave = Math.sin(x * 0.42 + z * 0.42) > 0.35;
      if (onRim && scrollWave) {
        g.set(x, 2, z, pearlGoldSilk(x, 2, z), 'silk');
      }
      const dx = x - cx, dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const petal = 8.5 + Math.cos(ang * 8) * 3.0;
      if (r <= petal && r >= petal - 1.5) {
        g.set(x, 2, z, pearlGoldSilk(x, 2, z), 'silk');
      } else if (r < 3.6) {
        g.set(x, 2, z, emeraldSilk(x, 2, z, cx, cz), 'silk');
      } else if (Math.abs(r - 5.2) < 0.7 && Math.abs(Math.sin(ang * 4)) > 0.6) {
        g.set(x, 2, z, pearlGoldSilk(x, 2, z), 'silk');
      }
      const cdx = Math.min(x - x0, x1 - x);
      const cdz = Math.min(z - z0, z1 - z);
      if (cdx >= 4 && cdx <= 12 && cdz >= 4 && cdz <= 12 && Math.abs(cdx - cdz) <= 0.8) {
        g.set(x, 2, z, pearlGoldSilk(x, 2, z), 'silk');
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
