/**
 * @file src/content/packs/culinary_tableware/common_everyday_staples/dish_univ_oats_hard_biscuit.js
 * COMMON-01 standalone everyday staple: Dry Oat Hardtack Biscuit (行旅燕麦硬饼).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_oats_hard_biscuit';
export const VOXEL_SIZE = 0.008;

const GRID_W = 30;
const GRID_H = 18;
const GRID_D = 28;
const SUB_KIND = 'staple_bread';
const MATERIAL_KEYS = Object.freeze(['thatch', 'plaster']);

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

function buildOatBiscuitGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['thatch'];
  g._matIndexByKey = new Map([['thatch', 1]]);

  const oatDark = 0x8f6b3d;
  const oatMid = 0xb58d53;
  const oatBright = 0xcfa96c;
  const bakeFace = 0xdfc28e;
  const bakePale = 0xecd8ad;
  const pinholeDark = 0x70512a;

  // 1. Flat bottom hardtack biscuit lying grounded at y = 0..2 (octagonal chamfered square)
  const b1x = 12.5;
  const b1z = 13.5;
  for (let y = 0; y <= 2; y += 1) {
    for (let z = 6; z <= 21; z += 1) {
      for (let x = 5; x <= 20; x += 1) {
        const ax = Math.abs(x - b1x);
        const az = Math.abs(z - b1z);
        if (ax > 6.2 || az > 6.2 || (ax + az) > 10.2) continue;

        const isTop = y === 2;
        const isEdge = ax > 5.0 || az > 5.0 || (ax + az) > 9.0;
        const isPin = isTop && Math.abs(ax - Math.round(ax)) < 0.6 && ((Math.round(x) - 7) % 3 === 0) && ((Math.round(z) - 8) % 3 === 0) && ax < 4.5 && az < 4.5;
        const n = hash3(x, y, z, 37);
        const fine = (hash3(x, y, z, 79) - 0.5) * 16;

        if (isPin) {
          g.set(x, y, z, jitterHex(pinholeDark, fine * 0.5, fine * 0.45, fine * 0.35), 'thatch');
        } else if (isTop && !isEdge && n > 0.38) {
          g.set(x, y, z, jitterHex(n > 0.72 ? bakePale : bakeFace, fine * 0.65, fine * 0.6, fine * 0.45), 'plaster');
        } else {
          const base = y === 0 ? oatDark : (n > 0.56 ? oatBright : (n < 0.25 ? oatDark : oatMid));
          g.set(x, y, z, jitterHex(base, fine, fine * 0.8, fine * 0.55), 'thatch');
        }
      }
    }
  }

  // 2. Second hardtack biscuit leaning diagonally against the first, firmly contacting at both ground (y=0) and upper rim (y=2..3)
  const tilt = 0.58; // radians (~33 degrees)
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const pivotX = 21.5;
  const pivotY = 0.5;
  const b2z = 14.2;

  for (let u = -6; u <= 6; u += 0.5) {
    for (let v = -6; v <= 6; v += 0.5) {
      const au = Math.abs(u);
      const av = Math.abs(v);
      if (au > 5.8 || av > 5.8 || (au + av) > 9.5) continue;

      for (let w = -1; w <= 1; w += 0.5) {
        // Rotate (u + 5.8) upward/left from pivot so lower edge rests at y=0 and upper rests on biscuit 1
        const s = 5.8 - u;
        const wx = Math.round(pivotX - s * cosT + w * sinT);
        const wy = Math.round(pivotY + s * sinT + w * cosT);
        const wz = Math.round(b2z + v);
        if (wy < 0 || wy >= GRID_H || wx < 0 || wx >= GRID_W || wz < 0 || wz >= GRID_D) continue;

        const isFace = w >= 0.5;
        const isEdge = au > 4.6 || av > 4.6 || (au + av) > 8.4;
        const isPin = isFace && !isEdge && (Math.round(u + 6) % 3 === 1) && (Math.round(v + 6) % 3 === 1) && Math.abs(u - Math.round(u)) < 0.2 && Math.abs(v - Math.round(v)) < 0.2;
        const n = hash3(wx, wy, wz, 59);
        const fine = (hash3(wx, wy, wz, 89) - 0.5) * 16;

        if (isPin) {
          g.set(wx, wy, wz, jitterHex(pinholeDark, fine * 0.5, fine * 0.45, fine * 0.35), 'thatch');
        } else if (isFace && !isEdge && n > 0.34) {
          g.set(wx, wy, wz, jitterHex(n > 0.72 ? bakePale : bakeFace, fine * 0.65, fine * 0.6, fine * 0.45), 'plaster');
        } else {
          const base = n > 0.56 ? oatBright : (n < 0.26 ? oatDark : oatMid);
          g.set(wx, wy, wz, jitterHex(base, fine, fine * 0.8, fine * 0.55), 'thatch');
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

  const fullGrid = buildOatBiscuitGrid();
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
  name: '行旅燕麦硬饼',
  nameEn: 'Dry Oat Hardtack Biscuit',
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
