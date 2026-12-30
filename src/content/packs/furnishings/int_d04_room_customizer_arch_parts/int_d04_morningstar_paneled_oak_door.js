/**
 * @file src/content/packs/furnishings/int_d04_room_customizer_arch_parts/int_d04_morningstar_paneled_oak_door.js
 * Wave INT-D04 — Morningstar Six-Panel Oak Interior Door (0.0625m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_morningstar_paneled_oak_door';
export const VOXEL_SIZE = 0.0625;

const DISPLAY_NAME_ZH = '晨星六格雕板橡木内门';
const DISPLAY_NAME_EN = 'Morningstar Six-Panel Oak Interior Door';
const MATERIAL_KEYS = Object.freeze(['timber', 'stone', 'brass']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'room_customizer',
  'door',
  'morningstar',
  'wall',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['parlor', 'manor_hall', 'bedroom']),
  cultures: Object.freeze(['morningstar']),
  wealthTiers: Object.freeze([2, 3]),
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
              const w = mk === 'brass' ? 5 : (mk === 'stone' ? 3 : 1);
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

function oak(x, y, z, tone = 0) {
  const n = Math.sin(x * 0.4 + y * 0.25 + z * 0.5) * 6 + ((x + y) & 1) * 3;
  return rgb(118 + tone + n, 76 + tone * 0.7 + n * 0.7, 42 + tone * 0.5 + n * 0.5);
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
      const n = ((x + z) & 1) * 6;
      g.set(x, 0, z, rgb(124 + n, 126 + n, 130 + n), 'stone');
    }
  }

  // Molded oak doorjamb & stepped pediment architrave header
  for (let y = 1; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const isJamb = x <= 2 || x >= W - 3;
      const isHeader = y >= H - 4;
      if (isJamb || isHeader) {
        const zEnd = y >= H - 2 ? 5 : 4;
        for (let z = 0; z <= zEnd; z += 1) {
          g.set(x, y, z, oak(x, y, z, isHeader ? -10 : -6), 'timber');
        }
      }
    }
  }
  // Stepped pediment crown molding
  for (let x = 2; x <= W - 3; x += 1) {
    g.set(x, H - 1, 5, rgb(212, 174, 72), 'brass');
  }

  // Door leaf with 6 deep 3D beveled coffered panels (x=3..16, y=1..31, z=1..4)
  const panelBands = [
    { y0: 3, y1: 10 },
    { y0: 13, y1: 21 },
    { y0: 24, y1: 29 },
  ];
  const panelCols = [
    { x0: 4, x1: 8 },
    { x0: 11, x1: 15 },
  ];
  for (let y = 1; y <= 31; y += 1) {
    for (let x = 3; x <= 16; x += 1) {
      let inPanel = false;
      let panelCore = false;
      for (const pb of panelBands) {
        for (const pc of panelCols) {
          if (x >= pc.x0 && x <= pc.x1 && y >= pb.y0 && y <= pb.y1) {
            inPanel = true;
            if (x > pc.x0 && x < pc.x1 && y > pb.y0 && y < pb.y1) panelCore = true;
          }
        }
      }
      g.set(x, y, 2, oak(x, y, 2, inPanel ? -14 : 6), 'timber');
      if (!inPanel || panelCore) {
        g.set(x, y, 3, oak(x, y, 3, panelCore ? 14 : 4), 'timber');
        g.set(x, y, 1, oak(x, y, 1, panelCore ? 10 : 2), 'timber');
      }
    }
  }

  // Brass lever handles & escutcheon plates seated on solid right door stile x=16 (z=1..3 solid)
  for (let y = 14; y <= 17; y += 1) {
    g.set(16, y, 4, rgb(218, 178, 72), 'brass');
    g.set(16, y, 0, rgb(218, 178, 72), 'brass');
  }
  // +Z front lever handle projecting to z=5 and sweeping inward to x=14..16
  g.set(16, 15, 5, rgb(232, 194, 86), 'brass');
  g.set(15, 15, 5, rgb(236, 198, 90), 'brass');
  g.set(14, 15, 5, rgb(232, 194, 86), 'brass');
  // -Z rear lever handle sweeping inward to x=14..16
  g.set(15, 15, 0, rgb(232, 194, 86), 'brass');
  g.set(14, 15, 0, rgb(228, 190, 82), 'brass');

  // Brass hinges on left jamb
  for (const hy of [6, 16, 26]) {
    g.set(2, hy, 4, rgb(212, 172, 68), 'brass');
    g.set(3, hy, 4, rgb(212, 172, 68), 'brass');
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
