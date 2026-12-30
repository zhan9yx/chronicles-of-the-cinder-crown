import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_qst_wall_hung_quest_board';
export const VOXEL_SIZE = 0.0625;
const CATEGORY = 'prop';
const SUB_KIND = 'quest_notice_board';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'iron', 'fabric', 'brass', 'glaze']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'notice_board', 'wall_hung', 'tavern', SUB_KIND]),
    mounts: Object.freeze(['floor', 'wall']),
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

function oakFrameCol(x, y, z, axis = 'x') {
  const s = axis === 'x' ? Math.floor(x / 3) : Math.floor(y / 3);
  const g = (hash3(s, y, z, 21) - 0.5) * 20;
  const n = (hash3(x, y, z, 11) - 0.5) * 14;
  return rgb(104 + g + n, 72 + g * 0.78 + n * 0.85, 44 + g * 0.58 + n * 0.7);
}

function corkCol(x, y, z) {
  const n = (hash3(x, y, z, 55) - 0.5) * 26;
  const grain = (hash3(x, y, 0, 66) - 0.5) * 16;
  return rgb(168 + n + grain, 128 + (n + grain) * 0.78, 84 + (n + grain) * 0.56);
}

function ironCol(x, y, z, seed = 0) {
  const n = (hash3(x, y, z, 90 + seed) - 0.5) * 18;
  return rgb(70 + n, 72 + n, 78 + n);
}

function brassCol(x, y, z) {
  const n = (hash3(x, y, z, 112) - 0.5) * 18;
  return rgb(198 + n, 162 + n * 0.8, 72 + n * 0.55);
}

function paperCol(x, y, z, tint = 0) {
  const n = (hash3(x, y, z, 140 + tint) - 0.5) * 14;
  if (tint === 1) return rgb(216 + n, 198 + n, 158 + n);
  if (tint === 2) return rgb(228 + n, 220 + n, 196 + n);
  return rgb(206 + n, 186 + n, 146 + n);
}

