/**
 * @file item_burlap_parcel_sack.js
 * Portable Hard-Goods Prop (PI5-W5): 蜡封捆绳商运小包 (pi_item_burlap_parcel_sack)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Rigid parcel bale with braided hemp strapping & crimson wax seal (thatch/endgrain/glaze/plaster);
 * zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'pi_item_burlap_parcel_sack';
export const VOXEL_SIZE_M = 0.01;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['burlap_sack', 'parcel', 'tied_parcel', 'small_parcel', 'sack']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'cargo', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.26, 0.18, 0.16]) }),
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.26, 0.18, 0.16]) }),
    ]),
  }),
});

export function buildVisual(ctx = {}) {
  const grid = _w7CraftPaint(new VoxelCraftGrid(26, 18, 16, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['thatch', 'endgrain', 'glaze', 'plaster'],
  }));

  const cx = 12.5;
  const cy = 7.5;
  const cz = 7.5;

  // Compact pillowed-rectangular merchant parcel bundle (x = 1..24, y = 0..15, z = 1..14)
  for (let y = 0; y <= 15; y++) {
    for (let z = 1; z <= 14; z++) {
      for (let x = 1; x <= 24; x++) {
        // Superellipsoid parcel form with flat grounded bottom (y = 0)
        const nx = (x - cx) / 11.8;
        const ny = y <= 2 ? 0 : (y - cy) / 8.0;
        const nz = (z - cz) / 6.8;
        const s = Math.pow(Math.abs(nx), 3.6) + Math.pow(Math.abs(ny), 3.6) + Math.pow(Math.abs(nz), 3.6);
        if (s > 1.0) continue;
        // Subtle inward cinch groove where cross-strapping cords tighten the parcel
        const onStrapX = Math.abs(x - cx) <= 1.2;
        const onStrapZ = Math.abs(z - cz) <= 1.2;
        if ((onStrapX || onStrapZ) && s > 0.88 && y > 0) continue;
        // Coarse cross-woven hessian/burlap surface shading using thatch
        const weave = ((x + z) % 2 === 0) ^ (y % 2 === 0);
        const col = weave ? 0xb59567 : 0x9e7f54;
        grid.set(x, y, z, col, 'thatch');
      }
    }
  }

  // Twin crossed braided hemp binding cords wrapping snugly around the parcel (endgrain)
  // Longitudinal cord around X/Y (z = 7..8)
  for (let x = 0; x <= 25; x++) {
    for (let y = 0; y <= 16; y++) {
      const onRim = (y === 0 || y === 15 || y === 16) && x >= 1 && x <= 24;
      const onEnd = (x === 0 || x === 1 || x === 24 || x === 25) && y >= 1 && y <= 15;
      if (onRim || onEnd) {
        if (y === 16 && (x < 3 || x > 22)) continue;
        if ((x === 0 || x === 25) && (y < 3 || y > 12)) continue;
        for (let z = 7; z <= 8; z++) {
          const twist = (x + y + z) % 2 === 0 ? 0x7d5a32 : 0x9c7443;
          grid.set(x, y, z, twist, 'endgrain');
        }
      }
    }
  }
  // Transverse cord around Z/Y (x = 12..13)
  for (let z = 0; z <= 15; z++) {
    for (let y = 0; y <= 16; y++) {
      const onRim = (y === 0 || y === 15 || y === 16) && z >= 1 && z <= 14;
      const onSide = (z === 0 || z === 1 || z === 14 || z === 15) && y >= 1 && y <= 15;
      if (onRim || onSide) {
        if (y === 16 && (z < 2 || z > 13)) continue;
        if ((z === 0 || z === 15) && (y < 3 || y > 12)) continue;
        for (let x = 12; x <= 13; x++) {
          const twist = (x + y + z) % 2 === 0 ? 0x7d5a32 : 0x9c7443;
          grid.set(x, y, z, twist, 'endgrain');
        }
      }
    }
  }

  // Prominent crimson merchant wax seal stamped on top cord crossing (x = 10..15, z = 5..10, y = 16..17)
  for (let z = 5; z <= 10; z++) {
    for (let x = 10; x <= 15; x++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d <= 2.6) {
        grid.set(x, 16, z, 0xa81c24, 'glaze');
        if (d >= 1.6 || d <= 0.9) grid.set(x, 17, z, 0xd12c36, 'glaze');
      }
    }
  }

  // Stiff cream shipping manifest tag tucked under top cord (x = 16..22, z = 4..10, y = 15..16)
  for (let z = 4; z <= 10; z++) {
    for (let x = 16; x <= 22; x++) {
      const isInk = (z === 6 || z === 8) && x >= 17 && x <= 21 && ((x + z) % 2 === 0);
      grid.set(x, 15, z, isInk ? 0x2c241d : 0xf0e4c8, 'plaster');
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
  name: '蜡封捆绳商运小包',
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
