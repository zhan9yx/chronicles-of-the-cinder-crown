/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_realm_campaign_map_framed.js
 * Wave INT-D02 — Framed Realm Campaign Map (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_realm_campaign_map_framed';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '装裱王国疆域舆图';
const DISPLAY_NAME_EN = 'Framed Realm Campaign Map';
const MATERIAL_KEYS = Object.freeze(['timber', 'fabric', 'brass']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_art_plaque',
  'kingdom_morningstar',
  'universal',
  'wall',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.04,
  roomTypes: Object.freeze(['study', 'guild_hall', 'barracks']),
  cultures: Object.freeze(['morningstar', 'universal']),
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
              const w = mk === 'brass' ? 4 : (mk === 'fabric' ? 2 : 1);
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

function oakGrain(x, y, z) {
  const g = Math.sin(x * 0.45 + y * 0.18 + z * 0.6) * 7 + ((x + y) & 1) * 3;
  return rgb(92 + g, 58 + g * 0.7, 34 + g * 0.5);
}

function buildGrid() {
  // 46 x 34 x 6 @ 0.03125m -> 1.4375m x 1.0625m x 0.1875m
  const W = 46;
  const H = 34;
  const D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Rear wall cleat bar at z=0
  for (let x = 8; x <= W - 9; x += 1) {
    g.set(x, H - 5, 0, oakGrain(x, H - 5, 0), 'timber');
    g.set(x, 4, 0, oakGrain(x, 4, 0), 'timber');
  }

  // Backing board z=1
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      g.set(x, y, 1, oakGrain(x, y, 1), 'timber');
    }
  }

  // Stepped carved oak frame molding (z=2..4)
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const ex = Math.min(x, W - 1 - x);
      const ey = Math.min(y, H - 1 - y);
      const edge = Math.min(ex, ey);
      if (edge <= 3) {
        const isCorner = ex <= 3 && ey <= 3;
        g.set(x, y, 2, oakGrain(x, y, 2), 'timber');
        if (edge <= 2) {
          g.set(x, y, 3, isCorner && (ex === 1 || ey === 1) ? rgb(206, 168, 72) : oakGrain(x, y, 3), isCorner && (ex === 1 || ey === 1) ? 'brass' : 'timber');
        }
        if (edge === 0 || edge === 1) {
          g.set(x, y, 4, isCorner ? rgb(216, 178, 82) : rgb(78 + ((x + y) & 1) * 4, 48, 28), isCorner ? 'brass' : 'timber');
        }
      } else {
        // Parchment topological realm map at z=2
        const n = Math.sin(x * 0.22 + y * 0.19) * 0.5 + Math.cos(x * 0.13 - y * 0.27) * 0.5;
        const elev = n + Math.exp(-(((x - 16) ** 2 + (y - 20) ** 2) / 55)) * 1.1
          + Math.exp(-(((x - 31) ** 2 + (y - 16) ** 2) / 45)) * 0.9;
        const riverY = 14 + Math.sin(x * 0.18) * 3.8 + (x - 22) * 0.08;
        const isRiver = Math.abs(y - riverY) < 0.95 && x >= 8 && x <= 38;
        const isCoast = elev < -0.25;
        const isGrid = (x % 8 === 0 || y % 8 === 0);

        let col = rgb(212 + n * 16, 188 + n * 14, 140 + n * 10);
        if (isCoast) {
          col = rgb(72 + n * 10, 118 + n * 12, 138 + n * 12);
        } else if (isRiver) {
          col = rgb(68, 122, 152);
        } else if (elev > 0.95) {
          col = rgb(146 + n * 12, 124 + n * 10, 96 + n * 8);
        } else if (isGrid) {
          col = rgb(172, 146, 104);
        }
        g.set(x, y, 2, col, 'fabric');

        // +1v raised mountain ridge relief at z=3
        if (elev > 1.05 && edge > 4) {
          g.set(x, y, 3, rgb(138 + ((x + y) & 1) * 10, 112, 86), 'fabric');
        }
      }
    }
  }

  // Compass rose at lower-right corner (36, 9, z=3)
  g.set(36, 9, 3, rgb(224, 184, 78), 'brass');
  g.set(36, 10, 3, rgb(212, 172, 70), 'brass');
  g.set(36, 8, 3, rgb(186, 146, 56), 'brass');
  g.set(35, 9, 3, rgb(186, 146, 56), 'brass');
  g.set(37, 9, 3, rgb(212, 172, 70), 'brass');

  // Raised brass/enamel campaign marker pins (z=3..5)
  const pins = [
    [13, 21, rgb(212, 62, 54)],
    [22, 18, rgb(232, 194, 84)],
    [29, 23, rgb(56, 114, 196)],
    [33, 14, rgb(212, 62, 54)],
    [18, 11, rgb(66, 152, 88)],
  ];
  for (const [px, py, pcol] of pins) {
    g.set(px, py, 3, rgb(198, 158, 62), 'brass');
    g.set(px, py, 4, pcol, 'brass');
    g.set(px, py, 5, pcol, 'brass');
  }

  // Bottom brass plaque nameplate
  for (let x = 18; x <= 27; x += 1) {
    g.set(x, 1, 5, rgb(214, 174, 74), 'brass');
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
