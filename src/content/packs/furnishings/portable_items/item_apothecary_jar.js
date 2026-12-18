/**
 * @file item_apothecary_jar.js
 * Portable Hard-Goods Prop (PI5-W4): 釉陶标签药材罐 (pi_item_apothecary_jar)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const ASSET_ID = 'pi_item_apothecary_jar';
export const VOXEL_SIZE_M = 0.01;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['apothecary_jar']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.16, 0.24, 0.16]) }),
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.16, 0.24, 0.16]) }),
    ]),
  }),
});

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(16, 24, 16, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['stone', 'glaze', 'plaster', 'brass', 'matte_voxel'],
  });

  const cx = 7.5;
  const cz = 7.5;

  // Unglazed stoneware foot ring (y = 0..1)
  for (let y = 0; y <= 1; y++) {
    const r = y === 0 ? 5.8 : 6.2;
    for (let z = 0; z < 16; z++) {
      for (let x = 0; x < 16; x++) {
        if (Math.hypot(x - cx, z - cz) <= r) {
          grid.set(x, y, z, y === 0 ? 0x9c8b75 : 0xb5a48e, 'stone');
        }
      }
    }
  }

  // Glazed ceramic albarello jar body (y = 2..17) with subtle waist & cobalt bands
  for (let y = 2; y <= 17; y++) {
    let r;
    if (y <= 4) r = 6.5 + (y - 2) * 0.35;
    else if (y <= 14) {
      const waist = Math.sin(((y - 4) / 10) * Math.PI);
      r = 7.2 - 0.55 * waist;
    } else {
      const t = (y - 14) / 3;
      r = 7.1 * (1 - t) + 5.2 * t;
    }
    for (let z = 0; z < 16; z++) {
      for (let x = 0; x < 16; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > r) continue;
        // Front apothecary cartouche label (y = 6..12, z >= 12)
        if (y >= 6 && y <= 12 && z >= 12 && Math.abs(x - cx) <= 4.4) {
          const isRim = y === 6 || y === 12 || Math.abs(x - cx) >= 3.8;
          const isScript = !isRim && (y === 8 || y === 10) && Math.abs(x - cx) <= 2.8 && ((x + y) % 2 === 1);
          if (isScript) {
            grid.set(x, y, z, 0x26314a, 'matte_voxel');
          } else {
            grid.set(x, y, z, isRim ? 0x325891 : 0xf4ecd8, 'plaster');
          }
        } else {
          const isCobaltBand = y === 3 || y === 4 || y === 15 || y === 16;
          const col = isCobaltBand
            ? ((x + z) % 2 === 0 ? 0x2a4e8c : 0x3b66ab)
            : (y <= 14 ? 0xe3e7de : 0xd5dcd1);
          grid.set(x, y, z, col, 'glaze');
        }
      }
    }
  }

  // Neck collar (y = 18..19) with thin brass retaining rim at y = 19
  for (let y = 18; y <= 19; y++) {
    const r = y === 18 ? 5.0 : 5.4;
    for (let z = 0; z < 16; z++) {
      for (let x = 0; x < 16; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > r) continue;
        if (y === 19 && d >= 4.5) {
          grid.set(x, y, z, 0xd4a63f, 'brass');
        } else {
          grid.set(x, y, z, 0xdce2d8, 'glaze');
        }
      }
    }
  }

  // Stepped domed ceramic lid (y = 20..21) + turned finial knob (y = 22..23)
  for (let y = 20; y <= 23; y++) {
    const r = y === 20 ? 5.8 : y === 21 ? 4.4 : y === 22 ? 1.8 : 2.3;
    for (let z = 0; z < 16; z++) {
      for (let x = 0; x < 16; x++) {
        if (Math.hypot(x - cx, z - cz) <= r) {
          const col = y === 20 ? 0x325891 : y === 23 ? 0xd9ad45 : 0xe8ece4;
          grid.set(x, y, z, col, y === 23 ? 'brass' : 'glaze');
        }
      }
    }
  }

  ctx.inspectGrid?.(grid, 'root');
  return buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.9,
    heightGroundShade: 0.12,
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  name: '釉陶标签药材罐',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
