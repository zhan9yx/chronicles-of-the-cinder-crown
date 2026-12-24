/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_glacial_alpine_lichen_scree_berm.js
 * Landform Local Detail (Wave BLD-LANDFORM-DETAIL-42, Slice L06):
 * `lf_det_glacial_alpine_lichen_scree_berm`
 * Alpine Lichen Scree Berm / 高山地衣碎石冰碛堤
 *
 * True-scale (5.0m x 2.1m x 3.0m at 0.0625m/voxel) wind-swept alpine moraine scree berm
 * of angular grey rocks mottled with bright yellow-green crustose lichen, resting in
 * dark tundra soil with wind-scoured snow streaks along the leeward base.
 *
 * Strictly dry-shell, grounded at y = 0, zero water, zero three imports.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ID = 'lf_det_glacial_alpine_lichen_scree_berm';
export const NAME = 'Alpine Lichen Scree Berm';
export const NAME_ZH = '高山地衣碎石冰碛堤';
export const SUB_GROUP = 'glacial';
export const LANDFORM_FAMILY = 'glacial';
export const VOXEL_SIZE_METERS = 0.0625;

const DIM_X = 80; // 5.00 m
const DIM_Y = 34; // 2.125 m
const DIM_Z = 48; // 3.00 m

const ROCK_PALETTE = [
  0x484d54,
  0x585e66,
  0x697078,
  0x7b828a,
  0x8d949c,
];

const LICHEN_PALETTE = [
  0x7b8f28,
  0x94a830,
  0xb0be3a,
  0xc6d144,
];

const SOIL_PALETTE = [
  0x302b26,
  0x3d3730,
  0x4c453c,
];

const SNOW_PALETTE = [
  0xc9d9e7,
  0xdde8f2,
  0xedf4fa,
];

const CANONICAL_MATERIALS = Object.freeze(['stone', 'foliage', 'soil', 'snow']);

function hash3(x, y, z, seed = 167) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash2(x, z, seed = 83) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(z | 0, 668265263) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smoothNoise2(x, z, scale = 8, seed = 43) {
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

function pickRockColor(x, y, z, bias = 0) {
  const n = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 293);
  const v = n + bias;
  if (v < 0.20) return ROCK_PALETTE[0];
  if (v < 0.42) return ROCK_PALETTE[1];
  if (v < 0.65) return ROCK_PALETTE[2];
  if (v < 0.85) return ROCK_PALETTE[3];
  return ROCK_PALETTE[4];
}

function pickLichenColor(x, y, z) {
  const n = hash3(x, y, z, 379);
  if (n < 0.25) return LICHEN_PALETTE[0];
  if (n < 0.55) return LICHEN_PALETTE[1];
  if (n < 0.84) return LICHEN_PALETTE[2];
  return LICHEN_PALETTE[3];
}

function pickSoilColor(x, y, z) {
  const n = hash3(Math.floor(x / 2), y, Math.floor(z / 2), 419);
  if (n < 0.36) return SOIL_PALETTE[0];
  if (n < 0.74) return SOIL_PALETTE[1];
  return SOIL_PALETTE[2];
}

function pickSnowColor(x, y, z) {
  const n = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 491);
  if (n < 0.30) return SNOW_PALETTE[0];
  if (n < 0.72) return SNOW_PALETTE[1];
  return SNOW_PALETTE[2];
}

/**
 * Places an angular alpine scree boulder with yellow-green crustose lichen mottling.
 */
