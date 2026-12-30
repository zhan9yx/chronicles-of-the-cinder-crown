/**
 * @file src/content/packs/props/common_street_yard_clutter/prop_univ_yard_compost_frame.js
 * COMMON-10 prop.yard: Slatted Compost Frame (粗木条堆肥框箱).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_yard_compost_frame';
export const VOXEL_SIZE = 0.03125;

const MAT_KEYS = Object.freeze(['timber', 'soil', 'foliage']);
const GRID_W = 44;
const GRID_H = 30;
const GRID_D = 42;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'yard_clutter', 'compost_frame']),
    mounts: Object.freeze(['ground']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'prop.yard',
  subKind: 'yard_clutter',
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 17) {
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

function buildCompostGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const POST_DARK = 0x5c3e22;
  const SLAT_MID = 0x805a33;
  const SLAT_LIGHT = 0x997044;
  const SOIL_DARK = 0x3b2a1c;
  const SOIL_MID = 0x4f3926;
  const SOIL_RICH = 0x2e2116;
  const LEAF_A = 0x4d7432;
  const LEAF_B = 0x628c3e;
  const LEAF_DRY = 0x7b7f36;

  // 4 sturdy corner posts grounded at minY === 0 (x=1..3, 40..42; z=1..3, 38..40)
  const posts = [[1, 1], [40, 1], [1, 38], [40, 38]];
  for (const [px, pz] of posts) {
    for (let y = 0; y <= 27; y += 1) {
      for (let dz = 0; dz < 3; dz += 1) {
        for (let dx = 0; dx < 3; dx += 1) {
          if (y === 27 && (dx === 0 || dx === 2) && (dz === 0 || dz === 2)) continue;
          g.set(px + dx, y, pz + dz, jitterHex(POST_DARK, 12, hash3(px + dx, y, pz + dz, 3)), 'timber');
        }
      }
    }
  }

  // Horizontal side & back slats with genuine 2-voxel air gaps (y=1..4, 7..10, 13..16, 19..22, 24..26)
  const slatBands = [[1, 4], [7, 10], [13, 16], [19, 22], [24, 26]];
  for (const [y0, y1] of slatBands) {
    // Back slats (z=2..3)
    for (let y = y0; y <= y1; y += 1) {
      for (let x = 3; x <= 40; x += 1) {
        const c = (y === y1) ? SLAT_LIGHT : SLAT_MID;
        g.set(x, y, 2, jitterHex(c, 13, hash3(x, y, 2, 7)), 'timber');
      }
    }
    // Left & Right slats (x=2, x=41)
    for (let y = y0; y <= y1; y += 1) {
      for (let z = 3; z <= 38; z += 1) {
        const c = (y === y1) ? SLAT_LIGHT : SLAT_MID;
        g.set(2, y, z, jitterHex(c, 13, hash3(2, y, z, 11)), 'timber');
        g.set(41, y, z, jitterHex(c, 13, hash3(41, y, z, 13)), 'timber');
      }
    }
  }

  // Lowered removable front slats (only bottom 2 slats present so soil heap is visible!)
  for (const [y0, y1] of [[1, 4], [7, 10]]) {
    for (let y = y0; y <= y1; y += 1) {
      for (let x = 3; x <= 40; x += 1) {
        g.set(x, y, 39, jitterHex(y === y1 ? SLAT_LIGHT : SLAT_MID, 13, hash3(x, y, 39, 17)), 'timber');
      }
    }
  }

  // Undulating 3D mounded heap of dark soil humus inside the bin (half-filled, NOT a solid block!)
  for (let z = 3; z <= 38; z += 1) {
    for (let x = 3; x <= 40; x += 1) {
      const nx = (x - 21.5) / 18.5;
      const nz = (z - 19.0) / 18.0;
      const mound = Math.max(0, 1 - (nx * nx * 0.72 + nz * nz * 0.85));
      const bump = Math.sin(x * 0.35 + z * 0.25) * 1.4 + Math.cos(x * 0.2 - z * 0.4) * 1.1;
      const frontSlope = Math.max(0, (z - 28) / 10) * 5.0;
      const topY = Math.max(0, Math.round(5 + mound * 13.5 + bump - frontSlope));

      for (let y = 0; y <= topY; y += 1) {
        const h = hash3(x, y, z, 23);
        const col = h < 0.35 ? SOIL_RICH : (h < 0.72 ? SOIL_DARK : SOIL_MID);
        g.set(x, y, z, jitterHex(col, 11, h), 'soil');
      }

      // 3D foliage plant trimmings & leaves scattered across the top of the compost mound
      const leafHash = hash3(x, topY + 1, z, 41);
      if (topY >= 4 && leafHash > 0.76) {
        const lCol = leafHash > 0.9 ? LEAF_B : (leafHash > 0.83 ? LEAF_A : LEAF_DRY);
        g.set(x, topY + 1, z, jitterHex(lCol, 14, leafHash), 'foliage');
        if (leafHash > 0.89 && x + 1 <= 40) {
          g.set(x + 1, topY + 1, z, jitterHex(LEAF_A, 13, hash3(x + 1, topY + 1, z, 43)), 'foliage');
        }
        if (leafHash > 0.94 && topY + 2 < GRID_H) {
          g.set(x, topY + 2, z, jitterHex(LEAF_B, 13, hash3(x, topY + 2, z, 47)), 'foliage');
        }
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
  const g0 = buildCompostGrid();
  const lod = opts.lodLevel ?? ctx.lodLevel ?? 0;
  const g = lod >= 1 ? downsampleGrid2x(g0, 'timber') : g0;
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
  name: '粗木条堆肥框箱',
  nameEn: 'Slatted Compost Frame',
  category: 'prop',
  standardId: 'prop.yard',
  subKind: 'yard_clutter',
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
