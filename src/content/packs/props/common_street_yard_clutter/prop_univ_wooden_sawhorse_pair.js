/**
 * @file src/content/packs/props/common_street_yard_clutter/prop_univ_wooden_sawhorse_pair.js
 * COMMON-10 standalone yard prop: Wooden Sawhorse Pair (粗木双架锯马凳).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_wooden_sawhorse_pair';
export const VOXEL_SIZE = 0.02;

const GRID_W = 60;
const GRID_H = 38;
const GRID_D = 48;
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain']);
const PRIMARY_MAT = 'timber';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'yard_clutter', 'sawhorse', 'carpentry']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  id: ITEM_ID,
  category: 'prop',
  subKind: 'yard_clutter',
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 809) {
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

function drawBeam6(g, x0, y0, z0, x1, y1, z1, mat, baseHex, altHex, thickness = 1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)) * 2 + 1;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bx = Math.round(x0 + (x1 - x0) * t);
    const by = Math.round(y0 + (y1 - y0) * t);
    const bz = Math.round(z0 + (z1 - z0) * t);
    for (let dx = 0; dx <= thickness; dx += 1) {
      for (let dz = 0; dz <= thickness; dz += 1) {
        const wx = bx + dx, wz = bz + dz;
        if (g.inBounds(wx, by, wz)) {
          const n = hash3(wx, by, wz, 811);
          g.set(wx, by, wz, jitterHex(n > 0.55 ? altHex : baseHex, (n - 0.5) * 16), mat);
        }
      }
    }
  }
}

function buildSawhorsePairGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);

  const pineLight = 0xc39662;
  const pineMid = 0xa07342;
  const pineDark = 0x734d28;
  const endLight = 0xd2a876;

  // 1. Two carpenter's A-frame sawhorses spaced along Z (cz = 10 and cz = 37)
  for (const cz of [10, 37]) {
    // Thick top saddle beam (x = 4..55, y = 30..34)
    for (let y = 30; y <= 34; y += 1) {
      for (let z = cz - 2; z <= cz + 2; z += 1) {
        for (let x = 4; x <= 55; x += 1) {
          const isEnd = x <= 5 || x >= 54;
          const n = hash3(x, y, z, 821);
          g.set(x, y, z, jitterHex(isEnd ? endLight : (y === 34 ? pineLight : pineMid), (n - 0.5) * 16), isEnd ? 'endgrain' : 'timber');
        }
      }
    }
    // Four splayed mortised legs reaching minY === 0
    for (const [lxTop, lxBot] of [[12, 7], [46, 51]]) {
      for (const sZ of [-1, 1]) {
        const zTop = cz + sZ * 1;
        const zBot = cz + sZ * 8;
        drawBeam6(g, lxTop, 30, zTop, lxBot, 0, zBot, 'timber', pineMid, pineDark, 2);
        // Flat floor shoe
        for (let dx = 0; dx <= 2; dx += 1) {
          for (let dz = 0; dz <= 2; dz += 1) {
            if (g.inBounds(lxBot + dx, 0, zBot + dz)) {
              g.set(lxBot + dx, 0, zBot + dz, pineDark, 'timber');
            }
          }
        }
      }
      // Cross-gusset horizontal brace across leg pair at y = 11..13
      for (let z = cz - 6; z <= cz + 6; z += 1) {
        for (let y = 11; y <= 13; y += 1) {
          for (let dx = 0; dx <= 2; dx += 1) {
            const wx = lxTop + Math.sign(lxBot - lxTop) * 3 + dx;
            if (g.inBounds(wx, y, z)) {
              g.set(wx, y, z, jitterHex(pineDark, (hash3(wx, y, z, 827) - 0.5) * 14), 'timber');
            }
          }
        }
      }
    }
  }

  // 2. Rough-sawn timber work plank spanning across BOTH sawhorses (y = 35..37, z = 1..46)
  for (let y = 35; y <= 37; y += 1) {
    for (let z = 1; z <= 46; z += 1) {
      for (let x = 19; x <= 40; x += 1) {
        const isEnd = z <= 2 || z >= 45;
        const plankSeam = x === 30 && y === 37;
        const n = hash3(x, y, z, 829);
        const col = isEnd ? endLight : (plankSeam ? pineDark : (n > 0.6 ? pineLight : pineMid));
        g.set(x, y, z, jitterHex(col, (n - 0.5) * 16), isEnd ? 'endgrain' : 'timber');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildSawhorsePairGrid();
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
  name: '粗木双架锯马凳',
  nameEn: 'Wooden Sawhorse Pair',
  category: 'prop',
  subKind: 'yard_clutter',
  standardId: 'prop.yard',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MATERIAL_KEYS,
  canonicalMaterialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  worldTags: Object.freeze(['prop', 'common_everyday', 'yard_clutter', 'sawhorse', 'carpentry']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
