/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_notched_bone_knife.js
 * COMMON-03 standalone starter dagger: Notched Bone Knife.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_notched_bone_knife';
export const VOXEL_SIZE = 0.00625;

const GRID_W = 18;
const GRID_H = 54;
const GRID_D = 12;
const SPAN_Y_M = +(48 * VOXEL_SIZE).toFixed(5); // 0.30m in [0.28, 0.45]
const BLADE_THICKNESS_M = +(3 * VOXEL_SIZE).toFixed(5); // 0.01875m <= 0.035m

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'dagger',
  attackClass: 'dagger',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.030,
  bladeThicknessMeters: BLADE_THICKNESS_M,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.06, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, SPAN_Y_M, 0]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'dagger', 'bone_knife', 'plaster']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 31) {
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

function buildBoneKnifeGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);

  const BONE_EDGE = 0xf0ead6;
  const BONE_LIGHT = 0xe0d6bc;
  const BONE_MID = 0xc9b996;
  const BONE_DARK = 0xa8926e;
  const WOOD_DARK = 0x52341d;
  const WOOD_MID = 0x6e4729;
  const HIDE_DARK = 0x3b2a1e;
  const HIDE_MID = 0x593d29;
  const HIDE_LIGHT = 0x735036;

  const cx = 8;
  const cz = 5;

  // 1. Wood pommel & handle core (y = 0..17) with spiral leather rawhide wrap
  for (let y = 0; y <= 17; y += 1) {
    const isPommel = y <= 2;
    const xMin = isPommel ? cx - 2 : cx - 1;
    const xMax = isPommel ? cx + 2 : cx + 2;
    const zMin = isPommel ? cz - 2 : cz - 1;
    const zMax = isPommel ? cz + 2 : cz + 2;

    for (let x = xMin; x <= xMax; x += 1) {
      for (let z = zMin; z <= zMax; z += 1) {
        const h = hash3(x, y, z, 11);
        const onSurface = (x === xMin || x === xMax || z === zMin || z === zMax);
        const isWrap = y >= 4 && y <= 16 && onSurface && ((y + x + z) % 3 !== 0);
        if (isWrap) {
          g.set(x, y, z, jitterHex((y % 4 === 0) ? HIDE_LIGHT : HIDE_MID, 12, h), 'fur');
        } else {
          g.set(x, y, z, jitterHex(h > 0.5 ? WOOD_MID : WOOD_DARK, 12, h), 'timber');
        }
      }
    }
  }

  // 2. Heavy leather cross-lashed guard bolster (y = 17..20)
  for (let y = 17; y <= 20; y += 1) {
    const xPad = y === 18 || y === 19 ? 4 : 3;
    for (let x = cx - xPad + 1; x <= cx + xPad; x += 1) {
      for (let z = cz - 2; z <= cz + 2; z += 1) {
        const h = hash3(x, y, z, 15);
        g.set(x, y, z, jitterHex(h > 0.6 ? HIDE_LIGHT : HIDE_DARK, 12, h), 'fur');
      }
    }
  }

  // 3. Slim carved bone blade (y = 20..47, strictly 2..3 voxels thick in Z => <= 0.01875m)
  for (let y = 20; y <= 47; y += 1) {
    const t = (y - 20) / 27;
    const curve = Math.sin(t * Math.PI * 0.7) * 0.8;
    const xBack = Math.round(cx - 1.5 + curve * 0.4 + t * 2.2);
    const width = Math.max(1, Math.round(4.6 * (1 - t * 0.78)));
    const xEdge = xBack + width;

    // 3 notched serrations along the upper-back spine
    const isNotch = (y === 27 || y === 33 || y === 39);
    const effBack = isNotch ? xBack + 1 : xBack;

    for (let x = effBack; x <= xEdge; x += 1) {
      const isEdge = x === xEdge;
      const isBack = x === effBack;
      // Slim Z profile: 3 vox at spine/body, 2 vox at sharp beveled edge, 1 vox at tip
      const zMin = t > 0.82 ? cz : (isEdge ? cz : cz - 1);
      const zMax = t > 0.82 ? cz + 1 : cz + 1;
      for (let z = zMin; z <= zMax; z += 1) {
        const h = hash3(x, y, z, 27);
        const base = isEdge ? BONE_EDGE : (isBack ? BONE_DARK : (t < 0.25 ? BONE_MID : BONE_LIGHT));
        g.set(x, y, z, jitterHex(base, 12, h), 'plaster');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrCtx, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? 0;
  const g0 = buildBoneKnifeGrid();
  const g = lod >= 1 ? downsampleGrid2x(g0, 'plaster') : g0;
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
  name: '磨刃粗骨匕首',
  nameEn: 'Notched Bone Knife',
  category: 'weapon_tool',
  subKind: 'dagger',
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
