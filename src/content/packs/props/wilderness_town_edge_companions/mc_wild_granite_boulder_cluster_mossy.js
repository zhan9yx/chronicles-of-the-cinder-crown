/**
 * @file src/content/packs/props/wilderness_town_edge_companions/mc_wild_granite_boulder_cluster_mossy.js
 * ~3.4m wide multi-tier fractured granite boulder cluster with faceted angular rock strata,
 * lush moss caps, tucked ferns/tufts, and wide grounded soil skirt.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_wild_granite_boulder_cluster_mossy';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.05;
export const mountMode = 'ground_minY_0';
export const lightSockets = Object.freeze([]);
export const vfxAnchors = Object.freeze([]);

const MATERIALS = [
  'soil',
  'stone',
  'ashlar',
  'foliage',
];

function rockHash(x, y, z, seed) {
  let h = ((x * 2654435761) ^ (y * 2246822519) ^ (z * 3266489917) ^ (seed * 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

function sculptFacetedBoulder(grid, cfg) {
  const { cx, cy, cz, rx, ry, rz, planes, seed, baseTone, lightTone } = cfg;
  const x0 = Math.max(1, Math.floor(cx - rx - 1));
  const x1 = Math.min(grid.dimX - 2, Math.ceil(cx + rx + 1));
  const y0 = Math.max(0, Math.floor(cy - ry - 1));
  const y1 = Math.min(grid.dimY - 2, Math.ceil(cy + ry + 1));
  const z0 = Math.max(1, Math.floor(cz - rz - 1));
  const z1 = Math.min(grid.dimZ - 2, Math.ceil(cz + rz + 1));

  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const dz = (z - cz) / rz;
        // Slightly angular base distance + subtle strata step
        const strata = Math.sin(y * 0.55 + x * 0.14 + seed) * 0.06;
        const dist = dx * dx + dy * dy + dz * dz + strata;
        if (dist > 1.0) continue;

        let clipped = false;
        for (let p = 0; p < planes.length; p += 1) {
          const [nx, ny, nz, d] = planes[p];
          if (dx * nx + dy * ny + dz * nz > d) {
            clipped = true;
            break;
          }
        }
        if (clipped) continue;

        // Organic granite mottling + gentle irregular mineral variation (no sharp zebra stripes)
        const patch = (rockHash(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3), seed + 5) - 0.5) * 0.22;
        const fine = (rockHash(x, y, z, seed + 17) - 0.5) * 0.14;
        const fleck = rockHash(x, y, z, seed + 31);
        const isPaleQuartz = patch > 0.05 || fleck > 0.90;
        const col = isPaleQuartz ? lightTone : baseTone;
        const mat = isPaleQuartz && fleck > 0.72 ? 'ashlar' : 'stone';
        const shade = 0.88 + patch * 0.65 + fine + (dy * 0.09);
        grid.set(x, y, z, shadeColorHex(col, shade), mat);
      }
    }
  }
}

function drapeMossCaps(grid) {
  const mossDeep = 0x3d602a;
  const mossMid = 0x527a36;
  const mossTip = 0x6f9745;

  for (let x = 2; x < grid.dimX - 2; x += 1) {
    for (let z = 2; z < grid.dimZ - 2; z += 1) {
      let topY = -1;
      for (let y = grid.dimY - 2; y >= 4; y -= 1) {
        if (grid.isSolid(x, y, z)) {
          topY = y;
          break;
        }
      }
      if (topY < 5) continue;
      // Check how flat the crown is around (x, topY, z)
      let flatter = 0;
      for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (grid.isSolid(x + ox, topY, z + oz) || grid.isSolid(x + ox, topY - 1, z + oz)) {
          flatter += 1;
        }
      }
      const patch = Math.sin(x * 0.22 + z * 0.19) + (rockHash(x, topY, z, 101) - 0.5) * 0.9;
      if (flatter >= 3 && patch > 0.12) {
        const isEdge = rockHash(x, topY, z, 131) > 0.55;
        grid.set(x, topY, z, shadeColorHex(isEdge ? mossMid : mossDeep, 0.9 + rockHash(x, topY, z, 5) * 0.2), 'foliage');
        if (patch > 0.65 && topY + 1 < grid.dimY - 1) {
          grid.set(x, topY + 1, z, shadeColorHex(mossTip, 0.92 + rockHash(x, topY + 1, z, 7) * 0.2), 'foliage');
        }
        // Slight mossy drip down one neighbor edge
        if (rockHash(x, topY, z, 193) > 0.78) {
          for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            if (!grid.isSolid(x + ox, topY - 1, z + oz) && grid.isSolid(x + ox, topY - 2, z + oz)) {
              grid.set(x + ox, topY - 1, z + oz, shadeColorHex(mossDeep, 0.92), 'foliage');
              break;
            }
          }
        }
      }
    }
  }
}

function tuckFernTuft(grid, fx, fy, fz, height, seed) {
  const stem = 0x41642a;
  const leaf = 0x628c3e;
  for (let y = 0; y < height; y += 1) {
    grid.set(fx, fy + y, fz, shadeColorHex(y < height - 1 ? stem : leaf, 0.92 + rockHash(fx, y, fz, seed) * 0.18), 'foliage');
  }
  const fronds = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]];
  for (let i = 0; i < 4; i += 1) {
    const [dx, dz] = fronds[(i + seed) % fronds.length];
    grid.set(fx + dx, fy + Math.max(1, height - 2), fz + dz, shadeColorHex(leaf, 0.94), 'foliage');
    grid.set(fx + dx * 2, fy + Math.max(1, height - 1), fz + dz * 2, shadeColorHex(0x749e48, 0.96), 'foliage');
  }
}

export function buildVisual(ctx = {}) {
  const dimX = 76;
  const dimY = 44;
  const dimZ = 56;
  const cx = 38;
  const cz = 28;

  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: MATERIALS,
  });

  // 1. Wide organic soil skirt grounding the boulder cluster (~3.4m wide)
  const soilDark = 0x443323;
  const soilWarm = 0x584430;
  const turfCol = 0x4f7234;
  for (let x = 2; x <= dimX - 3; x += 1) {
    for (let z = 2; z <= dimZ - 3; z += 1) {
      const dx = (x - cx) / 35;
      const dz = (z - cz) / 25;
      const wobble = Math.sin(x * 0.19) * 0.08 + Math.cos(z * 0.22) * 0.08;
      const r2 = dx * dx + dz * dz + wobble;
      if (r2 > 1.0) continue;
      const topY = r2 < 0.55 ? 3 : r2 < 0.8 ? 2 : 1;
      for (let y = 0; y < topY; y += 1) {
        const isEdgeGrass = y === topY - 1 && r2 > 0.58 && rockHash(x, y, z, 21) > 0.42;
        if (isEdgeGrass) {
          grid.set(x, y, z, shadeColorHex(turfCol, 0.88 + rockHash(x, y, z, 3) * 0.24), 'foliage');
        } else {
          grid.set(x, y, z, shadeColorHex(y === 0 ? soilDark : soilWarm, 0.88 + rockHash(x, y, z, 11) * 0.22), 'soil');
        }
      }
    }
  }

  // 2. Multi-tier faceted granite boulders with fracture planes
  const boulders = [
    // Hero peak slightly left-of-center
    {
      cx: 31, cy: 13, cz: 25, rx: 16, ry: 22, rz: 15, seed: 11,
      baseTone: 0x737574, lightTone: 0x97968f,
      planes: [[0.8, 0.55, 0.1, 0.62], [-0.75, 0.5, 0.25, 0.66], [0.1, 0.72, 0.68, 0.68], [0, -1, 0, 0.62]],
    },
    // Secondary broad stepped shoulder slab (+X)
    {
      cx: 48, cy: 9, cz: 30, rx: 15, ry: 14, rz: 13, seed: 29,
      baseTone: 0x6c6e70, lightTone: 0x8f8e88,
      planes: [[0.3, 0.9, 0.2, 0.56], [-0.8, 0.3, -0.4, 0.72], [0.7, 0.4, 0.5, 0.68], [0, -1, 0, 0.65]],
    },
    // Front-left lower angular wedge
    {
      cx: 20, cy: 6, cz: 35, rx: 12, ry: 10, rz: 10, seed: 47,
      baseTone: 0x7b7a73, lightTone: 0x9b988e,
      planes: [[-0.5, 0.82, 0.25, 0.58], [0.6, 0.5, -0.4, 0.7], [0, -1, 0, 0.62]],
    },
    // Back-right balancing ridge outcrop
    {
      cx: 45, cy: 10, cz: 19, rx: 13, ry: 16, rz: 12, seed: 67,
      baseTone: 0x666a6d, lightTone: 0x8b8b86,
      planes: [[0.65, 0.6, -0.4, 0.64], [-0.2, 0.85, 0.45, 0.66], [0, -1, 0, 0.6]],
    },
    // Low front outcrop stone bridging crevices
    {
      cx: 35, cy: 4, cz: 39, rx: 9, ry: 6, rz: 8, seed: 83,
      baseTone: 0x7f7e77, lightTone: 0x9e9b90,
      planes: [[0.2, 0.92, 0.3, 0.52], [0, -1, 0, 0.65]],
    },
  ];

  for (const b of boulders) {
    sculptFacetedBoulder(grid, b);
  }

  // 3. Drape organic moss caps across flat rock ledges
  drapeMossCaps(grid);

  // 4. Tuck ferns/grass tufts into soil pockets around the boulder skirts
  const ferns = [
    [12, 3, 28, 5, 1],
    [28, 3, 43, 6, 2],
    [54, 3, 39, 5, 3],
    [59, 3, 24, 4, 4],
    [22, 3, 14, 5, 5],
  ];
  for (const [fx, fy, fz, h, s] of ferns) {
    tuckFernTuft(grid, fx, fy, fz, h, s);
  }

  grid.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(id, grid, {
    lodLevel: ctx?.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.96,
    heightGroundShade: 0.14,
  });

  handle.entryId = id;
  handle.mountMode = mountMode;
  handle.lightSockets = lightSockets;
  handle.vfxAnchors = vfxAnchors;
  return handle;
}

export const build = buildVisual;
export const entry = Object.freeze({
  id,
  entryId,
  category,
  voxelSizeMeters,
  mountMode,
  lightSockets,
  vfxAnchors,
  buildVisual,
  build,
});

export default buildVisual;
