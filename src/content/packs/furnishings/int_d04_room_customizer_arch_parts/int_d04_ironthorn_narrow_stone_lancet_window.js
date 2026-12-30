/**
 * @file src/content/packs/furnishings/int_d04_room_customizer_arch_parts/int_d04_ironthorn_narrow_stone_lancet_window.js
 * Wave INT-D04 — Ironthorn Narrow Stone Lancet Window (0.0625m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_ironthorn_narrow_stone_lancet_window';
export const VOXEL_SIZE = 0.0625;

const DISPLAY_NAME_ZH = '铁棘狭长石框堡垒内窗';
const DISPLAY_NAME_EN = 'Ironthorn Narrow Stone Lancet Window';
const MATERIAL_KEYS = Object.freeze(['ashlar', 'stone', 'glass', 'iron']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'room_customizer',
  'window',
  'frosthold',
  'wall',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['barracks', 'lodge', 'manor_hall']),
  cultures: Object.freeze(['frosthold']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: 'window',
  surfaceSlots: Object.freeze(['windowsill']),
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
              const w = mk === 'iron' ? 5 : (mk === 'glass' ? 4 : (mk === 'stone' ? 2 : 1));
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

function ashlar(x, y, z) {
  const n = Math.sin(x * 0.6 + y * 0.5 + z * 0.4) * 7 + ((x + y * 2) & 1) * 4;
  return rgb(118 + n, 120 + n, 124 + n);
}

function stoneDark(x, y, z) {
  const n = Math.cos(x * 0.5 - y * 0.6) * 8 + ((x ^ y) & 1) * 4;
  return rgb(84 + n, 86 + n, 92 + n);
}

function buildGrid() {
  // 20 x 28 x 6 @ 0.0625m -> 1.25m x 1.75m x 0.375m
  const W = 20;
  const H = 28;
  const D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = (W - 1) / 2;

  for (let y = 2; y < H; y += 1) {
    // Pointed lancet arch outer & inner boundaries
    const archT = y > 18 ? (y - 18) / 9 : 0;
    const outerHW = y > 18 ? 9.5 - archT * 5.2 : 9.5;
    const innerHW = y > 18 ? Math.max(0.5, 4.6 - archT * 4.4) : 4.6;
    const innerTop = 25;

    for (let x = 0; x < W; x += 1) {
      const adx = Math.abs(x - cx);
      if (adx > outerHW) continue;

      const inOpening = y >= 4 && y <= innerTop && adx <= innerHW;
      if (inOpening) {
        // Recessed leaded glass pane at z=1
        const lead = ((x + y) % 4 === 0 || (x - y + 28) % 4 === 0);
        if (lead) {
          g.set(x, y, 1, rgb(64, 68, 76), 'iron');
        } else {
          const tint = Math.round(Math.sin(y * 0.4 + x * 0.5) * 14);
          g.set(x, y, 1, rgb(132 + tint, 158 + tint, 178 + tint), 'glass');
        }
        // Forged iron crossbar & vertical security mullion at z=2
        if (y === 10 || y === 17 || Math.abs(x - cx) < 0.7) {
          g.set(x, y, 2, rgb(52 + ((x + y) & 1) * 6, 56, 62), 'iron');
        }
      } else {
        // Deep splayed ashlar/stone fortress embrasure (z=0..4)
        const splay = adx <= innerHW + 1.4 || (y > 18 && adx <= innerHW + 1.8);
        const isTrim = adx >= outerHW - 1.5 || y === 2 || y === 3 || y >= H - 2;
        for (let z = 0; z <= (splay ? 3 : 4); z += 1) {
          if (z === 4 && !isTrim && (x + y) % 5 === 0) continue;
          const useDark = isTrim || (Math.floor(y / 3) % 2 === 0 && (x % 4 === 0));
          g.set(x, y, z, useDark ? stoneDark(x, y, z) : ashlar(x, y, z), useDark ? 'stone' : 'ashlar');
        }
      }
    }
  }

  // Stepped stone sill & under-sill corbel brackets grounded at y=0 (z=0..5)
  for (let x = 1; x <= W - 2; x += 1) {
    for (let z = 0; z <= 5; z += 1) {
      g.set(x, 3, z, stoneDark(x, 3, z), 'stone');
      if (z <= 4) g.set(x, 2, z, ashlar(x, 2, z), 'ashlar');
    }
  }
  for (const bx of [3, 4, 15, 16]) {
    for (let z = 0; z <= 4; z += 1) {
      g.set(bx, 1, z, stoneDark(bx, 1, z), 'stone');
      if (z <= 3) g.set(bx, 0, z, stoneDark(bx, 0, z), 'stone');
    }
  }

  // Keystone iron cramp pin at pointed arch apex
  g.set(9, 26, 4, rgb(48, 52, 58), 'iron');
  g.set(10, 26, 4, rgb(48, 52, 58), 'iron');
  g.set(9, 27, 4, rgb(58, 62, 68), 'iron');
  g.set(10, 27, 4, rgb(58, 62, 68), 'iron');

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
