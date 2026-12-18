/**
 * @file item_herb_bundle.js
 * Portable Hard-Goods Prop (PI5-W2): 麻绳捆扎干草药束 (pi_item_herb_bundle)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const ASSET_ID = 'pi_item_herb_bundle';
export const VOXEL_SIZE_M = 0.008;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['herb_bundle']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.192, 0.104, 0.112]) }),
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.192, 0.104, 0.112]) }),
    ]),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(26, 14, 18, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['thatch', 'timber', 'matte_voxel', 'brass'],
  });

  const cy = 6.5;
  const cz = 8.5;
  // Tightly bundled rigid dried woody herb stalks along X (pinched at center waist)
  for (let x = 1; x <= 24; x++) {
    const dist = Math.abs(x - 12.5) / 11.5;
    const rad = 3.2 + dist * 3.1;
    for (let y = 0; y < 14; y++) {
      for (let z = 0; z < 18; z++) {
        const d = Math.hypot((y - cy) * 1.1, z - cz);
        if (d <= rad) {
          // Slight stalk separation near cut ends
          if (dist > 0.72 && hash3(x, y, z) > 0.78) continue;
          const isBud = x >= 19 && hash3(x, y, z) > 0.55;
          const col = isBud ? 0x7c8a4a : ((y + z) & 1) ? 0x8f7a4b : 0x73633c;
          grid.set(x, y, z, col, isBud ? 'thatch' : 'timber');
        }
      }
    }
  }
  // Dual hemp-rope cinch coils around the waist (x = 10..11 and 14..15)
  for (const rx of [10, 11, 14, 15]) {
    for (let y = 1; y <= 12; y++) {
      for (let z = 2; z <= 15; z++) {
        const d = Math.hypot((y - cy) * 1.1, z - cz);
        if (d <= 4.6 && d >= 2.8) {
          grid.set(rx, y, z, (y + z) & 1 ? 0xc9a96e : 0xa8864c, 'matte_voxel');
        }
      }
    }
  }
  // Small rigid wooden apothecary label tag with brass eyelet on side
  grid.box(11, 0, 12, 14, 3, 16, 0x9c7248, 'timber');
  grid.set(12, 2, 13, 0xd8a838, 'brass');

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
  name: '麻绳捆扎干草药束',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
