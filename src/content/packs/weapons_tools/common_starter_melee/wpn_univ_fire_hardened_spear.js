/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_fire_hardened_spear.js
 * COMMON-03 standalone starter weapon: Fire-Hardened Wooden Spear (火烤削尖木矛).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_fire_hardened_spear';
export const VOXEL_SIZE = 0.008;

const GRID_W = 12;
const GRID_H = 238; // 238 * 0.008 = 1.904m (target 1.90m)
const GRID_D = 12;
const SPAN_Y_M = +(GRID_H * VOXEL_SIZE).toFixed(4);
const MATERIAL_KEYS = Object.freeze(['timber', 'soil', 'fabric']);
const PRIMARY_MAT = 'timber';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'spear', 'wooden_spear', 'two_hand']),
    mounts: Object.freeze(['grip.R', 'grip.L', 'surface']),
  }),
});

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'spear',
  attackClass: 'spear',
  gripMode: 'two_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.034,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.72, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  secondaryGripSocket: Object.freeze({
    parentBoneId: 'grip.L',
    position: Object.freeze([0, 1.08, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, SPAN_Y_M, 0]),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z, seed = 97) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(base, d) {
  return (clampByte(((base >>> 16) & 255) + d) << 16)
    | (clampByte(((base >>> 8) & 255) + d * 0.92) << 8)
    | clampByte((base & 255) + d * 0.80);
}

function initGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  g.materialKeys = [...MATERIAL_KEYS];
  g._matIndexByKey = new Map(MATERIAL_KEYS.map((k, i) => [k, i + 1]));
  return g;
}

function downsample2x(src) {
  const dw = Math.max(2, Math.ceil(src.dimX / 2));
  const dh = Math.max(2, Math.ceil(src.dimY / 2));
  const dd = Math.max(2, Math.ceil(src.dimZ / 2));
  const dst = initGrid(dw, dh, dd, src.voxelSizeMeters * 2);
  for (let y = 0; y < dh; y += 1) {
    for (let z = 0; z < dd; z += 1) {
      for (let x = 0; x < dw; x += 1) {
        let bestHex = 0;
        let bestMat = PRIMARY_MAT;
        let bestScore = -1;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const matId = (cell >>> 24) & 0xff;
              const mk = src.materialKeys[matId - 1] || PRIMARY_MAT;
              const score = (mk !== PRIMARY_MAT ? 3 : 1) + (dy === 0 ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                bestHex = cell & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestHex) dst.set(x, y, z, bestHex, bestMat);
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function buildWeaponGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  const cx = 5.5;
  const cz = 5.5;

  const saplingBase = 0x9b7649;
  const saplingDark = 0x6f4f2b;
  const saplingLight = 0xb8925e;
  const scorchBrown = 0x4f321c;
  const charDark = 0x261c16;
  const charAsh = 0x3b2d24;
  const cordBase = 0xc7b18a;
  const cordDark = 0x9e8863;

  for (let y = 0; y < GRID_H; y += 1) {
    // Organic subtle sapling nodes
    const nodeBump = (y === 48 || y === 112 || y === 164) ? 0.28 : 0;
    const isGrip = (y >= 82 && y <= 98) || (y >= 125 && y <= 141);
    const isTipCollar = y >= 186 && y <= 195;
    const isCord = isGrip || isTipCollar;
    const isTaper = y >= 196;

    let radius = 1.98 + nodeBump;
    if (y <= 2) radius = 1.55 + y * 0.2;
    else if (isCord) radius = 2.34;
    else if (isTaper) {
      const t = (y - 196) / (GRID_H - 1 - 196);
      // Shaved sharp cone tapering cleanly to a point
      radius = Math.max(0.55, 2.05 * (1 - t * 0.85));
    }

    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dist = Math.hypot(x - cx, z - cz);
        if (dist > radius) continue;

        const n = hash3(x, y, z, 107);
        const angle = Math.atan2(z - cz, x - cx);

        if (isCord) {
          const sp = Math.sin(y * 2.2 + angle * 1.4);
          g.set(x, y, z, jitterHex(sp > -0.1 ? cordBase : cordDark, (n - 0.5) * 20), 'fabric');
        } else if (isTaper) {
          // Char gradient: toasted amber-brown at base -> dark fire-hardened charcoal tip ('soil')
          const ct = (y - 196) / (GRID_H - 1 - 196);
          const charChance = ct * 1.35 + (n - 0.5) * 0.35;
          if (charChance > 0.55) {
            const base = ct > 0.72 ? (n > 0.7 ? charAsh : charDark) : (n > 0.5 ? scorchBrown : charDark);
            g.set(x, y, z, jitterHex(base, (n - 0.5) * 16), 'soil');
          } else {
            const base = n > 0.55 ? scorchBrown : saplingDark;
            g.set(x, y, z, jitterHex(base, (n - 0.5) * 18), 'timber');
          }
        } else {
          const grain = Math.sin(angle * 4.2 + Math.sin(y * 0.1) * 2.0) * 0.5 + 0.5;
          const base = nodeBump > 0 ? saplingDark : (grain > 0.7 ? saplingLight : (grain < 0.25 ? saplingDark : saplingBase));
          g.set(x, y, z, jitterHex(base, (n - 0.5) * 22), 'timber');
        }
      }
    }
  }

  // Ensure crisp charred point at top y = GRID_H - 1
  g.set(5, GRID_H - 1, 5, charDark, 'soil');
  g.set(6, GRID_H - 1, 5, charDark, 'soil');

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const ctx = typeof idOrOpts === 'object' && idOrOpts ? idOrOpts : (maybeOpts || {});
  let g = buildWeaponGrid();
  const lod = ctx?.lodLevel ?? ctx?.lod ?? 0;
  if (lod >= 1) g = downsample2x(g);
  return finish(id, g, ctx, {
    materialKeys: MATERIAL_KEYS,
    weaponMeta,
    dryShell: true,
    dryShellOnly: true,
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
  name: '火烤削尖木矛',
  nameEn: 'Fire-Hardened Wooden Spear',
  category: 'weapon_tool',
  subKind: 'spear',
  standardId: 'weapon.melee',
  weaponClass: 'spear',
  attackClass: 'spear',
  gripMode: 'two_hand',
  delivery: 'physical',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  weaponMeta,
  gripSocket: weaponMeta.gripSocket,
  secondaryGripSocket: weaponMeta.secondaryGripSocket,
  tipPoint: weaponMeta.tipPoint,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', 'spear', 'wooden_spear', 'two_hand']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
