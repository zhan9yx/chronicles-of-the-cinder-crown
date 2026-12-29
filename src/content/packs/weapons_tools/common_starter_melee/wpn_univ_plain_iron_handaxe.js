/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_plain_iron_handaxe.js
 * COMMON-03 standalone starter weapon: Plain Forged Handaxe.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_plain_iron_handaxe';
export const VOXEL_SIZE = 0.00625;

const GRID_W = 36;
const GRID_H = 116;
const GRID_D = 14;
const SPAN_Y_M = +(109 * VOXEL_SIZE).toFixed(5); // 0.68125m in [0.65, 1.05]

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'axe_1h',
  attackClass: 'axe_1h',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.034,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.16, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, SPAN_Y_M, 0]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'axe_1h', 'handaxe', 'forged_metal']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 43) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
}

function jitterHex(baseHex, amount, h) {
  const d = Math.round((h - 0.5) * 2 * amount);
  const r = clampByte(((baseHex >>> 16) & 0xff) + d);
  const g = clampByte(((baseHex >>> 8) & 0xff) + d);
  const b = clampByte((baseHex & 0xff) + d);
  return (r << 16) | (g << 8) | b;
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

function buildHandaxeGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const ASH_DARK = 0x5f4228;
  const ASH_MID = 0x825e3b;
  const ASH_LIGHT = 0xa47a4f;
  const FORGE_DARK = 0x2c3037;
  const FORGE_MID = 0x434952;
  const FORGE_LIGHT = 0x67707e;
  const EDGE_STEEL = 0x9aa4b2;

  const cz = 6.5;

  // 1. Ergonomic S-curved ash haft (y = 0..108) with flared fawn's-foot pommel
  for (let y = 0; y <= 108; y += 1) {
    const t = y / 108;
    const curve = Math.sin(t * Math.PI * 1.45 - 0.35) * 1.4;
    const cx = 11.5 + curve - (y < 6 ? (6 - y) * 0.45 : 0);
    const xHalf = y < 6 ? 3.2 : (y > 88 ? 2.6 : 2.3);
    const zHalf = y < 6 ? 2.0 : 1.7;

    for (let x = Math.floor(cx - xHalf); x <= Math.ceil(cx + xHalf); x += 1) {
      for (let z = Math.floor(cz - zHalf); z <= Math.ceil(cz + zHalf); z += 1) {
        const dx = (x - cx) / xHalf;
        const dz = (z - cz) / zHalf;
        if (dx * dx + dz * dz > 1.0) continue;
        const h = hash3(x, y, z, 7);
        const grain = Math.sin(x * 1.1 + y * 0.16);
        const base = grain > 0.32 ? ASH_LIGHT : (grain < -0.32 ? ASH_DARK : ASH_MID);
        g.set(x, y, z, jitterHex(base, 14, h), 'timber');
      }
    }
  }

  // 2. Heavy forged iron eye socket & poll (y = 85..104)
  for (let y = 85; y <= 104; y += 1) {
    for (let x = 5; x <= 16; x += 1) {
      const zHalf = x < 9 ? 2.2 : 2.7;
      for (let z = Math.floor(cz - zHalf); z <= Math.ceil(cz + zHalf); z += 1) {
        if (Math.abs(z - cz) > zHalf) continue;
        const h = hash3(x, y, z, 19);
        const isPollEdge = x <= 6;
        g.set(x, y, z, jitterHex(isPollEdge ? FORGE_LIGHT : FORGE_DARK, 13, h), 'forged_metal');
      }
    }
  }

  // 3. Flared bearded cutting blade sweeping out toward +X (y = 75..107)
  for (let x = 15; x <= 32; x += 1) {
    const t = (x - 15) / 17;
    const yLo = Math.round(86 - t * 11.5);
    const yHi = Math.round(103 + t * 3.8);
    // Blade edge curvature pulls back slightly at top & bottom corners
    const xCurvePull = Math.abs((yLo + yHi) / 2 - 92) * 0.1;
    if (x > 31 - xCurvePull) continue;

    for (let y = yLo; y <= yHi; y += 1) {
      const vy = (y - yLo) / Math.max(1, yHi - yLo);
      const convexDist = Math.abs(vy - 0.5) * 2; // 0 center, 1 corners
      if (x > 32 - convexDist * 2.8) continue;

      const isCuttingEdge = x >= 29 - convexDist * 2.4;
      const isBevel = x >= 25 - convexDist * 2.0;
      const zHalf = isCuttingEdge ? 0.8 : (isBevel ? 1.4 : (2.4 - t * 1.1));

      for (let z = Math.floor(cz - zHalf); z <= Math.ceil(cz + zHalf); z += 1) {
        if (Math.abs(z - cz) > zHalf) continue;
        const h = hash3(x, y, z, 31);
        const base = isCuttingEdge ? EDGE_STEEL : (isBevel ? FORGE_LIGHT : (t > 0.35 ? FORGE_MID : FORGE_DARK));
        g.set(x, y, z, jitterHex(base, 14, h), 'forged_metal');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrCtx, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? 0;
  const g0 = buildHandaxeGrid();
  const g = lod >= 1 ? downsampleGrid2x(g0, 'timber') : g0;
  return finish(ITEM_ID, g, ctx, {
    atomicSpec,
    weaponMeta,
    furnishingMeta,
    voxelPitchM: VOXEL_SIZE,
  });
}

export function buildVisual(ctx = {}) {
  return build(ctx);
}

export function createInstance(ctx = {}) {
  return build(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  name: '粗锻单手铁斧',
  nameEn: 'Plain Forged Handaxe',
  category: 'weapon_tool',
  subKind: 'axe_1h',
  voxelSizeMeters: VOXEL_SIZE,
  standardId: weaponMeta.standardId,
  weaponClass: weaponMeta.weaponClass,
  attackClass: weaponMeta.attackClass,
  gripMode: weaponMeta.gripMode,
  delivery: weaponMeta.delivery,
  weaponMeta,
  gripSocket: weaponMeta.gripSocket,
  tipPoint: weaponMeta.tipPoint,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
