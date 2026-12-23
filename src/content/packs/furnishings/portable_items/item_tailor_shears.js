/**
 * @file item_tailor_shears.js
 * Portable Hard-Goods Prop (PI5-W4): 精钢裁缝大剪 (pi_item_tailor_shears)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Reworked at finer pitch (0.004m) with cleanly tapered overlapping sharp blades,
 * ergonomic asymmetric finger/thumb bows, curved shanks, and a flush rounded brass pivot rivet.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'pi_item_tailor_shears';
export const VOXEL_SIZE_M = 0.004;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['tailor_shears']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.192, 0.028, 0.128]) }),
    ]),
  }),
});

function plotDisc(grid, cx, cz, y, r, color, mat) {
  const minX = Math.floor(cx - r);
  const maxX = Math.ceil(cx + r);
  const minZ = Math.floor(cz - r);
  const maxZ = Math.ceil(cz + r);
  for (let z = minZ; z <= maxZ; z++) {
    for (let x = minX; x <= maxX; x++) {
      if (Math.hypot(x - cx, z - cz) <= r) {
        grid.set(x, y, z, color, mat);
      }
    }
  }
}

function drawShank(grid, x0, z0, x1, z1, yLo, yHi, halfW, colorDark, colorTop, mat) {
  const steps = Math.ceil(Math.hypot(x1 - x0, z1 - z0) * 2.5);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = x0 + (x1 - x0) * t;
    const pz = z0 + (z1 - z0) * t;
    const w = halfW * (1 - 0.18 * t);
    for (let y = yLo; y <= yHi; y++) {
      const col = y === yHi ? colorTop : colorDark;
      const minX = Math.floor(px - w);
      const maxX = Math.ceil(px + w);
      const minZ = Math.floor(pz - w);
      const maxZ = Math.ceil(pz + w);
      for (let z = minZ; z <= maxZ; z++) {
        for (let x = minX; x <= maxX; x++) {
          if (Math.hypot(x - px, z - pz) <= w) {
            // Chamfer top outer edge subtly for rounded forged iron feel
            if (y === yHi && Math.hypot(x - px, z - pz) > w * 0.72) continue;
            grid.set(x, y, z, col, mat);
          }
        }
      }
    }
  }
}

export function buildVisual(ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const W = 48; // 0.192m length
  const H = 7;  // 0.028m max height (low-profile pivot rivet)
  const D = 32; // 0.128m width

  const grid = _w7CraftPaint(new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['forged_metal', 'metal', 'iron', 'brass'],
  }));

  const pivX = 22.0;
  const pivZ = 16.0;

  // 1. Lower forged steel blade (y = 0..2), 6-connected smooth taper resting flush on ground
  let prevLoEdge = Math.round(pivZ + 0.2);
  for (let x = 20; x <= 46; x++) {
    const t = (x - 20) / 26;
    const zEdge = pivZ + 0.1 + t * 4.2;
    const width = Math.pow(1 - t, 0.85) * 4.4 + (1 - t) * 0.4 + 0.75;
    const zBack = zEdge + width;
    const zMin = Math.max(0, Math.min(prevLoEdge, Math.floor(zEdge)));
    const zMax = Math.min(D - 1, Math.ceil(zBack));
    for (let z = zMin; z <= zMax; z++) {
      if (z < Math.min(prevLoEdge, zEdge) - 0.1 || z > zBack + 0.1) continue;
      // Only include the prevLoEdge bridge voxel if needed for strict 6-connectivity
      if (z < Math.floor(zEdge) && z !== prevLoEdge) continue;
      const frac = width > 0.05 ? Math.max(0, (z - zEdge) / width) : 0;
      const isEdge = frac < 0.36;
      const colLo = isEdge ? 0xd2dce5 : 0x8f9aa5;
      const colMid = isEdge ? 0xe6eef5 : 0xa5b0ba;
      grid.set(x, 0, z, colLo, 'forged_metal');
      if (x <= 43 || isEdge) {
        grid.set(x, 1, z, colMid, isEdge ? 'metal' : 'forged_metal');
      }
      if (x <= 35 && frac >= 0.46) {
        grid.set(x, 2, z, 0xb5c0ca, 'forged_metal');
      }
    }
    prevLoEdge = Math.max(0, Math.min(D - 1, Math.floor(zEdge)));
  }

  // 2. Upper forged steel blade (y = 2..4), 6-connected smooth taper crossing cleanly over pivot
  let prevHiEdge = Math.round(pivZ - 0.2);
  for (let x = 20; x <= 46; x++) {
    const t = (x - 20) / 26;
    const zEdge = pivZ - 0.1 - t * 4.2;
    const width = Math.pow(1 - t, 0.85) * 4.4 + (1 - t) * 0.4 + 0.75;
    const zBack = zEdge - width;
    const zMin = Math.max(0, Math.floor(zBack));
    const zMax = Math.min(D - 1, Math.max(prevHiEdge, Math.ceil(zEdge)));
    for (let z = zMin; z <= zMax; z++) {
      if (z > Math.max(prevHiEdge, zEdge) + 0.1 || z < zBack - 0.1) continue;
      if (z > Math.ceil(zEdge) && z !== prevHiEdge) continue;
      const frac = width > 0.05 ? Math.max(0, (zEdge - z) / width) : 0;
      const isEdge = frac < 0.36;
      const colLo = isEdge ? 0xe0e8f0 : 0x9ca7b2;
      const colTop = isEdge ? 0xf4f8fc : 0xbac5d0;
      grid.set(x, 2, z, colLo, isEdge ? 'metal' : 'forged_metal');
      if (x <= 43 || isEdge) {
        grid.set(x, 3, z, colTop, isEdge ? 'metal' : 'forged_metal');
      }
      if (x <= 34 && frac >= 0.45 && z <= zEdge - 0.4) {
        grid.set(x, 4, z, 0xc6d1db, 'forged_metal');
      }
    }
    prevHiEdge = Math.max(0, Math.min(D - 1, Math.ceil(zEdge)));
  }

  // 3. Pivot boss collar (forged dark iron shoulder bridging both shanks & blades)
  for (let y = 0; y <= 3; y++) {
    plotDisc(grid, pivX, pivZ, y, y === 3 ? 2.6 : 3.0, y === 3 ? 0x4b525c : 0x383e46, 'iron');
  }

  // 4. Flush rounded brass pivot rivet (low-profile domed disc, NOT a stubby pyramid)
  plotDisc(grid, pivX, pivZ, 4, 2.3, 0xc9962a, 'brass');
  plotDisc(grid, pivX, pivZ, 5, 1.5, 0xebbf4e, 'brass');
  // Subtle recessed slot across rivet head for crisp micro-hardware detail
  grid.set(Math.round(pivX) - 1, 5, Math.round(pivZ), 0x8d6718, 'brass');
  grid.set(Math.round(pivX) + 1, 5, Math.round(pivZ), 0x8d6718, 'brass');
  // Underside brass rivet washer flush at y = 0
  plotDisc(grid, pivX, pivZ, 0, 2.0, 0xb88924, 'brass');

  // 5. Large ergonomic oval finger bow (blackened iron, offset toward +Z rear handle)
  const fCx = 9.0;
  const fCz = 22.8;
  const fRx = 7.4;
  const fRz = 6.2;
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const nx = (x - fCx) / fRx;
      const nz = (z - fCz) / fRz;
      const d = Math.hypot(nx, nz);
      if (d <= 1.0 && d >= 0.62) {
        // Beveled 4-layer ergonomic rounded handle cross-section (y = 0..3)
        grid.set(x, 0, z, 0x26292f, 'iron');
        grid.set(x, 1, z, 0x343942, 'iron');
        grid.set(x, 2, z, 0x3f454f, 'iron');
        if (d <= 0.90 && d >= 0.70) {
          grid.set(x, 3, z, 0x4c535e, 'iron');
        }
      }
    }
  }

  // 6. Smaller round thumb bow (blackened iron, offset toward -Z)
  const tCx = 11.2;
  const tCz = 8.4;
  const tRx = 5.6;
  const tRz = 5.2;
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      const nx = (x - tCx) / tRx;
      const nz = (z - tCz) / tRz;
      const d = Math.hypot(nx, nz);
      if (d <= 1.0 && d >= 0.56) {
        grid.set(x, 0, z, 0x26292f, 'iron');
        grid.set(x, 1, z, 0x343942, 'iron');
        grid.set(x, 2, z, 0x3f454f, 'iron');
        if (d <= 0.89 && d >= 0.66) {
          grid.set(x, 3, z, 0x4c535e, 'iron');
        }
      }
    }
  }

  // 7. Smooth curved blackened-iron shanks connecting bows cleanly into pivot boss
  drawShank(grid, 15.2, 20.5, pivX - 1.0, pivZ + 1.0, 0, 2, 1.85, 0x30353d, 0x484f5a, 'iron');
  drawShank(grid, 15.8, 10.6, pivX - 1.0, pivZ - 1.0, 0, 3, 1.75, 0x343942, 0x4e5560, 'iron');

  // Subtle brass ferrule accent ring where the lower shank meets the large finger bow
  plotDisc(grid, 15.2, 20.5, 2, 1.0, 0xd1a136, 'brass');

  safeCtx.inspectGrid?.(grid, 'root');
  return buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel: safeCtx.lodLevel ?? 0,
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
