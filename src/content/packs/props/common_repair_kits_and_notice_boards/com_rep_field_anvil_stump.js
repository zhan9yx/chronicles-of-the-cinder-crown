/**
 * @file src/content/packs/props/common_12_repair_kits_and_notice_boards/com_rep_field_anvil_stump.js
 * Wave COMMON-12 Slice 1: Compact Camp Anvil-On-Stump Kit (便携树桩小铁砧)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_rep_field_anvil_stump';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';
export const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'iron', 'forged_metal']);

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: '便携树桩小铁砧',
  nameEn: 'Compact Camp Anvil-On-Stump Kit',
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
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
  const H = 18;
  const D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);

  const BARK = 0x5c402a;
  const ENDGRAIN = 0xb18c62;
  const IRON = 0x454b52;
  const FORGED = 0x67707b;
  const FACE_POLISH = 0x89929e;

  const cx = 9.5;
  const cz = 7.5;

  // 1) Bark-ridged oak timber stump (y=0..8) with flared root buttresses & growth-ring endgrain top
  for (let y = 0; y <= 8; y += 1) {
    const rootFlare = y <= 2 ? (3 - y) * 0.95 : 0;
    const baseR = 4.6 + rootFlare;
    for (let z = 1; z <= 14; z += 1) {
      for (let x = 2; x <= 17; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const barkRidge = Math.sin(ang * 9.0) * 0.35 + (y <= 2 ? Math.cos(ang * 4.0) * 0.75 : 0);
        const r = Math.hypot(dx, dz);
        if (r > baseR + barkRidge) continue;

        if (y === 8) {
          // Concentric endgrain growth rings on top surface
          const ring = Math.round(Math.sin(r * 2.4) * 14);
          g.set(x, y, z, shade(ENDGRAIN, ring), 'endgrain');
        } else {
          const furr = Math.round(Math.sin(ang * 10.0) * 11 + (y - 4) * 1.5);
          g.set(x, y, z, shade(BARK, furr), 'timber');
        }
      }
    }
  }

  // 2) Proud iron hoop band wrapping the upper stump (y=6..7) to prevent splitting
  for (let y = 6; y <= 7; y += 1) {
    for (let z = 1; z <= 14; z += 1) {
      for (let x = 2; x <= 17; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r >= 4.5 && r <= 5.45) {
          g.set(x, y, z, shade(IRON, y === 7 ? 10 : -4), 'iron');
        }
      }
    }
  }

  // 3) Forged iron hold-down staples anchored into stump top
  for (const sz of [5, 10]) {
    g.set(6, 9, sz, shade(IRON, 6), 'iron');
    g.set(13, 9, sz, shade(IRON, 6), 'iron');
  }

  // 4) Mounted horned camp anvil (y=9..15)
  // 4a) Wide stepped anvil foot (y=9..10)
  for (let z = 5; z <= 10; z += 1) {
    for (let x = 6; x <= 13; x += 1) {
      if ((x === 6 || x === 13) && (z === 5 || z === 10)) continue;
      g.set(x, 9, z, shade(FORGED, -10 + (z - 7.5) * 2), 'forged_metal');
      if (x >= 7 && x <= 12 && z >= 6 && z <= 9) {
        g.set(x, 10, z, shade(FORGED, -4 + (x - 9.5) * 2), 'forged_metal');
      }
    }
  }

  // 4b) Tapered waist (y=11..12)
  for (let y = 11; y <= 12; y += 1) {
    const zMin = y === 11 ? 6 : 6;
    const zMax = y === 11 ? 9 : 9;
    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = 8; x <= 11; x += 1) {
        g.set(x, y, z, shade(FORGED, (y - 11) * 10 + (z - 7.5) * 3), 'forged_metal');
      }
    }
  }

  // 4c) Main anvil face & heel (y=13..14, x=7..15, z=6..9) with physically carved hardy hole
  for (let y = 13; y <= 14; y += 1) {
    for (let z = 6; z <= 9; z += 1) {
      for (let x = 7; x <= 15; x += 1) {
        // Taper under heel slightly
        if (y === 13 && x >= 14 && (z === 6 || z === 9)) continue;
        // Physically open square hardy hole on the heel (x=13, z=7..8)
        if (x === 13 && z === 7) continue;
        const isTop = y === 14;
        g.set(x, y, z, shade(isTop ? FACE_POLISH : FORGED, (x - 10) * 2 + (z - 7.5) * 3), 'forged_metal');
      }
    }
  }

  // 4d) Tapered conical horn extending toward -X (x=2..6, y=13..14)
  for (let x = 2; x <= 6; x += 1) {
    const t = (x - 2) / 4; // 0 = sharp tip, 1 = root
    const halfZ = t * 1.45;
    for (let z = Math.floor(cz - halfZ); z <= Math.ceil(cz + halfZ); z += 1) {
      g.set(x, 14, z, shade(FORGED, 10 + t * 8), 'forged_metal');
      if (x >= 4 && Math.abs(z - cz) <= halfZ * 0.7) {
        g.set(x, 13, z, shade(FORGED, -6 + t * 8), 'forged_metal');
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
