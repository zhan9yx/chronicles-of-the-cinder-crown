/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_plain_stool_ladder.js
 * COMMON-09 furnishing.interior: Two-Step Wooden Stool Ladder (双级粗木矮梯凳).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_plain_stool_ladder';
export const VOXEL_SIZE = 0.015625;

const MAT_KEYS = Object.freeze(['timber', 'iron']);
const GRID_W = 36;
const GRID_H = 40;
const GRID_D = 38;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['furnishing', 'common_everyday', 'utility', 'stool_ladder']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'furnishing.interior',
  subKind: 'utility',
  role: 'utility',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'step_front',
      approachLocal: Object.freeze([0, 0, 0.55]),
      contactLocal: Object.freeze([0, 0.27, 0.14]),
      exitLocal: Object.freeze([0, 0, 0.55]),
    }),
  ]),
});

function hash3(x, y, z, seed = 13) {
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

function buildStoolLadderGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const TIMBER_LIGHT = 0x9e7447;
  const TIMBER_MID = 0x805a33;
  const TIMBER_DARK = 0x5d3e20;
  const IRON_DARK = 0x30353d;
  const IRON_HIGH = 0x555d69;

  // Front angled rails & rear splayed legs (left x=4..6, right x=29..31)
  for (let y = 0; y <= 37; y += 1) {
    const t = y / 37;
    const zFront = Math.round(31 - t * 14); // 31 -> 17
    const zRear = Math.round(4 + t * 9);    // 4 -> 13

    for (const [x0, x1] of [[4, 6], [29, 31]]) {
      for (let x = x0; x <= x1; x += 1) {
        // Front rail
        for (let z = zFront; z <= zFront + 2; z += 1) {
          const h = hash3(x, y, z, 3);
          g.set(x, y, z, jitterHex(x === x0 ? TIMBER_DARK : TIMBER_MID, 14, h), 'timber');
        }
        // Rear leg
        for (let z = zRear; z <= zRear + 2; z += 1) {
          const h = hash3(x, y, z, 7);
          g.set(x, y, z, jitterHex(x === x1 ? TIMBER_DARK : TIMBER_MID, 14, h), 'timber');
        }
      }
    }
  }

  // Lower step tread (y=17..18, z=21..29, x=4..31) with anti-slip grooves
  for (let x = 4; x <= 31; x += 1) {
    for (let z = 21; z <= 29; z += 1) {
      for (let y = 17; y <= 18; y += 1) {
        if (y === 18 && (z === 23 || z === 26)) continue;
        const h = hash3(x, y, z, 11);
        const col = y === 18 ? TIMBER_LIGHT : TIMBER_DARK;
        g.set(x, y, z, jitterHex(col, 14, h), 'timber');
      }
    }
  }

  // Top standing platform tread (y=37..38, z=10..22, x=3..32)
  for (let x = 3; x <= 32; x += 1) {
    for (let z = 10; z <= 22; z += 1) {
      if ((x === 3 || x === 32) && (z === 10 || z === 22)) continue;
      for (let y = 37; y <= 38; y += 1) {
        if (y === 38 && (z === 14 || z === 18)) continue;
        const h = hash3(x, y, z, 17);
        const col = y === 38 ? TIMBER_LIGHT : TIMBER_MID;
        g.set(x, y, z, jitterHex(col, 14, h), 'timber');
      }
    }
  }

  // Rear horizontal cross-brace (y=14..15, z=7..9, x=6..29)
  for (let x = 6; x <= 29; x += 1) {
    for (let y = 14; y <= 15; y += 1) {
      for (let z = 7; z <= 9; z += 1) {
        const h = hash3(x, y, z, 23);
        g.set(x, y, z, jitterHex(TIMBER_DARK, 12, h), 'timber');
      }
    }
  }

  // Iron side spreader hinge bars & pivot pins
  for (const ix of [3, 32]) {
    // Spreader bar connecting front and rear leg at y=16..17
    for (let z = 9; z <= 26; z += 1) {
      const h = hash3(ix, 16, z, 31);
      const isPin = z === 9 || z === 17 || z === 26;
      g.set(ix, 16, z, jitterHex(isPin ? IRON_HIGH : IRON_DARK, 12, h), 'iron');
    }
    // Top hinge bracket plates
    for (let y = 35; y <= 37; y += 1) {
      for (let z = 13; z <= 18; z += 1) {
        const h = hash3(ix, y, z, 41);
        g.set(ix, y, z, jitterHex(y === 36 ? IRON_HIGH : IRON_DARK, 12, h), 'iron');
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
  const g0 = buildStoolLadderGrid();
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
  name: '双级粗木矮梯凳',
  nameEn: 'Two-Step Wooden Stool Ladder',
  category: 'furnishing',
  standardId: 'furnishing.interior',
  subKind: 'utility',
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
