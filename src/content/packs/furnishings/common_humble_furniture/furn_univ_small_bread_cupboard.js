/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_small_bread_cupboard.js
 * COMMON-09 standalone furnishing: Mesh-Panel Bread Cupboard (纱窗透气木食橱).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_small_bread_cupboard';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 50;
const GRID_H = 62;
const GRID_D = 34;
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'fabric']);
const PRIMARY_MAT = 'timber';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['furnishing', 'common_everyday', 'storage', 'cupboard', 'bread_safe']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  role: 'shelf',
  surfaceTopY: 0.96875,
  supportRects: Object.freeze([
    Object.freeze({ x: 0, z: 0, hx: 0.34, hz: 0.22 }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'open_door',
      kind: 'use',
      approachLocal: Object.freeze([0, 0, 0.72]),
      contactLocal: Object.freeze([0.16, 0.52, 0.26]),
      exitLocal: Object.freeze([0, 0, 0.72]),
    }),
  ]),
});

function hash3(x, y, z, seed = 601) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(base, d) {
  return (clampByte(((base >>> 16) & 255) + d) << 16)
    | (clampByte(((base >>> 8) & 255) + d * 0.90) << 8)
    | clampByte((base & 255) + d * 0.78);
}

function initGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  return g;
}

function downsample2x(src) {
  const dw = Math.max(2, Math.ceil(src.dimX / 2));
  const dh = Math.max(2, Math.ceil(src.dimY / 2));
  const dd = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = initGrid(dw, dh, dd, src.voxelSizeMeters * 2);
  for (let y = 0; y < dh; y += 1) {
    for (let z = 0; z < dd; z += 1) {
      for (let x = 0; x < dw; x += 1) {
        let bestHex = 0, bestMat = PRIMARY_MAT, bestScore = -1;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const mk = src.materialKeys[((cell >>> 24) & 0xff) - 1] || PRIMARY_MAT;
              const score = (mk !== PRIMARY_MAT ? 3 : 1) + (dy === 0 ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                bestHex = cell & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestHex) dst.set(x, y, z, bestHex, bestMat);
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function buildBreadCupboardGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);

  const woodLight = 0xb88958;
  const woodBase = 0x916439;
  const woodDark = 0x624022;
  const ironDark = 0x393e46;
  const ironEdge = 0x606874;
  const meshLight = 0xd9cfb8;
  const meshDark = 0xa89d86;

  const paintWood = (x, y, z, horiz = false) => {
    const n = hash3(x, y, z, 607);
    const seam = horiz ? (z % 7 === 0) : (x % 8 === 0);
    const col = seam ? woodDark : (n > 0.62 ? woodLight : woodBase);
    g.set(x, y, z, jitterHex(col, (n - 0.5) * 16), 'timber');
  };

  // 1. Four short corner legs (y = 0..7, minY === 0)
  for (const [x0, x1] of [[2, 5], [44, 47]]) {
    for (const [z0, z1] of [[2, 5], [27, 30]]) {
      for (let y = 0; y <= 7; y += 1) {
        for (let z = z0; z <= z1; z += 1) {
          for (let x = x0; x <= x1; x += 1) {
            paintWood(x, y, z, false);
          }
        }
      }
    }
  }

  // 2. Hollow cabinet shell (x=2..47, z=2..30, y=8..58)
  for (let y = 8; y <= 58; y += 1) {
    for (let z = 2; z <= 30; z += 1) {
      for (let x = 2; x <= 47; x += 1) {
        const isFloor = y <= 9;
        const isShelf = y >= 32 && y <= 33;
        const isBack = z <= 3;
        const isSide = x <= 3 || x >= 46;
        const isFront = z >= 29;
        if (!isFloor && !isShelf && !isBack && !isSide && !isFront) continue;

        // Side linen mesh vents for airflow
        const inSideVent = isSide && z >= 9 && z <= 23 && ((y >= 16 && y <= 28) || (y >= 38 && y <= 50));
        if (inSideVent) {
          const isWeave = ((y + z) & 1) === 0;
          const innerSide = x === 3 || x === 46;
          if (innerSide) {
            g.set(x, y, z, jitterHex(isWeave ? meshLight : meshDark, (hash3(x, y, z, 613) - 0.5) * 14), 'fabric');
          }
          continue;
        }

        // Front door framed woven linen/gauze screen panels
        if (isFront) {
          const inLowerPanel = x >= 10 && x <= 39 && y >= 15 && y <= 28;
          const inUpperPanel = x >= 10 && x <= 39 && y >= 37 && y <= 51;
          if (inLowerPanel || inUpperPanel) {
            if (z === 29) {
              const isWeave = ((x + y) & 1) === 0;
              g.set(x, y, z, jitterHex(isWeave ? meshLight : meshDark, (hash3(x, y, z, 617) - 0.5) * 14), 'fabric');
            }
            continue;
          }
          // Subtle recessed door gap frame around x=6..43, y=12..54
          const onDoorSeam = z === 30 && ((x === 6 || x === 43) && y >= 12 && y <= 54 || (y === 12 || y === 54) && x >= 6 && x <= 43);
          if (onDoorSeam) {
            g.set(x, y, z, woodDark, 'timber');
            continue;
          }
        }

        paintWood(x, y, z, isFloor || isShelf);
      }
    }
  }

  // 3. Forged iron strap hinges (left stile) & latch handle (right stile)
  for (const hy of [17, 47]) {
    for (let x = 4; x <= 11; x += 1) {
      for (let y = hy; y <= hy + 2; y += 1) {
        g.set(x, y, 31, jitterHex(y === hy + 2 ? ironEdge : ironDark, (hash3(x, y, 31, 619) - 0.5) * 12), 'iron');
      }
    }
  }
  // Iron turn-latch on right stile
  for (let y = 31; y <= 36; y += 1) {
    g.set(41, y, 31, ironDark, 'iron');
    g.set(42, y, 31, ironEdge, 'iron');
  }
  g.set(40, 33, 32, ironEdge, 'iron');
  g.set(41, 33, 32, ironEdge, 'iron');
  g.set(42, 33, 32, ironDark, 'iron');

  // 4. Beveled overhanging top plank (y = 59..61 -> 62 voxels = 0.96875m)
  for (let y = 59; y <= 61; y += 1) {
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        if (y === 61 && (x === 0 || x === GRID_W - 1 || z === 0 || z === GRID_D - 1)) continue;
        paintWood(x, y, z, true);
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildBreadCupboardGrid();
  const lod = Number(o.lodLevel ?? o.lod ?? 0);
  if (lod >= 1) g = downsample2x(g);
  return finish(ITEM_ID, g, o, {
    materialKeys: MATERIAL_KEYS,
  });
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  if (typeof idOrOpts === 'object' && idOrOpts) return buildVisual(idOrOpts);
  const opts = maybeOpts && typeof maybeOpts === 'object' ? { ...maybeCtx, ...maybeOpts } : (maybeCtx || {});
  return buildVisual(opts);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_common_humble_furniture',
  name: '纱窗透气木食橱',
  nameEn: 'Mesh-Panel Bread Cupboard',
  category: 'furnishing',
  subKind: 'storage',
  standardId: 'furnishing.interior',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  canonicalMaterialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  worldTags: Object.freeze(['furnishing', 'common_everyday', 'storage', 'cupboard', 'bread_safe']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
