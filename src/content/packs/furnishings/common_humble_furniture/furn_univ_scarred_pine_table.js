/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_scarred_pine_table.js
 * COMMON-09 standalone humble furnishing: Scarred Pine Table (刻痕旧松木方桌).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_scarred_pine_table';
export const VOXEL_SIZE = 0.015625;

const GRID_W = 90;
const GRID_H = 50;
const GRID_D = 60;
const HEIGHT_VOX = 48; // 48 * 0.015625 = 0.750m
const SPAN_X = +(86 * VOXEL_SIZE).toFixed(4); // 1.3438m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4); // 0.75m
const SPAN_Z = +(56 * VOXEL_SIZE).toFixed(4); // 0.875m
const SUB_KIND = 'table';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain']);

export const furnishingMeta = Object.freeze({
  role: 'table',
  surfaceTopY: SPAN_Y,
  supportsClutter: true,
  supportRects: Object.freeze([
    Object.freeze({
      x: 0,
      z: 0,
      hx: +(SPAN_X * 0.42).toFixed(3),
      hz: +(SPAN_Z * 0.42).toFixed(3),
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_front',
      approachLocal: Object.freeze([0, 0, 0.92]),
      contactLocal: Object.freeze([0, SPAN_Y, 0.34]),
      exitLocal: Object.freeze([0, 0, 0.98]),
    }),
    Object.freeze({
      id: 'sock_back',
      approachLocal: Object.freeze([0, 0, -0.92]),
      contactLocal: Object.freeze([0, SPAN_Y, -0.34]),
      exitLocal: Object.freeze([0, 0, -0.98]),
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

function buildScarredPineTableGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const pineLight = 0xc39c65;
  const pineMid = 0xa27946;
  const pineDark = 0x76542e;
  const scarDark = 0x4c341b;
  const endLight = 0xcba878;
  const endDark = 0x8e663b;

  // 5-plank breadboard-end pine tabletop (x: 2..87 = 86 vox, z: 2..57 = 56 vox, y: 45..47)
  const plankSeams = new Set([13, 24, 35, 46]);
  for (let y = 45; y <= 47; y += 1) {
    for (let z = 2; z <= 57; z += 1) {
      for (let x = 2; x <= 87; x += 1) {
        const isBreadboardEnd = x <= 6 || x >= 83;
        const fine = (hash3(x, y, z, 13) - 0.5) * 16;

        if (isBreadboardEnd) {
          const isOuterEnd = x === 2 || x === 87;
          g.set(
            x,
            y,
            z,
            jitterHex(isOuterEnd ? endLight : endDark, fine * 0.7, fine * 0.6, fine * 0.4),
            'endgrain'
          );
          continue;
        }

        const isSeam = plankSeams.has(z);
        const mugDist = Math.hypot(x - 62, z - 20);
        const isMugRing = Math.abs(mugDist - 4.2) < 0.6;
        const isKnifeScar = (
          (x >= 24 && x <= 38 && Math.abs(z - (16 + Math.floor((x - 24) * 0.2))) < 0.8) ||
          (x >= 46 && x <= 55 && Math.abs(z - 41) < 0.7)
        );
        const isBevelNick = (
          (z === 57 && (x === 31 || x === 32 || x === 69)) ||
          (z === 2 && (x === 44 || x === 45))
        );
        if (y === 47 && (isSeam || isMugRing || isKnifeScar || isBevelNick)) {
          continue; // physically recessed 1-voxel groove / wear nick
        }
        if (y === 46 && (isSeam || isMugRing || isKnifeScar || isBevelNick)) {
          g.set(x, y, z, jitterHex(scarDark, fine * 0.5, fine * 0.4, fine * 0.3), 'timber');
          continue;
        }

        const plankId = Math.floor((z - 2) / 11);
        const plankShift = (plankId % 2 === 0 ? 6 : -6);
        const n = hash3(Math.floor(x / 4), 0, z, 29);
        const base = n < 0.26 ? pineDark : (n < 0.72 ? pineMid : pineLight);
        g.set(x, y, z, jitterHex(base, fine + plankShift, (fine + plankShift) * 0.76, (fine + plankShift) * 0.5), 'timber');
      }
    }
  }

  // Recessed apron frame under tabletop (y: 38..44)
  for (let y = 38; y <= 44; y += 1) {
    for (let x = 9; x <= 80; x += 1) {
      for (const z of [9, 50]) {
        const fine = (hash3(x, y, z, 37) - 0.5) * 14;
        g.set(x, y, z, jitterHex(pineDark, fine, fine * 0.75, fine * 0.45), 'timber');
      }
    }
    for (let z = 9; z <= 50; z += 1) {
      for (const x of [9, 80]) {
        const fine = (hash3(x, y, z, 43) - 0.5) * 14;
        g.set(x, y, z, jitterHex(pineDark, fine, fine * 0.75, fine * 0.45), 'timber');
      }
    }
  }

  // 4 chamfered post legs (y: 0..44)
  const legs = [
    [7, 7],
    [78, 7],
    [7, 48],
    [78, 48],
  ];
  for (const [lx, lz] of legs) {
    for (let y = 0; y <= 44; y += 1) {
      for (let dz = 0; dz < 5; dz += 1) {
        for (let dx = 0; dx < 5; dx += 1) {
          // Chamfer outer corners on the lower leg shaft
          if (y < 36 && (dx === 0 || dx === 4) && (dz === 0 || dz === 4)) continue;
          const px = lx + dx;
          const pz = lz + dz;
          const fine = (hash3(px, y, pz, 59) - 0.5) * 16;
          if (y === 0) {
            g.set(px, y, pz, jitterHex(endDark, fine * 0.6, fine * 0.5, fine * 0.35), 'endgrain');
          } else {
            const n = hash3(px, y, pz, 67);
            g.set(px, y, pz, jitterHex(n < 0.32 ? pineDark : pineMid, fine, fine * 0.75, fine * 0.5), 'timber');
          }
        }
      }
    }
  }

  // H-stretcher rails (y: 11..13)
  for (let y = 11; y <= 13; y += 1) {
    for (let z = 11; z <= 48; z += 1) {
      for (const lx of [8, 79]) {
        for (let dx = 0; dx <= 2; dx += 1) {
          const fine = (hash3(lx + dx, y, z, 79) - 0.5) * 14;
          g.set(lx + dx, y, z, jitterHex(pineDark, fine, fine * 0.74, fine * 0.48), 'timber');
        }
      }
    }
    for (let x = 10; x <= 79; x += 1) {
      for (let z = 28; z <= 31; z += 1) {
        const fine = (hash3(x, y, z, 83) - 0.5) * 14;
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

  const fullGrid = buildScarredPineTableGrid();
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
  name: '刻痕旧松木方桌',
  nameEn: 'Scarred Pine Table',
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
