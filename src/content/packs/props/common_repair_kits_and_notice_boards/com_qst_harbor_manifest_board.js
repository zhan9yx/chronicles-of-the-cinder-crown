import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_qst_harbor_manifest_board';
export const VOXEL_SIZE = 0.0625;
export const CATEGORY = 'prop';
export const MATERIAL_KEYS = Object.freeze(['timber', 'glaze', 'iron', 'thatch', 'brass', 'fabric']);

function hash3(x, y, z, seed = 37) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1442695041) + Math.imul(seed | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function tone(palette, x, y, z, seed = 37) {
  return palette[hash3(x, y, z, seed) % palette.length];
}

const TAR_OAK = [0x382a22, 0x423228, 0x2f231c, 0x4a392e, 0x2b201a];
const TAR_GLAZE = [0x26211e, 0x302925, 0x3b312c];
const IRON = [0x3c4147, 0x494f57, 0x2e3338];
const ROPE = [0xb69765, 0xa88a58, 0xc3a572, 0x987b4d];
const BRASS = [0xc9a043, 0xb58d35, 0xd8b255];
const PARCHMENT = [0xe4d7ba, 0xd9cab0, 0xcdc0a2, 0xece1c8];
const STAMP_RED = [0x992a24, 0xad332b];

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
  const W = 28;
  const H = 30;
  const D = 10;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Heavy dock trestle skids grounded at y = 0
  for (const fx of [4, 20]) {
    for (let z = 0; z < D; z += 1) {
      g.set(fx, 0, z, tone(TAR_OAK, fx, 0, z, 1), 'timber');
      g.set(fx + 1, 0, z, tone(TAR_OAK, fx + 1, 0, z, 2), 'timber');
      if (z >= 1 && z <= D - 2) {
        g.set(fx, 1, z, tone(TAR_GLAZE, fx, 1, z, 3), 'glaze');
        g.set(fx + 1, 1, z, tone(TAR_GLAZE, fx + 1, 1, z, 4), 'glaze');
      }
    }
  }

  // Two stout weathered timber posts
  for (let y = 1; y <= 26; y += 1) {
    for (const px of [4, 5, 20, 21]) {
      for (const pz of [3, 4, 5]) {
        const isTarBand = y <= 5 || y >= 24;
        g.set(px, y, pz, tone(isTarBand ? TAR_GLAZE : TAR_OAK, px, y, pz, 5), isTarBand ? 'glaze' : 'timber');
      }
    }
  }

  // Lower crossbeam with coiled thatch rope trim
  for (let x = 4; x <= 21; x += 1) {
    for (const z of [3, 4, 5]) {
      g.set(x, 6, z, tone(TAR_OAK, x, 6, z, 6), 'timber');
      g.set(x, 7, z, tone(TAR_OAK, x, 7, z, 7), 'timber');
    }
  }
  for (const rx of [4, 5, 6, 19, 20, 21]) {
    for (const rz of [2, 3, 4, 5, 6]) {
      g.set(rx, 8, rz, tone(ROPE, rx, 8, rz, 8), 'thatch');
    }
    g.set(rx, 9, 2, tone(ROPE, rx, 9, 2, 9), 'thatch');
    g.set(rx, 9, 6, tone(ROPE, rx, 9, 6, 10), 'thatch');
  }

  // Tar-glazed plank manifest backing panel
  for (let y = 9; y <= 23; y += 1) {
    for (let x = 6; x <= 19; x += 1) {
      const seam = (x - 6) % 3 === 0;
      g.set(x, y, 4, tone(seam ? TAR_GLAZE : TAR_OAK, x, y, 4, 11), seam ? 'glaze' : 'timber');
      g.set(x, y, 3, tone(TAR_GLAZE, x, y, 3, 12), 'glaze');
    }
  }

  // Sloped overhanging tarred timber hood (y = 24..27)
  for (let z = 1; z <= 7; z += 1) {
    const ry = z >= 5 ? 24 : (z >= 3 ? 25 : 26);
    for (let x = 3; x <= 22; x += 1) {
      g.set(x, ry, z, tone(TAR_GLAZE, x, ry, z, 13), 'glaze');
      g.set(x, ry + 1, z, tone(TAR_OAK, x, ry + 1, z, 14), 'timber');
    }
  }

  // Heavy iron cleats on lower posts (+1..+2 voxels proud)
  for (const cx of [4, 21]) {
    g.set(cx, 12, 6, tone(IRON, cx, 12, 6, 15), 'iron');
    g.set(cx, 13, 6, tone(IRON, cx, 13, 6, 16), 'iron');
    g.set(cx, 14, 7, tone(IRON, cx, 14, 7, 17), 'iron');
    g.set(cx, 11, 7, tone(IRON, cx, 11, 7, 18), 'iron');
    // Iron corner straps on upper frame
    g.set(cx, 23, 6, tone(IRON, cx, 23, 6, 19), 'iron');
    g.set(cx, 24, 6, tone(IRON, cx, 24, 6, 20), 'iron');
  }

  // Brass ship-bell bracket on right shoulder (+X side)
  for (let bx = 22; bx <= 26; bx += 1) {
    g.set(bx, 22, 4, tone(BRASS, bx, 22, 4, 21), 'brass');
  }
  g.set(22, 21, 4, tone(IRON, 22, 21, 4, 22), 'iron');
  g.set(22, 20, 4, tone(IRON, 22, 20, 4, 23), 'iron');
  // Hanging small brass ship-bell (connected downward from bx = 25)
  g.set(25, 21, 4, tone(BRASS, 25, 21, 4, 24), 'brass');
  for (let z = 3; z <= 5; z += 1) {
    for (let x = 24; x <= 26; x += 1) {
      g.set(x, 20, z, tone(BRASS, x, 20, z, 25), 'brass');
      g.set(x, 19, z, tone(BRASS, x, 19, z, 26), 'brass');
    }
  }
  g.set(25, 18, 4, tone(IRON, 25, 18, 4, 27), 'iron'); // clapper

  // Shipping manifest fabric schedules proud on z = 5 with red port stamps on z = 6
  const sheets = [
    [7, 11, 13, 21],
    [13, 18, 12, 21],
    [7, 11, 10, 12],
  ];
  for (const [x0, x1, y0, y1] of sheets) {
    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        g.set(x, y, 5, tone(PARCHMENT, x, y, 5, 28), 'fabric');
      }
    }
    g.set(x0 + 1, y0 + 1, 6, tone(STAMP_RED, x0 + 1, y0 + 1, 6, 29), 'glaze');
  }

  // Coiled thatch rope trim hanging from left post cleat
  for (let y = 8; y <= 13; y += 1) {
    g.set(3, y, 6, tone(ROPE, 3, y, 6, 30), 'thatch');
    if (y <= 11) g.set(2, y, 5, tone(ROPE, 2, y, 5, 31), 'thatch');
  }
  g.set(3, 12, 5, tone(ROPE, 3, 12, 5, 32), 'thatch');

  if (typeof g.pruneFloatingVoxels === 'function') g.pruneFloatingVoxels();
  return g;
}

export const atomicSpec = Object.freeze({
  item: Object.freeze({
    mounts: Object.freeze([]),
    tags: Object.freeze(['prop', 'notice_board', 'harbor', 'manifest', 'dock', 'common_12']),
  }),
});

export const furnishingMeta = Object.freeze({
  role: 'harbor_manifest_board',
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
  displayNameEn: 'Tarred-Oak Dock Manifest Board',
  displayNameZh: '柏木码头船期布告板',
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
