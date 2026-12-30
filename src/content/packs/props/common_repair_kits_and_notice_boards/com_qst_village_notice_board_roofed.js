import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_qst_village_notice_board_roofed';
export const VOXEL_SIZE = 0.0625;
const CATEGORY = 'prop';
const SUB_KIND = 'quest_notice_board';
const MATERIAL_KEYS = Object.freeze(['timber', 'stone', 'tile', 'fabric', 'iron', 'glaze']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'notice_board', 'quest', 'village', SUB_KIND]),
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

function timberCol(x, y, z, axis = 'y', seed = 0) {
  const s = axis === 'x' ? Math.floor(x / 3) : axis === 'z' ? Math.floor(z / 3) : Math.floor(y / 4);
  const g = (hash3(s, axis === 'y' ? x : y, z, seed + 5) - 0.5) * 20;
  const n = (hash3(x, y, z, seed) - 0.5) * 14;
  return rgb(112 + g + n, 82 + g * 0.78 + n * 0.85, 54 + g * 0.58 + n * 0.7);
}

function plankCol(x, y, z, idx = 0) {
  const tone = ((idx % 3) - 1) * 9;
  const g = (hash3(Math.floor(x / 3), idx, 0, 51) - 0.5) * 18;
  const n = (hash3(x, y, z, 31 + idx) - 0.5) * 12;
  return rgb(134 + tone + g + n, 102 + tone * 0.8 + g * 0.75 + n * 0.85, 68 + tone * 0.6 + g * 0.55 + n * 0.7);
}

function stoneCol(x, y, z, seed = 0) {
  const n = (hash3(x, y, z, seed + 70) - 0.5) * 24;
  const block = (hash3(Math.floor(x / 2), y, Math.floor(z / 2), seed + 79) - 0.5) * 18;
  return rgb(124 + n + block, 122 + n + block, 118 + n + block * 0.9);
}

function tileCol(x, y, z, course = 0) {
  const seam = x % 2 === 0 ? -16 : 6;
  const n = (hash3(Math.floor(x / 2), course, z, 101) - 0.5) * 24;
  return rgb(156 + seam + n, 76 + seam * 0.5 + n * 0.6, 52 + seam * 0.4 + n * 0.45);
}

function parchmentCol(x, y, z, tint = 0) {
  const n = (hash3(x, y, z, 130 + tint) - 0.5) * 14;
  if (tint === 1) return rgb(218 + n, 202 + n, 166 + n);
  if (tint === 2) return rgb(228 + n, 218 + n, 192 + n);
  if (tint === 3) return rgb(206 + n, 186 + n, 146 + n);
  return rgb(214 + n, 194 + n, 156 + n);
}

function ironCol(x, y, z, seed = 0) {
  const n = (hash3(x, y, z, 190 + seed) - 0.5) * 18;
  return rgb(76 + n, 78 + n, 84 + n);
}

