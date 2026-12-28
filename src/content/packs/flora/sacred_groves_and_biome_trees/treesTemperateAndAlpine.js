/**
 * @file src/content/packs/flora/sacred_groves_and_biome_trees/treesTemperateAndAlpine.js
 * Three museum-grade regional biome hero tree species:
 *   1. `tre_meadow_sunblossom_courtyard_cherry` (`wildflower_meadow`)
 *   2. `tre_alpine_frostneedle_giant_spruce` (`alpine_frost_ridge`)
 *   3. `tre_oasis_crowned_date_palm` (`amber_canyon_badlands`)
 *
 * Pure data only: zero Three.js imports, zero static fluids, zero fallback solids,
 * strict 6-connectivity (`rawPruned === 0`), grounded at y = 0 on LOD0 & LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  bridgeLine,
  clamp,
  drawHangingCurtain2,
  drawTube,
  finalizeBiomeTreeGrid,
  findSurfaceY,
  hash2,
  hash3,
  lerp,
  pick,
  safeSet,
  stampDateCluster,
  stampEllipsoid,
  stampFoliageCloud,
  stampPalmFrond,
  stampSnowCapPass,
} from './treeSculptHelpers.js';

export const SUNBLOSSOM_CHERRY_ID = 'tre_meadow_sunblossom_courtyard_cherry';
export const FROSTNEEDLE_SPRUCE_ID = 'tre_alpine_frostneedle_giant_spruce';
export const DATE_PALM_ID = 'tre_oasis_crowned_date_palm';

// ============================================================================
// 1. Sunblossom Courtyard Cherry-Gold Tree (`wildflower_meadow`)
//    Sculptural gnarled dark-bark flowering cherry with wide spreading tiered
//    clouds of soft warm rose-pink and creamy golden sunblossoms over a mossy
//    stone-rimmed courtyard root mound.
// ============================================================================

const SC_DIM_X = 148;
const SC_DIM_Y = 132;
const SC_DIM_Z = 136;
const SC_CX = 72;
const SC_CZ = 68;
const SC_MATS = ['soil', 'sand', 'stone', 'ashlar', 'timber', 'endgrain', 'foliage'];

const SC_SOIL = [0x30261b, 0x3d3022, 0x4b3b29, 0x574531];
const SC_SAND = [0x9e9075, 0xb0a287, 0x8d7f66];
const SC_MOSS = [0x2e5427, 0x3e6c32, 0x50843e, 0x679a4d, 0x7eae5d];
const SC_CURB_ASHLAR = [0x7c7669, 0x90897a, 0xa59d8d, 0xb9b09f];
const SC_BARK = [0x241a18, 0x322421, 0x422f2a, 0x523b34, 0x63483f];
const SC_LENTICEL = [0x7a5b4e, 0x8e6b5b];
const SC_HEARTWOOD = [0x7d583c, 0x9a704d, 0xb58860];
const SC_ROSE_CLOUD = [
  0x7d3247, // deep rose-wine underside shadow
  0x9e435a,
  0xbe5c73,
  0xd8798e,
  0xea9cab,
  0xf5bcc6,
  0xfbd8dd, // pale blush sunlit shoulder
];
const SC_GOLD_BLOSSOM = [
  0xd89f4b,
  0xe8ba66,
  0xf3d182,
  0xf8e3a4,
  0xfbf0c8,
];
const SC_TASSEL_ROSE = [0xbd5670, 0xd97a92, 0xed9fae, 0xf6c4cf];
const SC_TASSEL_GOLD = [0xdba24c, 0xedc46d, 0xf7e09b];

const paintCherryCurb = paint('ashlar', 0x968e7e, { blockW: 9, courseH: 5, mortar: true, variance: 0.08 });
const paintCherryBark = paint('timber', 0x3c2b26, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.09 });

export function buildSunblossomCourtyardCherry(opts = {}) {
  const g = new VoxelCraftGrid(SC_DIM_X, SC_DIM_Y, SC_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: SC_MATS,
  });

  // 1) Courtyard mossy root mound ringed by a dressed weathered-limestone curb (grounded y=0..1)
  const curbRx = 33;
  const curbRz = 29;
  for (let z = SC_CZ - 36; z <= SC_CZ + 36; z += 1) {
    for (let x = SC_CX - 39; x <= SC_CX + 39; x += 1) {
      const dx = (x - SC_CX) / curbRx;
      const dz = (z - SC_CZ) / curbRz;
      const ang = Math.atan2(dz, dx);
      // Softly organic rounded octagonal courtyard curb silhouette
      const ringShape = 1.0 + Math.cos(ang * 8) * 0.025 + Math.sin(ang * 3 + 0.4) * 0.03;
      const r = Math.hypot(dx, dz) / ringShape;
      if (r > 1.08) continue;

      if (r >= 0.87 && r <= 1.05) {
        // Low dressed stone curb ring (4-6 voxels tall, rounded coping top, mossy outer notches)
        const blockIdx = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 20);
        const gap = Math.abs((((ang + Math.PI) / (Math.PI * 2)) * 20) - blockIdx - 0.5) > 0.45;
        const h = gap ? 4 : (r >= 0.90 && r <= 1.01 ? 6 : 5);
        for (let y = 0; y <= h; y += 1) {
          const isCap = y === h;
          const mossChance = hash2(Math.floor(x / 2), Math.floor(z / 2), 91 + blockIdx);
          if (isCap && mossChance > 0.62) {
            g.set(x, y, z, pick(SC_MOSS, clamp(0.35 + mossChance * 0.5, 0, 0.99)), 'foliage');
          } else if (r > 1.01 || r < 0.89) {
            g.set(x, y, z, pick(SC_CURB_ASHLAR, clamp(0.2 + y / 7 + (mossChance - 0.5) * 0.2, 0, 0.99)), 'stone');
          } else {
            g.set(x, y, z, paintCherryCurb(x, y, z), 'ashlar');
          }
        }
        continue;
      }

      if (r > 1.05) continue;

      // Interior gently domed mossy root-mound soil
      const moundH = Math.max(
        2,
        Math.round(4.5 + (1 - r * r) * 6.5 + Math.sin(x * 0.16 + z * 0.13) * 0.9)
      );
      for (let y = 0; y <= moundH; y += 1) {
        if (y === moundH) {
          const patch = hash2(Math.floor(x / 3), Math.floor(z / 3), 137);
          const n = hash3(x, y, z, 211);
          if (patch > 0.25) {
            //Lush velvet moss with sunlit mounds
            g.set(x, y, z, pick(SC_MOSS, clamp(0.24 + (1 - r) * 0.34 + (patch - 0.5) * 0.36, 0, 0.99)), 'foliage');
          } else if (patch > 0.13) {
            g.set(x, y, z, pick(SC_SAND, n), 'sand');
          } else {
            g.set(x, y, z, pick(SC_SOIL, n), 'soil');
          }
        } else {
          g.set(x, y, z, pick(SC_SOIL, hash3(x, y, z, 77)), 'soil');
        }
      }
    }
  }

  // Scattered fallen rose-pink & creamy-gold petal drifts resting solidly on moss mound
  for (let i = 0; i < 42; i += 1) {
    const a = hash2(i, 7, 313) * Math.PI * 2;
    const rad = 0.24 + hash2(i, 19, 313) * 0.56;
    const px = Math.round(SC_CX + Math.cos(a) * curbRx * rad);
    const pz = Math.round(SC_CZ + Math.sin(a) * curbRz * rad);
    const sy = findSurfaceY(g, px, pz, 24, 5);
    const pal = i % 3 === 0 ? SC_GOLD_BLOSSOM : SC_ROSE_CLOUD;
    const col = pick(pal, 0.55 + hash2(px, pz, 401) * 0.42);
    safeSet(g, px, sy, pz, col, 'foliage');
    safeSet(g, px + 1, sy, pz, col, 'foliage');
    if (i % 2 === 0) safeSet(g, px, sy, pz + 1, pick(pal, 0.72), 'foliage');
  }

  const barkSample = (vx, vy, vz, dx, dy, dz, r, t) => {
    const n = hash3(Math.floor(vx / 2), Math.floor(vy / 2), Math.floor(vz / 2), 181);
    // Moss creeping up root shoulders & upper branch crevices
    if (t < 0.28 && dy > r * 0.35 && vy < 24 && n > 0.54) {
      return { color: pick(SC_MOSS, clamp(0.25 + n * 0.55, 0, 0.99)), mat: 'foliage' };
    }
    // Signature horizontal cherry-bark lenticel dashes
    if (Math.abs((vy % 5)) === 0 && hash2(Math.floor((vx + vz) / 3), Math.floor(vy / 5), 251) > 0.72) {
      return { color: pick(SC_LENTICEL, n), mat: 'timber' };
    }
    const base = paintCherryBark(vx, vy, vz);
    const sun = clamp(0.22 + (dx * 0.08 + dy * 0.14 + dz * 0.08) + t * 0.22 + (n - 0.5) * 0.2, 0, 0.99);
    if (sun > 0.78) return { color: SC_BARK[4], mat: 'timber' };
    if (sun < 0.22) return { color: SC_BARK[0], mat: 'timber' };
    return { color: base, mat: 'timber' };
  };

  // 2) Flared gnarled courtyard buttress roots gripping over the moss mound to the curb ring
  const roots = [
    [[SC_CX - 6, 16, SC_CZ + 2], [SC_CX - 16, 10, SC_CZ + 8], [SC_CX - 27, 6, SC_CZ + 13]],
    [[SC_CX + 3, 15, SC_CZ + 5], [SC_CX + 12, 9, SC_CZ + 14], [SC_CX + 21, 5, SC_CZ + 19]],
    [[SC_CX + 5, 16, SC_CZ - 3], [SC_CX + 17, 10, SC_CZ - 9], [SC_CX + 26, 6, SC_CZ - 14]],
    [[SC_CX - 4, 15, SC_CZ - 5], [SC_CX - 13, 9, SC_CZ - 13], [SC_CX - 22, 6, SC_CZ - 19]],
    [[SC_CX - 1, 14, SC_CZ - 6], [SC_CX + 3, 8, SC_CZ - 16], [SC_CX + 6, 5, SC_CZ - 23]],
    [[SC_CX - 5, 13, SC_CZ + 6], [SC_CX - 8, 8, SC_CZ + 17], [SC_CX - 12, 5, SC_CZ + 23]],
  ];
  for (const pts of roots) {
    drawTube(g, pts, 4.4, 2.0, barkSample, { steps: 26, fluteAmp: 0.7, fluteFreq: 5, minThick2: true });
  }

  // 3) Dramatic gnarled S-curved dark-bark primary trunk leaning slightly left then sweeping right
  const trunkPts = [
    [SC_CX - 2, 3, SC_CZ + 1],
    [SC_CX - 9, 20, SC_CZ - 2],
    [SC_CX - 5, 38, SC_CZ + 3],
    [SC_CX + 5, 52, SC_CZ + 1],
    [SC_CX + 10, 62, SC_CZ - 2],
  ];
  drawTube(g, trunkPts, 9.2, 5.4, barkSample, {
    steps: 64,
    fluteAmp: 1.4,
    fluteFreq: 6,
    fluteTwist: 0.18,
    radiusFn: (t) => (t < 0.2 ? lerp(9.8, 7.2, t / 0.2) : lerp(7.2, 5.1, (t - 0.2) / 0.8)),
    minThick2: true,
  });

  // Small warm healed heartwood knot on inner curve of trunk
  stampEllipsoid(g, SC_CX - 2, 34, SC_CZ + 8, 2.2, 3.0, 1.8, (vx, vy, vz, nx, ny) => ({
    color: pick(SC_HEARTWOOD, clamp(0.4 + ny * 0.35 + Math.sin(vy * 0.8) * 0.15, 0, 0.99)),
    mat: 'endgrain',
  }));

  // 4) Spreading sculptural multi-tier boughs radiating into wide umbrella cloud architecture
  const boughs = [
    // Low dramatic sweeping horizontal bough over courtyard left (-X)
    [[SC_CX - 6, 40, SC_CZ + 2], [SC_CX - 25, 48, SC_CZ + 7], [SC_CX - 43, 57, SC_CZ + 10], [SC_CX - 52, 65, SC_CZ + 6]],
    // Low-mid wide front-left bough (+Z)
    [[SC_CX - 3, 44, SC_CZ + 3], [SC_CX - 17, 56, SC_CZ + 21], [SC_CX - 28, 66, SC_CZ + 34]],
    // Mid wide sweeping back-left bough (-Z)
    [[SC_CX - 4, 46, SC_CZ + 1], [SC_CX - 20, 62, SC_CZ - 19], [SC_CX - 33, 74, SC_CZ - 30]],
    // Hero expansive right-side bough (+X)
    [[SC_CX + 5, 51, SC_CZ + 1], [SC_CX + 26, 61, SC_CZ + 6], [SC_CX + 44, 71, SC_CZ + 9], [SC_CX + 52, 77, SC_CZ + 4]],
    // Right-front graceful arm
    [[SC_CX + 7, 55, SC_CZ + 1], [SC_CX + 22, 69, SC_CZ + 20], [SC_CX + 34, 78, SC_CZ + 31]],
    // Right-back sweeping crown arm
    [[SC_CX + 8, 57, SC_CZ - 1], [SC_CX + 24, 72, SC_CZ - 19], [SC_CX + 38, 82, SC_CZ - 26]],
    // High ascending crown fork 1 (apex)
    [[SC_CX + 9, 60, SC_CZ - 2], [SC_CX + 4, 80, SC_CZ + 3], [SC_CX - 6, 95, SC_CZ + 5]],
    // High ascending crown fork 2 (shoulder)
    [[SC_CX + 9, 61, SC_CZ - 2], [SC_CX + 18, 82, SC_CZ - 4], [SC_CX + 23, 94, SC_CZ - 2]],
    // Secondary branch twig forks for rich interior skeleton silhouette
    [[SC_CX - 25, 48, SC_CZ + 7], [SC_CX - 32, 64, SC_CZ - 4], [SC_CX - 38, 72, SC_CZ - 9]],
    [[SC_CX + 26, 61, SC_CZ + 6], [SC_CX + 34, 76, SC_CZ - 4], [SC_CX + 39, 86, SC_CZ - 10]],
  ];
  for (let i = 0; i < boughs.length; i += 1) {
    const r0 = i < 6 ? 4.4 : i < 8 ? 3.8 : 2.6;
    const r1 = i < 8 ? 1.9 : 1.5;
    drawTube(g, boughs[i], r0, r1, barkSample, { steps: 32, fluteAmp: 0.45, fluteFreq: 5, minThick2: true });
  }

  // 5) Wide spreading tiered blossom clouds (rose-pink + warm golden sunblossom crests!)
  const clouds = [
    // Lower left courtyard shelf
    [SC_CX - 48, 70, SC_CZ + 7, 20, 9.5, 19, 0.14, 0.80],
    [SC_CX - 34, 74, SC_CZ - 8, 17, 9.0, 16, 0.12, 0.84],
    // Front-left billowing lobe
    [SC_CX - 26, 72, SC_CZ + 32, 19, 9.2, 18, 0.18, 0.80],
    // Back-left shelf
    [SC_CX - 31, 79, SC_CZ - 29, 19, 9.5, 17, 0.10, 0.84],
    // Mid-center connecting blossom bridge
    [SC_CX - 8, 84, SC_CZ + 6, 21, 10.5, 20, 0.12, 0.86],
    // Right heroic sweeping canopy deck
    [SC_CX + 46, 82, SC_CZ + 5, 21, 10.0, 19, 0.20, 0.78],
    [SC_CX + 32, 83, SC_CZ + 29, 19, 9.4, 18, 0.16, 0.82],
    [SC_CX + 34, 86, SC_CZ - 24, 19, 9.5, 17, 0.14, 0.82],
    // Towering sunlit double apex crown
    [SC_CX - 5, 102, SC_CZ + 4, 24, 11.5, 22, 0.24, 0.76],
    [SC_CX + 21, 99, SC_CZ - 2, 22, 10.8, 20, 0.22, 0.78],
    [SC_CX + 7, 112, SC_CZ + 1, 16, 8.8, 15, 0.30, 0.72],
    // Secondary crisp rim pillows for lush layered botanical silhouette
    [SC_CX - 22, 92, SC_CZ + 18, 15, 8.0, 14, 0.20, 0.80],
    [SC_CX + 2, 87, SC_CZ - 22, 16, 8.2, 15, 0.18, 0.82],
    [SC_CX + 12, 89, SC_CZ + 25, 15, 7.8, 14, 0.22, 0.80],
  ];
  for (let i = 0; i < clouds.length; i += 1) {
    const [cx, cy, cz, rx, ry, rz, crownBias, accentThresh] = clouds[i];
    stampFoliageCloud(g, cx, cy, cz, rx, ry, rz, SC_ROSE_CLOUD, {
      seed: 101 + i * 29,
      lobes: 5 + (i % 3),
      flatBottom: 0.48,
      skirtR: 0.42,
      blockQ: 4,
      crownBias,
      accentPal: SC_GOLD_BLOSSOM,
      accentThresh,
      accentTopBias: 0.38,
    });
  }

  // 6) Delicate 2-vox-thick hanging rose & sunblossom raceme tassels beneath cloud rims
  for (let i = 0; i < clouds.length; i += 1) {
    const [cx, cy, cz, rx, ry, rz] = clouds[i];
    const count = 4;
    for (let k = 0; k < count; k += 1) {
      const a = (k / count) * Math.PI * 2 + i * 0.71;
      const rad = 0.56 + hash2(i, k, 521) * 0.28;
      const tx = Math.round(cx + Math.cos(a) * rx * rad);
      const tz = Math.round(cz + Math.sin(a) * rz * rad);
      // Locate actual solid underside of cloud so tassel attaches seamlessly with 0 pruning
      let startY = -1;
      for (let sy = Math.max(20, Math.round(cy - ry * 0.75)); sy <= Math.round(cy + 2); sy += 1) {
        if (g.isSolid(tx, sy, tz)) {
          startY = sy;
          break;
        }
      }
      if (startY < 24) continue;
      const len = 7 + Math.floor(hash2(tx, tz, 617) * 9);
      const pal = (i + k) % 3 === 0 ? SC_TASSEL_GOLD : SC_TASSEL_ROSE;
      drawHangingCurtain2(g, tx, startY, tz, len, pal, {
        seed: 211 + i * 11 + k,
        anchorUp: 5,
        minY: 22,
        mat: 'foliage',
      });
    }
  }

  return finalizeBiomeTreeGrid(SUNBLOSSOM_CHERRY_ID, g, opts, 'wildflower_meadow');
}

// ============================================================================
// 2. Alpine Frost-Needle Giant Spruce (`alpine_frost_ridge`)
//    Towering conical highland spruce with reddish-brown plated trunk, drooping
//    layered boughs of deep blue-green pine needles weighted with sculpted
//    pale-white alpine snow caps (`snow`, >= 2 vox thick for LOD1 survival!).
// ============================================================================

const FS_DIM_X = 120;
const FS_DIM_Y = 200;
const FS_DIM_Z = 120;
const FS_CX = 60;
const FS_CZ = 60;
const FS_MATS = ['soil', 'sand', 'stone', 'ashlar', 'timber', 'endgrain', 'foliage', 'snow', 'ice'];

const FS_SOIL = [0x312a24, 0x3f362e, 0x4d4339];
const FS_SCREE = [0x676b70, 0x7b8085, 0x565a5e];
const FS_GRANITE = [0x4c545c, 0x5d6670, 0x707a85, 0x85909b];
const FS_BARK = [0x3a1f16, 0x4f2a1d, 0x643625, 0x7a442f, 0x8f533a];
const FS_HEARTWOOD = [0x9e7452, 0xb68b66, 0x7c573a];
const FS_NEEDLE = [
  0x0e2a29, // deep alpine shadow indigo-spruce
  0x153b38,
  0x1d4d48,
  0x26615a,
  0x32756c,
  0x448a7e, // frosty glaucous teal-sage lit tips
];
const FS_SNOW = [0xd4e2ee, 0xe2edf6, 0xedf4fa, 0xf6f9fc];
const FS_ICE = [0x94d2e8, 0xb4e3f2, 0xd4f1fa];

const paintSpruceGranite = paint('ashlar', 0x66707a, { blockW: 7, courseH: 5, mortar: false, variance: 0.09 });
const paintSpruceBark = paint('timber', 0x5e3323, { plane: 'xy', plankW: 3, plankLen: 11, variance: 0.09 });

export function buildAlpineFrostneedleGiantSpruce(opts = {}) {
  const g = new VoxelCraftGrid(FS_DIM_X, FS_DIM_Y, FS_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: FS_MATS,
  });

  // 1) Rugged alpine granite scree outcrop mound with frozen soil & windward snow base
  for (let z = 14; z <= FS_DIM_Z - 14; z += 1) {
    for (let x = 14; x <= FS_DIM_X - 14; x += 1) {
      const dx = (x - FS_CX) / 40;
      const dz = (z - FS_CZ) / 38;
      const ang = Math.atan2(dz, dx);
      const lobe = 1.0 + Math.sin(ang * 4 + 0.5) * 0.13 + Math.cos(ang * 7 - 0.8) * 0.06;
      const r = Math.hypot(dx, dz) / lobe;
      if (r > 1.0) continue;

      const rockRidge = Math.max(0, Math.sin(ang * 3 + 1.1)) * (1 - r) * 5.0;
      const h = Math.max(2, Math.round((1 - r * r) * 11.5 + rockRidge + Math.sin(x * 0.21 - z * 0.17) * 0.8));
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const patch = hash2(Math.floor(x / 3), Math.floor(z / 3), 229);
          const windward = (x - FS_CX) * 0.015 + (z - FS_CZ) * 0.01;
          if (patch + windward > 0.36 && r > 0.24) {
            g.set(x, y, z, pick(FS_SNOW, clamp(0.45 + patch * 0.45, 0, 0.99)), 'snow');
            // Thick 2-vox snow blanket on ground drift
            if (y + 1 < g.dimY) g.set(x, y + 1, z, pick(FS_SNOW, clamp(0.7 + patch * 0.28, 0, 0.99)), 'snow');
          } else if (patch > 0.22) {
            g.set(x, y, z, paintSpruceGranite(x, y, z), 'stone');
          } else if (patch > 0.10) {
            g.set(x, y, z, pick(FS_SCREE, hash3(x, y, z, 331)), 'sand');
          } else {
            g.set(x, y, z, pick(FS_SOIL, hash3(x, y, z, 337)), 'soil');
          }
        } else {
          g.set(x, y, z, y < 3 || r > 0.5 ? pick(FS_GRANITE, hash3(x, y, z, 107)) : pick(FS_SOIL, hash3(x, y, z, 109)), y < 3 || r > 0.5 ? 'stone' : 'soil');
        }
      }
    }
  }

  // Angular alpine granite boulders & tiny crystalline frost-ice wedges seated in base crevices
  const boulders = [
    [FS_CX - 23, 5, FS_CZ + 12, 8.5, 6.2, 7.2],
    [FS_CX + 21, 5, FS_CZ + 14, 7.5, 5.5, 6.5],
    [FS_CX + 18, 6, FS_CZ - 20, 8.0, 6.0, 7.0],
    [FS_CX - 18, 5, FS_CZ - 18, 7.0, 5.2, 6.8],
  ];
  for (let i = 0; i < boulders.length; i += 1) {
    const [bx, by, bz, rx, ry, rz] = boulders[i];
    stampEllipsoid(g, bx, by, bz, rx, ry, rz, (vx, vy, vz, nx, ny) => {
      if (ny > 0.44) {
        return { color: pick(FS_SNOW, clamp(0.45 + ny * 0.48, 0, 0.99)), mat: 'snow' };
      }
      return { color: paintSpruceGranite(vx, vy, vz), mat: i % 2 === 0 ? 'ashlar' : 'stone' };
    });
  }
  // Crystalline ice-rime shard wedges tucked solidly alongside lower granite boulders
  const iceWedges = [
    [FS_CX - 21, 4, FS_CZ + 19, 3.0, 5.0, 2.5],
    [FS_CX + 23, 4, FS_CZ - 15, 2.8, 4.6, 2.4],
  ];
  for (const [ix, iy, iz, rx, ry, rz] of iceWedges) {
    stampEllipsoid(g, ix, iy, iz, rx, ry, rz, (vx, vy, vz, nx, ny) => ({
      color: pick(FS_ICE, clamp(0.32 + ny * 0.62, 0, 0.99)),
      mat: 'ice',
    }));
  }

  // 2) Reddish-brown scaly plated giant spruce trunk + flared alpine root buttresses
  const barkSample = (vx, vy, vz, dx, dy, dz, r, t) => {
    const n = hash3(Math.floor(vx / 2), Math.floor(vy / 3), Math.floor(vz / 2), 401);
    const scaleBand = Math.floor(vy / 4) % 2;
    const base = paintSpruceBark(vx, vy, vz);
    const highlight = (dx * 0.08 + dz * 0.08 + (scaleBand ? 0.08 : -0.05) + (n - 0.5) * 0.25);
    if (highlight > 0.42) return { color: FS_BARK[4], mat: 'timber' };
    if (highlight < -0.25) return { color: FS_BARK[0], mat: 'timber' };
    return { color: base, mat: 'timber' };
  };

  // Root buttresses locking firmly over boulders
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + 0.35;
    const rPts = [
      [FS_CX + Math.cos(a) * 3.5, 20, FS_CZ + Math.sin(a) * 3.5],
      [FS_CX + Math.cos(a) * 12, 11, FS_CZ + Math.sin(a) * 12],
      [FS_CX + Math.cos(a) * 23, 5, FS_CZ + Math.sin(a) * 23],
    ];
    drawTube(g, rPts, 4.0, 2.0, barkSample, { steps: 22, fluteAmp: 0.5, fluteFreq: 4, minThick2: true });
  }

  // Towering straight tapering trunk with subtle living alpine lean
  const trunkPts = [
    [FS_CX, 2, FS_CZ],
    [FS_CX + 1, 48, FS_CZ - 1],
    [FS_CX - 1, 102, FS_CZ + 1],
    [FS_CX + 1, 152, FS_CZ],
    [FS_CX, 186, FS_CZ],
  ];
  drawTube(g, trunkPts, 8.8, 2.0, barkSample, {
    steps: 90,
    fluteAmp: 0.9,
    fluteFreq: 7,
    fluteTwist: 0.08,
    radiusFn: (t) => (t < 0.14 ? lerp(9.8, 6.8, t / 0.14) : lerp(6.8, 1.8, (t - 0.14) / 0.86)),
    minThick2: true,
  });

  // Small resinous peeled bark scar (`endgrain`)
  stampEllipsoid(g, FS_CX + 5, 42, FS_CZ + 4, 2.0, 3.8, 2.0, (vx, vy, vz, nx, ny) => ({
    color: pick(FS_HEARTWOOD, clamp(0.3 + ny * 0.5, 0, 0.99)),
    mat: 'endgrain',
  }));

  // 3) 10 majestic conical whorled tiers of drooping boughs & blue-green pine needles
  const GOLDEN_ANGLE = 2.39996;
  const tiers = [
    { y: 34, span: 44, boughs: 8, drop: 13, padR: 13, padH: 5.5 },
    { y: 50, span: 40, boughs: 8, drop: 11, padR: 12, padH: 5.2 },
    { y: 67, span: 36, boughs: 7, drop: 10, padR: 11, padH: 5.0 },
    { y: 83, span: 32, boughs: 7, drop: 9, padR: 10.5, padH: 4.8 },
    { y: 99, span: 28, boughs: 7, drop: 8, padR: 9.8, padH: 4.6 },
    { y: 114, span: 24, boughs: 6, drop: 6.5, padR: 9.0, padH: 4.5 },
    { y: 129, span: 20, boughs: 6, drop: 5.5, padR: 8.2, padH: 4.4 },
    { y: 143, span: 16, boughs: 5, drop: 4.5, padR: 7.4, padH: 4.2 },
    { y: 156, span: 12, boughs: 5, drop: 3.5, padR: 6.4, padH: 4.0 },
    { y: 169, span: 8, boughs: 4, drop: 2.2, padR: 5.2, padH: 3.8 },
  ];

  for (let ti = 0; ti < tiers.length; ti += 1) {
    const tier = tiers[ti];
    for (let bi = 0; bi < tier.boughs; bi += 1) {
      const ang = ti * GOLDEN_ANGLE + (bi / tier.boughs) * Math.PI * 2 + (hash2(ti, bi, 701) - 0.5) * 0.22;
      const len = tier.span * (0.86 + hash2(ti, bi, 709) * 0.24);
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const p0 = [FS_CX + ca * 2, tier.y, FS_CZ + sa * 2];
      const p1 = [FS_CX + ca * len * 0.45, tier.y - tier.drop * 0.72, FS_CZ + sa * len * 0.45];
      const p2 = [FS_CX + ca * len * 0.80, tier.y - tier.drop * 1.05, FS_CZ + sa * len * 0.80];
      const p3 = [FS_CX + ca * len, tier.y - tier.drop * 0.68 + 1.8, FS_CZ + sa * len];

      // Timber drooping bough spine curving down under snow then flicking gently up at the tip
      drawTube(g, [p0, p1, p2, p3], clamp(2.6 - ti * 0.14, 1.4, 2.6), 1.2, barkSample, { steps: 16, minThick2: true });

      // Inner + outer fanned spruce needle sprays with crisp block quantization (lean LOD0 + exposed pine silhouette!)
      stampFoliageCloud(g, p1[0], p1[1] + 1.4, p1[2], tier.padR * 0.96, tier.padH, tier.padR * 0.9, FS_NEEDLE, {
        seed: 300 + ti * 31 + bi * 7,
        lobes: 5,
        flatBottom: 0.44,
        skirtR: 0.28,
        blockQ: 4,
        crownBias: -0.02,
      });
      stampFoliageCloud(g, p3[0], p3[1] + 0.6, p3[2], tier.padR * 0.68, tier.padH * 0.78, tier.padR * 0.68, FS_NEEDLE, {
        seed: 700 + ti * 31 + bi * 7,
        lobes: 5,
        flatBottom: 0.42,
        skirtR: 0.22,
        blockQ: 4,
        crownBias: 0.12,
      });
    }
  }

  // Dense conical leader spire capping apex cleanly (even height target near y=192)
  stampFoliageCloud(g, FS_CX, 179, FS_CZ, 7.2, 6.8, 7.2, FS_NEEDLE, { seed: 941, lobes: 5, flatBottom: 0.45, blockQ: 4 });
  stampFoliageCloud(g, FS_CX, 186, FS_CZ, 4.6, 6.0, 4.6, FS_NEEDLE, { seed: 947, lobes: 4, flatBottom: 0.5, blockQ: 4, crownBias: 0.14 });
  stampEllipsoid(g, FS_CX, 191, FS_CZ, 2.4, 3.6, 2.4, (vx, vy, vz, nx, ny) => ({
    color: ny > 0 ? pick(FS_SNOW, 0.82) : pick(FS_NEEDLE, 0.68),
    mat: ny > -0.1 ? 'snow' : 'foliage',
  }));

  // 4) Sculpted windward alpine snow caps (`>= 2` vox thick so snow survives LOD1 while blue-green needles shine!)
  stampSnowCapPass(g, {
    minX: 8, maxX: FS_DIM_X - 9,
    minY: 18, maxY: FS_DIM_Y - 3,
    minZ: 8, maxZ: FS_DIM_Z - 9,
  }, FS_SNOW, {
    minThick: 2,
    maxThick: 2,
    blockQ: 4,
    patchThreshold: 0.26,
    foliageOnly: true,
    windX: 0.82,
    windZ: 0.46,
    seed: 883,
  });

  // Subtle frozen icicle/rime teeth hugging a few lowest snow-weighted bough rims
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.25;
    const ix = Math.round(FS_CX + Math.cos(a) * 34);
    const iz = Math.round(FS_CZ + Math.sin(a) * 34);
    let underY = -1;
    for (let sy = 16; sy <= 48; sy += 1) {
      if (g.isSolid(ix, sy, iz)) {
        underY = sy;
        break;
      }
    }
    if (underY >= 18) {
      drawHangingCurtain2(g, ix, underY, iz, 5, FS_ICE, {
        seed: 91 + i * 7,
        anchorUp: 3,
        minY: 12,
        mat: 'ice',
      });
    }
  }

  return finalizeBiomeTreeGrid(FROSTNEEDLE_SPRUCE_ID, g, opts, 'alpine_frost_ridge');
}

// ============================================================================
// 3. Desert Oasis Crowned Date-Palm (`amber_canyon_badlands`)
//    Curved ringed fibrous desert palm trunk leaning gracefully out of dry
//    sandstone cobbles, crowned by radiating arched emerald palm fronds and
//    hanging golden-amber date clusters (zero static water!).
// ============================================================================

const DP_DIM_X = 148;
const DP_DIM_Y = 176;
const DP_DIM_Z = 144;
const DP_CX = 64; // offset slightly left so graceful curved lean fills canvas center!
const DP_CZ = 72;
const DP_MATS = ['soil', 'sand', 'stone', 'ashlar', 'timber', 'endgrain', 'foliage', 'glaze'];

const DP_SAND = [0xbe8b54, 0xcf9d66, 0xdfb07b, 0xa87643];
const DP_SOIL = [0x7c5032, 0x8f5e3b, 0x674128];
const DP_SANDSTONE = [0x9e5938, 0xb56b45, 0xc98057, 0x86492d];
const DP_TRUNK = [0x4c3626, 0x614632, 0x76573f, 0x8c694d, 0xa17c5d];
const DP_RING_SCAR = [0x9c7856, 0xb48e66, 0xc9a579];
const DP_RACHIS = [0x68692c, 0x818238, 0x999848, 0xb0a756];
const DP_FROND = [
  0x184826, // deep shaded base emerald
  0x226032,
  0x2e783d,
  0x3e9048,
  0x52a655,
  0x6db966, // warm sunlit desert palm emerald-lime
];
const DP_DATE_STALK = [0xb57c28, 0xd49b39, 0xe8b74e];
const DP_DATE_FRUIT = [0x8f3a18, 0xb8581d, 0xd87c24, 0xeda233, 0xf7c54f];
const DP_SEDGE = [0x506e32, 0x69883e, 0x859f4e];

const paintOasisStone = paint('ashlar', 0xb36b45, { blockW: 8, courseH: 4, mortar: false, variance: 0.09 });
const paintPalmFiber = paint('timber', 0x74553d, { plane: 'xz', plankW: 3, plankLen: 9, variance: 0.08 });

export function buildOasisCrownedDatePalm(opts = {}) {
  const g = new VoxelCraftGrid(DP_DIM_X, DP_DIM_Y, DP_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: DP_MATS,
  });

  // 1) Dry sandstone cobble & ochre dune-sand base mound (strictly zero static water!)
  for (let z = DP_CZ - 36; z <= DP_CZ + 36; z += 1) {
    for (let x = DP_CX - 34; x <= DP_CX + 38; x += 1) {
      const dx = (x - (DP_CX + 2)) / 33;
      const dz = (z - DP_CZ) / 31;
      const ang = Math.atan2(dz, dx);
      const lobe = 1.0 + Math.sin(ang * 3 - 0.6) * 0.14 + Math.cos(ang * 5 + 0.9) * 0.07;
      const r = Math.hypot(dx, dz) / lobe;
      if (r > 1.0) continue;

      const h = Math.max(2, Math.round((1 - r * r) * 8.5 + Math.sin(x * 0.18 + z * 0.14) * 0.9));
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const patch = hash2(Math.floor(x / 3), Math.floor(z / 3), 467);
          const ripple = Math.sin((x * 0.45 + z * 0.25)) * 0.2;
          if (patch > 0.66) {
            g.set(x, y, z, pick(DP_SANDSTONE, clamp(0.25 + patch * 0.65, 0, 0.99)), 'stone');
          } else if (patch + ripple > 0.22) {
            g.set(x, y, z, pick(DP_SAND, clamp(0.25 + (1 - r) * 0.4 + ripple, 0, 0.99)), 'sand');
          } else {
            g.set(x, y, z, pick(DP_SOIL, hash3(x, y, z, 491)), 'soil');
          }
        } else {
          g.set(x, y, z, y < 3 ? pick(DP_SANDSTONE, hash3(x, y, z, 479)) : pick(DP_SOIL, hash3(x, y, z, 487)), y < 3 ? 'stone' : 'soil');
        }
      }
    }
  }

  // Sun-baked stepped terracotta sandstone cobbles ringing palm foot
  const cobbles = [
    [DP_CX - 16, 4, DP_CZ + 12, 8.2, 4.4, 6.8],
    [DP_CX + 18, 3, DP_CZ + 14, 7.6, 4.0, 6.2],
    [DP_CX + 15, 4, DP_CZ - 15, 7.2, 4.2, 6.6],
    [DP_CX - 14, 3, DP_CZ - 14, 6.8, 3.8, 6.0],
    [DP_CX + 2, 3, DP_CZ + 20, 6.0, 3.2, 5.2],
  ];
  for (let i = 0; i < cobbles.length; i += 1) {
    const [bx, by, bz, rx, ry, rz] = cobbles[i];
    stampEllipsoid(g, bx, by, bz, rx, ry, rz, (vx, vy, vz, nx, ny) => {
      if (ny > 0.65 && hash2(vx, vz, 541 + i) > 0.55) {
        return { color: pick(DP_SAND, 0.55 + ny * 0.35), mat: 'sand' };
      }
      return { color: paintOasisStone(vx, vy, vz), mat: i % 2 === 0 ? 'ashlar' : 'stone' };
    });
  }

  // Compact dry oasis sedge tufts hugging cobbles (2-vox-thick grounded blades)
  const tufts = [
    [DP_CX - 11, DP_CZ + 14],
    [DP_CX + 13, DP_CZ + 10],
    [DP_CX + 9, DP_CZ - 14],
    [DP_CX - 9, DP_CZ - 12],
  ];
  for (let ti = 0; ti < tufts.length; ti += 1) {
    const [tx, tz] = tufts[ti];
    const sy = findSurfaceY(g, tx, tz, 18, 4);
    for (let bi = 0; bi < 6; bi += 1) {
      const a = (bi / 6) * Math.PI * 2 + ti * 0.4;
      const tipX = tx + Math.cos(a) * 6;
      const tipZ = tz + Math.sin(a) * 6;
      drawTube(g, [[tx, sy - 1, tz], [tx + Math.cos(a) * 3, sy + 5, tz + Math.sin(a) * 3], [tipX, sy + 7, tipZ]], 1.0, 0.7, (vx, vy, vz, dx, dy, dz, r, t) => ({
        color: pick(DP_SEDGE, clamp(0.2 + t * 0.72, 0, 0.99)),
        mat: 'foliage',
      }), { steps: 10, minThick2: true });
    }
  }

  // 2) Graceful leaning ringed fibrous palm trunk (`amber_canyon_badlands` icon!)
  const crownX = DP_CX + 22;
  const crownY = 132;
  const crownZ = DP_CZ - 3;
  const trunkPts = [
    [DP_CX, 3, DP_CZ],
    [DP_CX + 4, 34, DP_CZ + 4],
    [DP_CX + 13, 72, DP_CZ + 2],
    [DP_CX + 20, 106, DP_CZ - 1],
    [crownX, crownY, crownZ],
  ];

  // Fibrous flared adventitious root collar anchoring trunk base cleanly into cobbles
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    drawTube(g, [
      [DP_CX + Math.cos(a) * 4, 15, DP_CZ + Math.sin(a) * 4],
      [DP_CX + Math.cos(a) * 9, 8, DP_CZ + Math.sin(a) * 9],
      [DP_CX + Math.cos(a) * 14, 3, DP_CZ + Math.sin(a) * 14],
    ], 2.4, 1.4, (vx, vy, vz, dx, dy, dz, r, t) => ({
      color: pick(DP_TRUNK, clamp(0.18 + (1 - t) * 0.45 + hash2(vx, vz, 601) * 0.2, 0, 0.99)),
      mat: i % 2 === 0 ? 'endgrain' : 'timber',
    }), { steps: 16, minThick2: true });
  }

  // Sweeping ringed palm stem: annular chevron scar rings every ~4.5 voxels!
  drawTube(g, trunkPts, 6.2, 4.9, (vx, vy, vz, dx, dy, dz, r, t) => {
    const ringPhase = ((vy + Math.sin(Math.atan2(dz, dx) * 5) * 1.1) % 4.6 + 4.6) % 4.6;
    if (ringPhase > 3.25) {
      return { color: pick(DP_RING_SCAR, clamp(0.35 + (dx * 0.06 + dz * 0.06) + hash3(vx, vy, vz, 73) * 0.25, 0, 0.99)), mat: 'endgrain' };
    }
    const base = paintPalmFiber(vx, vy, vz);
    const shade = clamp(0.25 + t * 0.25 + (ringPhase / 4.6) * 0.28 + (dx * 0.05), 0, 0.99);
    if (shade > 0.72) return { color: DP_TRUNK[4], mat: 'timber' };
    if (shade < 0.26) return { color: DP_TRUNK[0], mat: 'timber' };
    return { color: base, mat: 'timber' };
  }, {
    steps: 96,
    radiusFn: (t, _r, p) => {
      const baseFlare = t < 0.12 ? lerp(7.8, 5.2, t / 0.12) : lerp(5.2, 4.3, (t - 0.12) / 0.88);
      const ringBump = Math.sin(p[1] * ((Math.PI * 2) / 4.6)) * 0.78;
      const crownBulb = t > 0.9 ? lerp(0, 2.2, (t - 0.9) / 0.1) : 0;
      return baseFlare + ringBump + crownBulb;
    },
    minThick2: true,
  });

  // Fibrous diamond-patterned stubby petiole collar right beneath the fronds
  stampEllipsoid(g, crownX, crownY - 2, crownZ, 6.8, 6.2, 6.8, (vx, vy, vz, nx, ny, nz) => {
    const ang = Math.atan2(nz, nx);
    const stub = Math.sin(ang * 9 + vy * 1.1) > 0.25;
    return {
      color: stub ? pick(DP_RING_SCAR, clamp(0.2 + ny * 0.5, 0, 0.99)) : pick(DP_TRUNK, clamp(0.15 + ny * 0.45, 0, 0.99)),
      mat: stub ? 'endgrain' : 'timber',
    };
  });

  // 3) 6 plump hanging golden-amber ripe date clusters cascading right beneath the crownshaft (`glaze` sheen!)
  const clusterCount = 6;
  for (let i = 0; i < clusterCount; i += 1) {
    const ang = (i / clusterCount) * Math.PI * 2 + 0.3;
    const anchor = [crownX + Math.cos(ang) * 3.5, crownY - 1, crownZ + Math.sin(ang) * 3.5];
    stampDateCluster(g, anchor, ang, 10.0 + (i % 2) * 1.8, 14 + (i % 3) * 3, DP_DATE_STALK, DP_DATE_FRUIT, {
      seed: 31 + i * 19,
      strands: 6,
    });
  }

  // 4) 17 radiating arched pinnate emerald palm fronds across 3 crisp vertical tiers
  // Tier A: 5 lower older arching fronds drooping dramatically down
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 + 0.36;
    stampPalmFrond(g, [crownX, crownY + 1, crownZ], a, 0.54, -0.94, 48 + (i % 2) * 3, 12.2, DP_RACHIS, DP_FROND, {
      seed: 11 + i * 17,
      archPow: 1.3,
      leafletStep: 3,
      twist: i % 2 === 0 ? 0.38 : -0.38,
    });
  }
  // Tier B: 7 hero wide sweeping mid fronds filling radial top-down star cleanly
  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * Math.PI * 2 + 0.24;
    stampPalmFrond(g, [crownX, crownY + 3, crownZ], a, 0.88, -0.56, 51 + (i % 2) * 3, 13.4, DP_RACHIS, DP_FROND, {
      seed: 101 + i * 17,
      archPow: 1.35,
      leafletStep: 3,
      twist: i % 2 === 0 ? -0.28 : 0.28,
    });
  }
  // Tier C: 5 upright young fountain crown fronds framing the top silhouette
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 + 0.65;
    stampPalmFrond(g, [crownX, crownY + 5, crownZ], a, 1.24, -0.14, 38 + (i % 2) * 3, 10.2, DP_RACHIS, DP_FROND, {
      seed: 211 + i * 19,
      archPow: 1.45,
      leafletStep: 3,
    });
  }

  return finalizeBiomeTreeGrid(DATE_PALM_ID, g, opts, 'amber_canyon_badlands');
}
