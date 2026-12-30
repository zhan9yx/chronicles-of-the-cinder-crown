/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_rag_patch_runner_rug.js
 * COMMON-09 furnishing.interior: Braided Rag Runner Rug (碎布编织长条垫).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_rag_patch_runner_rug';
export const VOXEL_SIZE = 0.015625;

const MAT_KEYS = Object.freeze(['fabric']);
const GRID_W = 114;
const GRID_H = 28; // Required furnishing grid minimum; voxels sit strictly in y=0..1
const GRID_D = 50;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['furnishing', 'common_everyday', 'rug', 'rag_runner']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'furnishing.interior',
  subKind: 'rug',
  role: 'rug',
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 73) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(baseHex, amount, h) {
  const d = Math.round((h - 0.5) * 2 * amount);
  return (clampByte(((baseHex >>> 16) & 0xff) + d) << 16)
    | (clampByte(((baseHex >>> 8) & 0xff) + d) << 8)
    | clampByte((baseHex & 0xff) + d);
}

function buildRagRunnerGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['fabric'];
  g._matIndexByKey = new Map([['fabric', 1]]);

  const BRAID_PALETTE = [
    0x8f4c3a, // muted terracotta
    0xb89b67, // warm ochre
    0x566873, // slate indigo
    0xc9be9f, // homespun cream
    0x6b7454, // sage olive
    0x78503c, // warm russet
  ];
  const FRINGE_COL = 0xbdae8b;

  const cx = 56.5;
  const cz = 24.5;

  for (let z = 3; z <= 46; z += 1) {
    for (let x = 2; x <= 111; x += 1) {
      // Short tasseled end fringes at x=2..4 and x=109..111
      if (x <= 4 || x >= 109) {
        if (z % 2 === 0 && z >= 6 && z <= 43) {
          g.set(x, 0, z, jitterHex(FRINGE_COL, 12, hash3(x, 0, z, 3)), 'fabric');
        }
        continue;
      }

      // Rounded stadium-oval runner silhouette
      const dxRect = Math.max(0, Math.abs(x - cx) - 34);
      const dzRect = Math.max(0, Math.abs(z - cz));
      const dEdge = Math.hypot(dxRect, dzRect);
      if (dEdge > 21.5) continue;

      const ring = Math.floor(dEdge / 2.2);
      const baseCol = BRAID_PALETTE[ring % BRAID_PALETTE.length];
      const h0 = hash3(x, 0, z, 11);
      g.set(x, 0, z, jitterHex(baseCol, 14, h0), 'fabric');

      // Raised alternating braided coil texture on y=1
      const coil = ((x + z + ring) % 3) !== 0;
      if (coil) {
        const h1 = hash3(x, 1, z, 19);
        const alt = BRAID_PALETTE[(ring + ((x + z) % 2 === 0 ? 0 : 1)) % BRAID_PALETTE.length];
        g.set(x, 1, z, jitterHex(alt, 15, h1), 'fabric');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

function downsampleGrid2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let dy = 0; dy < dh; dy += 1) {
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let chosenHex = 0;
        let chosenMat = primaryKey;
        let bestScore = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = dy * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = dz * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = dx * 2 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId - 1] || primaryKey;
              const score = dy === 0 ? (2 - oy) : (oy + 1) + (matKey !== primaryKey ? 1 : 0);
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMat = matKey;
              }
            }
          }
        }
        if (chosenHex) dg.set(dx, dy, dz, chosenHex, chosenMat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
}

export function build(idOrOpts, maybeOpts, maybeCtx) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const ctx = (typeof idOrOpts === 'string' ? maybeCtx : maybeOpts) || opts || {};
  const g0 = buildRagRunnerGrid();
  const lod = opts.lodLevel ?? ctx.lodLevel ?? 0;
  const g = lod >= 1 ? downsampleGrid2x(g0, 'fabric') : g0;
  return finish(ITEM_ID, g, ctx, {
    atomicSpec,
    furnishingMeta,
    voxelPitchM: VOXEL_SIZE,
    grid: g,
  });
}

export function buildVisual(opts = {}) {
  return build(opts);
}

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: '碎布编织长条垫',
  nameEn: 'Braided Rag Runner Rug',
  category: 'furnishing',
  standardId: 'furnishing.interior',
  subKind: 'rug',
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: MAT_KEYS,
  canonicalMaterialKeys: MAT_KEYS,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
