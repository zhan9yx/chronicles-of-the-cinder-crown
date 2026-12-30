/**
 * @file src/content/packs/furnishings/int_d04_room_customizer_arch_parts/int_d04_cottage_louvered_interior_shutter_pair.js
 * Wave INT-D04 — Cottage Louvered Interior Shutter Pair (0.0625m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_cottage_louvered_interior_shutter_pair';
export const VOXEL_SIZE = 0.0625;

const DISPLAY_NAME_ZH = '农舍双扇木质内百叶窗板';
const DISPLAY_NAME_EN = 'Cottage Louvered Interior Shutter Pair';
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'brass']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'room_customizer',
  'shutter',
  'universal',
  'wall',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['cottage', 'kitchen', 'inn_room']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: 'shutter',
  surfaceSlots: Object.freeze(['wall_opening']),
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
              const w = mk === 'brass' ? 5 : (mk === 'iron' ? 4 : 1);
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

function wood(x, y, z, tone = 0) {
  const n = Math.sin(x * 0.45 + y * 0.25) * 7 + ((x + y) & 1) * 3;
  return rgb(124 + tone + n, 92 + tone * 0.7 + n * 0.7, 56 + tone * 0.5 + n * 0.5);
}

function buildGrid() {
  // 22 x 22 x 5 @ 0.0625m -> 1.375m x 1.375m x 0.3125m
  const W = 22;
  const H = 22;
  const D = 5;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Outer molded timber casing & bottom sill grounded at y=0 (z=0..4)
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const isSide = x <= 1 || x >= W - 2;
      const isTop = y >= H - 2;
      const isSill = y <= 1;
      if (isSide || isTop || isSill) {
        for (let z = 0; z <= (isSill ? 4 : 3); z += 1) {
          g.set(x, y, z, wood(x, y, z, isSill ? -14 : -8), 'timber');
        }
        if (isTop && y === H - 1) {
          g.set(x, y, 4, wood(x, y, 4, -10), 'timber');
        }
      }
    }
  }

  // Twin hinged shutter leaves slightly stepped ajar in +Z
  for (const leafIdx of [0, 1]) {
    const x0 = leafIdx === 0 ? 2 : 11;
    const x1 = leafIdx === 0 ? 10 : 19;
    const isLeft = leafIdx === 0;
    for (let y = 2; y <= H - 3; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        // Angle slightly forward toward center meeting stile
        const distFromHinge = isLeft ? (x - x0) : (x1 - x);
        const zBase = distFromHinge >= 5 ? 2 : 1;
        const isRail = x === x0 || x === x1 || y === 2 || y === H - 3 || y === 10 || y === 11;
        if (isRail) {
          g.set(x, y, zBase, wood(x, y, zBase, 8), 'timber');
          g.set(x, y, zBase + 1, wood(x, y, zBase + 1, 14), 'timber');
        } else {
          // Stepped 3D louver slats (alternating recessed/projecting Z rows)
          const slatOut = (y % 2 === 0);
          g.set(x, y, zBase, wood(x, y, zBase, slatOut ? 4 : -18), 'timber');
          if (slatOut) {
            g.set(x, y, zBase + 1, wood(x, y, zBase + 1, 18), 'timber');
          }
        }
      }
    }

    // Wrought iron strap hinges on outer edges (y=5, y=16)
    for (const hy of [5, 16]) {
      for (let i = 0; i <= 3; i += 1) {
        const hx = isLeft ? x0 + i : x1 - i;
        const hz = i >= 2 ? 2 : 2;
        g.set(hx, hy, hz, rgb(58 + i * 5, 62 + i * 5, 68 + i * 5), 'iron');
        g.set(hx, hy, hz + 1, rgb(74 + i * 5, 78 + i * 5, 84 + i * 5), 'iron');
      }
    }
  }

  // Brass hook-and-eye latch across center meeting stiles (y=10..11, x=10..11, z=4)
  g.set(10, 11, 4, rgb(222, 182, 74), 'brass');
  g.set(11, 11, 4, rgb(222, 182, 74), 'brass');
  g.set(10, 10, 4, rgb(206, 166, 66), 'brass');
  g.set(11, 10, 4, rgb(206, 166, 66), 'brass');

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
      subFamily: 'shutter',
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
  subFamily: 'shutter',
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
