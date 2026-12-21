/**
 * @file item_ledger_book.js
 * Portable Hard-Goods Prop (PI5-W2): 铜角硬皮商行账簿 (pi_item_ledger_book)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'pi_item_ledger_book';
export const VOXEL_SIZE_M = 0.008;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['ledger_book', 'ledger']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.272, 0.08, 0.208]) }),
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.272, 0.08, 0.208]) }),
    ]),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function buildVisual(ctx = {}) {
  const grid = _w7CraftPaint(new VoxelCraftGrid(34, 10, 26, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['matte_voxel', 'plaster', 'brass', 'timber'],
  }));

  // Bottom and top rigid dark-leather hardwood covers (y = 0..1 and y = 8..9)
  grid.box(0, 0, 0, 33, 1, 25, 0x4a291a, 'matte_voxel');
  grid.box(0, 8, 0, 33, 9, 25, 0x5c3421, 'matte_voxel');
  // Thick cream parchment page block (inset on 3 sides, y = 2..7)
  for (let y = 2; y <= 7; y++) {
    const pageCol = (y & 1) ? 0xebe0c4 : 0xdccfa9;
    grid.box(2, y, 1, 31, y, 24, pageCol, 'plaster');
  }
  // Ribbed rigid spine along x = 0..2
  grid.box(0, 0, 0, 2, 9, 25, 0x3d2115, 'matte_voxel');
  for (const rz of [4, 9, 15, 20]) {
    grid.box(0, 1, rz, 1, 8, rz + 1, 0x73442a, 'timber');
  }
  // Decorative embossed border frame on top cover
  grid.box(5, 9, 3, 29, 9, 3, 0xc99a32, 'brass');
  grid.box(5, 9, 22, 29, 9, 22, 0xc99a32, 'brass');
  grid.box(5, 9, 3, 5, 9, 22, 0xc99a32, 'brass');
  grid.box(29, 9, 3, 29, 9, 22, 0xc99a32, 'brass');
  // 4 hammered brass corner guards + side brass lock clasp
  for (const [cx, dx] of [[0, 1], [33, -1]]) {
    for (const [cz, dz] of [[0, 1], [25, -1]]) {
      grid.box(Math.min(cx, cx + dx * 3), 0, Math.min(cz, cz + dz * 3),
               Math.max(cx, cx + dx * 3), 1, Math.max(cz, cz + dz * 3), 0xd4a134, 'brass');
      grid.box(Math.min(cx, cx + dx * 3), 8, Math.min(cz, cz + dz * 3),
               Math.max(cx, cx + dx * 3), 9, Math.max(cz, cz + dz * 3), 0xe6b848, 'brass');
    }
  }
  grid.box(32, 2, 11, 33, 7, 14, 0xd4a134, 'brass');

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
  name: '铜角硬皮商行账簿',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

function _w7CraftPaint(g, defaultPreset = 'silk') {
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
