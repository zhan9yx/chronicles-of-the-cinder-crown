/**
 * @file src/content/packs/furnishings/int_d04_room_customizer_arch_parts/int_d04_tavern_iron_studded_plank_door.js
 * Wave INT-D04 — Tavern Iron-Studded Plank Interior Door (0.0625m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_tavern_iron_studded_plank_door';
export const VOXEL_SIZE = 0.0625;

const DISPLAY_NAME_ZH = '酒馆铁钉厚木板内门';
const DISPLAY_NAME_EN = 'Tavern Iron-Studded Plank Interior Door';
const MATERIAL_KEYS = Object.freeze(['timber', 'stone', 'iron', 'brass']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'room_customizer',
  'door',
  'universal',
  'wall',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['tavern', 'cellar', 'inn_room']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: 'door',
  surfaceSlots: Object.freeze(['door_opening']),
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
              const w = mk === 'brass' ? 5 : (mk === 'iron' ? 4 : (mk === 'stone' ? 3 : 1));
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

function plank(x, y, z, tone = 0) {
  const plankId = Math.floor(x / 3);
  const mod = ((plankId % 3) - 1) * 7;
  const n = Math.sin(y * 0.35 + plankId * 1.4) * 5;
  return rgb(104 + mod + tone + n, 68 + mod * 0.7 + tone * 0.7 + n * 0.7, 38 + mod * 0.5 + tone * 0.5);
}

function buildGrid() {
  // 20 x 36 x 6 @ 0.0625m -> 1.25m x 2.25m x 0.375m
  const W = 20;
  const H = 36;
  const D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Grounded stone threshold at y=0 (z=0..5)
  for (let x = 0; x < W; x += 1) {
    for (let z = 0; z <= 5; z += 1) {
      const n = ((x + z) & 1) * 7;
      g.set(x, 0, z, rgb(108 + n, 110 + n, 116 + n), 'stone');
    }
  }

  // Stout stone & timber doorjamb frame (z=0..4)
  for (let y = 1; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const isJamb = x <= 2 || x >= W - 3;
      const isHeader = y >= H - 3;
      if (isJamb || isHeader) {
        for (let z = 0; z <= 4; z += 1) {
          const isStone = (y <= 14 && (x === 0 || x === W - 1)) || y >= H - 2;
          g.set(x, y, z, isStone ? rgb(102 + ((x + y) & 1) * 8, 104, 110) : plank(x, y, z, -12), isStone ? 'stone' : 'timber');
        }
      }
    }
  }

  // Heavy grooved vertical oak plank door leaf (x=3..16, y=1..32, z=1..3)
  for (let y = 1; y <= 32; y += 1) {
    for (let x = 3; x <= 16; x += 1) {
      const isGroove = x % 3 === 0;
      g.set(x, y, 2, plank(x, y, 2, isGroove ? -16 : 6), 'timber');
      if (!isGroove) {
        g.set(x, y, 3, plank(x, y, 3, 10), 'timber');
        g.set(x, y, 1, plank(x, y, 1, 4), 'timber');
      }
    }
  }

  // Forged iron strap hinges (y=7..8, y=26..27) spanning x=2..14 on both +Z (z=4) & -Z (z=0)
  for (const hy of [7, 26]) {
    for (let x = 2; x <= 14; x += 1) {
      g.set(x, hy, 4, rgb(58 + ((x + hy) & 1) * 6, 62, 68), 'iron');
      g.set(x, hy + 1, 4, rgb(66 + ((x + hy) & 1) * 6, 70, 76), 'iron');
      g.set(x, hy, 0, rgb(58 + ((x + hy) & 1) * 6, 62, 68), 'iron');
    }
    // Bridge through groove so hinge is 6-connected
    for (let x = 3; x <= 14; x += 1) {
      g.set(x, hy, 3, rgb(62, 66, 72), 'iron');
    }
  }

  // 3D pyramid iron studs across top, mid & bottom rows
  for (const sy of [3, 15, 30]) {
    for (const sx of [5, 8, 11, 14]) {
      g.set(sx, sy, 4, rgb(86, 90, 98), 'iron');
      g.set(sx, sy, 3, rgb(68, 72, 78), 'iron');
    }
  }

  // Brass & iron ring latch on BOTH +Z (z=4..5) and -Z (z=0)
  for (const lz of [4, 0]) {
    g.set(14, 16, lz, rgb(216, 176, 72), 'brass');
    g.set(14, 17, lz, rgb(216, 176, 72), 'brass');
    g.set(13, 16, lz, rgb(76, 80, 88), 'iron');
    g.set(15, 16, lz, rgb(76, 80, 88), 'iron');
    g.set(14, 15, lz, rgb(76, 80, 88), 'iron');
  }
  g.set(14, 16, 5, rgb(228, 190, 84), 'brass');
  g.set(14, 15, 5, rgb(86, 90, 98), 'iron');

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
      subFamily: 'door',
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
  subFamily: 'door',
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
