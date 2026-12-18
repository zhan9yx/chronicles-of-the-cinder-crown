/**
 * @file item_cargo_crate.js
 * Portable Hard-Goods Prop (PI5-W1): 铁角条板货箱 (pi_item_cargo_crate)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const ASSET_ID = 'pi_item_cargo_crate';
export const VOXEL_SIZE_M = 0.012;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['cargo_crate', 'crate', 'supply_box']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'cargo', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.336, 0.312, 0.36]) }),
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.336, 0.312, 0.36]) }),
    ]),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(28, 26, 30, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['timber', 'endgrain', 'iron', 'brass'],
  });

  // Solid recessed wooden inner core (1 voxel inset so slat seams catch crisp AO)
  grid.box(1, 1, 1, 26, 24, 28, 0x7b5332, 'timber');
  // Outer slatted planks on all 6 faces
  for (let y = 0; y < 26; y++) {
    const slatGap = (y === 6 || y === 13 || y === 19);
    const col = (y % 6 < 3) ? 0x9c6d42 : 0x8d6139;
    if (!slatGap) {
      grid.box(0, y, 1, 0, y, 28, col, 'timber');
      grid.box(27, y, 1, 27, y, 28, col, 'timber');
      grid.box(1, y, 0, 26, y, 0, col, 'timber');
      grid.box(1, y, 29, 26, y, 29, col, 'timber');
    }
  }
  // Top & bottom lid slats
  for (let z = 0; z < 30; z++) {
    if (z === 7 || z === 15 || z === 22) continue;
    const col = (z & 4) ? 0xa37347 : 0x92653d;
    grid.box(1, 25, z, 26, 25, z, col, 'endgrain');
    grid.box(1, 0, z, 26, 0, z, 0x6f4a2b, 'endgrain');
  }
  // Heavy outer perimeter frame battens (3 voxels wide)
  const frameCol = 0x6e492a;
  for (const y of [0, 1, 2, 23, 24, 25]) {
    grid.box(0, y, 0, 27, y, 2, frameCol, 'timber');
    grid.box(0, y, 27, 27, y, 29, frameCol, 'timber');
    grid.box(0, y, 0, 2, y, 29, frameCol, 'timber');
    grid.box(25, y, 0, 27, y, 29, frameCol, 'timber');
  }
  for (const [x0, z0] of [[0, 0], [25, 0], [0, 27], [25, 27]]) {
    grid.box(x0, 0, z0, x0 + 2, 25, z0 + 2, frameCol, 'timber');
  }
  // Diagonal cross-braces on front/back faces
  for (let i = 3; i <= 22; i++) {
    const bx = Math.round(3 + (i - 3) * (21 / 19));
    grid.box(bx - 1, i, 0, bx + 1, i, 0, 0x7c5330, 'timber');
    grid.box(bx - 1, i, 29, bx + 1, i, 29, 0x7c5330, 'timber');
  }
  // Forged iron L-corner brackets + brass rivets at all 8 corners
  for (const [cx, dx] of [[0, 1], [27, -1]]) {
    for (const [cy, dy] of [[0, 1], [25, -1]]) {
      for (const [cz, dz] of [[0, 1], [29, -1]]) {
        grid.box(Math.min(cx, cx + dx * 3), Math.min(cy, cy + dy * 3), Math.min(cz, cz + dz * 1),
                 Math.max(cx, cx + dx * 3), Math.max(cy, cy + dy * 3), Math.max(cz, cz + dz * 1), 0x343a42, 'iron');
        grid.box(Math.min(cx, cx + dx * 1), Math.min(cy, cy + dy * 3), Math.min(cz, cz + dz * 3),
                 Math.max(cx, cx + dx * 1), Math.max(cy, cy + dy * 3), Math.max(cz, cz + dz * 3), 0x343a42, 'iron');
        grid.set(cx + dx * 2, cy + dy * 2, cz, 0xd4a438, 'brass');
        grid.set(cx, cy + dy * 2, cz + dz * 2, 0xd4a438, 'brass');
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
  name: '铁角条板货箱',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
