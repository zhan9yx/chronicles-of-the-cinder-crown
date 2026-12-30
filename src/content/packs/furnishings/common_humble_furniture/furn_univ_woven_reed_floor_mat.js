/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_woven_reed_floor_mat.js
 * COMMON-09 furnishing.interior: Woven Reed Floor Mat (平织粗芦苇地垫).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_woven_reed_floor_mat';
export const VOXEL_SIZE = 0.015625;

const MAT_KEYS = Object.freeze(['thatch', 'fabric']);
const GRID_W = 100;
const GRID_H = 28; // Required furnishing grid minimum; voxels sit strictly in y=0..2
const GRID_D = 64;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['furnishing', 'common_everyday', 'rug', 'reed_mat']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'furnishing.interior',
  subKind: 'rug',
  role: 'rug',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'stand_center',
      action: 'stand',
      approachLocal: Object.freeze([0, 0, 0]),
      contactLocal: Object.freeze([0, 0.046875, 0]),
    }),
  ]),
});

function hash3(x, y, z, seed = 61) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(baseHex, amount, h) {
  const d = Math.round((h - 0.5) * 2 * amount);
  return (clampByte(((baseHex >>> 16) & 0xff) + d) << 16)
    | (clampByte(((baseHex >>> 8) & 0xff) + d) << 8)
    | clampByte((baseHex & 0xff) + d);
}

function buildReedMatGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['thatch'];
  g._matIndexByKey = new Map([['thatch', 1]]);

  const REED_LIGHT = 0xc5ad72;
  const REED_MID = 0xab9257;
  const REED_DARK = 0x8b7442;
  const BIND_DARK = 0x3f4338;
  const BIND_STITCH = 0x625a48;
  const BIND_HIGHLIGHT = 0x525648;

  const X0 = 4;
  const X1 = 95;
  const Z0 = 2;
  const Z1 = 61;

  for (let z = Z0; z <= Z1; z += 1) {
    for (let x = X0; x <= X1; x += 1) {
      const isEndBind = x <= X0 + 4 || x >= X1 - 4;
      const isSideTrim = z <= Z0 + 1 || z >= Z1 - 1;
      const h0 = hash3(x, 0, z, 7);

      // Base warp layer y=0
      if (isEndBind || isSideTrim) {
        const st = ((z % 4) === 0 || (x % 4) === 0) ? BIND_STITCH : BIND_DARK;
        g.set(x, 0, z, jitterHex(st, 11, h0), 'fabric');
      } else {
        const warp = (z % 2 === 0) ? REED_MID : REED_DARK;
        g.set(x, 0, z, jitterHex(warp, 13, h0), 'thatch');
      }

      // Mid weave / trim body layer y=1
      if (isEndBind) {
        const h1 = hash3(x, 1, z, 13);
        const stitch = (x === X0 + 2 || x === X1 - 2) && (z % 3 === 0);
        g.set(x, 1, z, jitterHex(stitch ? BIND_STITCH : BIND_DARK, 11, h1), 'fabric');
        // Stepped 3D rolled hem crest at y=2
        const onInnerRoll = x >= X0 + 1 && x <= X0 + 3 || x >= X1 - 3 && x <= X1 - 1;
        if (onInnerRoll && z >= Z0 && z <= Z1) {
          const h2 = hash3(x, 2, z, 29);
          const isTuft = (z % 4 === 0) && (x === X0 + 2 || x === X1 - 2);
          g.set(x, 2, z, jitterHex(isTuft ? BIND_STITCH : BIND_HIGHLIGHT, 10, h2), 'fabric');
        }
      } else if (isSideTrim) {
        const h1 = hash3(x, 1, z, 17);
        g.set(x, 1, z, jitterHex(BIND_DARK, 10, h1), 'fabric');
        // Stepped 3D side binding trim roll at y=2
        const isOuterSide = z === Z0 || z === Z1;
        if (!isOuterSide || (x % 2 === 0)) {
          const h2 = hash3(x, 2, z, 31);
          const isStitch = (x % 4 === 0) && (z === Z0 + 1 || z === Z1 - 1);
          g.set(x, 2, z, jitterHex(isStitch ? BIND_STITCH : BIND_HIGHLIGHT, 10, h2), 'fabric');
        }
      } else {
        // Herringbone V-pattern ridges at y=1
        const zig = Math.abs(((z - Z0) % 12) - 6);
        const phase = (x + zig) % 4;
        if (phase < 2) {
          const h1 = hash3(x, 1, z, 23);
          const col = phase === 0 ? REED_LIGHT : REED_MID;
          g.set(x, 1, z, jitterHex(col, 13, h1), 'thatch');
          // 3D reed-bundle crest modulation at y=2 along peak strands
          const bundleCrest = phase === 0 && ((x + z) % 3 === 0 || (z % 6 === 2 && x % 2 === 0));
          if (bundleCrest) {
            const h2 = hash3(x, 2, z, 37);
            g.set(x, 2, z, jitterHex(REED_LIGHT, 12, h2), 'thatch');
          }
        }
      }
    }
  }

  // Protruding 3D reed end fringes extending 2-3 voxels beyond both X ends at y=0
  for (let z = Z0 + 2; z <= Z1 - 2; z += 1) {
    if (z % 2 === 1) continue;
    const hL = hash3(X0, 0, z, 53);
    const lenL = hL > 0.45 ? 3 : 2;
    for (let dx = 1; dx <= lenL; dx += 1) {
      const fx = X0 - dx;
      const col = dx === lenL ? REED_LIGHT : REED_MID;
      g.set(fx, 0, z, jitterHex(col, 14, hash3(fx, 0, z, 59)), 'thatch');
    }

    const hR = hash3(X1, 0, z, 67);
    const lenR = hR > 0.45 ? 3 : 2;
    for (let dx = 1; dx <= lenR; dx += 1) {
      const fx = X1 + dx;
      const col = dx === lenR ? REED_LIGHT : REED_MID;
      g.set(fx, 0, z, jitterHex(col, 14, hash3(fx, 0, z, 71)), 'thatch');
    }
  }

  g.pruneFloatingVoxels();
  return g;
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
        let chosenHex = 0;
        let chosenMat = primaryKey;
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
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId - 1] || primaryKey;
              const score = dy === 0 ? (2 - oy) : (oy + 1) + (matKey !== primaryKey ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMat = matKey;
              }
            }
          }
        }
        if (chosenHex) dg.set(dx, dy, dz, chosenHex, chosenMat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
}

export function build(idOrOpts, maybeOpts, maybeCtx) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const ctx = (typeof idOrOpts === 'string' ? maybeCtx : maybeOpts) || opts || {};
  const g0 = buildReedMatGrid();
  const lod = opts.lodLevel ?? ctx.lodLevel ?? 0;
  const g = lod >= 1 ? downsampleGrid2x(g0, 'thatch') : g0;
  return finish(ITEM_ID, g, ctx, {
    atomicSpec,
    furnishingMeta,
    voxelPitchM: VOXEL_SIZE,
    grid: g,
  });
}

export function buildVisual(opts = {}) {
  return build(opts);
}

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: '平织粗芦苇地垫',
  nameEn: 'Woven Reed Floor Mat',
  category: 'furnishing',
  standardId: 'furnishing.interior',
  subKind: 'rug',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MAT_KEYS,
  canonicalMaterialKeys: MAT_KEYS,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
