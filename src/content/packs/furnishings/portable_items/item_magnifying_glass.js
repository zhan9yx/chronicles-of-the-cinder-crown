/**
 * @file item_magnifying_glass.js
 * Portable Hard-Goods Prop (PI5-W4): 黄铜木柄放大镜 (pi_item_magnifying_glass)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'pi_item_magnifying_glass';
export const VOXEL_SIZE_M = 0.008;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['magnifying_glass']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.224, 0.048, 0.112]) }),
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.224, 0.048, 0.112]) }),
    ]),
  }),
});

export function buildVisual(ctx = {}) {
  const grid = _w7CraftPaint(new VoxelCraftGrid(28, 6, 14, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['brass', 'glass', 'timber'],
  }));

  const lcx = 20.5;
  const lcz = 6.5;

  // Circular brass bezel ring (x = 14..27, z = 0..13, y = 0..4) + convex glass lens
  for (let z = 0; z < 14; z++) {
    for (let x = 14; x < 28; x++) {
      const d = Math.hypot(x - lcx, z - lcz);
      if (d <= 6.5 && d >= 4.7) {
        // Beveled brass rim
        for (let y = 0; y <= 4; y++) {
          if ((y === 0 || y === 4) && (d > 6.1 || d < 5.0)) continue;
          const col = y === 3 ? 0xf2cb5c : y === 2 ? 0xd9a838 : 0xb38222;
          grid.set(x, y, z, col, 'brass');
        }
      } else if (d < 4.7) {
        // Convex magnifying glass lens (y = 1..3, slightly thicker at center)
        const isGlint = (x - lcx) + (z - lcz) >= 1.5 && (x - lcx) + (z - lcz) <= 3.0;
        const glassCol = isGlint ? 0xedfaff : 0xbfe6f5;
        grid.set(x, 1, z, glassCol, 'glass');
        grid.set(x, 2, z, glassCol, 'glass');
        if (d <= 3.2) grid.set(x, 3, z, isGlint ? 0xf5fcff : 0xd0eef9, 'glass');
      }
    }
  }

  // Brass neck ferrule joining bezel to handle (x = 11..14, z = 5..8, y = 0..4)
  for (let x = 11; x <= 14; x++) {
    const r = x === 11 || x === 14 ? 1.85 : 1.5;
    for (let y = 0; y <= 4; y++) {
      for (let z = 4; z <= 9; z++) {
        if (Math.hypot(y - 2.0, z - lcz) <= r) {
          grid.set(x, y, z, x === 12 ? 0xf0c754 : 0xc9962b, 'brass');
        }
      }
    }
  }

  // Turned rosewood/walnut handle (x = 2..10, z = 4..9, y = 0..4)
  for (let x = 2; x <= 10; x++) {
    const t = (x - 2) / 8;
    const swell = Math.sin(t * Math.PI);
    const r = 1.65 + 0.55 * swell;
    for (let y = 0; y <= 4; y++) {
      for (let z = 4; z <= 9; z++) {
        if (Math.hypot(y - 2.0, z - lcz) <= r) {
          const grain = ((x + y * 2) % 3 === 0) ? 0x5c301c : 0x784226;
          grid.set(x, y, z, grain, 'timber');
        }
      }
    }
  }

  // Rounded brass pommel end-cap (x = 0..1)
  for (let x = 0; x <= 1; x++) {
    const r = x === 0 ? 1.35 : 1.75;
    for (let y = 0; y <= 4; y++) {
      for (let z = 4; z <= 9; z++) {
        if (Math.hypot(y - 2.0, z - lcz) <= r) {
          grid.set(x, y, z, x === 0 ? 0xf0c754 : 0xc7952a, 'brass');
        }
      }
    }
  }

  ctx.inspectGrid?.(grid, 'root');
  return buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.9,
    heightGroundShade: 0.1,
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  name: '黄铜木柄放大镜',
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
