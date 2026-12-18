/**
 * @file item_wine_barrel.js
 * Portable Hard-Goods Prop (PI5-W3): 双箍橡木葡萄酒桶 (pi_item_wine_barrel)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const ASSET_ID = 'pi_item_wine_barrel';
export const VOXEL_SIZE_M = 0.012;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['wine_barrel', 'barrel']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'cargo', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.312, 0.384, 0.312]) }),
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.312, 0.384, 0.312]) }),
    ]),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(26, 32, 26, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['timber', 'endgrain', 'iron', 'brass'],
  });

  const cx = 12.5;
  const cz = 12.5;
  // Classic bilged oak wine barrel (y = 0..31)
  for (let y = 0; y <= 31; y++) {
    const ny = (y - 15.5) / 15.5;
    const rOut = 10.2 + (1 - ny * ny) * 2.4;
    const isHoop = (y >= 4 && y <= 5) || (y >= 10 && y <= 11) || (y >= 20 && y <= 21) || (y >= 26 && y <= 27);
    const isChime = (y <= 1 || y >= 30);
    for (let z = 0; z < 26; z++) {
      for (let x = 0; x < 26; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > rOut) continue;
        if (isChime && d < rOut - 1.8) continue; // Recessed top & bottom heads
        if (y === 2 || y === 29) {
          const plank = (x % 4 === 0) ? 0x5c3920 : 0x7d502d;
          grid.set(x, y, z, plank, 'endgrain');
        } else if (isHoop && d >= rOut - 1.0) {
          grid.set(x, y, z, (x + z) & 1 ? 0x353c45 : 0x262b33, 'iron');
        } else {
          const ang = Math.atan2(z - cz, x - cx);
          const stave = Math.floor((ang + Math.PI) / (Math.PI / 7));
          const col = (stave & 1) ? 0x875632 : 0x734728;
          grid.set(x, y, z, col, 'timber');
        }
      }
    }
  }
  // Brass bung stopper on front bilge
  grid.box(12, 15, 24, 13, 16, 25, 0xd4a134, 'brass');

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
  name: '双箍橡木葡萄酒桶',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
