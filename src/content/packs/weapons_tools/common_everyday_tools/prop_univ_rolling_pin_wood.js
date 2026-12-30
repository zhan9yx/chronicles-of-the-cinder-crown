/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/prop_univ_rolling_pin_wood.js
 * COMMON-07 prop.small: Plain Wooden Rolling Pin (粗木双柄擀面杖).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_rolling_pin_wood';
export const VOXEL_SIZE = 0.00625;

const MAT_KEYS = Object.freeze(['timber', 'endgrain']);
const GRID_W = 72;
const GRID_H = 14;
const GRID_D = 20;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'kitchen_tool', 'rolling_pin']),
    mounts: Object.freeze(['tabletop', 'ground']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'prop.small',
  subKind: 'kitchen_tool',
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 53) {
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

function buildRollingPinGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const BARREL_LIGHT = 0xc39c68;
  const BARREL_MID = 0xa9814e;
  const BARREL_DARK = 0x876237;
  const ENDGRAIN_A = 0x9b7345;
  const ENDGRAIN_B = 0x6f4e2a;
  const HANDLE_MID = 0x8d6338;
  const HANDLE_DARK = 0x654323;

  const cy = 6.0;
  const cz = 9.5;

  for (let x = 2; x <= 69; x += 1) {
    let radius = 0;
    let isBarrel = false;
    let isShoulder = false;
    let isTip = false;

    if (x >= 16 && x <= 55) {
      isBarrel = true;
      isShoulder = x === 16 || x === 55;
      radius = isShoulder ? 5.2 : 6.05;
    } else {
      const distEnd = x < 16 ? (15 - x) : (x - 56); // 0 near barrel shoulder, 13 at tip
      const t = distEnd / 13;
      if (t <= 0.16) radius = 2.15;
      else if (t >= 0.90) {
        radius = 1.95;
        isTip = true;
      } else {
        radius = 2.15 + Math.sin(((t - 0.16) / 0.74) * Math.PI) * 1.0;
      }
    }

    for (let y = 0; y < GRID_H; y += 1) {
      for (let z = 0; z < GRID_D; z += 1) {
        const d = Math.hypot(y - cy, z - cz);
        if (d > radius) continue;
        const h = hash3(x, y, z, 7);
        let mat = 'timber';
        let col;
        if (isShoulder || isTip) {
          mat = 'endgrain';
          col = jitterHex(((Math.floor(d) % 2) === 0) ? ENDGRAIN_A : ENDGRAIN_B, 14, h);
        } else if (isBarrel) {
          const grain = Math.sin(z * 0.8 + y * 0.65 + Math.sin(x * 0.15) * 1.1);
          col = jitterHex(grain > 0.35 ? BARREL_LIGHT : (grain < -0.4 ? BARREL_DARK : BARREL_MID), 13, h);
        } else {
          const isNeck = (x >= 13 && x <= 15) || (x >= 56 && x <= 58);
          col = jitterHex(isNeck ? HANDLE_DARK : HANDLE_MID, 14, h);
        }
        g.set(x, y, z, col, mat);
      }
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
  const g0 = buildRollingPinGrid();
  const lod = opts.lodLevel ?? ctx.lodLevel ?? 0;
  const g = lod >= 1 ? downsampleGrid2x(g0, 'timber') : g0;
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
  name: '粗木双柄擀面杖',
  nameEn: 'Plain Wooden Rolling Pin',
  category: 'prop',
  standardId: 'prop.small',
  subKind: 'kitchen_tool',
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
