/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_bounty_notice_pinboard.js
 * Wave INT-D02 — Adventurer Bounty Notice Pinboard (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_bounty_notice_pinboard';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '冒险者悬赏公告软木板';
const DISPLAY_NAME_EN = 'Adventurer Bounty Notice Pinboard';
const MATERIAL_KEYS = Object.freeze(['timber', 'thatch', 'fabric', 'iron']);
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
  wallClearanceM: 0.05,
  roomTypes: Object.freeze(['tavern', 'guild_hall', 'shop']),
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
              const w = mk === 'iron' ? 4 : (mk === 'fabric' ? 3 : (mk === 'thatch' ? 2 : 1));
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

function timber(x, y, z) {
  const g = Math.sin(x * 0.42 + y * 0.25) * 6 + ((x + y) & 1) * 3;
  return rgb(96 + g, 64 + g * 0.7, 36 + g * 0.5);
}

function buildGrid() {
  // 42 x 32 x 7 @ 0.03125m -> 1.3125m x 1.0m x 0.2188m
  const W = 42;
  const H = 32;
  const D = 7;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Heavy timber frame & recessed cork (thatch) board
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const ex = Math.min(x, W - 1 - x);
      const ey = Math.min(y, H - 1 - y);
      const isFrame = ex <= 2 || ey <= 2;

      g.set(x, y, 0, timber(x, y, 0), 'timber');
      g.set(x, y, 1, timber(x, y, 1), 'timber');

      if (isFrame) {
        g.set(x, y, 2, timber(x, y, 2), 'timber');
        g.set(x, y, 3, timber(x, y, 3), 'timber');
      } else {
        const n = Math.sin(x * 0.9 + y * 0.7) * 9 + ((x ^ y) & 1) * 6;
        g.set(x, y, 2, rgb(146 + n, 112 + n * 0.8, 72 + n * 0.6), 'thatch');
      }
    }
  }

  // Overhanging protective top hood molding (+3v into +Z, z=3..6)
  for (let x = 0; x < W; x += 1) {
    for (let z = 3; z <= 6; z += 1) {
      g.set(x, H - 1, z, timber(x, H - 1, z), 'timber');
      if (z <= 5) g.set(x, H - 2, z, timber(x, H - 2, z), 'timber');
    }
  }

  // 6 overlapping +1v proud pinned parchment bounty flyers (fabric) with iron tack pins & wax seals
  const flyers = [
    { x0: 4, y0: 15, x1: 12, y1: 26, z: 3, tint: [224, 210, 174] },
    { x0: 14, y0: 14, x1: 23, y1: 25, z: 3, tint: [216, 198, 158] },
    { x0: 25, y0: 16, x1: 35, y1: 26, z: 3, tint: [228, 214, 182] },
    { x0: 6, y0: 4, x1: 15, y1: 14, z: 4, tint: [222, 204, 166] },
    { x0: 18, y0: 5, x1: 27, y1: 15, z: 4, tint: [232, 218, 188] },
    { x0: 29, y0: 4, x1: 37, y1: 14, z: 3, tint: [214, 196, 156] },
  ];

  for (const f of flyers) {
    for (let y = f.y0; y <= f.y1; y += 1) {
      for (let x = f.x0; x <= f.x1; x += 1) {
        const n = ((x + y) & 1) * 4;
        const isText = y >= f.y0 + 3 && y <= f.y1 - 3 && (y % 2 === 0) && x > f.x0 + 1 && x < f.x1 - 1;
        const col = isText
          ? rgb(78 + n, 66 + n, 54 + n)
          : rgb(f.tint[0] - n, f.tint[1] - n, f.tint[2] - n);
        g.set(x, y, f.z, col, 'fabric');
        // Bridge down to cork z=2 for z=4 overlapping flyers
        if (f.z === 4) g.set(x, y, 3, col, 'fabric');
      }
    }
    // Red wax seal at bottom center
    const sx = Math.round((f.x0 + f.x1) / 2);
    g.set(sx, f.y0 + 1, f.z, rgb(168, 38, 34), 'fabric');
    // Iron tack pin at top center
    g.set(sx, f.y1 - 1, f.z, rgb(92, 96, 104), 'iron');
    g.set(sx, f.y1 - 1, Math.min(D - 1, f.z + 1), rgb(118, 122, 132), 'iron');
  }

  // Pinned iron dagger impaling upper-right flyer (z=4..6)
  for (let i = 0; i <= 5; i += 1) {
    g.set(34 + (i >= 4 ? 1 : 0), 21 + i, 4, i < 2 ? rgb(172, 178, 188) : rgb(86, 56, 36), i < 2 ? 'iron' : 'timber');
    g.set(34 + (i >= 4 ? 1 : 0), 21 + i, 5, i < 2 ? rgb(198, 204, 214) : rgb(108, 72, 46), i < 2 ? 'iron' : 'timber');
  }
  g.set(33, 23, 5, rgb(112, 118, 126), 'iron');
  g.set(35, 23, 5, rgb(112, 118, 126), 'iron');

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
