/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_glacial_roche_moutonnee_hump.js
 * Landform Local Detail (Wave BLD-LANDFORM-DETAIL-42, Slice L06):
 * `lf_det_glacial_roche_moutonnee_hump`
 * Roche Moutonnee Glacial Hump / 羊背石磨光冰蚀岩丘
 *
 * True-scale (5.25m x 2.5m x 3.5m at 0.0625m/voxel) asymmetric ice-abraded bedrock hump:
 * - Gentle smooth striated stoss slope on the west (-X) face carved with longitudinal
 *   glacial grooves.
 * - Steep plucked, jagged lee cliff on the east (+X) face with quarried joint blocks
 *   and grounded talus cobbles resting at the cliff foot.
 * - Muted alpine crustose lichen patches on wind-exposed shoulders and snow pockets
 *   tucked into sheltered leeward hollows.
 *
 * Strictly dry-shell, grounded at y = 0, zero water, zero three imports.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ID = 'lf_det_glacial_roche_moutonnee_hump';
export const NAME = 'Roche Moutonnee Glacial Hump';
export const NAME_ZH = '羊背石磨光冰蚀岩丘';
export const SUB_GROUP = 'glacial';
export const LANDFORM_FAMILY = 'glacial';
export const VOXEL_SIZE_METERS = 0.0625;

const DIM_X = 84; // 5.25 m
const DIM_Y = 42; // 2.625 m
const DIM_Z = 56; // 3.50 m

const GNEISS_PALETTE = [
  0x4f565f,
  0x5d656f,
  0x6e7680,
  0x7e8792,
  0x8f98a2,
  0xa0a9b3,
];

const LICHEN_PALETTE = [
  0x73823d,
  0x889645,
  0x9ca84c,
];

const SNOW_PALETTE = [
  0xc8d8e6,
  0xdde8f2,
  0xebf2f8,
];

const CANONICAL_MATERIALS = Object.freeze(['stone', 'foliage', 'snow']);

