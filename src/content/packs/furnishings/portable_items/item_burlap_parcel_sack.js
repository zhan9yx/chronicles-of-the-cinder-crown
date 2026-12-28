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
    tags: Object.freeze(['burlap_sack', 'parcel', 'tied_parcel', 'small_parcel', 'sack', 'provision_sack', 'ration_sack', 'supplies']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'cargo', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.26, 0.18, 0.16]) }),
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.26, 0.18, 0.16]) }),
    ]),
  }),
});

export function buildVisual(ctx = {}) {
  const safeCtx = (ctx && typeof ctx === 'object' && !Array.isArray(ctx)) ? ctx : {};
  const grid = _w7CraftPaint(new VoxelCraftGrid(26, 18, 16, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['fabric', 'timber', 'glaze', 'plaster'],
  }));

  const cx = 12.5;
  const cy = 7.2;
  const cz = 7.5;

  const isInsideBody = (x, y, z) => {
    const nx = (x - cx) / 11.4;
    // Slight organic slump/fold asymmetry so the parcel reads as soft tied burlap
    const foldWave = 0.035 * Math.sin(x * 0.55 + z * 0.35) + 0.025 * Math.cos(z * 0.7 - x * 0.25);
    const ny = y <= 1 ? 0 : (y - cy) / (7.6 + foldWave * 4.0);
    const nz = (z - cz) / (6.6 + 0.25 * Math.sin(x * 0.42));
    // Gentle inward cinch groove right along the crossed twine paths
    const strapX = Math.max(0, 1.0 - Math.abs(x - cx) / 1.4);
    const strapZ = Math.max(0, 1.0 - Math.abs(z - cz) / 1.4);
    const cinch = y > 0 ? 0.08 * Math.max(strapX, strapZ) : 0;
    const s = Math.pow(Math.abs(nx), 3.1) + Math.pow(Math.abs(ny), 3.1) + Math.pow(Math.abs(nz), 3.1);
    return s <= 1.0 - cinch;
  };

  // Sculpted organic slumped burlap parcel body grounded flush at y = 0
  for (let y = 0; y <= 15; y++) {
    for (let z = 1; z <= 14; z++) {
      for (let x = 1; x <= 24; x++) {
        if (!isInsideBody(x, y, z)) continue;
        // Subtle directional hessian fiber shading instead of high-contrast checkerboard
        const rib = Math.sin(x * 0.65 + y * 0.3) * 0.5 + Math.cos(z * 0.8 + y * 0.25) * 0.5;
        const seam = Math.abs(z - 1) <= 0 || Math.abs(z - 14) <= 0;
        let col = 0xb08f60;
        if (y <= 1) col = 0x8f7148;
        else if (rib > 0.35) col = 0xbc9b6c;
        else if (rib < -0.35) col = 0x9c7d52;
        if (seam && y >= 5 && y <= 9 && (x % 3 === 0)) col = 0x765936;
        grid.set(x, y, z, col, 'fabric');
      }
    }
  }

  // Snug surface-hugging longitudinal twine cord along X/Y (z = 7..8) with zero air gap
  for (let x = 1; x <= 24; x++) {
    for (let z = 7; z <= 8; z++) {
      let topY = -1;
      for (let y = 15; y >= 0; y--) {
        if (grid.has ? grid.has(x, y, z) : isInsideBody(x, y, z)) {
          topY = y;
          break;
        }
      }
      if (topY >= 0) {
        const twist = (x + topY + z) % 2 === 0 ? 0x73502b : 0x946c3d;
        grid.set(x, Math.min(15, topY + 1), z, twist, 'timber');
        grid.set(x, 0, z, 0x6b4a27, 'timber');
      }
    }
  }
  for (let y = 1; y <= 14; y++) {
    for (let z = 7; z <= 8; z++) {
      let minX = -1;
      let maxX = -1;
      for (let x = 1; x <= 24; x++) {
        if (isInsideBody(x, y, z)) {
          if (minX < 0) minX = x;
          maxX = x;
        }
      }
      if (minX >= 0) {
        const twist = (minX + y + z) % 2 === 0 ? 0x73502b : 0x946c3d;
        grid.set(Math.max(0, minX - 1), y, z, twist, 'timber');
        grid.set(Math.min(25, maxX + 1), y, z, twist, 'timber');
      }
    }
  }

  // Snug surface-hugging transverse twine cord along Z/Y (x = 12..13) with zero air gap
  for (let z = 1; z <= 14; z++) {
    for (let x = 12; x <= 13; x++) {
      let topY = -1;
      for (let y = 15; y >= 0; y--) {
        if (isInsideBody(x, y, z)) {
          topY = y;
          break;
        }
      }
      if (topY >= 0) {
        const twist = (x + topY + z) % 2 === 0 ? 0x73502b : 0x946c3d;
        grid.set(x, Math.min(15, topY + 1), z, twist, 'timber');
        grid.set(x, 0, z, 0x6b4a27, 'timber');
      }
    }
  }
  for (let y = 1; y <= 14; y++) {
    for (let x = 12; x <= 13; x++) {
      let minZ = -1;
      let maxZ = -1;
      for (let z = 1; z <= 14; z++) {
        if (isInsideBody(x, y, z)) {
          if (minZ < 0) minZ = z;
          maxZ = z;
        }
      }
      if (minZ >= 0) {
        const twist = (x + y + minZ) % 2 === 0 ? 0x73502b : 0x946c3d;
        grid.set(x, y, Math.max(0, minZ - 1), twist, 'timber');
        grid.set(x, y, Math.min(15, maxZ + 1), twist, 'timber');
      }
    }
  }

  // Prominent crimson merchant wax seal stamped flush on top cord crossing (x = 10..15, z = 5..10)
  for (let z = 5; z <= 10; z++) {
    for (let x = 10; x <= 15; x++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d <= 2.2) {
        grid.set(x, 15, z, d <= 1.2 ? 0x8f151c : 0xb81e28, 'glaze');
        if (d >= 1.4 && d <= 2.0) grid.set(x, 16, z, 0xd12c36, 'glaze');
      }
    }
  }

  // Stiff cream shipping manifest tag tucked flat under top cord (x = 16..20, z = 4..10)
  for (let z = 4; z <= 10; z++) {
    for (let x = 16; x <= 20; x++) {
      if (z === 7 || z === 8) continue;
      let tagY = 14;
      for (let y = 15; y >= 11; y--) {
        if (isInsideBody(x, y, z)) {
          tagY = y;
          break;
        }
      }
      const isInk = (z === 5 && x >= 17 && x <= 19) || (z === 9 && (x === 17 || x === 18));
      grid.set(x, Math.min(15, tagY), z, isInk ? 0x6b533b : 0xf0e4c8, 'plaster');
    }
  }

  safeCtx.inspectGrid?.(grid, 'root');
  return buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel: safeCtx.lodLevel ?? 0,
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
