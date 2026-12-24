/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_coastal_wave_notched_cliff_foot.js
 * Landform Local Detail (Wave BLD-LANDFORM-DETAIL-42, Slice L06):
 * `lf_det_coastal_wave_notched_cliff_foot`
 * Wave-Notched Coastal Cliff Foot / 海蚀凹槽崖脚基岩
 *
 * True-scale (4.75m x 3.5m x 3.25m at 0.0625m/voxel) coastal cliff foot carved with a
 * deep horizontal wave-cut notch, layered coastal sedimentary strata, dark damp-toned
 * splash-zone rock band (strictly DRY matte stone, zero water!), encrusted pale
 * barnacle clusters, and dried olive kelp ribbons clinging along the lower notch lip.
 *
 * Strictly dry-shell, grounded at y = 0, zero water, zero three imports.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ID = 'lf_det_coastal_wave_notched_cliff_foot';
export const NAME = 'Wave-Notched Coastal Cliff Foot';
export const NAME_ZH = '海蚀凹槽崖脚基岩';
export const SUB_GROUP = 'coastal';
export const LANDFORM_FAMILY = 'coastal';
export const VOXEL_SIZE_METERS = 0.0625;

const DIM_X = 76; // 4.75 m
const DIM_Y = 56; // 3.50 m
const DIM_Z = 52; // 3.25 m

// Upper warm sandstone/coastal strata
const SANDSTONE_PALETTE = [
  0x736652,
  0x8c7d65,
  0xa08f74,
  0xb2a186,
];

// Mid grey-brown limestone strata
const LIMESTONE_PALETTE = [
  0x57524a,
  0x686259,
  0x7a7266,
  0x8c8376,
];

// Dark damp-toned splash-zone rock band (strictly dry stone)
const DARK_BAND_PALETTE = [
  0x262a27,
  0x2f3430,
  0x3b403b,
  0x464b46,
];

// Pale encrusted barnacle clusters
const BARNACLE_PALETTE = [
  0xb5afa0,
  0xc8c2b4,
  0xd8d3c6,
];

// Dried olive kelp / algae clinging to lower notch lip
const KELP_PALETTE = [
  0x2f3b20,
  0x3e4d29,
  0x4f5f33,
];

const CANONICAL_MATERIALS = Object.freeze(['stone', 'foliage']);

