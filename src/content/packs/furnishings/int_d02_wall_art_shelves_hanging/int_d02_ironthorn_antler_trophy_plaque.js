/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_ironthorn_antler_trophy_plaque.js
 * Wave INT-D02 — Ironthorn Stag Antler Trophy Plaque (0.03125m pitch)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_ironthorn_antler_trophy_plaque';
export const VOXEL_SIZE = 0.03125;

const DISPLAY_NAME_ZH = '铁棘鹿角狩猎盾牌';
const DISPLAY_NAME_EN = 'Ironthorn Stag Antler Trophy Plaque';
const MATERIAL_KEYS = Object.freeze(['timber', 'plaster', 'fur', 'iron']);
const WORLD_TAGS = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_art_plaque',
  'marches_ironthorn',
  'wall',
]);
const INTERIOR_PLACEMENT = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.12,
  roomTypes: Object.freeze(['lodge', 'tavern', 'manor_hall']),
  cultures: Object.freeze(['frosthold']),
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
              const w = mk === 'iron' ? 4 : (mk === 'plaster' ? 3 : (mk === 'fur' ? 2 : 1));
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

function drawTube(g, x0, y0, z0, x1, y1, z1, r0, r1, colFn, mat) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 3));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const rad = r0 + (r1 - r0) * t;
    const rr = Math.ceil(rad);
    for (let dy = -rr; dy <= rr; dy += 1) {
      for (let dz = -rr; dz <= rr; dz += 1) {
        for (let dx = -rr; dx <= rr; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > rad * rad + 0.35) continue;
          const vx = Math.round(cx + dx);
          const vy = Math.round(cy + dy);
          const vz = Math.round(cz + dz);
          if (vx >= 0 && vx < g.dimX && vy >= 0 && vy < g.dimY && vz >= 0 && vz < g.dimZ) {
            g.set(vx, vy, vz, colFn(vx, vy, vz, t), mat);
          }
        }
      }
    }
  }
}

function buildGrid() {
  // 37 x 34 x 12 @ 0.03125m -> 1.1563m x 1.0625m x 0.375m
  const W = 37;
  const H = 34;
  const D = 12;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = (W - 1) / 2;

  // Dark pine & iron-strapped hunting shield (y=0..24, z=0..2)
  for (let y = 0; y <= 24; y += 1) {
    const t = y / 24;
    const hw = y >= 15 ? 9.5 : 9.5 * Math.pow(t / (15 / 24), 0.72);
    for (let x = 0; x < W; x += 1) {
      const adx = Math.abs(x - cx);
      if (adx > hw) continue;
      const n = Math.sin(x * 0.45 + y * 0.3) * 6 + ((x + y) & 1) * 3;
      const isEdge = adx > hw - 1.5 || y === 0 || y >= 23;
      const isStrap = Math.abs(y - 7) <= 0.7 || Math.abs(y - 19) <= 0.7;
      g.set(x, y, 0, rgb(48 + n, 34 + n * 0.6, 24 + n * 0.4), 'timber');
      g.set(x, y, 1, rgb(64 + n, 44 + n * 0.6, 30 + n * 0.4), 'timber');
      if (isEdge || isStrap) {
        g.set(x, y, 2, rgb(78 + n * 0.4, 82 + n * 0.4, 88 + n * 0.4), 'iron');
      } else {
        g.set(x, y, 2, rgb(72 + n, 50 + n * 0.6, 34 + n * 0.4), 'timber');
      }
    }
  }

  // Sculpted 3D stag head/neck fur boss projecting forward (z=2..8, y=5..19)
  for (let y = 5; y <= 19; y += 1) {
    for (let z = 2; z <= 8; z += 1) {
      const tz = (z - 2) / 6;
      const rx = 5.4 - tz * 2.2;
      const cy = 12.5 - tz * 2.2;
      const ry = 6.2 - tz * 2.6;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d > 1.0) continue;
        const n = Math.sin(x * 0.9 + y * 0.7 + z * 0.5) * 8;
        const isSkullPlate = y >= 13 && y <= 17 && z >= 4 && Math.abs(x - cx) <= 2.8;
        if (isSkullPlate) {
          g.set(x, y, z, rgb(212 + n * 0.5, 204 + n * 0.5, 186 + n * 0.4), 'plaster');
        } else {
          g.set(x, y, z, rgb(118 + n, 82 + n * 0.8, 52 + n * 0.6), 'fur');
        }
      }
    }
  }

  // Dark iron nose cap & brow rivet studs
  g.set(Math.round(cx), 9, 9, rgb(42, 42, 46), 'iron');
  g.set(Math.round(cx) - 1, 9, 9, rgb(42, 42, 46), 'iron');
  g.set(Math.round(cx) + 1, 9, 9, rgb(42, 42, 46), 'iron');
  g.set(Math.round(cx), 9, 8, rgb(48, 46, 48), 'iron');

  // Sweeping multi-tined 3D branching antlers curving outward, upward, and forward into +Z (up to z=11)
  const antlerCol = (x, y, z, t) => rgb(198 - t * 28, 184 - t * 28, 152 - t * 24);
  for (const side of [-1, 1]) {
    const bx = cx + side * 2.2;
    // Main sweeping beam
    drawTube(g, bx, 16, 4, cx + side * 8.5, 21, 7, 1.35, 1.15, antlerCol, 'plaster');
    drawTube(g, cx + side * 8.5, 21, 7, cx + side * 14.5, 27, 9, 1.15, 0.9, antlerCol, 'plaster');
    drawTube(g, cx + side * 14.5, 27, 9, cx + side * 16.5, 32, 10, 0.9, 0.65, antlerCol, 'plaster');
    // Forward brow tine
    drawTube(g, cx + side * 5.2, 18.2, 5.5, cx + side * 6.5, 22, 10.5, 0.95, 0.6, antlerCol, 'plaster');
    // Mid upward tine
    drawTube(g, cx + side * 10.5, 23, 7.6, cx + side * 9.5, 30, 10, 0.9, 0.6, antlerCol, 'plaster');
    // Outer upper fork tine
    drawTube(g, cx + side * 13.5, 26, 8.6, cx + side * 16.5, 31, 6.5, 0.85, 0.55, antlerCol, 'plaster');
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
