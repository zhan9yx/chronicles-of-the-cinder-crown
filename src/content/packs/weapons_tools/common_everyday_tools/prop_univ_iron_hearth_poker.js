/**
 * @file src/content/packs/weapons_tools/common_everyday_tools/prop_univ_iron_hearth_poker.js
 * COMMON-07 prop.small: Plain Iron Hearth Poker (铁匠扭柄拨火棍).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_iron_hearth_poker';
export const VOXEL_SIZE = 0.008;

const MAT_KEYS = Object.freeze(['iron', 'forged_metal']);
const GRID_W = 96;
const GRID_H = 14;
const GRID_D = 20;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', 'workshop_prop', 'hearth_poker']),
    mounts: Object.freeze(['tabletop', 'ground']),
  }),
});

export const furnishingMeta = Object.freeze({
  standardId: 'prop.small',
  subKind: 'workshop_prop',
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 79) {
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

function buildPokerGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['iron'];
  g._matIndexByKey = new Map([['iron', 1]]);

  const IRON_DARK = 0x26292e;
  const IRON_MID = 0x3b4048;
  const FORGED_A = 0x525862;
  const FORGED_B = 0x676f7b;
  const FORGED_DARK = 0x343942;

  const cz = 9;

  // Rear looped hanging ring handle (x=1..12, z=4..14, y=0..2)
  for (let x = 1; x <= 12; x += 1) {
    for (let z = 4; z <= 14; z += 1) {
      const rx = (x - 6.5) / 5.5;
      const rz = (z - cz) / 5.0;
      const d = Math.hypot(rx, rz);
      if (d < 0.52 || d > 1.05) continue;
      for (let y = 0; y <= 2; y += 1) {
        const h = hash3(x, y, z, 5);
        g.set(x, y, z, jitterHex(y === 2 ? IRON_MID : IRON_DARK, 12, h), 'iron');
      }
    }
  }

  // Spiral-twisted forged central grip bar (x=13..42)
  for (let x = 13; x <= 42; x += 1) {
    const isCollar = x <= 14 || x >= 41;
    const phase = (x - 15) * 0.72;
    for (let y = 0; y <= (isCollar ? 3 : 3); y += 1) {
      for (let z = 6; z <= 12; z += 1) {
        const dy = y - 1.5;
        const dz = z - cz;
        if (isCollar) {
          if (Math.hypot(dy, dz) > 2.2) continue;
        } else {
          const twistOffset = Math.sin(phase) * 0.65;
          if (Math.abs(dz - twistOffset) > 1.55) continue;
          if (Math.abs(dy) > 1.65) continue;
        }
        const h = hash3(x, y, z, 11);
        const ridge = Math.cos(phase + dz * 1.1 + dy * 1.1);
        const col = isCollar
          ? jitterHex(FORGED_B, 14, h)
          : jitterHex(ridge > 0.25 ? FORGED_A : FORGED_DARK, 13, h);
        g.set(x, y, z, col, 'forged_metal');
      }
    }
  }

  // Forged shank (x=43..78) & pointed spear tip (x=79..94)
  for (let x = 43; x <= 94; x += 1) {
    const isTip = x >= 79;
    const hwZ = isTip ? Math.max(0.4, 1.3 - (x - 79) * 0.08) : 1.05;
    const hMax = isTip ? Math.max(0, Math.round(2 - (x - 79) * 0.12)) : 2;
    for (let y = 0; y <= hMax; y += 1) {
      for (let z = Math.floor(cz - hwZ); z <= Math.ceil(cz + hwZ); z += 1) {
        if (z < 0 || z >= GRID_D) continue;
        const h = hash3(x, y, z, 23);
        const col = isTip && x >= 88
          ? jitterHex(FORGED_A, 12, h)
          : jitterHex(y === hMax ? IRON_MID : IRON_DARK, 12, h);
        g.set(x, y, z, col, 'iron');
      }
    }
  }

  // 90-degree curved ash-raking side hook (x=77..83, z=10..18, y=0..2)
  for (let z = 10; z <= 18; z += 1) {
    const hx = z <= 14 ? 78 : 78 + (z - 14);
    for (let dx = -1; dx <= 0; dx += 1) {
      const gx = hx + dx;
      if (gx < 0 || gx >= GRID_W) continue;
      const hMax = z >= 17 ? 1 : 2;
      for (let y = 0; y <= hMax; y += 1) {
        const h = hash3(gx, y, z, 37);
        g.set(gx, y, z, jitterHex(y === hMax ? IRON_MID : IRON_DARK, 12, h), 'iron');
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
  const g0 = buildPokerGrid();
  const lod = opts.lodLevel ?? ctx.lodLevel ?? 0;
  const g = lod >= 1 ? downsampleGrid2x(g0, 'iron') : g0;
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
  name: '铁匠扭柄拨火棍',
  nameEn: 'Plain Iron Hearth Poker',
  category: 'prop',
  standardId: 'prop.small',
  subKind: 'workshop_prop',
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
