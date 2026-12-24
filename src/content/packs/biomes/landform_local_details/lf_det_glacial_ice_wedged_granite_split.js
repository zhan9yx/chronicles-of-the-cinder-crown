/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_glacial_ice_wedged_granite_split.js
 * Landform Local Detail (Wave BLD-LANDFORM-DETAIL-42, Slice L06):
 * `lf_det_glacial_ice_wedged_granite_split`
 * Ice-Wedged Split Granite Boulder / 冰楔劈裂花岗岩块
 *
 * True-scale (4.1m x 2.9m x 3.6m at 0.0625m/voxel) massive pale granite erratic boulder
 * cleanly split down the middle by frost wedging, revealing a thick translucent `ice`
 * seam deep inside the crack, grounded granite rubble wedges, and frost-packed snow.
 *
 * Strictly dry-shell, grounded at y = 0, zero water, zero three imports.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ID = 'lf_det_glacial_ice_wedged_granite_split';
export const NAME = 'Ice-Wedged Split Granite Boulder';
export const NAME_ZH = '冰楔劈裂花岗岩块';
export const SUB_GROUP = 'glacial';
export const LANDFORM_FAMILY = 'glacial';
export const VOXEL_SIZE_METERS = 0.0625;

const DIM_X = 66; // 4.125 m
const DIM_Y = 46; // 2.875 m
const DIM_Z = 58; // 3.625 m

const GRANITE_PALETTE = [
  0x6f6d67,
  0x848078,
  0x9a968e,
  0xafa99e,
  0xc2bdb2,
  0xd0cbc0,
];

const IRON_STAIN_PALETTE = [
  0x7a6d5f,
  0x8e7f6e,
];

const ICE_PALETTE = [
  0x6ab4d8,
  0x8bcbe8,
  0xaee0f5,
  0xcff0fc,
];

const SNOW_PALETTE = [
  0xcad9e7,
  0xdfeaf3,
  0xedf4fa,
];

const SOIL_PALETTE = [
  0x3c3731,
  0x4b443c,
  0x595148,
];

const CANONICAL_MATERIALS = Object.freeze(['stone', 'ice', 'snow', 'soil']);

function hash3(x, y, z, seed = 149) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash2(x, z, seed = 73) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(z | 0, 668265263) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smoothNoise2(x, z, scale = 8, seed = 31) {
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

function pickGraniteColor(x, y, z, bias = 0, nearSplit = false) {
  if (nearSplit && hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 271) > 0.72) {
    return hash3(x, y, z, 281) > 0.5 ? IRON_STAIN_PALETTE[0] : IRON_STAIN_PALETTE[1];
  }
  // Block-quantized speckled feldspar/quartz granite grain
  const n = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 257);
  const speck = hash3(x, y, z, 263) > 0.90 ? 0.14 : hash3(x, y, z, 269) < 0.10 ? -0.14 : 0;
  const v = n + speck + bias;
  if (v < 0.16) return GRANITE_PALETTE[0];
  if (v < 0.34) return GRANITE_PALETTE[1];
  if (v < 0.54) return GRANITE_PALETTE[2];
  if (v < 0.74) return GRANITE_PALETTE[3];
  if (v < 0.89) return GRANITE_PALETTE[4];
  return GRANITE_PALETTE[5];
}

function pickIceColor(x, y, z) {
  const n = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 347);
  const vertical = y / 30;
  const v = n * 0.6 + vertical * 0.4;
  if (v < 0.25) return ICE_PALETTE[0];
  if (v < 0.55) return ICE_PALETTE[1];
  if (v < 0.82) return ICE_PALETTE[2];
  return ICE_PALETTE[3];
}

function pickSnowColor(x, y, z) {
  const n = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 401);
  if (n < 0.3) return SNOW_PALETTE[0];
  if (n < 0.72) return SNOW_PALETTE[1];
  return SNOW_PALETTE[2];
}

function pickSoilColor(x, y, z) {
  const n = hash3(Math.floor(x / 2), y, Math.floor(z / 2), 431);
  if (n < 0.38) return SOIL_PALETTE[0];
  if (n < 0.78) return SOIL_PALETTE[1];
  return SOIL_PALETTE[2];
}

