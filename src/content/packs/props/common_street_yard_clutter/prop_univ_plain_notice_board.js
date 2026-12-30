import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_plain_notice_board';
export const VOXEL_SIZE = 0.03125;
const SUB_KIND = 'yard_clutter';
const STANDARD_ID = 'prop.yard';
const MATERIAL_KEYS = Object.freeze(['timber', 'tile', 'fabric']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', SUB_KIND]),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'prop',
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

function timberColor(x, y, z, axis = 'y', seed = 0) {
  const streak = axis === 'x'
    ? Math.floor(x / 4)
    : axis === 'z'
      ? Math.floor(z / 4)
      : Math.floor(y / 5);
  const n = (hash3(x, y, z, seed) - 0.5) * 14;
  const g = (hash3(streak, axis === 'y' ? x : y, z, seed + 5) - 0.5) * 18;
  return rgb(116 + g + n, 86 + g * 0.78 + n, 58 + g * 0.56 + n);
}

function plankColor(x, y, z, plankIdx = 0) {
  const n = (hash3(x, y, z, 40 + plankIdx) - 0.5) * 12;
  const along = Math.floor(x / 4);
  const g = (hash3(along, plankIdx, 0, 55) - 0.5) * 16;
  const tone = (plankIdx % 3 - 1) * 7;
  return rgb(142 + tone + g + n, 110 + tone * 0.8 + g * 0.78 + n, 76 + tone * 0.6 + g * 0.55 + n);
}

function tileColor(x, y, z, course = 0) {
  const col = Math.floor(x / 3);
  const seam = x % 3 === 0 ? -18 : 0;
  const n = (hash3(col, course, z, 81) - 0.5) * 20;
  return rgb(164 + seam + n, 82 + seam * 0.5 + n * 0.6, 56 + seam * 0.4 + n * 0.45);
}

function paperColor(x, y, z, tint = 0) {
  const n = (hash3(x, y, z, 110 + tint) - 0.5) * 10;
  if (tint === 1) return rgb(214 + n, 198 + n, 162 + n);
  if (tint === 2) return rgb(224 + n, 214 + n, 188 + n);
  return rgb(206 + n, 188 + n, 150 + n);
}

function downsampleGrid2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let dy = 0; dy < dh; dy += 1) {
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let bestHex = 0;
        let bestMat = primaryKey;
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
              const mk = src.materialKeys[(v >>> 24) - 1] || primaryKey;
              const score = (mk === 'fabric' ? 4 : mk === 'tile' ? 3 : 1) + oy;
              if (score > bestScore) {
                bestScore = score;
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

function drawBox(g, x0, y0, z0, x1, y1, z1, colorFn, matKey) {
  for (let x = x0; x <= x1; x += 1) {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) continue;
        g.set(x, y, z, colorFn(x, y, z), matKey);
      }
    }
  }
}

