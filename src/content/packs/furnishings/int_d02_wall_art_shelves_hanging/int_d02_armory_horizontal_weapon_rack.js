/**
 * @file src/content/packs/furnishings/int_d02_wall_art_shelves_hanging/int_d02_armory_horizontal_weapon_rack.js
 * Wave INT-D02 Slice W3 - Armory Horizontal Wall Weapon Rack (0.03125m pitch, front +Z)
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'int_d02_armory_horizontal_weapon_rack';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'furnishing';
export const displayNameZh = '兵械库壁挂长剑短斧架';
export const displayNameEn = 'Armory Horizontal Wall Weapon Rack';

const MATERIAL_KEYS = Object.freeze(['timber', 'forged_metal', 'brass', 'fur']);

export const interiorPlacement = Object.freeze({
  mountType: 'wall_mounted',
  wallClearanceM: 0.08,
  roomTypes: Object.freeze(['barracks', 'guild_hall', 'smithy']),
  cultures: Object.freeze(['universal']),
  wealthTiers: Object.freeze([2]),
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
  worldRole: 'storage',
  voxelPitchM: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  interiorPlacement,
  worldTags,
  dryShell: true,
  dryShellOnly: true,
});

const MAT_PRIORITY = { fur: 4, brass: 3, forged_metal: 2, timber: 1 };

function rgb(r, g, b) {
  return ((Math.max(0, Math.min(255, Math.round(r)))) << 16)
    | ((Math.max(0, Math.min(255, Math.round(g)))) << 8)
    | Math.max(0, Math.min(255, Math.round(b)));
}

function oakWood(x, y, z) {
  const g = Math.sin(x * 0.28 + y * 0.22) * 9;
  return rgb(98 + g, 66 + g * 0.7, 40 + g * 0.45);
}

function forgedSteel(x, y, z) {
  const glint = Math.sin(x * 0.65 + y * 0.5 + z) * 16;
  return rgb(146 + glint, 152 + glint, 162 + glint);
}

function brassColor(x, y, z) {
  const g = Math.sin(x * 1.1 + y * 0.9 + z) * 16;
  return rgb(210 + g, 168 + g * 0.85, 76 + g * 0.5);
}

function gripFur(x, y, z) {
  const n = Math.sin(x * 1.7 + z * 1.2) * 10;
  return rgb(92 + n, 58 + n * 0.7, 40 + n * 0.5);
}

function buildGrid() {
  const W = 43, H = 29, D = 8;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Horizontal rear wall-mount rails (z=0..1)
  for (let x = 3; x <= 39; x += 1) {
    for (const ry of [3, 4, 24, 25]) {
      g.set(x, ry, 0, oakWood(x, ry, 0), 'timber');
      g.set(x, ry, 1, oakWood(x, ry, 1), 'timber');
    }
  }

  // Twin vertical carved oak wall brackets grounded at y=0 (x=8..10 and x=32..34)
  for (const bx of [8, 32]) {
    for (let y = 0; y <= 28; y += 1) {
      const cap = y === 0 || y === 28;
      for (let x = bx; x <= bx + 2; x += 1) {
        g.set(x, y, 1, oakWood(x, y, 1), 'timber');
        g.set(x, y, 2, oakWood(x, y, 2), 'timber');
        if (!cap || x === bx + 1) g.set(x, y, 3, oakWood(x, y, 3), 'timber');
      }
    }
    // Deeply notched horizontal cradle pegs at y=6, y=14, y=22
    for (const cy of [6, 14, 22]) {
      for (let z = 3; z <= 6; z += 1) {
        g.set(bx + 1, cy, z, oakWood(bx + 1, cy, z), 'timber');
        if (z === 6) {
          g.set(bx + 1, cy + 1, z, oakWood(bx + 1, cy + 1, z), 'timber');
        }
      }
      g.set(bx + 1, cy, 4, brassColor(bx + 1, cy, 4), 'brass');
    }
  }

  // 1) Top tier (y=23): Horizontal broadsword with brass crossguard & fur-wrapped grip
  for (let x = 3; x <= 39; x += 1) {
    if (x <= 5) {
      // Pommel
      g.set(x, 23, 4, brassColor(x, 23, 4), 'brass');
      g.set(x, 23, 5, brassColor(x, 23, 5), 'brass');
    } else if (x <= 11) {
      // Fur-wrapped grip
      g.set(x, 23, 4, gripFur(x, 23, 4), 'fur');
      g.set(x, 23, 5, gripFur(x, 23, 5), 'fur');
    } else if (x === 12 || x === 13) {
      // Brass crossguard
      for (let dy = -3; dy <= 3; dy += 1) {
        g.set(x, 23 + dy, 4, brassColor(x, 23 + dy, 4), 'brass');
        g.set(x, 23 + dy, 5, brassColor(x, 23 + dy, 5), 'brass');
      }
    } else {
      // Tapered steel blade
      const taper = x >= 36;
      g.set(x, 23, 4, forgedSteel(x, 23, 4), 'forged_metal');
      g.set(x, 23, 5, forgedSteel(x, 23, 5), 'forged_metal');
      if (!taper) g.set(x, 24, 4, forgedSteel(x, 24, 4), 'forged_metal');
    }
  }

  // 2) Middle tier (y=15): Horizontal bearded battle-axe
  for (let x = 5; x <= 37; x += 1) {
    g.set(x, 15, 4, oakWood(x, 15, 4), 'timber');
    g.set(x, 15, 5, oakWood(x, 15, 5), 'timber');
  }
  // Fur grip wrap at tail end
  for (let x = 6; x <= 11; x += 1) {
    g.set(x, 15, 5, gripFur(x, 15, 5), 'fur');
    g.set(x, 16, 5, gripFur(x, 16, 5), 'fur');
  }
  // Bearded forged_metal axe head at x=27..33
  for (let x = 27; x <= 33; x += 1) {
    const bladeDepth = Math.abs(x - 30) <= 2 ? 4 : 2;
    for (let y = 15 - bladeDepth; y <= 17; y += 1) {
      g.set(x, y, 4, forgedSteel(x, y, 4), 'forged_metal');
      g.set(x, y, 5, forgedSteel(x, y, 5), 'forged_metal');
    }
  }
  // Brass collar band at axe socket
  g.set(27, 15, 6, brassColor(27, 15, 6), 'brass');
  g.set(33, 15, 6, brassColor(33, 15, 6), 'brass');

  // 3) Bottom tier (y=7): Horizontal flanged steel mace
  for (let x = 7; x <= 35; x += 1) {
    if (x <= 13) {
      g.set(x, 7, 4, gripFur(x, 7, 4), 'fur');
      g.set(x, 7, 5, gripFur(x, 7, 5), 'fur');
    } else if (x <= 26) {
      g.set(x, 7, 4, forgedSteel(x, 7, 4), 'forged_metal');
      g.set(x, 7, 5, forgedSteel(x, 7, 5), 'forged_metal');
    } else if (x <= 33) {
      // Flanged head radiating out to z=7
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let z = 3; z <= 7; z += 1) {
          if (Math.abs(dy) + Math.abs(z - 5) <= 2) {
            g.set(x, 7 + dy, z, (x === 30) ? brassColor(x, 7 + dy, z) : forgedSteel(x, 7 + dy, z),
              (x === 30) ? 'brass' : 'forged_metal');
          }
        }
      }
    } else {
      g.set(x, 7, 5, brassColor(x, 7, 5), 'brass');
    }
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
