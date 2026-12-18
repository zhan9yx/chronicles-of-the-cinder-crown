/**
 * @file item_coin_pouch.js
 * Portable Hard-Goods Prop (PI5-W1): 压花铜扣钱袋 (pi_item_coin_pouch)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const ASSET_ID = 'pi_item_coin_pouch';
export const VOXEL_SIZE_M = 0.008;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['coin_pouch']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.128, 0.168, 0.12]) }),
    ]),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(20, 22, 18, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['matte_voxel', 'brass', 'thatch'],
  });

  const cx = 9.5;
  const cz = 8.5;
  // Plump leather-bound hard coin pouch body (y = 0..14)
  for (let y = 0; y <= 14; y++) {
    const dy = (y - 6.5) / 7.5;
    const bulge = Math.sqrt(Math.max(0.15, 1 - dy * dy));
    const rx = 7.8 * bulge;
    const rz = 6.8 * bulge;
    for (let z = 0; z < 18; z++) {
      for (let x = 0; x < 20; x++) {
        const u = (x - cx) / rx;
        const v = (z - cz) / rz;
        if (u * u + v * v <= 1.0) {
          const ridge = Math.abs(Math.sin(Math.atan2(v, u) * 4)) > 0.85;
          const col = ridge ? 0x6b3f24 : (hash3(x, y, z) > 0.5 ? 0x854f2d : 0x774627);
          grid.set(x, y, z, col, 'matte_voxel');
        }
      }
    }
  }
  // Cinched hemp cord neck (y = 14..16)
  for (let y = 14; y <= 16; y++) {
    for (let z = 0; z < 18; z++) {
      for (let x = 0; x < 20; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= 4.3) {
          grid.set(x, y, z, y === 15 ? 0xc29b58 : 0xa68043, 'thatch');
        }
      }
    }
  }
  // Flared rigid leather collar + embossed brass front clasp & peeking gold coins (y = 17..21)
  for (let y = 17; y <= 20; y++) {
    const r = 3.6 + (y - 17) * 0.7;
    for (let z = 0; z < 18; z++) {
      for (let x = 0; x < 20; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= r && d >= r - 1.5) {
          grid.set(x, y, z, 0x7c4a2a, 'matte_voxel');
        } else if (d < r - 1.5 && y <= 19) {
          grid.set(x, y, z, ((x + z) & 1) ? 0xf5c542 : 0xdba428, 'brass');
        }
      }
    }
  }
  // Front hammered brass emblem buckle
  grid.box(8, 7, 14, 11, 10, 16, 0xd9a432, 'brass');
  grid.box(9, 8, 15, 10, 9, 16, 0xf6d365, 'brass');

  ctx.inspectGrid?.(grid, 'root');
  return buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.92,
    heightGroundShade: 0.12,
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  name: '压花铜扣钱袋',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
