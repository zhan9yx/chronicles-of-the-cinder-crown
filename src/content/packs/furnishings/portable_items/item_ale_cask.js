/**
 * @file item_ale_cask.js
 * Portable Hard-Goods Prop (PI5-W3): 铜塞麦酒小桶 (pi_item_ale_cask)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'pi_item_ale_cask';
export const VOXEL_SIZE_M = 0.012;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['ale_cask']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'cargo', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.348, 0.312, 0.264]) }),
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.348, 0.312, 0.264]) }),
    ]),
  }),
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function buildVisual(ctx = {}) {
  const safeCtx = (ctx && typeof ctx === 'object' && !Array.isArray(ctx)) ? ctx : {};
  const grid = _w7CraftPaint(new VoxelCraftGrid(30, 26, 26, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['timber', 'endgrain', 'iron', 'brass'],
  }));

  const cy = 14.5;
  const cz = 12.5;
  // Twin notched oak cradle chocks grounded flush at y = 0..7
  for (const chx of [6, 7, 8, 21, 22, 23]) {
    for (let y = 0; y <= 7; y++) {
      for (let z = 3; z <= 22; z++) {
        const d = Math.hypot(y - cy, z - cz);
        if (d >= 10.2) {
          grid.set(chx, y, z, (y & 1) ? 0x5c3b22 : 0x4d311c, 'timber');
        }
      }
    }
  }
  // Horizontal bilged oak ale cask along X (x = 1..28)
  for (let x = 1; x <= 28; x++) {
    const nx = (x - 14.5) / 13.5;
    const rOut = 9.0 + (1 - nx * nx) * 2.0;
    const isHoop = (x >= 4 && x <= 5) || (x >= 10 && x <= 11) || (x >= 18 && x <= 19) || (x >= 24 && x <= 25);
    const isChime = (x === 1 || x === 28);
    for (let y = 3; y < 26; y++) {
      for (let z = 0; z < 26; z++) {
        const d = Math.hypot(y - cy, z - cz);
        if (d > rOut) continue;
        if (isChime && d < rOut - 1.6) continue;
        if (x === 2 || x === 27) {
          grid.set(x, y, z, (y % 4 === 0) ? 0x613d22 : 0x875835, 'endgrain');
        } else if (isHoop && d >= rOut - 1.0) {
          grid.set(x, y, z, 0x313840, 'iron');
        } else {
          const ang = Math.atan2(z - cz, y - cy);
          const stave = Math.floor((ang + Math.PI) / (Math.PI / 6));
          const grain = hash3(x, stave, 3) > 0.72 ? -0x080604 : 0;
          const base = (stave & 1) ? 0x946138 : 0x7e502d;
          grid.set(x, y, z, Math.max(0, base + grain), 'timber');
        }
      }
    }
  }
  // Top brass bung plug + iron bung collar + front brass ale spigot tap with valve key (x = 27..29)
  grid.box(13, 25, 11, 16, 25, 14, 0x313840, 'iron');
  grid.box(14, 24, 12, 15, 25, 13, 0xd4a134, 'brass');
  grid.box(27, 11, 12, 29, 12, 13, 0xd4a134, 'brass');
  grid.box(28, 9, 12, 29, 11, 13, 0xe8bc4c, 'brass');
  grid.box(28, 13, 11, 28, 13, 14, 0xe8bc4c, 'brass');

  safeCtx.inspectGrid?.(grid, 'root');
  return buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel: safeCtx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.92,
    heightGroundShade: 0.12,
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  name: '铜塞麦酒小桶',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

function _w7CraftPaint(g, defaultPreset = 'timber') {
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "pi_item_ale_cask_vessel",
    "kind": "ale_vessel",
    "closedShell": true,
    "initialMass": 0,
    "initialVolumeLiters": 0,
    "capacityLiters": 7.793,
    "floorY": 0.056,
    "rimY": 0.265,
    "innerBoundsM": {
      "min": [
        -0.125,
        0.056,
        -0.095
      ],
      "max": [
        0.125,
        0.265,
        0.095
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.265,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.081
    },
    "pourPort": {
      "localPos": [
        0.113,
        0.265,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.033
    }
  }),
]);
