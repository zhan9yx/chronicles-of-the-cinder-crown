/**
 * @file item_lantern_small.js
 * Portable Hard-Goods Prop (PI5-W3): 锻铁琉璃手提小灯 (pi_item_lantern_small)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'pi_item_lantern_small';
export const VOXEL_SIZE_M = 0.008;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['lantern_small', 'lantern']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.112, 0.256, 0.112]) }),
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.112, 0.256, 0.112]) }),
    ]),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function buildVisual(ctx = {}) {
  const grid = _w7CraftPaint(new VoxelCraftGrid(16, 32, 16, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['iron', 'glass', 'emissive_rune', 'brass'],
  }));

  // Stepped forged-iron octagonal base (y = 0..5)
  grid.box(1, 0, 1, 14, 1, 14, 0x262c33, 'iron');
  grid.box(2, 2, 2, 13, 4, 13, 0x323942, 'iron');
  grid.box(3, 5, 3, 12, 5, 12, 0xb8892c, 'brass');
  // 4 forged-iron corner cage posts (y = 6..20)
  for (const [px, pz] of [[2, 2], [12, 2], [2, 12], [12, 12]]) {
    grid.box(px, 6, pz, px + 1, 20, pz + 1, 0x2c333b, 'iron');
  }
  // Warm amber glass lantern panes (y = 6..19)
  for (let y = 6; y <= 19; y++) {
    grid.box(4, y, 3, 11, y, 3, 0xf6d28b, 'glass');
    grid.box(4, y, 12, 11, y, 12, 0xf6d28b, 'glass');
    grid.box(3, y, 4, 3, y, 11, 0xf6d28b, 'glass');
    grid.box(12, y, 4, 12, y, 11, 0xf6d28b, 'glass');
  }
  // Glowing inner candle / ember wick core (y = 6..14)
  grid.box(7, 6, 7, 8, 10, 8, 0xe8dcc4, 'brass');
  grid.box(7, 11, 7, 8, 14, 8, 0xffc845, 'emissive_rune');
  // Stepped vented pagoda iron cap (y = 20..26)
  grid.box(1, 20, 1, 14, 21, 14, 0x2c333b, 'iron');
  grid.box(3, 22, 3, 12, 23, 12, 0x38404a, 'iron');
  grid.box(5, 24, 5, 10, 25, 10, 0x2c333b, 'iron');
  grid.box(6, 26, 6, 9, 26, 9, 0xd4a134, 'brass');
  // Top forged brass carry ring (y = 27..31)
  grid.box(5, 27, 7, 6, 30, 8, 0xd4a134, 'brass');
  grid.box(9, 27, 7, 10, 30, 8, 0xd4a134, 'brass');
  grid.box(6, 30, 7, 9, 31, 8, 0xe8bc4c, 'brass');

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
  name: '锻铁琉璃手提小灯',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

function _w7CraftPaint(g, defaultPreset = 'metal') {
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
export const kineticParts = Object.freeze([]);