function hash3(x, y, z, seed = 181) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash2(x, z, seed = 97) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(z | 0, 668265263) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function smoothNoise2(x, z, scale = 8, seed = 53) {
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

function pickStrataColor(x, y, z) {
  // Gently dipping sedimentary bedding planes
  const bedY = y + x * 0.08 + Math.sin(x * 0.11) * 1.4;
  const n = hash3(Math.floor(x / 3), Math.floor(bedY / 2), Math.floor(z / 3), 313);

  // Dark damp-toned splash-zone rock band inside and just below the notch
  if (bedY < 20.5 + (smoothNoise2(x, z, 6, 173) - 0.5) * 3.0) {
    if (n < 0.25) return DARK_BAND_PALETTE[0];
    if (n < 0.55) return DARK_BAND_PALETTE[1];
    if (n < 0.82) return DARK_BAND_PALETTE[2];
    return DARK_BAND_PALETTE[3];
  }

  // Mid limestone strata
  if (bedY < 33.5) {
    const bandShift = Math.floor(bedY / 3) % 2 === 0 ? 0.10 : -0.10;
    const v = n + bandShift;
    if (v < 0.24) return LIMESTONE_PALETTE[0];
    if (v < 0.52) return LIMESTONE_PALETTE[1];
    if (v < 0.78) return LIMESTONE_PALETTE[2];
    return LIMESTONE_PALETTE[3];
  }

  // Upper warm sandstone caprock beds
  const bandShift = Math.floor(bedY / 3.5) % 2 === 0 ? 0.12 : -0.08;
  const v = n + bandShift;
  if (v < 0.24) return SANDSTONE_PALETTE[0];
  if (v < 0.52) return SANDSTONE_PALETTE[1];
  if (v < 0.78) return SANDSTONE_PALETTE[2];
  return SANDSTONE_PALETTE[3];
}

function pickBarnacleColor(x, y, z) {
  const n = hash3(x, y, z, 461);
  if (n < 0.35) return BARNACLE_PALETTE[0];
  if (n < 0.75) return BARNACLE_PALETTE[1];
  return BARNACLE_PALETTE[2];
}

function pickKelpColor(x, y, z) {
  const n = hash3(x, y, z, 499);
  if (n < 0.35) return KELP_PALETTE[0];
  if (n < 0.75) return KELP_PALETTE[1];
  return KELP_PALETTE[2];
}

export function build(opts = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE_METERS);

  // 1. Solid dry wave-cut rocky bench shelf (y = 0..5) + rising overhanging cliff foot
  for (let x = 2; x < DIM_X - 2; x++) {
    const nx = (x - DIM_X * 0.5) / (DIM_X * 0.46);
    if (Math.abs(nx) > 1.0) continue;
    const endTaper = Math.max(0, 1 - Math.pow(Math.abs(nx), 2.4));

    // Top height of the cliff across X (stepped layered crest)
    const crestVar = (smoothNoise2(x, 42, 8, 61) - 0.5) * 9.0;
    const cliffTop = Math.round(Math.max(10, Math.min(DIM_Y - 4, 18 + endTaper * 33 + crestVar * endTaper)));

    for (let z = 3; z < DIM_Z - 2; z++) {
      // Exposed dry wave-cut bench platform along the front
      const benchFront = 5 + Math.round((smoothNoise2(x, z, 9, 83) - 0.5) * 6 + Math.pow(Math.abs(nx), 2) * 8);
      if (z < benchFront) continue;

      const benchTop = Math.round(3 + (smoothNoise2(x, z, 5, 107) - 0.5) * 2.4 + (z > 14 ? 1 : 0));
      for (let y = 0; y <= benchTop; y++) {
        g.set(x, y, z, pickStrataColor(x, y, z), 'stone');
      }

      // Main cliff body rising on the rear half with deep horizontal wave-cut notch
      for (let y = benchTop + 1; y <= cliffTop; y++) {
        // Compute horizontal front face position Z as a function of Y (carves the notch!)
        const ny = y / cliffTop;
        let frontZ = 21;

        if (y <= 25) {
          // Deep concave horizontal wave-cut notch centered at y = 14
          const distFromCenter = (y - 14.5) / 10.5;
          const notchDepth = Math.max(0, 1.0 - distFromCenter * distFromCenter);
          // Notch is deepest in the middle of the headland, tapering toward flanks
          frontZ = 20 + notchDepth * 14.5 * (0.45 + endTaper * 0.55);
        } else if (y <= 34) {
          // Bold overhanging limestone brow jutting forward over the notch
          const browT = (y - 25) / 9;
          frontZ = 20 - browT * 6.5 * endTaper;
        } else {
          // Upper stepped sandstone beds receding slightly toward the crest
          const upperStep = Math.floor((y - 34) / 5) * 2.2;
          frontZ = 14 + upperStep + (ny - 0.65) * 6;
        }

        // Add bedding-plane ruggedness and vertical joint cracks
        const ledgeNoise = Math.sin((y + x * 0.08) * 0.9) * 1.1;
        const surfNoise = (smoothNoise2(x, y * 1.3, 6.5, 191) - 0.5) * 4.5;
        const crackNoise = Math.abs(Math.sin(x * 0.28 + y * 0.04)) < 0.08 ? 2.2 : 0;
        const effectiveFrontZ = frontZ + ledgeNoise + surfNoise + crackNoise + (1 - endTaper) * 8;

        // Rear cliff taper with organic bedding roughness so back/side panels avoid flat clipping
        const backNoise = (smoothNoise2(x, y * 1.1, 7.0, 277) - 0.5) * 3.8;
        const backZ = DIM_Z - 4 - Math.round((1 - endTaper) * 6 + Math.max(0, ny - 0.6) * 7) + backNoise;

        if (z >= effectiveFrontZ && z <= backZ) {
          g.set(x, y, z, pickStrataColor(x, y, z), 'stone');
        }
      }
    }
  }

  // 2. Grounded coastal boulder remnants on the dry tide bench
  const boulders = [
    [18, 4, 15, 4.5, 2.8, 3.8],
    [54, 4, 14, 5.0, 3.0, 4.0],
    [34, 4, 12, 3.8, 2.2, 3.2],
  ];
  for (const [bx, by, bz, rx, ry, rz] of boulders) {
    for (let z = Math.max(4, Math.floor(bz - rz)); z <= Math.min(DIM_Z - 4, Math.ceil(bz + rz)); z++) {
      for (let x = Math.max(4, Math.floor(bx - rx)); x <= Math.min(DIM_X - 4, Math.ceil(bx + rx)); x++) {
        for (let y = 1; y <= Math.ceil(by + ry); y++) {
          const dx = (x - bx) / rx;
          const dy = (y - by) / ry;
          const dz = (z - bz) / rz;
          if (dx * dx + dy * dy + dz * dz <= 1.0) {
            g.set(x, y, z, pickStrataColor(x, y, z), 'stone');
          }
        }
      }
    }
  }

  // 3. Encrusted pale barnacle clusters & dried olive kelp clinging to lower notch lip
  for (let x = 6; x < DIM_X - 6; x++) {
    for (let z = 6; z < DIM_Z - 8; z++) {
      for (let y = 3; y <= 14; y++) {
        if (g.get(x, y, z) === 0) continue;
        // Only decorate exposed front/top faces
        const exposedFront = g.get(x, y, z - 1) === 0;
        const exposedTop = g.get(x, y + 1, z) === 0;
        if (!exposedFront && !exposedTop) continue;

        const cluster = smoothNoise2(x, y + z * 0.6, 4.2, 607);
        // Barnacles on dry lower splash band
        if (exposedFront && y >= 5 && y <= 12 && cluster > 0.72) {
          g.set(x, y, z, pickBarnacleColor(x, y, z), 'stone');
        }
        // Dried olive kelp drapes tucked along the lowest shelf seam
        if (y >= 3 && y <= 7 && cluster < 0.24 && smoothNoise2(x, z, 5, 631) > 0.48) {
          g.set(x, y, z, pickKelpColor(x, y, z), 'foliage');
          if (exposedFront && y > 3 && hash3(x, y, z, 643) > 0.52) {
            g.set(x, y - 1, z - 1, pickKelpColor(x, y - 1, z - 1), 'foliage');
          }
        }
      }
    }
  }

  // Mirror across Z so the wave-cut notch and overhang face the +Z hero camera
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
