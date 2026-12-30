import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_qst_wooden_suggestion_box';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';
export const MATERIAL_KEYS = Object.freeze(['timber', 'stone', 'iron', 'brass', 'fabric', 'glaze']);

function hash3(x, y, z, seed = 53) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1442695041) + Math.imul(seed | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function tone(palette, x, y, z, seed = 53) {
  return palette[hash3(x, y, z, seed) % palette.length];
}

const OAK = [0x6f4d2f, 0x7c5737, 0x87603e, 0x624328, 0x573b23];
const OAK_DARK = [0x452f1c, 0x503721, 0x3b2817, 0x5a3e26];
const STONE = [0x767570, 0x6a6964, 0x82817b, 0x5f5e59];
const IRON = [0x3d4045, 0x33363b, 0x484c52, 0x2a2d32];
const BRASS = [0xc9a043, 0xb58d35, 0xd8b255];
const PARCHMENT = [0xe8dcc2, 0xded0b3, 0xd3c4a4];
const WAX_RED = [0x9e2525, 0xb52e2e];

function downsampleLod1(src, vs) {
  const nw = Math.max(1, Math.ceil(src.dimX / 2));
  const nh = Math.max(1, Math.ceil(src.dimY / 2));
  const nd = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(nw, nh, nd, vs);
  for (let y = 0; y < nh; y += 1) {
    for (let z = 0; z < nd; z += 1) {
      for (let x = 0; x < nw; x += 1) {
        let picked = 0;
        let matKey = null;
        for (let dy = 0; dy < 2 && !picked; dy += 1) {
          for (let dz = 0; dz < 2 && !picked; dz += 1) {
            for (let dx = 0; dx < 2 && !picked; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx < src.dimX && sy < src.dimY && sz < src.dimZ) {
                const idx = sx + sz * src.dimX + sy * src.dimX * src.dimZ;
                const val = src.cells[idx];
                if (val) {
                  picked = val & 0xffffff;
                  matKey = src.materialKeys[((val >>> 24) & 0xff) - 1] || 'timber';
                }
              }
            }
          }
        }
        if (matKey) dst.set(x, y, z, picked, matKey);
      }
    }
  }
  return dst;
}

