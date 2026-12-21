/**
 * @file item_rope_coil.js
 * Portable Hard-Goods Prop (PI5-W5): 盘扎麻绳卷 (pi_item_rope_coil)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Rigid braided hemp rope coil (thatch/endgrain); zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'pi_item_rope_coil';
export const VOXEL_SIZE_M = 0.008;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['rope_coil']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.208, 0.08, 0.128]) }),
    ]),
  }),
});

export function buildVisual(ctx = {}) {
  const grid = _w7CraftPaint(new VoxelCraftGrid(26, 10, 16, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['thatch', 'endgrain'],
  }));

  const cx = 12.5;
  const cz = 7.5;

  // Stacked rigid braided hemp coil rings (oval torus hank, 3 stacked turns y = 0..8)
  const layerCentersY = [1.5, 4.3, 7.1];
  for (let y = 0; y < 10; y++) {
    for (let z = 0; z < 16; z++) {
      for (let x = 0; x < 26; x++) {
        // Oval normalized radius to center loop
        const ex = (x - cx) / 10.2;
        const ez = (z - cz) / 5.2;
        const ell = Math.hypot(ex, ez);
        if (ell < 0.42 || ell > 1.24) continue;
        // Radial distance from the oval loop centerline (ell = 0.82)
        const dLoop = Math.abs(ell - 0.82) * 6.4;
        // Distance to nearest stacked rope turn
        let minDy = 99;
        let turnIdx = 0;
        for (let i = 0; i < layerCentersY.length; i++) {
          const dy = Math.abs(y - layerCentersY[i]);
          if (dy < minDy) {
            minDy = dy;
            turnIdx = i;
          }
        }
        const tubeDist = Math.hypot(dLoop, minDy);
        if (tubeDist <= 1.75) {
          // Braided diagonal hemp strand shading
          const angle = Math.atan2(ez, ex);
          const twist = Math.floor(angle * 10 + y * 1.4 + turnIdx * 2) & 3;
          const col = twist === 0 ? 0xa37f4b : twist === 1 ? 0xc49f66 : twist === 2 ? 0xd4b279 : 0x8f6c3d;
          grid.set(x, y, z, col, twist === 3 ? 'endgrain' : 'thatch');
        }
      }
    }
  }

  // Tight transverse binding wrap holding the coil together on the +z side (x = 10..14, z = 11..15)
  for (let x = 10; x <= 14; x++) {
    const isBand = x === 10 || x === 12 || x === 14;
    for (let y = 0; y <= 9; y++) {
      for (let z = 10; z <= 15; z++) {
        const dz = Math.abs(z - 12.4);
        const dy = Math.abs(y - 4.5);
        const onWrap = (dz >= 1.9 && dz <= 3.1 && dy <= 4.3) || ((y <= 1 || y >= 8) && dz <= 2.6);
        if (onWrap) {
          const col = isBand ? 0x8a6536 : 0xb89055;
          grid.set(x, y, z, col, 'endgrain');
        }
      }
    }
  }

  // Ground-flush base stabilizer pads along bottom turn (y = 0)
  for (let z = 2; z <= 13; z++) {
    for (let x = 3; x <= 22; x++) {
      const ex = (x - cx) / 10.2;
      const ez = (z - cz) / 5.2;
      const ell = Math.hypot(ex, ez);
      if (Math.abs(ell - 0.82) <= 0.16) {
        grid.set(x, 0, z, 0x8c693b, 'thatch');
      }
    }
  }

  ctx.inspectGrid?.(grid, 'root');
  return buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.92,
    heightGroundShade: 0.14,
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  name: '盘扎麻绳卷',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

function _w7CraftPaint(g, defaultPreset = 'thatch') {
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
