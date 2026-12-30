/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_smithy_hammer_chisel_pegboard.js
 * Wave INT-D02 Slice W3 - Blacksmith Hammer and Chisel Pegboard (0.03125m pitch, front +Z)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_smithy_hammer_chisel_pegboard';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '铁匠锻锤凿具壁挂板';
export const displayNameEn = 'Blacksmith Hammer and Chisel Pegboard';

const MATERIAL_KEYS = Object.freeze(['timber', 'forged_metal', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.07,
  roomTypes: Object.freeze(['smithy', 'workshop']),
  cultures: Object.freeze(['ironvein', 'universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_rack_clock',
  'commonwealth_copperanvil',
  'universal',
  'wall',
]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['wall']),
    tags: worldTags,
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_int_d02_wall_art_shelves_hanging',
  name: displayNameZh,
  nameEn: displayNameEn,
  displayNameZh,
  displayNameEn,
  category: CATEGORY,
  worldRole: 'workstation',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

const MAT_PRIORITY = { brass: 3, forged_metal: 2, timber: 1 };

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function boardWood(x, y, z) {
  const g = Math.sin(x * 0.4 + y * 0.12) * 8 + (x % 6 === 0 ? -7 : 2);
  return rgb(118 + g, 84 + g * 0.72, 52 + g * 0.48);
}

function frameWood(x, y, z) {
  const g = Math.sin(x * 0.25 + y * 0.25) * 7;
  return rgb(76 + g, 50 + g * 0.7, 30 + g * 0.45);
}

function forgedSteel(x, y, z) {
  const glint = Math.sin(x * 0.9 + y * 0.7 + z) * 14;
  return rgb(114 + glint, 118 + glint, 126 + glint);
}

function brassColor(x, y, z) {
  const g = Math.sin(x * 1.1 + y * 0.8 + z) * 16;
  return rgb(204 + g, 162 + g * 0.85, 76 + g * 0.5);
}

function buildGrid() {
  const W = 37, H = 27, D = 7;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Rear cleats at z=0
  for (let x = 2; x <= 34; x += 1) {
    g.set(x, 22, 0, frameWood(x, 22, 0), 'timber');
    g.set(x, 5, 0, frameWood(x, 5, 0), 'timber');
  }

  // Pegboard plank backing (z=1..2)
  for (let y = 1; y <= 25; y += 1) {
    for (let x = 1; x <= 35; x += 1) {
      g.set(x, y, 1, boardWood(x, y, 1), 'timber');
      if ((x % 3 !== 0 || y % 3 !== 0) || x <= 2 || x >= 34 || y <= 2 || y >= 24) {
        g.set(x, y, 2, boardWood(x, y, 2), 'timber');
      }
    }
  }

  // Heavy stepped perimeter frame (z=2..3, grounded at y=0)
  for (let y = 0; y <= 26; y += 1) {
    for (const fx of [0, 1, 35, 36]) {
      g.set(fx, y, 1, frameWood(fx, y, 1), 'timber');
      g.set(fx, y, 2, frameWood(fx, y, 2), 'timber');
      g.set(fx, y, 3, frameWood(fx, y, 3), 'timber');
    }
  }
  for (let x = 0; x <= 36; x += 1) {
    for (const fy of [0, 1, 25, 26]) {
      g.set(x, fy, 1, frameWood(x, fy, 1), 'timber');
      g.set(x, fy, 2, frameWood(x, fy, 2), 'timber');
      g.set(x, fy, 3, frameWood(x, fy, 3), 'timber');
    }
  }

  // Tool holder cleats at y=19 & y=9
  for (let x = 2; x <= 34; x += 1) {
    g.set(x, 19, 3, frameWood(x, 19, 3), 'timber');
    g.set(x, 9, 3, frameWood(x, 9, 3), 'timber');
  }

  // 3 varied forged_metal + timber hammers (sledge x=6, cross-peen x=13, ball-peen x=20)
  // Sledge hammer
  for (let y = 5; y <= 21; y += 1) g.set(6, y, 4, boardWood(6, y, 4), 'timber');
  g.set(6, 19, 3, frameWood(6, 19, 3), 'timber');
  for (let x = 3; x <= 9; x += 1) {
    for (let y = 20; y <= 22; y += 1) {
      g.set(x, y, 4, forgedSteel(x, y, 4), 'forged_metal');
      g.set(x, y, 5, forgedSteel(x, y, 5), 'forged_metal');
    }
  }
  // Cross-peen hammer
  for (let y = 7; y <= 21; y += 1) g.set(13, y, 4, boardWood(13, y, 4), 'timber');
  for (let x = 10; x <= 16; x += 1) {
    g.set(x, 20, 4, forgedSteel(x, 20, 4), 'forged_metal');
    g.set(x, 20, 5, forgedSteel(x, 20, 5), 'forged_metal');
    if (x >= 11 && x <= 15) g.set(x, 21, 4, forgedSteel(x, 21, 4), 'forged_metal');
  }
  // Ball-peen hammer
  for (let y = 8; y <= 21; y += 1) g.set(20, y, 4, boardWood(20, y, 4), 'timber');
  for (let x = 18; x <= 22; x += 1) {
    g.set(x, 20, 4, forgedSteel(x, 20, 4), 'forged_metal');
    g.set(x, 20, 5, forgedSteel(x, 20, 5), 'forged_metal');
  }
  g.set(22, 21, 5, forgedSteel(22, 21, 5), 'forged_metal');
  g.set(18, 21, 5, forgedSteel(18, 21, 5), 'forged_metal');

  // 3 chisels/punches racked along lower cleat (x=24, 27, 30)
  for (const cx of [24, 27, 30]) {
    g.set(cx, 9, 4, brassColor(cx, 9, 4), 'brass');
    for (let y = 10; y <= 14; y += 1) g.set(cx, y, 4, boardWood(cx, y, 4), 'timber');
    for (let y = 4; y <= 8; y += 1) {
      g.set(cx, y, 4, forgedSteel(cx, y, 4), 'forged_metal');
      if (y === 4) g.set(cx, y, 5, forgedSteel(cx, y, 5), 'forged_metal');
    }
  }

  // Brass calipers hung on right upper peg (x=30, y=19..24)
  g.set(30, 22, 3, brassColor(30, 22, 3), 'brass');
  g.set(30, 22, 4, brassColor(30, 22, 4), 'brass');
  for (let i = 0; i <= 5; i += 1) {
    const dy = 21 - i;
    const spread = i <= 2 ? i : 4 - i;
    g.set(30 - spread, dy, 4, brassColor(30 - spread, dy, 4), 'brass');
    g.set(30 + spread, dy, 4, brassColor(30 + spread, dy, 4), 'brass');
    g.set(30 - spread, dy, 5, brassColor(30 - spread, dy, 5), 'brass');
    g.set(30 + spread, dy, 5, brassColor(30 + spread, dy, 5), 'brass');
  }
  // Caliper pivot hinge + cross screw
  for (let x = 28; x <= 32; x += 1) g.set(x, 18, 5, brassColor(x, 18, 5), 'brass');

  // Brass corner plaques on frame
  for (const [bx, by] of [[1, 1], [35, 1], [1, 25], [35, 25]]) {
    g.set(bx, by, 4, brassColor(bx, by, 4), 'brass');
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleLod1(g0, pitch) {
  const W = Math.max(1, Math.ceil(g0.dimX / 2));
  const H = Math.max(1, Math.ceil(g0.dimY / 2));
  const D = Math.max(1, Math.ceil(g0.dimZ / 2));
  const g1 = grid(W, H, D, pitch);
  for (let y = 0; y < H; y += 1) {
    for (let z = 0; z < D; z += 1) {
      for (let x = 0; x < W; x += 1) {
        let bestPri = -1, bestCol = 0, bestMat = null;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx < g0.dimX && sy < g0.dimY && sz < g0.dimZ) {
                const v = g0.get(sx, sy, sz);
                if (v !== 0) {
                  const mk = g0.materialKeys[((v >>> 24) & 0xff) - 1] || null;
                  const pri = MAT_PRIORITY[mk] || 0;
                  if (pri > bestPri) { bestPri = pri; bestCol = v & 0xffffff; bestMat = mk; }
                }
              }
            }
          }
        }
        if (bestMat) g1.set(x, y, z, bestCol, bestMat);
      }
    }
  }
  g1.pruneFloatingVoxels();
  return g1;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (maybeCtx || opts) : (maybeOpts || opts);
  const lodLevel = opts?.lodLevel ?? opts?.lod ?? ctx?.lodLevel ?? 0;
  const g0 = buildGrid();
  const g = lodLevel >= 1 ? downsampleLod1(g0, VOXEL_SIZE * 2) : g0;
  if (typeof opts?.inspectGrid === 'function') opts.inspectGrid(g);
  if (typeof ctx?.inspectGrid === 'function' && ctx.inspectGrid !== opts?.inspectGrid) ctx.inspectGrid(g);
  const handle = finish(id, g, { ...opts, lodLevel: 0, lod: 0 }, {
    category: CATEGORY,
    voxelSizeMeters: g.voxelSizeMeters,
    materialKeys: MATERIAL_KEYS,
    atomicSpec,
    furnishingMeta,
  });
  return { ...handle, grid: g, furnishingMeta };
}

export const buildVisual = build;
export const createInstance = build;

export const entry = Object.freeze({
  ...furnishingMeta,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
