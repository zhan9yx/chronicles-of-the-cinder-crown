/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/prop_univ_iron_shears_wool.js
 * COMMON-07 standalone workshop prop: Plain Iron Wool Shears (弹簧剪毛铁剪刀).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_iron_shears_wool';
export const VOXEL_SIZE = 0.00625;

const GRID_W = 50;
const GRID_H = 12;
const GRID_D = 22;
const MATERIAL_KEYS = Object.freeze(['iron', 'forged_metal']);
const PRIMARY_MAT = 'iron';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'workshop_prop', 'wool_shears']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z, seed = 139) {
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

function buildShearsGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  const cz = 10.5;

  const forgedDark = 0x3b414a;
  const forgedMid = 0x565e69;
  const bladeBase = 0x7e8793;
  const bladeEdge = 0xb8c1cd;

  // 1. Rear U-bow spring loop ('forged_metal') centered near x=10, opening toward +X
  const bowCX = 10.5;
  const bowR = 6.2;
  for (let a = 0; a < 160; a += 1) {
    const ang = (a / 160) * Math.PI + Math.PI * 0.5; // back semicircle
    const bx = Math.round(bowCX + Math.cos(ang) * bowR);
    const bz = Math.round(cz + Math.sin(ang) * bowR);
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.hypot(dx, dz) > 1.2) continue;
        const wx = bx + dx;
        const wz = bz + dz;
        if (!g.inBounds(wx, 0, wz)) continue;
        const n = hash3(wx, 0, wz, 149);
        for (let y = 0; y <= 2; y += 1) {
          g.set(wx, y, wz, jitterHex(y === 2 ? forgedMid : forgedDark, (n - 0.5) * 18), 'forged_metal');
        }
      }
    }
  }

  // 2. Twin tapered forged shanks running from bow arms (x=10..26) converging slightly
  for (let x = 10; x <= 26; x += 1) {
    const t = (x - 10) / 16;
    for (const side of [-1, 1]) {
      const sz = Math.round(cz + side * (6.2 - t * 2.1));
      for (let w = -1; w <= 1; w += 1) {
        const wz = sz + w;
        if (!g.inBounds(x, 0, wz)) continue;
        const n = hash3(x, 1, wz, 157);
        for (let y = 0; y <= 2; y += 1) {
          if (y === 2 && Math.abs(w) === 1) continue;
          g.set(x, y, wz, jitterHex(y === 2 ? forgedMid : forgedDark, (n - 0.5) * 18), 'forged_metal');
        }
      }
    }
  }

  // 3. Twin slightly splayed triangular beveled wool-shearing blades ('iron', x=26..47)
  for (let x = 26; x <= 47; x += 1) {
    const t = (x - 26) / 21; // 0 = base, 1 = sharp tip
    const bladeW = Math.max(0.8, 3.8 * (1 - t * 0.85));
    for (const side of [-1, 1]) {
      // Blades splay gently open apart toward +Z/-Z
      const outerZ = cz + side * (4.3 + t * 2.9);
      for (let w = 0; w <= Math.ceil(bladeW); w += 1) {
        const wz = Math.round(outerZ - side * w);
        if (!g.inBounds(x, 0, wz)) continue;
        const n = hash3(x, 0, wz, 163);
        const isSharpEdge = w >= bladeW - 1.2 || t > 0.86;
        const col = isSharpEdge ? bladeEdge : bladeBase;
        g.set(x, 0, wz, jitterHex(col, (n - 0.5) * 16), 'iron');
        if (!isSharpEdge) {
          g.set(x, 1, wz, jitterHex(bladeBase, (n - 0.5) * 16), 'iron');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildShearsGrid();
  const lod = Number(o.lodLevel ?? o.lod ?? 0);
  if (lod >= 1) g = downsample2x(g);
  return finish(ITEM_ID, g, o, {
    materialKeys: MATERIAL_KEYS,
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
  name: '弹簧剪毛铁剪刀',
  nameEn: 'Plain Iron Wool Shears',
  category: 'prop',
  subKind: 'workshop_prop',
  standardId: 'prop.small',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  canonicalMaterialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', 'workshop_prop', 'wool_shears']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
