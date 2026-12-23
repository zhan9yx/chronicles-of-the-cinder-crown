import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_wild_meadow_wildflower_hedgerow';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.03125;
export const mountMode = 'ground_minY_0';
export const lightSockets = Object.freeze([]);
export const vfxAnchors = Object.freeze([]);

const MAT_KEYS = ['soil', 'stone', 'foliage'];

function pseudoRand(x, y, z) {
  let h = Math.imul(x + 17, 73856093) ^ Math.imul(y + 53, 19349663) ^ Math.imul(z + 97, 83492791);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967295;
}

function paintFlowerCluster(grid, cx, cy, cz, petalHex, centerHex) {
  const offsets = [
    [0, 0, 0],
    [1, 0, 0],
    [-1, 0, 0],
    [0, 0, 1],
    [0, 0, -1],
    [0, 1, 0],
    [1, 1, 0],
    [0, 1, 1],
  ];
  for (let i = 0; i < offsets.length; i++) {
    const [dx, dy, dz] = offsets[i];
    const px = cx + dx;
    const py = cy + dy;
    const pz = cz + dz;
    if (!grid.inBounds(px, py, pz)) continue;
    // Only place flower voxels touching solid foliage so zero voxels float
    const hasSupport =
      grid.isSolid(px, py - 1, pz) ||
      grid.isSolid(px + 1, py, pz) ||
      grid.isSolid(px - 1, py, pz) ||
      grid.isSolid(px, py, pz + 1) ||
      grid.isSolid(px, py, pz - 1);
    if (!hasSupport) continue;
    const hex = i === 0 && centerHex ? centerHex : petalHex;
    grid.set(px, py, pz, hex, 'foliage');
  }
}

