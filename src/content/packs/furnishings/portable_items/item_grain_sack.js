/**
 * @file item_grain_sack.js
 * Portable Hard-Goods Prop (PI5-W1): 扎口粗麻粮袋 (pi_item_grain_sack)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const ASSET_ID = 'pi_item_grain_sack';
export const VOXEL_SIZE_M = 0.016;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['grain_sack']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'cargo', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.352, 0.448, 0.32]) }),
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.352, 0.448, 0.32]) }),
    ]),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(26, 28, 24, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['thatch', 'timber', 'matte_voxel'],
  });

  const cx = 12.5;
  const cz = 11.5;
  // Plump heavy upright coarse burlap grain sack (y = 0..20)
  for (let y = 0; y <= 20; y++) {
    const t = y / 20;
    const profile = t < 0.2 ? 0.88 + t * 0.6 : 1.0 - Math.pow((t - 0.2) / 0.8, 1.8) * 0.55;
    const rx = 11.4 * profile;
    const rz = 10.2 * profile;
    for (let z = 0; z < 24; z++) {
      for (let x = 0; x < 26; x++) {
        const u = (x - cx) / rx;
        const v = (z - cz) / rz;
        if (u * u + v * v <= 1.0) {
          const weave = ((x + y + z) & 1) === 0;
          const seam = Math.abs(z - cz) < 0.8 && Math.abs(u) > 0.85;
          const col = seam ? 0x7c6240 : weave ? 0xc2a373 : 0xb39262;
          grid.set(x, y, z, col, 'thatch');
        }
      }
    }
  }
  // Tight braided rope tie collar (y = 20..22)
  for (let y = 20; y <= 22; y++) {
    for (let z = 0; z < 24; z++) {
      for (let x = 0; x < 26; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= 5.2 && d >= 2.2) {
          grid.set(x, y, z, y === 21 ? 0x6e4f2e : 0x87633b, 'timber');
        } else if (d < 2.2) {
          grid.set(x, y, z, 0xb89868, 'thatch');
        }
      }
    }
  }
  // Flared rigid tied sack mouth ears (y = 23..27)
  for (let y = 23; y <= 27; y++) {
    const spread = (y - 22) * 0.85;
    for (let z = 0; z < 24; z++) {
      for (let x = 0; x < 26; x++) {
        const d = Math.hypot((x - cx) * 0.85, z - cz);
        if (d <= 3.6 + spread && d >= 1.2 + spread * 0.45) {
          grid.set(x, y, z, (x + y) & 1 ? 0xc8aa7a : 0xb08f5e, 'thatch');
        }
      }
    }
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
  name: '扎口粗麻粮袋',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
