import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_qst_lantern_capped_mile_board';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';
export const MATERIAL_KEYS = Object.freeze(['stone', 'timber', 'fabric', 'iron', 'glass', 'brass', 'glaze']);

function hash3(x, y, z, seed = 67) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1442695041) + Math.imul(seed | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function tone(palette, x, y, z, seed = 67) {
  return palette[hash3(x, y, z, seed) % palette.length];
}

const STONE = [0x787670, 0x6b6a64, 0x84827b, 0x5f5e58];
const OAK = [0x6e4d30, 0x7b5737, 0x86613e, 0x62442a];
const OAK_DARK = [0x46301d, 0x503722, 0x3c2918];
const PARCHMENT = [0xe8dcc2, 0xdfd1b4, 0xd4c5a6, 0xefe5ce];
const IRON = [0x3b3e44, 0x31343a, 0x464a51, 0x282b30];
const GLASS = [0xc8dde6, 0xbcd4de, 0xd5e6ed];
const BRASS = [0xc9a043, 0xb58d35, 0xd8b255];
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
  const W = 18;
  const H = 38;
  const D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Stepped stone base plinth grounded at y = 0
  for (let x = 3; x <= 10; x += 1) {
    for (let z = 3; z <= 10; z += 1) {
      g.set(x, 0, z, tone(STONE, x, 0, z, 1), 'stone');
    }
  }
  for (let x = 4; x <= 9; x += 1) {
    for (let z = 4; z <= 9; z += 1) {
      g.set(x, 1, z, tone(STONE, x, 1, z, 2), 'stone');
      g.set(x, 2, z, tone(STONE, x, 2, z, 3), 'stone');
    }
  }

  // Tall chamfered timber waybill post (y = 3..33)
  for (let y = 3; y <= 33; y += 1) {
    for (let x = 5; x <= 8; x += 1) {
      for (let z = 5; z <= 8; z += 1) {
        const corner = (x === 5 || x === 8) && (z === 5 || z === 8);
        if (corner && y % 6 !== 0 && y > 4 && y < 32) continue;
        g.set(x, y, z, tone(y % 5 === 0 ? OAK_DARK : OAK, x, y, z, 4), 'timber');
      }
    }
  }

  // Timber post cap molding (y = 32..34)
  for (let x = 4; x <= 9; x += 1) {
    for (let z = 4; z <= 9; z += 1) {
      g.set(x, 33, z, tone(OAK_DARK, x, 33, z, 5), 'timber');
    }
  }
  for (let x = 5; x <= 8; x += 1) {
    for (let z = 5; z <= 8; z += 1) {
      g.set(x, 34, z, tone(OAK_DARK, x, 34, z, 6), 'timber');
    }
  }

  // Framed route-waybill board mounted proud on front shaft (y = 14..24, z = 9..11)
  for (let y = 14; y <= 24; y += 1) {
    for (let x = 2; x <= 11; x += 1) {
      const border = y === 14 || y === 24 || x === 2 || x === 11;
      g.set(x, y, 9, tone(border ? OAK_DARK : OAK, x, y, 9, 7), 'timber');
      if (border) {
        g.set(x, y, 10, tone(OAK_DARK, x, y, 10, 8), 'timber');
      } else {
        g.set(x, y, 10, tone(PARCHMENT, x, y, 10, 9), 'fabric');
      }
    }
  }
  // Brass clips at top corners of waybill & crimson wax seal (+1 voxel proud at z = 11)
  for (const bx of [3, 10]) {
    g.set(bx, 23, 11, tone(BRASS, bx, 23, 11, 10), 'brass');
  }
  g.set(8, 16, 11, tone(WAX_RED, 8, 16, 11, 11), 'glaze');
  g.set(9, 16, 11, tone(WAX_RED, 9, 16, 11, 12), 'glaze');

  // Curved wrought-iron gooseneck bracket extending out in +X (y = 33..36, 6-connected)
  g.set(6, 35, 6, tone(IRON, 6, 35, 6, 13), 'iron');
  g.set(7, 35, 6, tone(IRON, 7, 35, 6, 14), 'iron');
  g.set(7, 36, 6, tone(IRON, 7, 36, 6, 15), 'iron');
  g.set(8, 36, 6, tone(IRON, 8, 36, 6, 16), 'iron');
  g.set(9, 36, 6, tone(IRON, 9, 36, 6, 17), 'iron');
  g.set(10, 36, 6, tone(IRON, 10, 36, 6, 18), 'iron');
  g.set(10, 35, 6, tone(IRON, 10, 35, 6, 27), 'iron');
  g.set(11, 35, 6, tone(IRON, 11, 35, 6, 19), 'iron');
  g.set(12, 35, 6, tone(IRON, 12, 35, 6, 20), 'iron');
  g.set(13, 35, 6, tone(IRON, 13, 35, 6, 35), 'iron');
  g.set(13, 34, 6, tone(IRON, 13, 34, 6, 21), 'iron');
  g.set(13, 33, 6, tone(IRON, 13, 33, 6, 22), 'iron');
  // Small decorative lower scroll brace connecting shaft to bracket (6-connected)
  g.set(9, 31, 6, tone(IRON, 9, 31, 6, 23), 'iron');
  g.set(9, 32, 6, tone(IRON, 9, 32, 6, 36), 'iron');
  g.set(10, 32, 6, tone(IRON, 10, 32, 6, 24), 'iron');
  g.set(10, 33, 6, tone(IRON, 10, 33, 6, 25), 'iron');
  g.set(10, 34, 6, tone(IRON, 10, 34, 6, 26), 'iron');

  // Hanging iron-framed clear glass lantern centered at (13, y=26..32, z=6)
  // Top lantern hood (y = 32..31)
  for (let x = 12; x <= 14; x += 1) {
    for (let z = 5; z <= 7; z += 1) {
      g.set(x, 32, z, tone(IRON, x, 32, z, 28), 'iron');
    }
  }
  for (let x = 11; x <= 15; x += 1) {
    for (let z = 4; z <= 8; z += 1) {
      g.set(x, 31, z, tone(IRON, x, 31, z, 29), 'iron');
    }
  }
  // Lantern glass cage & corner iron mullions (y = 27..30)
  for (let y = 27; y <= 30; y += 1) {
    for (let x = 12; x <= 14; x += 1) {
      for (let z = 5; z <= 7; z += 1) {
        const corner = (x === 12 || x === 14) && (z === 5 || z === 7);
        const face = x === 12 || x === 14 || z === 5 || z === 7;
        if (corner) {
          g.set(x, y, z, tone(IRON, x, y, z, 30), 'iron');
        } else if (face) {
          g.set(x, y, z, tone(GLASS, x, y, z, 31), 'glass');
        }
      }
    }
  }
  // Unlit brass candle cup inside lantern (ZERO emissive voxels!)
  g.set(13, 27, 6, tone(BRASS, 13, 27, 6, 32), 'brass');
  g.set(13, 28, 6, tone(BRASS, 13, 28, 6, 33), 'brass');
  // Lantern bottom pan (y = 26)
  for (let x = 11; x <= 15; x += 1) {
    for (let z = 4; z <= 8; z += 1) {
      g.set(x, 26, z, tone(IRON, x, 26, z, 34), 'iron');
    }
  }

  if (typeof g.pruneFloatingVoxels === 'function') g.pruneFloatingVoxels();
  return g;
}

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze([]),
    tags: Object.freeze(['prop', 'notice_board', 'waybill_post', 'lantern', 'unlit', 'common_12']),
  }),
});

export const furnishingMeta = Object.freeze({
  role: 'waybill_post',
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
  displayNameEn: 'Lantern-Topped Village Waybill Post',
  displayNameZh: '顶灯村庄路单牌柱',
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
