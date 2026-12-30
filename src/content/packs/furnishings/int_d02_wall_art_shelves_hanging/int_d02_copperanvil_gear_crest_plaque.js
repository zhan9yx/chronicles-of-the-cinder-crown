/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_copperanvil_gear_crest_plaque.js
 * Wave INT-D02 — Copperanvil Gear Crest Wall Plaque (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_copperanvil_gear_crest_plaque';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '铜砧精工齿轮浮雕徽章';
const DISPLAY_NAME_EN = 'Copperanvil Gear Crest Wall Plaque';
const MATERIAL_KEYS = Object.freeze(['stone', 'brass', 'forged_metal']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_art_plaque',
  'commonwealth_copperanvil',
  'wall',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.06,
  roomTypes: Object.freeze(['smithy', 'guild_hall', 'workshop']),
  cultures: Object.freeze(['ironvein']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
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
              const w = mk === 'brass' ? 4 : (mk === 'forged_metal' ? 3 : 1);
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

function drawGear(g, gx, gy, rOuter, rInner, teeth, zStart, zEnd, colFn, mat) {
  for (let y = Math.floor(gy - rOuter - 2); y <= Math.ceil(gy + rOuter + 2); y += 1) {
    for (let x = Math.floor(gx - rOuter - 2); x <= Math.ceil(gx + rOuter + 2); x += 1) {
      if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY) continue;
      const dx = x - gx;
      const dy = y - gy;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const tooth = Math.sin(ang * teeth) > 0.15 ? 1.6 : 0;
      if (r <= rOuter + tooth && r >= rInner) {
        for (let z = zStart; z <= zEnd; z += 1) {
          g.set(x, y, z, colFn(x, y, z), mat);
        }
      }
    }
  }
}

function buildGrid() {
  // 31 x 31 x 7 @ 0.03125m -> 0.9688m x 0.9688m x 0.2188m
  const S = 31;
  const D = 7;
  const g = grid(S, S, D, VOXEL_SIZE);
  const c = (S - 1) / 2;

  // Beveled hexagonal dark basalt stone & forged_metal rim backing (z=0..2)
  for (let y = 0; y < S; y += 1) {
    for (let x = 0; x < S; x += 1) {
      const adx = Math.abs(x - c);
      const ady = Math.abs(y - c);
      const hex = Math.max(ady, adx * 0.866 + ady * 0.5);
      if (hex > 15.0) continue;
      const n = Math.sin(x * 0.5 + y * 0.4) * 5 + ((x + y) & 1) * 3;

      g.set(x, y, 0, rgb(52 + n, 54 + n, 58 + n), 'stone');
      g.set(x, y, 1, rgb(60 + n, 62 + n, 66 + n), 'stone');
      if (hex >= 13.0) {
        g.set(x, y, 2, rgb(124 + n, 128 + n, 136 + n), 'forged_metal');
        g.set(x, y, 3, rgb(148 + n, 152 + n, 160 + n), 'forged_metal');
      } else {
        g.set(x, y, 2, rgb(68 + n, 70 + n, 76 + n), 'stone');
      }
    }
  }

  // Interlocking multi-layered 3D brass cogwheels (z=3..4)
  const brass = (x, y, z) => rgb(208 + ((x + y + z) & 1) * 10, 166 + (z * 4), 66);
  drawGear(g, c, c, 9.5, 4.5, 10, 3, 4, brass, 'brass');
  drawGear(g, c - 6.5, c + 6.5, 4.5, 1.5, 8, 3, 4, brass, 'brass');
  drawGear(g, c + 6.5, c - 6.5, 4.5, 1.5, 8, 3, 4, brass, 'brass');

  // Raised forged_metal smith's anvil emblem (z=3..6)
  for (let y = 9; y <= 16; y += 1) {
    let x0 = c - 4;
    let x1 = c + 4;
    if (y === 9 || y === 10) { x0 = c - 6; x1 = c + 6; }
    else if (y >= 11 && y <= 12) { x0 = c - 3; x1 = c + 3; }
    else if (y >= 13 && y <= 14) { x0 = c - 5; x1 = c + 6; }
    else { x0 = c - 7; x1 = c + 8; }
    for (let x = Math.round(x0); x <= Math.round(x1); x += 1) {
      g.set(x, y, 3, rgb(142, 146, 154), 'forged_metal');
      g.set(x, y, 4, rgb(166, 170, 180), 'forged_metal');
      g.set(x, y, 5, rgb(192, 196, 206), 'forged_metal');
    }
  }

  // Raised forged_metal hammer crossing above anvil (z=5..6)
  for (let y = 16; y <= 23; y += 1) {
    g.set(Math.round(c), y, 4, rgb(124, 92, 54), 'brass');
    g.set(Math.round(c), y, 5, rgb(198, 162, 68), 'brass');
  }
  for (let x = Math.round(c - 4); x <= Math.round(c + 4); x += 1) {
    for (let y = 21; y <= 24; y += 1) {
      g.set(x, y, 4, rgb(156, 160, 170), 'forged_metal');
      g.set(x, y, 5, rgb(186, 192, 202), 'forged_metal');
      g.set(x, y, 6, rgb(212, 218, 228), 'forged_metal');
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
  worldRole: 'decoration',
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
