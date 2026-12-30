/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/prop_univ_chopping_board_scarred.js
 * COMMON-07 prop.small: Scarred Wooden Chopping Board (刀痕厚木切菜板) — Rule #8 anti-flat-slab cleat design.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_chopping_board_scarred';
export const VOXEL_SIZE = 0.008;

const MAT_KEYS = Object.freeze(['timber', 'endgrain']);
const GRID_W = 56;
const GRID_H = 12;
const GRID_D = 38;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'kitchen_tool', 'chopping_board']),
    mounts: Object.freeze(['tabletop', 'ground']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'prop.small',
  subKind: 'kitchen_tool',
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 67) {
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

function buildChoppingBoardGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const PLANK_COLORS = [0x9f7447, 0x865d35, 0xa87d4e, 0x77502c];
  const ENDGRAIN_COLORS = [0x6f4b29, 0x8a6037, 0x5d3d20];
  const SCAR_DARK = 0x472e18;
  const CLEAT_DARK = 0x5b3b1e;

  // Rule #8 Anti-flat-slab: two underside transverse cleat battens creating a clear 3-voxel shadow gap
  for (const cleatX0 of [8, 34]) {
    for (let x = cleatX0; x <= cleatX0 + 3; x += 1) {
      for (let z = 4; z <= 33; z += 1) {
        for (let y = 0; y <= 2; y += 1) {
          if (y === 0 && (z === 4 || z === 33)) continue;
          const h = hash3(x, y, z, 9);
          g.set(x, y, z, jitterHex(CLEAT_DARK, 12, h), 'timber');
        }
      }
    }
  }

  // Heavy butcher's multi-plank board (x=2..44, z=2..35, y=3..8)
  for (let x = 2; x <= 44; x += 1) {
    for (let z = 2; z <= 35; z += 1) {
      // Rounded corners
      const cornerDist = ((x === 2 || x === 44) && (z === 2 || z === 35));
      if (cornerDist) continue;

      const plankIdx = Math.floor((z - 2) / 7) % PLANK_COLORS.length;
      const isEdge = x === 2 || x === 44 || z === 2 || z === 35;
      const isJuiceChannel = (
        (x >= 5 && x <= 41 && (z === 5 || z === 32))
        || (z >= 5 && z <= 32 && (x === 5 || x === 41))
      );
      // Deep diagonal knife-scar grooves across the central cutting area
      const scarA = Math.abs((x - 16) + (z - 18) * 1.1) < 0.7 && x >= 11 && x <= 26 && z >= 10 && z <= 27;
      const scarB = Math.abs((x - 28) - (z - 17) * 0.85) < 0.65 && x >= 18 && x <= 37 && z >= 10 && z <= 27;
      const scarC = Math.abs((x - 22) + (z - 15) * 0.35) < 0.6 && x >= 19 && x <= 26 && z >= 9 && z <= 24;
      const isScar = !isJuiceChannel && (scarA || scarB || scarC);

      for (let y = 3; y <= 8; y += 1) {
        if (y === 8 && (isEdge || isJuiceChannel || isScar)) continue;
        if (y === 3 && isEdge) continue; // bottom bevel chamfer

        const h = hash3(x, y, z, 15);
        const isEndFace = x === 2 || x === 44;
        const isScarFloor = y === 7 && isScar;
        let mat = 'timber';
        let col;
        if (isEndFace) {
          mat = 'endgrain';
          col = jitterHex(ENDGRAIN_COLORS[plankIdx % ENDGRAIN_COLORS.length], 14, h);
        } else if (isScarFloor) {
          col = jitterHex(SCAR_DARK, 12, h);
        } else {
          const base = PLANK_COLORS[plankIdx];
          col = jitterHex(base, 14, h);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Projecting handle lug on right end (x=45..53, z=13..24, y=4..7) with open hanging hole
  for (let x = 45; x <= 53; x += 1) {
    for (let z = 13; z <= 24; z += 1) {
      if (x >= 52 && (z === 13 || z === 24)) continue;
      if (x >= 48 && x <= 50 && z >= 17 && z <= 20) continue; // open hanging hole
      for (let y = 4; y <= 7; y += 1) {
        if (y === 7 && x === 53) continue;
        const h = hash3(x, y, z, 31);
        const isEnd = x === 53;
        g.set(x, y, z, jitterHex(isEnd ? ENDGRAIN_COLORS[1] : PLANK_COLORS[1], 14, h), isEnd ? 'endgrain' : 'timber');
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
  const g0 = buildChoppingBoardGrid();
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
  name: '刀痕厚木切菜板',
  nameEn: 'Scarred Wooden Chopping Board',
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
