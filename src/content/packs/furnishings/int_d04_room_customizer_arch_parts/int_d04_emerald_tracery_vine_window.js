/**
 * @file src/content/packs/furnishings/int_d04_room_customizer_arch_parts/int_d04_emerald_tracery_vine_window.js
 * Wave INT-D04 — Emerald Carved-Vine Tracery Window (0.0625m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d04_emerald_tracery_vine_window';
export const VOXEL_SIZE = 0.0625;

const DISPLAY_NAME_ZH = '翡翠雕藤花窗内框';
const DISPLAY_NAME_EN = 'Emerald Carved-Vine Tracery Window';
const MATERIAL_KEYS = Object.freeze(['timber', 'foliage', 'glass', 'brass']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'room_customizer',
  'window',
  'verdant',
  'wall',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0,
  roomTypes: Object.freeze(['sanctuary', 'parlor', 'library']),
  cultures: Object.freeze(['verdant']),
  wealthTiers: Object.freeze([2, 3]),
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
              const w = mk === 'brass' ? 5 : (mk === 'foliage' ? 4 : (mk === 'glass' ? 3 : 1));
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
  const n = Math.sin(x * 0.4 + y * 0.3 + z * 0.5) * 7 + ((x + y) & 1) * 3;
  return rgb(98 + n, 68 + n * 0.7, 42 + n * 0.5);
}

function leaf(x, y, z) {
  const n = Math.cos(x * 0.7 + y * 0.5) * 12 + ((x ^ y) & 1) * 5;
  return rgb(56 + n * 0.5, 134 + n, 66 + n * 0.6);
}

function buildGrid() {
  // 22 x 24 x 6 @ 0.0625m -> 1.375m x 1.5m x 0.375m
  const W = 22;
  const H = 24;
  const D = 6;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = (W - 1) / 2;

  for (let y = 2; y < H; y += 1) {
    const isArch = y > 13;
    const archR = isArch ? Math.sqrt(Math.max(0, 1 - ((y - 13) / 10.5) ** 2)) : 1.0;
    const outerHW = isArch ? 10.5 * archR : 10.5;
    const innerHW = isArch ? Math.max(0.5, 7.6 * Math.sqrt(Math.max(0, 1 - ((y - 13) / 7.8) ** 2))) : 7.6;

    for (let x = 0; x < W; x += 1) {
      const adx = Math.abs(x - cx);
      if (adx > outerHW) continue;
      const inPane = y >= 4 && y <= 20 && adx <= innerHW;

      if (inPane) {
        // Recessed pale-amber / jade stained glass at z=1
        const glow = Math.round(Math.sin(y * 0.45 + x * 0.35) * 16);
        const jade = y > 13 || adx > 4.2;
        g.set(
          x,
          y,
          1,
          jade ? rgb(118 + glow, 192 + glow, 152 + glow) : rgb(216 + glow, 212 + glow, 152 + glow),
          'glass',
        );
        // Organic intertwining vine tracery mullions at z=2..3
        const vineWave = Math.sin((y - 4) * 0.45) * 2.2;
        const isTracery = Math.abs(x - (cx + vineWave)) < 0.75
          || Math.abs(x - (cx - vineWave)) < 0.75
          || (y === 13);
        if (isTracery) {
          g.set(x, y, 2, wood(x, y, 2), 'timber');
          g.set(x, y, 3, leaf(x, y, 3), 'foliage');
        }
      } else {
        // Carved timber arched frame (z=0..4)
        for (let z = 0; z <= 4; z += 1) {
          if (z === 4 && adx < outerHW - 1.4 && y < 21) continue;
          g.set(x, y, z, wood(x, y, z), 'timber');
        }
        // Foliage vine relief wrapping frame front
        if (adx >= innerHW && adx <= innerHW + 1.5 && (y % 2 === 0)) {
          g.set(x, y, 4, leaf(x, y, 4), 'foliage');
        }
      }
    }
  }

  // Brass buds along vine arch crest
  const buds = [[cx, 21], [cx - 4, 19], [cx + 4, 19], [cx - 7, 13], [cx + 7, 13], [cx, 13]];
  for (const [bx, by] of buds) {
    g.set(Math.round(bx), Math.round(by), 4, rgb(222, 184, 76), 'brass');
    g.set(Math.round(bx), Math.round(by), 3, rgb(212, 174, 68), 'brass');
  }

  // Projecting carved windowsill & twin corbels grounded at y=0 (z=0..5)
  for (let x = 0; x < W; x += 1) {
    for (let z = 0; z <= 5; z += 1) {
      g.set(x, 3, z, wood(x, 3, z), 'timber');
      if (z <= 4) g.set(x, 2, z, wood(x, 2, z), 'timber');
    }
  }
  for (const bx of [2, 3, W - 4, W - 3]) {
    for (let z = 0; z <= 4; z += 1) {
      g.set(bx, 1, z, wood(bx, 1, z), 'timber');
      if (z <= 3) g.set(bx, 0, z, wood(bx, 0, z), 'timber');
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
