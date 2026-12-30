/**
 * @file src/content/packs/weapons_tools/common_starter_ranged_shields/wpn_univ_plain_ash_flatbow.js
 * COMMON-04 standalone starter bow: Plain Ash Flatbow.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_plain_ash_flatbow';
export const VOXEL_SIZE = 0.008;

const GRID_W = 14;
const GRID_H = 175;
const GRID_D = 38;
const HEIGHT_VOX = 173; // 173 * 0.008 = 1.384m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'bow';
const MATERIAL_KEYS = Object.freeze(['timber', 'fabric']);

export const weaponMeta = Object.freeze({
  standardId: 'weapon.ranged',
  weaponClass: 'bow',
  attackClass: 'bow',
  gripMode: 'bow',
  delivery: 'physical',
  gripDiameterMeters: 0.032,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.L',
    position: Object.freeze([0, +(SPAN_Y * 0.5).toFixed(4), 0.05]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  secondaryGripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, +(SPAN_Y * 0.5).toFixed(4), -0.14]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  launchOrigin: Object.freeze([0, +(SPAN_Y * 0.52).toFixed(4), 0.07]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', SUB_KIND, 'weapon.ranged']),
    mounts: Object.freeze(['hand_l', 'surface']),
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

function drawLine3D(g, x0, y0, z0, x1, y1, z1, hexFn, matKey) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) {
      g.set(x, y, z, hexFn(x, y, z, i), matKey);
    }
  }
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
              const score = (matKey !== primaryKey ? 3 : 1) + oy;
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

function buildPlainAshFlatbowGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const ashLight = 0xcbb189;
  const ashMid = 0xb3956b;
  const ashDark = 0x8a6d48;
  const riserDark = 0x6f5333;
  const stringLight = 0xe2d8c2;
  const stringDark = 0xbda98a;

  const cx = 6.5;
  const midY = (HEIGHT_VOX - 1) * 0.5;
  let lowerNock = null;
  let upperNock = null;

  for (let y = 0; y < HEIGHT_VOX; y += 1) {
    const u = (y - midY) / midY;
    const au = Math.abs(u);

    // Clean symmetrical flatbow D-curve forward (+Z)
    const cz = 32.0 - 25.0 * Math.pow(au, 1.95);

    // Distinct flatbow profile: narrow deep handle riser, wide flat tapered limbs
    const isRiser = au < 0.095;
    let halfX;
    let halfZ;
    if (isRiser) {
      halfX = 1.6;
      halfZ = 2.4;
    } else if (au < 0.22) {
      // Fadeout flare from narrow riser to broad flat limb
      const ft = (au - 0.095) / 0.125;
      halfX = 1.6 + ft * 1.9;
      halfZ = 2.4 - ft * 1.2;
    } else {
      const lt = (au - 0.22) / 0.78;
      halfX = Math.max(0.8, 3.5 - lt * 2.6);
      halfZ = Math.max(0.85, 1.25 - lt * 0.35);
    }

    const xMin = Math.floor(cx - halfX);
    const xMax = Math.ceil(cx + halfX);
    const zMin = Math.floor(cz - halfZ);
    const zMax = Math.ceil(cz + halfZ);

    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = xMin; x <= xMax; x += 1) {
        if (x < 0 || x >= GRID_W || z < 0 || z >= GRID_D) continue;
        const fine = (hash3(x, y, z, 29) - 0.5) * 14;
        const grain = Math.sin(x * 1.3 + y * 0.08) * 6;
        if (isRiser) {
          const groove = y % 4 === 0;
          g.set(x, y, z, jitterHex(groove ? riserDark : ashDark, fine, fine * 0.85, fine * 0.65), 'timber');
        } else {
          const edge = Math.abs(x - cx) >= halfX - 0.75;
          const base = edge ? ashDark : (z >= cz ? ashLight : ashMid);
          g.set(x, y, z, jitterHex(base, fine + grain, (fine + grain) * 0.88, (fine + grain) * 0.7), 'timber');
        }
      }
    }

    if (y === 3) {
      lowerNock = [Math.round(cx), y, Math.max(1, Math.round(cz - 1))];
    }
    if (y === HEIGHT_VOX - 4) {
      upperNock = [Math.round(cx), y, Math.max(1, Math.round(cz - 1))];
    }
  }

  // Taut 26-connected linen bowstring
  if (lowerNock && upperNock) {
    drawLine3D(
      g,
      lowerNock[0], lowerNock[1], lowerNock[2],
      upperNock[0], upperNock[1], upperNock[2],
      (x, y, z, i) => jitterHex(i % 2 === 0 ? stringLight : stringDark, (hash3(x, y, z, 83) - 0.5) * 10, (hash3(x, y, z, 84) - 0.5) * 10, (hash3(x, y, z, 85) - 0.5) * 8),
      'fabric'
    );
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = (idOrOpts && typeof idOrOpts === 'object') ? idOrOpts : maybeOpts;
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const fullGrid = buildPlainAshFlatbowGrid();
  const targetGrid = isLod1 ? downsampleGrid2x(fullGrid, MATERIAL_KEYS[0]) : fullGrid;
  if (typeof ctx?.inspectGrid === 'function') ctx.inspectGrid(targetGrid);
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  return finish(id, targetGrid, finishCtx, {
    category: 'weapon_tool',
    subKind: SUB_KIND,
    everydayStarterTier: 'common_everyday',
    voxelSizeMeters: targetGrid.voxelSizeMeters,
    dryShell: true,
    dryShellOnly: true,
    standardId: weaponMeta.standardId,
    weaponClass: weaponMeta.weaponClass,
    attackClass: weaponMeta.attackClass,
    gripMode: weaponMeta.gripMode,
    delivery: weaponMeta.delivery,
    weaponMeta,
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
  packId: 'pack_weapons_common_starter_ranged_shields',
  name: '素面灰木平臂弓',
  nameEn: 'Plain Ash Flatbow',
  category: 'weapon_tool',
  subKind: SUB_KIND,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  standardId: weaponMeta.standardId,
  weaponClass: weaponMeta.weaponClass,
  attackClass: weaponMeta.attackClass,
  gripMode: weaponMeta.gripMode,
  delivery: weaponMeta.delivery,
  gripSocket: weaponMeta.gripSocket,
  secondaryGripSocket: weaponMeta.secondaryGripSocket,
  launchOrigin: weaponMeta.launchOrigin,
  weaponMeta,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', SUB_KIND, 'weapon.ranged']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
