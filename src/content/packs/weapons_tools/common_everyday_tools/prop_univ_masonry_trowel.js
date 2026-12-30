/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/prop_univ_masonry_trowel.js
 * COMMON-07 standalone workshop prop: Plain Masonry Trowel (泥瓦匠尖铁抹刀).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_masonry_trowel';
export const VOXEL_SIZE = 0.00625;

const GRID_W = 48;
const GRID_H = 14;
const GRID_D = 22;
const MATERIAL_KEYS = Object.freeze(['iron', 'timber']);
const PRIMARY_MAT = 'iron';

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'workshop_prop', 'trowel']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

function hash3(x, y, z, seed = 41) {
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
    | clampByte((base & 255) + d * 0.86);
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

function buildTrowelGrid() {
  const g = initGrid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  const cz = 10.5;

  const ironBlade = 0x7a828d;
  const ironEdge = 0xa9b2be;
  const ironDark = 0x454b54;
  const woodBase = 0x8e6038;
  const woodDark = 0x674325;

  // 1. Flat diamond-pointed bricklayer's blade resting on y = 0..1
  for (let x = 2; x <= 26; x += 1) {
    let halfZ = 0;
    if (x <= 22) {
      halfZ = 0.6 + ((x - 2) / 20) * 8.2;
    } else {
      halfZ = 8.8 - ((x - 22) / 4) * 3.8;
    }
    for (let z = 0; z < GRID_D; z += 1) {
      const dz = Math.abs(z - cz);
      if (dz > halfZ) continue;
      const isEdge = dz >= halfZ - 1.2 || x <= 4;
      const isWeld = x >= 23 && dz <= 1.8;
      const n = hash3(x, 0, z, 53);
      const col = isWeld ? ironDark : (isEdge ? ironEdge : ironBlade);
      g.set(x, 0, z, jitterHex(col, (n - 0.5) * 18), 'iron');
      if (isWeld || (x >= 18 && dz <= 1.4)) {
        g.set(x, 1, z, jitterHex(ironDark, (n - 0.5) * 16), 'iron');
      }
    }
  }

  // 2. Raised S-crank swan-neck iron tang rising from blade heel (x=25..31)
  const tangPts = [
    [25, 1], [26, 2], [27, 3], [28, 4], [29, 5], [30, 6], [31, 6], [32, 6],
  ];
  for (const [tx, ty] of tangPts) {
    for (let z = 9; z <= 12; z += 1) {
      if (z === 9 || z === 12) {
        g.set(tx, ty, z, ironDark, 'iron');
      } else {
        const n = hash3(tx, ty, z, 61);
        g.set(tx, ty, z, jitterHex(ironDark, (n - 0.5) * 16), 'iron');
        if (ty > 1) g.set(tx, ty - 1, z, jitterHex(ironDark, (n - 0.5) * 16), 'iron');
      }
    }
  }

  // 3. Iron ferrule collar (x=31..33)
  for (let x = 31; x <= 33; x += 1) {
    for (let y = 3; y <= 9; y += 1) {
      for (let z = 8; z <= 13; z += 1) {
        if (Math.hypot(y - 6, z - cz) > 2.35) continue;
        const n = hash3(x, y, z, 71);
        g.set(x, y, z, jitterHex(x === 32 ? ironEdge : ironDark, (n - 0.5) * 16), 'iron');
      }
    }
  }

  // 4. Turned hardwood handle (x=34..45)
  for (let x = 34; x <= 45; x += 1) {
    const t = (x - 34) / 11;
    const r = x === 45 ? 1.55 : (2.15 + Math.sin(t * Math.PI) * 0.65);
    for (let y = 2; y <= 10; y += 1) {
      for (let z = 7; z <= 14; z += 1) {
        if (Math.hypot(y - 6, z - cz) > r) continue;
        const n = hash3(x, y, z, 83);
        const grain = Math.sin((y - 6) * 1.8 + Math.sin(x * 0.4)) * 0.5 + 0.5;
        g.set(x, y, z, jitterHex(grain > 0.5 ? woodBase : woodDark, (n - 0.5) * 20), 'timber');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(opts = {}) {
  const o = opts && typeof opts === 'object' ? opts : {};
  let g = buildTrowelGrid();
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
  name: '泥瓦匠尖铁抹刀',
  nameEn: 'Plain Masonry Trowel',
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
  worldTags: Object.freeze(['prop', 'common_everyday', 'workshop_prop', 'trowel']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
