/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_alchemy_botanical_chart_pair.js
 * Wave INT-D02 — Alchemy Botanical Wall Chart Pair (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_alchemy_botanical_chart_pair';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '炼金草本双联挂图';
const DISPLAY_NAME_EN = 'Alchemy Botanical Wall Chart Pair';
const MATERIAL_KEYS = Object.freeze(['timber', 'fabric', 'foliage', 'brass']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_art_plaque',
  'concord_emerald_bough',
  'neutral_mistfen_apothecary_coven',
  'wall',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.03,
  roomTypes: Object.freeze(['apothecary', 'study', 'library']),
  cultures: Object.freeze(['verdant']),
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
              const w = mk === 'brass' ? 4 : (mk === 'foliage' ? 3 : (mk === 'fabric' ? 2 : 1));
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
  const g = Math.sin(x * 0.4 + y * 0.25) * 6 + ((x + y) & 1) * 3;
  return rgb(104 + g, 68 + g * 0.7, 38 + g * 0.5);
}

function buildGrid() {
  // 40 x 31 x 5 @ 0.03125m -> 1.25m x 0.9688m x 0.1563m
  const W = 40;
  const H = 31;
  const D = 5;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Shared top carved timber mounting rail (y=28..30, x=0..39) ensuring comps === 1
  for (let x = 0; x < W; x += 1) {
    const isFinial = x <= 1 || x >= W - 2;
    g.set(x, 29, 0, wood(x, 29, 0), 'timber');
    g.set(x, 29, 1, wood(x, 29, 1), 'timber');
    g.set(x, 29, 2, isFinial ? rgb(212, 174, 72) : wood(x, 29, 2), isFinial ? 'brass' : 'timber');
    g.set(x, 28, 1, wood(x, 28, 1), 'timber');
    g.set(x, 30, 1, wood(x, 30, 1), 'timber');
    if (isFinial) {
      g.set(x, 29, 3, rgb(224, 184, 80), 'brass');
    }
  }

  // Twin side-by-side botanical scroll charts
  const scrolls = [
    { x0: 2, x1: 17, kind: 'leaf_herb' },
    { x0: 22, x1: 37, kind: 'root_flower' },
  ];

  for (const s of scrolls) {
    const cx = (s.x0 + s.x1) / 2;

    // Brass suspension clips connecting rail y=28 to top dowel y=25
    for (const cxClip of [s.x0 + 3, s.x1 - 3]) {
      for (let y = 25; y <= 28; y += 1) {
        g.set(cxClip, y, 2, rgb(214, 176, 74), 'brass');
        g.set(cxClip, y, 1, rgb(186, 148, 58), 'brass');
      }
    }

    // Top & bottom wooden scroll dowels (z=1..4)
    for (let x = s.x0 - 1; x <= s.x1 + 1; x += 1) {
      const cap = x === s.x0 - 1 || x === s.x1 + 1;
      for (const dy of [25, 1]) {
        g.set(x, dy, 1, wood(x, dy, 1), 'timber');
        g.set(x, dy, 2, cap ? rgb(212, 174, 72) : wood(x, dy, 2), cap ? 'brass' : 'timber');
        g.set(x, dy, 3, cap ? rgb(222, 184, 82) : wood(x, dy, 3), cap ? 'brass' : 'timber');
      }
      g.set(x, 0, 2, cap ? rgb(206, 166, 68) : wood(x, 0, 2), cap ? 'brass' : 'timber');
    }

    // Scroll parchment sheet y=2..24, z=1..2
    for (let y = 2; y <= 24; y += 1) {
      for (let x = s.x0; x <= s.x1; x += 1) {
        const n = Math.sin(x * 0.41 + y * 0.33) * 8 + ((x + y) & 1) * 3;
        const border = x === s.x0 || x === s.x1 || y === 2 || y === 24;
        const col = border
          ? rgb(146 + n * 0.5, 118 + n * 0.4, 76 + n * 0.3)
          : rgb(222 + n, 206 + n * 0.9, 166 + n * 0.7);
        g.set(x, y, 1, rgb(186 + n * 0.6, 168 + n * 0.5, 130 + n * 0.4), 'fabric');
        g.set(x, y, 2, col, 'fabric');

        // Botanical specimen relief at z=3 (and z=4 for central blossom/leaf rib)
        const dx = x - cx;
        if (s.kind === 'leaf_herb') {
          const isStem = Math.abs(dx - Math.sin((y - 6) * 0.25) * 1.1) < 0.7 && y >= 5 && y <= 20;
          const isLeaf = (y >= 9 && y <= 19)
            && Math.abs(Math.abs(dx) - (2.8 - Math.abs(y - 14) * 0.25)) < 1.35
            && (y % 3 !== 0);
          const isRoot = y >= 3 && y <= 6 && Math.abs(dx) <= (6 - y) * 1.1 && ((x + y) & 1) === 0;
          if (isStem || isLeaf) {
            g.set(x, y, 3, rgb(56 + n, 128 + n, 62 + n * 0.6), 'foliage');
            if (isStem && y >= 10 && y <= 18) {
              g.set(x, y, 4, rgb(74, 152, 76), 'foliage');
            }
          } else if (isRoot) {
            g.set(x, y, 3, rgb(136, 98, 56), 'timber');
          }
          // Alchemical gold sigil above herb
          if (y === 21 && Math.abs(dx) <= 2.2) {
            g.set(x, y, 3, rgb(212, 170, 68), 'brass');
          }
        } else {
          const isStem = Math.abs(dx) < 0.7 && y >= 7 && y <= 18;
          const flowerR = Math.hypot(dx, y - 19);
          const isFlower = flowerR <= 3.1;
          const isLeaf = y >= 10 && y <= 14 && Math.abs(dx) >= 1.2 && Math.abs(dx) <= 4.2 && Math.abs(y - 12) <= 1.2;
          const isRoot = y >= 3 && y <= 7 && Math.abs(dx) <= (7 - y) * 1.1;
          if (isFlower) {
            g.set(x, y, 3, flowerR < 1.4 ? rgb(224, 182, 68) : rgb(136, 86, 156), flowerR < 1.4 ? 'brass' : 'foliage');
            if (flowerR < 1.4) g.set(x, y, 4, rgb(232, 194, 78), 'brass');
          } else if (isStem || isLeaf) {
            g.set(x, y, 3, rgb(64 + n, 136 + n, 72 + n * 0.6), 'foliage');
          } else if (isRoot) {
            g.set(x, y, 3, rgb(156, 118, 68), 'timber');
          }
        }
      }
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
