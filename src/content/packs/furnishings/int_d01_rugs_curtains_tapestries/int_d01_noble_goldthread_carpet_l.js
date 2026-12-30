/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_noble_goldthread_carpet_l.js
 * Wave INT-D01 — Noble Gold-Thread Palace Carpet Grand (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_noble_goldthread_carpet_l';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '贵族金线宫廷大地毯';
const DISPLAY_NAME_EN = 'Noble Gold-Thread Palace Carpet Grand';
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
  wallClearanceM: 0.3,
  roomTypes: Object.freeze(['manor_hall', 'throne_room', 'parlor']),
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
  // 88 x 4 x 58 @ 0.03125m -> 2.75m x 0.125m x 1.8125m
  const W = 88;
  const H = 4;
  const D = 58;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = (W - 1) / 2;
  const cz = (D - 1) / 2;
  const bodyMinX = 4;
  const bodyMaxX = W - 5;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const n = Math.sin(x * 0.33 + z * 0.41) * 5 + Math.cos(x * 0.21 - z * 0.39) * 3;
      const weave = ((x + z) & 1) === 0 ? 4 : -4;
      const inFringe = x < bodyMinX || x > bodyMaxX;

      if (inFringe) {
        if (z >= 2 && z <= D - 3 && z % 2 === 0) {
          g.set(x, 0, z, rgb(222 + n, 186 + n * 0.7, 88 + n * 0.4), 'brass');
        }
        continue;
      }

      const dEdgeX = Math.min(x - bodyMinX, bodyMaxX - x);
      const dEdgeZ = Math.min(z, D - 1 - z);
      const dEdge = Math.min(dEdgeX, dEdgeZ);

      g.set(x, 0, z, rgb(58 + weave, 22 + weave, 32 + weave), 'fabric');

      const rx = (x - cx) / 22;
      const rz = (z - cz) / 14;
      const elR = Math.sqrt(rx * rx + rz * rz);
      const ang = Math.atan2(rz, rx);
      const rays = Math.abs(Math.sin(ang * 6));
      const inSun = elR < 0.28 + rays * 0.16;

      let col = rgb(124 + n + weave, 26 + n * 0.3, 36 + n * 0.3);
      let mat = 'silk';
      if (dEdge <= 1) {
        col = rgb(24 + weave, 36 + weave, 70 + weave);
        mat = 'fabric';
      } else if (dEdge === 2 || dEdge === 6) {
        col = rgb(220 + n * 0.5, 182 + n * 0.4, 78 + n * 0.3);
        mat = 'brass';
      } else if (dEdge >= 3 && dEdge <= 5) {
        const scroll = Math.sin((x + z) * 0.45) > 0.2;
        col = scroll
          ? rgb(214 + n * 0.5, 174 + n * 0.4, 72 + n * 0.3)
          : rgb(32 + n * 0.4, 48 + n * 0.5, 96 + n * 0.6);
        mat = scroll ? 'brass' : 'silk';
      } else if (inSun) {
        col = rgb(228 + n * 0.5, 190 + n * 0.4, 84 + n * 0.3);
        mat = 'brass';
      } else if (elR < 0.78) {
        col = rgb(36 + n * 0.4, 52 + n * 0.5, 108 + n * 0.6);
        mat = 'silk';
      } else if (elR < 0.94) {
        col = rgb(218 + n * 0.5, 180 + n * 0.4, 76 + n * 0.3);
        mat = 'brass';
      }
      g.set(x, 1, z, col, mat);

      // Raised border & sun medallion y=2
      const isCorner = dEdgeX >= 2 && dEdgeX <= 6 && dEdgeZ >= 2 && dEdgeZ <= 6;
      if (dEdge === 2 || dEdge === 6 || (isCorner && (dEdgeX === 4 || dEdgeZ === 4))) {
        g.set(x, 2, z, rgb(226 + weave, 188 + weave, 84 + weave), 'brass');
      } else if (elR < 0.88 && elR > 0.78) {
        g.set(x, 2, z, rgb(220 + n * 0.5, 180 + n * 0.4, 76 + n * 0.3), 'brass');
      } else if (inSun) {
        g.set(x, 2, z, rgb(232 + n * 0.4, 196 + n * 0.4, 92 + n * 0.3), 'brass');
      }

      // Central palace crest boss y=3
      if (elR < 0.16) {
        g.set(x, 3, z, rgb(238 + weave, 202 + weave, 98 + weave), 'brass');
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
