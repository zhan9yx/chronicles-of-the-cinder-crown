/**
 * @file src/content/packs/props/common_12_repair_kits_and_notice_boards/com_rep_treadle_grindstone_bench.js
 * Wave COMMON-12 Slice 1: Foot-Treadle Pine Grindstone Bench (脚踏松木砂轮磨刀凳) — Rule #9 Dry Hollow Trough
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_rep_treadle_grindstone_bench';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'furnishing';
export const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'stone', 'iron']);
export const DEFAULT_RECIPE = 'quench_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'trough',
    capacity_ml: 4500,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 0.75,
    min: Object.freeze([0.375, 0.5625, 0.375]),
    max: Object.freeze([0.75, 0.75, 0.6875]),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: '脚踏松木砂轮磨刀凳',
  nameEn: 'Foot-Treadle Pine Grindstone Bench',
  category: CATEGORY,
  role: 'workbench',
  interactionType: 'use',
  interactionSockets: Object.freeze([
    Object.freeze({
      socketId: 'use_front',
      kind: 'stand',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.85 }),
      }),
    }),
  ]),
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  defaultRecipe: DEFAULT_RECIPE,
  fluidContainers,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['common_12', 'grindstone', 'furnishing', 'dry_shell', 'common_everyday']),
  }),
});

function shade(hex, d) {
  const r = Math.max(0, Math.min(255, ((hex >>> 16) & 0xff) + d));
  const g = Math.max(0, Math.min(255, ((hex >>> 8) & 0xff) + Math.round(d * 0.94)));
  const b = Math.max(0, Math.min(255, (hex & 0xff) + Math.round(d * 0.88)));
  return (r << 16) | (g << 8) | b;
}

function downsampleLod1(src, pitch) {
  const dX = Math.max(1, Math.ceil(src.dimX / 2));
  const dY = Math.max(1, Math.ceil(src.dimY / 2));
  const dZ = Math.max(1, Math.ceil(src.dimZ / 2));
  const out = grid(dX, dY, dZ, pitch);
  for (let y = 0; y < dY; y += 1) {
    for (let z = 0; z < dZ; z += 1) {
      for (let x = 0; x < dX; x += 1) {
        let picked = 0;
        let mat = null;
        for (let dy = 0; dy < 2 && !picked; dy += 1) {
          for (let dz = 0; dz < 2 && !picked; dz += 1) {
            for (let dx = 0; dx < 2 && !picked; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
                if (v) {
                  picked = v & 0xffffff;
                  mat = src.materialKeys[(v >>> 24) - 1] || 'timber';
                }
              }
            }
          }
        }
        if (mat) out.set(x, y, z, picked, mat);
      }
    }
  }
  return out;
}

function buildGrid() {
  const W = 28;
  const H = 22;
  const D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);

  const PINE = 0xa98253;
  const PINE_DARK = 0x826038;
  const ENDGRAIN = 0xc39c6e;
  const STONE = 0x7a7d80;
  const IRON = 0x4b5158;

  // 1) Four splayed pine legs grounded at y=0
  for (let y = 0; y <= 9; y += 1) {
    const leanX = Math.floor((9 - y) * 0.2);
    const leanZ = Math.floor((9 - y) * 0.15);
    for (const [bx, bz] of [[5 - leanX, 3 - leanZ], [5 - leanX, 11 + leanZ], [22 + leanX, 3 - leanZ], [22 + leanX, 11 + leanZ]]) {
      g.set(bx, y, bz, shade(PINE_DARK, y * 2 - 8), 'timber');
      g.set(bx, y, bz + 1, shade(PINE, y * 2 - 10), 'timber');
    }
  }

  // Lower stretcher rails & crossbars connecting legs (y=3)
  for (let x = 4; x <= 23; x += 1) {
    g.set(x, 3, 3, shade(PINE_DARK, (x % 3) * 3 - 4), 'timber');
    g.set(x, 3, 12, shade(PINE_DARK, (x % 3) * 3 - 4), 'timber');
  }
  for (let z = 3; z <= 12; z += 1) {
    g.set(5, 3, z, shade(PINE_DARK, (z % 2) * 4), 'timber');
    g.set(22, 3, z, shade(PINE_DARK, (z % 2) * 4), 'timber');
  }

  // 2) Main horizontal bench beams (x=3..24, y=9..10, z=4..11)
  for (let z = 4; z <= 11; z += 1) {
    for (let x = 3; x <= 24; x += 1) {
      const isRail = z === 4 || z === 5 || z === 10 || z === 11;
      if (isRail) {
        g.set(x, 9, z, shade(PINE, (x % 4) * 3 - 4), 'timber');
        g.set(x, 10, z, shade(PINE, (x % 4) * 3 + 2), 'timber');
      }
      // Straddle saddle seat on right half (x=15..23)
      if (x >= 15 && x <= 23 && z >= 5 && z <= 10) {
        g.set(x, 10, z, shade(ENDGRAIN, Math.round(Math.sin((x - 19) * 0.7) * 8)), 'endgrain');
        g.set(x, 11, z, shade(PINE, (z - 7.5) * 3 + (x - 19) * 1.5), 'timber');
      }
    }
  }

  // 3) Hollow dry wetting trough underneath the grindstone wheel (x=6..12, y=8..11, z=5..10)
  // Physically carved empty air interior (x=7..11, y=9..11, z=6..9 === 0)!
  for (let y = 8; y <= 11; y += 1) {
    for (let z = 5; z <= 10; z += 1) {
      for (let x = 6; x <= 12; x += 1) {
        const isBottom = y === 8;
        const isWall = x === 6 || x === 12 || z === 5 || z === 10;
        if (!isBottom && !isWall) continue;
        g.set(x, y, z, shade(y === 11 ? ENDGRAIN : PINE_DARK, (x - 9) * 2 + (z - 7.5) * 2), y === 11 ? 'endgrain' : 'timber');
      }
    }
  }

  // 4) A-frame timber uprights cradling the grindstone axle (centered at x=9, y=15)
  for (const uz of [4, 11]) {
    for (let y = 10; y <= 16; y += 1) {
      const spread = Math.round((15 - y) * 0.35);
      g.set(9 - spread, y, uz, shade(PINE, y * 2 - 14), 'timber');
      g.set(9 + spread, y, uz, shade(PINE_DARK, y * 2 - 14), 'timber');
    }
    // Iron pillow bearing cap at axle height
    g.set(9, 15, uz, shade(IRON, 14), 'iron');
    g.set(9, 16, uz, shade(IRON, 6), 'iron');
  }

  // 5) Circular chiseled stone grindstone wheel (center x=9, y=15, z=6..9, radius=4.4)
  for (let z = 6; z <= 9; z += 1) {
    for (let y = 10; y <= 20; y += 1) {
      for (let x = 4; x <= 14; x += 1) {
        const d = Math.hypot(x - 9, y - 15);
        if (d > 4.45 || d < 0.8) continue;
        // Chiseled radial stone facets along rim
        const ang = Math.atan2(y - 15, x - 9);
        const facet = Math.round(Math.sin(ang * 12.0) * 8 + (d > 3.5 ? 10 : -6));
        g.set(x, y, z, shade(STONE, facet), 'stone');
      }
    }
  }

  // 6) Iron crank axle passing through wheel + offset crank arm on +Z side (z=12..13)
  for (let z = 3; z <= 13; z += 1) {
    g.set(9, 15, z, shade(IRON, 10 + (z - 8) * 1.5), 'iron');
  }
  // Crank throw arm stepping down from axle
  g.set(9, 14, 13, shade(IRON, 4), 'iron');
  g.set(9, 13, 13, shade(IRON, 8), 'iron');
  g.set(10, 13, 13, shade(IRON, 16), 'iron');

  // 7) Connecting rod linking crank throw down to wooden foot treadle (y=2..4)
  for (let y = 4; y <= 13; y += 1) {
    g.set(10, y, 13, shade(IRON, -4 + y), 'iron');
  }
  // Pivoted wooden foot treadle lever resting along y=2..4
  for (let x = 6; x <= 15; x += 1) {
    const ty = x <= 10 ? 3 : 2;
    g.set(x, ty, 12, shade(PINE, (x - 10) * 2), 'timber');
    g.set(x, ty, 13, shade(PINE_DARK, (x - 10) * 2), 'timber');
  }
  // Treadle heel stop connecting back to stretcher rail
  g.set(15, 3, 12, shade(PINE_DARK, -6), 'timber');
  g.set(6, 3, 12, shade(PINE, 4), 'timber');

  g.pruneFloatingVoxels?.();
  return g;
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
    dryShell: true,
    dryShellOnly: true,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    fluidContainers,
  });
  return { ...handle, grid: g, furnishingMeta };
}

export function buildVisual(opts = {}, ctx = {}) {
  return build(ITEM_ID, opts, ctx);
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const ASSET_ENTRY = Object.freeze({
  ...furnishingMeta,
  furnishingMeta,
  atomicSpec,
  defaultRecipe: DEFAULT_RECIPE,
  dryShell: true,
  dryShellOnly: true,
  initialVolumeLiters: 0,
  fluidContainers,
  build,
  buildVisual,
  createInstance,
});

export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([entry]);
export default entry;
