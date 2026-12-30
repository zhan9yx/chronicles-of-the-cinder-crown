/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_plain_hearth_bench.js
 * COMMON-09 standalone furnishing: Hearthside Low Bench (壁炉前矮木长凳).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_plain_hearth_bench';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 86;
const GRID_H = 28;
const GRID_D = 32;
const MATERIAL_KEYS = Object.freeze(['timber', 'soil']);
const PRIMARY_MAT = 'timber';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['furnishing', 'common_everyday', 'seating', 'bench', 'hearth']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  role: 'bench',
  seatY: 0.40625,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sit_left',
      kind: 'sit',
      approachLocal: Object.freeze([-0.32, 0, 0.56]),
      contactLocal: Object.freeze([-0.32, 0.40625, 0]),
      exitLocal: Object.freeze([-0.32, 0, 0.56]),
    }),
    Object.freeze({
      id: 'sit_right',
      kind: 'sit',
      approachLocal: Object.freeze([0.32, 0, 0.56]),
      contactLocal: Object.freeze([0.32, 0.40625, 0]),
      exitLocal: Object.freeze([0.32, 0, 0.56]),
    }),
  ]),
});

function hash3(x, y, z, seed = 521) {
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

function buildHearthBenchGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);

  const woodLight = 0xb48451;
  const woodBase = 0x8e6137;
  const woodDark = 0x5c3c20;
  const ashLight = 0x6f685f;
  const ashDark = 0x4c453e;

  // 1. Thick rounded-edge seat plank (y = 22..25 -> 26 voxels = 0.40625m exact!)
  for (let y = 22; y <= 25; y += 1) {
    for (let z = 4; z <= 27; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        // Gentle edge chamfer on top and bottom plank edges
        if ((y === 25 || y === 22) && (z === 4 || z === 27 || x === 0 || x === GRID_W - 1)) continue;
        const n = hash3(x, y, z, 523);
        const plankSeam = z === 15 && y === 25;
        const grain = Math.sin(x * 0.25 + z * 0.7);
        const col = plankSeam ? woodDark : (grain > 0.35 ? woodLight : woodBase);
        g.set(x, y, z, jitterHex(col, (n - 0.5) * 18), 'timber');
      }
    }
  }

  // 2. Twin notched slab legs (x = 12..15 and x = 70..73, y = 0..21)
  for (const x0 of [12, 70]) {
    for (let y = 0; y <= 21; y += 1) {
      const splay = Math.max(0, (18 - y) * 0.22);
      const zMin = Math.max(4, Math.round(6 - splay));
      const zMax = Math.min(27, Math.round(25 + splay));
      for (let z = zMin; z <= zMax; z += 1) {
        // Arched notch cutout at bottom center of each slab leg
        const archH = 5 - Math.abs(z - 15.5) * 0.85;
        if (y < archH) continue;
        for (let x = x0; x <= x0 + 3; x += 1) {
          const n = hash3(x, y, z, 541);
          // Hearth-ash & soot soil dusting on the lower feet
          const isAsh = y <= 2 || (y <= 4 && n > 0.52);
          if (isAsh) {
            g.set(x, y, z, jitterHex(y <= 1 ? ashDark : ashLight, (n - 0.5) * 16), 'soil');
          } else {
            g.set(x, y, z, jitterHex(y < 7 ? woodDark : woodBase, (n - 0.5) * 18), 'timber');
          }
        }
      }
    }
  }

  // 3. Wedged through-tenon lower stretcher rail (x = 8..77, y = 9..12, z = 14..17)
  for (let x = 8; x <= 77; x += 1) {
    for (let y = 9; y <= 12; y += 1) {
      for (let z = 14; z <= 17; z += 1) {
        const n = hash3(x, y, z, 547);
        const col = (x <= 10 || x >= 75) ? woodDark : woodBase;
        g.set(x, y, z, jitterHex(col, (n - 0.5) * 16), 'timber');
      }
    }
  }
  // Peg wedges locking the stretcher outside both legs
  for (const wx of [10, 75]) {
    for (let y = 8; y <= 14; y += 1) {
      g.set(wx, y, 15, woodDark, 'timber');
      g.set(wx, y, 16, woodDark, 'timber');
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildHearthBenchGrid();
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
  name: '壁炉前矮木长凳',
  nameEn: 'Hearthside Low Bench',
  category: 'furnishing',
  subKind: 'seating',
  standardId: 'furnishing.interior',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  canonicalMaterialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  worldTags: Object.freeze(['furnishing', 'common_everyday', 'seating', 'bench', 'hearth']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
