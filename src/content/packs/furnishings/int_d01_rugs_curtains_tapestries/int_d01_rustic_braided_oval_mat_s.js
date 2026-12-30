/**
 * @file src/content/packs/furnishings/int_d01_rugs_curtains_tapestries/int_d01_rustic_braided_oval_mat_s.js
 * Wave INT-D01 — Rustic Braided Oval Mat Small (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d01_rustic_braided_oval_mat_s';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '乡间编织椭圆地垫小号';
const DISPLAY_NAME_EN = 'Rustic Braided Oval Mat Small';
const MATERIAL_KEYS = Object.freeze(['fabric', 'thatch']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'rug',
  'universal',
  'floor',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'floor_rug',
  wallClearanceM: 0.1,
  roomTypes: Object.freeze(['cottage', 'kitchen', 'bedroom']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1]),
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
              const w = mk === 'thatch' ? 2 : 1;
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

const BAND_PALETTE = [
  { r: 176, g: 146, b: 98, mat: 'thatch' },
  { r: 142, g: 76, b: 56, mat: 'fabric' },
  { r: 186, g: 158, b: 108, mat: 'thatch' },
  { r: 84, g: 106, b: 78, mat: 'fabric' },
  { r: 162, g: 130, b: 84, mat: 'thatch' },
  { r: 108, g: 84, b: 64, mat: 'fabric' },
];

function buildGrid() {
  // 37 x 3 x 24 @ 0.03125m -> 1.1563m x 0.0938m x 0.75m
  const W = 37;
  const H = 3;
  const D = 24;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = (W - 1) / 2;
  const cz = (D - 1) / 2;

  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const dx = (x - cx) / 18.2;
      const dz = (z - cz) / 11.7;
      const r = Math.sqrt(dx * dx + dz * dz);
      if (r > 1.0) continue;

      const ang = Math.atan2(dz, dx);
      const bandIdx = Math.min(BAND_PALETTE.length - 1, Math.floor(r * BAND_PALETTE.length));
      const p = BAND_PALETTE[bandIdx];
      const braid = Math.sin(ang * 20 + bandIdx * 1.4) * 10;
      const weave = ((x + z) & 1) === 0 ? 4 : -4;
      const col = rgb(p.r + braid + weave, p.g + braid * 0.8 + weave, p.b + braid * 0.6 + weave);

      g.set(x, 0, z, rgb(p.r - 18 + weave, p.g - 18 + weave, p.b - 16 + weave), p.mat);
      if (r <= 0.96) {
        g.set(x, 1, z, col, p.mat);
      }
      const bandFrac = (r * BAND_PALETTE.length) % 1;
      if (r <= 0.92 && bandFrac > 0.25 && bandFrac < 0.75 && Math.sin(ang * 20 + bandIdx * 1.4) > -0.1) {
        g.set(x, 2, z, rgb(p.r + 12 + braid * 0.5, p.g + 10 + braid * 0.4, p.b + 8 + braid * 0.3), p.mat);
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
