/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_tavern_wool_hearth_rug_l.js
 * Wave INT-D01 — Tavern Hall Wool Rug Grand (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_tavern_wool_hearth_rug_l';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '酒馆长厅羊毛大地毯';
const DISPLAY_NAME_EN = 'Tavern Hall Wool Rug Grand';
const MATERIAL_KEYS = Object.freeze(['fabric', 'silk', 'brass']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'rug',
  'kingdom_morningstar',
  'universal',
  'floor',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'floor_rug',
  wallClearanceM: 0.25,
  roomTypes: Object.freeze(['tavern', 'guild_hall']),
  cultures: Object.freeze(['morningstar', 'universal']),
  wealthTiers: Object.freeze([2]),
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
              const w = mk === 'brass' ? 4 : (mk === 'silk' ? 3 : 1);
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
  // 82 x 3 x 54 @ 0.03125m -> 2.5625m x 0.0938m x 1.6875m
  const W = 82;
  const H = 3;
  const D = 54;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = (W - 1) / 2;
  const cz = (D - 1) / 2;
  const bodyMinX = 4;
  const bodyMaxX = W - 5;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const n = Math.sin(x * 0.43 + z * 0.31) * 5 + Math.cos(x * 0.27 - z * 0.51) * 4;
      const weave = ((x + z) & 1) === 0 ? 4 : -4;
      const inFringe = x < bodyMinX || x > bodyMaxX;

      if (inFringe) {
        if (z >= 2 && z <= D - 3 && z % 2 === 0) {
          g.set(x, 0, z, rgb(186 + n, 162 + n, 118 + n), 'silk');
        }
        continue;
      }

      const dEdgeX = Math.min(x - bodyMinX, bodyMaxX - x);
      const dEdgeZ = Math.min(z, D - 1 - z);
      const dEdge = Math.min(dEdgeX, dEdgeZ);

      // Backing layer y=0
      const baseColor = dEdge <= 1
        ? rgb(82 + weave, 56 + weave, 38 + weave)
        : rgb(118 + n + weave, 46 + n * 0.4, 38 + n * 0.3);
      g.set(x, 0, z, baseColor, 'fabric');

      // Triple diamond medallion math
      let medDist = 99;
      for (const mx of [cx - 20, cx, cx + 20]) {
        const md = Math.abs(x - mx) / 10 + Math.abs(z - cz) / 11;
        if (md < medDist) medDist = md;
      }

      // Main pile layer y=1
      let col = rgb(138 + n + weave, 44 + n * 0.4, 34 + n * 0.3);
      let mat = 'fabric';
      if (dEdge <= 1) {
        col = rgb(44 + weave, 64 + weave, 46 + weave);
        mat = 'fabric';
      } else if (dEdge === 2 || dEdge === 5) {
        col = rgb(198 + n * 0.6, 156 + n * 0.5, 68 + n * 0.3);
        mat = (x + z) % 4 === 0 ? 'brass' : 'silk';
      } else if (dEdge === 3 || dEdge === 4) {
        const motif = (x + z) % 6 < 2;
        col = motif
          ? rgb(182 + n, 140 + n * 0.6, 72 + n * 0.4)
          : rgb(38 + n * 0.4, 72 + n * 0.5, 48 + n * 0.4);
        mat = motif ? 'silk' : 'fabric';
      } else if (medDist < 0.36) {
        col = rgb(206 + n * 0.6, 162 + n * 0.5, 76 + n * 0.3);
        mat = 'brass';
      } else if (medDist < 0.72) {
        col = rgb(42 + n * 0.5, 82 + n * 0.6, 54 + n * 0.4);
        mat = 'fabric';
      } else if (medDist < 0.96) {
        col = rgb(192 + n * 0.6, 148 + n * 0.5, 68 + n * 0.3);
        mat = 'silk';
      }
      g.set(x, 1, z, col, mat);

      // Raised woven border & medallion relief y=2
      const isBorderRidge = dEdge === 2 || dEdge === 5;
      const isCornerStud = (dEdgeX >= 2 && dEdgeX <= 5 && dEdgeZ >= 2 && dEdgeZ <= 5 && (dEdgeX === 3 || dEdgeX === 4) && (dEdgeZ === 3 || dEdgeZ === 4));
      const isMedRidge = medDist < 0.32 || (medDist > 0.78 && medDist < 0.92);
      if (isCornerStud) {
        g.set(x, 2, z, rgb(214 + weave, 174 + weave, 78 + weave), 'brass');
      } else if (isBorderRidge || isMedRidge) {
        g.set(x, 2, z, rgb(202 + n * 0.5 + weave, 158 + n * 0.4, 72 + n * 0.3), 'silk');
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