function waxSealCol(x, y, z) {
  const n = (hash3(x, y, z, 181) - 0.5) * 16;
  return rgb(164 + n, 36 + n * 0.4, 32 + n * 0.4);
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
              const prio = mk === 'glaze' ? 6 : mk === 'brass' ? 5 : mk === 'fabric' ? 4 : mk === 'iron' ? 3 : 1;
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
  const W = 28;
  const H = 22;
  const D = 9;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Bottom mounting cleats resting upright at y=0..1
  drawBox(g, 4, 0, 1, 7, 1, 6, (x, y, z) => oakFrameCol(x, y, z, 'x'), 'timber');
  drawBox(g, 20, 0, 1, 23, 1, 6, (x, y, z) => oakFrameCol(x, y, z, 'x'), 'timber');

  // Solid rear timber backing board
  drawBox(g, 1, 2, 1, 26, 19, 2, (x, y, z) => oakFrameCol(x, y, z, 'x'), 'timber');

  // Recessed cork endgrain pinboard surface (z=3)
  drawBox(g, 3, 4, 3, 24, 17, 3, (x, y, z) => corkCol(x, y, z), 'endgrain');

  // Proud +1v framed timber perimeter (z=2..4)
  drawBox(g, 1, 2, 2, 26, 3, 4, (x, y, z) => oakFrameCol(x, y, z, 'x'), 'timber');
  drawBox(g, 1, 18, 2, 26, 19, 4, (x, y, z) => oakFrameCol(x, y, z, 'x'), 'timber');
  drawBox(g, 1, 2, 2, 2, 19, 4, (x, y, z) => oakFrameCol(x, y, z, 'y'), 'timber');
  drawBox(g, 25, 2, 2, 26, 19, 4, (x, y, z) => oakFrameCol(x, y, z, 'y'), 'timber');

  // Iron L-shaped corner brackets (+1v proud at z=5)
  const corners = [
    [1, 2, 1, 1],
    [26, 2, -1, 1],
    [1, 19, 1, -1],
    [26, 19, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    for (let i = 0; i <= 2; i += 1) {
      g.set(cx + dx * i, cy, 4, ironCol(cx, cy, 4, i), 'iron');
      g.set(cx, cy + dy * i, 4, ironCol(cx, cy, 4, i + 4), 'iron');
      g.set(cx + dx * i, cy, 5, ironCol(cx, cy, 5, i), 'iron');
    }
    g.set(cx + dx, cy + dy, 5, brassCol(cx, cy, 5), 'brass');
  }

  // Top brass wall-hanging rings
  for (const rx of [6, 21]) {
    drawBox(g, rx, 20, 2, rx + 1, 21, 3, (x, y, z) => brassCol(x, y, z), 'brass');
    g.set(rx, 19, 3, ironCol(rx, 19, 3, 9), 'iron');
  }

  // Overlapping +1v proud fabric guild notices pinned to cork at z=4..5
  // Notice 1 (left-upper)
  drawBox(g, 4, 10, 4, 9, 16, 4, (x, y, z) => paperCol(x, y, z, 0), 'fabric');
  g.set(6, 16, 5, brassCol(6, 16, 5), 'brass');
  g.set(4, 10, 5, paperCol(4, 10, 5, 0), 'fabric'); // dog-ear

  // Notice 2 (bottom-left overlapping)
  drawBox(g, 5, 5, 4, 11, 11, 4, (x, y, z) => paperCol(x, y, z, 2), 'fabric');
  g.set(8, 10, 5, brassCol(8, 10, 5), 'brass');
  g.set(10, 6, 5, waxSealCol(10, 6, 5), 'glaze');

  // Notice 3 (center main guild bounty, layered proud)
  drawBox(g, 11, 7, 4, 18, 16, 4, (x, y, z) => paperCol(x, y, z, 1), 'fabric');
  drawBox(g, 12, 8, 5, 17, 15, 5, (x, y, z) => paperCol(x, y, z, 2), 'fabric');
  g.set(14, 14, 6, waxSealCol(14, 14, 6), 'glaze');

  // Pinned dagger-clip holding center notice! (blade + crossguard + timber hilt)
  g.set(14, 11, 6, ironCol(14, 11, 6, 1), 'iron');
  g.set(14, 12, 6, ironCol(14, 12, 6, 2), 'iron');
  g.set(13, 13, 6, brassCol(13, 13, 6), 'brass');
  g.set(14, 13, 6, brassCol(14, 13, 6), 'brass');
  g.set(15, 13, 6, brassCol(15, 13, 6), 'brass');
  g.set(14, 14, 7, oakFrameCol(14, 14, 7, 'y'), 'timber');
  g.set(14, 15, 7, oakFrameCol(14, 15, 7, 'y'), 'timber');
  g.set(14, 16, 7, brassCol(14, 16, 7), 'brass');
  // Support bridge behind hilt
  g.set(14, 13, 5, ironCol(14, 13, 5, 3), 'iron');
  g.set(14, 14, 5, oakFrameCol(14, 14, 5, 'y'), 'timber');
  g.set(14, 15, 6, oakFrameCol(14, 15, 6, 'y'), 'timber');

  // Notice 4 (right-upper)
  drawBox(g, 19, 11, 4, 23, 16, 4, (x, y, z) => paperCol(x, y, z, 2), 'fabric');
  g.set(21, 16, 5, brassCol(21, 16, 5), 'brass');

  // Notice 5 (right-lower)
  drawBox(g, 19, 5, 4, 23, 10, 4, (x, y, z) => paperCol(x, y, z, 0), 'fabric');
  g.set(21, 9, 5, brassCol(21, 9, 5), 'brass');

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
  name: '壁挂旅店羊皮委托板',
  nameEn: 'Wall-Hung Inn Quest Parchment Board',
  category: CATEGORY,
  subKind: SUB_KIND,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', 'notice_board', 'wall_hung', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
