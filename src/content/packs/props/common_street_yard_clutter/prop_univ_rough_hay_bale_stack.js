/**
 * @file src/content/packs/props/common_street_yard_clutter/prop_univ_rough_hay_bale_stack.js
 * COMMON-10 standalone yard prop: Stacked Bound Hay Bales (捆绳干草方垛堆).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_rough_hay_bale_stack';
export const VOXEL_SIZE = 0.03125;

const GRID_W = 50;
const GRID_H = 34;
const GRID_D = 34;
const MATERIAL_KEYS = Object.freeze(['thatch', 'fabric']);
const PRIMARY_MAT = 'thatch';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'yard_clutter', 'hay_bale', 'farm']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'prop',
  subKind: 'yard_clutter',
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 839) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(base, d) {
  return (clampByte(((base >>> 16) & 255) + d) << 16)
    | (clampByte(((base >>> 8) & 255) + d * 0.92) << 8)
    | clampByte((base & 255) + d * 0.72);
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
              const mk = src.materialKeys[(cell >>> 24) - 1] || PRIMARY_MAT;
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

function stampHayBale(g, x0, y0, z0, x1, y1, z1, seed) {
  const strawBright = 0xdcb45c;
  const strawMid = 0xbe933f;
  const strawDark = 0x8f6b29;
  const cordLight = 0x9c8260;
  const cordDark = 0x6f593f;

  // 1. Corrugated golden hay bale body with rounded/ragged edges
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const edgeX = x === x0 || x === x1;
        const edgeY = y === y0 || y === y1;
        const edgeZ = z === z0 || z === z1;
        const n = hash3(x, y, z, seed);
        // Slightly round edges & break flat planes with protruding straw tufts
        const cornerSum = (edgeX ? 1 : 0) + (edgeY ? 1 : 0) + (edgeZ ? 1 : 0);
        if (cornerSum >= 2 && y > 0 && n > 0.42) continue;
        const stalk = hash3(Math.floor(x * 0.3), y, z, seed + 5) * 0.7 + n * 0.3;
        const col = stalk > 0.62 ? strawBright : (stalk < 0.34 ? strawDark : strawMid);
        g.set(x, y, z, jitterHex(col, (n - 0.5) * 18), 'thatch');
      }
    }
  }

  // Ragged straw tuft relief protruding +1 voxel on bale ends
  for (let y = y0 + 1; y <= y1 - 1; y += 1) {
    for (let z = z0 + 1; z <= z1 - 1; z += 1) {
      for (const tx of [x0 - 1, x1 + 1]) {
        if (!g.inBounds(tx, y, z)) continue;
        const n = hash3(tx, y, z, seed + 17);
        if (n > 0.76) {
          const adjX = tx < x0 ? x0 : x1;
          if (g.get(adjX, y, z)) {
            g.set(tx, y, z, jitterHex(strawBright, (n - 0.5) * 18), 'thatch');
          }
        }
      }
    }
  }

  // 2. Twin +1-voxel proud fabric binding cords cinching around each bale's X stations
  const cordXs = [x0 + 6, x1 - 6];
  for (const cx of cordXs) {
    for (let y = y0 - 1; y <= y1 + 1; y += 1) {
      for (let z = z0 - 1; z <= z1 + 1; z += 1) {
        if (!g.inBounds(cx, y, z)) continue;
        if (g.get(cx, y, z)) continue;
        // 6-connected directly onto the bale hay
        let touchHay = false;
        for (const [oy, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (g.inBounds(cx, y + oy, z + oz) && g.get(cx, y + oy, z + oz)) {
            touchHay = true;
            break;
          }
        }
        if (!touchHay) continue;
        const n = hash3(cx, y, z, seed + 31);
        g.set(cx, y, z, jitterHex(n > 0.5 ? cordLight : cordDark, (n - 0.5) * 14), 'fabric');
      }
    }
  }
}

function buildHayBaleStackGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);

  // Staggered 3-bale rustic farm stack (2 bottom bales + 1 offset upper bale, minY === 0)
  stampHayBale(g, 2, 0, 4, 24, 15, 29, 853);
  stampHayBale(g, 25, 0, 2, 47, 15, 27, 857);
  stampHayBale(g, 13, 16, 6, 37, 30, 31, 863);

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildHayBaleStackGrid();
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
  packId: 'pack_props_common_street_yard_clutter',
  name: '捆绳干草方垛堆',
  nameEn: 'Stacked Bound Hay Bales',
  category: 'prop',
  subKind: 'yard_clutter',
  standardId: 'prop.yard',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  canonicalMaterialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  worldTags: Object.freeze(['prop', 'common_everyday', 'yard_clutter', 'hay_bale', 'farm']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