function placeLichenBoulder(g, cx, cy, cz, rx, ry, rz, yaw, lichenAmount = 0.52) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const pad = Math.ceil(Math.max(rx, ry, rz) + 2);
  for (let z = Math.max(2, Math.floor(cz - pad)); z <= Math.min(DIM_Z - 3, Math.ceil(cz + pad)); z++) {
    for (let x = Math.max(2, Math.floor(cx - pad)); x <= Math.min(DIM_X - 3, Math.ceil(cx + pad)); x++) {
      const dx = x - cx;
      const dz = z - cz;
      const lx = dx * cosY - dz * sinY;
      const lz = dx * sinY + dz * cosY;
      const qx = Math.abs(lx) / rx;
      const qz = Math.abs(lz) / rz;
      const edgeWarp = (hash2(Math.floor(lx / 2), Math.floor(lz / 2), Math.round(cx * 5 + cz)) - 0.5) * 0.18;
      const shape = Math.max(qx, qz) * 0.68 + (qx + qz) * 0.36 + edgeWarp;
      if (shape > 1.0) continue;

      const maxY = Math.min(DIM_Y - 2, Math.ceil(cy + ry * (1.0 - shape * 0.42)));
      const minY = Math.max(0, Math.floor(cy - ry));
      for (let y = minY; y <= maxY; y++) {
        const isTop = y >= maxY - 1;
        const isUpperSide = y >= cy + ry * 0.12 && shape > 0.72;
        const licNoise = smoothNoise2(x + y * 0.5, z, 3.6, Math.round(cx * 11 + cz * 3));
        const hasLichen = (isTop || isUpperSide) && licNoise > (1.0 - lichenAmount);
        if (hasLichen) {
          g.set(x, y, z, pickLichenColor(x, y, z), 'foliage');
        } else {
          const bias = isTop ? 0.12 : y < 3 ? -0.12 : 0;
          g.set(x, y, z, pickRockColor(x, y, z, bias), 'stone');
        }
      }
    }
  }
}

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE_METERS);

  // 1. Gently curved wind-swept alpine moraine berm spine
  for (let z = 2; z < DIM_Z - 2; z++) {
    for (let x = 2; x < DIM_X - 2; x++) {
      const nx = (x - DIM_X * 0.5) / (DIM_X * 0.46);
      // Slight gentle curve along the ridge
      const ridgeZ = DIM_Z * 0.5 + Math.sin(nx * 2.2) * 3.8;
      const nz = (z - ridgeZ) / 18.0;
      const edgeNoise = (smoothNoise2(x, z, 7, 103) - 0.5) * 0.22;
      const dist = Math.hypot(nx * 0.92, nz) + edgeNoise;
      if (dist > 1.0) continue;

      const ridgeProfile = Math.pow(Math.max(0, 1 - dist * dist), 0.85);
      const undulation = (smoothNoise2(x, z, 9, 137) - 0.5) * 4.5;
      const h = Math.round(Math.max(1, Math.min(DIM_Y - 12, 2 + ridgeProfile * 15 + undulation * ridgeProfile)));

      for (let y = 0; y <= h; y++) {
        const isCapRock = y === h && smoothNoise2(x, z, 3.2, 223) > 0.42;
        if (isCapRock) {
          const lic = smoothNoise2(x, z, 4.5, 251);
          if (lic > 0.64 && h > 5) {
            g.set(x, y, z, pickLichenColor(x, y, z), 'foliage');
          } else {
            g.set(x, y, z, pickRockColor(x, y, z, 0.06), 'stone');
          }
        } else if (y >= h - 1) {
          g.set(x, y, z, pickSoilColor(x, y, z), 'soil');
        } else {
          g.set(x, y, z, y < 2 ? pickSoilColor(x, y, z) : pickRockColor(x, y, z, -0.10), y < 2 ? 'soil' : 'stone');
        }
      }
    }
  }

  // 2. Angular frost-shattered scree rocks mottled with bright yellow-green crustose lichen
  const boulders = [
    // Prominent spine boulders
    [18, 12, 22, 6.0, 5.2, 5.0, 0.32, 0.58],
    [29, 16, 26, 7.2, 6.0, 5.8, -0.22, 0.62],
    [42, 18, 25, 7.8, 6.5, 6.0, 0.18, 0.66],
    [54, 15, 22, 6.5, 5.4, 5.2, -0.38, 0.56],
    [64, 11, 20, 5.4, 4.4, 4.6, 0.45, 0.52],
    // Flank scree slabs and cobbles
    [12, 6, 25, 4.8, 3.6, 4.2, -0.40, 0.48],
    [23, 9, 16, 5.2, 4.0, 4.4, 0.55, 0.54],
    [35, 11, 15, 5.5, 4.2, 4.6, -0.15, 0.58],
    [48, 10, 14, 5.0, 3.8, 4.2, 0.28, 0.50],
    [59, 7, 15, 4.6, 3.4, 3.8, -0.52, 0.46],
    [22, 8, 32, 5.0, 3.8, 4.4, 0.22, 0.52],
    [36, 10, 34, 5.8, 4.2, 4.8, -0.32, 0.60],
    [49, 9, 32, 5.2, 3.8, 4.2, 0.42, 0.55],
    [62, 6, 28, 4.6, 3.2, 4.0, -0.20, 0.45],
    // Toe scree stones grounded flush
    [8, 3, 21, 3.8, 2.4, 3.4, 0.15, 0.40],
    [16, 4, 33, 4.0, 2.6, 3.5, -0.30, 0.42],
    [29, 4, 37, 4.2, 2.6, 3.6, 0.35, 0.48],
    [44, 4, 37, 4.0, 2.6, 3.5, -0.25, 0.44],
    [70, 3, 23, 3.6, 2.2, 3.2, 0.50, 0.38],
  ];
  for (const b of boulders) {
    placeLichenBoulder(g, ...b);
  }

  // 3. Wind-scoured snow streaks tucked along the shadowed lee (+Z) trough
  for (let z = 26; z < DIM_Z - 4; z++) {
    for (let x = 10; x < DIM_X - 10; x++) {
      const sn = smoothNoise2(x, z, 7, 577);
      const streak = Math.sin(x * 0.22 + z * 0.12) * 0.18;
      if (sn + streak > 0.66) {
        let topY = -1;
        for (let y = 12; y >= 0; y--) {
          if (g.get(x, y, z) !== 0) {
            topY = y;
            break;
          }
        }
        if (topY >= 1 && topY <= 7) {
          g.set(x, topY + 1, z, pickSnowColor(x, topY + 1, z), 'snow');
        }
      }
    }
  }

  g.pruneFloatingVoxels();

  return finish(ID, g, opts, {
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
