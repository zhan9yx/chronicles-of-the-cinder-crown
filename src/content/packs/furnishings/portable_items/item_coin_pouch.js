/**
 * @file item_coin_pouch.js
 * Portable Hard-Goods Prop (PI5-W1): 压花铜扣钱袋 (pi_item_coin_pouch)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'pi_item_coin_pouch';
export const VOXEL_SIZE_M = 0.008;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['coin_pouch']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.128, 0.168, 0.12]) }),
    ]),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function buildVisual(ctx = {}) {
  const grid = _w7CraftPaint(new VoxelCraftGrid(20, 22, 18, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['leather_dark', 'brass', 'thatch'],
  }));

  const cx = 9.5;
  const cz = 8.5;
  // Plump leather-bound hard coin pouch body (y = 0..14)
  for (let y = 0; y <= 14; y++) {
    const dy = (y - 6.5) / 7.5;
    const bulge = Math.sqrt(Math.max(0.15, 1 - dy * dy));
    const rx = 7.8 * bulge;
    const rz = 6.8 * bulge;
    for (let z = 0; z < 18; z++) {
      for (let x = 0; x < 20; x++) {
        const u = (x - cx) / rx;
        const v = (z - cz) / rz;
        if (u * u + v * v <= 1.0) {
          const ridge = Math.abs(Math.sin(Math.atan2(v, u) * 4)) > 0.85;
          const col = ridge ? 0x6b3f24 : (hash3(x, y, z) > 0.5 ? 0x854f2d : 0x774627);
          grid.set(x, y, z, col, 'leather_dark');
        }
      }
    }
  }
  // Cinched hemp cord neck (y = 14..16)
  for (let y = 14; y <= 16; y++) {
    for (let z = 0; z < 18; z++) {
      for (let x = 0; x < 20; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= 4.3) {
          grid.set(x, y, z, y === 15 ? 0xc29b58 : 0xa68043, 'thatch');
        }
      }
    }
  }
  // Flared rigid leather collar + layered stacked gold coin discs inside mouth (y = 17..20)
  for (let y = 17; y <= 20; y++) {
    const r = 3.6 + (y - 17) * 0.7;
    for (let z = 0; z < 18; z++) {
      for (let x = 0; x < 20; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= r && d >= r - 1.5) {
          grid.set(x, y, z, 0x7c4a2a, 'leather_dark');
        } else if (d < r - 1.5 && y === 17) {
          // Recessed dark leather lining beneath coins
          grid.set(x, y, z, 0x4f2d18, 'leather_dark');
        }
      }
    }
  }
  // Stacked & overlapping gold coin discs peeking from the pouch mouth
  const coinDiscs = [
    { x: 8.6, z: 7.7, y: 18, r: 2.05, face: 0xe3ac2a, rim: 0xb8811a },
    { x: 10.6, z: 9.1, y: 18, r: 1.95, face: 0xdca426, rim: 0xb07c18 },
    { x: 8.4, z: 9.4, y: 19, r: 1.9, face: 0xf0be3e, rim: 0xc28a1d },
    { x: 10.4, z: 7.8, y: 19, r: 1.85, face: 0xf5c84d, rim: 0xc99322 },
    { x: 8.8, z: 8.1, y: 20, r: 1.55, face: 0xfada6e, rim: 0xd49c28 },
  ];
  for (const c of coinDiscs) {
    for (let z = 0; z < 18; z++) {
      for (let x = 0; x < 20; x++) {
        const d = Math.hypot(x - c.x, z - c.z);
        if (d <= c.r) {
          grid.set(x, c.y, z, d > c.r - 0.7 ? c.rim : c.face, 'brass');
        }
      }
    }
  }
  // Slim beveled front hammered brass medallion clasp (1 voxel proud at z=15, corners chamfered)
  for (let y = 7; y <= 10; y++) {
    for (let x = 8; x <= 11; x++) {
      const isCorner = (x === 8 || x === 11) && (y === 7 || y === 10);
      if (isCorner) continue;
      const isInner = (x === 9 || x === 10) && (y === 8 || y === 9);
      grid.set(x, y, 14, 0x9e6e1a, 'brass');
      grid.set(x, y, 15, isInner ? 0xf5cf5e : 0xc48f26, 'brass');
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
  name: '压花铜扣钱袋',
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
