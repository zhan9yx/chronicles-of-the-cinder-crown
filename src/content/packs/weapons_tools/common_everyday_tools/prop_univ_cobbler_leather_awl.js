/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/prop_univ_cobbler_leather_awl.js
 * COMMON-07 standalone workshop prop: Cobbler Leather Awl (木柄皮匠铁锥).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_cobbler_leather_awl';
export const VOXEL_SIZE = 0.005;

const GRID_W = 36;
const GRID_H = 14;
const GRID_D = 20;
const MATERIAL_KEYS = Object.freeze(['timber', 'iron']);
const PRIMARY_MAT = 'timber';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'workshop_prop', 'leather_awl']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z, seed = 179) {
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

function buildAwlGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  const cz = 9.5;
  const cy = 4.2;

  const woodBase = 0x8f5b34;
  const woodDark = 0x673e21;
  const woodLight = 0xb17b4e;
  const ironDark = 0x454b54;
  const ironBase = 0x7a838f;
  const ironBright = 0xbcc4cf;

  // 1. Plump pear-bulb turned palm handle (x=2..16) with flat anti-roll bottom at y=0
  for (let x = 2; x <= 16; x += 1) {
    const t = (x - 2) / 14;
    let r = 0;
    if (t < 0.65) {
      r = Math.sin((t / 0.65) * Math.PI * 0.72) * 4.5 + 0.8;
    } else {
      // Taper down sharply into neck collar
      r = 3.2 - ((t - 0.65) / 0.35) * 1.4;
    }
    for (let y = 0; y <= 10; y += 1) {
      for (let z = 4; z <= 15; z += 1) {
        if (Math.hypot(y - cy, z - cz) > r) continue;
        const n = hash3(x, y, z, 191);
        const grain = Math.sin((z - cz) * 1.9 + Math.sin(x * 0.45) * 1.2) * 0.5 + 0.5;
        const base = grain > 0.7 ? woodLight : (grain < 0.25 ? woodDark : woodBase);
        g.set(x, y, z, jitterHex(base, (n - 0.5) * 20), 'timber');
      }
    }
  }

  // 2. Forged iron bolster ferrule collar (x=17..19)
  for (let x = 17; x <= 19; x += 1) {
    const r = x === 18 ? 2.15 : 1.9;
    for (let y = 1; y <= 8; y += 1) {
      for (let z = 7; z <= 12; z += 1) {
        if (Math.hypot(y - cy, z - cz) > r) continue;
        const n = hash3(x, y, z, 197);
        g.set(x, y, z, jitterHex(x === 18 ? ironBright : ironDark, (n - 0.5) * 16), 'iron');
      }
    }
  }

  // 3. Slender curved tapered iron stitching awl needle (x=20..34)
  for (let x = 20; x <= 34; x += 1) {
    const t = (x - 20) / 14;
    const ny = Math.round(cy + Math.sin(t * Math.PI * 0.75) * 1.3);
    const nz = Math.round(cz);
    const n = hash3(x, ny, nz, 211);
    const col = t > 0.65 ? ironBright : ironBase;
    g.set(x, ny, nz, jitterHex(col, (n - 0.5) * 16), 'iron');
    if (t < 0.55) {
      g.set(x, ny - 1, nz, jitterHex(ironDark, (n - 0.5) * 14), 'iron');
      if (g.inBounds(x, ny, nz + 1) && t < 0.35) {
        g.set(x, ny, nz + 1, jitterHex(ironBase, (n - 0.5) * 14), 'iron');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildAwlGrid();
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
  name: '木柄皮匠铁锥',
  nameEn: 'Cobbler Leather Awl',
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
  worldTags: Object.freeze(['prop', 'common_everyday', 'workshop_prop', 'leather_awl']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
