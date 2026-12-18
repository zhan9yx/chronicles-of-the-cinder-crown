/**
 * @file item_potion_bottle.js
 * Portable Hard-Goods Prop (PI5-W4): 软木塞琥珀药剂瓶 (pi_item_potion_bottle)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const ASSET_ID = 'pi_item_potion_bottle';
export const VOXEL_SIZE_M = 0.008;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['potion_bottle']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.112, 0.208, 0.112]) }),
    ]),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(14, 26, 14, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['glass', 'glaze', 'endgrain', 'plaster', 'brass', 'matte_voxel'],
  });

  const cx = 6.5;
  const cz = 6.5;

  // Bulbous amber apothecary bottle body (y = 0..16)
  for (let y = 0; y <= 16; y++) {
    let r;
    if (y === 0) r = 5.0;
    else if (y === 1) r = 5.6;
    else if (y <= 11) {
      const t = (y - 6) / 6;
      r = 6.2 - 0.85 * t * t;
    } else {
      const t = (y - 11) / 5;
      r = 5.5 * (1 - t) + 2.3 * t;
    }
    for (let z = 0; z < 14; z++) {
      for (let x = 0; x < 14; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > r) continue;
        const isShell = d >= r - 1.15 || y <= 1 || y >= 15;
        if (isShell) {
          // Front parchment apothecary label (y = 4..10, z >= 10)
          if (y >= 4 && y <= 10 && z >= 10 && Math.abs(x - cx) <= 3.6) {
            const isBorder = y === 4 || y === 10 || Math.abs(x - cx) >= 3.0;
            const isInk = !isBorder && (y === 6 || y === 8) && Math.abs(x - cx) <= 2.2 && ((x + y) % 2 === 0);
            if (isInk) {
              grid.set(x, y, z, 0x3b2c20, 'matte_voxel');
            } else {
              grid.set(x, y, z, isBorder ? 0xd9c7a3 : 0xf2e6cc, 'plaster');
            }
          } else {
            const shade = y <= 1 ? 0x8f4914 : (x < cx && z > cz ? 0xf2a93b : 0xc9731e);
            grid.set(x, y, z, shade, 'glass');
          }
        } else if (y <= 12) {
          // Rich glowing amber-ruby potion core inside
          const col = y >= 11 ? 0xf5b342 : 0xb84014;
          grid.set(x, y, z, col, 'glaze');
        }
      }
    }
  }

  // Slender bottle neck (y = 17..20) + brass neck wire collar (y = 18) + flared lip (y = 21)
  for (let y = 17; y <= 21; y++) {
    const r = y === 21 ? 3.2 : y === 18 ? 2.65 : 2.3;
    for (let z = 0; z < 14; z++) {
      for (let x = 0; x < 14; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > r) continue;
        if (y === 18 && d >= 2.0) {
          grid.set(x, y, z, 0xcfa03a, 'brass');
        } else if (d >= 1.2 || y === 21) {
          grid.set(x, y, z, y === 21 ? 0xe89b32 : 0xb5641a, 'glass');
        }
      }
    }
  }

  // Tapered porous cork stopper (y = 21..25)
  for (let y = 21; y <= 25; y++) {
    const r = y === 21 ? 1.7 : y <= 23 ? 2.05 : y === 24 ? 2.25 : 2.1;
    for (let z = 0; z < 14; z++) {
      for (let x = 0; x < 14; x++) {
        if (Math.hypot(x - cx, z - cz) <= r) {
          const n = hash3(x, y, z);
          const corkCol = n < 0.25 ? 0x8a6139 : n < 0.7 ? 0xb0804e : 0xc99a64;
          grid.set(x, y, z, corkCol, 'endgrain');
        }
      }
    }
  }

  ctx.inspectGrid?.(grid, 'root');
  return buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.9,
    heightGroundShade: 0.12,
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  name: '软木塞琥珀药剂瓶',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
