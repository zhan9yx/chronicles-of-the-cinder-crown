/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_rustic_boar_spear.js
 * COMMON-03 standalone starter weapon: Rustic Leaf-Point Spear (粗铁叶尖短矛).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_rustic_boar_spear';
export const VOXEL_SIZE = 0.008;

const GRID_W = 20;
const GRID_H = 256; // 256 * 0.008 = 2.048m (max dimY=256; inside [1.6, 2.4])
const GRID_D = 12;
const SPAN_Y_M = +(GRID_H * VOXEL_SIZE).toFixed(4);
const MATERIAL_KEYS = Object.freeze(['forged_metal', 'timber', 'fur']);
const PRIMARY_MAT = 'timber';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'spear', 'boar_spear', 'two_hand']),
    mounts: Object.freeze(['grip.R', 'grip.L', 'surface']),
  }),
});

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'spear',
  attackClass: 'spear',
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
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z, seed = 47) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(base, d) {
  return (clampByte(((base >>> 16) & 255) + d) << 16)
    | (clampByte(((base >>> 8) & 255) + d * 0.94) << 8)
    | clampByte((base & 255) + d * 0.88);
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
  const cx = 9.5;
  const cz = 5.5;

  const woodBase = 0x8f6640;
  const woodDark = 0x67462a;
  const woodLight = 0xaa7f54;
  const leatherBase = 0x523424;
  const leatherLight = 0x714b35;
  const steelBase = 0x7b838e;
  const steelDark = 0x4b525b;
  const steelEdge = 0xb5bec9;

  // 1. Shaft (y = 0..204)
  for (let y = 0; y <= 204; y += 1) {
    const isGrip = (y >= 84 && y <= 102) || (y >= 126 && y <= 144);
    const isCollarWrap = y >= 194 && y <= 201;
    const isButtMetal = y <= 5;
    let r = 2.02;
    if (y === 0) r = 1.65;
    else if (isButtMetal) r = 2.22;
    else if (isGrip || isCollarWrap) r = 2.34;

    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dist = Math.hypot(x - cx, z - cz);
        if (dist > r) continue;
        const n = hash3(x, y, z, 53);
        const angle = Math.atan2(z - cz, x - cx);
        if (isButtMetal) {
          g.set(x, y, z, jitterHex(y === 5 ? steelEdge : steelDark, (n - 0.5) * 16), 'forged_metal');
        } else if (isGrip || isCollarWrap) {
          const sp = Math.sin(y * 2.1 + angle * 1.6);
          g.set(x, y, z, jitterHex(sp > 0 ? leatherLight : leatherBase, (n - 0.5) * 18), 'fur');
        } else {
          const grain = Math.sin(angle * 4.5 + Math.sin(y * 0.08) * 1.5) * 0.5 + 0.5;
          const base = grain > 0.7 ? woodLight : (grain < 0.25 ? woodDark : woodBase);
          g.set(x, y, z, jitterHex(base, (n - 0.5) * 20), 'timber');
        }
      }
    }
  }

  // 2. Socket + Flared Neck (y = 202..217)
  for (let y = 202; y <= 217; y += 1) {
    const t = (y - 202) / 15;
    const r = 2.45 - Math.sin(t * Math.PI) * 0.45 + (y >= 214 ? 0.35 : 0);
    for (let z = 0; z < GRID_D; z += 1) {
      for (let x = 0; x < GRID_W; x += 1) {
        const dist = Math.hypot(x - cx, z - cz);
        if (dist > r) continue;
        const n = hash3(x, y, z, 61);
        const isRing = y === 202 || y === 207 || y === 214;
        g.set(x, y, z, jitterHex(isRing ? steelEdge : steelDark, (n - 0.5) * 16), 'forged_metal');
      }
    }
  }

  // 3. Boar-stopper winged cross-lugs (y = 216..221)
  for (let x = 2; x <= 17; x += 1) {
    const dx = Math.abs(x - cx);
    const cy = 218.5 + (dx > 5 ? (dx - 5) * 0.35 : 0);
    const halfH = dx > 6.5 ? 0.85 : 1.35;
    const halfZ = dx > 6 ? 0.8 : 1.3;
    for (let y = Math.floor(cy - halfH); y <= Math.ceil(cy + halfH); y += 1) {
      for (let z = Math.floor(cz - halfZ); z <= Math.ceil(cz + halfZ); z += 1) {
        if (!g.inBounds(x, y, z)) continue;
        const n = hash3(x, y, z, 73);
        const col = dx > 6 ? steelEdge : (dx > 3.5 ? steelBase : steelDark);
        g.set(x, y, z, jitterHex(col, (n - 0.5) * 16), 'forged_metal');
      }
    }
  }

  // 4. Broad double-edged leaf blade with raised central midrib (y = 219..255)
  for (let y = 219; y <= 255; y += 1) {
    const t = (y - 219) / 36; // 0 = base, 1 = needle tip
    const halfW = t < 0.25
      ? 2.2 + (t / 0.25) * 3.1
      : 5.3 * Math.pow(1 - (t - 0.25) / 0.75, 1.15);
    const hw = Math.max(0.55, halfW);
    for (let z = 3; z <= 8; z += 1) {
      const dz = Math.abs(z - cz);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
        const dx = Math.abs(x - cx);
        if (dx > hw) continue;
        const edgeFrac = dx / hw;
        const maxDZ = edgeFrac < 0.25 ? (t > 0.88 ? 0.6 : 1.8) : (edgeFrac < 0.6 ? 1.15 : 0.55);
        if (dz > maxDZ) continue;
        if (!g.inBounds(x, y, z)) continue;
        const n = hash3(x, y, z, 89);
        const isEdge = edgeFrac > 0.72 || y >= 251;
        const isMidrib = dx < 1.1 && dz >= 1.1;
        const col = isEdge ? steelEdge : (isMidrib ? steelBase : steelDark);
        g.set(x, y, z, jitterHex(col, (n - 0.5) * 16), 'forged_metal');
      }
    }
  }

  // Sharp single-voxel tip cap at y=255
  g.set(9, 255, 5, steelEdge, 'forged_metal');
  g.set(10, 255, 5, steelEdge, 'forged_metal');
  g.set(9, 255, 6, steelEdge, 'forged_metal');
  g.set(10, 255, 6, steelEdge, 'forged_metal');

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
  name: '粗铁叶尖短矛',
  nameEn: 'Rustic Leaf-Point Spear',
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
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', 'spear', 'boar_spear', 'two_hand']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
