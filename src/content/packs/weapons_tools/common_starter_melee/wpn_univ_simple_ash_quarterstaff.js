/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_simple_ash_quarterstaff.js
 * COMMON-03 standalone starter weapon: Simple Ash Quarterstaff (白蜡木素面长棍).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_simple_ash_quarterstaff';
export const VOXEL_SIZE = 0.008;

const GRID_W = 12;
const GRID_H = 231; // 231 * 0.008 = 1.848m (target 1.85m)
const GRID_D = 12;
const SPAN_Y_M = +(GRID_H * VOXEL_SIZE).toFixed(4);
const MATERIAL_KEYS = Object.freeze(['timber', 'fabric', 'endgrain']);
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

function hash3(x, y, z, seed = 11) {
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
    | clampByte((base & 255) + d * 0.78);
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

  const ashBase = 0xb99464;
  const ashDark = 0x8f6b41;
  const ashLight = 0xd2b384;
  const linenBase = 0xcbbca0;
  const linenDark = 0xa69476;
  const endRingLight = 0xc4a474;
  const endRingDark = 0x765531;

  for (let y = 0; y < GRID_H; y += 1) {
    const t = y / (GRID_H - 1);
    const isBottomCap = y <= 2;
    const isTopCap = y >= GRID_H - 3;
    const isWrapLo = y >= 82 && y <= 98;
    const isWrapHi = y >= 126 && y <= 142;
    const isWrap = isWrapLo || isWrapHi;

    // Gentle hand-turned barrel swell near mid-shaft; diameter stays <= 0.040m (5 vox)
    let radius = 2.0 + Math.sin(t * Math.PI) * 0.28;
    if (isWrap) radius = 2.38;
    if (y === 0 || y === GRID_H - 1) radius = 1.75;
    else if (y === 1 || y === GRID_H - 2) radius = 2.0;

    // Subtle decorative turned groove rings framing the linen grip zones
    if (y === 80 || y === 100 || y === 124 || y === 144) radius = 1.78;

    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dist = Math.hypot(x - cx, z - cz);
        if (dist > radius) continue;

        const n = hash3(x, y, z, 23);
        const angle = Math.atan2(z - cz, x - cx);

        if (isBottomCap || isTopCap) {
          // Concentric growth-ring endgrain on exposed shaft ends
          const ring = Math.sin(dist * 5.2 + n * 0.7) > 0 ? endRingLight : endRingDark;
          const col = jitterHex(ring, (n - 0.5) * 20 + (y === 0 ? -12 : 0));
          g.set(x, y, z, col, 'endgrain');
        } else if (isWrap) {
          // Spiral-wound raw linen grip wrap with seam variation
          const spiral = Math.sin(y * 1.9 + angle * 1.6);
          const isEdge = y === 82 || y === 98 || y === 126 || y === 142;
          const base = isEdge ? linenDark : (spiral > -0.15 ? linenBase : linenDark);
          const col = jitterHex(base, (n - 0.5) * 22 + spiral * 7);
          g.set(x, y, z, col, 'fabric');
        } else {
          // Vertical straight-grained ash timber with occasional small knot
          const grain = Math.sin(angle * 4.5 + Math.sin(y * 0.08) * 1.8) * 0.5 + 0.5;
          const knot = Math.hypot(angle - 0.9, (y - 168) * 0.14) < 0.55 || Math.hypot(angle + 1.4, (y - 46) * 0.14) < 0.5;
          const base = knot ? ashDark : (grain > 0.72 ? ashLight : (grain < 0.25 ? ashDark : ashBase));
          const col = jitterHex(base, (n - 0.5) * 20 + (y === 80 || y === 100 || y === 124 || y === 144 ? -14 : 0));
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
  name: '白蜡木素面长棍',
  nameEn: 'Simple Ash Quarterstaff',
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
