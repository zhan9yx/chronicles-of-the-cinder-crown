/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_notched_practice_sword.js
 * COMMON-03 standalone starter melee weapon: Notched Wooden Practice Sword (缺口木制练剑).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_notched_practice_sword';
export const VOXEL_SIZE = 0.008;

const GRID_W = 28;
const GRID_H = 130;
const GRID_D = 10;
const HEIGHT_VOX = 128; // 128 * 0.008 = 1.024m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const GRIP_Y = +(17 * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'sword_1h';
const MATERIAL_KEYS = Object.freeze(['timber', 'fabric']);

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'sword_1h',
  attackClass: 'sword_1h',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.032,
  bladeThicknessMeters: 0.024, // 3 voxels thick at spine * 0.008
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

function buildPracticeSwordGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const woodDark = 0x5c3e24;
  const woodMid = 0x8c633b;
  const woodLight = 0xb88b5b;
  const woodEdge = 0xc9a374;
  const linenDark = 0x8c826e;
  const linenMid = 0xbdb199;

  const cx = 14;
  const cz = 5;

  // 1. Rounded wooden pommel (y = 0..6)
  for (let y = 0; y <= 6; y += 1) {
    const dy = (y - 3) / 3.2;
    const rx = 3.2 * Math.sqrt(Math.max(0.15, 1 - dy * dy * 0.72));
    const rz = 2.4 * Math.sqrt(Math.max(0.15, 1 - dy * dy * 0.72));
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        if (Math.hypot((x - cx) / rx, (z - cz) / rz) > 1.0) continue;
        const fine = (hash3(x, y, z, 11) - 0.5) * 16;
        g.set(x, y, z, jitterHex(y <= 2 ? woodDark : woodMid, fine, fine * 0.75, fine * 0.5), 'timber');
      }
    }
  }

  // 2. Linen-wrapped wooden grip (y = 7..27)
  for (let y = 7; y <= 27; y += 1) {
    for (let z = cz - 2; z <= cz + 2; z += 1) {
      for (let x = cx - 2; x <= cx + 2; x += 1) {
        if (Math.abs(x - cx) === 2 && Math.abs(z - cz) === 2) continue;
        const isWrap = (y + x) % 3 === 0;
        const fine = (hash3(x, y, z, 23) - 0.5) * 16;
        g.set(x, y, z, jitterHex(isWrap ? linenDark : linenMid, fine * 0.65, fine * 0.6, fine * 0.5), 'fabric');
      }
    }
  }

  // 3. Carved wooden crossguard (y = 28..33)
  for (let y = 28; y <= 33; y += 1) {
    const halfX = (y === 30 || y === 31) ? 10 : 9;
    const halfZ = 2;
    for (let z = cz - halfZ; z <= cz + halfZ; z += 1) {
      for (let x = cx - halfX; x <= cx + halfX; x += 1) {
        const fine = (hash3(x, y, z, 31) - 0.5) * 16;
        const isEdge = Math.abs(x - cx) >= halfX - 1;
        g.set(x, y, z, jitterHex(isEdge ? woodDark : woodMid, fine, fine * 0.75, fine * 0.5), 'timber');
      }
    }
  }

  // 4. Slim tapered notched wooden blade (y = 34..127, 3 voxels thick max in Z -> 0.024m)
  const notches = [
    { y: 58, side: 1, depth: 2 },
    { y: 79, side: -1, depth: 2 },
    { y: 98, side: 1, depth: 2 },
    { y: 111, side: -1, depth: 1 },
  ];

  for (let y = 34; y < HEIGHT_VOX; y += 1) {
    const t = (y - 34) / (HEIGHT_VOX - 35);
    let halfW;
    if (t < 0.78) {
      halfW = 3.2 - t * 0.7;
    } else {
      const tt = (t - 0.78) / 0.22;
      halfW = Math.max(0.5, 2.65 * (1 - tt));
    }

    for (let x = cx - 4; x <= cx + 4; x += 1) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      if (adx > halfW) continue;

      // Carve sparring edge notches
      let chipped = false;
      for (const nt of notches) {
        if (Math.abs(y - nt.y) <= 1 && dx * nt.side >= halfW - nt.depth + 0.1) {
          chipped = true;
          break;
        }
      }
      if (chipped) continue;

      const isEdge = adx >= halfW - 1.0;
      const zSpan = isEdge ? 0 : 1; // 1 voxel edge, 3 voxel spine (0.024m)
      for (let dz = -zSpan; dz <= zSpan; dz += 1) {
        const z = cz + dz;
        const n = hash3(x, y, z, 47);
        const fine = (hash3(x, y, z, 79) - 0.5) * 16;
        const isDullScuff = (n > 0.78);
        const base = isEdge
          ? (isDullScuff ? woodDark : woodEdge)
          : (dz === 0 ? woodMid : woodLight);
        g.set(x, y, z, jitterHex(base, fine, fine * 0.78, fine * 0.55), 'timber');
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

  const fullGrid = buildPracticeSwordGrid();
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
  name: '缺口木制练剑',
  nameEn: 'Notched Wooden Practice Sword',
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
