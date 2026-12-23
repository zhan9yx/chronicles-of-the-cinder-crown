/**
 * Wave-24C Wilds Node: mc_node_copper_ore_vein
 * Harvestable copper ore vein outcrop with verdigris patina, harvest socket and harvestMeta.
 * Bounds: 1.85 x 1.28 x 1.65 m at VS = 0.02 m.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'mc_node_copper_ore_vein';
export const entryId = 'mc_node_copper_ore_vein';
export const category = 'props_wilds';
export const voxelSizeMeters = 0.02;

const MATS = Object.freeze(['stone', 'copper']);

export const harvestMeta = Object.freeze({
  resourceId: 'copper_ore',
  toolTag: 'pickaxe',
  tier: 1,
  yieldMin: 2,
  yieldMax: 5,
  respawnSec: 210,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([]),
  sockets: Object.freeze([
    { id: 'harvest_interact', kind: 'harvest', at: [0, 0.68, 0.85] },
  ]),
});

export function buildVisual(ctx = {}) {
  const options = typeof ctx === 'object' && ctx !== null ? ctx : {};
  const VS = 0.05; // 37 x 26 x 33 = 1.85 x 1.30 x 1.65 m
  const g = new VoxelCraftGrid(37, 26, 33, { voxelSizeMeters: VS, materialKeys: MATS });
  const rock = (x, y, z) => dressedBlockColor(Math.floor(x / 4) * 4, Math.floor(y / 4) * 4, Math.floor(z / 4) * 4, { baseHex: 0x6f685c, blockW: 4, blockH: 4, hueJitterDeg: 7, lumJitter: 0.09 });
  const copper = paint('metal', 0xc27042);
  const patina = paint('ashlar', 0x4c8778);

  const copperDark = paint('metal', 0x9c4e2a);
  const patinaDeep = paint('ashlar', 0x356b5e);
  const rockDark = paint('ashlar', 0x524c43);

  // Carve angular faceted basalt/sandstone rock masses using planar half-space clipping
  const addFacetedMass = (cx, cy, cz, rx, ry, rz, planes) => {
    for (let y = 0; y <= 24; y += 1) {
      for (let z = 0; z <= 32; z += 1) {
        for (let x = 0; x <= 36; x += 1) {
          const nx = (x - cx) / rx;
          const ny = (y - cy) / ry;
          const nz = (z - cz) / rz;
          let inside = nx * nx * 1.15 + ny * ny * 1.05 + nz * nz * 1.15 <= 1.08;
          if (!inside) continue;
          let clipped = false;
          for (const [px, py, pz, dist] of planes) {
            if (nx * px + ny * py + nz * pz > dist) {
              clipped = true;
              break;
            }
          }
          if (clipped) continue;
          const hash = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) & 15;
          g.set(x, y, z, hash < 4 ? rockDark(x, y, z) : rock(x, y, z), 'stone');
        }
      }
    }
  };

  // Broad craggy low base shelf + asymmetric stepped crest (distinct from vertical iron spur)
  addFacetedMass(17, 6, 16, 15, 9, 13, [
    [0.55, 0.8, 0.25, 0.68],
    [-0.65, 0.72, -0.25, 0.64],
    [0.15, 0.65, -0.75, 0.66],
    [-0.35, 0.35, 0.85, 0.72],
    [0.82, 0.42, -0.15, 0.70],
  ]);
  addFacetedMass(11, 11, 14, 9, 9, 8, [
    [0.72, 0.62, 0.3, 0.58],
    [-0.45, 0.85, -0.25, 0.62],
    [0.2, 0.7, -0.68, 0.60],
    [-0.7, 0.4, 0.55, 0.65],
  ]);
  addFacetedMass(26, 7, 20, 9, 7, 9, [
    [-0.6, 0.76, -0.2, 0.58],
    [0.75, 0.55, 0.3, 0.62],
    [0.2, 0.72, 0.65, 0.64],
  ]);

  // Flat grounded base apron so y = 0 seats solidly with zero floating voxels
  for (let z = 5; z <= 27; z += 1) {
    for (let x = 4; x <= 32; x += 1) {
      if (g.get(x, 1, z) !== 0) g.set(x, 0, z, rockDark(x, 0, z), 'stone');
    }
  }

  // Distinct protruding copper & verdigris crystal prisms erupting from rock facets
  const crystals = [
    { x0: 14, y0: 9, z0: 16, dx: 0.25, dy: 0.92, dz: 0.28, len: 10, rad: 2.3, col: copper },
    { x0: 18, y0: 10, z0: 14, dx: -0.18, dy: 0.95, dz: -0.22, len: 9, rad: 2.0, col: patina },
    { x0: 23, y0: 8, z0: 19, dx: 0.48, dy: 0.78, dz: 0.38, len: 8, rad: 2.1, col: copper },
    { x0: 10, y0: 12, z0: 13, dx: -0.42, dy: 0.86, dz: -0.25, len: 8, rad: 1.9, col: copperDark },
    { x0: 19, y0: 6, z0: 22, dx: 0.22, dy: 0.62, dz: 0.75, len: 7, rad: 2.0, col: copper },
    { x0: 13, y0: 6, z0: 9, dx: -0.28, dy: 0.65, dz: -0.70, len: 7, rad: 1.8, col: patinaDeep },
    { x0: 28, y0: 6, z0: 17, dx: 0.68, dy: 0.68, dz: -0.18, len: 6, rad: 1.7, col: patina },
    { x0: 16, y0: 11, z0: 19, dx: -0.1, dy: 0.94, dz: 0.32, len: 7, rad: 1.7, col: copper },
  ];
  for (const c of crystals) {
    for (let s = -2; s <= c.len; s += 0.5) {
      const taper = s > c.len * 0.65 ? Math.max(0.55, (1 - (s - c.len * 0.65) / (c.len * 0.42)) * c.rad) : c.rad;
      const px = c.x0 + c.dx * s;
      const py = c.y0 + c.dy * s;
      const pz = c.z0 + c.dz * s;
      const r = Math.ceil(taper);
      for (let ox = -r; ox <= r; ox += 1) {
        for (let oy = -r; oy <= r; oy += 1) {
          for (let oz = -r; oz <= r; oz += 1) {
            if (Math.abs(ox) + Math.abs(oy) + Math.abs(oz) > taper * 1.45) continue;
            const gx = Math.round(px + ox);
            const gy = Math.round(py + oy);
            const gz = Math.round(pz + oz);
            if (gx < 0 || gx > 36 || gy < 0 || gy > 25 || gz < 0 || gz > 32) continue;
            const matCol = s < 1.5 && (gx + gz) % 3 === 0 ? patinaDeep : c.col;
            g.set(gx, gy, gz, matCol(gx, gy, gz), 'copper');
          }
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
