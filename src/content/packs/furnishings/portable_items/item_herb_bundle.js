/**
 * @file item_herb_bundle.js
 * Portable Hard-Goods Prop (PI5-W2): 麻绳捆扎干草药束 (pi_item_herb_bundle)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'pi_item_herb_bundle';
export const VOXEL_SIZE_M = 0.008;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['herb_bundle']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.192, 0.104, 0.112]) }),
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.192, 0.104, 0.112]) }),
      Object.freeze({ kind: 'cargo', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.192, 0.104, 0.112]) }),
    ]),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function buildVisual(ctx = {}) {
  const grid = _w7CraftPaint(new VoxelCraftGrid(26, 14, 18, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['thatch', 'timber', 'rope_hemp', 'brass'],
  }));

  const cy = 5.5;
  const cz = 8.5;
  // Tightly bundled rigid dried woody herb stalks along X (pinched at center waist)
  for (let x = 1; x <= 24; x++) {
    const dist = Math.abs(x - 12.5) / 11.5;
    const rad = 3.2 + dist * 3.1;
    for (let y = 0; y < 14; y++) {
      for (let z = 0; z < 18; z++) {
        const d = Math.hypot((y - cy) * 1.1, z - cz);
        if (d <= rad) {
          // Slight stalk separation near cut ends (never hollow out y=0 grounding contact)
          if (dist > 0.72 && y > 0 && hash3(x, y, z) > 0.78) continue;
          const isBud = x >= 19 && hash3(x, y, z) > 0.55;
          const col = isBud ? 0x7c8a4a : ((y + z) & 1) ? 0x8f7a4b : 0x73633c;
          grid.set(x, y, z, col, isBud ? 'thatch' : 'timber');
        }
      }
    }
  }
  // Dual hemp-rope cinch coils around the waist (x = 10..11 and 14..15)
  for (const rx of [10, 11, 14, 15]) {
    for (let y = 0; y <= 12; y++) {
      for (let z = 2; z <= 15; z++) {
        const d = Math.hypot((y - cy) * 1.1, z - cz);
        if (d <= 4.6 && d >= 2.8) {
          grid.set(rx, y, z, (y + z) & 1 ? 0xc9a96e : 0xa8864c, 'rope_hemp');
        }
      }
    }
  }
  // Thin beveled wooden apothecary hanging tag tied via hemp cord to front waist coil
  // Hemp cord trailing cleanly from front waist coil (x=11, y=4, z=12) down to tag eyelet (x=12, y=3, z=13)
  grid.set(11, 4, 12, 0xc9a96e, 'rope_hemp');
  grid.set(11, 3, 12, 0xb8965a, 'rope_hemp');
  grid.set(12, 3, 13, 0xd8a838, 'brass');
  // Beveled flat 1-voxel-thick wooden label tag angled cleanly along front side (zero chunky block)
  grid.set(11, 2, 13, 0xa87c50, 'timber');
  grid.set(12, 2, 13, 0x9c7248, 'timber');
  grid.set(13, 2, 13, 0xa87c50, 'timber');
  grid.set(11, 1, 13, 0x8f663e, 'timber');
  grid.set(12, 1, 13, 0x6f4d2e, 'timber'); // incised apothecary mark line
  grid.set(13, 1, 13, 0x8f663e, 'timber');
  grid.set(12, 0, 13, 0x7c5735, 'timber'); // beveled bottom tip resting at y = 0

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
  name: '麻绳捆扎干草药束',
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
