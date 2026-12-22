/**
 * @file item_tailor_shears.js
 * Portable Hard-Goods Prop (PI5-W4): 精钢裁缝大剪 (pi_item_tailor_shears)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'pi_item_tailor_shears';
export const VOXEL_SIZE_M = 0.008;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['tailor_shears']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.192, 0.048, 0.128]) }),
    ]),
  }),
});

export function buildVisual(ctx = {}) {
  const grid = _w7CraftPaint(new VoxelCraftGrid(24, 6, 16, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['forged_metal', 'metal', 'iron', 'brass'],
  }));

  // Lower blade (y = 0..1): solid 6-connected tapered steel blade from shank (x = 9) to tip (x = 23)
  let prevLoZ = 8;
  for (let x = 9; x <= 23; x++) {
    const t = (x - 9) / 14;
    const zc = 7.7 + t * 2.6;
    const halfW = (1 - t) * 1.55 + 0.65;
    const z0 = Math.max(0, Math.round(zc - halfW));
    const z1 = Math.min(15, Math.round(zc + halfW));
    const bridgeLo = Math.min(z0, prevLoZ);
    const bridgeHi = Math.max(z1, prevLoZ);
    for (let z = bridgeLo; z <= bridgeHi; z++) {
      const isSpine = z >= zc;
      const inTip = x >= 22;
      if (inTip && Math.abs(z - Math.round(zc)) > 0) continue;
      grid.set(x, 0, z, isSpine ? 0x9aa4ae : 0xd9e1e8, 'forged_metal');
      if (!inTip && (z >= zc - 0.8 || z === Math.round(zc))) {
        grid.set(x, 1, z, isSpine ? 0xb2bcc6 : 0xe3ebf2, 'metal');
      }
    }
    prevLoZ = Math.round(zc);
  }

  // Upper blade (y = 1..2): crosses at pivot (x = 12, z = 8) to solid tip (x = 23)
  let prevHiZ = 8;
  for (let x = 9; x <= 23; x++) {
    const t = (x - 9) / 14;
    const zc = 8.3 - t * 2.6;
    const halfW = (1 - t) * 1.55 + 0.65;
    const z0 = Math.max(0, Math.round(zc - halfW));
    const z1 = Math.min(15, Math.round(zc + halfW));
    const bridgeLo = Math.min(z0, prevHiZ);
    const bridgeHi = Math.max(z1, prevHiZ);
    for (let z = bridgeLo; z <= bridgeHi; z++) {
      const isSpine = z <= zc;
      const inTip = x >= 22;
      if (inTip && Math.abs(z - Math.round(zc)) > 0) continue;
      grid.set(x, 1, z, isSpine ? 0xa5afb8 : 0xe5edf5, 'forged_metal');
      if (!inTip && (z <= zc + 0.8 || z === Math.round(zc))) {
        grid.set(x, 2, z, isSpine ? 0xc0cad4 : 0xf0f6fc, 'metal');
      }
    }
    prevHiZ = Math.round(zc);
  }

  // Raised brass pivot bolt & nut at crossing (x = 11..13, z = 7..9, y = 0..4)
  for (let y = 0; y <= 4; y++) {
    for (let z = 7; z <= 9; z++) {
      for (let x = 11; x <= 13; x++) {
        if (Math.hypot(x - 12, z - 8) <= (y === 4 ? 0.9 : 1.25)) {
          grid.set(x, y, z, y === 4 ? 0xf0c754 : 0xc9982c, 'brass');
        }
      }
    }
  }

  // Large oval finger bow (blackened iron, x = 0..9, z = 8..15, y = 0..2)
  for (let z = 8; z <= 15; z++) {
    for (let x = 0; x <= 9; x++) {
      const nx = (x - 4.5) / 4.4;
      const nz = (z - 11.6) / 3.3;
      const d = Math.hypot(nx, nz);
      if (d <= 1.0 && d >= 0.52) {
        grid.set(x, 0, z, 0x2a2d33, 'iron');
        grid.set(x, 1, z, 0x393e46, 'iron');
        if (d <= 0.88 && d >= 0.62) grid.set(x, 2, z, 0x484e57, 'iron');
      }
    }
  }

  // Smaller round thumb bow (blackened iron, x = 2..9, z = 0..7, y = 0..2)
  for (let z = 0; z <= 7; z++) {
    for (let x = 2; x <= 9; x++) {
      const nx = (x - 5.5) / 3.4;
      const nz = (z - 3.6) / 3.2;
      const d = Math.hypot(nx, nz);
      if (d <= 1.0 && d >= 0.48) {
        grid.set(x, 0, z, 0x2a2d33, 'iron');
        grid.set(x, 1, z, 0x393e46, 'iron');
        if (d <= 0.88 && d >= 0.6) grid.set(x, 2, z, 0x484e57, 'iron');
      }
    }
  }

  // Connect shanks cleanly from bows to pivot
  grid.box(8, 0, 6, 10, 2, 10, 0x3e444d, 'iron');

  ctx.inspectGrid?.(grid, 'root');
  return buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.88,
    heightGroundShade: 0.1,
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  name: '精钢裁缝大剪',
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
