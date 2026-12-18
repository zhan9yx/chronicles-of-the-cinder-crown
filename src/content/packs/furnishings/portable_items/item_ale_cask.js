/**
 * @file item_ale_cask.js
 * Portable Hard-Goods Prop (PI5-W3): 铜塞麦酒小桶 (pi_item_ale_cask)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const ASSET_ID = 'pi_item_ale_cask';
export const VOXEL_SIZE_M = 0.012;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['ale_cask']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'cargo', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.348, 0.312, 0.264]) }),
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.348, 0.312, 0.264]) }),
    ]),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(30, 26, 26, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['timber', 'endgrain', 'iron', 'brass'],
  });

  const cy = 14.5;
  const cz = 12.5;
  // Twin notched oak cradle chocks grounded flush at y = 0..6
  for (const chx of [6, 7, 8, 21, 22, 23]) {
    for (let y = 0; y <= 7; y++) {
      for (let z = 3; z <= 22; z++) {
        const d = Math.hypot(y - cy, z - cz);
        if (d >= 10.2) {
          grid.set(chx, y, z, (y & 1) ? 0x5c3b22 : 0x4d311c, 'timber');
        }
      }
    }
  }
  // Horizontal bilged oak ale cask along X (x = 1..28)
  for (let x = 1; x <= 28; x++) {
    const nx = (x - 14.5) / 13.5;
    const rOut = 9.0 + (1 - nx * nx) * 2.0;
    const isHoop = (x >= 4 && x <= 5) || (x >= 10 && x <= 11) || (x >= 18 && x <= 19) || (x >= 24 && x <= 25);
    const isChime = (x === 1 || x === 28);
    for (let y = 3; y < 26; y++) {
      for (let z = 0; z < 26; z++) {
        const d = Math.hypot(y - cy, z - cz);
        if (d > rOut) continue;
        if (isChime && d < rOut - 1.6) continue;
        if (x === 2 || x === 27) {
          grid.set(x, y, z, (y % 4 === 0) ? 0x613d22 : 0x875835, 'endgrain');
        } else if (isHoop && d >= rOut - 1.0) {
          grid.set(x, y, z, 0x313840, 'iron');
        } else {
          const ang = Math.atan2(z - cz, y - cy);
          const stave = Math.floor((ang + Math.PI) / (Math.PI / 6));
          grid.set(x, y, z, (stave & 1) ? 0x946138 : 0x7e502d, 'timber');
        }
      }
    }
  }
  // Top brass bung plug + front brass ale spigot tap (x = 27..29)
  grid.box(14, 24, 12, 15, 25, 13, 0xd4a134, 'brass');
  grid.box(27, 11, 12, 29, 12, 13, 0xd4a134, 'brass');
  grid.box(28, 9, 12, 29, 11, 13, 0xe8bc4c, 'brass');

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
  name: '铜塞麦酒小桶',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
