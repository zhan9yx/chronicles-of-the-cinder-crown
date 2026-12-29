/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_crude_blacksmith_hammer.js
 * COMMON-03 standalone starter weapon: Worn Apprentice Hammer.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_crude_blacksmith_hammer';
export const VOXEL_SIZE = 0.00625;

const GRID_W = 38;
const GRID_H = 116;
const GRID_D = 16;
const SPAN_Y_M = +(108 * VOXEL_SIZE).toFixed(5); // 0.675m in [0.65, 1.05]

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'hammer_1h',
  attackClass: 'hammer_1h',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.036,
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
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'hammer_1h', 'blacksmith_hammer', 'forged_metal']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 53) {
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

function buildHammerGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const OAK_DARK = 0x573b22;
  const OAK_MID = 0x785231;
  const OAK_LIGHT = 0x996d43;
  const HIDE_DARK = 0x3b2a1d;
  const HIDE_MID = 0x593e29;
  const HIDE_LIGHT = 0x735238;
  const FORGE_DARK = 0x2a2e35;
  const FORGE_MID = 0x424852;
  const FORGE_LIGHT = 0x626b78;
  const FACE_STEEL = 0x8d97a6;

  const cx = 18.5;
  const cz = 7.5;

  // 1. Sturdy oak hammer handle (y = 0..107) with wrapped leather grip zone (y = 6..32)
  for (let y = 0; y <= 107; y += 1) {
    const isPommel = y <= 4;
    const isGrip = y >= 6 && y <= 32;
    const xHalf = isPommel ? 3.2 : (isGrip ? 2.6 : 2.35);
    const zHalf = isPommel ? 2.6 : (isGrip ? 2.3 : 2.05);

    for (let x = Math.floor(cx - xHalf); x <= Math.ceil(cx + xHalf); x += 1) {
      for (let z = Math.floor(cz - zHalf); z <= Math.ceil(cz + zHalf); z += 1) {
        const dx = (x - cx) / xHalf;
        const dz = (z - cz) / zHalf;
        if (dx * dx + dz * dz > 1.0) continue;
        const h = hash3(x, y, z, 13);
        const onOuter = (dx * dx + dz * dz > 0.56);
        if (isGrip && onOuter) {
          const seam = ((y + Math.round(x)) % 4 === 0);
          g.set(x, y, z, jitterHex(seam ? HIDE_DARK : (h > 0.5 ? HIDE_LIGHT : HIDE_MID), 12, h), 'fur');
        } else {
          const grain = Math.sin(x * 1.1 + z * 0.8 + y * 0.14);
          const base = grain > 0.35 ? OAK_LIGHT : (grain < -0.35 ? OAK_DARK : OAK_MID);
          g.set(x, y, z, jitterHex(base, 14, h), 'timber');
        }
      }
    }
  }

  // 2. Heavy worn blacksmith hammer head (x = 5..33, y = 89..104)
  for (let x = 5; x <= 33; x += 1) {
    let yLo = 90;
    let yHi = 103;
    let zHalf = 4.6;

    if (x < 14) {
      // Cross-peen wedge tapering smoothly on -X
      const t = (14 - x) / 9;
      yLo = Math.round(90 + t * 4.5);
      yHi = Math.round(103 - t * 4.5);
      zHalf = 4.6 - t * 0.4;
    } else if (x > 25) {
      // Slightly necked collar then mushroomed flat striking face on +X
      const isFace = x >= 31;
      yLo = isFace ? 89 : 91;
      yHi = isFace ? 104 : 102;
      zHalf = isFace ? 5.2 : 4.3;
    }

    for (let y = yLo; y <= yHi; y += 1) {
      for (let z = Math.floor(cz - zHalf); z <= Math.ceil(cz + zHalf); z += 1) {
        if (Math.abs(z - cz) > zHalf) continue;
        // Chamfer head corners for classic octagonal blacksmith silhouette
        const dyEdge = (y === yLo || y === yHi);
        const dzEdge = Math.abs(z - cz) >= zHalf - 0.8;
        if (dyEdge && dzEdge) continue;

        const h = hash3(x, y, z, 29);
        const isStrikingFace = (x >= 32 || x <= 6);
        const isBevel = (x >= 30 || x <= 8 || dyEdge);
        const base = isStrikingFace ? FACE_STEEL : (isBevel ? FORGE_LIGHT : (h > 0.5 ? FORGE_MID : FORGE_DARK));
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
  const g0 = buildHammerGrid();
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
  name: '磨损铁匠平头锤',
  nameEn: 'Worn Apprentice Hammer',
  category: 'weapon_tool',
  subKind: 'hammer_1h',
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
