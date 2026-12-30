/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_carpenter_saw_plane_wall_rack.js
 * Wave INT-D02 Slice W3 - Carpenter Saw and Plane Wall Rack (0.03125m pitch, front +Z)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_carpenter_saw_plane_wall_rack';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '木匠锯刨工具挂架';
export const displayNameEn = 'Carpenter Saw and Plane Wall Rack';

const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'brass']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.07,
  roomTypes: Object.freeze(['workshop', 'cottage']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([1, 2]),
  roomCustomizerKind: null,
  surfaceSlots: Object.freeze(['wall_mid', 'wall_upper']),
});

export const worldTags = Object.freeze([
  'furnishing',
  'decoration',
  'interior',
  'wall_rack_clock',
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
  worldRole: 'workstation',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

const MAT_PRIORITY = { brass: 3, iron: 2, timber: 1 };

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function pineWood(x, y, z) {
  const g = Math.sin(x * 0.35 + y * 0.2) * 9 + (y % 5 === 0 ? -4 : 2);
  return rgb(162 + g, 122 + g * 0.78, 76 + g * 0.55);
}

function darkWalnut(x, y, z) {
  const g = Math.sin(x * 0.4 + y * 0.25) * 8;
  return rgb(92 + g, 60 + g * 0.7, 36 + g * 0.48);
}

function ironCol(x, y, z) {
  const glint = Math.sin(x * 0.8 + y * 0.6 + z) * 12;
  return rgb(118 + glint, 124 + glint, 132 + glint);
}

function brassColor(x, y, z) {
  const g = Math.sin(x * 1.1 + y * 0.9 + z) * 16;
  return rgb(212 + g, 172 + g * 0.85, 78 + g * 0.5);
}

function buildGrid() {
  const W = 37, H = 27, D = 8;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Backboard (z=0..1)
  for (let y = 0; y <= 26; y += 1) {
    for (let x = 1; x <= 35; x += 1) {
      g.set(x, y, 0, darkWalnut(x, y, 0), 'timber');
      g.set(x, y, 1, pineWood(x, y, 1), 'timber');
    }
  }
  // Upper tool rail
  for (let x = 1; x <= 35; x += 1) {
    g.set(x, 24, 2, darkWalnut(x, 24, 2), 'timber');
    g.set(x, 25, 2, darkWalnut(x, 25, 2), 'timber');
  }
  // Lower shelf ledge (y=2..3, z=1..7) grounded to y=0 via corbels
  for (let x = 1; x <= 35; x += 1) {
    for (let z = 1; z <= 7; z += 1) {
      g.set(x, 2, z, darkWalnut(x, 2, z), 'timber');
    }
  }
  for (const cx of [4, 18, 32]) {
    for (let z = 1; z <= 6; z += 1) {
      g.set(cx, 1, z, darkWalnut(cx, 1, z), 'timber');
      if (z <= 4) g.set(cx, 0, z, darkWalnut(cx, 0, z), 'timber');
    }
  }

  // 1) Hanging toothed iron handsaw with D-handle (x=4..12, y=7..23)
  g.set(8, 22, 2, brassColor(8, 22, 2), 'brass');
  g.set(8, 22, 3, brassColor(8, 22, 3), 'brass');
  // Wooden D-handle
  for (let y = 18; y <= 22; y += 1) {
    for (let x = 5; x <= 11; x += 1) {
      const hole = y >= 19 && y <= 21 && x >= 7 && x <= 9;
      if (!hole) {
        g.set(x, y, 3, darkWalnut(x, y, 3), 'timber');
        g.set(x, y, 4, darkWalnut(x, y, 4), 'timber');
      }
    }
  }
  // Tapered iron saw blade with teeth along left edge
  for (let y = 6; y <= 17; y += 1) {
    const t = (17 - y) / 11;
    const xLeft = Math.round(5 + t * 2);
    for (let x = xLeft; x <= 11; x += 1) {
      if (x === xLeft && y % 2 === 0) continue; // saw tooth notch
      g.set(x, y, 3, ironCol(x, y, 3), 'iron');
    }
  }
  g.set(8, 17, 4, brassColor(8, 17, 4), 'brass');
  g.set(10, 17, 4, brassColor(10, 17, 4), 'brass');

  // 2) 3D wooden jack-plane sitting on lower shelf ledge (x=13..24, y=3..8, z=3..6)
  for (let x = 13; x <= 24; x += 1) {
    for (let z = 3; z <= 6; z += 1) {
      g.set(x, 3, z, darkWalnut(x, 3, z), 'timber');
      g.set(x, 4, z, pineWood(x, 4, z), 'timber');
    }
  }
  // Tote handle (rear) and front knob
  g.set(15, 5, 4, darkWalnut(15, 5, 4), 'timber');
  g.set(15, 6, 4, darkWalnut(15, 6, 4), 'timber');
  g.set(14, 7, 4, darkWalnut(14, 7, 4), 'timber');
  g.set(22, 5, 4, darkWalnut(22, 5, 4), 'timber');
  g.set(22, 6, 4, brassColor(22, 6, 4), 'brass');
  // Angled iron plane blade + brass wedge cap
  for (let i = 0; i <= 4; i += 1) {
    g.set(18 + i * 0, 5 + i, 4, ironCol(18, 5 + i, 4), 'iron');
    g.set(19, 4 + i, 5, ironCol(19, 4 + i, 5), 'iron');
  }
  g.set(19, 6, 6, brassColor(19, 6, 6), 'brass');

  // 3) Brass-bound try-square hung upper center-right (x=16..26, y=13..23)
  g.set(21, 22, 2, brassColor(21, 22, 2), 'brass');
  for (let x = 16; x <= 26; x += 1) {
    g.set(x, 22, 3, darkWalnut(x, 22, 3), 'timber');
    g.set(x, 21, 3, brassColor(x, 21, 3), 'brass');
  }
  for (let y = 13; y <= 21; y += 1) {
    g.set(25, y, 3, ironCol(25, y, 3), 'iron');
    g.set(26, y, 3, ironCol(26, y, 3), 'iron');
  }

  // 4) Wooden joiner's mallet on right pegs (x=29..33, y=9..21)
  g.set(31, 18, 2, darkWalnut(31, 18, 2), 'timber');
  for (let y = 8; y <= 20; y += 1) {
    g.set(31, y, 3, pineWood(31, y, 3), 'timber');
    g.set(31, y, 4, pineWood(31, y, 4), 'timber');
  }
  for (let x = 28; x <= 34; x += 1) {
    for (let y = 18; y <= 21; y += 1) {
      for (let z = 3; z <= 5; z += 1) {
        g.set(x, y, z, darkWalnut(x, y, z), 'timber');
      }
    }
  }
  // Brass mallet reinforcement bands
  for (let y = 18; y <= 21; y += 1) {
    g.set(28, y, 5, brassColor(28, y, 5), 'brass');
    g.set(34, y, 5, brassColor(34, y, 5), 'brass');
  }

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
