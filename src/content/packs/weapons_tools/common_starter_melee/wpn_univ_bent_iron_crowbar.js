/**
 * @file src/content/packs/weapons_tools/common_starter_melee/wpn_univ_bent_iron_crowbar.js
 * COMMON-03 standalone starter weapon: Bent Iron Crowbar.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_bent_iron_crowbar';
export const VOXEL_SIZE = 0.00625;

const GRID_W = 28;
const GRID_H = 122;
const GRID_D = 14;
const SPAN_Y_M = +(115 * VOXEL_SIZE).toFixed(5); // 0.71875m in [0.65, 1.05]

export const weaponMeta = Object.freeze({
  standardId: 'weapon.melee',
  weaponClass: 'hammer_1h',
  attackClass: 'hammer_1h',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.032,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.24, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  tipPoint: Object.freeze([0, SPAN_Y_M, 0]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'hammer_1h', 'crowbar', 'iron']),
    mounts: Object.freeze(['hand_r', 'surface']),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

function hash3(x, y, z, seed = 11) {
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

function buildCrowbarGrid() {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['iron'];
  g._matIndexByKey = new Map([['iron', 1]]);

  const IRON_DARK = 0x3b3f46;
  const IRON_MID = 0x4f555e;
  const IRON_BRIGHT = 0x6b737f;
  const IRON_EDGE = 0x8a929e;
  const RUST_DARK = 0x5c3c28;
  const RUST_MID = 0x7a4f31;
  const SOIL_CRUST = 0x4c3a2a;

  const cz = 6;
  const shaftX = 9;

  // Bottom flared chisel pry blade (y = 0..11)
  for (let y = 0; y <= 11; y += 1) {
    const t = y / 11;
    const zHalf = Math.round(2.8 - t * 1.1);
    const xBack = shaftX - 1;
    const xFront = shaftX + 2 + (y < 4 ? 1 : 0);
    for (let x = xBack; x <= xFront; x += 1) {
      if (y === 0 && x === xFront) continue;
      for (let z = cz - zHalf; z <= cz + zHalf; z += 1) {
        const h = hash3(x, y, z, 3);
        const isEdge = y <= 2;
        const isDirty = (y <= 5 && h > 0.55) || (y <= 2 && Math.abs(z - cz) === zHalf);
        if (isDirty && !isEdge) {
          g.set(x, y, z, jitterHex(h > 0.78 ? SOIL_CRUST : RUST_MID, 14, h), 'soil');
        } else {
          const base = isEdge ? IRON_EDGE : (x === xFront ? IRON_BRIGHT : IRON_MID);
          g.set(x, y, z, jitterHex(base, 14, h), 'iron');
        }
      }
    }
  }

  // Main hexagonal-profile wrought iron shaft (y = 10..96)
  for (let y = 10; y <= 96; y += 1) {
    for (let dx = -1; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 1; dz += 1) {
        // Chamfer corners to suggest octagonal/hex bar cross-section
        if ((dx === -1 || dx === 2) && (dz === -2 || dz === 1)) continue;
        const x = shaftX + dx;
        const z = cz + dz;
        const h = hash3(x, y, z, 7);
        const isRustSpot = (y % 13 < 3 && h > 0.68) || (y > 82 && h > 0.62) || (y < 24 && h > 0.65);
        if (isRustSpot) {
          g.set(x, y, z, jitterHex(h > 0.84 ? RUST_MID : RUST_DARK, 13, h), 'soil');
        } else {
          const base = (dx === 2 || dz === 1) ? IRON_MID : IRON_DARK;
          const shine = (y >= 30 && y <= 55 && dx === 2) ? IRON_BRIGHT : base;
          g.set(x, y, z, jitterHex(shine, 14, h), 'iron');
        }
      }
    }
  }

  // Curved gooseneck claw hook arcing from y=95 up to apex y=114 and curling to +X
  const steps = 64;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const angle = Math.PI - t * (Math.PI * 1.18); // from left (up) over top to down-right
    const radX = 8.2;
    const radY = 10.5;
    const cx = shaftX + radX + Math.cos(angle) * radX;
    const cy = 96 + Math.sin(angle) * radY + (t < 0.25 ? t * 28 : 7.0);
    const ix = Math.round(cx);
    const iy = Math.round(Math.min(114, cy));
    const widthX = t > 0.72 ? 1 : 2;
    const zHalf = t > 0.78 ? 2 : 1;

    for (let dx = -1; dx <= widthX - 1; dx += 1) {
      for (let dz = -zHalf; dz <= zHalf; dz += 1) {
        // Split nail-puller notch at the very tip of the claw
        if (t > 0.86 && dz === 0) continue;
        const x = ix + dx;
        const y = iy;
        const z = cz + dz;
        if (x < 1 || x >= GRID_W - 1 || y < 0 || y >= GRID_H - 1 || z < 1 || z >= GRID_D - 1) continue;
        const h = hash3(x, y, z, 19);
        const isTip = t > 0.84;
        const isRust = !isTip && h > 0.72;
        if (isRust) {
          g.set(x, y, z, jitterHex(RUST_MID, 12, h), 'soil');
        } else {
          const base = isTip ? IRON_EDGE : (t > 0.45 ? IRON_BRIGHT : IRON_MID);
          g.set(x, y, z, jitterHex(base, 14, h), 'iron');
        }
      }
    }
  }

  // Slight thickening weld collar connecting shaft top smoothly into the gooseneck curve
  for (let y = 94; y <= 98; y += 1) {
    for (let x = shaftX - 1; x <= shaftX + 2; x += 1) {
      for (let z = cz - 1; z <= cz + 1; z += 1) {
        const h = hash3(x, y, z, 23);
        g.set(x, y, z, jitterHex(IRON_DARK, 12, h), 'iron');
      }
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrCtx, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? 0;
  const g0 = buildCrowbarGrid();
  const g = lod >= 1 ? downsampleGrid2x(g0, 'iron') : g0;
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
  name: '旧铁弯头撬棍',
  nameEn: 'Bent Iron Crowbar',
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
