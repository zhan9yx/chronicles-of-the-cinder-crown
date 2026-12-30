/**
 * @file src/content/packs/furnishings/int_d04_room_customizer_arch_parts/int_d04_emerald_round_leaf_oculus_window.js
 * Wave INT-D04 — Emerald Round Leaf Oculus Window (0.0625m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_emerald_round_leaf_oculus_window';
export const VOXEL_SIZE = 0.0625;

const DISPLAY_NAME_ZH = '翡翠圆叶天目花窗';
const DISPLAY_NAME_EN = 'Emerald Round Leaf Oculus Window';
const MATERIAL_KEYS = Object.freeze(['timber', 'foliage', 'glass', 'brass']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'room_customizer',
  'window',
  'verdant',
  'wall',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['sanctuary', 'apothecary', 'study']),
  cultures: Object.freeze(['verdant']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: 'window',
  surfaceSlots: Object.freeze(['windowsill', 'wall_opening']),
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
              const w = mk === 'brass' ? 5 : (mk === 'foliage' ? 4 : (mk === 'glass' ? 3 : 1));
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

function wood(x, y, z) {
  const n = Math.sin(x * 0.4 + y * 0.35) * 7 + ((x + y) & 1) * 3;
  return rgb(96 + n, 64 + n * 0.7, 38 + n * 0.5);
}

function leaf(x, y, z) {
  const n = Math.cos(x * 0.7 + y * 0.6) * 12;
  return rgb(58 + n * 0.5, 138 + n, 68 + n * 0.5);
}

function buildGrid() {
  // 18 x 19 x 5 @ 0.0625m -> 1.125m x 1.1875m x 0.3125m
  const W = 18;
  const H = 19;
  const D = 5;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = (W - 1) / 2;
  const cy = 10;

  // Circular oculus frame wreathed in 3D foliage leaves & radial petal mullions
  for (let y = 1; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r > 8.6) continue;
      const ang = Math.atan2(dy, dx);

      if (r >= 6.4) {
        for (let z = 0; z <= 3; z += 1) {
          g.set(x, y, z, wood(x, y, z), 'timber');
        }
        // Sculpted 3D foliage wreath leaves projecting at z=4
        if (Math.sin(ang * 8) > -0.15) {
          g.set(x, y, 4, leaf(x, y, 4), 'foliage');
        } else if (r >= 7.0 && r <= 8.0) {
          g.set(x, y, 4, rgb(214, 176, 72), 'brass');
        }
      } else {
        // Stained glass recessed at z=1
        const glow = Math.round(Math.sin(ang * 6 + r * 0.5) * 16);
        const isCore = r < 2.1;
        g.set(
          x,
          y,
          1,
          isCore ? rgb(228 + glow, 212 + glow, 128) : rgb(86 + glow * 0.5, 178 + glow, 132 + glow),
          'glass',
        );
        // Radial petal mullions at z=2
        if (r <= 1.6 || Math.abs(Math.sin(ang * 3)) < 0.14 || Math.abs(r - 4.2) < 0.45) {
          g.set(x, y, 2, r <= 1.3 ? rgb(222, 182, 74) : wood(x, y, 2), r <= 1.3 ? 'brass' : 'timber');
        }
      }
    }
  }

  // Carved sill corbel bracket grounding oculus cleanly at y=0 (z=0..4)
  for (let x = 4; x <= 13; x += 1) {
    for (let z = 0; z <= 4; z += 1) {
      g.set(x, 2, z, wood(x, 2, z), 'timber');
      if (x >= 5 && x <= 12 && z <= 3) g.set(x, 1, z, wood(x, 1, z), 'timber');
      if (x >= 6 && x <= 11 && z <= 3) g.set(x, 0, z, wood(x, 0, z), 'timber');
    }
  }
  g.set(8, 1, 4, rgb(218, 180, 74), 'brass');
  g.set(9, 1, 4, rgb(218, 180, 74), 'brass');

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
      subFamily: 'window',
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
  packId: 'pack_furnishings_int_d04_room_customizer_arch_parts',
  displayNameZh: DISPLAY_NAME_ZH,
  displayNameEn: DISPLAY_NAME_EN,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: 'furnishing',
  worldRole: 'decoration',
  subFamily: 'window',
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
