/**
 * @file src/content/packs/furnishings/int_d03_lighting_hearth_seating/int_d03_tallow_dripping_bottle_candle.js
 * Wave INT-D03 — Dripping Bottle Tallow Table Candle (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_tallow_dripping_bottle_candle';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '酒瓶滴蜡农舍台烛';
const DISPLAY_NAME_EN = 'Dripping Bottle Tallow Table Candle';
const MATERIAL_KEYS = Object.freeze(['glass', 'plaster', 'iron', 'brass']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'lighting',
  'interior',
  'table_lamp',
  'universal',
  'table',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'tabletop_clutter',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['tavern', 'cottage', 'inn_room']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['tabletop', 'countertop']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: WORLD_TAGS,
    mounts: Object.freeze(['tabletop_clutter']),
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
              const w = mk === 'iron' ? 5 : (mk === 'brass' ? 4 : (mk === 'plaster' ? 3 : 1));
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
  // 9 x 15 x 9 @ 0.03125m -> 0.2813m x 0.4688m x 0.2813m
  const S = 9;
  const H = 15;
  const g = grid(S, H, S, VOXEL_SIZE);
  const c = 4;

  // Brass drip saucer at y=0 (lip at y=1)
  for (let z = 0; z < S; z += 1) {
    for (let x = 0; x < S; x += 1) {
      const d = Math.hypot(x - c, z - c);
      if (d <= 4.1) {
        g.set(x, 0, z, rgb(198 + ((x + z) & 1) * 8, 158, 62), 'brass');
        if (d >= 3.2) g.set(x, 1, z, rgb(212, 174, 72), 'brass');
      }
    }
  }

  // Emerald-green blown glass wine bottle (y=1..10)
  for (let y = 1; y <= 10; y += 1) {
    const rad = y <= 6 ? 2.5 : (y === 7 ? 2.1 : 1.35);
    for (let z = 1; z < S - 1; z += 1) {
      for (let x = 1; x < S - 1; x += 1) {
        const d = Math.hypot(x - c, z - c);
        if (d <= rad) {
          const n = Math.round(Math.sin(y * 0.8 + x * 0.7) * 14);
          g.set(x, y, z, rgb(34 + n * 0.4, 96 + n, 62 + n * 0.6), 'glass');
        }
      }
    }
  }

  // Sculpted cascading 3D rivulets of cream plaster tallow wax drips down neck/shoulder
  const drips = [
    { x: c + 1, z: c, yMin: 5, yMax: 10 },
    { x: c - 1, z: c + 1, yMin: 6, yMax: 10 },
    { x: c, z: c - 1, yMin: 4, yMax: 10 },
    { x: c + 2, z: c + 1, yMin: 4, yMax: 7 },
    { x: c - 2, z: c, yMin: 5, yMax: 8 },
    { x: c, z: c + 2, yMin: 3, yMax: 7 },
    { x: c + 1, z: c - 2, yMin: 5, yMax: 7 },
  ];
  for (const dr of drips) {
    for (let y = dr.yMin; y <= dr.yMax; y += 1) {
      const shade = ((y & 1) === 0 ? 5 : -5);
      g.set(dr.x, y, dr.z, rgb(238 + shade, 228 + shade, 200 + shade), 'plaster');
    }
  }

  // Wax collar pooled on bottle lip y=10
  for (let z = c - 1; z <= c + 1; z += 1) {
    for (let x = c - 1; x <= c + 1; x += 1) {
      g.set(x, 10, z, rgb(242, 232, 206), 'plaster');
    }
  }

  // Stubby unlit plaster candle (y=11..13)
  for (let y = 11; y <= 13; y += 1) {
    const shade = ((y & 1) === 0 ? 4 : -4);
    g.set(c, y, c, rgb(240 + shade, 232 + shade, 208 + shade), 'plaster');
    if (y <= 12) {
      g.set(c + 1, y, c, rgb(234 + shade, 226 + shade, 200 + shade), 'plaster');
    }
  }

  // 1-voxel dark unlit iron wick tip (NO emissive_lamp!)
  g.set(c, 14, c, rgb(38, 36, 40), 'iron');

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
      subFamily: 'table_lamp',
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
  subFamily: 'table_lamp',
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
