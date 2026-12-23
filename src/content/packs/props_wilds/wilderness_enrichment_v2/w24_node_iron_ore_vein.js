/**
 * Wave-24C Wilds Node: mc_node_iron_ore_vein
 * Harvestable iron ore vein outcrop with harvest socket and harvestMeta.
 * Bounds: 1.9 x 1.35 x 1.7 m at VS = 0.02 m.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'mc_node_iron_ore_vein';
export const entryId = 'mc_node_iron_ore_vein';
export const category = 'props_wilds';
export const voxelSizeMeters = 0.02;

const MATS = Object.freeze(['stone', 'iron']);

export const harvestMeta = Object.freeze({
  resourceId: 'iron_ore',
  toolTag: 'pickaxe',
  tier: 1,
  yieldMin: 2,
  yieldMax: 4,
  respawnSec: 240,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([]),
  sockets: Object.freeze([
    { id: 'harvest_interact', kind: 'harvest', at: [0, 0.72, 0.9] },
  ]),
});

export function buildVisual(ctx = {}) {
  const options = typeof ctx === 'object' && ctx !== null ? ctx : {};
  const VS = 0.05; // 38 x 27 x 34 = 1.9 x 1.35 x 1.7 m
  const g = new VoxelCraftGrid(38, 27, 34, { voxelSizeMeters: VS, materialKeys: MATS });
  const rock = (x, y, z) => dressedBlockColor(Math.floor(x / 4) * 4, Math.floor(y / 4) * 4, Math.floor(z / 4) * 4, { baseHex: 0x62666b, blockW: 4, blockH: 4, hueJitterDeg: 6, lumJitter: 0.1 });
  const iron = paint('metal', 0x8d959e);
  const rust = paint('ashlar', 0x7c5038);

  const ironBright = paint('metal', 0xa6b0ba);
  const hematite = paint('ashlar', 0x4b4346);
  const rockDark = paint('ashlar', 0x474b50);

  // Steep, angular fractured ironstone ridge spur (distinct upright silhouette from low copper shelf)
  const addShaleBlock = (cx, cy, cz, rx, ry, rz, planes) => {
    for (let y = 0; y <= 26; y += 1) {
      for (let z = 0; z <= 33; z += 1) {
        for (let x = 0; x <= 37; x += 1) {
          const nx = (x - cx) / rx;
          const ny = (y - cy) / ry;
          const nz = (z - cz) / rz;
          if (nx * nx + ny * ny * 0.92 + nz * nz > 1.05) continue;
          let clipped = false;
          for (const [px, py, pz, dist] of planes) {
            if (nx * px + ny * py + nz * pz > dist) {
              clipped = true;
              break;
            }
          }
          if (clipped) continue;
          // Sharp recessed diagonal fissure seam revealing dark hematite & iron ore
          const seam = Math.abs((x - 19) * 0.72 + (y - 10) * 0.36 - (z - 17) * 0.58);
          if (seam < 1.15 && y > 3 && y < 22) {
            g.set(x, y, z, (x + y) % 2 === 0 ? hematite(x, y, z) : rust(x, y, z), 'stone');
          } else {
            const h = ((x * 2654435761) ^ (y * 1597334677) ^ (z * 3812015801)) & 15;
            g.set(x, y, z, h < 5 ? rockDark(x, y, z) : rock(x, y, z), 'stone');
          }
        }
      }
    }
  };

  // Tall angular central monolith leaned East + sharp flanking shale wedge
  addShaleBlock(20, 10, 16, 12, 15, 11, [
    [0.82, 0.38, 0.25, 0.62],
    [-0.78, 0.45, -0.22, 0.58],
    [0.12, 0.88, -0.45, 0.70],
    [-0.18, 0.82, 0.55, 0.66],
    [0.35, -0.1, 0.92, 0.72],
  ]);
  addShaleBlock(11, 6, 20, 9, 9, 9, [
    [-0.85, 0.48, 0.2, 0.56],
    [0.55, 0.78, 0.25, 0.64],
    [0.1, 0.65, 0.75, 0.68],
  ]);
  addShaleBlock(28, 7, 13, 8, 10, 9, [
    [0.85, 0.45, -0.25, 0.58],
    [-0.5, 0.82, 0.2, 0.60],
    [-0.15, 0.62, -0.78, 0.64],
  ]);

  // Ground base solidly at y = 0 with zero floating voxels
  for (let z = 4; z <= 30; z += 1) {
    for (let x = 4; x <= 34; x += 1) {
      if (g.get(x, 1, z) !== 0) g.set(x, 0, z, rockDark(x, 0, z), 'stone');
    }
  }

  // Chunky faceted metallic iron & bright magnetite/hematite crystal nuggets protruding from seam & shoulders
  const nuggets = [
    [16, 11, 21, 19, 14, 24, iron],
    [13, 14, 15, 16, 17, 18, ironBright],
    [22, 16, 19, 25, 19, 22, iron],
    [20, 8, 10, 24, 12, 13, ironBright],
    [26, 9, 16, 29, 13, 19, iron],
    [9, 7, 22, 12, 10, 25, ironBright],
    [18, 21, 15, 21, 24, 18, ironBright],
    [14, 6, 13, 17, 9, 16, iron],
  ];
  for (const [x0, y0, z0, x1, y1, z1, colFn] of nuggets) {
    for (let x = x0; x <= x1; x += 1) {
      for (let y = y0; y <= y1; y += 1) {
        for (let z = z0; z <= z1; z += 1) {
          if (x < 0 || x > 37 || y < 0 || y > 26 || z < 0 || z > 33) continue;
          // Chamfer nugget corners for angular metallic ore crystal faces
          const ex = x === x0 || x === x1 ? 1 : 0;
          const ey = y === y0 || y === y1 ? 1 : 0;
          const ez = z === z0 || z === z1 ? 1 : 0;
          if (ex + ey + ez >= 3) continue;
          g.set(x, y, z, colFn(x, y, z), 'iron');
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(entryId, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
  handle.atomicSpec = atomicSpec;
  handle.harvestMeta = harvestMeta;
  return handle;
}

export const build = buildVisual;
export default buildVisual;
