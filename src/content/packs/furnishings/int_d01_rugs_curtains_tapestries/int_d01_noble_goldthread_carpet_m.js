/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_noble_goldthread_carpet_m.js
 * Wave INT-D01 — Noble Gold-Thread Carpet Medium (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_noble_goldthread_carpet_m';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '贵族金线锦毯中号';
const DISPLAY_NAME_EN = 'Noble Gold-Thread Carpet Medium';
const MATERIAL_KEYS = Object.freeze(['silk', 'fabric', 'brass']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'rug',
  'kingdom_morningstar',
  'floor',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'floor_rug',
  wallClearanceM: 0.2,
  roomTypes: Object.freeze(['parlor', 'manor_hall', 'study']),
  cultures: Object.freeze(['morningstar']),
  wealthTiers: Object.freeze([3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['floor_center', 'floor_hearth_apron']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: WORLD_TAGS,
    mounts: Object.freeze(['floor_rug']),
  }),
});

function rgb(r, g, b) {
  const rr = Math.max(0, Math.min(255, Math.round(r)));
  const gg = Math.max(0, Math.min(255, Math.round(g)));
  const bb = Math.max(0, Math.min(255, Math.round(b)));
  return (rr << 16) | (gg << 8) | bb;
}

function downsampleLod1(src) {
  const dx = Math.ceil(src.dimX / 2);
  const dy = Math.ceil(src.dimY / 2);
  const dz = Math.ceil(src.dimZ / 2);
  const out = grid(dx, dy, dz, src.voxelSizeMeters * 2);
  for (let y = 0; y < dy; y += 1) {
    for (let z = 0; z < dz; z += 1) {
      for (let x = 0; x < dx; x += 1) {
        let best = 0;
        let bestMat = null;
        let bestW = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          for (let oz = 0; oz < 2; oz += 1) {
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = x * 2 + ox;
              const sy = y * 2 + oy;
              const sz = z * 2 + oz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1];
              const w = mk === 'brass' ? 4 : (mk === 'silk' ? 2 : 1);
              if (w > bestW) {
                bestW = w;
                best = v & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestMat) out.set(x, y, z, best, bestMat);
      }
    }
  }
  return out;
}

function buildGrid() {
  // 62 x 3 x 42 @ 0.03125m -> 1.9375m x 0.0938m x 1.3125m
  const W = 62;
  const H = 3;
  const D = 42;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = (W - 1) / 2;
  const cz = (D - 1) / 2;
  const bodyMinX = 3;
  const bodyMaxX = W - 4;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const n = Math.sin(x * 0.37 + z * 0.29) * 5;
      const weave = ((x ^ z) & 1) === 0 ? 4 : -4;
      const inFringe = x < bodyMinX || x > bodyMaxX;

      if (inFringe) {
        if (z >= 2 && z <= D - 3 && z % 2 === 1) {
          g.set(x, 0, z, rgb(214 + n, 180 + n * 0.7, 94 + n * 0.4), 'brass');
        }
        continue;
      }

      const dEdgeX = Math.min(x - bodyMinX, bodyMaxX - x);
      const dEdgeZ = Math.min(z, D - 1 - z);
      const dEdge = Math.min(dEdgeX, dEdgeZ);

      g.set(x, 0, z, rgb(30 + weave, 42 + weave, 72 + weave), 'fabric');

      const rx = (x - cx) / 14;
      const rz = (z - cz) / 9.5;
      const ovalR = Math.sqrt(rx * rx + rz * rz);
      const starburst = Math.abs(Math.sin(Math.atan2(rz, rx) * 4));

      let col = rgb(32 + n * 0.4 + weave, 48 + n * 0.5 + weave, 98 + n * 0.6);
      let mat = 'silk';
      if (dEdge <= 1) {
        col = rgb(24 + weave, 34 + weave, 68 + weave);
        mat = 'fabric';
      } else if (dEdge === 2 || dEdge === 4) {
        col = rgb(216 + n * 0.6, 178 + n * 0.5, 76 + n * 0.3);
        mat = 'brass';
      } else if (dEdge === 3) {
        col = rgb(138 + n, 38 + n * 0.3, 46 + n * 0.3);
        mat = 'silk';
      } else if (ovalR < 0.35 + starburst * 0.14) {
        col = rgb(218 + n * 0.5, 182 + n * 0.4, 82 + n * 0.3);
        mat = 'brass';
      } else if (ovalR < 0.85) {
        col = rgb(146 + n, 34 + n * 0.3, 42 + n * 0.3);
        mat = 'silk';
      } else if (ovalR < 1.02) {
        col = rgb(212 + n * 0.5, 174 + n * 0.4, 74 + n * 0.3);
        mat = 'brass';
      }
      g.set(x, 1, z, col, mat);

      if (dEdge === 2 || dEdge === 4 || (ovalR > 0.86 && ovalR < 0.98)) {
        g.set(x, 2, z, rgb(222 + weave, 186 + weave, 86 + weave), 'brass');
      } else if (ovalR < 0.25) {
        g.set(x, 2, z, rgb(162 + n, 40 + n * 0.3, 48 + n * 0.3), 'silk');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const lodLevel = opts.lodLevel ?? opts.lod ?? 0;
  const g0 = buildGrid();
  const targetGrid = lodLevel >= 1 ? downsampleLod1(g0) : g0;
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(targetGrid);
  return finish(
    opts.id || ITEM_ID,
    targetGrid,
    { ...opts, lodLevel: 0, lod: 0 },
    {
      category: 'furnishing',
      worldRole: 'decoration',
      subFamily: 'rug',
      voxelSizeMeters: targetGrid.voxelSizeMeters,
      materialKeys: MATERIAL_KEYS,
    },
  );
}

export function build(idOrOpts, maybeOpts, maybeCtx) {
  if (typeof idOrOpts === 'string') {
    return buildVisual({ ...maybeCtx, ...maybeOpts, id: idOrOpts });
  }
  return buildVisual(idOrOpts || {});
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  entryId: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d01_rugs_curtains_tapestries',
  displayNameZh: DISPLAY_NAME_ZH,
  displayNameEn: DISPLAY_NAME_EN,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: 'furnishing',
  worldRole: 'decoration',
  subFamily: 'rug',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement: INTERIOR_PLACEMENT,
  worldTags: WORLD_TAGS,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
