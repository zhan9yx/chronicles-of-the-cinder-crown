/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_shepherd_crook_staff.js
 * COMMON-03 standalone starter staff: Shepherd Crook Staff.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_shepherd_crook_staff';
export const VOXEL_SIZE = 0.008;

const GRID_W = 44;
const GRID_H = 226;
const GRID_D = 16;
const SPAN_Y_M = +(219 * VOXEL_SIZE).toFixed(5); // 1.752m in [1.55, 2.15]

export const weaponMeta = Object.freeze({
  standardId: 'weapon.staff',
  weaponClass: 'staff',
  attackClass: 'staff',
  gripMode: 'two_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.036,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.72, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  secondaryGripSocket: Object.freeze({
    parentBoneId: 'grip.L',
    position: Object.freeze([0, 1.08, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, SPAN_Y_M, 0]),
  castOrigin: Object.freeze([0, SPAN_Y_M, 0]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'staff', 'crook', 'oak']),
    mounts: Object.freeze(['hand_r', 'hand_l', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 29) {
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

function buildCrookGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const OAK_DARK = 0x4f3520;
  const OAK_MID = 0x6f4b2c;
  const OAK_LIGHT = 0x8d633b;
  const OAK_BARK = 0x3e2918;
  const ENDGRAIN_DARK = 0x99734a;
  const ENDGRAIN_MID = 0xbc9668;
  const ENDGRAIN_LIGHT = 0xd4b487;

  const cz = 7.5;
  const baseX = 13.5;

  // 1. Main natural oak shaft (y = 0..198) with gentle organic sway & subtle taper
  for (let y = 0; y <= 198; y += 1) {
    const t = y / 198;
    const sway = Math.sin(t * Math.PI * 2.2) * 0.65;
    const cx = baseX + sway;
    const isKnot = (Math.abs(y - 52) <= 2) || (Math.abs(y - 128) <= 2);
    const r = (2.1 + (1 - t) * 0.28 + (isKnot ? 0.35 : 0));

    for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x += 1) {
      for (let z = Math.floor(cz - r - 1); z <= Math.ceil(cz + r + 1); z += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > r) continue;
        const h = hash3(x, y, z, 3);
        if (y <= 1) {
          // Exposed flat-cut endgrain butt cap
          const ring = Math.floor(d * 1.6) % 2 === 0;
          g.set(x, y, z, jitterHex(ring ? ENDGRAIN_LIGHT : ENDGRAIN_DARK, 12, h), 'endgrain');
        } else {
          const grain = Math.sin(x * 1.3 + z * 0.9 + y * 0.12);
          const base = isKnot ? OAK_BARK : (grain > 0.35 ? OAK_LIGHT : (grain < -0.3 ? OAK_DARK : OAK_MID));
          g.set(x, y, z, jitterHex(base, 14, h), 'timber');
        }
      }
    }
  }

  // 2. Classic curved shepherd's crook scroll anchored directly into shaft top (y = 197..218)
  const topShaftX = baseX + Math.sin(Math.PI * 2.2) * 0.65;
  const hookRadX = 11.2;
  const hookRadY = 17.5;
  const hookCenterX = topShaftX + hookRadX;
  const hookCenterY = 198.0;
  const hookSteps = 160;
  for (let i = 0; i <= hookSteps; i += 1) {
    const t = i / hookSteps;
    // Sweep from left (PI) over the top (PI/2) down-right (0) and curl slightly inward (-0.38*PI)
    const angle = Math.PI - t * (Math.PI * 1.38);
    const rx = hookRadX * (1 - Math.max(0, t - 0.65) * 0.35);
    const ry = hookRadY * (1 - Math.max(0, t - 0.72) * 0.28);
    const hx = hookCenterX + Math.cos(angle) * rx;
    const hy = hookCenterY + Math.sin(angle) * ry;
    const r = 2.15 - t * 0.35;
    const isTip = t >= 0.95;

    for (let x = Math.floor(hx - r - 1); x <= Math.ceil(hx + r + 1); x += 1) {
      for (let y = Math.floor(hy - r - 1); y <= Math.ceil(hy + r + 1); y += 1) {
        if (y > 218 || x < 1 || x >= GRID_W - 1) continue;
        for (let z = Math.floor(cz - r - 1); z <= Math.ceil(cz + r + 1); z += 1) {
          const d = Math.hypot(x - hx, y - hy, z - cz);
          if (d > r) continue;
          const h = hash3(x, y, z, 41);
          if (isTip) {
            const ring = Math.floor(d * 1.8) % 2 === 0;
            g.set(x, y, z, jitterHex(ring ? ENDGRAIN_LIGHT : ENDGRAIN_MID, 12, h), 'endgrain');
          } else {
            const grain = Math.sin(t * 16 + x * 0.8 + z * 1.1);
            const base = grain > 0.35 ? OAK_LIGHT : (grain < -0.3 ? OAK_DARK : OAK_MID);
            g.set(x, y, z, jitterHex(base, 14, h), 'timber');
          }
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrCtx, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? 0;
  const g0 = buildCrookGrid();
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
  name: '牧人弯头橡木杖',
  nameEn: 'Shepherd Crook Staff',
  category: 'weapon_tool',
  subKind: 'staff',
  voxelSizeMeters: VOXEL_SIZE,
  standardId: weaponMeta.standardId,
  weaponClass: weaponMeta.weaponClass,
  attackClass: weaponMeta.attackClass,
  gripMode: weaponMeta.gripMode,
  delivery: weaponMeta.delivery,
  weaponMeta,
  gripSocket: weaponMeta.gripSocket,
  secondaryGripSocket: weaponMeta.secondaryGripSocket,
  tipPoint: weaponMeta.tipPoint,
  castOrigin: weaponMeta.castOrigin,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
