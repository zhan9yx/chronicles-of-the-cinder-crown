/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_tavern_chalk_menu_board.js
 * Wave INT-D02 — Tavern Chalk Daily Menu Board (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_tavern_chalk_menu_board';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '酒馆粉笔今日菜单黑板';
const DISPLAY_NAME_EN = 'Tavern Chalk Daily Menu Board';
const MATERIAL_KEYS = Object.freeze(['timber', 'stone', 'plaster', 'brass']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_art_plaque',
  'universal',
  'wall',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.04,
  roomTypes: Object.freeze(['tavern', 'bakery', 'shop']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: 'signboard',
  surfaceSlots: Object.freeze(['wall_upper', 'wall_mid']),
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
              const w = mk === 'brass' ? 4 : (mk === 'plaster' ? 3 : (mk === 'stone' ? 2 : 1));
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

function oak(x, y, z) {
  const g = Math.sin(x * 0.4 + y * 0.2) * 6 + ((x + y) & 1) * 3;
  return rgb(116 + g, 76 + g * 0.7, 42 + g * 0.5);
}

function buildGrid() {
  // 31 x 37 x 6 @ 0.03125m -> 0.9688m x 1.1563m x 0.1875m
  const W = 31;
  const H = 37;
  const D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Main oak board backing & pegged frame (y=0..33)
  for (let y = 0; y <= 33; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const ex = Math.min(x, W - 1 - x);
      const ey = Math.min(y, 33 - y);
      const isFrame = ex <= 2 || ey <= 2;

      g.set(x, y, 0, oak(x, y, 0), 'timber');
      g.set(x, y, 1, oak(x, y, 1), 'timber');

      if (isFrame) {
        const isPeg = (ex === 1 && ey === 1);
        g.set(x, y, 2, isPeg ? rgb(72, 46, 26) : oak(x, y, 2), 'timber');
        g.set(x, y, 3, isPeg ? rgb(206, 168, 70) : oak(x, y, 3), isPeg ? 'brass' : 'timber');
      } else {
        // Dark slate stone writing surface at z=2
        const n = Math.sin(x * 0.6 + y * 0.5) * 4 + ((x + y) & 1) * 2;
        g.set(x, y, 2, rgb(36 + n, 40 + n, 44 + n), 'stone');
      }
    }
  }

  // Projecting bottom chalk-tray ledge (z=3..5, y=1..2)
  for (let x = 2; x <= W - 3; x += 1) {
    g.set(x, 1, 4, oak(x, 1, 4), 'timber');
    g.set(x, 1, 5, oak(x, 1, 5), 'timber');
    g.set(x, 2, 5, oak(x, 2, 5), 'timber');
  }

  // White & colored plaster chalk sticks resting on tray (y=2, z=4)
  for (let x = 6; x <= 9; x += 1) g.set(x, 2, 4, rgb(236, 234, 224), 'plaster');
  for (let x = 13; x <= 16; x += 1) g.set(x, 2, 4, rgb(232, 206, 128), 'plaster');
  for (let x = 21; x <= 24; x += 1) g.set(x, 2, 4, rgb(218, 168, 162), 'plaster');

  // Chalk header banner line & menu rows on slate (z=2, slightly proud look via plaster)
  for (let x = 7; x <= 23; x += 1) {
    if (x % 4 !== 0) g.set(x, 28, 2, rgb(232, 226, 210), 'plaster');
  }
  for (let x = 5; x <= 25; x += 1) {
    if ((x & 1) === 0) g.set(x, 25, 2, rgb(216, 198, 146), 'plaster');
  }

  // Chalk menu text dashes & prices
  const rows = [21, 17, 13, 9];
  for (const ry of rows) {
    for (let x = 6; x <= 19; x += 1) {
      if ((x + ry) % 5 !== 0) g.set(x, ry, 2, rgb(228, 226, 218), 'plaster');
    }
    for (let x = 22; x <= 24; x += 1) {
      g.set(x, ry, 2, rgb(232, 208, 128), 'plaster');
    }
  }

  // Small chalk mug doodle on left of bottom row
  for (let y = 5; y <= 7; y += 1) {
    g.set(6, y, 2, rgb(228, 224, 214), 'plaster');
    g.set(7, y, 2, rgb(228, 224, 214), 'plaster');
    g.set(8, y, 2, rgb(228, 224, 214), 'plaster');
  }
  g.set(9, 6, 2, rgb(228, 224, 214), 'plaster');

  // Top brass hanging rings rising to y=36 (H=37)
  for (const rx of [7, W - 8]) {
    for (let y = 34; y <= 36; y += 1) {
      g.set(rx - 1, y, 2, rgb(214, 176, 74), 'brass');
      g.set(rx + 1, y, 2, rgb(214, 176, 74), 'brass');
    }
    g.set(rx, 36, 2, rgb(226, 188, 84), 'brass');
    g.set(rx, 33, 2, rgb(214, 176, 74), 'brass');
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
      worldRole: 'display',
      subFamily: 'wall_art_plaque',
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
  packId: 'pack_furnishings_int_d02_wall_art_shelves_hanging',
  displayNameZh: DISPLAY_NAME_ZH,
  displayNameEn: DISPLAY_NAME_EN,
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: 'furnishing',
  worldRole: 'display',
  subFamily: 'wall_art_plaque',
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
