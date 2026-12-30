/**
 * @file src/content/packs/garments/common_14_traveler_packs_and_cloaks/com_hat_straw_sun_brim.js
 * Wave COMMON-14 Slice 5: Woven Wide-Brim Straw Work Hat (编织宽檐草帽)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_hat_straw_sun_brim';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'garment';
export const HOST_SLOT = 'headwear_hat';
export const MATERIAL_KEYS = Object.freeze(['thatch', 'fabric']);
export const ALLOWED_AGE_COHORTS = Object.freeze(['child', 'young_adult', 'adult', 'middle_aged', 'elder']);
export const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
export const ALLOWED_RACES = Object.freeze(['human']);

export const garmentMeta = Object.freeze({
  id: ITEM_ID,
  name: '编织宽檐草帽',
  nameEn: 'Woven Wide-Brim Straw Work Hat',
  category: CATEGORY,
  slot: HOST_SLOT,
  hostSlot: HOST_SLOT,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  requiredBones: Object.freeze(['head']),
  bodyMask: Object.freeze(['scalp_crown']),
  shellOffsetMeters: 0.012,
  clearanceByRegion: Object.freeze({ crown: 0.015, temples: 0.014 }),
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
});

export const GARMENT_DESCRIPTOR = garmentMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['head']),
    tags: Object.freeze(['common_14', 'garment', 'headwear_hat', 'common_everyday']),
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
                  mat = src.materialKeys[(v >>> 24) - 1] || 'thatch';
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
  const W = 18;
  const H = 10;
  const D = 18;
  const g = grid(W, H, D, VOXEL_SIZE);

  const STRAW = 0xcfb26e;
  const STRAW_DARK = 0xa88a4a;
  const BAND_NAVY = 0x3a4352;
  const CORD_TAN = 0x735638;

  const cx = 8.5;
  const cz = 8.5;

  // 1) Wide drooping woven concentric-ring straw brim (r=3.0..7.8, y=0..2)
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      if (r < 2.8 || r > 7.9) continue;
      // Gently droop downward toward outer rim (grounded at y=0 along outer rim)
      const by = r > 6.6 ? 0 : (r > 4.6 ? 1 : 2);
      const ang = Math.atan2(dz, dx);
      const weaveRing = Math.round(Math.sin(r * 3.1) * 10 + Math.cos(ang * 12.0) * 5);
      const col = r > 7.1 ? shade(STRAW_DARK, weaveRing - 4) : shade(STRAW, weaveRing);
      g.set(x, by, z, col, 'thatch');
      // Subtle thickness bonding between concentric steps
      if (r > 6.3 && r <= 6.8) g.set(x, 1, z, shade(STRAW_DARK, weaveRing - 6), 'thatch');
      if (r > 4.3 && r <= 4.8) g.set(x, 2, z, shade(STRAW, weaveRing), 'thatch');
    }
  }

  // 2) Hollow tapered woven straw crown (y=2..7, open interior air cavity r < 2.8!)
  for (let y = 2; y <= 7; y += 1) {
    const t = (y - 2) / 5;
    const outerR = 4.15 - t * 0.9;
    const innerR = outerR - 1.15;
    const isTop = y === 7;
    for (let z = 3; z <= 14; z += 1) {
      for (let x = 3; x <= 14; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r > outerR) continue;
        // Hollow interior cranial cavity for y=2..6
        if (!isTop && r < innerR) continue;
        // Gentle rounded top dome depression
        if (isTop && r > 2.8) continue;
        const ang = Math.atan2(dz, dx);
        const weave = Math.round(Math.sin(y * 2.2) * 8 + Math.sin(ang * 10.0) * 6);
        g.set(x, y, z, shade(y >= 6 ? STRAW_DARK : STRAW, weave), 'thatch');
      }
    }
  }

  // 3) +1-voxel proud dark fabric ribbon sweatband around lower crown (y=3..4)
  for (let y = 3; y <= 4; y += 1) {
    for (let z = 3; z <= 14; z += 1) {
      for (let x = 3; x <= 14; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        if (r >= 3.85 && r <= 4.85) {
          g.set(x, y, z, shade(BAND_NAVY, (y === 4 ? 10 : -4) + Math.round(Math.sin(Math.atan2(dz, dx) * 6) * 5)), 'fabric');
        }
      }
    }
  }

  // Small knot & hanging chin-cord loop on -X / +X under brim edge (grounded cleanly)
  for (const sx of [4, 13]) {
    g.set(sx, 2, 8, shade(CORD_TAN, 8), 'fabric');
    g.set(sx, 1, 8, shade(CORD_TAN, -4), 'fabric');
    g.set(sx, 0, 8, shade(CORD_TAN, -10), 'fabric');
  }
  // Ribbon knot bow at +Z front-side of band
  g.set(8, 3, 13, shade(BAND_NAVY, 16), 'fabric');
  g.set(9, 3, 13, shade(BAND_NAVY, 12), 'fabric');
  g.set(8, 2, 13, shade(BAND_NAVY, 4), 'fabric');
  g.set(10, 2, 13, shade(BAND_NAVY, -2), 'fabric');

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
    garmentMeta,
  });
  return { ...handle, grid: g, garmentMeta };
}

export function buildVisual(opts = {}, ctx = {}) {
  return build(ITEM_ID, opts, ctx);
}

export function createInstance(opts = {}) {
  return buildVisual(opts);
}

export const ASSET_ENTRY = Object.freeze({
  ...garmentMeta,
  garmentMeta,
  GARMENT_DESCRIPTOR,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
});

export const entry = ASSET_ENTRY;
export const ENTRIES = Object.freeze([entry]);
export default entry;
