/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_gnarled_oak_cudgel.js
 * COMMON-03 standalone starter melee weapon: Gnarled Oak Cudgel (节疤橡木短棒).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_gnarled_oak_cudgel';
export const VOXEL_SIZE = 0.008;

const GRID_W = 18;
const GRID_H = 92;
const GRID_D = 18;
const HEIGHT_VOX = 90; // 90 * 0.008 = 0.720m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const GRIP_Y = +(16 * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'club';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain', 'fur']);

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'hammer_1h',
  attackClass: 'hammer_1h',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.036,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, GRIP_Y, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, SPAN_Y, 0]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', SUB_KIND, 'weapon.melee']),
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
        if (chosenHex) dg.set(dx, dy, dz, chosenHex, chosenMat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
}

function buildOakCudgelGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const oakDark = 0x3b2818;
  const oakMid = 0x5d3e24;
  const oakWarm = 0x7c5432;
  const endGrainLight = 0xb68d5e;
  const hideDark = 0x4a3425;
  const hideMid = 0x6e4f38;

  const cx = 8.5;
  const cz = 8.5;

  for (let y = 0; y < HEIGHT_VOX; y += 1) {
    let rad;
    if (y <= 4) {
      // Flared butt knob so hand cannot slip
      rad = 3.2 - (y * 0.18);
    } else if (y <= 28) {
      // Comfortable wrapped handle shaft
      rad = 2.15 + Math.max(0, (y - 22) * 0.08);
    } else if (y <= 52) {
      // Tapering neck swelling toward heavy oak head
      const t = (y - 28) / 24;
      rad = 2.55 + t * t * 2.55;
    } else if (y <= 82) {
      // Heavy bulbous gnarled oak striking head
      const t = (y - 52) / 30;
      rad = 5.1 + Math.sin(t * Math.PI) * 1.15;
    } else {
      // Rounded battered crown top
      const t = (y - 82) / 7;
      rad = Math.max(1.8, 5.1 * Math.sqrt(Math.max(0, 1 - t * t * 0.92)));
    }

    const bendX = cx + Math.sin(y * 0.075) * 0.4;
    const bendZ = cz + Math.cos(y * 0.06) * 0.35;

    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dx = x - bendX;
        const dz = z - bendZ;
        const ang = Math.atan2(dz, dx);
        const knotLobe = y >= 50 && y <= 84
          ? (Math.sin(ang * 5 + y * 0.18) * 0.65 + Math.cos(ang * 3 - y * 0.25) * 0.55)
          : 0;
        const r = Math.hypot(dx, dz);
        if (r > rad + knotLobe) continue;

        const n = hash3(x, y, z, 37);
        const fine = (hash3(x, y, z, 83) - 0.5) * 18;
        const isLeatherGrip = y >= 6 && y <= 26 && r >= rad - 0.85;
        const isEnd = y === 0 || y >= HEIGHT_VOX - 2;

        if (isEnd) {
          g.set(x, y, z, jitterHex(endGrainLight, fine * 0.75, fine * 0.65, fine * 0.5), 'endgrain');
        } else if (isLeatherGrip) {
          const isWrapSeam = ((y + Math.floor((ang + Math.PI) * 1.8)) % 3) === 0;
          g.set(x, y, z, jitterHex(isWrapSeam ? hideDark : hideMid, fine * 0.7, fine * 0.55, fine * 0.4), 'fur');
        } else {
          const base = n < 0.30 ? oakDark : (n < 0.72 ? oakMid : oakWarm);
          g.set(x, y, z, jitterHex(base, fine, fine * 0.75, fine * 0.5), 'timber');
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

  const fullGrid = buildOakCudgelGrid();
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
  packId: 'pack_weapons_common_starter_melee',
  name: '节疤橡木短棒',
  nameEn: 'Gnarled Oak Cudgel',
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
  tipPoint: weaponMeta.tipPoint,
  weaponMeta,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', SUB_KIND, 'weapon.melee']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
