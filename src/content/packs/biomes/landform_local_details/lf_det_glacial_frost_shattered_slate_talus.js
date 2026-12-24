/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_glacial_frost_shattered_slate_talus.js
 * Landform Local Detail (Wave BLD-LANDFORM-DETAIL-42, Slice L06):
 * `lf_det_glacial_frost_shattered_slate_talus`
 * Frost-Shattered Slate Talus / 冻融崩解板岩碎石坡
 *
 * True-scale (4.5m x 3.0m x 3.5m at 0.0625m/voxel) steep talus wedge composed of
 * angular dark blue-grey frost-shattered slate slabs cascading down from a fractured
 * headwall ridge, with compacted snow wedged into crevices and leeward ledges.
 *
 * Strictly dry-shell, grounded at y = 0, zero water, zero three imports.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ID = 'lf_det_glacial_frost_shattered_slate_talus';
export const NAME = 'Frost-Shattered Slate Talus';
export const NAME_ZH = '冻融崩解板岩碎石坡';
export const SUB_GROUP = 'glacial';
export const LANDFORM_FAMILY = 'glacial';
export const VOXEL_SIZE_METERS = 0.0625;

const DIM_X = 72; // 4.50 m
const DIM_Y = 48; // 3.00 m
const DIM_Z = 56; // 3.50 m

const SLATE_PALETTE = [
  0x222933,
  0x2b3440,
  0x364150,
  0x445162,
  0x546273,
  0x607082,
];

const SNOW_PALETTE = [
  0xc7d7e6,
  0xdde8f2,
  0xe9f1f7,
  0xf2f7fb,
];

const CANONICAL_MATERIALS = Object.freeze(['stone', 'snow']);

function hash3(x, y, z, seed = 101) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash2(x, z, seed = 53) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(z | 0, 668265263) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smoothNoise2(x, z, scale = 8, seed = 17) {
  const fx = x / scale;
  const fz = z / scale;
  const x0 = Math.floor(fx);
  const z0 = Math.floor(fz);
  const tx = fx - x0;
  const tz = fz - z0;
  const u = tx * tx * (3 - 2 * tx);
  const v = tz * tz * (3 - 2 * tz);
  const n00 = hash2(x0, z0, seed);
  const n10 = hash2(x0 + 1, z0, seed);
  const n01 = hash2(x0, z0 + 1, seed);
  const n11 = hash2(x0 + 1, z0 + 1, seed);
  const nx0 = n00 + (n10 - n00) * u;
  const nx1 = n01 + (n11 - n01) * u;
  return nx0 + (nx1 - nx0) * v;
}

function pickSlateColor(x, y, z, cleavageBias = 0) {
  const layer = Math.floor((y + x * 0.18 + z * 0.35) / 2.2);
  const n = hash3(Math.floor(x / 3), layer, Math.floor(z / 3), 211);
  const v = n + cleavageBias;
  if (v < 0.18) return SLATE_PALETTE[0];
  if (v < 0.36) return SLATE_PALETTE[1];
  if (v < 0.58) return SLATE_PALETTE[2];
  if (v < 0.78) return SLATE_PALETTE[3];
  if (v < 0.92) return SLATE_PALETTE[4];
  return SLATE_PALETTE[5];
}

function pickSnowColor(x, y, z) {
  const n = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 307);
  if (n < 0.25) return SNOW_PALETTE[0];
  if (n < 0.6) return SNOW_PALETTE[1];
  if (n < 0.88) return SNOW_PALETTE[2];
  return SNOW_PALETTE[3];
}

/**
 * Stamps an angular tilted slate slab into the grid.
 */
