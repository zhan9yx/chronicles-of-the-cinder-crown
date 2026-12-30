import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_qst_roadside_bounty_post';
export const VOXEL_SIZE = 0.0625;
const CATEGORY = 'prop';
const SUB_KIND = 'quest_notice_board';
const MATERIAL_KEYS = Object.freeze(['timber', 'stone', 'tile', 'fabric', 'iron', 'glaze']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'notice_board', 'bounty', 'roadside', SUB_KIND]),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: CATEGORY,
  subKind: SUB_KIND,
  dryShell: true,
  dryShellOnly: true,
  fluidContainers: Object.freeze([]),
});

function hash3(x, y, z, seed = 0) {
  let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function rgb(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function postCol(x, y, z, seed = 0) {
  const g = (hash3(x, Math.floor(y / 4), z, seed + 19) - 0.5) * 22;
  const n = (hash3(x, y, z, seed) - 0.5) * 14;
  return rgb(108 + g + n, 78 + g * 0.78 + n * 0.85, 52 + g * 0.56 + n * 0.7);
}

function stoneCol(x, y, z, seed = 0) {
  const n = (hash3(x, y, z, seed + 61) - 0.5) * 26;
  const b = (hash3(Math.floor(x / 2), y, Math.floor(z / 2), seed + 67) - 0.5) * 16;
  return rgb(120 + n + b, 118 + n + b, 112 + n + b * 0.9);
}

function tileCol(x, y, z, course = 0) {
  const seam = x % 2 === 0 ? -15 : 5;
  const n = (hash3(Math.floor(x / 2), course, z, 95) - 0.5) * 22;
  return rgb(148 + seam + n, 74 + seam * 0.5 + n * 0.6, 54 + seam * 0.4 + n * 0.45);
}

function flyerCol(x, y, z, tint = 0) {
  const n = (hash3(x, y, z, 130 + tint) - 0.5) * 14;
  if (tint === 1) return rgb(222 + n, 206 + n, 170 + n);
  return rgb(210 + n, 190 + n, 150 + n);
}

function ironCol(x, y, z, seed = 0) {
  const n = (hash3(x, y, z, 170 + seed) - 0.5) * 18;
  return rgb(72 + n, 74 + n, 80 + n);
}

function sealCol(x, y, z) {
  const n = (hash3(x, y, z, 210) - 0.5) * 16;
  return rgb(172 + n, 38 + n * 0.4, 32 + n * 0.4);
}

function drawBox(g, x0, y0, z0, x1, y1, z1, colFn, mat) {
  for (let x = x0; x <= x1; x += 1) {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) continue;
        g.set(x, y, z, colFn(x, y, z), mat);
      }
    }
  }
}

function downsampleLod1(src, pitch) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, pitch);
  for (let dy = 0; dy < dh; dy += 1) {
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let bestHex = 0;
        let bestMat = 'timber';
        let bestScore = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = dy * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = dz * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = dx * 2 + ox;
              if (sx >= src.dimX) continue;
              const v = src.get(sx, sy, sz);
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1] || 'timber';
              const prio = mk === 'glaze' ? 5 : mk === 'fabric' ? 4 : mk === 'tile' ? 3 : mk === 'iron' ? 2 : 1;
              if (prio + oy > bestScore) {
                bestScore = prio + oy;
                bestHex = v & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestHex) dg.set(dx, dy, dz, bestHex, bestMat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
}

