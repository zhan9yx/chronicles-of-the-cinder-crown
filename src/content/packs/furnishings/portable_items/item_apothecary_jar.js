/**
 * @file item_apothecary_jar.js
 * Portable Hard-Goods Prop (PI5-W4): 釉陶标签药材罐 (pi_item_apothecary_jar)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'pi_item_apothecary_jar';
export const VOXEL_SIZE_M = 0.01;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['apothecary_jar']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.16, 0.24, 0.16]) }),
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.16, 0.24, 0.16]) }),
    ]),
  }),
});

export function buildVisual(ctx = {}) {
  const safeCtx = (ctx && typeof ctx === 'object' && !Array.isArray(ctx)) ? ctx : {};
  const grid = _w7CraftPaint(new VoxelCraftGrid(16, 24, 16, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['stone', 'glaze', 'plaster', 'brass'],
  }));

  const cx = 7.5;
  const cz = 7.5;

  // Unglazed stoneware foot ring (y = 0..1)
  for (let y = 0; y <= 1; y++) {
    const r = y === 0 ? 5.6 : 6.2;
    for (let z = 0; z < 16; z++) {
      for (let x = 0; x < 16; x++) {
        if (Math.hypot(x - cx, z - cz) <= r) {
          grid.set(x, y, z, y === 0 ? 0x9c8b75 : 0xb5a48e, 'stone');
        }
      }
    }
  }

  // Glazed ceramic albarello jar body (y = 2..17) with subtle waist & cobalt bands
  for (let y = 2; y <= 17; y++) {
    let r;
    if (y <= 4) r = 6.5 + (y - 2) * 0.35;
    else if (y <= 14) {
      const waist = Math.sin(((y - 4) / 10) * Math.PI);
      r = 7.3 - 0.35 * waist;
    } else {
      const t = (y - 14) / 3;
      r = 7.1 * (1 - t) + 5.1 * t;
    }
    for (let z = 0; z < 16; z++) {
      for (let x = 0; x < 16; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > r) continue;
        // Front apothecary cartouche label (y = 6..12, z >= 12)
        if (y >= 6 && y <= 12 && z >= 12 && Math.abs(x - cx) <= 4.0) {
          const isRim = y === 6 || y === 12 || Math.abs(x - cx) >= 3.4;
          const isScript = !isRim && (
            (y === 10 && x >= 6 && x <= 9) ||
            (y === 8 && (x === 6 || x === 8))
          );
          if (isScript) {
            grid.set(x, y, z, 0x3b4963, 'plaster');
          } else {
            grid.set(x, y, z, isRim ? 0x325891 : 0xf4ecd8, 'plaster');
          }
        } else {
          const isCobaltBand = y === 3 || y === 4 || y === 15 || y === 16;
          const col = isCobaltBand
            ? ((x + z) % 2 === 0 ? 0x2a4e8c : 0x3b66ab)
            : (y <= 14 ? 0xe3e7de : 0xd5dcd1);
          grid.set(x, y, z, col, 'glaze');
        }
      }
    }
  }

  // Neck collar (y = 18..19) with thin brass retaining rim at y = 19
  for (let y = 18; y <= 19; y++) {
    const r = y === 18 ? 5.0 : 5.4;
    for (let z = 0; z < 16; z++) {
      for (let x = 0; x < 16; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > r) continue;
        if (y === 19 && d >= 4.4) {
          grid.set(x, y, z, 0xd4a63f, 'brass');
        } else {
          grid.set(x, y, z, 0xdce2d8, 'glaze');
        }
      }
    }
  }

  // Stepped domed ceramic lid (y = 20..21) + turned brass finial knob (y = 22..23)
  for (let y = 20; y <= 23; y++) {
    const r = y === 20 ? 5.8 : y === 21 ? 4.3 : y === 22 ? 1.8 : 2.3;
    for (let z = 0; z < 16; z++) {
      for (let x = 0; x < 16; x++) {
        if (Math.hypot(x - cx, z - cz) <= r) {
          const col = y === 20 ? 0x325891 : y === 23 ? 0xd9ad45 : 0xe8ece4;
          grid.set(x, y, z, col, y === 23 ? 'brass' : 'glaze');
        }
      }
    }
  }

  safeCtx.inspectGrid?.(grid, 'root');
  return buildCraftAssetHandle(ASSET_ID, grid, {
    lodLevel: safeCtx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.9,
    heightGroundShade: 0.12,
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  name: '釉陶标签药材罐',
  category: 'portable_item',
  voxelSizeMeters: VOXEL_SIZE_M,
  atomicSpec: ATOMIC_SPEC,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

function _w7CraftPaint(g, defaultPreset = 'glaze') {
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
    "id": "pi_item_apothecary_jar_vessel",
    "kind": "alchemical_vessel",
    "closedShell": true,
    "initialMass": 0,
    "initialVolumeLiters": 0,
    "capacityLiters": 1.264,
    "floorY": 0.043,
    "rimY": 0.204,
    "innerBoundsM": {
      "min": [
        -0.05,
        0.043,
        -0.05
      ],
      "max": [
        0.05,
        0.204,
        0.05
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.204,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.043
    },
    "pourPort": {
      "localPos": [
        0.045,
        0.204,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.017
    }
  }),
]);
