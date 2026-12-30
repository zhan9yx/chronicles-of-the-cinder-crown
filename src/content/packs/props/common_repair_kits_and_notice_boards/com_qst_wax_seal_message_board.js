import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_qst_wax_seal_message_board';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';
export const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'fabric', 'brass', 'glaze']);

function hash3(x, y, z, seed = 11) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1442695041) + Math.imul(seed | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function tone(palette, x, y, z, seed = 11) {
  return palette[hash3(x, y, z, seed) % palette.length];
}

const OAK = [0x6e4d30, 0x7b5737, 0x86613e, 0x62442a, 0x573c25];
const OAK_DARK = [0x46301d, 0x503722, 0x3c2918, 0x593e26];
const CORK = [0xa47a52, 0x997049, 0xae8359, 0x8f6641, 0xb58a60];
const PARCHMENT = [0xe8dcc2, 0xdfd1b4, 0xd4c5a6, 0xefe5ce];
const BRASS = [0xc9a043, 0xb58d35, 0xd8b255, 0x9e792c];
const WAX_RED = [0x9e2525, 0xb52e2e, 0x871d1d];
const WAX_GOLD = [0xc7922e, 0xd9a63c];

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
  const W = 26;
  const H = 32;
  const D = 9;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Grounded splayed feet (y = 0..1)
  for (const fx of [3, 22]) {
    for (let z = 0; z < D; z += 1) {
      g.set(fx, 0, z, tone(OAK_DARK, fx, 0, z, 1), 'timber');
      g.set(fx + (fx === 3 ? 1 : -1), 0, z, tone(OAK_DARK, fx, 0, z, 2), 'timber');
      if (z >= 1 && z <= D - 2) {
        g.set(fx, 1, z, tone(OAK, fx, 1, z, 3), 'timber');
        g.set(fx + (fx === 3 ? 1 : -1), 1, z, tone(OAK, fx, 1, z, 4), 'timber');
      }
    }
  }

  // Two chamfered main upright posts
  for (let y = 1; y <= 28; y += 1) {
    for (const px of [3, 4, 21, 22]) {
      for (const pz of [3, 4, 5]) {
        g.set(px, y, pz, tone(OAK, px, y, pz, 5), 'timber');
      }
    }
  }

  // Lower stretcher rail connecting legs
  for (let x = 5; x <= 20; x += 1) {
    for (const z of [3, 4, 5]) {
      g.set(x, 4, z, tone(OAK_DARK, x, 4, z, 6), 'timber');
      g.set(x, 5, z, tone(OAK, x, 5, z, 7), 'timber');
    }
  }

  // Bottom frame molding of board (proud +1 voxel)
  for (let x = 3; x <= 22; x += 1) {
    for (let z = 2; z <= 6; z += 1) {
      g.set(x, 9, z, tone(OAK_DARK, x, 9, z, 8), 'timber');
      g.set(x, 10, z, tone(OAK, x, 10, z, 9), 'timber');
    }
  }

  // Central cork pinning backing (endgrain) recessed inside timber frame
  for (let y = 11; y <= 21; y += 1) {
    for (let x = 5; x <= 20; x += 1) {
      g.set(x, y, 4, tone(CORK, x, y, 4, 12), 'endgrain');
      g.set(x, y, 3, tone(OAK_DARK, x, y, 3, 13), 'timber');
    }
  }

  // Mid divider beam between cork panel and upper pigeonholes
  for (let x = 3; x <= 22; x += 1) {
    for (let z = 2; z <= 6; z += 1) {
      g.set(x, 22, z, tone(OAK_DARK, x, 22, z, 14), 'timber');
    }
  }

  // Upper pigeonhole cubby rack (y = 23..26)
  for (let y = 23; y <= 26; y += 1) {
    for (let x = 4; x <= 21; x += 1) {
      g.set(x, y, 3, tone(OAK_DARK, x, y, 3, 15), 'timber');
      if (x === 4 || x === 8 || x === 12 || x === 16 || x === 21) {
        g.set(x, y, 4, tone(OAK, x, y, 4, 16), 'timber');
        g.set(x, y, 5, tone(OAK, x, y, 5, 17), 'timber');
      }
    }
  }

  // Folded fabric letter packets tucked into pigeonholes (+1 voxel proud)
  for (const [cx0, cx1] of [[5, 7], [9, 11], [13, 15], [17, 20]]) {
    for (let x = cx0; x <= cx1; x += 1) {
      g.set(x, 23, 4, tone(PARCHMENT, x, 23, 4, 18), 'fabric');
      g.set(x, 23, 5, tone(PARCHMENT, x, 23, 5, 19), 'fabric');
      g.set(x, 24, 4, tone(PARCHMENT, x, 24, 4, 20), 'fabric');
    }
    const sx = Math.floor((cx0 + cx1) / 2);
    g.set(sx, 24, 5, tone(WAX_RED, sx, 24, 5, 21), 'glaze');
  }

  // Stepped overhanging cornice roof cap (y = 27..29)
  for (let x = 2; x <= 23; x += 1) {
    for (let z = 1; z <= 7; z += 1) {
      g.set(x, 27, z, tone(OAK_DARK, x, 27, z, 22), 'timber');
    }
  }
  for (let x = 3; x <= 22; x += 1) {
    for (let z = 2; z <= 6; z += 1) {
      g.set(x, 28, z, tone(OAK, x, 28, z, 23), 'timber');
    }
  }
  for (let x = 4; x <= 21; x += 1) {
    for (let z = 3; z <= 5; z += 1) {
      g.set(x, 29, z, tone(OAK_DARK, x, 29, z, 24), 'timber');
    }
  }

  // Brass corner reinforcement brackets & clip hooks (+1 voxel proud on z = 6)
  for (const [bx, by] of [[3, 10], [22, 10], [3, 22], [22, 22]]) {
    g.set(bx, by, 6, tone(BRASS, bx, by, 6, 25), 'brass');
    g.set(bx, by, 7, tone(BRASS, bx, by, 7, 26), 'brass');
  }
  for (const hx of [8, 13, 17]) {
    g.set(hx, 21, 5, tone(BRASS, hx, 21, 5, 27), 'brass');
    g.set(hx, 20, 6, tone(BRASS, hx, 20, 6, 28), 'brass');
  }

  // Pinned courier notices on cork panel (z = 5 proud +1 voxel) with crimson/gold glaze wax seals (z = 6)
  const notices = [
    { x0: 6, y0: 14, x1: 10, y1: 19, sealX: 8, sealY: 15, gold: false },
    { x0: 12, y0: 13, x1: 15, y1: 19, sealX: 13, sealY: 14, gold: true },
    { x0: 16, y0: 15, x1: 19, y1: 20, sealX: 17, sealY: 16, gold: false },
    { x0: 7, y0: 11, x1: 10, y1: 13, sealX: 9, sealY: 12, gold: true },
  ];
  for (const n of notices) {
    for (let y = n.y0; y <= n.y1; y += 1) {
      for (let x = n.x0; x <= n.x1; x += 1) {
        g.set(x, y, 5, tone(PARCHMENT, x, y, 5, 31), 'fabric');
      }
    }
    const sealPal = n.gold ? WAX_GOLD : WAX_RED;
    g.set(n.sealX, n.sealY, 6, tone(sealPal, n.sealX, n.sealY, 6, 32), 'glaze');
    g.set(n.sealX + 1, n.sealY, 6, tone(sealPal, n.sealX + 1, n.sealY, 6, 33), 'glaze');
    g.set(n.sealX, n.sealY + 1, 6, tone(sealPal, n.sealX, n.sealY + 1, 6, 34), 'glaze');
  }

  // Diagonal knee braces from posts to lower board frame
  for (const [bx, dir] of [[5, 1], [20, -1]]) {
    g.set(bx, 6, 4, tone(OAK_DARK, bx, 6, 4, 41), 'timber');
    g.set(bx + dir, 7, 4, tone(OAK_DARK, bx + dir, 7, 4, 42), 'timber');
    g.set(bx + dir * 2, 8, 4, tone(OAK_DARK, bx + dir * 2, 8, 4, 43), 'timber');
  }

  if (typeof g.pruneFloatingVoxels === 'function') g.pruneFloatingVoxels();
  return g;
}

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze([]),
    tags: Object.freeze(['prop', 'notice_board', 'courier', 'wax_seal', 'common_12']),
  }),
});

export const furnishingMeta = Object.freeze({
  role: 'notice_board',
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
  displayNameEn: 'Cork & Wax-Seal Courier Board',
  displayNameZh: '软木蜡封驿站信板',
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
