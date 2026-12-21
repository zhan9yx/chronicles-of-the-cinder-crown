/**
 * @file item_wax_seal_kit.js
 * Portable Hard-Goods Prop (PI5-W5): 木盒火漆印章套件 (pi_item_wax_seal_kit)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'pi_item_wax_seal_kit';
export const VOXEL_SIZE_M = 0.008;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['wax_seal_kit']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.224, 0.112, 0.176]) }),
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.224, 0.112, 0.176]) }),
    ]),
  }),
});

export function buildVisual(ctx = {}) {
  const grid = _w7CraftPaint(new VoxelCraftGrid(28, 14, 22, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['timber', 'brass', 'glaze', 'matte_voxel'],
  }));

  // Open fitted walnut presentation case (x = 0..27, y = 0..5, z = 0..21)
  grid.box(0, 0, 0, 27, 1, 21, 0x4f2e1a, 'timber');
  // Case perimeter walls (y = 2..5)
  grid.box(0, 2, 0, 27, 5, 1, 0x633b22, 'timber');
  grid.box(0, 2, 20, 27, 5, 21, 0x633b22, 'timber');
  grid.box(0, 2, 0, 1, 5, 21, 0x5c361e, 'timber');
  grid.box(26, 2, 0, 27, 5, 21, 0x5c361e, 'timber');
  // Interior wooden compartment divider
  grid.box(12, 2, 2, 13, 4, 19, 0x5c361e, 'timber');
  // Recessed deep burgundy matte tray floor (matte_voxel, no fabric)
  grid.box(2, 2, 2, 11, 2, 19, 0x4a1820, 'matte_voxel');
  grid.box(14, 2, 2, 25, 2, 19, 0x4a1820, 'matte_voxel');

  // Brass corner brackets & front clasp latch
  for (const cx of [0, 26]) {
    for (const cz of [0, 20]) {
      grid.box(cx, 0, cz, cx + 1, 5, cz + 1, 0xd4a438, 'brass');
    }
  }
  grid.box(12, 2, 21, 15, 5, 21, 0xf0c654, 'brass');

  // 1) Upright brass-and-rosewood signet stamp on left compartment (center x = 6.5, z = 8.5, y = 3..13)
  const scx = 6.5;
  const scz = 8.5;
  for (let y = 3; y <= 13; y++) {
    let r;
    let mat = 'timber';
    let col = 0x733a22;
    if (y <= 5) {
      r = y === 3 ? 3.2 : y === 4 ? 2.8 : 2.1;
      mat = 'brass';
      col = y === 3 ? 0xe8bc4d : 0xc9962b;
    } else if (y === 6) {
      r = 1.5;
      mat = 'brass';
      col = 0xf2cb5c;
    } else if (y <= 11) {
      const t = (y - 7) / 4;
      r = 1.5 + 1.05 * Math.sin(t * Math.PI);
      col = y % 2 === 0 ? 0x824428 : 0x633019;
    } else {
      r = y === 12 ? 2.1 : 1.4;
      col = 0x783d22;
    }
    for (let z = 4; z <= 13; z++) {
      for (let x = 2; x <= 11; x++) {
        if (Math.hypot(x - scx, z - scz) <= r) {
          grid.set(x, y, z, col, mat);
        }
      }
    }
  }

  // 2) Stamped crimson wax medallion beside stamp (x = 4..9, z = 14..18, y = 3..4)
  for (let z = 14; z <= 18; z++) {
    for (let x = 4; x <= 9; x++) {
      const d = Math.hypot(x - 6.5, z - 16.0);
      if (d <= 2.4) {
        grid.set(x, 3, z, 0xa31a22, 'glaze');
        if (d >= 1.5 || d <= 0.9) grid.set(x, 4, z, 0xc92a32, 'glaze');
      }
    }
  }

  // 3) Twin sealing wax sticks resting in right compartment (x = 15..24, z = 4..10, y = 3..5)
  grid.box(15, 3, 4, 24, 5, 6, 0xb51f28, 'glaze');
  grid.box(15, 5, 5, 24, 5, 5, 0xd4353d, 'glaze');
  grid.box(15, 3, 8, 24, 5, 10, 0x9c1b22, 'glaze');
  grid.box(22, 3, 8, 24, 5, 10, 0xd9a838, 'brass'); // Gold foil wax band

  // 4) Brass wax-melting spoon in right front compartment (z = 13..18, x = 15..24, y = 3..4)
  grid.box(15, 3, 15, 20, 4, 16, 0xc9962b, 'brass');
  for (let z = 13; z <= 18; z++) {
    for (let x = 20; x <= 25; x++) {
      const d = Math.hypot(x - 22.5, z - 15.5);
      if (d <= 2.4) {
        grid.set(x, 3, z, 0xd4a438, 'brass');
        if (d >= 1.5) grid.set(x, 4, z, 0xf0c654, 'brass');
        else grid.set(x, 4, z, 0xb51f28, 'glaze'); // Melted wax pool in spoon bowl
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
  name: '木盒火漆印章套件',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

function _w7CraftPaint(g, defaultPreset = 'glaze') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