function hash3(x, y, z, seed = 131) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash2(x, z, seed = 67) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(z | 0, 668265263) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smoothNoise2(x, z, scale = 8, seed = 29) {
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

function pickGneissColor(x, y, z, bias = 0) {
  // Subtle metamorphic foliation bands slightly dipping along X
  const band = Math.sin((y * 0.42 + x * 0.08 + smoothNoise2(x, z, 10, 83) * 2.5)) * 0.14;
  const n = hash3(Math.floor(x / 3), Math.floor(y / 2), Math.floor(z / 3), 233);
  const v = n + band + bias;
  if (v < 0.18) return GNEISS_PALETTE[0];
  if (v < 0.36) return GNEISS_PALETTE[1];
  if (v < 0.56) return GNEISS_PALETTE[2];
  if (v < 0.76) return GNEISS_PALETTE[3];
  if (v < 0.90) return GNEISS_PALETTE[4];
  return GNEISS_PALETTE[5];
}

function pickLichenColor(x, y, z) {
  const n = hash3(x, y, z, 409);
  if (n < 0.35) return LICHEN_PALETTE[0];
  if (n < 0.75) return LICHEN_PALETTE[1];
  return LICHEN_PALETTE[2];
}

function pickSnowColor(x, y, z) {
  const n = hash3(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 521);
  if (n < 0.3) return SNOW_PALETTE[0];
  if (n < 0.72) return SNOW_PALETTE[1];
  return SNOW_PALETTE[2];
}

function placeBlockCobble(g, cx, cy, cz, rx, ry, rz, yaw) {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const pad = Math.ceil(Math.max(rx, ry, rz) + 2);
  for (let z = Math.max(2, Math.floor(cz - pad)); z <= Math.min(DIM_Z - 3, Math.ceil(cz + pad)); z++) {
    for (let x = Math.max(2, Math.floor(cx - pad)); x <= Math.min(DIM_X - 3, Math.ceil(cx + pad)); x++) {
      const dx = x - cx;
      const dz = z - cz;
      const lx = dx * cosY - dz * sinY;
      const lz = dx * sinY + dz * cosY;
      const shape = Math.max(Math.abs(lx) / rx, Math.abs(lz) / rz) * 0.7 + (Math.abs(lx) / rx + Math.abs(lz) / rz) * 0.35;
      if (shape > 1.0) continue;
      for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(DIM_Y - 2, Math.ceil(cy + ry)); y++) {
        const bias = y >= cy + ry - 1 ? 0.12 : -0.06;
        g.set(x, y, z, pickGneissColor(x, y, z, bias), 'stone');
      }
    }
  }
}

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE_METERS);
  const crestX = 53;
  const centerZ = DIM_Z * 0.5;

  // 1. Asymmetric roche moutonnee bedrock hump
  for (let z = 2; z < DIM_Z - 2; z++) {
    for (let x = 2; x < DIM_X - 2; x++) {
      const dz = (z - centerZ) / (DIM_Z * 0.42);
      const edgeWarp = (smoothNoise2(x, z, 9, 37) - 0.5) * 0.16;

      // Longitudinal profile: smooth rising stoss slope (-X), steep plucked lee (+X)
      let prof = 0;
      let isStoss = false;
      let isLee = false;
      if (x <= crestX) {
        const t = (x - 4) / (crestX - 4);
        if (t < 0) continue;
        // Smooth convex whaleback dome rising gently from y=0 to peak
        prof = Math.sin(Math.pow(t, 0.78) * Math.PI * 0.5);
        isStoss = true;
      } else {
        const t = (x - crestX) / 22;
        if (t > 1.05) continue;
        // Sharp stepped lee cliff with jagged plucked joint blocks
        const stepKey = Math.floor(z / 5) * 0.08 + (hash2(Math.floor(x / 3), Math.floor(z / 4), 193) - 0.5) * 0.22;
        const drop = Math.min(1, Math.max(0, t + stepKey));
        if (drop < 0.18) prof = 0.96 - drop * 0.4;
        else if (drop < 0.42) prof = 0.72 - (drop - 0.18) * 0.95;
        else if (drop < 0.68) prof = 0.42 - (drop - 0.42) * 0.9;
        else prof = Math.max(0, 0.16 - (drop - 0.68) * 0.5);
        isLee = true;
      }

      const flank = 1.0 - Math.pow(Math.abs(dz + edgeWarp), 2.1);
      if (flank <= 0.02) continue;

      let h = prof * flank * 34;

      // Longitudinal ice-abrasion striations on the smooth stoss slope
      let striationBias = 0;
      if (isStoss && h > 4) {
        const groovePattern = Math.sin(z * 1.15 + smoothNoise2(x, z, 14, 71) * 1.4);
        if (groovePattern > 0.78 && flank > 0.25) {
          h -= 1.0;
          striationBias = -0.14;
        } else if (groovePattern < -0.78 && flank > 0.25) {
          striationBias = 0.12;
        }
      }

      // Subtle plucked angularity on the lee side
      if (isLee && h > 2) {
        const q = Math.floor((smoothNoise2(x, z, 4, 157) - 0.5) * 5);
        h += q;
      }

      const ih = Math.round(Math.max(0, Math.min(DIM_Y - 4, h)));
      if (ih < 1) continue;

      for (let y = 0; y <= ih; y++) {
        let bias = 0;
        if (y === ih) {
          bias = isStoss ? 0.16 + striationBias : 0.02;
        } else if (isLee && y > 3) {
          bias = -0.12;
        } else if (y < 2) {
          bias = -0.14;
        }
        g.set(x, y, z, pickGneissColor(x, y, z, bias), 'stone');
      }

      // 2. Alpine crustose lichen clinging to gentler wind-exposed stoss shoulder
      if (isStoss && ih >= 12 && ih <= 32 && flank > 0.28) {
        const lic = smoothNoise2(x, z, 5, 293);
        const patch = smoothNoise2(x, z, 11, 311);
        if (lic > 0.62 && patch > 0.45 && striationBias >= 0) {
          g.set(x, ih, z, pickLichenColor(x, ih, z), 'foliage');
        }
      }

      // 3. Sheltered snow pockets on lee ledges and lower apron hollows
      if (isLee && ih >= 1 && ih <= 20) {
        const sn = smoothNoise2(x, z, 6, 463);
        if (sn > 0.54 && flank > 0.16) {
          const sd = sn > 0.75 ? 2 : 1;
          for (let d = 1; d <= sd; d++) {
            if (ih + d < DIM_Y - 1) {
              g.set(x, ih + d, z, pickSnowColor(x, ih + d, z), 'snow');
            }
          }
        }
      } else if (isStoss && ih <= 4 && smoothNoise2(x, z, 7, 487) > 0.68) {
        g.set(x, ih + 1, z, pickSnowColor(x, ih + 1, z), 'snow');
      }
    }
  }

  // 4. Plucked angular joint blocks resting solidly at the lee cliff foot
  const plucked = [
    [63, 4, 18, 4.5, 3.2, 4.0, 0.35],
    [68, 3, 25, 5.2, 2.8, 4.5, -0.25],
    [65, 4, 33, 4.8, 3.5, 4.2, 0.50],
    [71, 2, 29, 3.8, 2.2, 3.5, 0.15],
    [72, 2, 21, 3.6, 2.0, 3.4, -0.45],
    [60, 5, 39, 4.0, 2.8, 3.8, 0.22],
    [62, 5, 14, 3.8, 2.5, 3.6, -0.32],
  ];
  for (const b of plucked) {
    placeBlockCobble(g, ...b);
  }

  // Snow fillet bridging the lee cliff foot seam
  for (let z = 14; z <= 42; z++) {
    for (let x = 58; x <= 74; x++) {
      if (smoothNoise2(x, z, 5, 599) > 0.58) {
        let topY = -1;
        for (let y = 12; y >= 0; y--) {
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
