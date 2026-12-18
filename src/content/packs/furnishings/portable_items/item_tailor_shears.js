/**
 * @file item_tailor_shears.js
 * Portable Hard-Goods Prop (PI5-W4): 精钢裁缝大剪 (pi_item_tailor_shears)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const ASSET_ID = 'pi_item_tailor_shears';
export const VOXEL_SIZE_M = 0.008;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['tailor_shears']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.192, 0.048, 0.128]) }),
    ]),
  }),
});

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(24, 6, 16, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['forged_metal', 'metal', 'iron', 'brass'],
  });

  // Lower blade (y = 0..1): runs from left shank (x = 9, z = 8) to sharp tip (x = 23, z = 11)
  for (let x = 9; x <= 23; x++) {
    const t = (x - 9) / 14;
    const zc = 7.6 + t * 3.2;
    const halfW = (1 - t) * 1.45 + 0.35;
    for (let z = 0; z < 16; z++) {
      const dz = Math.abs(z - zc);
      if (dz <= halfW) {
        const isEdge = z < zc;
        grid.set(x, 0, z, isEdge ? 0xd9e1e8 : 0x9aa4ae, 'forged_metal');
        if (dz <= halfW * 0.72 && x <= 21) {
          grid.set(x, 1, z, isEdge ? 0xe3ebf2 : 0xb2bcc6, 'metal');
        }
      }
    }
  }

  // Upper blade (y = 2..3): crosses at pivot (x = 12, z = 8) to sharp tip (x = 23, z = 5)
  for (let x = 9; x <= 23; x++) {
    const t = (x - 9) / 14;
    const zc = 8.4 - t * 3.2;
    const halfW = (1 - t) * 1.45 + 0.35;
    for (let z = 0; z < 16; z++) {
      const dz = Math.abs(z - zc);
      if (dz <= halfW) {
        const isEdge = z > zc;
        grid.set(x, 2, z, isEdge ? 0xe5edf5 : 0xa5afb8, 'forged_metal');
        if (dz <= halfW * 0.72 && x <= 21) {
          grid.set(x, 3, z, isEdge ? 0xf0f6fc : 0xc0cad4, 'metal');
        }
      }
    }
  }

  // Raised brass pivot bolt & nut at crossing (x = 11..13, z = 7..9, y = 0..4)
  for (let y = 0; y <= 4; y++) {
    for (let z = 7; z <= 9; z++) {
      for (let x = 11; x <= 13; x++) {
        if (Math.hypot(x - 12, z - 8) <= (y === 4 ? 0.9 : 1.25)) {
          grid.set(x, y, z, y === 4 ? 0xf0c754 : 0xc9982c, 'brass');
        }
      }
    }
  }

  // Large oval finger bow (blackened iron, x = 0..9, z = 8..15, y = 0..2)
  for (let z = 8; z <= 15; z++) {
    for (let x = 0; x <= 9; x++) {
      const nx = (x - 4.5) / 4.4;
      const nz = (z - 11.6) / 3.3;
      const d = Math.hypot(nx, nz);
      if (d <= 1.0 && d >= 0.52) {
        grid.set(x, 0, z, 0x2a2d33, 'iron');
        grid.set(x, 1, z, 0x393e46, 'iron');
        if (d <= 0.88 && d >= 0.62) grid.set(x, 2, z, 0x484e57, 'iron');
      }
    }
  }

  // Smaller round thumb bow (blackened iron, x = 2..9, z = 0..7, y = 0..2)
  for (let z = 0; z <= 7; z++) {
    for (let x = 2; x <= 9; x++) {
      const nx = (x - 5.5) / 3.4;
      const nz = (z - 3.6) / 3.2;
      const d = Math.hypot(nx, nz);
      if (d <= 1.0 && d >= 0.48) {
        grid.set(x, 0, z, 0x2a2d33, 'iron');
        grid.set(x, 1, z, 0x393e46, 'iron');
        if (d <= 0.88 && d >= 0.6) grid.set(x, 2, z, 0x484e57, 'iron');
      }
    }
  }

  // Connect shanks cleanly from bows to pivot
  grid.box(8, 0, 6, 10, 2, 10, 0x3e444d, 'iron');

  ctx.inspectGrid?.(grid, 'root');
  return buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.88,
    heightGroundShade: 0.1,
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  name: '精钢裁缝大剪',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
