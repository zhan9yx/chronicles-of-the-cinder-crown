/**
 * @file item_parchment_sheet.js
 * Portable Hard-Goods Prop (PI5-W2): 漆封木轴羊皮卷 (pi_item_parchment_sheet)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const ASSET_ID = 'pi_item_parchment_sheet';
export const VOXEL_SIZE_M = 0.008;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['parchment_sheet']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.32, 0.08, 0.064]) }),
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.32, 0.08, 0.064]) }),
    ]),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(40, 12, 8, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['plaster', 'timber', 'endgrain', 'glaze', 'matte_voxel'],
  });

  const cy = 5.5;
  const cz = 3.5;
  // Turned hardwood scroll spindle running full width (x = 0..39) with decorative finial knobs
  for (let x = 0; x < 40; x++) {
    const isKnob = x <= 3 || x >= 36;
    const r = isKnob ? 2.4 : 1.4;
    for (let y = 0; y < 12; y++) {
      for (let z = 0; z < 8; z++) {
        if (Math.hypot(y - cy, z - cz) <= r) {
          const col = (x === 0 || x === 39) ? 0x8f5b34 : 0x5c381f;
          grid.set(x, y, z, col, isKnob ? 'endgrain' : 'timber');
        }
      }
    }
  }
  // Tightly wound rigid parchment scroll cylinder (x = 5..34)
  for (let x = 5; x <= 34; x++) {
    for (let y = 0; y < 12; y++) {
      for (let z = 0; z < 8; z++) {
        const d = Math.hypot((y - cy) * 0.72, z - cz);
        if (d <= 3.4 && d >= 1.5) {
          const edge = (x === 5 || x === 34);
          const col = edge ? 0xd2c098 : ((x + y) & 1) ? 0xefe4c8 : 0xe5d6b2;
          grid.set(x, y, z, col, 'plaster');
        }
      }
    }
  }
  // Rigid leather tie band at center (x = 18..21) + crimson wax seal medallion
  for (let x = 18; x <= 21; x++) {
    for (let y = 1; y <= 10; y++) {
      for (let z = 0; z < 8; z++) {
        const d = Math.hypot((y - cy) * 0.72, z - cz);
        if (d <= 3.7 && d >= 2.8) {
          grid.set(x, y, z, 0x6b3a22, 'matte_voxel');
        }
      }
    }
  }
  grid.box(18, 4, 6, 21, 7, 7, 0x9e1b24, 'glaze');
  grid.box(19, 5, 7, 20, 6, 7, 0xc92a34, 'glaze');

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
  name: '漆封木轴羊皮卷',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
