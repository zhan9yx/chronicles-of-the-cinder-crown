/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_packed_potion_wall_shelf.js
 * Wave INT-D02 Slice W3 - Packed Potion Phial Wall Shelf (0.03125m pitch, front +Z)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_packed_potion_wall_shelf';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '满载彩色药剂壁挂架';
export const displayNameEn = 'Packed Potion Phial Wall Shelf';

const MATERIAL_KEYS = Object.freeze(['timber', 'glass', 'brass', 'endgrain']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.18,
  roomTypes: Object.freeze(['apothecary', 'study', 'shop']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_shelf',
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
  worldRole: 'storage',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

const MAT_PRIORITY = { endgrain: 4, brass: 3, glass: 2, timber: 1 };

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function shelfOak(x, y, z) {
  const g = Math.sin(x * 0.35 + y * 0.2) * 8;
  return rgb(104 + g, 70 + g * 0.7, 42 + g * 0.45);
}

function brassRail(x, y, z) {
  const glint = Math.sin(x * 0.9 + y + z) * 14;
  return rgb(212 + glint, 172 + glint * 0.85, 76 + glint * 0.5);
}

function corkStopper(x, y, z) {
  const c = ((x * 3 + z * 5) % 3) * 6 - 6;
  return rgb(176 + c, 142 + c * 0.85, 98 + c * 0.65);
}

const FLASK_PALETTES = {
  ruby: [196, 48, 56],
  emerald: [48, 168, 96],
  cobalt: [52, 98, 198],
  amber: [212, 138, 42],
  violet: [142, 72, 178],
};

function tintedGlass(kind, x, y, z) {
  const b = FLASK_PALETTES[kind];
  const s = ((x + y + z) % 2 === 0 ? 12 : -8);
  return rgb(b[0] + s, b[1] + s, b[2] + s);
}

function stampFlask(g, cx, baseY, cz, kind, shape) {
  if (shape === 'round') {
    for (let y = 0; y <= 3; y += 1) {
      const r = y === 0 ? 1.5 : (y <= 2 ? 2.1 : 1.2);
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dz) <= r) g.set(cx + dx, baseY + y, cz + dz, tintedGlass(kind, cx + dx, baseY + y, cz + dz), 'glass');
        }
      }
    }
    g.set(cx, baseY + 4, cz, tintedGlass(kind, cx, baseY + 4, cz), 'glass');
    g.set(cx, baseY + 5, cz, corkStopper(cx, baseY + 5, cz), 'endgrain');
  } else if (shape === 'tall') {
    for (let y = 0; y <= 5; y += 1) {
      const r = y <= 3 ? 1.2 : 0.9;
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.hypot(dx, dz) <= r) g.set(cx + dx, baseY + y, cz + dz, tintedGlass(kind, cx + dx, baseY + y, cz + dz), 'glass');
        }
      }
    }
    g.set(cx, baseY + 6, cz, corkStopper(cx, baseY + 6, cz), 'endgrain');
  } else if (shape === 'square') {
    for (let y = 0; y <= 4; y += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (y === 4 && (Math.abs(dx) + Math.abs(dz) > 0)) continue;
          g.set(cx + dx, baseY + y, cz + dz, tintedGlass(kind, cx + dx, baseY + y, cz + dz), 'glass');
        }
      }
    }
    g.set(cx, baseY + 5, cz, corkStopper(cx, baseY + 5, cz), 'endgrain');
  } else {
    // gourd
    for (let y = 0; y <= 5; y += 1) {
      const r = (y === 1 || y === 4) ? 1.6 : (y === 0 || y === 2 ? 1.3 : 1.0);
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (Math.hypot(dx, dz) <= r) g.set(cx + dx, baseY + y, cz + dz, tintedGlass(kind, cx + dx, baseY + y, cz + dz), 'glass');
        }
      }
    }
    g.set(cx, baseY + 6, cz, corkStopper(cx, baseY + 6, cz), 'endgrain');
  }
}

function buildGrid() {
  const W = 37, H = 27, D = 9;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Backboard panel & upper cornice (z=0..1)
  for (let y = 3; y <= 26; y += 1) {
    for (let x = 1; x <= 35; x += 1) {
      g.set(x, y, 0, shelfOak(x, y, 0), 'timber');
      if (x <= 2 || x >= 34 || y === 25 || y === 26) g.set(x, y, 1, shelfOak(x, y, 1), 'timber');
    }
  }
  // Vertical side frames grounded down to y=0 via carved corbel brackets
  for (const sx of [1, 2, 34, 35]) {
    for (let y = 0; y <= 26; y += 1) {
      const maxZ = y >= 4 ? 7 : Math.max(2, y + 3);
      for (let z = 1; z <= maxZ; z += 1) {
        g.set(sx, y, z, shelfOak(sx, y, z), 'timber');
      }
    }
  }

  // Two-tier carved shelves (lower y=4..5, upper y=15..16, depth z=1..8)
  for (const sy of [4, 15]) {
    for (let x = 1; x <= 35; x += 1) {
      for (let z = 1; z <= 8; z += 1) {
        g.set(x, sy, z, shelfOak(x, sy, z), 'timber');
      }
    }
    // Front brass safety guard rail (y = sy+2, z = 8) anchored at ends & center
    for (let x = 2; x <= 34; x += 1) g.set(x, sy + 2, 8, brassRail(x, sy + 2, 8), 'brass');
    for (const px of [2, 18, 34]) g.set(px, sy + 1, 8, brassRail(px, sy + 1, 8), 'brass');
  }
  // Middle corbel bracket under lower shelf grounded to y=0
  for (let y = 0; y <= 3; y += 1) {
    for (let z = 1; z <= y + 3; z += 1) g.set(18, y, z, shelfOak(18, y, z), 'timber');
  }

  // Top decorative cornice overhang
  for (let x = 0; x <= 36; x += 1) {
    for (let z = 0; z <= 5; z += 1) g.set(x, 26, z, shelfOak(x, 26, z), 'timber');
  }

  // Lower shelf potion flasks (y=5): 5 varied shapes & tinted glass colors
  stampFlask(g, 6, 5, 5, 'ruby', 'round');
  stampFlask(g, 12, 5, 5, 'emerald', 'tall');
  stampFlask(g, 18, 5, 5, 'cobalt', 'gourd');
  stampFlask(g, 24, 5, 5, 'amber', 'square');
  stampFlask(g, 30, 5, 5, 'violet', 'round');

  // Upper shelf potion flasks (y=16): 5 varied shapes & tinted glass colors
  stampFlask(g, 7, 16, 5, 'amber', 'gourd');
  stampFlask(g, 13, 16, 5, 'violet', 'square');
  stampFlask(g, 19, 16, 5, 'ruby', 'tall');
  stampFlask(g, 25, 16, 5, 'emerald', 'round');
  stampFlask(g, 31, 16, 5, 'cobalt', 'tall');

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
