/**
 * @file src/content/packs/culinary_tableware/common_everyday_staples/dish_univ_leek_stalk_pair.js
 * COMMON-01 Slice 3: 泥根大葱双茎 (Fresh Leek Stalk Pair)
 * Micro-voxel resolution VS = 0.008m, canonical materialKeys ['foliage', 'plaster'].
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'dish_univ_leek_stalk_pair';
export const VOXEL_SIZE = 0.008;

const SUB_KIND = 'produce_raw';
const DISPLAY_NAME_ZH = '泥根大葱双茎';
const DISPLAY_NAME_EN = 'Fresh Leek Stalk Pair';
const MATERIAL_KEYS = Object.freeze(['foliage', 'plaster']);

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

const PAL = {
  rootEarth: 0x9b866d,
  rootTan: 0xc2b093,
  bulbCream: 0xe8e2d2,
  shankWhite: 0xf4f2e8,
  shankShade: 0xdcd9c9,
  collarLime: 0xaecf6c,
  leafLight: 0x6ca354,
  leafMid: 0x3f7b44,
  leafDark: 0x265432,
  leafTeal: 0x326952,
};

function buildLeekStalk(g, startX, startZ, dirX, dirZ, baseY, archY, length) {
  const lenNorm = Math.hypot(dirX, dirZ);
  const ux = dirX / lenNorm;
  const uz = dirZ / lenNorm;
  const px = -uz;
  const pz = ux;

  // 1. Fibrous root whiskers at bulb end (plaster)
  for (let r = -2; r <= 2; r += 1) {
    const rootLen = 2.0 + (r % 2 === 0 ? 0.9 : 0.3);
    for (let s = 0; s <= Math.ceil(rootLen * 2); s += 1) {
      const rt = s / Math.ceil(rootLen * 2);
      const rx = startX - ux * (0.4 + rt * rootLen) + px * (r * 0.65);
      const rz = startZ - uz * (0.4 + rt * rootLen) + pz * (r * 0.65);
      const ry = Math.max(0, baseY - 0.8 + rt * (r % 2 === 0 ? -0.6 : 0.3));
      const col = shade(mixRgb(PAL.rootTan, PAL.rootEarth, rt * 0.85), (hash3(rx, ry, rz) - 0.5) * 14);
      setSafe(g, rx, ry, rz, col, 'plaster');
    }
  }

  // 2. Cylindrical white shank (t = 0..0.46) transitioning to pale lime collar (0.46..0.58)
  const steps = Math.ceil(length * 2.2);
  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    if (t > 0.6) break;
    const cx = startX + ux * (t * length);
    const cz = startZ + uz * (t * length);
    const cy = baseY + Math.sin(t * Math.PI * 0.92) * archY;
    // Slight bulb swell near root base
    const r = t < 0.14 ? 2.55 + Math.sin((t / 0.14) * Math.PI) * 0.35 : 2.35 - t * 0.35;
    const ri = Math.ceil(r);
    for (let dy = -ri; dy <= ri; dy += 1) {
      for (let dw = -ri; dw <= ri; dw += 1) {
        if (dy * dy + dw * dw > r * r + 0.12) continue;
        const x = cx + px * dw;
        const z = cz + pz * dw;
        const y = Math.max(0, cy + dy);
        const n = hash3(x, y, z);
        if (t < 0.44) {
          const isBulb = t < 0.08;
          const col = isBulb
            ? mixRgb(PAL.rootTan, PAL.bulbCream, t / 0.08)
            : mixRgb(PAL.shankShade, PAL.shankWhite, 0.45 + (dy > 0 ? 0.35 : 0) + (dw === 0 ? 0.15 : 0));
          setSafe(g, x, y, z, shade(col, (n - 0.5) * 12), 'plaster');
        } else {
          const ct = (t - 0.44) / 0.16;
          const col = mixRgb(PAL.bulbCream, PAL.collarLime, ct);
          setSafe(g, x, y, z, shade(col, (n - 0.5) * 14), ct < 0.3 ? 'plaster' : 'foliage');
        }
      }
    }
  }

  // 3. Three splayed V-grooved flat dark blue-green leek blades (t = 0.54..1.0)
  const blades = [
    { spread: -0.95, lift: 0.7, droop: -0.4, width: 2.2, lenScale: 0.96 },
    { spread: 0.05, lift: 1.8, droop: -0.9, width: 2.4, lenScale: 1.0 },
    { spread: 1.05, lift: 0.45, droop: -0.35, width: 2.1, lenScale: 0.91 },
  ];
  const baseT = 0.54;
  const splitX = startX + ux * (baseT * length);
  const splitZ = startZ + uz * (baseT * length);
  const splitY = baseY + Math.sin(baseT * Math.PI * 0.92) * archY;

  for (let b = 0; b < blades.length; b += 1) {
    const bl = blades[b];
    const bladeLen = length * (1 - baseT) * bl.lenScale;
    const bSteps = Math.ceil(bladeLen * 2.4);
    for (let s = 0; s <= bSteps; s += 1) {
      const bt = s / bSteps;
      const dist = bt * bladeLen;
      const latOffset = bl.spread * Math.pow(bt, 1.15) * 3.8;
      const yOffset = Math.sin(bt * Math.PI) * bl.lift + bt * bl.droop;
      const halfW = Math.max(0.55, bl.width * (1 - bt * 0.58));

      const bx = splitX + ux * dist + px * latOffset;
      const bz = splitZ + uz * dist + pz * latOffset;
      const by = Math.max(0, splitY + yOffset);

      for (let w = -Math.ceil(halfW); w <= Math.ceil(halfW); w += 1) {
        if (Math.abs(w) > halfW + 0.1) continue;
        // V-shaped fold cross-section along blade
        const vFold = Math.abs(w) * 0.48;
        const x = bx + px * w;
        const z = bz + pz * w;
        const y = Math.max(0, by + vFold);
        const n = hash3(x, y, z);
        const isCrease = Math.abs(w) < 0.6;
        let col = mixRgb(PAL.leafTeal, PAL.leafDark, bt * 0.55 + Math.abs(w) / Math.max(1, halfW) * 0.3);
        if (bt < 0.22) {
          col = mixRgb(PAL.collarLime, PAL.leafLight, bt / 0.22);
        } else if (isCrease) {
          col = mixRgb(PAL.leafMid, PAL.leafLight, 0.35 - bt * 0.2);
        }
        setSafe(g, x, y, z, shade(col, (n - 0.5) * 16), 'foliage');
        if (bt < 0.55) {
          setSafe(g, x, Math.max(0, y + 0.8), z, shade(mixRgb(col, PAL.leafDark, 0.3), (n - 0.5) * 12), 'foliage');
        }
      }
    }
  }
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isId = typeof idOrOpts === 'string';
  const entryId = isId ? idOrOpts : (idOrOpts?.id || ITEM_ID);
  const ctx = (isId ? maybeOpts : idOrOpts) || {};
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;

  const g = createGrid(36, 20, 32, VOXEL_SIZE);

  // Lower leek stalk resting flat across base from lower-left to upper-right
  buildLeekStalk(g, 5.5, 19.5, 0.92, -0.38, 2.2, 0.8, 26.5);

  // Upper leek stalk crossing diagonally across the first stalk (guaranteed contact/overlap)
  buildLeekStalk(g, 6.5, 12.2, 0.91, 0.42, 4.4, 2.2, 26.0);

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
