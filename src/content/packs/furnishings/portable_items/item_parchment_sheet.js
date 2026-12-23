/**
 * @file item_parchment_sheet.js
 * Portable Hard-Goods Prop (PI5-W2): 漆封木轴羊皮卷 (pi_item_parchment_sheet)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'pi_item_parchment_sheet';
export const VOXEL_SIZE_M = 0.008;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['parchment_sheet']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.32, 0.08, 0.064]) }),
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.32, 0.08, 0.064]) }),
    ]),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function buildVisual(ctx = {}) {
  const grid = _w7CraftPaint(new VoxelCraftGrid(40, 12, 8, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['plaster', 'timber', 'glaze', 'wax_seal'],
  }));

  const cy = 5.0;
  const cz = 3.5;
  // Turned hardwood scroll spindle running full width (x = 0..39) with beveled/rounded finial knobs
  for (let x = 0; x < 40; x++) {
    const isOuterCap = x === 0 || x === 39;
    const isKnobBody = x === 1 || x === 2 || x === 37 || x === 38;
    const isCollar = x === 3 || x === 36;
    const isKnob = isOuterCap || isKnobBody || isCollar;
    for (let y = 0; y < 12; y++) {
      for (let z = 0; z < 8; z++) {
        const dy = Math.abs(y - cy);
        const dz = Math.abs(z - cz);
        const dist = Math.hypot(dy, dz);
        let inside = false;
        if (isOuterCap) {
          // Rounded domed cap end
          inside = dist <= 1.6;
        } else if (isKnobBody) {
          // Octagonal beveled knob body (clips square corners cleanly)
          inside = dist <= 2.2 && (dy + dz) <= 3.0;
        } else if (isCollar) {
          // Tapered neck collar into the parchment roll
          inside = dist <= 1.7;
        } else {
          inside = dist <= 1.4;
        }
        if (inside) {
          const isRim = isOuterCap || isCollar;
          const col = isOuterCap ? 0x996238 : isRim ? 0x734625 : 0x5c381f;
          grid.set(x, y, z, col, 'timber');
        }
      }
    }
  }
  // Tightly wound rigid parchment scroll cylinder (x = 5..34)
  for (let x = 5; x <= 34; x++) {
    for (let y = 0; y < 12; y++) {
      for (let z = 0; z < 8; z++) {
        const dy = y - cy;
        const dz = z - cz;
        const d = Math.hypot(dy * 0.85, dz);
        if (d <= 3.3 && d >= 1.5 && Math.abs(dy) <= 4) {
          const edge = (x === 5 || x === 34);
          const col = edge ? 0xd2c098 : ((x + y) & 1) ? 0xefe4c8 : 0xe5d6b2;
          grid.set(x, y, z, col, 'plaster');
        }
      }
    }
  }
  // Rigid leather tie band at center (x = 18..21) + crimson wax seal medallion
  for (let x = 18; x <= 21; x++) {
    for (let y = 1; y <= 10; y++) {
      for (let z = 0; z < 8; z++) {
        const d = Math.hypot((y - cy) * 0.72, z - cz);
        if (d <= 3.7 && d >= 2.8) {
          grid.set(x, y, z, 0x6b3a22, 'wax_seal');
        }
      }
    }
  }
  grid.box(18, 4, 6, 21, 7, 7, 0x9e1b24, 'glaze');
  grid.box(19, 5, 7, 20, 6, 7, 0xc92a34, 'glaze');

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
  name: '漆封木轴羊皮卷',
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
    if (!k || k === 'matte' || k === '1') return defaultPreset;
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
