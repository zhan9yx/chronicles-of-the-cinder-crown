/**
 * @file item_produce_basket.js
 * Portable Hard-Goods Prop (PI5-W3): 编藤果蔬提篮 (pi_item_produce_basket)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const ASSET_ID = 'pi_item_produce_basket';
export const VOXEL_SIZE_M = 0.01;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['produce_basket']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.22, 0.28, 0.30]) }),
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.22, 0.28, 0.30]) }),
      Object.freeze({ kind: 'cargo', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.22, 0.28, 0.30]) }),
    ]),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(24, 28, 32, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['thatch', 'timber'],
  });

  const cx = 11.5;
  const cz = 15.5;
  // Oval woven wicker basket body (y = 0..14) with flared braided rim
  for (let y = 0; y <= 14; y++) {
    const t = y / 14;
    const rxOut = 8.4 + t * 3.0;
    const rzOut = 11.6 + t * 3.8;
    const rxIn = rxOut - 1.9;
    const rzIn = rzOut - 1.9;
    for (let z = 0; z < 32; z++) {
      for (let x = 0; x < 24; x++) {
        const uOut = (x - cx) / rxOut;
        const vOut = (z - cz) / rzOut;
        const dOut = uOut * uOut + vOut * vOut;
        const uIn = (x - cx) / rxIn;
        const vIn = (z - cz) / rzIn;
        const dIn = uIn * uIn + vIn * vIn;
        if (y <= 1 && dOut <= 1.0) {
          grid.set(x, y, z, ((x + z) & 1) ? 0x9e7844 : 0x876335, 'thatch');
        } else if (dOut <= 1.0 && dIn >= 1.0) {
          const isRim = y >= 13;
          const weave = (((Math.floor(x / 2) + Math.floor(z / 2) + y) & 1) === 0);
          const col = isRim ? 0x7a5429 : weave ? 0xc49c5e : 0xa67e45;
          grid.set(x, y, z, col, isRim ? 'timber' : 'thatch');
        }
      }
    }
  }
  // High arched rigid wicker carry handle spanning across X (y = 14..27)
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI;
    const hx = Math.round(cx + Math.cos(a) * 10.6);
    const hy = Math.round(14 + Math.sin(a) * 12.6);
    for (let dz = -1; dz <= 1; dz++) {
      grid.set(hx, hy, Math.round(cz) + dz, (i & 1) ? 0x8c6232 : 0xa87c45, 'timber');
      if (hy > 14) grid.set(hx, hy - 1, Math.round(cz) + dz, 0x734f26, 'timber');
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
  name: '编藤果蔬提篮',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
