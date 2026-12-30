/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_simple_plank_bench.js
 * COMMON-09 standalone humble furnishing: Simple Plank Bench (双撑朴素长板凳).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_simple_plank_bench';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 84;
const GRID_H = 31;
const GRID_D = 32;
const HEIGHT_VOX = 29; // 29 * 0.015625 = 0.453125m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'seating';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain']);

export const furnishingMeta = Object.freeze({
  role: 'bench',
  seatY: SPAN_Y,
  supportsClutter: false,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_front_left',
      approachLocal: Object.freeze([-0.28, 0, 0.72]),
      contactLocal: Object.freeze([-0.28, SPAN_Y, 0.04]),
      exitLocal: Object.freeze([-0.28, 0, 0.78]),
    }),
    Object.freeze({
      id: 'sock_front_right',
      approachLocal: Object.freeze([0.28, 0, 0.72]),
      contactLocal: Object.freeze([0.28, SPAN_Y, 0.04]),
      exitLocal: Object.freeze([0.28, 0, 0.78]),
    }),
  ]),
  dryShell: true,
  dryShellOnly: true,
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['furnishing', 'common_everyday', SUB_KIND]),
    mounts: Object.freeze(['floor']),
  }),
});

function hash3(x, y, z, seed = 0) {
  let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(baseHex, dr, dg, db) {
  const r = clampByte(((baseHex >>> 16) & 0xff) + dr);
  const g = clampByte(((baseHex >>> 8) & 0xff) + dg);
  const b = clampByte((baseHex & 0xff) + db);
  return (r << 16) | (g << 8) | b;
}

function downsampleGrid2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);

  for (let dy = 0; dy < dh; dy += 1) {
    const sy0 = dy * 2;
    for (let dz = 0; dz < dd; dz += 1) {
      const sz0 = dz * 2;
      for (let dx = 0; dx < dw; dx += 1) {
        const sx0 = dx * 2;
        let chosenHex = 0;
        let chosenMat = primaryKey;
        let bestScore = -1;

        for (let oy = 0; oy < 2; oy += 1) {
          const sy = sy0 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = sz0 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = sx0 + ox;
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

function buildSimplePlankBenchGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const woodLight = 0xb88f5b;
  const woodMid = 0x946b3e;
  const woodDark = 0x674627;
  const endLight = 0xc9a574;
  const endDark = 0x8f663a;

  // Two-plank rustic cottage seat (x: 2..81 = 80 vox = 1.25m, z: 4..27 = 24 vox = 0.375m, y: 26..28)
  for (let y = 26; y <= 28; y += 1) {
    const bevel = y === 28 ? 0 : 0;
    for (let z = 4; z <= 27; z += 1) {
      if (z === 15 && y === 28) continue; // Recessed plank seam gap between two planks
      for (let x = 2 + bevel; x <= 81 - bevel; x += 1) {
        const isEnd = x <= 2 || x >= 81;
        const fine = (hash3(x, y, z, 17) - 0.5) * 16;
        if (isEnd) {
          g.set(x, y, z, jitterHex((y + z) % 2 === 0 ? endLight : endDark, fine * 0.7, fine * 0.6, fine * 0.4), 'endgrain');
        } else {
          const plankShift = z < 15 ? 6 : -6;
          const n = hash3(Math.floor(x / 3), 0, z, 29);
          const base = n < 0.28 ? woodDark : (n < 0.72 ? woodMid : woodLight);
          g.set(x, y, z, jitterHex(base, fine + plankShift, (fine + plankShift) * 0.75, (fine + plankShift) * 0.5), 'timber');
        }
      }
    }
  }

  // Twin A-splayed slab trestle supports (centered at x = 16 and x = 67)
  for (const tx of [16, 67]) {
    for (let y = 0; y <= 25; y += 1) {
      const t = y / 25; // 0 = floor, 1 = seat bottom
      const halfZ = 11.2 * (1 - t) + 8.0 * t;
      for (let z = Math.round(15.5 - halfZ); z <= Math.round(15.5 + halfZ); z += 1) {
        // Arched cutout along bottom center of trestle slab so it stands on two feet
        if (y <= 7 && Math.abs(z - 15.5) < (5.5 - y * 0.55)) continue;
        for (let dx = -1; dx <= 1; dx += 1) {
          const px = tx + dx;
          const fine = (hash3(px, y, z, 43) - 0.5) * 16;
          const isFoot = y === 0;
          g.set(px, y, z, jitterHex(isFoot ? endDark : woodDark, fine, fine * 0.72, fine * 0.48), isFoot ? 'endgrain' : 'timber');
        }
      }
    }
    // Through-tenon wedges visible on top of the bench seat
    for (const wz of [9, 22]) {
      g.set(tx, 28, wz, jitterHex(woodDark, -10, -8, -5), 'timber');
    }
  }

  // Lower wedged tusk-tenon stretcher beam running through both trestles (y: 9..11, z: 14..17)
  for (let x = 11; x <= 72; x += 1) {
    const isEnd = x === 11 || x === 72;
    for (let y = 9; y <= 11; y += 1) {
      for (let z = 14; z <= 17; z += 1) {
        const fine = (hash3(x, y, z, 67) - 0.5) * 14;
        g.set(x, y, z, jitterHex(isEnd ? endLight : woodMid, fine, fine * 0.75, fine * 0.5), isEnd ? 'endgrain' : 'timber');
      }
    }
  }
  // Vertical tusk wedge pegs locking stretcher outside both trestles
  for (const wx of [13, 70]) {
    for (let y = 7; y <= 13; y += 1) {
      for (let z = 15; z <= 16; z += 1) {
        g.set(wx, y, z, woodDark, 'timber');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = (idOrOpts && typeof idOrOpts === 'object') ? idOrOpts : maybeOpts;
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const fullGrid = buildSimplePlankBenchGrid();
  const targetGrid = isLod1 ? downsampleGrid2x(fullGrid, MATERIAL_KEYS[0]) : fullGrid;
  if (typeof ctx?.inspectGrid === 'function') ctx.inspectGrid(targetGrid);
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  return finish(id, targetGrid, finishCtx, {
    category: 'furnishing',
    subKind: SUB_KIND,
    everydayStarterTier: 'common_everyday',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    dryShell: true,
    dryShellOnly: true,
    standardId: 'furnishing.interior',
    atomicSpec,
    furnishingMeta,
    fluidContainers: [],
    fluidSources: [],
  });
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_furnishings_common_humble_furniture',
  name: '双撑朴素长板凳',
  nameEn: 'Simple Plank Bench',
  category: 'furnishing',
  subKind: SUB_KIND,
  standardId: 'furnishing.interior',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['furnishing', 'common_everyday', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
