/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_tavern_long_bench.js
 * COMMON-09 standalone humble furnishing: Worn Tavern Long Bench (酒馆厚板长坐凳).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_tavern_long_bench';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 116;
const GRID_H = 32;
const GRID_D = 32;
const HEIGHT_VOX = 30; // 30 * 0.015625 = 0.46875m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'seating';
const MATERIAL_KEYS = Object.freeze(['timber', 'iron']);

export const furnishingMeta = Object.freeze({
  role: 'bench',
  seatY: SPAN_Y,
  supportsClutter: false,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_front_left',
      approachLocal: Object.freeze([-0.48, 0, 0.74]),
      contactLocal: Object.freeze([-0.48, SPAN_Y, 0.05]),
      exitLocal: Object.freeze([-0.48, 0, 0.80]),
    }),
    Object.freeze({
      id: 'sock_front_center',
      approachLocal: Object.freeze([0, 0, 0.74]),
      contactLocal: Object.freeze([0, SPAN_Y, 0.05]),
      exitLocal: Object.freeze([0, 0, 0.80]),
    }),
    Object.freeze({
      id: 'sock_front_right',
      approachLocal: Object.freeze([0.48, 0, 0.74]),
      contactLocal: Object.freeze([0.48, SPAN_Y, 0.05]),
      exitLocal: Object.freeze([0.48, 0, 0.80]),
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

function buildTavernLongBenchGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const oakLight = 0x8f6239;
  const oakMid = 0x6e4827;
  const oakDark = 0x4c311a;
  const ironMid = 0x565d64;
  const ironDark = 0x34393e;

  // Heavy 3-plank tavern seat (x: 2..113 = 112 vox = 1.75m, z: 3..28 = 26 vox = 0.406m, y: 26..29)
  for (let y = 26; y <= 29; y += 1) {
    for (let z = 3; z <= 28; z += 1) {
      const seam = y === 29 && (z === 11 || z === 20);
      if (seam) continue;
      for (let x = 2; x <= 113; x += 1) {
        const fine = (hash3(x, y, z, 19) - 0.5) * 16;
        const n = hash3(Math.floor(x / 4), 0, z, 31);
        const plankShift = z < 11 ? 7 : (z > 20 ? -6 : 0);
        const base = n < 0.3 ? oakDark : (n < 0.72 ? oakMid : oakLight);
        g.set(x, y, z, jitterHex(base, fine + plankShift, (fine + plankShift) * 0.74, (fine + plankShift) * 0.48), 'timber');
      }
    }
  }

  // Notched apron skirts along front & back under seat (y: 22..25)
  for (let y = 22; y <= 25; y += 1) {
    for (let x = 10; x <= 105; x += 1) {
      const notch = y === 22 && ((x % 16 >= 5 && x % 16 <= 10));
      if (notch) continue;
      for (const z of [6, 25]) {
        const fine = (hash3(x, y, z, 41) - 0.5) * 14;
        g.set(x, y, z, jitterHex(oakDark, fine, fine * 0.72, fine * 0.48), 'timber');
      }
    }
  }

  // 3 stout mortised leg trestles (left, center, right)
  for (const tx of [14, 57, 100]) {
    // Trestle base runner foot (y: 0..3, z: 4..27)
    for (let y = 0; y <= 3; y += 1) {
      const trim = y === 3 ? 1 : 0;
      for (let z = 4 + trim; z <= 27 - trim; z += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const px = tx + dx;
          const fine = (hash3(px, y, z, 53) - 0.5) * 14;
          g.set(px, y, z, jitterHex(oakDark, fine, fine * 0.7, fine * 0.45), 'timber');
        }
      }
    }
    // Twin vertical mortised posts per trestle (y: 4..25)
    for (const pz of [7, 22]) {
      for (let y = 4; y <= 25; y += 1) {
        for (let dz = 0; dz <= 2; dz += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            const px = tx + dx;
            const fine = (hash3(px, y, pz + dz, 61) - 0.5) * 16;
            g.set(px, y, pz + dz, jitterHex(oakMid, fine, fine * 0.75, fine * 0.5), 'timber');
          }
        }
      }
    }
    // Crossbar under seat spanning posts
    for (let y = 21; y <= 25; y += 1) {
      for (let z = 6; z <= 25; z += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          g.set(tx + dx, y, z, oakDark, 'timber');
        }
      }
    }
  }

  // Lower footrest stretcher rail connecting all 3 trestles (y: 7..10, z: 14..17)
  for (let x = 11; x <= 104; x += 1) {
    for (let y = 7; y <= 10; y += 1) {
      for (let z = 14; z <= 17; z += 1) {
        const fine = (hash3(x, y, z, 71) - 0.5) * 14;
        g.set(x, y, z, jitterHex(oakMid, fine, fine * 0.75, fine * 0.5), 'timber');
      }
    }
  }

  // Riveted iron corner cleats & tie-bolts along seat edges and trestle bases
  for (const ix of [6, 14, 57, 100, 109]) {
    for (const iz of [3, 28]) {
      for (let y = 26; y <= 29; y += 1) {
        g.set(ix, y, iz, y === 27 ? ironMid : ironDark, 'iron');
      }
    }
  }
  for (const tx of [14, 57, 100]) {
    for (const iz of [6, 25]) {
      g.set(tx, 8, iz - (iz < 15 ? 0 : 0), ironDark, 'iron');
      g.set(tx - 2, 23, iz, ironMid, 'iron');
      g.set(tx + 2, 23, iz, ironMid, 'iron');
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = (idOrOpts && typeof idOrOpts === 'object') ? idOrOpts : maybeOpts;
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const fullGrid = buildTavernLongBenchGrid();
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
  name: '酒馆厚板长坐凳',
  nameEn: 'Worn Tavern Long Bench',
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
