/**
 * @file src/content/packs/props/common_12_repair_kits_and_notice_boards/com_rep_crank_whetstone_stand.js
 * Wave COMMON-12 Slice 1: Hand-Crank Stone Whetstone Stand (手摇磨刀石架) — Rule #9 Dry Hollow Drip Basin
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_rep_crank_whetstone_stand';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';
export const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'stone', 'iron']);
export const DEFAULT_RECIPE = 'quench_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'basin',
    capacity_ml: 2800,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 0.625,
    min: Object.freeze([0.25, 0.4375, 0.3125]),
    max: Object.freeze([0.8125, 0.625, 0.6875]),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: '手摇磨刀石架',
  nameEn: 'Hand-Crank Stone Whetstone Stand',
  category: CATEGORY,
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
    tags: Object.freeze(['common_12', 'whetstone', 'prop', 'dry_shell', 'common_everyday']),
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
  const W = 20;
  const H = 20;
  const D = 18;
  const g = grid(W, H, D, VOXEL_SIZE);

  const OAK = 0x825e3b;
  const OAK_DARK = 0x5f4228;
  const ENDGRAIN = 0xa98256;
  const STONE = 0x7d8085;
  const IRON = 0x4b5158;

  // 1) Four compact workshop legs grounded at y=0
  for (let y = 0; y <= 9; y += 1) {
    const flare = y <= 2 ? 1 : 0;
    for (const [lx, lz] of [
      [3 - flare, 3], [3 - flare, 12],
      [13 + flare, 3], [13 + flare, 12],
    ]) {
      g.set(lx, y, lz, shade(OAK_DARK, y * 2 - 8), 'timber');
      g.set(lx + 1, y, lz, shade(OAK, y * 2 - 6), 'timber');
    }
  }

  // Lower horizontal stretcher frame (y=3)
  for (let x = 3; x <= 14; x += 1) {
    g.set(x, 3, 3, shade(OAK_DARK, (x % 3) * 4 - 4), 'timber');
    g.set(x, 3, 12, shade(OAK_DARK, (x % 3) * 4 - 4), 'timber');
  }
  for (let z = 3; z <= 12; z += 1) {
    g.set(4, 3, z, shade(OAK_DARK, (z % 2) * 5 - 3), 'timber');
    g.set(13, 3, z, shade(OAK_DARK, (z % 2) * 5 - 3), 'timber');
  }

  // 2) Upper timber table frame & tool rest bar (y=9..10)
  for (let x = 3; x <= 14; x += 1) {
    for (const uz of [3, 4, 11, 12]) {
      g.set(x, 9, uz, shade(OAK, (x % 4) * 3 - 4), 'timber');
    }
  }
  for (let z = 3; z <= 12; z += 1) {
    g.set(3, 9, z, shade(ENDGRAIN, (z % 3) * 4), 'endgrain');
    g.set(14, 9, z, shade(ENDGRAIN, (z % 3) * 4), 'endgrain');
  }
  // Small angled iron knife rest bar protruding on left (-X) rim
  for (let z = 5; z <= 10; z += 1) {
    g.set(2, 10, z, shade(IRON, 12), 'iron');
    g.set(3, 10, z, shade(IRON, 6), 'iron');
  }

  // 3) Hollow dry wooden/tin drip basin nestled below wheel (x=4..13, y=7..9, z=5..10)
  // Physically empty air interior (x=5..12, y=8..9, z=6..9 === 0)!
  for (let y = 7; y <= 9; y += 1) {
    for (let z = 5; z <= 10; z += 1) {
      for (let x = 4; x <= 13; x += 1) {
        const isBottom = y === 7;
        const isWall = x === 4 || x === 13 || z === 5 || z === 10;
        if (!isBottom && !isWall) continue;
        // Thin iron inner drip rim lining at y=9
        const isLiner = y === 9 && isWall;
        g.set(x, y, z, shade(isLiner ? IRON : OAK_DARK, (x - 8.5) * 2 + (z - 7.5) * 2), isLiner ? 'iron' : 'timber');
      }
    }
  }

  // 4) Sturdy upright bearing cheeks supporting the wheel axle (centered at x=8.5, y=13.5)
  for (const uz of [3, 12]) {
    for (let y = 10; y <= 14; y += 1) {
      g.set(7, y, uz, shade(OAK, y * 2 - 12), 'timber');
      g.set(8, y, uz, shade(OAK, y * 2 - 10), 'timber');
      g.set(9, y, uz, shade(OAK_DARK, y * 2 - 12), 'timber');
      g.set(10, y, uz, shade(OAK_DARK, y * 2 - 10), 'timber');
    }
    // Iron pillow bearing straps
    g.set(8, 13, uz, shade(IRON, 12), 'iron');
    g.set(9, 13, uz, shade(IRON, 16), 'iron');
    g.set(8, 14, uz, shade(IRON, 4), 'iron');
    g.set(9, 14, uz, shade(IRON, 4), 'iron');
  }

  // 5) Circular stone sharpening wheel (center x=8.5, y=13.5, z=6..9, radius=3.9)
  for (let z = 6; z <= 9; z += 1) {
    for (let y = 9; y <= 18; y += 1) {
      for (let x = 4; x <= 13; x += 1) {
        const d = Math.hypot(x - 8.5, y - 13.5);
        if (d > 3.95 || d < 0.75) continue;
        const ang = Math.atan2(y - 13.5, x - 8.5);
        const dress = Math.round(Math.sin(ang * 10.0) * 9 + (d > 3.1 ? 10 : -5));
        g.set(x, y, z, shade(STONE, dress), 'stone');
      }
    }
  }

  // 6) Iron axle through wheel + S-curve hand crank + wooden grip handle on +Z side (z=13..16)
  for (let z = 2; z <= 14; z += 1) {
    g.set(8, 13, z, shade(IRON, 10 + (z - 8)), 'iron');
    g.set(9, 13, z, shade(IRON, 6 + (z - 8)), 'iron');
  }
  // S-curve hand crank arm sweeping up-and-out at z=14
  g.set(10, 13, 14, shade(IRON, 12), 'iron');
  g.set(10, 14, 14, shade(IRON, 16), 'iron');
  g.set(11, 14, 14, shade(IRON, 12), 'iron');
  g.set(11, 15, 14, shade(IRON, 18), 'iron');
  g.set(12, 15, 14, shade(IRON, 14), 'iron');
  // Turned wooden crank handle knob protruding at z=15..16
  g.set(12, 15, 15, shade(ENDGRAIN, 12), 'endgrain');
  g.set(12, 15, 16, shade(OAK, 18), 'timber');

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
