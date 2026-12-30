/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_square_pine_stool.js
 * COMMON-09 standalone humble furnishing: Simple Pine Square Stool (简陋松木方矮凳).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_square_pine_stool';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 32;
const GRID_H = 31;
const GRID_D = 32;
const HEIGHT_VOX = 29; // 29 * 0.015625 = 0.453125m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'seating';
const MATERIAL_KEYS = Object.freeze(['timber', 'iron']);

export const furnishingMeta = Object.freeze({
  role: 'chair',
  seatY: SPAN_Y,
  supportsClutter: false,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_front',
      approachLocal: Object.freeze([0, 0, 0.72]),
      contactLocal: Object.freeze([0, SPAN_Y, 0.04]),
      exitLocal: Object.freeze([0, 0, 0.78]),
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

function buildSquarePineStoolGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const pineLight = 0xc59f6a;
  const pineMid = 0xa77d49;
  const pineDark = 0x7b5830;
  const ironMid = 0x555c63;
  const ironDark = 0x353a3f;

  // Chamfered 3-plank square pine seat (x: 3..28, z: 4..27, y: 26..28)
  for (let y = 26; y <= 28; y += 1) {
    const bevel = y === 28 ? 1 : 0;
    for (let z = 4 + bevel; z <= 27 - bevel; z += 1) {
      const seam = y === 28 && (z === 11 || z === 19);
      for (let x = 3 + bevel; x <= 28 - bevel; x += 1) {
        const isCorner = y === 28 && ((x <= 4 || x >= 27) && (z <= 5 || z >= 26));
        if (isCorner) continue;
        const fine = (hash3(x, y, z, 13) - 0.5) * 16;
        if (seam) {
          g.set(x, y, z, jitterHex(pineDark, fine * 0.5, fine * 0.4, fine * 0.3), 'timber');
        } else {
          const plankShift = (z < 11 ? 8 : (z > 19 ? -6 : 0));
          const n = hash3(x, 0, Math.floor(z / 2), 29);
          const base = n < 0.28 ? pineDark : (n < 0.72 ? pineMid : pineLight);
          g.set(x, y, z, jitterHex(base, fine + plankShift, (fine + plankShift) * 0.78, (fine + plankShift) * 0.5), 'timber');
        }
      }
    }
  }

  // Apron rails underneath seat (y: 22..25)
  for (let y = 22; y <= 25; y += 1) {
    for (let x = 6; x <= 25; x += 1) {
      for (const z of [7, 24]) {
        const fine = (hash3(x, y, z, 37) - 0.5) * 14;
        g.set(x, y, z, jitterHex(pineDark, fine, fine * 0.75, fine * 0.45), 'timber');
      }
    }
    for (let z = 7; z <= 24; z += 1) {
      for (const x of [6, 25]) {
        const fine = (hash3(x, y, z, 41) - 0.5) * 14;
        g.set(x, y, z, jitterHex(pineDark, fine, fine * 0.75, fine * 0.45), 'timber');
      }
    }
  }

  // 4 square chamfered legs (y: 0..25)
  const legCorners = [
    [5, 6],
    [24, 6],
    [5, 23],
    [24, 23],
  ];
  for (const [lx, lz] of legCorners) {
    for (let y = 0; y <= 25; y += 1) {
      for (let dz = 0; dz < 3; dz += 1) {
        for (let dx = 0; dx < 3; dx += 1) {
          const px = lx + dx;
          const pz = lz + dz;
          const fine = (hash3(px, y, pz, 53) - 0.5) * 16;
          // Forged iron corner L-strap near top of legs (y: 22..25)
          const isOuterCorner = (lx < 16 ? dx === 0 : dx === 2) || (lz < 16 ? dz === 0 : dz === 2);
          if (y >= 22 && y <= 24 && isOuterCorner) {
            g.set(px, y, pz, jitterHex(y === 23 ? ironMid : ironDark, fine * 0.7, fine * 0.7, fine * 0.7), 'iron');
          } else {
            const n = hash3(px, y, pz, 61);
            g.set(px, y, pz, jitterHex(n < 0.35 ? pineDark : pineMid, fine, fine * 0.75, fine * 0.5), 'timber');
          }
        }
      }
    }
  }

  // Iron nail heads on top seat corners over the legs
  for (const [nx, nz] of [[6, 7], [25, 7], [6, 24], [25, 24]]) {
    g.set(nx, 28, nz, ironDark, 'iron');
  }

  // Lower box stretcher rails (y: 7..8)
  for (let y = 7; y <= 8; y += 1) {
    for (let x = 7; x <= 24; x += 1) {
      for (const z of [7, 24]) {
        const fine = (hash3(x, y, z, 73) - 0.5) * 14;
        g.set(x, y, z, jitterHex(pineMid, fine, fine * 0.75, fine * 0.5), 'timber');
      }
    }
    for (let z = 8; z <= 23; z += 1) {
      for (const x of [6, 25]) {
        const fine = (hash3(x, y, z, 79) - 0.5) * 14;
        g.set(x, y, z, jitterHex(pineMid, fine, fine * 0.75, fine * 0.5), 'timber');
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

  const fullGrid = buildSquarePineStoolGrid();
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
  name: '简陋松木方矮凳',
  nameEn: 'Simple Pine Square Stool',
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
