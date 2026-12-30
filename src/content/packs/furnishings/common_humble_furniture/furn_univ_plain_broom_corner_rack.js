/**
 * @file src/content/packs/furnishings/common_humble_furniture/furn_univ_plain_broom_corner_rack.js
 * COMMON-09 furnishing.interior: Simple Wall Tool Rack (靠墙粗木工具架).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'furn_univ_plain_broom_corner_rack';
export const VOXEL_SIZE = 0.015625;

const MAT_KEYS = Object.freeze(['timber', 'iron']);
const GRID_W = 50;
const GRID_H = 68;
const GRID_D = 34;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['furnishing', 'common_everyday', 'storage', 'tool_rack']),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'furnishing.interior',
  subKind: 'storage',
  role: 'storage',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'rack_front',
      approachLocal: Object.freeze([0, 0, 0.58]),
      contactLocal: Object.freeze([0, 0.85, 0.05]),
      exitLocal: Object.freeze([0, 0, 0.58]),
    }),
  ]),
});

function hash3(x, y, z, seed = 89) {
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

function buildToolRackGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const TIMBER_LIGHT = 0x9b7044;
  const TIMBER_MID = 0x7c542e;
  const TIMBER_DARK = 0x56381d;
  const IRON_DARK = 0x2f343c;
  const IRON_HIGH = 0x555d69;

  // Mortised base frame skids resting at minY === 0
  for (const [x0, x1] of [[4, 7], [42, 45]]) {
    for (let z = 3; z <= 30; z += 1) {
      for (let y = 0; y <= 3; y += 1) {
        if (y === 3 && (z === 3 || z === 30)) continue;
        for (let x = x0; x <= x1; x += 1) {
          g.set(x, y, z, jitterHex(TIMBER_DARK, 12, hash3(x, y, z, 3)), 'timber');
        }
      }
    }
  }
  // Front & rear base crossbars
  for (const zc of [4, 28]) {
    for (let x = 4; x <= 45; x += 1) {
      for (let y = 0; y <= 2; y += 1) {
        for (let z = zc; z <= zc + 1; z += 1) {
          g.set(x, y, z, jitterHex(TIMBER_MID, 13, hash3(x, y, z, 7)), 'timber');
        }
      }
    }
  }
  // Lower slatted drip tray base
  for (const sz of [9, 14, 19, 24]) {
    for (let x = 7; x <= 42; x += 1) {
      for (let z = sz; z <= sz + 1; z += 1) {
        g.set(x, 2, z, jitterHex(TIMBER_LIGHT, 13, hash3(x, 2, z, 11)), 'timber');
      }
    }
  }

  // Twin tall upright rear posts (x=5..7, 42..44, z=4..7, y=0..65)
  for (const [x0, x1] of [[5, 7], [42, 44]]) {
    for (let y = 0; y <= 65; y += 1) {
      for (let z = 4; z <= 7; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          g.set(x, y, z, jitterHex(TIMBER_MID, 13, hash3(x, y, z, 17)), 'timber');
        }
      }
    }
    // Angled side gusset braces connecting base skids to upright posts
    for (let i = 0; i <= 18; i += 1) {
      const gy = 3 + i;
      const gz = 25 - i;
      for (let x = x0; x <= x1; x += 1) {
        g.set(x, gy, gz, jitterHex(TIMBER_DARK, 12, hash3(x, gy, gz, 23)), 'timber');
        g.set(x, gy, gz + 1, jitterHex(TIMBER_DARK, 12, hash3(x, gy, gz + 1, 29)), 'timber');
      }
    }
  }

  // Rear horizontal bracing rails
  for (const [y0, y1] of [[24, 26], [58, 61]]) {
    for (let x = 5; x <= 44; x += 1) {
      for (let y = y0; y <= y1; y += 1) {
        for (let z = 4; z <= 7; z += 1) {
          g.set(x, y, z, jitterHex(TIMBER_LIGHT, 13, hash3(x, y, z, 31)), 'timber');
        }
      }
    }
  }

  // Forward-projecting notched upper broom-handle slot bar (y=56..58, z=8..18, x=5..44)
  const slotCenters = [13, 21, 29, 37];
  for (let x = 5; x <= 44; x += 1) {
    const inSlot = slotCenters.some((sc) => Math.abs(x - sc) <= 1.2);
    for (let z = 8; z <= 18; z += 1) {
      if (inSlot && z >= 12) continue;
      for (let y = 56; y <= 58; y += 1) {
        g.set(x, y, z, jitterHex(y === 58 ? TIMBER_LIGHT : TIMBER_MID, 13, hash3(x, y, z, 41)), 'timber');
      }
    }
  }

  // Iron spring-hook clips flanking slots & corner mounting brackets
  for (const sc of slotCenters) {
    for (const dx of [-2, 2]) {
      const ix = sc + dx;
      for (let z = 14; z <= 17; z += 1) {
        g.set(ix, 59, z, jitterHex(z === 17 ? IRON_HIGH : IRON_DARK, 12, hash3(ix, 59, z, 53)), 'iron');
      }
    }
  }
  for (const ix of [6, 43]) {
    for (let y = 24; y <= 26; y += 1) {
      g.set(ix, y, 8, jitterHex(IRON_DARK, 12, hash3(ix, y, 8, 59)), 'iron');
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
  const g0 = buildToolRackGrid();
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
  name: '靠墙粗木工具架',
  nameEn: 'Simple Wall Tool Rack',
  category: 'furnishing',
  standardId: 'furnishing.interior',
  subKind: 'storage',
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
