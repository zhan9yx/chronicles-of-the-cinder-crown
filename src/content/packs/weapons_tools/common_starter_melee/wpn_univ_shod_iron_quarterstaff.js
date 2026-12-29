/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_shod_iron_quarterstaff.js
 * COMMON-03 standalone starter weapon: Iron-Shod Quarterstaff (包铁头护行长棍).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_shod_iron_quarterstaff';
export const VOXEL_SIZE = 0.008;

const GRID_W = 12;
const GRID_H = 244; // 244 * 0.008 = 1.952m (target 1.95m)
const GRID_D = 12;
const SPAN_Y_M = +(GRID_H * VOXEL_SIZE).toFixed(4);
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'fur']);
const PRIMARY_MAT = 'timber';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'staff', 'quarterstaff', 'two_hand']),
    mounts: Object.freeze(['grip.R', 'grip.L', 'surface']),
  }),
});

export const weaponMeta = Object.freeze({
  standardId: 'weapon.staff',
  weaponClass: 'staff',
  attackClass: 'staff',
  gripMode: 'two_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.036,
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
  castOrigin: Object.freeze([0, SPAN_Y_M, 0]),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z, seed = 29) {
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
    | clampByte((base & 255) + d * 0.85);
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

  const oakBase = 0x7c5332;
  const oakDark = 0x563820;
  const oakLight = 0x996b44;
  const ironBase = 0x5e646d;
  const ironDark = 0x3b4047;
  const ironEdge = 0x878f9b;
  const leatherBase = 0x4d3122;
  const leatherLight = 0x6b4631;

  for (let y = 0; y < GRID_H; y += 1) {
    const isBotFerrule = y <= 15;
    const isTopFerrule = y >= GRID_H - 17;
    const isKeeperBand = (y >= 80 && y <= 82) || (y >= 101 && y <= 103) || (y >= 125 && y <= 127) || (y >= 146 && y <= 148);
    const isIron = isBotFerrule || isTopFerrule || isKeeperBand;
    const isLeather = (y >= 83 && y <= 100) || (y >= 128 && y <= 145);

    let radius = 2.02;
    if (isBotFerrule) {
      radius = (y === 0) ? 1.85 : (y === 15 || y === 10) ? 2.55 : 2.35;
    } else if (isTopFerrule) {
      const topDist = GRID_H - 1 - y;
      radius = (topDist === 0) ? 1.65 : (topDist === 1 || topDist === 2) ? 2.15 : (topDist === 10 || topDist === 16) ? 2.58 : 2.38;
    } else if (isKeeperBand) {
      radius = 2.48;
    } else if (isLeather) {
      radius = 2.28;
    }

    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dist = Math.hypot(x - cx, z - cz);
        if (dist > radius) continue;

        const n = hash3(x, y, z, 37);
        const angle = Math.atan2(z - cz, x - cx);

        if (isIron) {
          const isRivet = (y === 6 || y === 13 || y === GRID_H - 6 || y === GRID_H - 13)
            && (Math.abs(Math.sin(angle * 2)) < 0.25) && dist > 1.8;
          const isRim = y === 15 || y === 10 || y === GRID_H - 17 || y === GRID_H - 11 || isKeeperBand;
          const base = isRivet ? ironEdge : (isRim ? (n > 0.45 ? ironEdge : ironBase) : (n > 0.65 ? ironBase : ironDark));
          const col = jitterHex(base, (n - 0.5) * 18);
          g.set(x, y, z, col, 'iron');
        } else if (isLeather) {
          // Cross-wrapped dark leather grip straps
          const spiral = Math.sin(y * 2.0 + angle * 1.5);
          const base = spiral > 0 ? leatherLight : leatherBase;
          const col = jitterHex(base, (n - 0.5) * 18 + spiral * 6);
          g.set(x, y, z, col, 'fur');
        } else {
          // Rich oiled oak vertical grain
          const grain = Math.sin(angle * 5.0 + Math.sin(y * 0.09) * 1.6) * 0.5 + 0.5;
          const base = grain > 0.7 ? oakLight : (grain < 0.26 ? oakDark : oakBase);
          const col = jitterHex(base, (n - 0.5) * 20);
          g.set(x, y, z, col, 'timber');
        }
      }
    }
  }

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
  name: '包铁头护行长棍',
  nameEn: 'Iron-Shod Quarterstaff',
  category: 'weapon_tool',
  subKind: 'staff',
  standardId: 'weapon.staff',
  weaponClass: 'staff',
  attackClass: 'staff',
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
  castOrigin: weaponMeta.castOrigin,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', 'staff', 'quarterstaff', 'two_hand']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
