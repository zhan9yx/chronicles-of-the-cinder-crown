/**
 * @file src/content/packs/furnishings/int_d03_lighting_hearth_seating/int_d03_brass_mirror_back_wall_sconce.js
 * Wave INT-D03 — Brass Reflector Wall Sconce (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d03_brass_mirror_back_wall_sconce';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '黄铜反光镜面壁灯';
const DISPLAY_NAME_EN = 'Brass Reflector Wall Sconce';
const MATERIAL_KEYS = Object.freeze(['brass', 'glass', 'plaster', 'iron']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'lighting',
  'interior',
  'wall_sconce',
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'wall',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.14,
  roomTypes: Object.freeze(['parlor', 'manor_hall', 'study']),
  cultures: Object.freeze(['morningstar', 'ironvein']),
  wealthTiers: Object.freeze([2, 3]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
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
              const w = mk === 'iron' ? 5 : (mk === 'plaster' ? 4 : (mk === 'glass' ? 3 : 1));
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

function buildGrid() {
  // 13 x 18 x 8 @ 0.03125m -> 0.4063m x 0.5625m x 0.25m
  const W = 13;
  const H = 18;
  const D = 8;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = 6;

  // Repousse oval brass wall frame & concave reflective mirror backplate (y=2..17)
  for (let y = 2; y <= 17; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const dx = (x - cx) / 5.6;
      const dy = (y - 9.5) / 7.6;
      const r = Math.hypot(dx, dy);
      if (r > 1.0) continue;
      const ang = Math.atan2(dy, dx);
      const repousse = Math.sin(ang * 12) * 12 + ((x + y) & 1) * 4;

      g.set(x, y, 0, rgb(166 + repousse * 0.5, 130 + repousse * 0.4, 52), 'brass');
      if (r >= 0.72) {
        g.set(x, y, 1, rgb(206 + repousse, 168 + repousse * 0.8, 68 + repousse * 0.4), 'brass');
        if (r >= 0.84) {
          g.set(x, y, 2, rgb(222 + repousse, 184 + repousse * 0.8, 78 + repousse * 0.4), 'brass');
        }
      } else {
        // Concave reflective glass mirror inset
        const sheen = Math.round((1 - r) * 32 + Math.sin(x * 0.7 - y * 0.5) * 10);
        g.set(x, y, 1, rgb(168 + sheen, 188 + sheen, 204 + sheen), 'glass');
      }
    }
  }

  // Bottom shell scroll grounded at y=0
  for (let x = 4; x <= 8; x += 1) {
    g.set(x, 1, 0, rgb(192, 154, 62), 'brass');
    g.set(x, 1, 1, rgb(212, 174, 72), 'brass');
  }
  for (let x = 5; x <= 7; x += 1) {
    g.set(x, 0, 1, rgb(204, 166, 66), 'brass');
    g.set(x, 0, 2, rgb(218, 180, 76), 'brass');
  }
  g.set(cx, 1, 2, rgb(224, 188, 82), 'brass');

  // Curved brass S-arm projecting out to z=6
  const armPts = [
    [cx, 5, 1], [cx, 5, 2], [cx, 4, 2], [cx, 4, 3], [cx, 4, 4], [cx, 5, 4], [cx, 5, 5], [cx, 6, 5], [cx, 6, 6],
  ];
  for (const [ax, ay, az] of armPts) {
    g.set(ax, ay, az, rgb(212 + (az * 3), 172 + (az * 2), 68), 'brass');
  }

  // Drip pan at y=7, z=4..7
  for (let z = 4; z <= 7; z += 1) {
    for (let x = cx - 2; x <= cx + 2; x += 1) {
      if (Math.hypot(x - cx, z - 5.5) <= 2.15) {
        g.set(x, 7, z, rgb(220, 180, 76), 'brass');
      }
    }
  }

  // Unlit ivory plaster beeswax candle (y=8..13, z=5..6)
  for (let y = 8; y <= 13; y += 1) {
    const shade = ((y & 1) === 0 ? 4 : -4);
    for (let z = 5; z <= 6; z += 1) {
      for (let x = cx - 1; x <= cx + 1; x += 1) {
        if (Math.abs(x - cx) === 1 && y === 13 && z === 6) continue;
        g.set(x, y, z, rgb(236 + shade, 228 + shade, 204 + shade), 'plaster');
      }
    }
  }

  // Dark unlit iron wick tip (y=14, NO emissive_lamp!)
  g.set(cx, 14, 5, rgb(42, 40, 44), 'iron');
  g.set(cx, 15, 5, rgb(36, 34, 38), 'iron');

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
      subFamily: 'wall_sconce',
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
  subFamily: 'wall_sconce',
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
