import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'com_qst_guild_slate_chalkboard';
export const VOXEL_SIZE = 0.0625;
const CATEGORY = 'prop';
const SUB_KIND = 'quest_notice_board';
const MATERIAL_KEYS = Object.freeze(['timber', 'stone', 'plaster', 'fabric', 'iron']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'notice_board', 'chalkboard', 'guild', SUB_KIND]),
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

function frameCol(x, y, z, axis = 'y', seed = 0) {
  const s = axis === 'x' ? Math.floor(x / 3) : Math.floor(y / 3);
  const g = (hash3(s, y, z, seed + 17) - 0.5) * 18;
  const n = (hash3(x, y, z, seed) - 0.5) * 12;
  return rgb(116 + g + n, 82 + g * 0.78 + n * 0.85, 52 + g * 0.56 + n * 0.7);
}

function slateCol(x, y, z) {
  const n = (hash3(x, y, z, 61) - 0.5) * 16;
  const smudge = (hash3(Math.floor(x / 2), Math.floor(y / 2), 0, 72) - 0.5) * 10;
  return rgb(44 + n + smudge, 48 + n + smudge, 54 + n + smudge * 1.1);
}

function chalkCol(x, y, z) {
  const n = (hash3(x, y, z, 108) - 0.5) * 14;
  return rgb(232 + n, 230 + n, 224 + n);
}

function eraserRagCol(x, y, z) {
  const n = (hash3(x, y, z, 144) - 0.5) * 18;
  return rgb(154 + n, 144 + n, 134 + n);
}

function ironCol(x, y, z) {
  const n = (hash3(x, y, z, 189) - 0.5) * 16;
  return rgb(74 + n, 76 + n, 82 + n);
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
              const prio = mk === 'plaster' ? 5 : mk === 'fabric' ? 4 : mk === 'iron' ? 3 : mk === 'stone' ? 2 : 1;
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
  const D = 16;
  const g = grid(W, H, D, VOXEL_SIZE);

  // Front slate-bearing easel legs (start forward at y=0, z=12..13; lean back to z=8..9 at y=27)
  for (const lx of [3, 21]) {
    for (let y = 0; y <= 27; y += 1) {
      const zF = 12 - Math.round((y / 27) * 4);
      drawBox(g, lx, y, zF, lx + 1, y, zF + 1, (x, yy, z) => frameCol(x, yy, z, 'y', lx), 'timber');
    }
    // Rear prop legs leaning forward from y=0, z=2..3 to z=7..8 at y=25
    for (let y = 0; y <= 25; y += 1) {
      const zB = 2 + Math.round((y / 25) * 5);
      drawBox(g, lx, y, zB, lx + 1, y, zB + 1, (x, yy, z) => frameCol(x, yy, z, 'y', lx + 9), 'timber');
    }
    // Iron hinge pivot at top of easel
    drawBox(g, lx, 25, 7, lx + 1, 26, 8, (x, y, z) => ironCol(x, y, z), 'iron');
    // Iron folding chain stay between front and rear legs at y=8
    drawBox(g, lx, 8, 4, lx + 1, 8, 11, (x, y, z) => ironCol(x, y, z), 'iron');
  }

  // Lower horizontal stretcher connecting rear legs at y=5..6, z=3..4
  drawBox(g, 3, 5, 3, 22, 6, 4, (x, y, z) => frameCol(x, y, z, 'x', 31), 'timber');

  // Mortised timber frame rails & stiles holding the slate (z=8..9, facing +Z)
  drawBox(g, 3, 9, 8, 22, 10, 9, (x, y, z) => frameCol(x, y, z, 'x', 41), 'timber');
  drawBox(g, 3, 26, 8, 22, 27, 9, (x, y, z) => frameCol(x, y, z, 'x', 42), 'timber');
  // 3D pediment header trim crest centered at top
  drawBox(g, 7, 28, 8, 18, 28, 9, (x, y, z) => frameCol(x, y, z, 'x', 43), 'timber');
  drawBox(g, 10, 29, 8, 15, 29, 9, (x, y, z) => frameCol(x, y, z, 'x', 44), 'timber');
  // Iron header clasp plate on +Z front
  drawBox(g, 12, 28, 10, 13, 28, 10, (x, y, z) => ironCol(x, y, z), 'iron');
  drawBox(g, 12, 27, 10, 13, 27, 10, (x, y, z) => ironCol(x, y, z), 'iron');

  // Dark charcoal stone slate chalkboard panel facing +Z (x=5..20, y=11..25, z=8..9)
  drawBox(g, 5, 11, 8, 20, 25, 9, (x, y, z) => slateCol(x, y, z), 'stone');

  // Subtle 3D vertical tally divider molding on +Z (z=10) splitting quest columns
  drawBox(g, 12, 12, 10, 12, 24, 10, (x, y, z) => frameCol(x, y, z, 'y', 55), 'timber');

  // Subtle chalk marks (plaster) in neat horizontal quest tally lines on +Z (z=10)
  for (let x = 7; x <= 10; x += 1) g.set(x, 22, 10, chalkCol(x, 22, 10), 'plaster');
  for (let x = 7; x <= 9; x += 1) g.set(x, 19, 10, chalkCol(x, 19, 10), 'plaster');
  for (let x = 7; x <= 10; x += 1) g.set(x, 16, 10, chalkCol(x, 16, 10), 'plaster');
  for (let x = 14; x <= 18; x += 1) g.set(x, 22, 10, chalkCol(x, 22, 10), 'plaster');
  for (let x = 14; x <= 17; x += 1) g.set(x, 18, 10, chalkCol(x, 18, 10), 'plaster');

  // Projecting +Z front chalk ledge (z=10..13, y=9) with raised +Z front lip (z=13, y=10)
  drawBox(g, 4, 9, 10, 21, 9, 13, (x, y, z) => frameCol(x, y, z, 'x', 62), 'timber');
  drawBox(g, 4, 10, 13, 21, 10, 13, (x, y, z) => frameCol(x, y, z, 'x', 63), 'timber');

  // Two white plaster chalk sticks resting on +Z front ledge (y=10, z=11..12)
  drawBox(g, 6, 10, 11, 9, 10, 11, (x, y, z) => chalkCol(x, y, z), 'plaster');
  drawBox(g, 11, 10, 12, 13, 10, 12, (x, y, z) => chalkCol(x, y, z), 'plaster');

  // Fabric eraser rag draped over right side of +Z ledge (x=16..19, y=10..11, z=11..12)
  drawBox(g, 16, 10, 11, 19, 10, 12, (x, y, z) => eraserRagCol(x, y, z), 'fabric');
  drawBox(g, 17, 11, 11, 18, 11, 12, (x, y, z) => eraserRagCol(x, y, z), 'fabric');

  // Corner iron brackets on bottom frame corners facing +Z
  for (const cx of [3, 22]) {
    g.set(cx, 9, 10, ironCol(cx, 9, 10), 'iron');
    g.set(cx, 10, 10, ironCol(cx, 10, 10), 'iron');
  }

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
  name: '木框公会粉笔任务板',
  nameEn: 'Timber-Framed Guild Job Chalkboard',
  category: CATEGORY,
  subKind: SUB_KIND,
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', 'notice_board', 'chalkboard', 'guild', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
