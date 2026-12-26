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
      Object.freeze({ kind: 'cargo', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.208, 0.08, 0.128]) }),
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.208, 0.08, 0.128]) }),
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

  // Helper: natural smooth shade shift on a base hex color (keeps warm hemp cohesion)
  const shadeHex = (hex, factor) => {
    const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 0xff) * factor)));
    const gr = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 0xff) * factor)));
    const b = Math.max(0, Math.min(255, Math.round((hex & 0xff) * factor)));
    return (r << 16) | (gr << 8) | b;
  };

  // Stacked rigid braided hemp coil rings (oval torus hank, 3 stacked turns y = 0..8)
  // Smooth continuous oval cross-section so outer & inner walls read as plump coiled rope turns
  const layerCentersY = [1.5, 4.3, 7.1];
  const baseHempHex = 0xbe995d;
  const darkGrooveHex = 0x9c7843;

  // Use grid.set with subtle smooth shading (bypass harsh per-voxel _w7CraftPaint jitter)
  const rawSet = (x, y, z, col, mat) => {
    // Store direct smooth hex via a single-pixel paint callback
    grid.set(x, y, z, () => col, mat);
  };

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
        if (tubeDist <= 1.82) {
          // Smooth continuous diagonal braided hemp strand shading (zero checkerboard)
          const angle = Math.atan2(ez, ex);
          const strandWave = Math.sin(angle * 12 + y * 1.15 + turnIdx * 2.1);
          const grooveShade = minDy > 1.18 ? 0.90 : 1.0;
          const topLift = y >= 7 ? 1.06 : y <= 1 ? 0.92 : 1.0;
          const factor = (0.94 + strandWave * 0.08) * grooveShade * topLift;
          const isGroove = strandWave < -0.58 || minDy > 1.25;
          const col = shadeHex(isGroove ? darkGrooveHex : baseHempHex, factor);
          rawSet(x, y, z, col, isGroove ? 'endgrain' : 'thatch');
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
        rawSet(x, 0, z, 0x8f6c3d, 'thatch');
      }
    }
  }

  // Snug contour-hugging endgrain binding strap wrapping the +Z side of the coil (x = 11..13)
  // Computes the actual occupied z extent for each y so there is zero air gap and chamfered corners
  for (let x = 11; x <= 13; x++) {
    const isEdge = x === 11 || x === 13;
    const strapBase = isEdge ? 0x8a6435 : 0xa87e48;
    // Measure tight inner/outer Z bounds on the +Z half of the coil at this x
    let maxOuterZ = 11;
    let minInnerZ = 12;
    for (let y = 0; y <= 8; y++) {
      let rowMinZ = -1;
      let rowMaxZ = -1;
      for (let z = 8; z <= 15; z++) {
        if (grid.get(x, y, z)) {
          if (rowMinZ === -1) rowMinZ = z;
          rowMaxZ = z;
        }
      }
      if (rowMaxZ !== -1) {
        if (rowMaxZ > maxOuterZ) maxOuterZ = rowMaxZ;
        if (rowMinZ < minInnerZ) minInnerZ = rowMinZ;
        // Wrap snugly 1 voxel proud on the outer face (y=1..7 chamfered) and inner face
        const outerZ = Math.min(15, rowMaxZ + 1);
        const innerZ = Math.max(7, rowMinZ - 1);
        // Chamfer top and bottom strap corners so SIDE +X follows the coil silhouette smoothly
        const isCornerY = y === 0 || y === 8;
        if (!isCornerY) {
          const factor = 0.96 + (y / 9) * 0.08;
          rawSet(x, y, outerZ, shadeHex(strapBase, factor), 'endgrain');
          rawSet(x, y, innerZ, shadeHex(strapBase, factor * 0.92), 'endgrain');
        } else {
          // Slightly tucked chamfer corner flush with coil outer/inner face
          const factor = y === 8 ? 1.05 : 0.88;
          rawSet(x, y, rowMaxZ, shadeHex(strapBase, factor), 'endgrain');
          rawSet(x, y, rowMinZ, shadeHex(strapBase, factor * 0.92), 'endgrain');
        }
      }
    }
    // Tight top strap crossing cleanly over the upper rope turn (y = 9, inner..outer with chamfered ends)
    let topMinZ = 15;
    let topMaxZ = 8;
    for (let z = 8; z <= 15; z++) {
      if (grid.get(x, 8, z)) {
        if (z < topMinZ) topMinZ = z;
        if (z > topMaxZ) topMaxZ = z;
      }
    }
    if (topMaxZ >= topMinZ) {
      for (let z = topMinZ; z <= topMaxZ; z++) {
        const isEnd = z === topMinZ || z === topMaxZ;
        rawSet(x, 9, z, shadeHex(strapBase, isEnd ? 0.99 : 1.07), 'endgrain');
      }
    }
    // Tight bottom strap tucked flush underneath on y = 0 between inner and outer coil faces
    for (let z = Math.max(8, minInnerZ + 1); z <= Math.min(14, maxOuterZ - 1); z++) {
      rawSet(x, 0, z, shadeHex(strapBase, 0.84), 'endgrain');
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
