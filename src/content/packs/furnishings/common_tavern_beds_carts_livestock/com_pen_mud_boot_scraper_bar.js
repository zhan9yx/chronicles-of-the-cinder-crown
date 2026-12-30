/**
 * @file src/content/packs/furnishings/common_13_tavern_beds_carts_livestock/com_pen_mud_boot_scraper_bar.js
 * Wave COMMON-13 Slice 5: Iron-Blade Farmyard Boot Scraper (铁片农院刮泥器)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_pen_mud_boot_scraper_bar';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';
export const MATERIAL_KEYS = Object.freeze(['stone', 'ashlar', 'iron', 'forged_metal', 'timber', 'thatch']);

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: '铁片农院刮泥器',
  nameEn: 'Iron-Blade Farmyard Boot Scraper',
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['floor']),
    tags: Object.freeze(['common_13', 'livestock', 'prop', 'common_everyday']),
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
                  mat = src.materialKeys[(v >>> 24) - 1] || 'stone';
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
  const W = 14;
  const H = 10;
  const D = 10;
  const g = grid(W, H, D, VOXEL_SIZE);

  const STONE = 0x71757a;
  const ASHLAR = 0x92969c;
  const IRON = 0x454b52;
  const FORGED = 0x6f7782;
  const TIMBER = 0x7c5737;
  const BRISTLE = 0xa98d52;

  // 1) Heavy chiseled stone & ashlar doorstep plinth block grounded at y=0..2
  for (let y = 0; y <= 2; y += 1) {
    for (let z = 1; z <= 8; z += 1) {
      for (let x = 1; x <= 12; x += 1) {
        // Bevel outer upper corners of plinth
        if (y === 2 && (x === 1 || x === 12) && (z === 1 || z === 8)) continue;
        const isTopTrim = y === 2 && (x === 2 || x === 11 || z === 2 || z === 7);
        const speck = ((x * 7 + z * 11 + y * 5) % 5) * 4 - 8;
        g.set(x, y, z, shade(isTopTrim ? ASHLAR : STONE, speck), isTopTrim ? 'ashlar' : 'stone');
      }
    }
  }

  // 2) Scrolled wrought-iron side uprights (x=3 and x=10, y=3..7, z=4..5)
  for (const ux of [3, 10]) {
    // Anchored base flange plate
    g.set(ux, 3, 3, shade(IRON, -4), 'iron');
    g.set(ux, 3, 6, shade(IRON, -4), 'iron');
    for (let y = 3; y <= 7; y += 1) {
      g.set(ux, y, 4, shade(IRON, (y - 5) * 4), 'iron');
      g.set(ux, y, 5, shade(IRON, (y - 5) * 4 + 4), 'iron');
    }
    // Scrolled top curl finial flaring outward
    g.set(ux === 3 ? 2 : 11, 7, 4, shade(IRON, 14), 'iron');
    g.set(ux === 3 ? 2 : 11, 7, 5, shade(IRON, 14), 'iron');
    g.set(ux === 3 ? 2 : 11, 6, 4, shade(IRON, 6), 'iron');
    g.set(ux === 3 ? 2 : 11, 6, 5, shade(IRON, 6), 'iron');
  }

  // 3) Forged-metal horizontal scraper blade suspended between uprights (x=4..9, y=4..5, z=4..5)
  for (let x = 4; x <= 9; x += 1) {
    g.set(x, 4, 4, shade(IRON, 4), 'iron');
    g.set(x, 4, 5, shade(IRON, 8), 'iron');
    // Sharp beveled upper scraper edge
    g.set(x, 5, 4, shade(FORGED, 18 + (x % 2) * 6), 'forged_metal');
  }

  // 4) Stiff side bristle brush blocks mounted on timber brackets flanking the scraper
  for (const bx of [2, 11]) {
    // Timber backing block along outer face (y=3..5, z=3..6)
    for (let y = 3; y <= 5; y += 1) {
      for (let z = 3; z <= 6; z += 1) {
        g.set(bx, y, z, shade(TIMBER, (y - 4) * 6 + (z - 4.5) * 3), 'timber');
      }
    }
    // Stiff thatch bristles projecting inward toward the boot path
    const innerX = bx === 2 ? 3 : 10;
    for (let y = 3; y <= 4; y += 1) {
      for (const bz of [3, 6]) {
        g.set(innerX, y, bz, shade(BRISTLE, (y * 5 + bz * 3) % 12 - 4), 'thatch');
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
