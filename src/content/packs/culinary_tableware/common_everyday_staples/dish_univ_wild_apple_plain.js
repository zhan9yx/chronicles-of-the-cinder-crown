/**
 * @file src/content/packs/culinary_tableware/common_everyday_staples/dish_univ_wild_apple_plain.js
 * COMMON-01 Slice 3: 乡间青红苹果 (Plain Orchard Apple)
 * Micro-voxel resolution VS = 0.008m, canonical materialKeys ['foliage', 'timber'].
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_wild_apple_plain';
export const VOXEL_SIZE = 0.008;

const SUB_KIND = 'produce_raw';
const DISPLAY_NAME_ZH = '乡间青红苹果';
const DISPLAY_NAME_EN = 'Plain Orchard Apple';
const MATERIAL_KEYS = Object.freeze(['foliage', 'timber']);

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
  g.materialKeys = ['foliage'];
  g._matIndexByKey = new Map([['foliage', 1]]);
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

  const g = createGrid(28, 20, 28, VOXEL_SIZE);
  const cx = 14;
  const cz = 14;
  const cy = 5.0;

  // Orchard bi-color palette: sun-blushed crimson, amber-gold, crisp yellow-green
  const cRedDeep = 0x992420;
  const cRedMid = 0xc93b2e;
  const cRedWarm = 0xdc5e3a;
  const cGold = 0xdfc45c;
  const cGreenMid = 0x89ba4a;
  const cGreenShade = 0x5c8c33;
  const cSpeckle = 0xf0dfa0;
  const cCavity = 0x736238;
  const cStemDark = 0x4d321c;
  const cStemMid = 0x6e4a2b;
  const cLeafDark = 0x3b6e24;
  const cLeafMid = 0x5c9e36;
  const cLeafVein = 0x88c455;

  // 1. Five-lobed orchard apple body (~11 voxels wide = 0.088m, height 0..10)
  for (let y = 0; y <= 10; y += 1) {
    for (let z = 6; z <= 22; z += 1) {
      for (let x = 6; x <= 22; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dy = y - cy;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);

        // Subtle 5-lobed apple symmetry + natural asymmetry
        const lobe = 1.0 + Math.cos(ang * 5 + 0.4) * 0.055 + Math.sin(ang + 0.8) * 0.03;
        // Wider high shoulders, gently tapered base
        const shoulder = dy > 0 ? 1.06 + (dy / 5.5) * 0.05 : 1.0 - Math.abs(dy / 5.5) * 0.14;
        const rx = 5.45 * lobe * shoulder;
        const ry = 5.1;

        const norm = (r * r) / (rx * rx) + (dy * dy) / (ry * ry);
        if (norm > 1.0) continue;

        // Top stem basin cavity
        if (y >= 8 && r < 2.15) continue;
        // Shallow bottom calyx dimple
        if (y === 0 && r < 1.35) continue;

        const n = hash3(x, y, z);
        // Sun-blushed crimson side (+X/+Z) blending through gold to orchard green (-X/-Z)
        const sunFace = (dx * 0.72 + dz * 0.55) / 5.8 + Math.sin(ang * 7) * 0.12 + (y - 3.5) * 0.06;
        let col;
        if (sunFace > 0.35) {
          col = mixRgb(cRedMid, cRedWarm, Math.min(1, (sunFace - 0.35) * 1.4));
          if (dy < -1.5) col = mixRgb(col, cRedDeep, 0.35);
        } else if (sunFace > -0.1) {
          col = mixRgb(cGold, cRedWarm, (sunFace + 0.1) / 0.45);
        } else {
          col = mixRgb(cGreenShade, cGreenMid, Math.max(0, Math.min(1, (sunFace + 0.9) / 0.8)));
        }

        // Subtle russet inside stem basin & calyx cavity
        if ((y >= 7 && r < 2.7) || (y <= 1 && r < 2.0)) {
          col = mixRgb(col, cCavity, 0.45);
        } else if (n > 0.93) {
          // Tiny pale orchard lenticel speckles
          col = mixRgb(col, cSpeckle, 0.55);
        } else {
          col = shade(col, (n - 0.5) * 16);
        }

        setSafe(g, x, y, z, col, 'foliage');
      }
    }
  }

  // Fill deep stem basin floor so stem anchors solidly
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      setSafe(g, cx + dx, 7, cz + dz, cCavity, 'foliage');
    }
  }

  // 2. Curved short woody stem ('timber') strictly 6-connected from top basin (y=7..13)
  const stemVoxels = [
    [cx, 8, cz],
    [cx, 9, cz],
    [cx, 10, cz],
    [cx, 11, cz],
    [cx + 1, 11, cz],
    [cx + 1, 12, cz],
    [cx + 1, 13, cz],
    [cx + 2, 13, cz],
  ];
  for (let i = 0; i < stemVoxels.length; i += 1) {
    const [sx, sy, sz] = stemVoxels[i];
    const col = i < 2 ? cStemDark : shade(cStemMid, (hash3(sx, sy, sz) - 0.5) * 14);
    setSafe(g, sx, sy, sz, col, 'timber');
  }

  // 3. Single arched small green apple leaf ('foliage') strictly 6-connected to stem at (cx+1, 11, cz)
  const leafVoxels = [
    // Midrib sprouting from stem side
    [cx + 1, 11, cz + 1, cLeafVein],
    [cx + 2, 11, cz + 1, cLeafVein],
    [cx + 3, 11, cz + 1, cLeafVein],
    [cx + 3, 12, cz + 1, cLeafVein],
    [cx + 4, 12, cz + 1, cLeafVein],
    [cx + 5, 12, cz + 1, cLeafVein],
    [cx + 5, 11, cz + 1, cLeafVein],
    // Leaf blade flanks (connected to midrib)
    [cx + 2, 11, cz, cLeafMid],
    [cx + 3, 11, cz, cLeafMid],
    [cx + 3, 12, cz, cLeafDark],
    [cx + 4, 12, cz, cLeafDark],
    [cx + 2, 11, cz + 2, cLeafMid],
    [cx + 3, 11, cz + 2, cLeafDark],
    [cx + 3, 12, cz + 2, cLeafMid],
    [cx + 4, 12, cz + 2, cLeafMid],
  ];
  for (const [lx, ly, lz, baseCol] of leafVoxels) {
    setSafe(g, lx, ly, lz, shade(baseCol, (hash3(lx, ly, lz) - 0.5) * 14), 'foliage');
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
