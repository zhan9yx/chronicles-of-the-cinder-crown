/**
 * @file src/content/packs/culinary_tableware/common_everyday_staples/dish_univ_rye_bread_heel.js
 * COMMON-01 standalone everyday staple: Rye Bread Heel (切剩黑麦包头).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_rye_bread_heel';
export const VOXEL_SIZE = 0.008;

const GRID_W = 28;
const GRID_H = 18;
const GRID_D = 28;
const SUB_KIND = 'staple_bread';
const MATERIAL_KEYS = Object.freeze(['soil', 'plaster']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['dish_tableware', 'common_everyday', SUB_KIND]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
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

        if (chosenHex) {
          dg.set(dx, dy, dz, chosenHex, chosenMat);
        }
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
}

function buildRyeHeelGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['soil'];
  g._matIndexByKey = new Map([['soil', 1]]);

  const cutX = 9;
  const cz = 13.5;
  const rxTail = 11.4;
  const rzBase = 8.8;
  const maxH = 10.6;

  const crustDark = 0x322015;
  const crustMid = 0x4b3120;
  const crustWarm = 0x63412b;
  const crumbDark = 0x876c4e;
  const crumbMid = 0xa98d68;
  const crumbLight = 0xc9af88;
  const flourDust = 0xd9cbb2;

  for (let x = cutX; x <= cutX + 12; x += 1) {
    const dx = x - cutX; // 0 at vertical knife-cut face
    for (let y = 0; y <= 11; y += 1) {
      for (let z = 4; z <= 23; z += 1) {
        const dz = z - cz;

        // Rounded loaf cross-section tapering toward the rounded tail end (+X)
        let profileScale;
        if (y === 0) {
          profileScale = 0.90;
        } else if (y === 1) {
          profileScale = 0.98;
        } else if (y === 2) {
          profileScale = 1.02;
        } else {
          const dt = (y - 2) / (maxH - 2);
          profileScale = Math.sqrt(Math.max(0, 1 - dt * dt * 0.98)) * 1.02;
        }

        const nx = dx / (rxTail * profileScale);
        const nz = dz / (rzBase * profileScale);
        const r = Math.hypot(nx, nz);
        if (r > 1.0) continue;

        const isCutFace = x === cutX;
        const isOuterCrust = !isCutFace && (r > 0.78 || y === 0 || x >= cutX + 10);
        const n = hash3(x, y, z, 23);
        const fine = (hash3(x, y, z, 61) - 0.5) * 16;

        if (isCutFace) {
          // Flat vertical knife-cut face showing speckled porous rye crumb framed by thin crust rim
          if (r > 0.86 || y === 0) {
            g.set(x, y, z, jitterHex(n > 0.5 ? crustMid : crustDark, fine, fine * 0.7, fine * 0.5), 'soil');
          } else {
            // Crumb air-hole speckling
            const pore = hash3(x, y * 3, z * 3, 101);
            const base = pore < 0.16 ? crumbDark : (n > 0.62 ? crumbLight : crumbMid);
            g.set(x, y, z, jitterHex(base, fine * 0.75, fine * 0.65, fine * 0.5), 'plaster');
          }
        } else if (isOuterCrust && y >= 7 && r < 0.92 && n > 0.78) {
          // Light flour dusting on the rounded rye heel crown
          g.set(x, y, z, jitterHex(flourDust, fine * 0.5 - 6, fine * 0.5 - 6, fine * 0.45 - 5), 'plaster');
        } else if (isOuterCrust) {
          const base = y === 0 ? crustDark : (n < 0.34 ? crustDark : (n < 0.76 ? crustMid : crustWarm));
          g.set(x, y, z, jitterHex(base, fine, fine * 0.72, fine * 0.52), 'soil');
        } else {
          const base = n > 0.5 ? crumbMid : crumbDark;
          g.set(x, y, z, jitterHex(base, fine * 0.7, fine * 0.6, fine * 0.45), 'plaster');
        }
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

  const fullGrid = buildRyeHeelGrid();
  const targetGrid = isLod1 ? downsampleGrid2x(fullGrid, MATERIAL_KEYS[0]) : fullGrid;
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  return finish(id, targetGrid, finishCtx, {
    category: 'dish_tableware',
    subKind: SUB_KIND,
    everydayStarterTier: 'common_everyday',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    dryShell: true,
    dryShellOnly: true,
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
  packId: 'pack_culinary_common_everyday_staples',
  name: '切剩黑麦包头',
  nameEn: 'Rye Bread Heel',
  category: 'dish_tableware',
  subKind: SUB_KIND,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['dish_tableware', 'common_everyday', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