function buildGrid() {
  // ~1.44m wide x 1.94m tall x 0.625m deep
  const W = 46;
  const H = 62;
  const D = 20;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const cz = 10;

  // Heavy cross-foot skids at y=0
  drawBox(g, 5, 0, 2, 8, 2, 17, (x, y, z) => timberColor(x, y, z, 'z', 11), 'timber');
  drawBox(g, 37, 0, 2, 40, 2, 17, (x, y, z) => timberColor(x, y, z, 'z', 12), 'timber');
  // Bottom tie beam connecting the two feet
  drawBox(g, 7, 1, cz - 1, 38, 2, cz, (x, y, z) => timberColor(x, y, z, 'x', 13), 'timber');

  // Twin vertical main posts
  drawBox(g, 5, 2, cz - 1, 8, 53, cz + 1, (x, y, z) => timberColor(x, y, z, 'y', 21), 'timber');
  drawBox(g, 37, 2, cz - 1, 40, 53, cz + 1, (x, y, z) => timberColor(x, y, z, 'y', 22), 'timber');

  // Angled knee braces anchoring posts to cross-feet
  for (let i = 0; i <= 5; i += 1) {
    drawBox(g, 6, 3 + i, cz - 2 - Math.floor((5 - i) * 0.8), 7, 4 + i, cz - 1 - Math.floor((5 - i) * 0.8), (x, y, z) => timberColor(x, y, z, 'y', 23), 'timber');
    drawBox(g, 6, 3 + i, cz + 1 + Math.floor((5 - i) * 0.8), 7, 4 + i, cz + 2 + Math.floor((5 - i) * 0.8), (x, y, z) => timberColor(x, y, z, 'y', 24), 'timber');
    drawBox(g, 38, 3 + i, cz - 2 - Math.floor((5 - i) * 0.8), 39, 4 + i, cz - 1 - Math.floor((5 - i) * 0.8), (x, y, z) => timberColor(x, y, z, 'y', 25), 'timber');
    drawBox(g, 38, 3 + i, cz + 1 + Math.floor((5 - i) * 0.8), 39, 4 + i, cz + 2 + Math.floor((5 - i) * 0.8), (x, y, z) => timberColor(x, y, z, 'y', 26), 'timber');
  }

  // Recessed horizontal plank backing board (y = 24..49, x = 8..37)
  for (let y = 24; y <= 49; y += 1) {
    const plankIdx = Math.floor((y - 24) / 4);
    for (let x = 8; x <= 37; x += 1) {
      g.set(x, y, cz - 1, plankColor(x, y, cz - 1, plankIdx), 'timber');
      g.set(x, y, cz, plankColor(x, y, cz, plankIdx), 'timber');
    }
  }

  // +1v proud perimeter frame rails & stiles around the notice board
  drawBox(g, 7, 23, cz - 2, 38, 25, cz + 1, (x, y, z) => timberColor(x, y, z, 'x', 31), 'timber');
  drawBox(g, 7, 48, cz - 2, 38, 50, cz + 1, (x, y, z) => timberColor(x, y, z, 'x', 32), 'timber');
  drawBox(g, 7, 23, cz - 2, 9, 50, cz + 1, (x, y, z) => timberColor(x, y, z, 'y', 33), 'timber');
  drawBox(g, 36, 23, cz - 2, 38, 50, cz + 1, (x, y, z) => timberColor(x, y, z, 'y', 34), 'timber');

  // Top roof tie beam & eaves rafters
  drawBox(g, 3, 52, cz - 1, 42, 53, cz + 1, (x, y, z) => timberColor(x, y, z, 'x', 35), 'timber');
  for (let rx of [6, 22, 39]) {
    drawBox(g, rx, 51, 3, rx + 1, 52, 16, (x, y, z) => timberColor(x, y, z, 'z', 36), 'timber');
  }

  // Pitched gable roof with stepped overlapping terracotta tile courses
  for (let step = 0; step <= 7; step += 1) {
    const y = 52 + step;
    const zFront = 2 + step;
    const zBack = 17 - step;
    for (let x = 2; x <= 43; x += 1) {
      // Timber soffit/sheathing underneath
      g.set(x, y, zFront, timberColor(x, y, zFront, 'x', 61), 'timber');
      g.set(x, y, zBack, timberColor(x, y, zBack, 'x', 62), 'timber');
      // Overlapping terracotta tile layer above sheathing
      g.set(x, y + 1, zFront, tileColor(x, y + 1, zFront, step), 'tile');
      g.set(x, y + 1, zBack, tileColor(x, y + 1, zBack, step), 'tile');
    }
  }
  // Ridge tile cap
  for (let x = 2; x <= 43; x += 1) {
    g.set(x, 60, 9, tileColor(x, 60, 9, 9), 'tile');
    g.set(x, 60, 10, tileColor(x, 60, 10, 9), 'tile');
  }

  // 4 asymmetrical +1v proud fabric notice sheets (front face at z = cz + 1, zero baked text)
  drawBox(g, 11, 36, cz + 1, 18, 45, cz + 1, (x, y, z) => paperColor(x, y, z, 0), 'fabric');
  drawBox(g, 20, 39, cz + 1, 26, 46, cz + 1, (x, y, z) => paperColor(x, y, z, 1), 'fabric');
  drawBox(g, 28, 34, cz + 1, 34, 44, cz + 1, (x, y, z) => paperColor(x, y, z, 2), 'fabric');
  drawBox(g, 14, 27, cz + 1, 24, 33, cz + 1, (x, y, z) => paperColor(x, y, z, 1), 'fabric');

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const id = isObj ? (idOrOpts.id || ITEM_ID) : (idOrOpts || ITEM_ID);
  const ctx = isObj ? idOrOpts : (maybeOpts || {});
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g0 = buildGrid();
  const targetGrid = isLod1 ? downsampleGrid2x(g0, 'timber') : g0;
  return finish(id, targetGrid, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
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
  packId: 'pack_props_common_street_yard_clutter',
  name: '粗木檐顶公告牌',
  nameEn: 'Simple Wooden Notice Board',
  category: 'prop',
  subKind: SUB_KIND,
  standardId: STANDARD_ID,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
