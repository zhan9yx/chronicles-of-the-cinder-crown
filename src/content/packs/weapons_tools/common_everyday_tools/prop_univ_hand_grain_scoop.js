/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/prop_univ_hand_grain_scoop.js
 * COMMON-07 prop.small: Carved Wooden Grain Scoop (木质铲形量粮斗).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_hand_grain_scoop';
export const VOXEL_SIZE = 0.008;

const MAT_KEYS = Object.freeze(['timber', 'endgrain']);
const GRID_W = 24;
const GRID_H = 16;
const GRID_D = 48;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'farm_tool', 'grain_scoop']),
    mounts: Object.freeze(['tabletop', 'ground']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'prop.small',
  subKind: 'farm_tool',
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 17) {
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

function buildScoopGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const TIMBER_LIGHT = 0x9c7246;
  const TIMBER_MID = 0x825b34;
  const TIMBER_DARK = 0x614122;
  const ENDGRAIN_A = 0xb0895c;
  const ENDGRAIN_B = 0x76522e;
  const HANDLE_DARK = 0x6f4b29;
  const cx = 11.5;

  // Hollow U-channel scoop body (z=3..28), open front at z=3 and open top, 0 grain fill voxels
  for (let z = 3; z <= 28; z += 1) {
    const t = (z - 3) / 25; // 0 at front lip, 1 at rear bulkhead
    const halfOuter = 6.2 + t * 3.1;
    const wallH = Math.round(2 + t * 10);
    const isBulkhead = z >= 26;
    const isLip = z <= 6;

    for (let y = 0; y <= wallH; y += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dx = Math.abs(x - cx);
        // Rounded U-bottom curve
        const bottomCurve = y === 0 ? (halfOuter - 2.4) : (y === 1 ? (halfOuter - 1.1) : halfOuter);
        if (dx > bottomCurve) continue;

        // Arched rear bulkhead profile
        if (isBulkhead) {
          const archMax = 12.2 - (dx * dx) / 15.0;
          if (y > archMax) continue;
        } else {
          // Hollow interior cavity! Keep bottom thickness 2 (or 1 at beveled front lip)
          const floorT = isLip ? (z === 3 ? 0 : 1) : 1;
          const wallT = z <= 10 ? 1.5 : 1.9;
          if (y > floorT && dx < halfOuter - wallT) continue;
          // Slope top edge of side walls down toward the shoveling lip
          if (dx >= halfOuter - wallT && y > wallH) continue;
        }

        const h = hash3(x, y, z, 5);
        let mat = 'timber';
        let col;
        if (isBulkhead && (z === 28 || (z === 26 && dx < halfOuter - 1.8 && y > 1))) {
          mat = 'endgrain';
          const ring = Math.hypot(dx * 0.9, y - 5.5);
          col = jitterHex(((Math.floor(ring) % 2) === 0) ? ENDGRAIN_A : ENDGRAIN_B, 14, h);
        } else {
          const grain = Math.sin(x * 0.9 + z * 0.14 + Math.sin(z * 0.3) * 0.7);
          const base = grain > 0.35 ? TIMBER_LIGHT : (grain < -0.45 ? TIMBER_DARK : TIMBER_MID);
          col = jitterHex(base, 14, h);
          if (isLip && z === 3) col = jitterHex(ENDGRAIN_A, 12, h);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Turned rear wooden handle (z=28..45), slight ergonomic lift
  for (let z = 28; z <= 45; z += 1) {
    const ht = (z - 28) / 17;
    const hy = 5.4 + ht * 2.8;
    const swell = z <= 31 ? 2.5 - (z - 28) * 0.2 : (z >= 43 ? 2.4 - (z - 43) * 0.55 : 1.85 + Math.sin((ht - 0.15) * Math.PI * 1.1) * 0.65);
    for (let y = Math.floor(hy - swell - 1); y <= Math.ceil(hy + swell + 1); y += 1) {
      for (let x = Math.floor(cx - swell - 1); x <= Math.ceil(cx + swell + 1); x += 1) {
        if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H) continue;
        const d = Math.hypot(x - cx, y - hy);
        if (d > swell) continue;
        const h = hash3(x, y, z, 23);
        const isCap = z === 45;
        const mat = isCap ? 'endgrain' : 'timber';
        const col = isCap
          ? jitterHex(ENDGRAIN_A, 12, h)
          : jitterHex(z <= 30 ? TIMBER_DARK : (d > swell - 0.6 ? TIMBER_MID : HANDLE_DARK), 14, h);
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
  const g0 = buildScoopGrid();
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
  name: '木质铲形量粮斗',
  nameEn: 'Wooden Grain Scoop',
  category: 'prop',
  standardId: 'prop.small',
  subKind: 'farm_tool',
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
