/**
 * @file src/content/packs/culinary_tableware/common_everyday_staples/dish_univ_eggs_straw_nest.js
 * COMMON-01 Slice 3: 草窝三枚土蛋 (Three Eggs in Straw Nest)
 * Micro-voxel resolution VS = 0.008m, canonical materialKeys ['thatch', 'plaster'].
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_eggs_straw_nest';
export const VOXEL_SIZE = 0.008;

const SUB_KIND = 'staple_protein';
const DISPLAY_NAME_ZH = '草窝三枚土蛋';
const DISPLAY_NAME_EN = 'Three Eggs in Straw Nest';
const MATERIAL_KEYS = Object.freeze(['thatch', 'plaster']);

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
  g.materialKeys = ['thatch'];
  g._matIndexByKey = new Map([['thatch', 1]]);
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

const PAL = {
  strawShadow: 0x735224,
  strawDeep: 0x946b31,
  strawMid: 0xbd9146,
  strawBright: 0xdcb463,
  strawHighlight: 0xeed184,
};

function placeEgg(g, cx, cy, cz, yaw, rx, ry, rz, cBase, cTop, cSpeckle) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const bx0 = Math.floor(cx - rx - 2);
  const bx1 = Math.ceil(cx + rx + 2);
  const by0 = Math.max(1, Math.floor(cy - ry - 1));
  const by1 = Math.ceil(cy + ry + 1);
  const bz0 = Math.floor(cz - rx - 2);
  const bz1 = Math.ceil(cz + rx + 2);

  for (let y = by0; y <= by1; y += 1) {
    for (let z = bz0; z <= bz1; z += 1) {
      for (let x = bx0; x <= bx1; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dy = y - cy;
        const u = dx * cosY + dz * sinY;
        const v = -dx * sinY + dz * cosY;
        const uNorm = u / rx;
        const taper = 1.0 - Math.max(-0.16, Math.min(0.24, uNorm * 0.2));
        const norm = uNorm * uNorm + (dy * dy) / (ry * ry * taper * taper) + (v * v) / (rz * rz * taper * taper);
        if (norm > 1.0) continue;

        const n = hash3(x, y, z);
        const hT = Math.max(0, Math.min(1, (dy + ry) / (2 * ry)));
        let col = mixRgb(cBase, cTop, hT * 0.85);
        if (n > 0.89) {
          col = mixRgb(col, cSpeckle, 0.72);
        }
        setSafe(g, x, y, z, shade(col, (n - 0.5) * 16), 'plaster');
      }
    }
  }
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isId = typeof idOrOpts === 'string';
  const entryId = isId ? idOrOpts : (idOrOpts?.id || ITEM_ID);
  const ctx = (isId ? maybeOpts : idOrOpts) || {};
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;

  const g = createGrid(32, 20, 32, VOXEL_SIZE);
  const cx = 16;
  const cz = 16;

  // 1. Woven circular straw nest floor & cupped rim ('thatch')
  for (let y = 0; y <= 6; y += 1) {
    for (let z = 2; z <= 30; z += 1) {
      for (let x = 2; x <= 30; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const wobble = Math.sin(ang * 5 + y * 0.9) * 0.65 + Math.cos(ang * 3 - y * 0.7) * 0.45;
        const outerR = 10.6 + (y >= 2 && y <= 4 ? 0.9 : y === 5 ? 0.4 : y === 6 ? -0.3 : -0.8) + wobble;
        const innerR = y <= 1 ? 0 : y === 2 ? 5.6 + wobble * 0.35 : y === 3 ? 6.6 + wobble * 0.4 : 7.4 + wobble * 0.4;

        if (r > outerR || r < innerR) continue;
        // Irregular scalloped top straw rim
        if (y === 6 && Math.sin(ang * 9 + 0.7) < 0.05) continue;

        const weave = Math.sin(ang * 10 + r * 0.9 + y * 1.6);
        const n = hash3(x, y, z);
        let col = mixRgb(PAL.strawDeep, PAL.strawMid, 0.45 + weave * 0.35);
        if (y >= 4 && weave > 0.35) {
          col = mixRgb(PAL.strawBright, PAL.strawHighlight, (y - 4) * 0.35);
        } else if (y === 0 || (r < innerR + 1.2 && y <= 2)) {
          col = mixRgb(PAL.strawShadow, PAL.strawDeep, n * 0.6);
        }
        setSafe(g, x, y, z, shade(col, (n - 0.5) * 20), 'thatch');
      }
    }
  }

  // 2. Bristling interwoven straw wisps protruding around the outer nest perimeter
  const wispCount = 14;
  for (let i = 0; i < wispCount; i += 1) {
    const a = (i * Math.PI * 2) / wispCount + (i % 2 === 0 ? 0.14 : -0.1);
    const tangent = i % 2 === 0 ? 0.42 : -0.38;
    const len = 3.2 + (i % 3) * 1.1;
    const baseY = 1.5 + (i % 3) * 1.2;
    const r0 = 10.2;
    for (let s = 0; s <= Math.ceil(len * 2); s += 1) {
      const t = s / Math.ceil(len * 2);
      const r = r0 + t * len;
      const aa = a + tangent * t * 0.45;
      const x = cx + Math.cos(aa) * r;
      const z = cz + Math.sin(aa) * r;
      const y = Math.max(0, baseY + (i % 2 === 0 ? t * 1.6 : -t * 0.5));
      const col = mixRgb(PAL.strawMid, PAL.strawHighlight, t * 0.7);
      setSafe(g, x, y, z, shade(col, (hash3(x, y, z) - 0.5) * 18), 'thatch');
    }
  }

  // 3. Three nestled farmhouse eggs ('plaster') resting snugly inside the straw cup
  // Egg 1: warm ivory-cream
  placeEgg(g, 13.4, 4.4, 14.0, 0.45, 3.8, 2.8, 2.9, 0xd9cbb6, 0xf5efe2, 0xb8a388);
  // Egg 2: soft buff-brown
  placeEgg(g, 19.2, 4.5, 14.6, -0.55, 3.85, 2.85, 2.9, 0xba8f68, 0xe3c29c, 0x8f6644);
  // Egg 3: speckled warm terracotta-brown
  placeEgg(g, 16.2, 4.8, 19.2, 1.48, 3.9, 2.85, 2.95, 0xa8764f, 0xd6a67c, 0x73492c);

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
