/**
 * @file src/content/packs/culinary_tableware/common_everyday_staples/dish_univ_plain_wheat_loaf.js
 * COMMON-01 standalone everyday staple: Plain Wheat Loaf (家常麦面长包).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_plain_wheat_loaf';
export const VOXEL_SIZE = 0.008;

const GRID_W = 34;
const GRID_H = 18;
const GRID_D = 28;
const SUB_KIND = 'staple_bread';
const MATERIAL_KEYS = Object.freeze(['plaster', 'soil']);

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

function buildWheatLoafGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);

  const cx = 16.5;
  const cz = 13.5;
  const rxBase = 13.8;
  const rzBase = 7.4;
  const maxH = 10.6;

  // Color anchors: warm golden-brown crust (soil) + soft wheat crumb/belly (plaster)
  const crustDeep = 0x7c4b23;
  const crustGold = 0xa86b32;
  const crustAmber = 0xc98b44;
  const bellyTan = 0xd9a864;
  const crumbWarm = 0xe8c98e;
  const crumbLight = 0xf2e0b4;

  // 3 diagonal scoring slash centers along the loaf length
  const slashCenters = [-6.5, 0.0, 6.5];

  for (let y = 0; y <= 12; y += 1) {
    for (let z = 3; z <= GRID_D - 4; z += 1) {
      for (let x = 2; x <= GRID_W - 3; x += 1) {
        const dx = x - cx;
        const dz = z - cz;

        // Tapered pillow cross-section
        let profileScale;
        if (y === 0) {
          profileScale = 0.88;
        } else if (y === 1) {
          profileScale = 0.97;
        } else if (y === 2) {
          profileScale = 1.02;
        } else {
          const dt = (y - 2) / (maxH - 2);
          profileScale = Math.sqrt(Math.max(0, 1 - dt * dt * 0.97)) * 1.02;
        }

        const nx = dx / (rxBase * profileScale);
        const nz = dz / (rzBase * profileScale);
        const r = Math.hypot(nx, nz);
        if (r > 1.0) continue;

        // 3 diagonal baker's slashes across top crown
        let minSlashDist = 99;
        for (const sc of slashCenters) {
          const sd = Math.abs((dx - sc) + dz * 0.55);
          if (sd < minSlashDist) minSlashDist = sd;
        }
        const inSlashZone = Math.abs(dx) < 10.6 && Math.abs(dz) < 4.6;
        const isSlashGap = y >= 9 && inSlashZone && minSlashDist < 1.1;
        if (isSlashGap && y >= 10) continue;

        const isSlashCrumb = y >= 7 && inSlashZone && minSlashDist < 1.65;
        const isSlashEar = y >= 7 && inSlashZone && minSlashDist >= 1.65 && minSlashDist < 2.85;

        const n = hash3(x, y, z, 17);
        const fine = (hash3(x, y, z, 53) - 0.5) * 16;

        if (isSlashCrumb && y >= 8) {
          // Pale wheat inner crumb exposed in the diagonal split
          const base = n > 0.52 ? crumbLight : crumbWarm;
          g.set(x, y, z, jitterHex(base, fine * 0.65, fine * 0.6, fine * 0.45), 'plaster');
        } else if (y <= 2 && n > 0.35) {
          // Lighter golden-tan bottom side belly
          const base = y === 0 ? crustGold : bellyTan;
          g.set(x, y, z, jitterHex(base, fine * 0.7, fine * 0.6, fine * 0.5), y === 0 ? 'soil' : 'plaster');
        } else if (isSlashEar) {
          // Flared deeply browned crust lip along each slash
          const base = n > 0.5 ? crustGold : crustDeep;
          g.set(x, y, z, jitterHex(base, fine, fine * 0.75, fine * 0.5), 'soil');
        } else if (y >= 6 && n > 0.64) {
          // Light flour-brushed golden patches across the upper dome
          const base = n > 0.85 ? crumbWarm : bellyTan;
          g.set(x, y, z, jitterHex(base, fine * 0.65, fine * 0.55, fine * 0.45), 'plaster');
        } else {
          // Rich golden-amber baked crust
          const base = y >= 7
            ? (n > 0.55 ? crustDeep : crustGold)
            : (n > 0.48 ? crustAmber : crustGold);
          g.set(x, y, z, jitterHex(base, fine, fine * 0.75, fine * 0.5), 'soil');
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

  const fullGrid = buildWheatLoafGrid();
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
  name: '家常麦面长包',
  nameEn: 'Plain Wheat Loaf',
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
