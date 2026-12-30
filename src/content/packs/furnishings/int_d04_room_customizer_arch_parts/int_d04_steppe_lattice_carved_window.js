/**
 * @file src/content/packs/furnishings/int_d04_room_customizer_arch_parts/int_d04_steppe_lattice_carved_window.js
 * Wave INT-D04 — Steppe Carved Lattice Interior Window (0.0625m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_steppe_lattice_carved_window';
export const VOXEL_SIZE = 0.0625;

const DISPLAY_NAME_ZH = '草原雕木菱格内窗';
const DISPLAY_NAME_EN = 'Steppe Carved Lattice Interior Window';
const MATERIAL_KEYS = Object.freeze(['timber', 'glass', 'brass']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'room_customizer',
  'window',
  'sunspire',
  'wall',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['lodge', 'inn_room', 'shop']),
  cultures: Object.freeze(['sunspire']),
  wealthTiers: Object.freeze([1, 2]),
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
              const w = mk === 'brass' ? 5 : (mk === 'glass' ? 3 : 1);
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

function cedar(x, y, z) {
  const n = Math.sin(x * 0.45 + y * 0.25 + z * 0.5) * 8 + ((x + y) & 1) * 3;
  return rgb(146 + n, 96 + n * 0.7, 52 + n * 0.5);
}

function buildGrid() {
  // 22 x 24 x 6 @ 0.0625m -> 1.375m x 1.5m x 0.375m
  const W = 22;
  const H = 24;
  const D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);

  for (let y = 2; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const ex = Math.min(x, W - 1 - x);
      const ey = Math.min(y - 2, H - 1 - y);
      const isFrame = ex <= 2 || ey <= 2;

      if (isFrame) {
        for (let z = 0; z <= 4; z += 1) {
          const isCorner = ex <= 2 && ey <= 2;
          if (z === 4 && !isCorner && (ex === 2 || ey === 2)) continue;
          const isBoss = isCorner && ex === 1 && ey === 1 && z >= 3;
          g.set(x, y, z, isBoss ? rgb(222, 182, 74) : cedar(x, y, z), isBoss ? 'brass' : 'timber');
        }
      } else {
        // Warm recessed amber glass pane at z=1
        const tint = Math.round(Math.sin(x * 0.4 + y * 0.5) * 14);
        g.set(x, y, 1, rgb(216 + tint, 198 + tint, 152 + tint), 'glass');
        // 3D geometric diamond/star wooden lattice screen at z=2..3
        const d1 = Math.abs((x + y) % 6 - 3);
        const d2 = Math.abs((x - y + 30) % 6 - 3);
        const isLattice = d1 === 0 || d2 === 0;
        const isStarNode = d1 === 0 && d2 === 0;
        if (isLattice) {
          g.set(x, y, 2, cedar(x, y, 2), 'timber');
          if (isStarNode) {
            g.set(x, y, 3, rgb(220, 180, 72), 'brass');
          } else if ((x + y) % 2 === 0) {
            g.set(x, y, 3, cedar(x, y, 3), 'timber');
          }
        }
      }
    }
  }

  // Stepped carved windowsill & corner corbels grounded at y=0 (z=0..5)
  for (let x = 0; x < W; x += 1) {
    for (let z = 0; z <= 5; z += 1) {
      g.set(x, 3, z, cedar(x, 3, z), 'timber');
      if (z <= 4) g.set(x, 2, z, cedar(x, 2, z), 'timber');
    }
  }
  for (const bx of [2, 3, W - 4, W - 3]) {
    for (let z = 0; z <= 4; z += 1) {
      g.set(bx, 1, z, cedar(bx, 1, z), 'timber');
      if (z <= 3) g.set(bx, 0, z, cedar(bx, 0, z), 'timber');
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
