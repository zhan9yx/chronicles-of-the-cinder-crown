/**
 * @file item_inkwell.js
 * Portable Hard-Goods Prop (PI5-W2): 黄铜盖玻璃墨水瓶 (pi_item_inkwell)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'pi_item_inkwell';
export const VOXEL_SIZE_M = 0.008;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['inkwell']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.096, 0.16, 0.096]) }),
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.096, 0.16, 0.096]) }),
    ]),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function buildVisual(ctx = {}) {
  const grid = _w7CraftPaint(new VoxelCraftGrid(14, 20, 14, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['timber', 'glass', 'glaze', 'brass'],
  }));

  const cx = 6.5;
  const cz = 6.5;
  // Turned walnut circular desk tray base (y = 0..2)
  for (let y = 0; y <= 2; y++) {
    const r = y === 0 ? 6.4 : y === 1 ? 6.0 : 5.6;
    for (let z = 0; z < 14; z++) {
      for (let x = 0; x < 14; x++) {
        if (Math.hypot(x - cx, z - cz) <= r) {
          grid.set(x, y, z, y === 2 ? 0x6e4427 : 0x54331d, 'timber');
        }
      }
    }
  }
  // Faceted square-beveled heavy glass ink bottle (y = 3..13) with deep indigo ink core
  for (let y = 3; y <= 13; y++) {
    const half = y <= 10 ? 4 : y <= 12 ? 3 : 2;
    for (let z = 6 - half; z <= 7 + half; z++) {
      for (let x = 6 - half; x <= 7 + half; x++) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        if (ax + az > half * 1.65) continue; // Chamfered octagonal corners
        const isWall = ax >= half - 0.8 || az >= half - 0.8 || y === 3 || y >= 11;
        if (isWall) {
          grid.set(x, y, z, y >= 11 ? 0xcbe8f6 : 0xa5d4e8, 'glass');
        } else if (y <= 9) {
          grid.set(x, y, z, 0x161b33, 'glaze');
        }
      }
    }
  }
  // Threaded brass neck collar & hinged domed brass cap (y = 14..19)
  for (let y = 14; y <= 19; y++) {
    const r = y <= 15 ? 2.8 : y <= 17 ? 3.2 : y === 18 ? 2.4 : 1.3;
    for (let z = 0; z < 14; z++) {
      for (let x = 0; x < 14; x++) {
        if (Math.hypot(x - cx, z - cz) <= r) {
          grid.set(x, y, z, y === 16 ? 0xf2c95a : 0xd4a134, 'brass');
        }
      }
    }
  }
  // Tiny brass hinge tab on back
  grid.box(6, 14, 10, 7, 17, 11, 0xb88624, 'brass');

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
  name: '黄铜盖玻璃墨水瓶',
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
