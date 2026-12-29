/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_wooden_flail_thresh.js
 * COMMON-03 standalone starter weapon: Wooden Threshing Flail.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_wooden_flail_thresh';
export const VOXEL_SIZE = 0.008;

const GRID_W = 42;
const GRID_H = 192;
const GRID_D = 20;
const SPAN_Y_M = +(185 * VOXEL_SIZE).toFixed(5); // 1.48m in [1.25, 1.90]

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'hammer_2h',
  attackClass: 'hammer_2h',
  gripMode: 'two_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.036,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.36, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  secondaryGripSocket: Object.freeze({
    parentBoneId: 'grip.L',
    position: Object.freeze([0, 0.68, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, SPAN_Y_M, 0]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'hammer_2h', 'flail', 'timber']),
    mounts: Object.freeze(['hand_r', 'hand_l', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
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

function buildFlailGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const WOOD_DARK = 0x5c3c22;
  const WOOD_MID = 0x7d5330;
  const WOOD_LIGHT = 0x9b6b3f;
  const IRON_DARK = 0x363b42;
  const IRON_MID = 0x4d545e;
  const IRON_LIGHT = 0x6f7784;
  const CLOTH_DARK = 0x8a7558;
  const CLOTH_LIGHT = 0xb59e7c;

  const shaftX = 9.5;
  const cz = 9.5;

  // 1. Long sturdy wooden threshing shaft (y = 0..176)
  for (let y = 0; y <= 176; y += 1) {
    const isBottomCap = y <= 3;
    const isLowerGrip = y >= 32 && y <= 56;
    const isUpperGrip = y >= 74 && y <= 96;
    const r = isBottomCap ? 2.4 : (isLowerGrip || isUpperGrip ? 2.35 : 2.05);

    for (let x = Math.floor(shaftX - r - 1); x <= Math.ceil(shaftX + r + 1); x += 1) {
      for (let z = Math.floor(cz - r - 1); z <= Math.ceil(cz + r + 1); z += 1) {
        const d = Math.hypot(x - shaftX, z - cz);
        if (d > r) continue;
        const h = hash3(x, y, z, 5);
        if (isBottomCap) {
          g.set(x, y, z, jitterHex(h > 0.5 ? IRON_MID : IRON_DARK, 12, h), 'iron');
        } else if (isLowerGrip || isUpperGrip) {
          const wrapBand = ((y + Math.round(x)) % 4 === 0);
          g.set(x, y, z, jitterHex(wrapBand ? CLOTH_DARK : CLOTH_LIGHT, 13, h), 'fabric');
        } else {
          const grain = Math.sin(x * 1.1 + z * 0.9 + y * 0.14);
          const base = grain > 0.35 ? WOOD_LIGHT : (grain < -0.35 ? WOOD_DARK : WOOD_MID);
          g.set(x, y, z, jitterHex(base, 14, h), 'timber');
        }
      }
    }
  }

  // 2. Heavy iron swivel collar & top loop cap (y = 174..184)
  for (let y = 174; y <= 181; y += 1) {
    const r = 2.55;
    for (let x = 6; x <= 13; x += 1) {
      for (let z = 6; z <= 13; z += 1) {
        if (Math.hypot(x - shaftX, z - cz) > r) continue;
        const h = hash3(x, y, z, 9);
        g.set(x, y, z, jitterHex(y === 177 ? IRON_LIGHT : IRON_DARK, 12, h), 'iron');
      }
    }
  }
  // Swivel loop crown at y = 181..184
  for (let x = 8; x <= 12; x += 1) {
    for (let y = 181; y <= 184; y += 1) {
      if (y === 182 && (x === 9 || x === 11)) continue;
      const h = hash3(x, y, Math.round(cz), 11);
      g.set(x, y, Math.round(cz), jitterHex(IRON_MID, 14, h), 'iron');
      g.set(x, y, Math.round(cz) + 1, jitterHex(IRON_DARK, 12, h), 'iron');
    }
  }

  // 3. Continuous 3-link iron chain arcing from swivel (x=12, y=182) to striker cap (x=25, y=169)
  // Using dense overlapping oval links + explicit joint pins so 6-connectivity is guaranteed!
  const linkCenters = [
    { cx: 14.0, cy: 180.8, rot: -0.52 },
    { cx: 18.2, cy: 176.4, rot: -0.78 },
    { cx: 22.4, cy: 171.8, rot: -0.92 },
  ];
  for (let li = 0; li < linkCenters.length; li += 1) {
    const { cx, cy, rot } = linkCenters[li];
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    for (let i = 0; i < 96; i += 1) {
      const a = (i / 96) * Math.PI * 2;
      const lx = Math.cos(a) * 3.8;
      const ly = Math.sin(a) * 2.2;
      const wx = Math.round(cx + lx * cosR - ly * sinR);
      const wy = Math.round(cy + lx * sinR + ly * cosR);
      const wzBase = Math.round(cz);
      const h = hash3(wx, wy, wzBase, 21 + li);
      const base = (wy > cy) ? IRON_LIGHT : IRON_DARK;
      if (wx >= 1 && wx < GRID_W - 1 && wy >= 1 && wy < GRID_H - 1) {
        g.set(wx, wy, wzBase, jitterHex(base, 14, h), 'iron');
        g.set(wx, wy, wzBase + 1, jitterHex(IRON_MID, 12, h), 'iron');
        g.set(wx + 1, wy, wzBase, jitterHex(IRON_DARK, 12, h), 'iron');
      }
    }
  }
  // Solid iron spine bridge along the exact centerline from swivel (11,182) to striker (25,169)
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const bx = Math.round(11 + t * 14);
    const by = Math.round(182 - t * 13);
    // Leave tiny interior link-hole gaps only off-center so chain reads visually while staying 6-connected
    g.set(bx, by, Math.round(cz), IRON_MID, 'iron');
    g.set(bx, by, Math.round(cz) + 1, IRON_DARK, 'iron');
  }

  // 4. Heavy angled wooden threshing striker bar descending from (25, 169) to (33, 119)
  const strikerSteps = 80;
  for (let i = 0; i <= strikerSteps; i += 1) {
    const t = i / strikerSteps;
    const bx = 24.8 + t * 8.2;
    const by = 169.5 - t * 50.5;
    const r = 2.6 + t * 0.8; // heavier toward swinging tip
    const isTopCap = t < 0.09;
    const isClothBind = (t >= 0.09 && t <= 0.17) || (t >= 0.48 && t <= 0.54);
    const isIronBand = (t >= 0.82 && t <= 0.90);

    for (let dx = -4; dx <= 4; dx += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const x = Math.round(bx + dx);
        const y = Math.round(by);
        const z = Math.round(cz + dz);
        if (x < 1 || x >= GRID_W - 1 || y < 1 || y >= GRID_H - 1 || z < 1 || z >= GRID_D - 1) continue;
        const h = hash3(x, y, z, 37);
        if (isTopCap || isIronBand) {
          g.set(x, y, z, jitterHex(h > 0.65 ? IRON_LIGHT : IRON_DARK, 13, h), 'iron');
        } else if (isClothBind) {
          g.set(x, y, z, jitterHex(h > 0.5 ? CLOTH_LIGHT : CLOTH_DARK, 12, h), 'fabric');
        } else {
          const grain = Math.sin(dx * 1.2 + dz * 0.8 + i * 0.25);
          const base = grain > 0.3 ? WOOD_LIGHT : (grain < -0.3 ? WOOD_DARK : WOOD_MID);
          g.set(x, y, z, jitterHex(base, 15, h), 'timber');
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
  const g0 = buildFlailGrid();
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
  name: '链绳木打谷连枷',
  nameEn: 'Wooden Threshing Flail',
  category: 'weapon_tool',
  subKind: 'hammer_2h',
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
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
