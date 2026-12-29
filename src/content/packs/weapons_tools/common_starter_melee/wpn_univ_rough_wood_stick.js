/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_rough_wood_stick.js
 * COMMON-03 standalone starter melee weapon: Rough Wooden Stick (粗剥木棍短棒).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_rough_wood_stick';
export const VOXEL_SIZE = 0.008;

const GRID_W = 14;
const GRID_H = 124;
const GRID_D = 14;
const HEIGHT_VOX = 121; // 121 * 0.008 = 0.968m
const SPAN_Y = +(HEIGHT_VOX * VOXEL_SIZE).toFixed(4);
const GRIP_Y = +(18 * VOXEL_SIZE).toFixed(4);
const SUB_KIND = 'club';
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain']);

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'sword_1h',
  attackClass: 'sword_1h',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.032,
  bladeThicknessMeters: 0.024,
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

function buildRoughStickGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const barkDark = 0x4b3522;
  const barkMid = 0x6b4b2f;
  const barkWarm = 0x87603b;
  const peeledWood = 0xb89060;
  const rawEnd = 0xc9a878;

  for (let y = 0; y < HEIGHT_VOX; y += 1) {
    const t = y / (HEIGHT_VOX - 1);
    // Natural slight organic bend along shaft
    const cx = 6.5 + Math.sin(t * Math.PI * 1.65) * 0.95;
    const cz = 6.5 + Math.cos(t * Math.PI * 1.25 - 0.5) * 0.65;
    // Slight taper from thick base handle up to rugged distal tip
    const baseR = 2.05 - t * 0.35 + Math.sin(t * Math.PI * 5.0) * 0.14;

    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const ridge = (hash3(x, Math.floor(y / 3), z, 13) - 0.5) * 0.32;
        if (r > baseR + ridge) continue;

        const isCutEnd = y === 0 || y >= HEIGHT_VOX - 2;
        const n = hash3(x, y, z, 29);
        const fine = (hash3(x, y, z, 71) - 0.5) * 18;
        const peeledPatch = y >= 10 && y <= 34 && n > 0.52;

        if (isCutEnd) {
          g.set(x, y, z, jitterHex(rawEnd, fine * 0.8, fine * 0.7, fine * 0.55), 'endgrain');
        } else if (peeledPatch) {
          g.set(x, y, z, jitterHex(peeledWood, fine * 0.7, fine * 0.6, fine * 0.45), 'timber');
        } else {
          const base = n < 0.30 ? barkDark : (n < 0.74 ? barkMid : barkWarm);
          g.set(x, y, z, jitterHex(base, fine, fine * 0.76, fine * 0.52), 'timber');
        }
      }
    }
  }

  // Three pruned branch knot stubs sticking naturally off the stick
  const knots = [
    { y: 42, dx: 2, dz: 0, len: 2 },
    { y: 74, dx: -2, dz: 1, len: 2 },
    { y: 98, dx: 1, dz: -2, len: 2 },
  ];
  for (const k of knots) {
    const t = k.y / (HEIGHT_VOX - 1);
    const cx = Math.round(6.5 + Math.sin(t * Math.PI * 1.65) * 0.95);
    const cz = Math.round(6.5 + Math.cos(t * Math.PI * 1.25 - 0.5) * 0.65);
    for (let s = 1; s <= k.len; s += 1) {
      const kx = cx + Math.round(k.dx * (s * 0.65));
      const ky = k.y + (s - 1);
      const kz = cz + Math.round(k.dz * (s * 0.65));
      if (!g.inBounds(kx, ky, kz)) continue;
      const isTip = s === k.len;
      g.set(kx, ky, kz, jitterHex(isTip ? rawEnd : barkDark, (s - 1) * 6, (s - 1) * 4, 0), isTip ? 'endgrain' : 'timber');
      if (g.inBounds(kx, ky - 1, kz) && s === 1) {
        g.set(kx, ky - 1, kz, jitterHex(barkMid, -4, -3, -2), 'timber');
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

  const fullGrid = buildRoughStickGrid();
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
  name: '粗剥木棍短棒',
  nameEn: 'Rough Wooden Stick',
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
