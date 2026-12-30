/**
 * @file src/content/packs/furnishings/int_d03_lighting_hearth_seating/int_d03_emerald_leaf_glass_sconce.js
 * Wave INT-D03 — Emerald Leaf Stained-Glass Wall Sconce (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_emerald_leaf_glass_sconce';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '翡翠叶纹彩玻壁灯';
const DISPLAY_NAME_EN = 'Emerald Leaf Stained-Glass Wall Sconce';
const MATERIAL_KEYS = Object.freeze(['brass', 'glass', 'foliage']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'lighting',
  'interior',
  'wall_sconce',
  'concord_emerald_bough',
  'wall',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.14,
  roomTypes: Object.freeze(['sanctuary', 'parlor', 'corridor']),
  cultures: Object.freeze(['verdant']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: WORLD_TAGS,
    mounts: Object.freeze(['wall_mounted']),
  }),
});

function rgb(r, g, b) {
  return (Math.max(0, Math.min(255, Math.round(r))) << 16)
    | (Math.max(0, Math.min(255, Math.round(g))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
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
              const w = mk === 'foliage' ? 4 : (mk === 'glass' ? 3 : 1);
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
  // 13 x 18 x 8 @ 0.03125m -> 0.4063m x 0.5625m x 0.25m
  const W = 13;
  const H = 18;
  const D = 8;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 6;

  // Leaf-shaped brass wall backplate (y=0..17, z=0..1)
  for (let y = 0; y < H; y += 1) {
    const t = y / (H - 1);
    const hw = Math.sin(t * Math.PI) * 4.5 + 0.6;
    for (let x = 0; x < W; x += 1) {
      const adx = Math.abs(x - cx);
      if (adx > hw) continue;
      const n = Math.sin(y * 0.7 + x * 0.5) * 10;
      const isFoliage = y >= 2 && y <= 15 && adx >= 1.2 && adx <= hw - 0.8 && (y % 2 === 0);
      g.set(x, y, 0, rgb(146 + n, 114 + n * 0.7, 46), 'brass');
      g.set(
        x,
        y,
        1,
        isFoliage ? rgb(56 + n, 134 + n, 68 + n * 0.5) : rgb(198 + n, 160 + n * 0.7, 64),
        isFoliage ? 'foliage' : 'brass',
      );
    }
  }

  // Curved brass vine stem bracket extending forward (y=2..9, z=1..5)
  const vine = [
    [cx, 2, 1], [cx, 3, 2], [cx, 4, 2], [cx, 5, 3], [cx, 6, 4], [cx, 7, 4], [cx, 7, 5], [cx, 8, 5],
  ];
  for (const [vx, vy, vz] of vine) {
    g.set(vx, vy, vz, rgb(196, 158, 62), 'brass');
  }
  // Small bronze/foliage leaf curls flanking bracket
  for (const side of [-1, 1]) {
    g.set(cx + side * 2, 4, 2, rgb(64, 146, 76), 'foliage');
    g.set(cx + side * 1, 5, 2, rgb(58, 136, 68), 'foliage');
    g.set(cx + side * 3, 6, 2, rgb(74, 158, 82), 'foliage');
  }

  // Faceted stained-glass emerald-and-gold leaf shade (y=8..15, z=2..7)
  for (let y = 8; y <= 15; y += 1) {
    const t = (y - 8) / 7;
    const rad = 2.0 + Math.sin(t * Math.PI) * 2.1;
    for (let z = 2; z <= 7; z += 1) {
      for (let x = 0; x < W; x += 1) {
        const dx = x - cx;
        const dz = z - 4.8;
        const d = Math.hypot(dx, dz);
        if (d > rad || d < rad - 1.35) continue;
        if (z < 2) continue;
        const isRib = (y === 8 || y === 15) || Math.abs(Math.sin(Math.atan2(dz, dx) * 3)) < 0.25;
        if (isRib) {
          g.set(x, y, z, rgb(216, 178, 72), 'brass');
        } else {
          const glow = Math.round(Math.sin(y * 0.8 + x * 0.6) * 18);
          g.set(x, y, z, rgb(42 + glow * 0.4, 178 + glow, 118 + glow * 0.8), 'glass');
        }
      }
    }
  }

  // Solid crown cap over shade connecting to backplate
  for (let z = 1; z <= 5; z += 1) {
    g.set(cx, 15, z, rgb(212, 174, 68), 'brass');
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
      worldRole: 'lighting',
      subFamily: 'wall_sconce',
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
  packId: 'pack_furnishings_int_d03_lighting_hearth_seating',
  displayNameZh: DISPLAY_NAME_ZH,
  displayNameEn: DISPLAY_NAME_EN,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: 'furnishing',
  worldRole: 'lighting',
  subFamily: 'wall_sconce',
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