function waxSealCol(x, y, z) {
  const n = (hash3(x, y, z, 222) - 0.5) * 18;
  return rgb(168 + n, 38 + n * 0.4, 34 + n * 0.4);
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
  const W = 34;
  const H = 38;
  const D = 18;
  const g = grid(W, H, D, VOXEL_SIZE);
  const cz = 9;

  // Stepped chiseled stone plinth bases at y=0..4
  for (const px of [5, 25]) {
    drawBox(g, px - 1, 0, cz - 3, px + 4, 1, cz + 3, (x, y, z) => stoneCol(x, y, z, px), 'stone');
    drawBox(g, px, 2, cz - 2, px + 3, 3, cz + 2, (x, y, z) => stoneCol(x, y, z, px + 9), 'stone');
    // Iron anchor collar around post base
    drawBox(g, px, 4, cz - 2, px + 3, 4, cz + 2, (x, y, z) => ironCol(x, y, z, px), 'iron');
    // Chamfered timber main post
    drawBox(g, px + 1, 4, cz - 1, px + 2, 30, cz + 1, (x, y, z) => timberCol(x, y, z, 'y', px), 'timber');
    // Post corbel cheeks
    drawBox(g, px, 10, cz - 1, px + 3, 28, cz + 1, (x, y, z) => {
      if ((x === px || x === px + 3) && (z === cz - 1 || z === cz + 1) && y % 6 === 0) return timberCol(x, y, z, 'y', 44);
      return timberCol(x, y, z, 'y', px + 3);
    }, 'timber');
  }

  // Lower horizontal sill beam tying plinths
  drawBox(g, 8, 5, cz - 1, 25, 6, cz, (x, y, z) => timberCol(x, y, z, 'x', 19), 'timber');

  // Recessed horizontal timber plank backing board (y=13..27, x=8..25)
  for (let y = 13; y <= 27; y += 1) {
    const idx = Math.floor((y - 13) / 3);
    for (let x = 8; x <= 25; x += 1) {
      g.set(x, y, cz - 1, plankCol(x, y, cz - 1, idx), 'timber');
      g.set(x, y, cz, plankCol(x, y, cz, idx), 'timber');
    }
  }

  // +1v proud perimeter timber frame rails & stiles
  drawBox(g, 7, 12, cz - 2, 26, 13, cz + 1, (x, y, z) => timberCol(x, y, z, 'x', 27), 'timber');
  drawBox(g, 7, 27, cz - 2, 26, 28, cz + 1, (x, y, z) => timberCol(x, y, z, 'x', 28), 'timber');
  drawBox(g, 7, 12, cz - 2, 8, 28, cz + 1, (x, y, z) => timberCol(x, y, z, 'y', 29), 'timber');
  drawBox(g, 25, 12, cz - 2, 26, 28, cz + 1, (x, y, z) => timberCol(x, y, z, 'y', 30), 'timber');

  // Corner iron reinforcement straps
  for (const cx of [7, 26]) {
    for (const cy of [12, 28]) {
      g.set(cx, cy, cz + 1, ironCol(cx, cy, cz + 1, 1), 'iron');
      g.set(cx, cy, cz - 2, ironCol(cx, cy, cz - 2, 2), 'iron');
    }
  }

  // Angled knee braces beneath gable eaves
  for (let i = 0; i <= 3; i += 1) {
    g.set(8 + i, 26 + Math.floor(i * 0.7), cz, timberCol(8 + i, 26, cz, 'x', 33), 'timber');
    g.set(25 - i, 26 + Math.floor(i * 0.7), cz, timberCol(25 - i, 26, cz, 'x', 34), 'timber');
  }

  // Top roof tie beam & overhanging timber rafters
  drawBox(g, 2, 29, cz - 1, 31, 30, cz + 1, (x, y, z) => timberCol(x, y, z, 'x', 41), 'timber');
  for (const rx of [4, 11, 17, 22, 29]) {
    drawBox(g, rx, 29, 2, rx, 30, 16, (x, y, z) => timberCol(x, y, z, 'z', 42), 'timber');
  }

  // Double-pitched clay tile shingled gable canopy
  for (let step = 0; step <= 6; step += 1) {
    const y = 30 + step;
    const zF = 2 + step;
    const zB = 16 - step;
    for (let x = 1; x <= 32; x += 1) {
      g.set(x, y, zF, timberCol(x, y, zF, 'x', 61), 'timber');
      g.set(x, y, zB, timberCol(x, y, zB, 'x', 62), 'timber');
      g.set(x, y + 1, zF, tileCol(x, y + 1, zF, step), 'tile');
      g.set(x, y + 1, zB, tileCol(x, y + 1, zB, step), 'tile');
    }
  }
  // Gable ridge tile cap
  for (let x = 1; x <= 32; x += 1) {
    g.set(x, 37, cz - 1, tileCol(x, 37, cz - 1, 9), 'tile');
    g.set(x, 37, cz, tileCol(x, 37, cz, 9), 'tile');
  }

  // 5 asymmetric +1v proud fabric quest parchments (front face z = cz + 1)
  // Parchment 1 (top-left)
  drawBox(g, 9, 21, cz + 1, 13, 25, cz + 1, (x, y, z) => parchmentCol(x, y, z, 0), 'fabric');
  g.set(11, 25, cz + 1, ironCol(11, 25, cz + 1, 3), 'iron');
  g.set(12, 21, cz + 1, waxSealCol(12, 21, cz + 1), 'glaze');

  // Parchment 2 (center-top overlapping slightly)
  drawBox(g, 14, 20, cz + 1, 18, 25, cz + 1, (x, y, z) => parchmentCol(x, y, z, 1), 'fabric');
  g.set(16, 25, cz + 1, ironCol(16, 25, cz + 1, 4), 'iron');
  g.set(16, 20, cz + 2, waxSealCol(16, 20, cz + 2), 'glaze');
  g.set(16, 20, cz + 1, waxSealCol(16, 20, cz + 1), 'glaze');

  // Parchment 3 (right-tall)
  drawBox(g, 20, 18, cz + 1, 24, 25, cz + 1, (x, y, z) => parchmentCol(x, y, z, 2), 'fabric');
  g.set(22, 25, cz + 1, ironCol(22, 25, cz + 1, 5), 'iron');
  g.set(23, 19, cz + 1, waxSealCol(23, 19, cz + 1), 'glaze');

  // Parchment 4 (bottom-left)
  drawBox(g, 10, 15, cz + 1, 15, 19, cz + 1, (x, y, z) => parchmentCol(x, y, z, 3), 'fabric');
  g.set(12, 19, cz + 1, ironCol(12, 19, cz + 1, 6), 'iron');

  // Parchment 5 (bottom-right)
  drawBox(g, 17, 14, cz + 1, 21, 18, cz + 1, (x, y, z) => parchmentCol(x, y, z, 1), 'fabric');
  g.set(19, 18, cz + 1, ironCol(19, 18, cz + 1, 7), 'iron');
  g.set(18, 15, cz + 1, waxSealCol(18, 15, cz + 1), 'glaze');

  // Slight dog-ear curl +1v proud on Parchment 3 bottom-left corner
  g.set(20, 18, cz + 2, parchmentCol(20, 18, cz + 2, 2), 'fabric');

  // Back-side nailed poster for 360 degree interest
  drawBox(g, 13, 18, cz - 2, 20, 24, cz - 2, (x, y, z) => parchmentCol(x, y, z, 0), 'fabric');
  g.set(16, 24, cz - 2, ironCol(16, 24, cz - 2, 8), 'iron');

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
  name: '瓦棚村庄委托告示板',
  nameEn: 'Shingled Village Quest Notice Board',
  category: CATEGORY,
  subKind: SUB_KIND,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', 'notice_board', 'quest', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