export function buildVisual(ctx = {}) {
  const grid = new VoxelCraftGrid(108, 46, 40, {
    voxelSizeMeters,
    materialKeys: MAT_KEYS,
  });

  const zMid = 20;

  // 1. Dark loamy soil mound running the full 3.2m span
  for (let x = 3; x <= 104; x++) {
    const endTaper = Math.min(1, Math.min(x - 2, 105 - x) / 9);
    const halfWidth = Math.round(13.5 * Math.pow(endTaper, 0.55) + Math.sin(x * 0.14) * 1.6);
    const moundPeak = Math.round(5.5 * Math.pow(endTaper, 0.5) + Math.cos(x * 0.19) * 1.2);
    for (let z = zMid - halfWidth; z <= zMid + halfWidth; z++) {
      const zn = Math.abs(z - zMid) / Math.max(1, halfWidth);
      if (zn > 1.0) continue;
      const h = Math.max(1, Math.round(moundPeak * (1 - zn * zn * 0.82)));
      for (let y = 0; y <= h; y++) {
        const r = pseudoRand(x, y, z);
        const isStone = y <= 2 && zn > 0.68 && r > 0.84;
        if (isStone) {
          grid.set(x, y, z, shadeColorHex('#8d897f', 0.85 + r * 0.16), 'stone');
        } else {
          const soilHex = y === h ? '#4f4030' : '#403224';
          grid.set(x, y, z, shadeColorHex(soilHex, 0.86 + r * 0.22), 'soil');
        }
      }
    }
  }

  // 2. Dense opaque sculpted hedgerow lobes (zero sparse sticks, zero floating leaves)
  const leafTones = ['#2d5022', '#3a622a', '#497331', '#5c8539', '#3f6a2e'];
  const lobes = [
    { x: 14, y: 15, z: 20, rx: 11, ry: 12, rz: 11 },
    { x: 26, y: 19, z: 19, rx: 13, ry: 15, rz: 12 },
    { x: 39, y: 17, z: 21, rx: 12, ry: 14, rz: 12 },
    { x: 52, y: 21, z: 20, rx: 14, ry: 17, rz: 13 },
    { x: 66, y: 18, z: 19, rx: 13, ry: 14, rz: 12 },
    { x: 79, y: 20, z: 21, rx: 13, ry: 16, rz: 12 },
    { x: 92, y: 15, z: 20, rx: 11, ry: 12, rz: 11 },
    // Lower skirt bush bolsters so sides blend densely into the soil mound
    { x: 20, y: 10, z: 24, rx: 9, ry: 7, rz: 8 },
    { x: 35, y: 10, z: 15, rx: 10, ry: 7, rz: 8 },
    { x: 49, y: 11, z: 25, rx: 10, ry: 8, rz: 8 },
    { x: 63, y: 10, z: 15, rx: 10, ry: 7, rz: 8 },
    { x: 77, y: 11, z: 24, rx: 9, ry: 8, rz: 8 },
    { x: 88, y: 10, z: 16, rx: 8, ry: 7, rz: 7 },
  ];

  for (const lb of lobes) {
    for (let x = lb.x - lb.rx - 2; x <= lb.x + lb.rx + 2; x++) {
      for (let y = Math.max(2, lb.y - lb.ry - 1); y <= lb.y + lb.ry + 2; y++) {
        for (let z = lb.z - lb.rz - 2; z <= lb.z + lb.rz + 2; z++) {
          const r = pseudoRand(x, y, z);
          const wave = Math.sin(x * 0.31 + y * 0.27) * 0.08 + Math.cos(z * 0.37 - x * 0.19) * 0.07;
          const dx = (x - lb.x) / lb.rx;
          const dy = (y - lb.y) / lb.ry;
          const dz = (z - lb.z) / lb.rz;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) + wave + (r - 0.5) * 0.10;
          if (dist <= 1.0) {
            const topSun = 0.84 + clamp01Norm(y, 4, 38) * 0.24;
            const base = leafTones[Math.floor(r * leafTones.length) % leafTones.length];
            const shade = topSun * (dist > 0.82 ? 1.04 : 0.84);
            grid.set(x, y, z, shadeColorHex(base, shade, dist > 0.85 ? 0.04 : -0.02), 'foliage');
          }
        }
      }
    }
  }

  // Ensure dense continuous inner core connecting soil mound to hedgerow crown
  for (let x = 10; x <= 97; x++) {
    const endT = Math.min(1, Math.min(x - 8, 99 - x) / 10);
    const coreH = Math.round(14 * endT);
    for (let z = zMid - 7; z <= zMid + 7; z++) {
      for (let y = 3; y <= coreH; y++) {
        if (!grid.isSolid(x, y, z)) {
          const r = pseudoRand(x, y, z);
          grid.set(x, y, z, shadeColorHex('#26441d', 0.82 + r * 0.16), 'foliage');
        }
      }
    }
  }

  // 3. Scatter warm yellow, lavender, and white wildflower clusters on outer surface
  const flowerSwatches = [
    { petal: '#f2ca38', center: '#d98a1f' }, // warm yellow buttercup
    { petal: '#a985dc', center: '#f2d96d' }, // lavender blossom
    { petal: '#f4f0e1', center: '#e5b832' }, // creamy meadow daisy
  ];

  for (let x = 10; x <= 97; x += 4) {
    for (let z = 6; z <= 34; z += 4) {
      const r = pseudoRand(x, 31, z);
      if (r < 0.36) continue;
      // Search top-down for surface voxel
      for (let y = 41; y >= 8; y--) {
        if (grid.isSolid(x, y, z) && !grid.isSolid(x, y + 1, z)) {
          const swatch = flowerSwatches[Math.floor(pseudoRand(x, y, z) * 3) % 3];
          paintFlowerCluster(grid, x, y + 1, z, swatch.petal, swatch.center);
          break;
        }
      }
    }
  }

  // Additional wildflower pops on front (+Z) and back (-Z) flanks
  for (let x = 14; x <= 93; x += 6) {
    for (const side of [1, -1]) {
      const r = pseudoRand(x, 47, side * 9);
      if (r < 0.30) continue;
      const targetY = 12 + Math.floor(r * 13);
      const startZ = side > 0 ? 38 : 2;
      const endZ = zMid;
      for (let z = startZ; z !== endZ; z -= side) {
        if (grid.isSolid(x, targetY, z) && !grid.isSolid(x, targetY, z + side)) {
          const swatch = flowerSwatches[Math.floor(pseudoRand(x, targetY, z) * 3) % 3];
          paintFlowerCluster(grid, x, targetY, z + side, swatch.petal, swatch.center);
          break;
        }
      }
    }
  }

  grid.pruneFloatingVoxels({ anchorY0: true });

  return buildCraftAssetHandle(id, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 1.0,
    heightGroundShade: 0.14,
  });
}

function clamp01Norm(val, minV, maxV) {
  const t = (val - minV) / Math.max(1, maxV - minV);
  return t < 0 ? 0 : t > 1 ? 1 : t;
}

export const build = buildVisual;
export default buildVisual;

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