function buildGrid() {
  const W = 16;
  const H = 26;
  const D = 12;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Stepped stone plinth grounded at y = 0
  for (let x = 4; x <= 11; x += 1) {
    for (let z = 2; z <= 9; z += 1) {
      g.set(x, 0, z, tone(STONE, x, 0, z, 1), 'stone');
    }
  }
  for (let x = 5; x <= 10; x += 1) {
    for (let z = 3; z <= 8; z += 1) {
      g.set(x, 1, z, tone(STONE, x, 1, z, 2), 'stone');
    }
  }

  // Timber support pedestal post (y = 2..12)
  for (let y = 2; y <= 12; y += 1) {
    for (let x = 6; x <= 9; x += 1) {
      for (let z = 4; z <= 7; z += 1) {
        g.set(x, y, z, tone(y % 4 === 0 ? OAK_DARK : OAK, x, y, z, 3), 'timber');
      }
    }
  }

  // Diagonal knee braces under the drop-box
  for (const [bx, dir] of [[5, -1], [10, 1]]) {
    g.set(bx, 10, 5, tone(OAK_DARK, bx, 10, 5, 4), 'timber');
    g.set(bx, 10, 6, tone(OAK_DARK, bx, 10, 6, 5), 'timber');
    g.set(bx + dir, 11, 5, tone(OAK_DARK, bx + dir, 11, 5, 6), 'timber');
    g.set(bx + dir, 11, 6, tone(OAK_DARK, bx + dir, 11, 6, 7), 'timber');
  }

  // Petition drop-box lower trim base (y = 12)
  for (let x = 2; x <= 13; x += 1) {
    for (let z = 2; z <= 9; z += 1) {
      g.set(x, 12, z, tone(OAK_DARK, x, 12, z, 8), 'timber');
    }
  }

  // Main timber box body (y = 13..20, x = 3..12, z = 2..9)
  for (let y = 13; y <= 20; y += 1) {
    for (let x = 3; x <= 12; x += 1) {
      for (let z = 2; z <= 9; z += 1) {
        const isEdge = x === 3 || x === 12 || z === 2 || z === 9;
        if (isEdge || y === 13 || y === 20) {
          g.set(x, y, z, tone(x === 3 || x === 12 ? OAK_DARK : OAK, x, y, z, 9), 'timber');
        }
      }
    }
  }

  // Recessed mail slot on upper front panel (y = 19, x = 5..10, z = 9 removed)
  for (let x = 5; x <= 10; x += 1) {
    g.clear ? g.clear(x, 19, 9) : g.set(x, 19, 9, 0x000000, 'timber');
  }
  // Iron mail slot bezel frame proud at z = 10
  for (let x = 4; x <= 11; x += 1) {
    g.set(x, 20, 10, tone(IRON, x, 20, 10, 11), 'iron');
    g.set(x, 18, 10, tone(IRON, x, 18, 10, 12), 'iron');
  }
  g.set(4, 19, 10, tone(IRON, 4, 19, 10, 13), 'iron');
  g.set(11, 19, 10, tone(IRON, 11, 19, 10, 14), 'iron');

  // Sloped shingled hooded roof/lid (y = 21..24)
  for (let x = 2; x <= 13; x += 1) {
    for (let z = 1; z <= 10; z += 1) {
      g.set(x, 21, z, tone(OAK_DARK, x, 21, z, 15), 'timber');
    }
  }
  for (let x = 2; x <= 13; x += 1) {
    for (let z = 2; z <= 9; z += 1) {
      g.set(x, 22, z, tone(OAK, x, 22, z, 16), 'timber');
    }
  }
  for (let x = 3; x <= 12; x += 1) {
    for (let z = 3; z <= 7; z += 1) {
      g.set(x, 23, z, tone(OAK_DARK, x, 23, z, 17), 'timber');
    }
  }
  for (let x = 4; x <= 11; x += 1) {
    for (let z = 4; z <= 5; z += 1) {
      g.set(x, 24, z, tone(OAK_DARK, x, 24, z, 18), 'timber');
    }
  }

  // Iron hasp strap & brass/iron padlock (+1 voxel proud on z = 10..11)
  for (let y = 15; y <= 18; y += 1) {
    g.set(7, y, 10, tone(IRON, 7, y, 10, 19), 'iron');
    g.set(8, y, 10, tone(IRON, 8, y, 10, 20), 'iron');
  }
  // Heavy padlock body at y = 13..15, z = 11
  for (let y = 13; y <= 14; y += 1) {
    for (const px of [7, 8]) {
      g.set(px, y, 10, tone(BRASS, px, y, 10, 21), 'brass');
      g.set(px, y, 11, tone(BRASS, px, y, 11, 22), 'brass');
    }
  }
  g.set(7, 15, 11, tone(IRON, 7, 15, 11, 23), 'iron');
  g.set(8, 15, 11, tone(IRON, 8, 15, 11, 24), 'iron');

  // Side iron corner straps (x = 2 and x = 13)
  for (const sx of [2, 13]) {
    for (const sy of [14, 19]) {
      for (let z = 3; z <= 8; z += 1) {
        g.set(sx, sy, z, tone(IRON, sx, sy, z, 25), 'iron');
      }
    }
  }

  // Small fabric label plaque with red glaze wax dot on front-right panel
  for (let x = 9; x <= 11; x += 1) {
    for (let y = 15; y <= 17; y += 1) {
      g.set(x, y, 10, tone(PARCHMENT, x, y, 10, 26), 'fabric');
    }
  }
  g.set(10, 16, 11, tone(WAX_RED, 10, 16, 11, 27), 'glaze');

  if (typeof g.pruneFloatingVoxels === 'function') g.pruneFloatingVoxels();
  return g;
}

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze([]),
    tags: Object.freeze(['prop', 'notice_board', 'petition_box', 'padlock', 'common_12']),
  }),
});

export const furnishingMeta = Object.freeze({
  role: 'petition_box',
  category: CATEGORY,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
});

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

export const ASSET_ENTRY = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  displayNameEn: 'Padlocked Village Petition Drop-Box',
  displayNameZh: '加锁村民诉愿投递箱',
  category: CATEGORY,
  semanticArchetype: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
