/**
 * @file item_grain_sack.js
 * Portable Hard-Goods Prop (PI5-W1): 扎口粗麻粮袋 (pi_item_grain_sack)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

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
  const grid = _w7CraftPaint(new VoxelCraftGrid(26, 28, 24, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['thatch', 'timber', 'matte_voxel'],
  }));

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
