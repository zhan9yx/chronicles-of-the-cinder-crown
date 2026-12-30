import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_qst_simple_plank_notice_board';
export const VOXEL_SIZE = 0.0625;
const CATEGORY = 'prop';
const SUB_KIND = 'quest_notice_board';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'fabric', 'thatch', 'iron']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'notice_board', 'job_board', 'rustic', SUB_KIND]),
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

function roughTimberCol(x, y, z, seed = 0) {
  const streak = Math.floor(y / 3);
  const g = (hash3(x, streak, z, seed + 13) - 0.5) * 26;
  const n = (hash3(x, y, z, seed) - 0.5) * 16;
  return rgb(122 + g + n, 94 + g * 0.8 + n * 0.88, 66 + g * 0.62 + n * 0.72);
}

function endgrainCol(x, y, z, seed = 0) {
  const n = (hash3(x, y, z, seed + 44) - 0.5) * 22;
  return rgb(148 + n, 118 + n * 0.85, 84 + n * 0.7);
}

function twineCol(x, y, z) {
  const n = (hash3(x, y, z, 88) - 0.5) * 18;
  return rgb(176 + n, 152 + n * 0.9, 102 + n * 0.7);
}

function slipCol(x, y, z, tint = 0) {
  const n = (hash3(x, y, z, 120 + tint) - 0.5) * 14;
  if (tint === 1) return rgb(212 + n, 196 + n, 158 + n);
  if (tint === 2) return rgb(224 + n, 214 + n, 184 + n);
  return rgb(198 + n, 178 + n, 138 + n);
}

function ironCol(x, y, z) {
  const n = (hash3(x, y, z, 199) - 0.5) * 16;
  return rgb(74 + n, 76 + n, 80 + n);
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
              const prio = mk === 'fabric' ? 4 : mk === 'thatch' ? 3 : mk === 'iron' ? 2 : 1;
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
  const W = 26;
  const H = 30;
  const D = 14;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Rustic splayed 2-leg A-frame timber legs (front & back pairs meeting near top)
  for (const lx of [3, 21]) {
    for (let y = 0; y <= 24; y += 1) {
      const lean = Math.round((y / 24) * 5);
      const zF = 1 + lean;
      const zB = 12 - lean;
      drawBox(g, lx, y, zF, lx + 1, y, zF + 1, (x, yy, z) => roughTimberCol(x, yy, z, lx), 'timber');
      drawBox(g, lx, y, zB - 1, lx + 1, y, zB, (x, yy, z) => roughTimberCol(x, yy, z, lx + 7), 'timber');
    }
    // Side horizontal A-brace crossbars
    drawBox(g, lx, 6, 3, lx + 1, 7, 10, (x, y, z) => roughTimberCol(x, y, z, lx + 15), 'timber');
    drawBox(g, lx, 24, 5, lx + 1, 25, 8, (x, y, z) => endgrainCol(x, y, z, lx), 'endgrain');
  }

  // Lower stretcher beam tying left & right A-frames
  drawBox(g, 3, 6, 6, 22, 7, 7, (x, y, z) => roughTimberCol(x, y, z, 31), 'timber');

  // Horizontal back cleats supporting vertical rough planks
  drawBox(g, 3, 12, 6, 22, 13, 6, (x, y, z) => roughTimberCol(x, y, z, 33), 'timber');
  drawBox(g, 3, 21, 7, 22, 22, 7, (x, y, z) => roughTimberCol(x, y, z, 34), 'timber');

  // Weathered uneven vertical rough planks (no roof!) with endgrain cut tops
  const plankHeights = [26, 28, 27, 29, 26, 28, 27];
  for (let i = 0; i < plankHeights.length; i += 1) {
    const px = 4 + i * 2 + (i >= 4 ? 1 : 0);
    const topY = plankHeights[i];
    for (let y = 10; y <= topY; y += 1) {
      const zFace = y < 18 ? 7 : 8;
      drawBox(g, px, y, zFace - 1, px + 1, y, zFace, (x, yy, z) => roughTimberCol(x, yy, z, 50 + i), 'timber');
    }
    // Exposed weathered endgrain plank top
    drawBox(g, px, topY, 7, px + 1, topY, 8, (x, y, z) => endgrainCol(x, y, z, i), 'endgrain');
    // Slight gap bridge at cleat so every plank stays connected
    g.set(px, 12, 6, roughTimberCol(px, 12, 6, 60 + i), 'timber');
  }
  // Fill single seam between planks 3 and 4 at cleat height
  drawBox(g, 11, 10, 6, 12, 25, 7, (x, y, z) => roughTimberCol(x, y, z, 77), 'timber');
  drawBox(g, 11, 25, 6, 12, 25, 7, (x, y, z) => endgrainCol(x, y, z, 78), 'endgrain');

  // Horizontal twine cord stretched across upper front face
  for (let x = 4; x <= 20; x += 1) {
    const sag = (x >= 10 && x <= 14) ? 0 : 1;
    g.set(x, 22 + sag, 9, twineCol(x, 22 + sag, 9), 'thatch');
  }
  // Twine knot iron nail anchors
  g.set(4, 23, 9, ironCol(4, 23, 9), 'iron');
  g.set(20, 23, 9, ironCol(20, 23, 9), 'iron');

  // Fluttering / dog-eared +1v proud fabric job slips hanging from twine
  // Slip 1 (left)
  drawBox(g, 5, 17, 9, 8, 22, 9, (x, y, z) => slipCol(x, y, z, 0), 'fabric');
  g.set(8, 17, 10, slipCol(8, 17, 10, 0), 'fabric'); // dog-ear curl
  g.set(6, 22, 10, twineCol(6, 22, 10), 'thatch');

  // Slip 2 (center, taller)
  drawBox(g, 10, 14, 9, 14, 21, 9, (x, y, z) => slipCol(x, y, z, 1), 'fabric');
  g.set(12, 21, 10, ironCol(12, 21, 10), 'iron');
  g.set(10, 14, 10, slipCol(10, 14, 10, 1), 'fabric');

  // Slip 3 (right)
  drawBox(g, 16, 16, 9, 19, 22, 9, (x, y, z) => slipCol(x, y, z, 2), 'fabric');
  g.set(17, 22, 10, ironCol(17, 22, 10), 'iron');
  g.set(19, 17, 10, slipCol(19, 17, 10, 2), 'fabric');

  // Lower pinned flyer
  drawBox(g, 6, 11, 8, 11, 15, 8, (x, y, z) => slipCol(x, y, z, 2), 'fabric');
  g.set(8, 15, 9, ironCol(8, 15, 9), 'iron');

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
  name: '粗木板村口招工牌',
  nameEn: 'Rough Plank Village Job Board',
  category: CATEGORY,
  subKind: SUB_KIND,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', 'notice_board', 'job_board', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
