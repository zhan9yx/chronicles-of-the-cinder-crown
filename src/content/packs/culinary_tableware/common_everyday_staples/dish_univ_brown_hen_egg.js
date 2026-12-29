/**
 * @file src/content/packs/culinary_tableware/common_everyday_staples/dish_univ_brown_hen_egg.js
 * COMMON-01 Slice 3: 单枚褐壳鸡蛋 (Single Brown Egg)
 * Micro-voxel resolution VS = 0.008m, canonical materialKeys ['plaster', 'glaze'].
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_brown_hen_egg';
export const VOXEL_SIZE = 0.008;

const SUB_KIND = 'staple_protein';
const DISPLAY_NAME_ZH = '单枚褐壳鸡蛋';
const DISPLAY_NAME_EN = 'Single Brown Egg';
const MATERIAL_KEYS = Object.freeze(['plaster', 'glaze']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['dish_tableware', 'common_everyday', SUB_KIND]),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function clampByte(n) {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

function rgb(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function mixRgb(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return rgb(ar + (br - ar) * k, ag + (bg - ag) * k, ab + (bb - ab) * k);
}

function shade(hex, delta) {
  return rgb(((hex >> 16) & 255) + delta, ((hex >> 8) & 255) + delta, (hex & 255) + delta);
}

function createGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);
  return g;
}

function setSafe(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

function downsample2x(src, primaryKey) {
  const nw = Math.max(8, Math.ceil(src.dimX / 2));
  const nh = Math.max(6, Math.ceil(src.dimY / 2));
  const nd = Math.max(8, Math.ceil(src.dimZ / 2));
  const dst = grid(nw, nh, nd, src.voxelSizeMeters * 2);
  dst.materialKeys = [primaryKey];
  dst._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let y = 0; y < nh; y += 1) {
    for (let z = 0; z < nd; z += 1) {
      for (let x = 0; x < nw; x += 1) {
        let chosenColor = 0;
        let chosenMat = null;
        for (let dy = 0; dy < 2 && chosenMat === null; dy += 1) {
          for (let dz = 0; dz < 2 && chosenMat === null; dz += 1) {
            for (let dx = 0; dx < 2 && chosenMat === null; dx += 1) {
              const sx = x * 2 + dx;
              const sy = y * 2 + dy;
              const sz = z * 2 + dz;
              if (sx >= src.dimX || sy >= src.dimY || sz >= src.dimZ) continue;
              if (src.isSolid(sx, sy, sz)) {
                chosenColor = src.getColor(sx, sy, sz);
                const mIdx = src.getMaterial(sx, sy, sz);
                chosenMat = src.materialKeys[mIdx - 1] || primaryKey;
              }
            }
          }
        }
        if (chosenMat !== null) dst.set(x, y, z, chosenColor, chosenMat);
      }
    }
  }
  if (typeof dst.pruneFloatingVoxels === 'function') dst.pruneFloatingVoxels();
  return dst;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isId = typeof idOrOpts === 'string';
  const entryId = isId ? idOrOpts : (idOrOpts?.id || ITEM_ID);
  const ctx = (isId ? maybeOpts : idOrOpts) || {};
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;

  // Grid satisfies minGrid >= [28, 18, 28]; egg lies diagonally for >= 0.072m span
  const g = createGrid(28, 18, 28, VOXEL_SIZE);
  const cx = 14;
  const cz = 14;
  const cy = 3.2;

  // Slight diagonal yaw so the resting ovoid feels natural and organic
  const yaw = 0.28;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  // Warm farmhouse brown eggshell palette with natural speckles and sunlit wax sheen
  const cCrown = 0xd9a87a;
  const cMid = 0xc28a5c;
  const cBelly = 0x99653e;
  const cFreckle = 0x734729;
  const cSheen = 0xebd0b0;

  // Length ~10 voxels (0.080m >= 0.064m), width ~7 voxels (0.056m), height ~7 voxels
  const rx = 4.95;
  const ry = 3.45;
  const rz = 3.55;

  for (let y = 0; y <= 8; y += 1) {
    for (let z = 6; z <= 22; z += 1) {
      for (let x = 6; x <= 22; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dy = y - cy;
        // Rotate into egg local frame (long axis along u)
        const u = dx * cosY + dz * sinY;
        const v = -dx * sinY + dz * cosY;

        // Asymmetric ovoid taper: blunt end at u < 0, tapered pointed end at u > 0
        const uNorm = u / rx;
        const taper = 1.0 - Math.max(-0.18, Math.min(0.28, uNorm * 0.22));
        const norm = uNorm * uNorm + (dy * dy) / (ry * ry * taper * taper) + (v * v) / (rz * rz * taper * taper);
        if (norm > 1.0) continue;

        const n = hash3(x, y, z);
        const hT = Math.max(0, Math.min(1, y / 6.5));
        let col = mixRgb(cBelly, mixRgb(cMid, cCrown, hT), hT * 0.85);
        let mat = 'plaster';

        // Natural waxy sheen patch along upper-side sunlit crest ('glaze')
        const onSheen = norm > 0.72 && y >= 5 && u > -2.5 && u < 1.8 && v < 1.6 && v > -2.0 && n > 0.35;
        if (onSheen) {
          col = shade(mixRgb(cCrown, cSheen, 0.55), (n - 0.5) * 14);
          mat = 'glaze';
        } else if (n > 0.88) {
          // Subtle darker brown eggshell freckles
          col = shade(mixRgb(cMid, cFreckle, 0.78), (n - 0.5) * 14);
        } else {
          col = shade(col, (n - 0.5) * 18);
        }

        setSafe(g, x, y, z, col, mat);
      }
    }
  }

  // Ensure crisp grounded base contact at y = 0 directly under the egg belly
  for (let z = 12; z <= 16; z += 1) {
    for (let x = 12; x <= 16; x += 1) {
      if (g.isSolid(x, 1, z) && Math.hypot(x - cx, z - cz) <= 2.3) {
        setSafe(g, x, 0, z, shade(cBelly, (hash3(x, 0, z) - 0.5) * 12), 'plaster');
      }
    }
  }

  if (typeof g.pruneFloatingVoxels === 'function') g.pruneFloatingVoxels();

  const outGrid = lodLevel >= 1 ? g.downsample(2) : g;
  if (lodLevel >= 1 && typeof outGrid.pruneFloatingVoxels === 'function') outGrid.pruneFloatingVoxels();
  return finish(entryId, outGrid, { ...ctx, lodLevel }, { atomicSpec, furnishingMeta });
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
  packId: 'pack_culinary_common_everyday_staples',
  name: DISPLAY_NAME_ZH,
  nameEn: DISPLAY_NAME_EN,
  category: 'dish_tableware',
  subKind: SUB_KIND,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['dish_tableware', 'common_everyday', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
