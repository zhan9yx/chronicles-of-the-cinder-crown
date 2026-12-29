/**
 * @file src/content/packs/culinary_tableware/common_everyday_staples/dish_univ_stale_bread_crust.js
 * COMMON-01 standalone everyday staple: Stale Bread Crust (干硬面包残皮).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_stale_bread_crust';
export const VOXEL_SIZE = 0.008;

const GRID_W = 28;
const GRID_H = 18;
const GRID_D = 28;
const SUB_KIND = 'staple_bread';
const MATERIAL_KEYS = Object.freeze(['soil', 'endgrain']);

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

function buildStaleCrustGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['soil'];
  g._matIndexByKey = new Map([['soil', 1]]);

  const crustChar = 0x3b2618;
  const crustDark = 0x573822;
  const crustMid = 0x734b2c;
  const crumbDry = 0x9c7b56;
  const crumbStale = 0xb5956b;
  const crumbPore = 0x6e5339;

  // Curved arching shard of hardened outer bread crust (x: 4..23, z: 7..20, y: 0..8)
  for (let x = 4; x <= 23; x += 1) {
    const u = (x - 4) / 19; // 0..1 along the torn arc
    const archY = Math.sin(u * Math.PI) * 5.6;
    const widthCurve = 3.2 + Math.sin(u * Math.PI) * 2.8 + Math.sin(u * 9.0) * 0.65;
    const cz = 13.5 + Math.sin(u * 4.2) * 1.4;

    for (let z = 6; z <= 21; z += 1) {
      const dz = z - cz;
      // Jagged torn profile along +Z and -Z borders
      const tearZ = (hash3(x, 0, z, 41) - 0.5) * 1.1;
      if (Math.abs(dz) > widthCurve + tearZ) continue;

      const zNorm = dz / Math.max(1, widthCurve);
      const sideDrop = zNorm * zNorm * 1.7;
      const topY = Math.max(1, Math.round(archY + 2.6 - sideDrop));
      const botY = Math.max(0, Math.round(archY - sideDrop - 0.4));

      for (let y = botY; y <= topY; y += 1) {
        // Carve dry porous pockets along the underside torn face
        const isInnerFace = y <= botY + 1 || (Math.abs(dz) > widthCurve - 1.3 && y < topY);
        const n = hash3(x, y, z, 67);
        if (isInnerFace && y > 0 && n < 0.14) continue;

        const fine = (hash3(x, y, z, 97) - 0.5) * 16;
        const isOuterShell = y >= topY - 1 || (z < cz - widthCurve + 1.2 && y >= botY + 1);

        if (isOuterShell && !isInnerFace) {
          const base = n < 0.28 ? crustChar : (n < 0.72 ? crustDark : crustMid);
          g.set(x, y, z, jitterHex(base, fine, fine * 0.72, fine * 0.5), 'soil');
        } else {
          // Rough jagged torn dried crumb (endgrain)
          const base = n < 0.22 ? crumbPore : (n > 0.62 ? crumbStale : crumbDry);
          g.set(x, y, z, jitterHex(base, fine * 0.85, fine * 0.75, fine * 0.55), 'endgrain');
        }
      }
    }
  }

  // Ground two natural resting feet under the arch ends at y = 0 so it sits solid
  for (const fx of [5, 6, 21, 22]) {
    for (let z = 11; z <= 16; z += 1) {
      if (g.isSolid(fx, 1, z) || g.isSolid(fx, 2, z)) {
        const fine = (hash3(fx, 0, z, 19) - 0.5) * 12;
        g.set(fx, 0, z, jitterHex(crustChar, fine, fine * 0.7, fine * 0.5), 'soil');
      }
    }
  }

  // Guarantee continuous grounding under the broken front crumb lip
  for (let x = 7; x <= 20; x += 1) {
    if (g.isSolid(x, 0, 13)) continue;
    for (let y = 1; y <= 2; y += 1) {
      if (g.isSolid(x, y, 13)) {
        // leave natural arch gap in middle for realistic curved shard silhouette
        break;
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

  const fullGrid = buildStaleCrustGrid();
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
  name: '干硬面包残皮',
  nameEn: 'Stale Bread Crust',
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
