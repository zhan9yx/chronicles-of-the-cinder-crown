import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_qst_chalk_tally_slate_small';
export const VOXEL_SIZE = 0.03125;
export const CATEGORY = 'prop';
export const MATERIAL_KEYS = Object.freeze(['timber', 'stone', 'thatch', 'plaster', 'brass']);

function hash3(x, y, z, seed = 41) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1442695041) + Math.imul(seed | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function tone(palette, x, y, z, seed = 41) {
  return palette[hash3(x, y, z, seed) % palette.length];
}

const OAK = [0x704e31, 0x7d5838, 0x896240, 0x634429, 0x583c24];
const OAK_DARK = [0x442e1b, 0x4f3620, 0x3b2717, 0x583d25];
const SLATE = [0x33373d, 0x2c3036, 0x3a3f46, 0x262a30, 0x40464e];
const ROPE = [0xb39463, 0xa38556, 0xc2a371, 0x94774a];
const CHALK = [0xeae7df, 0xdfdbd1, 0xd4d0c5, 0xf2efe8];
const BRASS = [0xc9a043, 0xb58d35, 0xd8b255];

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
  const H = 24;
  const D = 7;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Bevelled bottom frame corners grounded at y = 0
  for (let x = 2; x <= 13; x += 1) {
    for (let z = 1; z <= 3; z += 1) {
      g.set(x, 0, z, tone(OAK_DARK, x, 0, z, 1), 'timber');
    }
  }

  // Lower mortised rail (y = 1..2)
  for (let x = 1; x <= 14; x += 1) {
    for (let y = 1; y <= 2; y += 1) {
      for (let z = 1; z <= 3; z += 1) {
        g.set(x, y, z, tone(OAK, x, y, z, 2), 'timber');
      }
    }
  }

  // Side stiles (x = 1..2 and x = 13..14, y = 3..16)
  for (let y = 3; y <= 16; y += 1) {
    for (const x of [1, 2, 13, 14]) {
      for (let z = 1; z <= 3; z += 1) {
        g.set(x, y, z, tone(y % 5 === 0 ? OAK_DARK : OAK, x, y, z, 3), 'timber');
      }
    }
  }

  // Top mortised rail (y = 16..17)
  for (let x = 1; x <= 14; x += 1) {
    for (let y = 16; y <= 17; y += 1) {
      for (let z = 1; z <= 3; z += 1) {
        g.set(x, y, z, tone(OAK, x, y, z, 4), 'timber');
      }
    }
  }
  for (let x = 2; x <= 13; x += 1) {
    for (let z = 1; z <= 3; z += 1) {
      g.set(x, 18, z, tone(OAK_DARK, x, 18, z, 5), 'timber');
    }
  }

  // Recessed dark stone slate core (x = 3..12, y = 3..15, z = 1..2)
  for (let y = 3; y <= 15; y += 1) {
    for (let x = 3; x <= 12; x += 1) {
      g.set(x, y, 1, tone(SLATE, x, y, 1, 6), 'stone');
      g.set(x, y, 2, tone(SLATE, x, y, 2, 7), 'stone');
    }
  }

  // Faint plaster chalk tally marks on front slate face (z = 2)
  for (const ty of [13, 12, 11]) {
    for (const tx of [4, 6, 8]) {
      g.set(tx, ty, 2, tone(CHALK, tx, ty, 2, 8), 'plaster');
    }
  }
  for (const tx of [4, 5, 6, 7, 8, 9, 10]) {
    g.set(tx, 9, 2, tone(CHALK, tx, 9, 2, 9), 'plaster');
  }
  for (const tx of [5, 7, 9, 11]) {
    g.set(tx, 7, 2, tone(CHALK, tx, 7, 2, 10), 'plaster');
    g.set(tx, 6, 2, tone(CHALK, tx, 6, 2, 11), 'plaster');
  }

  // Proud grooved chalk tray at bottom of slate (z = 4..5, y = 1..2)
  for (let x = 2; x <= 13; x += 1) {
    g.set(x, 1, 4, tone(OAK_DARK, x, 1, 4, 12), 'timber');
    g.set(x, 1, 5, tone(OAK_DARK, x, 1, 5, 13), 'timber');
    g.set(x, 2, 5, tone(OAK, x, 2, 5, 14), 'timber');
  }
  // White plaster chalk stick resting inside the tray (y = 2, z = 4)
  for (let x = 5; x <= 10; x += 1) {
    g.set(x, 2, 4, tone(CHALK, x, 2, 4, 15), 'plaster');
  }

  // Brass corner pins (+1 voxel proud on z = 4)
  for (const [bx, by] of [[2, 17], [13, 17], [2, 2], [13, 2]]) {
    g.set(bx, by, 4, tone(BRASS, bx, by, 4, 16), 'brass');
  }

  // Hemp thatch hanging rope loop attached at top rail (x = 4 and x = 11)
  for (const rx of [4, 11]) {
    g.set(rx, 18, 2, tone(ROPE, rx, 18, 2, 17), 'thatch');
    g.set(rx, 19, 2, tone(ROPE, rx, 19, 2, 18), 'thatch');
    g.set(rx, 20, 2, tone(ROPE, rx, 20, 2, 19), 'thatch');
  }
  g.set(5, 21, 2, tone(ROPE, 5, 21, 2, 20), 'thatch');
  g.set(4, 21, 2, tone(ROPE, 4, 21, 2, 21), 'thatch');
  g.set(10, 21, 2, tone(ROPE, 10, 21, 2, 22), 'thatch');
  g.set(11, 21, 2, tone(ROPE, 11, 21, 2, 23), 'thatch');
  for (let x = 5; x <= 10; x += 1) {
    g.set(x, 22, 2, tone(ROPE, x, 22, 2, 24), 'thatch');
  }
  // Top hanging knot (y = 23)
  g.set(7, 23, 2, tone(ROPE, 7, 23, 2, 25), 'thatch');
  g.set(8, 23, 2, tone(ROPE, 8, 23, 2, 26), 'thatch');

  if (typeof g.pruneFloatingVoxels === 'function') g.pruneFloatingVoxels();
  return g;
}

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze([]),
    tags: Object.freeze(['prop', 'notice_board', 'slate', 'chalk', 'tally', 'common_12']),
  }),
});

export const furnishingMeta = Object.freeze({
  role: 'tally_slate',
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
  displayNameEn: 'Hanging Rope-Loop Tally Slate',
  displayNameZh: '麻绳挂式记账石板',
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