function placeRubbleWedge(g, cx, cy, cz, rx, ry, rz) {
  for (let z = Math.max(2, Math.floor(cz - rz - 1)); z <= Math.min(DIM_Z - 3, Math.ceil(cz + rz + 1)); z++) {
    for (let x = Math.max(2, Math.floor(cx - rx - 1)); x <= Math.min(DIM_X - 3, Math.ceil(cx + rx + 1)); x++) {
      for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(DIM_Y - 2, Math.ceil(cy + ry)); y++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const dz = (z - cz) / rz;
        if (dx * dx + dy * dy * 1.1 + dz * dz <= 1.0) {
          g.set(x, y, z, pickGraniteColor(x, y, z, dy > 0.3 ? 0.12 : -0.06, false), 'stone');
        }
      }
    }
  }
}

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE_METERS);
  const cx = DIM_X * 0.5;
  const cz = DIM_Z * 0.5;

  // 1. Grounded alpine gravel-soil collar plinth (y = 0..3)
  for (let z = 3; z < DIM_Z - 3; z++) {
    for (let x = 3; x < DIM_X - 3; x++) {
      const dx = (x - cx) / (DIM_X * 0.45);
      const dz = (z - cz) / (DIM_Z * 0.44);
      const dist = Math.hypot(dx, dz) + (smoothNoise2(x, z, 8, 59) - 0.5) * 0.18;
      if (dist > 1.0) continue;
      const baseH = dist < 0.72 ? 3 : dist < 0.88 ? 2 : 1;
      for (let y = 0; y <= baseH; y++) {
        const isStoneRim = y === baseH && smoothNoise2(x, z, 4, 89) > 0.52;
        if (isStoneRim) {
          g.set(x, y, z, pickGraniteColor(x, y, z, -0.10, false), 'stone');
        } else {
          g.set(x, y, z, pickSoilColor(x, y, z), 'soil');
        }
      }
    }
  }

  // 2. Massive rounded-angular pale granite boulder split by a diagonal V-shaped frost wedge
  for (let y = 1; y < DIM_Y - 3; y++) {
    const ny = (y - 16) / 24;
    for (let z = 4; z < DIM_Z - 4; z++) {
      const nz = (z - cz) / 22;
      // Slightly curved diagonal fracture center line across Z
      const splitOffset = Math.sin((z - cz) * 0.085) * 2.2 + (z - cz) * 0.12;
      const splitX = cx + splitOffset;

      for (let x = 4; x < DIM_X - 4; x++) {
        const dFromSplit = x - splitX;
        const side = dFromSplit >= 0 ? 1 : -1;

        // Slight outward lean of the two split halves near the top
        const leanShift = side * Math.max(0, (y - 8) * 0.065);
        const effX = x - leanShift;
        const nx = (effX - cx) / 24;

        // Base boulder volume with rounded facets
        const facet = (smoothNoise2(effX + y * 0.4, z, 11, 127) - 0.5) * 0.24;
        const r = Math.hypot(nx * 0.96, ny * (ny > 0 ? 1.05 : 0.72), nz * 1.02) + facet;
        if (r > 1.0) continue;

        // V-shaped crack half-width: narrow deep down, wider near the upper split crest
        const crackHalfW = Math.max(0.8, 1.3 + Math.max(0, y - 5) * 0.085) + (smoothNoise2(z, y, 5, 199) - 0.5) * 0.9;
        const absSplit = Math.abs(dFromSplit);

        if (absSplit <= crackHalfW) {
          // Deep inside the lower/middle cleft: solid translucent ice wedge seam
          const iceTop = 27 + Math.sin((z - cz) * 0.14) * 3.5 + (smoothNoise2(z, x, 4, 331) - 0.5) * 3;
          if (y >= 1 && y <= iceTop && Math.abs(nz) < 0.88) {
            // Slight recessed front/back lip so crack reads dramatically from every angle
            if (Math.abs(nz) < 0.76 || y <= 14) {
              g.set(x, y, z, pickIceColor(x, y, z), 'ice');
            }
          }
          continue;
        }

        // Solid granite halves with clean sharp fracture wall facing the split
        const nearSplit = absSplit <= crackHalfW + 2.2;
        const topCap = r > 0.88 && y > 22;
        const bias = nearSplit ? 0.14 : topCap ? 0.16 : y < 5 ? -0.14 : 0;
        g.set(x, y, z, pickGraniteColor(x, y, z, bias, nearSplit), 'stone');

        // Light frost/snow cap on top flat-ish shoulders
        if (y >= 30 && ny > 0.55 && absSplit > crackHalfW + 3.5) {
          const sn = smoothNoise2(x, z, 6, 467);
          if (sn > 0.60 && y + 1 < DIM_Y - 1) {
            g.set(x, y + 1, z, pickSnowColor(x, y + 1, z), 'snow');
          }
        }
      }
    }
  }

  // 3. Grounded granite rubble wedges resting solidly around the split mouth and base
  const wedges = [
    [cx - 1, 4, cz + 18, 4.0, 2.8, 3.6],
    [cx + 3, 4, cz - 19, 3.8, 2.6, 3.4],
    [cx - 21, 3, cz + 8, 4.6, 2.4, 3.8],
    [cx + 22, 3, cz - 6, 4.4, 2.5, 4.0],
    [cx + 16, 3, cz + 16, 3.8, 2.2, 3.2],
    [cx - 15, 3, cz - 15, 3.6, 2.2, 3.2],
  ];
  for (const w of wedges) {
    placeRubbleWedge(g, ...w);
  }

  // 4. Compacted snow collar at the base seam and cleft mouth
  for (let z = 6; z < DIM_Z - 6; z++) {
    for (let x = 6; x < DIM_X - 6; x++) {
      const dx = (x - cx) / 26;
      const dz = (z - cz) / 24;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.55 && dist < 0.96 && smoothNoise2(x, z, 6, 541) > 0.56) {
        let topY = -1;
        for (let y = 7; y >= 0; y--) {
          if (g.get(x, y, z) !== 0) {
            topY = y;
            break;
          }
        }
        if (topY >= 1 && topY <= 4) {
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
