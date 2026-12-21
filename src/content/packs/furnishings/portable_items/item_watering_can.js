/**
 * @file item_watering_can.js
 * Portable Hard-Goods Prop (PI5-W5): 铆铜长嘴浇水壶 (pi_item_watering_can)
 *
 * Micro-voxel hard-goods asset built via VoxelCraftGrid + buildCraftAssetHandle.
 * Zero fabric/drape/flora/water geometry; grounded flush at y = 0.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'pi_item_watering_can';
export const VOXEL_SIZE_M = 0.01;

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['watering_can']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), sizeM: Object.freeze([0.16, 0.22, 0.28]) }),
    ]),
  }),
});

export function buildVisual(ctx = {}) {
  const grid = _w7CraftPaint(new VoxelCraftGrid(16, 22, 28, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: ['brass', 'iron', 'forged_metal'],
  }));

  const cx = 7.5;
  const cz = 10.5;

  // Cylindrical riveted copper watering-can body (y = 0..14, radius 6.4)
  for (let y = 0; y <= 14; y++) {
    const isRim = y === 0 || y === 1 || y === 13 || y === 14;
    const r = isRim ? 6.5 : 6.1;
    for (let z = 3; z <= 18; z++) {
      for (let x = 1; x <= 14; x++) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > r) continue;
        // Hollow top half-hooded filler opening (y = 12..14, rear half z <= 10 is open)
        if (y >= 12 && d < r - 1.2) {
          if (y === 14 && z > 10) {
            // Front half-hood splash shield
            grid.set(x, y, z, 0xc4723c, 'brass');
          }
          continue;
        }
        // Vertical riveted seam along sides
        const isRivet = (y === 4 || y === 7 || y === 10) && (Math.abs(x - cx) >= 5.2) && Math.abs(z - cz) <= 1.0;
        if (isRivet) {
          grid.set(x, y, z, 0x6b3819, 'iron');
        } else {
          const col = isRim ? 0x995224 : (y % 4 === 0 ? 0xd6834b : 0xbd6b36);
          grid.set(x, y, z, col, 'brass');
        }
      }
    }
  }

  // Rear D-handle behind tank (z = 1..5, y = 3..14, x = 6..9)
  for (let y = 3; y <= 14; y++) {
    for (let z = 1; z <= 5; z++) {
      const isBackBar = z <= 2 && y >= 4 && y <= 13;
      const isTopArm = y >= 13 && z >= 2;
      const isBotArm = y <= 4 && z >= 2;
      if (isBackBar || isTopArm || isBotArm) {
        for (let x = 6; x <= 9; x++) {
          if ((x === 6 || x === 9) && z === 1) continue;
          grid.set(x, y, z, 0x8f4c20, 'brass');
        }
      }
    }
  }

  // Arched top carry bail handle (y = 14..21, z = 4..16, x = 7..8)
  for (let i = 0; i <= 28; i++) {
    const t = i / 28;
    const ang = Math.PI * t;
    const z = Math.round(10.5 - Math.cos(ang) * 5.8);
    const y = Math.round(14 + Math.sin(ang) * 7.0);
    for (let dx = 0; dx <= 1; dx++) {
      grid.set(7 + dx, y, z, 0xd4963f, 'brass');
      if (y > 14) grid.set(7 + dx, y - 1, z, 0xa8642c, 'brass');
    }
  }

  // Long angled tapering pouring spout (from lower front wall z = 15, y = 3 to z = 25, y = 16)
  for (let step = 0; step <= 26; step++) {
    const t = step / 26;
    const sz = 15.0 + t * 10.2;
    const sy = 3.5 + t * 12.2;
    const sr = 2.1 * (1 - t) + 1.15 * t;
    const iz0 = Math.floor(sz - sr);
    const iz1 = Math.ceil(sz + sr);
    const iy0 = Math.floor(sy - sr);
    const iy1 = Math.ceil(sy + sr);
    for (let y = Math.max(1, iy0); y <= Math.min(20, iy1); y++) {
      for (let z = Math.max(15, iz0); z <= Math.min(26, iz1); z++) {
        for (let x = 5; x <= 10; x++) {
          const d = Math.hypot(x - cx, (y - sy) * 0.9, (z - sz) * 0.9);
          if (d <= sr) {
            grid.set(x, y, z, t > 0.7 ? 0xd98e50 : 0xc2703a, 'brass');
          }
        }
      }
    }
  }

  // Diagonal brass brace strut tying upper spout to tank front
  for (let z = 16; z <= 21; z++) {
    const y = 12;
    grid.set(7, y, z, 0x8f4c20, 'brass');
    grid.set(8, y, z, 0x8f4c20, 'brass');
  }

  // Flared perforated rose sprinkler head (z = 25..27, y = 13..19, x = 5..10)
  for (let z = 25; z <= 27; z++) {
    const r = z === 25 ? 1.8 : z === 26 ? 2.5 : 2.9;
    for (let y = 13; y <= 19; y++) {
      for (let x = 4; x <= 11; x++) {
        const d = Math.hypot(x - cx, y - 16.0);
        if (d <= r) {
          const isNozzle = z === 27 && ((x + y) % 2 === 0) && d < 2.2;
          if (isNozzle) {
            grid.set(x, y, z, 0x2a2420, 'iron');
          } else {
            grid.set(x, y, z, z === 27 ? 0xe8b954 : 0xd19b38, 'brass');
          }
        }
      }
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
  name: '铆铜长嘴浇水壶',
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "pi_item_watering_can_vessel",
    "kind": "watering_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 1.925,
    "floorY": 0.04,
    "rimY": 0.187,
    "innerBoundsM": {
      "min": [
        -0.043,
        0.04,
        -0.097
      ],
      "max": [
        0.043,
        0.187,
        0.097
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.187,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.037
    },
    "pourPort": {
      "localPos": [
        0.039,
        0.187,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.015
    }
  }),
]);
