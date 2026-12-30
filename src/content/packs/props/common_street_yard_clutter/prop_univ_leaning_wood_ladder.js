/**
 * @file src/content/packs/props/common_street_yard_clutter/prop_univ_leaning_wood_ladder.js
 * COMMON-10 prop.yard: Plain Leaning Wooden Ladder (靠墙粗木长梯).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_leaning_wood_ladder';
export const VOXEL_SIZE = 0.02;

const MAT_KEYS = Object.freeze(['timber', 'endgrain']);
const GRID_W = 30;
const GRID_H = 110;
const GRID_D = 32;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'yard_clutter', 'ladder']),
    mounts: Object.freeze(['ground']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'prop.yard',
  subKind: 'yard_clutter',
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 29) {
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

function buildLadderGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const STILE_MID = 0x8a6139;
  const STILE_DARK = 0x674525;
  const RUNG_LIGHT = 0xa87d4e;
  const ENDGRAIN_COL = 0xb58d5a;

  // Raked leaning side stiles (~75-degree lean from z=26 at y=0 up to z=3 at y=107)
  for (let y = 0; y <= 107; y += 1) {
    const t = y / 107;
    const cz = 26.5 - t * 23.0;
    const isTopTip = y >= 106;
    for (const cx of [4.5, 24.5]) {
      for (let z = Math.floor(cz - 2); z <= Math.ceil(cz + 2); z += 1) {
        for (let x = Math.floor(cx - 1.5); x <= Math.ceil(cx + 1.5); x += 1) {
          if (x < 0 || x >= GRID_W || z < 0 || z >= GRID_D) continue;
          if (Math.hypot((x - cx) / 1.6, (z - cz) / 1.9) > 1.05) continue;
          const h = hash3(x, y, z, 5);
          g.set(x, y, z, jitterHex(isTopTip ? ENDGRAIN_COL : (z < cz ? STILE_DARK : STILE_MID), 13, h), isTopTip ? 'endgrain' : 'timber');
        }
      }
    }
  }

  // Short foot chock/brace beam at base so it reads as stably grounded on minY === 0
  for (let x = 2; x <= 27; x += 1) {
    for (let z = 25; z <= 28; z += 1) {
      for (let y = 0; y <= 2; y += 1) {
        if (y === 2 && (z === 25 || z === 28)) continue;
        g.set(x, y, z, jitterHex(STILE_DARK, 12, hash3(x, y, z, 11)), 'timber');
      }
    }
  }

  // 8 round/chamfered rungs with through-wedged endgrain tenons protruding +1 voxel outside stiles
  const rungCount = 8;
  for (let r = 0; r < rungCount; r += 1) {
    const ry = 12 + r * 12;
    const t = ry / 107;
    const cz = 26.5 - t * 23.0;
    for (let x = 1; x <= 28; x += 1) {
      const isTenon = x <= 2 || x >= 27;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          if (Math.abs(dy) + Math.abs(dz) > 1) continue;
          const gy = ry + dy;
          const gz = Math.round(cz) + dz;
          if (gy < 0 || gy >= GRID_H || gz < 0 || gz >= GRID_D) continue;
          const h = hash3(x, gy, gz, 19);
          g.set(x, gy, gz, jitterHex(isTenon ? ENDGRAIN_COL : RUNG_LIGHT, 13, h), isTenon ? 'endgrain' : 'timber');
        }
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
  const g0 = buildLadderGrid();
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
  name: '靠墙粗木长梯',
  nameEn: 'Plain Leaning Wooden Ladder',
  category: 'prop',
  standardId: 'prop.yard',
  subKind: 'yard_clutter',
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
