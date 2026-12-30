/**
 * @file src/content/packs/furnishings/int_d03_lighting_hearth_seating/int_d03_brass_three_arm_candelabra.js
 * Wave INT-D03 — Brass Three-Arm Tabletop Candelabra (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_brass_three_arm_candelabra';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '黄铜三臂桌台烛台';
const DISPLAY_NAME_EN = 'Brass Three-Arm Tabletop Candelabra';
const MATERIAL_KEYS = Object.freeze(['brass', 'plaster', 'iron']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'lighting',
  'interior',
  'table_lamp',
  'kingdom_morningstar',
  'universal',
  'table',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'tabletop_clutter',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['parlor', 'dining_room', 'study']),
  cultures: Object.freeze(['morningstar', 'universal']),
  wealthTiers: Object.freeze([2, 3]),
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
              const w = mk === 'iron' ? 5 : (mk === 'plaster' ? 4 : 1);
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

function brass(x, y, z) {
  const s = Math.sin(y * 0.9 + x * 0.5) * 12;
  return rgb(212 + s, 172 + s * 0.8, 68 + s * 0.4);
}

function buildGrid() {
  // 16 x 17 x 7 @ 0.03125m -> 0.5m x 0.5313m x 0.2188m
  const W = 16;
  const H = 17;
  const D = 7;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 7;
  const cz = 3;

  // Stepped ornate brass pedestal base (y=0..2)
  for (let y = 0; y <= 2; y += 1) {
    const rad = y === 0 ? 3.4 : (y === 1 ? 2.6 : 1.8);
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= rad) {
          g.set(x, y, z, brass(x, y, z), 'brass');
        }
      }
    }
  }

  // Baluster stem (y=3..9)
  for (let y = 3; y <= 9; y += 1) {
    const wide = y === 5 || y === 6;
    for (let z = cz - (wide ? 1 : 0); z <= cz + (wide ? 1 : 0); z += 1) {
      for (let x = cx - (wide ? 1 : 0); x <= cx + (wide ? 1 : 0); x += 1) {
        g.set(x, y, z, brass(x, y, z), 'brass');
      }
    }
  }

  // Scrolled side arms branching out to x=2 and x=12 (6-connected)
  for (const side of [-1, 1]) {
    g.set(cx + side * 1, 7, cz, brass(cx + side * 1, 7, cz), 'brass');
    g.set(cx + side * 2, 7, cz, brass(cx + side * 2, 7, cz), 'brass');
    g.set(cx + side * 2, 6, cz, brass(cx + side * 2, 6, cz), 'brass');
    g.set(cx + side * 3, 6, cz, brass(cx + side * 3, 6, cz), 'brass');
    g.set(cx + side * 4, 6, cz, brass(cx + side * 4, 6, cz), 'brass');
    g.set(cx + side * 4, 7, cz, brass(cx + side * 4, 7, cz), 'brass');
    g.set(cx + side * 5, 7, cz, brass(cx + side * 5, 7, cz), 'brass');
    g.set(cx + side * 5, 8, cz, brass(cx + side * 5, 8, cz), 'brass');
  }

  // 3 drip pans & unlit ivory plaster taper candles + iron wick tips
  const cups = [
    { x: cx - 5, yBase: 8, topY: 13 },
    { x: cx, yBase: 10, topY: 15 },
    { x: cx + 5, yBase: 8, topY: 13 },
  ];
  for (const cup of cups) {
    for (let z = cz - 1; z <= cz + 1; z += 1) {
      for (let x = cup.x - 1; x <= cup.x + 1; x += 1) {
        g.set(x, cup.yBase, z, brass(x, cup.yBase, z), 'brass');
      }
    }
    for (let y = cup.yBase + 1; y <= cup.topY; y += 1) {
      const v = ((y & 1) === 0 ? 4 : -4);
      g.set(cup.x, y, cz, rgb(238 + v, 230 + v, 206 + v), 'plaster');
    }
    g.set(cup.x, cup.topY + 1, cz, rgb(42, 40, 44), 'iron');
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
