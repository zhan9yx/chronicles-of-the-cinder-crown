/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_yak_fur_nomad_rug.js
 * Wave INT-D01 — Highland Yak Fur Nomad Rug (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_yak_fur_nomad_rug';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '高原牦牛毛编织地毯';
const DISPLAY_NAME_EN = 'Highland Yak Fur Nomad Rug';
const MATERIAL_KEYS = Object.freeze(['fur', 'fabric', 'brass']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'rug',
  'neutral_steppe_nomad_khanate',
  'marches_ironthorn',
  'floor',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'floor_rug',
  wallClearanceM: 0.2,
  roomTypes: Object.freeze(['lodge', 'inn_room', 'cottage']),
  cultures: Object.freeze(['sunspire', 'frosthold']),
  wealthTiers: Object.freeze([1, 2]),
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
              const w = mk === 'brass' ? 4 : (mk === 'fabric' ? 2 : 1);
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
  // 60 x 4 x 42 @ 0.03125m -> 1.875m x 0.125m x 1.3125m
  const W = 60;
  const H = 4;
  const D = 42;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = (W - 1) / 2;
  const cz = (D - 1) / 2;
  const bodyMinX = 3;
  const bodyMaxX = W - 4;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const n = Math.sin(x * 0.51 + z * 0.37) * 9 + Math.cos(x * 0.29 - z * 0.63) * 6;
      const inFringe = x < bodyMinX || x > bodyMaxX;

      if (inFringe) {
        if (z >= 2 && z <= D - 3 && z % 2 === 0) {
          g.set(x, 0, z, rgb(206 + n, 194 + n, 168 + n), 'fur');
        }
        continue;
      }

      const dEdgeX = Math.min(x - bodyMinX, bodyMaxX - x);
      const dEdgeZ = Math.min(z, D - 1 - z);
      const dEdge = Math.min(dEdgeX, dEdgeZ);

      // Woven base y=0
      g.set(x, 0, z, rgb(104 + n * 0.5, 58 + n * 0.4, 38 + n * 0.3), 'fabric');

      // Steppe nomad geometric diamond stripes
      const stripe = Math.abs(Math.sin((x - cx) * 0.28 + Math.abs(z - cz) * 0.32));
      const isDarkBand = stripe > 0.72;
      const isOchreBand = dEdge === 2 || dEdge === 5;
      const isBrassRing = dEdge === 3 && ((x + z) % 4 === 0);

      let col = isDarkBand
        ? rgb(66 + n, 52 + n * 0.8, 42 + n * 0.6)
        : rgb(198 + n, 184 + n * 0.9, 158 + n * 0.7);
      let mat = 'fur';
      if (dEdge <= 1) {
        col = rgb(142 + n * 0.5, 54 + n * 0.4, 36 + n * 0.3);
        mat = 'fabric';
      } else if (isBrassRing) {
        col = rgb(214 + n * 0.4, 174 + n * 0.3, 74 + n * 0.2);
        mat = 'brass';
      } else if (isOchreBand) {
        col = rgb(172 + n * 0.5, 114 + n * 0.4, 48 + n * 0.3);
        mat = 'fabric';
      }
      g.set(x, 1, z, col, mat);

      // Thick shaggy yak tuft layer y=2
      const tuft = Math.sin(x * 1.1 + z * 0.9) > -0.25;
      if (tuft && dEdge >= 2) {
        g.set(x, 2, z, col, mat);
      }

      // High central yak tuft peaks y=3
      if (dEdge >= 7 && Math.sin(x * 0.85) * Math.cos(z * 0.75) > 0.62) {
        g.set(x, 3, z, rgb(212 + n * 0.7, 198 + n * 0.7, 172 + n * 0.6), 'fur');
      }
    }
  }

  // Corner brass nomad toggle rings
  for (const cx2 of [bodyMinX + 3, bodyMaxX - 3]) {
    for (const cz2 of [3, D - 4]) {
      g.set(cx2, 2, cz2, rgb(222, 182, 78), 'brass');
      g.set(cx2, 3, cz2, rgb(232, 194, 92), 'brass');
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
