/**
 * @file src/content/packs/furnishings/common_13_tavern_beds_carts_livestock/com_pen_salt_lick_block_stand.js
 * Wave COMMON-13 Slice 5: Roofed Timber Salt-Lick Stand (有棚舔盐木架)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_pen_salt_lick_block_stand';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';
export const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'tile', 'stone', 'ice']);

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  name: '有棚舔盐木架',
  nameEn: 'Roofed Timber Salt-Lick Stand',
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
  const W = 16;
  const H = 22;
  const D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);

  const PINE = 0x8f6940;
  const PINE_DARK = 0x674728;
  const ENDGRAIN = 0xb58d60;
  const TILE = 0x9b5a3c;
  const SALT_WHITE = 0xe8e0dc;
  const SALT_PINK = 0xdcb4b0;

  // 1) Four sturdy corner legs grounded at y=0..15
  for (const [lx, lz] of [[3, 3], [11, 3], [3, 11], [11, 11]]) {
    for (let y = 0; y <= 15; y += 1) {
      g.set(lx, y, lz, shade(PINE_DARK, y - 6), 'timber');
      g.set(lx + 1, y, lz, shade(PINE, y - 8), 'timber');
    }
  }

  // Lower stretcher rails (y=2)
  for (let i = 3; i <= 12; i += 1) {
    g.set(i, 2, 3, shade(PINE_DARK, (i % 3) * 3 - 4), 'timber');
    g.set(i, 2, 11, shade(PINE_DARK, (i % 3) * 3 - 4), 'timber');
  }
  for (let z = 3; z <= 11; z += 1) {
    g.set(3, 2, z, shade(PINE_DARK, (z % 2) * 4), 'timber');
    g.set(12, 2, z, shade(PINE_DARK, (z % 2) * 4), 'timber');
  }

  // 2) Slatted timber tray cradle holding the salt block (y=7..9, x=3..12, z=3..11)
  for (let z = 3; z <= 11; z += 1) {
    for (let x = 3; x <= 12; x += 1) {
      const onRim = x === 3 || x === 12 || z === 3 || z === 11;
      if (onRim) {
        g.set(x, 7, z, shade(PINE, (x % 3) * 3 - 2), 'timber');
        g.set(x, 8, z, shade(PINE_DARK, (z % 3) * 3), 'timber');
        if (x === 3 || x === 12) g.set(x, 9, z, shade(ENDGRAIN, 6), 'endgrain');
      } else if (x % 2 === 1 || z === 5 || z === 9) {
        // Slatted drainage bottom
        g.set(x, 7, z, shade(ENDGRAIN, (x + z) % 3 * 4 - 4), 'endgrain');
      }
    }
  }

  // 3) Faceted pale mineral pink/white rock-salt block seated in the tray (y=8..13)
  for (let y = 8; y <= 13; y += 1) {
    for (let z = 5; z <= 9; z += 1) {
      for (let x = 5; x <= 10; x += 1) {
        const dx = Math.abs(x - 7.5);
        const dz = Math.abs(z - 7.0);
        // Faceted worn corners (licked smooth near top)
        if (y === 13 && (dx > 1.8 || dz > 1.4)) continue;
        if (y === 12 && dx > 2.2 && dz > 1.8) continue;
        const vein = Math.sin(x * 1.4 + y * 0.9 + z * 1.1);
        const isSaltCrystal = vein > 0.15;
        const base = isSaltCrystal ? SALT_WHITE : SALT_PINK;
        g.set(x, y, z, shade(base, Math.round(vein * 10 + (y - 10) * 3)), isSaltCrystal ? 'ice' : 'stone');
      }
    }
  }

  // 4) Pitched timber & tile rain hood overhead (y=15..20, x=1..14, z=1..13)
  for (let x = 2; x <= 13; x += 1) {
    g.set(x, 15, 3, shade(PINE, 4), 'timber');
    g.set(x, 15, 11, shade(PINE, 4), 'timber');
    // Connect eave fascia beams outward to z=2 and z=12 at y=15
    g.set(x, 15, 2, shade(PINE_DARK, -2), 'timber');
    g.set(x, 15, 12, shade(PINE_DARK, -2), 'timber');
  }
  for (let z = 3; z <= 11; z += 1) {
    g.set(3, 15, z, shade(PINE_DARK, -4), 'timber');
    g.set(12, 15, z, shade(PINE_DARK, -4), 'timber');
  }
  for (let step = 0; step <= 4; step += 1) {
    const ry = 16 + step;
    const zMin = 2 + step;
    const zMax = 12 - step;
    for (let x = 1; x <= 14; x += 1) {
      const tileRib = (x % 2 === 0 ? 8 : -6);
      g.set(x, ry, zMin, shade(TILE, tileRib + step * 3), 'tile');
      g.set(x, ry, zMax, shade(TILE, tileRib + step * 3), 'tile');
      // Timber soffit support under outer tile slope (keeps every step orthogonally bonded)
      if (step < 4) {
        g.set(x, ry, zMin + 1, shade(PINE_DARK, -6), 'timber');
        g.set(x, ry, zMax - 1, shade(PINE_DARK, -6), 'timber');
      }
    }
  }
  // Ridge tile cap along crest (y=20, z=7)
  for (let x = 1; x <= 14; x += 1) {
    g.set(x, 20, 7, shade(TILE, 14 + (x % 3) * 4), 'tile');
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
