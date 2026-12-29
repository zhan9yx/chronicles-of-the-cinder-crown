/**
 * @file src/content/packs/culinary_tableware/common_everyday_staples/dish_univ_black_rye_loaf.js
 * COMMON-01 standalone everyday staple: Black Rye Loaf (黑麦粗面圆包).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_black_rye_loaf';
export const VOXEL_SIZE = 0.008;

const GRID_W = 30;
const GRID_H = 18;
const GRID_D = 30;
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

function buildLoafGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['soil'];
  g._matIndexByKey = new Map([['soil', 1]]);

  const cx = 14.5;
  const cz = 14.5;
  const rxBase = 10.6;
  const rzBase = 10.2;
  const maxH = 11.4;

  // Color anchors
  const crustDark = 0x2f1e14;
  const crustMid = 0x452d1d;
  const crustWarm = 0x5c3c26;
  const crustAsh = 0x6e513b;
  const crumbDark = 0x8f7354;
  const crumbMid = 0xb59873;
  const flourDust = 0xddd0b8;

  for (let y = 0; y <= 13; y += 1) {
    for (let z = 2; z <= GRID_D - 3; z += 1) {
      for (let x = 2; x <= GRID_W - 3; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const angle = Math.atan2(dz, dx);
        const rimWobble = 0.045 * Math.sin(angle * 5 + 0.4) + 0.03 * Math.cos(angle * 3 - 0.8);

        // Slightly tucked flat hearth-baked foot at y = 0, swelling outward around y = 2..3
        const t = y / maxH;
        if (t > 1.04) continue;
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

        const nx = dx / (rxBase * profileScale * (1 + rimWobble));
        const nz = dz / (rzBase * profileScale * (1 + rimWobble));
        const r = Math.hypot(nx, nz);
        if (r > 1.0) continue;

        // Subtle artisanal dome bumpiness
        const domeNoise = (hash3(x, y, z, 11) - 0.5) * 0.10;
        if (y >= 8 && r > 0.92 + domeNoise) continue;

        // Cross-shaped baker's score carved into the upper dome (y >= 7)
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const crossDist = Math.min(ax, az);
        const inCrossLength = Math.max(ax, az) <= 6.8;
        const isScoreTrench = y >= 9 && inCrossLength && crossDist <= 1.25 && y >= 10 - (crossDist * 0.4);
        if (isScoreTrench && y >= 11) continue;

        const isScoreFloor = y >= 7 && inCrossLength && crossDist <= 1.8 && r < 0.72;
        const isScoreEar = y >= 8 && inCrossLength && crossDist > 1.3 && crossDist <= 2.7 && r < 0.76;

        const n = hash3(x, y, z, 29);
        const fine = (hash3(x, y, z, 73) - 0.5) * 16;

        if (isScoreFloor && (y >= 9 || isScoreTrench)) {
          // Pale rye crumb exposed inside the cross slash
          const base = n > 0.58 ? crumbMid : (n < 0.22 ? crumbDark : 0xa38562);
          const hex = jitterHex(base, fine, fine * 0.85, fine * 0.7);
          g.set(x, y, z, hex, 'plaster');
        } else if (y >= 7 && r < 0.82 && !isScoreEar && n > 0.74) {
          // Light flour dusting patches across upper shoulders
          const hex = jitterHex(flourDust, fine * 0.6 - 8, fine * 0.6 - 8, fine * 0.5 - 6);
          g.set(x, y, z, hex, 'plaster');
        } else if (isScoreEar && n > 0.45) {
          // Warm roasted ear ridge beside the score
          const hex = jitterHex(crustWarm, fine, fine * 0.7, fine * 0.5);
          g.set(x, y, z, hex, 'soil');
        } else {
          // Rugged dark rye crust
          let base;
          if (y === 0 || (y <= 2 && n < 0.48)) {
            base = crustDark;
          } else if (n < 0.34) {
            base = crustDark;
          } else if (n < 0.72) {
            base = crustMid;
          } else if (n < 0.90) {
            base = crustWarm;
          } else {
            base = crustAsh;
          }
          const hex = jitterHex(base, fine, fine * 0.72, fine * 0.55);
          g.set(x, y, z, hex, 'soil');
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

  const fullGrid = buildLoafGrid();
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
  name: '黑麦粗面圆包',
  nameEn: 'Black Rye Loaf',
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
