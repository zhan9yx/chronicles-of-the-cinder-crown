/**
 * @file item_wooden_bucket.js
 * Portable Hard-Goods Prop (PI5-W1): 铁箍橡木水桶 (pi_item_wooden_bucket)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const ASSET_ID = 'pi_item_wooden_bucket';
export const VOXEL_SIZE_M = 0.01;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['wooden_bucket']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.23, 0.24, 0.20]) }),
    ]),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(24, 24, 24, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['timber', 'endgrain', 'iron', 'forged_metal'],
  });

  const cx = 11.5;
  const cz = 11.5;
  // Tapered oak stave bucket wall (y = 0..17) + recessed dry wooden bottom (y = 1..2)
  for (let y = 0; y <= 17; y++) {
    const t = y / 17;
    const rOut = 7.4 + t * 2.4;
    const rIn = rOut - 1.85;
    const isHoop = (y >= 3 && y <= 4) || (y >= 13 && y <= 14);
    for (let z = 0; z < 24; z++) {
      for (let x = 0; x < 24; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (y <= 2 && d <= rOut - 0.5) {
          const plank = (x % 4 === 0) ? 0x6b4528 : 0x8a5b36;
          grid.set(x, y, z, plank, 'endgrain');
        } else if (d <= rOut && d >= rIn) {
          if (isHoop && d >= rOut - 0.95) {
            const col = hash3(x, y, z) > 0.5 ? 0x3b424c : 0x2a3038;
            grid.set(x, y, z, col, 'iron');
          } else {
            const ang = Math.atan2(z - cz, x - cx);
            const stave = Math.floor((ang + Math.PI) / (Math.PI / 6));
            const seam = Math.abs(((ang + Math.PI) % (Math.PI / 6)) - Math.PI / 12) > Math.PI / 14;
            const col = seam ? 0x5c3a21 : (stave & 1) ? 0x8f5e38 : 0x7d502e;
            grid.set(x, y, z, col, y === 17 ? 'endgrain' : 'timber');
          }
        }
      }
    }
  }
  // Forged iron bail ear lugs & arching handle (y = 16..23)
  for (const side of [-1, 1]) {
    const lx = Math.round(cx + side * 10);
    grid.box(lx - 1, 16, 11, lx + 1, 18, 12, 0x353c45, 'forged_metal');
  }
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * Math.PI;
    const hx = Math.round(cx + Math.cos(a) * 10.2);
    const hy = Math.round(18 + Math.sin(a) * 5.2);
    grid.set(hx, hy, 11, 0x3f4752, 'forged_metal');
    grid.set(hx, hy, 12, 0x303740, 'forged_metal');
  }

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
  name: '铁箍橡木水桶',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
