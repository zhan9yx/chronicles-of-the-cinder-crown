/**
 * @file src/content/packs/props/common_12_repair_kits_and_notice_boards/com_rep_coarse_whetstone_tray.js
 * Wave COMMON-12 Slice 1: Oiled Slate Whetstone & Honing Tray (粗石磨刀槽托盘) — Rule #9 Dry Hollow Compartment
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_rep_coarse_whetstone_tray';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'prop';
export const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'stone', 'ashlar', 'brass']);
export const DEFAULT_RECIPE = 'quench_water';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'tray_basin',
    capacity_ml: 450,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 0.125,
    min: Object.freeze([0.09375, 0.03125, 0.09375]),
    max: Object.freeze([0.34375, 0.125, 0.34375]),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: '粗石磨刀槽托盘',
  nameEn: 'Oiled Slate Whetstone & Honing Tray',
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
    mounts: Object.freeze(['tabletop', 'floor']),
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
  const W = 28;
  const H = 10;
  const D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);

  const TIMBER = 0x7c5737;
  const ENDGRAIN = 0xa88257;
  const COARSE_STONE = 0x5c6268;
  const FINE_ASHLAR = 0x9aa0a6;
  const BRASS = 0xc59a45;

  // 1) Mortised timber tray base (x=2..25, y=0..4, z=2..11) with proud corner finger joints
  for (let z = 2; z <= 11; z += 1) {
    for (let x = 2; x <= 25; x += 1) {
      // Grounded corner feet lift at y=0
      const isFoot = (x <= 5 || x >= 22) && (z <= 4 || z >= 9);
      if (isFoot) {
        g.set(x, 0, z, shade(TIMBER, -10), 'timber');
      }
      // Solid tray bottom floor at y=1
      g.set(x, 1, z, shade(TIMBER, (x % 4) * 3 - 4), 'timber');
    }
  }

  // Outer tray perimeter walls (y=2..4) + central mortised divider wall (x=11)
  // Left basin (x=3..10, y=2..4, z=3..10) is a physically HOLLOW DRY COMPARTMENT!
  for (let y = 2; y <= 4; y += 1) {
    for (let z = 2; z <= 11; z += 1) {
      for (let x = 2; x <= 25; x += 1) {
        const onOuter = x === 2 || x === 25 || z === 2 || z === 11;
        const onDivider = x === 11;
        if (!onOuter && !onDivider) continue;
        const isCornerJoint = (x === 2 || x === 25) && (z === 2 || z === 11);
        const isRim = y === 4;
        const mat = isRim || isCornerJoint ? 'endgrain' : 'timber';
        const col = shade(mat === 'endgrain' ? ENDGRAIN : TIMBER, (x % 3) * 3 + y * 2 - 8);
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Proud finger-joint endgrain tenons stepping +1 voxel outside left/right ends
  for (const ty of [2, 4]) {
    for (const tz of [3, 6, 9]) {
      g.set(1, ty, tz, shade(ENDGRAIN, 8), 'endgrain');
      g.set(26, ty, tz, shade(ENDGRAIN, 8), 'endgrain');
    }
  }

  // 2) Two-grit sharpening block nestled in right cradle (x=13..23, y=2..6, z=4..9)
  // Bottom layer: coarse dark slate stone grit
  for (let y = 2; y <= 4; y += 1) {
    for (let z = 4; z <= 9; z += 1) {
      for (let x = 13; x <= 23; x += 1) {
        const speck = ((x * 5 + z * 11 + y * 3) % 5) * 4 - 8;
        g.set(x, y, z, shade(COARSE_STONE, speck), 'stone');
      }
    }
  }
  // Top layer: fine light ashlar honing stone with subtle honed dish relief
  for (let y = 5; y <= 6; y += 1) {
    for (let z = 4; z <= 9; z += 1) {
      for (let x = 13; x <= 23; x += 1) {
        // Gentle bevel on outer rim of top honing face
        if (y === 6 && (x === 13 || x === 23) && (z === 4 || z === 9)) continue;
        const speck = ((x * 7 + z * 3) % 4) * 4 - 4;
        g.set(x, y, z, shade(FINE_ASHLAR, speck + (y === 6 ? 8 : -4)), 'ashlar');
      }
    }
  }

  // 3) Proud brass locking wedges pinning the two-grit whetstone tightly in its mortise
  for (const wz of [5, 8]) {
    // Left wedge at x=12
    g.set(12, 2, wz, shade(BRASS, -8), 'brass');
    g.set(12, 3, wz, shade(BRASS, 4), 'brass');
    g.set(12, 4, wz, shade(BRASS, 14), 'brass');
    // Right wedge at x=24
    g.set(24, 2, wz, shade(BRASS, -8), 'brass');
    g.set(24, 3, wz, shade(BRASS, 4), 'brass');
    g.set(24, 4, wz, shade(BRASS, 14), 'brass');
  }
  // Brass corner clamp plates along front rim
  g.set(2, 3, 1, shade(BRASS, 12), 'brass');
  g.set(25, 3, 1, shade(BRASS, 12), 'brass');
  g.set(2, 3, 12, shade(BRASS, 12), 'brass');
  g.set(25, 3, 12, shade(BRASS, 12), 'brass');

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
