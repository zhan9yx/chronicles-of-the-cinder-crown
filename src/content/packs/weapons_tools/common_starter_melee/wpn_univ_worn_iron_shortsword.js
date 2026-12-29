/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_worn_iron_shortsword.js
 * COMMON-03 standalone starter melee weapon: Worn Chipped Iron Shortsword (卷刃生锈铁短剑).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_worn_iron_shortsword';
export const VOXEL_SIZE = 0.00625;

const GRID_W = 32;
const GRID_H = 158;
const GRID_D = 10;
const HEIGHT_VOX = 155; // 155 * 0.00625 = 0.96875m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const GRIP_Y = +(20 * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'sword_1h';
const MATERIAL_KEYS = Object.freeze(['iron', 'forged_metal', 'fur']);

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'sword_1h',
  attackClass: 'sword_1h',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.034,
  bladeThicknessMeters: 0.01875, // 3 voxels thick max * 0.00625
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

function buildWornShortswordGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['iron'];
  g._matIndexByKey = new Map([['iron', 1]]);

  const rustDark = 0x5c3624;
  const rustMid = 0x7d4c32;
  const ironDark = 0x454952;
  const ironMid = 0x626873;
  const steelDull = 0x7e8591;
  const steelEdge = 0x9aa2ad;
  const leatherDark = 0x3b2a1e;
  const leatherMid = 0x5c422f;

  const cx = 16;
  const cz = 5;

  // 1. Octagonal worn iron pommel (y = 0..7)
  for (let y = 0; y <= 7; y += 1) {
    const dy = (y - 3.5) / 4;
    const rx = 3.8 * Math.sqrt(Math.max(0.2, 1 - dy * dy * 0.65));
    const rz = 2.6 * Math.sqrt(Math.max(0.2, 1 - dy * dy * 0.65));
    for (let z = cz - 3; z <= cz + 3; z += 1) {
      for (let x = cx - 4; x <= cx + 4; x += 1) {
        if (Math.hypot((x - cx) / rx, (z - cz) / rz) > 1.0) continue;
        const fine = (hash3(x, y, z, 13) - 0.5) * 14;
        const rusty = hash3(x, y, z, 29) > 0.72;
        g.set(x, y, z, jitterHex(rusty ? rustDark : ironDark, fine, fine * 0.85, fine * 0.75), 'iron');
      }
    }
  }

  // 2. Worn ribbed leather grip (y = 8..31)
  for (let y = 8; y <= 31; y += 1) {
    const isRing = y === 19 || y === 20;
    for (let z = cz - 2; z <= cz + 2; z += 1) {
      for (let x = cx - 2; x <= cx + 2; x += 1) {
        if (Math.abs(x - cx) === 2 && Math.abs(z - cz) === 2) continue;
        const fine = (hash3(x, y, z, 37) - 0.5) * 14;
        if (isRing) {
          g.set(x, y, z, jitterHex(ironMid, fine * 0.6, fine * 0.6, fine * 0.6), 'iron');
        } else {
          const seam = y % 3 === 0;
          g.set(x, y, z, jitterHex(seam ? leatherDark : leatherMid, fine * 0.75, fine * 0.6, fine * 0.45), 'fur');
        }
      }
    }
  }

  // 3. Slightly worn straight iron crossguard (y = 32..37)
  for (let y = 32; y <= 37; y += 1) {
    const halfX = (y === 34 || y === 35) ? 13 : 11;
    const halfZ = (y >= 33 && y <= 36) ? 2 : 1;
    for (let z = cz - halfZ; z <= cz + halfZ; z += 1) {
      for (let x = cx - halfX; x <= cx + halfX; x += 1) {
        const fine = (hash3(x, y, z, 43) - 0.5) * 14;
        const rusty = hash3(x, y, z, 59) > 0.68;
        g.set(x, y, z, jitterHex(rusty ? rustMid : ironMid, fine, fine * 0.85, fine * 0.7), 'iron');
      }
    }
  }

  // 4. Slim chipped & oxidized iron shortsword blade (y = 38..154, max 3 voxels thick = 0.01875m)
  const chips = [
    { y: 66, side: 1, depth: 2 },
    { y: 92, side: -1, depth: 2 },
    { y: 118, side: 1, depth: 2 },
    { y: 136, side: -1, depth: 1 },
  ];

  for (let y = 38; y < HEIGHT_VOX; y += 1) {
    const t = (y - 38) / (HEIGHT_VOX - 39);
    let halfW;
    if (t < 0.76) {
      halfW = 4.2 - t * 0.8;
    } else {
      const tt = (t - 0.76) / 0.24;
      halfW = Math.max(0.5, 3.6 * (1 - tt));
    }

    for (let x = cx - 5; x <= cx + 5; x += 1) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      if (adx > halfW) continue;

      let chipped = false;
      for (const c of chips) {
        if (Math.abs(y - c.y) <= 1 && dx * c.side >= halfW - c.depth + 0.15) {
          chipped = true;
          break;
        }
      }
      if (chipped) continue;

      const isEdge = adx >= halfW - 1.1;
      const isFuller = adx < 0.8 && t < 0.68;
      const zSpan = isEdge ? 0 : 1; // 1 voxel edge, 3 voxel core (0.01875m)

      for (let dz = -zSpan; dz <= zSpan; dz += 1) {
        const z = cz + dz;
        const n = hash3(x, y, z, 67);
        const fine = (hash3(x, y, z, 97) - 0.5) * 14;
        const hasRust = n > 0.76 || (y < 52 && n > 0.55);

        if (hasRust) {
          const base = n > 0.88 ? rustDark : rustMid;
          g.set(x, y, z, jitterHex(base, fine * 0.85, fine * 0.65, fine * 0.5), 'iron');
        } else if (isFuller) {
          g.set(x, y, z, jitterHex(ironDark, fine * 0.6, fine * 0.6, fine * 0.6), 'iron');
        } else {
          const base = isEdge ? steelEdge : steelDull;
          g.set(x, y, z, jitterHex(base, fine * 0.65, fine * 0.65, fine * 0.65), 'forged_metal');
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

  const fullGrid = buildWornShortswordGrid();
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
  name: '卷刃生锈铁短剑',
  nameEn: 'Worn Chipped Iron Shortsword',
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
