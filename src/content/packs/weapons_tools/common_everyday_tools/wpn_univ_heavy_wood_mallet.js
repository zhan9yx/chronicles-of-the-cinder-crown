/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/wpn_univ_heavy_wood_mallet.js
 * COMMON-07 standalone starter tool: Carved Wooden Mallet (硬木方头敲锤).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_heavy_wood_mallet';
export const VOXEL_SIZE = 0.00625;

const GRID_W = 28;
const GRID_H = 54; // 54 * 0.00625 = 0.3375m (target 0.34m, range [0.3162, 0.3638])
const GRID_D = 18;
const SPAN_Y_M = +(GRID_H * VOXEL_SIZE).toFixed(4);
const MATERIAL_KEYS = Object.freeze(['timber', 'endgrain']);
const PRIMARY_MAT = 'timber';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'tool_craft', 'mallet']),
    mounts: Object.freeze(['grip.R', 'surface']),
  }),
});

export const weaponMeta = Object.freeze({
  standardId: 'weapon.tool',
  weaponClass: 'tool_craft',
  attackClass: 'tool_craft',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.032,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.09, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, SPAN_Y_M, 0]),
  toolActionPoint: Object.freeze([0.075, 0.27, 0]),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z, seed = 13) {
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
        let bestHex = 0, bestMat = PRIMARY_MAT, bestScore = -1;
        for (let dy = 0; dy < 2; dy += 1) {
          for (let dz = 0; dz < 2; dz += 1) {
            for (let dx = 0; dx < 2; dx += 1) {
              const sx = x * 2 + dx, sy = y * 2 + dy, sz = z * 2 + dz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const mk = src.materialKeys[((cell >>> 24) & 0xff) - 1] || PRIMARY_MAT;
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

function buildMalletGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  const cx = 13.5;
  const cz = 8.5;

  const handleBase = 0xb8905c;
  const handleDark = 0x8f693e;
  const headBase = 0x9b6d3f;
  const headDark = 0x734d2a;
  const endRingLight = 0x8a5f37;
  const endRingDark = 0x5c3c20;

  // 1. Turned hardwood handle (y = 0..53) with flared pommel swell
  for (let y = 0; y < GRID_H; y += 1) {
    let rx = 2.15;
    let rz = 2.55;
    if (y === 0) { rx = 2.1; rz = 2.4; }
    else if (y <= 5) { rx = 2.65 - Math.abs(y - 2.5) * 0.14; rz = 3.05 - Math.abs(y - 2.5) * 0.14; }
    else if (y >= 34) { rx = 2.35; rz = 2.95; }

    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const nx = (x - cx) / rx;
        const nz = (z - cz) / rz;
        if (nx * nx + nz * nz > 1.0) continue;
        const n = hash3(x, y, z, 23);
        const isTenonTop = y >= 51;
        const isEnd = y === 0 || isTenonTop;
        if (isEnd) {
          const dist = Math.hypot(x - cx, z - cz);
          const ring = Math.sin(dist * 4.5) > 0 ? endRingLight : endRingDark;
          g.set(x, y, z, jitterHex(ring, (n - 0.5) * 18), 'endgrain');
        } else {
          const grain = Math.sin((x - cx) * 2.0 + Math.sin(y * 0.14) * 1.4) * 0.5 + 0.5;
          g.set(x, y, z, jitterHex(grain > 0.55 ? handleBase : handleDark, (n - 0.5) * 20), 'timber');
        }
      }
    }
  }

  // 2. Trapezoidal joiner's mallet head (y = 35..50) with angled endgrain striking faces
  for (let y = 35; y <= 50; y += 1) {
    const ty = (y - 35) / 15; // 0 = bottom, 1 = top
    const halfX = 9.5 + ty * 2.3; // angled outward cheeks
    const halfZ = 5.4 + ty * 0.8;
    const isTopBot = y === 35 || y === 50;
    for (let z = 0; z < GRID_D; z += 1) {
      const dz = Math.abs(z - cz);
      if (dz > halfZ) continue;
      for (let x = 0; x < GRID_W; x += 1) {
        const dx = Math.abs(x - cx);
        if (dx > halfX) continue;
        // Bevel outer edges for crisp crafted joinery
        if (isTopBot && (dx > halfX - 1.1 || dz > halfZ - 1.1)) continue;
        if (dz > halfZ - 1.1 && dx > halfX - 1.2) continue;

        const n = hash3(x, y, z, 37);
        const isStrikeFace = dx >= halfX - 1.85;
        if (isStrikeFace) {
          const r = Math.hypot(y - 42.5, z - cz);
          const ring = Math.sin(r * 2.6 + n * 0.6) > 0 ? endRingLight : endRingDark;
          g.set(x, y, z, jitterHex(ring, (n - 0.5) * 22), 'endgrain');
        } else {
          const grain = Math.sin(y * 1.4 + Math.cos(x * 0.35) * 1.2) * 0.5 + 0.5;
          g.set(x, y, z, jitterHex(grain > 0.45 ? headBase : headDark, (n - 0.5) * 20), 'timber');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildMalletGrid();
  const lod = Number(o.lodLevel ?? o.lod ?? 0);
  if (lod >= 1) g = downsample2x(g);
  return finish(ITEM_ID, g, o, {
    materialKeys: MATERIAL_KEYS,
    weaponMeta,
    dryShell: true,
    dryShellOnly: true,
  });
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, maybeCtx = {}) {
  if (typeof idOrOpts === 'object' && idOrOpts) return buildVisual(idOrOpts);
  const opts = maybeOpts && typeof maybeOpts === 'object' ? { ...maybeCtx, ...maybeOpts } : (maybeCtx || {});
  return buildVisual(opts);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_weapons_common_everyday_tools',
  name: '硬木方头敲锤',
  nameEn: 'Carved Wooden Mallet',
  category: 'weapon_tool',
  subKind: 'tool_craft',
  standardId: 'weapon.tool',
  weaponClass: 'tool_craft',
  attackClass: 'tool_craft',
  gripMode: 'one_hand',
  delivery: 'physical',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  canonicalMaterialKeys: MATERIAL_KEYS,
  atomicSpec,
  weaponMeta,
  gripSocket: weaponMeta.gripSocket,
  tipPoint: weaponMeta.tipPoint,
  toolActionPoint: weaponMeta.toolActionPoint,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', 'tool_craft', 'mallet']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
