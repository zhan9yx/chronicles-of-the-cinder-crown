/**
 * @file src/content/packs/furnishings/common_13_tavern_beds_carts_livestock/com_pen_feed_scoop_barrel_dry.js
 * Wave COMMON-13 Slice 5: Grain Barrel With Wooden Feed Scoop (带舀斗干粮木桶) — Rule #9 Dry Hollow Barrel
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_pen_feed_scoop_barrel_dry';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';
export const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'iron', 'brass']);
export const DEFAULT_RECIPE = 'grain_heap';
export const defaultRecipe = DEFAULT_RECIPE;
export const dryShell = true;
export const dryShellOnly = true;
export const initialVolumeLiters = 0;

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'primary_cavity',
    shape: 'barrel',
    capacity_ml: 110000,
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    defaultRecipe: DEFAULT_RECIPE,
    rim_y: 1.0,
    min: Object.freeze([-0.28, 0.125, -0.28]),
    max: Object.freeze([0.28, 1.0, 0.28]),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: '带舀斗干粮木桶',
  nameEn: 'Grain Barrel With Wooden Feed Scoop',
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
    tags: Object.freeze(['common_13', 'livestock', 'barrel', 'prop', 'dry_shell', 'common_everyday']),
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
  out.pruneFloatingVoxels?.();
  return out;
}

function buildGrid() {
  const W = 21;
  const H = 20;
  const D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);

  const OAK = 0x865d37;
  const OAK_DARK = 0x614125;
  const SCOOP_WOOD = 0xc69b66;
  const SCOOP_DARK = 0x9b7345;
  const ENDGRAIN = 0xb58d60;
  const IRON = 0x454b52;
  const IRON_RIVET = 0x747c86;
  const BRASS = 0xc59a45;

  const cx = 7.5;
  const cz = 7.5;

  // 1) Open-top coopered oak barrel (y=0..15) with bowed stave belly & 100% EMPTY hollow interior cavity!
  for (let y = 0; y <= 15; y += 1) {
    const t = (y - 7.5) / 7.5;
    const outerR = 6.2 - t * t * 1.15;
    const innerR = outerR - 1.35;
    const isBottomPlate = y === 1;
    const isRim = y === 15;

    for (let z = 1; z <= 14; z += 1) {
      for (let x = 1; x <= 14; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        if (y === 0 && r < innerR) continue;
        if (y >= 2 && r < innerR) continue;

        const ang = Math.atan2(dz, dx);
        const staveId = Math.floor((ang + Math.PI) * 2.5);
        const staveTone = Math.sin(staveId * 1.9) * 10;
        const mat = isRim || isBottomPlate ? 'endgrain' : 'timber';
        const base = mat === 'endgrain' ? ENDGRAIN : (r > outerR - 0.8 ? OAK : OAK_DARK);
        g.set(x, y, z, shade(base, Math.round(staveTone + (y - 7) * 0.8)), mat);
      }
    }
  }

  // 2) +1-voxel proud riveted iron barrel hoops (y=2, y=6, y=10, y=14)
  for (const hy of [2, 6, 10, 14]) {
    const t = (hy - 7.5) / 7.5;
    const baseR = 6.2 - t * t * 1.15;
    for (let z = 0; z <= 15; z += 1) {
      for (let x = 0; x <= 15; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r >= baseR - 0.05 && r <= baseR + 1.05) {
          const ang = Math.atan2(dz, dx);
          const isRivet = Math.abs(Math.sin(ang * 4.0)) > 0.94 && r > baseR + 0.35;
          g.set(x, hy, z, shade(isRivet ? IRON_RIVET : IRON, hy === 14 ? 10 : -4), 'iron');
        }
      }
    }
  }

  // 3) Unmistakable carved beechwood hand grain scoop hooked over the +X barrel rim (x=11..19, y=7..19, z=5..10)
  // Iron S-hook & bracket straddling the barrel rim at x=11..14, y=14..16, z=7..8 (strictly 6-connected to x=12,y=15)
  for (let z = 7; z <= 8; z += 1) {
    g.set(11, 14, z, shade(IRON, 6), 'iron');
    g.set(11, 15, z, shade(IRON, 10), 'iron');
    g.set(11, 16, z, shade(IRON_RIVET, 8), 'iron');
    g.set(12, 16, z, shade(IRON_RIVET, 12), 'iron');
    g.set(13, 16, z, shade(IRON_RIVET, 10), 'iron');
    g.set(14, 16, z, shade(IRON, 6), 'iron');
    g.set(14, 15, z, shade(IRON, 4), 'iron');
    // Turned wooden scoop handle rising above the hook (x=15, y=15..19, z=7..8) + brass ferrule
    g.set(15, 15, z, shade(BRASS, z === 7 ? 10 : -6), 'brass');
    g.set(15, 16, z, shade(SCOOP_WOOD, 8), 'timber');
    g.set(15, 17, z, shade(SCOOP_WOOD, 14), 'timber');
    g.set(15, 18, z, shade(SCOOP_WOOD, 18), 'timber');
    g.set(15, 19, z, shade(ENDGRAIN, 12), 'endgrain');
  }

  // Carved hollow U-trough wooden grain scoop body hanging down outside +X barrel stave (x=14..18, y=8..14, z=5..10)
  // Top backplate / heel block of scoop (y=14, x=14..18, z=5..10) bonded directly to (14,15,7..8) and (15,15,7..8)
  for (let z = 5; z <= 10; z += 1) {
    for (let x = 14; x <= 18; x += 1) {
      if ((x === 18) && (z === 5 || z === 10)) continue; // chamfer outer corners
      g.set(x, 14, z, shade(ENDGRAIN, (x - 16) * 6 + (z - 7) * 3), 'endgrain');
    }
  }
  // Open-front U-channel scoop trough pointing downward (y=8..13): back wall at x=14..15, side cheeks at z=5 and z=10, open mouth at +X (x=16..18) tapering to lip at y=8!
  for (let y = 8; y <= 13; y += 1) {
    const maxScoopX = y <= 9 ? 17 : 18;
    for (let z = 5; z <= 10; z += 1) {
      for (let x = 14; x <= maxScoopX; x += 1) {
        const isBack = x === 14;
        const isSideCheek = (z === 5 || z === 10) && x <= (y <= 10 ? 16 : 17);
        if (!isBack && !isSideCheek) continue;
        const tone = (y - 10) * 4 + (x - 15) * 6 + (z === 5 ? 8 : -5);
        g.set(x, y, z, shade(x >= 16 ? SCOOP_WOOD : SCOOP_DARK, tone), 'timber');
      }
    }
  }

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