function buildGrid() {
  const W = 20;
  const H = 36;
  const D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Chiseled stepped stone roadside collar base (y=0..5)
  drawBox(g, 5, 0, 4, 14, 1, 11, (x, y, z) => stoneCol(x, y, z, 1), 'stone');
  drawBox(g, 6, 2, 5, 13, 3, 10, (x, y, z) => stoneCol(x, y, z, 2), 'stone');
  drawBox(g, 7, 4, 6, 12, 4, 9, (x, y, z) => stoneCol(x, y, z, 3), 'stone');
  // Iron base collar straps
  drawBox(g, 8, 5, 6, 11, 5, 9, (x, y, z) => ironCol(x, y, z, 1), 'iron');

  // Sturdy single central timber post
  drawBox(g, 8, 5, 6, 11, 32, 9, (x, y, z) => postCol(x, y, z, 5), 'timber');
  // Post finial cap
  drawBox(g, 7, 32, 5, 12, 33, 10, (x, y, z) => postCol(x, y, z, 9), 'timber');

  // Diagonal knee braces from post to overhanging cross-arm
  for (let i = 0; i <= 4; i += 1) {
    drawBox(g, 12 + i, 22 + i, 7, 12 + i, 23 + i, 8, (x, y, z) => postCol(x, y, z, 11), 'timber');
  }
  // Forward cross-arm beam holding bounty plaque
  drawBox(g, 7, 26, 6, 18, 28, 9, (x, y, z) => postCol(x, y, z, 13), 'timber');
  // Iron end cap on cross-arm
  drawBox(g, 18, 26, 7, 18, 28, 8, (x, y, z) => ironCol(x, y, z, 2), 'iron');

  // Iron hanging chain ring & links suspending the bounty plaque
  drawBox(g, 13, 25, 7, 14, 25, 8, (x, y, z) => ironCol(x, y, z, 3), 'iron');
  g.set(13, 24, 7, ironCol(13, 24, 7, 4), 'iron');
  g.set(16, 25, 7, ironCol(16, 25, 7, 5), 'iron');
  g.set(16, 24, 7, ironCol(16, 24, 7, 6), 'iron');

  // Hanging framed bounty flyer plaque (timber frame + fabric parchment + wax seal)
  drawBox(g, 10, 13, 7, 17, 23, 8, (x, y, z) => postCol(x, y, z, 21), 'timber');
  // Bridge connecting plaque left edge directly to main post via iron hinge brackets
  drawBox(g, 10, 15, 7, 11, 16, 8, (x, y, z) => ironCol(x, y, z, 7), 'iron');
  drawBox(g, 10, 21, 7, 11, 22, 8, (x, y, z) => ironCol(x, y, z, 8), 'iron');

  // Front & back +1v proud fabric bounty flyers
  drawBox(g, 11, 14, 9, 16, 22, 9, (x, y, z) => flyerCol(x, y, z, 0), 'fabric');
  drawBox(g, 12, 15, 6, 16, 21, 6, (x, y, z) => flyerCol(x, y, z, 1), 'fabric');
  // Iron corner nails + crimson glaze wax seal
  g.set(11, 22, 10, ironCol(11, 22, 10, 9), 'iron');
  g.set(16, 22, 10, ironCol(16, 22, 10, 10), 'iron');
  g.set(14, 15, 10, sealCol(14, 15, 10), 'glaze');
  g.set(13, 15, 10, sealCol(13, 15, 10), 'glaze');

  // Small slanted shed hood roof above post & plaque
  for (let step = 0; step <= 4; step += 1) {
    const y = 29 + step;
    const zPos = 12 - step * 1;
    for (let x = 6; x <= 18; x += 1) {
      g.set(x, y, zPos, postCol(x, y, zPos, 33), 'timber');
      g.set(x, y + 1, zPos, tileCol(x, y + 1, zPos, step), 'tile');
      if (zPos - 1 >= 4) {
        g.set(x, y, zPos - 1, postCol(x, y, zPos - 1, 34), 'timber');
      }
    }
  }
  // Anchor hood directly into central post top
  drawBox(g, 8, 29, 6, 11, 32, 9, (x, y, z) => postCol(x, y, z, 35), 'timber');

  // Front iron lantern/chain ring stub mounted on left side of post
  g.set(7, 20, 7, ironCol(7, 20, 7, 11), 'iron');
  g.set(6, 20, 7, ironCol(6, 20, 7, 12), 'iron');
  g.set(6, 19, 7, ironCol(6, 19, 7, 13), 'iron');
  g.set(6, 18, 7, ironCol(6, 18, 7, 14), 'iron');
  g.set(7, 18, 7, ironCol(7, 18, 7, 15), 'iron');

  g.pruneFloatingVoxels();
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

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_props_common_12_repair_kits_and_notice_boards',
  name: '独柱路旁悬赏牌',
  nameEn: 'Single-Post Roadside Bounty Board',
  category: CATEGORY,
  subKind: SUB_KIND,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', 'notice_board', 'bounty', 'roadside', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
