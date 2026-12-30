/**
 * @file src/content/packs/props/common_12_repair_kits_and_notice_boards/com_rep_leather_repair_roll.js
 * Wave COMMON-12 Slice 1: Unrolled Leather Weapon Repair Kit (展开皮质兵器修护卷)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_rep_leather_repair_roll';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'prop';
export const MATERIAL_KEYS = Object.freeze(['fur', 'brass', 'iron', 'stone']);

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: '展开皮质兵器修护卷',
  nameEn: 'Unrolled Leather Weapon Repair Kit',
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor', 'tabletop']),
    tags: Object.freeze(['common_12', 'repair_kit', 'prop', 'common_everyday']),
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
                  mat = src.materialKeys[(v >>> 24) - 1] || 'fur';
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
  const D = 20;
  const g = grid(W, H, D, VOXEL_SIZE);

  const HIDE_BASE = 0x72482c;
  const HIDE_INNER = 0x8a5b38;
  const HIDE_STITCH = 0xb89668;
  const STRAP_DARK = 0x4b2e1b;
  const BRASS_BASE = 0xc59a45;
  const IRON_BASE = 0x5c636b;
  const IRON_LIGHT = 0x7d8690;
  const STONE_BASE = 0x6f7378;

  // 1) Unrolled hide mat (x=2..21, z=2..17, y=0) with gentle rolled wave near x=20..21
  for (let z = 2; z <= 17; z += 1) {
    for (let x = 2; x <= 21; x += 1) {
      // Slightly rounded corner chamfer
      if ((x === 2 || x === 21) && (z === 2 || z === 17)) continue;
      const isEdge = x === 2 || z === 2 || z === 17;
      const wave = Math.round(Math.sin((x - 2) * 0.45) * 6 + Math.cos((z - 9.5) * 0.3) * 5);
      const col = isEdge ? shade(HIDE_BASE, -10 + wave) : shade(HIDE_INNER, wave);
      g.set(x, 0, z, col, 'fur');
      // Subtle stitched border seam stepping proud by 1 voxel on select perimeter segments
      if ((z === 2 || z === 17) && x >= 4 && x <= 19 && x % 2 === 0) {
        g.set(x, 1, z, shade(HIDE_STITCH, wave), 'fur');
      }
      if (x === 2 && z >= 4 && z <= 15 && z % 2 === 0) {
        g.set(x, 1, z, shade(HIDE_STITCH, wave), 'fur');
      }
    }
  }

  // 2) Curled scroll end-roll on right side (x=21..25, z=2..17, y=0..4)
  for (let z = 2; z <= 17; z += 1) {
    for (let y = 0; y <= 4; y += 1) {
      for (let x = 20; x <= 25; x += 1) {
        const d = Math.hypot(x - 22.5, y - 2.0);
        if (d > 2.45) continue;
        // Hollow spiral core at end caps for authentic rolled hide silhouette
        if (d < 0.95 && (z === 2 || z === 17 || z === 3 || z === 16)) continue;
        const wrapRipple = Math.round(Math.sin((y + x) * 1.1) * 9 + (z - 9.5) * 0.6);
        const outer = d > 1.7;
        g.set(x, y, z, shade(outer ? HIDE_BASE : HIDE_INNER, wrapRipple), 'fur');
      }
    }
  }

  // 3) Dark binding strap wrapping the curled roll + proud brass buckle & tongue
  for (const sz of [5, 14]) {
    for (let y = 0; y <= 5; y += 1) {
      for (let x = 19; x <= 26; x += 1) {
        const d = Math.hypot(x - 22.5, y - 2.0);
        if (d >= 1.95 && d <= 2.95) {
          g.set(x, y, sz, shade(STRAP_DARK, y * 2 - 4), 'fur');
        }
      }
    }
    // Strap tail lying flat toward the left
    for (let x = 15; x <= 19; x += 1) {
      g.set(x, 1, sz, shade(STRAP_DARK, (x - 15) * 2), 'fur');
    }
    // Proud brass buckle frame centered on top-front of each strap
    g.set(22, 5, sz, shade(BRASS_BASE, 16), 'brass');
    g.set(23, 5, sz, shade(BRASS_BASE, 8), 'brass');
    g.set(21, 4, sz, shade(BRASS_BASE, -6), 'brass');
    g.set(24, 4, sz, shade(BRASS_BASE, -4), 'brass');
    g.set(22, 5, sz === 5 ? 6 : 13, shade(BRASS_BASE, 10), 'brass');
    g.set(23, 5, sz === 5 ? 6 : 13, shade(BRASS_BASE, 2), 'brass');
  }

  // 4) Stitched tool pockets stepping +1 voxel proud across the lower flap (z=10..16)
  for (let x = 4; x <= 18; x += 1) {
    const isDivider = x === 4 || x === 8 || x === 12 || x === 15 || x === 18;
    for (let z = 11; z <= 16; z += 1) {
      const col = isDivider ? shade(HIDE_STITCH, (z - 11) * 3) : shade(HIDE_BASE, (x - 11) * 1.5 + (z - 13) * 2);
      g.set(x, 1, z, col, 'fur');
      if (z === 11 && !isDivider) {
        // Rolled pocket lip +1 voxel higher
        g.set(x, 2, z, shade(HIDE_BASE, 12 + (x % 3) * 3), 'fur');
      }
    }
  }

  // 5) Nestled iron tools protruding from pockets along z=4..12
  // 5a) Iron flat file (x=5..7, z=4..12)
  for (let z = 4; z <= 11; z += 1) {
    const isHandle = z >= 9;
    if (isHandle) {
      g.set(6, 1, z, shade(HIDE_BASE, (z - 9) * 5 - 12), 'fur');
      g.set(6, 2, z, shade(HIDE_BASE, (z - 9) * 4), 'fur');
    } else {
      g.set(5, 1, z, shade(IRON_BASE, (z % 2 === 0 ? 12 : -8)), 'iron');
      g.set(6, 1, z, shade(IRON_LIGHT, (z % 2 === 0 ? 8 : -10)), 'iron');
    }
  }
  // Brass ferrule collar on file handle
  g.set(6, 1, 8, shade(BRASS_BASE, 12), 'brass');
  g.set(6, 2, 8, shade(BRASS_BASE, 18), 'brass');

  // 5b) Iron smithing pliers (x=9..11, z=4..12)
  for (let z = 6; z <= 12; z += 1) {
    g.set(9, 1, z, shade(IRON_BASE, (z - 8) * 2), 'iron');
    g.set(11, 1, z, shade(IRON_BASE, (z - 8) * 2 - 4), 'iron');
  }
  g.set(10, 1, 7, shade(IRON_LIGHT, 10), 'iron');
  g.set(10, 2, 7, shade(BRASS_BASE, 15), 'brass'); // pivot pin
  g.set(9, 1, 5, shade(IRON_LIGHT, 4), 'iron');
  g.set(11, 1, 5, shade(IRON_LIGHT, 4), 'iron');
  g.set(10, 1, 4, shade(IRON_LIGHT, 12), 'iron');

  // 5c) Tapered iron awl / punch (x=13..14, z=5..11)
  for (let z = 5; z <= 11; z += 1) {
    g.set(13, 1, z, shade(IRON_LIGHT, (z - 7) * 3), 'iron');
    if (z >= 8) {
      g.set(14, 1, z, shade(IRON_BASE, (z - 8) * 4), 'iron');
      g.set(13, 2, z, shade(IRON_BASE, 6), 'iron');
    }
  }

  // 5d) Honing stone bar nestled in rightmost pocket (x=16..17, z=5..11)
  for (let z = 5; z <= 11; z += 1) {
    for (let x = 16; x <= 17; x += 1) {
      const speck = ((x * 7 + z * 13) % 5) * 4 - 8;
      g.set(x, 1, z, shade(STONE_BASE, speck), 'stone');
      g.set(x, 2, z, shade(STONE_BASE, speck + 14), 'stone');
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
  build,
  buildVisual,
  createInstance,
});

export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([entry]);
export default entry;