function placeSlateSlab(g, cx, cy, cz, rx, ry, rz, tiltZ, tiltX, yaw, shadeBias = 0) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const pad = Math.ceil(Math.max(rx, ry, rz) + 4);
  const x0 = Math.max(1, Math.floor(cx - pad));
  const x1 = Math.min(DIM_X - 2, Math.ceil(cx + pad));
  const y0 = Math.max(0, Math.floor(cy - pad));
  const y1 = Math.min(DIM_Y - 2, Math.ceil(cy + pad));
  const z0 = Math.max(1, Math.floor(cz - pad));
  const z1 = Math.min(DIM_Z - 2, Math.ceil(cz + pad));

  for (let z = z0; z <= z1; z++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const dz = z - cz;
      // Rotate into slab horizontal frame
      const lx = dx * cosY - dz * sinY;
      const lz = dx * sinY + dz * cosY;
      // Angular diamond/trapezoid footprint with chipped edges
      const edgeWarp = (hash2(Math.floor(lx / 2), Math.floor(lz / 2), Math.round(cx * 7 + cz)) - 0.5) * 0.24;
      const qx = Math.abs(lx) / rx;
      const qz = Math.abs(lz) / rz;
      const shape = Math.max(qx, qz) * 0.72 + (qx + qz) * 0.34 + edgeWarp;
      if (shape > 1.0) continue;

      const planeY = cy + lz * tiltZ + lx * tiltX;
      const minY = Math.max(0, Math.floor(planeY - ry));
      const maxY = Math.min(y1, Math.ceil(planeY + ry));
      for (let y = minY; y <= maxY; y++) {
        const isEdge = shape > 0.84;
        const isTop = y >= maxY - 0.5;
        const bias = shadeBias + (isTop ? 0.14 : isEdge ? 0.08 : -0.06);
        g.set(x, y, z, pickSlateColor(x, y, z, bias), 'stone');
      }
    }
  }
}

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE_METERS);
  const heightMap = new Int16Array(DIM_X * DIM_Z);

  // 1. Core steep talus wedge rising toward the rear (z -> 46)
  for (let z = 2; z < DIM_Z - 2; z++) {
    for (let x = 2; x < DIM_X - 2; x++) {
      const nx = (x - DIM_X * 0.5) / (DIM_X * 0.44);
      const frontNoise = (smoothNoise2(x, z, 8, 29) - 0.5) * 0.16;
      const nz = (z - 5) / (DIM_Z - 12) + frontNoise;
      if (nz < 0 || nz > 1.08) continue;

      // Triangular fan footprint widening slightly toward front apron
      const fanWidth = 0.96 - Math.min(1, nz) * 0.18;
      const edgeDist = Math.abs(nx) / fanWidth;
      const edgeNoise = (smoothNoise2(x, z, 9, 41) - 0.5) * 0.24;
      const frontCurve = Math.max(0, 1 - Math.pow(Math.max(0, edgeDist + edgeNoise), 1.7));
      if (edgeDist + edgeNoise > 1.0) continue;

      // Organic front toe fade so the apron doesn't end in a straight slab edge
      const frontFade = Math.min(1, nz / 0.14);
      // Organic rear headwall slope so BACK 3/4 tapers cleanly without a hollow trench
      const backNoise = (smoothNoise2(x, z, 7, 173) - 0.5) * 0.10;
      const backNz = nz + backNoise;
      const backFade = backNz > 0.78 ? Math.max(0, 1 - (backNz - 0.78) / 0.28) : 1.0;

      const flank = frontCurve;
      const slope = Math.pow(Math.min(1, nz / 0.80), 1.12);
      const ridgeVar = (smoothNoise2(x, z, 7, 79) - 0.5) * 6.5;
      const strataStep = Math.floor((smoothNoise2(x, z, 4, 113) - 0.5) * 4);

      let h = Math.round((2 + slope * 31 + ridgeVar * (0.35 + Math.min(1, nz) * 0.65) + strataStep) * flank * backFade * frontFade);
      h = Math.max(0, Math.min(DIM_Y - 10, h));
      if (h <= 0) continue;

      heightMap[z * DIM_X + x] = h;
      for (let y = 0; y <= h; y++) {
        const bias = y === h ? 0.08 : y < 3 ? -0.14 : 0;
        g.set(x, y, z, pickSlateColor(x, y, z, bias), 'stone');
      }
    }
  }

  // 2. Fractured angular frost-riven slate crest ridges seated solidly inside the headwall
  const fins = [
    { cx: 23, cz: 37, rx: 6.5, rz: 7.5, h: 32, tiltX: -0.10, tiltZ: 0.18 },
    { cx: 34, cz: 39, rx: 7.5, rz: 8.5, h: 38, tiltX: 0.06, tiltZ: 0.14 },
    { cx: 46, cz: 38, rx: 6.8, rz: 7.2, h: 34, tiltX: 0.12, tiltZ: 0.18 },
    { cx: 39, cz: 34, rx: 5.8, rz: 6.5, h: 30, tiltX: -0.05, tiltZ: 0.24 },
  ];
  for (let fi = 0; fi < fins.length; fi++) {
    const f = fins[fi];
    for (let y = 0; y <= f.h; y++) {
      const t = y / f.h;
      const taper = Math.pow(Math.max(0, 1 - t * 0.92), 0.78);
      const sx = f.rx * taper;
      const sz = f.rz * taper;
      const ox = f.cx + (y - 2) * f.tiltX;
      const oz = f.cz + (y - 2) * f.tiltZ * 0.25;
      const x0 = Math.max(2, Math.floor(ox - sx - 1));
      const x1 = Math.min(DIM_X - 3, Math.ceil(ox + sx + 1));
      const z0 = Math.max(2, Math.floor(oz - sz - 1));
      const z1 = Math.min(DIM_Z - 3, Math.ceil(oz + sz + 1));
      for (let z = z0; z <= z1; z++) {
        for (let x = x0; x <= x1; x++) {
          const dx = (x - ox) / Math.max(0.6, sx);
          const dz = (z - oz) / Math.max(0.6, sz);
          const jag = (smoothNoise2(x, y * 1.4 + z * 0.3, 4, 211 + fi * 19) - 0.5) * 0.38;
          const angular = Math.abs(dx) * 0.76 + Math.abs(dz) * 0.62 + jag;
          if (angular > 1.0) continue;
          const bias = t > 0.7 ? 0.12 : -0.05;
          g.set(x, y, z, pickSlateColor(x, y, z, bias), 'stone');
        }
      }
    }
  }

  // 3. Cascading angular frost-shattered slate slabs piled down the slope
  const slabs = [
    // Upper slope slabs
    [20, 26, 33, 7, 1.5, 5, 0.52, -0.10, 0.35, 0.08],
    [32, 30, 35, 8, 1.6, 6, 0.48, 0.08, -0.22, 0.10],
    [45, 28, 34, 7.5, 1.5, 5.5, 0.55, 0.12, 0.18, 0.06],
    [54, 21, 31, 6, 1.4, 5, 0.50, 0.18, -0.40, 0.04],
    // Mid slope overlapping shingle slabs
    [16, 17, 25, 7, 1.4, 5.5, 0.46, -0.15, 0.50, 0.02],
    [27, 20, 26, 8.5, 1.5, 6, 0.50, -0.05, -0.15, 0.12],
    [39, 21, 27, 7.5, 1.4, 5.5, 0.54, 0.06, 0.28, 0.08],
    [50, 16, 23, 6.5, 1.3, 5, 0.48, 0.14, -0.32, 0.05],
    // Lower mid slabs
    [22, 11, 18, 7, 1.3, 5, 0.44, -0.12, 0.22, 0.06],
    [34, 13, 19, 8, 1.4, 5.5, 0.42, 0.04, -0.35, 0.10],
    [45, 11, 17, 7, 1.3, 5, 0.45, 0.10, 0.42, 0.04],
    // Toe apron loose flat slabs firmly resting on the base
    [13, 5, 12, 5.5, 1.2, 4.5, 0.28, -0.08, 0.60, 0.02],
    [24, 5, 11, 6.5, 1.2, 4.8, 0.25, -0.02, -0.25, 0.08],
    [36, 4, 10, 6.5, 1.2, 4.5, 0.22, 0.02, 0.15, 0.06],
    [48, 4, 11, 6.0, 1.2, 4.5, 0.24, 0.08, -0.45, 0.04],
    [57, 4, 15, 5.0, 1.2, 4.0, 0.30, 0.12, 0.30, 0.02],
    // Extra angular wedge shards for jagged silhouette
    [29, 25, 31, 4.5, 1.2, 4.0, 0.68, -0.14, 0.72, 0.14],
    [41, 24, 30, 4.5, 1.2, 4.2, 0.65, 0.16, -0.60, 0.12],
    [31, 16, 21, 5.0, 1.1, 4.0, 0.60, 0.05, 0.80, 0.10],
  ];
  for (const s of slabs) {
    placeSlateSlab(g, ...s);
  }

  // 4. Compacted snow wedged into crevices, shadowed pockets, and base seam
  for (let z = 3; z < DIM_Z - 3; z++) {
    for (let x = 3; x < DIM_X - 3; x++) {
      // Find topmost solid voxel in this column
      let topY = -1;
      for (let y = DIM_Y - 2; y >= 0; y--) {
        if (g.get(x, y, z) !== 0) {
          topY = y;
          break;
        }
      }
      if (topY < 1 || topY > 40) continue;

      // Measure neighbor heights to detect crevices / concave ledges
      let higherCount = 0;
      let maxNeighbor = topY;
      for (let dz = -2; dz <= 2; dz += 2) {
        for (let dx = -2; dx <= 2; dx += 2) {
          if (dx === 0 && dz === 0) continue;
          let ny = -1;
          for (let y = DIM_Y - 2; y >= 0; y--) {
            if (g.get(x + dx, y, z + dz) !== 0) {
              ny = y;
              break;
            }
          }
          if (ny > topY) {
            higherCount++;
            if (ny > maxNeighbor) maxNeighbor = ny;
          }
        }
      }

      const driftNoise = smoothNoise2(x, z, 6, 509);
      const isCrevice = higherCount >= 3 && maxNeighbor - topY >= 2;
      const isLeePocket = z > 12 && higherCount >= 2 && driftNoise > 0.58;
      const isBaseSeam = topY <= 4 && driftNoise > 0.62 && z < 22;

      if (isCrevice || isLeePocket || isBaseSeam) {
        const depth = isCrevice ? Math.min(3, Math.max(1, maxNeighbor - topY - 1)) : 1;
        for (let d = 1; d <= depth; d++) {
          const sy = topY + d;
          if (sy < DIM_Y - 1) {
            g.set(x, sy, z, pickSnowColor(x, sy, z), 'snow');
          }
        }
      }
    }
  }

  // Mirror across Z so the cascading talus wedge faces the +Z hero camera
  const gm = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE_METERS);
  for (let z = 0; z < DIM_Z; z++) {
    const mz = DIM_Z - 1 - z;
    for (let y = 0; y < DIM_Y; y++) {
      for (let x = 0; x < DIM_X; x++) {
        const packed = g.get(x, y, z);
        if (packed !== 0) {
          const matId = (packed >>> 24) & 0xff;
          const rgb = packed & 0xffffff;
          const matKey = (matId && g.materialKeys?.[matId - 1]) || 'stone';
          gm.set(x, y, mz, rgb, matKey);
        }
      }
    }
  }

  gm.pruneFloatingVoxels();

  return finish(ID, gm, opts, {
    category: 'biome_wonder',
    subGroup: SUB_GROUP,
    landformFamily: LANDFORM_FAMILY,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
    materialKeys: CANONICAL_MATERIALS,
  });
}

export const entry = Object.freeze({
  id: ID,
  name: NAME,
  nameZh: NAME_ZH,
  category: 'biome_wonder',
  subGroup: SUB_GROUP,
  landformFamily: LANDFORM_FAMILY,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  materialKeys: CANONICAL_MATERIALS,
  build,
});

export default entry;
