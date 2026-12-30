/**
 * @file src/content/packs/props/common_street_yard_clutter/prop_univ_hitching_post_rail.js
 * COMMON-10 prop.yard: Wooden Hitching Post & Rail (粗木系马铁环桩).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_hitching_post_rail';
export const VOXEL_SIZE = 0.03125;

const MAT_KEYS = Object.freeze(['timber', 'iron']);
const GRID_W = 64;
const GRID_H = 38;
const GRID_D = 18;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'yard_clutter', 'hitching_rail']),
    mounts: Object.freeze(['ground']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'prop.yard',
  subKind: 'yard_clutter',
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 61) {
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

function buildHitchingRailGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const POST_MID = 0x7c542e;
  const POST_DARK = 0x573a1e;
  const RAIL_LIGHT = 0x966b40;
  const IRON_DARK = 0x2c3138;
  const IRON_HIGH = 0x555d69;

  // Mortised cross-foot sills at minY === 0 & angled ankle braces
  for (const cx of [10, 53]) {
    for (let z = 1; z <= 16; z += 1) {
      for (let x = cx - 2; x <= cx + 2; x += 1) {
        for (let y = 0; y <= 2; y += 1) {
          if (y === 2 && (z === 1 || z === 16)) continue;
          g.set(x, y, z, jitterHex(POST_DARK, 12, hash3(x, y, z, 3)), 'timber');
        }
      }
    }
    // Angled braces
    for (let i = 0; i <= 7; i += 1) {
      const y = 2 + i;
      g.set(cx, y, 2 + i, jitterHex(POST_DARK, 12, hash3(cx, y, 2 + i, 5)), 'timber');
      g.set(cx, y, 15 - i, jitterHex(POST_DARK, 12, hash3(cx, y, 15 - i, 7)), 'timber');
    }
    // Twin chamfered square timber posts (y=0..35)
    for (let y = 0; y <= 35; y += 1) {
      for (let z = 7; z <= 10; z += 1) {
        for (let x = cx - 2; x <= cx + 2; x += 1) {
          if ((x === cx - 2 || x === cx + 2) && (z === 7 || z === 10)) continue;
          if (y === 35 && (x === cx - 2 || x === cx + 2)) continue;
          g.set(x, y, z, jitterHex(y > 32 ? RAIL_LIGHT : POST_MID, 13, hash3(x, y, z, 11)), 'timber');
        }
      }
    }
    // +1v proud forged iron collar bands near top of each post
    for (const cy of [25, 32]) {
      for (let z = 6; z <= 11; z += 1) {
        for (let x = cx - 3; x <= cx + 3; x += 1) {
          const isOuter = x === cx - 3 || x === cx + 3 || z === 6 || z === 11;
          if (!isOuter) continue;
          if ((x === cx - 3 || x === cx + 3) && (z === 6 || z === 11)) continue;
          g.set(x, cy, z, jitterHex(cy === 32 ? IRON_HIGH : IRON_DARK, 12, hash3(x, cy, z, 17)), 'iron');
        }
      }
    }
  }

  // Mortised horizontal tie-beam (x=2..61, y=27..30, z=7..10)
  for (let x = 2; x <= 61; x += 1) {
    for (let y = 27; y <= 30; y += 1) {
      for (let z = 7; z <= 10; z += 1) {
        if ((y === 27 || y === 30) && (z === 7 || z === 10)) continue;
        g.set(x, y, z, jitterHex(y === 30 ? RAIL_LIGHT : POST_MID, 13, hash3(x, y, z, 23)), 'timber');
      }
    }
  }

  // 3 +1v proud forged iron collar bands + hanging O-ring tethering loops along the rail
  for (const rx of [20, 32, 44]) {
    // Collar band proud around rail
    for (let x = rx - 1; x <= rx; x += 1) {
      for (let y = 26; y <= 31; y += 1) {
        for (let z = 6; z <= 11; z += 1) {
          const isOuter = y === 26 || y === 31 || z === 6 || z === 11;
          if (!isOuter) continue;
          g.set(x, y, z, jitterHex(IRON_DARK, 12, hash3(x, y, z, 29)), 'iron');
        }
      }
    }
    // Hanging iron O-ring tethering loop (y=20..25, z=11..12)
    for (let y = 20; y <= 25; y += 1) {
      for (let x = rx - 2; x <= rx + 1; x += 1) {
        const d = Math.hypot(x - (rx - 0.5), y - 22.5);
        if (d < 1.1 || d > 2.3) continue;
        g.set(x, y, 12, jitterHex(d > 1.7 ? IRON_HIGH : IRON_DARK, 11, hash3(x, y, 12, 37)), 'iron');
      }
    }
    // Eye-bolt connecting ring to collar band
    g.set(rx - 1, 25, 11, jitterHex(IRON_HIGH, 10, hash3(rx - 1, 25, 11, 41)), 'iron');
    g.set(rx, 25, 11, jitterHex(IRON_HIGH, 10, hash3(rx, 25, 11, 43)), 'iron');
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
  const g0 = buildHitchingRailGrid();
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
  name: '粗木系马铁环桩',
  nameEn: 'Wooden Hitching Post & Rail',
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
